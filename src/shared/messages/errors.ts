import type { ErrorCode } from '@/shared/constants/errors'

// backend errorCode → 화면 문구. ErrorCode 전부를 채워야 컴파일된다 (data.md §1)
export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  NOT_FOUND: '찾을 수 없습니다. 이미 지워졌을 수 있습니다.',
  VALIDATION_FAILED: '입력값을 확인해 주세요.',
  AUTH_UNAUTHORIZED: '로그인이 필요합니다.',
  AUTH_FORBIDDEN: '이 작업을 할 권한이 없습니다.',
  RATE_LIMITED: '요청이 너무 많습니다. 잠시 뒤 다시 시도해 주세요.',
  INTERNAL_ERROR: '문제가 생겼습니다. 잠시 뒤 다시 시도해 주세요.',
}
