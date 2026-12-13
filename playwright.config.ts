import { defineConfig, devices } from '@playwright/test';

const BASE = '/Uncle-Sam-Says-The-United-States/';

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  retries: 0,
  use: {
    baseURL: `http://localhost:4173${BASE}`,
    trace: 'off',
    locale: 'es-ES',
  },
  projects: [
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: 'npx vite preview --port 4173 --strictPort',
    url: `http://localhost:4173${BASE}`,
    reuseExistingServer: true,
  },
});
