import { memo, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import TurnIndicator from './TurnIndicator.jsx';
import { PIPS } from './Dice3D.jsx';
import { useDice } from '../../hooks/useDice.js';
import { seatLabel, useGameStore } from '../../store/gameStore.js';
import { PHASE, PLAYERS, SEAT_TYPES, TURN_TIMEOUT_MS } from '../../game/constants.js';

function Pin({ color }) {
  return (
    <svg width="38" height="48" viewBox="0 0 34 44" aria-hidden="true">
      <path d="M17 43 C8 30 2 24 2 16 a15 15 0 0 1 30 0 c0 8-6 14-15 27Z" fill="#f4f6fb" stroke="#56607a" strokeWidth="1.5" />
      <circle cx="17" cy="16" r="9" fill={color} stroke="#333" />
    </svg>
  );
}

function FlatDice({ value }) {
  return (
    <svg viewBox="-2 -2 4 4" className="h-[60px] w-[60px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
      <defs>
        <linearGradient id="flatDieGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#dcdcdc" />
          <stop offset="100%" stopColor="#9e9e9e" />
        </linearGradient>
      </defs>
      <rect x="-1.82" y="-1.82" width="3.64" height="3.64" rx="0.72" fill="url(#flatDieGrad)" stroke="#3b3b3b" strokeWidth="0.12" />
      {PIPS[value].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x * 0.95} cy={-y * 0.95} r="0.36" fill="#111111" />
      ))}
    </svg>
  );
}

const FRAME_PATH =
  'M2,11 L48,11 L48,9 Q48,2 55,2 L117,2 Q126,2 126,11 L126,67 Q126,76 117,76 L55,76 Q48,76 48,69 L48,67 L2,67 Z';

function SteppedFrame({ right, active, timerKey }) {
  const gradId = right ? 'panelGradR' : 'panelGradL';
  const pathRef = useRef(null);
  const [pathLen, setPathLen] = useState(380);

  useLayoutEffect(() => {
    if (pathRef.current) {
      setPathLen(Math.ceil(pathRef.current.getTotalLength()));
    }
  }, []);

  const showTimer = timerKey !== null;

  return (
    <svg
      viewBox="0 0 128 78"
      className={`pointer-events-none absolute inset-0 h-full w-full ${right ? '-scale-x-100' : ''}`}
      style={active ? { filter: 'drop-shadow(0 0 8px rgba(255, 228, 92, 0.8))' } : undefined}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0848be" />
          <stop offset="32%" stopColor="#2773d4" />
          <stop offset="44%" stopColor="#a9d3d6" />
          <stop offset="100%" stopColor="#b9dad2" />
        </linearGradient>
      </defs>
      <path
        ref={pathRef}
        d={FRAME_PATH}
        fill={`url(#${gradId})`}
        stroke={showTimer ? '#1e3a8a' : '#ffd426'}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {showTimer && (
        <motion.path
          key={timerKey}
          d={FRAME_PATH}
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={pathLen}
          initial={{ strokeDashoffset: 0, stroke: '#4ade80' }}
          animate={{
            strokeDashoffset: pathLen,
            stroke: ['#4ade80', '#facc15', '#f97316', '#ef4444'],
          }}
          transition={{
            strokeDashoffset: { duration: TURN_TIMEOUT_MS / 1000, ease: 'linear' },
            stroke: { duration: TURN_TIMEOUT_MS / 1000, times: [0, 0.55, 0.8, 1], ease: 'linear' },
          }}
        />
      )}
    </svg>
  );
}

// diceRef lets the screen place the shared 3D dice over this box.
function PlayerPanel({ player, diceRef, right: rightProp, laughing = false }) {
  const active = useGameStore((s) => s.current === player && s.phase !== PHASE.OVER);
  const phase = useGameStore((s) => s.phase);
  const paused = useGameStore((s) => s.paused);
  const turnKey = useGameStore((s) => s.turnKey);
  const rolling = phase === PHASE.ROLLING;
  const type = useGameStore((s) => s.seats[player]);
  const label = useGameStore((s) => seatLabel(s.seats, player));
  const value = useGameStore((s) => s.lastRolls[player]);
  const { canRoll, roll } = useDice(player);
  const { color, corner, name } = PLAYERS[player];
  const right = rightProp ?? corner.endsWith('right');
  const showTimer = active && !paused && type === SEAT_TYPES.HUMAN && (phase === PHASE.IDLE || phase === PHASE.CHOOSING);

  if (type === SEAT_TYPES.OFF) return <div />;

  return (
    <div className={`flex items-center gap-2 ${right ? 'flex-row-reverse' : ''}`}>
      <div className="flex flex-col items-center gap-0.5">
        <div className={`relative flex h-[86px] w-[144px] items-center ${right ? 'flex-row-reverse' : ''}`}>
          <SteppedFrame right={right} active={active} timerKey={showTimer ? turnKey : null} />
          <div className="relative z-10 flex h-[62px] w-[54px] items-center justify-center">
            <Pin color={color} />
          </div>
          <motion.button
            type="button"
            ref={diceRef}
            onClick={roll}
            disabled={!canRoll}
            aria-label={`${name} dice${canRoll ? ', tap to roll' : ''}`}
            whileTap={canRoll ? { scale: 0.92 } : undefined}
            className={`relative z-10 mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-lg border border-[#b68683] bg-gradient-to-b from-[#fcebe9] to-[#dfb5b2] shadow-[inset_0_1px_2px_rgba(255,255,255,0.8)] ${canRoll ? 'cursor-pointer' : ''}`}
          >
            {!(active && rolling) && <FlatDice value={value} />}
          </motion.button>
        </div>
        <span className="label-outline text-xs font-bold leading-none">
          {label === name ? name : `${label} · ${name}`}
        </span>
      </div>
      {active && <TurnIndicator pointLeft={!right} />}
      <AnimatePresence>
        {laughing && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.3, 1, 1.15, 1], rotate: [0, -12, 12, -8, 0], opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="pointer-events-none flex items-center justify-center rounded-2xl border-2 border-[#f2c94c] bg-[#0f2962]/90 px-2 py-1 shadow-lg"
          >
            <span className="text-3xl leading-none" role="img" aria-label="Laughing">😂</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default memo(PlayerPanel);
