# sigway-design-theme

Sigway 디자인 테마를 담은 **앱 셸 샘플**입니다. 새 제품을 시작할 때 이 저장소를 복사해 기능을 붙입니다.

- Next.js 16 · React 19 · Tailwind v4 · shadcn/ui · FSD 폴더 구조
- 디자인 토큰은 `src/app/globals.css` 한 곳에만 있습니다(라이트·다크)
- 들어 있는 화면: 레일(홈 · 목록 접기/펴기 · 설정 · 계정 메뉴) · 왼쪽 목록 패널(Ctrl B) · 홈 자리 페이지 · 설정의 화면 테마 탭 · 오류 · 404
- 백엔드와 인증은 없습니다. 기능 코드도 없습니다

## 실행

```bash
pnpm install
pnpm dev          # http://localhost:3080
pnpm typecheck && pnpm lint && pnpm test:all
```

## 규칙

코드를 바꾸기 전에 [프런트엔드 작업 지침](AGENTS.md)에서 작업에 맞는 문서를 찾습니다. 제품에 연결한 API 서버와 배포 대상은 해당 제품의 지침에서 확인합니다.

## 제품 이름 바꾸기

세 곳을 바꿉니다: `src/shared/messages/common.ts`의 `brand`, `package.json`의 `name`, `src/shared/constants/theme.ts`의 테마 쿠키 이름.
