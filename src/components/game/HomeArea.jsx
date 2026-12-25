import { memo, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { BOARD_ANGLE, PLAYERS } from '../../game/constants.js';
import { useGameStore } from '../../store/gameStore.js';
import { HOME_CENTERS, yardSlot } from '../../utils/coordinates.js';

function createRoundedRectShape(width, height, radius) {
  const s = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);
  s.moveTo(x + r, y);
  s.lineTo(x + width - r, y);
  s.quadraticCurveTo(x + width, y, x + width, y + r);
  s.lineTo(x + width, y + height - r);
  s.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  s.lineTo(x + r, y + height);
  s.quadraticCurveTo(x, y + height, x, y + height - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

// Crisp white label painted on a canvas so no font has to be downloaded.
function useLabelTexture(text) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 80;
    const ctx = canvas.getContext('2d');
    ctx.font = 'bold 54px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, 128, 42);
    const result = new THREE.CanvasTexture(canvas);
    result.colorSpace = THREE.SRGBColorSpace;
    result.anisotropy = 4;
    return result;
  }, [text]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function HomeArea({ player, label }) {
  const [cx, cz] = HOME_CENTERS[player];
  const { color } = PLAYERS[player];
  const texture = useLabelTexture(label);
  const bottomPlayer = useGameStore((s) => s.bottomPlayer);
  const angle = BOARD_ANGLE[bottomPlayer] ?? 0;
  const rotatedZ = -cx * Math.sin(angle) + cz * Math.cos(angle);
  const bottom = rotatedZ > 0;

  const outerShape = useMemo(() => createRoundedRectShape(5.96, 5.96, 0.32), []);
  const innerShape = useMemo(() => createRoundedRectShape(4.04, 4.04, 0.32), []);

  return (
    <group>
      <group position={[cx, 0, cz]}>
        <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <extrudeGeometry args={[outerShape, { depth: 0.26, bevelEnabled: false }]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <extrudeGeometry args={[innerShape, { depth: 0.08, bevelEnabled: false }]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
        {label !== 'Empty' && (
          <group rotation={[0, -angle, 0]}>
            <mesh position={[0, 0.248, bottom ? 2.46 : -2.46]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[2.7, 0.85]} />
              <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
            </mesh>
          </group>
        )}
      </group>
      {[0, 1, 2, 3].map((slot) => {
        const [x, z] = yardSlot(player, slot);
        return (
          <group key={slot} position={[x, 0.245, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <mesh>
              <circleGeometry args={[0.53, 32]} />
              <meshBasicMaterial color="#0f172a" opacity={0.16} transparent toneMapped={false} />
            </mesh>
            <mesh position={[0, 0, 0.002]}>
              <circleGeometry args={[0.5, 32]} />
              <meshBasicMaterial color={color} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export default memo(HomeArea);
