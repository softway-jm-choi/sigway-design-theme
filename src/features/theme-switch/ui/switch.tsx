'use client'

import { THEMES } from '@/shared/constants/theme'
import { cn } from '@/shared/lib/cn'
import { useHydrated } from '@/shared/lib/use-hydrated'
import { APP_MESSAGES } from '@/shared/messages/app'

import { THEME_THUMBS, THUMB_LINES } from '../model/constants'
import { useThemeChoice } from '../model/use-theme-choice'
import { ThemePreview } from './preview'

const TEXT = APP_MESSAGES.settings

// Codex 모양 화면의 테마 고르기: 창 그림 카드 3장(시스템·밝게·어둡게) + 그 아래 코드 diff 미리보기
export function ThemeSwitch() {
  const { theme, choose } = useThemeChoice()
  // 테마는 브라우저에서만 안다. 서버 렌더와 첫 하이드레이션에서는 선택 표시를 하지 않는다.
  const isClient = useHydrated()

  return (
    <div className="flex flex-col gap-4">
      <div role="radiogroup" aria-label={TEXT.theme} className="flex flex-wrap gap-3">
        {THEMES.map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={isClient && theme === option}
            onClick={() => {
              choose(option)
            }}
            className="group flex flex-col items-center gap-2.5 rounded-md text-fg-2 outline-none aria-checked:font-semibold aria-checked:text-fg"
          >
            <span
              aria-hidden
              className={cn(
                'flex h-28.75 w-40.75 items-end justify-center overflow-hidden rounded-md border border-line transition-shadow group-hover:shadow-sm group-focus-visible:ring-2 group-focus-visible:ring-ring group-aria-checked:outline-2 group-aria-checked:-outline-offset-1 group-aria-checked:outline-fg',
                THEME_THUMBS[option].frame,
              )}
            >
              <span
                className={cn(
                  'flex h-20.5 w-33 flex-col gap-2.25 rounded-t-sm p-3',
                  THEME_THUMBS[option].window,
                )}
              >
                {THUMB_LINES.map((width, index) => (
                  <span key={index} className={cn('h-1 rounded-full bg-thumb-line', width)} />
                ))}
              </span>
            </span>
            <span className="text-sm">{TEXT.themeOptions[option]}</span>
          </button>
        ))}
      </div>
      <ThemePreview />
    </div>
  )
}
