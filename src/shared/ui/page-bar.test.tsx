import { render, screen } from '@testing-library/react'

import { ROUTES } from '@/shared/config/routes'

import { PageBar } from './page-bar'

describe('PageBar', () => {
  it('puts a back link before the title when a back target is given', () => {
    render(<PageBar title="추가" back={{ href: ROUTES.home, label: '홈으로' }} />)

    const heading = screen.getByRole('heading', { name: '추가' })
    const back = screen.getByRole('link', { name: '홈으로' })
    expect(back).toHaveAttribute('href', ROUTES.home)
    expect(back.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('shows only the title without a back target', () => {
    render(<PageBar title="설정" />)

    expect(screen.getByRole('heading', { name: '설정' })).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})
