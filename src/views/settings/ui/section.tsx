import type { ReactNode } from 'react'

import { PageBar } from '@/shared/ui/page-bar'

// framed: 내용을 테두리 상자에 담는다. 테마처럼 카드가 스스로 면을 갖는 화면은 false
type TabProps = {
  title: string
  description?: string
  framed?: boolean
  children: ReactNode
}

// 설정 탭 한 화면: 머리줄(탭 이름) + 설명 + 내용 상자
export function SettingsTab({ title, description, framed = true, children }: TabProps) {
  return (
    <>
      <PageBar title={title} />
      <div className="mx-auto flex w-full max-w-thread flex-col gap-3 px-4 py-8 md:px-6">
        {description === undefined ? null : <p className="text-sm text-fg-2">{description}</p>}
        {framed ? (
          <div className="rounded-xl border border-line bg-composer">{children}</div>
        ) : (
          children
        )}
      </div>
    </>
  )
}
