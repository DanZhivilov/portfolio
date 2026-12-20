import * as THREE from 'three'

const COLS = 160
const ROWS = 100
/** Brush radius in CSS px; the cursor ring matches it. */
export const BRUSH = 62

/**
 * Cursor brush as a small texture over the viewport. Each cell keeps how hard it
 * was washed (B) and the way out of the stroke (RG). The particle shader dissolves
 * whatever lies under a fresh stroke and nudges it aside; as the stroke fades,
 * particles drift home.
 * Pure function of time and pointer: no per-particle state on the CPU.
 */
export class Trail {
  readonly texture: THREE.DataTexture
  private readonly bytes = new Uint8Array(COLS * ROWS * 4)
  private readonly power = new Float32Array(COLS * ROWS)
  private readonly vx = new Float32Array(COLS * ROWS)
  private readonly vy = new Float32Array(COLS * ROWS)
  private last: { x: number; y: number } | null = null
  private pending: { x: number; y: number }[] = []
  private pressed = false
  private active = false

  constructor() {
    for (let i = 0; i < COLS * ROWS; i++) {
      this.bytes[i * 4] = 128
      this.bytes[i * 4 + 1] = 128
    }
    this.texture = new THREE.DataTexture(this.bytes, COLS, ROWS, THREE.RGBAFormat)
    this.texture.magFilter = THREE.LinearFilter
    this.texture.minFilter = THREE.LinearFilter
    this.texture.needsUpdate = true
  }

  /** Pointer position in viewport pixels (y down). */
  move(x: number, y: number) {
    this.pending.push({ x, y })
  }

  press(down: boolean) {
    this.pressed = down
  }

  leave() {
    this.last = null
    this.pending = []
  }

  update(dt: number, vw: number, vh: number) {
    const n = COLS * ROWS
    const decay = Math.exp(-dt * 0.9)
    let max = 0
    if (this.active) {
      for (let i = 0; i < n; i++) {
        const p = (this.power[i] ?? 0) * decay
        this.power[i] = p < 0.004 ? 0 : p
        if (p > max) max = p
      }
    }

    const cw = vw / COLS
    const ch = vh / ROWS
    for (const pt of this.pending) {
      const prev = this.last
      this.last = pt
      if (!prev) continue
      const dx = pt.x - prev.x
      const dy = pt.y - prev.y
      const dist = Math.hypot(dx, dy)
      if (dist < 0.5) continue
      // Same brush at any speed: the wash follows the cursor exactly.
      const strength = 1.6
      const radius = this.pressed ? BRUSH * 1.5 : BRUSH
      const dirX = 0
      const dirY = 0
      const steps = Math.max(1, Math.ceil(dist / (radius * 0.2)))
      for (let s = 1; s <= steps; s++) {
        const sx = prev.x + (dx * s) / steps
        const sy = prev.y + (dy * s) / steps
        this.stamp(sx / cw, (vh - sy) / ch, radius / cw, radius / ch, strength, dirX, dirY)
      }
      max = Math.max(max, strength)
    }
    this.pending = []

    if (max === 0 && !this.active) return
    this.active = max > 0
    const b = this.bytes
    for (let i = 0; i < n; i++) {
      const p = this.power[i] ?? 0
      b[i * 4] = 128 + Math.round((this.vx[i] ?? 0) * 127)
      b[i * 4 + 1] = 128 + Math.round((this.vy[i] ?? 0) * 127)
      b[i * 4 + 2] = Math.round(Math.min(1, p) * 255)
    }
    this.texture.needsUpdate = true
  }

  private stamp(cx: number, cy: number, rx: number, ry: number, strength: number, dx: number, dy: number) {
    const x0 = Math.max(0, Math.floor(cx - rx))
    const x1 = Math.min(COLS - 1, Math.ceil(cx + rx))
    const y0 = Math.max(0, Math.floor(cy - ry))
    const y1 = Math.min(ROWS - 1, Math.ceil(cy + ry))
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx
        const v = (y - cy) / ry
        const d = u * u + v * v
        if (d >= 1) continue
        const r = Math.sqrt(d)
        const f = Math.min(1, (1 - r) * 2.2) * strength
        const i = y * COLS + x
        const cur = this.power[i] ?? 0
        if (f <= cur) continue
        this.power[i] = f
        // Out of the brush, away from its centre: the stroke opens a clean channel.
        const ox = r > 1e-3 ? u / r : dx
        const oy = r > 1e-3 ? v / r : dy
        const w = cur < 0.05 ? 1 : 0.35
        this.vx[i] = (this.vx[i] ?? 0) * (1 - w) + ox * Math.min(1, r * 1.4) * w
        this.vy[i] = (this.vy[i] ?? 0) * (1 - w) + oy * Math.min(1, r * 1.4) * w
      }
    }
    this.active = true
  }

  dispose() {
    this.texture.dispose()
  }
}
