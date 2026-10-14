'use client'

import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/cn'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'

export type SelectOption<T extends string> = { readonly value: T; readonly label: ReactNode }

type SelectMenuProps<T extends string> = {
  // 화면 읽기용 이름 (트리거 aria-label)
  label: string
  value: T
  options: readonly SelectOption<T>[]
  onChange: (value: T) => void
  disabled?: boolean
  className?: string
  // field: 입력 칸 모양(테두리·바탕). cell: 표 칸 안 — 바탕·테두리 없이 글자만, 올리거나 열면 옅게 칠한다
  variant?: SelectVariant
}

type SelectVariant = 'field' | 'cell'

// 메뉴를 여는 버튼 모양 (다른 팝오버 트리거도 같은 모양을 쓴다)
export const SELECT_TRIGGER =
  'inline-flex h-8 min-w-0 items-center gap-1.5 rounded-lg border border-line bg-composer pr-2 pl-2.5 text-sm text-fg transition-colors outline-none hover:bg-row-hover focus-visible:border-input-line disabled:pointer-events-none disabled:opacity-60 data-[state=open]:border-input-line'

// 표 칸 안의 트리거: 선만 있는 표와 어울리게 바탕·테두리를 두지 않는다
const SELECT_CELL =
  'inline-flex h-7 min-w-0 items-center gap-1 rounded-md pr-1.5 pl-2 -ml-2 text-sm text-fg-2 transition-colors outline-none hover:bg-row-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-60 data-[state=open]:bg-row-active data-[state=open]:text-fg'

const TRIGGER: Record<SelectVariant, string> = { field: SELECT_TRIGGER, cell: SELECT_CELL }

/** 기본 select 대신 쓰는 드롭다운: 테마의 유리 메뉴에서 하나를 고른다 */
export function SelectMenu<T extends string>({
  label,
  value,
  options,
  onChange,
  disabled = false,
  className,
  variant = 'field',
}: SelectMenuProps<T>) {
  const current = options.find((option) => option.value === value)
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        type="button"
        aria-label={label}
        disabled={disabled}
        className={cn(TRIGGER[variant], className)}
      >
        <span className="min-w-0 flex-1 truncate text-left">{current?.label}</span>
        <ChevronDown className="size-3.5 shrink-0 text-fg-3" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="min-w-(--radix-dropdown-menu-trigger-width) rounded-xl border-line bg-menu/70 shadow-menu backdrop-blur-xl backdrop-saturate-150"
      >
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => {
            const picked = options.find((option) => option.value === next)
            if (picked !== undefined) onChange(picked.value)
          }}
        >
          {options.map((option) => (
            <DropdownMenuRadioItem
              key={option.value}
              value={option.value}
              // 표 칸 메뉴는 고른 항목을 테마 강조색(파랑)으로 보인다
              className={cn(
                'cursor-pointer',
                variant === 'cell' && 'data-[state=checked]:text-accent-blue',
              )}
            >
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
