// 카테고리 정의 — PRD "대상 카테고리 (6개)" 확정안
// hue: 좌우 peek·상하 카드전환 힌트에 쓰는 색상값 (카드 앞면은 image로 대체)
// image: Unsplash 무료 라이선스 사진, 카테고리당 고정 1장
export const CATEGORIES = [
  {
    id: 'semiconductor',
    label: '반도체/전자',
    hue: 250,
    image: 'https://images.unsplash.com/photo-1562408590-e32931084e23?w=920&q=85&auto=format&fit=crop',
    keywords: ['삼성전자 반도체', 'SK하이닉스', '파운드리', 'HBM 메모리', 'LG전자 실적'],
  },
  {
    id: 'battery',
    label: '2차전지/에너지',
    hue: 150,
    image: 'https://images.unsplash.com/photo-1592318348310-f31b61a931c8?w=920&q=85&auto=format&fit=crop',
    keywords: ['LG에너지솔루션', '삼성SDI', 'SK온 배터리', '이차전지 수주', '양극재 실적'],
  },
  {
    id: 'platform',
    label: 'IT/플랫폼',
    hue: 290,
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=920&q=85&auto=format&fit=crop',
    keywords: ['네이버 실적', '카카오 사업', '쿠팡 커머스', '토스 핀테크', '국내 AI 서비스 출시'],
  },
  {
    id: 'finance',
    label: '금융',
    hue: 200,
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=920&q=85&auto=format&fit=crop',
    keywords: ['금융지주 실적', '은행 순이익', '금융당국 규제', '증권사 실적', '보험사 실적'],
  },
  {
    id: 'beauty',
    label: '뷰티',
    hue: 350,
    image: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=920&q=85&auto=format&fit=crop',
    keywords: ['아모레퍼시픽', 'LG생활건강', '올리브영', 'K뷰티 수출', '화장품 실적'],
  },
  {
    id: 'commerce',
    label: '유통/커머스',
    hue: 60,
    image: 'https://images.unsplash.com/photo-1553413077-190dd305871c?w=920&q=85&auto=format&fit=crop',
    keywords: ['이마트 실적', '롯데쇼핑', '신세계 유통', '이커머스 거래액', '편의점 출점'],
  },
];

// 카테고리당 최종 노출 건수 — PRD 확정
export const ITEMS_PER_CATEGORY = 2;

// 카드 뒷면 "무슨 일"/"왜 중요한가" 문단 하나의 최대 글자 수.
// 프롬프트에도 같은 기준을 지시하지만, 모델이 안 지켜도 이 값으로 강제 절단한다.
// (화면에서는 CSS line-clamp로 한 번 더 물리적으로 제한 — 이중 안전장치)
// 실측 기준: 기본 카드 크기에서 5줄 클램프가 실제로 잘리기 시작하는 지점이 120자였다
// (118자=안 잘림, 120자=잘림). 문장 길이 편차를 감안해 여유를 두고 100자로 잡는다.
export const TEXT_MAX_CHARS = 100;

// 키워드당 네이버 API에서 가져올 기사 수 (선별 전 후보군)
export const ARTICLES_PER_KEYWORD = 15;

// 후보 기사를 몇 시간 전까지 인정할지
export const LOOKBACK_HOURS = 36;

// 핵심 변화 선정 기준 — PRD 확정 (가중치 순서대로)
export const SELECTION_CRITERIA = [
  { rank: 1, name: '주가/실적 영향', desc: '실적 발표, 주가 급변동, 수주·매출 규모 변화' },
  { rank: 2, name: '신제품/M&A', desc: '신제품·신기술 출시, 인수합병, 대규모 투자·증설' },
  { rank: 3, name: '정책 변화', desc: '정부 규제, 제도 개편, 보조금·세제 변화' },
];

export const SITE = {
  title: '오늘의 산업 브리핑',
  subtitle: '취업 준비를 위한 산업별 핵심 변화',
  maxWidth: 480,
};
