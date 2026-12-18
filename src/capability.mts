/**
 * @file src/capability.mts
 * @description Native Capability entrypoint (`io.github.awesome-os.cap-oversight`).
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  renderOversightHtml,
  summarizeOversight,
  type OversightInput,
  type RenderOversightHtmlOptions,
} from './index.mts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export const capabilityManifest = JSON.parse(
  readFileSync(join(root, 'manifest.json'), 'utf8'),
) as Record<string, unknown>;

export function createOversightCapability() {
  return {
    'oversight.summarize': (input: OversightInput) => summarizeOversight(input),
    'oversight.renderHtml': (options?: RenderOversightHtmlOptions) =>
      renderOversightHtml(options),
  };
}
