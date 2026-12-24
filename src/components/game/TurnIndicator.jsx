// Bouncing gold arrow that points at the dice of the player to move.
import { motion } from 'framer-motion';

export default function TurnIndicator({ pointLeft }) {
  return (
    <motion.div
      aria-hidden="true"
      animate={{ x: pointLeft ? [0, 9, 0] : [0, -9, 0] }}
      transition={{ duration: 0.8, repeat: Infinity }}
    >
      <svg width="36" height="42" viewBox="0 0 36 42" style={{ transform: pointLeft ? 'none' : 'scaleX(-1)' }}>
        <defs>
          <linearGradient id="arrow-gold" x1="0" x2="1">
            <stop offset="0" stopColor="#f0581f" />
            <stop offset="1" stopColor="#ffe93b" />
          </linearGradient>
        </defs>
        <path d="M2 21 L20 3 V11 H34 V31 H20 V39 Z" fill="url(#arrow-gold)" stroke="#7a3b00" strokeWidth="2" />
      </svg>
    </motion.div>
  );
}
