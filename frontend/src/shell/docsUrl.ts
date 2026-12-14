// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { getLocale } from "./locale";

// The address of the documentation site. The web server reports its own at /config.json (from DOCS_URL),
// so an install can point to its own copy of the documents without building the web app again.
export const DEFAULT_DOCS_URL = "https://haui-implsolution.github.io/DX-OS/";

const withSlash = (url: string) => (url.endsWith("/") ? url : `${url}/`);

let loaded: Promise<string> | null = null;

export function loadDocsUrl(): Promise<string> {
  loaded ??= fetch("/config.json", { cache: "no-cache" })
    .then((response) => (response.ok ? response.json() : null))
    .then((config: { docsUrl?: unknown } | null) => withSlash(typeof config?.docsUrl === "string" && config.docsUrl ? config.docsUrl : DEFAULT_DOCS_URL))
    .catch(() => DEFAULT_DOCS_URL);
  return loaded;
}

// The page of the documentation in the language of the interface, from the address of the site.
export const docsPage = (base: string, path: string): string => `${withSlash(base)}${getLocale() === "en" ? "en/" : ""}${path}`;
