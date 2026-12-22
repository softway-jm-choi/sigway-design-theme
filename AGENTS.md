# Sigway 디자인 테마 프런트엔드

이 저장소는 Next.js 16, React 19, Tailwind CSS 4, shadcn/ui를 쓰는 앱 셸이다. 저장소 루트에서 명령을 실행한다. 제품에 가져와 쓸 때는 상위 프로젝트 지침에서 API 서버, 인증, 데이터 보존과 배포 대상을 확인한다. `docs/`에 남은 원본 서비스의 서버·배포 예시를 그대로 적용하지 않는다.

## 실행과 검증

- 첫 실행은 `pnpm install` 후 `pnpm dev`다. 개발 서버는 http://localhost:3080 하나만 쓴다. 기존 서버가 있으면 먼저 소유자와 프로젝트를 확인한다. 다른 프로젝트의 서버를 재시작하거나 종료하지 않는다.
- 코드 변경 전에 `node_modules/next/dist/docs/`에서 해당 버전의 가이드와 아래 관련 문서를 읽는다. 기존 컴포넌트·토큰·상수·문구·스키마·유틸을 먼저 찾아 재사용한다.
- 실패하는 테스트부터 쓴다. 작업 중에는 `pnpm test:related <바꾼 파일>`, 실패를 고친 뒤에는 `pnpm exec vitest run <테스트 파일>`로 좁혀 확인한다.
- 커밋 전 변경한 코드에는 `pnpm typecheck && pnpm lint && pnpm test`를 한 번 실행한다. `pnpm test`는 변경분을 검사한다. 문서만 바뀌면 앱 검사를 생략한다.
- 병합 뒤에는 빌드와 구성된 핵심 E2E만 확인한다. 릴리스 직전에는 `pnpm test:all`과 `pnpm build`, 구성된 전체 E2E를 확인한다. CI에서 같은 변경을 검사했다면 중복 실행하지 않는다.

## 코드 기준

| 작업 | 이 저장소의 기준 |
| --- | --- |
| FSD 계층, 경로, 파일 이름·깊이 | [structure](docs/structure.md) |
| API 계약, 중복 요청 방지, 상태 관리 | [data](docs/data.md) |
| 서버·클라이언트 경계, 리렌더링 | [react](docs/react.md) |
| 상수·화면 문구·타입 | [constants](docs/constants.md) |
| 디자인 토큰, shadcn/ui, 이미지 | [style](docs/style.md), [assets](docs/assets.md) |
| 보안, 테스트 범위 | [security](docs/security.md), [testing](docs/testing.md) |
| 허용 라이브러리와 근거 | [libraries](docs/libraries.md), [sources](docs/sources.md) |

- 외부 값은 zod로 파싱한다. API 계약이 있으면 제공된 OpenAPI에서 생성한 타입·스키마를 사용한다. 서버와 같은 스키마를 수동으로 중복 작성하지 않는다.
- 타입에 `any`, `unknown`, `enum`, `as const` 외의 `as` 단언과 `!` 단언을 쓰지 않는다. 상위 상대 경로 import, `export *`, 목록 밖 라이브러리도 금지한다.
- 화면 문구는 `src/shared/messages`, 숫자·키·경로·시간·쿠키 이름·정규식은 constants 또는 config에 둔다. 디자인 토큰은 `src/app/globals.css`에서 관리한다. shadcn/ui 컴포넌트를 다시 생성하지 않는다.
- `docs/structure.md` 5절에 따라 파일은 역할만, export는 slice와 역할을 담는다. 함수 이름은 동사로 시작한다. 코드 중첩과 매개변수는 각각 3개까지, 함수는 50줄, 파일은 300줄까지다.

## 작업 분리

- 작업 브랜치는 `dev`에서 분기해 `dev`로 병합한다. `main`에 직접 푸시하지 않는다. 운영 배포가 설정된 제품은 사용자가 해당 PR 병합을 명시적으로 요청한 경우에만 `dev → main` PR을 CI 통과 뒤 merge commit으로 병합한다.
- 작업별로 worktree를 분리한다. `node_modules`를 복사하거나 정션으로 공유하지 않는다. 병합한 자기 작업만 정리한다.
- 일회성 스크립트는 저장소 밖에 두고 재사용할 스크립트만 `scripts/`에 두어 `package.json`에 등록한다.
- 커밋은 작업 단위로 나눈다. `📝Docs: Clarify the theme setup`처럼 gitmoji, 대문자로 시작하는 유형, 영어 한 문장을 쓴다. 레거시 제거는 `🔥Remove`로 분리한다.
