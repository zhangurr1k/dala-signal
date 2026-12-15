// Сквозная проверка всех шести страниц в настоящем браузере (Playwright, Chromium).
// Запуск: npm run build && npm test          — проверяет локальную сборку dist/
//         node tests/e2e.mjs https://…/        — проверяет опубликованный сайт
import { chromium, devices } from 'playwright';
import assert from 'node:assert/strict';
import { startServer } from './serve.mjs';
import { quote } from '../src/pricing.js';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';

// Читает QR-код со скриншота элемента — как это сделал бы сканер на входе
async function readQr(locator) {
  const png = PNG.sync.read(await locator.screenshot());
  return jsQR(new Uint8ClampedArray(png.data), png.width, png.height)?.data ?? null;
}

let base = process.argv.find((a) => a.startsWith('http'));
let srv;
if (!base) { srv = await startServer(); base = srv.url; }
base = base.replace(/\/$/, '');

const browser = await chromium.launch();
const results = [];
const errors = [];
async function step(name, fn) {
  const t = Date.now();
  try { await fn(); results.push(`  ✓ ${name} (${Date.now() - t} мс)`); }
  catch (e) { results.push(`  ✗ ${name}\n      ${e.message.split('\n').slice(0, 5).join(' ')}`); process.exitCode = 1; }
}
function watch(page) {
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${page.url()}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`));
}

// ─────────────  Модуль цен (без браузера)  ─────────────
await step('Расчёт цены: зоны, тарифы, абонемент, промокод, сбор', async () => {
  const q1 = quote([{ row: 'А', n: 1, cat: 'adult' }, { row: 'Д', n: 3, cat: 'student' }], [1]);
  assert.equal(q1.base, 28000 + 13300);
  assert.equal(q1.fee, Math.round(41300 * 0.03));
  assert.equal(q1.total, 41300 + 1239);
  const q2 = quote([{ row: 'М', n: 1, cat: 'child' }], [1, 2, 3], ' dala10 ');
  assert.equal(q2.base, 6000 * 3);
  assert.equal(q2.passOff, 3600);
  assert.equal(q2.promoOff, 1440);
  assert.equal(q2.total, 12960 + 389);
  assert.equal(quote([], [1], 'НЕТТАКОГО').validPromo, false);
});

const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
watch(page);

await step('Все 6 страниц открываются, меню ведёт куда надо', async () => {
  await page.goto(`${base}/index.html`);
  for (const [label, file] of [['Участники', 'lineup'], ['Расписание', 'schedule'], ['Карта', 'map'], ['Места', 'seats'], ['Мои билеты', 'tickets'], ['Фестиваль', 'index']]) {
    await page.click(`.nav a:has-text("${label}")`);
    await page.waitForURL(new RegExp(`${file}\\.html`));
    assert.equal(await page.locator(`.nav a[aria-current="page"]`).innerText().then((t) => t.includes(label)), true);
  }
});

await step('Главная: обратный отсчёт тикает, кнопки ведут на места и программу', async () => {
  await page.goto(`${base}/index.html`);
  const a = await page.locator('#countdown').innerText();
  await page.waitForTimeout(1100);
  assert.notEqual(await page.locator('#countdown').innerText(), a);
  assert.match(await page.locator('.hero-cta a').first().getAttribute('href'), /seats/);
  await page.click('.day-link >> nth=1');
  await page.waitForURL(/schedule\.html\?day=2/);
  assert.equal(await page.locator('.s-day[aria-selected="true"]').getAttribute('data-day'), '2');
});

await step('Участники: фильтры, поиск, избранное, карточка', async () => {
  await page.goto(`${base}/lineup.html`);
  assert.equal(await page.locator('.card').count(), 32);
  await page.click('.chip[data-k="role"][data-v="artist"]');
  assert.equal(await page.locator('.card').count(), 16);
  await page.click('.chip[data-k="track"][data-v="craft"]');
  assert.equal(await page.locator('.card').count(), 1); // Камыш
  await page.click('#reset');
  await page.fill('#q', 'домбр');
  await page.waitForTimeout(250);
  assert.equal(await page.locator('.card').count(), 1);
  await page.fill('#q', '');
  await page.waitForTimeout(250);
  await page.selectOption('#stage', 'oshaq');
  assert.ok((await page.locator('.card').count()) > 3);
  assert.match(page.url(), /stage=oshaq/);
  await page.click('#reset');
  await page.click('.card:has-text("QOSHQAR") .fav');
  await page.click('.card:has-text("Сая") .fav');
  assert.equal(await page.locator('#favCount b').innerText(), '2');
  await page.click('.chip[data-k="fav"]');
  assert.equal(await page.locator('.card').count(), 2);
  await page.click('.chip[data-k="fav"]');
  await page.click('.card:has-text("Олжас") .card-hit');
  await page.waitForSelector('.sheet.open');
  assert.equal(await page.locator('.person-ss li').count(), 3);
  await page.keyboard.press('Escape');
  await page.waitForSelector('.sheet', { state: 'detached' });
});

await step('Расписание: дни, мой план, пересечения, список, .ics', async () => {
  await page.goto(`${base}/schedule.html?day=1&view=grid`);
  assert.equal(await page.locator('.sg-col').count(), 4);
  assert.equal(await page.locator('.ev').count(), 15);
  await page.click('#ev-d1-01 .fav');
  await page.click('#ev-d1-09 .fav'); // 11:00–13:00 пересекается с 11:00–11:45
  assert.equal(await page.locator('.tag-x').count(), 2);
  await page.click('.s-only');
  assert.equal(await page.locator('.ev').count(), 3); // 2 отмеченных + QOSHQAR (избранный артист)
  await page.click('[data-view="list"]');
  assert.ok(await page.locator('.slist').isVisible());
  await page.click('[data-kind="workshop"]');
  assert.equal(await page.locator('.ev').count(), 1);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#ics')]);
  assert.equal(dl.suggestedFilename(), 'dala-signal-plan.ics');
  const ics = await (await dl.createReadStream()).toArray().then((c) => Buffer.concat(c).toString());
  assert.match(ics, /BEGIN:VEVENT[\s\S]*Войлок/);
  assert.match(ics, /DTSTART:20270618T060000Z/); // 11:00 по Астане
});

await step('Карта: точки, масштаб, слои, маршрут, время', async () => {
  await page.goto(`${base}/map.html`);
  const vb0 = await page.getAttribute('#map', 'viewBox');
  await page.click('#zin');
  assert.notEqual(await page.getAttribute('#map', 'viewBox'), vb0);
  const box = await page.locator('#map').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down(); await page.mouse.move(box.x + box.width / 2 - 120, box.y + box.height / 2 + 40, { steps: 5 }); await page.mouse.up();
  await page.click('#zfit');
  await page.waitForTimeout(700);
  await page.click('.m-list [data-go="kokzhiek"]');
  await page.waitForTimeout(700);
  assert.match(await page.locator('#card').innerText(), /Көкжиек/);
  assert.match(await page.locator('#card').innerText(), /От входа/);
  assert.ok((await page.getAttribute('#route', 'd')).length > 10);
  await page.click('.m-days [data-day="2"]');
  await page.locator('#tRange').fill('1320'); // 22:00
  assert.match(await page.locator('#card').innerText(), /Qyzyl Tas/);
  await page.click('[data-layer="service"]');
  assert.equal(await page.locator('.pt.l-service.off').count(), 6);
  await page.click('.m-x');
  assert.match(await page.locator('#card').innerText(), /сейчас на сценах/i);
});

let ticketCount = 0;
await step('Места: выбор, тарифы, промокод, итог, проверка формы, оформление', async () => {
  await page.goto(`${base}/seats.html`);
  await page.evaluate(() => localStorage.removeItem('dala.draft.v1'));
  await page.reload();
  const free = page.locator('.seat.z-parter:not(.taken)');
  await free.nth(0).click();
  await free.nth(1).click();
  await page.locator('.seat.z-ring:not(.taken):not(.mine)').first().click();
  assert.equal(await page.locator('#oSeats li').count(), 3);
  await page.locator('.o-cat').nth(0).selectOption('student');
  // перезагрузка не теряет черновик
  await page.reload();
  assert.equal(await page.locator('#oSeats li').count(), 3);
  await page.click('[data-mode="pass"]');
  await page.fill('#promo', 'dala10');
  await page.click('#promoF button');
  assert.match(await page.locator('#promoMsg').innerText(), /10%/);
  const totalTxt = await page.locator('.o-sum .total dd').innerText();
  assert.ok(Number(totalTxt.replace(/\D/g, '')) > 0);
  await page.click('#buy');
  assert.equal(await page.getAttribute('#fName', 'aria-invalid'), 'true');
  await page.fill('#fName', 'Тест Тестов');
  await page.fill('#fMail', 'test@example.com');
  await page.fill('#fPhone', '123');
  await page.check('#fAgree');
  await page.click('#buy');
  assert.equal(await page.getAttribute('#fPhone', 'aria-invalid'), 'true');
  await page.fill('#fPhone', '+7 701 000 00 00');
  ticketCount = await page.locator('#oSeats li').count();
  await Promise.all([page.waitForURL(/tickets\.html\?order=DS27-/), page.click('#buy')]);
});

await step('Билеты: QR, «показать на входе», PNG, сохранение после перезагрузки, возврат', async () => {
  await page.waitForSelector('.t-qr svg');
  assert.equal(await page.locator('.ticket').count(), ticketCount);
  assert.match(await page.locator('.banner').innerText(), /оформлен/);
  assert.match(await page.locator('.ticket').first().innerText(), /18–20 июня · 3 дня/);
  await page.reload();
  await page.waitForSelector('.t-qr svg');
  assert.equal(await page.locator('.ticket').count(), ticketCount);
  assert.equal(await page.locator('#tixCount b').innerText(), String(ticketCount));
  await page.click('.ticket >> nth=0 >> [data-act="show"]');
  await page.waitForSelector('.sheet.open .gate-qr svg');
  await page.waitForTimeout(450);
  assert.match(await readQr(page.locator('.gate-qr')), /^DALA27\|/);
  await page.keyboard.press('Escape');
  await page.waitForSelector('.sheet', { state: 'detached' });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ticket >> nth=0 >> [data-act="png"]')]);
  assert.match(dl.suggestedFilename(), /^DS27-.+\.png$/);
  // QR действительно читается сканером, и в нём ровно данные билета
  const qr = await page.locator('.t-qr').first().getAttribute('data-qr');
  assert.equal(await readQr(page.locator('.ticket').first().locator('.t-stub')), qr);
  assert.match(qr, /^DALA27\|DS27-[A-Z0-9]{6}-[А-Я]\d+\|D123\|[А-Я]-\d+\|[A-Z0-9]{10}$/);
  // купленное место занято на схеме
  const seat = qr.split('|')[3];
  await page.goto(`${base}/seats.html?days=pass`);
  assert.equal(await page.locator(`.seat[data-id="${seat}"]`).getAttribute('aria-disabled'), 'true');
  await page.goto(`${base}/tickets.html`);
  await page.click('.ticket >> nth=0 >> [data-act="return"]');
  await page.click('.sheet [data-yes]');
  await page.waitForTimeout(300);
  assert.equal(await page.locator('.ticket').count(), ticketCount - 1);
  // «Мой план» на странице билетов
  assert.match(await page.locator('#plan').innerText(), /Войлок руками/);
});

await step('Синхронизация избранного между вкладками', async () => {
  const p2 = await ctx.newPage();
  await p2.goto(`${base}/lineup.html`);
  await page.goto(`${base}/lineup.html`);
  const before = Number(await p2.locator('#favCount b').innerText());
  await page.click('.card:has-text("TUMAN") .fav');
  await p2.waitForFunction((n) => document.querySelector('#favCount b').textContent === String(n), before + 1, { timeout: 5000 });
  assert.equal(await p2.locator('.card:has-text("TUMAN") .fav').getAttribute('aria-pressed'), 'true');
  await p2.close();
});

await step('Тема: по умолчанию ночь, переключатель «день», запоминается на всех страницах', async () => {
  const c = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const tp = await c.newPage();
  watch(tp);
  await tp.goto(`${base}/index.html`);
  const bg = () => tp.evaluate(() => getComputedStyle(document.body).backgroundColor);
  assert.equal(await tp.evaluate(() => document.documentElement.dataset.theme || 'night'), 'night');
  const night = await bg();
  await tp.click('#themeTg');
  assert.equal(await tp.evaluate(() => document.documentElement.dataset.theme), 'day');
  assert.notEqual(await bg(), night);
  await tp.goto(`${base}/map.html`);
  assert.equal(await tp.evaluate(() => document.documentElement.dataset.theme), 'day');
  await tp.reload();
  assert.equal(await tp.locator('#themeTg').getAttribute('data-t'), 'day');
  await tp.click('#themeTg');
  assert.equal(await tp.evaluate(() => document.documentElement.dataset.theme), 'night');
  await c.close();
});

await step('Мобильный экран: меню, фильтры, карта, места', async () => {
  const m = await browser.newContext({ ...devices['iPhone 13'] });
  const mp = await m.newPage();
  watch(mp);
  await mp.goto(`${base}/index.html`);
  await mp.click('.burger');
  await mp.click('.nav a:has-text("Карта")');
  await mp.waitForURL(/map\.html/);
  await mp.tap('.m-list [data-go="tal"]');
  await mp.waitForTimeout(700);
  assert.match(await mp.locator('#card').innerText(), /Тал/);
  await mp.goto(`${base}/lineup.html`);
  await mp.click('.f-more');
  assert.ok(await mp.locator('#fMore').isVisible());
  await mp.goto(`${base}/seats.html`);
  await mp.locator('.seat.z-amph:not(.taken)').first().tap();
  assert.equal(await mp.locator('#oSeats li:not(.o-empty)').count(), 1);
  assert.ok(await mp.locator('#mCart').isVisible(), 'нижняя плашка заказа видна');
  await mp.click('#mCart');
  await mp.waitForTimeout(800);
  assert.ok(await mp.locator('#mCart').isHidden(), 'плашка прячется, когда заказ на экране');
  for (const p of ['index', 'lineup', 'schedule', 'map', 'seats', 'tickets']) {
    await mp.goto(`${base}/${p}.html`);
    const over = await mp.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(over <= 1, `${p}: горизонтальная прокрутка ${over}px`);
  }
  await m.close();
});

await step('Производительность: загрузка каждой страницы', async () => {
  const lines = [];
  for (const p of ['index', 'lineup', 'schedule', 'map', 'seats', 'tickets']) {
    await page.goto(`${base}/${p}.html`, { waitUntil: 'load' });
    const t = await page.evaluate(() => {
      const n = performance.getEntriesByType('navigation')[0];
      const bytes = performance.getEntriesByType('resource').reduce((a, r) => a + (r.transferSize || r.encodedBodySize || 0), 0) + (n.transferSize || n.encodedBodySize || 0);
      return { load: Math.round(n.loadEventEnd), dcl: Math.round(n.domContentLoadedEventEnd), kb: Math.round(bytes / 1024) };
    });
    lines.push(`${p}: ${t.dcl}/${t.load} мс, ${t.kb} КБ`);
    assert.ok(t.load < 4000, `${p} грузится ${t.load} мс`);
  }
  results.push(`      ${lines.join(' · ')}`);
});

await browser.close();
srv?.close();
console.log(`Проверка: ${base}\n${results.join('\n')}`);
console.log(errors.length ? `\nОшибки консоли:\n${errors.join('\n')}` : '\nОшибок в консоли браузера нет');
if (errors.length) process.exitCode = 1;
