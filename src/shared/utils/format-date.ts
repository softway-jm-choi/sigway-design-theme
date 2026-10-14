import { LOCALE, TIME_ZONE } from '@/shared/constants/locale'

const SHORT_DATE = new Intl.DateTimeFormat(LOCALE, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: TIME_ZONE,
})

export function formatDate(timestamp: number): string {
  return SHORT_DATE.format(timestamp)
}

const DATE_TIME = new Intl.DateTimeFormat(LOCALE, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: TIME_ZONE,
})

export function formatDateTime(timestamp: number): string {
  return DATE_TIME.format(timestamp)
}

const DAY_KEY = new Intl.DateTimeFormat(LOCALE, {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  timeZone: TIME_ZONE,
})

/** 두 시각이 서울 달력으로 같은 날인지 */
export function isSameDay(left: number, right: number): boolean {
  return DAY_KEY.format(left) === DAY_KEY.format(right)
}

const TIME = new Intl.DateTimeFormat(LOCALE, {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: TIME_ZONE,
})

// 시각만 (예: 오후 3:42). 날짜까지는 formatDateTime
export function formatTime(timestamp: number): string {
  return TIME.format(timestamp)
}
