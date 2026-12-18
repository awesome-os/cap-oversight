import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_FALLBACK_SNAPSHOT,
  OVERSIGHT_LIVE_ENDPOINTS,
  parseSemVerTriplet,
  renderOversightHtml,
  summarizeOversight,
  type CapabilityRegistryIndex,
  type DepsDocument,
} from '../src/index.mts';
import {
  capabilityManifest,
  createOversightCapability,
} from '../src/capability.mts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('summarizeOversight computes repo counts, capabilities, ABI health, layers, and alerts', () => {
  const deps: DepsDocument = {
    org: 'awesome-os',
    repos: [
      {
        name: '.github',
        repo: 'awesome-os/.github',
        capabilityId: 'io.github.awesome-os.org-workflows',
        layer: 'org',
        dependsOn: [],
        version: '0.0.0',
      },
      {
        name: 'buildchain',
        repo: 'awesome-os/buildchain',
        capabilityId: 'io.github.awesome-os.buildchain',
        layer: 'toolchain',
        dependsOn: ['.github'],
        version: '0.0.0-ta352da03.3d8aaa11.5c12960e.0',
      },
      {
        name: 'cap-oversight',
        repo: 'awesome-os/cap-oversight',
        capabilityId: 'io.github.awesome-os.cap-oversight',
        layer: 'capability',
        dependsOn: ['.github', 'buildchain'],
        version: '0.0.0-t11223344.55667788.99aabbcc.0',
      },
    ],
  };

  const registry: CapabilityRegistryIndex = {
    capabilities: [
      {
        id: 'io.github.awesome-os.buildchain',
        name: 'buildchain',
        version: '0.0.0-ta352da03.3d8aaa11.5c12960e.0',
        tier: 'awesome-core',
        arch: 'x86_64',
      },
      {
        id: 'io.github.awesome-os.cap-oversight',
        name: 'cap-oversight',
        version: '0.0.0-t11223344.55667788.99aabbcc.0',
        tier: 'awesome-core',
        arch: 'x86_64',
      },
    ],
    mirrors: [
      {
        id: 'eu-central-fra',
        name: 'Frankfurt OCI-CAS Primary',
        syncedCount: 10,
        totalCount: 10,
        status: 'HEALTHY',
      },
    ],
  };

  const summary = summarizeOversight({ deps, registry });
  assert.equal(summary.totalRepos, 3);
  assert.equal(summary.totalCapabilities, 2);
  assert.equal(summary.abiHealthyCount, 2);
  assert.deepEqual(summary.layers, { org: 1, toolchain: 1, capability: 1 });
  assert.equal(summary.alerts.length, 0);

  const parsed = parseSemVerTriplet('0.0.0-ta352da03.3d8aaa11.5c12960e.0');
  assert.deepEqual(parsed, {
    abi: 'a352da03',
    signature: '3d8aaa11',
    impl: '5c12960e',
    rev: 0,
  });
  assert.equal(parseSemVerTriplet('0.0.0'), null);
});

test('summarizeOversight flags version drift, missing dependencies, non-triplet versions, and degraded mirrors', () => {
  const deps: DepsDocument = {
    repos: [
      {
        name: 'cap-alpha',
        repo: 'awesome-os/cap-alpha',
        capabilityId: 'io.github.awesome-os.cap-alpha',
        layer: 'capability',
        dependsOn: ['missing-dep'],
        version: '1.2.3',
      },
      {
        name: 'cap-beta',
        repo: 'awesome-os/cap-beta',
        capabilityId: 'io.github.awesome-os.cap-beta',
        layer: 'capability',
        dependsOn: [],
        version: '0.0.0-taaaaaaaa.bbbbbbbb.cccccccc.0',
      },
    ],
  };

  const registry: CapabilityRegistryIndex = {
    capabilities: [
      {
        id: 'io.github.awesome-os.cap-beta',
        name: 'cap-beta',
        version: '0.0.0-tdddddddd.eeeeeeee.ffffffff.0',
      },
    ],
    mirrors: [
      {
        id: 'ap-test',
        name: 'Test Edge',
        syncedCount: 7,
        totalCount: 10,
        status: 'DEGRADED',
      },
    ],
  };

  const summary = summarizeOversight({ deps, registry });
  assert.equal(summary.totalRepos, 2);
  assert.equal(summary.totalCapabilities, 1);
  assert.equal(summary.abiHealthyCount, 1);
  assert.ok(summary.alerts.some((a) => a.severity === 'error' && a.message.includes('missing-dep')));
  assert.ok(summary.alerts.some((a) => a.message.includes('not a SemVer-Triplet')));
  assert.ok(summary.alerts.some((a) => a.message.includes('Version drift')));
  assert.ok(summary.alerts.some((a) => a.message.includes('DEGRADED')));
});

test('renderOversightHtml renders dark-glass standalone dashboard with live endpoints and embedded fallback snapshot', () => {
  const html = renderOversightHtml({
    title: 'Awesome-OS <Live> Oversight',
  });

  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('backdrop-filter: blur(18px)'));
  assert.ok(html.includes('Awesome-OS &lt;Live&gt; Oversight'));
  assert.ok(!html.includes('<Live>'));
  assert.ok(html.includes(OVERSIGHT_LIVE_ENDPOINTS.deps));
  assert.ok(html.includes(OVERSIGHT_LIVE_ENDPOINTS.orgGraph));
  assert.ok(html.includes(OVERSIGHT_LIVE_ENDPOINTS.registry));
  assert.ok(html.includes('id="oversight-bootstrap"'));
  assert.ok(html.includes('Layer Breakdown'));
  assert.ok(html.includes('SemVer-Triplet Status'));
  assert.ok(html.includes('OCI-CAS Mirror Health'));
  assert.ok(html.includes('Frankfurt OCI-CAS Primary'));
  assert.ok(!/\bpackages?\b/i.test(html));
});

test('createOversightCapability, manifest.json, and prebuilt/manifest conform to SemVer-Triplet Algebra', () => {
  assert.equal(capabilityManifest.id, 'io.github.awesome-os.cap-oversight');
  assert.equal(capabilityManifest.license, 'Apache-2.0');
  assert.equal(capabilityManifest.isolation, 'section');
  assert.deepEqual(capabilityManifest.kinds, ['service']);
  assert.deepEqual(capabilityManifest.provides, [
    'oversight.summarize',
    'oversight.renderHtml',
  ]);
  assert.equal(capabilityManifest.prebuilt, 'prebuilt/manifest');
  assert.match(
    String(capabilityManifest.version),
    /^0\.0\.0-t[a-f0-9]{8}\.[a-f0-9]{8}\.[a-f0-9]{8}\.0$/,
  );

  const cap = createOversightCapability();
  const summary = cap['oversight.summarize']({
    deps: DEFAULT_FALLBACK_SNAPSHOT.deps,
    registry: DEFAULT_FALLBACK_SNAPSHOT.registry,
  });
  assert.equal(summary.totalRepos, DEFAULT_FALLBACK_SNAPSHOT.deps.repos.length);
  assert.equal(
    summary.totalCapabilities,
    DEFAULT_FALLBACK_SNAPSHOT.registry.capabilities.length,
  );
  assert.ok(summary.abiHealthyCount >= 15);

  const html = cap['oversight.renderHtml']();
  assert.ok(html.includes('Awesome-OS Org &amp; CAS Oversight Dashboard'));

  const prebuiltText = readFileSync(join(root, 'prebuilt', 'manifest'), 'utf8');
  assert.match(prebuiltText, /^abi=[a-f0-9]{8}$/m);
  assert.match(prebuiltText, /^signature=[a-f0-9]{8}$/m);
  assert.match(prebuiltText, /^impl=[a-f0-9]{8}$/m);
});
