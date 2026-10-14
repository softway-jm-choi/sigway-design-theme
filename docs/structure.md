# frontend 구조 (Next.js 16 · FSD)

기준: Next.js 16.3.8, React 19.3, FSD v2.1

## 1. 폴더

```
frontend/
├─ docs/                          # 이 설계 문서들
├─ public/
│  └─ assets/
│     ├─ images/                  # 사진·일러스트 (assets.md)
│     └─ icons/                   # lucide에 없는 아이콘·로고 SVG (assets.md)
└─ src/
   ├─ proxy.ts                    # (구 middleware) '/' → /home 리다이렉트만. 인증은 아직 없다
   ├─ app/                        # Next 라우팅 + FSD app 레이어
   │  ├─ layout.tsx               # <html>, globals.css, Providers
   │  ├─ globals.css              # 디자인 토큰의 유일한 정의처
   │  ├─ error.tsx  global-error.tsx  not-found.tsx
   │  ├─ icon.png  apple-icon.png # 파비콘·앱 아이콘 (Next 파일 규칙)
   │  ├─ _providers/              # providers.tsx: QueryClient, nuqs, next-themes, Tooltip, Toaster
   │  └─ (app)/                   # 앱 화면
   │     ├─ layout.tsx            # 레일 + 본문 셸
   │     ├─ home/page.tsx
   │     └─ settings/page.tsx  settings/theme/page.tsx
   ├─ views/                      # FSD pages 레이어 (화면 조립, 라우트당 slice 하나)
   │  ├─ home/  settings/  not-found/  error/
   ├─ widgets/                    # 여러 화면이 쓰는 큰 블록
   │  ├─ nav-rail/
   ├─ features/                   # 사용자 행동 하나 = slice 하나
   │  ├─ theme-switch/
   ├─ entities/                   # 도메인 대상
   │  ├─ user/
   └─ shared/                     # slice 없음, segment만
      ├─ ui/         # shadcn 컴포넌트 (컴포넌트마다 폴더 하나)
      ├─ api/        # fetch 래퍼, QueryClient, 계약 읽기 (backend가 생기면 OpenAPI 생성물이 여기 들어온다)
      ├─ config/     # env, 라우트 경로, 보안 헤더
      ├─ constants/  # 바뀌지 않는 값 (constants.md)
      ├─ messages/   # 사용자에게 보이는 모든 문구 (constants.md §2)
      ├─ types/      # 레이어를 가로지르는 공통 타입
      ├─ lib/        # 외부 라이브러리 래퍼 (cn, motion, query key 헬퍼)
      ├─ utils/      # 외부 의존이 없는 순수 함수
      └─ test/       # 테스트 공용 (render 래퍼, msw handlers)
```

### 왜 이렇게 두나

- **라우팅은 `src/app`에 둔다.** Next는 `src/app`을 App Router로 인식한다. FSD의 app 레이어(Provider, 전역 스타일)도 같은 폴더에 둔다. Next 라우팅에 잡히지 않도록 비공개 폴더(`_providers`)를 쓴다.
- **FSD pages 레이어는 `views`로 부른다.** `src/pages`는 Next가 Pages Router로 인식하기 때문이다.
- **`src/app` 아래 라우트 파일은 re-export만 한다.** 로직, 컴포넌트, 문구를 두지 않는다.
  ```ts
  // src/app/(app)/chat/page.tsx
  export { HomePage as default, generateMetadata } from '@/views/home/index.server'
  ```

## 2. shared segment 경계

| segment | 넣는 것 | 넣지 않는 것 |
| --- | --- | --- |
| `config` | 환경에 따라 달라질 수 있는 값: env, 경로 맵, 기능 플래그, 보안 헤더 | 상수 |
| `constants` | 바뀌지 않는 값: 시간, 크기, 정규식, 저장소 키, 애셋 경로 | 문구 |
| `messages` | 사용자에게 보이는 문자열 | 코드에서만 쓰는 키 |
| `types` | 두 레이어 이상이 쓰는 타입 | API 타입 (`api/generated`에서 가져옴) |
| `api` | HTTP 클라이언트, QueryClient, 생성된 API 타입·zod | 기능별 조회 함수 (각 entity의 `api/`) |
| `lib` | 외부 라이브러리에 의존하는 헬퍼 | 순수 함수 |
| `utils` | 외부 의존이 없는 순수 함수 | 훅, 라이브러리 래퍼 |

- 하나의 slice에서만 쓰는 상수는 `<slice>/model/constants.ts`, 타입은 `model/types.ts`에 둔다.
- 다른 slice가 같은 값을 필요로 하게 되면 복사하지 말고 `shared`로 옮긴다.

## 3. slice 안의 segment

| segment | 내용 | 실행 환경 |
| --- | --- | --- |
| `ui/` | 컴포넌트 | 서버가 기본, 클라이언트는 첫 줄 `'use client'` |
| `model/` | zustand store, 폼 연결, 파생 로직, slice 전용 types·constants | 클라이언트·공용 |
| `api/` | `keys.ts`(query key), `queries.ts`(`queryOptions`), `*.server.ts`(서버 조회), mutation 훅 | 파일 단위로 나눔 |
| `lib/` | slice 전용 헬퍼 (필요할 때만) | |

## 4. 공개 API와 import

- slice마다 `index.ts`(클라이언트에서 써도 안전한 것)와 `index.server.ts`(서버 전용)를 둔다.
  - 둘 다 named re-export만 한다. `export *`는 쓰지 않는다.
- `shared/ui`는 shadcn이 만든 대로 컴포넌트 하나에 파일 하나(`shared/ui/button.tsx`)를 두고 그 파일을 직접 import한다. 묶음 index는 만들지 않는다.
- slice 밖에서는 공개 API로만 import한다.
  - (O) `@/entities/user`
  - (X) `@/entities/user/ui/avatar`
- slice 안에서는 상대 경로를 쓴다. 다른 segment로 가는 `../` 한 단계까지만 허용하고, `../../`부터는 금지한다(`no-restricted-imports`).
- import 방향은 `app → views → widgets → features → entities → shared`, 아래로만 흐른다.
  - 같은 레이어끼리 import하지 않는다.
  - 예외는 entities의 `@x` 표기 하나다.
- alias는 `@/*` → `src/*` 하나만 둔다.

## 5. 이름과 깊이

### 이름 짧게 쓰기 (원칙: 파일은 짧게, export는 분명하게)

경로가 이미 문맥을 말한다. `features/search/ui/` 안의 파일은 이미 "검색 기능의 화면"이다. 그래서 **파일 이름은 그 안에서의 역할만** 쓰고, **export 이름은 쓰는 곳에서 읽히도록** slice 이름을 붙인다.

| 대상 | 규칙 | 한도 | (O) | (X) |
| --- | --- | --- | --- | --- |
| slice 폴더 | kebab-case, 명사 또는 동사-명사 | 2단어 | `search`, `add-document` | `document-add-feature` |
| 파일 | 역할만. 레이어·slice·segment 이름 반복 금지 | 1~2단어 (접미사 제외) | `search/ui/dialog.tsx` | `search/ui/search-dialog.client.tsx` |
| 훅 파일 | `use-<역할>.ts` | 2단어 (use 포함) | `search/model/use-hotkey.ts` | `use-search-shortcut.ts` |
| 화면 파일 | views의 `ui/page.tsx` 하나 + 필요한 부품 | 1단어 | `views/chat/ui/page.tsx`, `thread.tsx` | `views/chat/ui/chat-page.tsx` |
| 컴포넌트·함수 export | `<slice><역할>`, 쓰는 곳에서 뜻이 통하게 | 2~3단어·24자 | `SearchDialog`, `useSearchHotkey` | `SearchDialogComponent` |
| 상수 | UPPER_SNAKE + 단위 | 3단어 | `STALE_TIME_MS` | `DEFAULT_QUERY_STALE_TIME_MS` |
| 타입 | PascalCase | 3단어 | `SessionUser` | `CurrentSessionUserData` |
| 문구 키 | 객체 경로 | 3단계 | `APP_MESSAGES.chat.pendingReply` | |

- **긴 낱말 대신 짧은 낱말을 쓴다.** `shortcut` → `hotkey`, `document-list` → `doc-list`(파일 안에서만), `component`·`container`·`wrapper`·`handler` 같은 꼬리말은 붙이지 않는다.
- **환경 표시**
  - 클라이언트 파일에는 접미사를 붙이지 않는다. 첫 줄의 `'use client'`가 경계 표시다.
  - 서버 전용 파일만 `.server.ts`를 붙이고 `import 'server-only'`를 쓴다. 드물고, 잘못 쓰면 위험하기 때문이다.
  - slice 공개 API는 `index.ts`(클라이언트에서 써도 안전)와 `index.server.ts`로 나눈다.
- **커질 때는 폴더를 깊게 파지 않는다.**
  - 한 기능의 부품이 늘어나면 같은 segment 안에 접두어를 공유하는 짧은 파일을 둔다: `dialog.tsx`, `dialog-item.tsx`, `dialog-empty.tsx`
  - segment 하나에 파일이 7개를 넘으면 slice를 나눈다: `features/search` → `features/search-chats`, `features/search-docs`
  - `ui/dialog/index.tsx`처럼 segment 아래에 폴더를 만들지 않는다(깊이 5가 되고 barrel이 생긴다).
- 약어는 `id`, `url`, `api`, `env`, `ui`, `doc`(파일 이름 안에서만)만 쓴다.
- 파일 이름은 `unicorn/filename-case`(kebab-case)로 강제한다. 단어 수는 자동 검사가 마땅치 않아 리뷰에서 확인한다.

| 위치 | 최대 깊이 |
| --- | --- |
| `src/` 아래 FSD 레이어 | 4: `layer/slice/segment/file` (shared는 `shared/segment/name/file`) |
| `src/app/` | 라우트 깊이만큼. 라우트 폴더 안에 하위 폴더를 따로 만들지 않음 |
| `public/assets/` | 3: `assets/<종류>/<영역>/file` (assets.md) |

- segment 아래에 하위 폴더를 만들지 않는다. 파일이 많아지면 slice를 나눈다.
- 코드: `max-depth` 3, `max-params` 3, `max-lines-per-function` 50, `max-lines` 300

## 6. next.config와 TypeScript

| 옵션 | 값 | 이유 |
| --- | --- | --- |
| `output` | `'standalone'` | Docker 운영 이미지 (deploy.md) |
| `typedRoutes` | `true` | `Link`와 `router.push`의 경로를 타입으로 검사 |
| `reactCompiler` | `true` | 자동 메모이제이션 |
| `rewrites` | `/api/:path*` → backend | data.md §2 |
| `headers()` | `shared/config/security-headers.ts` | security.md |
| `images.remotePatterns` | 필요할 때만 | assets.md |
| `cacheComponents` | 보류 | 데이터는 Query 캐시가 소유 |
| `experimental.*` | 쓰지 않음 | 안정판만 |

- tsconfig:
  - `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `verbatimModuleSyntax`, `useUnknownInCatchVariables`, `incremental`
  - `paths`는 `@/*` 하나만 둔다.
- `next build`는 lint를 하지 않는다. ESLint는 따로 실행한다.
- `pnpm typecheck`는 `next typegen`으로 `PageProps`·`LayoutProps` 전역 타입을 먼저 만든다. 그래서 깨끗한 checkout(CI)에서도 통과한다.

## 7. 작업별 파일 위치

| 작업 | 만들 파일 (순서대로) |
| --- | --- |
| 새 화면 | 1. `views/<name>/ui/<name>-page.tsx`(+test)<br>2. `views/<name>/index.server.ts`<br>3. `app/(app)/<route>/page.tsx` re-export<br>4. `shared/messages/<name>.ts`<br>5. `shared/config/routes.ts` |
| 새 사용자 행동 | 1. `features/<verb-noun>/api/use-<verb>.ts`<br>2. `features/<verb-noun>/ui/form.tsx`<br>3. `features/<verb-noun>/index.ts` |
| 새 도메인 데이터 | 1. backend에 API 추가<br>2. `pnpm gen:api`<br>3. `entities/<noun>/api/keys.ts`, `queries.ts`<br>4. `entities/<noun>/ui/`<br>5. `index.ts` |
| 새 공통 UI | `pnpm dlx shadcn add <comp>` (없을 때만) → `shared/ui/<comp>.tsx` 생성 |
| 새 토큰 | `app/globals.css`에만 |
| 새 문구 | `shared/messages/<영역>.ts`에만 |
| 새 이미지·아이콘 | `public/assets/...` + `shared/constants/assets.ts` (assets.md) |
| 새 env | `shared/config/env.ts` |

## 8. 지금 만들어 둔 slice

| 레이어 | slice | 역할 |
| --- | --- | --- |
| `views` | `login`, `home`, `chat`, `documents`, `document`, `settings`, `not-found`, `error` | 라우트별 화면 조립 |
| `widgets` | `nav-rail`, `side-panel`, `admin-suggestions`, `notice-bar`, `admin-notice`, `admin-stats`, `admin-jobs`, `admin-audit` | Codex 배치: 아이콘 레일(52px) + 탭별 목록 패널(288px), 관리 화면 의견 탭, 화면 맨 위 한 줄 공지(공지 방 실시간, 닫으면 이 기기에서 그 공지만 숨김), 관리 화면 공지 탭(띄우기·내리기), 관리 화면 통계 탭(첫 탭: 기간 요약 카드·일별 질문 막대와 표·많이 인용된 문서), 처리 작업 탭(답변·문서 큐 상태별 수, 실패 작업 다시 돌리기, 보는 동안 10초마다 다시 읽음), 감사 기록 탭(기간·대상으로 거른 h_audit 최신순) |
| `features` | `auth-login`, `send-message`, `add-document`, `search`, `theme-switch`, `send-suggestion`, `pick-period` | Outlook 로그인, 입력창, 문서 추가, 검색 팔레트(Ctrl K), 테마, 피드백 화면(/feedback)의 의견 보내기, 기간 고르기(자주 쓰는 범위·달력. 관리 채팅·통계·감사 기록 탭, 통계·감사는 92일까지) |
| `entities` | `session`, `user`, `chat`, `document`, `format`, `attachment`, `notice` | 한 줄 공지(지금 공지 조회·띄우기·내리기, `notice.changed`로 캐시만 고침), 세션 조회, 아바타, 채팅·답변 조회·변경·실시간 반영, 문서함 조회·변경·실시간 반영, 형식별 처리 정도(full·text·none)와 파일 크기 상한, 피드백 이미지(붙여 넣기·끌어 놓기·+ 로 최대 3장, 받자마자 올림)와 저장된 이미지 보기 |

- 레일 탭과 목록 패널
  - 채팅(`/chat`, `/chats/*`): 채팅 목록
    - 레일 이름은 `Chat`. 패널의 채팅·문서 탭은 `?tab=chats` / `?tab=documents`로 기록한다. 파라미터가 없거나 잘못되면 채팅 목록을 연다. 탭 변경은 다른 query string을 보존하며 뒤로·앞으로 가기로 복원된다.
    - 문서 탭의 공용·개인·사용자별 전체 눈 단추는 해당 칸의 프로젝트와 맨 위 폴더·문서를 함께 바꾼다. 접힌 프로젝트도 포함한다. 전체 목록 조회 중에는 중복 클릭을 막고, 실패하면 선택값을 바꾸지 않고 오류를 알린다.
  - 문서(`/documents/*`): 문서 목록
  - 설정: 패널 없음. 레일 아래쪽(계정 위)에 두고, 패널 접기 버튼은 설정 바로 위에 둔다
  - 검색: 레일 버튼이나 Ctrl K로 여는 팔레트
- 문서함(버킷·폴더·문서·쪽·조각)은 backend API를 `entities/document/api`의 Query로 읽는다. 진행률·바뀐 항목은 실시간 이벤트로 캐시만 고친다(`model/events.ts`).
- 채팅·답변도 backend API를 `entities/chat/api`의 Query로 읽는다. 답변 단계·토큰·완료는 채팅 방 실시간 이벤트로 캐시만 고친다(`model/events.ts`).

## 9. 로컬 실행

```bash
pnpm install
cp .env.example .env.local      # 값은 아래 표 참고
pnpm dev                        # http://localhost:3000
```

| env | 기본값 | 뜻 |
| --- | --- | --- |
| `BACKEND_ORIGIN` | `http://localhost:4000` | Nest 주소. `/api/*` rewrite와 세션 조회에 쓴다 |
| `DEV_SESSION_PREVIEW` | `false` | **개발 서버에서만** 로그인 없이 `(app)` 화면을 본다. 운영 빌드에서는 값과 상관없이 꺼진다 |

- `src/app`의 `page.tsx`는 re-export만 한다. `layout.tsx`는 위젯을 배치만 하고 로직과 문구를 두지 않는다.
- `next dev`가 자동으로 만드는 `AGENTS.md`/`CLAUDE.md`는 `agentRules: false`로 껐다. 이 Next 버전의 문서는 `node_modules/next/dist/docs/`에 있다.
