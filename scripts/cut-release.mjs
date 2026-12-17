// Cuts a release by copying draft into dated folders.
//
//   npm run cut-release                 # today's date, UTC
//   npm run cut-release -- 2026-12-18   # a specific date
//
// See VERSIONING.md for the full release process.

import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const ID_BASE = 'https://ordernetworkexchange.io/';
const DATED = /^\d{4}-\d{2}-\d{2}$/;
const VERSIONED_DOC_DIRS = ['standard', 'specification'];

const die = (msg) => {
  console.error(`✗ ${msg}`);
  process.exit(1);
};
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );
const rewrite = (file, fn) => writeFileSync(file, fn(readFileSync(file, 'utf8')));

const version = process.argv[2] ?? new Date().toISOString().slice(0, 10);
if (!DATED.test(version) || !new Date(`${version}T00:00:00Z`).toISOString().startsWith(version)) {
  die(`"${version}" is not a valid YYYY-MM-DD date`);
}

const schemasDraft = join(ROOT, 'schemas', 'draft');
const schemasOut = join(ROOT, 'schemas', version);
const docsOut = join(ROOT, 'docs', version);
if (existsSync(schemasOut) || existsSync(docsOut)) die(`${version} already exists`);

const tags = execFileSync('git', ['tag', '--list'], { cwd: ROOT, encoding: 'utf8' }).split('\n');
if (tags.includes(version)) die(`git tag ${version} already exists`);

const released = readdirSync(join(ROOT, 'schemas')).filter((d) => DATED.test(d)).sort();
const latest = released.at(-1);
if (latest && version <= latest) die(`${version} must be later than the latest release, ${latest}`);

// Changelog: entries under "## Unreleased" move under the new version's heading.
const changelogPath = join(ROOT, 'CHANGELOG.md');
const changelog = readFileSync(changelogPath, 'utf8');
const unreleased = changelog.match(/^## Unreleased[ \t]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m);
if (!unreleased) die('CHANGELOG.md has no "## Unreleased" section');
if (!/^\s*[-*] /m.test(unreleased[1])) die('CHANGELOG.md has no entries under "## Unreleased"; nothing to release');

// Schemas: copy draft, then point every $id (and any absolute $ref) at the new version.
cpSync(schemasDraft, schemasOut, { recursive: true });
const draftUrl = `${ID_BASE}schemas/draft/`;
const versionUrl = `${ID_BASE}schemas/${version}/`;
for (const file of walk(schemasOut)) {
  if (file.endsWith('.json')) rewrite(file, (s) => s.split(draftUrl).join(versionUrl));
}

// Docs: copy the versioned folders, then point relative schema links at the new version.
for (const sub of VERSIONED_DOC_DIRS) {
  cpSync(join(ROOT, 'docs', 'draft', sub), join(docsOut, sub), { recursive: true });
}
for (const file of walk(docsOut)) {
  if (file.endsWith('.md')) rewrite(file, (s) => s.split('schemas/draft/').join(`schemas/${version}/`));
}

writeFileSync(
  changelogPath,
  changelog.replace(/^## Unreleased[ \t]*\n/m, `## Unreleased\n\n## ${version}\n`),
);

const show = (p) => p.slice(ROOT.length).split(sep).join('/');
console.log(`✓ Cut ${version}
  ${show(schemasOut)}/
  ${show(docsOut)}/
  CHANGELOG.md: Unreleased entries moved under "## ${version}"

Next: npm run validate, review the changelog section, and open a "Release ${version}" pull request.`);
