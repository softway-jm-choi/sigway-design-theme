import { z } from 'zod'

import { ERROR_CODE, ERROR_CODES, type ErrorCode } from '@/shared/constants/errors'
import { HTTP_STATUS } from '@/shared/constants/http'

import { readContract } from './contract'

const errorBodySchema = z.object({ errorCode: z.enum(ERROR_CODES) })

const JSON_TYPE = 'application/json'

/** backend 오류 (ErrorResponse). 화면은 errorCode로 문구를 고른다 (shared/messages/errors.ts) */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly errorCode: ErrorCode,
    // 429일 때 backend가 알려 준 기다릴 시간 (Retry-After). 없으면 null
    readonly retryAfterMs: number | null = null,
  ) {
    super(errorCode)
  }
}

export type QueryValue = string | number | boolean | null | undefined

export type RequestOptions = {
  readonly method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  readonly query?: Readonly<Record<string, QueryValue>>
  readonly body?: object
  readonly signal?: AbortSignal | undefined
}

/** query string. 값이 없는 키는 뺀다 */
export function withQuery(path: string, query: RequestOptions['query']): string {
  if (query === undefined) return path
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null) params.set(key, String(value))
  }
  const text = params.toString()
  return text.length > 0 ? `${path}?${text}` : path
}

async function toApiError(response: Response): Promise<ApiError> {
  const parsed = errorBodySchema.safeParse(await response.json().catch(() => null))
  return new ApiError(
    response.status,
    parsed.success ? parsed.data.errorCode : ERROR_CODE.internalError,
  )
}

async function send(path: string, options: RequestOptions): Promise<Response> {
  const response = await fetch(withQuery(path, options.query), {
    method: options.method ?? 'GET',
    credentials: 'same-origin',
    headers: options.body === undefined ? {} : { 'content-type': JSON_TYPE },
    body: options.body === undefined ? null : JSON.stringify(options.body),
    signal: options.signal ?? null,
  })
  if (!response.ok) throw await toApiError(response)
  return response
}

/**
 * backend를 부르고 응답을 생성된 zod 스키마로 읽는다 (data.md §1). 타입은 스키마에서 나온다.
 * 모양이 어긋나면 ContractError로 따로 알린다 (contract.ts).
 * 브라우저에서만 쓴다(같은 출처 /api). 서버 컴포넌트는 api/server.ts를 쓴다.
 */
export async function apiRequest<S extends z.ZodType>(
  path: string,
  schema: S,
  options: RequestOptions = {},
): Promise<z.infer<S>> {
  return readContract(await send(path, options), schema, path)
}

/** 본문 없는 응답(204)을 기다린다 */
export async function apiSend(path: string, options: RequestOptions = {}): Promise<void> {
  const response = await send(path, options)
  if (response.status !== HTTP_STATUS.noContent) await response.body?.cancel()
}

export function isApiError(error: Error | null, code?: ErrorCode): error is ApiError {
  return error instanceof ApiError && (code === undefined || error.errorCode === code)
}
