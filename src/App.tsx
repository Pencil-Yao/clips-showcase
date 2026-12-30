import { useEffect, useMemo, useState } from 'react'
import EffectRow from './components/EffectRow'
import { blocks, categories, clips } from './data/effects'
import { contactSheet } from './lib/paths'

// four categories: words / data / transition / combine
export default function App() {
  const [cat, setCat] = useState(categories[0].id)
  const [query, setQuery] = useState('')
  const [blockFilter, setBlockFilter] = useState<string>('')
  const [paused, setPaused] = useState(false)
  const [highlightedId, setHighlightedId] = useState<string | null>(null)

  const blockMap = useMemo(() => Object.fromEntries(blocks.map((b) => [b.id, b])), [])

  const category = useMemo(
    () => categories.find((c) => c.id === cat) ?? categories[0],
    [cat],
  )

  // the clips of this category, in the order of its blocks
  const catClips = useMemo(() => {
    const order = category.blocks
    return clips
      .filter((c) => category.blocks.includes(c.blockDir))
      .sort((a, b) => order.indexOf(a.blockDir) - order.indexOf(b.blockDir))
  }, [category])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return catClips.filter((c) => {
      if (blockFilter && c.blockDir !== blockFilter) return false
      if (!q) return true
      return (
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.block.toLowerCase().includes(q) ||
        c.note.toLowerCase().includes(q)
      )
    })
  }, [catClips, query, blockFilter])

  // the runs of one block, in the order they come
  const groups = useMemo(() => {
    const out: { id: string; list: typeof visible }[] = []
    visible.forEach((clip) => {
      const last = out[out.length - 1]
      if (last && last.id === clip.blockDir) last.list.push(clip)
      else out.push({ id: clip.blockDir, list: [clip] })
    })
    return out
  }, [visible])

  // where a block lives: its category
  const targetOf = (blockDir: string) => {
    const c = categories.find((x) => x.blocks.includes(blockDir))
    return { cat: c ? c.id : categories[0].id }
  }

  // hash: #words | #data | #transition | #combine | #cat-<block> | #<clip id>
  useEffect(() => {
    let timer = 0
    const focusHash = () => {
      const raw = window.location.hash.slice(1)
      setHighlightedId(null)
      if (!raw) return
      if (raw.startsWith('cat-')) {
        setCat(targetOf(raw.slice(4)).cat)
        return
      }
      const m = raw.match(/^(words|data|transition|combine)/)
      if (m) {
        setCat(m[1])
        return
      }
      const clip = clips.find((c) => c.id === raw)
      if (!clip) return
      const c = categories.find((x) => x.blocks.includes(clip.blockDir))
      if (c) setCat(c.id)
      requestAnimationFrame(() => {
        const target = document.getElementById(raw)
        if (!target) return
        target.scrollIntoView({ behavior: 'smooth', block: 'center' })
        setHighlightedId(raw)
        window.clearTimeout(timer)
        timer = window.setTimeout(() => setHighlightedId(null), 2400)
      })
    }
    focusHash()
    window.addEventListener('hashchange', focusHash)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('hashchange', focusHash)
    }
  }, [])

  const totalFrames = clips.reduce((n, c) => n + c.frames, 0)
  const totalSeconds = totalFrames / 24

  const goCategory = (id: string) => {
    setCat(id)
    setBlockFilter('')
    window.history.replaceState(null, '', '#' + id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  let counter = 0

  return (
    <>
      <div className="app-bg" aria-hidden="true" />
      <div className="page">
        <header className="hero">
          <div className="eyebrow">
            <span className="pulse" />
            solgrid.ai kinetic film · effect showcase
          </div>
          <h1>
            Every effect, <span className="grad">one clip per row.</span>
          </h1>
          <p>
            The scene blocks of the solgrid.ai film engine, each one rendered as a standalone
            1080p clip: one effect per clip, 1920×1080 / 24 fps / H.264 Level 4.2 / no audio.
            Every row shows the finished clip, the spec.js that produces it and the parameters
            it runs with.
          </p>
          <div className="hero-stats">
            <div className="stat">
              <b>{clips.length}</b>
              <span>clips</span>
            </div>
            <div className="stat">
              <b>{categories.length}</b>
              <span>categories</span>
            </div>
            <div className="stat">
              <b>{blocks.length}</b>
              <span>scene blocks</span>
            </div>
            <div className="stat">
              <b>{totalFrames.toLocaleString()}</b>
              <span>frames</span>
            </div>
            <div className="stat">
              <b>{totalSeconds.toFixed(1)}s</b>
              <span>total</span>
            </div>
          </div>
          <div className="hero-links">
            <a href={contactSheet} target="_blank" rel="noreferrer">
              总览图 contact sheet
            </a>
            <a href="media/" target="_blank" rel="noreferrer">
              media 目录
            </a>
          </div>
        </header>

        <nav className="nav-shell" aria-label="Categories">
          <div className="nav-inner">
            <div className="nav-brand">
              <span className="dot" />
              clips showcase
            </div>
            {categories.map((c) => (
              <a
                className={`nav-link ${c.id === cat ? 'active' : ''}`}
                key={c.id}
                href={`#${c.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  goCategory(c.id)
                }}
              >
                {c.title}
                <span className="nav-sub">{c.name}</span>
                <span className="count">{c.count}</span>
              </a>
            ))}
          </div>
          <div className="toolbar">
            <input
              className="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索特效名 / 块 / 说明…"
              aria-label="Search effects"
            />
            <select
              className="search"
              value={blockFilter}
              onChange={(e) => setBlockFilter(e.target.value)}
              aria-label="Filter by scene block"
            >
              <option value="">全部块</option>
              {category.blocks.map((id) => (
                <option key={id} value={id}>
                  {blockMap[id]?.title ?? id} · {blockMap[id]?.count ?? 0}
                </option>
              ))}
            </select>
            <button className="tool-btn" onClick={() => setPaused((v) => !v)}>
              {paused ? '▶ 全部播放' : '❙❙ 全部暂停'}
            </button>
            <span className="tool-count">
              {visible.length} / {category.count} 段
            </span>
          </div>
        </nav>

        <main>
          <section className="category" id={`cat-${category.id}`}>
            <div className="category-head">
              <h2>
                <span>{String(category.count).padStart(2, '0')}</span>
                {category.name}
                <em>{category.title}</em>
              </h2>
              <p>{category.blurb}</p>
            </div>
            <div className="rows">
              {groups.map((g) => (
                <div className="group" key={g.id}>
                  {category.blocks.length > 1 && (
                    <div className="group-head">
                      <h3>{blockMap[g.id]?.title ?? g.id}</h3>
                      <p>{blockMap[g.id]?.blurb}</p>
                    </div>
                  )}
                  {g.list.map((clip) => {
                    const i = counter++
                    const t = targetOf(clip.blockDir)
                    return (
                      <EffectRow
                        key={clip.id}
                        clip={clip}
                        index={i}
                        paused={paused}
                        highlighted={highlightedId === clip.id}
                        blockHref={`#${t.cat}`}
                      />
                    )
                  })}
                </div>
              ))}
            </div>
            {visible.length === 0 && <p className="empty">没有匹配的特效。</p>}
          </section>
        </main>

        <footer className="footer">
          <span>clips/showcase — one clip per row, grouped by words / data / transition / combine</span>
          <span>配色取自 配色板.jpg · 深黑 #0B0F14 / 浅灰蓝 #F6F8FE / 黄绿 #C6FF3D</span>
        </footer>
      </div>
    </>
  )
}
