# ai_sigway

frontend(Next.js)와 backend(NestJS)를 **따로 분리한** 프로젝트다. 둘은 폴더도, 패키지도, 설정도 공유하지 않는다. 지금은 폴더와 설계만 있고 코드는 없다.

## 루트 규칙

```
06_ai_sigway/
├─ AGENTS.md     # 루트에 두는 유일한 파일
├─ frontend/     # Next.js 16 · FSD · Tailwind v4 · shadcn/ui
└─ backend/      # NestJS 12 · zod · OpenAPI
```

- **루트에는 이 파일과 `frontend/`, `backend/` 말고 아무것도 추가하지 않는다.** README, 설정 파일, 공용 패키지, 스크립트 폴더, `.git` 모두 해당한다.
- 설정, 문서, 스크립트, 패키지 매니저 파일, git 저장소는 `frontend/`와 `backend/` 안에 각각 둔다.
- 두 프로젝트를 잇는 것은 **backend의 OpenAPI 문서 하나**뿐이다. frontend는 그 문서에서 타입과 zod 스키마를 생성해 쓴다(`frontend/docs/data.md` §1). 같은 스키마를 양쪽에서 손으로 두 번 만들지 않는다.

## 문서

| frontend/docs | 내용 |
| --- | --- |
| `structure.md` | 폴더, FSD 레이어, `src/app` 라우팅, 이름·깊이, next.config, 작업별 파일 위치 |
| `data.md` | OpenAPI 생성, Next↔Nest 2회 호출 금지, `(auth)`/`(app)` 인증 경계, 상태 도구, 화면에 보이는 것만 조회(F1~F9) |
| `react.md` | `'use client'` 경계, 서버 컴포넌트, 리렌더, 번들 규칙 |
| `constants.md` | 상수, 화면 문구(`shared/messages`), 타입, `any`·`unknown` 금지 |
| `style.md` | `globals.css` 토큰, shadcn/ui, 컴포넌트 재생성 금지, anime.js |
| `assets.md` | `public/assets/images`, `icons` 규칙 |
| `security.md` | frontend 보안 |
| `testing.md` | TDD, 테스트·빌드 최소화 |
| `deploy.md` | `dev`/`main` 브랜치·main 배포 규칙, CI/CD, 블루·그린 무중단 배포, .7 서버, ztc HAProxy |
| `libraries.md` / `sources.md` | 라이브러리 필수·조건부·금지 / 조사 출처 |

| backend/docs | 내용 |
| --- | --- |
| `structure.md` | 폴더(업계 표준 기능 모듈), 모듈 한 개의 모양, 폴더 경계·의존 방향, barrel 금지, 이름·깊이 |
| `typing.md` | Nest 구조 안에서 `any`·`unknown`이 생기는 지점과 막는 법, ESLint·tsconfig |
| `constants.md` | config와 constants 나누는 기준, types·utils·lib 위치 |
| `api.md` | `/api/v1/` 경로·동사 금지·query string, 목록 페이지(기본 20·최대 50), OpenAPI 계약, 검증, 오류 형식, 인증·인가 |
| `swagger.md` | Swagger(`/api/docs/v1`, 운영 닫힘), `@ApiResource`·`@ApiEndpoint`, 스키마 이름·설명 규칙, e2e로 강제 |
| `database.md` | DB 설계: `[r]_name`(m·t·r·h·c), 단일 책임·중복 금지, NULL 2개 상한, FK·인덱스, 조인 최소화, keyset 페이지, 필요한 행·컬럼만 읽기, 이력 영구 보관·운영 데이터 보관 한도, 무중단 마이그레이션 |
| `drizzle.md` | ORM(Drizzle 0.45, v1 RC 금지): 구조(repository에서만 쿼리), 테이블 추가 순서, 자주 쓰는 쿼리, 스키마·마이그레이션(배포 단계 1회, 넓히기만)·쿼리 규칙, 테스트 |
| `supabase.md` | GPU의 ai_sigway 전용 Supabase(DB·Storage·Studio): 위치, SSH 터널 접속, 비밀값, 백업·복구. llm의 `supabase_*_backend`는 별개라 건드리지 않음 |
| `versioning.md` | v1·v2 버전 관리: 언제 올리나, 폴더, 폐기 절차, Swagger |
| `rag.md` | 문서 RAG 처리: 형식별 추출 등급(A~E), 파이프라인, 처리 규칙, 도입 순서 |
| `memory.md` | 12K 토큰 예산(고정·질문·RAG·Memory·대화·출력), vLLM `/tokenize` 셈, TanStack AI Memory 어댑터(`t_memory`), `MEMORY_ENABLED` 켜기 |
| `redis.md` | Redis 클라이언트·키·TTL·직렬화·세션·요청 제한·금지 사항 |
| `security.md` | backend 보안 |
| `testing.md` | unit / integration / e2e 분리, Vitest projects, 최소 실행 |
| `deploy.md` | `dev`/`main` 규칙, CI/CD, GPU 서버 블루·그린 배포, 4000 접근 제한(.7만), TRUST_PROXY |
| `libraries.md` / `sources.md` | 라이브러리 / 조사 출처 |

## 실행

| 프로젝트 | 명령 | 주소 |
| --- | --- | --- |
| frontend | `cd frontend && pnpm dev` | http://localhost:3000 |
| backend | `cd backend && pnpm dev` | http://localhost:4000/api/health |

- **frontend dev 서버는 3000 하나만 띄운다.**
  - 확인용으로 워크트리 등에서 다른 포트(3100, 3101, 3210 등)에 `pnpm dev`/`next dev`를 켜지 않는다. 세션마다 띄우면 프론트가 여러 개 쌓인다.
  - 화면 확인은 테스트로 하거나, `dev`에 병합한 뒤 3000에 대고 한다(headless 캡처 등).
  - 다른 포트에 떠 있는 frontend를 발견하면 끈다. backend(4000)와 worker는 해당하지 않는다.
- Next.js 16 문서는 학습 데이터와 다르다. 코드를 쓰기 전에 `frontend/node_modules/next/dist/docs/`의 해당 가이드를 읽는다.
- git 저장소는 `frontend/`와 `backend/`에 각각 있다. 루트에는 없다.

## 작업 전에

1. 작업할 쪽(frontend 또는 backend)의 `docs/`에서 관련 문서를 읽는다.
2. 만들려는 것이 이미 있는지 찾는다(컴포넌트, 토큰, 상수, 문구, 스키마, 유틸). 있으면 재사용하거나 확장한다. **같은 일을 하는 파일을 새로 만들지 않는다.**
3. 테스트를 먼저 쓴다(TDD).

## 양쪽 공통 금지

- `any`, `unknown` 타입. 바깥에서 들어온 값은 zod로 파싱해서 타입을 얻는다.
- 매직 넘버, 하드코딩한 문자열 키·경로·시간·쿠키 이름·정규식. 모두 `constants`/`config`로 뺀다.
- 사용자에게 보이는 문구를 코드에 직접 쓰는 것. 문구는 frontend `shared/messages`에만 둔다. backend는 `errorCode`만 돌려준다.
- `enum`, `as` 단언(`as const` 제외), `!` 단언
- `../` 상위 상대 경로 import, `export *`
- 문서의 라이브러리 목록에 없는 패키지

## 이름과 깊이

- **파일은 짧게, export는 분명하게.** 경로(레이어·slice·segment)가 이미 말한 것을 파일 이름에서 반복하지 않는다. 파일은 역할만 1~2단어(`search/ui/dialog.tsx`), export는 `<slice><역할>`(`SearchDialog`)로 짓는다.
- 파일과 폴더는 kebab-case로 쓴다. 폴더는 2단어 이하로 짓는다. 클라이언트 파일에 `.client` 접미사를 붙이지 않는다(서버 전용만 `.server.ts`).
- 커지면 폴더를 깊게 파지 않고, 접두어를 공유하는 짧은 파일(`dialog-item.tsx`)을 두거나 slice를 나눈다.
- 함수는 동사로 시작하는 2~3단어로 짓는다.
- `src/` 아래 깊이는 최대 4단계다.
- 코드 중첩은 `max-depth` 3, `max-params` 3, 함수 50줄, 파일 300줄을 넘지 않는다.
- 세부 규칙은 각 `structure.md`에 있다.

## 브랜치와 워크트리 (최소화)

| 브랜치 | 뜻 | 들어가는 방법 |
| --- | --- | --- |
| `dev` | **기본 브랜치.** 작업은 모두 여기서 하고 여기로 모은다 | 직접 커밋하거나 작업 브랜치를 `--no-ff`로 병합 |
| `main` | **사용자에게 보이는 것.** push되면 바로 배포된다 | `dev → main` PR 병합으로만. 직접 커밋·push 금지 |

- **`main`에 함부로 배포하지 않는다.**
  - 에이전트는 사용자가 그 PR 병합을 명시적으로 요청했을 때만 `dev → main`을 병합한다.
  - 병합은 merge commit으로만 하고, `ci` 통과를 확인한 뒤에 한다.
  - `main`에 직접 push한 커밋은 `deploy.yml`의 `guard`가 배포를 거부한다.
- 운영 배포는 **무중단(블루·그린)**이어야 한다. 서버에서 컨테이너를 맨손으로 재시작하지 않는다. 전환과 되돌리기는 `blue-green.sh`로만 한다.
- CI/CD와 배포 서버는 각 `docs/deploy.md`에 있다. frontend는 .7 + ztc 연결, backend는 GPU(.150)이며 둘 다 같은 규칙(`dev`/`main`, guard, 블루·그린)을 쓴다.
- API를 바꾸면 backend를 먼저 배포한다. 옛 frontend가 새 backend와도 동작해야 한다(하위 호환).
- 작업 단위로 커밋한다.
- 워크트리는 병렬 작업을 격리해야 할 때만 만든다. `dev`에서 만들고 `dev`로 병합한다.
  - 작업 하나에 워크트리 하나만 쓴다.
  - 한 저장소에 동시에 최대 2개까지 둔다.
- 워크트리는 가볍게 유지한다.
  - pnpm 공유 스토어를 쓰므로 `pnpm install --offline`이면 충분하다. `node_modules`를 복사하지 않는다.
  - Windows에서 `node_modules`를 junction으로 연결했다면, `git worktree remove` **전에** `cmd /c rmdir`로 junction부터 끊는다. 그러지 않으면 원본까지 지워진다.
  - `.next`, `dist` 같은 빌드 결과물은 남기지 않는다.
- 끝나면 그 자리에서 정리한다.
  1. 워크트리에서 검증한다.
  2. `dev`에 병합(`--no-ff`)하고 푸시한다.
  3. `git worktree remove` → `git branch -d` → 원격 브랜치 삭제 순서로 지운다.
  4. `git worktree list`와 `git branch -a`로 남은 것이 없는지 확인한다.
- 다른 세션의 워크트리는 건드리지 않는다. 잠긴 것, 변경이 남은 것, 병합되지 않은 것이 해당한다.

## 1회성 스크립트

- 조사, 변환, 일회성 확인에 쓰는 스크립트는 **프로젝트 폴더 밖**에 만든다(OS 임시 폴더나 에이전트 작업용 tmp). 작업이 끝나면 지운다.
- 계속 쓸 스크립트만 `frontend/scripts/`나 `backend/scripts/`에 둔다. 그리고 그 프로젝트 `package.json`의 `scripts`에 등록한다.
- `package.json`에 등록되지 않은 스크립트, 쓰지 않는 목 데이터, 옛 파일, 주석 처리한 코드는 발견 즉시 **별도 커밋**으로 지운다.

## 테스트와 빌드 최소화

기본 명령은 좁게 돈다. 전체를 도는 것은 CI와 이름에 `:all`이 붙은 것뿐이다(backend unit 전체는 `test:unit`, CI용).

| 시점 | 실행 | 횟수 |
| --- | --- | --- |
| 작업 중 | `pnpm test:related <바꾼 파일>` | 필요할 때 |
| 실패를 고친 뒤 | 실패한 테스트 파일만: `vitest run <파일>` | 필요할 때 |
| 커밋 전 | 바꾼 프로젝트에서만: `pnpm typecheck && pnpm lint && pnpm test`(`--changed`) | 작업 단위당 1회 |
| repository·redis를 바꿈 (backend) | 위에 더해 `pnpm test:int` | 1회 |
| 병합 뒤 | 바꾼 프로젝트만 빌드 + E2E(frontend는 `@critical`만). CI에 맡겨도 된다 | 1회 |
| 배포 전 (backend) | `pnpm test:smoke` | 1회 |
| 릴리스 직전 | `pnpm test:all` + 전체 E2E + 전체 빌드 | 1회 |
| 문서만 바꿈 | 아무것도 실행하지 않음 | 0 |

- "확인차" 전체 테스트를 다시 돌리지 않는다.
- 같은 검사를 두 번 돌리지 않는다. 앞에서 typecheck·lint를 했으면 build에서 다시 하지 않는다.
- frontend만 바꿨으면 backend는 돌리지 않는다. 반대도 같다.
  - 예외는 backend API를 바꿨을 때다. 이때는 frontend에서 `pnpm gen:api`와 typecheck만 돌린다.
- 컨테이너를 쓰는 테스트(integration, e2e)는 커밋할 때마다 돌리지 않는다.
- 같은 내용을 unit·integration·e2e 여러 곳에서 반복해 테스트하지 않는다.

## 커밋

- 형식은 `✨Feat: Add the login form`(gitmoji + 대문자 Type + 영어 한 문장)이다.
- 작업 단위로 커밋한다.
- 레거시 정리는 `🔥Remove: …`로 따로 커밋한다.
