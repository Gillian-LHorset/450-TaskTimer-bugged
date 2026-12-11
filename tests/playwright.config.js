import { defineConfig } from '@playwright/test';

// Environnement E2E hermetique : backend de test sur 3001 (tasktimer_test),
// frontend Vite dedie sur 5174 (voir frontend/vite.e2e.config.js).
const MONGO_TEST = 'mongodb://127.0.0.1:27017/tasktimer_test';

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.mjs',
  timeout: 60_000,
  retries: 0,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5174',
    headless: true,
    screenshot: 'only-on-failure',
    trace: 'off',
  },
  webServer: [
    {
      command: 'node src/index.js',
      cwd: '../backend',
      env: { ...process.env, MONGODB_URI: MONGO_TEST, PORT: '3001' },
      url: 'http://localhost:3001/api/tasks',
      reuseExistingServer: false,
      timeout: 30_000,
    },
    {
      command: 'npx vite --config vite.e2e.config.js --port 5174 --strictPort',
      cwd: '../frontend',
      url: 'http://localhost:5174',
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
});
