// 네이버 뉴스 API로 카테고리별 후보 기사를 수집한다.
import { CATEGORIES, ARTICLES_PER_KEYWORD, LOOKBACK_HOURS } from './config.js';

const NAVER_ENDPOINT = 'https://openapi.naver.com/v1/search/news.json';

/**
 * 카테고리별 후보 기사 목록을 수집한다.
 * @returns {Promise<Array<{category: object, articles: Array}>>}
 */
export async function collectAll() {
  const clientId = process.env.NAVER_CLIENT_ID;
  const clientSecret = process.env.NAVER_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error('NAVER_CLIENT_ID / NAVER_CLIENT_SECRET이 설정되지 않았습니다.');
  }

  const cutoff = Date.now() - LOOKBACK_HOURS * 60 * 60 * 1000;
  const results = [];

  for (const category of CATEGORIES) {
    const seen = new Set();
    const articles = [];

    for (const keyword of category.keywords) {
      let items = [];
      try {
        items = await searchNews(keyword, clientId, clientSecret);
      } catch (err) {
        console.warn(`  ! "${keyword}" 검색 실패: ${err.message}`);
        continue;
      }

      for (const item of items) {
        const publishedAt = new Date(item.pubDate);
        if (Number.isNaN(publishedAt.getTime()) || publishedAt.getTime() < cutoff) continue;

        const title = cleanText(item.title);
        const key = normalizeKey(title);
        if (!title || seen.has(key)) continue;
        seen.add(key);

        articles.push({
          title,
          summary: cleanText(item.description),
          link: item.originallink || item.link,
          publishedAt: publishedAt.toISOString(),
          keyword,
        });
      }
    }

    articles.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    console.log(`  · ${category.label}: 후보 ${articles.length}건`);
    results.push({ category, articles });
  }

  return results;
}

async function searchNews(query, clientId, clientSecret) {
  const url = `${NAVER_ENDPOINT}?query=${encodeURIComponent(query)}&display=${ARTICLES_PER_KEYWORD}&sort=date`;
  const res = await fetch(url, {
    headers: {
      'X-Naver-Client-Id': clientId,
      'X-Naver-Client-Secret': clientSecret,
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`네이버 API ${res.status}: ${body.slice(0, 200)}`);
  }

  const data = await res.json();
  return data.items ?? [];
}

// 네이버 응답은 <b> 태그와 HTML 엔티티를 포함한다.
function cleanText(raw = '') {
  return raw
    .replace(/<[^>]*>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

// 같은 사건을 다룬 기사를 중복 제거하기 위한 키
function normalizeKey(title) {
  return title.replace(/[^가-힣a-zA-Z0-9]/g, '').slice(0, 20);
}
