import { ERROR_CODE } from '@/shared/constants/errors'
import { HTTP_STATUS } from '@/shared/constants/http'
import { QUERY_RETRY_MAX } from '@/shared/constants/query'

import { ContractError } from './contract'
import { ApiError } from './fetcher'

/** 다시 해서 나아질 수 있는 오류인지: 연결 끊김·5xx·요청 수 제한. 그 밖의 4xx와 계약 어긋남은 다시 해도 같다 */
function isTransient(error: Error): boolean {
  if (error instanceof ContractError) return false
  if (!(error instanceof ApiError)) return true
  return error.status >= HTTP_STATUS.serverError || error.errorCode === ERROR_CODE.rateLimited
}

/** QueryClient 기본 retry: 나아질 수 있는 오류만 QUERY_RETRY_MAX번까지 (간격은 Query 기본 지수 대기) */
export function retryQuery(failureCount: number, error: Error): boolean {
  return failureCount < QUERY_RETRY_MAX && isTransient(error)
}
