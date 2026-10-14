import type { z } from 'zod'

// 응답이 생성된 스키마(OpenAPI 계약)와 맞지 않을 때 던지는 오류의 이름. 로그에서 이 이름으로 찾는다
export const CONTRACT_MISMATCH = 'api contract mismatch'

/**
 * backend 응답이 계약과 어긋났다 (backend만 먼저 바뀌었거나 pnpm gen:api를 빠뜨림).
 * 연결 끊김·5xx와 다른 원인이라 따로 이름을 붙여 던진다. 화면은 다른 오류처럼 공통 문구를 보여 준다
 */
export class ContractError extends Error {
  constructor(readonly path: string) {
    super(`${CONTRACT_MISMATCH}: ${path}`)
    this.name = CONTRACT_MISMATCH
  }
}

// 어긋난 필드 경로와 종류만 남긴다. 값은 개인정보일 수 있어 남기지 않는다
function describeIssues(error: z.ZodError): string {
  return error.issues.map(({ path, code }) => `${path.map(String).join('.')}:${code}`).join(', ')
}

/** 응답 본문을 계약 스키마로 읽는다. JSON이 아니거나 모양이 다르면 원인을 남기고 ContractError를 던진다 */
export async function readContract<S extends z.ZodType>(
  response: Response,
  schema: S,
  path: string,
): Promise<z.infer<S>> {
  const parsed = schema.safeParse(await response.json().catch(() => null))
  if (parsed.success) return parsed.data
  console.error(CONTRACT_MISMATCH, path, describeIssues(parsed.error))
  throw new ContractError(path)
}
