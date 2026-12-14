import { expect, test } from './fixtures'
import { createLoggedInPage } from './helpers'

test.describe('messages', () => {
	test('sends and receives a message in real time', async ({ app, browser, request }) => {
		test.slow()
		const a = app
		const b = await createLoggedInPage(browser, request)

		try {
			await b.page.goto('/messages')
			// Give the Pusher subscription time to connect before sending.
			await b.page.waitForTimeout(1_500)
			await a.page.goto(`/messages/${b.user.username}`)

			const text = `e2e message ${Date.now()}`
			await a.page.getByPlaceholder('Type a message...').fill(text)
			await a.page.getByRole('button', { name: 'Send message' }).click()
			await expect(a.page.getByTestId('message').filter({ hasText: text })).toBeVisible()

			// B should see the conversation/message without reloading (Pusher).
			const conversation = b.page.getByRole('link').filter({ hasText: text })
			await expect(conversation).toBeVisible({ timeout: 20_000 })
			await conversation.click()
			await expect(b.page.getByTestId('message').filter({ hasText: text })).toBeVisible()

			await b.page.reload()
			await expect(b.page.getByTestId('message').filter({ hasText: text })).toBeVisible()
		} finally {
			await b.context.close()
		}
	})
})
