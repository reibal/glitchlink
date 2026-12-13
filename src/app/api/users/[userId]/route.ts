
import { type NextRequest } from 'next/server'
import { getUser } from '@/services/api/users'

// TODO: Restrict this to friends or public profiles only
export async function GET(request: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
	const { userId } = await params
	const user = await getUser({ where: { id: userId } })

	return Response.json(user)
}
