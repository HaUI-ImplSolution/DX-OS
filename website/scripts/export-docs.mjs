// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
// Writes the Markdown of every page of the docs site to static/md/<language>/ for the button that copies a page, and
// static/llms.txt for tools that read documentation. Runs after sync-docs.mjs; the files are not committed.
// A page with no English version is written in Vietnamese under en/ too, as the English site shows it.
import {existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {dirname, join, relative, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// Each workspace of the site: where its Vietnamese pages sit and where its English ones sit.
const WORKSPACES = {
  docs: {vi: join(site, 'docs'), en: join(site, 'i18n', 'en', 'docusaurus-plugin-content-docs', 'current')},
  developers: {vi: join(site, 'developers'), en: join(site, 'i18n', 'en', 'docusaurus-plugin-content-docs-developers', 'current')},
};
const out = join(site, 'static', 'md');
const BASE = 'https://khuongspring.github.io/DX-OS';

function pages(dir, base = dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return pages(path, base);
    return name.endsWith('.md') ? [relative(base, path).split(sep).join('/')] : [];
  });
}

const withoutFrontMatter = (text) => text.replace(/^---\n[\s\S]*?\n---\n+/, '');
const titleOf = (text) => text.match(/^#\s+(.+)$/m)?.[1].replace(/[`*]/g, '').trim();

rmSync(out, {recursive: true, force: true});
const listing = {vi: {docs: [], developers: []}, en: {docs: [], developers: []}};
let count = 0;
for (const [workspace, roots] of Object.entries(WORKSPACES)) {
  for (const rel of pages(roots.vi)) {
    count++;
    for (const language of ['vi', 'en']) {
      const source = existsSync(join(roots[language], rel)) ? join(roots[language], rel) : join(roots.vi, rel);
      const text = withoutFrontMatter(readFileSync(source, 'utf8'));
      const target = join(out, language, workspace, ...rel.split('/'));
      mkdirSync(dirname(target), {recursive: true});
      writeFileSync(target, text);
      listing[language][workspace].push({title: titleOf(text) ?? rel, url: `${BASE}/md/${language}/${workspace}/${rel}`});
    }
  }
}

const section = (items) => items.map(({title, url}) => `- [${title}](${url})`).join('\n');
writeFileSync(
  join(site, 'static', 'llms.txt'),
  `# DX-OS

> DX-OS is an open-source core that builds a record-and-workflow system from one model file: database, accounts and roles, an API with per-row permissions, approval workflows and screens. Changing the business means changing the file, not the code.

The API is described by [openapi.json](${BASE}/openapi.json). Each page below is plain Markdown.

## Developer documentation (English where translated, Vietnamese otherwise)

${section(listing.en.developers)}

## Project documentation (English where translated, Vietnamese otherwise)

${section(listing.en.docs)}

## Tài liệu cho nhà phát triển (tiếng Việt)

${section(listing.vi.developers)}

## Tài liệu về dự án (tiếng Việt)

${section(listing.vi.docs)}
`,
);
console.log(`export-docs: ${count} pages written to static/md/vi and static/md/en, and static/llms.txt`);
