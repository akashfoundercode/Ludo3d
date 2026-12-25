import { useCallback, useEffect, useRef, useState } from 'react';
import GameSettings from './components/ui/GameSettings.jsx';
import PauseModal from './components/ui/PauseModal.jsx';
import WinnerModal from './components/ui/WinnerModal.jsx';
import { ROUTES } from './constants/routes.js';
import { HOP_MS, PHASE, PLAYERS } from './game/constants.js';
import { useBot } from './hooks/useBot.js';
import { useDicePosition } from './hooks/useDicePosition.js';
import { useGame } from './hooks/useGame.js';
import { useSounds } from './hooks/useSounds.js';
import MainLayout from './layouts/MainLayout.jsx';
import AppRoutes from './routes/AppRoutes.jsx';
import { playSound, preloadAllAssets, startMusic, unlockAudio } from './services/audioService.js';
import { useGameStore } from './store/gameStore.js';

export default function App() {
  useGame();
  useBot();
  useSounds();

  const screenRef = useRef(null);
  const slots = useRef({});
  const [screen, setScreen] = useState(ROUTES.LOBBY);
  const [panel, setPanel] = useState(null); // 'settings' | 'leave' | null
  const [notice, setNotice] = useState('');
  const [laugh, setLaugh] = useState(null);
  const [homeBurst, setHomeBurst] = useState(null);
  const [isFullscreen, setFullscreen] = useState(false);
  const [isAppReady, setAppReady] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [loadLabel, setLoadLabel] = useState('Loading game...');

  const anim = useGameStore((s) => s.anim);
  const isRolling = useGameStore((s) => s.phase === PHASE.ROLLING);
  const bottomPlayer = useGameStore((s) => s.bottomPlayer);
  const diceBox = useDicePosition(screenRef, slots, screen === ROUTES.GAME);

  const slotRef = useCallback((player) => (node) => { slots.current[player] = node; }, []);

  // Pause bots while loading, in lobby, or while a dialog is open.
  useEffect(() => {
    useGameStore.getState().setOption('paused', !isAppReady || screen !== ROUTES.GAME || panel !== null);
  }, [isAppReady, screen, panel]);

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
    const showTimer = setTimeout(() => {
      setHomeBurst({ id: anim.id, color: PLAYERS[anim.attacker]?.color || '#ffd94a' });
    }, delay);
    return () => clearTimeout(showTimer);
  }, [anim]);

  useEffect(() => {
    if (!homeBurst) return undefined;
    const hideTimer = setTimeout(() => setHomeBurst(null), 1300);
    return () => clearTimeout(hideTimer);
  }, [homeBurst]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(''), 2500);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!anim?.captured?.length) return undefined;
    const delay = anim.captured[0].delay ?? 0;
    const showTimer = setTimeout(() => {
      setLaugh({ id: anim.id, player: anim.attacker });
    }, delay);
    return () => clearTimeout(showTimer);
  }, [anim]);

  useEffect(() => {
    if (!laugh) return undefined;
    const hideTimer = setTimeout(() => setLaugh(null), 1600);
    return () => clearTimeout(hideTimer);
  }, [laugh]);

  useEffect(() => {
    const change = () => setFullscreen(Boolean(document.fullscreenElement));
    const unlock = () => {
      unlockAudio();
      startMusic();
    };
    const click = (e) => {
      unlock();
      if (e.target.closest('button') && !e.target.closest('[aria-label*="dice"]')) playSound('click');
    };
    document.addEventListener('fullscreenchange', change);
    document.addEventListener('touchstart', unlock, { passive: true });
    document.addEventListener('pointerdown', unlock, { passive: true });
    document.addEventListener('click', click);
    return () => {
      document.removeEventListener('fullscreenchange', change);
      document.removeEventListener('touchstart', unlock);
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('click', click);
    };
  }, []);

  const handleToggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setNotice('Fullscreen is not available here. On iPhone, use Share, then Add to Home Screen.');
    }
  };

  const handleRestart = () => {
    useGameStore.getState().newGame();
    setPanel(null);
  };

  const handleStartFromLobby = (seats, starter) => {
    useGameStore.getState().newGame(seats, starter);
    setPanel(null);
    setScreen(ROUTES.GAME);
  };

  const handleGoToLobby = () => {
    setPanel(null);
    setScreen(ROUTES.LOBBY);
  };

  const modals = (
    <>
      {panel === 'settings' && <GameSettings onClose={() => setPanel(null)} />}
      {panel === 'leave' && (
        <PauseModal
          onResume={() => setPanel(null)}
          onLobby={handleGoToLobby}
          onRestart={handleRestart}
        />
      )}
      {screen === ROUTES.GAME && <WinnerModal onLobby={handleGoToLobby} />}
    </>
  );

  return (
    <MainLayout
      screenRef={screenRef}
      notice={notice}
      showLoader={!isAppReady}
      loadProgress={loadProgress}
      loadLabel={loadLabel}
      modals={modals}
    >
      <AppRoutes
        screen={screen}
        onStartGame={handleStartFromLobby}
        onSettings={() => setPanel('settings')}
        onNotice={setNotice}
        isFullscreen={isFullscreen}
        onFullscreen={handleToggleFullscreen}
        bottomPlayer={bottomPlayer}
        slotRef={slotRef}
        laugh={laugh}
        homeBurst={homeBurst}
        diceBox={diceBox}
        isRolling={isRolling}
        onBack={() => setPanel('leave')}
      />
    </MainLayout>
  );
}
