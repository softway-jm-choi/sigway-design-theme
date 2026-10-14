'use client'

import { MINUTE_MS } from '@/shared/constants/time'
import { cn } from '@/shared/lib/cn'
import { useNow } from '@/shared/lib/use-now'
import { formatAgo } from '@/shared/utils/format-ago'
import { formatDate, formatDateTime, isSameDay } from '@/shared/utils/format-date'

type TimeAgoProps = { at: string; className?: string }

/** 오늘이면 "방금 전 · 3분 전 · 2시간 전", 그 전이면 날짜. 1분마다 다시 센다. 올려 두면 전체 시각 */
export function TimeAgo({ at, className }: TimeAgoProps) {
  const now = useNow(MINUTE_MS, true)
  const time = Date.parse(at)
  return (
    <time dateTime={at} title={formatDateTime(time)} className={cn('tabular-nums', className)}>
      {isSameDay(time, now) ? formatAgo(time, now) : formatDate(time)}
    </time>
  )
}
