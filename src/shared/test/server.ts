import { setupServer } from 'msw/node'

import { handlers } from './handlers'

// 모든 테스트가 같이 쓰는 가짜 backend. 테스트 안에서 server.use(...)로 응답을 바꾼다
export const server = setupServer(...handlers)
