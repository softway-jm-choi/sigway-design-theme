import { render, screen } from '@testing-library/react'

import { ROUTES } from '@/shared/config/routes'

import { NavRow } from './nav-row'

const LONG = '아주 긴 문서 이름이라 목록 한 줄에 다 들어가지 않는 경우.pdf'

describe('NavRow', () => {
  it('puts the full label in a title so a truncated name can be read on hover', () => {
    render(<NavRow href={ROUTES.home} label={LONG} />)

    expect(screen.getByText(LONG)).toHaveAttribute('title', LONG)
  })

  it('leaves the title off when the row has its own hover card', () => {
    render(<NavRow href={ROUTES.home} label={LONG} labelHint={false} />)

    expect(screen.getByText(LONG)).not.toHaveAttribute('title')
  })
})
