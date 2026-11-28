"""Stage B.3.1.2 tests: Transaction-safe R2/local object storage lifecycle guarantees."""
from __future__ import annotations

import io
import uuid
from contextlib import contextmanager
from decimal import Decimal
from pathlib import Path

import pytest
from sqlalchemy import event, select

from app.core.config import settings
from app.core.database import get_db
from app.core.security import CSRF_COOKIE_NAME, CSRF_HEADER_NAME
from app.main import app
from app.models.catalog import Category, Product, ProductImage
from app.models.content import Banner
from app.models.enums import ProductApprovalStatus, SellerApplicationStatus
from app.models.seller import SellerProfile
from app.services import catalog_service, seller_service
from app.services.admin_auth_service import provision_initial_admin
from app.services.asset_storage_service import (
    AssetStorageError,
    LocalPrivateAssetStorageProvider,
)
from app.services.storage_cleanup import (
    schedule_post_commit_asset_delete,
    schedule_post_commit_image_delete,
    schedule_rollback_image_delete,
)
from app.services.storage_service import (
    ImageStorageDeleteError,
    LocalImageStorageProvider,
)

PNG_BYTES = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR" + (b"\x00" * 32)


def _make_pdf_bytes(title: str = "Lifecycle Asset") -> bytes:
    return (
        f"%PDF-1.4\n1 0 obj << /Type /Catalog /Title ({title}) >> endobj\n%%EOF\n"
    ).encode("ascii")


def _csrf(client) -> dict[str, str]:
    tok = client.cookies.get(CSRF_COOKIE_NAME)
    return {CSRF_HEADER_NAME: tok} if tok else {}


def _login_admin(client, db) -> dict[str, str]:
    init_pw = "AdminInitial#2026!"
    new_pw = "AdminActive#2027!"
    provision_initial_admin(db, initial_password_override=init_pw)
    r = client.post("/api/admin/auth/login", json={"username": "Aayan", "password": init_pw})
    if r.status_code == 401:
        r = client.post("/api/admin/auth/login", json={"username": "Aayan", "password": new_pw})
    assert r.status_code == 200
    if r.json()["must_change_password"]:
        r2 = client.post(
            "/api/admin/auth/change-password",
            json={"current_password": init_pw, "new_password": new_pw},
            headers=_csrf(client),
        )
        assert r2.status_code == 200
    return _csrf(client)


def _register_and_login_customer(client, name: str = "Seller User") -> tuple[dict[str, str], dict]:
    suffix = uuid.uuid4().hex[:8]
    r = client.post(
        "/api/auth/register",
        json={
            "full_name": name,
            "email": f"seller-{suffix}@example.test",
            "phone_number": f"+9196{str(uuid.uuid4().int)[:8]}",
            "password": "CustomerPass#2026!",
        },
    )
    assert r.status_code == 201
    return _csrf(client), r.json()["customer"]


@contextmanager
def _with_production_rollback_get_db(db):
    """Mirror production `get_db()` rollback-on-exception behavior for route-level tests."""
    prev = app.dependency_overrides.get(get_db)

    def _override():
        try:
            yield db
        except Exception:
            db.rollback()
            raise

    app.dependency_overrides[get_db] = _override
    try:
        yield
    finally:
        if prev is not None:
            app.dependency_overrides[get_db] = prev
        else:
            app.dependency_overrides.pop(get_db, None)


def _fail_next_commit(db, message: str = "Simulated route db.commit() failure") -> None:
    @event.listens_for(db, "before_commit", once=True)
    def _boom(_session):
        raise RuntimeError(message)


class _RecordingImageProvider(LocalImageStorageProvider):
    def __init__(self, root: Path, *, fail_delete: bool = False):
        super().__init__(base_dir=root)
        self.saved_urls: list[str] = []
        self.deleted_urls: list[str] = []
        self.fail_delete = fail_delete

    def save_image(self, upload) -> str:
        url = super().save_image(upload)
        self.saved_urls.append(url)
        return url

    def delete_image(self, image_url: str) -> bool:
        self.deleted_urls.append(image_url)
        if self.fail_delete:
            raise ImageStorageDeleteError("Simulated R2 image delete error")
        return super().delete_image(image_url)


class _RecordingAssetProvider(LocalPrivateAssetStorageProvider):
    def __init__(self, root: Path, *, fail_delete: bool = False):
        super().__init__(base_dir=root)
        self.saved_keys: list[str] = []
        self.deleted_keys: list[str] = []
        self.fail_delete = fail_delete

    def save(self, file_obj, storage_key: str, content_type: str, size_bytes: int, sha256_hex=None):
        meta = super().save(file_obj, storage_key, content_type, size_bytes, sha256_hex=sha256_hex)
        self.saved_keys.append(meta.storage_key)
        return meta

    def delete(self, storage_key: str) -> None:
        self.deleted_keys.append(storage_key)
        if self.fail_delete:
            raise AssetStorageError("Simulated R2 asset delete error")
        super().delete(storage_key)


def _seed_local_image(root: Path, provider: _RecordingImageProvider) -> str:
    root.mkdir(parents=True, exist_ok=True)
    fname = f"{uuid.uuid4().hex}.png"
    (root / fname).write_bytes(PNG_BYTES)
    return f"/api/uploads/images/{fname}"


def _image_path(root: Path, url: str) -> Path:
    return root / url.rsplit("/", 1)[-1]


def test_route_commit_failure_cleans_new_product_image_and_preserves_old_on_replace(
    api_client, db, make_category, make_product, monkeypatch, tmp_path
):
    img_root = tmp_path / "imgs"
    provider = _RecordingImageProvider(img_root)
    monkeypatch.setattr(catalog_service, "get_image_storage", lambda: provider)

    admin_headers = _login_admin(api_client, db)
    cat = make_category(name="RouteTx Cat", slug=f"routetx-{uuid.uuid4().hex[:6]}", is_active=True)
    prod = make_product(category=cat, name="RouteTx Prod", slug=f"routetx-p-{uuid.uuid4().hex[:6]}")
    db.commit()

    with _with_production_rollback_get_db(db):
        # 1. Product image upload route commits -> fails at db.commit() -> new image cleaned up
        _fail_next_commit(db, "Commit failed on image upload")
        with pytest.raises(RuntimeError, match="Commit failed on image upload"):
            api_client.post(
                f"/api/admin/products/{prod.id}/images",
                files={"file": ("u1.png", io.BytesIO(PNG_BYTES), "image/png")},
                headers=admin_headers,
            )
        assert len(provider.saved_urls) == 1
        failed_upload_url = provider.saved_urls[0]
        assert provider.deleted_urls == [failed_upload_url]
        assert not _image_path(img_root, failed_upload_url).exists()
        assert db.scalars(select(ProductImage).where(ProductImage.product_id == prod.id)).all() == []

        # 2. Successful upload retains image in storage and DB
        r_ok = api_client.post(
            f"/api/admin/products/{prod.id}/images",
            files={"file": ("u2.png", io.BytesIO(PNG_BYTES), "image/png")},
            headers=admin_headers,
        )
        assert r_ok.status_code == 201
        img_id = r_ok.json()["id"]
        old_url = r_ok.json()["image_url"]
        assert _image_path(img_root, old_url).is_file()

        # 3. Product image replacement fails at route commit -> old image preserved, new image deleted
        before_del_count = len(provider.deleted_urls)
        _fail_next_commit(db, "Commit failed on image replace")
        with pytest.raises(RuntimeError, match="Commit failed on image replace"):
            api_client.put(
                f"/api/admin/products/{prod.id}/images/{img_id}",
                files={"file": ("rep_fail.png", io.BytesIO(PNG_BYTES), "image/png")},
                headers=admin_headers,
            )
        new_failed_rep = provider.saved_urls[-1]
        assert provider.deleted_urls[before_del_count:] == [new_failed_rep]
        assert not _image_path(img_root, new_failed_rep).exists()
        assert _image_path(img_root, old_url).is_file()
        db.expire_all()
        assert db.get(ProductImage, uuid.UUID(img_id)).image_url == old_url

        # 4. Successful replacement commit deletes old image ONLY after commit
        r_rep = api_client.put(
            f"/api/admin/products/{prod.id}/images/{img_id}",
            files={"file": ("rep_ok.png", io.BytesIO(PNG_BYTES), "image/png")},
            headers=admin_headers,
        )
        assert r_rep.status_code == 200
        new_ok_rep = r_rep.json()["image_url"]
        assert new_ok_rep != old_url
        assert _image_path(img_root, new_ok_rep).is_file()
        assert not _image_path(img_root, old_url).exists()
        assert provider.deleted_urls.count(old_url) == 1


def test_category_and_seller_branding_commit_failure_preserves_old_images(
    api_client, db, monkeypatch, tmp_path
):
    img_root = tmp_path / "cat_seller_imgs"
    provider = _RecordingImageProvider(img_root)
    monkeypatch.setattr(catalog_service, "get_image_storage", lambda: provider)
    monkeypatch.setattr(seller_service, "get_image_storage", lambda: provider)

    admin_headers = _login_admin(api_client, db)
    cat_old = _seed_local_image(img_root, provider)
    cat_new = _seed_local_image(img_root, provider)
    cat = Category(name="Cat Commit", slug=f"cat-commit-{uuid.uuid4().hex[:6]}", image_url=cat_old, is_active=True)
    db.add(cat)
    db.commit()

    with _with_production_rollback_get_db(db):
        # Category replacement commit failure preserves old image
        _fail_next_commit(db, "Commit failed on category update")
        with pytest.raises(RuntimeError, match="Commit failed on category update"):
            api_client.patch(
                f"/api/admin/categories/{cat.id}",
                json={"image_url": cat_new},
                headers=admin_headers,
            )
        assert _image_path(img_root, cat_old).is_file()
        assert provider.deleted_urls == []
        db.expire_all()
        assert db.get(Category, cat.id).image_url == cat_old

        # Subsequent successful category commit deletes old image
        r_cat = api_client.patch(
            f"/api/admin/categories/{cat.id}",
            json={"image_url": cat_new},
            headers=admin_headers,
        )
        assert r_cat.status_code == 200
        assert not _image_path(img_root, cat_old).exists()
        assert _image_path(img_root, cat_new).is_file()

        # Seller profile branding replacement commit failure preserves old logo & banner
        api_client.cookies.clear()
        cust_headers, cust = _register_and_login_customer(client=api_client, name="Brand Seller")
        logo_old = _seed_local_image(img_root, provider)
        banner_old = _seed_local_image(img_root, provider)
        logo_new = _seed_local_image(img_root, provider)
        banner_new = _seed_local_image(img_root, provider)
        seller = SellerProfile(
            customer_id=uuid.UUID(cust["id"]),
            store_name="Tx Seller Store",
            store_slug=f"tx-seller-{uuid.uuid4().hex[:6]}",
            seller_display_name="Tx Seller",
            contact_email=cust["email"],
            country="IN",
            business_type="individual",
            logo_url=logo_old,
            banner_url=banner_old,
            application_status=SellerApplicationStatus.APPROVED,
        )
        db.add(seller)
        db.commit()

        _fail_next_commit(db, "Commit failed on seller profile")
        with pytest.raises(RuntimeError, match="Commit failed on seller profile"):
            api_client.patch(
                "/api/seller/profile",
                json={"logo_url": logo_new, "banner_url": banner_new},
                headers=cust_headers,
            )
        assert _image_path(img_root, logo_old).is_file()
        assert _image_path(img_root, banner_old).is_file()
        db.expire_all()
        reloaded = db.get(SellerProfile, seller.id)
        assert reloaded.logo_url == logo_old
        assert reloaded.banner_url == banner_old

        # Successful seller profile commit cleans both replaced images
        r_prof = api_client.patch(
            "/api/seller/profile",
            json={"logo_url": logo_new, "banner_url": banner_new},
            headers=cust_headers,
        )
        assert r_prof.status_code == 200
        assert not _image_path(img_root, logo_old).exists()
        assert not _image_path(img_root, banner_old).exists()
        assert _image_path(img_root, logo_new).is_file()
        assert _image_path(img_root, banner_new).is_file()


def test_rejected_seller_resubmission_commit_failure_preserves_old_branding(
    api_client, db, monkeypatch, tmp_path
):
    img_root = tmp_path / "resubmit_imgs"
    provider = _RecordingImageProvider(img_root)
    monkeypatch.setattr(seller_service, "get_image_storage", lambda: provider)

    cust_headers, cust = _register_and_login_customer(client=api_client, name="Rejected Applicant")
    logo_old = _seed_local_image(img_root, provider)
    banner_old = _seed_local_image(img_root, provider)
    logo_new = _seed_local_image(img_root, provider)
    banner_new = _seed_local_image(img_root, provider)

    rejected = SellerProfile(
        customer_id=uuid.UUID(cust["id"]),
        store_name="Rejected Store",
        store_slug=f"rejected-store-{uuid.uuid4().hex[:6]}",
        seller_display_name="Rejected Seller",
        contact_email=cust["email"],
        country="IN",
        business_type="individual",
        logo_url=logo_old,
        banner_url=banner_old,
        application_status=SellerApplicationStatus.REJECTED,
        rejection_reason="Incomplete details",
    )
    db.add(rejected)
    db.commit()

    payload = {
        "store_name": "Resubmitted Store",
        "seller_display_name": "Resubmitted Seller",
        "store_description": "Updated store description.",
        "application_description": "Updated application details.",
        "logo_url": logo_new,
        "banner_url": banner_new,
        "contact_email": cust["email"],
        "country": "IN",
        "business_type": "individual",
        "product_categories": ["Templates"],
    }

    with _with_production_rollback_get_db(db):
        _fail_next_commit(db, "Commit failed on rejected resubmission")
        with pytest.raises(RuntimeError, match="Commit failed on rejected resubmission"):
            api_client.post("/api/seller/application", json=payload, headers=cust_headers)
        assert _image_path(img_root, logo_old).is_file()
        assert _image_path(img_root, banner_old).is_file()
        assert provider.deleted_urls == []
        db.expire_all()
        persisted = db.get(SellerProfile, rejected.id)
        assert persisted.application_status == SellerApplicationStatus.REJECTED
        assert persisted.logo_url == logo_old

        r_ok = api_client.post("/api/seller/application", json=payload, headers=cust_headers)
        assert r_ok.status_code == 201
        assert not _image_path(img_root, logo_old).exists()
        assert not _image_path(img_root, banner_old).exists()
        assert _image_path(img_root, logo_new).is_file()
        assert _image_path(img_root, banner_new).is_file()


def test_private_asset_upload_replace_and_delete_commit_failures(
    api_client, db, make_category, make_product, monkeypatch, tmp_path
):
    asset_root = tmp_path / "assets"
    asset_provider = _RecordingAssetProvider(asset_root)
    monkeypatch.setattr(catalog_service, "get_asset_storage", lambda *_args, **_kwargs: asset_provider)

    admin_headers = _login_admin(api_client, db)
    cat = make_category(name="AssetTx Cat", slug=f"asset-tx-{uuid.uuid4().hex[:6]}", is_active=True)
    prod = make_product(category=cat, name="AssetTx Prod", slug=f"asset-tx-p-{uuid.uuid4().hex[:6]}")
    db.commit()

    pdf1 = _make_pdf_bytes("First PDF")
    pdf2 = _make_pdf_bytes("Second PDF")

    with _with_production_rollback_get_db(db):
        # 1. Initial upload fails at db.commit() -> new asset cleaned up
        _fail_next_commit(db, "Commit failed on initial asset upload")
        with pytest.raises(RuntimeError, match="Commit failed on initial asset upload"):
            api_client.post(
                f"/api/admin/products/{prod.id}/asset",
                files={"file": ("v1.pdf", io.BytesIO(pdf1), "application/pdf")},
                headers=admin_headers,
            )
        failed_key1 = asset_provider.saved_keys[-1]
        assert asset_provider.deleted_keys == [failed_key1]
        assert not (asset_root / failed_key1).exists()
        db.expire_all()
        assert db.get(Product, prod.id).asset_storage_key is None

        # 2. Successful initial upload
        r1 = api_client.post(
            f"/api/admin/products/{prod.id}/asset",
            files={"file": ("v1.pdf", io.BytesIO(pdf1), "application/pdf")},
            headers=admin_headers,
        )
        assert r1.status_code == 201
        db.expire_all()
        key1 = db.get(Product, prod.id).asset_storage_key
        assert key1 and (asset_root / key1).is_file()

        # 3. Replacement upload fails at db.commit() -> old asset kept, new asset cleaned
        before_dels = len(asset_provider.deleted_keys)
        _fail_next_commit(db, "Commit failed on asset replace")
        with pytest.raises(RuntimeError, match="Commit failed on asset replace"):
            api_client.post(
                f"/api/admin/products/{prod.id}/asset",
                files={"file": ("v2.pdf", io.BytesIO(pdf2), "application/pdf")},
                headers=admin_headers,
            )
        failed_key2 = asset_provider.saved_keys[-1]
        assert asset_provider.deleted_keys[before_dels:] == [failed_key2]
        assert not (asset_root / failed_key2).exists()
        assert (asset_root / key1).is_file()
        db.expire_all()
        assert db.get(Product, prod.id).asset_storage_key == key1

        # 4. Successful replacement deletes key1 only after commit
        r2 = api_client.post(
            f"/api/admin/products/{prod.id}/asset",
            files={"file": ("v2.pdf", io.BytesIO(pdf2), "application/pdf")},
            headers=admin_headers,
        )
        assert r2.status_code == 201
        db.expire_all()
        key2 = db.get(Product, prod.id).asset_storage_key
        assert key2 and key2 != key1
        assert (asset_root / key2).is_file()
        assert not (asset_root / key1).exists()

        # 5. Asset delete fails at db.commit() -> key2 stays intact
        _fail_next_commit(db, "Commit failed on asset delete")
        with pytest.raises(RuntimeError, match="Commit failed on asset delete"):
            api_client.delete(f"/api/admin/products/{prod.id}/asset", headers=admin_headers)
        assert (asset_root / key2).is_file()
        db.expire_all()
        assert db.get(Product, prod.id).asset_storage_key == key2

        # 6. Successful asset delete removes key2 after commit
        r_del = api_client.delete(f"/api/admin/products/{prod.id}/asset", headers=admin_headers)
        assert r_del.status_code == 200
        assert not (asset_root / key2).exists()


def test_image_and_product_delete_commit_failures_preserve_objects_and_cleanup_on_commit(
    api_client, db, make_category, make_product, monkeypatch, tmp_path
):
    img_root = tmp_path / "del_imgs"
    asset_root = tmp_path / "del_assets"
    img_provider = _RecordingImageProvider(img_root)
    asset_provider = _RecordingAssetProvider(asset_root)
    monkeypatch.setattr(catalog_service, "get_image_storage", lambda: img_provider)
    monkeypatch.setattr(catalog_service, "get_asset_storage", lambda *_args, **_kwargs: asset_provider)
    monkeypatch.setattr(seller_service, "get_image_storage", lambda: img_provider)
    monkeypatch.setattr(seller_service, "get_asset_storage", lambda *_args, **_kwargs: asset_provider)

    admin_headers = _login_admin(api_client, db)
    cat = make_category(name="DelTx Cat", slug=f"deltx-{uuid.uuid4().hex[:6]}", is_active=True)
    prod = make_product(category=cat, name="AdminDel Prod", slug=f"admdel-{uuid.uuid4().hex[:6]}")
    db.commit()

    with _with_production_rollback_get_db(db):
        # Upload image + asset cleanly
        r_img = api_client.post(
            f"/api/admin/products/{prod.id}/images",
            files={"file": ("p.png", io.BytesIO(PNG_BYTES), "image/png")},
            headers=admin_headers,
        )
        assert r_img.status_code == 201
        img_id = r_img.json()["id"]
        img_url = r_img.json()["image_url"]

        r_asset = api_client.post(
            f"/api/admin/products/{prod.id}/asset",
            files={"file": ("a.pdf", io.BytesIO(_make_pdf_bytes("Del PDF")), "application/pdf")},
            headers=admin_headers,
        )
        assert r_asset.status_code == 201
        db.expire_all()
        asset_key = db.get(Product, prod.id).asset_storage_key

        # Delete product image fails on commit -> file and row preserved
        _fail_next_commit(db, "Commit failed on product image delete")
        with pytest.raises(RuntimeError, match="Commit failed on product image delete"):
            api_client.delete(f"/api/admin/products/{prod.id}/images/{img_id}", headers=admin_headers)
        assert _image_path(img_root, img_url).is_file()
        assert db.get(ProductImage, uuid.UUID(img_id)) is not None

        # Delete entire admin product fails on commit -> BOTH image (referenced by ProductImage & Product.image_url) and asset preserved
        _fail_next_commit(db, "Commit failed on admin product delete")
        with pytest.raises(RuntimeError, match="Commit failed on admin product delete"):
            api_client.delete(f"/api/admin/products/{prod.id}", headers=admin_headers)
        assert _image_path(img_root, img_url).is_file()
        assert (asset_root / asset_key).is_file()
        assert db.get(Product, prod.id) is not None

        # Successful admin product delete deduplicates primary image URL (only 1 delete_image call!) & deletes asset
        r_del_prod = api_client.delete(f"/api/admin/products/{prod.id}", headers=admin_headers)
        assert r_del_prod.status_code == 200
        assert not _image_path(img_root, img_url).exists()
        assert not (asset_root / asset_key).exists()
        assert img_provider.deleted_urls.count(img_url) == 1
        assert asset_provider.deleted_keys.count(asset_key) == 1

        # Seller product deletion commit failure vs commit success
        api_client.cookies.clear()
        cust_headers, cust = _register_and_login_customer(client=api_client, name="Del Seller")
        seller = SellerProfile(
            customer_id=uuid.UUID(cust["id"]),
            store_name="Del Store",
            store_slug=f"del-store-{uuid.uuid4().hex[:6]}",
            seller_display_name="Del Owner",
            contact_email=cust["email"],
            country="IN",
            business_type="individual",
            application_status=SellerApplicationStatus.APPROVED,
        )
        db.add(seller)
        db.flush()
        s_img_url = _seed_local_image(img_root, img_provider)
        s_prod = Product(
            category_id=cat.id,
            seller_id=seller.id,
            approval_status=ProductApprovalStatus.DRAFT,
            name="SellerDel Prod",
            slug=f"seldel-{uuid.uuid4().hex[:6]}",
            original_price=Decimal("499.00"),
            image_url=s_img_url,
            is_active=False,
        )
        db.add(s_prod)
        db.commit()

        _fail_next_commit(db, "Commit failed on seller product delete")
        with pytest.raises(RuntimeError, match="Commit failed on seller product delete"):
            api_client.delete(f"/api/seller/products/{s_prod.id}", headers=cust_headers)
        assert _image_path(img_root, s_img_url).is_file()
        assert db.get(Product, s_prod.id) is not None

        r_s_del = api_client.delete(f"/api/seller/products/{s_prod.id}", headers=cust_headers)
        assert r_s_del.status_code == 200
        assert not _image_path(img_root, s_img_url).exists()


def test_cleanup_failure_never_hides_db_error_or_breaks_committed_state(
    api_client, db, make_category, make_product, monkeypatch, tmp_path
):
    img_root = tmp_path / "fail_cleanup_imgs"
    failing_provider = _RecordingImageProvider(img_root, fail_delete=True)
    monkeypatch.setattr(catalog_service, "get_image_storage", lambda: failing_provider)

    admin_headers = _login_admin(api_client, db)
    cat = make_category(name="FailClean Cat", slug=f"failclean-{uuid.uuid4().hex[:6]}", is_active=True)
    prod = make_product(category=cat, name="FailClean Prod", slug=f"failclean-p-{uuid.uuid4().hex[:6]}")
    db.commit()

    with _with_production_rollback_get_db(db):
        # 1. Commit failure + failing rollback cleanup -> original DB exception propagates!
        _fail_next_commit(db, "Original commit failure must survive")
        with pytest.raises(RuntimeError, match="Original commit failure must survive"):
            api_client.post(
                f"/api/admin/products/{prod.id}/images",
                files={"file": ("c1.png", io.BytesIO(PNG_BYTES), "image/png")},
                headers=admin_headers,
            )
        assert len(failing_provider.deleted_urls) == 1

        # 2. Successful upload followed by delete -> post-commit cleanup fails, yet route & commit succeed!
        ok_provider = _RecordingImageProvider(img_root, fail_delete=False)
        monkeypatch.setattr(catalog_service, "get_image_storage", lambda: ok_provider)
        r_up = api_client.post(
            f"/api/admin/products/{prod.id}/images",
            files={"file": ("c2.png", io.BytesIO(PNG_BYTES), "image/png")},
            headers=admin_headers,
        )
        assert r_up.status_code == 201
        img_id = r_up.json()["id"]

        monkeypatch.setattr(catalog_service, "get_image_storage", lambda: failing_provider)
        r_del = api_client.delete(
            f"/api/admin/products/{prod.id}/images/{img_id}",
            headers=admin_headers,
        )
        assert r_del.status_code == 200
        assert db.get(ProductImage, uuid.UUID(img_id)) is None

        # 3. Failing private asset rollback cleanup does not hide commit error, and failing post-commit asset cleanup preserves commit
        asset_root = tmp_path / "fail_cleanup_assets"
        failing_asset = _RecordingAssetProvider(asset_root, fail_delete=True)
        monkeypatch.setattr(catalog_service, "get_asset_storage", lambda *_args, **_kwargs: failing_asset)
        _fail_next_commit(db, "Original asset commit error must survive")
        with pytest.raises(RuntimeError, match="Original asset commit error must survive"):
            api_client.post(
                f"/api/admin/products/{prod.id}/asset",
                files={"file": ("a1.pdf", io.BytesIO(_make_pdf_bytes("A1")), "application/pdf")},
                headers=admin_headers,
            )
        assert len(failing_asset.deleted_keys) == 1

        ok_asset = _RecordingAssetProvider(asset_root, fail_delete=False)
        monkeypatch.setattr(catalog_service, "get_asset_storage", lambda *_args, **_kwargs: ok_asset)
        r_a_up = api_client.post(
            f"/api/admin/products/{prod.id}/asset",
            files={"file": ("a2.pdf", io.BytesIO(_make_pdf_bytes("A2")), "application/pdf")},
            headers=admin_headers,
        )
        assert r_a_up.status_code == 201
        monkeypatch.setattr(catalog_service, "get_asset_storage", lambda *_args, **_kwargs: failing_asset)
        r_a_del = api_client.delete(f"/api/admin/products/{prod.id}/asset", headers=admin_headers)
        assert r_a_del.status_code == 200
        db.expire_all()
        assert db.get(Product, prod.id).asset_storage_key is None


def test_shared_image_urls_protected_across_tables_and_rollback(
    api_client, db, make_category, make_product, monkeypatch, tmp_path
):
    img_root = tmp_path / "shared_imgs"
    provider = _RecordingImageProvider(img_root)
    monkeypatch.setattr(catalog_service, "get_image_storage", lambda: provider)

    admin_headers = _login_admin(api_client, db)
    shared_url = _seed_local_image(img_root, provider)
    other_url = _seed_local_image(img_root, provider)

    cat = make_category(name="Shared Cat", slug=f"shared-cat-{uuid.uuid4().hex[:6]}", is_active=True)
    cat.image_url = shared_url
    banner = Banner(heading="Shared Banner", image_url=shared_url, is_active=True)
    prod = make_product(category=cat, name="Shared Prod", slug=f"shared-p-{uuid.uuid4().hex[:6]}")
    db.add(banner)
    db.flush()
    db.add(ProductImage(product_id=prod.id, image_url=shared_url, display_order=0, is_primary=True))
    db.commit()

    with _with_production_rollback_get_db(db):
        # Changing category image away from shared_url MUST NOT delete shared_url because Banner & ProductImage reference it
        r_cat = api_client.patch(
            f"/api/admin/categories/{cat.id}",
            json={"image_url": other_url},
            headers=admin_headers,
        )
        assert r_cat.status_code == 200
        assert _image_path(img_root, shared_url).is_file()
        assert shared_url not in provider.deleted_urls

    # Even if registered for rollback cleanup directly, a committed Banner reference prevents deletion
    schedule_rollback_image_delete(db, shared_url, storage=provider)
    db.rollback()
    assert _image_path(img_root, shared_url).is_file()
    assert shared_url not in provider.deleted_urls

    # Shared private asset key referenced by another committed product is protected after commit
    asset_root = tmp_path / "shared_assets"
    asset_provider = _RecordingAssetProvider(asset_root)
    shared_key = "products/shared/kit.pdf"
    (asset_root / shared_key).parent.mkdir(parents=True, exist_ok=True)
    (asset_root / shared_key).write_bytes(_make_pdf_bytes("Shared Key"))
    prod2 = make_product(category=cat, name="Shared Asset P2", slug=f"shared-a2-{uuid.uuid4().hex[:6]}")
    prod2.asset_storage_key = shared_key
    db.commit()
    schedule_post_commit_asset_delete(db, shared_key, storage=asset_provider)
    db.commit()
    assert (asset_root / shared_key).is_file()
    assert shared_key not in asset_provider.deleted_keys


def test_nested_savepoints_and_deduplication_semantics(db, monkeypatch, tmp_path):
    img_root = tmp_path / "nested_imgs"
    provider = _RecordingImageProvider(img_root)
    outer_old = _seed_local_image(img_root, provider)
    outer_new = _seed_local_image(img_root, provider)
    inner_old = _seed_local_image(img_root, provider)
    inner_new = _seed_local_image(img_root, provider)
    sp_commit_old = _seed_local_image(img_root, provider)
    sp_commit_new = _seed_local_image(img_root, provider)

    # 1. Nested savepoint rollback cleans only inner_new and keeps outer_old, outer_new, inner_old intact
    schedule_post_commit_image_delete(db, outer_old, storage=provider)
    schedule_post_commit_image_delete(db, outer_old, storage=provider)  # duplicate post-commit op
    schedule_rollback_image_delete(db, outer_new, storage=provider)
    schedule_rollback_image_delete(db, outer_new, storage=provider)  # duplicate rollback op

    try:
        with db.begin_nested():
            schedule_post_commit_image_delete(db, inner_old, storage=provider)
            schedule_rollback_image_delete(db, inner_new, storage=provider)
            raise RuntimeError("Roll back inner savepoint")
    except RuntimeError:
        pass

    assert not _image_path(img_root, inner_new).exists()
    assert _image_path(img_root, inner_old).is_file()
    assert _image_path(img_root, outer_old).is_file()
    assert _image_path(img_root, outer_new).is_file()

    # 2. Nested savepoint commit MUST NOT delete sp_commit_old prematurely before root commit
    with db.begin_nested():
        schedule_post_commit_image_delete(db, sp_commit_old, storage=provider)
        schedule_rollback_image_delete(db, sp_commit_new, storage=provider)

    assert _image_path(img_root, sp_commit_old).is_file()
    assert _image_path(img_root, sp_commit_new).is_file()

    # 3. Root commit executes outer_old (once!) and sp_commit_old, preserves inner_old, outer_new, sp_commit_new
    db.commit()
    assert not _image_path(img_root, outer_old).exists()
    assert not _image_path(img_root, sp_commit_old).exists()
    assert _image_path(img_root, outer_new).is_file()
    assert _image_path(img_root, sp_commit_new).is_file()
    assert _image_path(img_root, inner_old).is_file()
    assert provider.deleted_urls.count(outer_old) == 1
    assert provider.deleted_urls.count(sp_commit_old) == 1
    assert provider.deleted_urls.count(inner_new) == 1

    # 4. Subsequent transaction on same Session executes cleanly without re-running previous tx cleanups
    prev_deleted = list(provider.deleted_urls)
    next_old = _seed_local_image(img_root, provider)
    sp_fail_old = _seed_local_image(img_root, provider)
    sp_fail_new = _seed_local_image(img_root, provider)
    schedule_post_commit_image_delete(db, next_old, storage=provider)
    with db.begin_nested():
        schedule_post_commit_image_delete(db, sp_fail_old, storage=provider)
        schedule_rollback_image_delete(db, sp_fail_new, storage=provider)
    # Root rollback cleans sp_fail_new (promoted from savepoint commit!) and preserves next_old & sp_fail_old
    db.rollback()
    assert _image_path(img_root, next_old).is_file()
    assert _image_path(img_root, sp_fail_old).is_file()
    assert not _image_path(img_root, sp_fail_new).exists()
    assert provider.deleted_urls == prev_deleted + [sp_fail_new]
