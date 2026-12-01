import { defineConfig } from 'vitest/config';

// NFR-SYS-06: 90 % de cobertura de líneas en packages/game. FF-01 juega 2 000 juegos enteros: 60 s.
export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    testTimeout: 60_000,
    coverage: { provider: 'v8', include: ['src/**/*.ts'], thresholds: { lines: 90 } },
  },
});
