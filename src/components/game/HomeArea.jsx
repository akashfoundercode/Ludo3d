import { memo, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { BOARD_ANGLE, PLAYERS } from '../../game/constants.js';
import { useGameStore } from '../../store/gameStore.js';
import { HOME_CENTERS, yardSlot } from '../../utils/coordinates.js';

// Text is painted on a canvas so no font has to be downloaded.
function useLabelTexture(text) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 80;
    const ctx = canvas.getContext('2d');
    ctx.font = 'bold 58px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 9;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#000';
    ctx.strokeText(text, 128, 42);
    ctx.fillStyle = '#fff';
    ctx.fillText(text, 128, 42);
    const result = new THREE.CanvasTexture(canvas);
    result.colorSpace = THREE.SRGBColorSpace;
    result.anisotropy = 4;
    return result;
  }, [text]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function ActiveGlow() {
  return (
    <mesh position={[0, 0.215, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
      {/* A four-sided ring is a square frame */}
      <ringGeometry args={[3.85, 4.14, 4]} />
      <meshBasicMaterial color="#ffffff" opacity={0.5} transparent depthWrite={false} />
    </mesh>
  );
}

function HomeArea({ player, label, active }) {
  const [cx, cz] = HOME_CENTERS[player];
  const { color } = PLAYERS[player];
  const texture = useLabelTexture(label);
  const bottomPlayer = useGameStore((s) => s.bottomPlayer);
  const angle = BOARD_ANGLE[bottomPlayer] ?? 0;
  const rotatedZ = -cx * Math.sin(angle) + cz * Math.cos(angle);
  const bottom = rotatedZ > 0;

  return (
    <group>
      <group position={[cx, 0, cz]}>
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[5.96, 0.26, 5.96]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[4, 0.08, 4]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
        {active && <ActiveGlow />}
        {label !== 'Empty' && (
          <group rotation={[0, -angle, 0]}>
            <mesh position={[0, 0.23, bottom ? 2.5 : -2.5]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[3.2, 1]} />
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
              <circleGeometry args={[0.55, 32]} />
              <meshBasicMaterial color="#111827" toneMapped={false} />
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
