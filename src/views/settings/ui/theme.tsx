import type { Metadata } from 'next'

import { ThemeSwitch } from '@/features/theme-switch'
import { APP_MESSAGES } from '@/shared/messages/app'

import { SettingsTab } from './section'

const TEXT = APP_MESSAGES.settings

export const themeMetadata: Metadata = { title: TEXT.theme }

export function ThemeTab() {
  return (
    <SettingsTab title={TEXT.theme} description={TEXT.themeDescription} framed={false}>
      <ThemeSwitch />
    </SettingsTab>
  )
}
