import { useEffect } from 'react'

import { cleanupHydration, hydrateLikeBrowser } from './hydration'

// 도구 자체 확인: 서버와 브라우저가 다른 속성을 그리면 어긋남으로 잡아야 한다
describe('hydrateLikeBrowser', () => {
  it('unmounts hydrated roots so effects cannot outlive the test document', async () => {
    const dispose = vi.fn()
    function Probe() {
      useEffect(() => dispose, [])
      return <span />
    }
    const { container } = await hydrateLikeBrowser(<Probe />)
    await cleanupHydration()
    expect(dispose).toHaveBeenCalledOnce()
    expect(container.isConnected).toBe(false)
  })

  it('reports an attribute that differs between the server and the browser', async () => {
    const { mismatches } = await hydrateLikeBrowser(
      <span title="서버">글</span>,
      <span title="브라우저">글</span>,
    )
    expect(mismatches.length).toBeGreaterThan(0)
  })

  it('stays quiet when both sides draw the same thing', async () => {
    const { mismatches } = await hydrateLikeBrowser(<span title="같음">글</span>)
    expect(mismatches).toEqual([])
  })
})
