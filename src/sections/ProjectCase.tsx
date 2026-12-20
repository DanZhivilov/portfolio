import type { FocusEvent } from 'react'
import { copy } from '../content/copy'
import type { Project, ProjectLink } from '../content/types'
import { useI18n } from '../lib/i18n'
import { CaseVisual } from './CaseVisual'

interface Props {
  project: Project
  index: number
  total: number
  scene: number
  pinned: boolean
  active: boolean
  onFocusCase: (index: number) => void
}

function CaseLink({ link, primary }: { link: ProjectLink; primary: boolean }) {
  const { t } = useI18n()
  if (!link.href) {
    return (
      <span className="btn btn--placeholder">
        {t(link.label)} <span className="placeholder">{t(copy.work.linkPlaceholder)}</span>
      </span>
    )
  }
  return (
    <a
      className={`btn ${primary ? 'btn--accent' : 'btn--ghost'}`}
      href={link.href}
      target="_blank"
      rel="noreferrer"
    >
      {t(link.label)} <span className="arrow" aria-hidden="true">↗</span>
      <span className="sr-only"> ({t(copy.a11y.external)})</span>
    </a>
  )
}

export function ProjectCase({ project: p, index, total, scene, pinned, active, onFocusCase }: Props) {
  const { t } = useI18n()
  const num = String(index + 1).padStart(2, '0')
  const titleId = `case-${p.id}`
  const side = index % 2 === 0 ? 'left' : 'right'

  return (
    <article
      id={`work-${p.id}`}
      className="case"
      data-side={side}
      data-active={pinned ? active : undefined}
      data-scene={pinned ? undefined : scene}
      aria-labelledby={titleId}
      onFocus={(e: FocusEvent) => {
        if (pinned && !active && e.target !== e.currentTarget) onFocusCase(index)
      }}
    >
      <div className="case__text">
        <p className="case__eyebrow mono">
          {t(copy.work.caseOf)} {num} / {String(total).padStart(2, '0')}
          {p.flagship && <span className="case__flag"> · {t(copy.work.flagship)}</span>} · {t(p.kind)}
        </p>
        <h3 id={titleId} className="case__title" translate="no">
          {p.name}
        </h3>
        <p className="case__tagline">{t(p.tagline)}</p>
        {p.team && (
          <p className="case__team">
            <span className="case__team-tag">{t(copy.work.team)}</span> {t(p.team)}
          </p>
        )}

        <dl className="case__facts">
          <div>
            <dt>{t(copy.work.problem)}</dt>
            <dd>{t(p.problem)}</dd>
          </div>
          <div>
            <dt>{t(copy.work.solution)}</dt>
            <dd>{t(p.solution)}</dd>
          </div>
          <div>
            <dt>{t(copy.work.role)}</dt>
            <dd>{t(p.role)}</dd>
          </div>
          <div>
            <dt>{t(copy.work.stack)}</dt>
            <dd>
              <ul className="case__stack">
                {p.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </dd>
          </div>
          {p.metrics.length > 0 && (
          <div>
            <dt>{t(copy.work.result)}</dt>
            <dd>
              <ul className="case__metrics">
                {p.metrics.map((m) => (
                  <li key={m.label.en}>
                    <span className="case__metric-value">{m.value ?? t(copy.work.metricPlaceholder)}</span>{' '}
                    {t(m.label)}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
          )}
        </dl>

        <div className="case__links">
          {p.links.map((l, i) => (
            <CaseLink key={l.kind + i} link={l} primary={i === 0} />
          ))}
          {p.privateNote && <span className="case__private mono">{t(p.privateNote)}</span>}
        </div>
      </div>
      <CaseVisual shape={p.shape} scene={scene} />
    </article>
  )
}
