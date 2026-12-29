// check_engine.mjs - open a clip's own engine page and see whether its films load
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://127.0.0.1:5179/';
const clip = process.argv[2] || 'round/round-orbit';
const browser = await chromium.launch({
  executablePath: '/home/ypf/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome',
  args: ['--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
await page.goto(BASE + 'media/' + clip + '/index.html', { waitUntil: 'networkidle' });
await page.waitForTimeout(2500);
const vids = await page.evaluate(() => {
  const vs = [...document.querySelectorAll('video')];
  return {
    total: vs.length,
    ready: vs.filter(v => v.readyState >= 2).length,
    srcs: vs.slice(0, 3).map(v => v.getAttribute('src')),
    errors: vs.map(v => v.error && v.error.code).filter(Boolean),
  };
});
await page.screenshot({ path: 'scripts/engine-' + clip.replace('/', '-') + '.png' });
console.log(JSON.stringify({ clip, vids, errors }, null, 1));
await browser.close();
