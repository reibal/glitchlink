
import { type NextRequest } from 'next/server'
import { getUser } from '@/services/api/users'

// TODO: Restrict this to friends or public profiles only
export async function GET(request: NextRequest, { params }: { params: Promise<{ username: string }> }) {
	const { username } = await params
	const user = await getUser({ username })

	return Response.json(user)
}
