import { memo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Dice3D from './Dice3D.jsx';
import { useDice } from '../../hooks/useDice.js';
import { useGameStore } from '../../store/gameStore.js';
import { PHASE, PLAYERS, SEAT_TYPES, TURN_TIMEOUT_MS } from '../../game/constants.js';

const COLORS = { red: '#ff3b43', green: '#2fd12a', blue: '#2aa2ff', yellow: '#ffc800' };

function Pin({ color }) {
  return (
    <svg viewBox="0 0 48 64" className="h-[68px] w-[52px] drop-shadow-[0_4px_4px_rgba(0,0,0,0.45)]" aria-hidden="true">
      <path d="M24 61 C12 45 4 34 4 23 A20 20 0 1 1 44 23 C44 34 36 45 24 61 Z" fill={color} />
      <circle cx="24" cy="23" r="9" fill="#0b2163" />
      <ellipse cx="15" cy="15" rx="5" ry="3" transform="rotate(-40 15 15)" fill="#fff" opacity="0.6" />
    </svg>
  );
}

const BOX = 'absolute flex items-center justify-center border-[5px] border-[#ffc52e] rounded-[26px]';

// Pin box, dice box and turn-arrow positions for each corner (from the reference).
const CORNERS = {
  'bottom-left': { pin: [44, 1320], dice: [168, 1308], arrow: [354, 1338], left: true },
  'top-left': { pin: [24, 208], dice: [134, 202], arrow: [320, 232], left: true },
  'top-right': { pin: [820, 208], dice: [674, 202], arrow: [606, 232], left: false },
  'bottom-right': { pin: [804, 1320], dice: [658, 1308], arrow: [590, 1338], left: false },
};

function PlayerPanel({ player, diceRef, corner, laughing, reaction }) {
  const active = useGameStore((s) => s.current === player && s.phase !== PHASE.OVER);
  const phase = useGameStore((s) => s.phase);
  const paused = useGameStore((s) => s.paused);
  const turnKey = useGameStore((s) => s.turnKey);
  const type = useGameStore((s) => s.seats[player]);
  const value = useGameStore((s) => s.lastRolls[player]);
  const { canRoll, roll } = useDice(player);

  if (type === SEAT_TYPES.OFF) return null;

  const showTimer = active && !paused && type === SEAT_TYPES.HUMAN && (phase === PHASE.IDLE || phase === PHASE.CHOOSING);
  const { pin, dice, arrow, left } = CORNERS[corner];
  const top = corner.startsWith('top');
  const bubble = reaction ?? (laughing ? { id: 'laugh', text: '😂', emoji: true } : null);

  return (
    <div className="pointer-events-none absolute inset-0 z-30">
      <div
        className={`${BOX} h-[120px] w-[132px] bg-gradient-to-b from-[#1d6be6] via-[#0a48bd] to-[#06266e] shadow-[0_10px_18px_rgba(0,0,0,0.5),inset_0_4px_6px_rgba(255,255,255,0.35)]`}
        style={{ left: pin[0], top: pin[1] }}
      >
        <Pin color={COLORS[player]} />
      </div>

      <div
        className={`${BOX} h-[132px] w-[150px] bg-gradient-to-b from-[#ffffff] to-[#dfe3f7] shadow-[0_10px_18px_rgba(0,0,0,0.5),inset_0_-6px_8px_rgba(120,120,180,0.35)] ${active ? 'ring-[6px] ring-[#fff3a0]/70' : ''}`}
        style={{ left: dice[0], top: dice[1] }}
      >
        <motion.button
          type="button"
          ref={diceRef}
          onClick={roll}
          disabled={!canRoll}
          aria-label={`${PLAYERS[player].name} dice${canRoll ? ', tap to roll' : ''}`}
          whileTap={canRoll ? { scale: 0.92 } : undefined}
          className={`pointer-events-auto flex h-full w-full items-center justify-center overflow-hidden rounded-[21px] focus:outline-none ${canRoll ? 'cursor-pointer' : ''}`}
        >
          <Dice3D value={value} rolling={active && phase === PHASE.ROLLING} size={130} />
        </motion.button>
        {showTimer && (
          <motion.div
            key={turnKey}
            initial={{ scaleX: 1 }}
            animate={{ scaleX: 0 }}
            transition={{ duration: TURN_TIMEOUT_MS / 1000, ease: 'linear' }}
            className="absolute -bottom-[18px] left-2 right-2 h-[8px] origin-left rounded-full bg-gradient-to-r from-[#2fd12a] via-[#ffc800] to-[#ff3b43]"
          />
        )}
      </div>

      {active && (
        <motion.svg
          viewBox="0 0 42 80"
          className="absolute h-[92px] w-[62px] drop-shadow-[0_5px_6px_rgba(0,0,0,0.5)]"
          preserveAspectRatio="none"
          style={{ left: arrow[0], top: arrow[1] }}
          animate={{ x: left ? [0, 10, 0] : [0, -10, 0] }}
          transition={{ duration: 0.8, repeat: Infinity }}
          aria-hidden="true"
        >
          <polygon points={left ? '40,4 4,40 40,76' : '2,4 38,40 2,76'} fill="#ffc92e" stroke="#c97f00" strokeWidth="4" strokeLinejoin="round" />
        </motion.svg>
      )}

      {/* Emoji / quick message bubble */}
      <AnimatePresence>
        {bubble && (
          <motion.div
            key={bubble.id}
            initial={{ scale: 0.3, opacity: 0, y: top ? -20 : 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.6, opacity: 0 }}
            className={`absolute z-50 whitespace-nowrap rounded-[30px] border-[4px] border-[#ffc52e] bg-white px-7 py-3 font-black text-[#0d2a6b] shadow-[0_10px_20px_rgba(0,0,0,0.45)] ${bubble.emoji ? 'text-[68px] leading-none' : 'text-[32px]'}`}
            style={{ top: top ? 342 : 1204, ...(left ? { left: 40 } : { right: 24 }) }}
          >
            {bubble.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default memo(PlayerPanel);
