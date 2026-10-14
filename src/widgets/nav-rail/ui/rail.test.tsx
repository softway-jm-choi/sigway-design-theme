import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'

import { ROUTES } from '@/shared/config/routes'
import { useSidebar } from '@/shared/lib/sidebar'
import { APP_MESSAGES } from '@/shared/messages/app'
import { TestProviders } from '@/shared/test/providers'

import { NavRail } from './rail'

vi.mock('next/navigation', () => ({ usePathname: () => ROUTES.home }))

const TEXT = APP_MESSAGES.rail

function wrapper({ children }: { children: ReactNode }) {
  return <TestProviders>{children}</TestProviders>
}

describe('NavRail', () => {
  afterEach(() => {
    useSidebar.getState().show()
  })

  it('lists home, then the panel toggle, settings and the account menu', () => {
    render(<NavRail />, { wrapper })

    const items = screen
      .getAllByRole('link')
      .concat(screen.getAllByRole('button'))
      .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
      .map((item) => item.getAttribute('aria-label'))
    expect(items).toEqual([TEXT.home, TEXT.collapse, TEXT.settings, TEXT.userMenu])
  })

  it('has no theme switch on the rail (the theme is chosen in settings only)', () => {
    render(<NavRail />, { wrapper })

    expect(screen.queryByText(APP_MESSAGES.settings.theme)).not.toBeInTheDocument()
    expect(document.querySelector('.lucide-moon, .lucide-sun')).toBeNull()
  })

  it('gives every tab a short caption for the narrow-screen tab bar', () => {
    render(<NavRail />, { wrapper })

    expect(screen.getByRole('link', { name: TEXT.home })).toHaveTextContent(TEXT.tab.home)
    expect(screen.getByRole('button', { name: TEXT.collapse })).toHaveTextContent(TEXT.tab.list)
    expect(screen.getByRole('link', { name: TEXT.settings })).toHaveTextContent(TEXT.tab.settings)
  })

  it('opens home at /home with a house icon and settings at /settings', () => {
    render(<NavRail />, { wrapper })

    const home = screen.getByRole('link', { name: TEXT.home })
    expect(home).toHaveAttribute('href', ROUTES.home)
    expect(home.querySelector('svg')).toHaveClass('lucide-house')
    expect(screen.getByRole('link', { name: TEXT.settings })).toHaveAttribute(
      'href',
      ROUTES.settings,
    )
  })

  it('marks the selected menu by line color only, without fill or background', () => {
    render(<NavRail />, { wrapper })

    const home = screen.getByRole('link', { name: TEXT.home })
    expect(home).toHaveAttribute('aria-current', 'page')
    expect(home).toHaveClass('aria-[current=page]:text-fg')
    expect(home).not.toHaveClass('aria-[current=page]:bg-row-active')
    expect(home.querySelector('svg')).not.toHaveClass('fill-current')
  })

  it('collapses and expands the side panel from the rail and with Ctrl B', async () => {
    const user = userEvent.setup()
    render(<NavRail />, { wrapper })

    await user.click(screen.getByRole('button', { name: TEXT.collapse }))
    expect(useSidebar.getState().open).toBe(false)
    expect(screen.getByRole('button', { name: TEXT.expand })).toBeInTheDocument()

    await user.keyboard('{Control>}b{/Control}')
    expect(useSidebar.getState().open).toBe(true)
    expect(screen.getByRole('button', { name: TEXT.collapse })).toBeInTheDocument()
  })

  it('shows the account menu avatar at the bottom without fetching anything', () => {
    render(<NavRail />, { wrapper })

    expect(screen.getByRole('button', { name: TEXT.userMenu })).toContainElement(
      screen.getByRole('img', { name: TEXT.account }),
    )
  })
})
