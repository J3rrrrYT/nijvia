import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.mjs',
  timeout: 40000,
  workers: 2,
  use: { baseURL: 'http://localhost:8080' },
  projects: [
    { name: 'chrome', use: { browserName: 'chromium', channel: 'chrome' } },
    ...(process.env.ALL_BROWSERS
      ? ['firefox', 'webkit'].map((browserName) => ({
          name: browserName,
          use: {
            browserName,
            launchOptions:
              browserName === 'firefox' ? { executablePath: process.env.TEST_FIREFOX } : undefined,
          },
          testIgnore: '**/auth.spec.mjs',
        }))
      : []),
  ],
  webServer: { command: 'npm start', url: 'http://localhost:8080', reuseExistingServer: true },
})
