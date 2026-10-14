# 애셋 규칙 (`public/assets`)

## 1. 폴더

```
public/assets/
├─ images/
│  ├─ common/      # 여러 화면이 쓰는 이미지 (빈 상태, 오류 일러스트)
│  └─ <화면>/       # 화면 하나에서만 쓰는 이미지 (views slice 이름과 같게: login/, home/)
└─ icons/
   ├─ brand/       # 로고, 워드마크
   └─ ui/          # lucide에 없는 UI 아이콘
```

- 깊이는 `assets/<종류>/<영역>/file`, 3단계까지다. 그 아래로 폴더를 만들지 않는다.
- 영역 폴더는 필요할 때 만든다. 빈 폴더를 미리 만들지 않는다.
- 파비콘과 앱 아이콘은 여기에 두지 않는다. Next 파일 규칙대로 `src/app/icon.png`, `src/app/apple-icon.png`, `src/app/opengraph-image.png`에 둔다.
- 컴포넌트가 import해서 쓰는 이미지도 `public/`에 둔다. `src/` 안에 이미지 파일을 두지 않는다.

## 2. 파일 이름

| 규칙 | 예 |
| --- | --- |
| kebab-case, 3단어 이하 | `empty-inbox.webp`, `logo-mark.svg` |
| 영역 이름을 반복하지 않음 | `images/login/hero.webp` (O), `images/login/login-hero.webp` (X) |
| 변형은 접미사로 | `logo-mark-dark.svg`, `hero@2x.webp`는 쓰지 않음 (next/image가 크기를 만듦) |
| 버전·날짜·`final`·`new`를 붙이지 않음 | 바꿀 때는 같은 이름으로 덮어쓰고 git이 이력을 가짐 |

## 3. 형식과 크기

| 종류 | 형식 | 상한 |
| --- | --- | --- |
| 사진, 일러스트 | `.webp` (투명이 필요 없으면 `.avif`도 가능) | 300KB, 긴 변 2560px |
| 아이콘, 로고 | `.svg` | 10KB |
| OG 이미지 | `src/app/opengraph-image.png` | 1200×630 |

- PNG, JPG 원본은 커밋하지 않는다. 변환한 결과물만 둔다.
- SVG 규칙:
  - SVGO로 최적화해서 넣는다.
  - `width`/`height` 속성은 지우고 `viewBox`만 남긴다.
  - 단색 아이콘은 `fill="currentColor"`로 만든다. 색은 Tailwind 토큰 클래스로 입힌다. SVG 안에 색을 박지 않는다.
  - `<script>`나 외부 참조가 있는 SVG는 넣지 않는다(security.md).

## 4. 쓰는 방법

- 경로 문자열은 코드에 직접 쓰지 않는다. `shared/constants/assets.ts`에서만 정의한다.
  ```ts
  export const IMAGES = { emptyInbox: '/assets/images/common/empty-inbox.webp' } as const
  export const ICONS = { logoMark: '/assets/icons/brand/logo-mark.svg' } as const
  ```
- 이미지는 `next/image`로만 그린다. `<img>`는 쓰지 않는다(`@next/next/no-img-element`).
  - `width`, `height`를 꼭 준다(레이아웃 이동 방지).
  - 첫 화면에 보이는 큰 이미지에만 `priority`를 준다.
- `alt` 문구는 `shared/messages`에서 가져온다. 장식용이면 `alt=""`로 둔다.
- 아이콘은 먼저 `lucide-react`에서 찾는다. lucide에 없을 때만 `icons/ui/`에 추가한다.
  - 같은 모양의 아이콘을 두 곳에 두지 않는다.
  - 자주 쓰는 SVG 아이콘은 `shared/ui/icon`이 감싸서 lucide와 같은 props(`size`, `className`)로 쓴다.
- 외부 이미지는 `next.config`의 `images.remotePatterns` 허용 목록에 있는 출처만 쓴다.

## 5. 정리

- 코드에서 더 이상 참조하지 않는 애셋은 발견 즉시 지운다.
- `shared/constants/assets.ts`에 없는 파일이 `public/assets`에 있으면, 쓰이지 않는 파일로 보고 지운다.
