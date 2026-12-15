import { initPage, ICON, esc, portrait, plural, money } from '../common.js';
import { FEST, DAYS, PEOPLE, SESSIONS, STAGES, TRACKS, personById, stageById, KIND_LABEL, toMin } from '../data.js';
import { PRICES } from '../pricing.js';
import '../css/home.css';

const main = document.getElementById('main');

const headliners = ['qoshqar', 'kozhakhmetova', 'lonn', 'akzhelken', 'bekmurat', 'qyzyltas', 'saryarka', 'mendes'].map((id) => personById[id]);
const firstSession = (pid) => SESSIONS.find((s) => s.people.includes(pid));

// Два первых разговора дня и два главных концерта — по порядку времени
const dayHighlights = (d) => {
  const day = SESSIONS.filter((s) => s.day === d);
  const talks = day.filter((s) => s.kind === 'talk' || s.kind === 'panel').sort((a, b) => toMin(a.start) - toMin(b.start)).slice(0, 2);
  const shows = day.filter((s) => s.stage === 'kokzhiek' && toMin(s.start) < 23 * 60).sort((a, b) => toMin(a.start) - toMin(b.start)).slice(-2);
  return [...talks, ...shows].sort((a, b) => toMin(a.start) - toMin(b.start));
};

main.innerHTML = `
<section class="hero">
  <canvas class="hero-canvas" aria-hidden="true"></canvas>
  <div class="wrap hero-in">
    <p class="eyebrow"><b>№ 01</b> Фестиваль идей, звука и ремёсел</p>
    <h1 class="hero-title" aria-label="DALA SIGNAL">
      <span class="ln ln1">DALA</span>
      <span class="ln ln2"><span class="sig">SIGNAL</span><span class="yr">’27</span></span>
    </h1>
    <div class="hero-foot">
      <dl class="hero-facts">
        <div><dt>Когда</dt><dd>18–20 июня 2027</dd></div>
        <div><dt>Где</dt><dd>Остров Жасыл, Астана</dd></div>
        <div class="cd" aria-live="off"><dt>До открытия</dt><dd id="countdown">—</dd></div>
      </dl>
      <div class="hero-cta">
        <a class="btn" href="./seats.html">${ICON.ticket} Выбрать места</a>
        <a class="btn ghost" href="./schedule.html">Программа ${ICON.arrow}</a>
      </div>
    </div>
  </div>
</section>

<div class="ticker" aria-hidden="true"><div class="ticker-in">
  ${[0, 1].map(() => `<span>${PEOPLE.map((p) => `${esc(p.name)} <i>✳</i>`).join(' ')}</span>`).join('')}
</div></div>

<section class="manifest wrap">
  <div class="manifest-nums reveal">
    <div><b>${DAYS.length}</b><span>${plural(DAYS.length, 'день', 'дня', 'дней')}</span></div>
    <div><b>${STAGES.length}</b><span>${plural(STAGES.length, 'сцена', 'сцены', 'сцен')}</span></div>
    <div><b>${PEOPLE.length}</b><span>${plural(PEOPLE.length, 'участник', 'участника', 'участников')}</span></div>
    <div><b>${SESSIONS.length}</b><span>${plural(SESSIONS.length, 'событие', 'события', 'событий')}</span></div>
  </div>
  <div class="manifest-text reveal">
    <p class="eyebrow">Зачем это всё</p>
    <p class="big">Степь кажется пустой, пока не начнёшь <em>слушать</em>. Мы собираем на одном острове людей, которые умеют слышать: <span class="u-ideas">учёных</span>, <span class="u-craft">мастеров</span> и <span class="u-sound">музыкантов</span>. Днём они рассказывают, как устроена большая земля, ночью — играют до рассвета.</p>
    <div class="legend">
      ${Object.entries(TRACKS).map(([k, t]) => `<span class="track" style="--tc:${t.color}">${t.name}</span>`).join('')}
    </div>
  </div>
</section>

<section class="days wrap" aria-labelledby="days-h">
  <div class="sec-head reveal">
    <p class="eyebrow"><b>02</b> Три дня — три стихии</p>
    <h2 id="days-h">Каждый день<br>со своей темой</h2>
  </div>
  <div class="days-grid">
    ${DAYS.map((d) => `
      <article class="day reveal" style="--d:${d.id}">
        <header>
          <span class="mono">${d.label}</span>
          <span class="mono muted">${d.themeRu}</span>
        </header>
        <h3 class="day-word">${d.theme}</h3>
        <p>${d.lede}</p>
        <ul>
          ${dayHighlights(d.id).map((s) => `<li><time>${s.start}</time><span>${esc(s.title)}<small>${stageById[s.stage].name} · ${KIND_LABEL[s.kind]}</small></span></li>`).join('')}
        </ul>
        <a class="day-link" href="./schedule.html?day=${d.id}">Вся программа дня ${ICON.arrow}</a>
      </article>`).join('')}
  </div>
</section>

<section class="heads wrap" aria-labelledby="heads-h">
  <div class="sec-head reveal">
    <p class="eyebrow"><b>03</b> Среди участников</p>
    <h2 id="heads-h">Кого слушать</h2>
    <a class="btn ghost small" href="./lineup.html">Все ${PEOPLE.length} ${plural(PEOPLE.length, 'участник', 'участника', 'участников')} ${ICON.arrow}</a>
  </div>
  <ol class="heads-list">
    ${headliners.map((p, i) => {
      const s = firstSession(p.id);
      return `<li class="reveal"><a href="./lineup.html?p=${p.id}" data-pid="${p.id}">
        <span class="hl-n mono">${String(i + 1).padStart(2, '0')}</span>
        <span class="hl-name">${esc(p.name)}</span>
        <span class="hl-tag"><span class="track" style="--tc:${TRACKS[p.track].color}">${esc(p.tag)}</span></span>
        <span class="hl-when mono">${DAYS[s.day - 1].short} · ${s.start} · ${stageById[s.stage].name}</span>
      </a></li>`;
    }).join('')}
  </ol>
  <div class="hl-float" aria-hidden="true"></div>
</section>

<section class="venue wrap" aria-labelledby="venue-h">
  <div class="venue-text reveal">
    <p class="eyebrow"><b>04</b> Площадка</p>
    <h2 id="venue-h">Остров,<br>четыре сцены<br>и один мост</h2>
    <p class="lede">Попасть на остров можно только пешком — по мосту от набережной. Внутри: крытый зал «Шаңырақ», большая сцена у воды, шатёр в ивняке и очаг, у которого готовят и играют до утра.</p>
    <ul class="venue-list">
      ${STAGES.map((s) => `<li><b>${s.name}</b><span>${s.kind}</span></li>`).join('')}
    </ul>
    <a class="btn" href="./map.html">${ICON.pin} Открыть карту</a>
  </div>
  <a class="venue-art reveal" href="./map.html" aria-label="Открыть интерактивную карту">
    <svg viewBox="0 0 600 520" aria-hidden="true">
      <defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0v7" stroke="#8ec5d6" stroke-opacity=".28" stroke-width="1"/></pattern></defs>
      <path d="M-20 60 C140 30 220 140 330 120 S520 40 640 90 L640 470 C520 420 430 500 300 470 S90 400 -20 450Z" fill="url(#hatch)"/>
      <path d="M70 160 C150 120 260 170 340 160 S500 130 540 190 C570 260 520 360 440 380 S250 400 170 370 S40 240 70 160Z" fill="#12151c" stroke="#ede4d3" stroke-opacity=".5" stroke-width="1.2"/>
      ${[0, 1, 2, 3].map((i) => `<path d="M${95 + i * 12} ${175 + i * 10} C170 ${140 + i * 10} 260 ${185 + i * 8} 340 ${176 + i * 8} S490 ${150 + i * 10} ${520 - i * 10} ${200 + i * 8}" fill="none" stroke="#ede4d3" stroke-opacity=".09"/>`).join('')}
      <path d="M300 470 L320 372" stroke="#ede4d3" stroke-width="6" stroke-opacity=".5"/>
      <g font-family="JetBrains Mono, monospace" font-size="12" fill="#ede4d3">
        <circle cx="410" cy="230" r="14" fill="#ff5b23"/><text x="432" y="234">Көкжиек</text>
        <rect x="190" y="200" width="44" height="34" fill="none" stroke="#8ec5d6" stroke-width="2"/><text x="190" y="190">Шаңырақ</text>
        <circle cx="200" cy="315" r="10" fill="none" stroke="#8ec5d6" stroke-width="2"/><text x="216" y="320">Тал</text>
        <circle cx="350" cy="320" r="9" fill="#d9c27a"/><text x="365" y="325">Ошақ</text>
        <text x="330" y="455" fill-opacity=".6">мост · вход</text>
      </g>
    </svg>
    <span class="venue-cta mono">Интерактивная карта ${ICON.arrow}</span>
  </a>
</section>

<section class="prices wrap" aria-labelledby="prices-h">
  <div class="sec-head reveal">
    <p class="eyebrow"><b>05</b> Билеты</p>
    <h2 id="prices-h">Место в зале<br>выбираете сами</h2>
    <p class="lede">Open-air сцены, шатёр и мастерские входят в любой билет. Места в зале «Шаңырақ» — с рассадкой: выбирайте ряд на схеме.</p>
  </div>
  <div class="price-grid">
    ${PRICES.zones.map((z, i) => `
      <a class="price reveal" href="./seats.html?zone=${z.id}" style="--zc:${z.color}">
        <span class="mono muted">Зона ${String(i + 1).padStart(2, '0')} · ряды ${z.rows[0]}–${z.rows[z.rows.length - 1]}</span>
        <h3>${z.name}</h3>
        <p>${z.note}</p>
        <div class="price-foot"><b>${money(z.price)}</b><span>за день</span></div>
      </a>`).join('')}
    <div class="price price-pass reveal">
      <span class="mono">Абонемент</span>
      <h3>Все три дня</h3>
      <p>Одно и то же место на все три вечера и скидка ${Math.round(PRICES.passDiscount * 100)}%.</p>
      <a class="btn" href="./seats.html?days=pass">Выбрать места ${ICON.arrow}</a>
    </div>
  </div>
</section>

<section class="faq wrap" aria-labelledby="faq-h">
  <div class="sec-head reveal"><p class="eyebrow"><b>06</b> Вопросы</p><h2 id="faq-h">Коротко о важном</h2></div>
  <div class="faq-list reveal">
    ${[
      ['Нужен ли билет на open-air сцену?', 'Да, любой билет фестиваля открывает вход на остров на свой день. Места с рассадкой есть только в зале «Шаңырақ», остальные площадки — свободный вход по билету.'],
      ['Где хранится мой билет?', 'В разделе «Мои билеты» этого браузера. На входе покажите QR-код с экрана или распечатайте билет. Можно скачать картинку.'],
      ['Можно ли вернуть билет?', 'Да, в «Моих билетах» у каждого билета есть кнопка «Вернуть». Место сразу освобождается на схеме зала.'],
      ['Можно ли с детьми?', 'Да. Детям до 12 лет — скидка 50% на место в зале, вход на open-air бесплатный со взрослым. Мастерские у очага рассчитаны на возраст от 8 лет.'],
      ['Что, если пойдёт дождь?', 'Лекции в зале и шатре идут по плану. Концерты на Көкжиек сдвигаются, следите за обновлениями в расписании.'],
    ].map(([q, a]) => `<details><summary>${q}<span aria-hidden="true">+</span></summary><p>${a}</p></details>`).join('')}
  </div>
</section>
`;

initPage('index.html');

// ─────────────  Обратный отсчёт  ─────────────
const cd = document.getElementById('countdown');
const target = new Date(FEST.start).getTime();
const tick = () => {
  let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
  if (s === 0) { cd.textContent = 'Фестиваль идёт!'; return; }
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600); s %= 3600;
  const m = Math.floor(s / 60); s %= 60;
  const p = (n) => String(n).padStart(2, '0');
  cd.innerHTML = `${d}<small> ${plural(d, 'день', 'дня', 'дней')}</small> ${p(h)}:${p(m)}:${p(s)}`;
};
tick();
setInterval(tick, 1000);

// ─────────────  Плавающий портрет у списка хедлайнеров  ─────────────
const float = document.querySelector('.hl-float');
const list = document.querySelector('.heads-list');
if (matchMedia('(hover: hover)').matches) {
  list.addEventListener('mouseover', (e) => {
    const a = e.target.closest('a[data-pid]');
    if (!a) return;
    float.innerHTML = portrait(personById[a.dataset.pid], 260);
    float.classList.add('on');
  });
  list.addEventListener('mouseleave', () => float.classList.remove('on'));
  list.addEventListener('mousemove', (e) => {
    const r = list.getBoundingClientRect();
    float.style.transform = `translate(${e.clientX - r.left + 28}px, ${e.clientY - r.top - 120}px) rotate(-3deg)`;
  });
}

// ─────────────  Степной горизонт на холсте  ─────────────
const cv = document.querySelector('.hero-canvas');
const ctx = cv.getContext('2d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let W = 0, H = 0, raf = 0, visible = true;
function size() {
  const w = cv.clientWidth, h = cv.clientHeight;
  if (w === W && h === H) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = cv.clientWidth; H = cv.clientHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function noise(x, z) {
  return Math.sin(x * 1.7 + z * 0.9) * 0.5 + Math.sin(x * 3.1 - z * 1.3) * 0.25 + Math.sin(x * 7.3 + z * 2.1) * 0.08;
}
function draw(t) {
  ctx.clearRect(0, 0, W, H);
  const horizon = H * 0.56;
  // Солнце-сигнал
  const sx = W * 0.72, sy = horizon - Math.min(W, H) * 0.06;
  const R = Math.min(W, H) * 0.13;
  const g = ctx.createRadialGradient(sx, sy, R * 0.2, sx, sy, R * 3.2);
  g.addColorStop(0, 'rgba(255,91,35,0.32)'); g.addColorStop(1, 'rgba(255,91,35,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ff5b23';
  ctx.beginPath(); ctx.arc(sx, sy, R, Math.PI, 0); ctx.fill();
  // Кольца сигнала
  for (let i = 1; i <= 4; i++) {
    const k = ((t / 4000 + i / 4) % 1);
    ctx.strokeStyle = `rgba(255,91,35,${0.35 * (1 - k)})`;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(sx, sy, R + k * R * 2.6, Math.PI, 0); ctx.stroke();
  }
  // Земля: линии в перспективе
  ctx.fillStyle = '#0c0e13';
  ctx.fillRect(0, horizon, W, H - horizon);
  const rows = 34;
  for (let i = 0; i < rows; i++) {
    const z = i / rows;
    const y = horizon + Math.pow(z, 2.1) * (H - horizon) * 1.05;
    const amp = 2 + z * z * 34;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 8) {
      const yy = y - Math.abs(noise(x / W * 6, i * 0.35 + t / 9000)) * amp;
      x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
    }
    ctx.strokeStyle = i === 0 ? 'rgba(237,228,211,0.9)' : `rgba(237,228,211,${0.08 + z * 0.3})`;
    ctx.lineWidth = i === 0 ? 1.2 : 1;
    ctx.stroke();
  }
}
function loop(t) { if (visible) draw(t); raf = requestAnimationFrame(loop); }
size();
// Холст очищается при смене размера — сразу перерисовываем
new ResizeObserver(() => { size(); draw(performance.now()); }).observe(cv);
if (reduce) draw(0); else raf = requestAnimationFrame(loop);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(cv);
