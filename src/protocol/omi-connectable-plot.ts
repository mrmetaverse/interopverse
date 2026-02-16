/**
 * Draft OMI glTF extension: Connectable Metaverse Plots
 * For interoperable villages / property that can connect across platforms.
 *
 * Defines: coordinate convention, connectable faces (connectibits),
 * dimensions, voxel vs non-voxel.
 */

/** Axis convention: which axis is "up" in the authoring tool (Blender, Unity, Unreal, etc.) */
export type AxisConvention =
  | 'Y_UP'      // Blender, Unity, Three.js default
  | 'Z_UP'      // Unreal, CAD
  | 'NEG_Y_UP'; // Some engines

/** Connectable face direction in local space (before axis remap). +X = right, -X = left, etc. */
export type ConnectableFace = '+X' | '-X' | '+Y' | '-Y' | '+Z' | '-Z';

/** Which faces of the plot are connectable (doors, portals, walls, streets). */
export type Connectibits = ConnectableFace[];

export interface OmiConnectablePlotExtension {
  /** glTF extension name */
  extensionName: 'OMI_connectable_plot';

  /** Coordinate convention for this asset */
  axisConvention: AxisConvention;

  /** Which borders/walls are connectable */
  connectibits: Connectibits;

  /** Dimensions in local units (width = X, height = Y, depth = Z in local space) */
  size: { width: number; height: number; depth: number };

  /** Voxel-aligned (grid) or freeform */
  voxelBased: boolean;

  /** Optional: human label for this plot */
  label?: string;
}

/** Runtime plot with world position (for our demo). */
export interface PlotInstance extends OmiConnectablePlotExtension {
  id: string;
  position: [number, number, number];
  rotation: number; // 0, 90, 180, 270 in degrees (Y-up)
  /** Persistent hex color for this plot (so you can tell them apart when sorted). */
  color?: string;
}

/** Partial update for editing a plot's protocol metadata. */
export type PlotUpdate = Partial<
  Pick<PlotInstance, 'label' | 'axisConvention' | 'connectibits' | 'size' | 'voxelBased' | 'rotation'>
>;

/** Random hex color with decent saturation so plots are easy to tell apart. */
function randomHex(): string {
  const h = Math.floor(Math.random() * 360);
  const s = 55 + Math.floor(Math.random() * 30);
  const l = 45 + Math.floor(Math.random() * 25);
  return hslToHex(h, s, l);
}

function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  const r = Math.round(f(0) * 255);
  const g = Math.round(f(8) * 255);
  const b = Math.round(f(4) * 255);
  return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
}

/** Stable hex from plot id (for plots that don't have color yet). */
export function getPlotColor(plot: PlotInstance): string {
  if (plot.color) return plot.color;
  let n = 0;
  for (let i = 0; i < plot.id.length; i++) n = (n * 31 + plot.id.charCodeAt(i)) >>> 0;
  const h = n % 360;
  return hslToHex(h, 60, 50);
}

/** Default plot: Y-up, connectible on all four horizontal faces, 1x1x1. */
export function createDefaultPlot(id: string, position: [number, number, number]): PlotInstance {
  return {
    extensionName: 'OMI_connectable_plot',
    id,
    position: [...position],
    rotation: 0,
    axisConvention: 'Y_UP',
    connectibits: ['+X', '-X', '+Z', '-Z'],
    size: { width: 1, height: 1, depth: 1 },
    voxelBased: true,
    label: `Plot ${id}`,
    color: randomHex(),
  };
}

/** Get world-space connectable face directions for a plot (Y-up, X right, Z forward). */
export function getConnectableDirections(plot: PlotInstance): ConnectableFace[] {
  // Rotation in degrees: 0 => +X right, +Z forward; 90 => +X forward, -Z right; etc.
  const r = ((plot.rotation % 360) + 360) % 360;
  const raw = plot.connectibits;
  if (r === 0) return raw;
  const map: Record<ConnectableFace, ConnectableFace> = (() => {
    if (r === 90) return { '+X': '+Z', '-X': '-Z', '+Z': '-X', '-Z': '+X', '+Y': '+Y', '-Y': '-Y' };
    if (r === 180) return { '+X': '-X', '-X': '+X', '+Z': '-Z', '-Z': '+Z', '+Y': '+Y', '-Y': '-Y' };
    if (r === 270) return { '+X': '-Z', '-X': '+Z', '+Z': '+X', '-Z': '-X', '+Y': '+Y', '-Y': '-Y' };
    return { '+X': '+X', '-X': '-X', '+Z': '+Z', '-Z': '-Z', '+Y': '+Y', '-Y': '-Y' };
  })();
  return raw.map((f) => map[f] ?? f);
}

/** Check if two plots are adjacent and have matching connectible faces. */
export function arePlotsConnected(a: PlotInstance, b: PlotInstance): boolean {
  const [ax, , az] = a.position;
  const [bx, , bz] = b.position;
  const aw = a.size.width;
  const ad = a.size.depth;
  const bw = b.size.width;
  const bd = b.size.depth;
  const aDir = getConnectableDirections(a);
  const bDir = getConnectableDirections(b);

  const halfAw = aw / 2, halfAd = ad / 2;
  const halfBw = bw / 2, halfBd = bd / 2;

  // a's +X face touches b's -X face
  if (Math.abs((ax + halfAw) - (bx - halfBw)) < 0.01 && Math.abs(az - bz) < halfAd + halfBd) {
    return aDir.includes('+X') && bDir.includes('-X');
  }
  if (Math.abs((ax - halfAw) - (bx + halfBw)) < 0.01 && Math.abs(az - bz) < halfAd + halfBd) {
    return aDir.includes('-X') && bDir.includes('+X');
  }
  if (Math.abs((az + halfAd) - (bz - halfBd)) < 0.01 && Math.abs(ax - bx) < halfAw + halfBw) {
    return aDir.includes('+Z') && bDir.includes('-Z');
  }
  if (Math.abs((az - halfAd) - (bz + halfBd)) < 0.01 && Math.abs(ax - bx) < halfAw + halfBw) {
    return aDir.includes('-Z') && bDir.includes('+Z');
  }
  return false;
}

/** Describe which face pair connects two plots (for UI). */
export function getConnectionReason(
  a: PlotInstance,
  b: PlotInstance
): { faceA: ConnectableFace; faceB: ConnectableFace } | null {
  const [ax, , az] = a.position;
  const [bx, , bz] = b.position;
  const aw = a.size.width;
  const ad = a.size.depth;
  const bw = b.size.width;
  const bd = b.size.depth;
  const aDir = getConnectableDirections(a);
  const bDir = getConnectableDirections(b);
  const halfAw = aw / 2, halfAd = ad / 2;
  const halfBw = bw / 2, halfBd = bd / 2;

  if (Math.abs((ax + halfAw) - (bx - halfBw)) < 0.01 && Math.abs(az - bz) < halfAd + halfBd) {
    if (aDir.includes('+X') && bDir.includes('-X')) return { faceA: '+X', faceB: '-X' };
  }
  if (Math.abs((ax - halfAw) - (bx + halfBw)) < 0.01 && Math.abs(az - bz) < halfAd + halfBd) {
    if (aDir.includes('-X') && bDir.includes('+X')) return { faceA: '-X', faceB: '+X' };
  }
  if (Math.abs((az + halfAd) - (bz - halfBd)) < 0.01 && Math.abs(ax - bx) < halfAw + halfBw) {
    if (aDir.includes('+Z') && bDir.includes('-Z')) return { faceA: '+Z', faceB: '-Z' };
  }
  if (Math.abs((az - halfAd) - (bz + halfBd)) < 0.01 && Math.abs(ax - bx) < halfAw + halfBw) {
    if (aDir.includes('-Z') && bDir.includes('+Z')) return { faceA: '-Z', faceB: '+Z' };
  }
  return null;
}
