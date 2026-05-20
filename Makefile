.PHONY: help up down build logs ps shell-backend shell-db migrate makemigrations \
        createsuperuser test lint format seed reindex restart-backend restart-frontend \
        staging-up staging-down staging-build staging-logs staging-bootstrap \
        seo-check perf-check

help:
	@echo "Beauty — common commands"
	@echo ""
	@echo "  ---- Dev ----"
	@echo "  make up                  Start all services (dev)"
	@echo "  make down                Stop all services"
	@echo "  make build               Build all images"
	@echo "  make logs                Tail logs from all services"
	@echo "  make ps                  Show service status"
	@echo "  make migrate             Apply DB migrations"
	@echo "  make makemigrations      Generate migrations"
	@echo "  make createsuperuser     Create Django admin user"
	@echo "  make shell-backend       Shell into backend container"
	@echo "  make shell-db            psql into Postgres"
	@echo "  make seed                Load demo data"
	@echo "  make reindex             Rebuild Elasticsearch index"
	@echo ""
	@echo "  ---- Quality ----"
	@echo "  make test                Run backend tests"
	@echo "  make lint                Run ruff lint"
	@echo "  make format              Run ruff format"
	@echo "  make seo-check           Run local SEO smoke test (PowerShell)"
	@echo "  make perf-check          Run local performance smoke test (PowerShell)"
	@echo ""
	@echo "  ---- Staging ----"
	@echo "  make staging-up          Build & start the staging stack on :8080"
	@echo "  make staging-down        Stop staging"
	@echo "  make staging-logs        Tail staging logs"
	@echo "  make staging-bootstrap   Migrate, createsuperuser, seed, reindex on staging"

# ===========================================================================
# Dev
# ===========================================================================
up:
	docker compose up -d

down:
	docker compose down

build:
	docker compose build

logs:
	docker compose logs -f --tail=200

ps:
	docker compose ps

migrate:
	docker compose exec backend python manage.py migrate

makemigrations:
	docker compose exec backend python manage.py makemigrations

createsuperuser:
	docker compose exec backend python manage.py createsuperuser

shell-backend:
	docker compose exec backend bash

shell-db:
	docker compose exec postgres psql -U $${POSTGRES_USER:-beauty} -d $${POSTGRES_DB:-beauty}

seed:
	docker compose exec backend python manage.py seed_demo --clean

reindex:
	docker compose exec backend python manage.py search_index --rebuild -f

restart-backend:
	docker compose restart backend celery_worker celery_beat

restart-frontend:
	docker compose restart frontend

# ===========================================================================
# Quality
# ===========================================================================
test:
	docker compose exec backend pytest

lint:
	docker compose exec backend ruff check .

format:
	docker compose exec backend ruff format .

seo-check:
	PowerShell -ExecutionPolicy Bypass -File ./scripts/seo-check.ps1

perf-check:
	PowerShell -ExecutionPolicy Bypass -File ./scripts/perf-check.ps1

# ===========================================================================
# Staging (production build, separate volumes, port 8080)
# ===========================================================================
staging-up:
	docker compose -f docker-compose.staging.yml up -d --build

staging-down:
	docker compose -f docker-compose.staging.yml down

staging-build:
	docker compose -f docker-compose.staging.yml build

staging-logs:
	docker compose -f docker-compose.staging.yml logs -f --tail=200

staging-bootstrap:
	docker compose -f docker-compose.staging.yml exec backend python manage.py migrate
	docker compose -f docker-compose.staging.yml exec backend python manage.py seed_demo
	docker compose -f docker-compose.staging.yml exec backend python manage.py search_index --rebuild -f
	@echo ""
	@echo "Staging is up at http://localhost:8080"
	@echo "Create a superuser with: make staging-createsuperuser"

staging-createsuperuser:
	docker compose -f docker-compose.staging.yml exec backend python manage.py createsuperuser
