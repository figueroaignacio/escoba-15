import { defineConfig, devices } from '@playwright/test';

// La mesa en el navegador: los criterios de los PRD y FF-03 (ARCH-02). Chromium de Playwright.
// Con E2E_URL corre contra un servidor que ya está andando (Vite no deja abrir dos del mismo proyecto).
// eslint-disable-next-line turbo/no-undeclared-env-vars -- solo para los tests
const url = process.env.E2E_URL;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: url ?? 'http://localhost:5183', ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 }, locale: 'es-AR' },
  webServer: url ? undefined : { command: 'pnpm exec vite --port 5183 --strictPort', url: 'http://localhost:5183', reuseExistingServer: true, timeout: 60_000 },
});
