import { useCallback } from 'react'
import { copy } from '../content/copy'
import { projects } from '../content/projects'
import { useI18n } from '../lib/i18n'
import { useReducedMotion, useWide } from '../lib/media'
import { FIRST_CASE_SCENE, sceneState } from '../lib/scenes'
import { goToSection, scrollToY } from '../lib/smooth'
import { useActiveScene } from '../lib/useActiveScene'
import { ProjectCase } from './ProjectCase'
import './Projects.css'

export function Projects() {
  const { t } = useI18n()
  const wide = useWide()
  const reduced = useReducedMotion()
  const pinned = wide && !reduced
  const scene = useActiveScene()
  const active = Math.min(projects.length - 1, Math.max(0, scene - FIRST_CASE_SCENE))

  const goToCase = useCallback(
    (i: number, immediate = false) => {
      const y = sceneState.layout?.formScroll[FIRST_CASE_SCENE + i]
      if (pinned && y !== undefined) scrollToY(y, immediate)
      else goToSection(`work-${projects[i]?.id}`)
    },
    [pinned],
  )

  return (
    <section id="work" className="work section" aria-labelledby="work-title">
      <header className="work__head">
        <p className="section-label">{t(copy.work.label)}</p>
        <h2 id="work-title" className="work__title">
          {t(copy.work.title)}
        </h2>
        <p className="work__intro">{t(copy.work.intro)}</p>
        <ol className="work__overview">
          {projects.map((p, i) => (
            <li key={p.id}>
              <a
                href={`#work-${p.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  goToCase(i)
                }}
              >
                <span className="mono" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="work__overview-name">{p.name}</span>
                <span className="work__overview-kind">{t(p.kind)}</span>
              </a>
            </li>
          ))}
        </ol>
      </header>

      <div className="work__track" data-pinned={pinned} style={{ '--cases': projects.length } as React.CSSProperties}>
        {pinned &&
          projects.map((p, i) => (
            <div
              key={p.id}
              className="work__marker"
              data-scene={FIRST_CASE_SCENE + i}
              style={{ top: `${i * 100}vh` }}
              aria-hidden="true"
            />
          ))}
        <div className="work__stage" data-sticky>
          {projects.map((p, i) => (
            <ProjectCase
              key={p.id}
              project={p}
              index={i}
              total={projects.length}
              scene={FIRST_CASE_SCENE + i}
              pinned={pinned}
              active={i === active}
              onFocusCase={(idx) => goToCase(idx, true)}
            />
          ))}
          {pinned && (
            <nav className="work__index" aria-label={t(copy.a11y.projectNav)}>
              <ol>
                {projects.map((p, i) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      aria-current={i === active ? 'true' : undefined}
                      onClick={() => goToCase(i)}
                    >
                      {String(i + 1).padStart(2, '0')} {p.name}
                      <span className="work__index-dash" aria-hidden="true">
                        {' '}
                        —
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
          )}
        </div>
      </div>
    </section>
  )
}
