// 파이프라인 진입점: 수집 → 선별·요약 → 저장 → 웹 생성 → 발송
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { collectAll } from './collect.js';
import { summarizeAll } from './summarize.js';
import { renderPage, renderArchive } from './render.js';
import { notifyAll } from './notify.js';
import { buildMockBrief } from './mock.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = path.join(ROOT, 'data');
const PUBLIC_DIR = path.join(ROOT, 'public');

const args = process.argv.slice(2);
const OFFLINE = args.includes('--offline');
const NO_NOTIFY = args.includes('--no-notify');

async function main() {
  loadEnv();

  const date = todayKST();
  console.log(`\n▶ ${date} 브리핑 생성 시작${OFFLINE ? ' (오프라인 목업)' : ''}\n`);

  const brief = OFFLINE ? buildMockBrief(date) : await buildBrief(date);

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    path.join(DATA_DIR, `${date}.json`),
    JSON.stringify(brief, null, 2),
    'utf8'
  );
  console.log(`\n✓ 아카이브 저장: data/${date}.json`);

  await writeSite(brief, date);
  console.log('✓ 웹 페이지 생성 완료');

  const total = brief.categories.reduce((n, c) => n + c.items.length, 0);
  if (total === 0) {
    console.warn('! 선별된 소식이 없어 발송하지 않습니다.');
    return;
  }

  if (NO_NOTIFY || OFFLINE) {
    console.log('· 발송 건너뜀');
  } else {
    console.log('\n▶ 발송');
    await notifyAll(brief);
  }

  console.log(`\n완료 — 총 ${total}건\n`);
}

async function buildBrief(date) {
  console.log('▶ 수집');
  const collected = await collectAll();

  console.log('\n▶ 선별 · 해석');
  const categories = await summarizeAll(collected);

  return { date, generatedAt: new Date().toISOString(), categories };
}

async function writeSite(brief, date) {
  await fs.mkdir(PUBLIC_DIR, { recursive: true });

  const dates = await archivedDates();
  if (!dates.includes(date)) dates.unshift(date);

  const page = renderPage(brief, { archive: dates });
  await fs.writeFile(path.join(PUBLIC_DIR, 'index.html'), page, 'utf8');
  await fs.writeFile(path.join(PUBLIC_DIR, `${date}.html`), page, 'utf8');

  // 과거분은 저장된 JSON에서 다시 만들어 둔다 (렌더링이 바뀌어도 전체가 최신 형태로 유지된다).
  for (const d of dates) {
    if (d === date) continue;
    try {
      const raw = await fs.readFile(path.join(DATA_DIR, `${d}.json`), 'utf8');
      const past = JSON.parse(raw);
      await fs.writeFile(path.join(PUBLIC_DIR, `${d}.html`), renderPage(past), 'utf8');
    } catch {
      // 손상된 아카이브 한 건 때문에 전체 빌드를 멈추지 않는다.
    }
  }

  await fs.writeFile(path.join(PUBLIC_DIR, 'archive.html'), renderArchive(dates), 'utf8');
}

async function archivedDates() {
  try {
    const files = await fs.readdir(DATA_DIR);
    return files
      .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
      .map((f) => f.replace('.json', ''))
      .sort()
      .reverse();
  } catch {
    return [];
  }
}

// GitHub Actions는 UTC로 도니 한국 날짜를 직접 계산한다.
function todayKST() {
  const kst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  return kst.toISOString().slice(0, 10);
}

// 로컬에서는 .env, Actions에서는 Secrets를 쓴다.
function loadEnv() {
  try {
    process.loadEnvFile(path.join(ROOT, '.env'));
  } catch {
    // .env가 없으면 환경변수를 그대로 사용
  }
}

main().catch((err) => {
  console.error(`\n✗ 실패: ${err.message}\n`);
  process.exitCode = 1;
});
