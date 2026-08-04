#!/usr/bin/env bash

set -Eeuo pipefail

readonly application_url="http://127.0.0.1:3000"
readonly maximum_attempts=90

echo "Validating Docker Compose configuration..."
docker compose config --quiet

echo "Building and starting the home-server containers..."
docker compose up --build --detach --remove-orphans

echo "Waiting for the application to become ready..."
for ((attempt = 1; attempt <= maximum_attempts; attempt++)); do
  if curl --fail --silent "${application_url}" | grep --quiet "ユーザー管理" \
    && curl --fail --silent "${application_url}/api/users" >/dev/null; then
    echo "Deployment completed successfully: ${application_url}"
    docker compose ps
    exit 0
  fi

  sleep 2
done

echo "Application did not become ready within $((maximum_attempts * 2)) seconds." >&2
docker compose ps >&2
docker compose logs --tail=200 >&2
exit 1
