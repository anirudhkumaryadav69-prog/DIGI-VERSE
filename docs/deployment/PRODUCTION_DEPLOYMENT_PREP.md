# DIGI-VERSE — Production Deployment Guide (Render + Managed PG 17 + Backblaze B2 + Vercel)

## 1. Verified Render Web Service Settings

- **Root Directory**: `backend`
- **Runtime**: Python `3.12` (pinned via `backend/.python-version`)
- **Build Command**: `pip install --no-cache-dir -r requirements.txt`
- **Pre-Deploy Command**: `alembic upgrade head`
- **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT --workers 1 --proxy-headers`
- **Health Check Endpoint**: `/api/health` (executes `SELECT 1`; use `/api/ready` for smoke-test verification of capability states)
- **PostgreSQL**: Render Managed PostgreSQL `17` (`DB_SSLMODE=require` secures internal `dpg-*-a` URLs injected by Render's `fromDatabase` connection string without mutating query parameters)

### Worker Memory & Lifecycle Evaluation (`--workers 1` on Starter)

- **Lifecycle**: FastAPI `lifespan()` validates configuration cleanly, and auth sessions plus rate-limit buckets (`RATE_LIMIT_USE_DB=True`) persist in PostgreSQL rather than in-process memory.
- **Initial Starter Configuration**: `--workers 1` is the initial Render Starter (512 MB RAM) configuration because uploaded public images (up to 5 MB) are buffered in heap RAM before writing to Backblaze B2 and container RAM usage has not yet been benchmarked under live traffic.
- **Scaling Workers**: Increasing `--workers` above `1` (or adding concurrent upload load) requires actual production RSS memory and concurrency benchmarking, and may require upgrading beyond the 512 MB Starter plan.

## 2. Final Vercel Proxy Configuration (`frontend/vercel.json`)

**Do not modify `frontend/vercel.json` until the Render Web Service hostname is live.**
Once `<RENDER_API_HOST>` (for example `digiverse-api.onrender.com`) is assigned by Render, replace `frontend/vercel.json` with:

```json
{
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "no-store, no-cache, must-revalidate" }
      ]
    },
    {
      "source": "/api/uploads/images/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=86400" }
      ]
    }
  ],
  "rewrites": [
    {
      "source": "/api/:path*",
      "destination": "https://<RENDER_API_HOST>/api/:path*"
    },
    {
      "source": "/((?!api(?:/|$)).*)",
      "destination": "/index.html"
    }
  ]
}
```

### Vercel + Cookie Security Notes

- Leave `VITE_API_BASE_URL` unset (or `/api`) on Vercel so browser requests remain strictly same-origin.
- Leave `COOKIE_DOMAIN` **unset** on Render so browsers enforce host-only cookies scoped strictly to the Vercel origin.
- Set `CORS_ORIGINS` to `["https://<YOUR_VERCEL_DOMAIN>"]` and `ALLOWED_HOSTS` to `["<RENDER_API_HOST>"]` (plus any Vercel-forwarded host if applicable).
- `HttpOnly`, `Secure=True`, customer/CSRF `SameSite=Lax`, admin `SameSite=Strict`, and double-submit `X-CSRF-Token` validation remain fully active without weakening.
- *Proxy payload limit note*: Vercel serverless rewrites typically enforce a ~4.5 MB request body ceiling. Standard API calls and <5 MB images work through Vercel rewrites; for >5 MB private digital asset uploads (up to 100 MB), use a custom domain (`api.<yourdomain>`) or direct presigned Backblaze B2 / S3 uploads in a future phase.

## 3. Backblaze B2 Bucket Separation, Lifecycle Policy & Image Migration Plan

- **Credential Isolation (Mandatory)**: Provision **two separate, bucket-restricted Backblaze B2 Application Keys** (Read & Write, scoped strictly to their respective private bucket, with no permission to list all bucket names and no filename prefix restriction):
  - `ASSET_STORAGE_ACCESS_KEY` / `ASSET_STORAGE_SECRET_KEY`: scoped strictly to `digiverse-prod-private-assets` only (no access to product/branding images).
  - `IMAGE_STORAGE_ACCESS_KEY` / `IMAGE_STORAGE_SECRET_KEY`: scoped strictly to `digiverse-prod-images` only (no access to private digital assets).
  - Public image storage never inherits or falls back to private asset credentials.
- **Private Digital Assets (`ASSET_STORAGE_BACKEND=s3`)**:
  - Dedicated private bucket: `digiverse-prod-private-assets` (Private, Encryption Enabled, Object Lock Disabled), `ASSET_STORAGE_REGION=eu-central-003`, `ASSET_STORAGE_ENDPOINT_URL=https://s3.eu-central-003.backblazeb2.com`, `ASSET_STORAGE_USE_PATH_STYLE=true`, `ASSET_STORAGE_TIMEOUT_SECONDS=60`.
  - Delivered exclusively via authenticated, single-use, 5-minute signed JWT grants (`/api/downloads/{download_id}/file?token=...`).
- **Product & Branding Images (`IMAGE_STORAGE_BACKEND=s3`)**:
  - Dedicated private bucket: `digiverse-prod-images` (Private, Encryption Enabled, Object Lock Disabled; must differ from `ASSET_STORAGE_BUCKET`), `IMAGE_STORAGE_REGION=eu-central-003`, `IMAGE_STORAGE_ENDPOINT_URL=https://s3.eu-central-003.backblazeb2.com`, `IMAGE_STORAGE_USE_PATH_STYLE=true`, `IMAGE_STORAGE_PREFIX=public-images`.
  - Uploaded via `POST /api/admin/.../images`, `POST /api/admin/uploads/images`, and `POST /api/seller/branding-image`, persisted under `public-images/<uuid32>.<ext>`, and streamed through the backend proxy route `GET /api/uploads/images/{filename}` — preserving 100% of existing database URLs and private bucket security with zero schema changes.
  - Both `ASSET_STORAGE_BACKEND` and `IMAGE_STORAGE_BACKEND` reject `local` in `production`.

### Backblaze B2 Storage Lifecycle & Cost Risk (`Keep all versions`)

- Both `digiverse-prod-private-assets` and `digiverse-prod-images` currently use B2 lifecycle **`Keep all versions`**.
- **Cost implication**: Because `S3SigV4Client.delete_object()` issues `DELETE /<bucket>/<key>` without a `versionId`, Backblaze B2 writes a **hide marker** (S3 delete marker) rather than permanently destroying historical file versions. Subsequent `GET` / `HEAD` calls return `404` as expected, but replaced or deleted objects remain stored as prior/hidden versions and continue to incur Backblaze B2 storage charges indefinitely.
- **Recommended follow-up**: Once live operations are verified, configure a B2 lifecycle policy (e.g., *"Keep prior versions for [N] days"*) to expire noncurrent/hidden versions automatically while keeping both buckets **Private** and **Object Lock Disabled**.

### Migrating Existing Local Public Images (Future Cutover Step)

1. Confirm whether any production database rows (`categories`, `products`, `product_images`, `seller_profiles`, `banners`, `advertisement_videos`) reference `/api/uploads/images/<filename>` assets stored only on local disk (`backend/uploads/images/` contains 219 local dev/test image files totaling 1,241,199 bytes; production DB references must be verified before cutover).
2. Upload any production-referenced files from local `backend/uploads/images/<uuid32>.<ext>` into `digiverse-prod-images` under key `public-images/<uuid32>.<ext>` (preserving filenames verbatim and without deleting local copies until verified).
3. Verify `HEAD` parity against DB URLs (`/api/uploads/images/<filename>`), then switch Render `IMAGE_STORAGE_BACKEND=s3` and `ASSET_STORAGE_BACKEND=s3`.

## 4. Provider States & Feature Availability When Unconfigured

| Integration | Safe Pre-Launch Production Setting | Behavior When Disabled |
|---|---|---|
| Razorpay | `PAYMENTS_ENABLED=False`, `PAYMENT_PROVIDER=disabled` | Core catalog/cart/auth boot normally; `/api/checkout`, `/api/payments/verify`, `/api/payments/webhook`, `/api/orders/{id}/retry-payment` return `503`. Test keys (`rzp_test_*`) are never treated as live. |
| Backblaze B2 | `ASSET_STORAGE_BACKEND=disabled`, `IMAGE_STORAGE_BACKEND=disabled` | Never falls back to local disk; upload and retrieval endpoints fail closed (`503`). |
| Resend Email | `EMAIL_ENABLED=False` | Core marketplace boots; `/api/auth/forgot-password` returns `503` without enumeration or fake emails; transactional checkout emails log safely without blocking; email campaigns fail closed (`email_disabled`). |
| WhatsApp OTP | `OTP_DELIVERY_PROVIDER=disabled`, `WHATSAPP_OTP_ENABLED=False` | Registration succeeds cleanly (`otp_delivery_status="disabled"`, `is_phone_verified=False`); `/api/auth/otp/send` and phone-change OTP return `503`; `/api/auth/verified-access` remains strictly `403`. |
