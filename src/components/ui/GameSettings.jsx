import { useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useGameStore } from '../../store/gameStore.js';
import { PLAYER_IDS, PLAYERS } from '../../game/constants.js';

const PRESETS = [
  { label: '2 players vs Bot', seats: { red: 'off', green: 'bot', yellow: 'off', blue: 'human' } },
  { label: '4 players', seats: { red: 'bot', green: 'bot', yellow: 'bot', blue: 'human' } },
];
const TYPES = [['human', 'Person'], ['bot', 'Bot'], ['off', 'Empty']];

function Toggle({ label, hint, option }) {
  const value = useGameStore((s) => s[option]);
  return (
    <label className="flex items-center justify-between gap-3 py-2">
      <span>
        <b className="text-white">{label}</b><br />
        <small className="text-blue-200/80">{hint}</small>
      </span>
      <input type="checkbox" checked={value} className="h-6 w-6 accent-[#ffd94a]"
        onChange={(e) => useGameStore.getState().setOption(option, e.target.checked)} />
    </label>
  );
}

export default function GameSettings({ onClose }) {
  const [seats, setSeats] = useState(() => useGameStore.getState().seats);
  const current = useGameStore((s) => s.seats);
  const changed = PLAYER_IDS.some((p) => seats[p] !== current[p]);
  const tooFew = PLAYER_IDS.filter((p) => seats[p] !== 'off').length < 2;

  const apply = () => {
    useGameStore.getState().newGame(seats);
    onClose();
  };

  return (
    <motion.div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <motion.div role="dialog" aria-label="Settings" initial={{ scale: 0.86, y: 18 }} animate={{ scale: 1, y: 0 }}
        className="max-h-full w-full max-w-[360px]">
        <div className="rounded-2xl bg-gradient-to-b from-[#fff6b3] via-[#f2c94c] to-[#a86d06] p-[7px] shadow-[0_18px_45px_rgba(0,0,0,0.9),0_0_30px_rgba(255,217,74,0.55),inset_0_2px_4px_rgba(255,255,255,0.95)]">
          <div className="max-h-[82dvh] overflow-y-auto rounded-[10px] border-2 border-[#6e4200]/70 bg-[radial-gradient(circle_at_50%_22%,#2159bd,#06163d)] p-5 text-white shadow-[inset_0_4px_20px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.25)]">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="label-outline text-2xl font-black italic tracking-wide text-[#ffd94a]">SETTINGS</h2>
              <button type="button" onClick={onClose} aria-label="Close settings" className="rounded-full border border-[#f2c94c]/60 bg-white/10 p-1.5 hover:bg-white/20"><X size={20} /></button>
            </div>

            <div className="mb-3 flex gap-2">
              {PRESETS.map((preset) => (
                <button type="button" key={preset.label} onClick={() => setSeats(preset.seats)}
                  className="flex-1 rounded-xl border border-[#f2c94c]/40 bg-white/10 py-2 text-xs font-bold text-white hover:bg-white/20">{preset.label}</button>
              ))}
            </div>

            {PLAYER_IDS.map((p) => (
              <div key={p} className="mb-2 flex items-center gap-2">
                <span className="h-4 w-4 shrink-0 rounded-full border border-white" style={{ background: PLAYERS[p].color }} />
                <span className="w-14 text-sm font-bold">{PLAYERS[p].name}</span>
                <div className="flex flex-1 overflow-hidden rounded-lg border border-[#f2c94c]/40 bg-black/25">
                  {TYPES.map(([type, text]) => (
                    <button type="button" key={type} aria-pressed={seats[p] === type} onClick={() => setSeats({ ...seats, [p]: type })}
                      className={`flex-1 py-1.5 text-xs font-bold ${seats[p] === type ? 'bg-[#ffd94a] text-[#132f6e]' : 'text-white/85'}`}>{text}</button>
                  ))}
                </div>
              </div>
            ))}

            <Toggle label="Sound" hint="Dice, moves and wins" option="soundOn" />
            <Toggle label="Music" hint="Lobby and game background music" option="musicOn" />
            <Toggle label="Auto-move" hint="Move when there is only one choice" option="autoMove" />
            <Toggle label="High quality 3D" hint="Turn off on slow phones" option="highQuality" />

            {tooFew && <p className="text-sm text-red-300">At least two seats must be playing.</p>}
          </div>
        </div>

        <div className="mt-4 flex justify-center">
          <button type="button" disabled={tooFew} onClick={changed ? apply : onClose}
            className="label-outline flex h-13 min-w-[180px] items-center justify-center rounded-2xl border-[4px] border-[#ffd94a] bg-gradient-to-b from-[#3f7be0] to-[#123175] px-8 text-xl font-black italic tracking-wider text-white shadow-[0_8px_20px_rgba(0,0,0,0.7),0_0_18px_rgba(255,217,74,0.55),inset_0_2px_4px_rgba(255,255,255,0.45)] disabled:opacity-40">
            {changed ? 'START GAME' : 'DONE'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
