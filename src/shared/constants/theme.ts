// 화면에 놓는 순서도 이 순서다 (Codex 모양 화면: 시스템 · 라이트 · 다크)
export const THEMES = ['system', 'light', 'dark'] as const

export const THEME = { light: 'light', dark: 'dark', system: 'system' } as const

export type Theme = (typeof THEMES)[number]

// 모바일 브라우저 주소 막대 색 (<meta name="theme-color">). globals.css --window(라이트·다크)와 같은 값이다
export const THEME_COLOR = { light: '#f3f3f3', dark: '#1e2021' } as const

// next-themes가 이 기기의 테마를 적어 두는 localStorage 키
export const THEME_STORAGE_KEY = 'theme'

// 계정 테마(a_auth.theme)를 옮겨 둔 쿠키. backend constants/session.ts THEME_COOKIE와 같은 이름이다.
// 로그인 콜백과 테마를 고를 때 쓰고, 첫 화면을 그리기 전에 읽어 깜빡임 없이 맞춘다
export const THEME_COOKIE = 'sigway_theme'
export const THEME_COOKIE_MAX_AGE_SEC = 365 * 24 * 60 * 60
