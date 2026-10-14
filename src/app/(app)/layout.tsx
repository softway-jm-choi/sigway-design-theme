import { Suspense, type ReactNode } from 'react'

import { NavRail } from '@/widgets/nav-rail'
import { SidePanel } from '@/widgets/side-panel'

type AppLayoutProps = { children: ReactNode }

// Codex 배치: 아이콘 레일 | 목록 패널 | 본문. 인증은 아직 없다 (backend가 생기면 proxy와 세션 조회가 맡는다)
// 좁은 화면(md 미만): 본문이 화면을 채우고 레일은 아래 탭바가 된다. 목록 패널은 본문 위를 덮는 서랍이다
export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-window">
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <NavRail />
        <div className="flex min-h-0 min-w-0 flex-1 md:py-2 md:pr-2">
          <div className="relative flex min-w-0 flex-1 overflow-hidden pt-safe md:rounded-xl md:border md:border-line md:pt-0">
            {/* usePathname을 읽는 패널은 Suspense 안에서 그린다 */}
            <Suspense fallback={null}>
              <SidePanel />
            </Suspense>
            <main className="flex min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain bg-main">
              {/* 주소 상태(nuqs, useSearchParams)를 읽는 화면은 Suspense 안에서 그린다 (정적 렌더 중 CSR 전환 오류 방지) */}
              <Suspense fallback={null}>{children}</Suspense>
            </main>
          </div>
        </div>
      </div>
    </div>
  )
}
