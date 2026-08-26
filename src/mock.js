// API 키 없이 레이아웃/디자인을 확인하기 위한 오프라인 목업 데이터.
// summarize.js의 글자수 기준(80~95자, 카드 안에 절대 안 잘리게)에 맞춰 작성.
import { CATEGORIES } from './config.js';

const SAMPLES = {
  semiconductor: [
    {
      headline: '삼성전자, 3나노 파운드리 수율 개선 발표',
      whatHappened: '삼성전자가 2나노 이하 공정 수율을 60%대로 끌어올렸다고 밝혔다. 지난해 20%대보다 크게 개선된 수치다.',
      whyMatters: 'TSMC와의 격차를 줄이는 신호로, 하반기 파운드리 사업부 채용 확대가 예상된다. 면접에서 공정 수율 이슈를 언급하면 좋다.',
    },
    {
      headline: 'SK하이닉스, HBM4 샘플 출하 시작',
      whatHappened: 'SK하이닉스가 차세대 HBM4 메모리의 엔비디아向 샘플 출하를 시작했다. 처리 속도는 HBM3E 대비 40% 이상 빠르다.',
      whyMatters: 'AI 반도체 수요 확대로 메모리 3사 경쟁이 치열해질 전망이다. HBM 기술 트렌드는 반도체 직무 지원 시 차별화 포인트가 된다.',
    },
  ],
  battery: [
    {
      headline: 'LG에너지솔루션, 북미 공장 증설 발표',
      whatHappened: 'LG에너지솔루션이 미국 애리조나에 3조원 규모 배터리 공장 투자를 확정했다. 예상 고용 인원은 2000명이다.',
      whyMatters: 'IRA 보조금과 연계된 대규모 채용이 예상되며, 생산·품질관리 직무가 늘어날 가능성이 크다. 면접 단골 소재이기도 하다.',
    },
    {
      headline: '포스코퓨처엠, 리튬 가격 하락에 실적 둔화',
      whatHappened: '포스코퓨처엠이 리튬 가격 하락 여파로 2분기 영업이익이 전년 대비 35% 감소했다고 발표했다.',
      whyMatters: '원자재 가격에 실적이 직결되는 업황 사이클을 보여주는 사례다. 이 흐름을 이해하면 면접에서 산업 이해도를 어필할 수 있다.',
    },
  ],
  platform: [
    {
      headline: '네이버, 생성형 AI 검색 기능 정식 출시',
      whatHappened: '네이버가 하이퍼클로바X 기반 생성형 AI 검색을 전면 적용했다. 검색 체류 시간이 15% 늘었다고 밝혔다.',
      whyMatters: '검색 시장 점유율 방어 전략으로, AI 서비스 개발·기획 직군 채용이 확대될 가능성이 있다. AI 활용 경험을 강조할 만하다.',
    },
    {
      headline: '카카오, 조직 개편 단행',
      whatHappened: '카카오가 신사업 부문을 통합하고 인력을 재배치했다. 계열사 5곳의 조직이 본사 산하로 흡수됐다.',
      whyMatters: '채용 규모와 직무 구성이 달라질 수 있어, 지원 전 해당 부서가 개편 대상인지 확인이 필요하다.',
    },
  ],
  finance: [
    {
      headline: '4대 금융지주, 2분기 역대 최대 실적',
      whatHappened: '4대 금융지주가 2분기 합산 순이익 5조원을 넘기며 역대 최대 실적을 기록했다.',
      whyMatters: '실적 호조는 하반기 채용 여력 확대와 직결된다. 은행권은 실적이 좋을 때 신입 공채를 늘리는 경향이 있다.',
    },
    {
      headline: '금융당국, 가계대출 규제 강화',
      whatHappened: '금융당국이 가계대출 총량 관리를 위해 DSR 규제 적용 대상을 확대한다고 발표했다.',
      whyMatters: '은행권 영업 전략이 자산관리 중심으로 옮겨가며 관련 부서 인력 수요가 달라질 수 있다.',
    },
  ],
  beauty: [
    {
      headline: '아모레퍼시픽, 북미 매출 첫 1조 돌파',
      whatHappened: '아모레퍼시픽 북미 법인이 상반기 매출 1조원을 처음 넘어섰다. 전년 대비 45% 늘었다.',
      whyMatters: '해외 사업 확대로 글로벌 마케팅·수출 직무 채용이 늘어날 가능성이 있다. 면접 소재로 자주 쓰인다.',
    },
    {
      headline: '올리브영, 오프라인 매장 추가 출점',
      whatHappened: '올리브영이 하반기 신규 매장 50곳을 추가로 오픈할 계획이라고 밝혔다.',
      whyMatters: '매장 확대는 유통·MD 직군 채용 확대의 신호로 해석된다.',
    },
  ],
  commerce: [
    {
      headline: '쿠팡, 물류센터 신규 투자 발표',
      whatHappened: '쿠팡이 지방 거점 물류센터 3곳을 새로 짓는다. 투자 규모는 8000억원이다.',
      whyMatters: '물류·오퍼레이션 직무의 대규모 채용이 예고된 셈이다. 지역별 채용 공고를 미리 확인해두면 좋다.',
    },
    {
      headline: '이마트, 실적 부진에 점포 구조조정',
      whatHappened: '이마트가 수익성이 낮은 오프라인 매장 10곳을 정리하는 구조조정 계획을 발표했다.',
      whyMatters: '온라인 강화가 함께 진행되는 만큼, 이커머스·물류 직무 채용은 오히려 늘어날 수 있다.',
    },
  ],
};

export function buildMockBrief(date) {
  return {
    date,
    generatedAt: new Date().toISOString(),
    offline: true,
    categories: CATEGORIES.map(({ id, label, hue, image }) => ({
      id,
      label,
      hue,
      image,
      items: (SAMPLES[id] ?? []).map((item) => ({
        ...item,
        link: 'https://news.naver.com',
        publishedAt: new Date().toISOString(),
      })),
    })),
  };
}
