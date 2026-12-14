import { expect, test } from '@playwright/test'
import { login, logout, registerUser, uniqueUser } from './helpers'

test.describe('auth', () => {
	test('register, login and logout', async ({ page }) => {
		const user = uniqueUser('auth')

		await page.goto('/register')
		await page.getByLabel('Username', { exact: true }).fill(user.username)
		await page.getByLabel('Password', { exact: true }).fill(user.password)
		await page.getByLabel('Confirm Password', { exact: true }).fill(user.password)
		await page.getByLabel('Name', { exact: true }).fill(user.name)
		await page.getByLabel('Email', { exact: true }).fill(user.email)
		await page.getByRole('button', { name: 'Register' }).click()

		await page.waitForURL(/\/login/)

		await login(page, user)
		await expect(page.getByRole('link', { name: 'My Profile' })).toBeVisible()

		await logout(page)
		await expect(page.getByRole('link', { name: 'Log In' })).toBeVisible()
	})

	test('rejects a wrong password', async ({ page, request }) => {
		const user = uniqueUser('authbad')
		await registerUser(request, user)

		await page.goto('/login')
		await page.getByLabel('Username', { exact: true }).fill(user.username)
		await page.getByLabel('Password', { exact: true }).fill('wrong-password')
		await page.getByRole('button', { name: 'Log in' }).click()

		await expect(page.getByText('Incorrect username or password')).toBeVisible()
	})

	test('redirects unauthenticated users to login', async ({ page }) => {
		await page.goto('/profile')
		await page.waitForURL(/\/login/)
		await expect(page.getByRole('button', { name: 'Log in' })).toBeVisible()
	})
})
