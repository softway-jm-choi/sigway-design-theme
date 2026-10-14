// 툴팁이 뜨기까지 기다리는 시간 (harness·Codex와 같은 500ms)
export const TOOLTIP_DELAY_MS = 500
// 복사 완료 표시를 되돌리기까지 기다리는 시간
export const COPY_RESET_MS = 1500
// Codex 아이콘: 가는 선 1.5px(크기와 무관하게 고정)
export const ICON_STROKE = 1.5
// 마우스 없이 손가락으로 쓰는 기기(휴대폰·태블릿). 화면 키보드를 쓰므로 Enter·자동 포커스를 다르게 다룬다
export const TOUCH_MEDIA_QUERY = '(hover: none) and (pointer: coarse)'
// 좁은 화면(Tailwind md 미만): 레일은 아래 탭바, 목록 패널은 본문을 덮는 서랍이 된다
export const COMPACT_MEDIA_QUERY = '(max-width: 47.99rem)'
