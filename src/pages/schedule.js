import { initPage, ICON, esc, plural, fav, favButton, bindFavs, toast, $, $$ } from '../common.js';
import { DAYS, STAGES, SESSIONS, TRACKS, KIND_LABEL, personById, stageById, sessionSpan, toMin } from '../data.js';
import '../css/schedule.css';

const main = document.getElementById('main');
const url = new URL(location.href);
const st = {
  day: Math.min(3, Math.max(1, Number(url.searchParams.get('day')) || 1)),
  only: url.searchParams.get('only') === 'fav',
  kinds: (url.searchParams.get('kind') || '').split(',').filter(Boolean),
  view: url.searchParams.get('view') || (matchMedia('(max-width: 899px)').matches ? 'list' : 'grid'),
  focus: url.searchParams.get('focus') || '',
};

main.innerHTML = `
<section class="page-head"><div class="wrap">
  <span class="num">03 / 06</span>
  <h1>Программа<br><em>трёх</em> дней</h1>
  <div class="row">
    <p class="lede">${SESSIONS.length} ${plural(SESSIONS.length, 'событие', 'события', 'событий')} на четырёх сценах. Добавляйте в свой план звёздочкой — пересечения по времени подсветятся, а план можно выгрузить в календарь телефона.</p>
    <div class="meta"><span><b>11:00</b>первая лекция</span><span><b>04:30</b>рассветный сет</span></div>
  </div>
</div></section>

<div class="s-bar"><div class="wrap">
  <div class="s-days" role="tablist" aria-label="День фестиваля">
    ${DAYS.map((d) => `<button role="tab" class="s-day" data-day="${d.id}" aria-selected="false" aria-controls="board"><span class="mono">${d.label}</span><b>${d.theme}</b></button>`).join('')}
  </div>
</div></div>
<div class="wrap">
  <div class="s-tools">
    <div class="f-group" role="group" aria-label="Формат">
      ${Object.entries(KIND_LABEL).map(([k, v]) => `<button class="chip" data-kind="${k}" aria-pressed="false">${v}</button>`).join('')}
    </div>
    <div class="s-right">
      <button class="chip s-only" aria-pressed="false">${ICON.star.replace('<svg', '<svg width="14" height="14" fill="currentColor"')} Мой план <small id="planN">0</small></button>
      <div class="seg" role="group" aria-label="Вид">
        <button data-view="grid" aria-pressed="false">Сетка</button><button data-view="list" aria-pressed="false">Список</button>
      </div>
      <button class="btn ghost small" id="ics" title="Скачать план в формате .ics" aria-label="Скачать план в календарь">${ICON.dl}<span class="lbl">В календарь</span></button>
    </div>
  </div>
</div>

<section class="wrap s-main">
  <div class="s-info" id="info"></div>
  <div id="board" role="tabpanel"></div>
</section>
`;

initPage('schedule.html');

// ─────────────  Мой план  ─────────────
const favPeople = () => new Set(fav.all().people);
const inPlan = (s) => fav.has('sessions', s.id);
const byPerson = (s) => s.people.some((p) => favPeople().has(p));
const planSessions = () => SESSIONS.filter(inPlan);

function conflictsOf(list) {
  const out = new Set();
  for (const a of list) for (const b of list) {
    if (a === b || a.day !== b.day) continue;
    const [a1, a2] = sessionSpan(a), [b1, b2] = sessionSpan(b);
    if (a1 < b2 && b1 < a2) { out.add(a.id); out.add(b.id); }
  }
  return out;
}

function visible() {
  return SESSIONS.filter((s) => s.day === st.day
    && (!st.kinds.length || st.kinds.includes(s.kind))
    && (!st.only || inPlan(s) || byPerson(s)));
}

const names = (s) => s.people.map((id) => esc(personById[id].name)).join(', ');

function block(s, conflicts) {
  const stg = stageById[s.stage];
  const tags = [];
  if (conflicts.has(s.id)) tags.push('<span class="tag tag-x">пересечение</span>');
  if (byPerson(s)) tags.push('<span class="tag">★ ваш участник</span>');
  return `<article class="ev k-${s.kind}${inPlan(s) ? ' on' : ''}${st.focus === s.id ? ' focus' : ''}" id="ev-${s.id}" style="--tc:${TRACKS[stg.track].color}" data-id="${s.id}">
    <div class="ev-top"><time class="mono">${s.start}–${s.end}</time>${favButton('sessions', s.id, s.title)}</div>
    <h3>${esc(s.title)}</h3>
    ${names(s) !== esc(s.title) ? `<p class="ev-who">${names(s)}</p>` : ''}
    <p class="ev-meta mono"><span class="ev-stage">${stg.name}</span> · ${KIND_LABEL[s.kind]}</p>
    ${tags.length ? `<div class="ev-tags">${tags.join('')}</div>` : ''}
  </article>`;
}

// Шкала времени: пустые ночные часы сворачиваются в одну строку «…»
const HOUR = 132; // px на час в сетке
function axis(list) {
  const all = SESSIONS.filter((s) => s.day === st.day);
  const lo = Math.floor(Math.min(...all.map((s) => sessionSpan(s)[0])) / 60) * 60;
  const hi = Math.ceil(Math.max(...all.map((s) => sessionSpan(s)[1])) / 60) * 60;
  const rows = [];
  for (let h = lo; h < hi; h += 60) {
    const busy = all.some((s) => { const [a, b] = sessionSpan(s); return a < h + 60 && b > h; });
    const hide = !busy && h >= 25 * 60;
    if (hide && rows.at(-1)?.gap) rows.at(-1).to = h + 60;
    else rows.push(hide ? { gap: true, from: h, to: h + 60 } : { from: h, to: h + 60 });
  }
  let y = 0;
  for (const r of rows) { r.y = y; r.h = r.gap ? 44 : HOUR; y += r.h; }
  const yOf = (m) => { const r = rows.find((x) => m >= x.from && m <= x.to) || rows.at(-1); return r.gap ? r.y : r.y + ((m - r.from) / 60) * r.h; };
  return { rows, total: y, yOf, list };
}
const hhmm = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

function renderGrid(list, conflicts) {
  const ax = axis(list);
  return `<div class="grid-wrap"><div class="sgrid" style="--rows-h:${ax.total}px">
    <div class="sg-head"><div></div>${STAGES.map((s) => `<div class="sg-stage" style="--tc:${TRACKS[s.track].color}"><b>${s.name}</b><span class="mono">${s.kind}</span></div>`).join('')}</div>
    <div class="sg-body">
      <div class="sg-axis">${ax.rows.map((r) => `<div class="sg-hour${r.gap ? ' gap' : ''}" style="top:${r.y}px;height:${r.h}px"><span class="mono">${r.gap ? '···' : hhmm(r.from)}</span></div>`).join('')}</div>
      ${STAGES.map((stg) => `<div class="sg-col" data-stage="${stg.id}">
        ${ax.rows.map((r) => `<div class="sg-line${r.gap ? ' gap' : ''}" style="top:${r.y}px;height:${r.h}px"></div>`).join('')}
        ${list.filter((s) => s.stage === stg.id).map((s) => {
          const [a, b] = sessionSpan(s);
          const top = ax.yOf(a), h = Math.max(ax.yOf(b) - top, 64);
          return `<div class="sg-slot${h < 110 ? ' short' : ''}" style="top:${top}px;height:${h}px">${block(s, conflicts)}</div>`;
        }).join('')}
      </div>`).join('')}
    </div>
  </div></div>`;
}

function renderList(list, conflicts) {
  const groups = new Map();
  for (const s of [...list].sort((a, b) => toMin(a.start) - toMin(b.start) || STAGES.findIndex((x) => x.id === a.stage) - STAGES.findIndex((x) => x.id === b.stage))) {
    const k = s.start; (groups.get(k) || groups.set(k, []).get(k)).push(s);
  }
  return `<div class="slist">${[...groups].map(([t, ss]) => `
    <div class="sl-row"><div class="sl-time mono">${t}</div><div class="sl-items">${ss.map((s) => block(s, conflicts)).join('')}</div></div>`).join('')}</div>`;
}

function render() {
  const list = visible();
  const conflicts = conflictsOf(planSessions());
  const day = DAYS[st.day - 1];
  const planDay = planSessions().filter((s) => s.day === st.day);
  const confDay = planDay.filter((s) => conflicts.has(s.id)).length;
  $('#info').innerHTML = `
    <div><span class="mono muted">${day.label} · ${day.themeRu}</span><p>${day.lede}</p></div>
    <div class="s-sum mono">
      <span>В плане на день: <b>${planDay.length}</b></span>
      ${confDay ? `<span class="warn">Пересекаются: <b>${confDay}</b></span>` : ''}
    </div>`;
  $('#board').innerHTML = list.length
    ? (st.view === 'grid' ? renderGrid(list, conflicts) : renderList(list, conflicts))
    : `<div class="empty"><h3>${st.only ? 'В плане на этот день пусто' : 'Ничего не подходит'}</h3><p>${st.only ? 'Нажмите звёздочку у события — или отметьте участников на странице «Участники», их выступления попадут сюда.' : 'Снимите фильтр по формату.'}</p>${st.only ? '<a class="btn small" href="./lineup.html">Выбрать участников</a>' : ''}</div>`;
  $$('.s-day').forEach((b) => b.setAttribute('aria-selected', Number(b.dataset.day) === st.day));
  $$('[data-kind]').forEach((b) => b.setAttribute('aria-pressed', st.kinds.includes(b.dataset.kind)));
  $$('[data-view]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === st.view));
  $('.s-only').setAttribute('aria-pressed', st.only);
  $('#planN').textContent = planSessions().length;
  const u = new URL(location.href);
  u.searchParams.set('day', st.day);
  st.only ? u.searchParams.set('only', 'fav') : u.searchParams.delete('only');
  st.kinds.length ? u.searchParams.set('kind', st.kinds.join(',')) : u.searchParams.delete('kind');
  u.searchParams.set('view', st.view);
  u.searchParams.delete('focus');
  history.replaceState(null, '', u);
}

// ─────────────  События  ─────────────
main.addEventListener('click', (e) => {
  const d = e.target.closest('.s-day');
  if (d) { st.day = Number(d.dataset.day); st.focus = ''; render(); return; }
  const k = e.target.closest('[data-kind]');
  if (k) { const v = k.dataset.kind; st.kinds = st.kinds.includes(v) ? st.kinds.filter((x) => x !== v) : [...st.kinds, v]; render(); return; }
  const v = e.target.closest('[data-view]');
  if (v) { st.view = v.dataset.view; render(); return; }
  if (e.target.closest('.s-only')) { st.only = !st.only; render(); return; }
  if (e.target.closest('#ics')) exportIcs();
});
// Стрелки по вкладкам дней
$('.s-days').addEventListener('keydown', (e) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  st.day = ((st.day - 1 + (e.key === 'ArrowRight' ? 1 : 2)) % 3) + 1; render();
  $(`.s-day[data-day="${st.day}"]`).focus();
});
bindFavs(main, () => render());
window.addEventListener('dala:store', () => render());

// ─────────────  Выгрузка в календарь (.ics)  ─────────────
function exportIcs() {
  const ids = new Set(planSessions().map((s) => s.id));
  SESSIONS.filter(byPerson).forEach((s) => ids.add(s.id));
  const list = SESSIONS.filter((s) => ids.has(s.id));
  if (!list.length) { toast('План пуст — отметьте события звёздочкой'); return; }
  const stamp = (day, hm, plusDay) => {
    const d = new Date(`${DAYS[day - 1].date}T${hm}:00+05:00`);
    if (plusDay) d.setUTCDate(d.getUTCDate() + 1);
    return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  };
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DALA SIGNAL//Plan//RU', 'CALSCALE:GREGORIAN'];
  for (const s of list) {
    const [a, b] = sessionSpan(s);
    const nightStart = a >= 24 * 60;
    lines.push('BEGIN:VEVENT', `UID:${s.id}@dala-signal`, `DTSTAMP:${stamp(1, '00:00')}`,
      `DTSTART:${stamp(s.day, s.start, nightStart)}`, `DTEND:${stamp(s.day, s.end, b >= 24 * 60)}`,
      `SUMMARY:${s.title.replace(/[,;]/g, '\\$&')}`, `LOCATION:DALA SIGNAL\\, сцена ${stageById[s.stage].name}`,
      `DESCRIPTION:${s.people.map((p) => personById[p].name).join('\\, ')}`, 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'dala-signal-plan.ics' });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast(`В календарь: ${list.length} ${plural(list.length, 'событие', 'события', 'событий')}`);
}

render();
if (st.focus) requestAnimationFrame(() => document.getElementById(`ev-${st.focus}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
