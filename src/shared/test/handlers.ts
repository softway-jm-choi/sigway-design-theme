import type { HttpHandler } from 'msw'

// 모든 테스트가 같이 쓰는 가짜 backend 핸들러. backend가 생기면 영역별 handlers-<영역>.ts로 나눠 여기에 모은다 (testing.md §1)
export const handlers: HttpHandler[] = []
