import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { Locale } from '../content/types'
import { FIRST_CASE_SCENE, SHAPES, onLayout, sceneState } from '../lib/scenes'
import { projects } from '../content/projects'

const CASES = projects.length
import { particleFragment, particleVertex } from './shaders'
import { generateShape, shapeOpacity, spinning } from './shapes'
import { Trail } from './trail'

interface Props {
  count: number
  size: number
  /** Opacity of the case formations: on phones they sit behind text, so they stay quiet. */
  dim: number
  /** Cursor wipes the particles (fine pointers only). */
  interactive: boolean
  /** Formations follow their DOM element while scrolling. Off on phones: touch scrolling
   *  runs off the main thread, so a canvas chasing it always lags a frame behind. */
  anchor: boolean
  /** How quickly the morph follows the scroll. Lower = softer. */
  follow: number
  onReady: () => void
}

const damp = (a: number, b: number, lambda: number, dt: number) => a + (b - a) * (1 - Math.exp(-lambda * dt))

export function Particles({ count, size, dim, interactive, anchor, follow, onReady }: Props) {
  const camera = useThree((s) => s.camera)
  const pixelRatio = useThree((s) => s.viewport.dpr)
  const shapes = useRef<Float32Array[] | null>(null)
  const pair = useRef(-1)
  const smoothScene = useRef(sceneState.scene)
  const trail = useMemo(() => new Trail(), [])
  const readyFired = useRef(false)

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage))
    g.setAttribute('aTarget', new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage))
    const rand = new Float32Array(count * 4)
    for (let i = 0; i < rand.length; i++) rand[i] = Math.random()
    g.setAttribute('aRand', new THREE.BufferAttribute(rand, 4))
    return g
  }, [count])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: particleVertex,
        fragmentShader: particleFragment,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        uniforms: {
          uTime: { value: 0 },
          uMix: { value: 0 },
          uChaos: { value: 1 },
          uOffsetA: { value: 0 },
          uOffsetB: { value: 0 },
          uSpinA: { value: 0 },
          uSpinB: { value: 0 },
          uTrail: { value: trail.texture },
          uViewport: { value: new THREE.Vector2(1, 1) },
          uTrailOn: { value: interactive ? 1 : 0 },
          uSize: { value: size },
          uPixelRatio: { value: 1 },
          uCamZ: { value: 1000 },
          uOpacity: { value: 0 },
        },
      }),
    [size, trail, interactive],
  )

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
      trail.dispose()
    },
    [geometry, material, trail],
  )

  // (Re)build every formation whenever the page layout changes.
  useEffect(() => {
    let timer = 0
    const build = () => {
      const layout = sceneState.layout
      if (!layout) return
      const lang = (document.documentElement.lang === 'ru' ? 'ru' : 'en') as Locale
      shapes.current = SHAPES.map((id, i) =>
        generateShape(id, { count, vw: layout.viewport.w, vh: layout.viewport.h, rect: layout.rects[i] ?? null, lang }, i + 1),
      )
      pair.current = -1
    }
    const schedule = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(build, shapes.current ? 120 : 0)
    }
    if (sceneState.layout) void document.fonts.ready.then(build)
    const off = onLayout(schedule)
    return () => {
      off()
      window.clearTimeout(timer)
    }
  }, [count])

  // Cursor trail: only for a mouse or trackpad. Touch keeps the page calm.
  useEffect(() => {
    if (!interactive) return
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || e.pointerType === 'pen') trail.move(e.clientX, e.clientY)
    }
    const down = () => trail.press(true)
    const up = () => trail.press(false)
    const leave = () => trail.leave()
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down, { passive: true })
    window.addEventListener('pointerup', up, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [interactive, trail])

  useFrame((state, delta) => {
    const layout = sceneState.layout
    const list = shapes.current
    if (!layout || !list) return
    const dt = Math.min(delta, 0.05)
    const u = material.uniforms
    const last = list.length - 1

    smoothScene.current = damp(smoothScene.current, sceneState.scene, follow, dt)
    const s = Math.min(last, Math.max(0, smoothScene.current))
    const k = Math.min(last, Math.floor(s))
    const kb = Math.min(last, k + 1)
    if (k !== pair.current) {
      const pos = geometry.getAttribute('position') as THREE.BufferAttribute
      const tgt = geometry.getAttribute('aTarget') as THREE.BufferAttribute
      ;(pos.array as Float32Array).set(list[k] as Float32Array)
      ;(tgt.array as Float32Array).set(list[kb] as Float32Array)
      pos.needsUpdate = true
      tgt.needsUpdate = true
      pair.current = k
    }

    // The morph starts with the first pixel of scroll: dissolve, then rebuild.
    const f = s - k
    const mix = Math.min(1, Math.max(0, (f - 0.04) / 0.92))
    const eased = mix * mix * (3 - 2 * mix)
    const idA = SHAPES[k] ?? 'noise'
    const idB = SHAPES[kb] ?? 'noise'

    const time = state.clock.elapsedTime
    u.uTime!.value = time
    u.uMix!.value = mix
    u.uChaos!.value = anchor ? 1 : 0.55
    u.uOffsetA!.value = anchor && layout.anchored[k] ? sceneState.scroll - (layout.formScroll[k] ?? 0) : 0
    u.uOffsetB!.value = anchor && layout.anchored[kb] ? sceneState.scroll - (layout.formScroll[kb] ?? 0) : 0
    u.uSpinA!.value = spinning[idA] ? time * 0.16 : 0
    u.uSpinB!.value = spinning[idB] ? time * 0.16 : 0
    // Case formations sit behind text on phones: dim them individually, so the
    // fade happens across the morph instead of snapping at a scene boundary.
    const isCase = (i: number) => i >= FIRST_CASE_SCENE && i < FIRST_CASE_SCENE + CASES
    const opA = shapeOpacity[idA] * (isCase(k) ? dim : 1)
    const opB = shapeOpacity[idB] * (isCase(kb) ? dim : 1)
    u.uOpacity!.value = damp(u.uOpacity!.value as number, opA + (opB - opA) * eased, 4, dt)

    if (interactive) {
      trail.update(dt, layout.viewport.w, layout.viewport.h)
      ;(u.uViewport!.value as THREE.Vector2).set(layout.viewport.w, layout.viewport.h)
    }
    u.uPixelRatio!.value = pixelRatio
    u.uCamZ!.value = camera.position.z

    if (!readyFired.current) {
      readyFired.current = true
      onReady()
    }
  })

  return <points geometry={geometry} material={material} frustumCulled={false} />
}
