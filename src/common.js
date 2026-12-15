import './styles.css';
import { FEST, TRACKS } from './data.js';

// ─────────────  Значки  ─────────────
export const ICON = {
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.75 5.9 6.45.75-4.78 4.4 1.3 6.37L12 17.04 6.28 20.2l1.3-6.36L2.8 9.45l6.45-.75z" stroke-linejoin="round"/></svg>',
  ticket: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 7.5V5h18v2.5a2.5 2.5 0 000 5V15h0v4H3v-6.5a2.5 2.5 0 000-5z"/><path d="M14 5v14" stroke-dasharray="2 2"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  cal: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg>',
  dl: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v12M6 10l6 6 6-6M4 21h16"/></svg>',
};

export const LOGO = `<svg viewBox="0 0 42 22" aria-hidden="true"><path d="M0 15h9l3-9 4 15 4-12 3 6h19" fill="none" stroke="var(--ember)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M0 19.5h42" stroke="var(--bone)" stroke-width="1"/></svg>`;

const PAGES = [
  ['index.html', 'Фестиваль', '01'],
  ['lineup.html', 'Участники', '02'],
  ['schedule.html', 'Расписание', '03'],
  ['map.html', 'Карта', '04'],
  ['seats.html', 'Места', '05'],
  ['tickets.html', 'Мои билеты', '06'],
];

// ─────────────  Хранилище (localStorage)  ─────────────
const KEY = { fav: 'dala.fav.v1', tickets: 'dala.tickets.v1' };
const read = (k, d) => {
  try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; }
};
const write = (k, v) => {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch { toast('Браузер не даёт сохранить данные'); }
  window.dispatchEvent(new CustomEvent('dala:store', { detail: k }));
};

export const fav = {
  all() { const v = read(KEY.fav, {}); return { people: v.people || [], sessions: v.sessions || [] }; },
  has(kind, id) { return this.all()[kind].includes(id); },
  toggle(kind, id) {
    const v = this.all();
    const on = !v[kind].includes(id);
    v[kind] = on ? [...v[kind], id] : v[kind].filter((x) => x !== id);
    write(KEY.fav, v);
    return on;
  },
  count() { const v = this.all(); return v.people.length + v.sessions.length; },
};

export const wallet = {
  all() { return read(KEY.tickets, []); },
  add(order) { write(KEY.tickets, [...this.all(), order]); },
  remove(ticketId) {
    const orders = this.all()
      .map((o) => ({ ...o, tickets: o.tickets.filter((t) => t.id !== ticketId) }))
      .filter((o) => o.tickets.length);
    write(KEY.tickets, orders);
  },
  count() { return this.all().reduce((n, o) => n + o.tickets.length, 0); },
  // Места, которые уже купил этот браузер, — по дням
  takenSeats(day) {
    const set = new Set();
    for (const o of this.all()) for (const t of o.tickets) if (t.days.includes(day)) set.add(t.seat);
    return set;
  },
};

// Синхронизация между вкладками
window.addEventListener('storage', (e) => {
  if (Object.values(KEY).includes(e.key)) window.dispatchEvent(new CustomEvent('dala:store', { detail: e.key }));
});

// ─────────────  Тема: ночь (по умолчанию) / день  ─────────────
// Атрибут ставится ещё до загрузки стилей — скриптом в <head> каждой страницы.
export const theme = {
  get: () => (document.documentElement.dataset.theme === 'day' ? 'day' : 'night'),
  set(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('dala.theme', t); } catch { /* приватный режим */ }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'day' ? '#efe3c4' : '#0c0e13');
    window.dispatchEvent(new CustomEvent('dala:theme', { detail: t }));
  },
};
window.addEventListener('storage', (e) => { if (e.key === 'dala.theme' && e.newValue) theme.set(e.newValue); });

// ─────────────  Утилиты  ─────────────
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const money = (n) => `${Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' ')} ₸`;
export const plural = (n, one, few, many) => {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
};

export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// «Сигнальный портрет» участника — уникальный узор из имени вместо фотографии.
export function portrait(person, size = 320) {
  const r = rng(hash(person.id));
  const c = TRACKS[person.track].color; // CSS-переменная: портрет сам меняет цвета вместе с темой
  const W = size, H = size * 1.18;
  const lines = [];
  const n = 13 + Math.floor(r() * 7);
  const gap = (H * 0.72) / (n - 1);
  // Амплитуда не больше пары интервалов — линии не слипаются в «иглы»
  const freq = 1.5 + r() * 3.2, phase = r() * 6.28, amp = gap * (0.9 + r() * 1.1), cx = 0.25 + r() * 0.5;
  const isArtist = person.role === 'artist';
  for (let i = 0; i < n; i++) {
    const y0 = H * 0.1 + (H * 0.72 * i) / (n - 1); // снизу запас, чтобы волны не уходили за край
    let d = `M0 ${y0.toFixed(1)}`;
    for (let x = 0; x <= W; x += W / 96) {
      const t = x / W;
      const bell = Math.exp(-((t - cx) ** 2) / (isArtist ? 0.02 : 0.06));
      const y = y0 - Math.sin(t * freq * 6.28 + phase + i * 0.45) * amp * bell * (0.55 + (0.45 * i) / n);
      d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    const hot = i === Math.floor(n * 0.62);
    lines.push(`<path d="${d}" fill="none" style="stroke:${hot ? c : 'var(--bone)'}" stroke-opacity="${hot ? 1 : 0.18 + (i / n) * 0.35}" stroke-width="${hot ? 2.2 : 1}"/>`);
  }
  const sunX = (cx * W).toFixed(0), sunY = (H * (0.18 + r() * 0.14)).toFixed(0);
  const sun = isArtist
    ? `<circle cx="${sunX}" cy="${sunY}" r="${(size * 0.09).toFixed(0)}" style="fill:${c}"/>`
    : `<circle cx="${sunX}" cy="${sunY}" r="${(size * 0.085).toFixed(0)}" fill="none" style="stroke:${c}" stroke-width="2"/>`;
  return `<svg class="portrait" viewBox="0 0 ${W} ${H.toFixed(0)}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(person.name)}"><rect width="100%" height="100%" style="fill:var(--ink-2)"/>${sun}${lines.join('')}</svg>`;
}

// ─────────────  Тост  ─────────────
let toastEl, toastT;
export function toast(msg) {
  if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.append(toastEl); }
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

// ─────────────  Шторка  ─────────────
export function sheet(html, { onClose } = {}) {
  const bg = document.createElement('div'); bg.className = 'sheet-bg';
  const el = document.createElement('aside'); el.className = 'sheet'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = `<div class="sheet-close"><button type="button" aria-label="Закрыть">×</button></div><div class="sheet-body">${html}</div>`;
  document.body.append(bg, el);
  document.body.style.overflow = 'hidden';
  const prev = document.activeElement;
  requestAnimationFrame(() => { bg.classList.add('open'); el.classList.add('open'); el.querySelector('.sheet-close button').focus(); });
  const close = () => {
    bg.classList.remove('open'); el.classList.remove('open');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKey);
    setTimeout(() => { bg.remove(); el.remove(); }, 400);
    prev?.focus?.();
    onClose?.();
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  bg.addEventListener('click', close);
  el.querySelector('.sheet-close button').addEventListener('click', close);
  return { el, close };
}

// ─────────────  Каркас страницы  ─────────────
function header(current) {
  return `
  <a class="sr" href="#main">К содержимому</a>
  <header class="hdr"><div class="wrap">
    <a class="logo" href="./index.html" aria-label="DALA SIGNAL — на главную">${LOGO}<span>DALA SIGNAL<small>Астана · 18–20.06.2027</small></span></a>
    <nav class="nav" id="nav" aria-label="Разделы">
      ${PAGES.map(([href, label, n]) => `<a href="./${href}"${href === current ? ' aria-current="page"' : ''}><i>${n}</i>${label}</a>`).join('')}
    </nav>
    <div class="hdr-tools">
      <button class="theme-tg" id="themeTg" type="button" aria-label="Переключить тему">
        <span class="tg-opt" data-v="night">${ICON.moon}<span class="lbl">Ночь</span></span>
        <span class="tg-opt" data-v="day">${ICON.sun}<span class="lbl">День</span></span>
      </button>
      <a class="pill-count" id="favCount" href="./schedule.html?only=fav" title="Избранное и мой план">${ICON.star.replace('<svg', '<svg fill="none" stroke="currentColor" stroke-width="1.6"')}<span class="lbl">Избранное</span><b>0</b></a>
      <a class="pill-count" id="tixCount" href="./tickets.html" title="Мои билеты">${ICON.ticket}<b>0</b></a>
      <button class="burger" type="button" aria-label="Меню" aria-expanded="false" aria-controls="nav"><span></span><span></span><span></span></button>
    </div>
  </div></header>`;
}

function footer() {
  return `
  <footer class="ftr"><div class="wrap">
    <div class="ftr-grid">
      <div>
        <a class="logo" href="./index.html">${LOGO}<span>DALA SIGNAL</span></a>
        <p class="muted" style="max-width:34ch;margin-top:16px">Три дня идей, звука и ремёсел на острове посреди Есиля. Днём — разговоры, ночью — музыка до рассвета.</p>
      </div>
      <div><h4>Разделы</h4><ul class="ftr-nav">${PAGES.map(([h, l, n]) => `<li><a href="./${h}"><i>${n}</i>${l}</a></li>`).join('')}</ul></div>
      <div><h4>Место</h4><p style="margin:0" class="muted">${FEST.place}<br>${FEST.city}<br>18–20 июня 2027</p></div>
    </div>
    <div class="ftr-word" aria-hidden="true">DALA SIGNAL</div>
    <div class="ftr-bottom"><span>Учебный проект. Фестиваль, участники и площадка вымышлены.</span><span>Данные хранятся только в этом браузере</span></div>
  </div></footer>`;
}

function updateCounts() {
  const f = document.getElementById('favCount'), t = document.getElementById('tixCount');
  if (f) { const n = fav.count(); f.dataset.n = n; f.querySelector('b').textContent = n; }
  if (t) { const n = wallet.count(); t.dataset.n = n; t.querySelector('b').textContent = n; t.title = `Мои билеты: ${n}`; }
}

export function initPage(current) {
  document.body.insertAdjacentHTML('afterbegin', header(current));
  document.body.insertAdjacentHTML('beforeend', footer());
  const burger = document.querySelector('.burger');
  burger.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
  });
  document.querySelectorAll('.nav a').forEach((a) => a.addEventListener('click', () => document.body.classList.remove('menu-open')));
  updateCounts();
  window.addEventListener('dala:store', updateCounts);
  const tg = document.getElementById('themeTg');
  const syncTg = () => {
    const t = theme.get();
    tg.setAttribute('aria-label', t === 'day' ? 'Сейчас дневная тема. Включить ночную' : 'Сейчас ночная тема. Включить дневную');
    tg.dataset.t = t;
  };
  tg.addEventListener('click', () => { theme.set(theme.get() === 'day' ? 'night' : 'day'); syncTg(); toast(theme.get() === 'day' ? 'Дневная степь' : 'Ночная степь'); });
  window.addEventListener('dala:theme', syncTg);
  syncTg();

  // Плавное появление блоков
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' })
    : null;
  // Заголовки выезжают построчно: каждая строка (по <br>) — в своей «щели»
  document.querySelectorAll('.page-head h1, .sec-head h2, .venue h2, .plan-h h2').forEach((h) => {
    if (h.dataset.split) return;
    h.dataset.split = '1';
    h.innerHTML = h.innerHTML.split(/<br\s*\/?>/i).map((ln, i) => `<span class="sl" style="--i:${i}"><span>${ln}</span></span>`).join('');
    h.classList.add('split', 'reveal');
  });
  const watch = () => {
    document.querySelectorAll('.reveal:not(.in)').forEach((el) => {
      // Соседние карточки появляются по очереди
      if (!el.style.getPropertyValue('--i') && !el.classList.contains('split')) {
        const sib = [...el.parentElement.children].filter((x) => x.classList.contains('reveal'));
        if (sib.length > 1) el.style.setProperty('--i', String(sib.indexOf(el) % 8));
      }
      io ? io.observe(el) : el.classList.add('in');
    });
  };
  watch();
  return { watch };
}

// Кнопка-звёздочка
export function favButton(kind, id, label) {
  const on = fav.has(kind, id);
  return `<button type="button" class="fav" data-fav="${kind}:${id}" aria-pressed="${on}" aria-label="${on ? 'Убрать из избранного' : 'В избранное'}: ${esc(label)}" title="${on ? 'Убрать из избранного' : 'В избранное'}">${ICON.star}</button>`;
}
// Один обработчик на всю страницу
export function bindFavs(root = document, onChange) {
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-fav]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const [kind, id] = b.dataset.fav.split(':');
    const on = fav.toggle(kind, id);
    document.querySelectorAll(`[data-fav="${kind}:${id}"]`).forEach((x) => {
      x.setAttribute('aria-pressed', on);
      x.setAttribute('aria-label', x.getAttribute('aria-label').replace(/^[^:]+/, on ? 'Убрать из избранного' : 'В избранное'));
      x.title = on ? 'Убрать из избранного' : 'В избранное';
    });
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    toast(on ? (kind === 'sessions' ? 'Добавлено в мой план' : 'Добавлено в избранное') : 'Убрано из избранного');
    onChange?.(kind, id, on);
  });
}
