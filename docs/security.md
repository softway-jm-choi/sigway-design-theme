# frontend 보안 규칙

근거: Next.js 인증·데이터 보안·CSP 가이드, Next.js와 Vercel 프로덕션 체크리스트. backend 쪽 규칙은 `backend/docs/security.md`에 있다.

보안 관련 값(쿠키 이름, 허용 출처, 헤더 값)도 상수와 설정으로 뺀다(constants.md).

## 1. 인증과 세션

| 번호 | 규칙 |
| --- | --- |
| A1 | 세션 쿠키는 backend만 발급한다. frontend는 쿠키를 만들지도, 해석하지도 않는다 |
| A2 | `proxy.ts`는 쿠키가 있는지만 본다. 인증 수단이 아니다 |
| A3 | 진짜 확인은 DAL(`getSession`, `server-only`)에서 한다. 레이아웃은 인증 게이트가 아니다 |
| A4 | 역할에 따라 보이는 UI는 서버에서 결정한다. 클라이언트에서 숨기기만 하는 것은 보안이 아니다 |
| A5 | 로그인 실패 문구는 하나만 쓴다(계정 존재 여부를 노출하지 않기 위해). backend도 같은 코드 하나만 돌려준다 |

## 2. 데이터 노출

| 번호 | 규칙 |
| --- | --- |
| X1 | 서버 컴포넌트가 클라이언트에 넘기는 props는 필요한 필드만 넘긴다. 엔티티 객체 전체를 넘기지 않는다 |
| X2 | 서버 전용 모듈(DAL, 비밀값을 읽는 모듈)은 `*.server.ts` + `import 'server-only'`로 표시한다 |
| X3 | `dangerouslySetInnerHTML`을 쓰지 않는다 |
| X4 | 리다이렉트 대상(`?next=`)은 `shared/config/routes.ts`의 내부 경로와 비교해 허용된 것만 쓴다(오픈 리다이렉트 방지) |
| X5 | 사용자 입력으로 URL을 만들 때는 `routes`·`endpoints` 헬퍼와 `encodeURIComponent`를 쓴다 |
| X6 | 화면에 backend 오류의 `message`, 스택, traceId 말고 다른 내부 정보를 보여주지 않는다. 문구는 `ERROR_MESSAGES`, 문의용으로는 traceId만 |

## 3. 브라우저 보호

| 번호 | 규칙 |
| --- | --- |
| H1 | 보안 헤더는 `next.config`의 `headers()`로 건다. 값은 `shared/config/security-headers.ts` 한 곳에 둔다: `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `frame-ancestors 'none'` |
| H2 | CSP는 nonce 없이 둔다. nonce를 쓰면 모든 페이지가 동적 렌더로 바뀐다. Next가 하이드레이션용 인라인 스크립트를 넣으므로 `script-src 'self' 'unsafe-inline'`이 필요하다. `'unsafe-eval'`은 개발 환경에서만 허용한다. 정적 렌더를 유지하면서 더 조이려면 `experimental.sri`가 안정화된 뒤 검토한다 |
| H3 | 상태를 바꾸는 요청은 GET으로 만들지 않는다 |
| H4 | 토큰이나 개인정보를 `localStorage`, `sessionStorage`에 두지 않는다 |
| H5 | 외부 링크는 공용 `ExternalLink` 컴포넌트 하나로만 만든다(`rel="noopener noreferrer"`) |
| H6 | 외부 이미지는 `images.remotePatterns` 허용 목록에 있는 것만 쓴다 |
| H7 | SVG 애셋에 `<script>`나 외부 참조가 없는지 확인하고 넣는다(assets.md) |
| H8 | API는 rewrite로 같은 출처에서 부른다. 그래서 브라우저 쪽 CORS 설정이 필요 없다 |

## 4. 비밀값과 환경 변수

| 번호 | 규칙 |
| --- | --- |
| E1 | 비밀값에 `NEXT_PUBLIC_`을 붙이지 않는다. 이 접두사가 붙은 값은 빌드 때 번들에 그대로 들어간다 |
| E2 | env는 `shared/config/env.ts`(`@t3-oss/env-nextjs`)에서만 읽는다. 다른 파일에서 `process.env`를 쓰지 않는다 |
| E3 | 빌드할 때 env를 검증한다. 빠진 값이 있으면 빌드가 실패한다 |
| E4 | `.env`, `.env*.local`은 커밋하지 않는다. `.env.example`(키만)과 `.env.test`(가짜 값)만 커밋한다 |
| E5 | 서버에서 Nest를 부를 때 세션 쿠키 하나만 골라 넘긴다. 들어온 헤더 전체를 넘기지 않는다 |

## 5. 의존성

| 번호 | 규칙 |
| --- | --- |
| D1 | lockfile을 커밋한다. CI에서는 `pnpm install --frozen-lockfile`로 설치한다 |
| D2 | `libraries.md`에 없는 패키지는 들이지 않는다 |
| D3 | 주 1회 `pnpm audit --prod`를 돌린다. Next.js 보안 릴리스는 바로 올린다(2026-09에 16.3.6과 16.3.8, 두 번 나왔다) |
| D4 | `experimental.*` 기능은 운영에 쓰지 않는다 |
| D5 | pnpm `onlyBuiltDependencies`로 설치 스크립트를 실행할 수 있는 패키지를 제한한다 |

## 6. 확인

| 항목 | 수단 |
| --- | --- |
| H1 헤더 | Playwright로 주요 페이지 응답 헤더 확인 (`@critical`) |
| A2·A3 리다이렉트 | Playwright: 쿠키 없이 `(app)` 경로 접근, 쿠키가 있는 상태로 `(auth)` 경로 접근 |
| X4 오픈 리다이렉트 | `?next=https://외부` 단위 테스트 |
| E2 | ESLint `no-restricted-properties` |
