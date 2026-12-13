
import { getVideoGameByIdFromExternalApi } from '@/services/api/videoGamesExternalApi'
import { type NextRequest } from 'next/server'

export async function GET(_request: NextRequest, { params }: { params: Promise<{ gameId: string }> }) {
	const { gameId } = await params
	const game = await getVideoGameByIdFromExternalApi(Number(gameId))
	return Response.json(game)
}
