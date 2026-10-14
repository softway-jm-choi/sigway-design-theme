export const ROUTES = {
  root: '/',
  home: '/home',
  settings: '/settings',
} as const

// 설정 탭: 탭마다 고정 경로 하나. /settings는 첫 탭(테마)으로 보낸다
export const SETTINGS_TABS = {
  theme: '/settings/theme',
} as const

// 레일 탭별로 묶이는 경로
export const HOME_AREA = [ROUTES.home] as const
export const SETTINGS_AREA = [ROUTES.settings] as const
