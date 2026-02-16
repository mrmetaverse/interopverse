import { arePlotsConnected, getConnectionReason } from '../protocol/omi-connectable-plot'
import type { PlotInstance, PlotUpdate, ConnectableFace, AxisConvention } from '../protocol/omi-connectable-plot'

const CONNECTABLE_FACES: ConnectableFace[] = ['+X', '-X', '+Y', '-Y', '+Z', '-Z']
const AXIS_OPTIONS: AxisConvention[] = ['Y_UP', 'Z_UP', 'NEG_Y_UP']

interface SidebarProps {
  plots: PlotInstance[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  onAddPlot: () => void
  onRemovePlot: (id: string) => void
  onSort: (order: 'label' | 'x' | 'z' | 'id') => void
  onPlotUpdate: (id: string, update: PlotUpdate) => void
}

const panel = {
  background: 'rgba(20, 20, 28, 0.95)',
  borderLeft: '1px solid #2a2a38',
  width: 280,
  padding: 16,
  color: '#e0e0e8',
  fontSize: 14,
  display: 'flex',
  flexDirection: 'column' as const,
  gap: 12,
  overflow: 'auto',
}

const title = {
  fontWeight: 700,
  fontSize: 16,
  marginBottom: 4,
  color: '#c8c8d8',
}

const btn = {
  padding: '10px 14px',
  border: '1px solid #3a3a4a',
  borderRadius: 8,
  background: '#2a2a36',
  color: '#e0e0e8',
  cursor: 'pointer',
  fontSize: 14,
}

const btnPrimary = { ...btn, background: '#3a6a7a', borderColor: '#4a8a9a' }
const btnDanger = { ...btn, background: '#5a3a3a', borderColor: '#7a4a4a' }

const list = {
  listStyle: 'none',
  margin: 0,
  padding: 0,
  display: 'flex',
  flexDirection: 'column' as const,
  gap: 6,
}

const listItem = (selected: boolean) => ({
  padding: '10px 12px',
  borderRadius: 8,
  background: selected ? 'rgba(74, 144, 164, 0.25)' : 'rgba(40, 40, 52, 0.8)',
  border: selected ? '1px solid #4a90a4' : '1px solid transparent',
  cursor: 'pointer',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
})

const badge = {
  fontSize: 11,
  padding: '2px 6px',
  borderRadius: 4,
  background: '#2a4a2a',
  color: '#8bc88b',
}

const metaBlock = {
  background: 'rgba(30, 30, 40, 0.9)',
  borderRadius: 8,
  padding: 12,
  fontSize: 12,
  fontFamily: 'ui-monospace, monospace',
  border: '1px solid #2a2a38',
}

const metaRow = { display: 'flex', gap: 8, marginBottom: 6 }
const metaKey = { color: '#7a8a9a', minWidth: 100 }
const metaVal = { color: '#c0c8d8', wordBreak: 'break-all' as const }

const inputStyle = {
  padding: '6px 8px',
  borderRadius: 6,
  border: '1px solid #3a3a4a',
  background: '#252530',
  color: '#e0e0e8',
  fontSize: 12,
  flex: 1,
  minWidth: 0,
}

function plotMetaSummary(plot: PlotInstance): string {
  const { width, height, depth } = plot.size
  const faces = plot.connectibits.join(' ')
  return `${width}×${height}×${depth} · ${plot.axisConvention} · ${faces}`
}

export function Sidebar({
  plots,
  selectedId,
  onSelect,
  onAddPlot,
  onRemovePlot,
  onSort,
  onPlotUpdate,
}: SidebarProps) {
  const connections = plots.map((p) => ({
    plot: p,
    connectedTo: plots.filter((o) => o.id !== p.id && arePlotsConnected(p, o)),
  }))
  const selectedPlot = selectedId ? plots.find((p) => p.id === selectedId) : null
  const selectedConnections = selectedPlot
    ? connections.find((c) => c.plot.id === selectedPlot.id)?.connectedTo ?? []
    : []
  const connectionReasons: Array<{ other: PlotInstance; reason: ReturnType<typeof getConnectionReason> }> =
    selectedPlot && selectedConnections.length > 0
      ? selectedConnections.map((other) => ({
          other,
          reason: getConnectionReason(selectedPlot, other),
        }))
      : []

  return (
    <div style={panel}>
      <div style={title}>OMI Connectable Plots</div>
      <p style={{ margin: 0, color: '#888', fontSize: 12 }}>
        Protocol defines connectibits, axis convention, size. When two connectible faces touch, plots link.
      </p>
      <p style={{ margin: 0, color: '#666', fontSize: 11 }}>
        Village: orbit, pan, zoom, WASD, drag buildings. Graph: nodes = plots, links = protocol connections; click node to select.
      </p>

      <div>
        <div style={{ ...title, fontSize: 14 }}>Sort (rearranges list + 3D layout)</div>
        <p style={{ margin: 0, marginBottom: 6, color: '#6a7a8a', fontSize: 11 }}>
          e.g. who&apos;s online, friends nearby, event booths — village physically reorders.
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" style={btn} onClick={() => onSort('label')}>
            By label
          </button>
          <button type="button" style={btn} onClick={() => onSort('x')}>
            By X
          </button>
          <button type="button" style={btn} onClick={() => onSort('z')}>
            By Z
          </button>
          <button type="button" style={btn} onClick={() => onSort('id')}>
            By ID
          </button>
        </div>
      </div>

      <div>
        <div style={{ ...title, fontSize: 14 }}>Plots</div>
        <ul style={list}>
          {plots.map((plot) => {
            const conn = connections.find((c) => c.plot.id === plot.id)
            const count = conn?.connectedTo.length ?? 0
            return (
              <li
                key={plot.id}
                style={listItem(selectedId === plot.id)}
                onClick={() => onSelect(plot.id)}
                onKeyDown={(e) => e.key === 'Enter' && onSelect(plot.id)}
                role="button"
                tabIndex={0}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                  <span>{plot.label ?? plot.id}</span>
                  <span style={{ fontSize: 10, color: '#6a7a8a' }} title={plotMetaSummary(plot)}>
                    {plot.size.width}×{plot.size.depth} · {plot.connectibits.join(' ')}
                  </span>
                </div>
                {count > 0 && (
                  <span style={badge} title="Connected (protocol match)">
                    {count}
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      </div>

      {selectedPlot && (
        <div style={metaBlock}>
          <div style={{ ...title, fontSize: 13, marginBottom: 8 }}>Edit protocol metadata</div>
          <div style={metaRow}><span style={metaKey}>extension</span><span style={metaVal}>{selectedPlot.extensionName}</span></div>
          <div style={metaRow}>
            <span style={metaKey}>label</span>
            <input
              style={inputStyle}
              value={selectedPlot.label ?? ''}
              onChange={(e) => onPlotUpdate(selectedPlot.id, { label: e.target.value || undefined })}
              placeholder={selectedPlot.id}
            />
          </div>
          <div style={metaRow}>
            <span style={metaKey}>axisConvention</span>
            <select
              style={inputStyle}
              value={selectedPlot.axisConvention}
              onChange={(e) => onPlotUpdate(selectedPlot.id, { axisConvention: e.target.value as AxisConvention })}
            >
              {AXIS_OPTIONS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
          <div style={{ ...metaRow, flexWrap: 'wrap' }}>
            <span style={metaKey}>connectibits</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {CONNECTABLE_FACES.map((face) => (
                <label key={face} style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={selectedPlot.connectibits.includes(face)}
                    onChange={(e) => {
                      const next = e.target.checked
                        ? [...selectedPlot.connectibits, face]
                        : selectedPlot.connectibits.filter((f) => f !== face)
                      onPlotUpdate(selectedPlot.id, { connectibits: next })
                    }}
                  />
                  <span style={{ fontSize: 11 }}>{face}</span>
                </label>
              ))}
            </div>
          </div>
          <div style={metaRow}>
            <span style={metaKey}>size (W×H×D)</span>
            <div style={{ display: 'flex', gap: 4, flex: 1 }}>
              <input
                style={{ ...inputStyle, width: 50 }}
                type="number"
                min={0.1}
                step={0.1}
                value={selectedPlot.size.width}
                onChange={(e) => onPlotUpdate(selectedPlot.id, { size: { ...selectedPlot.size, width: Number(e.target.value) || 1 } })}
              />
              <input
                style={{ ...inputStyle, width: 50 }}
                type="number"
                min={0.1}
                step={0.1}
                value={selectedPlot.size.height}
                onChange={(e) => onPlotUpdate(selectedPlot.id, { size: { ...selectedPlot.size, height: Number(e.target.value) || 1 } })}
              />
              <input
                style={{ ...inputStyle, width: 50 }}
                type="number"
                min={0.1}
                step={0.1}
                value={selectedPlot.size.depth}
                onChange={(e) => onPlotUpdate(selectedPlot.id, { size: { ...selectedPlot.size, depth: Number(e.target.value) || 1 } })}
              />
            </div>
          </div>
          <div style={metaRow}>
            <span style={metaKey}>voxelBased</span>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={selectedPlot.voxelBased}
                onChange={(e) => onPlotUpdate(selectedPlot.id, { voxelBased: e.target.checked })}
              />
              <span style={metaVal}>{String(selectedPlot.voxelBased)}</span>
            </label>
          </div>
          <div style={metaRow}><span style={metaKey}>position</span><span style={metaVal}>[{selectedPlot.position.map((n) => n.toFixed(2)).join(', ')}]</span></div>
          <div style={metaRow}>
            <span style={metaKey}>rotation (°)</span>
            <input
              style={{ ...inputStyle, width: 70 }}
              type="number"
              step={90}
              value={selectedPlot.rotation}
              onChange={(e) => onPlotUpdate(selectedPlot.id, { rotation: Number(e.target.value) || 0 })}
            />
          </div>
          {connectionReasons.length > 0 && (
            <>
              <div style={{ ...title, fontSize: 12, marginTop: 10, marginBottom: 6 }}>Connections (protocol)</div>
              {connectionReasons.map(({ other, reason }) => (
                <div key={other.id} style={{ ...metaRow, marginBottom: 4 }}>
                  <span style={metaKey}>{other.label ?? other.id}</span>
                  <span style={metaVal}>
                    {reason ? `this ${reason.faceA} ↔ their ${reason.faceB}` : '\u2014'}
                  </span>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 12 }}>
        <button type="button" style={btnPrimary} onClick={onAddPlot}>
          Add plot
        </button>
        {selectedId && (
          <button
            type="button"
            style={btnDanger}
            onClick={() => onRemovePlot(selectedId)}
          >
            Remove
          </button>
        )}
      </div>
    </div>
  )
}
