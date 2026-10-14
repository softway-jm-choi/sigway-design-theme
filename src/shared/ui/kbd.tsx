import type { ReactNode } from 'react'

type KbdProps = { children: ReactNode }

// harness 툴팁 안의 단축키 표시: 둥근 알약, 옅은 바탕, 13px
export function Kbd({ children }: KbdProps) {
  return (
    <kbd className="rounded-full bg-row-active px-1.75 font-sans text-sm text-fg">{children}</kbd>
  )
}
