import { initPage, ICON, esc, $, $$, toast } from '../common.js';
import { DAYS, STAGES, SESSIONS, TRACKS, KIND_LABEL, personById, stageById, sessionSpan, toMin } from '../data.js';
import '../css/map.css';

// ─────────────  Площадка: граф дорожек и точки  ─────────────
const NODES = {
  M: [780, 905], G: [780, 765], P: [780, 680], C: [800, 480], W: [560, 600], WW: [410, 470],
  NW: [560, 320], N: [800, 290], NE: [1040, 320], E: [1190, 470], SE: [1020, 625],
};
const EDGES = [['M', 'G'], ['G', 'P'], ['P', 'W'], ['P', 'SE'], ['P', 'C'], ['W', 'WW'], ['WW', 'NW'], ['NW', 'N'], ['N', 'NE'], ['NE', 'E'], ['E', 'SE'], ['W', 'C'], ['C', 'N'], ['C', 'SE'], ['NW', 'C']];

const LAYERS = {
  stage: { name: 'Сцены', color: '#ff5b23' },
  food: { name: 'Еда и вода', color: '#d9c27a' },
  service: { name: 'Сервис', color: '#8ec5d6' },
  transport: { name: 'Транспорт', color: '#ede4d3' },
};

const POINTS = [
  { id: 'shanyraq', layer: 'stage', x: 505, y: 330, node: 'NW', name: 'Шаңырақ', sub: 'Крытый зал, 324 места', glyph: 'Ш' },
  { id: 'kokzhiek', layer: 'stage', x: 1250, y: 520, node: 'E', name: 'Көкжиек', sub: 'Главная сцена у воды', glyph: 'К' },
  { id: 'tal', layer: 'stage', x: 330, y: 575, node: 'WW', name: 'Тал', sub: 'Шатёр в ивняке', glyph: 'Т' },
  { id: 'oshaq', layer: 'stage', x: 900, y: 575, node: 'C', name: 'Ошақ', sub: 'Мастерские у очага', glyph: 'О' },
  { id: 'bazaar', layer: 'food', x: 1060, y: 680, node: 'SE', name: 'Базар', sub: '14 фудкортов: степная кухня, вегетарианское, кофе', glyph: 'Б' },
  { id: 'samovar', layer: 'food', x: 640, y: 500, node: 'W', name: 'Самовар', sub: 'Чайная с баурсаками, работает до 02:00', glyph: 'Ч' },
  { id: 'water1', layer: 'food', x: 800, y: 410, node: 'C', name: 'Вода', sub: 'Бесплатный питьевой фонтан', glyph: '≈' },
  { id: 'water2', layer: 'food', x: 1130, y: 580, node: 'E', name: 'Вода', sub: 'Бесплатный питьевой фонтан', glyph: '≈' },
  { id: 'water3', layer: 'food', x: 420, y: 530, node: 'WW', name: 'Вода', sub: 'Бесплатный питьевой фонтан', glyph: '≈' },
  { id: 'info', layer: 'service', x: 845, y: 700, node: 'P', name: 'Инфоцентр', sub: 'Браслеты, камера хранения, зарядка телефонов, потерянные вещи', glyph: 'i' },
  { id: 'med', layer: 'service', x: 705, y: 705, node: 'P', name: 'Медпункт', sub: 'Круглосуточно, врач и скорая у моста', glyph: '+' },
  { id: 'wc1', layer: 'service', x: 610, y: 650, node: 'W', name: 'Туалеты', sub: 'Есть кабина для маломобильных гостей', glyph: 'WC' },
  { id: 'wc2', layer: 'service', x: 1110, y: 370, node: 'NE', name: 'Туалеты', sub: 'У северного луга', glyph: 'WC' },
  { id: 'wc3', layer: 'service', x: 460, y: 420, node: 'WW', name: 'Туалеты', sub: 'За залом Шаңырақ', glyph: 'WC' },
  { id: 'observ', layer: 'service', x: 800, y: 215, node: 'N', name: 'Обсерватория', sub: 'Телескопы и шезлонги. Тёмная зона: без фонариков', glyph: '✳' },
  { id: 'gate', layer: 'transport', x: 780, y: 775, node: 'G', name: 'Вход', sub: 'Проверка билетов и браслетов. Покажите QR-код', glyph: '→' },
  { id: 'bus', layer: 'transport', x: 1080, y: 930, node: 'M', name: 'Автобус', sub: 'Маршруты 12, 21, 40 — остановка «Жасыл»', glyph: 'A' },
  { id: 'parking', layer: 'transport', x: 470, y: 930, node: 'M', name: 'Парковка', sub: '400 мест, с 18:00 заполняется к 19:30', glyph: 'P' },
  { id: 'taxi', layer: 'transport', x: 930, y: 950, node: 'M', name: 'Такси', sub: 'Зона посадки, ночью — дежурный координатор', glyph: 'T' },
];
const P = Object.fromEntries(POINTS.map((p) => [p.id, p]));

// ─────────────  Разметка  ─────────────
const main = document.getElementById('main');
main.innerHTML = `
<h1 class="sr">Карта площадки</h1>
<section class="mapx">
  <aside class="m-panel" aria-label="Управление картой">
    <div class="m-sec m-title">
      <span class="num mono">04 / 06</span>
      <h2>Остров Жасыл</h2>
      <p class="muted">Вход один — по пешеходному мосту с набережной. Перетаскивайте карту, колесо или щипок — масштаб.</p>
    </div>
    <div class="m-sec">
      <div class="m-lbl mono"><span>Время на острове</span><output id="tOut"></output></div>
      <div class="m-days" role="group" aria-label="День">${DAYS.map((d) => `<button class="chip" data-day="${d.id}" aria-pressed="false">${d.short}</button>`).join('')}</div>
      <input type="range" id="tRange" min="600" max="1800" step="15" aria-label="Время">
      <div class="m-scale mono"><span>10:00</span><span>18:00</span><span>02:00</span><span>06:00</span></div>
    </div>
    <div class="m-sec" id="card" aria-live="polite"></div>
    <div class="m-sec">
      <div class="m-lbl mono"><span>Слои</span></div>
      <div class="m-layers">${Object.entries(LAYERS).map(([k, l]) => `<button class="chip" data-layer="${k}" aria-pressed="true" style="--dot:${l.color}"><span class="dot"></span>${l.name}</button>`).join('')}</div>
    </div>
    <div class="m-sec">
      <div class="m-lbl mono"><span>Все места</span></div>
      <ul class="m-list">${POINTS.filter((p, i, a) => a.findIndex((x) => x.name === p.name) === i).map((p) => `<li><button data-go="${p.id}"><i style="--c:${LAYERS[p.layer].color}">${p.glyph}</i><span>${p.name}</span><small class="mono" data-when="${p.id}"></small></button></li>`).join('')}</ul>
    </div>
  </aside>
  <div class="m-stage">
    <svg id="map" viewBox="0 0 1600 1000" role="application" aria-label="Карта острова. Перетаскивание — сдвиг, колесо — масштаб" tabindex="0">
      <defs>
        <pattern id="water" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-20)"><path d="M0 6h12" stroke="#8ec5d6" stroke-opacity=".16"/></pattern>
        <pattern id="meadow" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".9" fill="#d9c27a" fill-opacity=".22"/></pattern>
        <radialGradient id="glow"><stop offset="0" stop-color="#ff5b23" stop-opacity=".45"/><stop offset="1" stop-color="#ff5b23" stop-opacity="0"/></radialGradient>
      </defs>
      <g id="world">
        <rect x="-800" y="-600" width="3200" height="2200" fill="#0a0c10"/>
        <rect x="-800" y="-600" width="3200" height="2200" fill="url(#water)"/>
        <!-- Набережная -->
        <path d="M-800 860 C 200 830 600 880 1000 860 S 1900 830 2400 870 L2400 1600 L-800 1600Z" fill="#12151c" stroke="#ede4d3" stroke-opacity=".35"/>
        <path d="M-800 880 C 200 850 600 900 1000 880 S 1900 850 2400 890" fill="none" stroke="#ede4d3" stroke-opacity=".12" stroke-dasharray="2 6"/>
        <text x="160" y="985" class="m-water-lbl">НАБЕРЕЖНАЯ</text>
        <text x="1300" y="140" class="m-water-lbl">ЕСИЛЬ</text>
        <text x="230" y="250" class="m-water-lbl">ЕСИЛЬ</text>
        <!-- Остров -->
        <path id="island" d="M190 470 C 170 330 330 210 520 190 C 680 170 760 140 900 160 C 1100 185 1260 240 1360 360 C 1450 470 1420 610 1300 690 C 1180 770 1000 760 860 770 C 700 780 560 760 420 700 C 270 640 205 580 190 470Z" fill="#12151c" stroke="#ede4d3" stroke-opacity=".55" stroke-width="1.5"/>
        ${[1, 2, 3].map((i) => `<path d="M${190 + i * 22} 470 C ${170 + i * 22} ${330 + i * 14} ${330 + i * 6} ${210 + i * 20} 520 ${190 + i * 22} C 680 ${170 + i * 22} 760 ${140 + i * 24} 900 ${160 + i * 22} C 1100 ${185 + i * 22} ${1260 - i * 14} ${240 + i * 22} ${1360 - i * 22} ${360 + i * 12}" fill="none" stroke="#ede4d3" stroke-opacity=".06"/>`).join('')}
        <path d="M600 230 C 700 200 900 190 1020 230 C 1080 260 1060 300 980 300 C 860 300 700 300 620 290 C 560 280 560 245 600 230Z" fill="url(#meadow)"/>
        <ellipse cx="1110" cy="460" rx="120" ry="70" fill="url(#meadow)"/>
        <!-- Ивы и деревья -->
        <g class="trees">${trees()}</g>
        <!-- Мост -->
        <g class="bridge"><path d="M770 770 L770 870 M790 770 L790 870" stroke="#ede4d3" stroke-opacity=".7" stroke-width="2"/>${Array.from({ length: 9 }, (_, i) => `<path d="M770 ${780 + i * 11} h20" stroke="#ede4d3" stroke-opacity=".3"/>`).join('')}</g>
        <!-- Постройки сцен -->
        <g class="builds">
          <path d="M455 300 h100 v62 h-100z" fill="#0c0e13" stroke="#8ec5d6" stroke-width="2"/><circle cx="505" cy="331" r="20" fill="none" stroke="#8ec5d6" stroke-opacity=".6"/><path d="M485 331 h40 M505 311 v40 M491 317 l28 28 M519 317 l-28 28" stroke="#8ec5d6" stroke-opacity=".4"/>
          <path d="M1210 470 L1310 470 L1290 570 L1230 570Z" fill="#0c0e13" stroke="#ff5b23" stroke-width="2"/><path d="M1060 470 C 1100 520 1100 560 1070 610" fill="none" stroke="#ff5b23" stroke-opacity=".25" stroke-dasharray="4 6"/><ellipse cx="1150" cy="525" rx="70" ry="85" fill="#ff5b23" fill-opacity=".05"/>
          <circle cx="330" cy="575" r="38" fill="#0c0e13" stroke="#8ec5d6" stroke-width="2"/><path d="M330 537 L330 613 M292 575 L368 575" stroke="#8ec5d6" stroke-opacity=".35"/>
          <circle cx="900" cy="575" r="56" fill="url(#glow)"/><circle cx="900" cy="575" r="26" fill="#0c0e13" stroke="#d9c27a" stroke-width="2"/>
          <rect x="1000" y="650" width="120" height="58" fill="#0c0e13" stroke="#d9c27a" stroke-opacity=".7" stroke-dasharray="3 3"/>
        </g>
        <!-- Дорожки -->
        <g class="paths">${EDGES.map(([a, b]) => `<path d="M${NODES[a]} L${NODES[b]}"/>`).join('')}</g>
        <path id="route" class="route" d=""/>
        <!-- Точки -->
        <g id="pts">${POINTS.map((p) => `
          <g class="pt l-${p.layer}" data-id="${p.id}" style="--x:${p.x}px;--y:${p.y}px" tabindex="-1">
            ${p.layer === 'stage' ? '<circle class="pt-live" r="30"/>' : ''}
            <circle class="pt-dot" r="${p.layer === 'stage' ? 19 : 14}"/>
            <text class="pt-g" dy="${p.glyph.length > 1 ? 4 : 5}" font-size="${p.glyph.length > 1 ? 10 : 14}">${p.glyph}</text>
            ${p.layer === 'stage' || ['bazaar', 'observ', 'gate', 'samovar', 'info'].includes(p.id) ? `<text class="pt-l${p.layer === 'stage' ? ' big' : ''}" x="${p.layer === 'stage' ? 28 : 22}" dy="5">${p.name}</text>` : ''}
          </g>`).join('')}</g>
      </g>
    </svg>
    <div class="m-ctrl" role="group" aria-label="Масштаб">
      <button id="zin" aria-label="Приблизить">+</button>
      <button id="zout" aria-label="Отдалить">−</button>
      <button id="zfit" aria-label="Показать весь остров">⤢</button>
    </div>
    <div class="m-compass mono" aria-hidden="true">N ↑</div>
  </div>
</section>`;

function trees() {
  let seed = 7, out = '';
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const zones = [[300, 600, 110, 70], [620, 640, 60, 40], [1320, 420, 60, 120], [700, 360, 70, 40], [380, 340, 60, 50], [1000, 420, 40, 30]];
  for (const [cx, cy, rx, ry] of zones) for (let i = 0; i < 16; i++) {
    const a = r() * 6.28, d = Math.sqrt(r());
    out += `<circle cx="${(cx + Math.cos(a) * rx * d).toFixed(0)}" cy="${(cy + Math.sin(a) * ry * d).toFixed(0)}" r="${(5 + r() * 7).toFixed(1)}"/>`;
  }
  return out;
}

initPage('map.html');

// ─────────────  Масштаб и сдвиг (через viewBox)  ─────────────
const svg = $('#map');
const FULL = { x: 150, y: 120, w: 1320, h: 860 };
let vb = { ...FULL };
// Значки держат примерно одинаковый экранный размер при любом масштабе
const apply = () => {
  svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
  const px = svg.clientWidth || 1;
  svg.style.setProperty('--k', Math.min(2.2, Math.max(0.85, vb.w / px)).toFixed(3));
};
const clamp = () => {
  vb.w = Math.min(Math.max(vb.w, 280), 2000); vb.h = vb.w * (FULL.h / FULL.w);
  vb.x = Math.min(Math.max(vb.x, -300), 1600 - vb.w + 300); vb.y = Math.min(Math.max(vb.y, -200), 1000 - vb.h + 200);
};
function fitAspect() {
  // Подгоняем видимую область под пропорции окна карты
  const r = svg.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const k = r.height / r.width;
  FULL.h = Math.max(860, 1320 * k); FULL.w = FULL.h / k;
  if (FULL.w < 1320) { FULL.w = 1320; FULL.h = 1320 * k; }
  FULL.x = 810 - FULL.w / 2; FULL.y = 550 - FULL.h / 2;
}
const toSvg = (cx, cy) => {
  const r = svg.getBoundingClientRect();
  return { x: vb.x + ((cx - r.left) / r.width) * vb.w, y: vb.y + ((cy - r.top) / r.height) * vb.h };
};
function zoomAt(f, cx, cy) {
  const p = cx == null ? { x: vb.x + vb.w / 2, y: vb.y + vb.h / 2 } : toSvg(cx, cy);
  const nw = Math.min(Math.max(vb.w * f, 280), 2000);
  const k = nw / vb.w;
  vb.x = p.x - (p.x - vb.x) * k; vb.y = p.y - (p.y - vb.y) * k; vb.w = nw;
  clamp(); apply();
}
let anim;
function flyTo(target, ms = 600) {
  cancelAnimationFrame(anim);
  const from = { ...vb }, t0 = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    for (const key of ['x', 'y', 'w', 'h']) vb[key] = from[key] + (target[key] - from[key]) * e;
    apply();
    if (k < 1) anim = requestAnimationFrame(step);
  };
  anim = requestAnimationFrame(step);
}
const focusPoint = (p) => { const w = Math.min(vb.w, 900), h = w * (FULL.h / FULL.w); flyTo({ x: p.x - w / 2, y: p.y - h / 2, w, h }); };

svg.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(e.deltaY > 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); }, { passive: false });
const pointers = new Map();
let drag = null, moved = 0, pinch = null;
svg.addEventListener('pointerdown', (e) => {
  pointers.set(e.pointerId, e);
  svg.setPointerCapture(e.pointerId);
  cancelAnimationFrame(anim);
  if (pointers.size === 1) { drag = { x: e.clientX, y: e.clientY, vb: { ...vb } }; moved = 0; }
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), w: vb.w }; drag = null; }
});
svg.addEventListener('pointermove', (e) => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, e);
  const r = svg.getBoundingClientRect();
  if (pinch && pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    zoomAt((pinch.w * (pinch.d / d)) / vb.w, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
    moved = 99;
  } else if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
    vb.x = drag.vb.x - (dx / r.width) * vb.w; vb.y = drag.vb.y - (dy / r.height) * vb.h;
    clamp(); apply();
    svg.classList.toggle('grab', moved > 3);
  }
});
const up = (e) => {
  pointers.delete(e.pointerId);
  if (pointers.size < 2) pinch = null;
  if (!pointers.size) { drag = null; svg.classList.remove('grab'); }
};
svg.addEventListener('pointerup', up);
svg.addEventListener('pointercancel', up);
svg.addEventListener('keydown', (e) => {
  const s = vb.w * 0.1;
  const map = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] };
  if (map[e.key]) { vb.x += map[e.key][0]; vb.y += map[e.key][1]; clamp(); apply(); e.preventDefault(); }
  if (e.key === '+' || e.key === '=') zoomAt(1 / 1.25);
  if (e.key === '-') zoomAt(1.25);
  if (e.key === '0') flyTo({ ...FULL });
});
$('#zin').onclick = () => zoomAt(1 / 1.35);
$('#zout').onclick = () => zoomAt(1.35);
$('#zfit').onclick = () => flyTo({ ...FULL });

// ─────────────  Маршрут от входа (Дейкстра по дорожкам)  ─────────────
function shortest(from, to) {
  const dist = Object.fromEntries(Object.keys(NODES).map((k) => [k, Infinity]));
  const prev = {}; dist[from] = 0;
  const left = new Set(Object.keys(NODES));
  const len = (a, b) => Math.hypot(NODES[a][0] - NODES[b][0], NODES[a][1] - NODES[b][1]);
  while (left.size) {
    const u = [...left].reduce((m, k) => (dist[k] < dist[m] ? k : m));
    left.delete(u);
    if (u === to) break;
    for (const [a, b] of EDGES) {
      const v = a === u ? b : b === u ? a : null;
      if (!v || !left.has(v)) continue;
      const nd = dist[u] + len(u, v);
      if (nd < dist[v]) { dist[v] = nd; prev[v] = u; }
    }
  }
  const path = [to];
  while (path[0] !== from) path.unshift(prev[path[0]]);
  return { path, len: dist[to] };
}
// 1 единица карты ≈ 0,6 м; пешком ≈ 75 м/мин
const metersOf = (units) => Math.round((units * 0.6) / 10) * 10;
function routeTo(p) {
  const r = $('#route');
  if (['gate', 'bus', 'parking', 'taxi'].includes(p.id)) { r.setAttribute('d', ''); return null; }
  const { path, len } = shortest('G', p.node);
  const pts = [[780, 775], ...path.map((k) => NODES[k]), [p.x, p.y]];
  const total = len + Math.hypot(NODES[p.node][0] - p.x, NODES[p.node][1] - p.y) + 10;
  r.setAttribute('d', `M${pts.map((q) => q.join(' ')).join(' L')}`);
  r.style.animation = 'none'; void r.getBoundingClientRect(); r.style.animation = '';
  const m = metersOf(total);
  return { m, min: Math.max(1, Math.round(m / 75)) };
}

// ─────────────  Время и «что идёт сейчас»  ─────────────
const now = new Date();
const startDate = new Date(`${DAYS[0].date}T06:00:00+05:00`);
const dayIdx = Math.floor((now - startDate) / 864e5);
const st = {
  day: dayIdx >= 0 && dayIdx < 3 ? dayIdx + 1 : 1,
  t: dayIdx >= 0 && dayIdx < 3 ? Math.round((((now - startDate) / 6e4) % 1440 + 360) / 15) * 15 : 20 * 60 + 30,
  layers: new Set(Object.keys(LAYERS)),
  sel: new URL(location.href).searchParams.get('stage') || new URL(location.href).searchParams.get('place') || '',
};
const hhmm = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
function nowAt(stage) {
  const list = SESSIONS.filter((s) => s.day === st.day && s.stage === stage).sort((a, b) => sessionSpan(a)[0] - sessionSpan(b)[0]);
  const cur = list.find((s) => { const [a, b] = sessionSpan(s); return st.t >= a && st.t < b; });
  const next = list.find((s) => sessionSpan(s)[0] > st.t);
  return { cur, next };
}

function sessLine(s, label) {
  return `<div class="m-now${label === 'Сейчас' ? ' live' : ''}"><span class="mono">${label} · ${s.start}–${s.end}</span><b>${esc(s.title)}</b><small>${s.people.map((p) => esc(personById[p].name)).join(', ')} · ${KIND_LABEL[s.kind]}</small></div>`;
}

function renderCard() {
  const p = P[st.sel];
  const card = $('#card');
  if (!p) {
    const live = STAGES.map((s) => ({ s, ...nowAt(s.id) })).filter((x) => x.cur);
    card.innerHTML = `<div class="m-lbl mono"><span>Сейчас на сценах</span></div>
      ${live.length ? live.map((x) => `<button class="m-live" data-go="${x.s.id}"><i style="--c:${TRACKS[x.s.track].color}"></i><span><b>${x.s.name}</b>${esc(x.cur.title)}</span><time class="mono">до ${x.cur.end}</time></button>`).join('') : '<p class="muted m-quiet">В это время на сценах тихо. Сдвиньте ползунок или выберите место на карте.</p>'}`;
    $('#route').setAttribute('d', '');
    return;
  }
  const route = routeTo(p);
  let body = `<p class="m-sub">${esc(p.sub)}</p>`;
  if (p.layer === 'stage') {
    const { cur, next } = nowAt(p.id);
    body += cur ? sessLine(cur, 'Сейчас') : '<p class="muted m-quiet">Сейчас пауза</p>';
    if (next) body += sessLine(next, 'Далее');
    body += `<div class="m-acts"><a class="btn small" href="./schedule.html?day=${st.day}">${ICON.cal} Программа сцены</a>${p.id === 'shanyraq' ? `<a class="btn ghost small" href="./seats.html">Места в зале</a>` : ''}</div>`;
  }
  card.innerHTML = `<div class="m-card">
    <div class="m-card-h"><i style="--c:${LAYERS[p.layer].color}">${p.glyph}</i><div><span class="mono muted">${LAYERS[p.layer].name}</span><h3>${p.name}</h3></div><button class="m-x" aria-label="Снять выбор">×</button></div>
    ${route ? `<p class="m-route mono">${ICON.pin} От входа ≈ ${route.m} м · ${route.min} мин пешком</p>` : ''}
    ${body}
  </div>`;
}

function renderWhen() {
  for (const s of STAGES) {
    const { cur } = nowAt(s.id);
    const el = document.querySelector(`[data-when="${s.id}"]`);
    if (el) el.textContent = cur ? '● идёт' : '';
    const g = document.querySelector(`.pt[data-id="${s.id}"]`);
    g?.classList.toggle('live', !!cur);
  }
}

function render() {
  $('#tRange').value = st.t;
  $('#tOut').textContent = `${DAYS[st.day - 1].short} · ${hhmm(st.t)}`;
  $('#tRange').style.setProperty('--p', `${((st.t - 600) / 1200) * 100}%`);
  $$('.m-days .chip').forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.day) === st.day));
  $$('[data-layer]').forEach((b) => b.setAttribute('aria-pressed', st.layers.has(b.dataset.layer)));
  $$('.pt').forEach((g) => {
    const p = P[g.dataset.id];
    g.classList.toggle('off', !st.layers.has(p.layer));
    g.classList.toggle('sel', p.id === st.sel);
  });
  renderWhen();
  renderCard();
  const u = new URL(location.href);
  u.searchParams.delete('stage');
  st.sel ? u.searchParams.set('place', st.sel) : u.searchParams.delete('place');
  history.replaceState(null, '', u);
}

function select(id, fly = true) {
  st.sel = st.sel === id && !fly ? '' : id;
  if (st.sel && !st.layers.has(P[st.sel].layer)) st.layers.add(P[st.sel].layer);
  render();
  if (st.sel && fly) focusPoint(P[st.sel]);
}

// Клики
svg.addEventListener('click', (e) => {
  if (moved > 4) return;
  const g = e.target.closest('.pt');
  if (g && !g.classList.contains('off')) select(g.dataset.id, true);
});
main.addEventListener('click', (e) => {
  const go = e.target.closest('[data-go]');
  if (go) { select(go.dataset.go, true); if (matchMedia('(max-width: 900px)').matches) $('.m-stage').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  const d = e.target.closest('[data-day]');
  if (d) { st.day = Number(d.dataset.day); render(); return; }
  const l = e.target.closest('[data-layer]');
  if (l) {
    const k = l.dataset.layer;
    st.layers.has(k) ? st.layers.delete(k) : st.layers.add(k);
    if (!st.layers.size) { st.layers.add(k); toast('Хотя бы один слой должен остаться'); }
    if (st.sel && !st.layers.has(P[st.sel].layer)) st.sel = '';
    render(); return;
  }
  if (e.target.closest('.m-x')) { st.sel = ''; render(); }
});
$('#tRange').addEventListener('input', (e) => { st.t = Number(e.target.value); render(); });

// Старт
fitAspect();
// На узком вертикальном экране сразу чуть ближе к центру острова
const startView = () => {
  if (svg.clientHeight > svg.clientWidth) { const w = FULL.w * 0.9, h = FULL.h * 0.9; return { x: 805 - w / 2, y: 500 - h / 2, w, h }; }
  return { ...FULL };
};
vb = startView(); apply();
new ResizeObserver(() => { fitAspect(); apply(); }).observe(svg);
render();
if (st.sel && P[st.sel]) requestAnimationFrame(() => focusPoint(P[st.sel]));
