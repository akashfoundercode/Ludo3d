import { motion } from 'framer-motion';

const DOTS = [
  { color: '#ef4444', delay: 0 },
  { color: '#22c55e', delay: 0.15 },
  { color: '#eab308', delay: 0.3 },
  { color: '#3b82f6', delay: 0.45 },
];

export default function GameLoader({ progress = 0, label = 'Loading...' }) {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      role="status"
      aria-live="polite"
      aria-label={`Loading game ${clamped}%`}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_35%,#1d4ed8,#091945_72%,#040b24)] px-8 text-white"
    >
      {/* Animated 4-color Ludo emblem */}
      <div className="relative mb-6 flex h-24 w-24 items-center justify-center rounded-3xl border-[3px] border-[#f2c94c] bg-gradient-to-b from-[#2563eb] to-[#0f2962] shadow-[0_12px_35px_rgba(0,0,0,0.65),0_0_24px_rgba(242,201,76,0.4)]">
        <div className="grid grid-cols-2 gap-2.5">
          {DOTS.map((dot, idx) => (
            <motion.span
              key={idx}
              className="h-6 w-6 rounded-full border-2 border-white/80 shadow-inner"
              style={{ backgroundColor: dot.color }}
              animate={{
                scale: [1, 1.25, 1],
                y: [0, -4, 0],
              }}
              transition={{
                duration: 0.9,
                delay: dot.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>
      </div>

      <h1 className="label-outline mb-1 text-3xl font-black italic tracking-wider text-[#ffd94a]">
        3D LUDO
      </h1>
      <p className="mb-6 text-xs font-bold uppercase tracking-[0.2em] text-sky-200/85">
        {label}
      </p>

      {/* Glossy gold progress bar */}
      <div className="w-full max-w-[280px] rounded-full border-2 border-[#f2c94c] bg-[#061336] p-1 shadow-[0_4px_18px_rgba(0,0,0,0.6),inset_0_2px_6px_rgba(0,0,0,0.75)]">
        <div className="relative h-4 w-full overflow-hidden rounded-full bg-[#0c2159]">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#f59e0b] via-[#fde047] to-[#f59e0b] shadow-[0_0_12px_rgba(253,224,71,0.7)]"
            initial={{ width: 0 }}
            animate={{ width: `${clamped}%` }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          />
        </div>
      </div>

      <span className="label-outline mt-2.5 text-sm font-black tracking-wide text-[#ffe27a]">
        {clamped}%
      </span>
    </motion.div>
  );
}
