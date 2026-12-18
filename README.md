# awesome-os/cap-oversight

**Awesome-OS Org & CAS Oversight Dashboard Capability** (`io.github.awesome-os.cap-oversight`), aligned with `awesome-os/holo-v11/dashboard/oversight.html`, `awesome-os/infra/DEPS.json`, `awesome-os/infra/org-graph.json`, and `awesome-os/capability-registry/capabilities-index.json`.

## Live Dashboard

- GitHub Pages: https://awesome-os.github.io/cap-oversight/

## Capability Interface

- `oversight.summarize`: Computes `{ totalRepos, totalCapabilities, abiHealthyCount, layers, alerts }` from `DEPS.json` and `capabilities-index.json`.
- `oversight.renderHtml`: Generates a standalone dark-glass `index.html` dashboard that fetches live telemetry from `awesome-os.github.io` with an embedded offline fallback snapshot.

## Build & Test

Zero external npm dependencies, native Node.js `.mts` TypeScript (`erasableSyntaxOnly`):

```bash
npm run build:prebuilt
node scripts/build-pages.mts
npm test
```

## License

Apache-2.0 — Copyright 2027 AwesomeOs contributors.
