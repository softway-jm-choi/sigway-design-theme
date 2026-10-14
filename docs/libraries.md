# frontend 라이브러리

버전은 2026-10-01에 `npm view`로 확인했다. 설치할 때 lockfile을 커밋한다.
**이 목록에 없는 라이브러리는 이 문서부터 고친 뒤에 들인다.** 같은 역할의 라이브러리를 둘 들이지 않는다.

규모 기준은 다음과 같다. 이 프로젝트는 **M**으로 잡았다.

| 규모 | 기준 |
| --- | --- |
| S | 화면 10개 이하 |
| M | 화면 10~40개, 폼과 실시간 갱신이 있음 |
| L | 그보다 큼 |

## 필수 (모든 규모)

| 분류 | 패키지 | 버전 | 용도 |
| --- | --- | --- | --- |
| 프레임워크 | `next`, `react`, `react-dom` | 16.3.8 / 19.3.0 | |
| 스타일 | `tailwindcss`, `@tailwindcss/postcss`, `postcss` | 4.3.3 | `globals.css` 하나 |
| UI | `shadcn` (CLI, devDependency), `radix-ui` | 4.21.0 / 1.6 | `shared/ui` 생성 (new-york 스타일 = Radix) |
| 글꼴 | `pretendard` | 1.3.9 | dynamic-subset CSS(`pretendardvariable-dynamic-subset.css`)를 루트 layout에서 가져와 글자 범위 조각만 받는다 (한글 가독성, 원본 2MB 한 파일은 쓰지 않음). 브랜드 표기만 Geist를 `next/font/google`(Next 내장, 패키지 추가 없음)로 빌드 때 받아 직접 서빙 |
| UI 보조 | `class-variance-authority`, `clsx`, `tailwind-merge`, `tw-animate-css` | 1.4.0 (tw-animate-css) | variant, `cn()`, CSS 애니메이션 |
| 아이콘 | `lucide-react` | 1.49.0 | 아이콘은 이것 하나 |
| 서버 상태 | `@tanstack/react-query` | 5.104.0 | 조회, 캐시, hydration |
| 스키마 | `zod` | 4.6.5 | 생성된 스키마 실행 |
| env | `@t3-oss/env-nextjs` | 0.13.11 | 빌드할 때 env 검증 |
| 알림 | `sonner` | 2.0.8 | 토스트 |
| 테마 | `next-themes` | 0.4.6 | 다크 모드 |

## M 규모라서 필수

| 패키지 | 버전 | 용도 |
| --- | --- | --- |
| `zustand` | 5.0.15 | 여러 컴포넌트가 같이 쓰는 클라이언트 상태 |
| `nuqs` | 2.10.1 | URL 상태 |
| `react-hook-form`, `@hookform/resolvers` | 7.89.0 / 5.9.1 | 폼 (생성된 zod 스키마 연결) |
| `animejs` | 4.5.0 | 타임라인, stagger, SVG 연출 |
| `cmdk` | 1.1 | 검색 팔레트 (shadcn `command`가 의존) |
| `orval` (devDependency) | 8.39.0 | backend OpenAPI에서 타입과 zod 생성 (`pnpm gen:api`) |
| `react-markdown`, `remark-gfm` | 10.1.0 / 4.0.1 | 답변 마크다운. 원시 HTML은 그리지 않는다(`skipHtml`, `rehype-raw` 금지), 주소는 기본 `urlTransform`이 거른다 |
| `remark-cjk-friendly` | 2.3.1 (2.3.2는 2026-09-30 배포라 보류) | 한국어 강조: 닫는 `**` 앞이 문장부호이고 뒤에 조사가 붙어도 굵게로 본다(CommonMark 규칙 보완). 안쪽 공백이 낀 `** 글**`은 `shared/lib/remark-loose-strong`이 맡는다 |
| `socket.io-client` | 4.8.4 | 답변 단계·토큰·문서 처리 진행 실시간 수신 (backend socket.io, 끊긴 뒤 lastSeq로 이어 받기) |
| `recharts`, `react-is` | 3.10.1 / 19.3.0 | 관리 통계 차트 (shadcn chart 방식). shadcn이 만든 `chart.tsx`는 `any`·단언이 많아 쓰지 않고, `shared/ui/chart.tsx`(틀 + 툴팁)만 타입을 지켜 둔다. 막대·영역 그라데이션은 EvilCharts 모양을 따른다. `react-is`는 recharts의 peer |

## 조건부 (필요해지면 들인다)

| 패키지 | 들이는 조건 |
| --- | --- |
| `date-fns` | 날짜 계산이 3곳 이상이 될 때. `Intl`로 충분하면 들이지 않는다 |
| `@tanstack/react-table` | 정렬·필터가 있는 표가 생길 때 |
| `@tanstack/react-virtual` | 목록이 수백 행을 넘을 때 |
| `next-intl` | 다국어가 필요해질 때. 그전까지는 `shared/messages` 상수로 충분하다 |
| `@next/bundle-analyzer` | 릴리스 전 번들 점검 |

## 개발·테스트

| 패키지 | 버전 | 비고 |
| --- | --- | --- |
| `typescript` | 6.x로 고정 | 7.0.2가 나왔지만 typescript-eslint 호환을 확인하지 못했다 |
| `vitest`, `@vitejs/plugin-react`, `jsdom` | 5.0.3 (vitest) | 경로 별칭은 Vite 내장 `resolve.tsconfigPaths` |
| `@testing-library/jest-dom` | | `toBeDisabled` 같은 DOM 단언 |
| `@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event` | | |
| `msw` | 3.0.1 | |
| `@playwright/test`, `@next/playwright` | 1.63.0 (playwright) | |
| `eslint`, `eslint-config-next`, `typescript-eslint` | 9.39 / 16.3.8 / 8.71 | ESLint 9로 고정: `eslint-config-next`에 들어 있는 `eslint-plugin-react` 7.37이 ESLint 10에서 실행되지 않는다 |
| `eslint-plugin-boundaries`, `steiger`, `@feature-sliced/steiger-plugin` | 보류 | FSD 경계 검사. slice가 늘어나면 들인다 |
| `eslint-plugin-better-tailwindcss` | 4.7.0 | 토큰에 없는 클래스 금지 |
| `eslint-plugin-unicorn` | 62 | 파일 이름 규칙 (63부터는 ESLint 10 필요) |
| `prettier`, `prettier-plugin-tailwindcss` | | |
| `babel-plugin-react-compiler` | | `reactCompiler: true`에 필요 |

## 쓰지 않는 것

| 쓰지 않음 | 대신 쓰는 것 | 이유 |
| --- | --- | --- |
| `motion`(framer-motion), GSAP | `animejs` + `tw-animate-css` | 애니메이션 도구는 하나만 |
| `swr`, `axios`, `ky`, `ofetch` | TanStack Query + `fetch` 래퍼 | 조회·HTTP 도구가 겹침 |
| Redux, Jotai, Recoil | zustand | 상태 도구가 겹침 |
| `tailwindcss-animate` | `tw-animate-css` | Tailwind v4에서 대체됨 |
| CSS 모듈, styled-components, emotion | Tailwind | 스타일 정의처는 하나 |
| `react-icons` 등 다른 아이콘 세트 | `lucide-react` | 아이콘 세트는 하나 |
| `openapi-typescript` | `orval` | orval이 타입과 zod를 함께 만든다 |
| `lodash` | 표준 JS | |
