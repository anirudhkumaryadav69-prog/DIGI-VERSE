"""Transaction-scoped R2 / local object storage cleanup coordinator.

Guarantees:
- Old/replaced objects are NEVER deleted before the owning root database
  transaction commits successfully.
- Nested savepoint commits promote pending cleanups to their enclosing parent
  transaction rather than executing prematurely.
- Nested savepoint rollbacks execute only rollback cleanups registered within
  that savepoint and discard its post-commit deletions without affecting the
  outer transaction.
- Newly uploaded objects registered for rollback cleanup are deleted if the
  service fails, flush fails, or route-level `db.commit()` fails/rolls back.
- Cross-table committed reference checks run in a short-lived read-only session
  bound to the same Engine/Connection so cleanup never alters or starts a
  transaction on the caller's Session.
- Cleanup failures are logged and swallowed so they never undo a committed
  transaction or mask an underlying database exception.
"""
from __future__ import annotations

import logging
from dataclasses import dataclass, field
from typing import Callable, Literal, Optional

from sqlalchemy import event, select
from sqlalchemy.engine import Connection
from sqlalchemy.orm import Session, SessionTransaction

from app.core.logging import log_structured
from app.models.catalog import Category, Product, ProductImage
from app.models.content import AdvertisementVideo, Banner
from app.models.seller import SellerProfile
from app.services.asset_storage_service import (
    PrivateAssetStorageProvider,
    delete_asset_best_effort,
    get_asset_storage,
)
from app.services.storage_service import (
    ImageStorageProvider,
    delete_image_best_effort,
    get_image_storage,
)

_STORAGE_CLEANUP_STATE_KEY = "_digiverse_storage_cleanup_state"
_PUBLIC_IMAGE_URL_PREFIX = "/api/uploads/images/"


@dataclass(frozen=True)
class _CleanupTarget:
    kind: Literal["image", "asset"]
    identifier: str
    backend_override: Optional[str] = None


@dataclass
class _ScheduledOp:
    target: _CleanupTarget
    image_storage: Optional[ImageStorageProvider] = None
    image_storage_getter: Optional[Callable[[], ImageStorageProvider]] = None
    asset_storage: Optional[PrivateAssetStorageProvider] = None
    asset_storage_getter: Optional[Callable[[Optional[str]], PrivateAssetStorageProvider]] = None


@dataclass
class _TxBucket:
    commit_ops: dict[_CleanupTarget, _ScheduledOp] = field(default_factory=dict)
    rollback_ops: dict[_CleanupTarget, _ScheduledOp] = field(default_factory=dict)
    already_cleaned_on_rollback: set[_CleanupTarget] = field(default_factory=set)


@dataclass
class _SessionCleanupState:
    buckets: dict[int, _TxBucket] = field(default_factory=dict)
    saw_commit: bool = False
    in_cleanup: bool = False


def _normalize_backend(backend_override: Optional[str]) -> Optional[str]:
    cleaned = (backend_override or "").strip().lower()
    return cleaned or None


def _current_user_transaction(db: Session) -> SessionTransaction:
    if not db.in_transaction():
        db.begin()
    tx = db.get_nested_transaction() or db.get_transaction()
    if tx is None:  # pragma: no cover - defensive guard after db.begin()
        db.begin()
        tx = db.get_transaction()
    assert tx is not None
    while tx.parent is not None and not tx.nested:
        tx = tx.parent
    return tx


def _find_enclosing_user_transaction(tx: Optional[SessionTransaction]) -> Optional[SessionTransaction]:
    cur = tx
    while cur is not None and cur.parent is not None and not cur.nested:
        cur = cur.parent
    return cur


def _open_readonly_check_session(db: Session) -> Session:
    """Open a separate short-lived Session for committed reference checks.

    Using a separate Session ensures reference queries after root commit or
    rollback never implicitly start a new transaction on the caller's Session.
    """
    bind = db.get_bind()
    if isinstance(bind, Connection):
        return Session(bind=bind, join_transaction_mode="create_savepoint", expire_on_commit=False)
    return Session(bind=bind, expire_on_commit=False)


def _is_image_url_referenced(check_db: Session, image_url: str) -> bool:
    return any(
        check_db.scalar(stmt) is not None
        for stmt in (
            select(Category.id).where(Category.image_url == image_url).limit(1),
            select(Product.id).where(Product.image_url == image_url).limit(1),
            select(ProductImage.id).where(ProductImage.image_url == image_url).limit(1),
            select(SellerProfile.id).where(SellerProfile.logo_url == image_url).limit(1),
            select(SellerProfile.id).where(SellerProfile.banner_url == image_url).limit(1),
            select(Banner.id).where(Banner.image_url == image_url).limit(1),
            select(AdvertisementVideo.id).where(AdvertisementVideo.thumbnail_url == image_url).limit(1),
        )
    )


def _is_asset_key_referenced(check_db: Session, storage_key: str) -> bool:
    return (
        check_db.scalar(select(Product.id).where(Product.asset_storage_key == storage_key).limit(1))
        is not None
    )


def _is_target_referenced(db: Session, target: _CleanupTarget, *, default_on_error: bool) -> bool:
    try:
        check_db = _open_readonly_check_session(db)
    except Exception as exc:  # noqa: BLE001
        log_structured(
            logging.WARNING,
            "storage_cleanup.reference_check_session_failed",
            category="storage",
            details={
                "kind": target.kind,
                "object_leaf": target.identifier.rsplit("/", 1)[-1][:128],
                "error_type": exc.__class__.__name__,
            },
        )
        return default_on_error

    try:
        if target.kind == "image":
            return _is_image_url_referenced(check_db, target.identifier)
        return _is_asset_key_referenced(check_db, target.identifier)
    except Exception as exc:  # noqa: BLE001
        log_structured(
            logging.WARNING,
            "storage_cleanup.reference_check_failed",
            category="storage",
            details={
                "kind": target.kind,
                "object_leaf": target.identifier.rsplit("/", 1)[-1][:128],
                "error_type": exc.__class__.__name__,
            },
        )
        return default_on_error
    finally:
        try:
            check_db.rollback()
        except Exception:  # noqa: BLE001
            pass
        try:
            check_db.close()
        except Exception:  # noqa: BLE001
            pass


def _execute_single_op(db: Session, op: _ScheduledOp, *, phase: str) -> None:
    target = op.target
    # On immediate in-service errors before rollback, a Connection-bound test session
    # still holds the caller's own flushed row; skip querying the shared connection then.
    verify_references = not (phase == "immediate_service_error" and isinstance(db.get_bind(), Connection))
    if verify_references and _is_target_referenced(db, target, default_on_error=True):
        return

    if target.kind == "image":
        try:
            provider = op.image_storage or (op.image_storage_getter() if op.image_storage_getter else get_image_storage())
        except Exception as exc:  # noqa: BLE001
            log_structured(
                logging.WARNING,
                "image_storage.cleanup_provider_unavailable",
                category="storage",
                details={
                    "phase": phase,
                    "image_leaf": target.identifier.rsplit("/", 1)[-1][:128],
                    "error_type": exc.__class__.__name__,
                },
            )
            return
        delete_image_best_effort(provider, target.identifier)
        return

    try:
        if op.asset_storage is not None:
            op.asset_storage.delete(target.identifier)
            return
        if op.asset_storage_getter is not None:
            provider = op.asset_storage_getter(target.backend_override)
            provider.delete(target.identifier)
            return
    except Exception as exc:  # noqa: BLE001
        log_structured(
            logging.WARNING,
            "asset_storage.cleanup_failed",
            category="storage",
            details={
                "phase": phase,
                "object_leaf": target.identifier.rsplit("/", 1)[-1][:128],
                "error_type": exc.__class__.__name__,
            },
        )
        return

    delete_asset_best_effort(target.identifier, backend_override=target.backend_override)


def _execute_cleanup_ops(
    db: Session,
    state: _SessionCleanupState,
    ops: list[_ScheduledOp],
    *,
    phase: str,
) -> None:
    if not ops:
        return
    prev_flag = state.in_cleanup
    state.in_cleanup = True
    try:
        for op in ops:
            _execute_single_op(db, op, phase=phase)
    finally:
        state.in_cleanup = prev_flag


def _ensure_session_hooks(db: Session) -> _SessionCleanupState:
    state = db.info.get(_STORAGE_CLEANUP_STATE_KEY)
    if state is not None:
        return state

    state = _SessionCleanupState()
    db.info[_STORAGE_CLEANUP_STATE_KEY] = state

    @event.listens_for(db, "after_commit")
    def _on_after_commit(session: Session) -> None:
        if state.in_cleanup:
            return
        state.saw_commit = True

    @event.listens_for(db, "after_transaction_end")
    def _on_after_transaction_end(session: Session, transaction: SessionTransaction) -> None:
        if state.in_cleanup:
            return

        is_user_boundary = transaction.nested or (transaction.parent is None and not transaction.nested)
        was_commit = False
        if state.saw_commit and is_user_boundary:
            was_commit = True
            state.saw_commit = False

        bucket = state.buckets.pop(id(transaction), None)
        if not bucket:
            return

        if was_commit:
            if transaction.parent is None and not transaction.nested:
                _execute_cleanup_ops(
                    session,
                    state,
                    list(bucket.commit_ops.values()),
                    phase="post_commit",
                )
            else:
                parent = _find_enclosing_user_transaction(transaction.parent)
                if parent is not None:
                    parent_bucket = state.buckets.setdefault(id(parent), _TxBucket())
                    for target, op in bucket.commit_ops.items():
                        parent_bucket.commit_ops.setdefault(target, op)
                    for target, op in bucket.rollback_ops.items():
                        if target not in parent_bucket.already_cleaned_on_rollback:
                            parent_bucket.rollback_ops.setdefault(target, op)
                    parent_bucket.already_cleaned_on_rollback.update(bucket.already_cleaned_on_rollback)
                else:
                    _execute_cleanup_ops(
                        session,
                        state,
                        list(bucket.commit_ops.values()),
                        phase="post_commit",
                    )
        else:
            _execute_cleanup_ops(
                session,
                state,
                list(bucket.rollback_ops.values()),
                phase="rollback",
            )

    return state


def schedule_post_commit_image_delete(
    db: Session,
    image_url: Optional[str],
    *,
    storage: Optional[ImageStorageProvider] = None,
    storage_getter: Optional[Callable[[], ImageStorageProvider]] = None,
) -> None:
    """Defer best-effort old public image deletion until root transaction commit succeeds."""
    if not image_url or not image_url.startswith(_PUBLIC_IMAGE_URL_PREFIX):
        return
    state = _ensure_session_hooks(db)
    tx = _current_user_transaction(db)
    bucket = state.buckets.setdefault(id(tx), _TxBucket())
    target = _CleanupTarget(kind="image", identifier=image_url, backend_override=None)
    bucket.commit_ops.setdefault(
        target,
        _ScheduledOp(
            target=target,
            image_storage=storage,
            image_storage_getter=storage_getter or get_image_storage,
        ),
    )


def schedule_rollback_image_delete(
    db: Session,
    image_url: Optional[str],
    *,
    storage: Optional[ImageStorageProvider] = None,
    storage_getter: Optional[Callable[[], ImageStorageProvider]] = None,
) -> None:
    """Register newly uploaded public image for cleanup if the transaction rolls back."""
    if not image_url or not image_url.startswith(_PUBLIC_IMAGE_URL_PREFIX):
        return
    state = _ensure_session_hooks(db)
    tx = _current_user_transaction(db)
    bucket = state.buckets.setdefault(id(tx), _TxBucket())
    target = _CleanupTarget(kind="image", identifier=image_url, backend_override=None)
    if target in bucket.already_cleaned_on_rollback:
        return
    bucket.rollback_ops.setdefault(
        target,
        _ScheduledOp(
            target=target,
            image_storage=storage,
            image_storage_getter=storage_getter or get_image_storage,
        ),
    )


def execute_immediate_rollback_image(
    db: Session,
    image_url: Optional[str],
    *,
    storage: Optional[ImageStorageProvider] = None,
    storage_getter: Optional[Callable[[], ImageStorageProvider]] = None,
) -> None:
    """Consume and execute a newly uploaded image rollback cleanup immediately on service failure.

    Removes the target from the transaction rollback queue so subsequent
    session rollback cannot delete the same object twice.
    """
    if not image_url or not image_url.startswith(_PUBLIC_IMAGE_URL_PREFIX):
        return
    state = _ensure_session_hooks(db)
    tx = _current_user_transaction(db)
    bucket = state.buckets.setdefault(id(tx), _TxBucket())
    target = _CleanupTarget(kind="image", identifier=image_url, backend_override=None)
    if target in bucket.already_cleaned_on_rollback:
        return
    op = bucket.rollback_ops.pop(target, None) or _ScheduledOp(
        target=target,
        image_storage=storage,
        image_storage_getter=storage_getter or get_image_storage,
    )
    bucket.already_cleaned_on_rollback.add(target)
    _execute_cleanup_ops(db, state, [op], phase="immediate_service_error")


def schedule_post_commit_asset_delete(
    db: Session,
    storage_key: Optional[str],
    *,
    backend_override: Optional[str] = None,
    storage: Optional[PrivateAssetStorageProvider] = None,
    storage_getter: Optional[Callable[[Optional[str]], PrivateAssetStorageProvider]] = None,
) -> None:
    """Defer best-effort old private asset deletion until root transaction commit succeeds."""
    if not storage_key:
        return
    norm_backend = _normalize_backend(backend_override)
    state = _ensure_session_hooks(db)
    tx = _current_user_transaction(db)
    bucket = state.buckets.setdefault(id(tx), _TxBucket())
    target = _CleanupTarget(kind="asset", identifier=storage_key, backend_override=norm_backend)
    bucket.commit_ops.setdefault(
        target,
        _ScheduledOp(
            target=target,
            asset_storage=storage,
            asset_storage_getter=storage_getter or get_asset_storage,
        ),
    )


def schedule_rollback_asset_delete(
    db: Session,
    storage_key: Optional[str],
    *,
    backend_override: Optional[str] = None,
    storage: Optional[PrivateAssetStorageProvider] = None,
    storage_getter: Optional[Callable[[Optional[str]], PrivateAssetStorageProvider]] = None,
) -> None:
    """Register newly uploaded private asset for cleanup if the transaction rolls back."""
    if not storage_key:
        return
    norm_backend = _normalize_backend(backend_override)
    state = _ensure_session_hooks(db)
    tx = _current_user_transaction(db)
    bucket = state.buckets.setdefault(id(tx), _TxBucket())
    target = _CleanupTarget(kind="asset", identifier=storage_key, backend_override=norm_backend)
    if target in bucket.already_cleaned_on_rollback:
        return
    bucket.rollback_ops.setdefault(
        target,
        _ScheduledOp(
            target=target,
            asset_storage=storage,
            asset_storage_getter=storage_getter or get_asset_storage,
        ),
    )


def execute_immediate_rollback_asset(
    db: Session,
    storage_key: Optional[str],
    *,
    backend_override: Optional[str] = None,
    storage: Optional[PrivateAssetStorageProvider] = None,
    storage_getter: Optional[Callable[[Optional[str]], PrivateAssetStorageProvider]] = None,
) -> None:
    """Consume and execute a newly uploaded private asset rollback cleanup immediately on service failure."""
    if not storage_key:
        return
    norm_backend = _normalize_backend(backend_override)
    state = _ensure_session_hooks(db)
    tx = _current_user_transaction(db)
    bucket = state.buckets.setdefault(id(tx), _TxBucket())
    target = _CleanupTarget(kind="asset", identifier=storage_key, backend_override=norm_backend)
    if target in bucket.already_cleaned_on_rollback:
        return
    op = bucket.rollback_ops.pop(target, None) or _ScheduledOp(
        target=target,
        asset_storage=storage,
        asset_storage_getter=storage_getter or get_asset_storage,
    )
    bucket.already_cleaned_on_rollback.add(target)
    _execute_cleanup_ops(db, state, [op], phase="immediate_service_error")
