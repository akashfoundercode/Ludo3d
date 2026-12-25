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

const EXTRUDE_OUTLINE = { depth: 0.02, bevelEnabled: false };
const EXTRUDE_FILL = { depth: 0.026, bevelEnabled: false };

function SafeCellBase({ x, z }) {
  const outlineShape = useMemo(() => starPath(new THREE.Shape(), 0.41, 0.19), []);
  const fillShape = useMemo(() => starPath(new THREE.Shape(), 0.34, 0.155), []);
  return (
    <group position={[x, SURFACE_Y, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <extrudeGeometry args={[outlineShape, EXTRUDE_OUTLINE]} />
        <meshBasicMaterial color="#475569" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.004]}>
        <extrudeGeometry args={[fillShape, EXTRUDE_FILL]} />
        <meshBasicMaterial color="#e2e8f0" toneMapped={false} />
      </mesh>
    </group>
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
      <extrudeGeometry args={[shape, EXTRUDE_FILL]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  );
}

export const EntryArrow = memo(EntryArrowBase);
export default memo(SafeCellBase);
