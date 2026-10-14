'use client'

import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'

import { COPY_RESET_MS } from '@/shared/constants/ui'
import { APP_MESSAGES } from '@/shared/messages/app'
import { Button } from './button'

const TEXT = APP_MESSAGES.copy

type CopyButtonProps = { text: string }

// 복사 버튼: 마우스를 올리거나 키보드로 오면 보인다(group-hover). 누르면 잠시 확인 표시로 바뀐다
export function CopyButton({ text }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => {
      setCopied(false)
    }, COPY_RESET_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [copied])

  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="size-7 text-fg-3 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
      aria-label={copied ? TEXT.copied : TEXT.copy}
      onClick={() => {
        void copy()
      }}
    >
      {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
    </Button>
  )
}
