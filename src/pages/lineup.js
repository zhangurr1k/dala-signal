import { initPage, ICON, esc, portrait, plural, fav, favButton, bindFavs, sheet, $, $$ } from '../common.js';
import { PEOPLE, TRACKS, DAYS, STAGES, stageById, sessionsOf, KIND_LABEL, toMin } from '../data.js';
import '../css/lineup.css';

const main = document.getElementById('main');
const nSpk = PEOPLE.filter((p) => p.role === 'speaker').length;
const nArt = PEOPLE.length - nSpk;
const CITIES = new Set(PEOPLE.map((p) => p.from)).size;

main.innerHTML = `
<section class="page-head"><div class="wrap">
  <span class="num">02 / 06</span>
  <h1>${PEOPLE.length} ${plural(PEOPLE.length, 'голос', 'голоса', 'голосов')}<br><em>большой</em> земли</h1>
  <div class="row">
    <p class="lede">Учёные, мастера и музыканты из ${CITIES} ${plural(CITIES, 'города', 'городов', 'городов')}. Отмечайте звёздочкой тех, кого не хотите пропустить: их выступления подсветятся в расписании.</p>
    <div class="meta"><span><b>${nSpk}</b>спикеров</span><span><b>${nArt}</b>артистов</span><span><b>3</b>трека</span></div>
  </div>
</div></section>

<div class="filters" id="filters"><div class="wrap">
  <div class="f-row">
    <label class="f-search"><span class="sr">Поиск по имени и теме</span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="1.7"/></svg>
      <input class="input" id="q" type="search" placeholder="Имя, город, жанр…" autocomplete="off">
    </label>
    <div class="f-group" role="group" aria-label="Роль">
      <button class="chip" data-k="role" data-v="" aria-pressed="true">Все</button>
      <button class="chip" data-k="role" data-v="speaker" aria-pressed="false">Спикеры <small>${nSpk}</small></button>
      <button class="chip" data-k="role" data-v="artist" aria-pressed="false">Артисты <small>${nArt}</small></button>
    </div>
    <button class="chip f-fav" data-k="fav" data-v="1" aria-pressed="false">${ICON.star.replace('<svg', '<svg width="14" height="14" fill="currentColor"')} Избранные <small id="favN">0</small></button>
    <button class="f-more chip" type="button" aria-expanded="false" aria-controls="fMore">Ещё фильтры</button>
  </div>
  <div class="f-row f-sub" id="fMore">
    <div class="f-group" role="group" aria-label="Трек">
      <span class="f-lbl mono">Трек</span>
      ${Object.entries(TRACKS).map(([k, t]) => `<button class="chip" data-k="track" data-v="${k}" aria-pressed="false" style="--dot:${t.color}"><span class="dot"></span>${t.name}</button>`).join('')}
    </div>
    <div class="f-group" role="group" aria-label="День">
      <span class="f-lbl mono">День</span>
      ${DAYS.map((d) => `<button class="chip" data-k="day" data-v="${d.id}" aria-pressed="false">${d.short}</button>`).join('')}
    </div>
    <label class="f-select"><span class="f-lbl mono">Сцена</span>
      <select class="input" id="stage"><option value="">Все сцены</option>${STAGES.map((s) => `<option value="${s.id}">${s.name}</option>`).join('')}</select>
    </label>
    <label class="f-select"><span class="f-lbl mono">Порядок</span>
      <select class="input" id="sort"><option value="name">По алфавиту</option><option value="time">По времени выступления</option></select>
    </label>
  </div>
</div></div>

<section class="wrap lineup">
  <div class="l-status"><p id="count" aria-live="polite"></p><button class="btn ghost small" id="reset" hidden>Сбросить фильтры</button></div>
  <ul class="grid" id="grid"></ul>
</section>
`;

const { watch } = initPage('lineup.html');

// ─────────────  Состояние фильтров (в URL)  ─────────────
const url = new URL(location.href);
const st = {
  q: url.searchParams.get('q') || '',
  role: url.searchParams.get('role') || '',
  track: (url.searchParams.get('track') || '').split(',').filter(Boolean),
  day: (url.searchParams.get('day') || '').split(',').filter(Boolean).map(Number),
  stage: url.searchParams.get('stage') || '',
  sort: url.searchParams.get('sort') || 'name',
  fav: url.searchParams.get('fav') === '1',
};

const firstTime = (p) => {
  const s = sessionsOf(p.id).sort((a, b) => a.day - b.day || toMin(a.start) - toMin(b.start))[0];
  return s ? s.day * 10000 + toMin(s.start) : 1e9;
};

function matches(p) {
  const ss = sessionsOf(p.id);
  if (st.role && p.role !== st.role) return false;
  if (st.track.length && !st.track.includes(p.track)) return false;
  if (st.day.length && !ss.some((s) => st.day.includes(s.day))) return false;
  if (st.stage && !ss.some((s) => s.stage === st.stage)) return false;
  if (st.fav && !fav.has('people', p.id)) return false;
  if (st.q) {
    const hay = `${p.name} ${p.tag} ${p.from} ${ss.map((s) => s.title).join(' ')}`.toLowerCase();
    if (!st.q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false;
  }
  return true;
}

function card(p, i) {
  const ss = sessionsOf(p.id).sort((a, b) => a.day - b.day || toMin(a.start) - toMin(b.start));
  const s = ss[0];
  return `<li class="card reveal" style="--i:${i % 8}">
    <button class="card-hit" type="button" data-open="${p.id}" aria-label="Подробнее: ${esc(p.name)}"></button>
    <div class="card-art">${portrait(p, 300)}<span class="card-role mono">${p.role === 'artist' ? 'Артист' : 'Спикер'}</span></div>
    ${favButton('people', p.id, p.name)}
    <div class="card-body">
      <span class="track" style="--tc:${TRACKS[p.track].color}">${esc(p.tag)}</span>
      <h3>${esc(p.name)}</h3>
      <p class="card-meta mono">${esc(p.from)}${s ? ` · ${DAYS[s.day - 1].short} ${s.start} · ${stageById[s.stage].name}` : ''}${ss.length > 1 ? ` · +${ss.length - 1}` : ''}</p>
    </div>
  </li>`;
}

function render() {
  let list = PEOPLE.filter(matches);
  list = st.sort === 'time' ? list.sort((a, b) => firstTime(a) - firstTime(b)) : list.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  $('#grid').innerHTML = list.length
    ? list.map(card).join('')
    : `<li class="empty" style="grid-column:1/-1"><h3>${st.fav && !fav.all().people.length ? 'Избранных пока нет' : 'Никого не нашли'}</h3><p>${st.fav && !fav.all().people.length ? 'Нажмите звёздочку на карточке участника — он появится здесь и подсветится в расписании.' : 'Попробуйте убрать часть фильтров или изменить запрос.'}</p><button class="btn small" data-reset>Сбросить фильтры</button></li>`;
  $('#count').innerHTML = `<b>${list.length}</b> ${plural(list.length, 'участник', 'участника', 'участников')}${list.length < PEOPLE.length ? ` из ${PEOPLE.length}` : ''}`;
  const dirty = st.q || st.role || st.track.length || st.day.length || st.stage || st.fav;
  $('#reset').hidden = !dirty;
  // Кнопки
  $$('.chip[data-k]').forEach((b) => {
    const { k, v } = b.dataset;
    const on = k === 'role' ? st.role === v : k === 'fav' ? st.fav : k === 'track' ? st.track.includes(v) : st.day.includes(Number(v));
    b.setAttribute('aria-pressed', on);
  });
  $('#favN').textContent = fav.all().people.length;
  $('#q').value !== st.q && ($('#q').value = st.q);
  $('#stage').value = st.stage;
  $('#sort').value = st.sort;
  const extra = st.track.length + st.day.length + (st.stage ? 1 : 0);
  $('.f-more').textContent = extra ? `Ещё фильтры · ${extra}` : 'Ещё фильтры';
  // URL
  const u = new URL(location.href);
  const set = (k, v) => (v ? u.searchParams.set(k, v) : u.searchParams.delete(k));
  set('q', st.q); set('role', st.role); set('track', st.track.join(',')); set('day', st.day.join(','));
  set('stage', st.stage); set('sort', st.sort === 'name' ? '' : st.sort); set('fav', st.fav ? '1' : '');
  history.replaceState(null, '', u);
  watch();
}

// ─────────────  События  ─────────────
$('#filters').addEventListener('click', (e) => {
  const b = e.target.closest('.chip[data-k]');
  if (b) {
    const { k, v } = b.dataset;
    if (k === 'role') st.role = v;
    else if (k === 'fav') st.fav = !st.fav;
    else if (k === 'track') st.track = st.track.includes(v) ? st.track.filter((x) => x !== v) : [...st.track, v];
    else if (k === 'day') { const n = Number(v); st.day = st.day.includes(n) ? st.day.filter((x) => x !== n) : [...st.day, n]; }
    render();
  }
  if (e.target.closest('.f-more')) {
    const open = document.getElementById('fMore').classList.toggle('open');
    e.target.closest('.f-more').setAttribute('aria-expanded', open);
  }
});
let qt;
$('#q').addEventListener('input', (e) => { clearTimeout(qt); qt = setTimeout(() => { st.q = e.target.value.trim(); render(); }, 120); });
$('#stage').addEventListener('change', (e) => { st.stage = e.target.value; render(); });
$('#sort').addEventListener('change', (e) => { st.sort = e.target.value; render(); });
const reset = () => { Object.assign(st, { q: '', role: '', track: [], day: [], stage: '', fav: false }); $('#q').value = ''; render(); };
$('#reset').addEventListener('click', reset);
main.addEventListener('click', (e) => { if (e.target.closest('[data-reset]')) reset(); });

bindFavs(main, (kind) => { if (kind === 'people' && st.fav) render(); else $('#favN').textContent = fav.all().people.length; });
// Избранное поменяли в другой вкладке — обновляем звёздочки
window.addEventListener('dala:store', (e) => { if (e.detail === 'dala.fav.v1') render(); });

// ─────────────  Карточка участника в шторке  ─────────────
function openPerson(id) {
  const p = PEOPLE.find((x) => x.id === id);
  if (!p) return;
  const ss = sessionsOf(p.id).sort((a, b) => a.day - b.day || toMin(a.start) - toMin(b.start));
  const u = new URL(location.href); u.searchParams.set('p', id); history.replaceState(null, '', u);
  const { el } = sheet(`
    <div class="person">
      <div class="person-art">${portrait(p, 520)}</div>
      <div class="person-in">
        <div class="person-top">
          <span class="track" style="--tc:${TRACKS[p.track].color}">${TRACKS[p.track].name} · ${esc(p.tag)}</span>
          ${favButton('people', p.id, p.name)}
        </div>
        <h2>${esc(p.name)}</h2>
        <p class="mono muted">${p.role === 'artist' ? 'Артист' : 'Спикер'} · ${esc(p.from)}</p>
        <p class="person-bio">${esc(p.bio)}</p>
        <h4 class="mono">Где и когда</h4>
        <ul class="person-ss">
          ${ss.map((s) => `<li>
            <div><time class="mono">${DAYS[s.day - 1].label} · ${s.start}–${s.end}</time>
            <b>${esc(s.title)}</b>
            <span class="muted">${stageById[s.stage].name} · ${KIND_LABEL[s.kind]}</span></div>
            ${favButton('sessions', s.id, s.title)}
          </li>`).join('')}
        </ul>
        <div class="person-cta">
          <a class="btn" href="./schedule.html?day=${ss[0]?.day || 1}&focus=${ss[0]?.id || ''}">${ICON.cal} В расписании</a>
          <a class="btn ghost" href="./map.html?stage=${ss[0]?.stage || ''}">${ICON.pin} Сцена на карте</a>
        </div>
      </div>
    </div>`, {
    onClose: () => { const u2 = new URL(location.href); u2.searchParams.delete('p'); history.replaceState(null, '', u2); },
  });
  bindFavs(el, (kind) => { if (kind === 'people' && st.fav) render(); });
}
main.addEventListener('click', (e) => {
  const b = e.target.closest('[data-open]');
  if (b) openPerson(b.dataset.open);
});

render();
if (url.searchParams.get('p')) openPerson(url.searchParams.get('p'));
if (st.track.length || st.day.length || st.stage) document.getElementById('fMore').classList.add('open');
