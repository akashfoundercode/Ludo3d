// The 3D dice. One canvas is shared and placed over the current player's dice box.
import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '../../store/gameStore.js';
import { PHASE, ROLL_MS } from '../../game/constants.js';

// Pip positions on a 3 x 3 grid for each value.
export const PIPS = {
  1: [[0, 0]],
  2: [[-1, 1], [1, -1]],
  3: [[-1, 1], [0, 0], [1, -1]],
  4: [[-1, 1], [1, 1], [-1, -1], [1, -1]],
  5: [[-1, 1], [1, 1], [0, 0], [-1, -1], [1, -1]],
  6: [[-1, 1], [1, 1], [-1, 0], [1, 0], [-1, -1], [1, -1]],
};

const H = Math.PI / 2;
// Where each face sits on the cube (opposite faces add up to 7).
const FACES = { 1: [0, 0, 0], 6: [0, Math.PI, 0], 2: [-H, 0, 0], 5: [H, 0, 0], 3: [0, H, 0], 4: [0, -H, 0] };
// Rotation that turns a face towards the camera.
const SHOW = { 1: [0, 0, 0], 6: [0, Math.PI, 0], 2: [H, 0, 0], 5: [-H, 0, 0], 3: [0, -H, 0], 4: [0, H, 0] };

const restQuaternion = (value) =>
  new THREE.Quaternion().setFromEuler(new THREE.Euler(...SHOW[value]));

function createFaceTexture(face) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Rounded glossy die face matching FlatDice
  const pad = 10;
  const r = 44;
  const w = size - pad * 2;

  ctx.clearRect(0, 0, size, size);
  ctx.beginPath();
  ctx.roundRect(pad, pad, w, w, r);

  const grad = ctx.createLinearGradient(0, pad, 0, size - pad);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.45, '#dcdcdc');
  grad.addColorStop(1, '#9e9e9e');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = 8;
  ctx.strokeStyle = '#3b3b3b';
  ctx.stroke();

  ctx.fillStyle = '#111111';
  for (const [x, y] of PIPS[face]) {
    ctx.beginPath();
    ctx.arc(size / 2 + x * 62, size / 2 - y * 62, 23, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function Cube() {
  const ref = useRef();
  const roll = useRef(null);
  const phase = useGameStore((s) => s.phase);
  const value = useGameStore((s) => s.lastRolls[s.current]);

  const textures = useMemo(() => {
    const map = {};
    for (const face of Object.keys(FACES)) map[face] = createFaceTexture(face);
    return map;
  }, []);

  useLayoutEffect(() => {
    if (phase !== PHASE.ROLLING) return;
    const axis = new THREE.Vector3(Math.random() + 0.4, Math.random() + 0.4, Math.random() - 0.5).normalize();
    roll.current = { start: performance.now(), axis };
  }, [phase]);

  useFrame(() => {
    const cube = ref.current;
    const target = restQuaternion(value);
    const current = roll.current;
    const t = current ? (performance.now() - current.start) / (ROLL_MS - 80) : 1;
    if (t < 1) {
      // Spin that unwinds smoothly into the final face.
      const remaining = (1 - t) * (1 - t) * Math.PI * 8;
      cube.quaternion.setFromAxisAngle(current.axis, remaining).multiply(target);
      cube.position.y = Math.abs(Math.sin(t * Math.PI * 3)) * (1 - t) * 0.45;
      cube.scale.setScalar(1 - Math.sin(t * Math.PI) * 0.18);
    } else {
      cube.quaternion.copy(target);
      cube.position.y = 0;
      cube.scale.setScalar(1);
    }
  });

  return (
    <group ref={ref}>
      <RoundedBox args={[1.92, 1.92, 1.92]} radius={0.14} smoothness={4}>
        <meshStandardMaterial color="#b5b5b5" roughness={0.35} />
      </RoundedBox>
      {Object.entries(FACES).map(([face, rotation]) => (
        <group key={face} rotation={rotation}>
          <mesh position={[0, 0, 0.965]}>
            <planeGeometry args={[1.82, 1.82]} />
            <meshBasicMaterial map={textures[face]} transparent toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Dice3D() {
  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true }}
      camera={{ fov: 30, position: [0, 0, 4.9] }}
      style={{ pointerEvents: 'none' }}
    >
      <ambientLight intensity={1.3} />
      <directionalLight position={[-3, 5, 6]} intensity={1.6} />
      <Cube />
    </Canvas>
  );
}

export default memo(Dice3D);
