import type { LucideIcon } from 'lucide-react'
import type { Route } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { ICON_STROKE } from '@/shared/constants/ui'
import { cn } from '@/shared/lib/cn'

// Codex 목록 행: 높이 30px, 모서리 12.5px, 좌우 12px, hover 5% · 선택 8% 바닥
export const NAV_ROW_CLASS =
  'group flex h-row w-full min-w-0 items-center gap-2 rounded-row px-3 text-left font-book text-fg-side transition-colors hover:bg-row-hover aria-[current=page]:bg-row-active aria-[current=page]:text-fg'

type NavRowProps = {
  href: Route
  label: string
  icon?: LucideIcon
  active?: boolean
  trailing?: ReactNode
  className?: string
  // 수백 줄이 될 수 있는 목록(문서·채팅)은 false: 화면에 보이는 줄마다 미리 읽지 않는다 (data.md F7)
  prefetch?: false
  // 잘린 이름 전체를 title로 보인다. 행에 따로 hover 카드가 있으면(채팅·문서) false로 겹치지 않게 한다
  labelHint?: boolean
}

export function NavRow({
  href,
  label,
  icon: Icon,
  active = false,
  trailing,
  className,
  prefetch,
  labelHint,
}: NavRowProps) {
  return (
    <Link
      href={href}
      prefetch={prefetch ?? null}
      // 옮겨도 목록 스크롤을 건드리지 않는다. Next 기본(scroll)은 새 화면을 보이게 하려고 스크롤을 맞춰
      // 긴 사이드바 목록에서 누른 줄이 맨 위로 튀었다. 각 화면은 자기 스크롤 영역을 따로 가진다
      scroll={false}
      aria-current={active ? 'page' : undefined}
      className={cn(NAV_ROW_CLASS, className)}
    >
      {Icon === undefined ? null : (
        <Icon
          className="size-4 shrink-0 text-fg-menu"
          strokeWidth={ICON_STROKE}
          nonScalingStroke
          aria-hidden
        />
      )}
      <span title={labelHint === false ? undefined : label} className="min-w-0 flex-1 truncate">
        {label}
      </span>
      {trailing}
    </Link>
  )
}
