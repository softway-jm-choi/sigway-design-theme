export const COMMON_MESSAGES = {
  brand: 'Sigway AI',
  brandTagline: '업무를 돕는 AI 어시스턴트',
  copyright: '© Sigway',
  cancel: '취소',
  // 목록 시간대 묶음 머리글 (shared/constants/time AGE_GROUPS)
  ageGroups: {
    today: '오늘',
    yesterday: '어제',
    week: '지난 7일',
    month: '지난 30일',
    older: '한 달 전',
  },
  notFound: {
    title: '페이지를 찾을 수 없습니다',
    description: '주소가 바뀌었거나 삭제된 페이지입니다.',
    action: '처음으로',
  },
  error: {
    title: '문제가 생겼습니다',
    description: '잠시 뒤 다시 시도해 주세요. 계속되면 관리자에게 알려 주세요.',
    action: '다시 시도',
  },
} as const
