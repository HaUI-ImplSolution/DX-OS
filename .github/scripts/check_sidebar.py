#!/usr/bin/env python3
# SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
# SPDX-License-Identifier: Apache-2.0
"""Check that every document of the docs site is in its sidebar.

    check_sidebar.py

Docusaurus publishes every file of website/docs/ and website/developers/ but shows in a sidebar only the ids that
website/sidebars.js (the general documents) and website/sidebars-developers.js (the developer documents) list,
so a document that nobody added there is reachable only by its address and opens without a sidebar.
Run it after the site is built, because the product documents of the tai-lieu folder of each workspace are copied there by
website/scripts/sync-docs.mjs.

Exit code 0 when every document is listed, 1 otherwise.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WEBSITE = ROOT / "website"
# Each workspace: its folder and the file that lists its sidebar.
WORKSPACES = {"docs": "sidebars.js", "developers": "sidebars-developers.js"}


def main() -> int:
    total = 0
    problems = 0
    for folder, sidebar in WORKSPACES.items():
        root = WEBSITE / folder
        listed = set(re.findall(r"'([a-z0-9][a-z0-9/-]*)'", (WEBSITE / sidebar).read_text(encoding="utf-8")))
        ids = sorted(
            path.relative_to(root).with_suffix("").as_posix()
            for path in root.rglob("*")
            if path.is_file() and path.suffix in (".md", ".mdx")
        )
        if not any(i.startswith("tai-lieu/") for i in ids):
            print(f"check_sidebar: website/{folder}/tai-lieu is empty; build the site first (npm run build in website/)")
            return 1
        for i in (i for i in ids if i not in listed):
            print(f"website/{sidebar}: the document {i} is not listed, so it opens without a sidebar")
            problems += 1
        total += len(ids)
    print(f"check_sidebar: {total} document(s), {problems} missing from the sidebars")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
