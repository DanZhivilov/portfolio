import type { ShapeId } from '../content/types'
import { city, kanban, nfc, shelf, tutor } from '../content/visuals'
import { useI18n } from '../lib/i18n'

const pct = (v: number) => `${(v * 100).toFixed(2)}%`

/**
 * Decorative labels that sit on top of the particle formation for each case.
 * Hidden from assistive tech: the same facts are in the case text.
 */
export function CaseVisual({ shape, scene }: { shape: ShapeId; scene: number }) {
  const { t } = useI18n()
  return (
    <div className={`case__visual case__visual--${shape}`} data-shape-target={scene} aria-hidden="true">
      {shape === 'kanban' &&
        kanban.columns.map((c, i) => (
          <span
            key={c.en}
            className="vlabel vlabel--center"
            style={{ left: pct((i + 0.5) / kanban.columns.length), top: 0 }}
          >
            {t(c)}
          </span>
        ))}

      {shape === 'city' && (
        <>
          {city.hubs.map((h) => (
            <span key={h.id} className="vlabel vlabel--hub" style={{ left: pct(h.x), top: pct(h.y) }}>
              {t(h.label)}
            </span>
          ))}
          <div className="vcard">
            <span className="vcard__meta">{t(city.request.meta)}</span>
            <span className="vcard__text" lang="kk">
              {city.request.text}
            </span>
            <span className="vcard__route">{t(city.request.route)}</span>
          </div>
          <span className="vlabel vlabel--caption">{t(city.caption)}</span>
        </>
      )}

      {shape === 'question' &&
        tutor.lines.map((l) => (
          <span
            key={l.label.en}
            className="vlabel"
            style={{ left: pct(tutor.linesX), top: `calc(${pct(l.y)} - 30px)` }}
          >
            {t(l.label)}
          </span>
        ))}

      {shape === 'shelf' && (
        <span className="vlabel vlabel--caption">
          <s>{shelf.before}</s>
          <span className="vlabel__accent">→ {shelf.after}</span>
        </span>
      )}

      {shape === 'nfc' && (
        <>
          <span
            className="vlabel"
            style={{ left: pct(nfc.card.x), top: `calc(${pct(nfc.card.y)} - 28px)` }}
          >
            {t(nfc.tap)}
          </span>
          <span
            className="vlabel vlabel--accent"
            style={{ left: pct(nfc.stars.x), top: `calc(${pct(nfc.stars.y)} + 48px)` }}
          >
            {t(nfc.review)}
          </span>
        </>
      )}
    </div>
  )
}
