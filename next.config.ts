import type { NextConfig } from 'next'

import { ALL_PATHS, SECURITY_HEADERS } from './src/shared/config/security-headers'

const config: NextConfig = {
  output: 'standalone',
  typedRoutes: true,
  reactCompiler: true,
  poweredByHeader: false,
  agentRules: false,
  devIndicators: { position: 'bottom-right' },
  headers: async () => [{ source: ALL_PATHS, headers: SECURITY_HEADERS }],
}

export default config
