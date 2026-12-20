export const LOCALES = ['en', 'ru'] as const
export type Locale = (typeof LOCALES)[number]

/** A value that exists in every locale. Missing translations fail type-checking. */
export type Localized<T = string> = Record<Locale, T>

/** Particle formations, in scroll order. Index = scene number in the 3D layer. */
export type ShapeId =
  | 'name'
  | 'noise'
  | 'kanban'
  | 'city'
  | 'question'
  | 'shelf'
  | 'nfc'
  | 'orbit'
  | 'burst'

/** `null` renders the `[метрика]` placeholder: numbers are never invented. */
export interface Metric {
  value: string | null
  label: Localized
}

export type LinkKind = 'repo' | 'site' | 'demo' | 'download'

export interface ProjectLink {
  kind: LinkKind
  label: Localized
  /** `null` renders a visible `[ссылка]` placeholder instead of a dead link. */
  href: string | null
}

export interface Project {
  id: string
  name: string
  shape: ShapeId
  flagship: boolean
  /** Short category line, e.g. "SaaS · auto services". */
  kind: Localized
  /** One sentence: what it is. */
  tagline: Localized
  problem: Localized
  solution: Localized
  /** What Daniil personally did. */
  role: Localized
  /** Set for team projects: shown as an honest "Team · hackathon" badge. */
  team: Localized | null
  stack: readonly string[]
  metrics: readonly Metric[]
  links: readonly ProjectLink[]
  /** Shown when the source is closed, instead of a repo link. */
  privateNote: Localized | null
}
