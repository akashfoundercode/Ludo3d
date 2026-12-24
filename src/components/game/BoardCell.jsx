// All track and lane cells are drawn with one instanced mesh (one draw call).
import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { PLAYER_IDS, PLAYERS } from '../../game/constants.js';
import { HOME_LANES, START_INDEX, TRACK } from '../../game/boardPath.js';
import { cellToWorld } from '../../utils/coordinates.js';

function buildCells() {
  const cells = TRACK.map((cell, index) => {
    const owner = PLAYER_IDS.find((p) => START_INDEX[p] === index);
    return { cell, color: owner ? PLAYERS[owner].color : '#ffffff' };
  });
  for (const player of PLAYER_IDS) {
    for (const cell of HOME_LANES[player]) cells.push({ cell, color: PLAYERS[player].color });
  }
  return cells;
}

function BoardCells() {
  const ref = useRef();
  const cells = useMemo(buildCells, []);
  const geometry = useMemo(() => new THREE.BoxGeometry(0.95, 0.12, 0.95), []);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    cells.forEach(({ cell, color: hex }, i) => {
      const [x, z] = cellToWorld(cell);
      dummy.position.set(x, 0.08, z);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
      ref.current.setColorAt(i, color.set(hex));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
  }, [cells]);

  useLayoutEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <instancedMesh ref={ref} args={[geometry, undefined, cells.length]}>
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}

export default memo(BoardCells);
