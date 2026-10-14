'use client'

import { ErrorPage } from './page'

type GlobalErrorPageProps = { retry: () => void }

// 루트 레이아웃 밖에서 그려지므로 <html>과 <body>를 직접 둔다
export function GlobalErrorPage({ retry }: GlobalErrorPageProps) {
  return (
    <html lang="ko">
      <body className="bg-background font-sans text-foreground">
        <ErrorPage retry={retry} />
      </body>
    </html>
  )
}
