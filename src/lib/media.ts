import { useSyncExternalStore } from 'react'

type Subscribe = (onChange: () => void) => () => void
const subscribers = new Map<string, Subscribe>()

function subscribeQuery(query: string): Subscribe {
  let fn = subscribers.get(query)
  if (!fn) {
    fn = (onChange) => {
      const mql = window.matchMedia(query)
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    }
    subscribers.set(query, fn)
  }
  return fn
}

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(subscribeQuery(query), () => window.matchMedia(query).matches, () => false)
}

export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
/** Pinned, side-by-side case layout. Below this the cases stack in normal flow. */
export const WIDE = '(min-width: 960px) and (min-height: 600px)'
export const FINE_POINTER = '(hover: hover) and (pointer: fine)'

export const useReducedMotion = () => useMediaQuery(REDUCED_MOTION)
export const useWide = () => useMediaQuery(WIDE)

export const prefersReducedMotion = () => window.matchMedia(REDUCED_MOTION).matches

export type Tier = 'high' | 'low'

/** Rough device class: phones and weak machines get the light particle budget. */
export function deviceTier(): Tier {
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const small = Math.min(window.innerWidth, window.innerHeight) < 600
  const cores = navigator.hardwareConcurrency ?? 4
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
  return coarse || small || cores < 4 || memory < 4 ? 'low' : 'high'
}

export function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}
