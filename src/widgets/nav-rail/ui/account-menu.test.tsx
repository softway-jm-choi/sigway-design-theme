import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'

import { ROUTES } from '@/shared/config/routes'
import { APP_MESSAGES } from '@/shared/messages/app'
import { TestProviders } from '@/shared/test/providers'

import { AccountMenu } from './account-menu'

function wrapper({ children }: { children: ReactNode }) {
  return <TestProviders>{children}</TestProviders>
}

describe('AccountMenu', () => {
  it('opens a menu with the guest name and a settings link from the avatar', async () => {
    const user = userEvent.setup()
    render(<AccountMenu />, { wrapper })

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: APP_MESSAGES.rail.userMenu }))

    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(screen.getByText(APP_MESSAGES.guest.name)).toBeInTheDocument()
    expect(screen.getByText(APP_MESSAGES.guest.hint)).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: APP_MESSAGES.rail.settings })).toHaveAttribute(
      'href',
      ROUTES.settings,
    )
  })
})
