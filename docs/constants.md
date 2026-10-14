# 상수·문구·타입 규칙

**사소한 값이라도 코드 본문에 직접 쓰지 않는다.** 숫자, 문자열 키, 경로, 시간, 상태 코드, 쿠키 이름, 정규식, 화면 문구, 타입 모양은 모두 이름을 붙여 정해진 위치에 둔다. 코드 본문에는 그 이름만 나온다.

## 1. 값의 위치

| 값의 종류 | 예 | 위치 |
| --- | --- | --- |
| 화면 문구 | 버튼명, 안내문, `401 Unauthorized` | `shared/messages/<영역>.ts` |
| 디자인 값 | 색, 간격, 반경, z-index, 애니메이션 시간 | `src/app/globals.css` 토큰 |
| 라우트 경로 | `/login`, `/chat` | `shared/config/routes.ts` |
| API 경로 | `/auth/me` | `shared/config/endpoints.ts` |
| env | API 주소, 기능 플래그 | `shared/config/env.ts` |
| 시간·크기 | `STALE_TIME_MS`, `PAGE_SIZE`, `DEBOUNCE_MS` | `shared/constants/<주제>.ts` |
| HTTP 상태·헤더 | `HTTP_STATUS.UNAUTHORIZED` | `shared/constants/http.ts` |
| 저장소 키 | 쿠키 이름, `localStorage` 키 | `shared/constants/storage.ts` |
| 정규식 | 전화번호, slug | `shared/constants/patterns.ts` |
| 애셋 경로 | 이미지, 아이콘 | `shared/constants/assets.ts` |
| 쿼리 key | `['user', 'me']` | `entities/<x>/api/keys.ts` |
| 오류 코드, 역할 같은 열거값 | `AUTH_UNAUTHORIZED` | `shared/api/generated` (backend에서 생성) |
| slice 전용 값 | 그 기능에서만 쓰는 상수 | `<slice>/model/constants.ts` |

### 예외 (그대로 써도 되는 값)

- 인덱스, 증감, 비교에 쓰는 `0`, `1`, `-1`
- `''`, `true`, `false`, `null`
- 테스트 파일 안의 입력값
- Tailwind 클래스 문자열
- import 경로

## 2. 문구 (`shared/messages`)

next-intl 같은 라이브러리는 쓰지 않는다. 한국어 하나만 쓰므로 타입 있는 상수로 충분하다. 런타임 비용도 없다.

```ts
// shared/messages/auth.ts
export const AUTH_MESSAGES = {
  login: { title: '로그인', submit: '로그인' },
} as const

// shared/messages/errors.ts — 생성된 ErrorCode 전부를 채워야 컴파일됨
export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  AUTH_UNAUTHORIZED: '로그인이 필요합니다.',
  AUTH_FORBIDDEN: '권한이 없습니다.',
}

// shared/messages/index.ts
export { AUTH_MESSAGES } from './auth'
export { ERROR_MESSAGES } from './errors'
```

- 파일은 영역별로 나눈다: `common.ts`, `auth.ts`, `errors.ts`, `validation.ts`, 화면별 파일
- 포함 대상: JSX 텍스트, `placeholder`, `aria-label`, `alt`, `title`, toast, metadata, 빈 상태·로딩·오류 문구, zod 검증 문구
- backend가 돌려준 `message`는 화면에 표시하지 않는다. `errorCode`로 `ERROR_MESSAGES`에서 찾는다.
- 값을 끼워 넣는 문구는 함수로 만든다: `greeting: (name: string) => \`${name}님 안녕하세요\``
- 다국어가 필요해지면, 이 객체 모양을 그대로 JSON으로 옮겨 next-intl로 바꾼다.

## 3. 상수 작성법

```ts
// shared/constants/time.ts
export const SECOND_MS = 1_000
export const MINUTE_MS = 60 * SECOND_MS

// shared/constants/query.ts
export const STALE_TIME_MS = MINUTE_MS
```

- 모두 `as const`로 선언해 리터럴 타입을 유지한다.
- 주제별로 파일을 나눈다. 파일 하나는 80줄 이하로 둔다.
- 이름에 단위를 붙인다: `_MS`, `_SEC`, `_KB`, `_PX`
- 관련된 값은 객체 하나로 묶는다(`HTTP_STATUS.*`).
- 계산된 값도 상수로 둔다.

## 4. 타입

### `any`, `unknown` 금지

- `any`와 `unknown`은 **코드에 쓰지 않는다.** 타입 주석, 제네릭 인자, `as` 단언 모두 해당한다.
- 바깥에서 들어온 값(응답 JSON, `localStorage`, `searchParams`, `postMessage`)은 zod 스키마로 파싱해서 타입을 얻는다. `JSON.parse` 결과는 바로 `schema.parse()`에 넘긴다.
- `catch (error)`의 error는 이름을 붙여 타입을 적지 않는다. `shared/lib/errors.ts`의 `toAppError(error)` 하나로 좁혀서 쓴다.
- 서드파티 타입이 `any`를 돌려주면 `shared/lib`의 래퍼에서 한 번만 좁히고, 밖으로는 구체 타입만 내보낸다.
- `as` 단언은 `as const` 말고는 쓰지 않는다. `!` 단언도 쓰지 않는다.

### 그 밖의 타입 규칙

| 규칙 | 예 |
| --- | --- |
| API 타입은 손으로 쓰지 않는다 | `shared/api/generated`의 타입 |
| 상수에서 유니온을 뽑는다 | `type Role = (typeof ROLES)[number]` |
| 인라인 객체 타입을 쓰지 않는다 | `(opts: { a: string })` (X) → `type FetchOpts` (O) |
| props 타입은 이름을 붙인다 | `type LoginFormProps = {…}` |
| 문자열 유니온을 시그니처에 직접 쓰지 않는다 | `variant: 'a' \| 'b'` (X) → `variant: ButtonVariant` (O) |
| `enum`을 쓰지 않는다 | `as const` 객체 + 파생 유니온 |
| `interface` 대신 `type`을 쓴다 | |

| 범위 | 위치 |
| --- | --- |
| 파일 하나 | 그 파일 맨 위 |
| slice 하나 | `<slice>/model/types.ts` |
| 두 레이어 이상 | `shared/types/<주제>.ts` |
| backend와 공통 | `shared/api/generated` |

## 5. 강제 (ESLint)

| 규칙 | 설정 |
| --- | --- |
| `any` 금지 | `@typescript-eslint/no-explicit-any: error`, `no-unsafe-*` 전체 error |
| `unknown` 금지 | `no-restricted-syntax`: `TSUnknownKeyword` |
| 단언 금지 | `@typescript-eslint/consistent-type-assertions: { assertionStyle: 'never' }` (`as const`는 허용됨), `no-non-null-assertion` |
| 매직 넘버 | `@typescript-eslint/no-magic-numbers` (`ignore: [0, 1, -1]`, 테스트 파일은 끔) |
| JSX 문구 | `no-restricted-syntax`: `JSXText[value=/\S/]`, 문자열 리터럴 `placeholder`·`aria-label`·`alt`·`title` |
| 문자열 리터럴 비교 | `no-restricted-syntax`: `===`/`!==` 피연산자가 문자열 리터럴인 경우 |
| 경로 리터럴 | `no-restricted-syntax`: `'/'`로 시작하는 문자열 (`routes`·`endpoints`·`assets` 파일 밖) |
| 인라인 객체 타입 | `no-restricted-syntax`: 파라미터의 `TSTypeLiteral` |
| `enum` | `no-restricted-syntax`: `TSEnumDeclaration` |
| `type` 우선 | `@typescript-eslint/consistent-type-definitions: ['error', 'type']` |
| 타입 import | `@typescript-eslint/consistent-type-imports` |
| `process.env` | `no-restricted-properties` (`shared/config/env.ts` 밖) |

- 값을 정의하는 파일(`constants/**`, `config/**`, `messages/**`)에서는 리터럴 규칙을 끈다.
- `shared/api/generated/**`는 검사하지 않는다.
- `unknown` 금지 규칙의 유일한 예외는 `shared/lib/errors.ts`다. `catch` 값을 좁히는 함수 하나만 이 파일에 둔다.
