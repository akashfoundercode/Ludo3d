import { useLayoutEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore.js';

// Finds where the current player's dice box is, so the 3D dice can sit on it.
export function useDicePosition(screenRef, slots, active) {
  const current = useGameStore((s) => s.current);
  // A new match can move the panels to other corners.
  const gameId = useGameStore((s) => s.gameId);
  const [box, setBox] = useState(null);

  useLayoutEffect(() => {
    if (!active) {
      setBox(null);
      return undefined;
    }
    const measure = () => {
      const slot = slots.current[current];
      if (!slot || !screenRef.current) return setBox(null);
      const a = slot.getBoundingClientRect();
      const b = screenRef.current.getBoundingClientRect();
      const scale = b.width / (screenRef.current.offsetWidth || 1) || 1;
      return setBox({
        left: (a.left - b.left) / scale,
        top: (a.top - b.top) / scale,
        width: a.width / scale,
        height: a.height / scale,
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(screenRef.current);
    return () => observer.disconnect();
  }, [active, current, gameId, screenRef, slots]);

  return box;
}
