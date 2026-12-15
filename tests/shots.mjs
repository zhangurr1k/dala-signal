// Скриншоты всех страниц на 5 ширинах + сбор ошибок консоли.
// Запуск: npm run build && node tests/shots.mjs [url] [--pages=index,map] [--widths=1440,390] [--full] [--theme=day]
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { startServer } from './serve.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => (args.find((a) => a.startsWith(`--${k}=`)) || '').split('=')[1] || d;
const full = args.includes('--full');
const themeOpt = opt('theme', 'night');
let base = args.find((a) => a.startsWith('http'));
let srv;
if (!base) { srv = await startServer(); base = srv.url; }

const pages = opt('pages', 'index,lineup,schedule,map,seats,tickets').split(',');
const widths = opt('widths', '1920,1440,1024,768,390').split(',').map(Number);
const out = new URL('./out/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const errors = [];
for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w <= 420 ? 844 : w <= 800 ? 1024 : 1000 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  if (themeOpt === 'day') await ctx.addInitScript(() => localStorage.setItem('dala.theme', 'day'));
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${w}] ${page.url()}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`[${w}] ${page.url()}: ${e.message}`));
  for (const p of pages) {
    await page.goto(`${base}/${p}.html`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.querySelectorAll('.reveal').forEach((e) => e.classList.add('in')));
    await page.waitForTimeout(250);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (overflow > 1) errors.push(`[${w}] ${p}: горизонтальная прокрутка на ${overflow}px`);
    await page.screenshot({ path: `${out}${p}-${w}${themeOpt === 'day' ? '-day' : ''}.png`, fullPage: full });
  }
  await ctx.close();
}
await browser.close();
srv?.close();
console.log(errors.length ? `ОШИБКИ:\n${errors.join('\n')}` : 'Ошибок в консоли нет, горизонтальной прокрутки нет');
console.log(`Скриншоты: ${out}`);
