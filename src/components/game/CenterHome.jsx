import { memo, useMemo } from 'react';
import * as THREE from 'three';
import { PLAYERS } from '../../game/constants.js';

// One triangle per colour, pointing at the middle of the board.
const SIDES = [
  { player: 'red', corners: [[-1.5, -1.5], [-1.5, 1.5]] },
  { player: 'green', corners: [[1.5, -1.5], [-1.5, -1.5]] },
  { player: 'yellow', corners: [[1.5, 1.5], [1.5, -1.5]] },
  { player: 'blue', corners: [[-1.5, 1.5], [1.5, 1.5]] },
];

function Triangle({ player, corners }) {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    // Shape y becomes world -z after the rotation below.
    s.moveTo(0, 0);
    corners.forEach(([x, z]) => s.lineTo(x * 0.98, -z * 0.98));
    s.closePath();
    return s;
  }, [corners]);

  return (
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <extrudeGeometry args={[shape, { depth: 0.16, bevelEnabled: false }]} />
      <meshBasicMaterial color={PLAYERS[player].color} toneMapped={false} />
    </mesh>
  );
}

function CenterHome() {
  return SIDES.map((side) => <Triangle key={side.player} {...side} />);
}

export default memo(CenterHome);
