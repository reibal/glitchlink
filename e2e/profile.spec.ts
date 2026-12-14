import { expect, test } from './fixtures'
import { login, logout } from './helpers'

test.describe('profile', () => {
	test('tabs, edit info, change password and avatar', async ({ app }) => {
		test.slow()
		const { page, user } = app

		await page.goto('/profile')
		await expect(page.getByRole('tab', { name: 'Video Games' })).toBeVisible()

		await page.getByRole('tab', { name: 'Posts' }).click()
		await expect(page.getByText('No posts created yet...')).toBeVisible()

		await page.getByRole('tab', { name: 'Friends' }).click()
		await expect(page.getByText(/NO FRIENDS/i)).toBeVisible()

		await page.getByRole('link', { name: 'Edit profile' }).click()
		await expect(page).toHaveURL(/\/profile\/edit/)

		const updatedName = `${user.name} Updated`
		await page.getByLabel('Name', { exact: true }).fill(updatedName)
		await page.getByRole('button', { name: 'Update', exact: true }).click()
		await expect(page.getByText('User updated correctly!')).toBeVisible()

		const newPassword = 'debug456'
		await page.getByLabel('Password', { exact: true }).fill(user.password)
		await page.getByLabel('New Password', { exact: true }).fill(newPassword)
		await page.getByLabel('Confirm New Password', { exact: true }).fill(newPassword)
		await page.getByRole('button', { name: 'Change Password' }).click()
		await expect(page.getByText('Password changed!')).toBeVisible()

		const avatar = page.locator('img[alt="User avatar"]')
		await page.locator('input[type=file]').setInputFiles('e2e/fixtures/avatar.png')
		await expect(page.getByText('Avatar updated successfully')).toBeVisible()
		await expect(avatar).toHaveAttribute('src', /cloudinary/)

		await logout(page)
		await login(page, { ...user, password: newPassword })
		await expect(page.getByRole('link', { name: 'My Profile' })).toBeVisible()
	})
})
