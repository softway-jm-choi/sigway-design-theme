import { isSameDay } from './format-date'

describe('isSameDay', () => {
  it('compares calendar days in Seoul, not UTC', () => {
    // 서울 10월 1일 23:00과 10월 2일 00:30
    const lateNight = Date.UTC(2026, 9, 1, 14)
    const afterMidnight = Date.UTC(2026, 9, 1, 15, 30)
    expect(isSameDay(lateNight, afterMidnight)).toBe(false)
    expect(isSameDay(afterMidnight, Date.UTC(2026, 9, 2, 14, 59))).toBe(true)
  })
})
