import { buildCsp } from './security-headers'

const directive = (csp: string, name: string) =>
  csp.split('; ').find((item) => item.startsWith(name))

describe('buildCsp', () => {
  it('only connects to the same origin', () => {
    expect(directive(buildCsp(false), 'connect-src')).toBe("connect-src 'self'")
    expect(directive(buildCsp(true), 'connect-src')).toBe("connect-src 'self'")
  })

  // 개발 서버(HMR·React 개발 빌드)만 eval을 쓴다. 운영 CSP에는 들어가지 않는다
  it('allows eval for scripts in development only', () => {
    expect(directive(buildCsp(true), 'script-src')).toContain("'unsafe-eval'")
    expect(directive(buildCsp(false), 'script-src')).not.toContain("'unsafe-eval'")
  })
})
