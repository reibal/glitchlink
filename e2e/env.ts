import { config } from 'dotenv'

// Playwright must not load the app's `.env` (DB/NextAuth/Cloudinary secrets).
config({ path: '.env.e2e' })

const externalBaseURL = process.env.E2E_BASE_URL?.trim()
const bypassSecret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET

export const BASE_URL = externalBaseURL || 'http://localhost:3000'
export const IS_EXTERNAL_BASE_URL = Boolean(externalBaseURL)

export const EXTRA_HTTP_HEADERS = bypassSecret ? {
	'x-vercel-protection-bypass': bypassSecret,
	'x-vercel-set-bypass-cookie': 'true'
} : undefined
