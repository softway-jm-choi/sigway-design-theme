'use client'

import { Settings } from 'lucide-react'
import Link from 'next/link'

import { UserAvatar } from '@/entities/user'
import { ROUTES } from '@/shared/config/routes'
import { APP_MESSAGES } from '@/shared/messages/app'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'

const TEXT = APP_MESSAGES

// 레일 맨 아래 아바타: 누르면 오른쪽으로 계정 메뉴가 열린다. 로그인이 아직 없어 손님으로 보이고 설정만 있다
export function AccountMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={TEXT.rail.userMenu}
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full transition-colors hover:bg-row-hover aria-expanded:bg-row-active"
        >
          <UserAvatar name={TEXT.rail.account} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="right" align="end" sideOffset={8} className="max-w-72 min-w-56">
        <DropdownMenuLabel className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate font-medium">{TEXT.guest.name}</span>
          <span className="truncate text-xs font-normal text-fg-2">{TEXT.guest.hint}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={ROUTES.settings}>
            <Settings aria-hidden />
            {TEXT.rail.settings}
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
