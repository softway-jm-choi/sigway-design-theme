import { TOUCH_MEDIA_QUERY } from '@/shared/constants/ui'

// jsdom에는 없는 미디어 쿼리 API. matches로 어떤 쿼리가 맞는지 정한다
export function mockMedia(matches: (query: string) => boolean): void {
  window.matchMedia = (query) => ({
    matches: matches(query),
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: () => false,
  })
}

// 기본: 마우스를 쓰는 넓은 화면 (어떤 쿼리도 맞지 않음)
export function mockDesktop(): void {
  mockMedia(() => false)
}

// 화면 키보드를 쓰는 터치 기기
export function mockTouchScreen(): void {
  mockMedia((query) => query === TOUCH_MEDIA_QUERY)
}
