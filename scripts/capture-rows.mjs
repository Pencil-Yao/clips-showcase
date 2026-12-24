import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const args = process.argv.slice(2)
const urlIndex = args.indexOf('--url')
const URL_ = urlIndex >= 0 ? args[urlIndex + 1] : 'http://127.0.0.1:5179/showcase/'
const OUT = resolve(process.cwd(), 'out')

const { chromium } = await import('playwright')
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--use-angle=vulkan', '--disable-accelerated-video-decode', '--no-sandbox']
})
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))

await page.goto(URL_, { waitUntil: 'networkidle', timeout: 60000 })
await mkdir(OUT, { recursive: true })

const rows = page.locator('.row')
const total = await rows.count()
const report = []

for (let i = 0; i < total; i++) {
  const row = rows.nth(i)
  await row.scrollIntoViewIfNeeded()
  // park the clip on its poster frame so the capture shows the effect, not a dark beat
  await row.evaluate(async (el) => {
    const v = el.querySelector('video')
    if (!v) return
    const t = Number(v.dataset.posterFrame || 0) / 24
    if (!isFinite(t) || t <= 0) return
    v.pause()
    if (v.readyState < 1) {
      await new Promise((r) => {
        const done = () => {
          v.removeEventListener('loadedmetadata', done)
          r()
        }
        v.addEventListener('loadedmetadata', done)
        setTimeout(r, 3000)
      })
    }
    v.currentTime = t
    await new Promise((r) => {
      const done = () => {
        v.removeEventListener('seeked', done)
        r()
      }
      v.addEventListener('seeked', done)
      setTimeout(r, 3000)
    })
  })
  await page.waitForTimeout(250)
  const id = await row.getAttribute('id')
  const shot = `${OUT}/${id}.jpg`
  await row.screenshot({ path: shot })
  const title = await row.locator('h3').innerText()
  report.push({ id, title, shot })
  process.stdout.write(`\r  captured ${i + 1}/${total}  ${id.padEnd(20)}`)
}

await writeFile(`${OUT}/report.json`, JSON.stringify({ url: URL_, total, errors, rows: report }, null, 2))
await browser.close()
console.log(`\n${total} rows captured into ${OUT}`)
if (errors.length) {
  console.log('page errors:', errors.slice(0, 5))
  process.exitCode = 1
}
