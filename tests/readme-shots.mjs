// Скриншоты для README: компьютер (1440) и телефон (390) каждой страницы, с живыми данными.
// Запуск: npm run build && node tests/readme-shots.mjs
import { chromium, devices } from 'playwright';
import { mkdirSync } from 'node:fs';
import { startServer } from './serve.mjs';

const srv = await startServer();
const out = new URL('../docs/screenshots/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();

async function prepare(page) {
  // Избранное и один заказ — чтобы страницы были «живыми»
  await page.goto(`${srv.url}/index.html`);
  await page.evaluate(() => {
    localStorage.setItem('dala.fav.v1', JSON.stringify({ people: ['qoshqar', 'kozhakhmetova', 'saya'], sessions: ['d1-01', 'd1-09', 'd1-13', 'd2-03'] }));
  });
  await page.goto(`${srv.url}/seats.html`);
  await page.locator('.seat.z-parter:not(.taken)').nth(8).click();
  await page.locator('.seat.z-parter:not(.taken):not(.mine)').nth(8).click();
  await page.fill('#fName', 'Айгерим Нурланова');
  await page.fill('#fMail', 'aigerim@example.com');
  await page.check('#fAgree');
  await Promise.all([page.waitForURL(/tickets/), page.click('#buy')]);
}

const shots = [
  ['index', '/index.html'],
  ['lineup', '/lineup.html'],
  ['schedule', '/schedule.html?day=2'],
  ['map', '/map.html?place=kokzhiek'],
  ['seats', '/seats.html'],
  ['tickets', '/tickets.html'],
];

for (const [kind, opts] of [['desktop', { viewport: { width: 1440, height: 900 } }], ['mobile', { ...devices['iPhone 13'] }]]) {
  const ctx = await browser.newContext({ ...opts, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await prepare(page);
  for (const [name, path] of shots) {
    await page.goto(srv.url + path, { waitUntil: 'networkidle' });
    if (name === 'seats') {
      await page.locator('.seat.z-ring:not(.taken)').nth(3).click();
      await page.locator('.seat.z-ring:not(.taken):not(.mine)').nth(3).click();
      await page.mouse.move(0, 0);
    }
    if (name === 'lineup' || name === 'schedule' || name === 'seats') {
      await page.evaluate(() => scrollTo(0, document.querySelector('.filters, .s-bar, .seats').getBoundingClientRect().top + scrollY - 68));
    }
    if (name === 'tickets') await page.evaluate(() => scrollTo(0, document.querySelector('#orders').getBoundingClientRect().top + scrollY - 90));
    await page.evaluate(() => document.querySelectorAll('.reveal').forEach((e) => e.classList.add('in')));
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${out}${kind}-${name}.png` });
  }
  await ctx.close();
}
await browser.close();
srv.close();
console.log('Готово:', out);
