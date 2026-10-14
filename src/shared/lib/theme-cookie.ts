import {
  THEME_COOKIE,
  THEME_COOKIE_MAX_AGE_SEC,
  THEME_STORAGE_KEY,
  THEMES,
  type Theme,
} from '@/shared/constants/theme'

/** 계정 테마를 쿠키에 옮겨 둔다. 다음 새로고침의 첫 그림부터 이 테마로 그린다 */
export function writeThemeCookie(theme: Theme): void {
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=${String(THEME_COOKIE_MAX_AGE_SEC)}; samesite=lax; secure`
}

/**
 * <head>에서 next-themes보다 먼저 도는 한 줄짜리 스크립트.
 * 쿠키의 계정 테마를 next-themes의 localStorage에 넣어 두면 next-themes가 첫 그림 전에 그 테마로 칠한다
 * (system이면 기기 설정을 그 자리에서 읽는다). 서버는 쿠키를 읽지 않아 페이지가 정적으로 남는다
 */
export const THEME_BOOT_SCRIPT = `try{var m=document.cookie.match(/(?:^|; )${THEME_COOKIE}=(${THEMES.join('|')})(?:;|$)/);if(m)localStorage.setItem('${THEME_STORAGE_KEY}',m[1])}catch(e){}`

/** 쿠키 값이 아는 테마일 때만 돌려준다 (서버가 첫 HTML의 <html> class를 정할 때 쓴다) */
export function parseTheme(value: string | undefined): Theme | null {
  return THEMES.find((theme) => theme === value) ?? null
}
