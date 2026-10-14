import { TOUCH_MEDIA_QUERY } from '@/shared/constants/ui'

/**
 * 화면 키보드를 쓰는 터치 기기(휴대폰·태블릿)인지 본다.
 * 이벤트 처리기와 이펙트 안에서만 부른다. 렌더 중에 부르면 서버가 그린 결과와 어긋난다 (react.md C13)
 */
export function isTouchScreen(): boolean {
  return window.matchMedia(TOUCH_MEDIA_QUERY).matches
}
