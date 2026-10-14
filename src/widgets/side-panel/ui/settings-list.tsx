'use client'

import { Palette } from 'lucide-react'

import { SETTINGS_TABS } from '@/shared/config/routes'
import { APP_MESSAGES } from '@/shared/messages/app'
import { NavRow } from '@/shared/ui/nav-row'

const TEXT = APP_MESSAGES.settings

type SettingsListProps = { pathname: string }

// 설정 탭 목록: 탭마다 자기 화면을 연다. 지금은 테마 하나뿐이다
export function SettingsList({ pathname }: SettingsListProps) {
  return (
    <div className="flex flex-col">
      <NavRow
        href={SETTINGS_TABS.theme}
        label={TEXT.theme}
        icon={Palette}
        active={pathname === SETTINGS_TABS.theme}
      />
    </div>
  )
}
