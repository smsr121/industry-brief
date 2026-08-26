// 후보 기사 → "그날의 핵심 변화" 선별 + 해석 생성.
// PRD의 해석 계층: 단순 요약이 아니라 "무슨 일 + 왜 중요한가"를 만든다.
import { generateJSON } from './llm.js';
import { ITEMS_PER_CATEGORY, SELECTION_CRITERIA, TEXT_MAX_CHARS } from './config.js';

/**
 * 수집 결과를 카테고리별 핵심 변화 2건으로 정리한다.
 * @param {Array<{category: object, articles: Array}>} collected
 */
export async function summarizeAll(collected) {
  const output = [];

  for (const { category, articles } of collected) {
    if (articles.length === 0) {
      console.warn(`  ! ${category.label}: 후보 기사가 없어 건너뜁니다.`);
      output.push({ ...stripKeywords(category), items: [] });
      continue;
    }

    try {
      const items = await summarizeCategory(category, articles);
      console.log(`  · ${category.label}: ${items.length}건 선별`);
      output.push({ ...stripKeywords(category), items });
    } catch (err) {
      console.error(`  ! ${category.label} 요약 실패: ${err.message}`);
      output.push({ ...stripKeywords(category), items: [] });
    }
  }

  return output;
}

async function summarizeCategory(category, articles) {
  // 후보가 너무 많으면 프롬프트가 비대해지므로 최신순 상위만 넘긴다.
  const candidates = articles.slice(0, 25);
  const prompt = buildPrompt(category, candidates);
  const result = await generateJSON(prompt);

  const picked = Array.isArray(result?.items) ? result.items : [];
  return picked.slice(0, ITEMS_PER_CATEGORY).map((item) => {
    const source = candidates[item.sourceIndex] ?? {};
    return {
      headline: item.headline?.trim() || source.title || '',
      // 모델이 글자수 지시를 안 지켜도 화면이 넘치지 않도록 여기서 강제로 자른다.
      whatHappened: clampText(item.whatHappened?.trim(), TEXT_MAX_CHARS),
      whyMatters: clampText(item.whyMatters?.trim(), TEXT_MAX_CHARS),
      link: source.link || '',
      publishedAt: source.publishedAt || null,
    };
  }).filter((item) => item.headline && item.whatHappened && item.whyMatters);
}

// 문장 끝("다.")에서 자르는 걸 우선하고, 마땅한 지점이 없으면 말줄임표로 끊는다.
function clampText(text, max) {
  const trimmed = (text || '').trim();
  if (trimmed.length <= max) return trimmed;

  const cut = trimmed.slice(0, max);
  const lastSentenceEnd = cut.lastIndexOf('다.');
  if (lastSentenceEnd > max * 0.4) {
    return cut.slice(0, lastSentenceEnd + 2);
  }
  return `${cut.trimEnd()}…`;
}

function buildPrompt(category, candidates) {
  const criteria = SELECTION_CRITERIA
    .map((c) => `${c.rank}순위 — ${c.name}: ${c.desc}`)
    .join('\n');

  const list = candidates
    .map((a, i) => `[${i}] ${a.title}\n    ${a.summary}`)
    .join('\n');

  return `당신은 대기업 취업을 준비하는 취업준비생을 위해 산업 뉴스를 정리하는 애널리스트입니다.

## 카테고리
${category.label}

## 오늘의 후보 기사
${list}

## 할 일
위 후보 중 "${category.label}" 산업의 오늘자 핵심 변화 ${ITEMS_PER_CATEGORY}건을 골라 정리하세요.

### 선정 기준 (앞 순위일수록 중요)
${criteria}

### 선정 규칙
- 같은 사건을 다룬 기사가 여러 개면 하나만 고릅니다.
- 단순 시황 나열, 광고성 기사, 개인 투자 조언 기사는 제외합니다.
- 대기업 취업준비생이 자기소개서나 면접에서 활용할 수 있을 만한 사건을 우선합니다.

### 작성 규칙
- headline: 기사 제목을 취준생이 한눈에 이해할 수 있게 다듬은 한 문장 (40자 이내, 기업명 포함)
- whatHappened: 무슨 일이 있었는지 구체적으로 설명 (2~3문장, 80~95자 내외). 매출액·증감률·규모 등 **정확한 수치를 반드시 포함**하고, 그 일이 일어난 배경이나 맥락도 함께 설명합니다.
- whyMatters: 왜 중요한지 해석 (2~3문장, 80~95자 내외). 경쟁사·업계 구도에서 어떤 의미인지를 설명하고, **채용·자기소개서·면접 준비 관점에서 구체적으로 어떤 시사점이 있는지**를 반드시 포함합니다. 기사에 없는 사실을 지어내지 마세요.
- whatHappened와 whyMatters는 **반드시 100자를 넘기지 않습니다.** 화면 카드 한 칸에 잘리지 않고 들어가야 하는 하드 리밋입니다. 같은 내용을 다른 말로 반복해서 분량만 늘리지 말고, 짧고 정보 밀도 높은 문장으로 씁니다.
- 모든 문장은 한국어 평서문(~다)으로 씁니다.

## 출력 형식
아래 JSON 형식으로만 답하세요.
{
  "items": [
    {
      "sourceIndex": 0,
      "headline": "...",
      "whatHappened": "...",
      "whyMatters": "..."
    }
  ]
}`;
}

// 웹/아카이브에는 검색 키워드를 저장할 필요가 없다.
function stripKeywords({ id, label, hue, image }) {
  return { id, label, hue, image };
}
