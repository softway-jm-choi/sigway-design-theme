'use client'

import { useTheme } from 'next-themes'

import type { Theme } from '@/shared/constants/theme'
import { writeThemeCookie } from '@/shared/lib/theme-cookie'

/**
 * 테마를 이 기기에서 바꾼다. 쿠키도 같이 바꿔 다음 새로고침의 첫 그림부터 이 테마로 그린다.
 * 계정에 저장하는 일은 backend가 생기면 여기에 붙인다
 */
export function useThemeChoice() {
  const { theme, resolvedTheme, setTheme } = useTheme()
  const choose = (next: Theme) => {
    setTheme(next)
    writeThemeCookie(next)
  }
  return { theme, resolvedTheme, choose }
}
