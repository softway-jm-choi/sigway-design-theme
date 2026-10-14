import { QueryClient, environmentManager } from '@tanstack/react-query'

import { STALE_TIME_MS } from '@/shared/constants/query'

import { retryQuery } from './retry'

function makeQueryClient(): QueryClient {
  // staleTime > 0: 서버에서 미리 받은 데이터를 브라우저가 곧바로 다시 부르지 않게 한다.
  // 재시도는 나아질 수 있는 오류(5xx·연결 끊김·429)만 한다. 404·403·계약 어긋남을 세 번씩 다시 묻지 않는다
  return new QueryClient({
    defaultOptions: { queries: { staleTime: STALE_TIME_MS, retry: retryQuery } },
  })
}

let browserClient: QueryClient | undefined

export function getQueryClient(): QueryClient {
  if (environmentManager.isServer()) return makeQueryClient()
  browserClient ??= makeQueryClient()
  return browserClient
}
