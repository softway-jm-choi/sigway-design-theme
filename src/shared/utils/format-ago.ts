import { LOCALE } from '@/shared/constants/locale'
import { DAY_MS, HOUR_MS, MINUTE_MS } from '@/shared/constants/time'
import { APP_MESSAGES } from '@/shared/messages/app'

const RELATIVE = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' })

// 지난 시간을 "방금 전 · 3분 전 · 2시간 전 · 5일 전"처럼 짧게 쓴다
export function formatAgo(timestamp: number, now: number): string {
  const elapsed = Math.max(0, now - timestamp)
  if (elapsed < MINUTE_MS) return APP_MESSAGES.time.justNow
  if (elapsed < HOUR_MS) return RELATIVE.format(-Math.floor(elapsed / MINUTE_MS), 'minute')
  if (elapsed < DAY_MS) return RELATIVE.format(-Math.floor(elapsed / HOUR_MS), 'hour')
  return RELATIVE.format(-Math.floor(elapsed / DAY_MS), 'day')
}
