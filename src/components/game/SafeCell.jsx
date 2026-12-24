// A raised star on a safe square, and the arrow that marks each home entry.
import { memo, useMemo } from 'react';
import * as THREE from 'three';
import { SURFACE_Y } from '../../utils/coordinates.js';

function starPath(path, outer, inner) {
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? inner : outer;
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const point = [Math.cos(a) * r, Math.sin(a) * r];
    if (i === 0) path.moveTo(...point);
    else path.lineTo(...point);
  }
  path.closePath();
  return path;
}

function starShape() {
  const shape = starPath(new THREE.Shape(), 0.42, 0.19);
  shape.holes.push(starPath(new THREE.Path(), 0.31, 0.14));
  return shape;
}

const EXTRUDE = { depth: 0.03, bevelEnabled: false };

function SafeCellBase({ x, z, color = '#1e293b' }) {
  const shape = useMemo(starShape, []);
  return (
    <mesh position={[x, SURFACE_Y, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <extrudeGeometry args={[shape, EXTRUDE]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  );
}

function arrowShape() {
  const shape = new THREE.Shape();
  const points = [[-0.32, -0.06], [0.04, -0.06], [0.04, -0.22], [0.34, 0], [0.04, 0.22], [0.04, 0.06], [-0.32, 0.06]];
  points.forEach((p, i) => (i ? shape.lineTo(...p) : shape.moveTo(...p)));
  shape.closePath();
  return shape;
}

function EntryArrowBase({ x, z, dir, color }) {
  const shape = useMemo(arrowShape, []);
  // Shape points along +x; turn it to point along [dx, dz].
  const angle = Math.atan2(-dir[1], dir[0]);
  return (
    <mesh position={[x, SURFACE_Y, z]} rotation={[-Math.PI / 2, 0, angle]}>
      <extrudeGeometry args={[shape, EXTRUDE]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  );
}

export const EntryArrow = memo(EntryArrowBase);
export default memo(SafeCellBase);
