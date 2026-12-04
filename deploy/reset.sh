#!/usr/bin/env bash
# SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
# SPDX-License-Identifier: Apache-2.0
# Rebuilds the stack from scratch: stops the containers, wipes deploy/data and starts again.
#
#   ./reset.sh [--yes] [--build | --keep-images] [service ...]
#
# Images are built here unless DXOS_IMAGE_PREFIX is set in deploy/.env; then the published images
# are used as pulled (update.sh pulls newer ones). --build or --keep-images decides either way.
# DESTRUCTIVE: deletes every database and upload under deploy/data.
# deploy/data holds root-owned files, so it is emptied from a throwaway container.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"

ASSUME_YES=false
BUILD=""
SERVICES=()
for arg in "$@"; do
  case "$arg" in
    --yes|-y) ASSUME_YES=true ;;
    --build) BUILD=true ;;
    --keep-images) BUILD=false ;;
    -h|--help) sed -n '2,10p' "$0"; exit 0 ;;
    -*) echo "Unknown option: $arg" >&2; exit 2 ;;
    *) SERVICES+=("$arg") ;;
  esac
done

if [[ ! -f .env ]]; then
  echo "deploy/.env not found. Run: ./make_env.sh (random secrets), or cp .env.example .env and fill every blank variable." >&2
  exit 1
fi

if [[ -z "$BUILD" ]]; then
  if grep -q '^DXOS_IMAGE_PREFIX=.' .env; then BUILD=false; else BUILD=true; fi
fi
BUILD_FLAG=()
[[ "$BUILD" == true ]] && BUILD_FLAG=(--build)

DATA_DIR="$(pwd)/data"
TIMEOUT_SECONDS="${RESET_TIMEOUT_SECONDS:-1800}"

if [[ "$ASSUME_YES" != true ]]; then
  echo "This permanently deletes everything under: $DATA_DIR"
  read -r -p "Type 'reset' to continue: " answer
  [[ "$answer" == "reset" ]] || { echo "Aborted."; exit 1; }
fi

echo "==> Stopping containers"
docker compose down --remove-orphans

echo "==> Emptying $DATA_DIR"
mkdir -p "$DATA_DIR"
docker run --rm -v "$DATA_DIR:/data" alpine:3.24@sha256:3f4d6b32e26703c6082839234f43769d5046b3ac7c910033911d1e71d8cd630a find /data -mindepth 1 -delete

echo "==> Starting the stack"
# Without named services, the assistant and model authoring start after the platform, so a failure of either never holds
# the reset.
if ((${#SERVICES[@]} > 0)); then
  docker compose up -d ${BUILD_FLAG[@]+"${BUILD_FLAG[@]}"} "${SERVICES[@]}"
else
  PLATFORM=()
  ASSISTANT=()
  AUTHORING=()
  while read -r service; do
    case "$service" in
      assistant-*) ASSISTANT+=("$service") ;;
      authoring | authoring-*) AUTHORING+=("$service") ;;
      *) PLATFORM+=("$service") ;;
    esac
  done < <(docker compose config --services)
  docker compose up -d ${BUILD_FLAG[@]+"${BUILD_FLAG[@]}"} "${PLATFORM[@]}"
  if ((${#ASSISTANT[@]} > 0)); then
    docker compose up -d ${BUILD_FLAG[@]+"${BUILD_FLAG[@]}"} "${ASSISTANT[@]}" \
      || echo "WARNING: the assistant did not start; the platform is not affected." >&2
  fi
  if ((${#AUTHORING[@]} > 0)); then
    docker compose up -d ${BUILD_FLAG[@]+"${BUILD_FLAG[@]}"} "${AUTHORING[@]}" \
      || echo "WARNING: model authoring did not start; the platform is not affected." >&2
  fi
fi

# A container is ready when it is healthy, running without a healthcheck, or a one-shot job
# that exited with code 0.
container_state() {
  docker inspect -f \
    '{{.Name}} {{.State.Status}} {{if .State.Health}}{{.State.Health.Status}}{{else}}-{{end}} {{.State.ExitCode}}' "$1"
}

pending_services() {
  local pending=()
  local id name status health exit_code service
  while read -r id; do
    [[ -n "$id" ]] || continue
    # The assistant and model authoring never hold the start of the platform.
    service="$(docker inspect -f '{{index .Config.Labels "com.docker.compose.service"}}' "$id")"
    [[ "$service" == assistant-* || "$service" == authoring* ]] && continue
    read -r name status health exit_code <<<"$(container_state "$id")"
    case "$status:$health:$exit_code" in
      running:healthy:*|running:-:*|exited:*:0) ;;
      *) pending+=("${name#/}($status/$health)") ;;
    esac
  done < <(docker compose ps -a -q)
  echo "${pending[*]:-}"
}

echo "==> Waiting for services (timeout ${TIMEOUT_SECONDS}s)"
deadline=$((SECONDS + TIMEOUT_SECONDS))
while true; do
  pending="$(pending_services)"
  if [[ -z "$pending" ]]; then
    echo "All services are ready."
    docker compose ps
    exit 0
  fi
  if ((SECONDS >= deadline)); then
    echo "Timed out. Not ready: $pending" >&2
    docker compose ps >&2
    exit 1
  fi
  sleep 10
done
