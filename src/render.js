// 확정된 디자인 시안(design/Main.dc.html, design/Card.dc.html)을 정적 HTML로 옮긴다.
// 레이아웃/인터랙션은 PRD 확정 사항이므로 임의로 바꾸지 않는다.
import { SITE } from './config.js';

/**
 * 하루치 브리핑 데이터를 완성된 HTML 문자열로 만든다.
 * @param {{date: string, categories: Array}} brief
 * @param {{archive?: Array<string>}} [context]
 */
export function renderPage(brief, context = {}) {
  const { date, categories } = brief;
  const filled = categories.filter((c) => c.items.length > 0);
  const slides = buildSlides(filled);

  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#eeeeef">
<meta name="description" content="${escapeAttr(SITE.subtitle)} — ${escapeAttr(date)}">
<title>${escapeHtml(SITE.title)} · ${escapeHtml(date)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap">
<style>${STYLES}</style>
</head>
<body>
<div class="stagebg">
<div class="frame">

  <header class="head">
    <p class="head-date">${escapeHtml(date)}</p>
    <h1 class="head-title">${escapeHtml(SITE.title)}</h1>
  </header>

  ${slides.length === 0 ? renderEmpty() : renderCarousel(slides)}

  <footer class="foot">
    <a class="foot-link" href="./archive.html">지난 브리핑 보기</a>
  </footer>

</div>
</div>
${slides.length === 0 ? '' : `<script>${SCRIPT}</script>`}
</body>
</html>
`;
}

// 카테고리 × 아이템을 카드 하나하나로 펼친다. 가로 이동은 카테고리, 세로 이동은 그 안의 아이템.
function buildSlides(categories) {
  return categories.map((category) => ({
    label: category.label,
    hue: category.hue,
    image: category.image,
    items: category.items,
  }));
}

function renderCarousel(slides) {
  const cards = slides
    .map((slide, ci) =>
      slide.items
        .map((item, ii) => renderCard(slide, item, ci, ii))
        .join('\n')
    )
    .join('\n');

  const catDots = slides
    .map((s, i) => `<span class="dot${i === 0 ? ' is-on' : ''}" data-catdot="${i}"></span>`)
    .join('');

  const data = slides.map((s) => ({ label: s.label, hue: s.hue, count: s.items.length }));

  return `
  <main class="stage" id="stage">
    <div class="peek peek-prev" id="peekPrev" aria-hidden="true"></div>
    <div class="peek peek-next" id="peekNext" aria-hidden="true"></div>

    <button class="nav nav-prev" id="navPrev" type="button" aria-label="이전 카테고리">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>
    </button>
    <button class="nav nav-next" id="navNext" type="button" aria-label="다음 카테고리">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>
    </button>

    <div class="deck" id="deck">
${cards}
    </div>

    <button class="vpeek" id="vpeek" type="button" aria-label="같은 카테고리의 다음 소식">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
    </button>
  </main>

  <p class="catlabel" id="catLabel" aria-live="polite">${escapeHtml(slides[0].label)}</p>

  <div class="dots" id="catDots" aria-hidden="true">${catDots}</div>
  <div class="dots dots-sm" id="cardDots" aria-hidden="true"></div>

  <script id="briefData" type="application/json">${JSON.stringify(data)}</script>`;
}

function renderCard(slide, item, ci, ii) {
  const dateText = item.publishedAt ? formatDate(item.publishedAt) : '';
  const hasLink = Boolean(item.link);

  return `      <article class="card${ci === 0 && ii === 0 ? ' is-active' : ''}" style="--hue:${slide.hue};--img:url('${escapeAttr(slide.image)}')" data-cat="${ci}" data-item="${ii}"${ci === 0 && ii === 0 ? '' : ' hidden'}>
        <div class="card-inner">
          <div class="face front">
            <span class="badge">${escapeHtml(slide.label)}</span>
            <div class="front-foot">
              <h2 class="headline">${escapeHtml(item.headline)}</h2>
              <p class="card-date">${escapeHtml(dateText)}</p>
            </div>
            <button class="flip flip-front" type="button" aria-expanded="false" aria-label="자세히 보기: ${escapeAttr(item.headline)}"></button>
          </div>
          <div class="face back">
            <button class="flip flip-back" type="button" aria-label="카드 닫기" tabindex="-1"></button>
            <div class="back-body">
              <span class="badge badge-sm">${escapeHtml(slide.label)}</span>
              <div class="block">
                <p class="lbl">무슨 일</p>
                <p class="txt">${escapeHtml(item.whatHappened)}</p>
              </div>
              <div class="block">
                <p class="lbl">왜 중요한가</p>
                <p class="txt">${escapeHtml(item.whyMatters)}</p>
              </div>
              ${hasLink
                ? `<a class="src" href="${escapeAttr(item.link)}" target="_blank" rel="noopener noreferrer" tabindex="-1">원문 보기 <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg></a>`
                : ''}
            </div>
          </div>
        </div>
      </article>`;
}

function renderEmpty() {
  return `
  <main class="stage stage-empty">
    <p class="empty">오늘은 정리된 소식이 없습니다.</p>
  </main>`;
}

/**
 * 지난 브리핑 목록 페이지.
 * @param {Array<string>} dates 최신순 날짜 배열
 */
export function renderArchive(dates) {
  const rows = dates
    .map((d) => `      <li><a href="./${escapeAttr(d)}.html"><span>${escapeHtml(d)}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg></a></li>`)
    .join('\n');

  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light">
<title>지난 브리핑 · ${escapeHtml(SITE.title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500&display=swap">
<style>${STYLES}${ARCHIVE_STYLES}</style>
</head>
<body>
<div class="stagebg">
<div class="frame frame-scroll">
  <header class="head">
    <p class="head-date">아카이브</p>
    <h1 class="head-title">지난 브리핑</h1>
  </header>
  <nav class="arc">
    <ul class="arc-list">
${rows || '      <li class="arc-empty">아직 저장된 브리핑이 없습니다.</li>'}
    </ul>
  </nav>
  <footer class="foot">
    <a class="foot-link" href="./index.html">오늘 브리핑으로</a>
  </footer>
</div>
</div>
</body>
</html>
`;
}

function formatDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const kst = new Date(d.getTime() + 9 * 60 * 60 * 1000);
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, '0');
  const day = String(kst.getUTCDate()).padStart(2, '0');
  return `${y}.${m}.${day}`;
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeAttr(value = '') {
  return escapeHtml(value).replace(/"/g, '&quot;');
}

const STYLES = `
*,*::before,*::after{box-sizing:border-box}
html,body{margin:0;padding:0}
:root{
  /* 카드 치수는 한 곳에서 관리한다. peek 위치가 여기서 파생된다. */
  --cw:300px;
  --ch:440px;
  --sliver:40px; /* scale(.92) 보정 전 값. 실제 노출은 약 28px */
}
body{
  font-family:'Noto Sans KR',system-ui,-apple-system,'Segoe UI',sans-serif;
  /* 다크모드는 검토 후 배제(아침 사용 + 텍스트 위주 콘텐츠는 라이트가 가독성 우위 — PRD 참고).
     애플(#f5f5f7)·스트라이프(#f6f9fc) 계열의 절제된 웜그레이로, 사진 카드가 도드라지게 한다. */
  background:oklch(0.965 0.002 95);
  color:oklch(0.18 0.01 264);
  -webkit-font-smoothing:antialiased;
  -webkit-tap-highlight-color:transparent;
}
.stagebg{display:flex;justify-content:center;min-height:100dvh;background:oklch(0.965 0.002 95)}
.frame{
  position:relative;display:flex;flex-direction:column;
  width:100%;max-width:${SITE.maxWidth}px;min-height:100dvh;
  background:oklch(1 0 0);
  box-shadow:0 1px 2px oklch(0.2 0.02 264 / .04), 0 12px 32px oklch(0.2 0.02 264 / .07);
  /* viewport-fit=cover 사용 시 노치·홈 인디케이터를 피한다. */
  padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
}
.frame-scroll{overflow:auto}

.head{flex:0 0 auto;padding:22px 20px 4px}
.head-date{margin:0 0 4px;font-size:12px;font-weight:500;color:oklch(0.55 0.01 264)}
.head-title{margin:0;font-size:19px;font-weight:500;color:oklch(0.18 0.01 264);text-wrap:pretty}

.stage{position:relative;flex:1 1 auto;overflow:hidden;touch-action:none;min-height:calc(var(--ch) + 80px)}
.stage-empty{display:flex;align-items:center;justify-content:center}
.empty{font-size:15px;color:oklch(0.5 0.01 264)}

/* 좌우 peek은 프레임 가장자리 기준으로 붙여 폭이 달라져도 노출량이 같도록 한다. */
.peek{
  position:absolute;top:50%;width:var(--cw);height:var(--ch);border-radius:24px;
  opacity:.5;pointer-events:none;
  transform:translateY(-50%) scale(.92);
  background:linear-gradient(160deg,oklch(0.7 0.11 var(--hue,250)),oklch(0.4 0.14 var(--hue,250)));
  transition:background .4s ease;
}
.peek-prev{right:calc(100% - var(--sliver))}
.peek-next{left:calc(100% - var(--sliver))}

.nav{
  position:absolute;top:50%;transform:translateY(-50%);z-index:4;
  display:grid;place-items:center;width:44px;height:44px;padding:0;
  border:0;border-radius:999px;cursor:pointer;
  background:oklch(1 0 0 / .82);color:oklch(0.3 0.01 264);
  box-shadow:0 1px 6px oklch(0 0 0 / .1);
  transition:background .2s ease,transform .2s ease;
}
.nav:hover{background:oklch(1 0 0 / .96)}
.nav:active{transform:translateY(-50%) scale(.94)}
.nav:focus-visible{outline:2px solid oklch(0.45 0.13 264);outline-offset:2px}
.nav svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.nav-prev{left:10px}
.nav-next{right:10px}

.deck{
  position:absolute;top:50%;left:50%;z-index:2;
  width:var(--cw);height:var(--ch);
  transform:translate(-50%,-50%);
}

.card{position:absolute;inset:0;-webkit-perspective:1200px;perspective:1200px}
.card[hidden]{display:none}
.card-inner{
  position:relative;width:100%;height:100%;
  -webkit-transform-style:preserve-3d;transform-style:preserve-3d;
  transition:-webkit-transform .55s cubic-bezier(.4,.1,.2,1),transform .55s cubic-bezier(.4,.1,.2,1);
}
.card.is-flipped .card-inner{-webkit-transform:rotateY(180deg);transform:rotateY(180deg)}

/* backface-visibility:hidden은 "보이지만" 않을 뿐 클릭은 여전히 받을 수 있어서,
   뒤로 돌아간 면은 명시적으로 클릭을 막아야 한다 — 안 그러면 뒤집힌 뒤에도
   앞면 요소(날짜 등)가 "원문 보기" 링크의 클릭을 가로채 버린다. */
.front{pointer-events:auto}
.back{pointer-events:none}
.card.is-flipped .front{pointer-events:none}
.card.is-flipped .back{pointer-events:auto}

.face{
  position:absolute;inset:0;border-radius:20px;overflow:hidden;
  -webkit-backface-visibility:hidden;backface-visibility:hidden;
  /* iOS 사파리는 backface-visibility만으로는 뒷면 숨김을 못 믿을 때가 있어서,
     회전이 끝난 뒤에는 visibility로 한 번 더 확실히 숨긴다(지연시간 = 회전 시간).
     보여야 할 면은 지연 없이 즉시 나타나야 하므로 기본값은 visible로 둔다. */
  visibility:visible;transition:visibility 0s linear 0s;
}
.card:not(.is-flipped) .back,
.card.is-flipped .front{
  visibility:hidden;transition-delay:.55s;
}
.front{
  display:flex;flex-direction:column;justify-content:space-between;
  background-image:var(--img);background-size:cover;background-position:center;background-color:oklch(0.4 0.14 var(--hue));
}
/* 사진 위에서 배지·헤드라인이 항상 읽히도록 위·아래를 함께 어둡게 깐다. */
.front::before{
  content:'';position:absolute;inset:0;
  background:linear-gradient(180deg,oklch(0.1 0.02 264 / .18) 0%,oklch(0.1 0.02 264 / .02) 35%,oklch(0.05 0.02 264 / .82) 100%);
}
.badge{
  position:relative;z-index:1;
  align-self:flex-start;margin:14px 0 0 14px;
  background:oklch(1 0 0 / .88);color:oklch(0.32 0.02 264);
  font-size:13px;font-weight:500;letter-spacing:.02em;
  padding:5px 12px;border-radius:999px;
}
.front-foot{
  position:relative;z-index:1;
  padding:16px 14px 18px;
}
.headline{
  margin:0 0 8px;font-size:19px;font-weight:500;line-height:1.4;color:oklch(0.99 0 0);
  text-shadow:0 1px 4px oklch(0 0 0 / .35);
  text-wrap:pretty;overflow-wrap:anywhere;
  display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;
}
.card-date{margin:0;font-size:13px;color:oklch(0.92 0.01 264 / .85)}

.back{
  -webkit-transform:rotateY(180deg);transform:rotateY(180deg);
  background:oklch(0.99 0.002 264);
  border:1px solid oklch(0.9 0.005 264);
}
.back-body{
  position:relative;z-index:1;pointer-events:none;
  display:flex;flex-direction:column;gap:10px;
  height:100%;padding:16px 14px;overflow-y:auto;overscroll-behavior:contain;
}
.badge-sm{
  margin:0;background:oklch(0.95 0.01 264);color:oklch(0.4 0.02 264);
  font-size:10px;padding:3px 9px;
}
.block{flex:0 0 auto}
.lbl{margin:0 0 5px;font-size:13px;font-weight:500;color:oklch(0.55 0.01 264)}
/* 본문이 아무리 길어도(모델이 글자수 지시를 어겨도) 카드 밖으로 넘치지 않도록 물리적으로 자른다. */
.txt{
  margin:0;font-size:15px;line-height:1.6;color:oklch(0.25 0.01 264);
  display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden;
  overflow-wrap:anywhere;
}
.src{
  margin-top:auto;align-self:flex-start;pointer-events:auto;
  display:inline-flex;align-items:center;gap:4px;
  font-size:14px;font-weight:500;text-decoration:none;
  color:oklch(0.45 0.13 var(--hue));
}
.src:hover{text-decoration:underline}
.src:focus-visible{outline:2px solid currentColor;outline-offset:3px;border-radius:4px}
.src svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}

.flip{position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;background:transparent;cursor:pointer}
.flip:focus-visible{outline:3px solid oklch(0.45 0.13 264);outline-offset:3px;border-radius:20px}

.vpeek{
  position:absolute;left:50%;top:calc(50% + var(--ch) / 2 - 8px);transform:translateX(-50%);z-index:1;
  display:flex;align-items:flex-start;justify-content:center;
  width:240px;height:26px;padding-top:3px;
  border:0;border-radius:14px 14px 0 0;cursor:pointer;opacity:.45;
  background:linear-gradient(160deg,oklch(0.7 0.11 var(--hue,250)),oklch(0.4 0.14 var(--hue,250)));
  transition:opacity .2s ease,background .4s ease;
}
.vpeek:hover{opacity:.6}
.vpeek:focus-visible{outline:2px solid oklch(0.45 0.13 264);outline-offset:2px}
/* 보이는 띠는 26px이지만 터치 영역은 44px까지 넓힌다. */
.vpeek::after{content:'';position:absolute;left:0;right:0;top:0;height:44px}
.vpeek.is-up::after{top:auto;bottom:0}
.vpeek[hidden]{display:none}
.vpeek.is-up{top:calc(50% - var(--ch) / 2 - 18px);align-items:flex-end;padding:0 0 3px;border-radius:0 0 14px 14px}
.vpeek svg{width:16px;height:16px;fill:none;stroke:#fff;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}

.catlabel{flex:0 0 auto;margin:0;padding:6px 0 2px;text-align:center;font-size:13px;font-weight:500;color:oklch(0.3 0.01 264)}
.dots{flex:0 0 auto;display:flex;justify-content:center;gap:6px;padding:8px 0}
.dots-sm{gap:5px;padding:0 0 18px}
.dot{width:6px;height:6px;border-radius:3px;background:oklch(0.8 0.005 264);transition:width .3s ease,background .3s ease}
.dot.is-on{width:16px;background:oklch(0.5 0.13 264)}

.foot{flex:0 0 auto;padding:0 0 22px;text-align:center}
.foot-link{font-size:13px;color:oklch(0.45 0.02 264);text-decoration:none;border-bottom:1px solid oklch(0.85 0.005 264);padding-bottom:2px}
.foot-link:hover{color:oklch(0.3 0.01 264)}
.foot-link:focus-visible{outline:2px solid oklch(0.45 0.13 264);outline-offset:3px;border-radius:2px}

/* 세로가 짧은 기기에서는 카드를 줄여 프레임 안에 그대로 담는다. */
@media (max-height:740px){
  :root{--cw:268px;--ch:392px}
  .headline{font-size:18px}
  .txt{-webkit-line-clamp:5}
}
@media (max-height:640px){
  :root{--cw:240px;--ch:348px}
  .headline{font-size:17px;-webkit-line-clamp:2}
  .txt{font-size:14px;-webkit-line-clamp:4}
}
@media (max-width:360px){
  :root{--sliver:28px}
  .nav-prev{left:4px}
  .nav-next{right:4px}
}
@media (prefers-reduced-motion:reduce){
  *{transition-duration:.01ms !important;animation-duration:.01ms !important}
}
`;

const ARCHIVE_STYLES = `
.arc{flex:1 1 auto;padding:12px 16px 24px}
.arc-list{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px}
.arc-list a{
  display:flex;align-items:center;justify-content:space-between;
  padding:14px 16px;border-radius:12px;text-decoration:none;
  background:oklch(1 0 0);border:1px solid oklch(0.92 0.004 264);
  font-size:15px;color:oklch(0.25 0.01 264);
}
.arc-list a:hover{border-color:oklch(0.8 0.02 264)}
.arc-list a:focus-visible{outline:2px solid oklch(0.45 0.13 264);outline-offset:2px}
.arc-list svg{width:16px;height:16px;fill:none;stroke:oklch(0.6 0.01 264);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.arc-empty{padding:20px;text-align:center;font-size:14px;color:oklch(0.55 0.01 264)}
`;

const SCRIPT = `
(function(){
  var data = JSON.parse(document.getElementById('briefData').textContent);
  var deck = document.getElementById('deck');
  var stage = document.getElementById('stage');
  var peekPrev = document.getElementById('peekPrev');
  var peekNext = document.getElementById('peekNext');
  var vpeek = document.getElementById('vpeek');
  var catLabel = document.getElementById('catLabel');
  var catDots = document.getElementById('catDots');
  var cardDots = document.getElementById('cardDots');
  var cards = Array.prototype.slice.call(deck.querySelectorAll('.card'));

  var cat = 0, item = 0, locked = false, unlockTimer = 0;
  var sx = 0, sy = 0, tracking = false, swiped = false;
  var SETTLE = 'transform .55s cubic-bezier(.22,1,.36,1), opacity .5s ease';

  function show(){
    cards.forEach(function(el){
      var on = +el.dataset.cat === cat && +el.dataset.item === item;
      el.hidden = !on;
      el.classList.toggle('is-active', on);
      el.classList.remove('is-flipped');
      var back = el.querySelector('.flip-back');
      var src = el.querySelector('.src');
      if (back) back.tabIndex = -1;
      if (src) src.tabIndex = -1;
      var front = el.querySelector('.flip-front');
      if (front){
        front.tabIndex = on ? 0 : -1;
        front.setAttribute('aria-expanded', 'false');
      }
    });

    var n = data.length;
    peekPrev.style.setProperty('--hue', data[(cat - 1 + n) % n].hue);
    peekNext.style.setProperty('--hue', data[(cat + 1) % n].hue);
    vpeek.style.setProperty('--hue', data[cat].hue);
    catLabel.textContent = data[cat].label;

    Array.prototype.forEach.call(catDots.children, function(d, i){
      d.classList.toggle('is-on', i === cat);
    });

    var count = data[cat].count;
    cardDots.innerHTML = '';
    for (var i = 0; i < count; i++){
      var d = document.createElement('span');
      d.className = 'dot' + (i === item ? ' is-on' : '');
      cardDots.appendChild(d);
    }

    vpeek.hidden = count < 2;
    vpeek.classList.toggle('is-up', item > 0);
    vpeek.setAttribute('aria-label', item > 0 ? '이전 소식으로' : '같은 카테고리의 다음 소식');
  }

  // 백그라운드 탭에서는 requestAnimationFrame이 멈춘다.
  // rAF로 되돌리면 카드가 opacity:0 상태로 갇히므로, 강제 리플로우로 동기 처리한다.
  function slide(dx, dy){
    if (locked) return false;
    locked = true;

    deck.style.transition = 'none';
    deck.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(.92)';
    deck.style.opacity = '0';
    show();

    void deck.offsetWidth; // 위 상태를 확정시킨다

    deck.style.transition = SETTLE;
    deck.style.transform = 'translate(-50%,-50%) scale(1)';
    deck.style.opacity = '1';

    clearTimeout(unlockTimer);
    unlockTimer = setTimeout(unlock, 600);
    return true;
  }

  // 타이머가 지연돼도 전환이 끝나면 즉시 잠금을 푼다.
  function unlock(){
    clearTimeout(unlockTimer);
    locked = false;
    deck.style.opacity = '1';
    deck.style.transform = 'translate(-50%,-50%) scale(1)';
  }
  deck.addEventListener('transitionend', function(e){
    if (e.target === deck && e.propertyName === 'transform') unlock();
  });

  // 탭에 다시 돌아왔을 때 전환이 중간에 멈춰 있었다면 복구한다.
  document.addEventListener('visibilitychange', function(){
    if (!document.hidden) unlock();
  });

  function nextCat(){ if(locked) return; var n=data.length; cat=(cat+1)%n; item=0; slide(90,0); }
  function prevCat(){ if(locked) return; var n=data.length; cat=(cat-1+n)%n; item=0; slide(-90,0); }
  function toggleItem(){
    if (locked) return;
    var count = data[cat].count;
    if (count < 2) return;
    var down = item === 0;
    item = down ? 1 : 0;
    slide(0, down ? 90 : -90);
  }

  document.getElementById('navNext').addEventListener('click', nextCat);
  document.getElementById('navPrev').addEventListener('click', prevCat);
  vpeek.addEventListener('click', toggleItem);

  deck.addEventListener('click', function(e){
    // 스와이프 직후에도 click이 뒤따라 발생해 카드가 의도치 않게 뒤집히는 것을 막는다.
    if (swiped){ swiped = false; return; }
    var btn = e.target.closest('.flip');
    if (!btn) return;
    var card = btn.closest('.card');
    var flipped = card.classList.toggle('is-flipped');
    var front = card.querySelector('.flip-front');
    var back = card.querySelector('.flip-back');
    var src = card.querySelector('.src');
    front.setAttribute('aria-expanded', String(flipped));
    front.tabIndex = flipped ? -1 : 0;
    back.tabIndex = flipped ? 0 : -1;
    if (src) src.tabIndex = flipped ? 0 : -1;
    (flipped ? back : front).focus();
  });

  document.addEventListener('keydown', function(e){
    var t = e.target;
    // 링크나 아카이브 목록에 포커스가 있을 때는 브라우저 기본 동작을 막지 않는다.
    if (t && typeof t.closest === 'function' && t.closest('a')) return;
    if (e.key === 'ArrowRight'){ e.preventDefault(); nextCat(); }
    else if (e.key === 'ArrowLeft'){ e.preventDefault(); prevCat(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); toggleItem(); }
  });

  stage.addEventListener('pointerdown', function(e){
    if (e.target.closest('a')) return;
    sx = e.clientX; sy = e.clientY; tracking = true; swiped = false;
  });

  // pointerup은 window에서 받는다. stage 밖에서 손을 떼도 추적이 남지 않는다.
  // (setPointerCapture는 click의 타깃까지 바꿔 카드 뒤집기를 깨뜨리므로 쓰지 않는다.)
  window.addEventListener('pointerup', function(e){
    if (!tracking) return;
    tracking = false;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40){
      swiped = true;
      dx < 0 ? nextCat() : prevCat();
    } else if (Math.abs(dy) > 40){
      swiped = true;
      toggleItem();
    }
  });
  window.addEventListener('pointercancel', function(){ tracking = false; });

  show();
})();
`;
