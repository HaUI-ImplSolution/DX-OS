#!/usr/bin/env bash
# SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
# SPDX-License-Identifier: Apache-2.0
# Checks a release archive before it is published.
#
#   .github/scripts/check_archive.sh dx-os-1.2.3.tar.gz 1.2.3
#
# The archive must have the legal and documentation files at its root and no file that looks like a secret.
# Tags before v1.1.0 have no NOTICE or COPYRIGHT.txt and are not packaged again; from v2.0.0 the file is DEPENDENCIES.txt.
# From v2.1.0 the tables of the packages are required too.
set -euo pipefail

archive="${1:?usage: check_archive.sh <archive.tar.gz> <version>}"
version="${2:?usage: check_archive.sh <archive.tar.gz> <version>}"

list="$(mktemp)"
trap 'rm -f "$list"' EXIT
tar -tzf "$archive" > "$list"

dependencies=DEPENDENCIES.txt
case "$version" in 1.*) dependencies=COPYRIGHT.txt ;; esac

# From v2.1.0 DEPENDENCIES.txt points to the tables of every package and of the packages inside the images.
packages=()
case "$version" in 1.*|2.0.*) ;; *) packages=(docs/05_reference/DEPENDENCY_INVENTORY.md docs/05_reference/IMAGE_PACKAGES.md) ;; esac

for file in LICENSE NOTICE "$dependencies" README.md CHANGELOG.md "${packages[@]}"; do
  grep -qx "dx-os-${version}/${file}" "$list" \
    || { echo "::error::The archive has no ${file}"; exit 1; }
done

if secret=$(grep -E '(^|/)\.env$|(^|/)id_rsa|\.pem$|\.key$' "$list"); then
  echo "::error::The archive holds files that look like secrets:"
  echo "$secret"
  exit 1
fi
echo "The archive has its legal files and nothing that looks like a secret ($(wc -l < "$list") entries)."
