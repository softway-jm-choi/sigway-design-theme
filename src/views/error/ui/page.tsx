'use client'

import { COMMON_MESSAGES } from '@/shared/messages/common'
import { Button } from '@/shared/ui/button'

const TEXT = COMMON_MESSAGES.error

type ErrorPageProps = { retry: () => void }

// 서버 컴포넌트가 실패한 화면(세션 확인 실패·계약 어긋남 등). retry는 서버에서 다시 받아 그린다 (reset은 다시 받지 않는다)
export function ErrorPage({ retry }: ErrorPageProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">{TEXT.title}</h1>
      <p className="text-muted-foreground">{TEXT.description}</p>
      <Button onClick={retry}>{TEXT.action}</Button>
    </main>
  )
}
