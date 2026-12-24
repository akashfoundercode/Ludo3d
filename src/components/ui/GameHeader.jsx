import { motion } from 'framer-motion';
import { Settings, Undo2 } from 'lucide-react';

export default function GameHeader({ onBack, onSettings }) {
  return (
    <header className="relative flex h-14 shrink-0 items-center justify-center">
      <motion.button type="button" whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.9 }} onClick={onBack}
        aria-label="Back" className="gold-btn flex h-12 w-14 items-center justify-center rounded-2xl">
        <Undo2 size={28} strokeWidth={3.5} />
      </motion.button>
      <motion.button type="button" whileHover={{ rotate: 30 }} whileTap={{ scale: 0.9 }} onClick={onSettings}
        aria-label="Settings" className="gold-btn absolute right-3 flex h-11 w-11 items-center justify-center rounded-xl">
        <Settings size={22} />
      </motion.button>
    </header>
  );
}
