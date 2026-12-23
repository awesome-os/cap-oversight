/**
 * @file src/index.mts
 * @description Awesome-OS Org & CAS Oversight Dashboard capability.
 * Aggregates live `infra/DEPS.json`, `infra/org-graph.json`, and
 * `capability-registry/capabilities-index.json` telemetry into structured
 * summaries and a standalone dark-glass HTML oversight dashboard.
 */

export const OVERSIGHT_LIVE_ENDPOINTS = {
  deps: 'https://awesome-os.github.io/infra/DEPS.json',
  orgGraph: 'https://awesome-os.github.io/infra/org-graph.json',
  registry: 'https://awesome-os.github.io/capability-registry/capabilities-index.json',
} as const;

export const SEMVER_TRIPLET_RE =
  /^0\.0\.0-t([a-f0-9]{8})\.([a-f0-9]{8})\.([a-f0-9]{8})\.(\d+)$/;

export interface SemVerTripletParts {
  readonly abi: string;
  readonly signature: string;
  readonly impl: string;
  readonly rev: number;
}

export interface DepsRepoEntry {
  readonly name: string;
  readonly repo: string;
  readonly capabilityId?: string;
  readonly layer: string;
  readonly dependsOn?: readonly string[];
  readonly commit?: string;
  readonly version: string;
}

export interface DepsDocument {
  readonly schemaVersion?: number;
  readonly org?: string;
  readonly license?: string;
  readonly updatedAt?: string;
  readonly repos: readonly DepsRepoEntry[];
}

export interface OrgGraphEdge {
  readonly from: string;
  readonly to: string;
}

export interface OrgGraphDocument {
  readonly org?: string;
  readonly repoCount?: number;
  readonly buildOrder: readonly string[];
  readonly edges: readonly OrgGraphEdge[];
  readonly dependents?: Readonly<Record<string, readonly string[]>>;
}

export interface CapabilityEntry {
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly tier?: string;
  readonly arch?: string;
  readonly architecture?: string;
  readonly description?: string;
  readonly repository?: string;
  readonly repo?: string;
  readonly license?: string;
  readonly isolation?: string;
  readonly updated?: string;
}

export interface MirrorEntry {
  readonly id?: string;
  readonly name: string;
  readonly region?: string;
  readonly endpoint?: string;
  readonly url?: string;
  readonly syncedCount?: number;
  readonly totalCount?: number;
  readonly status?: string;
  readonly latencyMs?: number;
  readonly lastSync?: string;
}

export interface CapabilityRegistryIndex {
  readonly schemaVersion?: number;
  readonly generatedAt?: string;
  readonly tiers?: readonly string[];
  readonly architectures?: readonly string[];
  readonly capabilities: readonly CapabilityEntry[];
  readonly mirrors?: readonly MirrorEntry[];
}

export interface OversightAlert {
  readonly severity: 'info' | 'warn' | 'error';
  readonly source: string;
  readonly message: string;
}

export interface OversightSummary {
  readonly totalRepos: number;
  readonly totalCapabilities: number;
  readonly abiHealthyCount: number;
  readonly layers: Record<string, number>;
  readonly alerts: OversightAlert[];
}

export interface OversightInput {
  readonly deps?: DepsDocument | null;
  readonly registry?: CapabilityRegistryIndex | null;
}

export interface OversightFallbackSnapshot {
  readonly deps: DepsDocument;
  readonly orgGraph: OrgGraphDocument;
  readonly registry: CapabilityRegistryIndex;
}

export interface RenderOversightHtmlOptions {
  readonly title?: string;
  readonly fallbackSnapshot?: Partial<OversightFallbackSnapshot>;
  readonly endpoints?: Partial<typeof OVERSIGHT_LIVE_ENDPOINTS>;
}

export const DEFAULT_FALLBACK_SNAPSHOT: OversightFallbackSnapshot = {
  deps: {
    schemaVersion: 1,
    org: 'awesome-os',
    license: 'Apache-2.0',
    updatedAt: '2026-12-18T08:30:00Z',
    repos: [
      {
        name: '.github',
        repo: 'awesome-os/.github',
        capabilityId: 'io.github.awesome-os.org-workflows',
        layer: 'org',
        dependsOn: [],
        commit: '3158dcc',
        version: '0.0.0',
      },
      {
        name: 'buildchain',
        repo: 'awesome-os/buildchain',
        capabilityId: 'io.github.awesome-os.buildchain',
        layer: 'toolchain',
        dependsOn: ['.github'],
        commit: 'bb1af1c',
        version: '0.0.0-ta352da03.3d8aaa11.5c12960e.0',
      },
      {
        name: 'ttfx-bootloader',
        repo: 'awesome-os/ttfx-bootloader',
        capabilityId: 'io.github.awesome-os.ttfx-bootloader',
        layer: 'boot',
        dependsOn: ['.github', 'buildchain'],
        commit: 'b02aea0',
        version: '0.0.0-t867ba3d5.672d7d3d.3d52253e.0',
      },
      {
        name: 'kernel-patches',
        repo: 'awesome-os/kernel-patches',
        capabilityId: 'io.github.awesome-os.kernel-patches',
        layer: 'kernel',
        dependsOn: ['.github', 'buildchain'],
        commit: 'af72bae',
        version: '0.0.0-t425d2c5e.95938618.2de7ff21.0',
      },
      {
        name: 'kernel-linux',
        repo: 'awesome-os/kernel-linux',
        capabilityId: 'io.github.awesome-os.kernel-linux',
        layer: 'kernel',
        dependsOn: ['.github', 'buildchain', 'kernel-patches'],
        commit: '47e76a8',
        version: '0.0.0-t96d8a782.8cd4afeb.714ec0be.0',
      },
      {
        name: 'cap-hw-detect',
        repo: 'awesome-os/cap-hw-detect',
        capabilityId: 'io.github.awesome-os.cap-hw-detect',
        layer: 'capability',
        dependsOn: ['.github', 'buildchain'],
        commit: '8098465',
        version: '0.0.0-tcff1da81.2f2579f5.13d40b80.0',
      },
      {
        name: 'cap-scheduler',
        repo: 'awesome-os/cap-scheduler',
        capabilityId: 'io.github.awesome-os.cap-scheduler',
        layer: 'capability',
        dependsOn: ['.github', 'buildchain', 'kernel-patches'],
        commit: '9438f76',
        version: '0.0.0-t26618e10.5117e38b.94c15edb.0',
      },
      {
        name: 'cap-updater',
        repo: 'awesome-os/cap-updater',
        capabilityId: 'io.github.awesome-os.cap-updater',
        layer: 'capability',
        dependsOn: ['.github', 'buildchain'],
        commit: '273f5c9',
        version: '0.0.0-te0f94d9d.bfcbf624.2fce4589.0',
      },
      {
        name: 'cap-installer',
        repo: 'awesome-os/cap-installer',
        capabilityId: 'io.github.awesome-os.cap-installer',
        layer: 'capability',
        dependsOn: ['.github', 'buildchain', 'ttfx-bootloader', 'kernel-linux'],
        commit: '6558ea4',
        version: '0.0.0-t0088257f.310b2987.d2f1289b.0',
      },
      {
        name: 'cap-recovery',
        repo: 'awesome-os/cap-recovery',
        capabilityId: 'io.github.awesome-os.cap-recovery',
        layer: 'capability',
        dependsOn: ['.github', 'buildchain', 'ttfx-bootloader', 'kernel-linux'],
        commit: '0b98e02',
        version: '0.0.0-t0706ebf2.34a8d8fd.a3cdc931.0',
      },
      {
        name: 'cap-benchmarker',
        repo: 'awesome-os/cap-benchmarker',
        capabilityId: 'io.github.awesome-os.cap-benchmarker',
        layer: 'capability',
        dependsOn: ['.github', 'buildchain'],
        commit: '9ca4727',
        version: '0.0.0-ta7b36672.c81f28ff.b5cc5c46.0',
      },
      {
        name: 'capability-redirector',
        repo: 'awesome-os/capability-redirector',
        capabilityId: 'io.github.awesome-os.capability-redirector',
        layer: 'capability',
        dependsOn: ['.github', 'buildchain'],
        commit: 'b479de5',
        version: '0.0.0-t60b6a375.abe9f12a.541cf484.0',
      },
      {
        name: 'capability-registry',
        repo: 'awesome-os/capability-registry',
        capabilityId: 'io.github.awesome-os.capability-registry',
        layer: 'capability',
        dependsOn: ['.github', 'buildchain', 'capability-redirector'],
        commit: 'c2f2591',
        version: '0.0.0-t127f6109.d252e317.d14128b5.0',
      },
      {
        name: 'edition-server',
        repo: 'awesome-os/edition-server',
        capabilityId: 'io.github.awesome-os.edition-server',
        layer: 'edition',
        dependsOn: ['.github', 'buildchain', 'kernel-linux', 'cap-scheduler', 'cap-updater'],
        commit: 'f6a372e',
        version: '0.0.0-tc2e036cb.9cc1e9f9.84de6c09.0',
      },
      {
        name: 'edition-handheld',
        repo: 'awesome-os/edition-handheld',
        capabilityId: 'io.github.awesome-os.edition-handheld',
        layer: 'edition',
        dependsOn: ['.github', 'buildchain', 'kernel-linux', 'cap-hw-detect', 'cap-scheduler'],
        commit: 'b556a7f',
        version: '0.0.0-t72745296.4add5014.efedce61.0',
      },
      {
        name: 'distro',
        repo: 'awesome-os/distro',
        capabilityId: 'io.github.awesome-os.distro',
        layer: 'distro',
        dependsOn: [
          '.github',
          'buildchain',
          'ttfx-bootloader',
          'kernel-linux',
          'kernel-patches',
          'cap-hw-detect',
          'cap-scheduler',
          'cap-updater',
          'cap-installer',
          'cap-recovery',
          'edition-server',
          'edition-handheld',
        ],
        commit: '869e0ae',
        version: '0.0.0-tb68da714.c7dc4838.4ff4a281.0',
      },
    ],
  },
  orgGraph: {
    org: 'awesome-os',
    repoCount: 16,
    buildOrder: [
      '.github',
      'buildchain',
      'ttfx-bootloader',
      'kernel-patches',
      'cap-hw-detect',
      'cap-updater',
      'cap-benchmarker',
      'capability-redirector',
      'kernel-linux',
      'cap-scheduler',
      'capability-registry',
      'cap-installer',
      'cap-recovery',
      'edition-server',
      'edition-handheld',
      'distro',
    ],
    edges: [
      { from: '.github', to: 'buildchain' },
      { from: 'buildchain', to: 'ttfx-bootloader' },
      { from: 'buildchain', to: 'kernel-patches' },
      { from: 'kernel-patches', to: 'kernel-linux' },
      { from: 'buildchain', to: 'cap-hw-detect' },
      { from: 'kernel-patches', to: 'cap-scheduler' },
      { from: 'buildchain', to: 'cap-updater' },
      { from: 'kernel-linux', to: 'cap-installer' },
      { from: 'kernel-linux', to: 'cap-recovery' },
      { from: 'buildchain', to: 'cap-benchmarker' },
      { from: 'capability-redirector', to: 'capability-registry' },
      { from: 'cap-scheduler', to: 'edition-server' },
      { from: 'cap-hw-detect', to: 'edition-handheld' },
      { from: 'edition-server', to: 'distro' },
      { from: 'edition-handheld', to: 'distro' },
    ],
  },
  registry: {
    schemaVersion: 1,
    generatedAt: '2026-12-18T08:00:00Z',
    tiers: [
      'awesome-core',
      'awesome-core-v3',
      'awesome-core-v4',
      'awesome-core-znver4',
      'awesome-embedded-aarch64',
      'awesome-embedded-riscv64',
      'awesome-wasi',
    ],
    architectures: [
      'x86_64',
      'x86_64_v3',
      'x86_64_v4',
      'znver4',
      'aarch64',
      'riscv64',
      'wasm32-wasi',
    ],
    capabilities: [
      {
        id: 'io.github.awesome-os.buildchain',
        name: 'buildchain',
        version: '0.0.0-ta352da03.3d8aaa11.5c12960e.0',
        tier: 'awesome-core',
        arch: 'x86_64',
        repository: 'https://github.com/awesome-os/buildchain',
        license: 'Apache-2.0',
        isolation: 'section',
      },
      {
        id: 'io.github.awesome-os.ttfx-bootloader',
        name: 'ttfx-bootloader',
        version: '0.0.0-t867ba3d5.672d7d3d.3d52253e.0',
        tier: 'awesome-core',
        arch: 'x86_64',
        repository: 'https://github.com/awesome-os/ttfx-bootloader',
        license: 'Apache-2.0',
        isolation: 'section',
      },
      {
        id: 'io.github.awesome-os.kernel-linux',
        name: 'kernel-linux',
        version: '0.0.0-t96d8a782.8cd4afeb.714ec0be.0',
        tier: 'awesome-core-v3',
        arch: 'x86_64_v3',
        repository: 'https://github.com/awesome-os/kernel-linux',
        license: 'Apache-2.0',
        isolation: 'native-abi',
      },
      {
        id: 'io.github.awesome-os.cap-benchmarker',
        name: 'cap-benchmarker',
        version: '0.0.0-ta7b36672.c81f28ff.b5cc5c46.0',
        tier: 'awesome-core-v3',
        arch: 'x86_64_v3',
        repository: 'https://github.com/awesome-os/cap-benchmarker',
        license: 'Apache-2.0',
        isolation: 'section',
      },
      {
        id: 'io.github.awesome-os.capability-registry',
        name: 'capability-registry',
        version: '0.0.0-t127f6109.d252e317.d14128b5.0',
        tier: 'awesome-core',
        arch: 'x86_64',
        repository: 'https://github.com/awesome-os/capability-registry',
        license: 'Apache-2.0',
        isolation: 'section',
      },
      {
        id: 'io.github.awesome-os.distro',
        name: 'distro',
        version: '0.0.0-tb68da714.c7dc4838.4ff4a281.0',
        tier: 'awesome-core-v3',
        arch: 'x86_64_v3',
        repository: 'https://github.com/awesome-os/distro',
        license: 'Apache-2.0',
        isolation: 'section',
      },
    ],
    mirrors: [
      {
        id: 'eu-central-fra',
        name: 'Frankfurt OCI-CAS Primary',
        region: 'EU-Central (DE)',
        endpoint: 'https://fra.mirrors.awesome-os.dev',
        syncedCount: 10,
        totalCount: 10,
        status: 'HEALTHY',
        latencyMs: 14,
        lastSync: '2026-12-18T06:42:00Z',
      },
      {
        id: 'us-east-iad',
        name: 'Ashburn OCI-CAS Edge',
        region: 'US-East (US)',
        endpoint: 'https://iad.mirrors.awesome-os.dev',
        syncedCount: 10,
        totalCount: 10,
        status: 'HEALTHY',
        latencyMs: 22,
        lastSync: '2026-12-18T06:43:10Z',
      },
      {
        id: 'us-west-sjc',
        name: 'San Jose OCI-CAS Edge',
        region: 'US-West (US)',
        endpoint: 'https://sjc.mirrors.awesome-os.dev',
        syncedCount: 10,
        totalCount: 10,
        status: 'HEALTHY',
        latencyMs: 28,
        lastSync: '2026-12-18T06:43:45Z',
      },
      {
        id: 'ap-northeast-tyo',
        name: 'Tokyo OCI-CAS Edge',
        region: 'AP-Northeast (JP)',
        endpoint: 'https://tyo.mirrors.awesome-os.dev',
        syncedCount: 10,
        totalCount: 10,
        status: 'HEALTHY',
        latencyMs: 35,
        lastSync: '2026-12-18T06:44:05Z',
      },
      {
        id: 'ap-southeast-sin',
        name: 'Singapore OCI-CAS Edge',
        region: 'AP-Southeast (SG)',
        endpoint: 'https://sin.mirrors.awesome-os.dev',
        syncedCount: 10,
        totalCount: 10,
        status: 'HEALTHY',
        latencyMs: 31,
        lastSync: '2026-12-18T06:44:12Z',
      },
    ],
  },
};

export function parseSemVerTriplet(version: string): SemVerTripletParts | null {
  const match = SEMVER_TRIPLET_RE.exec(String(version ?? '').trim());
  if (!match) return null;
  return {
    abi: match[1],
    signature: match[2],
    impl: match[3],
    rev: Number(match[4]),
  };
}

export function summarizeOversight(input: OversightInput): OversightSummary {
  const repos = Array.isArray(input?.deps?.repos) ? input.deps.repos : [];
  const capabilities = Array.isArray(input?.registry?.capabilities)
    ? input.registry.capabilities
    : [];
  const mirrors = Array.isArray(input?.registry?.mirrors) ? input.registry.mirrors : [];

  const layers: Record<string, number> = {};
  const alerts: OversightAlert[] = [];
  const repoNames = new Set(repos.map((r) => r.name));
  const repoVersionByCapId = new Map<string, string>();

  let abiHealthyCount = 0;

  if (repos.length === 0) {
    alerts.push({
      severity: 'warn',
      source: 'deps',
      message: 'No repositories found in DEPS manifest.',
    });
  }

  for (const repo of repos) {
    const layer = repo.layer || 'unknown';
    layers[layer] = (layers[layer] ?? 0) + 1;

    const triplet = parseSemVerTriplet(repo.version);
    if (triplet) {
      abiHealthyCount += 1;
    } else if (layer !== 'org') {
      alerts.push({
        severity: 'warn',
        source: repo.name,
        message: `Repository "${repo.name}" version "${repo.version}" is not a SemVer-Triplet.`,
      });
    }

    if (repo.capabilityId) {
      repoVersionByCapId.set(repo.capabilityId, repo.version);
    }

    for (const dep of repo.dependsOn ?? []) {
      if (!repoNames.has(dep)) {
        alerts.push({
          severity: 'error',
          source: repo.name,
          message: `Missing dependency "${dep}" referenced by "${repo.name}".`,
        });
      }
    }
  }

  if (repos.length === 0 && capabilities.length > 0) {
    for (const cap of capabilities) {
      if (parseSemVerTriplet(cap.version)) {
        abiHealthyCount += 1;
      }
    }
  }

  if (capabilities.length === 0) {
    alerts.push({
      severity: 'warn',
      source: 'registry',
      message: 'No capability entries found in capability-registry index.',
    });
  }

  const seenDrift = new Set<string>();
  for (const cap of capabilities) {
    if (!parseSemVerTriplet(cap.version)) {
      alerts.push({
        severity: 'warn',
        source: cap.id || cap.name,
        message: `Capability "${cap.id || cap.name}" has non-triplet version "${cap.version}".`,
      });
    }
    const pinned = repoVersionByCapId.get(cap.id);
    if (pinned && pinned !== cap.version && !seenDrift.has(cap.id)) {
      seenDrift.add(cap.id);
      alerts.push({
        severity: 'warn',
        source: cap.id,
        message: `Version drift for "${cap.id}": DEPS has ${pinned} vs registry ${cap.version}.`,
      });
    }
  }

  for (const mirror of mirrors) {
    const status = String(mirror.status ?? 'HEALTHY').toUpperCase();
    const unsynced =
      typeof mirror.syncedCount === 'number' &&
      typeof mirror.totalCount === 'number' &&
      mirror.syncedCount < mirror.totalCount;
    if (status !== 'HEALTHY' || unsynced) {
      alerts.push({
        severity: status === 'OFFLINE' || status === 'DOWN' ? 'error' : 'warn',
        source: mirror.id || mirror.name,
        message: `Mirror "${mirror.name}" is ${status} (${mirror.syncedCount ?? '?'}/${mirror.totalCount ?? '?'} synced).`,
      });
    }
  }

  return {
    totalRepos: repos.length,
    totalCapabilities: capabilities.length,
    abiHealthyCount,
    layers,
    alerts,
  };
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
}

export function renderOversightHtml(options: RenderOversightHtmlOptions = {}): string {
  const title = options.title ?? 'Awesome-OS Org & CAS Oversight Dashboard';
  const endpoints = {
    deps: options.endpoints?.deps ?? OVERSIGHT_LIVE_ENDPOINTS.deps,
    orgGraph: options.endpoints?.orgGraph ?? OVERSIGHT_LIVE_ENDPOINTS.orgGraph,
    registry: options.endpoints?.registry ?? OVERSIGHT_LIVE_ENDPOINTS.registry,
  };

  const snapshot: OversightFallbackSnapshot = {
    deps: options.fallbackSnapshot?.deps ?? DEFAULT_FALLBACK_SNAPSHOT.deps,
    orgGraph: options.fallbackSnapshot?.orgGraph ?? DEFAULT_FALLBACK_SNAPSHOT.orgGraph,
    registry: options.fallbackSnapshot?.registry ?? DEFAULT_FALLBACK_SNAPSHOT.registry,
  };

  const initialSummary = summarizeOversight({
    deps: snapshot.deps,
    registry: snapshot.registry,
  });

  const embeddedPayload = safeJsonForScript({ endpoints, snapshot });

  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(title)}</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect width=%22100%22 height=%22100%22 rx=%2222%22 fill=%22%23070b14%22/><rect x=%225%22 y=%225%22 width=%2290%22 height=%2290%22 rx=%2218%22 fill=%22none%22 stroke=%22%2338bdf8%22 stroke-width=%225%22/><polygon points=%2250,14 78,50 50,86 22,50%22 fill=%22%2338bdf8%22 fill-opacity=%220.22%22 stroke=%22%2338bdf8%22 stroke-width=%224%22/><path d=%22M50 22v56M25.7 36l48.6 28M74.3 36L25.7 64%22 stroke=%22%23fbbf24%22 stroke-width=%227%22 stroke-linecap=%22round%22/><circle cx=%2250%22 cy=%2250%22 r=%228%22 fill=%22%23ffffff%22/></svg>" />
<script>
(() => {
  let theme = 'dark';
  try {
    const saved = localStorage.getItem('awesome-os.theme');
    if (saved === 'light' || saved === 'dark') theme = saved;
  } catch {}
  document.documentElement.dataset.theme = theme;
})();
</script>
<style>
  :root {
    --font: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    --mono: "Cascadia Code", "SF Mono", ui-monospace, Menlo, Consolas, monospace;
  }
  [data-theme="dark"] {
    --bg: #070b14;
    --bg-grad-1: rgba(56, 189, 248, 0.14);
    --bg-grad-2: rgba(129, 140, 248, 0.12);
    --glass: rgba(15, 23, 42, 0.68);
    --glass-strong: rgba(15, 23, 42, 0.84);
    --line: rgba(148, 163, 184, 0.2);
    --line-soft: rgba(148, 163, 184, 0.1);
    --ink: #f1f5f9;
    --muted: #94a3b8;
    --accent: #38bdf8;
    --accent-2: #818cf8;
    --ok: #34d399;
    --ok-bg: rgba(52, 211, 153, 0.14);
    --warn: #fbbf24;
    --warn-bg: rgba(251, 191, 36, 0.15);
    --err: #fb7185;
    --err-bg: rgba(251, 113, 133, 0.16);
  }
  [data-theme="light"] {
    --bg: #f1f5f9;
    --bg-grad-1: rgba(14, 165, 233, 0.12);
    --bg-grad-2: rgba(99, 102, 241, 0.1);
    --glass: rgba(255, 255, 255, 0.78);
    --glass-strong: rgba(255, 255, 255, 0.92);
    --line: rgba(15, 23, 42, 0.12);
    --line-soft: rgba(15, 23, 42, 0.07);
    --ink: #0f172a;
    --muted: #475569;
    --accent: #0284c7;
    --accent-2: #4f46e5;
    --ok: #059669;
    --ok-bg: rgba(5, 150, 105, 0.12);
    --warn: #b45309;
    --warn-bg: rgba(217, 119, 6, 0.12);
    --err: #e11d48;
    --err-bg: rgba(225, 29, 72, 0.12);
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    min-height: 100vh;
    background:
      radial-gradient(circle at 12% 8%, var(--bg-grad-1), transparent 42%),
      radial-gradient(circle at 88% 12%, var(--bg-grad-2), transparent 46%),
      var(--bg);
    color: var(--ink);
    font-family: var(--font);
    font-size: 14px;
    line-height: 1.5;
  }
  a { color: var(--accent); text-decoration: none; }
  a:hover { text-decoration: underline; }
  .topbar {
    position: sticky;
    top: 0;
    z-index: 20;
    background: var(--glass-strong);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border-bottom: 1px solid var(--line);
    padding: 12px 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .brand h1 {
    font-size: 16px;
    font-weight: 800;
    letter-spacing: -0.01em;
  }
  .brand .sub {
    font-size: 12px;
    color: var(--muted);
  }
  .actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    border: 1px solid var(--line);
    background: var(--glass);
  }
  .pill.ok { color: var(--ok); background: var(--ok-bg); border-color: transparent; }
  .pill.warn { color: var(--warn); background: var(--warn-bg); border-color: transparent; }
  .pill.err { color: var(--err); background: var(--err-bg); border-color: transparent; }
  .btn {
    padding: 6px 12px;
    border-radius: 8px;
    border: 1px solid var(--line);
    background: var(--glass);
    color: var(--ink);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .btn:hover { border-color: var(--accent); color: var(--accent); }
  .wrap {
    max-width: 1280px;
    margin: 0 auto;
    padding: 22px 24px 48px;
    display: grid;
    gap: 18px;
  }
  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
    gap: 14px;
  }
  .card {
    background: var(--glass);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border: 1px solid var(--line);
    border-radius: 14px;
    padding: 16px 18px;
  }
  .kpi-label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: var(--muted);
    font-weight: 700;
  }
  .kpi-val {
    font-size: 26px;
    font-weight: 800;
    margin-top: 4px;
    font-variant-numeric: tabular-nums;
  }
  .kpi-sub {
    font-size: 12px;
    color: var(--muted);
    margin-top: 2px;
  }
  .two-col {
    display: grid;
    grid-template-columns: 1.1fr 1fr;
    gap: 18px;
  }
  @media (max-width: 920px) {
    .two-col { grid-template-columns: 1fr; }
  }
  .card-hdr {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 14px;
    flex-wrap: wrap;
  }
  .card-hdr h2 {
    font-size: 14px;
    font-weight: 800;
    letter-spacing: 0.01em;
  }
  .layer-row {
    display: grid;
    grid-template-columns: 110px 1fr 42px;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;
  }
  .bar-track {
    height: 8px;
    border-radius: 999px;
    background: var(--line-soft);
    overflow: hidden;
  }
  .bar-fill {
    height: 100%;
    border-radius: 999px;
    background: linear-gradient(90deg, var(--accent), var(--accent-2));
  }
  .mono {
    font-family: var(--mono);
    font-size: 12px;
  }
  .controls {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  input, select {
    padding: 7px 10px;
    border-radius: 8px;
    border: 1px solid var(--line);
    background: var(--glass-strong);
    color: var(--ink);
    font-size: 12px;
    outline: none;
  }
  table {
    width: 100%;
    border-collapse: collapse;
  }
  th, td {
    text-align: left;
    padding: 9px 10px;
    border-bottom: 1px solid var(--line-soft);
    font-size: 12.5px;
    vertical-align: middle;
  }
  th {
    color: var(--muted);
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .table-wrap { overflow-x: auto; }
  .triplet-chip {
    display: inline-block;
    padding: 2px 6px;
    border-radius: 6px;
    background: var(--line-soft);
    font-family: var(--mono);
    font-size: 11px;
    margin-right: 4px;
  }
  .order-list {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 10px;
  }
  .order-pill {
    padding: 3px 8px;
    border-radius: 6px;
    border: 1px solid var(--line);
    font-family: var(--mono);
    font-size: 11px;
    background: var(--glass-strong);
  }
  .alert-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid var(--line-soft);
    margin-bottom: 8px;
    font-size: 12.5px;
  }
  footer {
    text-align: center;
    font-size: 12px;
    color: var(--muted);
    padding: 8px 0 18px;
  }
</style>
</head>
<body>
<awesome-os-nav active="engineering" src="https://awesome-os.github.io/nav.json"></awesome-os-nav>
<header class="topbar">
  <div class="brand">
    <div>
      <h1>${escapeHtml(title)}</h1>
      <div class="sub">Org Dependency Graph, SemVer-Triplet ABI Health &amp; Global OCI-CAS Mirrors</div>
    </div>
  </div>
  <div class="actions">
    <span id="telemetry-mode" class="pill warn">SNAPSHOT</span>
    <span id="updated-at" class="mono" style="color:var(--muted)">Updated: ${escapeHtml(snapshot.deps.updatedAt ?? 'snapshot')}</span>
    <a class="btn" href="https://awesome-os.github.io/infra/" target="_blank" rel="noopener">Infra</a>
    <a class="btn" href="https://awesome-os.github.io/capability-registry/" target="_blank" rel="noopener">Registry</a>
    <button id="refresh-btn" class="btn" type="button">Refresh Live</button>
    <button id="theme-btn" class="btn" type="button">Theme</button>
  </div>
</header>

<main class="wrap">
  <section class="kpi-grid" aria-label="Org Health KPIs">
    <div class="card">
      <div class="kpi-label">Total Repos</div>
      <div id="kpi-repos" class="kpi-val">${initialSummary.totalRepos}</div>
      <div class="kpi-sub">Pinned in infra/DEPS.json</div>
    </div>
    <div class="card">
      <div class="kpi-label">Total Capabilities</div>
      <div id="kpi-caps" class="kpi-val">${initialSummary.totalCapabilities}</div>
      <div class="kpi-sub">Indexed across target tiers</div>
    </div>
    <div class="card">
      <div class="kpi-label">ABI-Triplet Healthy</div>
      <div id="kpi-abi" class="kpi-val">${initialSummary.abiHealthyCount}</div>
      <div id="kpi-abi-sub" class="kpi-sub">SemVer-Triplet verified repos</div>
    </div>
    <div class="card">
      <div class="kpi-label">OCI-CAS Mirrors</div>
      <div id="kpi-mirrors" class="kpi-val">${(snapshot.registry.mirrors ?? []).length}</div>
      <div id="kpi-mirrors-sub" class="kpi-sub">Global edge sync health</div>
    </div>
    <div class="card">
      <div class="kpi-label">DAG Edges</div>
      <div id="kpi-edges" class="kpi-val">${snapshot.orgGraph.edges.length}</div>
      <div class="kpi-sub">Topological build links</div>
    </div>
    <div class="card">
      <div class="kpi-label">Oversight Alerts</div>
      <div id="kpi-alerts" class="kpi-val">${initialSummary.alerts.length}</div>
      <div class="kpi-sub">Drift, mirror &amp; ABI checks</div>
    </div>
  </section>

  <section class="two-col">
    <div class="card">
      <div class="card-hdr">
        <h2>Layer Breakdown</h2>
        <span id="layer-total" class="mono" style="color:var(--muted)">${Object.keys(initialSummary.layers).length} layers</span>
      </div>
      <div id="layer-bars"></div>
      <div style="margin-top:16px">
        <div class="kpi-label">Topological Build Order</div>
        <div id="build-order" class="order-list"></div>
      </div>
    </div>

    <div class="card">
      <div class="card-hdr">
        <h2>OCI-CAS Mirror Health</h2>
        <span id="mirror-badge" class="pill ok">HEALTHY</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Mirror</th><th>Region</th><th>Synced</th><th>Latency</th><th>Status</th></tr>
          </thead>
          <tbody id="mirror-rows"></tbody>
        </table>
      </div>
    </div>
  </section>

  <section class="card">
    <div class="card-hdr">
      <h2>SemVer-Triplet Status</h2>
      <div class="controls">
        <input id="repo-search" type="search" placeholder="Filter repo, capability ID, or hash..." />
        <select id="layer-filter"><option value="">All Layers</option></select>
      </div>
    </div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>Repository</th><th>Layer</th><th>Capability ID</th><th>Commit</th><th>SemVer-Triplet (ABI / Sig / Impl)</th><th>Status</th></tr>
        </thead>
        <tbody id="repo-rows"></tbody>
      </table>
    </div>
  </section>

  <section class="card">
    <div class="card-hdr">
      <h2>Oversight Alerts</h2>
      <span id="alert-badge" class="pill ok">NOMINAL</span>
    </div>
    <div id="alert-list"></div>
  </section>
</main>

<footer>
  Awesome-OS Native Capability <code>io.github.awesome-os.cap-oversight</code> — Apache-2.0 — Live telemetry from <code>awesome-os.github.io</code> with embedded offline fallback snapshot.
</footer>

<script id="oversight-bootstrap" type="application/json">${embeddedPayload}</script>
<script>
(() => {
  const bootstrap = JSON.parse(document.getElementById('oversight-bootstrap').textContent);
  const ENDPOINTS = bootstrap.endpoints;
  const TRIPLET_RE = /^0\\.0\\.0-t([a-f0-9]{8})\\.([a-f0-9]{8})\\.([a-f0-9]{8})\\.(\\d+)$/;

  let state = {
    deps: bootstrap.snapshot.deps,
    orgGraph: bootstrap.snapshot.orgGraph,
    registry: bootstrap.snapshot.registry,
    liveCount: 0,
  };

  const esc = (s) => String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  function summarize(deps, registry) {
    const repos = Array.isArray(deps?.repos) ? deps.repos : [];
    const caps = Array.isArray(registry?.capabilities) ? registry.capabilities : [];
    const mirrors = Array.isArray(registry?.mirrors) ? registry.mirrors : [];
    const layers = {};
    const alerts = [];
    const repoNames = new Set(repos.map((r) => r.name));
    const pinnedByCap = new Map();
    let abiHealthyCount = 0;

    for (const r of repos) {
      const layer = r.layer || 'unknown';
      layers[layer] = (layers[layer] || 0) + 1;
      if (TRIPLET_RE.test(String(r.version || ''))) {
        abiHealthyCount += 1;
      } else if (layer !== 'org') {
        alerts.push({ severity: 'warn', source: r.name, message: 'Non-triplet version: ' + r.version });
      }
      if (r.capabilityId) pinnedByCap.set(r.capabilityId, r.version);
      for (const d of r.dependsOn || []) {
        if (!repoNames.has(d)) {
          alerts.push({ severity: 'error', source: r.name, message: 'Missing dependency: ' + d });
        }
      }
    }

    const driftSeen = new Set();
    for (const c of caps) {
      const p = pinnedByCap.get(c.id);
      if (p && p !== c.version && !driftSeen.has(c.id)) {
        driftSeen.add(c.id);
        alerts.push({ severity: 'warn', source: c.id, message: 'Version drift: DEPS ' + p + ' vs registry ' + c.version });
      }
    }

    for (const m of mirrors) {
      const st = String(m.status || 'HEALTHY').toUpperCase();
      const unsynced = typeof m.syncedCount === 'number' && typeof m.totalCount === 'number' && m.syncedCount < m.totalCount;
      if (st !== 'HEALTHY' || unsynced) {
        alerts.push({ severity: st === 'OFFLINE' || st === 'DOWN' ? 'error' : 'warn', source: m.name, message: 'Mirror ' + st });
      }
    }

    return { totalRepos: repos.length, totalCapabilities: caps.length, abiHealthyCount, layers, alerts };
  }

  function populateLayerFilter(layers) {
    const sel = document.getElementById('layer-filter');
    const prev = sel.value;
    sel.innerHTML = '<option value="">All Layers</option>' +
      Object.keys(layers).sort().map((l) => '<option value="' + esc(l) + '">' + esc(l) + ' (' + layers[l] + ')</option>').join('');
    if (prev && Object.prototype.hasOwnProperty.call(layers, prev)) sel.value = prev;
  }

  function renderReposTable() {
    const q = document.getElementById('repo-search').value.trim().toLowerCase();
    const layer = document.getElementById('layer-filter').value;
    const repos = (state.deps?.repos || []).filter((r) => {
      if (layer && r.layer !== layer) return false;
      if (q) {
        const hay = [r.name, r.repo, r.capabilityId, r.layer, r.commit, r.version].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    document.getElementById('repo-rows').innerHTML = repos.map((r) => {
      const m = TRIPLET_RE.exec(String(r.version || ''));
      const tripletHtml = m
        ? '<span class="triplet-chip">abi:' + esc(m[1]) + '</span>' +
          '<span class="triplet-chip">sig:' + esc(m[2]) + '</span>' +
          '<span class="triplet-chip">impl:' + esc(m[3]) + '</span>'
        : '<span class="mono" style="color:var(--muted)">' + esc(r.version) + '</span>';
      const statusHtml = m
        ? '<span class="pill ok">ABI OK</span>'
        : (r.layer === 'org' ? '<span class="pill">ORG META</span>' : '<span class="pill warn">NON-TRIPLET</span>');
      return '<tr>' +
        '<td><a href="https://github.com/' + esc(r.repo) + '" target="_blank" rel="noopener"><strong>' + esc(r.name) + '</strong></a></td>' +
        '<td><span class="pill">' + esc(r.layer) + '</span></td>' +
        '<td class="mono">' + esc(r.capabilityId || '-') + '</td>' +
        '<td class="mono">' + esc(r.commit || '-') + '</td>' +
        '<td>' + tripletHtml + '</td>' +
        '<td>' + statusHtml + '</td>' +
        '</tr>';
    }).join('');
  }

  function renderAll() {
    const summary = summarize(state.deps, state.registry);
    const mirrors = state.registry?.mirrors || [];
    const healthyMirrors = mirrors.filter((m) => String(m.status || 'HEALTHY').toUpperCase() === 'HEALTHY').length;

    document.getElementById('kpi-repos').textContent = String(summary.totalRepos);
    document.getElementById('kpi-caps').textContent = String(summary.totalCapabilities);
    document.getElementById('kpi-abi').textContent = String(summary.abiHealthyCount);
    document.getElementById('kpi-abi-sub').textContent = summary.abiHealthyCount + ' / ' + summary.totalRepos + ' repos with SemVer-Triplet';
    document.getElementById('kpi-mirrors').textContent = healthyMirrors + ' / ' + mirrors.length;
    document.getElementById('kpi-edges').textContent = String((state.orgGraph?.edges || []).length);
    document.getElementById('kpi-alerts').textContent = String(summary.alerts.length);
    document.getElementById('updated-at').textContent = 'Updated: ' + (state.deps?.updatedAt || state.registry?.generatedAt || 'snapshot');

    const modeEl = document.getElementById('telemetry-mode');
    if (state.liveCount === 3) {
      modeEl.textContent = 'LIVE TELEMETRY';
      modeEl.className = 'pill ok';
    } else if (state.liveCount > 0) {
      modeEl.textContent = 'PARTIAL LIVE (' + state.liveCount + '/3)';
      modeEl.className = 'pill warn';
    } else {
      modeEl.textContent = 'FALLBACK SNAPSHOT';
      modeEl.className = 'pill warn';
    }

    const layerEntries = Object.entries(summary.layers).sort((a, b) => b[1] - a[1]);
    const maxLayer = Math.max(1, ...layerEntries.map(([, n]) => n));
    document.getElementById('layer-total').textContent = layerEntries.length + ' layers';
    document.getElementById('layer-bars').innerHTML = layerEntries.map(([name, count]) => {
      const pct = Math.round((count / maxLayer) * 100);
      return '<div class="layer-row">' +
        '<span class="mono">' + esc(name) + '</span>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>' +
        '<span class="mono" style="text-align:right">' + count + '</span>' +
        '</div>';
    }).join('');

    document.getElementById('build-order').innerHTML = (state.orgGraph?.buildOrder || [])
      .map((name, idx) => '<span class="order-pill">' + (idx + 1) + '. ' + esc(name) + '</span>')
      .join('');

    const mirrorBadge = document.getElementById('mirror-badge');
    if (mirrors.length > 0 && healthyMirrors === mirrors.length) {
      mirrorBadge.textContent = 'ALL HEALTHY';
      mirrorBadge.className = 'pill ok';
    } else {
      mirrorBadge.textContent = healthyMirrors + '/' + mirrors.length + ' HEALTHY';
      mirrorBadge.className = 'pill warn';
    }

    document.getElementById('mirror-rows').innerHTML = mirrors.map((m) => {
      const st = String(m.status || 'HEALTHY').toUpperCase();
      const cls = st === 'HEALTHY' ? 'ok' : (st === 'DEGRADED' ? 'warn' : 'err');
      const syncText = (m.syncedCount != null && m.totalCount != null) ? (m.syncedCount + ' / ' + m.totalCount) : 'synced';
      return '<tr>' +
        '<td><a href="' + esc(m.endpoint || m.url || '#') + '" target="_blank" rel="noopener">' + esc(m.name) + '</a></td>' +
        '<td>' + esc(m.region || 'global') + '</td>' +
        '<td class="mono">' + esc(syncText) + '</td>' +
        '<td class="mono">' + (m.latencyMs != null ? esc(m.latencyMs) + ' ms' : '-') + '</td>' +
        '<td><span class="pill ' + cls + '">' + esc(st) + '</span></td>' +
        '</tr>';
    }).join('');

    const alertBadge = document.getElementById('alert-badge');
    if (summary.alerts.length === 0) {
      alertBadge.textContent = 'NOMINAL';
      alertBadge.className = 'pill ok';
      document.getElementById('alert-list').innerHTML =
        '<div class="alert-item"><span class="pill ok">OK</span><span>All org dependencies, SemVer-Triplet ABIs, and OCI-CAS mirrors are nominal.</span></div>';
    } else {
      const hasErr = summary.alerts.some((a) => a.severity === 'error');
      alertBadge.textContent = summary.alerts.length + ' ACTIVE';
      alertBadge.className = hasErr ? 'pill err' : 'pill warn';
      document.getElementById('alert-list').innerHTML = summary.alerts.map((a) =>
        '<div class="alert-item"><span class="pill ' + esc(a.severity) + '">' + esc(a.severity) + '</span>' +
        '<strong class="mono">' + esc(a.source) + '</strong><span>' + esc(a.message) + '</span></div>'
      ).join('');
    }

    populateLayerFilter(summary.layers);
    renderReposTable();
  }

  async function fetchLiveTelemetry() {
    const fetchJson = async (url) => {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    };
    const results = await Promise.allSettled([
      fetchJson(ENDPOINTS.deps),
      fetchJson(ENDPOINTS.orgGraph),
      fetchJson(ENDPOINTS.registry),
    ]);
    let liveCount = 0;
    if (results[0].status === 'fulfilled' && results[0].value?.repos) {
      state.deps = results[0].value;
      liveCount += 1;
    }
    if (results[1].status === 'fulfilled' && results[1].value?.buildOrder) {
      state.orgGraph = results[1].value;
      liveCount += 1;
    }
    if (results[2].status === 'fulfilled' && results[2].value?.capabilities) {
      state.registry = results[2].value;
      liveCount += 1;
    }
    state.liveCount = liveCount;
    renderAll();
  }

  document.getElementById('repo-search').addEventListener('input', renderReposTable);
  document.getElementById('layer-filter').addEventListener('change', renderReposTable);
  document.getElementById('refresh-btn').addEventListener('click', fetchLiveTelemetry);
  document.getElementById('theme-btn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('awesome-os.theme', next); } catch {}
  });

  renderAll();
  fetchLiveTelemetry();
})();
</script>
<script src="https://awesome-os.github.io/nav.js" defer></script>
</body>
</html>
`;
}
