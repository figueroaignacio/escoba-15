import { defineConfig } from 'vitest/config';

// NFR-SYS-06: 90 % de cobertura de líneas en packages/game.
export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    coverage: { provider: 'v8', include: ['src/**/*.ts'], thresholds: { lines: 90 } },
  },
});
