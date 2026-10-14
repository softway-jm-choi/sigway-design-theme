import type { Metadata, Viewport } from 'next'
import { cookies } from 'next/headers'

import { THEME, THEME_COLOR, THEME_COOKIE } from '@/shared/constants/theme'
import { cn } from '@/shared/lib/cn'
import { parseTheme, THEME_BOOT_SCRIPT } from '@/shared/lib/theme-cookie'
import { COMMON_MESSAGES } from '@/shared/messages/common'

import { Providers } from './_providers/providers'
import { geist } from './fonts'
// Pretendard는 글자 범위(unicode-range)별 조각으로 화면에 나온 글자만 받는다.
// next/font/local은 조각을 못 다뤄 원본 한 파일(2MB)을 모든 페이지에서 미리 받는다
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import './globals.css'

export const metadata: Metadata = {
  title: { default: COMMON_MESSAGES.brand, template: `%s · ${COMMON_MESSAGES.brand}` },
  description: COMMON_MESSAGES.brandTagline,
}

// 모바일: 화면 키보드가 올라오면 문서를 밀어 올리지 않고 화면 높이(dvh)를 줄인다(resizes-content).
// 그래서 셸(h-dvh)이 키보드 위에 그대로 들어가고, 입력창이 바닥에 붙은 채 보인다. 확대는 막지 않는다(접근성)
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: THEME_COLOR.light },
    { media: '(prefers-color-scheme: dark)', color: THEME_COLOR.dark },
  ],
}

// 고른 테마(라이트·다크)는 서버가 쿠키를 읽어 첫 HTML의 <html>에 바로 붙인다. 스크립트가 돌기 전 그림도 맞는다.
// 시스템은 기기 설정을 서버가 모르므로 붙이지 않고 next-themes가 첫 그림 전에 정한다
export default async function RootLayout({ children }: LayoutProps<'/'>) {
  const theme = parseTheme((await cookies()).get(THEME_COOKIE)?.value)
  const fixed = theme === THEME.system ? null : theme
  return (
    <html
      lang="ko"
      className={cn(geist.variable, fixed)}
      style={fixed === null ? undefined : { colorScheme: fixed }}
      suppressHydrationWarning
    >
      {/* 브라우저 확장(번역·문법 검사 등)이 React보다 먼저 body에 속성을 붙여도 어긋남으로 보지 않는다 (body 자기 속성만, 안쪽은 그대로 검사한다) */}
      <body suppressHydrationWarning>
        {/*
          body 맨 앞, next-themes 스크립트(Providers 안)보다 먼저: 쿠키의 계정 테마를 넘겨 첫 그림부터 그 테마로 칠한다.
          <head>에 두면 Next가 관리하는 head와 맞춰지지 않아 브라우저에서 다시 만들며 경고가 난다 (next-themes도 body에 둔다)
        */}
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
