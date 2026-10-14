'use client'

import * as React from 'react'
import { cn } from '@/shared/lib/cn'
import { Tooltip as TooltipPrimitive } from 'radix-ui'

function TooltipProvider({
  delayDuration = 0,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delayDuration={delayDuration}
      {...props}
    />
  )
}

function Tooltip({ ...props }: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger({ ...props }: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipContent({
  className,
  sideOffset = 0,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        // harness(Codex) 툴팁: 높이 28px(긴 이름은 320px에서 줄을 바꿔 늘어남), 좌우 9px, 모서리 10px, 메뉴 면 색 + 메뉴 그림자, 14px 굵은 글자, 100ms 등장
        className={cn(
          'z-50 flex min-h-7 w-fit max-w-80 origin-(--radix-tooltip-content-transform-origin) animate-in items-center gap-2 rounded-lg bg-menu px-2.25 py-1 text-base font-medium wrap-anywhere text-fg shadow-menu duration-100 fade-in-0 zoom-in-97 data-[state=closed]:animate-out data-[state=closed]:fade-out-0',
          className,
        )}
        {...props}
      >
        {children}
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
