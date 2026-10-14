'use client'

import { X } from 'lucide-react'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

import { SETTINGS_AREA } from '@/shared/config/routes'
import { cn } from '@/shared/lib/cn'
import { useSidebar } from '@/shared/lib/sidebar'
import { APP_MESSAGES } from '@/shared/messages/app'
import { IconButton } from '@/shared/ui/icon-button'
import { matchesRoute } from '@/shared/utils/match-route'

import { useCompactClose } from '../model/use-compact-close'
import { SettingsList } from './settings-list'

type PanelContent = { title: string; list: ReactNode }

// 화면(레일 탭)마다 패널의 제목과 목록이 다르다. 홈은 아직 목록이 없어 자리 표시만 보인다
function contentFor(pathname: string): PanelContent {
  if (matchesRoute(pathname, SETTINGS_AREA)) {
    return { title: APP_MESSAGES.settings.title, list: <SettingsList pathname={pathname} /> }
  }
  return {
    title: APP_MESSAGES.home.metaTitle,
    list: <p className="px-2 py-1 text-sm text-fg-2">{APP_MESSAGES.panel.empty}</p>,
  }
}

// Codex 사이드바 패널: 폭 288px. 접으면 바깥 칸의 너비만 0으로 줄어드는 애니메이션이 돈다(안쪽은 폭 고정이라 글이 흔들리지 않는다).
// 머리줄 52px(제목 · 좁은 화면의 닫기) · 탭별 목록. 레일의 버튼과 Ctrl B가 접고 편다
export function SidePanel() {
  const pathname = usePathname()
  const { title, list } = contentFor(pathname)
  const open = useSidebar((state) => state.open)
  const hideSidebar = useSidebar((state) => state.hide)
  useCompactClose(pathname)

  // 좁은 화면(md 미만)에서는 본문을 밀지 않고 위에 덮는 서랍이 되고, 바깥을 누르면 닫힌다
  return (
    <>
      {open ? (
        <button
          type="button"
          aria-label={APP_MESSAGES.rail.collapse}
          onClick={hideSidebar}
          className="absolute inset-0 z-20 animate-in bg-scrim duration-200 fade-in-0 md:hidden"
        />
      ) : null}
      <div
        data-testid="side-panel"
        className={cn(
          'shrink-0 overflow-hidden transition-all duration-300 ease-standard max-md:absolute max-md:inset-y-0 max-md:left-0 max-md:z-30',
          open ? 'w-panel max-md:w-full max-md:shadow-menu' : 'w-0',
        )}
      >
        {/* 좁은 화면에서는 본문 전체를 덮는다. 안쪽 폭은 화면 폭으로 고정해 열고 닫을 때 글이 흔들리지 않게 한다 */}
        <aside
          inert={!open}
          className="relative flex h-full w-panel flex-col border-r border-line bg-panel max-md:w-screen max-md:border-r-0"
        >
          <div className="flex h-head shrink-0 items-center justify-between gap-2 border-b border-line pr-3 pl-4">
            <h2 className="truncate text-base font-semibold text-fg">{title}</h2>
            <span className="md:hidden">
              <IconButton label={APP_MESSAGES.rail.close} icon={X} onClick={hideSidebar} />
            </span>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-2">{list}</div>
        </aside>
      </div>
    </>
  )
}
