import { ChevronLeft } from 'lucide-react'
import type { Route } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { ICON_STROKE } from '@/shared/constants/ui'

type PageBarProps = {
  title: string
  // 제목 앞 뒤로 가기(아이콘만, 이름은 화면 읽기용)
  back?: { href: Route; label: string }
  actions?: ReactNode
}

// 본문 머리줄: 목록 패널 머리줄과 같은 52px 높이에 같은 구분선을 둔다
export function PageBar({ title, back, actions }: PageBarProps) {
  return (
    <header className="sticky top-0 z-10 flex h-head shrink-0 items-center justify-between gap-4 border-b border-line bg-main px-4 md:px-6">
      <div className="flex min-w-0 items-center gap-1">
        {back === undefined ? null : (
          // 서버 화면에서도 쓰므로 아이콘을 클라이언트 IconButton에 넘기지 않고 링크를 직접 그린다
          <Link
            href={back.href}
            aria-label={back.label}
            title={back.label}
            className="-ml-1.5 inline-flex size-7 shrink-0 items-center justify-center rounded-md text-fg-menu transition-colors hover:bg-row-hover hover:text-fg"
          >
            <ChevronLeft className="size-4" strokeWidth={ICON_STROKE} aria-hidden />
          </Link>
        )}
        <h1 title={title} className="truncate text-base font-semibold text-fg">
          {title}
        </h1>
      </div>
      {actions === undefined ? null : (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}
    </header>
  )
}
