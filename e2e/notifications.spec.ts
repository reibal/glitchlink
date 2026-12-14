import { expect, test } from './fixtures'
import { createLoggedInPage, createPost } from './helpers'

test.describe('notifications', () => {
	test('mention notification can be read and deleted', async ({ app, browser, request }) => {
		const a = app
		const b = await createLoggedInPage(browser, request)

		try {
			await createPost(a.page, `e2e mention @${b.user.username} ${Date.now()}`)

			await b.page.goto('/notifications')
			const notification = b.page.getByRole('link').filter({ hasText: /mentioned you in a post/ })
			await expect(notification).toBeVisible()

			const readResponse = b.page.waitForResponse((response) =>
				response.url().endsWith('/read') && response.request().method() === 'PATCH'
			)
			await b.page.getByRole('button', { name: 'Mark as read' }).first().click()
			await readResponse

			await b.page.reload()
			await expect(b.page.getByText('NEW!!')).toHaveCount(0)

			const deleteResponse = b.page.waitForResponse((response) =>
				response.request().method() === 'DELETE' && /\/api\/notifications\//.test(response.url())
			)
			await b.page.getByRole('button', { name: 'Delete notification' }).first().click()
			await deleteResponse

			await expect(notification).toHaveCount(0)
		} finally {
			await b.context.close()
		}
	})
})
