import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider } from 'next-themes'
import type { ReactNode } from 'react'

import { THEME, THEME_COOKIE, THEME_STORAGE_KEY } from '@/shared/constants/theme'
import { APP_MESSAGES } from '@/shared/messages/app'
import { TestProviders } from '@/shared/test/providers'

import { ThemeSwitch } from './switch'

const TEXT = APP_MESSAGES.settings
const cookieTheme = () =>
  document.cookie
    .split('; ')
    .find((pair) => pair.startsWith(`${THEME_COOKIE}=`))
    ?.split('=')[1]

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <TestProviders>
      <ThemeProvider
        attribute="class"
        defaultTheme={THEME.dark}
        storageKey={THEME_STORAGE_KEY}
        enableSystem
      >
        {children}
      </ThemeProvider>
    </TestProviders>
  )
}

describe('ThemeSwitch', () => {
  afterEach(() => {
    document.cookie = `${THEME_COOKIE}=; path=/; max-age=0`
    localStorage.clear()
  })

  it('shows the themes as Codex cards: system, light, dark', () => {
    render(<ThemeSwitch />, { wrapper: Wrapper })

    const group = screen.getByRole('radiogroup', { name: TEXT.theme })
    expect(group).toBeInTheDocument()
    expect(screen.getAllByRole('radio').map((radio) => radio.textContent)).toEqual([
      TEXT.themeOptions.system,
      TEXT.themeOptions.light,
      TEXT.themeOptions.dark,
    ])
  })

  it('checks the current theme and moves the check to the picked card', async () => {
    render(<ThemeSwitch />, { wrapper: Wrapper })

    expect(screen.getByRole('radio', { name: TEXT.themeOptions.dark })).toBeChecked()

    await userEvent.click(screen.getByRole('radio', { name: TEXT.themeOptions.system }))

    expect(screen.getByRole('radio', { name: TEXT.themeOptions.system })).toBeChecked()
    expect(screen.getByRole('radio', { name: TEXT.themeOptions.dark })).not.toBeChecked()
  })

  // 서버가 첫 HTML의 <html>에 바로 붙이도록 고른 테마를 쿠키에도 둔다 (backend 없이 이 기기에서만)
  it('keeps the pick on this device: next-themes storage and the theme cookie', async () => {
    render(<ThemeSwitch />, { wrapper: Wrapper })

    await userEvent.click(screen.getByRole('radio', { name: TEXT.themeOptions.light }))

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe(THEME.light)
    expect(cookieTheme()).toBe(THEME.light)
  })

  it('previews the theme with a side-by-side code diff', () => {
    render(<ThemeSwitch />, { wrapper: Wrapper })

    expect(screen.getByRole('figure', { name: TEXT.themePreview })).toBeInTheDocument()
  })
})
