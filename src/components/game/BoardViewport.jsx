import { AnimatePresence, motion } from 'framer-motion';
import GameBoard from './GameBoard.jsx';

// Board positioned at exact stage coordinates: x 14-942 (w=928), y 378-1283 (h=905)
export default function BoardViewport({ homeBurst, showNumbers }) {
  return (
    <div className="absolute left-[14px] top-[378px] z-20 h-[905px] w-[928px]">
      <GameBoard showNumbers={showNumbers} />
      <AnimatePresence>
        {homeBurst && (
          <motion.div
            key={homeBurst.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center overflow-hidden"
          >
            {Array.from({ length: 14 }, (_, i) => {
              const a = (i * Math.PI * 2) / 14;
              const dist = 75 + (i % 3) * 28;
              return (
                <motion.span
                  key={i}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                  animate={{
                    x: Math.cos(a) * dist,
                    y: Math.sin(a) * dist,
                    scale: [0, 1.3, 0.3],
                    opacity: [1, 1, 0],
                  }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                  className="absolute h-4 w-4 rounded-full shadow"
                  style={{ background: i % 2 === 0 ? '#ffc800' : homeBurst.color }}
                />
              );
            })}
            <motion.div
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: [0.4, 1.15, 1], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.1 }}
              className="label-outline rounded-full border-4 border-[#f5b738] bg-[#0d2a6b]/95 px-6 py-2 text-2xl font-black text-[#ffc800] shadow-xl"
            >
              HOME! ✨
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
