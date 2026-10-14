// @vitest-environment node
import { NextRequest } from 'next/server'

import { proxy } from './proxy'

const ORIGIN = 'http://localhost:3080'

function visit(path: string) {
  return proxy(new NextRequest(`${ORIGIN}${path}`))
}

function locationOf(response: Response): string | null {
  const location = response.headers.get('location')
  if (location === null) return null
  const url = new URL(location)
  return `${url.pathname}${url.search}`
}

describe('proxy', () => {
  it('sends the first address to home, keeping the query', () => {
    expect(locationOf(visit('/'))).toBe('/home')
    expect(locationOf(visit('/?q=a'))).toBe('/home?q=a')
  })

  it.each(['/home', '/settings', '/settings/theme'])('lets %s through', (path) => {
    expect(locationOf(visit(path))).toBeNull()
  })
})
