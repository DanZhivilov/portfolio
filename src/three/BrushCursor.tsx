import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { BRUSH } from './trail'
import './BrushCursor.css'

const INTERACTIVE = 'a, button, input, textarea, select, label, summary, [role="button"], [tabindex]:not([tabindex="-1"])'

/**
 * The cursor becomes the brush: a ring the size of the wash with a dot at its centre.
 * Over links and buttons it shrinks into a solid pointer, so clicks stay obvious.
 */
export function BrushCursor() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    document.documentElement.dataset.brush = 'on'
    let x = -200
    let y = -200
    let frame = 0
    const paint = () => {
      frame = 0
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
      x = e.clientX
      y = e.clientY
      el.dataset.visible = 'true'
      const target = e.target instanceof Element ? e.target : null
      el.dataset.over = target?.closest(INTERACTIVE) ? 'link' : 'canvas'
      if (!frame) frame = requestAnimationFrame(paint)
    }
    const down = () => (el.dataset.down = 'true')
    const up = () => (el.dataset.down = 'false')
    const hide = () => (el.dataset.visible = 'false')
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down, { passive: true })
    window.addEventListener('pointerup', up, { passive: true })
    document.documentElement.addEventListener('pointerleave', hide)
    return () => {
      delete document.documentElement.dataset.brush
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      document.documentElement.removeEventListener('pointerleave', hide)
    }
  }, [])

  return createPortal(
    <div ref={ref} className="brush" data-visible="false" data-over="canvas" aria-hidden="true">
      <span className="brush__ring" style={{ width: BRUSH * 2, height: BRUSH * 2 }} />
      <span className="brush__dot" />
    </div>,
    document.body,
  )
}
