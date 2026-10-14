export const APP_MESSAGES = {
  rail: {
    label: '주 메뉴',
    home: '홈',
    settings: '설정',
    // 레일 맨 아래 아바타 (계정은 아직 없다): 누르면 계정 메뉴가 열린다
    account: '내 계정',
    userMenu: '계정 메뉴',
    // 왼쪽 목록 패널 접고 펴기 (Ctrl B)
    expand: '목록 펴기',
    collapse: '목록 접기',
    close: '닫기',
    // 좁은 화면 하단 탭바의 짧은 이름 (아이콘 아래에 보인다)
    tab: { home: '홈', list: '목록', settings: '설정' },
  },
  // 레일 맨 아래 계정 메뉴. 로그인이 아직 없어 손님으로 보인다
  guest: { name: '손님', hint: '로그인은 아직 없습니다' },
  // 왼쪽 목록 패널: 화면(홈·설정)마다 제목과 목록이 다르다
  panel: { empty: '여기에 목록이 들어갑니다.' },
  // 지난 시간 (1분 이상은 Intl.RelativeTimeFormat이 쓴다)
  time: { justNow: '방금 전' },
  copy: { copy: '복사', copied: '복사했습니다' },
  home: {
    metaTitle: '홈',
    tagline: '새 제품의 틀입니다. 기능은 여기에 하나씩 붙입니다.',
  },
  settings: {
    metaTitle: '설정',
    title: '설정',
    theme: '화면 테마',
    themeDescription: '밝기 모드를 고릅니다.',
    themeOptions: { light: '밝게', dark: '어둡게', system: '시스템 설정' },
    themePreview: '테마 미리보기',
  },
} as const
