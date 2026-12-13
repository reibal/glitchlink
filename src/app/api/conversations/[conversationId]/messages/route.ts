
import { sendMessage } from '@/services/api/conversations'
import { NextRequest } from 'next/server'

export async function POST(request: NextRequest, { params }: { params: Promise<{ conversationId: string }> }) {
	const { conversationId } = await params
	const body = await request.json()
	const { message } = body
	const updatedConversation = await sendMessage({ conversationId, messageContent: message })
	if (!updatedConversation) {
		return Response.json({ message: 'Conversation not found.' }, { status: 404 })
	}
	return Response.json({ conversationId, message: updatedConversation.messages[0] })
}
