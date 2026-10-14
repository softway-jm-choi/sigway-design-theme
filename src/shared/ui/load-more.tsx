'use client'

import { memo, useEffect, useEffectEvent, useRef } from 'react'

import { LOAD_MORE_MARGIN } from '@/shared/constants/query'

export type LoadMoreProps = {
  // 다음 페이지가 있고 지금 읽고 있지 않을 때만 켠다
  active: boolean
  // 지금까지 받은 페이지 수. 바뀌면 다시 지켜봐서, 끝 줄이 여전히 보이면 한 페이지 더 읽는다
  loaded: number
  onLoad: () => void
}

// 무한 목록 끝에 두는 보이지 않는 줄: 화면에 닿으면 다음 커서를 읽는다 (data.md F1)
function LoadMoreLine({ active, loaded, onLoad }: LoadMoreProps) {
  const ref = useRef<HTMLDivElement>(null)
  const load = useEffectEvent(onLoad)

  useEffect(() => {
    const node = ref.current
    if (!active || node === null) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) load()
      },
      { rootMargin: LOAD_MORE_MARGIN },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
    }
  }, [active, loaded])

  return <div ref={ref} aria-hidden className="h-px shrink-0" />
}

// 부르는 쪽은 렌더마다 onLoad를 새로 만든다. 읽을 때는 마지막 onLoad(useEffectEvent)를 쓰므로,
// active·loaded가 그대로면 부모가 다시 그려도 이 줄은 다시 그리지 않는다 (react.md R16)
export const LoadMore = memo(
  LoadMoreLine,
  (prev, next) => prev.active === next.active && prev.loaded === next.loaded,
)
