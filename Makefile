.PHONY: help up down build logs ps shell-backend shell-db migrate makemigrations \
        createsuperuser test lint format seed reindex restart-backend restart-frontend

help:
	@echo "Beauty — common commands"
	@echo ""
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
	@echo "  make test                Run backend tests"
	@echo "  make lint                Run ruff lint"
	@echo "  make format              Run ruff format"
	@echo "  make seed                Load sample fixtures"
	@echo "  make reindex             Rebuild Elasticsearch index"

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

test:
	docker compose exec backend pytest

lint:
	docker compose exec backend ruff check .

format:
	docker compose exec backend ruff format .

seed:
	docker compose exec backend python manage.py loaddata apps/catalog/fixtures/seed.json

reindex:
	docker compose exec backend python manage.py search_index --rebuild -f

restart-backend:
	docker compose restart backend celery_worker celery_beat

restart-frontend:
	docker compose restart frontend
