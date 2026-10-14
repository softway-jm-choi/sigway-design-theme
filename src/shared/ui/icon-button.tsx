'use client'

import type { LucideIcon } from 'lucide-react'
import type { Route } from 'next'
import type { MouseEvent } from 'react'
import Link from 'next/link'

import { ICON_STROKE } from '@/shared/constants/ui'

import { Button } from './button'
import { Kbd } from './kbd'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip'

// 패널 머리줄의 작은 아이콘 버튼(28px, 아이콘 16px·선 1.5). 이름과 단축키는 툴팁으로 보인다
const ICON_BUTTON = 'size-7 rounded-md text-fg-menu hover:text-fg'

type IconButtonProps = {
  label: string
  icon: LucideIcon
  shortcut?: string
} & (
  | { href: Route; onClick?: never; disabled?: never; download?: never; onDownload?: never }
  | {
      onClick: () => void
      disabled?: boolean
      href?: never
      download?: never
      onDownload?: never
    }
  // 파일 내려받기 (backend 주소로 바로 연다. 화면 이동이 아니라 Link를 쓰지 않는다)
  // onDownload: 누를 때 먼저 불린다 (여러 파일을 받으려면 preventDefault로 기본 동작을 막는다)
  | {
      download: string
      onDownload?: (event: MouseEvent<HTMLAnchorElement>) => void
      href?: never
      onClick?: never
      disabled?: never
    }
)

export function IconButton({
  label,
  icon: Icon,
  shortcut,
  href,
  onClick,
  disabled,
  download,
  onDownload,
}: IconButtonProps) {
  const glyph = <Icon className="size-4" strokeWidth={ICON_STROKE} nonScalingStroke aria-hidden />
  let target = (
    // 폼 안에 두어도 Enter로 보내는 버튼이 되지 않는다
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={ICON_BUTTON}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
    >
      {glyph}
    </Button>
  )
  if (download !== undefined) {
    target = (
      <Button variant="ghost" size="icon" className={ICON_BUTTON} asChild>
        <a href={download} download aria-label={label} onClick={onDownload}>
          {glyph}
        </a>
      </Button>
    )
  } else if (href !== undefined) {
    target = (
      <Button variant="ghost" size="icon" className={ICON_BUTTON} aria-label={label} asChild>
        <Link href={href}>{glyph}</Link>
      </Button>
    )
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{target}</TooltipTrigger>
      <TooltipContent side="bottom" className={shortcut === undefined ? undefined : 'pr-1'}>
        {label}
        {shortcut === undefined ? null : <Kbd>{shortcut}</Kbd>}
      </TooltipContent>
    </Tooltip>
  )
}
