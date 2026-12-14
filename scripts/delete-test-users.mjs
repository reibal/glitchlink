import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const databaseHost = process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL).host : 'unknown'
console.log(`Database: ${databaseHost}`)

const args = process.argv.slice(2)
const apply = args.includes('--apply')
const prefixes = args.filter((arg) => !arg.startsWith('--'))
const patterns = prefixes.length > 0 ? prefixes : ['e2e_', 'auth_', 'authbad_']

const users = await prisma.user.findMany({
	where: {
		OR: patterns.map((prefix) => ({ username: { startsWith: prefix } }))
	},
	select: { id: true, username: true }
})

if (users.length === 0) {
	console.log('No matching users found.')
	await prisma.$disconnect()
	process.exit(0)
}

console.log(`Found ${users.length} matching user(s):`)
for (const user of users) {
	console.log(`  - ${user.username} (${user.id})`)
}

if (!apply) {
	console.log('\nDry run only. Re-run with --apply to delete these users and their data.')
	await prisma.$disconnect()
	process.exit(0)
}

const ids = users.map((user) => user.id)

const deleted = await prisma.$transaction(async (tx) => {
	const reports = await tx.report.deleteMany({ where: { generatedById: { in: ids } } })
	const notifications = await tx.notification.deleteMany({
		where: {
			OR: [
				{ targetUserId: { in: ids } },
				{ generatedById: { in: ids } }
			]
		}
	})
	const comments = await tx.comment.deleteMany({ where: { authorId: { in: ids } } })
	const posts = await tx.post.deleteMany({ where: { authorId: { in: ids } } })
	const socialLinks = await tx.socialLink.deleteMany({
		where: {
			OR: [
				{ userAId: { in: ids } },
				{ userBId: { in: ids } }
			]
		}
	})
	const conversations = await tx.conversation.deleteMany({
		where: {
			OR: [
				{ userAId: { in: ids } },
				{ userBId: { in: ids } }
			]
		}
	})
	const users = await tx.user.deleteMany({ where: { id: { in: ids } } })

	return {
		reports: reports.count,
		notifications: notifications.count,
		comments: comments.count,
		posts: posts.count,
		socialLinks: socialLinks.count,
		conversations: conversations.count,
		users: users.count
	}
})

console.log('\nDeleted:', deleted)
await prisma.$disconnect()
