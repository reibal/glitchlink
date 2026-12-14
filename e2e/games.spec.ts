import { expect, test } from './fixtures'

test.describe('games', () => {
	test('searches, adds and removes a game', async ({ app }) => {
		test.slow()
		const { page } = app

		await page.goto('/games')
		await page.getByPlaceholder('Search for games...').fill('zelda')

		const card = page.getByTestId('game-card').first()
		await expect(card).toBeVisible({ timeout: 30_000 })
		const title = (await card.getByRole('heading').textContent())?.trim()
		expect(title).toBeTruthy()

		await card.hover()
		await card.getByRole('button', { name: `Add ${title} to collection` }).click()
		await page.getByRole('button', { name: 'Add game to collection' }).click()
		await expect(page.getByText(/has been added to your collection/)).toBeVisible()

		await card.hover()
		page.once('dialog', (dialog) => dialog.accept())
		await card.getByRole('button', { name: `Remove ${title} from collection` }).click()
		await expect(page.getByText('Game removed from collection')).toBeVisible()
	})

	test('opens an external game detail page', async ({ app }) => {
		const { page } = app

		await page.goto('/games/e/3498')
		await expect(page.getByText('Error: Game Not Found')).toHaveCount(0)
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
	})
})
