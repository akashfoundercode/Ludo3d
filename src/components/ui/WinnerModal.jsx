import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { seatLabel, useGameStore } from '../../store/gameStore.js';
import { PLAYER_IDS, PLAYERS } from '../../game/constants.js';

function Confetti() {
  const [pieces] = useState(() =>
    Array.from({ length: 60 }, (_, i) => ({
      left: Math.random() * 100,
      delay: Math.random() * 1.5,
      duration: 2.2 + Math.random() * 2,
      color: PLAYERS[PLAYER_IDS[i % 4]].color,
    })),
  );
  return pieces.map((p, i) => (
    <motion.span key={i} className="pointer-events-none absolute z-10 h-3 w-2"
      style={{ left: `${p.left}%`, background: p.color }}
      initial={{ top: '-5%', rotate: 0 }} animate={{ top: '105%', rotate: 720 }}
      transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }} />
  ));
}

export default function WinnerModal({ onLobby }) {
  const winner = useGameStore((s) => s.winner);
  const seats = useGameStore((s) => s.seats);

  return (
    <AnimatePresence>
      {winner && (
        <motion.div className="fixed inset-0 z-30 flex items-end justify-center overflow-hidden bg-black/40 pb-10"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <Confetti />
          <motion.div role="dialog" aria-label="Winner" initial={{ scale: 0.3, y: 80 }} animate={{ scale: 1, y: 0 }}
            transition={{ type: 'spring', delay: 0.6 }}
            className="relative mx-6 w-full max-w-xs rounded-3xl border-4 border-[#f2c94c] bg-[#173a86] p-6 text-center">
            <Trophy className="mx-auto text-[#ffd94a]" size={64} />
            <h2 className="mt-2 text-3xl font-black" style={{ color: PLAYERS[winner].color }}>
              {seatLabel(seats, winner) === 'You' ? 'You win!' : `${PLAYERS[winner].name} wins!`}
            </h2>
            <p className="mb-4 text-sm">All four tokens reached home.</p>
            <div className="flex flex-col gap-2">
              <button type="button" onClick={() => useGameStore.getState().newGame()}
                className="w-full rounded-xl bg-[#f2c94c] py-3 font-black text-[#173a86]">Play again</button>
              {onLobby && (
                <button type="button" onClick={onLobby}
                  className="w-full rounded-xl bg-white/15 py-2.5 font-bold text-white">Back to Lobby</button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
