#!/usr/bin/env node
// serve.mjs - static server for the clips/ tree.
//
//   node scripts/serve.mjs           serve media + engine pages only (for `npm run dev`)
//   node scripts/serve.mjs --built   also serve the built showcase app at /showcase/
//
// The clips/ tree is the web root, so /<block>/<clip>/assets/<clip>.mp4 and
// /<block>/<clip>/index.html (the real engine page) are reachable from the root,
import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = fileURLToPath(new URL('.', import.meta.url))
const SHOWCASE = resolve(HERE, '..')
const CLIPS = resolve(SHOWCASE, '..')
const DIST = join(SHOWCASE, 'dist')
const PORT = Number(process.env.PORT || 5179)
const BUILT = process.argv.includes('--built')

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.md': 'text/markdown; charset=utf-8',
}

function pick(pathname) {
  // the built app lives under /showcase/
  if (BUILT && (pathname === '/showcase' || pathname.startsWith('/showcase/'))) {
    let rel = pathname.slice('/showcase'.length) || '/'
    if (rel === '/' || rel === '') rel = '/index.html'
    const file = join(DIST, normalize(rel).replace(/^(\.\.[/\\])+/, ''))
    if (existsSync(file) && statSync(file).isFile()) return file
    const idx = join(DIST, 'index.html')
    if (existsSync(idx)) return idx
    return null
  }
  const file = join(CLIPS, normalize(pathname).replace(/^(\.\.[/\\])+/, ''))
  if (!file.startsWith(CLIPS)) return null
  if (existsSync(file) && statSync(file).isFile()) return file
  return null
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost')
  const file = pick(decodeURIComponent(url.pathname))
  if (!file) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
    res.end('not found: ' + url.pathname)
    return
  }
  const type = MIME[extname(file).toLowerCase()] || 'application/octet-stream'
  const stat = statSync(file)
  const range = req.headers.range
  if (range && /^bytes=/.test(range)) {
    const [s, e] = range.replace('bytes=', '').split('-')
    const start = s ? Number(s) : 0
    const end = e ? Number(e) : stat.size - 1
    res.writeHead(206, {
      'content-type': type,
      'content-range': `bytes ${start}-${end}/${stat.size}`,
      'accept-ranges': 'bytes',
      'content-length': end - start + 1,
    })
    createReadStream(file, { start, end }).pipe(res)
    return
  }
  res.writeHead(200, {
    'content-type': type,
    'content-length': stat.size,
    'accept-ranges': 'bytes',
    'cache-control': 'no-cache',
  })
  createReadStream(file).pipe(res)
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`clips static server  http://127.0.0.1:${PORT}/`)
  console.log(`  root  ${CLIPS}`)
  console.log(BUILT ? `  app   http://127.0.0.1:${PORT}/showcase/` : '  app   (build first, then --built)')
})
