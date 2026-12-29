// shot.mjs - a screenshot of one block of the site (for a look at the clips)
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://127.0.0.1:5179/';
const want = process.argv[2] || 'Data';
const browser = await chromium.launch({
  executablePath: '/home/ypf/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome',
  args: ['--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
if (process.argv[3]) {
  await page.locator('.nav-link', { hasText: want }).click();
  await page.waitForTimeout(800);
}
const h = await page.locator('.category-head').first();
if (await h.count()) await h.scrollIntoViewIfNeeded();
await page.waitForTimeout(2500);
await page.screenshot({ path: 'scripts/shot-' + want + '.png' });
console.log('scripts/shot-' + want + '.png');
await browser.close();
