import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testMatch: /.*\.spec\.ts/,
  workers: 1,
  timeout: 120000,
  expect: { timeout: 12000 },
  reporter: 'line',
  use: {
    baseURL: 'http://127.0.0.1:4286',
    actionTimeout: 12000,
    viewport: { width: 1365, height: 768 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    launchOptions: {
      executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined,
      args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
    },
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --strictPort --port 4286',
    url: 'http://127.0.0.1:4286',
    reuseExistingServer: false,
    timeout: 30000,
  },
})
