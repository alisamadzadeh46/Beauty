<div align="center">

# 💄 Beauty

### A modern, full-stack e-commerce platform for cosmetics & skincare

Built with Django REST Framework and Next.js — production-ready, containerized,
and packed with everything a beauty retailer needs out of the box.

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
- Profile · Orders & status timeline · Multiple shipping addresses · Wishlist

### 👑 Admin panel (Next.js — no Django admin needed)
- Dashboard with stats
- CRUD for products + variants, categories, brands, banners
- Order management with state-machine transitions
- Review moderation (approve/reject)
- **Stories** management (covers + slides)

### ⚙️ Platform
- JWT auth (access + refresh, with rotation)
- Celery worker + beat scheduler for async tasks
- Redis caching
- OpenAPI/Swagger docs at `/api/docs/`
- Production-hardened Nginx config (HSTS, gzip, cache)

---

## 🧱 Tech Stack

| Layer            | Tech                                                              |
| ---------------- | ----------------------------------------------------------------- |
| **Backend**      | Django 5.2 · DRF · drf-spectacular · SimpleJWT · django-mptt      |
| **Search**       | Elasticsearch 8 · `django-elasticsearch-dsl`                      |
| **Database**     | PostgreSQL 16                                                     |
| **Cache/Queue**  | Redis 7 · Celery · django-celery-beat                             |
| **Frontend**     | Next.js 14 (App Router) · React 18 · TanStack Query · Zustand · Tailwind CSS 3 |
| **Web**          | Nginx · Gunicorn (prod) / `runserver` (dev)                       |
| **Infra**        | Docker Compose (dev + prod targets)                               |

---

## 🚀 Quick Start

> Requirements: **Docker Desktop** with Compose v2. ~4 GB RAM available for Elasticsearch.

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

| URL                              | What                                  |
| -------------------------------- | ------------------------------------- |
| http://localhost/                | 🏠 Storefront                          |
| http://localhost/admin           | 👑 Admin panel (login with superuser) |
| http://localhost/account         | 👤 Customer panel                      |
| http://localhost/api/docs/       | 📖 Swagger UI                          |
| http://localhost/django-admin/   | ⚙️ Django admin (fallback)             |

---

## 🛠️ Makefile shortcuts

```bash
make up                # docker compose up -d
make down              # stop everything
make logs              # tail logs
make migrate           # apply migrations
make makemigrations    # generate migrations
make createsuperuser
make seed              # load demo data
make reindex           # rebuild Elasticsearch index
make test              # run pytest
make lint              # run ruff
make format            # run ruff format
make shell-backend     # bash into backend container
make shell-db          # psql into postgres
```

---

## 📁 Project Structure

```
beauty/
├── backend/                        Django project
│   ├── apps/
│   │   ├── common/                 base models, pagination, permissions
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
│   │   ├── urls.py · wsgi.py · asgi.py · celery.py
│   │   └── ...
│   ├── scripts/entrypoint.sh       sh-compatible entrypoint
│   ├── pyproject.toml              deps (pip install .)
│   └── Dockerfile
│
├── frontend/                       Next.js (App Router)
│   ├── app/
│   │   ├── (public)/               storefront routes
│   │   ├── account/                customer panel (auth-gated)
│   │   └── admin/                  admin panel (staff-gated)
│   ├── components/                 reusable UI
│   ├── lib/                        api client, auth store, queries, providers
│   ├── types/                      shared TypeScript types
│   ├── tailwind.config.js
│   └── Dockerfile (multi-stage: deps / dev / builder / runner)
│
├── infra/nginx/                    nginx.conf (dev) + nginx.prod.conf
├── docker-compose.yml              dev (hot-reload, mounted source)
├── docker-compose.prod.yml         prod (gunicorn, standalone Next build)
├── Makefile
├── .env.example
├── .gitignore
└── README.md
```

---

## 🔐 Authentication

- **JWT** access (1 hour) + refresh (14 days) — rotated on every refresh.
- Custom **email-based** user model (`users.User`).
- Frontend persists tokens in `localStorage`; `Providers` auto-refreshes on boot
  with a single-flight guard to avoid race conditions in React strict mode.
- Cart is session-keyed for guests and **merged into the user cart on login**.

---

## 🛒 Order Lifecycle

```
pending → confirmed → processing → shipped → delivered
       ↘                                    ↗
        cancelled                     returned
        (stock restored)
```

All transitions go through `apps.orders.services.transition_order_status` which
validates the source state, restores stock on cancellation, and writes a row to
`OrderStatusHistory` for the audit trail.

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

docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml exec backend python manage.py migrate
docker compose -f docker-compose.prod.yml exec backend python manage.py createsuperuser
docker compose -f docker-compose.prod.yml exec backend python manage.py search_index --rebuild -f
```

Prod compose uses **Gunicorn**, the **standalone** Next.js build, and a
hardened Nginx config (`infra/nginx/nginx.prod.conf`) with:

- gzip + caching for static assets
- Security headers (HSTS, `X-Frame-Options`, `X-Content-Type-Options`)
- `keepalive` upstream connections
- `proxy_cache_path` for repeat hits

---

## 🧪 Testing

```bash
make test     # pytest with django settings
make lint     # ruff check
make format   # ruff format
```

Tests live alongside their app (e.g. `apps/users/tests/`). `conftest.py`
provides `api_client`, `user`, and `staff` fixtures.

---

## 🌐 Environment Variables

See [`.env.example`](.env.example) for the full list. The most important ones:

| Variable                    | Purpose                                           |
| --------------------------- | ------------------------------------------------- |
| `DJANGO_SECRET_KEY`         | Django secret (change in production!)             |
| `DJANGO_DEBUG`              | `1` for dev, `0` for prod                         |
| `DJANGO_ALLOWED_HOSTS`      | Comma-separated allowed hosts                     |
| `POSTGRES_*`                | DB credentials                                    |
| `REDIS_URL`                 | Redis connection                                  |
| `ELASTICSEARCH_URL`         | ES connection                                     |
| `NEXT_PUBLIC_API_URL`       | Browser-side API base URL                         |
| `INTERNAL_API_URL`          | Server-side (Docker network) API base URL         |
| `JWT_ACCESS_LIFETIME_MIN`   | Access token lifetime (minutes)                   |
| `JWT_REFRESH_LIFETIME_DAYS` | Refresh token lifetime (days)                     |

---

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first.

1. Fork and clone
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Run `make lint format test` before pushing
4. Submit a PR with a clear description

---

## 📜 License

Released under the [MIT License](LICENSE).

---

<div align="center">

Made with 💄 by the Beauty team

⭐ Star this repo if you find it useful!

</div>
