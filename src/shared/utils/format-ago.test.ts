import { DAY_MS, HOUR_MS, MINUTE_MS, SECOND_MS } from '@/shared/constants/time'
import { APP_MESSAGES } from '@/shared/messages/app'

import { formatAgo } from './format-ago'

const NOW = Date.UTC(2026, 9, 1, 12)

describe('formatAgo', () => {
  it('says just now within the first minute', () => {
    expect(formatAgo(NOW - 30 * SECOND_MS, NOW)).toBe(APP_MESSAGES.time.justNow)
  })

  it('counts minutes, hours and days', () => {
    expect(formatAgo(NOW - 3 * MINUTE_MS, NOW)).toBe('3분 전')
    expect(formatAgo(NOW - 2 * HOUR_MS, NOW)).toBe('2시간 전')
    expect(formatAgo(NOW - 5 * DAY_MS, NOW)).toBe('5일 전')
  })
})
