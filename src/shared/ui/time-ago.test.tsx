import { act, render, screen } from '@testing-library/react'

import { MINUTE_MS } from '@/shared/constants/time'
import { APP_MESSAGES } from '@/shared/messages/app'
import { formatAgo } from '@/shared/utils/format-ago'

import { TimeAgo } from './time-ago'

const NOW = Date.parse('2026-10-01T09:00:00.000Z')
const AT = new Date(NOW).toISOString()

describe('TimeAgo', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] })
    vi.setSystemTime(NOW)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  // 목록 줄마다 타이머를 두면 긴 목록에서 1분마다 줄 수만큼 깨어난다
  it('shares one minute clock across every row and counts up together', () => {
    const interval = vi.spyOn(window, 'setInterval')
    render(
      <ul>
        {['a', 'b', 'c'].map((key) => (
          <li key={key}>
            <TimeAgo at={AT} />
          </li>
        ))}
      </ul>,
    )
    expect(screen.getAllByText(APP_MESSAGES.time.justNow)).toHaveLength(3)

    act(() => {
      vi.advanceTimersByTime(MINUTE_MS)
    })

    expect(interval).toHaveBeenCalledTimes(1)
    expect(screen.getAllByText(formatAgo(NOW, NOW + MINUTE_MS))).toHaveLength(3)
  })

  it('stops the shared clock when the last row goes away', () => {
    const clear = vi.spyOn(window, 'clearInterval')
    const { unmount } = render(<TimeAgo at={AT} />)

    unmount()

    expect(clear).toHaveBeenCalledTimes(1)
  })
})
