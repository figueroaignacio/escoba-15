import { defineConfig, devices } from '@playwright/test';

// La mesa en el navegador: los criterios del PRD de game y FF-03 (ARCH-02). Chromium de Playwright.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:5183', ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
  webServer: { command: 'pnpm exec vite --port 5183 --strictPort', url: 'http://localhost:5183', reuseExistingServer: true, timeout: 60_000 },
});
