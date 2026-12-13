'use client'

import { useEffect, useState } from 'react'

type Tense = 'past' | 'future' | 'auto'

interface RelativeTimeProps {
	datetime: Date | string
	tense?: Tense
	title?: string
	className?: string
}

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const WEEK = 7 * DAY
const MONTH = 30 * DAY
const YEAR = 365 * DAY

// Fixed locale so the server and client always render the same initial text.
const relativeTimeFormat = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
	['year', YEAR],
	['month', MONTH],
	['week', WEEK],
	['day', DAY],
	['hour', HOUR],
	['minute', MINUTE],
	['second', 1000]
]

function formatRelativeTime(timestamp: number, tense: Tense) {
	const delta = timestamp - Date.now()
	const absoluteDelta = Math.abs(delta)
	const [unit, unitMs] = UNITS.find(([, unitMs]) => absoluteDelta >= unitMs) ?? ['second', 1000]

	let value = Math.round(delta / unitMs)
	if (tense === 'past') value = -Math.abs(value)
	if (tense === 'future') value = Math.abs(value)

	return relativeTimeFormat.format(value, unit)
}

export function RelativeTime({ datetime, tense = 'auto', title, className }: RelativeTimeProps) {
	const timestamp = typeof datetime === 'string' ? new Date(datetime).getTime() : datetime.getTime()
	const [label, setLabel] = useState(() => Number.isNaN(timestamp) ? '' : formatRelativeTime(timestamp, tense))

	useEffect(() => {
		if (Number.isNaN(timestamp)) return

		const update = () => setLabel(formatRelativeTime(timestamp, tense))
		update()
		const interval = setInterval(update, MINUTE)
		return () => clearInterval(interval)
	}, [timestamp, tense])

	if (Number.isNaN(timestamp)) return null

	const isoDate = new Date(timestamp).toISOString()

	return (
		<time
			dateTime={isoDate}
			title={title ?? isoDate}
			className={className}
			suppressHydrationWarning
		>
			{label}
		</time>
	)
}
