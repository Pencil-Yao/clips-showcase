import { useEffect, useRef, useState } from 'react'
import type { ClipMeta } from '../types'
import { clipEngine } from '../lib/paths'

interface Props {
  clip: ClipMeta
  paused: boolean
}

// The engine page is the real film: 1920x1080 inside its own document, driven by
// window.__seek(t). We scale it down with a transform instead of a viewport resize,
// so the layout inside the film stays exactly what the renderer captured.
const W = 1920
const H = 1080

export default function LiveEngine({ clip, paused }: Props) {
  const frameRef = useRef<HTMLIFrameElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.3)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const box = boxRef.current
    if (!box) return
    const ro = new ResizeObserver(() => {
      setScale(Math.min(box.clientWidth / W, box.clientHeight / H))
    })
    ro.observe(box)
    setScale(Math.min(box.clientWidth / W, box.clientHeight / H))
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return
    let raf = 0
    let prev = performance.now()
    let t = 0

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const w = frame.contentWindow as (Window & {
        __ready?: boolean
        __seek?: (t: number) => void
        __film?: { dur: number }
      }) | null
      if (!w || !w.__ready || !w.__seek) return
      setReady(true)
      if (paused || document.hidden) {
        prev = now
        return
      }
      const dt = Math.min(0.1, (now - prev) / 1000)
      prev = now
      const dur = w.__film?.dur ?? 2
      t += dt
      if (t > dur) t = 0
      w.__seek(t)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [paused, clip.id])

  return (
    <div className="live" ref={boxRef}>
      <iframe
        ref={frameRef}
        title={`${clip.id} live engine`}
        src={`${clipEngine(clip)}?render`}
        scrolling="no"
        style={{
          width: W,
          height: H,
          transform: `scale(${scale})`,
          transformOrigin: '0 0',
        }}
      />
      {!ready && <span className="live-badge waiting">booting engine…</span>}
      {ready && <span className="live-badge">live engine</span>}
    </div>
  )
}
