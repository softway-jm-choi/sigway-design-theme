'use client'

import { House, PanelLeftClose, PanelLeftOpen, Settings } from 'lucide-react'
import { usePathname } from 'next/navigation'

import { HOME_AREA, ROUTES, SETTINGS_AREA } from '@/shared/config/routes'
import { SHORTCUT_LABEL } from '@/shared/constants/keys'
import { useSidebar, useSidebarHotkey } from '@/shared/lib/sidebar'
import { APP_MESSAGES } from '@/shared/messages/app'
import { matchesRoute } from '@/shared/utils/match-route'

import { AccountMenu } from './account-menu'
import { RailButton, RailLink } from './button'

const TEXT = APP_MESSAGES.rail

const SEPARATOR = 'h-px w-5 shrink-0 bg-line max-md:hidden'

// 창 왼쪽 아이콘 레일 (Codex): 폭 52px, 아이콘 20px·선 1.5 (lucide). 이름은 hover 툴팁으로만 보인다
// 위: 홈 / 아래: 목록 접고 펴기 · 설정 · 계정 메뉴(아바타, 계정은 아직 없다). 테마는 설정에서만 고른다
// 좁은 화면(md 미만)에서는 화면 아래 탭바가 된다: 홈 · 목록 · 설정 · 아바타.
// 화면 키보드가 올라와 있는 동안에는 키보드 위 자리를 입력창에 내주려고 숨긴다(typing)
export function NavRail() {
  const pathname = usePathname()
  const open = useSidebar((state) => state.open)
  const toggle = useSidebar((state) => state.toggle)
  useSidebarHotkey()

  return (
    <nav
      aria-label={TEXT.label}
      className="flex w-rail shrink-0 flex-col items-center pt-4 pb-5 max-md:order-last max-md:w-full max-md:flex-row max-md:border-t max-md:border-line max-md:px-1 max-md:pt-0 max-md:pb-safe max-md:typing:hidden"
    >
      <div className="flex flex-1 flex-col items-center gap-2 max-md:contents">
        <RailLink
          href={ROUTES.home}
          label={TEXT.home}
          caption={TEXT.tab.home}
          icon={House}
          active={matchesRoute(pathname, HOME_AREA)}
        />
      </div>
      <div className="flex flex-col items-center gap-2 max-md:contents">
        <RailButton
          label={open ? TEXT.collapse : TEXT.expand}
          caption={TEXT.tab.list}
          icon={open ? PanelLeftClose : PanelLeftOpen}
          shortcut={SHORTCUT_LABEL.sidebar}
          onClick={toggle}
        />
        <RailLink
          href={ROUTES.settings}
          label={TEXT.settings}
          caption={TEXT.tab.settings}
          icon={Settings}
          active={matchesRoute(pathname, SETTINGS_AREA)}
        />
        <span className={SEPARATOR} />
        <div className="grid place-items-center max-md:h-tabbar max-md:flex-1">
          <AccountMenu />
        </div>
      </div>
    </nav>
  )
}
