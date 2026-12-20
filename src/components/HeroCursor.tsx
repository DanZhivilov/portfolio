import { useEffect, useState, type RefObject } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'
import { FINE_POINTER, useMediaQuery, useReducedMotion } from '../lib/media'
import { useParticlesOn } from '../lib/ui'
import './HeroCursor.css'

/**
 * Decorative ring that trails the pointer over the hero and tells you the name can be pushed.
 * Springs give it weight; the native cursor stays visible, so nothing about pointing changes.
 */
export function HeroCursor({ root, label }: { root: RefObject<HTMLElement | null>; label: string }) {
  const fine = useMediaQuery(FINE_POINTER)
  const reducedMotion = useReducedMotion()
  const particles = useParticlesOn()
  const reduced = reducedMotion || !particles
  const x = useMotionValue(-200)
  const y = useMotionValue(-200)
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 })
  const [visible, setVisible] = useState(false)
  const [pressed, setPressed] = useState(false)

  useEffect(() => {
    const el = root.current
    if (!el || !fine || reduced) return
    const move = (e: PointerEvent) => {
      x.set(e.clientX + 26)
      y.set(e.clientY + 26)
    }
    const enter = () => setVisible(true)
    const leave = () => {
      setVisible(false)
      setPressed(false)
    }
    const down = () => setPressed(true)
    const up = () => setPressed(false)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerenter', enter)
    el.addEventListener('pointerleave', leave)
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerenter', enter)
      el.removeEventListener('pointerleave', leave)
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
    }
  }, [root, fine, reduced, x, y])

  if (!fine || reduced) return null
  return (
    <motion.div
      className="hero-cursor"
      aria-hidden="true"
      style={{ x: sx, y: sy }}
      data-visible={visible}
      data-pressed={pressed}
    >
      <span>{label}</span>
    </motion.div>
  )
}
