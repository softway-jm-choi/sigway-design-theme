import { ThemeProvider } from 'next-themes'
import type { ReactNode } from 'react'

import { THEME } from '@/shared/constants/theme'
import { hydrateLikeBrowser } from '@/shared/test/hydration'
import { TestProviders } from '@/shared/test/providers'
import { HomePage } from '@/views/home/index.server'
import { ThemeTab } from '@/views/settings/index.server'
import { NavRail } from '@/widgets/nav-rail'
import { SidePanel } from '@/widgets/side-panel'

/*
 * 하이드레이션 어긋남 회귀 테스트: 앱 틀(레일)과 각 화면을 서버처럼 그린 HTML 위에 브라우저처럼 하이드레이션한다.
 * 테마처럼 브라우저만 아는 값으로 다르게 그리는 곳이 있으면 "A tree hydrated but some attributes ... didn't match"
 * 경고가 나고 화면 전체를 다시 그린다. 그 경고가 하나도 없어야 한다. 화면을 틀에 새로 넣으면 이 목록에도 넣는다
 */
const navigation = vi.hoisted(() => ({ pathname: '/home' }))
vi.mock('next/navigation', () => ({
  usePathname: () => navigation.pathname,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}))

type Screen = { name: string; pathname: string; ui: ReactNode }

const shell = (body: ReactNode) => (
  <>
    <NavRail />
    <SidePanel />
    {body}
  </>
)

const SCREENS: Screen[] = [
  { name: 'home', pathname: '/home', ui: shell(<HomePage />) },
  { name: 'settings theme', pathname: '/settings/theme', ui: shell(<ThemeTab />) },
]

function Providers({ children }: { children: ReactNode }) {
  return (
    <TestProviders>
      <ThemeProvider attribute="class" defaultTheme={THEME.system} enableSystem>
        {children}
      </ThemeProvider>
    </TestProviders>
  )
}

describe('hydration', () => {
  it.each(SCREENS)('$name: server HTML matches the browser', async (screen) => {
    navigation.pathname = screen.pathname

    const { mismatches } = await hydrateLikeBrowser(<Providers>{screen.ui}</Providers>)

    expect(mismatches).toEqual([])
  })
})
