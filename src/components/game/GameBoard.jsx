import { memo, useCallback, useMemo } from 'react';
import PlayerToken from './PlayerToken.jsx';
import { HOME_LANES, TRACK } from '../../game/boardPath.js';
import { BOARD_ANGLE, PHASE, SEAT_TYPES } from '../../game/constants.js';
import { useGameStore, seatLabel } from '../../store/gameStore.js';
import { cellToWorld, getTokenLayout, HOME_CENTERS, yardSlot } from '../../utils/coordinates.js';

export const BOARD_W = 928;
export const BOARD_H = 905;

// Pixel position of every grid line, measured from the reference design.
const span = (from, to, n) => Array.from({ length: n }, (_, i) => from + ((to - from) * i) / n);
const COLS = [...span(0, 372, 6), ...span(372, 556, 3), ...span(556, 928, 6), 928];
const ROWS = [...span(0, 353, 6), ...span(353, 535, 3), ...span(535, 905, 6), 905];

function lerpAxis(lines, value) {
  const u = Math.max(0, Math.min(15, value + 7.5));
  const i = Math.min(14, Math.floor(u));
  return lines[i] + (lines[i + 1] - lines[i]) * (u - i);
}

// World coordinates (board centre = 0,0) to board pixels.
export const worldToPx = (x, z) => [lerpAxis(COLS, x), lerpAxis(ROWS, z)];

export function rotatePoint([x, z], angle) {
  if (!angle) return [x, z];
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [x * c + z * s, -x * s + z * c];
}

const PALETTE = {
  red: { light: '#ff5a5f', main: '#ee1c25', dark: '#a9070f', lane: '#f0232b' },
  green: { light: '#4fd83c', main: '#22a81f', dark: '#0f6f12', lane: '#22a81f' },
  blue: { light: '#46b6ff', main: '#0a8cff', dark: '#0456c4', lane: '#1593ff' },
  yellow: { light: '#ffe45a', main: '#ffc800', dark: '#d18f00', lane: '#ffcc08' },
};

// Screen quadrants in clockwise order, with their home rectangles and inner panels.
const QUADRANTS = [
  { key: 'tl', sx: -1, sz: -1, home: [2, 2, 369, 350], panel: [52, 48, 266, 256] },
  { key: 'tr', sx: 1, sz: -1, home: [557, 2, 369, 350], panel: [614, 50, 264, 250] },
  { key: 'br', sx: 1, sz: 1, home: [557, 536, 369, 366], panel: [610, 585, 269, 259] },
  { key: 'bl', sx: -1, sz: 1, home: [2, 536, 369, 366], panel: [52, 586, 264, 251] },
];

// Which colour ends up in each screen quadrant for the current board rotation.
function quadrantOwners(angle) {
  const owners = {};
  for (const [player, center] of Object.entries(HOME_CENTERS)) {
    const [x, z] = rotatePoint(center, angle);
    const q = QUADRANTS.find((item) => item.sx === Math.sign(x) && item.sz === Math.sign(z));
    owners[q.key] = player;
  }
  return owners;
}

function Cell({ c, r, color }) {
  const x = COLS[c];
  const y = ROWS[r];
  const w = COLS[c + 1] - x;
  const h = ROWS[r + 1] - y;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={color ? PALETTE[color].lane : 'url(#tile)'} stroke="#7d86a8" strokeWidth="2" />
      {color && <rect x={x} y={y} width={w} height={h} fill="url(#tileShine)" />}
      <path d={`M${x + 2},${y + h - 3} V${y + 2} H${x + w - 3}`} fill="none" stroke="#fff" strokeOpacity={color ? 0.45 : 0.9} strokeWidth="2.5" />
    </g>
  );
}

function Star({ c, r }) {
  const x = (COLS[c] + COLS[c + 1]) / 2;
  const y = (ROWS[r] + ROWS[r + 1]) / 2;
  const points = '0,-22 6.5,-8 21.5,-6.5 10.5,4 13.5,19 0,11.5 -13.5,19 -10.5,4 -21.5,-6.5 -6.5,-8';
  return (
    <g transform={`translate(${x},${y})`}>
      <polygon points={points} fill="#4a5578" opacity="0.3" transform="translate(0,3)" />
      <polygon points={points} fill="url(#starFill)" stroke="#1d2340" strokeWidth="2.5" strokeLinejoin="round" />
    </g>
  );
}

function Arrow({ c, r, color, rotate }) {
  const x = (COLS[c] + COLS[c + 1]) / 2;
  const y = (ROWS[r] + ROWS[r + 1]) / 2;
  return (
    <path
      transform={`translate(${x},${y}) rotate(${rotate})`}
      d="M-20,-5 L1,-5 L1,-17 L21,0 L1,17 L1,5 L-20,5 Z"
      fill={PALETTE[color].main}
      stroke={PALETTE[color].dark}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  );
}

const range = (n) => Array.from({ length: n }, (_, i) => i);

function BoardArt({ owners }) {
  const { tl, tr, br, bl } = owners;
  const cx = 464;
  const cy = 444;
  const triangles = [
    [tr, `372,353 556,353 ${cx},${cy}`],
    [br, `556,353 556,535 ${cx},${cy}`],
    [bl, `556,535 372,535 ${cx},${cy}`],
    [tl, `372,535 372,353 ${cx},${cy}`],
  ];

  return (
    <svg viewBox={`0 0 ${BOARD_W} ${BOARD_H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        {Object.entries(PALETTE).map(([name, p]) => (
          <linearGradient key={name} id={`home-${name}`} x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0" stopColor={p.light} />
            <stop offset="0.28" stopColor={p.main} />
            <stop offset="1" stopColor={p.main} />
          </linearGradient>
        ))}
        <linearGradient id="tile" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e9edf8" />
        </linearGradient>
        <linearGradient id="tileShine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="starFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e4e8f4" />
        </linearGradient>
        <filter id="panelShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodOpacity="0.35" />
        </filter>
      </defs>

      <rect width={BOARD_W} height={BOARD_H} fill="#fbfcff" />

      {QUADRANTS.map(({ key, home, panel }) => {
        const p = PALETTE[owners[key]];
        const [hx, hy, hw, hh] = home;
        const [px, py, pw, ph] = panel;
        return (
          <g key={key}>
            <rect x={hx} y={hy} width={hw} height={hh} rx="24" fill={p.dark} />
            <rect x={hx} y={hy} width={hw} height={hh - 10} rx="24" fill={`url(#home-${owners[key]})`} />
            <rect x={hx + 6} y={hy + 5} width={hw - 12} height={hh - 22} rx="20" fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="3" />
            <rect x={px} y={py} width={pw} height={ph} rx="28" fill="#fdfdff" stroke={p.dark} strokeWidth="5" filter="url(#panelShadow)" />
            <rect x={px + 7} y={py + 7} width={pw - 14} height={ph - 14} rx="22" fill="none" stroke="#fff" strokeWidth="4" />
          </g>
        );
      })}

      {/* Empty yard sockets (pawns sit on top of them) */}
      {Object.keys(HOME_CENTERS).flatMap((player) =>
        range(4).map((slot) => {
          const world = yardSlot(player, slot);
          const q = QUADRANTS.find((item) => owners[item.key] === player);
          const [cxw, czw] = HOME_CENTERS[player];
          // Sockets form the same square after rotation, so offsets can stay unrotated.
          const [x, y] = worldToPx(q.sx * Math.abs(cxw) + world[0] - cxw, q.sz * Math.abs(czw) + world[1] - czw);
          return (
            <g key={`${player}-${slot}`}>
              <circle cx={x} cy={y + 3} r="36" fill="#000" opacity="0.14" />
              <circle cx={x} cy={y} r="34" fill={PALETTE[player].main} stroke={PALETTE[player].dark} strokeWidth="3" />
              <circle cx={x} cy={y} r="25" fill="#000" opacity="0.1" />
            </g>
          );
        }),
      )}

      {/* Top arm */}
      {range(6).map((r) => range(3).map((c) => (
        <Cell key={`t${r}${c}`} c={6 + c} r={r} color={(c === 1 && r >= 1) || (c === 2 && r === 1) ? tr : null} />
      )))}
      {/* Bottom arm */}
      {range(6).map((r) => range(3).map((c) => (
        <Cell key={`b${r}${c}`} c={6 + c} r={9 + r} color={(c === 1 && r <= 4) || (c === 0 && r === 4) ? bl : null} />
      )))}
      {/* Left arm */}
      {range(3).map((r) => range(6).map((c) => (
        <Cell key={`l${r}${c}`} c={c} r={6 + r} color={(r === 1 && c >= 1) || (r === 0 && c === 1) ? tl : null} />
      )))}
      {/* Right arm */}
      {range(3).map((r) => range(6).map((c) => (
        <Cell key={`r${r}${c}`} c={9 + c} r={6 + r} color={(r === 1 && c <= 4) || (r === 2 && c === 4) ? br : null} />
      )))}

      <Arrow c={7} r={0} color={tr} rotate={90} />
      <Arrow c={7} r={14} color={bl} rotate={-90} />
      <Arrow c={0} r={7} color={tl} rotate={0} />
      <Arrow c={14} r={7} color={br} rotate={180} />
      <Star c={6} r={2} />
      <Star c={12} r={6} />
      <Star c={8} r={12} />
      <Star c={2} r={8} />

      {/* Centre home: four bevelled triangles */}
      {triangles.map(([color, points]) => (
        <g key={color}>
          <polygon points={points} fill={`url(#home-${color})`} stroke={PALETTE[color].dark} strokeWidth="5" strokeLinejoin="round" />
        </g>
      ))}
      <path d="M374,355 L554,533 M554,355 L374,533" stroke="#fff" strokeOpacity="0.55" strokeWidth="3" />
      <rect x="372" y="353" width="184" height="182" fill="none" stroke="#3b4470" strokeWidth="3" />
    </svg>
  );
}

const MemoArt = memo(BoardArt);

function NameTab({ quadrant, color, label }) {
  const top = quadrant.sz < 0;
  const p = PALETTE[color];
  const left = quadrant.sx < 0 ? 92 : 650;
  return (
    <div
      className="label-outline pointer-events-none absolute z-20 flex h-[52px] w-[190px] items-center justify-center rounded-[16px] border-[3px] text-[34px] font-black text-white shadow-[0_6px_12px_rgba(0,0,0,0.4),inset_0_3px_4px_rgba(255,255,255,0.3)]"
      style={{
        left,
        top: top ? -8 : 841,
        borderColor: p.light,
        background: color === 'blue' ? 'linear-gradient(#1b4fb8,#0b2468)' : `linear-gradient(${p.main},${p.dark})`,
      }}
    >
      {label}
    </div>
  );
}

function NumberOverlay({ angle }) {
  const cells = [
    ...TRACK.map((cell, i) => ({ cell, text: i + 1, key: `n${i}` })),
    ...Object.entries(HOME_LANES).flatMap(([p, lane]) =>
      lane.map((cell, i) => ({ cell, text: `${p[0].toUpperCase()}${i + 1}`, key: `${p}${i}` }))),
  ];
  return (
    <svg viewBox={`0 0 ${BOARD_W} ${BOARD_H}`} className="pointer-events-none absolute inset-0 z-10 h-full w-full">
      {cells.map(({ cell, text, key }) => {
        const [x, y] = worldToPx(...rotatePoint(cellToWorld(cell), angle));
        return (
          <text key={key} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="19" fontWeight="800" fill="#111" stroke="#fff" strokeWidth="3" paintOrder="stroke">
            {text}
          </text>
        );
      })}
    </svg>
  );
}

function GameBoard({ showNumbers = false }) {
  const tokens = useGameStore((s) => s.tokens);
  const seats = useGameStore((s) => s.seats);
  const gameId = useGameStore((s) => s.gameId);
  const anim = useGameStore((s) => s.anim);
  const validMoves = useGameStore((s) => s.validMoves);
  const winner = useGameStore((s) => s.winner);
  const bottomPlayer = useGameStore((s) => s.bottomPlayer);
  const isHumanChoosing = useGameStore(
    (s) => s.phase === PHASE.CHOOSING && s.seats[s.current] === SEAT_TYPES.HUMAN && !s.paused,
  );

  const angle = BOARD_ANGLE[bottomPlayer] ?? 0;
  const owners = useMemo(() => quadrantOwners(angle), [angle]);
  const layout = useMemo(() => getTokenLayout(tokens), [tokens]);
  const select = useCallback((id) => useGameStore.getState().moveToken(id), []);

  return (
    <div className="relative h-full w-full select-none">
      {/* Raised 3D frame */}
      <div className="absolute inset-0 overflow-hidden rounded-[30px] shadow-[0_0_0_7px_#ffc92e,0_0_0_10px_#8a5200,0_20px_0_6px_#0a1f5c,0_38px_46px_rgba(0,0,0,0.65)]">
        <MemoArt owners={owners} />
        <div className="pointer-events-none absolute inset-0 rounded-[30px] shadow-[inset_0_4px_3px_rgba(255,255,255,0.55),inset_0_-6px_6px_rgba(0,0,0,0.28),inset_0_0_0_2px_rgba(10,20,70,0.45)]" />
      </div>

      {showNumbers && <NumberOverlay angle={angle} />}

      {QUADRANTS.map((q) => {
        const color = owners[q.key];
        if (seats[color] === SEAT_TYPES.OFF) return null;
        return <NameTab key={q.key} quadrant={q} color={color} label={seatLabel(seats, color)} />;
      })}

      <div className="pointer-events-none absolute inset-0 z-30">
        {tokens.map((token) => {
          const pos = layout[token.id];
          if (!pos) return null;
          const [rx, rz] = rotatePoint([pos.x, pos.z], angle);
          return (
            <PlayerToken
              key={`${gameId}-${token.id}`}
              id={token.id}
              player={token.player}
              x={rx}
              z={rz}
              scale={pos.scale}
              anim={anim}
              angle={angle}
              toPx={worldToPx}
              movable={isHumanChoosing && validMoves.includes(token.id)}
              celebrating={winner === token.player}
              onSelect={select}
            />
          );
        })}
      </div>
    </div>
  );
}

export default memo(GameBoard);
