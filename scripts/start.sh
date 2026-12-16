#!/bin/sh
# Production boot for Render. Never let a transient DB hiccup kill the container before the web server is up.

retry() { # retry <attempts> <cmd...>
  n=$1; shift; i=1
  while [ "$i" -le "$n" ]; do
    "$@" && return 0
    echo "[start] '$*' failed (attempt $i/$n); retrying in $((i * 5))s" >&2
    sleep $((i * 5)); i=$((i + 1))
  done
  return 1
}

retry 6 npx prisma db push --skip-generate || echo "[start] WARNING: schema sync failed; starting server anyway (check DATABASE_URL / free Postgres expiry)" >&2
retry 3 npm run seed || echo "[start] WARNING: seed failed; continuing" >&2

# exec so next receives SIGTERM from Render directly (graceful shutdown)
exec npx next start -p "${PORT:-3000}" -H 0.0.0.0
