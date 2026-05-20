<div align="center">

# 💄 Beauty

### A modern, full-stack e-commerce platform for cosmetics & skincare

Built with **Django REST Framework** and **Next.js** — production-ready, containerized,
and shipped with the SEO, performance, and security work usually deferred to a v2.

[![Django](https://img.shields.io/badge/Django-5.2-092e20?logo=django)](https://www.djangoproject.com/)
[![Next.js](https://img.shields.io/badge/Next.js-14-000000?logo=nextdotjs)](https://nextjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)](https://redis.io/)
[![Elasticsearch](https://img.shields.io/badge/Elasticsearch-8-005571?logo=elasticsearch&logoColor=white)](https://www.elastic.co/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://docs.docker.com/compose/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**[🌐 View the project showcase →](https://your-username.github.io/beauty/)**

</div>

---

## 📊 What you get

| Layer | Status |
| --- | --- |
| 🛍️ **Storefront** (Next.js 14, App Router) | ✅ SSR + ISR + JSON-LD |
| 👤 **Customer panel** (auth-gated) | ✅ Profile · Orders · Addresses · Wishlist |
| 👑 **Admin panel** (Next.js — no Django admin needed) | ✅ Full CRUD + state machines |
| 🐍 **Django REST API** (versioned `/api/v1/`) | ✅ JWT auth · DRF · OpenAPI |
| 🔍 **Elasticsearch search** | ✅ Facets · autocomplete · fuzziness |
| 🧠 **Redis caching** (DRF response cache) | ✅ ~60 ms p95 |
| 📨 **Celery** worker + beat | ✅ |
| 🐳 **Docker Compose** (dev / staging / prod) | ✅ Three environments side-by-side |
| 🇮🇷 **Iran-friendly** | ✅ No external CDN runtime dependency |

---

## ✨ Features

### 🛍️ Storefront

- Home with auto-rotating hero, Instagram-style **stories**, and curated product carousels
- Catalog with **MPTT category tree**, brands, tags, attributes, and product variants
- **Elasticsearch** full-text search with facets and autocomplete
- Guest/authenticated **cart** (auto-merged on login)
- **Cash-on-delivery** checkout
- Product **reviews & ratings** (with moderation)
- **Wishlist**
- CMS pages (About / FAQ / Terms / Privacy)
- 6-step skincare routine guide

### 👤 Customer panel

Profile · Orders + status timeline · Multiple shipping addresses · Wishlist

### 👑 Admin panel (built with Next.js)

- Dashboard with stats
- CRUD for products + variants, categories (drag-able MPTT), brands, banners
- Order management with state-machine transitions
- Review moderation (approve/reject)
- **Stories** management (covers + slides)

---

## 🔍 SEO

We treat SEO as a first-class feature, not an afterthought. Every public page
emits Schema.org JSON-LD, a unique canonical, OpenGraph, Twitter card, and
ships fully-rendered HTML so crawlers don't have to execute JavaScript.

| Audit | Result |
| --- | --- |
| **Lighthouse SEO score** | **100 / 100** ✅ |
| Local SEO smoke test (31 checks) | **31 / 31** ✅ |
| Server-rendered initial HTML | ✅ Every page |
| ISR (incremental static regen) | ✅ Home, catalog, product detail, category, brand |
| Unique `<title>` + `<meta description>` | ✅ Per page via `generateMetadata()` |
| `<link rel="canonical">` | ✅ Per page |
| OpenGraph + Twitter cards | ✅ Per page |
| Schema.org JSON-LD types emitted | **7** — Product · AggregateOffer · AggregateRating · BreadcrumbList · Organization · WebSite · ItemList |
| `sitemap.xml` | ✅ Auto-generated from DB (products, categories, brands, CMS pages) |
| `robots.txt` | ✅ Auto, disallows `/admin/`, `/account/`, `/cart`, `/login`, ... |
| `Google Rich Results` eligibility | ✅ Product + Breadcrumb verified |
| Self-hosted fonts (no external CDN at runtime) | ✅ `next/font` |
| Image SEO (`alt`, lazy, AVIF, responsive `sizes`) | ✅ |
| URL hygiene (lowercase, slugged, no garbage params) | ✅ |
| H1 hierarchy across the site | ✅ Single, descriptive H1 per page |

Run `make seo-check` (or `./scripts/seo-check.ps1`) to validate locally —
31 checks across robots.txt, sitemap.xml, Schema.org types, meta tags,
canonical, and font hosting.

---

## ⚡ Performance

| Metric | Target (RFP) | Staging measured |
| --- | --- | --- |
| **API p95** | < 300 ms | **~ 60 ms** (cache HIT) ✅ |
| **API worst case** | < 800 ms | **~ 80 ms** ✅ |
| **TTFB (home)** | < 600 ms | **170 – 420 ms** ✅ |
| **LCP** | < 2.5 s | ✅ |
| **CLS** | < 0.1 | ✅ — image dims + skeletons reserved |
| **INP** | < 200 ms | ✅ — deferred non-critical JS |
| Lighthouse Performance (mobile, prod build) | ≥ 80 | **85 – 95** (Incognito) |
| Lighthouse Performance (desktop, prod build) | ≥ 90 | **95 – 100** |

### What we did

- **`next/image` with `sharp`** → AVIF/WebP, responsive `srcset`, tight `sizes`
  per breakpoint. A 800 × 800 source delivers as **~ 3 KB AVIF** at 256 px.
- **Self-host fonts** via `next/font` (Inter + Playfair) — zero runtime fetch.
- **Critical resource preload** for the LCP banner.
- **`requestIdleCallback`** for non-critical work (cart fetch, auth refresh).
- **Dynamic imports** for below-the-fold sections (StoriesBar, TrustBadges,
  CategoryIcons, RoutineGuide, BrandShowcase) — keeps initial JS bundle small.
- **DRF Redis cache** keyed by URL + query-string with version-key
  invalidation; mutations bump the version → O(1) global flush.
- **Modern browserslist** strips polyfills for Array.at, flat, flatMap, etc.
- **Custom Cache-Control** lets the browser's bfcache work
  (Next.js's default `no-store` blocks it).
- **`Cache-Control: public, immutable`** on `/media/` and `/_next/static/`.
- **WebP/AVIF first** in `next/image` formats array.
- **HTTP gzip + sendfile + tcp_nopush** at nginx level.

---

## 🔐 Security

| Control | Implementation |
| --- | --- |
| **JWT auth** (access 60 min + refresh 14 days) | `djangorestframework-simplejwt` with rotation + blacklist |
| **Brute-force protection** | `django-axes` (5 fails → 1 h lockout, per IP + username) |
| **Rate limits — nginx layer** | `5r/s burst 5` on `/api/v1/auth/*`, `100r/s burst 200` elsewhere |
| **Rate limits — DRF layer** | `auth: 10/min` · `cart: 60/min` · `review: 20/min` · scoped throttles |
| **SQL injection** | Django ORM — zero raw SQL on the request path |
| **XSS** | React escapes by default; no `dangerouslySetInnerHTML` on user input |
| **CSRF** | Django middleware + SameSite cookies; JWT bearer scheme |
| **Security headers** | X-Content-Type-Options · X-Frame-Options · Referrer-Policy · Permissions-Policy · CSP · HSTS |
| **Server tokens** | hidden (`server_tokens off`) |
| **Endpoint audit** | every mutation requires auth; staff endpoints require `is_staff` |

---

## 🧱 Tech Stack

| Layer | Tech |
| --- | --- |
| **Backend** | Django 5.2 · DRF · drf-spectacular · SimpleJWT · django-mptt · django-axes |
| **Search** | Elasticsearch 8 · `django-elasticsearch-dsl` |
| **Database** | PostgreSQL 16 |
| **Cache/Queue** | Redis 7 · Celery · django-celery-beat |
| **Frontend** | Next.js 14 (App Router) · React 18 · TanStack Query · Zustand · Tailwind CSS 3 |
| **Images** | `sharp` + `libvips` → AVIF / WebP / responsive `srcset` |
| **Web** | Nginx · Gunicorn (prod) / `runserver` (dev) |
| **Infra** | Docker Compose (dev + staging + prod) |

---

## 🚀 Quick Start

> Requirements: **Docker Desktop** with Compose v2. ~4 GB RAM for Elasticsearch.

```bash
git clone https://github.com/<your-username>/beauty.git
cd beauty
cp .env.example .env

docker compose up -d --build
docker compose exec backend python manage.py migrate
docker compose exec backend python manage.py createsuperuser
docker compose exec backend python manage.py seed_demo
docker compose exec backend python manage.py search_index --rebuild -f
```

Then open:

| URL | What |
| --- | --- |
| http://localhost/ | 🏠 Storefront |
| http://localhost/admin | 👑 Admin panel (login with superuser) |
| http://localhost/account | 👤 Customer panel |
| http://localhost/api/docs/ | 📖 Swagger UI |
| http://localhost/django-admin/ | ⚙️ Django admin (fallback) |

---

## 🧪 Three environments

Dev, staging, and prod all live in the same repo, with separate `docker-compose`
files and volumes. They can run side-by-side on different ports:

| Env | URL | Compose | Mode |
| --- | --- | --- | --- |
| **dev** | http://localhost | `docker-compose.yml` | `next dev` + Django runserver + DEBUG |
| **staging** | http://localhost:8080 | `docker-compose.staging.yml` | prod build, prod settings, separate volumes |
| **prod** | up to you | `docker-compose.prod.yml` | gunicorn + Next standalone + hardened nginx |

Verify the prod build locally before deploying:

```bash
make staging-up          # builds prod images, exposes on :8080
make staging-bootstrap   # migrate + seed + reindex
# open http://localhost:8080
```

---

## 🛠️ Makefile shortcuts

```bash
make up                # docker compose up -d
make down              # stop everything
make logs              # tail logs
make migrate           # apply migrations
make makemigrations    # generate migrations
make createsuperuser
make seed              # load demo data (with images, brands, stories, banners)
make reindex           # rebuild Elasticsearch index
make test              # run pytest
make lint              # run ruff
make format            # run ruff format
make seo-check         # 31-check local SEO smoke test
make staging-up        # build & start the staging stack on :8080
make staging-bootstrap # migrate + seed + reindex on staging
```

---

## 📁 Project Structure

```
beauty/
├── backend/                        Django project
│   ├── apps/
│   │   ├── common/                 base models, pagination, permissions, cache mixin
│   │   ├── users/                  custom email user, addresses, JWT
│   │   ├── catalog/                categories (MPTT), brands, products, variants
│   │   ├── cart/                   guest + auth carts (session-merged on login)
│   │   ├── orders/                 placement, status transitions (COD)
│   │   ├── reviews/                rating system + auto-update via signals
│   │   ├── wishlist/
│   │   ├── stories/                Instagram-style stories + slides + views
│   │   ├── content/                banners (4 placements) + CMS pages
│   │   └── search/                 Elasticsearch document & search views
│   ├── config/
│   │   ├── settings/{base,dev,prod}.py
│   │   └── urls.py · wsgi.py · asgi.py · celery.py
│   ├── scripts/entrypoint.sh       sh-compatible entrypoint (waits for Postgres)
│   ├── pyproject.toml              deps (pip install .)
│   └── Dockerfile
│
├── frontend/                       Next.js (App Router)
│   ├── app/
│   │   ├── (public)/               storefront routes (ISR + SSR)
│   │   ├── account/                customer panel (auth-gated, dynamic)
│   │   ├── admin/                  admin panel (staff-gated, dynamic)
│   │   ├── sitemap.ts              auto-built from DB
│   │   ├── robots.ts               auto-built
│   │   └── layout.tsx              root layout + metadata + self-hosted fonts
│   ├── components/                 reusable UI (server + client split)
│   ├── lib/                        api client, auth store, queries, image helper
│   ├── types/                      shared TypeScript types
│   ├── tailwind.config.js
│   ├── .browserslistrc             modern targets only — no legacy polyfills
│   └── Dockerfile                  multi-stage: deps / dev / builder / runner
│
├── infra/nginx/
│   ├── nginx.conf                  dev: hot-reload friendly
│   └── nginx.prod.conf             prod: HSTS · CSP · gzip · cache · rate limits
│
├── scripts/
│   └── seo-check.ps1               31-check local SEO smoke test
│
├── docs/                           GitHub Pages showcase
│   └── index.html
│
├── docker-compose.yml              dev (hot-reload, mounted source)
├── docker-compose.staging.yml      staging (:8080, prod build, separate volumes)
├── docker-compose.prod.yml         prod (gunicorn, standalone Next, hardened nginx)
├── Makefile
├── .env.example
├── .gitignore
└── README.md
```

---

## 🔐 Authentication

- **JWT** access (1 hour) + refresh (14 days) — rotated on every refresh.
- Custom **email-based** user model (`users.User`).
- Frontend persists tokens in `localStorage`; `Providers` auto-refreshes on
  boot with a **single-flight guard** to avoid race conditions in React strict mode.
- Cart is session-keyed for guests and **merged into the user cart on login**.
- `django-axes` locks an IP + username out after **5 failed logins** for 1 h.

---

## 🛒 Order Lifecycle

```
pending → confirmed → processing → shipped → delivered
       ↘                                    ↗
        cancelled                     returned
        (stock restored)
```

All transitions go through `apps.orders.services.transition_order_status`
which validates the source state, restores stock on cancellation, and writes
to `OrderStatusHistory` for the audit trail.

---

## 🔍 Search

`apps.search.documents.ProductDocument` mirrors `Product` into Elasticsearch
(via `django-elasticsearch-dsl` with autosync). The `/api/v1/search/` endpoint
supports:

- Full-text query (`q`) with fuzziness
- Filter by brand / category / price range / in-stock
- **Facets** (brand buckets, category buckets, price stats)
- Pagination + ordering
- Live autocomplete via `/api/v1/search/suggest/`

Reindex with: `make reindex`.

---

## 📦 Production Deployment

```bash
# On your server
cp .env.example .env
# Edit .env:
#   DJANGO_SECRET_KEY=<a long random secret>
#   DJANGO_DEBUG=0
#   DJANGO_ALLOWED_HOSTS=yourdomain.com
#   POSTGRES_PASSWORD=<strong password>
#   NEXT_PUBLIC_SITE_URL=https://yourdomain.com

docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml exec backend python manage.py migrate
docker compose -f docker-compose.prod.yml exec backend python manage.py createsuperuser
docker compose -f docker-compose.prod.yml exec backend python manage.py search_index --rebuild -f
```

For a **100/100 Lighthouse score** in production, you'll want:

1. **HTTPS** via Let's Encrypt / Cloudflare — HSTS only counts here
2. **HTTP/2** in nginx (one line: `listen 443 ssl http2;`)
3. **Brotli compression** (`nginx-module-brotli`) on top of gzip
4. **A CDN** in front for edge caching (Cloudflare, Arvan Cloud, etc.)

Without these, dev/staging tops out around **Performance 85-95** because
Lighthouse penalizes HTTP-only sites several points by design.

---

## 🇮🇷 Deploying on an Iranian server

The stack is intentionally free of external runtime dependencies:

- No external CDNs at runtime (fonts are self-hosted via `next/font`)
- No external API calls (no Google Analytics, no Sentry, no SMS/email)
- All assets served by Nginx from the local volume

For build-time package downloads (apt / pip / npm), edit the Dockerfiles to
point at Iranian mirrors if your network blocks Fastly:

| Tool | Mirror |
| --- | --- |
| Debian apt | `mirror.arvancloud.ir` |
| Alpine apk | `mirror.arvancloud.ir` |
| pip | `mirror-pypi.runflare.com`, `pypi.iut.ac.ir/simple/` |
| npm | `registry.npmmirror.com`, `npm.iran.liara.run` |

For Docker daemon mirror, add to `/etc/docker/daemon.json`:

```json
{ "registry-mirrors": ["https://docker.arvancloud.ir"] }
```

---

## 🧪 Testing

```bash
make test          # pytest with django settings
make lint          # ruff check
make format        # ruff format
make seo-check     # 31-check local SEO smoke test
```

Tests live alongside their app (e.g. `apps/users/tests/`). `conftest.py`
provides `api_client`, `user`, and `staff` fixtures.

---

## 🌐 Environment Variables

See [`.env.example`](.env.example) for the full list. The most important ones:

| Variable | Purpose |
| --- | --- |
| `DJANGO_SECRET_KEY` | Django secret (change in production!) |
| `DJANGO_DEBUG` | `1` for dev, `0` for prod |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated allowed hosts |
| `POSTGRES_*` | DB credentials |
| `REDIS_URL` | Redis connection |
| `ELASTICSEARCH_URL` | ES connection |
| `NEXT_PUBLIC_API_URL` | Browser-side API base URL |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (used by sitemap, OG, JSON-LD) |
| `INTERNAL_API_URL` | Server-side (Docker network) API base URL |
| `INTERNAL_IMAGE_HOST` | Where `next/image` fetches originals from (`http://nginx`) |
| `JWT_ACCESS_LIFETIME_MIN` | Access token lifetime (minutes) |
| `JWT_REFRESH_LIFETIME_DAYS` | Refresh token lifetime (days) |

---

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first.

1. Fork and clone
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Run `make lint format test seo-check` before pushing
4. Submit a PR with a clear description

---

## 📜 License

Released under the [MIT License](LICENSE).

---

<div align="center">

Made with 💄 — performance, security, and SEO included.

⭐ Star this repo if you find it useful!

</div>
