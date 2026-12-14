import { request } from '@playwright/test'
import { BASE_URL, EXTRA_HTTP_HEADERS, IS_EXTERNAL_BASE_URL } from './env'

export default async function globalSetup() {
	if (!IS_EXTERNAL_BASE_URL) return

	const context = await request.newContext({
		baseURL: BASE_URL,
		extraHTTPHeaders: EXTRA_HTTP_HEADERS
	})

	try {
		const response = await context.get('/')

		if (response.status() === 401) {
			const body = await response.text()
			if (body.includes('Protected by Vercel Authentication')) {
				throw new Error(
					'Vercel Deployment Protection is blocking the E2E suite.\n' +
					'Set VERCEL_AUTOMATION_BYPASS_SECRET in .env.e2e (or the shell) and rerun.'
				)
			}
		}
	} finally {
		await context.dispose()
	}
}
