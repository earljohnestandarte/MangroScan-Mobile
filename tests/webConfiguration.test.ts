import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const projectRoot = resolve(__dirname, '..');
const require = createRequire(import.meta.url);

describe('Expo web configuration', () => {
  it(
    'bundles WebAssembly assets required by expo-sqlite',
    () => {
      const metroConfig = require(resolve(projectRoot, 'metro.config.js'));

      expect(metroConfig.resolver.assetExts).toContain('wasm');
    },
    15_000,
  );

  it('enables browser cross-origin isolation for SQLite', () => {
    const appConfig = JSON.parse(
      readFileSync(resolve(projectRoot, 'app.json'), 'utf8'),
    );
    const routerPlugin = appConfig.expo.plugins.find(
      (plugin: unknown) => Array.isArray(plugin) && plugin[0] === 'expo-router',
    );

    expect(routerPlugin?.[1]?.headers).toMatchObject({
      'Cross-Origin-Embedder-Policy': 'credentialless',
      'Cross-Origin-Opener-Policy': 'same-origin',
    });
  });
});
