// Validates the onX spec repository layout and schemas.
//
//   npm run validate
//   BASE_REF=origin/main npm run validate   # also enforce that released folders are unchanged

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const ID_BASE = 'https://ordernetworkexchange.io/';
const DATED = /^\d{4}-\d{2}-\d{2}$/;
const VERSIONED_DOC_DIRS = ['standard', 'specification'];

const errors = [];
const fail = (msg) => errors.push(msg);
const rel = (p) => relative(ROOT, p).split(sep).join('/');
const isDir = (p) => existsSync(p) && statSync(p).isDirectory();
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );
const isValidDate = (s) =>
  DATED.test(s) && new Date(`${s}T00:00:00Z`).toISOString().startsWith(s);

// Layout: schemas/ holds only version folders, and every version exists in both schemas/ and docs/.
const schemasDir = join(ROOT, 'schemas');
const docsDir = join(ROOT, 'docs');
const versions = [];
for (const entry of readdirSync(schemasDir)) {
  if (entry === '.DS_Store') continue;
  if (entry !== 'draft' && !isValidDate(entry)) {
    fail(`schemas/${entry}: only "draft" and YYYY-MM-DD version folders belong in schemas/`);
    continue;
  }
  versions.push(entry);
}
if (!versions.includes('draft')) fail('schemas/draft is missing');
for (const entry of readdirSync(docsDir)) {
  if ((entry === 'draft' || DATED.test(entry)) && !versions.includes(entry)) {
    fail(`docs/${entry} has no matching schemas/${entry}`);
  }
}
for (const version of versions) {
  for (const sub of VERSIONED_DOC_DIRS) {
    if (!isDir(join(docsDir, version, sub))) fail(`docs/${version}/${sub} is missing`);
  }
}

// Schemas: valid JSON, $id matches the file's path, and each compiles as draft-07.
const ajv = new Ajv({ allErrors: true, strict: true });
addFormats(ajv);
const ids = [];
for (const version of versions) {
  for (const file of walk(join(schemasDir, version))) {
    if (!file.endsWith('.json')) continue;
    const path = rel(file);
    let schema;
    try {
      schema = JSON.parse(readFileSync(file, 'utf8'));
    } catch (e) {
      fail(`${path}: invalid JSON (${e.message})`);
      continue;
    }
    const expectedId = ID_BASE + path;
    if (schema.$id !== expectedId) {
      fail(`${path}: $id is ${JSON.stringify(schema.$id)}, expected "${expectedId}"`);
      continue;
    }
    try {
      ajv.addSchema(schema);
      ids.push([path, expectedId]);
    } catch (e) {
      fail(`${path}: ${e.message}`);
    }
  }
}
for (const [path, id] of ids) {
  try {
    ajv.getSchema(id);
  } catch (e) {
    fail(`${path}: does not compile (${e.message})`);
  }
}

// Draft tools reference documents exactly the tools that have input schemas.
const toolsRefPath = join(docsDir, 'draft', 'standard', 'tools-reference.md');
if (existsSync(toolsRefPath)) {
  const documented = new Set(
    [...readFileSync(toolsRefPath, 'utf8').matchAll(/^### ([a-z0-9-]+)\s*$/gm)].map((m) => m[1]),
  );
  const toolInputsDir = join(schemasDir, 'draft', 'tool-inputs');
  const defined = new Set(
    isDir(toolInputsDir)
      ? readdirSync(toolInputsDir).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5))
      : [],
  );
  for (const tool of defined) {
    if (!documented.has(tool)) fail(`docs/draft/standard/tools-reference.md: missing "### ${tool}"`);
  }
  for (const tool of documented) {
    if (!defined.has(tool)) fail(`schemas/draft/tool-inputs/${tool}.json: missing (documented in tools-reference.md)`);
  }
}

// Markdown: relative links point at files that exist.
const markdownFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === 'node_modules' || e.name.startsWith('.')) return [];
    const p = join(dir, e.name);
    return e.isDirectory() ? markdownFiles(p) : e.name.endsWith('.md') ? [p] : [];
  });
for (const file of markdownFiles(ROOT)) {
  for (const [, target] of readFileSync(file, 'utf8').matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^([a-z]+:|#)/i.test(target)) continue;
    const resolved = join(file, '..', decodeURIComponent(target.split('#')[0]));
    if (!existsSync(resolved)) fail(`${rel(file)}: broken link ${target}`);
  }
}

// Released folders are frozen: compared with BASE_REF, no changes under a dated folder that already exists there.
const baseRef = process.env.BASE_REF;
if (baseRef) {
  const git = (...args) =>
    execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  const mergeBase = git('merge-base', baseRef, 'HEAD');
  const changed = git('diff', '--name-only', '--no-renames', mergeBase).split('\n').filter(Boolean);
  const existsInBase = (path) => {
    try {
      git('cat-file', '-e', `${mergeBase}:${path}`);
      return true;
    } catch {
      return false;
    }
  };
  const frozen = new Map();
  for (const path of changed) {
    const m = path.match(/^(schemas|docs)\/(\d{4}-\d{2}-\d{2})\//);
    if (!m) continue;
    const folder = `${m[1]}/${m[2]}`;
    if (!frozen.has(folder)) frozen.set(folder, existsInBase(folder));
    if (frozen.get(folder)) fail(`${path}: ${folder} is a released version and cannot be changed; edit draft instead`);
  }
} else {
  console.log('BASE_REF not set; skipping the released-folders check.');
}

if (errors.length) {
  console.error(`\n${errors.length} problem(s) found:\n`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log(`✓ ${ids.length} schemas across ${versions.length} version(s): ${versions.sort().join(', ')}`);
