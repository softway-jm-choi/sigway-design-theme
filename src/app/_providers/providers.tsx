'use client'

import { QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from 'next-themes'
import { NuqsAdapter } from 'nuqs/adapters/next/app'
import type { ReactNode } from 'react'

import { getQueryClient } from '@/shared/api/query-client'
import { THEME, THEME_STORAGE_KEY } from '@/shared/constants/theme'
import { TOOLTIP_DELAY_MS } from '@/shared/constants/ui'
import { Toaster } from '@/shared/ui/sonner'
import { TooltipProvider } from '@/shared/ui/tooltip'

type ProvidersProps = { children: ReactNode }

export function Providers({ children }: ProvidersProps) {
  return (
    <QueryClientProvider client={getQueryClient()}>
      <NuqsAdapter>
        <ThemeProvider
          attribute="class"
          defaultTheme={THEME.system}
          storageKey={THEME_STORAGE_KEY}
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider delayDuration={TOOLTIP_DELAY_MS}>{children}</TooltipProvider>
          <Toaster />
        </ThemeProvider>
      </NuqsAdapter>
    </QueryClientProvider>
  )
}
