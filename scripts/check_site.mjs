// check_site.mjs - open the built site and check it: every clip has a row, a video and a poster,
// every media file answers 200, and the page logs no error.
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://127.0.0.1:5179/';

// the playwright version in this folder expects a chromium build that is not installed here,
// so point it at the one that is
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/home/ypf/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome',
  args: ['--no-sandbox'],
});
const page = await browser.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);

const rows = await page.locator('article, .clip-row, [data-clip]').count();
const videos = await page.locator('video').count();
const posters = await page.locator('img').count();
const media = await page.evaluate(() =>
  [...document.querySelectorAll('video source, video')].map(v => v.getAttribute('src') || v.currentSrc)
    .filter(Boolean));
const bad = [];
for (const u of media) {
  const r = await page.request.get(new URL(u, BASE).href);
  if (!r.ok()) bad.push(u + ' -> ' + r.status());
}
console.log(JSON.stringify({ rows, videos, posters, media: media.length, bad, errors }, null, 1));
await browser.close();
