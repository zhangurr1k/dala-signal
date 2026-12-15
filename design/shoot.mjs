// Снимает три макета из design/options.html в PNG.
import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(new URL('./options.html', import.meta.url).href);
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(300);
for (const id of ['day', 'orn', 'neo']) await p.locator(`#${id}`).screenshot({ path: new URL(`./option-${id}.png`, import.meta.url).pathname });
await b.close();
