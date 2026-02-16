import { useRef, useCallback, useMemo, useEffect, useState } from 'react'
import { Line, OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useDrag } from './useDrag'
import { LowPolyBuilding } from './LowPolyBuilding'
import { arePlotsConnected } from '../protocol/omi-connectable-plot'
import type { PlotInstance } from '../protocol/omi-connectable-plot'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

const WASD_SPEED = 4

function WasdPan({ controlsRef }: { controlsRef: React.RefObject<OrbitControlsImpl | null> }) {
  const { camera } = useThree()
  const keys = useRef({ w: false, a: false, s: false, d: false })
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (k === 'w') keys.current.w = true
      if (k === 'a') keys.current.a = true
      if (k === 's') keys.current.s = true
      if (k === 'd') keys.current.d = true
    }
    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (k === 'w') keys.current.w = false
      if (k === 'a') keys.current.a = false
      if (k === 's') keys.current.s = false
      if (k === 'd') keys.current.d = false
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [])

  useFrame((_, delta) => {
    if (!mounted || !controlsRef.current) return
    const c = controlsRef.current
    const target = c.target
    const pos = camera.position
    const forward = { x: target.x - pos.x, z: target.z - pos.z }
    const len = Math.sqrt(forward.x * forward.x + forward.z * forward.z) || 1
    forward.x /= len
    forward.z /= len
    const right = { x: forward.z, z: -forward.x }
    const speed = WASD_SPEED * delta
    if (keys.current.w) {
      target.x += forward.x * speed
      target.z += forward.z * speed
    }
    if (keys.current.s) {
      target.x -= forward.x * speed
      target.z -= forward.z * speed
    }
    if (keys.current.a) {
      target.x -= right.x * speed
      target.z -= right.z * speed
    }
    if (keys.current.d) {
      target.x += right.x * speed
      target.z += right.z * speed
    }
  })

  return null
}

interface VillageSceneProps {
  plots: PlotInstance[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  onPlotMove: (id: string, position: [number, number, number]) => void
}

export function VillageScene({ plots, selectedId, onSelect, onPlotMove }: VillageSceneProps) {
  const groupRef = useRef<THREE.Group>(null)
  const orbitRef = useRef<OrbitControlsImpl>(null)

  const drag = useDrag({
    enabled: !!selectedId,
    onDrag: useCallback(
      (dx: number, dz: number) => {
        if (!selectedId) return
        const plot = plots.find((p) => p.id === selectedId)
        if (!plot) return
        onPlotMove(selectedId, [
          plot.position[0] + dx,
          plot.position[1],
          plot.position[2] + dz,
        ])
      },
      [selectedId, plots, onPlotMove]
    ),
  })

  const { isDragging } = drag

  const connectionSegments = useMemo(() => {
    const segs: Array<[[number, number, number], [number, number, number]]> = []
    for (let i = 0; i < plots.length; i++) {
      for (let j = i + 1; j < plots.length; j++) {
        if (arePlotsConnected(plots[i], plots[j])) {
          segs.push([[...plots[i].position], [...plots[j].position]])
        }
      }
    }
    return segs
  }, [plots])

  return (
    <>
      <OrbitControls
        ref={orbitRef}
        enabled={!isDragging}
        makeDefault
        enableDamping
        dampingFactor={0.05}
        rotateSpeed={0.5}
        panSpeed={0.75}
        zoomSpeed={1.2}
        minDistance={2}
        maxDistance={50}
      />
      <WasdPan controlsRef={orbitRef} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[8, 12, 6]} intensity={1.2} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-far={30} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} />
      <directionalLight position={[-4, 4, -4]} intensity={0.3} />

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.01, 0]}
        receiveShadow
        onClick={() => onSelect(null)}
      >
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#1a1a22" roughness={1} metalness={0} />
      </mesh>

      <gridHelper args={[30, 30, '#2a2a35', '#252530']} position={[0, 0, 0]} />

      {connectionSegments.map(([a, b], i) => (
        <Line
          key={`conn-${i}`}
          points={[
            [a[0], a[1] + 0.5, a[2]],
            [b[0], b[1] + 0.5, b[2]],
          ]}
          color="#6b9b6b"
          lineWidth={2}
        />
      ))}
      <group ref={groupRef}>
        {plots.map((plot) => {
          const isSelected = selectedId === plot.id
          return (
            <LowPolyBuilding
              key={plot.id}
              plot={plot}
              isSelected={isSelected}
              onPointerDown={(coords) => {
                onSelect(plot.id)
                drag.start(coords)
              }}
              onPointerOver={() => {}}
              onPointerOut={() => {}}
            />
          )
        })}
      </group>
    </>
  )
}
