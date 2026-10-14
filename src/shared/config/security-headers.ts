import { IS_DEV } from './env'

// next.config headers()가 보안 헤더를 붙이는 경로: 전부
export const ALL_PATHS = '/:path*'

// Next는 하이드레이션용 인라인 스크립트를 넣으므로 nonce 없이 쓰려면 'unsafe-inline'이 필요하다.
const DEV_SCRIPT_SRC = "'self' 'unsafe-inline' 'unsafe-eval'"
const SCRIPT_SRC = "'self' 'unsafe-inline'"

export function buildCsp(isDev: boolean): string {
  return [
    "default-src 'self'",
    `script-src ${isDev ? DEV_SCRIPT_SRC : SCRIPT_SRC}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join('; ')
}

const CSP = buildCsp(IS_DEV)

export const SECURITY_HEADERS = [
  { key: 'Content-Security-Policy', value: CSP },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'X-Frame-Options', value: 'DENY' },
  // 다른 사이트 창이 window.opener로 이 창을 잡지 못하게 한다
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
]
