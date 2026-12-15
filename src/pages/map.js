import { initPage, ICON, esc, $, $$, toast } from '../common.js';
import { DAYS, STAGES, SESSIONS, TRACKS, KIND_LABEL, personById, stageById, sessionSpan, toMin } from '../data.js';
import '../css/map.css';

import { NODES, EDGES, LAYERS, POINTS, P, worldSvg } from '../venue.js';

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
      ${worldSvg()}
    </svg>
    <div class="m-ctrl" role="group" aria-label="Масштаб">
      <button id="zin" aria-label="Приблизить">+</button>
      <button id="zout" aria-label="Отдалить">−</button>
      <button id="zfit" aria-label="Показать весь остров">⤢</button>
    </div>
    <div class="m-compass mono" aria-hidden="true">N ↑</div>
  </div>
</section>`;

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
