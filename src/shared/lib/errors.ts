import { ApiError } from '@/shared/api/fetcher'
import { ERROR_MESSAGES } from '@/shared/messages/errors'

// 실패한 요청의 화면 문구. backend errorCode로 고르고, 그 밖의 오류(연결 끊김 등)는 공통 문구를 쓴다
export function errorMessage(error: Error | null): string {
  return error instanceof ApiError ? ERROR_MESSAGES[error.errorCode] : ERROR_MESSAGES.INTERNAL_ERROR
}
