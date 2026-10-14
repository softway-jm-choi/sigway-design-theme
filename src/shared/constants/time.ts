export const SECOND_MS = 1_000
export const MINUTE_MS = 60 * SECOND_MS
export const HOUR_MS = 60 * MINUTE_MS
export const DAY_MS = 24 * HOUR_MS

// 목록을 시간대별로 묶는 순서 (문구는 각 화면의 messages)
export const AGE_GROUPS = ['today', 'yesterday', 'week', 'month', 'older'] as const

export type AgeGroup = (typeof AGE_GROUPS)[number]

// 기준 날 수가 없는 마지막 묶음 (그 이전 전부)
export const AGE_OLDER = 'older' satisfies AgeGroup

// 오늘 0시부터 며칠 전까지 그 묶음인지 (older는 그 밖 전부)
export const AGE_GROUP_DAYS: Record<Exclude<AgeGroup, 'older'>, number> = {
  today: 0,
  yesterday: 1,
  week: 6,
  month: 29,
}
