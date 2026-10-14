import { ContractError } from './contract'
import { ApiError } from './fetcher'
import { retryQuery } from './retry'

const limited = (retryAfterMs: number | null = null) =>
  new ApiError(429, 'RATE_LIMITED', retryAfterMs)

describe('retryQuery', () => {
  it('retries only errors that can pass on a second try', () => {
    expect(retryQuery(0, new TypeError('Failed to fetch'))).toBe(true)
    expect(retryQuery(0, new ApiError(503, 'INTERNAL_ERROR'))).toBe(true)
    expect(retryQuery(0, limited())).toBe(true)
    expect(retryQuery(3, limited())).toBe(false)
    expect(retryQuery(0, new ApiError(404, 'NOT_FOUND'))).toBe(false)
    expect(retryQuery(0, new ApiError(403, 'AUTH_FORBIDDEN'))).toBe(false)
    expect(retryQuery(0, new ContractError('/api/v1/auth/me'))).toBe(false)
  })
})
