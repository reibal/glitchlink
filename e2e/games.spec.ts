import { expect, test } from './fixtures'

test.describe('games', () => {
	test('searches, adds and removes a game', async ({ app }) => {
		test.slow()
		const { page } = app

		const search = page.getByPlaceholder('Search for games...')

		await page.goto('/games')
		await search.fill('zelda')

		const card = page.getByTestId('game-card').first()
		await expect(card).toBeVisible({ timeout: 30_000 })
		const title = (await card.getByRole('heading').textContent())?.trim()
		expect(title).toBeTruthy()
		if (!title) throw new Error('No game title found')

		await card.hover()
		await card.getByRole('button', { name: `Add ${title} to collection` }).click()
		await page.getByTestId('modal-confirm').dispatchEvent('click')
		await expect(page.getByText(/has been added to your collection/)).toBeVisible()

		// Reload so the server sends the updated collection, then find the card
		// by title instead of relying on its position in the list.
		await page.goto('/games')
		await search.fill('zelda')
		const ownedCard = page.getByTestId('game-card').filter({ hasText: title }).first()
		await expect(ownedCard).toBeVisible({ timeout: 30_000 })

		await ownedCard.hover()
		page.once('dialog', (dialog) => dialog.accept())
		await ownedCard.getByRole('button', { name: `Remove ${title} from collection` }).click()
		await expect(page.getByText('Game removed from collection')).toBeVisible()
	})

	test('opens an external game detail page', async ({ app }) => {
		const { page } = app

		await page.goto('/games/e/3498')
		await expect(page.getByText('Error: Game Not Found')).toHaveCount(0)
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
	})
})
