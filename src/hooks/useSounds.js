// Plays sound effects in response to game state changes.
import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { HOP_MS, PHASE } from '../game/constants.js';
import { playSound, setMusicEnabled, setMuted } from '../utils/sounds.js';

export function useSounds() {
  const phase = useGameStore((s) => s.phase);
  const soundOn = useGameStore((s) => s.soundOn);
  const musicOn = useGameStore((s) => s.musicOn);
  const anim = useGameStore((s) => s.anim);

  useEffect(() => setMuted(!soundOn), [soundOn]);
  useEffect(() => setMusicEnabled(musicOn), [musicOn]);

  useEffect(() => {
    if (phase === PHASE.ROLLING) playSound('roll');
    if (phase === PHASE.OVER) playSound('win');
  }, [phase]);

  useEffect(() => {
    if (!anim) return undefined;
    const hops = anim.cells.length - 1;
    const timers = [];
    const at = (ms, name) => timers.push(setTimeout(() => playSound(name), ms));
    if (anim.entered) at(0, 'enter');
    else for (let i = 0; i < hops; i++) at((i + 1) * HOP_MS - 40, 'move');
    if (anim.captured.length) at(hops * HOP_MS, 'capture');
    if (anim.safe) at(hops * HOP_MS, 'safe');
    if (anim.finished) at(hops * HOP_MS, 'home');
    return () => timers.forEach(clearTimeout);
  }, [anim]);
}
