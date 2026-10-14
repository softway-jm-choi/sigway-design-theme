import type { THEMES } from '@/shared/constants/theme'

type Theme = (typeof THEMES)[number]

// 테마 카드 썸네일: 바깥 바탕(frame) 위에 그 테마의 창(window)을 그린다. 시스템은 반은 밝게, 반은 어둡게
export const THEME_THUMBS: Record<Theme, { frame: string; window: string }> = {
  system: {
    frame: 'bg-linear-90 from-thumb-split-light from-50% to-thumb-split-dark to-50%',
    window: 'bg-linear-90 from-thumb-paper from-50% to-thumb-ink to-50%',
  },
  light: { frame: 'bg-thumb-light', window: 'bg-thumb-paper' },
  dark: { frame: 'bg-thumb-dark', window: 'bg-thumb-ink' },
}

// 썸네일 창 안의 글 줄 폭 (첫 줄은 가운데 제목)
export const THUMB_LINES = ['w-2/5 self-center', 'w-full', 'w-3/5', 'w-full'] as const

type TokenKind = 'plain' | 'key' | 'var' | 'type' | 'str' | 'num'
type CodeLine = { num: number; change?: 'add' | 'del'; tokens: [TokenKind, string][] }

export const TOKEN_CLASS: Record<TokenKind, string> = {
  plain: '',
  key: 'text-syntax-key',
  var: 'text-syntax-var',
  type: 'text-syntax-key',
  str: 'text-syntax-str',
  num: 'text-syntax-num',
}

export const LINE_CLASS = {
  add: 'bg-diff-add shadow-add-bar',
  del: 'bg-diff-del shadow-del-bar',
} as const

const header: CodeLine = {
  num: 1,
  tokens: [
    ['key', 'const'],
    ['plain', ' '],
    ['var', 'themePreview'],
    ['plain', ': '],
    ['type', 'ThemeConfig'],
    ['plain', ' = {'],
  ],
}

const footer: CodeLine = { num: 5, tokens: [['plain', '};']] }

type PaneValues = { surface: string; accent: string; contrast: number; change: 'add' | 'del' }

function codeBody({ surface, accent, contrast, change }: PaneValues): CodeLine[] {
  return [
    {
      num: 2,
      change,
      tokens: [
        ['plain', '  surface: '],
        ['str', `"${surface}"`],
        ['plain', ','],
      ],
    },
    {
      num: 3,
      change,
      tokens: [
        ['plain', '  accent: '],
        ['str', `"${accent}"`],
        ['plain', ','],
      ],
    },
    {
      num: 4,
      change,
      tokens: [
        ['plain', '  contrast: '],
        ['num', String(contrast)],
        ['plain', ','],
      ],
    },
  ]
}

// 테마 미리보기 diff (Codex 모양 화면과 같은 코드): 왼쪽 삭제, 오른쪽 추가
export const THEME_DIFF: CodeLine[][] = [
  [
    header,
    ...codeBody({ surface: 'sidebar', accent: '#2563eb', contrast: 42, change: 'del' }),
    footer,
  ],
  [
    header,
    ...codeBody({ surface: 'sidebar-elevated', accent: '#0ea5e9', contrast: 68, change: 'add' }),
    footer,
  ],
]
