import { defineConfig, devices } from '@playwright/test'
import { BASE_URL, EXTRA_HTTP_HEADERS, IS_EXTERNAL_BASE_URL } from './e2e/env'

export default defineConfig({
	testDir: './e2e',
	globalSetup: './e2e/global.setup.ts',
	fullyParallel: false,
	workers: process.env.E2E_WORKERS ? Number(process.env.E2E_WORKERS) : 1,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	timeout: 60_000,
	expect: { timeout: 15_000 },
	reporter: [['list'], ['html', { open: 'never' }]],
	use: {
		baseURL: BASE_URL,
		trace: 'on-first-retry',
		screenshot: 'only-on-failure',
		video: 'retain-on-failure',
		extraHTTPHeaders: EXTRA_HTTP_HEADERS
	},
	projects: [
		{
			name: 'chromium',
			use: { ...devices['Desktop Chrome'] }
		}
	],
	// Starts the app locally only when E2E_BASE_URL is not set.
	webServer: IS_EXTERNAL_BASE_URL ? undefined : {
		command: 'pnpm dev',
		url: 'http://localhost:3000',
		env: {
			// Don't let a production NEXTAUTH_URL in .env redirect the browser.
			NEXTAUTH_URL: 'http://localhost:3000'
		},
		reuseExistingServer: !process.env.CI,
		timeout: 120_000
	}
})
