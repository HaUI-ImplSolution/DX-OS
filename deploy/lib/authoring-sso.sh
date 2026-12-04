#!/usr/bin/env bash
# SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
# SPDX-License-Identifier: Apache-2.0
# Synchronizes the clients of model authoring during stack startup: the confidential client of the service and the
# public client agents sign in with, and adds the audience of the service to the web client. Other clients, users and
# roles are not changed.
set -euo pipefail
config="$(mktemp /tmp/kcadm-authoring.XXXXXX)"
trap 'rm -f "$config"' EXIT
kc() { /opt/keycloak/bin/kcadm.sh "$@" --config "$config"; }
fail() { echo "$1" >&2; exit 1; }
kc config credentials --server http://keycloak:8080 --realm master \
  --user "$KC_BOOTSTRAP_ADMIN_USERNAME" --password "$KC_BOOTSTRAP_ADMIN_PASSWORD" >/dev/null 2>&1 \
  || fail "Keycloak did not accept the operator sign-in; the clients of model authoring were not changed."

role="$(kc get roles/ADMIN -r dxos --fields id,name)" || fail "The realm has no ADMIN role."

# The id of the first object of a list whose name is the second argument.
id_of() { kc get "$1" -r dxos --fields id,name --format csv --noquotes | awk -F, -v name="$2" '$2 == name { print $1; exit }'; }
mapper_name() { sed -n 's/^{"name":"\([^"]*\)".*/\1/p' <<< "$1"; }
# Sets one mapper of a client, given as its identifier and the mapper in JSON. A mapper that exists is changed in place,
# so a token signed during the synchronization keeps its audience.
set_mapper() {
  local models="clients/$1/protocol-mappers/models" id
  id="$(id_of "$models" "$(mapper_name "$2")")"
  if [[ -n "$id" ]]; then
    printf '{"id":"%s",%s' "$id" "${2#\{}" | kc update "$models/$id" -r dxos -f - >/dev/null
  else
    printf '%s' "$2" | kc create "$models" -r dxos -f - >/dev/null
  fi
}

for file in /bootstrap/service.json /bootstrap/agent.json; do
  name="$(sed -n 's/.*"clientId":"\([^"]*\)".*/\1/p' "$file")"
  [[ -n "$name" ]] || fail "$file names no client."
  client="$(kc get clients -r dxos -q "clientId=$name" --fields id --format csv --noquotes)"
  if [[ -n "$client" ]]; then
    grep -Eq '"dxos.authoring.managed"[[:space:]]*:[[:space:]]*"true"' <<< "$(kc get "clients/$client" -r dxos)" \
      || fail "A $name client that DX-OS does not manage already exists; review it before proceeding."
    kc update "clients/$client" -r dxos -f "$file" >/dev/null
  else
    kc create clients -r dxos -f "$file" >/dev/null
    client="$(kc get clients -r dxos -q "clientId=$name" --fields id --format csv --noquotes)"
  fi
  # An update of a client leaves its mappers and scopes as they are, so they are set one by one.
  wanted="$(sed -n 's/.*"protocolMappers":\[\(.*\)\]}$/\1/p' "$file")"
  set_mapper "$client" "$wanted"
  while read -r mapper; do
    kc delete "clients/$client/protocol-mappers/models/$mapper" -r dxos >/dev/null
  done < <(kc get "clients/$client/protocol-mappers/models" -r dxos --fields id,name --format csv --noquotes \
    | awk -F, -v keep="$(mapper_name "$wanted")" '$2 ~ /-audience$/ && $2 != keep { print $1 }')
  scopes="$(sed -n 's/.*"defaultClientScopes":\[\([^]]*\)\].*/\1/p' "$file" | tr -d '"' | tr ',' ' ')"
  for scope in $scopes; do
    scope_id="$(id_of client-scopes "$scope")"
    [[ -n "$scope_id" ]] || fail "The realm has no client scope $scope."
    kc update "clients/$client/default-client-scopes/$scope_id" -r dxos >/dev/null
  done
  printf '[%s]' "$role" | kc create "clients/$client/scope-mappings/realm" -r dxos -f - >/dev/null
done

# The web app calls model authoring too: only this mapper of its client is set.
web="$(kc get clients -r dxos -q clientId=dxos-web --fields id --format csv --noquotes)"
[[ -n "$web" ]] || fail "The realm has no dxos-web client; the console cannot call model authoring."
set_mapper "$web" "$(< /bootstrap/web-audience.json)"
echo "The clients of model authoring are ready; other clients, users and roles were not changed."
