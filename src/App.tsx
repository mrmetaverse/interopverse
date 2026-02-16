import { useState, useCallback } from 'react'
import { Canvas } from '@react-three/fiber'
import { VillageScene } from './components/VillageScene'
import { GraphScene } from './components/GraphScene'
import { Sidebar } from './components/Sidebar'
import type { PlotInstance, PlotUpdate } from './protocol/omi-connectable-plot'
import { createDefaultPlot } from './protocol/omi-connectable-plot'

let nextId = 1
function generateId() {
  return `plot-${nextId++}`
}

function initialPlots(): PlotInstance[] {
  return [
    createDefaultPlot(generateId(), [0, 0, 0]),
    createDefaultPlot(generateId(), [1, 0, 0]),
    createDefaultPlot(generateId(), [-1, 0, 0]),
  ]
}

export default function App() {
  const [plots, setPlots] = useState<PlotInstance[]>(initialPlots)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'village' | 'graph'>('village')

  const addPlot = useCallback(() => {
    const id = generateId()
    setPlots((prev) => [...prev, createDefaultPlot(id, [0, 0, 2 + prev.length * 1.2])])
    setSelectedId(id)
  }, [])

  const removePlot = useCallback((id: string) => {
    setPlots((prev) => prev.filter((p) => p.id !== id))
    if (selectedId === id) setSelectedId(null)
  }, [selectedId])

  const updatePlotPosition = useCallback((id: string, position: [number, number, number]) => {
    setPlots((prev) =>
      prev.map((p) => (p.id === id ? { ...p, position } : p))
    )
  }, [])

  const updatePlot = useCallback((id: string, update: PlotUpdate) => {
    setPlots((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...update } : p))
    )
  }, [])

  /** Grid layout: place plots in world so sort order becomes physical layout (e.g. "who's online" → buildings rearrange). */
const LAYOUT_SPACING = 1.2
function layoutPositionsForSortedPlots(sorted: PlotInstance[]): Map<string, [number, number, number]> {
  const positions = new Map<string, [number, number, number]>()
  if (sorted.length === 0) return positions
  const cols = Math.max(1, Math.ceil(Math.sqrt(sorted.length)))
  sorted.forEach((plot, i) => {
    const row = Math.floor(i / cols)
    const col = i % cols
    positions.set(plot.id, [col * LAYOUT_SPACING, 0, row * LAYOUT_SPACING])
  })
  return positions
}

  const sortPlots = useCallback((order: 'label' | 'x' | 'z' | 'id') => {
    setPlots((prev) => {
      const sorted = [...prev]
      if (order === 'label') sorted.sort((a, b) => (a.label ?? a.id).localeCompare(b.label ?? b.id))
      else if (order === 'x') sorted.sort((a, b) => a.position[0] - b.position[0])
      else if (order === 'z') sorted.sort((a, b) => a.position[2] - b.position[2])
      else sorted.sort((a, b) => a.id.localeCompare(b.id))
      const layout = layoutPositionsForSortedPlots(sorted)
      return sorted.map((p) => ({ ...p, position: layout.get(p.id) ?? p.position }))
    })
  }, [])

  return (
    <div style={{ display: 'flex', width: '100%', height: '100%' }}>
      <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column' }}>
        <div style={{ position: 'absolute', top: 8, left: 8, zIndex: 10, display: 'flex', gap: 6 }}>
          <button
            type="button"
            onClick={() => setViewMode('village')}
            style={{
              padding: '8px 14px',
              border: viewMode === 'village' ? '1px solid #4a90a4' : '1px solid #3a3a4a',
              borderRadius: 8,
              background: viewMode === 'village' ? 'rgba(74, 144, 164, 0.3)' : 'rgba(40, 40, 52, 0.8)',
              color: '#e0e0e8',
              cursor: 'pointer',
              fontSize: 13,
            }}
          >
            Village
          </button>
          <button
            type="button"
            onClick={() => setViewMode('graph')}
            style={{
              padding: '8px 14px',
              border: viewMode === 'graph' ? '1px solid #4a90a4' : '1px solid #3a3a4a',
              borderRadius: 8,
              background: viewMode === 'graph' ? 'rgba(74, 144, 164, 0.3)' : 'rgba(40, 40, 52, 0.8)',
              color: '#e0e0e8',
              cursor: 'pointer',
              fontSize: 13,
            }}
          >
            Graph (nodes + links)
          </button>
        </div>
        <div style={{ flex: 1 }}>
          <Canvas camera={{ position: [6, 8, 6], fov: 45 }} shadows>
            {viewMode === 'village' ? (
              <VillageScene
                plots={plots}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onPlotMove={updatePlotPosition}
              />
            ) : (
              <GraphScene
                plots={plots}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            )}
          </Canvas>
        </div>
      </div>
      <Sidebar
        plots={plots}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onAddPlot={addPlot}
        onRemovePlot={removePlot}
        onSort={sortPlots}
        onPlotUpdate={updatePlot}
      />
    </div>
  )
}
