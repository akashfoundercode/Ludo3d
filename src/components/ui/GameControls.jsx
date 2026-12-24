import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Maximize, Minimize, RotateCcw, Settings, Volume2, VolumeX } from 'lucide-react';
import { useGameStore } from '../../store/gameStore.js';
import { playSound } from '../../utils/sounds.js';

export default function GameControls({ onSettings, onRestart, onNotice, isFullscreen, onFullscreen }) {
  const [open, setOpen] = useState(false);
  const soundOn = useGameStore((s) => s.soundOn);
  const tokens = useGameStore((s) => s.tokens);

  const toggleSound = () => {
    useGameStore.getState().setOption('soundOn', !soundOn);
    if (!soundOn) setTimeout(() => playSound('click'), 30);
    onNotice(soundOn ? 'Sound off' : 'Sound on');
  };

  const players = [...new Set(tokens.map((t) => t.player))];
  const button = 'gold-btn flex h-12 w-12 shrink-0 items-center justify-center rounded-xl';

  return (
    <footer className="relative flex h-16 shrink-0 items-end justify-between gap-2 px-3 pb-2">
      <motion.button type="button" whileTap={{ scale: 0.9 }} onClick={toggleSound}
        aria-label={soundOn ? 'Mute sound' : 'Turn sound on'} className={button}>
        {soundOn ? <Volume2 /> : <VolumeX />}
      </motion.button>

      <div className="flex min-w-0 flex-1 flex-col items-center self-stretch justify-end">
        <button type="button" onClick={() => setOpen(!open)} aria-label={open ? 'Close game menu' : 'Open game menu'}
          aria-expanded={open} className="-mb-2 flex h-8 w-28 items-center justify-center rounded-t-xl bg-white text-slate-600">
          {open ? <ChevronDown /> : <ChevronUp />}
        </button>
      </div>

      <motion.button type="button" whileTap={{ scale: 0.9 }} onClick={onFullscreen}
        aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} className={button}>
        {isFullscreen ? <Minimize /> : <Maximize />}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
            className="absolute inset-x-3 bottom-[68px] z-20 rounded-2xl bg-white p-3 text-slate-800 shadow-2xl">
            <ul className="mb-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
              {players.map((p) => (
                <li key={p} className="flex justify-between capitalize">
                  <span>{p}</span>
                  <b>{tokens.filter((t) => t.player === p && t.isFinished).length}/4 home</b>
                </li>
              ))}
            </ul>
            <div className="flex gap-2">
              <button type="button" onClick={() => { setOpen(false); onSettings(); }}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-100 py-3 font-bold">
                <Settings size={18} /> Settings
              </button>
              <button type="button" onClick={() => { setOpen(false); onRestart(); }}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-bold text-white">
                <RotateCcw size={18} /> New game
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  );
}
