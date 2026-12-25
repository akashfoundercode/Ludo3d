import { memo, useEffect, useId, useRef, useState } from 'react';
import { HOP_MS } from '../../game/constants.js';

const TOKEN_COLORS = {
  red: { light: '#ff8a8a', main: '#ee1c25', dark: '#8d0209' },
  green: { light: '#8af07a', main: '#1fa31d', dark: '#06540b' },
  blue: { light: '#8fd3ff', main: '#0a7df0', dark: '#03408f' },
  yellow: { light: '#fff3a0', main: '#ffc400', dark: '#b37400' },
};

function rotatePoint([x, z], angle) {
  if (!angle) return [x, z];
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [x * c + z * s, -x * s + z * c];
}

// Glossy 3D pin token. Its tip, the centre of the base disc, is at (36, 80) in the 72 x 100 box.
export function PawnSvg({ player = 'blue', movable = false, className = 'h-[100px] w-[72px]' }) {
  const { light, main, dark } = TOKEN_COLORS[player];
  const id = useId().replace(/:/g, '');
  const jewel = `jewel${id}`;
  const shell = `shell${id}`;

  return (
    <svg viewBox="0 0 72 100" className={`overflow-visible ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id={jewel} cx="36%" cy="30%" r="75%">
          <stop offset="0" stopColor={light} />
          <stop offset="0.45" stopColor={main} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
        <radialGradient id={shell} cx="34%" cy="24%" r="85%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#eef0f8" />
          <stop offset="1" stopColor="#9aa3bd" />
        </radialGradient>
      </defs>

      {/* Base disc under the pin */}
      <ellipse cx="38" cy="85" rx="35" ry="17" fill="#000" opacity="0.26" />
      <ellipse cx="36" cy="82" rx="33" ry="17" fill={dark} />
      <ellipse cx="36" cy="79" rx="33" ry="17" fill={main} stroke={dark} strokeWidth="2" />
      <ellipse cx="36" cy="79" rx="22" ry="11" fill="#a3101c" />
      <ellipse cx="36" cy="79" rx="14" ry="7" fill={dark} />
      {movable && (
        <g transform="translate(36, 80) scale(1, 0.54)">
          {/* High-contrast dark backing ring so it stays visible on white & colored cells */}
          <circle cx="0" cy="0" r="37" fill="none" stroke="#111827" strokeWidth="10" opacity="0.85" />
          {/* Rotating bright gold + cyan dashed ring locked to the token's base center */}
          <g className="animate-spin" style={{ transformOrigin: '0px 0px', animationDuration: '1.5s' }}>
            <circle
              cx="0"
              cy="0"
              r="37"
              fill="none"
              stroke="#FFD700"
              strokeWidth="6.5"
              strokeDasharray="18 16"
              strokeLinecap="round"
            />
            <circle
              cx="0"
              cy="0"
              r="37"
              fill="none"
              stroke="#00E5FF"
              strokeWidth="6.5"
              strokeDasharray="8 26"
              strokeDashoffset="17"
              strokeLinecap="round"
            />
          </g>
        </g>
      )}

      {/* White pin with a coloured jewel */}
      <path d="M36,81 C25,66 8,50 8,30 A28,28 0 1,1 64,30 C64,50 47,66 36,81 Z" fill={`url(#${shell})`} stroke="#4a5370" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="36" cy="30" r="19" fill="#c3c9dc" />
      <circle cx="36" cy="31" r="17.5" fill={`url(#${jewel})`} stroke={dark} strokeWidth="1.5" />
      <ellipse cx="29" cy="23" rx="7" ry="4" transform="rotate(-35 29 23)" fill="#fff" opacity="0.8" />
      <path d="M15,26 C17,14 25,8 33,7" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function PlayerToken({ id, player, x, z, scale = 1, anim, angle, toPx, movable, celebrating, onSelect }) {

  const [pos, setPos] = useState(() => ({ x, z, hopY: 0 }));
  const posRef = useRef(pos);
  posRef.current = pos;

  useEffect(() => {
    if (!anim) {
      setPos({ x, z, hopY: 0 });
      return undefined;
    }

    const isMover = anim.tokenId === id && anim.cells?.length > 1;
    const capturedHit = anim.captured?.find((c) => c.id === id);

    if (!isMover && !capturedHit) {
      setPos({ x, z, hopY: 0 });
      return undefined;
    }

    const start = performance.now();
    let rafId = 0;

    const tick = (now) => {
      // The first frame's timestamp can be slightly earlier than `start`.
      const elapsed = Math.max(0, now - start);

      if (isMover) {
        const steps = anim.cells.length - 1;
        const totalMs = steps * HOP_MS;
        if (elapsed >= totalMs) {
          setPos({ x, z, hopY: 0 });
          return;
        }
        const t = elapsed / HOP_MS;
        const i = Math.min(steps - 1, Math.floor(t));
        const f = t - i;
        const [ax, az] = rotatePoint(anim.cells[i], angle);
        const [bx, bz] = i === steps - 1 ? [x, z] : rotatePoint(anim.cells[i + 1], angle);
        setPos({
          x: ax + (bx - ax) * f,
          z: az + (bz - az) * f,
          hopY: Math.sin(Math.PI * f) * 24,
        });
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (capturedHit) {
        const afterDelay = elapsed - (capturedHit.delay ?? 0);
        if (afterDelay < 0) {
          rafId = requestAnimationFrame(tick);
          return;
        }
        const steps = Math.max(1, capturedHit.cells.length - 1);
        const totalMs = Math.max(1, capturedHit.duration);
        if (afterDelay >= totalMs) {
          setPos({ x, z, hopY: 0 });
          return;
        }
        const t = (afterDelay / totalMs) * steps;
        const i = Math.min(steps - 1, Math.floor(t));
        const f = t - i;
        const [ax, az] = rotatePoint(capturedHit.cells[i], angle);
        const [bx, bz] = i === steps - 1 ? [x, z] : rotatePoint(capturedHit.cells[i + 1], angle);
        setPos({
          x: ax + (bx - ax) * f,
          z: az + (bz - az) * f,
          hopY: Math.sin(Math.PI * f) * 14,
        });
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [anim, angle, id, x, z]);

  const [leftPx, baseY] = toPx(pos.x, pos.z);
  const topPx = baseY - pos.hopY;
  const pawnScale = Math.max(0.55, Math.min(1.06, scale * 0.72));

  return (
    <button
      type="button"
      onClick={() => movable && onSelect?.(id)}
      disabled={!movable}
      aria-label={`${player} token`}
      style={{
        left: `${leftPx}px`,
        top: `${topPx}px`,
        // (36, 80) of the 72 x 100 pawn is pinned to the square.
        transformOrigin: '50% 80%',
        transform: `translate(-50%, -80%) scale(${pawnScale})`,
        zIndex: pos.hopY > 1 ? 90 : movable ? 80 : Math.round(30 + pos.z + 8),
      }}
      className={`absolute h-[100px] w-[72px] focus:outline-none ${
        movable ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'
      } ${celebrating ? 'animate-pulse' : ''}`}
    >
      <span className="block">
        <PawnSvg player={player} movable={movable} />
      </span>
    </button>
  );
}

export default memo(PlayerToken);
