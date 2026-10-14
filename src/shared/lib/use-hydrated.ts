'use client'

import { useSyncExternalStore } from 'react'

const subscribe = () => () => undefined
const onClient = () => true
const onServer = () => false

// 하이드레이션이 끝났는지. 서버 렌더와 첫 하이드레이션에서는 false라, 브라우저에서만 아는 값으로 그린 부분이
// 서버 HTML과 어긋나 화면 전체를 다시 그리는 일(hydration mismatch)을 막는다
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, onClient, onServer)
}
