import { useSyncExternalStore } from 'react'

/** Tiny global UI store: palette visibility, shared by header, keyboard shortcut and footer. */
let paletteOpen = false
const listeners = new Set<() => void>()

export function setPaletteOpen(open: boolean): void {
  if (paletteOpen === open) return
  paletteOpen = open
  listeners.forEach((l) => l())
}

export const togglePalette = () => setPaletteOpen(!paletteOpen)

export function usePaletteOpen(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => paletteOpen,
    () => false,
  )
}

export const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

/** True once the particle layer has drawn its first frame. */
let particlesOn = false
const particleListeners = new Set<() => void>()

export function setParticlesOn(on: boolean): void {
  if (particlesOn === on) return
  particlesOn = on
  document.documentElement.dataset.particles = on ? 'on' : 'off'
  particleListeners.forEach((l) => l())
}

export function useParticlesOn(): boolean {
  return useSyncExternalStore(
    (l) => {
      particleListeners.add(l)
      return () => particleListeners.delete(l)
    },
    () => particlesOn,
    () => false,
  )
}
