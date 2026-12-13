
import { UserProfile } from '@/components/users/profile/UserProfile'

export const dynamic = 'force-dynamic'

export default async function UserDetailPage({ params }: { params: Promise<{ username: string }> }) {
	const { username } = await params

	return (
		<UserProfile username={username} />
	)
}