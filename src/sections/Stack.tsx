import { useState } from 'react'
import { copy } from '../content/copy'
import { stackGroups } from '../content/stack'
import { useI18n } from '../lib/i18n'
import './Stack.css'

const all = stackGroups.flatMap((g) => g.items)
const half = Math.ceil(all.length / 2)
const rows = [all.slice(0, half), all.slice(half)]

/** Marquee rows are decoration (aria-hidden); the grouped list below is the content. */
export function Stack() {
  const { t } = useI18n()
  const [paused, setPaused] = useState(false)
  return (
    <section id="stack" className="stack section" data-scene="7" aria-labelledby="stack-title">
      <p className="section-label">{t(copy.stack.label)}</p>
      <h2 id="stack-title" className="stack__title">
        {t(copy.stack.title)}
      </h2>

      <button
        type="button"
        className="marquee__toggle mono"
        aria-pressed={paused}
        onClick={() => setPaused((p) => !p)}
      >
        <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span>
        <span className="sr-only">{paused ? t(copy.stack.play) : t(copy.stack.pause)}</span>
      </button>
      <div className="marquee" aria-hidden="true" data-paused={paused} translate="no">
        {rows.map((row, r) => (
          <div key={r} className="marquee__row" data-dir={r % 2 ? 'rev' : 'fwd'}>
            {[0, 1].map((copyIdx) => (
              <ul key={copyIdx} className="marquee__track">
                {row.map((item) => (
                  <li key={item}>
                    {item}
                    <span className="marquee__sep">✦</span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>

      <div className="stack__groups">
        {stackGroups.map((g) => (
          <div key={g.id} className="stack__group">
            <h3 className="mono">{t(g.title)}</h3>
            <ul>
              {g.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
