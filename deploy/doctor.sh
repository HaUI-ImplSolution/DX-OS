#!/usr/bin/env bash
# SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
# SPDX-License-Identifier: Apache-2.0
# Read-only check of this machine and deploy/.env before the stack is started or updated.
#
#   ./doctor.sh
#
# Prints OK, WARN or FAIL per check and exits 1 when any check fails. Values of .env are never printed.
set -uo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"
source lib/env.sh
source lib/web-url.sh
source lib/windows-ports.sh

FAILS=0
WARNS=0
ok()   { printf '  [ OK ] %s\n' "$*"; }
warn() { printf '  [WARN] %s\n' "$*"; WARNS=$((WARNS + 1)); }
fail() { printf '  [FAIL] %s\n' "$*"; FAILS=$((FAILS + 1)); }

# Value of KEY in .env (last assignment), empty when absent or blank.
ENV_VALUE_FILE=.env
# Port number of a *_HOST_PORT value such as 9080 or 127.0.0.1:9082.
port_of() { printf '%s' "${1##*:}"; }

DOCKER_REACHABLE=false
echo "Docker"
if ! command -v docker >/dev/null 2>&1; then
  fail "docker is not installed"
elif ! docker info >/dev/null 2>&1; then
  fail "the Docker daemon is not reachable by this user"
else
  DOCKER_REACHABLE=true
  version="$(docker compose version --short 2>/dev/null | sed 's/^v//')"
  if [[ -z "$version" ]]; then
    fail "Docker Compose v2 is missing (docker compose version)"
  else
    major="${version%%.*}"; rest="${version#*.}"; minor="${rest%%.*}"
    if (( major < 2 )); then
      fail "Docker Compose $version is too old, v2 is required"
    else
      ok "Docker Compose $version"
    fi
  fi
fi

echo "Machine"
mem_total_mib=$(( $(awk '/^MemTotal:/ {print $2}' /proc/meminfo) / 1024 ))
mem_free_mib=$(( $(awk '/^MemAvailable:/ {print $2}' /proc/meminfo) / 1024 ))
if (( mem_total_mib < 7500 )); then warn "RAM ${mem_total_mib} MiB, 8 GB is the minimum"; else ok "RAM ${mem_total_mib} MiB, ${mem_free_mib} MiB available"; fi
if (( mem_free_mib < 1500 )); then warn "only ${mem_free_mib} MiB of RAM is available"; fi
disk_free_gib=$(( $(df -Pk . | awk 'NR==2 {print $4}') / 1048576 ))
if (( disk_free_gib < 40 )); then warn "${disk_free_gib} GiB of disk is free here, 40 GiB is recommended"; else ok "${disk_free_gib} GiB of disk is free"; fi

echo "deploy/.env"
if [[ ! -f .env ]]; then
  fail ".env not found: run ./make_env.sh (random secrets), or cp .env.example .env and fill every blank variable"
else
  compose_files=(docker-compose.yml)
  for f in $(env_value COMPOSE_FILE | tr ':' ' '); do [[ " ${compose_files[*]} " == *" $f "* ]] || compose_files+=("$f"); done
  # Variables a compose file cannot start without: ${NAME:?}
  required="$(cat "${compose_files[@]}" 2>/dev/null | grep -vE '^[[:space:]]*#' | grep -oE '\$\{[A-Z0-9_]+:\?' | sed -E 's/^\$\{//; s/:\?$//' | sort -u)"
  missing=(); blank=()
  for key in $required; do
    if ! grep -qE "^$key=" .env; then missing+=("$key")
    elif [[ -z "$(env_value "$key")" ]]; then blank+=("$key"); fi
  done
  if (( ${#missing[@]} )); then fail "missing in .env: ${missing[*]}"; fi
  if (( ${#blank[@]} )); then fail "blank in .env: ${blank[*]}"; fi
  if (( ${#missing[@]} + ${#blank[@]} == 0 )); then ok "every required variable is set ($(wc -w <<<"$required" | tr -d ' ') checked)"; fi

  known="$( { grep -oE '^[A-Z][A-Z0-9_]*=' .env.example; grep -oE '^# [A-Z][A-Z0-9_]*=' .env.example | sed 's/^# //'; } | tr -d '=' | sort -u)"
  unknown=()
  while IFS= read -r key; do
    grep -qxF "$key" <<<"$known" || unknown+=("$key")
  done < <(grep -oE '^[A-Z][A-Z0-9_]*=' .env | tr -d '=' | sort -u)
  if (( ${#unknown[@]} )); then
    warn "in .env but not in .env.example (renamed or unused?): ${unknown[*]}"
  else
    ok "no variable outside .env.example"
  fi

  cors_origins="$(env_value CORS_ALLOWED_ORIGINS)"
  cors_invalid=""
  if [[ -n "$cors_origins" ]]; then
    IFS=',' read -ra configured_origins <<<"$cors_origins"
    for origin in "${configured_origins[@]}"; do
      if ! dxos_validate_web_url "$origin" origin; then cors_invalid="$DXOS_WEB_URL_ERROR"; break; fi
    done
  fi
  if [[ -n "$cors_invalid" ]]; then
    fail "CORS_ALLOWED_ORIGINS is invalid: $cors_invalid"
  else
    ok "CORS_ALLOWED_ORIGINS contains only exact safe origins"
  fi

  # The GitOps settings are checked by the same code that sync runs, so a value doctor accepts is one sync accepts.
  DEPLOY_DIR="$PWD"
  source lib/gitops.sh
  for gitops_kind in models infra; do
    gitops_configured "$gitops_kind" || continue
    if ! command -v git >/dev/null 2>&1; then
      fail "GitOps $gitops_kind: git is not installed"
    elif gitops_problem="$( ( die() { echo "$*"; exit 1; }; gitops_conf "$gitops_kind" ) 2>&1 )"; then
      ok "GitOps $gitops_kind: settings are usable"
    else
      fail "GitOps $gitops_kind: $gitops_problem"
    fi
  done
  gitops_key="$(env_value GITOPS_SSH_KEY)"
  if [[ -n "$gitops_key" && -f "$gitops_key" && "$(stat -c %a "$gitops_key" 2>/dev/null)" =~ [0-7][1-7][0-7]|[0-7][0-7][1-7] ]]; then
    warn "GITOPS_SSH_KEY is readable by others; ssh refuses a key with a mode above 600"
  fi

  scan_host="$(env_value STORAGE_SCAN_HOST)"
  if [[ -z "$scan_host" ]]; then
    warn "virus scan of uploads is off: infected files are stored (dxos av on, or av in COMPOSE_PROFILES and STORAGE_SCAN_HOST=clamav)"
  elif [[ "$scan_host" == clamav && ",$(env_value COMPOSE_PROFILES)," != *,av,* ]]; then
    fail "STORAGE_SCAN_HOST=clamav but COMPOSE_PROFILES has no av: ClamAV would not start and every upload would be refused"
  else
    ok "virus scan of uploads is on (clamd at $scan_host)"
  fi

  if [[ ":$(env_value COMPOSE_FILE):" == *:docker-compose.prometheus.yml:* ]]; then
    if [[ -z "$(env_value METRICS_PASSWORD)" ]]; then
      fail "COMPOSE_FILE has docker-compose.prometheus.yml but METRICS_PASSWORD is empty: Prometheus would not start and dxos start would stop (set it, for example to openssl rand -hex 24)"
    else
      ok "Prometheus has its metrics password"
    fi
  fi

  mode="$(env_value DXOS_MODE)"
  profiles=",$(env_value COMPOSE_PROFILES),"
  if [[ -z "$mode" ]]; then
    ok "no DXOS_MODE: the full stack (dxos start sets DXOS_MODE and COMPOSE_PROFILES)"
  elif [[ "$mode" != core && "$mode" != full ]]; then
    fail "DXOS_MODE is '$mode' (it is core or full)"
  elif [[ "$mode" == full && "$profiles" != *,app,* ]]; then
    fail "DXOS_MODE=full but COMPOSE_PROFILES has no app: the web app, the portal, the monitor and the assistant would not start (dxos start --full sets both)"
  elif [[ "$mode" == core && "$profiles" == *,app,* ]]; then
    fail "DXOS_MODE=core but COMPOSE_PROFILES has app: the web app, the portal, the monitor and the assistant would start (dxos start --core sets both)"
  else
    ok "mode $mode"
  fi

  if docker compose config --quiet >/dev/null 2>&1; then ok "docker compose config is valid"; else fail "docker compose config fails: run it in deploy/ to see why"; fi

  # Behind an HTTPS proxy the gateway reads the client address from CF-Connecting-IP; without that
  # header every request arrives from the Docker network gateway and rate limits count one client.
  if [[ -n "$(env_value KEYCLOAK_HOSTNAME)" && "$DOCKER_REACHABLE" == true ]]; then
    recent_ips="$(docker compose exec -T postgres psql -U "$(env_value POSTGRES_USER)" -d "$(env_value POSTGRES_DB)" -tAc \
      "SELECT DISTINCT ip FROM monitor.gateway_event WHERE occurred_at > now() - interval '1 day' LIMIT 2" 2>/dev/null | tr -d ' \r')"
    if [[ -n "$recent_ips" && "$recent_ips" != *$'\n'* && "$recent_ips" =~ ^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.|f[cd][0-9a-f]*:) ]]; then
      echo "Proxy"
      warn "every request of the last day came from the private address $recent_ips: the proxy in front of the gateway does not send the client address; add header_up CF-Connecting-IP {remote_host} to its Caddyfile (docs/04_operate/DEPLOY.md, Install Caddy) and reload it"
    fi
  fi

  echo "Ports"
  # Each published port: the .env key, the service and the port inside its container. A port that
  # this stack's own container holds is fine, also when the stack is only partly up; any other
  # program on it is a conflict. In WSL, Windows is asked as well, since a Windows program is invisible from here.
  for entry in APISIX_HOST_PORT:apisix:9080 POSTGRES_HOST_PORT:postgres:5432; do
    key="${entry%%:*}"
    rest="${entry#*:}"
    service="${rest%%:*}"
    inside="${rest#*:}"
    value="$(env_value "$key")"
    [[ -n "$value" ]] || continue
    port="$(port_of "$value")"
    held=""
    if [[ "$DOCKER_REACHABLE" == true ]]; then held="$(port_of "$(docker compose port "$service" "$inside" 2>/dev/null | head -n1)")"; fi
    windows_state=unknown
    if windows_probe_available; then windows_state="$(windows_port_state "$key")"; fi
    if [[ "$held" == "$port" && "$port" != 0 ]]; then
      if [[ "$windows_state" == foreign ]]; then
        fail "$key: port $port is held by this stack's $service, but on Windows a program outside this stack answers on it; change $key in deploy/.env or stop that program"
      else
        ok "$key: port $port is held by this stack's $service"
      fi
    elif (exec 3<>"/dev/tcp/127.0.0.1/$port") 2>/dev/null; then
      if [[ "$DOCKER_REACHABLE" != true ]]; then
        warn "$key: port $port is in use, and Docker does not answer, so it is not known whether this stack's $service holds it"
        continue
      fi
      fail "$key: port $port is in use by a program outside this stack; dxos stop does not free it, so change $key in deploy/.env or stop that program"
    elif [[ "$windows_state" == foreign ]]; then
      fail "$key: port $port is free in WSL but a program on Windows holds it; change $key in deploy/.env or stop that program"
    else
      ok "$key: port $port is free"
    fi
  done
fi

echo
if (( FAILS )); then echo "$FAILS check(s) failed, $WARNS warning(s)."; exit 1; fi
echo "No failures, $WARNS warning(s)."
