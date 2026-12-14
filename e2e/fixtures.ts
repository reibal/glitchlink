import { test as base, expect, type BrowserContext, type Page } from '@playwright/test'
import { createLoggedInPage, type TestUser } from './helpers'

export interface AppFixture {
	user: TestUser
	context: BrowserContext
	page: Page
}

type Fixtures = {
	app: AppFixture
}

/**
 * `app` gives each test a fresh user and a logged-in page.
 * Tests should use `app.page` instead of the default `page` fixture.
 */
export const test = base.extend<Fixtures>({
	app: async ({ browser, request }, use) => {
		const app = await createLoggedInPage(browser, request)
		await use(app)
		await app.context.close()
	}
})

export { expect }
