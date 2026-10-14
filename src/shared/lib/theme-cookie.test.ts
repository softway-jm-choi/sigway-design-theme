import { THEME_COOKIE, THEME_STORAGE_KEY } from '@/shared/constants/theme'

import { parseTheme, THEME_BOOT_SCRIPT } from './theme-cookie'

// <head>에서 도는 것처럼 문자열 그대로 실행한다
const boot = () => {
  // eslint-disable-next-line @typescript-eslint/no-implied-eval, @typescript-eslint/no-unsafe-call -- 브라우저가 실행할 인라인 스크립트 문자열 자체를 검사한다
  new Function(THEME_BOOT_SCRIPT)()
}
const expire = (name: string) => {
  document.cookie = `${name}=; path=/; max-age=0`
}

describe('THEME_BOOT_SCRIPT', () => {
  afterEach(() => {
    expire(THEME_COOKIE)
    localStorage.clear()
  })

  it('copies the account theme from the cookie into the next-themes storage before paint', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light')
    document.cookie = `other=1; path=/`
    document.cookie = `${THEME_COOKIE}=system; path=/`

    boot()

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('system')
    expire('other')
  })

  it('leaves the stored theme alone without a cookie or with a value it does not know', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    boot()
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')

    document.cookie = `${THEME_COOKIE}=sepia; path=/`
    boot()
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
  })
})

describe('parseTheme', () => {
  it('accepts only the three theme names so the server never writes an unknown class on <html>', () => {
    expect(parseTheme('dark')).toBe('dark')
    expect(parseTheme('system')).toBe('system')
    expect(parseTheme('sepia')).toBeNull()
    expect(parseTheme(undefined)).toBeNull()
  })
})
