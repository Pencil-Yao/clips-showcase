import { useState } from 'react'
import type { ClipMeta } from '../types'

interface Props {
  clip: ClipMeta
}

export default function SpecPanel({ clip }: Props) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`spec ${open ? 'open' : ''}`}>
      <div className="spec-head">
        <span className="spec-title">spec.js · {clip.specBlock}</span>
        <button className="link-btn" onClick={() => setOpen((v) => !v)}>
          {open ? '收起' : '展开'}
        </button>
      </div>
      {open && (
        <>
          <pre className="spec-code">{clip.source}</pre>
          {clip.params.length > 0 && (
            <table className="params">
              <thead>
                <tr>
                  <th>参数</th>
                  <th>当前值</th>
                </tr>
              </thead>
              <tbody>
                {clip.params.map((p) => (
                  <tr key={p.key}>
                    <td>
                      <code>{p.key}</code>
                    </td>
                    <td>
                      <code>{p.value}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </div>
  )
}
