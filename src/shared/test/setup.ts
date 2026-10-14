// 렌더 횟수를 세는 DevTools 훅은 react-dom보다 먼저 설치한다
import { resetRenderCounts } from './render-count'
import './web-streams'
import '@testing-library/jest-dom/vitest'

import { mockDesktop } from './media'
import { installObserver } from './observer'
import { server } from './server'

// node 환경 테스트(proxy 등)에는 DOM이 없다
if (typeof Element !== 'undefined') {
  installObserver()
  // jsdom에는 없는 미디어 쿼리 API. 기본은 마우스를 쓰는 넓은 화면으로 두고, 테스트가 바꿨어도 다음 테스트 전에 되돌린다
  mockDesktop()
  beforeEach(() => {
    mockDesktop()
  })
}

let patchedFetch: typeof fetch | undefined

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
  // 앱은 같은 출처 상대 경로(/api/...)로 부른다. Node fetch는 상대 경로를 모르므로 지금 문서 주소에 붙인다
  const intercepted = globalThis.fetch
  patchedFetch = intercepted
  globalThis.fetch = (input, init) =>
    intercepted(
      typeof input === 'string' && 'location' in globalThis
        ? new URL(input, globalThis.location.href)
        : input,
      init,
    )
})

afterEach(() => {
  resetRenderCounts()
  server.resetHandlers()
})

afterAll(() => {
  if (patchedFetch !== undefined) globalThis.fetch = patchedFetch
  server.close()
})
