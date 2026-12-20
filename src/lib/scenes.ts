import type { ShapeId } from '../content/types'
import { projects } from '../content/projects'

/**
 * Scene layer: maps the page scroll to a continuous "scene" value that drives
 * the particle morphs. DOM sections mark themselves with `data-scene="n"`,
 * and the element particles should form into with `data-shape-target="n"`.
 * No React state here: the 3D layer reads `sceneState` every frame.
 */

export const SHAPES: readonly ShapeId[] = ['name', 'noise', ...projects.map((p) => p.shape), 'orbit', 'burst']
export const FIRST_CASE_SCENE = 2

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface SceneLayout {
  viewport: { w: number; h: number }
  /** Scroll position at which each scene is fully formed. */
  formScroll: number[]
  /** Anchored shapes scroll with their DOM element; others stay fixed to the viewport. */
  anchored: boolean[]
  /** Target rect in viewport px at formation time; null = whole viewport. */
  rects: (Rect | null)[]
  /** Scroll position until which scene i holds before morphing on (a `data-scene-hold` block). */
  holdUntil: number[]
  /** Monotonic id so consumers know when to regenerate. */
  version: number
}

export const sceneState = {
  scroll: 0,
  scene: 0,
  layout: null as SceneLayout | null,
}

type Listener = () => void
const layoutListeners = new Set<Listener>()
const sceneListeners = new Set<Listener>()
let version = 0
let lastRounded = -1

export function measureScenes(): void {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh)
  const scrollY = window.scrollY
  const formScroll: number[] = []
  const anchored: boolean[] = []
  const rects: (Rect | null)[] = []

  for (let i = 0; i < SHAPES.length; i++) {
    const marker = document.querySelector<HTMLElement>(`[data-scene="${i}"]`)
    const prev = formScroll[i - 1] ?? 0
    if (!marker) {
      formScroll.push(prev)
      anchored.push(false)
      rects.push(null)
      continue
    }
    const mr = marker.getBoundingClientRect()
    const center = mr.top + scrollY + mr.height / 2
    const form = Math.max(prev, Math.min(maxScroll, Math.max(0, center - vh / 2)))
    formScroll.push(form)

    const target = document.querySelector<HTMLElement>(`[data-shape-target="${i}"]`)
    if (!target) {
      anchored.push(false)
      rects.push(null)
      continue
    }
    const tr = target.getBoundingClientRect()
    if (tr.width === 0 || tr.height === 0) {
      // Hidden target (e.g. case visuals on phones): form in the middle of the viewport.
      anchored.push(false)
      rects.push(null)
      continue
    }
    const sticky = target.closest<HTMLElement>('[data-sticky]')
    if (sticky && getComputedStyle(sticky).position === 'sticky') {
      // Pinned layout: while the scene is formed, the sticky box sits at top: 0.
      const sr = sticky.getBoundingClientRect()
      rects.push({ x: tr.left, y: tr.top - sr.top, w: tr.width, h: tr.height })
      anchored.push(false)
    } else {
      rects.push({ x: tr.left, y: tr.top + scrollY - form, w: tr.width, h: tr.height })
      anchored.push(target.dataset.shapeAnchor !== 'false')
    }
  }

  version += 1
  // A block marked data-scene-hold="i" keeps scene i in place until it starts leaving the screen.
  const holdUntil = formScroll.map((f) => f)
  document.querySelectorAll<HTMLElement>('[data-scene-hold]').forEach((el) => {
    const i = Number(el.dataset.sceneHold)
    const next = formScroll[i + 1]
    if (next === undefined) return
    const bottom = el.getBoundingClientRect().bottom + scrollY
    holdUntil[i] = Math.min(next - vh * 0.35, Math.max(formScroll[i] ?? 0, bottom - vh * 0.75))
  })
  sceneState.layout = { viewport: { w: vw, h: vh }, formScroll, anchored, rects, holdUntil, version }
  updateScene(scrollY)
  layoutListeners.forEach((l) => l())
}

/** Piecewise-linear scroll → scene, so each scene holds around its formation point. */
export function updateScene(scrollY: number): void {
  sceneState.scroll = scrollY
  const layout = sceneState.layout
  if (!layout) return
  const f = layout.formScroll
  let scene = 0
  if (scrollY <= (f[0] ?? 0)) scene = 0
  else if (scrollY >= (f[f.length - 1] ?? 0)) scene = f.length - 1
  else {
    for (let i = 0; i < f.length - 1; i++) {
      const a = f[i] ?? 0
      const b = f[i + 1] ?? 0
      if (scrollY >= a && scrollY < b) {
        // Each change plays out within most of one screen of scroll, starting at once:
        // the formation dissolves as soon as the reader moves on, not halfway down.
        const start = Math.max(a, layout.holdUntil[i] ?? a)
        const span = Math.min(b - start, layout.viewport.h * 0.85)
        scene = span > 0 ? i + Math.min(1, Math.max(0, (scrollY - start) / span)) : i + 1
        break
      }
    }
  }
  sceneState.scene = scene
  const rounded = Math.round(scene)
  if (rounded !== lastRounded) {
    lastRounded = rounded
    sceneListeners.forEach((l) => l())
  }
}

export function onLayout(listener: Listener): () => void {
  layoutListeners.add(listener)
  return () => layoutListeners.delete(listener)
}

export function onSceneChange(listener: Listener): () => void {
  sceneListeners.add(listener)
  return () => sceneListeners.delete(listener)
}

export const getRoundedScene = () => Math.round(sceneState.scene)
