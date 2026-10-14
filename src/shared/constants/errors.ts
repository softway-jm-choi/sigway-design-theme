// backend 오류 코드 (ErrorResponse.errorCode). backend가 생기면 OpenAPI에서 생성한 것으로 바꾼다 (data.md §1)
export const ERROR_CODES = [
  'NOT_FOUND',
  'VALIDATION_FAILED',
  'AUTH_UNAUTHORIZED',
  'AUTH_FORBIDDEN',
  'RATE_LIMITED',
  'INTERNAL_ERROR',
] as const

export type ErrorCode = (typeof ERROR_CODES)[number]

export const ERROR_CODE = {
  notFound: 'NOT_FOUND',
  validationFailed: 'VALIDATION_FAILED',
  unauthorized: 'AUTH_UNAUTHORIZED',
  forbidden: 'AUTH_FORBIDDEN',
  rateLimited: 'RATE_LIMITED',
  internalError: 'INTERNAL_ERROR',
} as const satisfies Record<string, ErrorCode>
