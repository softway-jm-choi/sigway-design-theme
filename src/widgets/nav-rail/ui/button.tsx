'use client'

import type { LucideIcon } from 'lucide-react'
import type { Route } from 'next'
import Link from 'next/link'

import { ICON_STROKE } from '@/shared/constants/ui'
import { cn } from '@/shared/lib/cn'
import { Kbd } from '@/shared/ui/kbd'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'

// Codex 레일 버튼: 36px, 아이콘 20px·선 1.5, 기본 50% 글자색, hover 때 바닥색. 선택은 바닥색 없이 선 색만 진하게.
// 좁은 화면(탭바)에서는 칸을 나눠 갖고 아이콘 아래에 짧은 이름을 보인다 (터치에는 툴팁이 없다)
const RAIL_BUTTON =
  'relative grid size-9 shrink-0 place-items-center rounded-row text-fg-menu transition-colors hover:bg-row-hover hover:text-fg aria-[current=page]:text-fg max-md:flex max-md:h-tabbar max-md:min-w-0 max-md:flex-1 max-md:flex-col max-md:justify-center max-md:gap-0.5 max-md:rounded-none max-md:hover:bg-transparent'
const CAPTION = 'max-w-full truncate text-xs leading-none md:sr-only'
// 툴팁은 마우스로 올렸을 때만 의미가 있다. 탭바에서는 이름이 이미 보인다
const TIP = 'max-md:hidden'

type RailLinkProps = {
  href: Route
  label: string
  // 탭바에 보이는 짧은 이름
  caption: string
  icon: LucideIcon
  active: boolean
}

export function RailLink({ href, label, caption, icon: Icon, active }: RailLinkProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          href={href}
          aria-label={label}
          aria-current={active ? 'page' : undefined}
          className={RAIL_BUTTON}
        >
          <Icon className="size-5" strokeWidth={ICON_STROKE} nonScalingStroke aria-hidden />
          <span aria-hidden className={CAPTION}>
            {caption}
          </span>
        </Link>
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={8} className={TIP}>
        {label}
      </TooltipContent>
    </Tooltip>
  )
}

type RailButtonProps = {
  label: string
  caption: string
  icon: LucideIcon
  // 툴팁 오른쪽에 보이는 단축키 이름 (있을 때만)
  shortcut?: string | undefined
  onClick: () => void
}

// 링크가 아닌 동작용 레일 버튼(테마 전환 등). 이름과 단축키는 툴팁으로 보인다
export function RailButton({ label, caption, icon: Icon, shortcut, onClick }: RailButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button type="button" aria-label={label} className={RAIL_BUTTON} onClick={onClick}>
          <Icon className="size-5" strokeWidth={ICON_STROKE} nonScalingStroke aria-hidden />
          <span aria-hidden className={CAPTION}>
            {caption}
          </span>
        </button>
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={8} className={cn(shortcut !== undefined && 'pr-1', TIP)}>
        {label}
        {shortcut === undefined ? null : <Kbd>{shortcut}</Kbd>}
      </TooltipContent>
    </Tooltip>
  )
}
