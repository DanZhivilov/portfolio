import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { sceneState } from '../lib/scenes'
import { signalFragment, signalVertex } from './shaders'

interface Props {
  count: number
  /** -1: signals fly in (hero). 1: they fly out (contact). */
  dir: -1 | 1
  scene: number
  anchor: boolean
}

/** Streaks with glowing heads. One geometry, drawn twice: as lines and as head dots. */
export function Signals({ count, dir, scene, anchor }: Props) {
  const pixelRatio = useThree((s) => s.viewport.dpr)

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 2 * 3)
    const seed = new Float32Array(count * 2 * 4)
    const end = new Float32Array(count * 2)
    const lime = new Float32Array(count * 2)
    for (let i = 0; i < count; i++) {
      const s = [Math.random() * Math.PI * 2, 0.05 + Math.random() * 0.12, Math.random(), 60 + Math.random() * 220]
      const isLime = Math.random() < 0.42 ? 1 : 0
      for (let v = 0; v < 2; v++) {
        const k = i * 2 + v
        seed.set(s, k * 4)
        end[k] = v
        lime[k] = isLime
      }
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4))
    g.setAttribute('aEnd', new THREE.BufferAttribute(end, 1))
    g.setAttribute('aLime', new THREE.BufferAttribute(lime, 1))
    return g
  }, [count])

  const [lineMat, pointMat] = useMemo(() => {
    const uniforms = () => ({
      uTime: { value: 0 },
      uCenter: { value: new THREE.Vector2() },
      uDir: { value: dir },
      uRMin: { value: 80 },
      uRMax: { value: 1200 },
      uOffsetY: { value: 0 },
      uPixelRatio: { value: 1 },
      uOpacity: { value: 0 },
      uPoints: { value: 0 },
    })
    const make = (points: boolean) => {
      const m = new THREE.ShaderMaterial({
        vertexShader: signalVertex,
        fragmentShader: signalFragment,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        uniforms: uniforms(),
      })
      m.uniforms.uPoints!.value = points ? 1 : 0
      return m
    }
    return [make(false), make(true)]
  }, [dir])

  useEffect(
    () => () => {
      geometry.dispose()
      lineMat.dispose()
      pointMat.dispose()
    },
    [geometry, lineMat, pointMat],
  )

  useFrame((state) => {
    const layout = sceneState.layout
    if (!layout) return
    const distance = Math.abs(sceneState.scene - scene)
    const opacity = Math.max(0, 1 - distance * 1.4)
    const rect = layout.rects[scene]
    const vw = layout.viewport.w
    const vh = layout.viewport.h
    const cx = rect ? rect.x + rect.w / 2 - vw / 2 : 0
    const cy = rect ? vh / 2 - (rect.y + rect.h / 2) : 0
    const offset = anchor && layout.anchored[scene] ? sceneState.scroll - (layout.formScroll[scene] ?? 0) : 0
    for (const m of [lineMat, pointMat]) {
      const u = m.uniforms
      u.uTime!.value = state.clock.elapsedTime
      ;(u.uCenter!.value as THREE.Vector2).set(cx, cy)
      u.uRMin!.value = dir < 0 ? Math.min(vw, vh) * 0.12 : 40
      u.uRMax!.value = Math.hypot(vw, vh) * 0.62
      u.uOffsetY!.value = offset
      u.uPixelRatio!.value = pixelRatio
      u.uOpacity!.value = opacity
    }
  })

  return (
    <group>
      <lineSegments geometry={geometry} material={lineMat} frustumCulled={false} />
      <points geometry={geometry} material={pointMat} frustumCulled={false} />
    </group>
  )
}
