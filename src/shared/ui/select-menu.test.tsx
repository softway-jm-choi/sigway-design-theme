import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { SelectMenu } from './select-menu'

const OPTIONS = [
  { value: 'admin', label: '관리자' },
  { value: 'member', label: '멤버' },
  { value: 'viewer', label: '보기 전용' },
] as const

describe('SelectMenu', () => {
  it('shows the current choice and changes it from a themed menu', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<SelectMenu label="역할" value="member" options={OPTIONS} onChange={onChange} />)

    const trigger = screen.getByRole('button', { name: '역할' })
    expect(trigger).toHaveTextContent('멤버')

    await user.click(trigger)
    expect(screen.getByRole('menuitemradio', { name: '멤버' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    await user.click(screen.getByRole('menuitemradio', { name: '보기 전용' }))

    expect(onChange).toHaveBeenCalledWith('viewer')
  })

  it('does not open when disabled', async () => {
    const user = userEvent.setup()
    render(<SelectMenu label="역할" value="admin" options={OPTIONS} onChange={vi.fn()} disabled />)

    await user.click(screen.getByRole('button', { name: '역할' }))
    expect(screen.queryByRole('menu')).toBeNull()
  })
})
