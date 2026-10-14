import { act } from '@testing-library/react'
import type { ReactNode } from 'react'
import { hydrateRoot, type Root } from 'react-dom/client'
import { renderToString } from 'react-dom/server'

// React가 하이드레이션 어긋남을 알릴 때 쓰는 문구들 (속성·글자·태그 어긋남, 다시 그림)
const MISMATCH = /hydrat|did not match|didn't match|server rendered|Expected server HTML/i

type Hydration = { container: HTMLElement; mismatches: string[] }
const mountedRoots = new Map<HTMLElement, Root>()

export async function cleanupHydration(): Promise<void> {
  await act(async () => {
    for (const [container, root] of mountedRoots) {
      root.unmount()
      container.remove()
    }
    mountedRoots.clear()
    await Promise.resolve()
  })
}

afterEach(cleanupHydration)

/**
 * 서버 렌더(renderToString) → 그 HTML 위에 브라우저 하이드레이션(hydrateRoot)을 그대로 재현한다.
 * server와 client에 서로 다른 Provider(캐시)를 줄 수 있다: 실제로 서버는 세션을 먼저 알고 브라우저 캐시는 뒤에 채워진다.
 * 어긋남 경고(console.error)를 모아 돌려준다. 비어 있어야 한다
 */
export async function hydrateLikeBrowser(
  server: ReactNode,
  client: ReactNode = server,
): Promise<Hydration> {
  const html = renderToString(server)
  const container = document.createElement('div')
  container.innerHTML = html
  document.body.appendChild(container)

  const mismatches: string[] = []
  const spy = vi
    .spyOn(console, 'error')
    .mockImplementation((...args: Parameters<typeof console.error>) => {
      const text = args.map(String).join(' ')
      if (MISMATCH.test(text)) mismatches.push(text)
    })
  try {
    await act(async () => {
      const root = hydrateRoot(container, client, {
        onRecoverableError: (error) => {
          mismatches.push(error instanceof Error ? error.message : String(error))
        },
      })
      mountedRoots.set(container, root)
      await Promise.resolve()
    })
  } finally {
    spy.mockRestore()
  }
  return { container, mismatches }
}
