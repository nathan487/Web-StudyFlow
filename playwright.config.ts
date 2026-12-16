import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:5183'

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL,
    browserName: 'chromium',
    locale: 'zh-CN',
    timezoneId: 'Asia/Shanghai',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 5183 --strictPort',
    url: baseURL,
    timeout: 120_000,
  },
  workers: 2,
  timeout: 60_000,
  expect: { timeout: 10_000 },
})
