'use client'

import { Search } from 'lucide-react'

import { ICON_STROKE } from '@/shared/constants/ui'
import { cn } from '@/shared/lib/cn'

// box: 표 위 도구 줄 (SelectMenu·PeriodPicker와 같은 h-8 상자) · line: 바닥색 없이 아래 선만 (목록 옆 칸)
const FRAME = {
  box: 'w-full max-w-xs rounded-lg border border-line bg-composer px-2.5 focus-within:border-input-line',
  line: 'border-b border-line transition-colors focus-within:border-accent-blue',
} as const

type SearchBoxProps = {
  label: string
  value: string
  onChange: (value: string) => void
  variant?: keyof typeof FRAME
}

/** 검색 칸. label은 읽기 이름이자 빈 칸 안내. 거르기는 서버가 한다 */
export function SearchBox({ label, value, onChange, variant = 'box' }: SearchBoxProps) {
  return (
    <label className={cn('flex h-8 items-center gap-2 text-sm', FRAME[variant])}>
      <Search className="size-4 shrink-0 text-fg-3" strokeWidth={ICON_STROKE} aria-hidden />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => {
          onChange(event.target.value)
        }}
        className="min-w-0 flex-1 bg-transparent text-fg outline-none placeholder:text-fg-3"
      />
    </label>
  )
}
