import { Geist } from 'next/font/google'

// Pretendard는 next/font가 아니라 layout.tsx의 조각 CSS로 받는다 (docs/react.md B4 예외)

// 브랜드 표기용 서체. next/font가 빌드 때 받아 직접 서빙한다
export const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
  display: 'swap',
})
