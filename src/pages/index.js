import { initPage, ICON, esc, portrait, plural, money, theme, rng } from '../common.js';
import { FEST, DAYS, PEOPLE, SESSIONS, STAGES, TRACKS, personById, stageById, KIND_LABEL, toMin } from '../data.js';
import { PRICES } from '../pricing.js';
import { worldSvg } from '../venue.js';
import { concertSvg } from '../concert.js';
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

<section class="live wrap" aria-labelledby="live-h">
  <div class="sec-head reveal">
    <p class="eyebrow"><b>★</b> Каждый вечер с 17:00</p>
    <h2 id="live-h">А вечером —<br>концерты у воды</h2>
  </div>
  <div class="concert reveal" id="concert">
    ${concertSvg()}
    <div class="concert-cap">
      <span class="mono"><i class="rec"></i> Көкжиек · 21:45</span>
      <b>QOSHQAR, Ақ Желкен, Qyzyl Tas и ещё 13 артистов</b>
      <a class="btn small" href="./schedule.html?day=1&view=grid">Вечерняя программа ${ICON.arrow}</a>
    </div>
  </div>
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
    <svg class="venue-map" viewBox="160 110 1320 830" aria-hidden="true" focusable="false">${worldSvg({ labels: 'stages' })}</svg>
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

// ─────────────  Цифры «3 дня · 4 сцены…» отсчитываются при появлении  ─────────────
const nums = document.querySelector('.manifest-nums');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const bs = [...nums.querySelectorAll('b')];
  const goal = bs.map((b) => Number(b.textContent));
  bs.forEach((b) => { b.textContent = '0'; });
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 1400), ease = 1 - Math.pow(1 - k, 4);
      bs.forEach((b, i) => { b.textContent = Math.round(goal[i] * ease); });
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, { threshold: 0.4 }).observe(nums);
}

// ─────────────  Концерт оживает, только когда виден (экономим батарею)  ─────────────
const concert = document.getElementById('concert');
new IntersectionObserver(([e]) => concert.classList.toggle('playing', e.isIntersecting), { threshold: 0.15 }).observe(concert);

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
// Цвета горизонта для двух тем. «a» — начало (солнце на горизонте), «b» — закат (страница прокручена)
const PALETTE = {
  night: { skyA: ['#0c0e13', '#0c0e13'], skyB: ['#07080c', '#3a1410'], sunA: [255, 91, 35], sunB: [214, 40, 30], glow: 0.32, ground: '#0c0e13', line: '237,228,211', lineA: 0.08, stars: true },
  day: { skyA: ['#a7cde2', '#eadfbf'], skyB: ['#4f5f9c', '#f3a25a'], sunA: [246, 190, 40], sunB: [236, 98, 34], glow: 0.45, ground: '#efe3c4', line: '23,19,13', lineA: 0.1, stars: false },
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
// Звёзды: одни и те же точки при каждом кадре
const STARS = Array.from({ length: 90 }, (_, i) => { const r = rng(i * 7919 + 13); return [r(), r() * 0.9, 0.4 + r() * 1.2, r() * 6.28]; });
let prog = 0; // 0…1 — насколько прокручен первый экран

function draw(t) {
  ctx.clearRect(0, 0, W, H);
  const horizon = H * 0.56;
  const P = PALETTE[theme.get()];
  const k = prog;
  // Небо: при прокрутке темнеет к закату
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, rgb(mix(hex(P.skyA[0]), hex(P.skyB[0]), k)));
  sky.addColorStop(1, rgb(mix(hex(P.skyA[1]), hex(P.skyB[1]), k)));
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, horizon);
  // Звёзды проступают по мере заката (ночная тема)
  if (P.stars) {
    for (const [x, y, r, ph] of STARS) {
      const a = (0.12 + k * 0.75) * (0.6 + 0.4 * Math.sin(t / 900 + ph));
      ctx.fillStyle = `rgba(237,228,211,${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(x * W, y * horizon, r, 0, 6.28); ctx.fill();
    }
  }
  // Солнце: стоит на горизонте и садится за него при прокрутке
  const R = Math.min(W, H) * 0.13;
  const sun = mix(P.sunA, P.sunB, k);
  const sx = W * 0.72, sy = horizon - R * 0.32 + k * R * 1.5;
  const g = ctx.createRadialGradient(sx, horizon, R * 0.2, sx, horizon, R * (3.2 + k * 1.5));
  g.addColorStop(0, rgb(sun, P.glow * (1 - k * 0.3))); g.addColorStop(1, rgb(sun, 0));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, horizon);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, horizon); ctx.clip();
  ctx.fillStyle = rgb(sun);
  ctx.beginPath(); ctx.arc(sx, sy, R, 0, 6.28); ctx.fill();
  // Кольца сигнала
  for (let i = 1; i <= 4; i++) {
    const q = ((t / 4000 + i / 4) % 1);
    ctx.strokeStyle = rgb(sun, 0.4 * (1 - q) * (1 - k * 0.6));
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(sx, sy, R + q * R * 2.6, 0, 6.28); ctx.stroke();
  }
  ctx.restore();
  // Земля: линии в перспективе
  ctx.fillStyle = P.ground;
  ctx.fillRect(0, horizon, W, H - horizon);
  // Отблеск солнца на земле
  const refl = ctx.createRadialGradient(sx, horizon, 0, sx, horizon, R * 2.4);
  refl.addColorStop(0, rgb(sun, 0.22 * (1 - k))); refl.addColorStop(1, rgb(sun, 0));
  ctx.fillStyle = refl; ctx.fillRect(0, horizon, W, H - horizon);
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
    ctx.strokeStyle = i === 0 ? `rgba(${P.line},0.9)` : `rgba(${P.line},${P.lineA + z * 0.3})`;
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
window.addEventListener('dala:theme', () => draw(performance.now()));

// Прокрутка: солнце садится, надпись разъезжается (кроме режима «меньше движения»)
const hero = document.querySelector('.hero');
function onScroll() {
  if (reduce) return;
  prog = Math.min(1, Math.max(0, scrollY / (hero.offsetHeight * 0.85)));
  hero.style.setProperty('--p', prog.toFixed(3));
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
