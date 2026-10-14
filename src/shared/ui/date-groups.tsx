import type { ReactNode } from 'react'

import { COMMON_MESSAGES } from '@/shared/messages/common'
import { groupByAge } from '@/shared/utils/group-by-age'

const LABELS = COMMON_MESSAGES.ageGroups

type DateGroupsProps<T> = {
  // 목록 이름 (스크린 리더)
  label: string
  // 최신순 목록
  items: readonly T[]
  timeOf: (item: T) => number
  now: number
  // 한 줄 (<li>)
  children: (item: T) => ReactNode
}

/**
 * 시간대 머리글(오늘 · 어제 · 지난 7일 · 지난 30일 · 한 달 전)로 나눈 최신순 목록. 머리글은 스크롤하면 목록 위에 붙고,
 * 다음 묶음의 머리글이 올라오면 밀려난다. 무한 목록이면 끝에 LoadMore를 함께 둔다
 */
export function DateGroups<T>({ label, items, timeOf, now, children }: DateGroupsProps<T>) {
  return (
    <ul aria-label={label} className="flex flex-col">
      {groupByAge(items, timeOf, now).map((group) => (
        <li key={group.age}>
          <h3 className="sticky top-0 z-10 border-b border-line bg-main py-1.5 pl-3 text-xs font-medium text-fg-3">
            {LABELS[group.age]}
          </h3>
          <ul aria-label={LABELS[group.age]} className="flex flex-col divide-y divide-line">
            {group.items.map(children)}
          </ul>
        </li>
      ))}
    </ul>
  )
}
