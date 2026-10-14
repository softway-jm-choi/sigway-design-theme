import { APP_MESSAGES } from '@/shared/messages/app'
import { cn } from '@/shared/lib/cn'

import { LINE_CLASS, THEME_DIFF, TOKEN_CLASS } from '../model/constants'

// Codex 테마 미리보기: 지금 테마의 코드 면에 좌우 분할 diff를 그린다 (글은 꾸밈이라 읽지 않게 숨긴다)
export function ThemePreview() {
  return (
    <figure
      aria-label={APP_MESSAGES.settings.themePreview}
      className="grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-code font-mono text-xs leading-snippet text-fg"
    >
      {THEME_DIFF.map((lines, pane) => (
        <div key={pane} aria-hidden className="pt-1 pb-5 not-first:border-l not-first:border-line">
          {lines.map((line) => (
            <div
              key={line.num}
              className={cn(
                'flex gap-4 overflow-hidden pl-7.5 whitespace-pre',
                line.change && LINE_CLASS[line.change],
              )}
            >
              <span className="w-3 shrink-0 text-right text-fg-3">{line.num}</span>
              <span>
                {line.tokens.map(([kind, text], index) => (
                  <span key={index} className={TOKEN_CLASS[kind]}>
                    {text}
                  </span>
                ))}
              </span>
            </div>
          ))}
        </div>
      ))}
    </figure>
  )
}
