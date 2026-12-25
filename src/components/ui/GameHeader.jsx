import { motion } from 'framer-motion';
import { ArrowLeft, Settings } from 'lucide-react';

const ROUND = 'pointer-events-auto absolute flex h-[102px] w-[102px] items-center justify-center rounded-full border-[6px] border-[#ffc52e] bg-gradient-to-b from-[#1f6fe8] via-[#0c46b4] to-[#062468] shadow-[0_7px_0_#8a5200,0_14px_22px_rgba(0,0,0,0.5),inset_0_4px_6px_rgba(255,255,255,0.4)]';

export default function GameHeader({ onBack, onSettings }) {
  return (
    <header className="pointer-events-none absolute inset-0 z-30">
      <motion.button type="button" whileTap={{ scale: 0.92 }} onClick={onBack} aria-label="Back"
        className={`${ROUND} left-[30px] top-[22px] text-[#ffd01f]`}>
        <ArrowLeft size={62} strokeWidth={4.8} />
      </motion.button>

      <motion.button type="button" whileHover={{ rotate: 30 }} whileTap={{ scale: 0.92 }} onClick={onSettings} aria-label="Settings"
        className={`${ROUND} left-[826px] top-[22px] text-white`}>
        <Settings size={60} strokeWidth={2.75} />
      </motion.button>
    </header>
  );
}
