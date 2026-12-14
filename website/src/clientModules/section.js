// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
// Marks the page with the section it belongs to, so the header of the developer area replaces the header of the site
// (see the rules `html[data-dx-section='dev']` in src/css/docs.css). A data attribute is used because the class of
// <html> is rewritten by the framework on every route.
const inDeveloperArea = (pathname) => /^\/(?:DX-OS\/)?(?:en\/)?developers(\/|$)/.test(pathname);

export function onRouteDidUpdate({location}) {
  document.documentElement.dataset.dxSection = inDeveloperArea(location.pathname) ? 'dev' : 'site';
}
