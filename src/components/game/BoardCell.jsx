// All track and lane cells are drawn as individual 3D beveled tiles with one instanced mesh.
import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { PLAYER_IDS, PLAYERS } from '../../game/constants.js';
import { HOME_LANES, START_INDEX, TRACK } from '../../game/boardPath.js';
import { cellToWorld } from '../../utils/coordinates.js';

function buildCells() {
  const cells = TRACK.map((cell, index) => {
    const owner = PLAYER_IDS.find((p) => START_INDEX[p] === index);
    return { cell, color: owner ? PLAYERS[owner].color : '#f8fafc' };
  });
  for (const player of PLAYER_IDS) {
    for (const cell of HOME_LANES[player]) cells.push({ cell, color: PLAYERS[player].color });
  }
  return cells;
}

function createTileGeometry() {
  const size = 0.88;
  const r = 0.08;
  const half = size / 2;
  const s = new THREE.Shape();
  s.moveTo(-half + r, -half);
  s.lineTo(half - r, -half);
  s.quadraticCurveTo(half, -half, half, -half + r);
  s.lineTo(half, half - r);
  s.quadraticCurveTo(half, half, half - r, half);
  s.lineTo(-half + r, half);
  s.quadraticCurveTo(-half, half, -half, half - r);
  s.lineTo(-half, -half + r);
  s.quadraticCurveTo(-half, -half, -half + r, -half);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function BoardCells() {
  const ref = useRef();
  const cells = useMemo(buildCells, []);
  const geometry = useMemo(createTileGeometry, []);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    cells.forEach(({ cell, color: hex }, i) => {
      const [x, z] = cellToWorld(cell);
      dummy.position.set(x, 0.025, z);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
      ref.current.setColorAt(i, color.set(hex));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
  }, [cells]);

  useLayoutEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <instancedMesh ref={ref} args={[geometry, undefined, cells.length]} receiveShadow>
      <meshStandardMaterial roughness={0.32} metalness={0.05} />
    </instancedMesh>
  );
}

export default memo(BoardCells);
