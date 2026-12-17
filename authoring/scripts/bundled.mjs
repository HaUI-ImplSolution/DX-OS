// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
// Keeps what licenses/bundled.json says true and puts it where a lockfile cannot.
//
//   node scripts/bundled.mjs check <project dir>   the installed packages carry exactly the libraries that are listed
//   node scripts/bundled.mjs prune <project dir>   removes the documentation (CC-BY-4.0) of the listed packages
//   node scripts/bundled.mjs sbom <file.cdx.json>  adds the carried libraries and the full licenses to an SBOM
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const declared = JSON.parse(readFileSync(new URL("../licenses/bundled.json", import.meta.url), "utf8"));
const [command, target] = process.argv.slice(2);
if (!["check", "prune", "sbom"].includes(command) || !target) {
  console.error("usage: node scripts/bundled.mjs check|prune <project dir> | sbom <file.cdx.json>");
  process.exit(2);
}

const files = (dir) => readdirSync(dir, { withFileTypes: true, recursive: true })
  .filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath, entry.name));

// name@version of every library that the source maps of a package name as a source of its files.
function carried(dir) {
  const found = new Set();
  for (const file of files(dir).filter((name) => name.endsWith(".map"))) {
    for (const source of JSON.parse(readFileSync(file, "utf8")).sources ?? []) {
      if (!source.includes("node_modules/")) continue;
      const parts = source.split("node_modules/").pop().split("/");
      const name = parts[0].startsWith("@") ? `${parts[0]}/${parts[1]}` : parts[0];
      const version = /\.pnpm\/(?:@[^+/]+\+)?[^@/]+@([^/_]+)/.exec(source)?.[1] ?? "(unknown version)";
      found.add(`${name}@${version}`);
    }
  }
  return found;
}

function installed(project) {
  const lock = JSON.parse(readFileSync(join(project, "package-lock.json"), "utf8"));
  return Object.entries(lock.packages).filter(([path]) => path.startsWith("node_modules/"))
    .map(([path]) => ({ name: path.slice(path.lastIndexOf("node_modules/") + 13), dir: join(project, path) }))
    .filter((item) => existsSync(join(item.dir, "package.json")))
    .map((item) => ({ ...item, shipped: !lock.packages[item.dir.slice(project.length + 1)].dev }));
}

if (command === "check") {
  const project = resolve(target);
  const notices = readFileSync(join(project, "licenses", "THIRD-PARTY-ASSETS.txt"), "utf8");
  const problems = [];
  for (const { name, dir, shipped } of installed(project)) {
    const listed = new Set(declared.bundled.filter((item) => item.in.includes(name)).map((item) => `${item.name}@${item.version}`));
    const found = carried(dir);
    // Packages outside the list are read too, so that carried code does not arrive unnoticed.
    for (const item of found) if (!listed.has(item) && name.startsWith("@modelcontextprotocol/"))
      problems.push(`${name} carries ${item}, which licenses/bundled.json does not list`);
    for (const item of listed) {
      if (!found.has(item)) problems.push(`${name} no longer carries ${item}: update licenses/bundled.json`);
      // Only the libraries of the packages that the image ships need their notices there.
      if (shipped && !notices.includes(item)) problems.push(`licenses/THIRD-PARTY-ASSETS.txt has no notice of ${item}`);
    }
    if (name.startsWith("@modelcontextprotocol/") && !declared.packages[name])
      problems.push(`${name} has no license in licenses/bundled.json`);
  }
  for (const problem of problems) console.error(problem);
  console.log(`bundled libraries: ${problems.length} problem(s)`);
  process.exit(problems.length ? 1 : 0);
}

if (command === "prune") {
  for (const { name, dir } of installed(resolve(target))) {
    if (!declared.packages[name]) continue;
    for (const file of readdirSync(dir)) if (file.toLowerCase().endsWith(".md") && !/^licen[cs]e/i.test(file)) rmSync(join(dir, file));
  }
  process.exit(0);
}

const bom = JSON.parse(readFileSync(target, "utf8"));
const fullName = (component) => component.group ? `${component.group}/${component.name}` : component.name;
const present = new Set(bom.components.map(fullName));
for (const component of bom.components) {
  const license = declared.packages[fullName(component)];
  if (license) component.licenses = [{ expression: license }];
}
for (const item of declared.bundled) {
  const holders = item.in.filter((name) => present.has(name));
  if (!holders.length) continue;
  const [group, name] = item.name.startsWith("@") ? item.name.split("/") : [undefined, item.name];
  const purl = `pkg:npm/${item.name.replaceAll("@", "%40")}@${item.version}`;
  const ref = `bundled:${item.name}@${item.version}`;
  if (bom.components.some((component) => component["bom-ref"] === ref)) continue;
  bom.components.push({ type: "library", name, ...(group ? { group } : {}), version: item.version, "bom-ref": ref, purl,
    licenses: [{ license: { id: item.license } }], properties: [{ name: "dxos:bundled-in", value: holders.join(" ") }] });
}
writeFileSync(target, `${JSON.stringify(bom, null, 2)}\n`);
