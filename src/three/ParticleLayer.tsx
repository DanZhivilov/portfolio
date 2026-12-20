import { useCallback, useEffect, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import type { PerspectiveCamera } from 'three'
import { deviceTier, FINE_POINTER, WIDE } from '../lib/media'
import { setParticlesOn, usePaletteOpen } from '../lib/ui'
import { Particles } from './Particles'
import { Signals } from './Signals'
import { BrushCursor } from './BrushCursor'

const FOV = 40

/** Places the camera so one world unit equals one CSS pixel on the z = 0 plane. */
function PixelCamera() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const height = useThree((s) => s.size.height)
  useEffect(() => {
    const z = height / 2 / Math.tan((FOV * Math.PI) / 360)
    camera.position.set(0, 0, z)
    camera.near = 1
    camera.far = z + 4000
    camera.updateProjectionMatrix()
  }, [camera, height])
  return null
}

/** Stops drawing when nothing can be seen: hidden tab or the terminal covering the page. */
function usePageVisible(): boolean {
  const [visible, setVisible] = useState(() => !document.hidden)
  useEffect(() => {
    const on = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [])
  return visible
}

export default function ParticleLayer() {
  const [tier] = useState(deviceTier)
  const [wide] = useState(() => window.matchMedia(WIDE).matches)
  const [fine] = useState(() => window.matchMedia(FINE_POINTER).matches)
  const phone = !wide || !fine
  const [ready, setReady] = useState(false)
  const [dpr, setDpr] = useState(tier === 'high' ? 1.75 : 1.25)
  const visible = usePageVisible()
  const paletteOpen = usePaletteOpen()
  const running = visible && !paletteOpen

  const count = tier === 'high' ? 15000 : 3600
  const onReady = useCallback(() => {
    setReady(true)
    setParticlesOn(true)
  }, [])

  useEffect(() => () => setParticlesOn(false), [])

  return (
    <div className="particles" data-ready={ready} aria-hidden="true">
      <Canvas
        dpr={[1, dpr]}
        frameloop={running ? 'always' : 'never'}
        gl={{ antialias: false, alpha: true, powerPreference: 'high-performance', stencil: false, depth: false }}
        camera={{ fov: FOV, position: [0, 0, 1000] }}
        events={undefined}
        style={{ pointerEvents: 'none' }}
      >
        <PixelCamera />
        <PerformanceMonitor
          onDecline={() => setDpr((d) => Math.max(1, d - 0.5))}
          onIncline={() => setDpr((d) => Math.min(tier === 'high' ? 1.75 : 1.25, d + 0.25))}
        />
        <Signals count={tier === 'high' ? 130 : 40} dir={-1} scene={0} anchor={!phone} />
        <Particles
          count={count}
          size={tier === 'high' ? 2.6 : 2.3}
          dim={phone ? 0.32 : 1}
          interactive={!phone}
          anchor={!phone}
          follow={phone ? 9 : 8}
          onReady={onReady}
        />
        <Signals count={tier === 'high' ? 110 : 36} dir={1} scene={8} anchor={!phone} />
      </Canvas>
      {!phone && ready && !paletteOpen && <BrushCursor />}
    </div>
  )
}
