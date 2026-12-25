import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { ROLL_MS } from '../../game/constants.js';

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
const FACES = { 1: [0, 0, 0], 6: [0, Math.PI, 0], 2: [-H, 0, 0], 5: [H, 0, 0], 3: [0, H, 0], 4: [0, -H, 0] };
const SHOW = { 1: [0, 0, 0], 6: [0, Math.PI, 0], 2: [H, 0, 0], 5: [-H, 0, 0], 3: [0, -H, 0], 4: [0, H, 0] };

const restQuaternion = (value) =>
  new THREE.Quaternion().setFromEuler(new THREE.Euler(...(SHOW[value] || SHOW[1])));

const pipGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.04, 24);
const onePipGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.045, 28);
const darkPipMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.28, metalness: 0.15 });
const redPipMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.22, metalness: 0.12 });

function Cube({ value, rolling }) {
  const ref = useRef();
  const roll = useRef(null);

  const facePips = useMemo(
    () =>
      Object.entries(FACES).map(([face, rotation]) => ({
        face: Number(face),
        rotation,
        coords: PIPS[face],
      })),
    [],
  );

  useLayoutEffect(() => {
    if (!rolling) {
      roll.current = null;
      return;
    }
    const axis = new THREE.Vector3(Math.random() + 0.55, Math.random() + 0.55, (Math.random() - 0.5) * 0.9).normalize();
    roll.current = { start: performance.now(), axis };
  }, [rolling]);

  useFrame(() => {
    const cube = ref.current;
    if (!cube) return;
    const target = restQuaternion(value);
    const current = roll.current;
    const t = current ? (performance.now() - current.start) / (ROLL_MS - 60) : 1;

    if (t < 1) {
      const ease = 1 - Math.pow(1 - t, 2.2);
      const remaining = (1 - ease) * Math.PI * 6;
      cube.quaternion.setFromAxisAngle(current.axis, remaining).multiply(target);
    } else {
      cube.quaternion.copy(target);
    }
    cube.position.set(0, 0, 0);
    cube.scale.setScalar(1);
  });

  return (
    <group ref={ref}>
      <RoundedBox args={[1.9, 1.9, 1.9]} radius={0.28} smoothness={6}>
        <meshPhysicalMaterial
          color="#faf3e0"
          roughness={0.18}
          metalness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.08}
        />
      </RoundedBox>

      {facePips.map(({ face, rotation, coords }) => (
        <group key={face} rotation={rotation}>
          {coords.map(([px, py], i) => (
            <mesh
              key={i}
              geometry={face === 1 ? onePipGeo : pipGeo}
              material={face === 1 ? redPipMat : darkPipMat}
              position={[px * 0.46, py * 0.46, 0.945]}
              rotation={[Math.PI / 2, 0, 0]}
            />
          ))}
        </group>
      ))}
    </group>
  );
}

function CameraSync({ z }) {
  const { camera } = useThree();
  useLayoutEffect(() => {
    camera.position.set(0, 0, z);
    camera.updateProjectionMatrix();
  }, [camera, z]);
  return null;
}

function Dice3D({ value = 1, rolling = false }) {
  return (
    <div className="pointer-events-none h-full w-full">
      <Canvas
        dpr={[1, 2]}
        resize={{ scroll: false, offsetSize: true }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        camera={{ fov: 26, position: [0, 0, 6.2] }}
        style={{ pointerEvents: 'none', width: '100%', height: '100%', display: 'block' }}
      >
        <CameraSync z={6.2} />
        <ambientLight intensity={0.75} />
        <directionalLight position={[-4, 6, 7]} intensity={1.45} />
        <directionalLight position={[4, -4, 4]} intensity={0.45} color="#fde68a" />
        <Environment resolution={64} frames={1} environmentIntensity={0.35}>
          <Lightformer position={[-4, 4, 4]} scale={[6, 6, 1]} intensity={2.2} />
          <Lightformer position={[4, -3, 3]} scale={[5, 5, 1]} intensity={1.2} color="#fef08a" />
        </Environment>
        <Cube value={value} rolling={rolling} />
      </Canvas>
    </div>
  );
}

export default memo(Dice3D);
