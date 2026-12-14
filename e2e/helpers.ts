import { expect, type APIRequestContext, type Browser, type BrowserContext, type Page } from '@playwright/test'
import { BASE_URL, EXTRA_HTTP_HEADERS } from './env'

export interface TestUser {
	username: string
	name: string
	email: string
	password: string
}

export const DEFAULT_PASSWORD = 'debug123'

/** Creates a unique user so tests can run repeatedly against the same database. */
export function uniqueUser(prefix = 'e2e'): TestUser {
	const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
	return {
		username: `${prefix}_${id}`,
		name: `E2E ${id}`,
		email: `${prefix}_${id}@example.com`,
		password: DEFAULT_PASSWORD
	}
}

export async function registerUser(request: APIRequestContext, user: TestUser) {
	const response = await request.post('/api/users/register', { data: user })
	const body = await response.text()
	if (response.status() === 401 && body.includes('Protected by Vercel Authentication')) {
		throw new Error('Vercel Deployment Protection is blocking the E2E suite. Set VERCEL_AUTOMATION_BYPASS_SECRET in .env.e2e (or the shell).')
	}

	expect(response.ok(), `Registering ${user.username} failed: ${response.status()} ${body}`).toBeTruthy()
}

export async function login(page: Page, user: TestUser) {
	await page.goto('/login')
	await page.getByLabel('Username', { exact: true }).fill(user.username)
	await page.getByLabel('Password', { exact: true }).fill(user.password)
	await page.getByRole('button', { name: 'Log in' }).click()
	await page.waitForURL((url) => url.pathname === '/')
}

export async function logout(page: Page) {
	await page.goto('/profile')
	await page.getByRole('button', { name: 'Log out' }).click()
	await page.waitForURL(/\/login/)
}

export async function createPost(page: Page, content: string) {
	await page.goto('/')
	await page.getByPlaceholder('Tell everyone about your gaming...').fill(content)
	await page.getByRole('button', { name: 'Create post' }).click()
	await expect(page.locator('article').filter({ hasText: content })).toBeVisible()
}

/** Registers a unique user and returns an isolated, logged-in browser context. */
export async function createLoggedInPage(browser: Browser, request: APIRequestContext) {
	const user = uniqueUser()
	await registerUser(request, user)

	const context: BrowserContext = await browser.newContext({
		baseURL: BASE_URL,
		extraHTTPHeaders: EXTRA_HTTP_HEADERS
	})
	const page = await context.newPage()
	await login(page, user)

	return { user, context, page }
}
