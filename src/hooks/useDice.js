import { useCallback } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { PHASE, SEAT_TYPES } from '../game/constants.js';

// Only the human whose turn it is may roll.
export function useDice(player) {
  const canRoll = useGameStore(
    (s) => s.current === player && s.phase === PHASE.IDLE && s.seats[player] === SEAT_TYPES.HUMAN && !s.paused,
  );
  const roll = useCallback(() => {
    if (canRoll) useGameStore.getState().rollDice();
  }, [canRoll]);
  return { canRoll, roll };
}
