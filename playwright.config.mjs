// Browser smoke tests: open the real pages in Chromium at iPhone and iPad sizes, fail on crashes or sideways scroll.
// Run: npm run test:e2e (first time: npm install && npx playwright install chromium).
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: { baseURL: 'http://localhost:5174', screenshot: 'on', trace: 'retain-on-failure' },
  projects: [
    { name: 'iPhone', use: { ...devices['iPhone 13'], browserName: 'chromium' } },
    { name: 'iPad', use: { ...devices['iPad (gen 7) landscape'], browserName: 'chromium' } },
  ],
  webServer: {
    command: 'npx --yes http-server@14 -p 5174 -c-1 --silent',
    url: 'http://localhost:5174/',
    reuseExistingServer: !process.env.CI,
  },
});
