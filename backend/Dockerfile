FROM python:3.12-slim-bookworm AS base

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

# psycopg[binary] ships pre-built wheels, so we don't need build-essential or
# libpq-dev. We only need curl for healthchecks. Skipping apt entirely avoids
# flaky deb.debian.org (Fastly) connections from constrained networks.

WORKDIR /app

COPY pyproject.toml ./
RUN pip install --upgrade pip && pip install .

COPY . .

# entrypoint is POSIX sh, so it runs on the slim image without bash.
RUN chmod +x /app/scripts/entrypoint.sh

EXPOSE 8000

CMD ["/app/scripts/entrypoint.sh", "web"]
