
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getPostById } from '@/services/api/posts'
import { getCommentById } from '@/services/api/comments'
import { getReportById } from '@/services/api/reports'
import { getUser } from '@/services/api/users'
import { User } from '@prisma/client'
import Link from 'next/link'

type ReportTargetPost = Awaited<ReturnType<typeof getPostById>>
type ReportTargetComment = Awaited<ReturnType<typeof getCommentById>>
type ReportTargetUser = Awaited<ReturnType<typeof getUser>>

export default async function ReportDetailPage({ params }: { params: Promise<{ reportId: string }> }) {

	const { reportId } = await params
	const report = await getReportById({ id: reportId })

	if (!report) {
		return <p className='h-full grid justify-center items-center pb-12 text-4xl text-red-500'>Error 404: Report not found</p>
	}

	const post = report.entityType === 'POST' ? await getPostById(report.entityId) : null
	const comment = report.entityType === 'COMMENT' ? await getCommentById(report.entityId) : null
	const targetUser = report.entityType === 'USER' ? await getUser({ where: { id: report.entityId } }) : null

	return (
		<>
			<h1 className='text-3xl mb-4'>Report Detail</h1>
			{report.entityType === 'POST' && <PostReportDetailCard report={report} post={post} />}
			{report.entityType === 'COMMENT' && <CommentReportDetailCard report={report} comment={comment} />}
			{report.entityType === 'USER' && <UserReportDetailCard report={report} targetUser={targetUser} />}
		</>
	)
}


interface PostReportDetailCardProps {
	report: {
		id: string
		generatedBy: User
		createdAt: Date
		updatedAt: Date
		entityId: string
		reason: string
	}
	post: ReportTargetPost
}

function PostReportDetailCard({ report, post }: PostReportDetailCardProps) {

	if (!post) {
		return <p className='h-full grid justify-center items-center pb-12 text-4xl text-red-500'>Error 404: Post not found</p>
	}

	return (
		<Card key={report.id} className='bg-gray-200'>
			<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
				<CardTitle className="text-sm font-medium">
					<ReportedBy username={report.generatedBy.username} createdAt={report.createdAt} />
				</CardTitle>
			</CardHeader>
			<CardContent>
				<div className='mt-1 px-1'>
					<h3 className='font-bold text-lg'>Post Content</h3>
					<span className='text-purple-900'>{post.content}</span>
				</div>
				<div className='mt-4 px-1'>
					<h3 className='font-bold text-lg'>Report Reason</h3>
					<span className='text-red-700'>{report.reason}</span>
				</div>
				<div className='mt-4 px-1'>
					<h3 className='font-bold text-lg'>Post Data</h3>
					<div className='px-2'>
						<p>
							<strong className='font-semibold'>Author:</strong>&nbsp;
							<Link href={`/u/${post.author.username}`} className='text-blue-700 hover:opacity-80'>
								<span>{post.author.name}</span>&nbsp;
								<span className='italic opacity-80'>(@{post.author.username})</span>
							</Link>
						</p>
						<p>
							<strong className='font-semibold'>Total Comments:</strong>&nbsp;
							<span>{post.comments.length}</span>
						</p>
					</div>
				</div>
			</CardContent>
		</Card>
	)
}


interface CommentReportDetailCardProps {
	report: {
		id: string
		generatedBy: User
		createdAt: Date
		updatedAt: Date
		entityId: string
		reason: string
	}
	comment: ReportTargetComment
}

function CommentReportDetailCard({ report, comment }: CommentReportDetailCardProps) {

	if (!comment) {
		return <p className='h-full grid justify-center items-center pb-12 text-4xl text-red-500'>Error 404: Post not found</p>
	}

	return (
		<Card key={report.id} className='bg-gray-200'>
			<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
				<CardTitle className="text-sm font-medium">
					<ReportedBy username={report.generatedBy.username} createdAt={report.createdAt} />
				</CardTitle>
			</CardHeader>
			<CardContent>
				<div className='mt-1 px-1'>
					<h3 className='font-bold text-lg'>Comment Content</h3>
					<span className='text-purple-900'>{comment.content}</span>
				</div>
				<div className='mt-3 px-1'>
					<h3 className='font-bold text-lg'>Report Reason</h3>
					<span className='text-red-700'>{report.reason}</span>
				</div>
				<div className='mt-3 px-1'>
					<h3 className='font-bold text-lg'>Comment Data</h3>
					<div className='px-2'>
						<p>
							<strong className='font-semibold'>Author:</strong>&nbsp;
							<Link href={`/u/${comment.author.username}`} className='text-blue-700 hover:underline hover:opacity-90'>
								<span>{comment.author.name}</span>&nbsp;
								<span className='italic opacity-80'>(@{comment.author.username})</span>
							</Link>
						</p>
					</div>
				</div>
			</CardContent>
		</Card>
	)
}

interface UserReportDetailCardProps {
	report: {
		id: string
		generatedBy: User
		createdAt: Date
		updatedAt: Date
		entityId: string
		reason: string
	}
	targetUser: ReportTargetUser
}

function UserReportDetailCard({ report, targetUser }: UserReportDetailCardProps) {

	if (!targetUser) {
		return <p className='h-full grid justify-center items-center pb-12 text-4xl text-red-500'>Error 404: Reported User not found</p>
	}

	return (
		<Card key={report.id} className='bg-gray-200'>
			<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
				<CardTitle className="text-sm font-medium">
					<ReportedBy username={report.generatedBy.username} createdAt={report.createdAt} />
				</CardTitle>
			</CardHeader>
			<CardContent>
				<div className='mt-1 px-1'>
					<h3 className='font-bold text-lg'>User Data</h3>
					<div className='px-2'>
						<p>
							<strong className='font-semibold'>ID:</strong>&nbsp;
							<span>{report.entityId}</span>
						</p>
						<p>
							<strong className="font-semibold">Name:</strong>&nbsp;
							<span>{targetUser.name}</span>
						</p>
						<p>
							<strong className="font-semibold">Username:</strong>&nbsp;
							<span>@{targetUser.username}</span>
						</p>
						<p className='mt-1'>
							<Link href={`/u/${targetUser?.username}`} className='text-blue-700 hover:underline hover:opacity-90'>
								· Check User ·
							</Link>
						</p>
					</div>
				</div>
				<div className='mt-4 px-1'>
					<h3 className='font-bold text-lg'>Report Reason</h3>
					<span className='text-red-700 px-2'>{report.reason}</span>
				</div>
			</CardContent>
		</Card>
	)
}

function ReportedBy({ username, createdAt }: { username: string, createdAt: Date }) {
	return (
		<>
			Reported by <Link href={`/u/${username}`} className='text-blue-800 hover:underline'>@{username}</Link> · <span className='italic opacity-50'>{createdAt.toLocaleDateString()}</span>
		</>
	)
}