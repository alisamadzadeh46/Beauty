#!/bin/sh
set -eu

CMD="${1:-web}"

wait_for_db() {
    python - <<'PY'
import os, socket, sys, time
host = os.environ.get("POSTGRES_HOST", "postgres")
port = int(os.environ.get("POSTGRES_PORT", "5432"))
deadline = time.time() + 60
while time.time() < deadline:
    try:
        with socket.create_connection((host, port), timeout=2):
            print(f"Postgres at {host}:{port} is reachable.")
            sys.exit(0)
    except OSError:
        time.sleep(1)
print("Timed out waiting for Postgres.", file=sys.stderr)
sys.exit(1)
PY
}

case "$CMD" in
    web)
        wait_for_db
        python manage.py migrate --noinput
        python manage.py collectstatic --noinput
        if [ "${DJANGO_DEBUG:-0}" = "1" ]; then
            exec python manage.py runserver 0.0.0.0:8000
        else
            exec gunicorn config.wsgi:application \
                --bind 0.0.0.0:8000 \
                --workers "${GUNICORN_WORKERS:-3}" \
                --timeout 60 \
                --access-logfile - \
                --error-logfile -
        fi
        ;;
    worker)
        wait_for_db
        exec celery -A config worker -l info
        ;;
    beat)
        wait_for_db
        exec celery -A config beat -l info --scheduler django_celery_beat.schedulers:DatabaseScheduler
        ;;
    *)
        exec "$@"
        ;;
esac
