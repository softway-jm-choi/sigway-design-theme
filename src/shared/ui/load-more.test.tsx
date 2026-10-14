import { act, render } from '@testing-library/react'

import { intersectAll } from '@/shared/test/observer'
import { countRenders } from '@/shared/test/render-count'

import { LoadMore } from './load-more'

describe('LoadMore', () => {
  it('does not render again when only the parent re-creates onLoad', () => {
    const { rerender } = render(<LoadMore active loaded={1} onLoad={() => undefined} />)
    const renders = countRenders('LoadMoreLine')

    rerender(<LoadMore active loaded={1} onLoad={() => undefined} />)

    expect(renders()).toBe(0)
  })

  it('calls the latest onLoad once more pages arrive', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = render(<LoadMore active loaded={1} onLoad={first} />)

    rerender(<LoadMore active loaded={2} onLoad={second} />)
    act(() => {
      intersectAll()
    })

    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })
})
