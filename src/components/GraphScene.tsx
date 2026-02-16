import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import R3fForceGraph, { type GraphMethods, type NodeObject, type LinkObject } from 'r3f-forcegraph'
import { arePlotsConnected, getPlotColor } from '../protocol/omi-connectable-plot'
import type { PlotInstance } from '../protocol/omi-connectable-plot'

type GraphNode = { id: string; name: string; val: number; color?: string }
type GraphLink = { source: string; target: string }
interface GraphSceneProps {
  plots: PlotInstance[]
  selectedId: string | null
  onSelect: (id: string | null) => void
}

export function GraphScene({ plots, selectedId, onSelect }: GraphSceneProps) {
  const fgRef = useRef<GraphMethods<NodeObject<GraphNode>, LinkObject<GraphNode, GraphLink>> | undefined>(undefined)

  const graphData = useMemo(() => {
    const nodes = plots.map((p) => ({
      id: p.id,
      name: p.label ?? p.id,
      val: 1 + (p.connectibits?.length ?? 0) * 0.5,
      color: selectedId === p.id ? '#e8b86d' : getPlotColor(p),
      x: p.position[0],
      y: p.position[1],
      z: p.position[2],
    }))
    const linkSet = new Set<string>()
    const links: Array<{ source: string; target: string }> = []
    for (let i = 0; i < plots.length; i++) {
      for (let j = i + 1; j < plots.length; j++) {
        if (arePlotsConnected(plots[i], plots[j])) {
          const key = [plots[i].id, plots[j].id].sort().join('|')
          if (!linkSet.has(key)) {
            linkSet.add(key)
            links.push({ source: plots[i].id, target: plots[j].id })
          }
        }
      }
    }
    return { nodes, links }
  }, [plots, selectedId])

  useFrame(() => {
    fgRef.current?.tickFrame()
  })

  return (
    <>
      <OrbitControls makeDefault enableDamping dampingFactor={0.05} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 10, 10]} intensity={1} />
      <R3fForceGraph
        ref={fgRef}
        graphData={graphData}
        nodeId="id"
        nodeVal="val"
        nodeColor={(n) => (n.id === selectedId ? '#e8b86d' : (n.color ?? '#4a90a4'))}
        nodeOpacity={0.9}
        linkColor="#6b9b6b"
        linkOpacity={0.6}
        linkWidth={1.5}
        onNodeClick={(node, ev) => {
          ev.stopPropagation()
          onSelect(String(node.id))
        }}
      />
    </>
  )
}
