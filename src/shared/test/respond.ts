import { HttpResponse, type JsonBodyType } from 'msw'
import type { z } from 'zod'

import type { ErrorCode } from '@/shared/constants/errors'

const ENCODED_COLON = '%3A'

// 경로 앞의 출처(http://localhost:3000)는 무엇이든 맞춘다. ENDPOINTS가 인코딩한 경로 변수(:id)는 되돌린다
export const at = (path: string) => `*${path.replaceAll(ENCODED_COLON, ':')}`
export const param = (name: string) => `:${name}`

export function apiError(status: number, errorCode: ErrorCode) {
  return HttpResponse.json({ errorCode }, { status })
}

export function noContent() {
  return new HttpResponse(null, { status: 204 })
}

// 응답이 생성된 zod 스키마를 지나는지 확인하고 보낸다 (testing.md §1)
export function reply<S extends z.ZodType<JsonBodyType>>(
  schema: S,
  body: z.input<S>,
  status = 200,
) {
  return HttpResponse.json(schema.parse(body), { status })
}
