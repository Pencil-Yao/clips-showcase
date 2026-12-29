import { useEffect, useRef, useState } from 'react'
import type { ClipMeta } from '../types'
import LiveEngine from './LiveEngine'
import SpecPanel from './SpecPanel'
import VideoPreview from './VideoPreview'
import { clipEngine, clipSkill, clipSpec, clipVideo } from '../lib/paths'

interface Props {
  clip: ClipMeta
  index: number
  paused: boolean
  highlighted: boolean
  blockHref?: string
}

export default function EffectRow({ clip, index, paused, highlighted, blockHref }: Props) {
  const [live, setLive] = useState(false)
  const rowRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!highlighted) return
    rowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [highlighted])

  return (
    <article
      className={`row ${highlighted ? 'highlight' : ''}`}
      id={clip.id}
      ref={rowRef}
    >
      <div className="row-side">
        <div className="row-meta">
          <div className="row-index">
            <span>{String(index + 1).padStart(2, '0')}</span>
            <a className={`chip chip-${clip.blockDir}`} href={blockHref ?? `#cat-${clip.blockDir}`}>
              {clip.block}
            </a>
          </div>
          <h3>{clip.title}</h3>
          <p className="row-note">{clip.note}</p>
          <div className="row-facts">
            <span>{clip.frames} 帧</span>
            <span>{clip.duration.toFixed(2)} s</span>
            <span>{clip.beats} 拍</span>
            <span>{clip.specBlock}</span>
          </div>
          <div className="row-links">
            <a href={clipVideo(clip)} download>
              mp4
            </a>
            <a href={clipSpec(clip)} target="_blank" rel="noreferrer">
              spec.js
            </a>
            <a href={clipSkill(clip)} target="_blank" rel="noreferrer">
              SKILL.md
            </a>
            <a href={clipEngine(clip)} target="_blank" rel="noreferrer">
              引擎页
            </a>
          </div>
        </div>

        <SpecPanel clip={clip} />
      </div>

      <div className="row-stage">
        {live ? (
          <LiveEngine clip={clip} paused={paused} />
        ) : (
          <VideoPreview clip={clip} paused={paused} />
        )}
        <button
          className={`live-toggle ${live ? 'on' : ''}`}
          onClick={() => setLive((v) => !v)}
        >
          {live ? '● 实时引擎' : '○ 实时引擎'}
        </button>
      </div>
    </article>
  )
}
