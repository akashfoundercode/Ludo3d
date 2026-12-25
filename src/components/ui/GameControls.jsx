import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useGameStore } from '../../store/gameStore.js';
import { SEAT_TYPES } from '../../game/constants.js';

// Change these lists to add your own emojis or quick messages.
export const EMOJIS = ['😂', '😎', '😡', '😭', '🔥', '👏', '👍', '🎉', '😱', '🤝', '😜', '❤️'];
export const MESSAGES = [
  'Good luck! 🍀', 'Nice move! 👏', 'Jaldi chalo! ⏳', 'Oh no! 😅',
  'Maza aa gaya! 🔥', 'Ab meri baari 😎', 'Well played! 🤝', 'Phir se khelein? 🔁',
];

function ChatIcon() {
  return (
    <svg viewBox="0 0 64 56" className="h-[54px]" aria-hidden="true">
      <path d="M32 4 C15 4 4 14 4 26 C4 33 8 39 14 43 L10 54 L24 47 C27 48 29 48 32 48 C49 48 60 38 60 26 C60 14 49 4 32 4 Z" fill="#fff" />
      {[19, 32, 45].map((x) => <circle key={x} cx={x} cy="26" r="4.5" fill="#1a56c4" />)}
    </svg>
  );
}

function EmojiIcon() {
  return (
    <svg viewBox="0 0 56 56" className="h-[54px]" aria-hidden="true">
      <circle cx="28" cy="28" r="25" fill="#ffc92e" stroke="#e39a00" strokeWidth="3" />
      <ellipse cx="19" cy="21" rx="3.5" ry="5" fill="#5a3200" />
      <ellipse cx="37" cy="21" rx="3.5" ry="5" fill="#5a3200" />
      <path d="M14 33 Q28 52 42 33 Z" fill="#7a2e12" />
    </svg>
  );
}

function SoundIcon({ on }) {
  return (
    <svg viewBox="0 0 64 56" className="h-[54px]" aria-hidden="true">
      <path d="M6 18 H18 L34 5 V51 L18 38 H6 Z" fill="#fff" />
      <path d={on ? 'M42 18 Q50 28 42 38 M50 10 Q65 28 50 46' : 'M42 18 L60 38 M60 18 L42 38'} fill="none" stroke={on ? '#fff' : '#ff5a5f'} strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

const BUTTON = 'pointer-events-auto absolute flex flex-col items-center justify-center gap-1 rounded-[26px] border-[5px] bg-gradient-to-b from-[#1d6be6] via-[#0a48bd] to-[#06266e] shadow-[0_7px_0_#8a5200,0_14px_20px_rgba(0,0,0,0.45),inset_0_4px_6px_rgba(255,255,255,0.35)]';

function ActionButton({ x, y, label, active, onClick, children }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.92, y: 4 }}
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={`${BUTTON} h-[118px] w-[116px] ${active ? 'border-[#fff3a0] ring-4 ring-[#ffc800]/60' : 'border-[#ffc52e]'}`}
      style={{ left: x, top: y }}
    >
      {children}
      <span className="text-[24px] font-black leading-none text-white">{label}</span>
    </motion.button>
  );
}

export default function GameControls({ onReact }) {
  const [open, setOpen] = useState(null); // 'chat' | 'emoji' | null
  const soundOn = useGameStore((s) => s.soundOn);
  const seats = useGameStore((s) => s.seats);
  const bottomPlayer = useGameStore((s) => s.bottomPlayer);

  // With four players the bottom-right seat is taken, so the buttons move down.
  const order = ['red', 'green', 'yellow', 'blue'];
  const bottomRight = order[(order.indexOf(bottomPlayer) + 3) % 4];
  const free = seats[bottomRight] === SEAT_TYPES.OFF;
  const y = free ? 1312 : 1468;
  const xs = [564, 692, 820];

  const send = (text, emoji) => {
    onReact(text, emoji);
    setOpen(null);
  };
  const toggle = (name) => setOpen((v) => (v === name ? null : name));

  return (
    <div className="pointer-events-none absolute inset-0 z-[45]">
      {open && <div className="pointer-events-auto absolute inset-0" onClick={() => setOpen(null)} />}

      <AnimatePresence>
        {open && (
          <motion.div
            key={open}
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            role="dialog"
            aria-label={open === 'chat' ? 'Quick messages' : 'Emojis'}
            className="pointer-events-auto absolute right-[20px] w-[640px] rounded-[34px] border-[5px] border-[#f5b738] bg-gradient-to-b from-[#1a46a8] to-[#071650] p-6 shadow-[0_24px_40px_rgba(0,0,0,0.65),inset_0_3px_8px_rgba(255,255,255,0.3)]"
            style={{ bottom: 1645 - y + 24 }}
          >
            <h3 className="label-outline mb-4 text-center text-[34px] font-black text-[#ffd23f]">
              {open === 'chat' ? 'Quick Messages' : 'Emojis'}
            </h3>
            {open === 'chat' ? (
              <div className="grid grid-cols-2 gap-3">
                {MESSAGES.map((m) => (
                  <button key={m} type="button" onClick={() => send(m, false)}
                    className="rounded-[20px] border-[3px] border-[#5aa2ff] bg-gradient-to-b from-[#2472e6] to-[#1241a8] px-2 py-4 text-[28px] font-black text-white shadow-[0_5px_0_#061a55] active:translate-y-1">
                    {m}
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-3">
                {EMOJIS.map((e) => (
                  <button key={e} type="button" onClick={() => send(e, true)} aria-label={`Send ${e}`}
                    className="rounded-[22px] bg-white/10 py-3 text-[68px] leading-none active:scale-90">
                    {e}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <ActionButton x={xs[0]} y={y} label="Chat" active={open === 'chat'} onClick={() => toggle('chat')}><ChatIcon /></ActionButton>
      <ActionButton x={xs[1]} y={y} label="Emoji" active={open === 'emoji'} onClick={() => toggle('emoji')}><EmojiIcon /></ActionButton>
      <ActionButton x={xs[2]} y={y} label="Sound" onClick={() => useGameStore.getState().setOption('soundOn', !soundOn)}><SoundIcon on={soundOn} /></ActionButton>
    </div>
  );
}
