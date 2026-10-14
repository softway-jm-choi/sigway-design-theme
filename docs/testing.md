# 테스트 (TDD)

순서는 항상 같다: 실패하는 테스트 → 구현 → 정리

## 1. 무엇을 무엇으로

| 대상 | 도구 | 위치 |
| --- | --- | --- |
| 순수 함수 (`utils`, `model`, `lib`) | Vitest | 옆에 `*.test.ts` |
| 클라이언트 컴포넌트, 훅 | Vitest + RTL + user-event + MSW | 옆에 `*.test.tsx` |
| 동기 서버 컴포넌트 | Vitest + RTL | 옆에 `*.test.tsx` |
| async 서버 컴포넌트 | 조회 함수만 Vitest로(`server-only` 목), 화면은 Playwright | `e2e/` |
| 인증 리다이렉트, 401/403, 핵심 흐름, 중복 호출 | Playwright (`next build && next start` 대상) | `e2e/*.spec.ts`, 핵심은 `@critical` |

- Vitest는 async 서버 컴포넌트를 지원하지 않는다(Next 공식 문서). 그래서 로직을 조회 함수로 빼서 테스트하고, 화면은 E2E로 확인한다.
- 네트워크 목은 MSW 하나로 통일한다. `fetch`를 직접 목하지 않는다.
  - 핸들러는 `shared/test/handlers.ts`에 모은다.
  - 응답은 생성된 zod 스키마로 만든다.
- 문구가 아니라 역할(`getByRole`)과 `MESSAGES` 상수로 단언한다.
- `.env.test`를 `loadEnvConfig`로 불러온다.
- 테스트 안에서도 `any`·`unknown`은 쓰지 않는다. 목 데이터는 생성된 타입으로 만든다.

## 2. 최소로 돌리기

기본 명령은 좁게 돈다. 전체를 도는 것은 이름에 `:all`이 붙은 것뿐이다.

| 스크립트 | 범위 |
| --- | --- |
| `pnpm test` | 바뀐 파일과 관련된 테스트 (`vitest run --changed`) |
| `pnpm test:related <파일>` | 그 파일의 import 그래프 (`vitest related --run`) |
| `pnpm test:all` | 전체. CI와 릴리스 직전에만 |

| 시점 | 명령 | 횟수 |
| --- | --- | --- |
| 작업 중 | `pnpm test:related <바꾼 파일>` | 필요할 때 |
| 실패를 고친 뒤 | 실패한 파일만 `vitest run <파일>` | 필요할 때 |
| 커밋 전 | `pnpm typecheck && pnpm lint && pnpm test` | 작업 단위당 1회 |
| 병합 뒤 | `next build` + `playwright test --grep @critical` | 1회 |
| 릴리스 직전 | `pnpm test:all` + 전체 E2E | 1회 |
| 문서만 바꿈 | 실행하지 않음 | 0 |

- "확인차" 전체를 다시 돌리지 않는다. 실패를 고쳤으면 그 파일만 다시 돌린다.
- typecheck는 incremental로 돈다(`tsconfig.json`의 `incremental: true`).
- Vitest는 파일 간 격리를 유지하며 변환 결과를 디스크에 캐시한다. `vitest.config.mts`와 `pnpm-lock.yaml`의 해시도 캐시 키에 넣어 React Compiler 옵션·의존성 변경 시 다시 변환한다. 작업자 수는 Vitest의 자동 설정을 따른다.
- `test`, `test:related`, `test:all`, `test:watch`는 pnpm이 관리하는 Node 24.19.0으로 실행한다. 첫 실행에만 해당 런타임을 내려받으며 시스템 Node·개발 서버·빌드의 버전은 바꾸지 않는다. Node 24.9 이상에서는 `vmForks`로 작업자를 재사용하되 파일별 VM 격리를 유지한다. 누적 메모리는 `vmMemoryLimit: '1024MB'`로 작업자를 교체해 정리한다.
- 이전 Node에서 `pnpm exec vitest ...`로 직접 실행하면 호환성을 위해 기존 `forks` 풀을 사용한다. 빠른 단일 파일 검증은 `pnpm test:all <테스트 파일>`로 범위를 지정한다. Web Streams 전역은 테스트 환경에서 누락된 경우에만 Node 표준 구현으로 보완한다.
- Next 16은 Turbopack 빌드와 빌드 캐시가 기본이다. CI에서는 `.next/cache`를 보존한다.
- E2E는 chromium 하나로만 돌린다.
- `next build`는 lint를 하지 않으므로 lint는 따로 한 번만 돌린다. 같은 검사를 두 번 하지 않는다.
- 같은 앱의 개발 서버를 켜 둔 채로 `next build`를 돌리지 않는다.

## 3. 로컬 3000 화면 확인 (로그인한 브라우저)

두 번째 개발 서버를 띄우지 않고, 사람이 한 번 로그인한 상태로 3000을 헤드리스로 확인한다. 로컬 주소에만 붙는다.

| 명령 | 하는 일 |
| --- | --- |
| `pnpm dev:login` | Chrome 창이 열리면 평소처럼 로그인한다. 로그인 화면을 벗어나면 세션을 `.auth/dev-session.json`에 저장한다 (git 제외) |
| `pnpm dev:shot "/admin?tab=feedback" 이름 [dark\|light]` | 저장한 세션으로 그 화면을 찍어 `.auth/shots/`에 둔다. 콘솔 오류를 함께 출력하고, 하이드레이션 어긋남이 있으면 2로 끝난다. 세션이 만료되면 dev:login을 다시 하라고 알린다 |

- 하이드레이션 어긋남은 `src/app/hydration.test.tsx`(앱 틀을 서버 HTML → 브라우저 하이드레이션으로 재현)가 막는다. 화면을 틀에 새로 넣으면 이 목록에도 넣는다.
