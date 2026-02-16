import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { getPlotColor } from '../protocol/omi-connectable-plot'
import type { PlotInstance } from '../protocol/omi-connectable-plot'

const SELECTED_COLOR = '#e8b86d'

interface LowPolyBuildingProps {
  plot: PlotInstance
  isSelected: boolean
  onPointerDown: (e: { clientX: number; clientY: number }) => void
  onPointerOver: () => void
  onPointerOut: () => void
}

export function LowPolyBuilding({
  plot,
  isSelected,
  onPointerDown,
  onPointerOver,
  onPointerOut,
}: LowPolyBuildingProps) {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame(() => {
    if (!meshRef.current) return
    meshRef.current.position.y = isSelected ? Math.sin(Date.now() * 0.003) * 0.03 : 0
  })

  const { width, height, depth } = plot.size
  const color = isSelected ? SELECTED_COLOR : getPlotColor(plot)

  return (
    <group position={[plot.position[0], plot.position[1], plot.position[2]]} rotation={[0, (plot.rotation * Math.PI) / 180, 0]}>
      <RoundedBox
        ref={meshRef}
        args={[width, height, depth]}
        radius={0.02}
        smoothness={2}
        castShadow
        receiveShadow
        onClick={(e) => {
          const ev = e as unknown as { clientX: number; clientY: number }
          onPointerDown({ clientX: ev.clientX, clientY: ev.clientY })
        }}
        onPointerOver={onPointerOver}
        onPointerOut={onPointerOut}
      >
        <meshStandardMaterial color={color} roughness={0.7} metalness={0.1} />
      </RoundedBox>
      {/* Low-poly roof */}
      <mesh position={[0, height / 2 + 0.08, 0]} castShadow receiveShadow>
        <coneGeometry args={[Math.max(width, depth) * 0.65, 0.15, 4]} />
        <meshStandardMaterial color="#3d3d3d" roughness={0.9} metalness={0} />
      </mesh>
    </group>
  )
}
