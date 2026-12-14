import { expect, test } from './fixtures'
import { createLoggedInPage } from './helpers'

test.describe('social links', () => {
	test('send, accept, message and remove a friend, and report a user', async ({ app, browser, request }) => {
		const a = app
		const b = await createLoggedInPage(browser, request)

		try {
			await a.page.goto(`/u/${b.user.username}`)
			a.page.once('dialog', (dialog) => dialog.accept())
			await a.page.getByRole('button', { name: 'Send request' }).click()
			await expect(a.page.getByRole('button', { name: 'Cancel request' })).toBeVisible()

			await b.page.goto(`/u/${a.user.username}`)
			await b.page.getByRole('button', { name: 'Accept request' }).click()
			await expect(b.page.getByRole('link', { name: 'Message' })).toBeVisible()

			await a.page.reload()
			await expect(a.page.getByRole('link', { name: 'Message' })).toBeVisible()

			// The profile shows a "Message" link once you're friends instead of
			// the remove-friend control, so exercise the deletion endpoint.
			const linksResponse = await a.page.request.get('/api/users/socialLinks')
			expect(linksResponse.ok()).toBeTruthy()
			const links = await linksResponse.json() as { id: string }[]
			expect(links.length).toBeGreaterThan(0)

			const deleteResponse = await a.page.request.delete(`/api/users/socialLinks/${links[0].id}`)
			expect(deleteResponse.ok()).toBeTruthy()

			await a.page.reload()
			await expect(a.page.getByRole('button', { name: 'Send request' })).toBeVisible()

			await a.page.getByRole('button', { name: 'Open context menu' }).click()
			await a.page.getByRole('button', { name: `Report @${b.user.username}` }).click()
			await a.page.getByPlaceholder('Describe the issue').fill('e2e report')
			await a.page.getByRole('button', { name: 'Send Report' }).click()
			await expect(a.page.getByText(/Report sent/)).toBeVisible()
		} finally {
			await b.context.close()
		}
	})
})
