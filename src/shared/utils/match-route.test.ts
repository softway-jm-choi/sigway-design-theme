import { matchesRoute } from './match-route'

const ROUTES_UNDER_TEST = ['/home', '/settings']

describe('matchesRoute', () => {
  it('matches an exact route and its children', () => {
    expect(matchesRoute('/home', ROUTES_UNDER_TEST)).toBe(true)
    expect(matchesRoute('/settings/profile', ROUTES_UNDER_TEST)).toBe(true)
  })

  it('does not match a route that only shares a prefix', () => {
    expect(matchesRoute('/homepage', ROUTES_UNDER_TEST)).toBe(false)
    expect(matchesRoute('/login', ROUTES_UNDER_TEST)).toBe(false)
  })
})
