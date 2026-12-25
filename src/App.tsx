import { useEffect, useMemo, useState } from 'react'
import EffectRow from './components/EffectRow'
import { blocks, clips } from './data/effects'
import { contactSheet } from './lib/paths'

export default function App() {
  const [query, setQuery] = useState('')
  const [blockFilter, setBlockFilter] = useState<string>('')
  const [activeBlock, setActiveBlock] = useState<string>('')
  const [paused, setPaused] = useState(false)
  const [highlightedId, setHighlightedId] = useState<string | null>(null)

  useEffect(() => {
    let timer = 0
    const focusHash = () => {
      const id = window.location.hash.slice(1)
      setHighlightedId(null)
      if (!id) return
      const target = document.getElementById(id)
      if (!target) return
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' })
        setHighlightedId(id)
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

  // scroll spy: mark the block whose section the reader is inside
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY + 180
      let current = ''
      for (const b of blocks) {
        const el = document.getElementById('cat-' + b.id)
        if (el && el.offsetTop <= y) current = b.id
      }
      setActiveBlock(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return clips.filter((c) => {
      if (blockFilter && c.blockDir !== blockFilter) return false
      if (!q) return true
      return (
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.block.toLowerCase().includes(q) ||
        c.note.toLowerCase().includes(q)
      )
    })
  }, [query, blockFilter])

  const totalFrames = clips.reduce((n, c) => n + c.frames, 0)
  const totalSeconds = totalFrames / 24

  const grouped = useMemo(() => {
    return blocks
      .map((b) => ({
        block: b,
        list: visible.filter((c) => c.blockDir === b.id),
      }))
      .filter((g) => g.list.length > 0)
  }, [visible])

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

        <nav className="nav-shell" aria-label="Scene blocks">
          <div className="nav-inner">
            <div className="nav-brand">
              <span className="dot" />
              clips showcase
            </div>
            <a
              className={`nav-link ${blockFilter === '' ? 'active' : ''}`}
              href="#top"
              onClick={(e) => {
                e.preventDefault()
                setBlockFilter('')
              }}
            >
              全部
              <span className="count">{clips.length}</span>
            </a>
            {blocks.map((b) => (
              <a
                className={`nav-link ${activeBlock === b.id ? 'active' : ''}`}
                key={b.id}
                href={`#cat-${b.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  setBlockFilter('')
                  const target = document.getElementById('cat-' + b.id)
                  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
              >
                {b.title}
                <span className="count">{b.count}</span>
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
              {blocks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} · {b.count}
                </option>
              ))}
            </select>
            <button className="tool-btn" onClick={() => setPaused((v) => !v)}>
              {paused ? '▶ 全部播放' : '❙❙ 全部暂停'}
            </button>
            <span className="tool-count">
              {visible.length} / {clips.length} 段
            </span>
          </div>
        </nav>

        <main>
          {grouped.map((g) => (
            <section className="category" id={`cat-${g.block.id}`} key={g.block.id}>
              <div className="category-head">
                <h2>
                  <span>{String(g.block.count).padStart(2, '0')}</span>
                  {g.block.title}
                </h2>
                <p>{g.block.blurb}</p>
              </div>
              <div className="rows">
                {g.list.map((clip) => {
                  const i = counter++
                  return (
                    <EffectRow
                      key={clip.id}
                      clip={clip}
                      index={i}
                      paused={paused}
                      highlighted={highlightedId === clip.id}
                    />
                  )
                })}
              </div>
            </section>
          ))}
          {visible.length === 0 && <p className="empty">没有匹配的特效。</p>}
        </main>

        <footer className="footer">
          <span>clips/showcase — one clip per row, grouped by scene block</span>
          <span>配色取自 配色板.jpg · 深黑 #0B0F14 / 浅灰蓝 #F6F8FE / 黄绿 #C6FF3D</span>
        </footer>
      </div>
    </>
  )
}
