import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'

import { ROUTES, SETTINGS_TABS } from '@/shared/config/routes'
import { useSidebar } from '@/shared/lib/sidebar'
import { APP_MESSAGES } from '@/shared/messages/app'
import { TestProviders } from '@/shared/test/providers'

import { SidePanel } from './panel'

const navigation = vi.hoisted(() => ({ pathname: '/home' }))
vi.mock('next/navigation', () => ({ usePathname: () => navigation.pathname }))

function wrapper({ children }: { children: ReactNode }) {
  return <TestProviders>{children}</TestProviders>
}

describe('SidePanel', () => {
  beforeEach(() => {
    navigation.pathname = ROUTES.home
    act(() => {
      useSidebar.getState().show()
    })
  })

  it('shows the home title with a placeholder list', () => {
    render(<SidePanel />, { wrapper })

    expect(screen.getByRole('heading', { name: APP_MESSAGES.home.metaTitle })).toBeInTheDocument()
    expect(screen.getByText(APP_MESSAGES.panel.empty)).toBeInTheDocument()
  })

  it('lists the settings tabs on the settings screen', () => {
    navigation.pathname = SETTINGS_TABS.theme
    render(<SidePanel />, { wrapper })

    expect(screen.getByRole('heading', { name: APP_MESSAGES.settings.title })).toBeInTheDocument()
    const theme = screen.getByRole('link', { name: APP_MESSAGES.settings.theme })
    expect(theme).toHaveAttribute('href', SETTINGS_TABS.theme)
    expect(theme).toHaveAttribute('aria-current', 'page')
  })

  it('collapses to zero width and makes its content inert when closed', () => {
    render(<SidePanel />, { wrapper })
    const panel = screen.getByTestId('side-panel')
    expect(panel).toHaveClass('w-panel')
    expect(screen.getByRole('complementary')).not.toHaveAttribute('inert')

    act(() => {
      useSidebar.getState().toggle()
    })

    expect(panel).toHaveClass('w-0')
    expect(screen.getByRole('complementary', { hidden: true })).toHaveAttribute('inert')
  })

  it('closes from its own close button', async () => {
    const user = userEvent.setup()
    render(<SidePanel />, { wrapper })

    await user.click(screen.getByRole('button', { name: APP_MESSAGES.rail.close }))

    expect(useSidebar.getState().open).toBe(false)
  })
})
