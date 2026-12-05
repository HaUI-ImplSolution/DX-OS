#!/usr/bin/env bash
# SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
# SPDX-License-Identifier: Apache-2.0
# Turns on Vietnamese and English for the sign-in pages of the realm dxos.
#
#   lib/keycloak-locale.sh
#
# A new realm gets the languages from sso/realm-dxos.json; this sets them on a realm imported without them.
# A realm that already has its own language settings is left as it is. update.sh runs this script.
# It signs in with the bootstrap administrator that the Keycloak container already has in its environment.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

docker compose exec -T keycloak bash -s <<'INSIDE'
set -euo pipefail
kcadm=/opt/keycloak/bin/kcadm.sh
config=/tmp/kcadm-locale.config
trap 'rm -f "$config"' EXIT

signed_in=false
for _ in $(seq 1 60); do
  if "$kcadm" config credentials --config "$config" --server http://localhost:8080 --realm master \
      --user "$KC_BOOTSTRAP_ADMIN_USERNAME" --password "$KC_BOOTSTRAP_ADMIN_PASSWORD" >/dev/null 2>&1; then
    signed_in=true
    break
  fi
  sleep 3
done
if [[ "$signed_in" != true ]]; then
  echo "Keycloak did not accept the sign-in of the bootstrap administrator." >&2
  echo "Set the languages by hand: Realm settings > Localization." >&2
  exit 1
fi

if "$kcadm" get realms/dxos --config "$config" --fields internationalizationEnabled | grep -q true; then
  echo "The realm dxos already has its language settings."
else
  "$kcadm" update realms/dxos --config "$config" -s internationalizationEnabled=true \
    -s 'supportedLocales=["vi","en"]' -s defaultLocale=vi
  echo "The sign-in pages of the realm dxos are in Vietnamese and English."
fi
INSIDE
