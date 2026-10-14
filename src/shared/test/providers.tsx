import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { NuqsTestingAdapter, type OnUrlUpdateFunction } from 'nuqs/adapters/testing'
import type { ReactNode } from 'react'

import { TooltipProvider } from '@/shared/ui/tooltip'

/** 테스트마다 새 QueryClient (재시도 없음). 컴포넌트가 쓰는 Provider를 한 번에 감싼다 */
export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
}

type TestProvidersProps = {
  children: ReactNode
  client?: QueryClient
  // 주소의 query string (nuqs URL 상태). 예: '?page=3&chunk=42'
  searchParams?: string
  onUrlUpdate?: OnUrlUpdateFunction
}

export function TestProviders({
  children,
  client = createTestQueryClient(),
  searchParams = '',
  onUrlUpdate,
}: TestProvidersProps) {
  return (
    <QueryClientProvider client={client}>
      <NuqsTestingAdapter
        searchParams={searchParams}
        hasMemory
        {...(onUrlUpdate === undefined ? {} : { onUrlUpdate })}
      >
        <TooltipProvider>{children}</TooltipProvider>
      </NuqsTestingAdapter>
    </QueryClientProvider>
  )
}

// render(..., { wrapper: providersWith({ searchParams }) })
export function providersWith(props: Omit<TestProvidersProps, 'children'>) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <TestProviders {...props}>{children}</TestProviders>
  }
}
