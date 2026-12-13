
import { NextRequest } from 'next/server'
import { markNotificationAsRead } from '@/services/api/notifications'

export async function PATCH(_request: NextRequest, { params }: { params: Promise<{ notificationId: string }> }) {
	const { notificationId } = await params
	const result = await markNotificationAsRead(notificationId)
	return Response.json({ message: 'Notification read', result })
}
