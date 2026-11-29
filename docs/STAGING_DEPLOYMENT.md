# DIGI-VERSE Staging Deployment Architecture & Hosting Guide

> [!IMPORTANT]
> **Cost & Infrastructure Approval Required Before Provisioning**
> Do **not** provision paid cloud services, custom domains, or external API keys automatically. Select a hosting option below, provision the staging resources in your cloud account, and supply the staging credentials in your platform secret manager.

---

## 1. Hosting Strategy Comparison & Recommendation

| Option | Services Required | Estimated Cost Tier | TLS & HTTPS | Worker Support | Cookie / Origin Handling | Recommendation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Option A: Render Blueprint (`render.yaml`) + Backblaze B2** | Render Web Service + Background Worker + Managed PostgreSQL 17 + Render Static Site + Backblaze B2 | Starter / Low monthly managed tier (or free static site + paid PG/worker) | Automatic managed TLS | Native background worker (`python -m app.worker`) | Static site rewrite `/api/*` -> backend (`SameSite=Strict` safe) | **Recommended primary staging topology** |
| **Option B: Railway / Fly.io + Vercel** | Vercel Frontend + Railway/Fly API & Worker + Managed PG + Backblaze B2 / S3 | Usage-based / Hobby tier | Automatic TLS on both hosts | Dedicated worker service via `Procfile` | `frontend/vercel.json` rewrites `/api/(.*)` -> API (`SameSite=Strict` safe) | **Recommended if you prefer Vercel CDN** |
| **Option C: Docker Compose Single-Host VPS** | 1 Linux VM (`docker-compose.staging.yml`) behind Caddy/Nginx TLS | Flat monthly VPS | Managed by host reverse proxy (Caddy/Nginx + Let's Encrypt) | `worker` container (`python -m app.worker`) | Nginx proxies `/api/` and `/uploads/` on same origin | **Best for self-hosted container staging** |

---

## 2. Logical Staging Architecture

```mermaid
flowchart LR
    User["Browser / Client (HTTPS)"] --> Edge["Same-Origin Edge Proxy / Static SPA"]
    Edge -- "/ (SPA try_files -> index.html)" --> Static["Built Vite React Bundle (frontend/dist)"]
    Edge -- "/api/* & /uploads/*" --> API["FastAPI Web Service (uvicorn --workers 2 --proxy-headers)"]
    API -- "SQLAlchemy + PG Rate Limiter" --> PG[("Managed Staging PostgreSQL 17")]
    API -- "SigV4 HTTPS Private Objects" --> S3[("Private Backblaze B2 / S3 Buckets")]
    API -- "Create Order / Verify Signature / Refund" --> RZP["Razorpay Test Mode (rzp_test_...)"]
    Worker["Background Worker (python -m app.worker)"] -- "SKIP LOCKED Polling" --> PG
    Worker -- "Email Dispatch" --> Resend["Resend API"]
    Worker -- "WhatsApp Dispatch" --> Meta["Meta WhatsApp Cloud API"]
    RZP -- "POST /api/payments/webhook" --> API
    Resend -- "POST /api/webhooks/email" --> API
    Meta -- "GET/POST /api/webhooks/whatsapp" --> API
```

---

## 3. Process Separation (API vs Migration vs Worker)

Running `uvicorn` and background jobs in separate processes prevents duplicated campaign dispatches and avoids blocking web workers:

1. **Pre-Deploy Migration Step** (`release` in `backend/Procfile` / `preDeployCommand` in `render.yaml`):
   ```bash
   alembic upgrade head
   ```
   Runs once per deployment **before** the new API and worker processes start serving traffic.
2. **Web API Process** (`web` in `backend/Procfile` / `backend/Dockerfile`):
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2 --proxy-headers
   ```
   Handles synchronous customer/admin HTTP requests, `/api/ready` readiness checks, private asset streaming, and external webhooks.
3. **Background Campaign Worker** (`worker` in `backend/Procfile`):
   ```bash
   python -m app.worker
   ```
   Polls PostgreSQL with `FOR UPDATE SKIP LOCKED`, dispatches queued marketing emails/WhatsApp messages with exponential backoff, and tracks stale lock recovery.

---

## 4. Same-Origin Cookie Compatibility (`SameSite=Strict`)

DIGI-VERSE issues `ADMIN_ACCESS_COOKIE` and `ADMIN_REFRESH_COOKIE` with `SameSite=Strict` and customer auth/CSRF cookies with `SameSite=Lax`, and sets `COOKIE_SECURE=True` in staging and production (`backend/app/core/security.py`).

To ensure browser cookies are accepted and sent on every authenticated API call:

- **Approach 1 (Recommended — Same-Origin Proxy)**:
  Serve the frontend on `https://staging.your-domain.example` with `VITE_API_BASE_URL=/api`, and configure your edge proxy (`frontend/nginx.staging.conf`, `render.yaml` rewrite rule, or environment-specific Vercel rewrites) to proxy `/api/*` to the FastAPI backend. The browser communicates solely with one HTTPS origin, so `SameSite=Strict` and `SameSite=Lax` cookies work without cross-origin restrictions.
  - **Vercel Environment-Specific Configuration Strategy**: [frontend/vercel.json](file:///d:/PROJECTS/DIGI%20VERSE/frontend/vercel.json) intentionally stores only the SPA fallback (`/(.*) -> /index.html`) with no hardcoded backend hostnames. For Vercel deployments paired with a separate backend host, either:
    1. Route `/api/*` at your custom domain's HTTP edge reverse proxy (for example, a Cloudflare Worker reverse proxy—unrelated to object storage) directly to your environment's backend origin while routing all other paths to Vercel; **or**
    2. In your CI/deploy step per environment (`Preview` / `Staging` / `Production`), prepend the environment-specific `/api/(.*)` rewrite rule into `vercel.json` before `vercel deploy` (never committing placeholder destinations):
       ```json
       {
         "rewrites": [
           { "source": "/api/(.*)", "destination": "<BACKEND_HTTPS_ORIGIN>/api/$1" },
           { "source": "/(.*)", "destination": "/index.html" }
         ]
       }
       ```
       (Note: uploaded images are served under `/api/uploads/images/{filename}`, so the `/api/(.*)` rule covers both API calls and uploaded images.)
- **Approach 2 (Subdomain Split on Custom Domain)**:
  If hosting `https://app-staging.your-domain.example` and `https://api-staging.your-domain.example` on separate subdomains under the same registrable domain, set `COOKIE_DOMAIN=.your-domain.example` in backend secrets and `VITE_API_BASE_URL=https://api-staging.your-domain.example/api` at frontend build time. Note that `SameSite=Strict` admin cookies treat distinct public suffixes (for example `*.vercel.app` -> `*.onrender.com`) as cross-site, so avoid cross-site deployments without a same-origin proxy or shared custom domain.

---

## 5. Persistent Cover Image Storage Note

Private digital product downloads use `S3PrivateAssetStorageProvider` (`ASSET_STORAGE_BACKEND=s3`), and production/staging images support `S3ImageStorageProvider` (`IMAGE_STORAGE_BACKEND=s3`, served via `/api/uploads/images/{filename}`). If running local image storage in non-production container environments (`IMAGE_STORAGE_BACKEND=local`), mount a persistent volume at `/app/uploads` so uploaded product covers persist across redeploys.

---

## 6. Deployment Steps (Render Blueprint Example)

1. Provision private **Backblaze B2** buckets (`digiverse-staging-private-assets` and `digiverse-staging-images`) with Public Access disabled and separate bucket-restricted application keys.
2. Push this repository to your Git provider and connect `render.yaml` on Render.
3. Populate the secret environment variables in Render (`JWT_SECRET_KEY`, `ADMIN_JWT_SECRET_KEY`, `ASSET_STORAGE_*`, `RAZORPAY_*`, `RESEND_*`, `WHATSAPP_*`, `INITIAL_ADMIN_PASSWORD`, `CORS_ORIGINS`, `ALLOWED_HOSTS`).
4. Replace `staging.your-domain.example` and `digiverse-staging-api.onrender.com` placeholders in `render.yaml` / `frontend/nginx.staging.conf`, and configure environment-specific `/api/(.*)` routing for Vercel (via CI-injected `vercel.json` or edge proxy).
5. Run the pre-flight verification script from the backend environment:
   ```bash
   python scripts/verify_staging_readiness.py --check-storage
   ```
6. Rotate `INITIAL_ADMIN_PASSWORD` immediately after verifying the initial admin sign-in.
