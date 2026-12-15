import QRCode from 'qrcode';
import { initPage, ICON, LOGO, esc, money, plural, toast, wallet, fav, sheet, $ } from '../common.js';
import { DAYS, SESSIONS, stageById, personById, toMin } from '../data.js';
import '../css/tickets.css';

const main = document.getElementById('main');
const url = new URL(location.href);
const fresh = url.searchParams.get('order');

main.innerHTML = `
<section class="page-head"><div class="wrap">
  <span class="num">06 / 06</span>
  <h1>Мои <em>билеты</em></h1>
  <div class="row">
    <p class="lede">Билеты хранятся в этом браузере и работают без интернета. На входе покажите QR-код с экрана — яркость поднимем сами.</p>
    <div class="meta" id="tMeta"></div>
  </div>
</div></section>
<section class="wrap tix">
  <div id="banner"></div>
  <div id="orders"></div>
  <section class="plan" aria-labelledby="plan-h">
    <div class="plan-h"><p class="eyebrow"><b>★</b> Мой план</p><h2 id="plan-h">Не пропустить</h2></div>
    <div id="plan"></div>
  </section>
</section>`;

initPage('tickets.html');

const payload = (o, t) => `DALA27|${t.id}|D${t.days.join('')}|${t.seat}|${t.secret}`;
const daysText = (days) => (days.length === 3 ? '18–20 июня · 3 дня' : DAYS[days[0] - 1].label);
const qrCache = new Map();
async function qrSvg(text) {
  if (!qrCache.has(text)) qrCache.set(text, await QRCode.toString(text, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#17140f', light: '#0000' } }));
  return qrCache.get(text);
}

function ticketHtml(o, t) {
  return `<article class="ticket${o.id === fresh ? ' fresh' : ''}" id="t-${t.id}" data-t="${t.id}">
    <div class="t-main">
      <header class="t-top">
        <span class="t-logo">${LOGO}<b>DALA SIGNAL</b></span>
        <span class="mono">${o.pass ? 'Абонемент' : 'Билет на день'}</span>
      </header>
      <div class="t-when"><span class="mono">Когда</span><b>${daysText(t.days)}</b></div>
      <div class="t-seat">
        <div><span class="mono">Зал</span><b>Шаңырақ</b></div>
        <div><span class="mono">Ряд</span><b class="big">${t.row}</b></div>
        <div><span class="mono">Место</span><b class="big">${t.n}</b></div>
        <div><span class="mono">Зона</span><b>${esc(t.zoneName)}</b></div>
      </div>
      <footer class="t-foot">
        <div><span class="mono">Гость</span><b>${esc(o.name)}</b></div>
        <div><span class="mono">Тариф</span><b>${esc(t.catName)}</b></div>
        <div><span class="mono">Цена</span><b>${money(t.price)}</b></div>
      </footer>
    </div>
    <div class="t-stub">
      <div class="t-qr" data-qr="${esc(payload(o, t))}" aria-label="QR-код билета ${t.id}" role="img"></div>
      <span class="t-id mono">${t.id}</span>
      <span class="t-gate mono">Вход · мост Жасыл</span>
    </div>
    <div class="t-acts">
      <button class="btn small" data-act="show">${ICON.ticket} Показать на входе</button>
      <button class="btn ghost small" data-act="png">${ICON.dl} PNG</button>
      <button class="btn ghost small" data-act="print">Печать</button>
      <button class="btn ghost small t-ret" data-act="return">Вернуть</button>
    </div>
  </article>`;
}

async function renderOrders() {
  const orders = wallet.all().slice().reverse();
  const n = wallet.count();
  $('#tMeta').innerHTML = `<span><b>${n}</b>${plural(n, 'билет', 'билета', 'билетов')}</span><span><b>${orders.length}</b>${plural(orders.length, 'заказ', 'заказа', 'заказов')}</span>`;
  const f = orders.find((o) => o.id === fresh);
  $('#banner').innerHTML = f ? `<div class="banner"><span class="banner-ok" aria-hidden="true">✓</span><div><b>Заказ ${f.id} оформлен</b><p>${f.tickets.length} ${plural(f.tickets.length, 'билет', 'билета', 'билетов')} на сумму ${money(f.total)}. Подтверждение ушло бы на ${esc(f.email)} — это учебный проект, письма не отправляются.</p></div></div>` : '';
  if (!orders.length) {
    $('#orders').innerHTML = `<div class="t-empty">
      <svg viewBox="0 0 240 120" aria-hidden="true"><path d="M20 30h200v18a12 12 0 000 24v18H20V72a12 12 0 000-24z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 5"/><path d="M160 30v60" stroke="currentColor" stroke-dasharray="3 4"/><circle cx="190" cy="60" r="10" fill="var(--ember)"/></svg>
      <h3>Пока ни одного билета</h3>
      <p>Выберите места в зале «Шаңырақ» — билет появится здесь сразу после оформления и останется после перезагрузки страницы.</p>
      <a class="btn" href="./seats.html">${ICON.ticket} Выбрать места</a>
    </div>`;
    return;
  }
  $('#orders').innerHTML = orders.map((o) => `
    <section class="order-g" aria-label="Заказ ${o.id}">
      <header class="order-gh mono">
        <span>Заказ <b>${o.id}</b></span>
        <span>${new Date(o.created).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</span>
        <span>${daysText(o.days)}</span>
        ${o.promo ? `<span>Промокод ${o.promo}</span>` : ''}
        <span class="sum">Итого ${money(o.total)}</span>
      </header>
      <div class="order-gt">${o.tickets.map((t) => ticketHtml(o, t)).join('')}</div>
    </section>`).join('');
  for (const el of document.querySelectorAll('[data-qr]')) el.innerHTML = await qrSvg(el.dataset.qr);
  if (fresh) document.querySelector('.ticket.fresh')?.scrollIntoView({ block: 'center' });
}

function renderPlan() {
  const f = fav.all();
  const people = new Set(f.people);
  const list = SESSIONS.filter((s) => f.sessions.includes(s.id) || s.people.some((p) => people.has(p)))
    .sort((a, b) => a.day - b.day || toMin(a.start) - toMin(b.start));
  $('#plan').innerHTML = list.length
    ? `<div class="plan-days">${DAYS.map((d) => {
        const ss = list.filter((s) => s.day === d.id);
        return `<div class="plan-day"><h3><span class="mono">${d.label}</span>${d.theme}</h3>${ss.length
          ? `<ul>${ss.map((s) => `<li><a href="./schedule.html?day=${s.day}&focus=${s.id}"><time class="mono">${s.start}</time><span>${esc(s.title)}<small>${stageById[s.stage].name} · ${s.people.map((p) => esc(personById[p].name)).join(', ')}</small></span></a></li>`).join('')}</ul>`
          : '<p class="muted">Ничего не отмечено</p>'}</div>`;
      }).join('')}</div>`
    : `<p class="muted plan-empty">Отметьте звёздочкой участников или события — здесь соберётся ваш маршрут по фестивалю. <a href="./lineup.html">К участникам →</a></p>`;
}

// ─────────────  Действия с билетом  ─────────────
const find = (tid) => { for (const o of wallet.all()) { const t = o.tickets.find((x) => x.id === tid); if (t) return { o, t }; } return {}; };

async function showAtGate(o, t) {
  const svg = await qrSvg(payload(o, t));
  const { el } = sheet(`<div class="gate">
    <p class="mono">Покажите контролёру</p>
    <div class="gate-qr">${svg}</div>
    <b class="gate-seat">Ряд ${t.row} · Место ${t.n}</b>
    <span class="mono">${daysText(t.days)} · ${esc(t.zoneName)}</span>
    <span class="mono gate-id">${t.id}</span>
  </div>`);
  el.classList.add('sheet-gate');
}

async function downloadPng(o, t) {
  await document.fonts.ready;
  const W = 1400, H = 600, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#efe7d8'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#ff5b23'; x.fillRect(0, 0, W, 14);
  // Перфорация
  x.fillStyle = '#0c0e13';
  for (let y = 40; y < H; y += 26) { x.beginPath(); x.arc(980, y, 5, 0, 7); x.fill(); }
  x.beginPath(); x.arc(980, 0, 26, 0, 7); x.arc(980, H, 26, 0, 7); x.fill();
  const D = '"Unbounded Variable", sans-serif', M = '"JetBrains Mono", monospace', B = '"Onest Variable", sans-serif';
  x.fillStyle = '#17140f';
  x.font = `700 46px ${D}`; x.fillText('DALA SIGNAL', 60, 100);
  x.font = `400 20px ${M}`; x.fillStyle = '#6b6357'; x.fillText(o.pass ? 'АБОНЕМЕНТ · ОСТРОВ ЖАСЫЛ, АСТАНА' : 'БИЛЕТ НА ДЕНЬ · ОСТРОВ ЖАСЫЛ, АСТАНА', 60, 140);
  x.fillStyle = '#17140f'; x.font = `600 38px ${B}`; x.fillText(daysText(t.days), 60, 220);
  const col = (lbl, val, cx, size = 64) => { x.fillStyle = '#6b6357'; x.font = `400 18px ${M}`; x.fillText(lbl, cx, 300); x.fillStyle = '#17140f'; x.font = `700 ${size}px ${D}`; x.fillText(val, cx, 300 + size + 10); };
  col('ЗАЛ', 'Шаңырақ', 60, 40); col('РЯД', t.row, 360); col('МЕСТО', String(t.n), 500); col('ЗОНА', t.zoneName, 680, 30);
  x.fillStyle = '#6b6357'; x.font = `400 18px ${M}`;
  x.fillText('ГОСТЬ', 60, 480); x.fillText('ТАРИФ', 460, 480); x.fillText('ЦЕНА', 720, 480);
  x.fillStyle = '#17140f'; x.font = `600 26px ${B}`;
  x.fillText(o.name.slice(0, 26), 60, 520); x.fillText(t.catName, 460, 520); x.fillText(money(t.price), 720, 520);
  const q = document.createElement('canvas');
  await QRCode.toCanvas(q, payload(o, t), { width: 300, margin: 0, color: { dark: '#17140f', light: '#efe7d8' } });
  x.drawImage(q, 1040, 110, 300, 300);
  x.fillStyle = '#17140f'; x.font = `600 20px ${M}`; x.textAlign = 'center'; x.fillText(t.id, 1190, 460);
  x.fillStyle = '#6b6357'; x.font = `400 16px ${M}`; x.fillText('ВХОД · МОСТ ЖАСЫЛ', 1190, 492);
  const a = document.createElement('a');
  a.download = `${t.id}.png`;
  a.href = c.toDataURL('image/png');
  a.click();
  toast('Билет сохранён картинкой');
}

function printTicket(tid) {
  document.body.classList.add('printing');
  document.getElementById(`t-${tid}`).classList.add('print-me');
  const done = () => { document.body.classList.remove('printing'); document.querySelectorAll('.print-me').forEach((e) => e.classList.remove('print-me')); removeEventListener('afterprint', done); };
  addEventListener('afterprint', done);
  print();
  setTimeout(done, 1500);
}

function askReturn(o, t) {
  const { el, close } = sheet(`<div class="ret">
    <h2>Вернуть билет?</h2>
    <p>Ряд ${t.row}, место ${t.n} · ${daysText(t.days)}. Место снова станет свободным на схеме зала, а QR-код перестанет действовать.</p>
    <p class="ret-sum">К возврату: <b>${money(t.price)}</b></p>
    <div class="ret-acts"><button class="btn" data-yes>Да, вернуть</button><button class="btn ghost" data-no>Оставить</button></div>
  </div>`);
  el.querySelector('[data-no]').onclick = close;
  el.querySelector('[data-yes]').onclick = () => { wallet.remove(t.id); close(); toast(`Билет ${t.row}-${t.n} возвращён`); };
}

main.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const { o, t } = find(b.closest('[data-t]').dataset.t);
  if (!t) return;
  const act = b.dataset.act;
  if (act === 'show') showAtGate(o, t);
  if (act === 'png') downloadPng(o, t);
  if (act === 'print') printTicket(t.id);
  if (act === 'return') askReturn(o, t);
});

window.addEventListener('dala:store', (e) => { if (e.detail === 'dala.tickets.v1') renderOrders(); else renderPlan(); });
renderOrders();
renderPlan();
