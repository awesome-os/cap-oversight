#!/usr/bin/env node
/**
 * @file scripts/build-pages.mts
 * @description Exports the standalone static GitHub Pages bundle for
 * `https://awesome-os.github.io/cap-oversight/` (`dist/pages/index.html` and `.nojekyll`).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  renderOversightHtml,
  type CapabilityRegistryIndex,
  type DepsDocument,
  type OrgGraphDocument,
} from '../src/index.mts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'dist', 'pages');
mkdirSync(outDir, { recursive: true });

function readJsonIfExists<T>(path: string): T | undefined {
  if (!existsSync(path)) return undefined;
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

const deps = readJsonIfExists<DepsDocument>(join(root, '..', 'infra', 'DEPS.json'));
const orgGraph = readJsonIfExists<OrgGraphDocument>(join(root, '..', 'infra', 'org-graph.json'));
const registry = readJsonIfExists<CapabilityRegistryIndex>(
  join(root, '..', 'capability-registry', 'capabilities-index.json'),
);

const html = renderOversightHtml({
  fallbackSnapshot: {
    ...(deps ? { deps } : {}),
    ...(orgGraph ? { orgGraph } : {}),
    ...(registry ? { registry } : {}),
  },
});

writeFileSync(join(outDir, '.nojekyll'), '', 'utf8');
writeFileSync(join(outDir, 'index.html'), html, 'utf8');

console.log(
  JSON.stringify({
    ok: true,
    outDir,
    files: ['index.html', '.nojekyll'],
    usedLocalSnapshot: Boolean(deps || orgGraph || registry),
  }),
);
