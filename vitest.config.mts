import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// 플러그인 옵션과 의존성 버전도 바뀌면 이전 변환 결과를 재사용하지 않는다.
const TRANSFORM_CACHE_KEY = createHash('sha256')
  .update(readFileSync(new URL('./vitest.config.mts', import.meta.url)))
  .update(readFileSync(new URL('./pnpm-lock.yaml', import.meta.url)))
  .digest('hex')

const [NODE_MAJOR = 0, NODE_MINOR = 0] = process.versions.node.split('.').map(Number)
const VM_NODE_MAJOR = 24
const VM_NODE_MINOR = 9
const SUPPORTS_VM_MODULES =
  NODE_MAJOR > VM_NODE_MAJOR || (NODE_MAJOR === VM_NODE_MAJOR && NODE_MINOR >= VM_NODE_MINOR)
const VM_MEMORY_LIMIT = '1024MB'

export default defineConfig({
  // 앱(next.config reactCompiler)과 같게 React Compiler를 켠다. 리렌더 테스트(countRenders)가 운영과 같은 코드를 잰다
  plugins: [
    react({ babel: { plugins: [['babel-plugin-react-compiler', {}]] } }),
    {
      name: 'test-transform-cache',
      configureVitest({ defineCacheKeyGenerator }) {
        defineCacheKeyGenerator(() => TRANSFORM_CACHE_KEY)
      },
    },
  ],
  resolve: { tsconfigPaths: true },
  test: {
    fsModuleCache: true,
    // Node 24.9부터 VM 안의 require(ESM)을 지원한다. 이전 Node의 직접 실행은 기존 풀을 쓴다.
    pool: SUPPORTS_VM_MODULES ? 'vmForks' : 'forks',
    vmMemoryLimit: VM_MEMORY_LIMIT,
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/shared/test/setup.ts'],
    // MSW로 backend까지 도는 화면 테스트는 병렬 실행 중에 5초(기본)를 넘길 때가 있다
    testTimeout: 15_000,
    include: ['src/**/*.test.{ts,tsx}'],
    exclude: ['.claude/**', 'node_modules/**'],
  },
})
