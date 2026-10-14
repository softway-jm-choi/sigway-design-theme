# frontend 조사 출처 (2026-10-01)

## Next.js 16.3.8

- 프로젝트 구조, `src/app`, 라우트 그룹, 비공개 폴더: https://nextjs.org/docs/app/getting-started/project-structure
- proxy (구 middleware): https://nextjs.org/docs/app/getting-started/proxy
- 서버·클라이언트 컴포넌트: https://nextjs.org/docs/app/getting-started/server-and-client-components
- 캐싱: https://nextjs.org/docs/app/getting-started/caching
- 인증 (DAL, proxy는 낙관적 확인만): https://nextjs.org/docs/app/guides/authentication
- 데이터 보안: https://nextjs.org/docs/app/guides/data-security
- 환경 변수: https://nextjs.org/docs/app/guides/environment-variables
- 테스트 (Vitest는 async 서버 컴포넌트를 지원하지 않음): https://nextjs.org/docs/app/guides/testing/vitest
- 프로덕션 체크리스트: https://nextjs.org/docs/app/guides/production-checklist
- CSP: https://nextjs.org/docs/app/guides/content-security-policy
- 메타데이터 파일 (icon, opengraph-image): https://nextjs.org/docs/app/api-reference/file-conventions/metadata
- 이미지: https://nextjs.org/docs/app/api-reference/components/image
- React Compiler: https://nextjs.org/docs/app/api-reference/config/next-config-js/reactCompiler
- 16 / 16.3 변경점: https://nextjs.org/blog/next-16 , https://nextjs.org/blog/next-16-3

## Vercel

- React 모범 사례 (약 70개 규칙, 8개 분류): https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices
- 프로덕션 체크리스트: https://vercel.com/docs/production-checklist

## FSD v2.1

- 레이어: https://feature-sliced.design/docs/reference/layers
- slice와 segment: https://feature-sliced.design/docs/reference/slices-segments
- 공개 API: https://feature-sliced.design/docs/reference/public-api
- Next.js와 함께 쓰기: https://feature-sliced.design/docs/guides/tech/with-nextjs
- Steiger: https://github.com/feature-sliced/steiger
- eslint-plugin-boundaries: https://www.jsboundaries.dev/docs/quick-start/

## UI와 상태

- Tailwind v4 Next.js: https://tailwindcss.com/docs/installation/framework-guides/nextjs
- Tailwind `@theme`: https://tailwindcss.com/docs/theme
- shadcn Tailwind v4: https://ui.shadcn.com/docs/tailwind-v4
- shadcn components.json: https://ui.shadcn.com/docs/components-json
- shadcn Base UI 기본 전환: https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default
- TanStack Query 고급 SSR (중복 조회 방지): https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr
- Zustand Next.js: https://zustand.docs.pmnd.rs/learn/guides/nextjs
- anime.js React: https://animejs.com/documentation/getting-started/using-with-react
- better-tailwindcss: https://github.com/schoero/eslint-plugin-better-tailwindcss
- orval: https://orval.dev

## 설치할 때 다시 확인할 것

- ~~`eslint-config-next` 16.3.8이 ESLint 10과 맞는지~~ → 맞지 않음. ESLint 9로 고정 (libraries.md)
- FSD 린터(Steiger)가 pages 레이어 이름 `views`를 받아들이는지. 설정에서 레이어 이름을 바꿀 수 있는지
- shadcn `components.json`의 `style` 최신 값
- anime.js v4의 reduced motion API 이름
- orval 8이 zod 4와 Nest 12 OpenAPI(Standard Schema 변환)를 그대로 받는지
