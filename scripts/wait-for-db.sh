#!/usr/bin/env sh
set -eu

HOST="${1:-localhost}"
PORT="${2:-5432}"

until nc -z "$HOST" "$PORT"; do
  echo "Waiting for PostgreSQL at $HOST:$PORT..."
  sleep 1
done

echo "PostgreSQL is ready at $HOST:$PORT"
