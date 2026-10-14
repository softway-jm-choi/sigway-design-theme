import { NextResponse, type NextRequest } from 'next/server'

import { ROUTES } from '@/shared/config/routes'

/*
 * 첫 주소('/')만 홈으로 보낸다. 인증은 아직 없다.
 * backend가 생기면 여기서 세션 쿠키 유무로만 1차 판정하고, 진짜 확인은 서버 컴포넌트와 backend가 한다
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  if (pathname === ROUTES.root) {
    return NextResponse.redirect(new URL(`${ROUTES.home}${search}`, request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|assets|favicon.ico|icon.png|apple-icon.png).*)'],
}
