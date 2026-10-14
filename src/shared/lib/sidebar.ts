'use client'

import { useEffect } from 'react'
import { create } from 'zustand'

import { SHORTCUT } from '@/shared/constants/keys'

type SidebarState = { open: boolean; toggle: () => void; show: () => void; hide: () => void }

// 왼쪽 목록 패널의 접힘 상태. 레일(버튼)과 패널(너비)이 함께 읽는 화면 상태라 shared에 둔다
export const useSidebar = create<SidebarState>()((set) => ({
  open: true,
  toggle: () => {
    set((state) => ({ open: !state.open }))
  },
  // 검색처럼 패널 안에서 열리는 것을 띄우기 전에 접혀 있으면 편다
  show: () => {
    set({ open: true })
  },
  // 좁은 화면에서 서랍을 닫는다 (처음 열 때 · 페이지를 옮길 때 · 바깥을 누를 때)
  hide: () => {
    set({ open: false })
  },
}))

// Ctrl B (macOS는 Cmd B)로 패널을 접고 편다
export function useSidebarHotkey(): void {
  const toggle = useSidebar((state) => state.toggle)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== SHORTCUT.sidebar) return
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      toggle()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [toggle])
}
