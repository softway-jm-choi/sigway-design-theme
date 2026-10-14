# 스타일 (Tailwind v4 · shadcn/ui · anime.js)

## 1. 토큰은 `src/app/globals.css` 한 곳에서만

```css
@import "tailwindcss";
@import "tw-animate-css";
@custom-variant dark (&:where(.dark, .dark *));

:root { --background: oklch(...); --primary: oklch(...); }   /* shadcn 원시 변수 */
.dark { --background: oklch(...); }

@theme inline {
  --color-*: initial;                    /* 기본 팔레트 제거 → bg-red-500 같은 클래스가 생기지 않음 */
  --color-background: var(--background);
  --color-primary: var(--primary);
  /* radius, font, shadow, z-index, breakpoint, 애니메이션 시간도 여기서만 */
}
```

- `tailwind.config.js`는 만들지 않는다. `components.json`의 `tailwind.config`는 빈 문자열로 둔다.
- 금지:
  - 임의값 `[...]`
  - `style={{}}`
  - `*.module.css`
  - `globals.css` 밖의 CSS 파일과 `@theme`
- 강제:
  - `eslint-plugin-better-tailwindcss`의 `no-unknown-classes`(토큰에 없는 클래스)와 `no-restricted-classes`(임의값)
  - `prettier-plugin-tailwindcss`(`tailwindStylesheet: ./src/app/globals.css`)

## 2. 컴포넌트를 다시 만들지 않는다

- 새로 만들기 전에 `shared/ui`와 해당 slice의 `ui/`를 먼저 찾는다.
- `shadcn add`는 컴포넌트마다 **한 번만** 실행한다. 이미 있는 컴포넌트에 `--overwrite`를 쓰지 않는다.
- 모양을 바꿀 때는 그 컴포넌트의 `cva` variant를 추가한다. 비슷한 컴포넌트를 새로 만들지 않는다.
- 도메인 컴포넌트(`entities/*/ui`, `features/*/ui`)는 `shared/ui`를 조합만 한다.
- `components.json`:
  ```json
  "aliases": { "components": "@/shared/ui", "ui": "@/shared/ui",
               "utils": "@/shared/lib/cn", "lib": "@/shared/lib", "hooks": "@/shared/lib" },
  "iconLibrary": "lucide"
  ```
- `style: new-york`로 설치했고 Radix(`radix-ui`) 기반이다. shadcn 새 기본값은 Base UI지만, 한 프로젝트 안에서 섞지 않기 위해 Radix 하나로 간다.

## 3. 애니메이션 (anime.js v4)

- 클라이언트 컴포넌트에서만 쓴다.
  - `createScope({ root })`로 묶는다.
  - `useEffect` 정리 함수에서 `scope.revert()`를 호출한다.
- 프리셋(duration, easing)은 `shared/lib/motion.ts` 한 곳에만 둔다. 값은 `globals.css` 토큰과 맞춘다.
- `prefers-reduced-motion`이 켜져 있으면 duration을 0으로 한다.
- 단순한 hover나 등장 효과는 CSS(`tw-animate-css`)로 처리한다. anime.js는 타임라인, stagger, SVG 연출에만 쓴다.
- anime.js를 쓰는 컴포넌트는 `next/dynamic`으로 불러온다.

## 4. 반응형 (휴대폰 · 태블릿 · PC)

- **화면 셸은 기준점 `md`(48rem) 하나로 나눈다.** JS에서 같은 기준이 필요하면 `COMPACT_MEDIA_QUERY`(`shared/constants/ui.ts`)를 쓴다.
  - `md` 미만이면 레일이 하단 탭바가 되고(`nav-rail`), 목록 패널은 본문 전체를 덮는 서랍이 된다(`side-panel`).
  - `md` 이상이면 지금 배치(레일 | 패널 | 본문)를 그대로 쓴다.
- **본문 안 배치는 화면 폭이 아니라 그 칸의 폭으로 나눈다(container query).** 같은 화면이라도 패널을 펴면 본문이 좁아지기 때문이다.
  - 감싸는 요소에 `@container`를 붙이고, 자식에서 `@max-4xl:`(56rem), `@max-3xl:`(48rem), `@max-2xl:`(42rem)처럼 쓴다.
  - 예: 문서 상세 3단 배치, 대화의 오른쪽 패널(좁으면 대화를 덮음), 관리 목록·상세, 설정 형식 표, 관리 접속 추가 표
- **배치는 CSS로 정한다.** 렌더 중에 `matchMedia`로 다른 컴포넌트를 그리지 않는다(서버 결과와 어긋남, react.md C13).
  - 동작만 JS로 바꾼다. 터치 판정은 이벤트·이펙트 안에서 `isTouchScreen()`(`shared/lib/touch.ts`)으로 한다.
- **터치 기기(`pointer-coarse:`)**
  - 누르는 영역은 `size-touch`·`min-h-touch`(44px)를 기준으로 키운다.
  - 모양을 바꾸면 안 되는 작은 컨트롤(스위치·칩·탭·글자 링크)은 `touch-hit`를 붙인다. 터치에서만 `::after`로 누르는 영역을 넓힌다.
  - 글자 입력칸은 16px 이상이다(`globals.css`가 강제한다. iOS 확대 방지).
  - 화면 키보드가 올라와 있을 때만 바꿀 것은 `typing:` variant를 쓴다(예: 하단 탭바 숨김).
- **화면 키보드**
  - 루트 `viewport`의 `interactiveWidget: 'resizes-content'`가 키보드만큼 화면 높이(`dvh`)를 줄인다. 셸은 `h-dvh`이고 문서 자체는 스크롤하지 않는다(`overscroll-behavior: none`).
  - 입력창(`send-message`)은 터치에서 Enter가 줄바꿈이고 보내기는 단추로 한다. 화면을 열기만 해서는 포커스하지 않는다(키보드가 대화를 가리지 않게).
  - 한글 조합 중 Enter(`isComposing`)는 확정으로 쓰지 않는다.
- 노치·홈 막대는 `pt-safe`·`pb-safe` 유틸로 피한다.
