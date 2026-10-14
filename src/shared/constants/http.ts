// 화면 흐름을 가르는 HTTP 상태 코드
export const HTTP_STATUS = {
  noContent: 204,
  unauthorized: 401,
  forbidden: 403,
  notFound: 404,
  conflict: 409,
  tooManyRequests: 429,
  serverError: 500,
} as const

// 429에 backend(@nestjs/throttler)가 붙이는 기다릴 초
export const RETRY_AFTER_HEADER = 'retry-after'
