import type { Metadata } from 'next'

import { APP_MESSAGES } from '@/shared/messages/app'
import { COMMON_MESSAGES } from '@/shared/messages/common'
import { PageBar } from '@/shared/ui/page-bar'

const TEXT = APP_MESSAGES.home

export const metadata: Metadata = { title: TEXT.metaTitle }

// 자리 표시 홈: 머리줄 아래 가운데에 브랜드 이름과 한 문장. 기능 화면은 여기에 하나씩 붙인다
export function HomePage() {
  return (
    <>
      <PageBar title={TEXT.metaTitle} />
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 pb-8 text-center md:px-6 md:pb-24">
        <h1 className="font-display text-2xl font-medium tracking-title text-fg">
          {COMMON_MESSAGES.brand}
        </h1>
        <p className="text-sm text-fg-2">{TEXT.tagline}</p>
      </div>
    </>
  )
}
