import { createEnv } from '@t3-oss/env-nextjs'
import { z } from 'zod'

// process.env를 읽는 유일한 파일이다. 기본값은 여기 스키마에만 둔다. 새 env는 여기에 먼저 추가한다
export const env = createEnv({
  shared: {
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  },
  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
  },
  emptyStringAsUndefined: true,
})

export const IS_DEV = env.NODE_ENV === 'development'
