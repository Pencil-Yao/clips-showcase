// check_pages.mjs - the four categories and their paging
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://127.0.0.1:5179/';
const browser = await chromium.launch({
  executablePath: '/home/ypf/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome',
  args: ['--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);

const nav = await page.locator('.nav-link').allInnerTexts();
const rows = () => page.locator('article.row').count();
const pagers = () => page.locator('.pager').count();
const hash = () => page.evaluate(() => location.hash);

const out = { nav, steps: [] };
out.steps.push({ at: 'words', rows: await rows(), pagers: await pagers(), hash: await hash() });
await page.locator('.nav-link', { hasText: 'Data' }).click();
await page.waitForTimeout(500);
out.steps.push({ at: 'data', rows: await rows(), pagers: await pagers(), hash: await hash() });
await page.locator('.nav-link', { hasText: 'Transition' }).click();
await page.waitForTimeout(500);
out.steps.push({ at: 'transition', rows: await rows(), pagers: await pagers(), hash: await hash() });
await page.locator('.nav-link', { hasText: 'Combine' }).click();
await page.waitForTimeout(500);
out.steps.push({ at: 'combine', rows: await rows(), pagers: await pagers(), hash: await hash() });
await page.goto(BASE + '#words-3', { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
out.steps.push({ at: '#words-3 (old link)', rows: await rows(), pagers: await pagers(), hash: await hash() });
out.errors = errors;
console.log(JSON.stringify(out, null, 1));
await browser.close();
