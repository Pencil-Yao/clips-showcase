import { useEffect, useRef, useState } from 'react'
import type { ClipMeta } from '../types'
import { clipPoster, clipVideo } from '../lib/paths'

interface Props {
  clip: ClipMeta
  paused: boolean
}

export default function VideoPreview({ clip, paused }: Props) {
  const ref = useRef<HTMLVideoElement>(null)
  const [visible, setVisible] = useState(false)
  const [playing, setPlaying] = useState(false)

  // Only decode the clips that are actually on screen - 61 videos at once would
  // starve the decoder and make every row stutter.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => setVisible(entries.some((e) => e.isIntersecting)),
      { rootMargin: '160px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (paused || !visible) {
      el.pause()
      setPlaying(false)
      return
    }
    el.play().then(
      () => setPlaying(true),
      () => setPlaying(false),
    )
  }, [paused, visible])

  const toggle = () => {
    const el = ref.current
    if (!el) return
    if (el.paused) {
      el.play().then(
        () => setPlaying(true),
        () => setPlaying(false),
      )
    } else {
      el.pause()
      setPlaying(false)
    }
  }

  return (
    <div className="preview">
      <video
        ref={ref}
        src={clipVideo(clip)}
        poster={clipPoster(clip)}
        muted
        loop
        playsInline
        preload="metadata"
        data-poster-frame={clip.posterFrame}
      />
      <button className="preview-btn" onClick={toggle} aria-label={playing ? 'pause' : 'play'}>
        {playing ? '❙❙' : '▶'}
      </button>
    </div>
  )
}
