// One player token. Draws a glossy Ludo King-style pin and animates hops, captures, and selection.
import { memo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BOARD_ANGLE, CAPTURE_MS, HOP_MS, PLAYERS } from '../../game/constants.js';
import { useGameStore } from '../../store/gameStore.js';
import { SURFACE_Y } from '../../utils/coordinates.js';

function createPinTexture(color, dark) {
  const w = 256;
  const h = 310;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Subtle drop shadow at pin tip base
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(128, 272, 46, 18, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fill();
  ctx.restore();

  // Dark metallic base ring around the tip
  ctx.beginPath();
  ctx.ellipse(128, 266, 36, 14, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 8;
  ctx.stroke();

  // Teardrop / map-pin body with glossy white gradient
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(128, 272);
  ctx.bezierCurveTo(66, 198, 36, 156, 36, 108);
  ctx.arc(128, 108, 92, Math.PI, 0, false);
  ctx.bezierCurveTo(220, 156, 190, 198, 128, 272);
  ctx.closePath();

  const bodyGrad = ctx.createLinearGradient(40, 20, 210, 260);
  bodyGrad.addColorStop(0, '#ffffff');
  bodyGrad.addColorStop(0.55, '#eef2f7');
  bodyGrad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = bodyGrad;
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;
  ctx.fill();
  ctx.restore();

  // Crisp outer stroke on pin body
  ctx.beginPath();
  ctx.moveTo(128, 272);
  ctx.bezierCurveTo(66, 198, 36, 156, 36, 108);
  ctx.arc(128, 108, 92, Math.PI, 0, false);
  ctx.bezierCurveTo(220, 156, 190, 198, 128, 272);
  ctx.closePath();
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#334155';
  ctx.stroke();

  // Inner dark bezel around the colored jewel
  ctx.beginPath();
  ctx.arc(128, 108, 60, 0, Math.PI * 2);
  ctx.fillStyle = dark;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#1e293b';
  ctx.stroke();

  // Vivid glossy colored center jewel
  const jewelGrad = ctx.createRadialGradient(110, 86, 6, 128, 108, 56);
  jewelGrad.addColorStop(0, '#ffffff88');
  jewelGrad.addColorStop(0.28, color);
  jewelGrad.addColorStop(1, dark);
  ctx.beginPath();
  ctx.arc(128, 108, 54, 0, Math.PI * 2);
  ctx.fillStyle = jewelGrad;
  ctx.fill();

  // Top-left glossy specular highlight
  ctx.beginPath();
  ctx.ellipse(106, 84, 20, 11, -Math.PI / 5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSelectionRingTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;
  const r = 104;

  // Alternating black & white poker-chip dashed ring
  const segments = 12;
  for (let i = 0; i < segments; i += 1) {
    const a0 = (i * Math.PI * 2) / segments;
    const a1 = ((i + 1) * Math.PI * 2) / segments;
    ctx.beginPath();
    ctx.arc(cx, cy, r, a0, a1);
    ctx.lineWidth = 22;
    ctx.strokeStyle = i % 2 === 0 ? '#111827' : '#ffffff';
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(cx, cy, r + 11, 0, Math.PI * 2);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#7f1d1d';
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createTrailTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  grad.addColorStop(0, 'rgba(224, 242, 254, 0.95)');
  grad.addColorStop(0.35, 'rgba(56, 189, 248, 0.7)');
  grad.addColorStop(0.75, 'rgba(56, 189, 248, 0.22)');
  grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const TRAIL_OFFSETS = [0.14, 0.28, 0.42, 0.56];
const trailGeometry = new THREE.PlaneGeometry(0.75, 0.75);
const trailTexture = createTrailTexture();
const trailMaterials = TRAIL_OFFSETS.map((_, idx) => new THREE.MeshBasicMaterial({
  map: trailTexture,
  transparent: true,
  opacity: 0.75 - idx * 0.16,
  depthWrite: false,
  toneMapped: false,
}));

function sampleHopPoint(points, endX, endZ, steps, t) {
  const clamped = Math.max(0, Math.min(steps - 0.0001, t));
  const i = Math.floor(clamped);
  const f = clamped - i;
  const a = points[i];
  const b = i === steps - 1 ? [endX, endZ] : points[i + 1];
  return [
    a[0] + (b[0] - a[0]) * f,
    SURFACE_Y + 0.16 + Math.sin(Math.PI * f) * 0.55,
    a[1] + (b[1] - a[1]) * f,
  ];
}

const pinMaterials = Object.fromEntries(
  Object.entries(PLAYERS).map(([id, p]) => [
    id,
    new THREE.MeshBasicMaterial({
      map: createPinTexture(p.color, p.dark),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  ]),
);

const ringMaterial = new THREE.MeshBasicMaterial({
  map: createSelectionRingTexture(),
  transparent: true,
  depthWrite: false,
  toneMapped: false,
});

const pinGeometry = new THREE.PlaneGeometry(1.0, 1.21);
const ringGeometry = new THREE.PlaneGeometry(1.18, 1.18);
const hitGeometry = new THREE.CylinderGeometry(0.58, 0.58, 1.3, 12);
const hitMaterial = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

function PlayerToken({ id, player, x, z, scale, anim, movable, celebrating, onSelect }) {
  const bottomPlayer = useGameStore((s) => s.bottomPlayer);
  const angle = BOARD_ANGLE[bottomPlayer] ?? 0;
  const root = useRef();
  const pawn = useRef();
  const ring = useRef();
  const trails = useRef([]);
  const run = useRef(null);
  const seen = useRef(anim?.id ?? null);
  const initial = useRef([x, SURFACE_Y, z]);

  useFrame(({ clock }, delta) => {
    const node = root.current;

    if (anim && seen.current !== anim.id) {
      seen.current = anim.id;
      const hit = anim.captured.find((c) => c.id === id);
      if (anim.tokenId === id) {
        const points = [[node.position.x, node.position.z], ...anim.cells.slice(1)];
        run.current = { type: 'hop', start: performance.now(), points };
      } else if (hit) {
        const points = [[node.position.x, node.position.z], ...hit.cells.slice(1)];
        run.current = { type: 'reverse', start: performance.now() + hit.delay, duration: hit.duration, points };
      }
    }

    let y = SURFACE_Y;
    const active = run.current;
    if (active?.type === 'hop') {
      const steps = active.points.length - 1;
      const t = (performance.now() - active.start) / HOP_MS;
      if (t >= steps) {
        run.current = null;
        pawn.current.scale.setScalar(1);
      } else {
        const i = Math.floor(t);
        const f = t - i;
        const a = active.points[i];
        const b = i === steps - 1 ? [x, z] : active.points[i + 1];
        node.position.x = a[0] + (b[0] - a[0]) * f;
        node.position.z = a[1] + (b[1] - a[1]) * f;
        const arc = Math.sin(Math.PI * f);
        y += arc * 0.75;
        pawn.current.scale.setScalar(1 + arc * 0.24);
        TRAIL_OFFSETS.forEach((offset, k) => {
          const m = trails.current[k];
          if (!m) return;
          const tp = t - offset;
          if (tp > 0 && tp < steps) {
            const [px, py, pz] = sampleHopPoint(active.points, x, z, steps, tp);
            m.visible = true;
            m.position.set(px - node.position.x, py - y, pz - node.position.z);
            m.scale.setScalar(1 - k * 0.18);
          } else {
            m.visible = false;
          }
        });
      }
    } else if (active?.type === 'reverse') {
      const f = (performance.now() - active.start) / active.duration;
      if (f >= 1) {
        run.current = null;
        pawn.current.rotation.set(0, 0, 0);
        pawn.current.scale.setScalar(1);
      } else if (f > 0) {
        const steps = active.points.length - 1;
        const stepProgress = f * steps;
        const i = Math.min(steps - 1, Math.floor(stepProgress));
        const localF = stepProgress - i;
        const a = active.points[i];
        const b = i === steps - 1 ? [x, z] : active.points[i + 1];
        node.position.x = a[0] + (b[0] - a[0]) * localF;
        node.position.z = a[1] + (b[1] - a[1]) * localF;
        y += Math.sin(Math.PI * localF) * 0.25;
      }
    }

    if (!run.current) {
      node.position.x = THREE.MathUtils.damp(node.position.x, x, 14, delta);
      node.position.z = THREE.MathUtils.damp(node.position.z, z, 14, delta);
      const pop = movable ? 1 + Math.abs(Math.sin(clock.elapsedTime * 4.5)) * 0.1 : 1;
      pawn.current.scale.setScalar(pop);
      if (movable) y += Math.abs(Math.sin(clock.elapsedTime * 4.5)) * 0.16;
      if (celebrating) y += Math.abs(Math.sin(clock.elapsedTime * 6 + x * 3 + z)) * 0.8;
    }

    if (run.current?.type !== 'hop') {
      for (const m of trails.current) if (m) m.visible = false;
    }

    node.position.y = y;
    node.scale.setScalar(THREE.MathUtils.damp(node.scale.x, scale, 10, delta));
    if (ring.current) {
      ring.current.position.y = SURFACE_Y + 0.14 - y;
      ring.current.rotation.z = -clock.elapsedTime * 2.2;
      ring.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 5) * 0.06);
    }
  });

  const select = (event) => {
    if (!movable) return;
    event.stopPropagation();
    onSelect(id);
  };

  return (
    <group ref={root} position={initial.current}>
      {TRAIL_OFFSETS.map((_, k) => (
        <mesh
          key={k}
          ref={(el) => { trails.current[k] = el; }}
          geometry={trailGeometry}
          material={trailMaterials[k]}
          rotation={[-Math.PI / 2, 0, 0]}
          visible={false}
          renderOrder={3}
        />
      ))}
      <group ref={pawn}>
        <group rotation={[0, -angle, 0]}>
          <mesh
            geometry={pinGeometry}
            material={pinMaterials[player]}
            position={[0, 0.28, -0.22]}
            rotation={[-Math.PI / 2, 0, 0]}
            renderOrder={4}
          />
        </group>
      </group>
      {movable && (
        <>
          <mesh
            ref={ring}
            geometry={ringGeometry}
            material={ringMaterial}
            position={[0, 0.14, 0.04]}
            rotation={[-Math.PI / 2, 0, 0]}
            renderOrder={3}
          />
          <mesh geometry={hitGeometry} material={hitMaterial} position={[0, 0.55, 0]} onPointerDown={select} />
        </>
      )}
    </group>
  );
}

export default memo(PlayerToken);
