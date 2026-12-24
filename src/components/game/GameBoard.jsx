import { memo, useCallback, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import BoardCells from './BoardCell.jsx';
import HomeArea from './HomeArea.jsx';
import CenterHome from './CenterHome.jsx';
import SafeCell, { EntryArrow } from './SafeCell.jsx';
import PlayerToken from './PlayerToken.jsx';
import { useGameStore, seatLabel } from '../../store/gameStore.js';
import { BOARD_ANGLE, PHASE, PLAYER_IDS, PLAYERS, SEAT_TYPES } from '../../game/constants.js';
import { ENTRY_ARROWS, STAR_INDICES, TRACK } from '../../game/boardPath.js';
import { cellToWorld, getTokenLayout } from '../../utils/coordinates.js';

const HALF = 7.8; // half the board width including the frame

// Camera that always fits the whole board straight-on from above (no tilt or sway).
function CameraRig() {
  const { camera, size } = useThree();

  useLayoutEffect(() => {
    // Back the camera away until all board corners (and pawn tops) are inside.
    const probe = camera.clone();
    probe.aspect = size.width / size.height;
    probe.updateProjectionMatrix();
    const corners = [];
    for (const x of [-7.65, 7.65]) for (const z of [-8.05, 7.65]) corners.push(new THREE.Vector3(x, 0.35, z));
    let distance = 30;
    for (; distance < 90; distance += 0.25) {
      probe.position.set(0, distance, 0.001);
      probe.lookAt(0, 0, 0);
      probe.updateMatrixWorld();
      if (corners.every((c) => {
        const p = c.clone().project(probe);
        return Math.abs(p.x) <= 0.995 && Math.abs(p.y) <= 0.995;
      })) break;
    }
    camera.position.set(0, distance, 0.001);
    camera.lookAt(0, 0, 0);
  }, [camera, size]);

  return null;
}

const Scenery = memo(function Scenery({ highQuality }) {
  return (
    <>
      <ambientLight intensity={0.42} />
      <directionalLight
        position={[-6, 14, 7]}
        intensity={0.55}
        castShadow={highQuality}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />
      {/* Small built-in reflection map, rendered once */}
      <Environment resolution={64} frames={1} environmentIntensity={0.04}>
        <Lightformer position={[0, 6, -4]} scale={[12, 4, 1]} intensity={2} />
        <Lightformer position={[-7, 3, 3]} scale={[4, 8, 1]} intensity={1} />
        <Lightformer position={[7, 4, 5]} scale={[4, 4, 1]} intensity={1.4} />
      </Environment>

      {/* Frame and dark base that shows as thin grid lines between cells */}
      <RoundedBox args={[15.6, 0.6, 15.6]} radius={0.25} smoothness={4} position={[0, -0.3, 0]}>
        <meshStandardMaterial color="#d9a93a" roughness={0.3} metalness={0.45} />
      </RoundedBox>
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[15.04, 15.04]} />
        <meshStandardMaterial color="#111827" />
      </mesh>

      <BoardCells />
      <CenterHome />
      {STAR_INDICES.map((index) => {
        const [x, z] = cellToWorld(TRACK[index]);
        return <SafeCell key={index} x={x} z={z} />;
      })}
      {PLAYER_IDS.map((player) => {
        const { cell, dir } = ENTRY_ARROWS[player];
        const [x, z] = cellToWorld(cell);
        return <EntryArrow key={player} x={x} z={z} dir={dir} color={PLAYERS[player].color} />;
      })}
    </>
  );
});

function Homes() {
  const seats = useGameStore((s) => s.seats);
  const current = useGameStore((s) => s.current);
  return PLAYER_IDS.map((player) => (
    <HomeArea
      key={player}
      player={player}
      label={seats[player] === SEAT_TYPES.OFF ? 'Empty' : seatLabel(seats, player)}
      active={current === player}
    />
  ));
}

function Tokens() {
  const tokens = useGameStore((s) => s.tokens);
  const gameId = useGameStore((s) => s.gameId);
  const anim = useGameStore((s) => s.anim);
  const validMoves = useGameStore((s) => s.validMoves);
  const winner = useGameStore((s) => s.winner);
  const isHumanChoosing = useGameStore(
    (s) => s.phase === PHASE.CHOOSING && s.seats[s.current] === SEAT_TYPES.HUMAN && !s.paused,
  );
  const layout = useMemo(() => getTokenLayout(tokens), [tokens]);
  const select = useCallback((id) => useGameStore.getState().moveToken(id), []);

  return tokens.map((token) => (
    <PlayerToken
      key={`${gameId}-${token.id}`}
      id={token.id}
      player={token.player}
      {...layout[token.id]}
      anim={anim}
      movable={isHumanChoosing && validMoves.includes(token.id)}
      celebrating={winner === token.player}
      onSelect={select}
    />
  ));
}

function ReadySignal({ onReady }) {
  const fired = useRef(false);
  useFrame(() => {
    if (fired.current) return;
    fired.current = true;
    onReady?.();
  });
  return null;
}

function GameBoard({ onReady }) {
  const highQuality = useGameStore((s) => s.highQuality);
  const bottomPlayer = useGameStore((s) => s.bottomPlayer);
  const angle = BOARD_ANGLE[bottomPlayer] ?? 0;
  return (
    <Canvas
      key={highQuality ? 'high' : 'low'}
      flat
      shadows={highQuality}
      dpr={highQuality ? [1, 2] : 1}
      gl={{ antialias: highQuality, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 24, near: 1, far: 200, position: [0, 38, 0.001] }}
      fallback={<p className="p-6 text-center">This device could not start 3D graphics (WebGL).</p>}
    >
      <CameraRig />
      <ReadySignal onReady={onReady} />
      <group rotation={[0, angle, 0]}>
        <Scenery highQuality={highQuality} />
        <Homes />
        <Tokens />
      </group>
    </Canvas>
  );
}

export default memo(GameBoard);
