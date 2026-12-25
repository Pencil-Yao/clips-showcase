// serve.mjs - static server for the showcase site.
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
import { networkInterfaces } from 'node:os'
import { fileURLToPath } from 'node:url'

const HERE = fileURLToPath(new URL('.', import.meta.url))
const SHOWCASE = resolve(HERE, '..')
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
  const rel = pathname === '/' ? '/index.html' : pathname
  const safe = normalize(rel).replace(/^(\.\.[/\\])+/, '')
  // the built app wins for the app itself
  if (BUILT) {
    const built = join(DIST, safe)
    if (built.startsWith(DIST) && existsSync(built) && statSync(built).isFile()) return built
    if (safe === '/index.html') {
      const idx = join(DIST, 'index.html')
      if (existsSync(idx)) return idx
    }
  }
  // everything else (media/, fonts/) comes from the showcase directory
  const file = join(SHOWCASE, safe)
  if (!file.startsWith(SHOWCASE)) return null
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

function lanAddresses() {
  const out = []
  for (const list of Object.values(networkInterfaces())) {
    for (const net of list || []) {
      if (net.family === 'IPv4' && !net.internal) out.push(net.address)
    }
  }
  return out
}

server.listen(PORT, '0.0.0.0', () => {
  const app = BUILT ? '/' : '  (build first, then --built)'
  console.log(`clips static server`)
  console.log(`  root  ${SHOWCASE}`)
  console.log(`  local http://127.0.0.1:${PORT}${app}`)
  for (const ip of lanAddresses()) {
    console.log(`  lan   http://${ip}:${PORT}${app}`)
  }
})
