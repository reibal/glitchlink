import { expect, test } from './fixtures'

test.describe('posts', () => {
	test('create, like, comment, edit and delete a post', async ({ app }) => {
		const { page } = app
		const content = `e2e post ${Date.now()}`

		await page.goto('/')
		await page.getByPlaceholder('Tell everyone about your gaming...').fill(content)
		await page.getByRole('button', { name: 'Create post' }).click()

		const post = page.locator('article').filter({ hasText: content })
		await expect(post).toBeVisible()
		await expect(post.locator('time')).toHaveText(/now|ago|yesterday/i)

		const like = post.getByRole('button', { name: 'Like post' })
		await expect(like).toHaveAttribute('aria-pressed', 'false')

		const likeResponse = page.waitForResponse((response) =>
			response.url().endsWith('/likes') && response.request().method() === 'PATCH'
		)
		await like.click()
		await likeResponse
		await expect(like).toHaveAttribute('aria-pressed', 'true')

		await page.reload()
		const persistedPost = page.locator('article').filter({ hasText: content })
		const persistedLike = persistedPost.getByRole('button', { name: 'Like post' })
		await expect(persistedLike).toHaveAttribute('aria-pressed', 'true')

		const unlikeResponse = page.waitForResponse((response) =>
			response.url().endsWith('/likes') && response.request().method() === 'PATCH'
		)
		await persistedLike.click()
		await unlikeResponse
		await expect(persistedLike).toHaveAttribute('aria-pressed', 'false')

		await post.getByRole('button', { name: 'See comments' }).click()
		const comment = `e2e comment ${Date.now()}`
		await post.getByPlaceholder('Add a comment here...').fill(comment)
		await post.getByRole('button', { name: 'Comment', exact: true }).click()
		await expect(post.getByText(comment)).toBeVisible()

		await post.getByRole('button', { name: 'Open context menu' }).first().click()
		await page.getByRole('button', { name: 'Edit Post' }).click()
		const updated = `${content} updated`
		await page.getByPlaceholder('Update your post here...').fill(updated)
		await page.getByRole('button', { name: 'Update post' }).click()

		const updatedPost = page.locator('article').filter({ hasText: updated })
		await expect(updatedPost).toBeVisible()

		page.once('dialog', (dialog) => dialog.accept())
		await updatedPost.getByRole('button', { name: 'Open context menu' }).first().click()
		await page.getByRole('button', { name: 'Delete Post' }).click()
		await expect(page.getByText(updated)).toHaveCount(0)
	})

	test('filters posts by hashtag', async ({ app }) => {
		const { page } = app
		const tag = `e2e${Date.now().toString(36)}`
		const content = `hashtag test #${tag}`

		await page.goto('/')
		await page.getByPlaceholder('Tell everyone about your gaming...').fill(content)
		await page.getByRole('button', { name: 'Create post' }).click()
		await expect(page.locator('article').filter({ hasText: content })).toBeVisible()

		await page.getByRole('link', { name: `#${tag}` }).click()
		await expect(page).toHaveURL(new RegExp(`hashtag=${tag}`))
		await expect(page.locator('article').filter({ hasText: content })).toBeVisible()
	})
})
