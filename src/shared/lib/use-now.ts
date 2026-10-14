'use client'

import { useCallback, useSyncExternalStore } from 'react'

// 간격마다 시계 하나: 같은 간격을 쓰는 화면이 타이머 하나를 함께 쓴다 (목록 줄마다 setInterval을 두지 않는다).
// 구독은 브라우저에서만 일어나므로 서버에서는 비어 있다
type Clock = { listeners: Set<() => void>; timer: number | null }
const clocks = new Map<number, Clock>()

function subscribeClock(intervalMs: number, listener: () => void): () => void {
  const clock = clocks.get(intervalMs) ?? { listeners: new Set<() => void>(), timer: null }
  clocks.set(intervalMs, clock)
  clock.listeners.add(listener)
  clock.timer ??= window.setInterval(() => {
    clock.listeners.forEach((notify) => {
      notify()
    })
  }, intervalMs)
  return () => {
    clock.listeners.delete(listener)
    if (clock.listeners.size > 0 || clock.timer === null) return
    window.clearInterval(clock.timer)
    clock.timer = null
  }
}

const unsubscribed = () => undefined

/**
 * 지금 시각(ms)을 intervalMs 단위로 내린 값. active인 동안 intervalMs마다 다시 그린다 (진행 중 경과 초 · "3분 전").
 * 같은 간격의 화면은 시계 하나를 함께 구독하고, 마지막 화면이 사라지면 시계를 멈춘다
 */
export function useNow(intervalMs: number, active: boolean): number {
  const subscribe = useCallback(
    (listener: () => void) => (active ? subscribeClock(intervalMs, listener) : unsubscribed),
    [intervalMs, active],
  )
  const read = () => Math.floor(Date.now() / intervalMs) * intervalMs
  return useSyncExternalStore(subscribe, read, read)
}
