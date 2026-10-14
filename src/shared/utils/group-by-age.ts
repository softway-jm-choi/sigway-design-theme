import {
  AGE_GROUP_DAYS,
  AGE_GROUPS,
  AGE_OLDER,
  DAY_MS,
  type AgeGroup,
} from '@/shared/constants/time'

export type AgeBucket<T> = { age: AgeGroup; items: T[] }

function startOfDay(time: number): number {
  const date = new Date(time)
  date.setHours(0, 0, 0, 0)
  return date.getTime()
}

// 오늘 0시부터 며칠 전인지(달력 날짜 기준)로 묶음을 정한다. 기준을 넘으면 older
function ageOf(time: number, now: number): AgeGroup {
  const days = Math.round((startOfDay(now) - startOfDay(time)) / DAY_MS)
  return AGE_GROUPS.find((age) => age !== AGE_OLDER && days <= AGE_GROUP_DAYS[age]) ?? AGE_OLDER
}

/** 목록을 오늘 · 어제 · 지난 7일 · 지난 30일 · 그 이전으로 묶는다. 묶음 순서는 고정이고, 빈 묶음은 뺀다. 묶음 안 순서는 받은 그대로 */
export function groupByAge<T>(
  items: readonly T[],
  timeOf: (item: T) => number,
  now: number,
): AgeBucket<T>[] {
  const buckets = AGE_GROUPS.map((age): AgeBucket<T> => ({ age, items: [] }))
  for (const item of items) {
    const age = ageOf(timeOf(item), now)
    buckets.find((bucket) => bucket.age === age)?.items.push(item)
  }
  return buckets.filter((bucket) => bucket.items.length > 0)
}
