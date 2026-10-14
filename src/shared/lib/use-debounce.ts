'use client'

import { useEffect, useState } from 'react'

// 값이 delayMs 동안 바뀌지 않으면 그 값을 돌려준다 (입력을 멈춘 뒤에만 검색하려고 쓴다)
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [settled, setSettled] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => {
      setSettled(value)
    }, delayMs)
    return () => {
      clearTimeout(timer)
    }
  }, [value, delayMs])

  return settled
}
