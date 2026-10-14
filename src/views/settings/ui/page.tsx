import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { SETTINGS_TABS } from '@/shared/config/routes'
import { APP_MESSAGES } from '@/shared/messages/app'

export const metadata: Metadata = { title: APP_MESSAGES.settings.metaTitle }

// /settings는 첫 탭(테마)으로 보낸다. 레일의 "설정"이 이 주소를 쓴다
export function SettingsPage() {
  redirect(SETTINGS_TABS.theme)
}
