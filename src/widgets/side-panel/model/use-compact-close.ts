'use client'

import { useEffect } from 'react'

import { COMPACT_MEDIA_QUERY } from '@/shared/constants/ui'
import { useSidebar } from '@/shared/lib/sidebar'

// 좁은 화면에서는 패널이 본문을 덮는 서랍이라, 처음 열 때와 페이지를 옮길 때마다 닫아 본문이 보이게 한다
export function useCompactClose(pathname: string): void {
  const hide = useSidebar((state) => state.hide)
  useEffect(() => {
    if (window.matchMedia(COMPACT_MEDIA_QUERY).matches) hide()
  }, [pathname, hide])
}
