import { initPage, ICON, esc, money, plural, toast, wallet, hash, $, $$ } from '../common.js';
import { DAYS } from '../data.js';
import { ROWS, PRICES, zoneOfRow, seatsInRow, quote, normalizePromo, catById } from '../pricing.js';
import '../css/seats.css';

// ─────────────  Геометрия зала  ─────────────
const CX = 500, CY = 18, R0 = 178, DR = 37, SPREAD = 0.92; // радианы в каждую сторону
const SEATS = [];
ROWS.forEach((row, i) => {
  const n = seatsInRow(i);
  const r = R0 + i * DR;
  const gap = 1.3; // ширина прохода в местах
  const a1 = Math.floor(n / 3), a2 = n - a1;
  const slots = n + gap * 2;
  for (let k = 0; k < n; k++) {
    const pos = k + (k >= a1 ? gap : 0) + (k >= a2 ? gap : 0);
    const th = -SPREAD + (2 * SPREAD * (pos + 0.5)) / slots;
    SEATS.push({ id: `${row}-${k + 1}`, row, ri: i, n: k + 1, k, x: CX + r * Math.sin(th), y: CY + r * Math.cos(th), deg: (-th * 180) / Math.PI, a11y: i === ROWS.length - 1 && (k < 2 || k >= n - 2) });
  }
});
const SEAT = Object.fromEntries(SEATS.map((s) => [s.id, s]));
const byRow = ROWS.map((r) => SEATS.filter((s) => s.row === r));

// Занятость: ~30% мест «уже продано» (одинаково для всех посетителей) + купленные в этом браузере
const soldDemo = (day, id) => (hash(`dala27:${day}:${id}`) % 1000) / 1000 < 0.28 + (id.startsWith('А') || id.startsWith('Б') ? 0.2 : 0);
function isTaken(id, days) {
  return days.some((d) => soldDemo(d, id) || wallet.takenSeats(d).has(id));
}

// ─────────────  Черновик заказа (переживает перезагрузку)  ─────────────
const DRAFT = 'dala.draft.v1';
const url = new URL(location.href);
const draft = (() => { try { return JSON.parse(localStorage.getItem(DRAFT)) || {}; } catch { return {}; } })();
const st = {
  mode: url.searchParams.get('days') === 'pass' ? 'pass' : (draft.mode || '1'),
  seats: draft.seats || [], // [{ id, cat }]
  promo: draft.promo || '',
  zoneHi: url.searchParams.get('zone') || '',
  name: draft.name || '', email: draft.email || '', phone: draft.phone || '',
};
const daysOf = (mode) => (mode === 'pass' ? [1, 2, 3] : [Number(mode)]);
const save = () => localStorage.setItem(DRAFT, JSON.stringify({ mode: st.mode, seats: st.seats, promo: st.promo, name: st.name, email: st.email, phone: st.phone }));

// ─────────────  Разметка  ─────────────
const main = document.getElementById('main');
main.innerHTML = `
<section class="page-head"><div class="wrap">
  <span class="num">05 / 06</span>
  <h1>Ваше место<br>под <em>шаңыраком</em></h1>
  <div class="row">
    <p class="lede">Зал «Шаңырақ» — круглый, как юрта: 324 места амфитеатром вокруг сцены. Днём здесь лекции, вечером — акустические концерты. Билет на место открывает вход на весь остров.</p>
    <div class="meta">${PRICES.zones.map((z) => `<span><b style="color:${z.color}">${money(z.price)}</b>${z.name}</span>`).join('')}</div>
  </div>
</div></section>

<section class="wrap seats">
  <div class="hall-col">
    <div class="hall-bar">
      <div class="f-group" role="radiogroup" aria-label="День">
        ${DAYS.map((d) => `<button class="chip" role="radio" data-mode="${d.id}" aria-checked="false">${d.label}</button>`).join('')}
        <button class="chip pass" role="radio" data-mode="pass" aria-checked="false">Абонемент · 3 дня <small>−${Math.round(PRICES.passDiscount * 100)}%</small></button>
      </div>
      <p class="hall-free mono" id="free" aria-live="polite"></p>
    </div>
    <div class="hall-legend">
      ${PRICES.zones.map((z) => `<button class="lg" data-zone="${z.id}" style="--zc:${z.color}" aria-pressed="false"><i></i>${z.name}<span class="mono">${money(z.price)}</span></button>`).join('')}
      <span class="lg lg-static"><i class="taken"></i>Занято</span>
      <span class="lg lg-static"><i class="mine"></i>Выбрано</span>
      <span class="lg lg-static"><i class="acc"></i>Доступная среда</span>
    </div>
    <div class="hall-scroll" id="hallScroll">
      <svg class="hall" id="hall" viewBox="0 -40 1000 ${CY + R0 + DR * ROWS.length + 30}" role="grid" aria-label="Схема зала: ряды и места. Стрелки — перемещение, пробел — выбрать">
        <path d="M${CX - 150} ${CY + 40} A150 150 0 0 0 ${CX + 150} ${CY + 40}" class="stage-arc"/>
        <path d="M${CX - 150} ${CY + 40} L${CX + 150} ${CY + 40}" class="stage-line"/>
        <text x="${CX}" y="${CY + 92}" class="stage-txt">СЦЕНА</text>
        ${ROWS.map((r, i) => {
          const L = byRow[i][0], Rr = byRow[i].at(-1);
          return `<text class="row-lbl" x="${L.x - 24}" y="${L.y + 5}">${r}</text><text class="row-lbl" x="${Rr.x + 24}" y="${Rr.y + 5}">${r}</text>`;
        }).join('')}
        <g id="seatG">${SEATS.map((s) => `<g class="seat z-${zoneOfRow(s.row).id}${s.a11y ? ' a11y' : ''}" data-id="${s.id}" transform="translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) rotate(${s.deg.toFixed(1)})" role="gridcell" tabindex="-1" aria-label="Ряд ${s.row}, место ${s.n}"><rect x="-9" y="-8" width="18" height="16" rx="4"/>${s.a11y ? '<circle class="acc" r="3.2"/>' : ''}</g>`).join('')}</g>
      </svg>
      <div class="tip" id="tip" role="tooltip" hidden></div>
    </div>
    <p class="hall-hint mono">Нажмите на место, чтобы выбрать · до ${PRICES.maxSeats} мест в заказе${matchMedia('(pointer: coarse)').matches ? ' · схему можно прокручивать вбок' : ' · клавиатура: Tab на схему, стрелки, пробел'}</p>
  </div>

  <button class="m-cart" id="mCart" type="button" hidden><span id="mCartTxt"></span><b>К оформлению ${ICON.arrow}</b></button>
  <aside class="order" id="order" aria-labelledby="ord-h">
    <div class="order-in">
      <div class="order-h"><h2 id="ord-h">Ваш заказ</h2><span class="mono" id="ordDays"></span></div>
      <ul class="o-seats" id="oSeats"></ul>
      <form class="o-promo" id="promoF" novalidate>
        <label class="sr" for="promo">Промокод</label>
        <input class="input" id="promo" placeholder="Промокод" autocomplete="off" spellcheck="false">
        <button class="btn ghost small" type="submit">Применить</button>
      </form>
      <p class="o-promo-msg" id="promoMsg" aria-live="polite"></p>
      <dl class="o-sum" id="oSum"></dl>
      <form class="o-form" id="buyF" novalidate>
        <div class="field"><label for="fName">Имя и фамилия</label><input class="input" id="fName" autocomplete="name" required><span class="err"></span></div>
        <div class="field"><label for="fMail">Эл. почта</label><input class="input" id="fMail" type="email" autocomplete="email" required inputmode="email"><span class="err"></span></div>
        <div class="field"><label for="fPhone">Телефон <span class="muted">(необязательно)</span></label><input class="input" id="fPhone" type="tel" autocomplete="tel" inputmode="tel" placeholder="+7 7__ ___ __ __"><span class="err"></span></div>
        <label class="o-agree"><input type="checkbox" id="fAgree"><span>Согласен с правилами фестиваля. Это учебный проект: оплата не списывается.</span></label>
        <button class="btn o-buy" type="submit" id="buy">${ICON.ticket} <span>Оформить билеты</span></button>
      </form>
    </div>
  </aside>
</section>
`;

initPage('seats.html');

// ─────────────  Отрисовка  ─────────────
const hall = $('#hall');
const tip = $('#tip');
let focusId = null;

function renderHall() {
  const days = daysOf(st.mode);
  const mine = new Set(st.seats.map((s) => s.id));
  let free = 0;
  for (const g of hall.querySelectorAll('.seat')) {
    const id = g.dataset.id;
    const taken = isTaken(id, days) && !mine.has(id);
    g.classList.toggle('taken', taken);
    g.classList.toggle('mine', mine.has(id));
    g.classList.toggle('dim', !!st.zoneHi && zoneOfRow(SEAT[id].row).id !== st.zoneHi);
    g.setAttribute('aria-selected', mine.has(id));
    g.setAttribute('aria-disabled', taken);
    if (!taken && !mine.has(id)) free++;
  }
  $('#free').innerHTML = `Свободно <b>${free}</b> из ${SEATS.length}${st.mode === 'pass' ? ' на все три дня' : ''}`;
  $$('[data-mode]').forEach((b) => b.setAttribute('aria-checked', b.dataset.mode === st.mode));
  $$('[data-zone]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.zone === st.zoneHi));
}

function renderOrder() {
  const days = daysOf(st.mode);
  const q = quote(st.seats.map((s) => ({ row: SEAT[s.id].row, n: SEAT[s.id].n, cat: s.cat, id: s.id })), days, st.promo);
  $('#ordDays').textContent = st.mode === 'pass' ? '18–20 июня · абонемент' : DAYS[days[0] - 1].label;
  $('#oSeats').innerHTML = q.lines.length
    ? q.lines.map((l) => `<li>
        <div class="o-seat-n" style="--zc:${PRICES.zones.find((z) => z.id === l.zone).color}"><b>${l.row}</b><span>${l.n}</span></div>
        <div class="o-seat-i"><span>Ряд ${l.row}, место ${l.n}</span><small class="mono">${l.zoneName}${SEAT[l.id].a11y ? ' · доступная среда' : ''}</small>
          <select class="o-cat" data-cat="${l.id}" aria-label="Тариф для места ${l.row}-${l.n}">${PRICES.categories.map((c) => `<option value="${c.id}"${c.id === l.cat ? ' selected' : ''}>${c.name}${c.k < 1 ? ` −${Math.round((1 - c.k) * 100)}%` : ''}</option>`).join('')}</select>
        </div>
        <div class="o-seat-p"><b>${money(l.sum)}</b>${days.length > 1 ? `<small class="mono">${money(l.perDay)} × ${days.length}</small>` : ''}</div>
        <button class="o-del" data-del="${l.id}" aria-label="Убрать место ${l.row}-${l.n}">×</button>
      </li>`).join('')
    : `<li class="o-empty"><svg viewBox="0 0 60 40" aria-hidden="true"><rect x="4" y="10" width="14" height="13" rx="3"/><rect x="23" y="7" width="14" height="13" rx="3" class="m"/><rect x="42" y="10" width="14" height="13" rx="3"/><path d="M30 26v8M26 30l4 4 4-4"/></svg><span>Выберите места на схеме зала. Цена зависит от зоны и тарифа.</span></li>`;
  const row = (k, v, cls = '') => `<div class="${cls}"><dt>${k}</dt><dd>${v}</dd></div>`;
  $('#oSum').innerHTML = q.lines.length ? [
    row(`${q.lines.length} ${plural(q.lines.length, 'место', 'места', 'мест')} × ${days.length} ${plural(days.length, 'день', 'дня', 'дней')}`, money(q.base)),
    q.passOff ? row(`Абонемент −${Math.round(PRICES.passDiscount * 100)}%`, `−${money(q.passOff)}`, 'minus') : '',
    q.promoOff ? row(`Промокод ${q.promo} −${Math.round(q.promoRate * 100)}%`, `−${money(q.promoOff)}`, 'minus') : '',
    row(`Сервисный сбор ${Math.round(PRICES.feeRate * 100)}%`, money(q.fee)),
    row('Итого', money(q.total), 'total'),
  ].join('') : '';
  $('#buy span').textContent = q.lines.length ? `Оформить за ${money(q.total)}` : 'Оформить билеты';
  $('#buy').disabled = !q.lines.length;
  cart.n = q.lines.length;
  $('#mCartTxt').innerHTML = `${q.lines.length} ${plural(q.lines.length, 'место', 'места', 'мест')} · <b>${money(q.total)}</b>`;
  updateCart();
  const pm = $('#promoMsg');
  if (st.promo && !q.validPromo) { pm.textContent = 'Такого промокода нет'; pm.className = 'o-promo-msg bad'; }
  else if (q.promo) { pm.textContent = `Промокод ${q.promo}: скидка ${Math.round(q.promoRate * 100)}%`; pm.className = 'o-promo-msg ok'; }
  else { pm.textContent = 'Попробуйте DALA10'; pm.className = 'o-promo-msg'; }
  return q;
}

function render() { renderHall(); renderOrder(); save(); }

// ─────────────  Плашка заказа внизу экрана (узкие экраны)  ─────────────
const cart = { n: 0, orderVisible: false };
function updateCart() { const el = document.getElementById('mCart'); if (el) el.hidden = !cart.n || cart.orderVisible || matchMedia('(min-width: 1101px)').matches; }
new IntersectionObserver(([e]) => { cart.orderVisible = e.isIntersecting; updateCart(); }, { rootMargin: '0px 0px -30% 0px' }).observe(document.getElementById('order'));
$('#mCart').addEventListener('click', () => document.getElementById('order').scrollIntoView({ behavior: 'smooth', block: 'start' }));
addEventListener('resize', updateCart);

// ─────────────  Выбор места  ─────────────
function toggleSeat(id) {
  const days = daysOf(st.mode);
  const i = st.seats.findIndex((s) => s.id === id);
  if (i >= 0) { st.seats.splice(i, 1); render(); return; }
  if (isTaken(id, days)) { toast(st.mode === 'pass' ? 'Это место занято хотя бы в один из дней' : 'Это место уже занято'); return; }
  if (st.seats.length >= PRICES.maxSeats) { toast(`В одном заказе — не больше ${PRICES.maxSeats} мест`); return; }
  st.seats.push({ id, cat: 'adult' });
  render();
}

hall.addEventListener('click', (e) => {
  const g = e.target.closest('.seat');
  if (g) { tip.hidden = true; setFocus(g.dataset.id, false); toggleSeat(g.dataset.id); }
});

// Подсказка при наведении
hall.addEventListener('pointerover', (e) => {
  const g = e.target.closest('.seat');
  if (!g || e.pointerType === 'touch') return;
  const s = SEAT[g.dataset.id], z = zoneOfRow(s.row);
  const days = daysOf(st.mode);
  const taken = g.classList.contains('taken');
  tip.innerHTML = `<b>Ряд ${s.row} · место ${s.n}</b><span>${z.name}${s.a11y ? ' · доступная среда' : ''}</span><em>${taken ? 'Занято' : `${money(z.price * days.length * (days.length === 3 ? 1 - PRICES.passDiscount : 1))}${days.length === 3 ? ' за 3 дня' : ''}`}</em>`;
  const r = g.getBoundingClientRect(), pr = $('#hallScroll').getBoundingClientRect();
  tip.style.left = `${r.left - pr.left + r.width / 2 + $('#hallScroll').scrollLeft}px`;
  tip.style.top = `${r.top - pr.top}px`;
  tip.hidden = false;
});
hall.addEventListener('pointerout', (e) => { if (e.target.closest('.seat')) tip.hidden = true; });

// Клавиатура: «блуждающий» tabindex
function setFocus(id, move = true) {
  if (focusId) hall.querySelector(`[data-id="${focusId}"]`)?.setAttribute('tabindex', '-1');
  focusId = id;
  const g = hall.querySelector(`[data-id="${id}"]`);
  g.setAttribute('tabindex', '0');
  if (move) g.focus();
}
hall.addEventListener('keydown', (e) => {
  const g = e.target.closest('.seat');
  if (!g) return;
  const s = SEAT[g.dataset.id];
  let t = null;
  if (e.key === 'ArrowLeft') t = byRow[s.ri][s.k - 1];
  if (e.key === 'ArrowRight') t = byRow[s.ri][s.k + 1];
  const near = (ri) => { const row = byRow[ri]; if (!row) return null; return row.reduce((m, x) => (Math.hypot(x.x - s.x, x.y - s.y) < Math.hypot(m.x - s.x, m.y - s.y) ? x : m)); };
  if (e.key === 'ArrowDown') t = near(s.ri + 1);
  if (e.key === 'ArrowUp') t = near(s.ri - 1);
  if (t) { e.preventDefault(); setFocus(t.id); }
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggleSeat(s.id); }
});
setFocus(byRow[4][Math.floor(byRow[4].length / 2)].id, false);

// ─────────────  Панель  ─────────────
main.addEventListener('click', (e) => {
  const m = e.target.closest('[data-mode]');
  if (m) {
    const prevMode = st.mode;
    st.mode = m.dataset.mode;
    const days = daysOf(st.mode);
    const lost = st.seats.filter((s) => isTaken(s.id, days));
    if (lost.length) {
      st.seats = st.seats.filter((s) => !lost.includes(s));
      toast(`${lost.map((s) => s.id).join(', ')}: ${lost.length > 1 ? 'заняты' : 'занято'} в ${st.mode === 'pass' ? 'один из дней' : 'этот день'} — убрали из заказа`);
    }
    if (prevMode !== st.mode) render();
    return;
  }
  const z = e.target.closest('[data-zone]');
  if (z) { st.zoneHi = st.zoneHi === z.dataset.zone ? '' : z.dataset.zone; renderHall(); return; }
  const d = e.target.closest('[data-del]');
  if (d) { st.seats = st.seats.filter((s) => s.id !== d.dataset.del); render(); }
});
main.addEventListener('change', (e) => {
  const c = e.target.closest('[data-cat]');
  if (c) { st.seats.find((s) => s.id === c.dataset.cat).cat = c.value; render(); }
});
$('#promoF').addEventListener('submit', (e) => {
  e.preventDefault();
  st.promo = normalizePromo($('#promo').value);
  $('#promo').value = st.promo;
  render();
});

// ─────────────  Оформление  ─────────────
const F = { name: $('#fName'), email: $('#fMail'), phone: $('#fPhone') };
F.name.value = st.name; F.email.value = st.email; F.phone.value = st.phone; $('#promo').value = st.promo;
for (const [k, el] of Object.entries(F)) el.addEventListener('input', () => { st[k] = el.value; save(); el.removeAttribute('aria-invalid'); el.nextElementSibling.textContent = ''; });

function validate() {
  const errs = {};
  if (F.name.value.trim().length < 2) errs.name = 'Как к вам обращаться? Нужно имя на билете';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(F.email.value.trim())) errs.email = 'Проверьте адрес почты';
  const ph = F.phone.value.replace(/\D/g, '');
  if (F.phone.value.trim() && !(ph.length === 11 && /^[78]/.test(ph))) errs.phone = 'Формат: +7 7XX XXX XX XX';
  for (const [k, el] of Object.entries(F)) {
    el.toggleAttribute('aria-invalid', !!errs[k]);
    if (errs[k]) el.setAttribute('aria-invalid', 'true');
    el.nextElementSibling.textContent = errs[k] || '';
  }
  if (!$('#fAgree').checked) errs.agree = true;
  $('.o-agree').classList.toggle('bad', !!errs.agree);
  return errs;
}

const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const code = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => ALPH[b % ALPH.length]).join('');

$('#buyF').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errs = validate();
  if (Object.keys(errs).length) {
    const first = Object.keys(errs)[0];
    (first === 'agree' ? $('#fAgree') : F[first]).focus();
    if (first === 'agree') toast('Отметьте согласие с правилами');
    return;
  }
  const days = daysOf(st.mode);
  // Повторная проверка: место могли купить в другой вкладке
  const lost = st.seats.filter((s) => isTaken(s.id, days));
  if (lost.length) { st.seats = st.seats.filter((s) => !lost.includes(s)); render(); toast('Часть мест только что заняли — проверьте заказ'); return; }
  const q = renderOrder();
  const btn = $('#buy');
  btn.disabled = true; btn.classList.add('busy'); btn.querySelector('span').textContent = 'Оформляем…';
  await new Promise((r) => setTimeout(r, 700));
  const orderId = `DS27-${code(6)}`;
  const order = {
    id: orderId, created: new Date().toISOString(), name: F.name.value.trim(), email: F.email.value.trim(), phone: F.phone.value.trim(),
    days, pass: days.length === 3, promo: q.promo, total: q.total, fee: q.fee,
    tickets: q.lines.map((l) => ({
      id: `${orderId}-${l.row}${l.n}`, seat: l.id, row: l.row, n: l.n, zone: l.zone, zoneName: l.zoneName, cat: l.cat, catName: catById(l.cat).name,
      days, price: Math.round((l.sum * q.total) / Math.max(1, q.base)), secret: code(10),
    })),
  };
  wallet.add(order);
  st.seats = []; st.promo = '';
  save();
  location.href = `./tickets.html?order=${orderId}`;
});

window.addEventListener('dala:store', (e) => { if (e.detail === 'dala.tickets.v1') render(); });

// Мобильный: центрируем схему
const sc = $('#hallScroll');
requestAnimationFrame(() => { sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) / 2; });
render();
