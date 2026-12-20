import type { Locale, ShapeId } from '../content/types'
import { city, kanban, nfc, shelf, tutor } from '../content/visuals'
import type { Rect } from '../lib/scenes'

/**
 * Particle formations. Every generator returns `count` points in world units,
 * where 1 unit = 1 CSS pixel at z = 0 (the camera is set up for that), origin at
 * the viewport centre, y up. Rects come in viewport pixels, y down.
 */

export interface GenContext {
  count: number
  vw: number
  vh: number
  rect: Rect | null
  lang: Locale
}

type Rand = () => number

/** Deterministic PRNG so a resize doesn't reshuffle the whole cloud. */
function mulberry32(seed: number): Rand {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gauss(rand: Rand): number {
  let u = 0
  let v = 0
  while (u === 0) u = rand()
  while (v === 0) v = rand()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

class Writer {
  readonly out: Float32Array
  private i = 0
  constructor(
    readonly count: number,
    private vw: number,
    private vh: number,
  ) {
    this.out = new Float32Array(count * 3)
  }
  get full() {
    return this.i >= this.count
  }
  /** Push a point given in viewport pixels (y down). */
  px(x: number, y: number, z = 0) {
    if (this.full) return
    const k = this.i * 3
    this.out[k] = x - this.vw / 2
    this.out[k + 1] = this.vh / 2 - y
    this.out[k + 2] = z
    this.i++
  }
}

const fallbackRect = (vw: number, vh: number): Rect => ({ x: vw * 0.1, y: vh * 0.15, w: vw * 0.8, h: vh * 0.7 })

/**
 * Rasterise a drawing into a mask and spread `count` points over it on a grid,
 * which gives the dotted, "printed" texture from the mockups.
 */
function sampleDrawing(
  ctx: GenContext,
  rect: Rect,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
  rand: Rand,
  depth = 24,
): Float32Array {
  const w = Math.max(8, Math.round(rect.w))
  const h = Math.max(8, Math.round(rect.h))
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const g = canvas.getContext('2d', { willReadFrequently: true })
  const writer = new Writer(ctx.count, ctx.vw, ctx.vh)
  if (!g) return writer.out
  g.fillStyle = '#fff'
  g.strokeStyle = '#fff'
  draw(g, w, h)
  const data = g.getImageData(0, 0, w, h).data

  // Estimate filled area, then pick a grid step that yields about `count` dots.
  let filled = 0
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if ((data[(y * w + x) * 4 + 3] ?? 0) > 128) filled++
  const area = filled * 4
  const step = Math.max(1, Math.sqrt(area / ctx.count))

  const hits: number[] = []
  for (let y = step / 2; y < h; y += step) {
    for (let x = step / 2; x < w; x += step) {
      const a = data[((y | 0) * w + (x | 0)) * 4 + 3] ?? 0
      if (a > 128) hits.push(x, y)
    }
  }
  const n = hits.length / 2
  if (n === 0) return writer.out

  // Shuffle so trimming or duplicating doesn't bias one side of the shape.
  const order = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[order[i], order[j]] = [order[j] ?? 0, order[i] ?? 0]
  }
  for (let k = 0; k < ctx.count; k++) {
    const idx = order[k % n] ?? 0
    const extra = k >= n
    const jx = extra ? (rand() - 0.5) * step * 0.9 : 0
    const jy = extra ? (rand() - 0.5) * step * 0.9 : 0
    writer.px(rect.x + (hits[idx * 2] ?? 0) + jx, rect.y + (hits[idx * 2 + 1] ?? 0) + jy, (rand() - 0.5) * depth)
  }
  return writer.out
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
}

/* ---------------------------------------------------------------- shapes */

function name(ctx: GenContext, rand: Rand): Float32Array {
  const h1 = document.querySelector<HTMLElement>('.hero__name')
  const rect = ctx.rect ?? fallbackRect(ctx.vw, ctx.vh)
  if (!h1) return noise(ctx, rand)
  const hr = h1.getBoundingClientRect()
  const lines = Array.from(h1.querySelectorAll<HTMLElement>('.hero__line'))
  const style = getComputedStyle(h1)
  const size = parseFloat(style.fontSize)
  const pad = size * 0.2
  const padded = { x: rect.x - pad, y: rect.y - pad, w: rect.w + pad * 2, h: rect.h + pad * 2 }
  return sampleDrawing(
    ctx,
    padded,
    (g) => {
      g.font = `${style.fontWeight} ${size}px ${style.fontFamily}`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      if ('letterSpacing' in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${size * -0.035}px`
      for (const line of lines) {
        const lr = line.getBoundingClientRect()
        const text = (line.textContent ?? '').toUpperCase()
        g.fillText(text, lr.left - hr.left + lr.width / 2 + pad, lr.top - hr.top + lr.height / 2 + size * 0.04 + pad)
      }
    },
    rand,
    40,
  )
}

function noise(ctx: GenContext, rand: Rand): Float32Array {
  const w = new Writer(ctx.count, ctx.vw, ctx.vh)
  while (!w.full) w.px((rand() * 1.3 - 0.15) * ctx.vw, (rand() * 1.3 - 0.15) * ctx.vh, -700 + rand() * 900)
  return w.out
}

function kanbanShape(ctx: GenContext, rand: Rand): Float32Array {
  const r = ctx.rect ?? fallbackRect(ctx.vw, ctx.vh)
  const w = new Writer(ctx.count, ctx.vw, ctx.vh)
  const cols = kanban.columns.length
  const gap = r.w * kanban.gap
  const colW = (r.w - gap * (cols - 1)) / cols
  const top = r.y + r.h * kanban.top
  const maxH = r.h * (1 - kanban.top)
  kanban.weights.forEach((weight, i) => {
    const n = Math.round(ctx.count * weight)
    const x0 = r.x + i * (colW + gap)
    const hgt = maxH * (kanban.heights[i] ?? 1)
    for (let k = 0; k < n; k++) {
      // Denser near the top of each column: fresh signals pile up, then thin out.
      const t = Math.pow(rand(), 1.35)
      w.px(x0 + colW * 0.08 + rand() * colW * 0.84, top + t * hgt, (rand() - 0.5) * 30)
    }
  })
  while (!w.full) w.px(r.x + rand() * colW, top + rand() * maxH, 0)
  return w.out
}

function cityShape(ctx: GenContext, rand: Rand): Float32Array {
  const r = ctx.rect ?? fallbackRect(ctx.vw, ctx.vh)
  const w = new Writer(ctx.count, ctx.vw, ctx.vh)
  const P = (fx: number, fy: number): [number, number] => [r.x + fx * r.w, r.y + fy * r.h]
  const quad = (a: [number, number], c: [number, number], b: [number, number], t: number): [number, number] => {
    const u = 1 - t
    return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]
  }
  const hubs = city.hubs.map((h) => P(h.x, h.y))
  const [r0, r1, r2] = city.river.map(([x, y]) => P(x, y)) as [[number, number], [number, number], [number, number]]
  const n = ctx.count
  // River band
  for (let k = 0; k < n * 0.16; k++) {
    const [x, y] = quad(r0, r1, r2, rand())
    w.px(x + gauss(rand) * 7, y + gauss(rand) * 7, (rand() - 0.5) * 10)
  }
  // Hubs
  for (let k = 0; k < n * 0.1; k++) {
    const [hx, hy] = hubs[k % hubs.length] ?? [0, 0]
    w.px(hx + gauss(rand) * 9, hy + gauss(rand) * 9, 0)
  }
  // Requests flowing to departments along arcs
  for (let k = 0; k < n * 0.36; k++) {
    const hub = hubs[Math.floor(rand() * hubs.length)] ?? [0, 0]
    const start = P(0.35 + gauss(rand) * 0.16, 0.45 + gauss(rand) * 0.22)
    const mx = (start[0] + hub[0]) / 2
    const my = (start[1] + hub[1]) / 2
    const dx = hub[0] - start[0]
    const dy = hub[1] - start[1]
    const bend = (rand() - 0.5) * 0.9
    const c: [number, number] = [mx - dy * bend, my + dx * bend]
    const [x, y] = quad(start, c, hub, Math.pow(rand(), 0.7))
    w.px(x, y, (rand() - 0.5) * 40)
  }
  // The cloud of raw messages
  while (!w.full) {
    w.px(r.x + r.w * (0.5 + gauss(rand) * 0.17), r.y + r.h * (0.48 + gauss(rand) * 0.22), (rand() - 0.5) * 120)
  }
  return w.out
}

function questionShape(ctx: GenContext, rand: Rand): Float32Array {
  const r = ctx.rect ?? fallbackRect(ctx.vw, ctx.vh)
  return sampleDrawing(
    ctx,
    r,
    (g, W, H) => {
      const gl = tutor.glyph
      const size = H * gl.h * 1.05
      g.font = `700 ${size}px "Inter Tight Variable", "Inter Tight", system-ui, sans-serif`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText('?', W * (gl.x + gl.w / 2), H * (gl.y + gl.h / 2) + size * 0.05)
      const lh = Math.max(8, H * 0.022)
      for (const l of tutor.lines) {
        roundRect(g, W * tutor.linesX, H * l.y - lh / 2, W * l.len, lh, lh / 2)
        g.fill()
      }
    },
    rand,
    30,
  )
}

function shelfShape(ctx: GenContext, rand: Rand): Float32Array {
  const r = ctx.rect ?? fallbackRect(ctx.vw, ctx.vh)
  return sampleDrawing(
    ctx,
    r,
    (g, W, H) => {
      const lw = Math.max(3, W * 0.006)
      for (const c of shelf.cards) {
        const cw = W * c.w
        const ch = H * c.h
        g.save()
        g.translate(W * c.x + cw / 2, H * c.y + ch / 2)
        g.rotate((c.rot * Math.PI) / 180)
        // Clear what's under this card so the stack reads front-to-back.
        g.globalCompositeOperation = 'destination-out'
        roundRect(g, -cw / 2 - lw, -ch / 2 - lw, cw + lw * 2, ch + lw * 2, 18)
        g.fill()
        g.globalCompositeOperation = 'source-over'
        g.lineWidth = lw
        roundRect(g, -cw / 2, -ch / 2, cw, ch, 16)
        g.stroke()
        // Screenshot content: a title bar and a few lines of "text".
        const bar = ch * 0.13
        roundRect(g, -cw / 2 + lw * 3, -ch / 2 + lw * 3, cw * 0.36, bar * 0.6, bar * 0.3)
        g.fill()
        for (let i = 0; i < 3; i++) {
          const y = -ch / 2 + bar * 2 + i * bar * 1.4
          roundRect(g, -cw / 2 + lw * 3, y, cw * (0.78 - i * 0.18), bar * 0.42, bar * 0.21)
          g.fill()
        }
        g.restore()
      }
    },
    rand,
    40,
  )
}

function star(g: CanvasRenderingContext2D, cx: number, cy: number, R: number) {
  g.beginPath()
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? R : R * 0.45
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr)
  }
  g.closePath()
  g.fill()
}

function nfcShape(ctx: GenContext, rand: Rand): Float32Array {
  const r = ctx.rect ?? fallbackRect(ctx.vw, ctx.vh)
  return sampleDrawing(
    ctx,
    r,
    (g, W, H) => {
      const c = nfc.card
      const lw = Math.max(4, W * 0.008)
      g.lineWidth = lw
      roundRect(g, W * c.x, H * c.y, W * c.w, H * c.h, 20)
      g.stroke()
      // Chip
      roundRect(g, W * (c.x + 0.04), H * (c.y + 0.08), W * 0.07, H * 0.09, 6)
      g.fill()
      // Contactless waves
      g.lineCap = 'round'
      const cx = W * nfc.arcs.cx
      const cy = H * nfc.arcs.cy
      for (const rad of nfc.arcs.radii) {
        g.beginPath()
        g.arc(cx, cy, Math.min(W, H) * rad * 1.6, -Math.PI / 4, Math.PI / 4)
        g.lineWidth = lw * 1.4
        g.stroke()
      }
      // Five stars: the review it leads to
      const s = nfc.stars
      const R = Math.min(W, H) * s.size * 0.5
      for (let i = 0; i < 5; i++) star(g, W * s.x + i * (R * 2 + W * s.gap) + R, H * s.y, R)
    },
    rand,
    30,
  )
}

function orbit(ctx: GenContext, rand: Rand): Float32Array {
  const w = new Writer(ctx.count, ctx.vw, ctx.vh)
  const R = Math.min(ctx.vw, ctx.vh) * 0.34
  const cx = ctx.vw * 0.5
  const cy = ctx.vh * 0.5
  const sphere = Math.round(ctx.count * 0.72)
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < sphere; i++) {
    const y = 1 - (i / (sphere - 1)) * 2
    const rad = Math.sqrt(1 - y * y)
    const th = golden * i
    w.px(cx + Math.cos(th) * rad * R, cy + y * R, Math.sin(th) * rad * R)
  }
  // Tilted ring
  while (!w.full) {
    const a = rand() * Math.PI * 2
    const rr = R * (1.45 + gauss(rand) * 0.04)
    const x = Math.cos(a) * rr
    const z = Math.sin(a) * rr
    w.px(cx + x, cy + z * 0.28 + x * 0.12, z)
  }
  return w.out
}

function burst(ctx: GenContext, rand: Rand): Float32Array {
  const r = ctx.rect ?? { x: ctx.vw * 0.6, y: ctx.vh * 0.7, w: 20, h: 20 }
  const cx = r.x + r.w / 2
  const cy = r.y + r.h / 2
  const w = new Writer(ctx.count, ctx.vw, ctx.vh)
  const core = Math.round(ctx.count * 0.22)
  for (let i = 0; i < core; i++) w.px(cx + gauss(rand) * 34, cy + gauss(rand) * 34, gauss(rand) * 40)
  const rays = 70
  const angles = Array.from({ length: rays }, () => rand() * Math.PI * 2)
  const lengths = angles.map(() => Math.max(ctx.vw, ctx.vh) * (0.16 + rand() * 0.4))
  while (!w.full) {
    const k = Math.floor(rand() * rays)
    const a = (angles[k] ?? 0) + gauss(rand) * 0.012
    const d = 30 + Math.pow(rand(), 2.4) * (lengths[k] ?? 300)
    w.px(cx + Math.cos(a) * d, cy + Math.sin(a) * d, (rand() - 0.5) * 60)
  }
  return w.out
}

const generators: Record<ShapeId, (ctx: GenContext, rand: Rand) => Float32Array> = {
  name,
  noise,
  kanban: kanbanShape,
  city: cityShape,
  question: questionShape,
  shelf: shelfShape,
  nfc: nfcShape,
  orbit,
  burst,
}

export function generateShape(id: ShapeId, ctx: GenContext, seed: number): Float32Array {
  return generators[id](ctx, mulberry32(seed))
}

/** Rotation centre for shapes that spin (only the orbit), in world units. */
export const spinning: Partial<Record<ShapeId, true>> = { orbit: true }

/** How visible each formation is: background shapes stay quiet behind text. */
export const shapeOpacity: Record<ShapeId, number> = {
  name: 1,
  noise: 0.55,
  kanban: 1,
  city: 1,
  question: 1,
  shelf: 1,
  nfc: 1,
  orbit: 0.38,
  burst: 0.8,
}
