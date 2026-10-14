import { MINUTE_MS } from './time'

export const STALE_TIME_MS = MINUTE_MS

// 조회 재시도 횟수 상한. 다시 해서 나아질 수 있는 오류(5xx·연결 끊김·요청 수 제한)만 다시 한다
export const QUERY_RETRY_MAX = 3

// 끝에서 이만큼 남았을 때 다음 페이지를 읽기 시작한다
export const LOAD_MORE_MARGIN = '200px'
