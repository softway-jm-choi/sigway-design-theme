# 데이터와 인증 경계

## 1. backend 계약을 가져오는 방법 (다시 구현하지 않음)

frontend는 backend와 폴더를 공유하지 않는다. 그래도 같은 스키마를 두 번 손으로 만들지 않도록, **backend의 OpenAPI 문서에서 생성**해서 쓴다.

```
backend (zod 스키마 · 오류 코드 enum) ──▶ /api/docs/v1-json (버전별 OpenAPI)
                                              │  pnpm gen:api (orval)
                                              ▼
frontend/src/shared/api/generated/   types.ts · schemas.ts(zod) · error-codes.ts
```

- `generated/`는 손으로 고치지 않는다. 첫 줄에 생성 표시를 두고, ESLint 검사 대상에서 뺀다.
- 폼 검증에는 생성된 zod 스키마를 그대로 쓴다(react-hook-form resolver). 프론트에서 다시 정의하지 않는다.
- 오류 코드는 생성된 `ErrorCode` 유니온 타입을 쓴다. `shared/messages/errors.ts`가 `Record<ErrorCode, string>`이라서, backend에 코드가 추가되면 문구가 빠진 곳이 컴파일 오류로 드러난다.
- backend API가 바뀌면 `pnpm gen:api`를 실행하고, 생성 결과를 같은 작업에 포함한다.
- API 경로에는 버전이 들어간다(`/api/v1/users`). 버전 문자열은 `shared/config/endpoints.ts`의 `API_VERSION` 한 곳에서만 정한다. backend가 v2를 내면 리소스별로 이 값을 바꾸고 다시 생성한다(`backend/docs/versioning.md`).

## 2. Next ↔ Nest 호출 경로 (2회 호출 금지)

```
브라우저 ──(1) 페이지 요청──▶ Next 서버 ──(2) 서버 조회──▶ Nest
   │                            │ dehydrate
   │◀──── HTML + 직렬화된 캐시 ──┘
   └──(3) 이후 조회·변경 /api/* ──(운영: .7 nginx / 개발: next rewrite)──▶ Nest
```

| 번호 | 규칙 |
| --- | --- |
| D1 | 최초 조회는 서버 컴포넌트가 `getQueryClient().query(userQueries.me())`로 미리 받고 `HydrationBoundary`로 넘긴다. 클라이언트는 **같은 `queryOptions`**로 `useSuspenseQuery`를 쓴다 화면을 그리지 않는 컴포넌트(실시간 연결 `SessionBridge`, 테마 `ThemeSync`)는 `useQuery`로 읽는다. `useSuspenseQuery`는 hydration이 빠지면 서버 렌더링 중에 브라우저용 fetcher(상대 주소 `/api`)를 불러 `Failed to parse URL`로 깨지기 때문이다 |
| D2 | `staleTime`은 0보다 크게 둔다(`STALE_TIME_MS` = 60초). 그래서 hydration 직후 다시 부르지 않는다 |
| D3 | 이후 조회와 변경은 브라우저가 `/api/*`로 바로 부른다. **운영은 .7 nginx가 Next를 거치지 않고 backend로 바로 넘긴다**(deploy.md §3). Next rewrite는 요청 본문을 10MB까지만 넘겨 큰 업로드가 잘리기 때문이다(실측: 30MB → 500). `next.config` rewrite는 로컬 개발(`pnpm dev`)용으로 남긴다. 같은 출처라 쿠키·CORS는 같다 |
| D4 | Next Route Handler로 Nest를 감싸지 않는다. 서버 컴포넌트에서 자기 Route Handler를 부르지 않는다 |
| D5 | 세션 조회(`getSession`)는 `React.cache`로 감싸 **요청당 한 번만** 부른다 |
| D6 | Nest 응답에 Next `fetch` 캐시를 겹쳐 쓰지 않는다. 서버의 Nest 호출은 `cache: 'no-store'`로 하고, 소유권은 Query 캐시 하나다 |
| D7 | 서버에서 미리 받은 데이터를 RSC에서 직접 그리지 않는다. 화면은 클라이언트 쿼리가 그린다 |
| D8 | mutation 성공 뒤에는 관련 key만 `invalidateQueries` 한다 |
| D9 | 같은 데이터는 같은 key를 쓴다. Query가 동시 요청을 하나로 합친다 |
| D10 | 주기 조회는 보이는 화면을 로딩 상태로 되돌리지 않는다(`placeholderData: keepPreviousData`) |
| D11 | 서버 QueryClient는 요청마다 새로 만들고, 브라우저 QueryClient는 하나만 둔다 |
| D12 | Server Actions는 쓰지 않는다. 변경은 모두 Nest API로 한다 |

**확인 방법**: `e2e/no-double-fetch.spec.ts`가 페이지 진입 직후의 Nest 요청을 센다. 같은 경로가 두 번 나오면 실패한다.

## 3. 인증 경계 `(auth)` / `(app)`

proxy는 낙관적 1차 검사일 뿐이다. 진짜 확인은 데이터 가까이에서 한다. 레이아웃은 인증 게이트가 아니다.

| 단계 | 위치 | 하는 일 |
| --- | --- | --- |
| 1 | `src/proxy.ts` | 세션 쿠키가 **있는지만** 본다. Nest를 부르지 않는다.<br>- `/`는 쿠키가 있으면 `/chat`, 없으면 `/login`으로 한 번에 보낸다.<br>- `(app)` 경로인데 쿠키가 없으면 `/login?next=<지금 경로+query>`로 보낸다(새 채팅 `/chat`이면 next 생략). 예전 `/home`은 `/chat`으로 보낸다.<br>- `(app)` 경로면 지금 경로를 요청 헤더 `x-sigway-pathname`으로 서버 컴포넌트에 넘긴다.<br>- `/login`인데 쿠키가 있고 `reason`이 없으면 `next`(우리 앱 화면일 때만) 또는 `/chat`으로 보낸다. `reason`이 있으면 화면을 그대로 보여 준다(만료 쿠키로 오가며 반복되지 않게). |
| 2 | `entities/session/api/get-session.server.ts` | `server-only`, `cache()`로 감싸 요청당 한 번 `/auth/me`를 부른다.<br>- 쿠키 없음 → `/login?next=…`<br>- 401 → `/login?reason=session&next=…` (돌아올 경로는 proxy가 넘긴 헤더)<br>- 연결 실패·5xx → 로그아웃시키지 않고 던진다. 오류 화면이 다시 시도를 보여 준다 |
| 3 | 데이터를 쓰는 서버 코드 | `getSession()`을 다시 부르고(캐시 적중) 역할을 확인한다. 맞지 않으면 403 화면 |
| 4 | Nest 전역 가드 | 최종 방어 |

- `(app)/layout.tsx`에서 세션을 top-level `await`하지 않는다(스트리밍 차단). 세션이 필요한 조각은 Suspense 안에서 읽는다.
- `unauthorized()`/`forbidden()`(실험 기능)은 쓰지 않는다. `redirect`와 자체 403 화면을 쓴다.
- 쿠키는 Nest가 발급한다. 프론트는 쿠키를 만들거나 해석하지 않는다.
- 로그인 뒤 돌아갈 경로(`next`)는 `shared/utils/safe-next.ts`(`toSafeNext`)를 지난 값만 쓴다: `/`로 시작하고 `//`·`/`·공백·백슬래시가 없으며(`SAFE_PATH`, backend와 같은 규칙) `APP_ROUTES` 아래 화면이어야 한다. 열린 리다이렉트를 막기 위해서다. backend도 같은 검사를 한 번 더 한다.
- 로그인 버튼은 `<a href="/api/v1/auth/microsoft?next=…">` 전체 페이지 이동이다. backend가 Microsoft로 302를 보내고 쿠키를 심으므로 `Link`·`fetch`로 바꾸지 않는다.

## 4. 상태 도구

| 상태 | 도구 |
| --- | --- |
| 서버 데이터 | TanStack Query |
| URL에 남아야 하는 UI 상태 (필터, 탭, 페이지) | nuqs |
| 여러 컴포넌트가 함께 쓰는 클라이언트 상태 | zustand (요청마다 store 생성 + context) |
| 컴포넌트 하나의 상태 | `useState` |

같은 데이터를 두 도구에 복사하지 않는다. 리렌더 규칙은 react.md에 있다.

## 5. 화면에 보이는 것만 가져온다

backend는 목록을 커서 페이지(기본 20, 최대 50)로만 준다(`backend/docs/api.md` §1). frontend는 그 페이지를 **보이는 만큼만** 요청한다.

| 번호 | 규칙 |
| --- | --- |
| F1 | 목록은 `useInfiniteQuery`로 첫 페이지만 받고, 스크롤이 끝에 닿을 때(`IntersectionObserver`) 다음 커서를 읽는다. 첫 화면을 채우려고 여러 페이지를 미리 당기지 않는다 |
| F2 | 무한 목록은 수백 행이 넘으면 가상화해 DOM에 그리는 행을 묶는다(react.md R19). `maxPages`는 backend가 앞 페이지 커서(`prevCursor`)를 줄 때만 `getPreviousPageParam`과 함께 쓴다. 앞 커서 없이 `maxPages`를 걸면 넘친 앞 페이지(메시지는 최신 페이지)가 버려지고 다시 받을 수 없다 |
| F3 | 전부 받아 와서 `filter`·`sort`·`slice`하지 않는다. 필터·정렬·검색은 query string(nuqs 값)으로 backend에 넘기고, 조건마다 query key가 따로 생긴다 |
| F4 | 화면 밖 데이터는 열릴 때 읽는다. 닫힌 패널·다이얼로그, 접힌 폴더, 선택되지 않은 탭은 `enabled: false`로 두고, 열거나 펼칠 때 켠다 |
| F5 | 목록에는 `<Name>Item` 필드만 쓴다. 본문·추출 결과·원본 파일은 그 항목을 열 때 단건 `GET`으로 받는다. 목록 응답으로 상세 화면을 채우려고 필드를 늘려 달라고 하지 않는다 |
| F6 | 행마다 따로 조회하지 않는다(N+1). 행에 연관 데이터가 필요하면 backend 목록 응답에 요약 필드로 넣거나 `?ids=` 일괄 조회를 만든다 |
| F7 | 미리 읽기(`prefetchQuery`)는 사용자가 곧 열 것만 한다: 링크 hover·focus, 다음 한 페이지. 목록 전체 항목의 상세를 미리 읽지 않는다 |
| F8 | 변경 뒤에는 바뀐 항목의 key만 무효화하거나 `setQueryData`로 고친다(D8). 무한 목록 전체를 처음부터 다시 받지 않는다 |
| F9 | 주기 조회(`refetchInterval`)는 보이는 화면에만 둔다. 탭이 숨으면 멈춘다(`refetchIntervalInBackground: false`, 기본값). 닫힌 패널·다른 탭의 쿼리는 주기 조회하지 않는다 |

**확인 방법**: 새 목록 화면을 만들면 페이지 진입 직후의 Nest 요청에 `limit`이 붙어 있고, 같은 목록 요청이 한 번뿐인지 `e2e/no-double-fetch.spec.ts`에서 확인한다.
