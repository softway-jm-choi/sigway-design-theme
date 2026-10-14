# React 규칙: 서버·클라이언트 경계와 리렌더

근거는 Next.js 공식 문서(서버·클라이언트 컴포넌트, 프로덕션 체크리스트)와 Vercel `react-best-practices`다. 괄호 안은 Vercel 규칙 이름이다.

## 1. `'use client'` 규칙

### 언제 클라이언트로 만드나

아래 중 하나가 **실제로 필요할 때만** 클라이언트 컴포넌트로 만든다.

| 필요 | 예 |
| --- | --- |
| 상태 | `useState`, `useReducer`, zustand, `useQuery` |
| 이벤트 | `onClick`, `onChange`, `onSubmit` |
| 이펙트 | `useEffect`, anime.js |
| 브라우저 API | `window`, `localStorage`, `IntersectionObserver` |
| 클라이언트 전용 라이브러리 | react-hook-form, next-themes |

이 중 아무것도 해당하지 않으면 서버 컴포넌트로 둔다. "혹시 몰라서" 붙이지 않는다.

### 경계 규칙

| 번호 | 규칙 | 이유 |
| --- | --- | --- |
| C1 | 클라이언트 파일은 첫 줄에 `'use client'`를 쓴다. 이름에 접미사는 붙이지 않는다(structure.md §5). 서버 전용만 `.server.ts` | 이름은 짧게, 경계는 지시문과 공개 API(`index.ts`/`index.server.ts`)로 |
| C2 | `'use client'`는 **잎 컴포넌트**에만 붙인다. 페이지, 레이아웃, 위젯 전체에 붙이지 않는다 | 그 파일이 import하는 모든 것이 클라이언트 번들로 들어감 |
| C3 | 서버 컴포넌트는 클라이언트 컴포넌트에 `children`이나 props로 넘긴다. 클라이언트 파일에서 서버 컴포넌트를 import하지 않는다 | 합성 패턴 |
| C4 | 클라이언트에 넘기는 props는 직렬화 가능한 **필요한 필드만** 넘긴다. 객체 전체를 넘기지 않는다 (`server-serialization`, `server-dedup-props`) | HTML 크기, 데이터 노출 |
| C5 | 함수를 props로 넘기지 않는다(Server Action 제외, 이 프로젝트는 Action을 쓰지 않음) | 직렬화 불가 |
| C6 | 서버 전용 모듈은 `*.server.ts` + `import 'server-only'` | 클라이언트에서 import하면 빌드 실패 |
| C7 | 브라우저 전용 모듈은 `import 'client-only'` | 반대 방향 보호 |
| C8 | slice의 공개 API를 `index.ts`(클라이언트 안전)와 `index.server.ts`로 나눈다 | 서버 코드가 클라이언트 번들로 새는 것을 막음 |
| C9 | Provider는 `src/app/_providers/providers.tsx`에 두고 `<body>` 안쪽 깊은 곳에서 감싼다 | 경계를 최소화 |
| C10 | `'use client'`가 없는 서드파티 컴포넌트는 `shared/ui/<name>.tsx`에 한 번만 감싸서 다시 내보낸다 | 감싸는 코드를 중복 작성하지 않음 |
| C11 | 무거운 클라이언트 모듈(anime.js, 차트, 에디터)은 `next/dynamic`으로 불러온다 (`bundle-dynamic-imports`) | 첫 로드 번들 |
| C12 | 분석·채팅 같은 서드파티 스크립트는 hydration 뒤에 불러온다 (`bundle-defer-third-party`) | |
| C13 | 서버와 클라이언트에서 결과가 달라지는 값(`Date.now()`, `Math.random()`, `window`)을 렌더 중에 쓰지 않는다 (`rendering-hydration-no-flicker`) | hydration 불일치 |

### 서버 컴포넌트 규칙

| 번호 | 규칙 |
| --- | --- |
| S1 | 서로 의존하지 않는 조회는 `Promise.all`로 동시에 시작한다 (`async-parallel`, `server-parallel-fetching`) |
| S2 | `await`는 값이 실제로 필요한 곳까지 미룬다. promise를 하위로 넘기고 Suspense 안에서 푼다 (`async-defer-await`, `async-suspense-boundaries`) |
| S3 | 레이아웃 맨 위에서 `cookies()`·세션을 `await`하지 않는다 (스트리밍 차단) |
| S4 | 같은 요청 안의 중복 조회는 `React.cache`로 합친다 (`server-cache-react`) |
| S5 | 모듈 전역 변수에 요청별 데이터를 두지 않는다 (`server-no-shared-module-state`). 요청 사이에 데이터가 섞인다 |
| S6 | 응답 뒤에 해도 되는 일(로그 등)은 `after()`로 미룬다 (`server-after-nonblocking`) |

## 2. 리렌더 규칙

`reactCompiler: true`가 메모이제이션을 자동으로 처리한다. 아래 규칙은 컴파일러가 해결하지 못하는 것들이다.

### 상태 위치와 모양

| 번호 | 규칙 | Vercel |
| --- | --- | --- |
| R1 | 상태는 그 상태를 쓰는 **가장 가까운 컴포넌트**에 둔다. 위로 올리지 않는다 | `rerender-defer-reads` |
| R2 | 다른 상태에서 계산되는 값은 상태로 두지 않고 렌더 중에 계산한다 | `rerender-derived-state` |
| R3 | `useEffect`로 상태를 동기화하지 않는다. 계산하거나, 이벤트 핸들러에서 처리한다 | `rerender-derived-state-no-effect`, `rerender-move-effect-to-event` |
| R4 | 이전 값에 의존하는 갱신은 함수형 `setState(prev => …)`로 한다 | `rerender-functional-setstate` |
| R5 | 비싼 초기값은 `useState(() => init())`로 지연 초기화한다 | `rerender-lazy-state-init` |
| R6 | 화면에 보이지 않는 자주 바뀌는 값(타이머 id, 스크롤 위치)은 `useRef`에 둔다 | `rerender-use-ref-transient-values` |
| R7 | 서버 데이터를 zustand나 `useState`에 복사하지 않는다. Query 캐시에서 바로 읽는다 | |
| R8 | URL에 있어야 할 상태(필터, 탭)는 nuqs로 둔다. `useState`와 URL을 동시에 쓰지 않는다 | |

### 구독 범위

| 번호 | 규칙 | Vercel |
| --- | --- | --- |
| R9 | zustand는 원자 selector로 읽는다: `useStore(s => s.count)`. 객체를 반환할 때는 `useShallow` | |
| R10 | store 전체를 구독하지 않는다(`useStore()` 인자 없이 쓰지 않음) | |
| R11 | `useQuery`의 `select`로 필요한 부분만 구독한다 | |
| R12 | context는 바뀌는 단위로 쪼갠다. 값과 setter를 다른 context로 나눈다 | |
| R13 | 여러 일을 하는 커스텀 훅은 쪼갠다 | `rerender-split-combined-hooks` |

### 정의 위치 (상수 추출 규칙과 같은 원칙)

| 번호 | 규칙 | Vercel |
| --- | --- | --- |
| R14 | 컴포넌트 안에서 컴포넌트를 정의하지 않는다 | `rerender-no-inline-components` |
| R15 | 바뀌지 않는 JSX, 객체, 배열, 정규식은 컴포넌트 **밖**(모듈 상단이나 `constants`)에 둔다 | `rendering-hoist-jsx`, `js-hoist-regexp` |
| R16 | 기본값 props를 렌더마다 새 객체로 만들지 않는다(`items = []` (X) → `items = EMPTY_LIST` (O)) | `rerender-memo-with-default-value` |
| R17 | 이펙트 의존성 배열에는 원시값을 넣는다. 객체 전체를 넣지 않는다 | `rerender-dependencies` |

### 무거운 갱신

| 번호 | 규칙 | Vercel |
| --- | --- | --- |
| R18 | 급하지 않은 갱신(검색 결과 필터링 등)은 `useTransition` / `useDeferredValue`로 처리한다 | `rerender-transitions`, `rerender-use-deferred-value` |
| R19 | 긴 목록은 `content-visibility` 또는 가상화(`@tanstack/react-virtual`)로 처리한다 | `rendering-content-visibility` |
| R20 | 숨겼다 다시 보일 화면은 `<Activity>`로 상태를 유지한다 | `rendering-activity` |
| R21 | 조건부 렌더는 `&&` 대신 삼항 연산자를 쓴다(`0` 출력 방지) | `rendering-conditional-render` |
| R22 | 스크롤·리사이즈 리스너는 `{ passive: true }`로 등록하고 하나만 둔다 | `client-passive-event-listeners`, `client-event-listeners` |

### 주기 조회

| 번호 | 규칙 |
| --- | --- |
| R23 | 이미 보이는 화면은 주기 조회 때 로딩·빈 상태·스피너를 다시 띄우지 않는다(`placeholderData: keepPreviousData`, `isFetching`이 아니라 `isPending`으로만 스켈레톤 표시) |
| R24 | 주기 간격은 `shared/constants/query.ts`의 상수로 둔다 |

## 3. 번들

| 번호 | 규칙 | Vercel |
| --- | --- | --- |
| B1 | 큰 barrel을 만들지 않는다. `shared/ui`는 컴포넌트마다 파일 하나를 직접 import한다 | `bundle-barrel-imports` |
| B2 | 경로를 정적으로 분석할 수 있게 쓴다(동적 문자열 import 금지) | `bundle-analyzable-paths` |
| B3 | 조건부로만 쓰는 모듈은 조건 안에서 동적으로 import한다 | `bundle-conditional` |
| B4 | 이미지는 `next/image`, 글꼴은 `next/font`, 외부 스크립트는 `next/script`를 쓴다. 예외: 한글 전체 글꼴(Pretendard)은 `next/font/local`이 글자 범위 조각을 못 다뤄 원본 2MB를 미리 받으므로, 패키지의 dynamic-subset CSS를 루트 layout에서 가져온다 | 프로덕션 체크리스트 |

## 4. 강제와 확인

| 항목 | 수단 |
| --- | --- |
| C1, C6, C7 | 파일 이름 규칙 + `server-only`/`client-only` 빌드 오류 |
| C2 | 리뷰. `views/*/ui/*-page.tsx`와 `widgets/*`에 `'use client'`가 있으면 거절 |
| R3 | `react-hooks/exhaustive-deps`, `eslint-plugin-react-compiler` 진단 |
| R14 | `react/no-unstable-nested-components` |
| R15, R16 | `react-perf` 계열 규칙 대신 리뷰 (컴파일러가 대부분 처리) |
| 리렌더 회귀 | 개발 중 React DevTools "Highlight updates", 필요하면 Profiler 결과를 PR에 첨부 |
| 번들 | 릴리스 전 `@next/bundle-analyzer` |
