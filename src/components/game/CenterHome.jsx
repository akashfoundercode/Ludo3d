import { memo, useMemo } from 'react';
import * as THREE from 'three';
import { PLAYERS } from '../../game/constants.js';

// Four glossy beveled 3D triangles + central gold-rimmed jewel medallion.
const SIDES = [
  { player: 'red', corners: [[-1.46, -1.46], [-1.46, 1.46]] },
  { player: 'green', corners: [[1.46, -1.46], [-1.46, -1.46]] },
  { player: 'yellow', corners: [[1.46, 1.46], [1.46, -1.46]] },
  { player: 'blue', corners: [[-1.46, 1.46], [1.46, 1.46]] },
];

function Triangle({ player, corners }) {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    // Shape y becomes world -z after the rotation below.
    s.moveTo(0, 0);
    corners.forEach(([x, z]) => s.lineTo(x * 0.96, -z * 0.96));
    s.closePath();
    return s;
  }, [corners]);

  return (
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <extrudeGeometry
        args={[
          shape,
          { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 },
        ]}
      />
      <meshPhysicalMaterial
        color={PLAYERS[player].color}
        roughness={0.22}
        metalness={0.06}
        clearcoat={0.85}
        clearcoatRoughness={0.1}
      />
    </mesh>
  );
}

function CenterMedallion() {
  return (
    <group position={[0, 0.2, 0]}>
      {/* Outer gold bezel ring */}
      <mesh>
        <cylinderGeometry args={[0.42, 0.46, 0.05, 32]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.22} metalness={0.75} />
      </mesh>
      {/* Inner dark-navy crown seat */}
      <mesh position={[0, 0.022, 0]}>
        <cylinderGeometry args={[0.32, 0.34, 0.03, 32]} />
        <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.3} />
      </mesh>
      {/* Center glossy gold star/gem */}
      <mesh position={[0, 0.045, 0]} rotation={[0, Math.PI / 4, 0]}>
        <octahedronGeometry args={[0.19, 0]} />
        <meshPhysicalMaterial color="#fde047" roughness={0.12} metalness={0.45} clearcoat={1} />
      </mesh>
    </group>
  );
}

function CenterHome() {
  return (
    <group>
      {/* Crisp dark-gold recessed base under the 4 triangles */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.98, 2.98]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>
      {SIDES.map((side) => (
        <Triangle key={side.player} {...side} />
      ))}
      <CenterMedallion />
    </group>
  );
}

export default memo(CenterHome);
