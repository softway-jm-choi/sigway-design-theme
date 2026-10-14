import { render, screen } from '@testing-library/react'

import { UserAvatar } from './avatar'

const NAME = 'Microsoft Azure'

describe('UserAvatar', () => {
  it('shows a small person icon named after the user when there is no profile photo', () => {
    render(<UserAvatar name={NAME} />)

    const fallback = screen.getByRole('img', { name: NAME })
    expect(fallback.querySelector('svg')).toBeInTheDocument()
    expect(fallback).not.toHaveTextContent('MA')
  })

  it('falls back to the same icon while the photo has not loaded', () => {
    render(<UserAvatar name={NAME} avatarUrl="/api/v1/avatars/1" />)

    expect(screen.getByRole('img', { name: NAME }).querySelector('svg')).toBeInTheDocument()
  })
})
