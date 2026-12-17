// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
// Serves the OpenAPI viewer (RapiDoc) from the site and keeps licenses/bundled.json, the libraries it carries
// inside its file and no lockfile lists, true to the installed package.
//
//   node scripts/api-viewer.mjs                       copies the viewer and its notices to static/rapidoc/
//   node scripts/api-viewer.mjs check                 licenses/bundled.json names exactly what the notices name
//   node scripts/api-viewer.mjs sbom <file.cdx.json>  adds the carried libraries to an SBOM
import {copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const viewer = join(site, 'node_modules', 'rapidoc');
const NOTICES = 'dist/rapidoc-min.js.LICENSE.txt';
const [command = 'copy', target] = process.argv.slice(2);
const declared = () => JSON.parse(readFileSync(join(site, 'licenses', 'bundled.json'), 'utf8')).bundled;

if (command === 'copy') {
  const out = join(site, 'static', 'rapidoc');
  mkdirSync(out, {recursive: true});
  for (const file of ['dist/rapidoc-min.js', NOTICES, 'LICENSE.txt']) copyFileSync(join(viewer, file), join(out, file.split('/').pop()));
} else if (command === 'check') {
  const text = readFileSync(join(viewer, NOTICES), 'utf8');
  const carried = new Set([...text.matchAll(/^(\S+) (\d\S*)\nLicense: (.+)$/gm)].map(([, name, version, license]) => `${name}@${version} ${license}`));
  const listed = new Set(declared().map((item) => `${item.name}@${item.version} ${item.license}`));
  const problems = [
    ...[...carried].filter((item) => !listed.has(item)).map((item) => `rapidoc carries ${item}, which licenses/bundled.json does not list`),
    ...[...listed].filter((item) => !carried.has(item)).map((item) => `rapidoc no longer carries ${item}: update licenses/bundled.json`),
  ];
  if (!carried.size) problems.push(`${NOTICES} names no library`);
  for (const problem of problems) console.error(problem);
  console.log(`bundled libraries: ${problems.length} problem(s)`);
  process.exit(problems.length ? 1 : 0);
} else if (command === 'sbom' && target) {
  const bom = JSON.parse(readFileSync(target, 'utf8'));
  for (const item of declared()) {
    const [group, name] = item.name.startsWith('@') ? item.name.split('/') : [undefined, item.name];
    const ref = `bundled:${item.name}@${item.version}`;
    if (bom.components.some((component) => component['bom-ref'] === ref)) continue;
    bom.components.push({type: 'library', name, ...(group ? {group} : {}), version: item.version, 'bom-ref': ref,
      purl: `pkg:npm/${item.name.replaceAll('@', '%40')}@${item.version}`, licenses: [{license: {id: item.license}}],
      properties: [{name: 'dxos:bundled-in', value: item.in.join(' ')}]});
  }
  writeFileSync(target, `${JSON.stringify(bom, null, 2)}\n`);
} else {
  console.error('usage: node scripts/api-viewer.mjs [copy | check | sbom <file.cdx.json>]');
  process.exit(2);
}
