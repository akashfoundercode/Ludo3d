import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Smartphone } from 'lucide-react';
import GameBoard from './components/game/GameBoard.jsx';
import Dice3D from './components/game/Dice3D.jsx';
import PlayerPanel from './components/game/PlayerPanel.jsx';
import GameHeader from './components/ui/GameHeader.jsx';
import GameControls from './components/ui/GameControls.jsx';
import GameSettings from './components/ui/GameSettings.jsx';
import GameLoader from './components/ui/GameLoader.jsx';
import LobbyScreen from './components/ui/LobbyScreen.jsx';
import WinnerModal from './components/ui/WinnerModal.jsx';
import { useGame } from './hooks/useGame.js';
import { useBot } from './hooks/useBot.js';
import { useSounds } from './hooks/useSounds.js';
import { seatLabel, useGameStore } from './store/gameStore.js';
import { preloadAllAssets } from './utils/preloadAssets.js';
import { playSound, startMusic } from './utils/sounds.js';
import { HOP_MS, PHASE, PLAYER_IDS, PLAYERS } from './game/constants.js';

// Finds where the current player's dice box is, so the 3D dice can sit on it.
function useDicePosition(screenRef, slots) {
  const current = useGameStore((s) => s.current);
  const phase = useGameStore((s) => s.phase);
  const [box, setBox] = useState(null);

  useLayoutEffect(() => {
    const measure = () => {
      const slot = slots.current[current];
      if (!slot || !screenRef.current) return setBox(null);
      const a = slot.getBoundingClientRect();
      const b = screenRef.current.getBoundingClientRect();
      return setBox({ left: a.left - b.left, top: a.top - b.top, width: a.width, height: a.height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(screenRef.current);
    return () => observer.disconnect();
  }, [current, screenRef, slots]);

  return phase === PHASE.ROLLING ? box : null;
}

export default function App() {
  useGame();
  useBot();
  useSounds();

  const screenRef = useRef(null);
  const slots = useRef({});
  const [screen, setScreen] = useState('lobby'); // 'lobby' | 'game'
  const [panel, setPanel] = useState(null); // 'settings' | 'leave' | null
  const [notice, setNotice] = useState('');
  const [laugh, setLaugh] = useState(null);
  const [homeBurst, setHomeBurst] = useState(null);
  const [isFullscreen, setFullscreen] = useState(false);
  const [appReady, setAppReady] = useState(false);
  const [boardReady, setBoardReady] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [loadLabel, setLoadLabel] = useState('Loading game...');
  const anim = useGameStore((s) => s.anim);
  const bottomPlayer = useGameStore((s) => s.bottomPlayer);
  const diceBox = useDicePosition(screenRef, slots);

  const idx = Math.max(0, PLAYER_IDS.indexOf(bottomPlayer));
  const bottomLeft = PLAYER_IDS[idx];
  const topLeft = PLAYER_IDS[(idx + 1) % 4];
  const topRight = PLAYER_IDS[(idx + 2) % 4];
  const bottomRight = PLAYER_IDS[(idx + 3) % 4];

  const slotRef = useCallback((player) => (node) => { slots.current[player] = node; }, []);

  // Pause bots while loading, in lobby, or while a dialog is open.
  useEffect(() => {
    const isLoading = !appReady || (screen === 'game' && !boardReady);
    useGameStore.getState().setOption('paused', isLoading || screen !== 'game' || panel !== null);
  }, [appReady, boardReady, screen, panel]);

  useEffect(() => {
    let cancelled = false;
    let doneTimer;
    preloadAllAssets((pct, label) => {
      if (cancelled) return;
      setLoadProgress(pct);
      setLoadLabel(label);
    }).then(() => {
      if (cancelled) return;
      doneTimer = setTimeout(() => setAppReady(true), 250);
    });
    return () => {
      cancelled = true;
      clearTimeout(doneTimer);
    };
  }, []);

  useEffect(() => {
    if (!anim?.finished) return undefined;
    const delay = Math.max(0, (anim.cells.length - 1) * HOP_MS);
    let hideTimer;
    const showTimer = setTimeout(() => {
      setHomeBurst({ id: anim.id, color: PLAYERS[anim.attacker]?.color || '#ffd94a' });
      hideTimer = setTimeout(() => setHomeBurst(null), 1300);
    }, delay);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [anim]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(''), 2500);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!anim?.finished) return undefined;
    const delay = Math.max(0, (anim.cells.length - 1) * HOP_MS);
    let hideTimer;
    const showTimer = setTimeout(() => {
      setHomeBurst({ id: anim.id, color: PLAYERS[anim.attacker]?.color || '#ffd94a' });
      hideTimer = setTimeout(() => setHomeBurst(null), 1300);
    }, delay);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [anim]);

  useEffect(() => {
    if (!anim?.captured?.length) return undefined;
    const delay = anim.captured[0].delay ?? 0;
    let hideTimer;
    const showTimer = setTimeout(() => {
      const { seats } = useGameStore.getState();
      setLaugh({ id: anim.id, player: anim.attacker, label: seatLabel(seats, anim.attacker) });
      hideTimer = setTimeout(() => setLaugh(null), 1600);
    }, delay);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [anim]);

  useEffect(() => {
    if (!anim?.finished) return undefined;
    const delay = Math.max(0, (anim.cells.length - 1) * HOP_MS);
    let hideTimer;
    const showTimer = setTimeout(() => {
      setHomeBurst({ id: anim.id, color: PLAYERS[anim.attacker]?.color || '#ffd94a' });
      hideTimer = setTimeout(() => setHomeBurst(null), 1300);
    }, delay);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [anim]);

  useEffect(() => {
    const change = () => setFullscreen(Boolean(document.fullscreenElement));
    const click = (e) => {
      startMusic();
      if (e.target.closest('button') && !e.target.closest('[aria-label*="dice"]')) playSound('click');
    };
    document.addEventListener('fullscreenchange', change);
    document.addEventListener('click', click);
    return () => {
      document.removeEventListener('fullscreenchange', change);
      document.removeEventListener('click', click);
    };
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setNotice('Fullscreen is not available here. On iPhone, use Share, then Add to Home Screen.');
    }
  };

  const restart = () => {
    useGameStore.getState().newGame();
    setPanel(null);
  };

  const startFromLobby = (seats, starter) => {
    useGameStore.getState().newGame(seats, starter);
    setPanel(null);
    setLoadProgress(65);
    setLoadLabel('Preparing 3D board...');
    setBoardReady(false);
    setScreen('game');
  };

  const handleBoardReady = useCallback(() => {
    setLoadProgress(100);
    setLoadLabel('Ready!');
    setTimeout(() => setBoardReady(true), 180);
  }, []);

  // Safety fallback in case WebGL context fails to start.
  useEffect(() => {
    if (boardReady) return undefined;
    const timer = setTimeout(() => setBoardReady(true), 4000);
    return () => clearTimeout(timer);
  }, [boardReady]);

  const goToLobby = () => {
    setPanel(null);
    setBoardReady(true);
    setScreen('lobby');
  };

  const showLoader = !appReady || (screen === 'game' && !boardReady);

  return (
    <main className="flex h-[100dvh] w-full justify-center bg-black">
      <div
        ref={screenRef}
        className="game-bg relative flex h-full w-full max-w-[540px] flex-col overflow-hidden pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
      >
        {screen === 'lobby' ? (
          <LobbyScreen
            onStartGame={startFromLobby}
            onSettings={() => setPanel('settings')}
            onNotice={setNotice}
            isFullscreen={isFullscreen}
            onFullscreen={toggleFullscreen}
          />
        ) : (
          <>
            <GameHeader onBack={() => setPanel('leave')} onSettings={() => setPanel('settings')} />

            <div className="flex min-h-0 flex-1 flex-col items-center justify-center" style={{ containerType: 'size' }}>
              <div className="flex w-full items-end justify-between px-2 pb-0.5">
                <PlayerPanel player={topLeft} right={false} diceRef={slotRef(topLeft)} />
                <PlayerPanel player={topRight} right={true} diceRef={slotRef(topRight)} />
              </div>
              {/* Square board: as wide as the mobile frame, but never taller than the space left */}
              <div className="relative aspect-square shrink-0" style={{ width: 'min(100cqw, calc(100cqh - 178px))' }}>
                <div className="absolute inset-x-0 -top-4 bottom-0">
                  <GameBoard onReady={handleBoardReady} />
                </div>
                <AnimatePresence>
                  {homeBurst && (
                    <motion.div
                      key={homeBurst.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden"
                    >
                      {Array.from({ length: 14 }, (_, i) => {
                        const a = (i * Math.PI * 2) / 14;
                        const dist = 48 + (i % 3) * 18;
                        return (
                          <motion.span
                            key={i}
                            initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                            animate={{
                              x: Math.cos(a) * dist,
                              y: Math.sin(a) * dist,
                              scale: [0, 1.2, 0.3],
                              opacity: [1, 1, 0],
                            }}
                            transition={{ duration: 0.9, ease: 'easeOut' }}
                            className="absolute h-2.5 w-2.5 rounded-full shadow"
                            style={{ background: i % 2 === 0 ? '#ffd94a' : homeBurst.color }}
                          />
                        );
                      })}
                      <motion.div
                        initial={{ scale: 0.4, opacity: 0 }}
                        animate={{ scale: [0.4, 1.15, 1], opacity: [0, 1, 1, 0] }}
                        transition={{ duration: 1.1 }}
                        className="label-outline rounded-full border-2 border-[#ffd94a] bg-[#0f2962]/90 px-3 py-1 text-xs font-black text-[#ffd94a] shadow-lg"
                      >
                        HOME! ✨
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="flex w-full items-start justify-between px-2 pt-1">
                <PlayerPanel player={bottomLeft} right={false} diceRef={slotRef(bottomLeft)} />
                <PlayerPanel player={bottomRight} right={true} diceRef={slotRef(bottomRight)} />
              </div>
            </div>

            <GameControls
              onSettings={() => setPanel('settings')}
              onRestart={restart}
              onNotice={setNotice}
              isFullscreen={isFullscreen}
              onFullscreen={toggleFullscreen}
            />

            {diceBox && (
              <div className="pointer-events-none absolute z-10" style={diceBox}>
                <Dice3D />
              </div>
            )}
          </>
        )}

        <AnimatePresence>
          {laugh && (
            <motion.div
              key={laugh.id}
              initial={{ scale: 0, opacity: 0, y: 20 }}
              animate={{ scale: [0, 1.35, 1, 1.15, 1], rotate: [0, -12, 12, -8, 0], opacity: 1, y: 0 }}
              exit={{ scale: 0.5, opacity: 0, y: -20 }}
              transition={{ duration: 0.55 }}
              className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center"
            >
              <div className="flex flex-col items-center rounded-3xl border-[3px] border-[#f2c94c] bg-[#0f2962]/90 px-5 py-3 shadow-2xl">
                <span className="text-6xl leading-none" role="img" aria-label="Laughing">😂</span>
                <span
                  className="label-outline mt-1 text-sm font-black"
                  style={{ color: PLAYERS[laugh.player]?.color || '#ffe066' }}
                >
                  {laugh.label}!
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {notice && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-x-6 top-16 z-20 rounded-xl bg-black/85 p-3 text-center text-sm">
              {notice}
            </motion.p>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showLoader && <GameLoader progress={loadProgress} label={loadLabel} />}
        </AnimatePresence>
      </div>

      {panel === 'settings' && <GameSettings onClose={() => setPanel(null)} />}

      {panel === 'leave' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-6">
          <div role="dialog" aria-label="Game paused" className="w-full max-w-[330px] rounded-2xl bg-gradient-to-b from-[#fff6b3] via-[#f2c94c] to-[#a86d06] p-[7px] shadow-[0_18px_45px_rgba(0,0,0,0.9),0_0_30px_rgba(255,217,74,0.55),inset_0_2px_4px_rgba(255,255,255,0.95)]">
            <div className="rounded-[10px] border-2 border-[#6e4200]/70 bg-[radial-gradient(circle_at_50%_22%,#2159bd,#06163d)] p-5 text-center text-white shadow-[inset_0_4px_20px_rgba(0,0,0,0.65)]">
              <h2 className="label-outline mb-4 text-2xl font-black italic tracking-wide text-[#ffd94a]">GAME PAUSED</h2>
              <button type="button" onClick={() => setPanel(null)} className="label-outline mb-2.5 w-full rounded-xl border-2 border-[#ffd94a] bg-gradient-to-b from-[#3f7be0] to-[#123175] py-3 font-black text-white shadow">Resume</button>
              <button type="button" onClick={goToLobby} className="mb-2.5 w-full rounded-xl border-2 border-[#fff3b0] bg-gradient-to-b from-[#ffe26a] to-[#e0a81b] py-3 font-black text-[#132f6e] shadow">Back to Lobby</button>
              <button type="button" onClick={restart} className="w-full rounded-xl border border-white/25 bg-white/10 py-3 font-bold text-white hover:bg-white/20">Quit and start over</button>
            </div>
          </div>
        </div>
      )}

      {screen === 'game' && <WinnerModal onLobby={goToLobby} />}

      <div className="rotate-hint fixed inset-0 z-50 flex-col items-center justify-center gap-3 bg-[#0f2352]">
        <Smartphone size={56} />
        <p className="font-bold">Turn your phone upright to play.</p>
      </div>
    </main>
  );
}
