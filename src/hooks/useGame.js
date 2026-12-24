// The game clock: moves the game forward once an animation has had time to play.
import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { AUTO_MOVE_DELAY, PASS_MS, PHASE, ROLL_MS, SEAT_TYPES } from '../game/constants.js';

export function useGame() {
  const phase = useGameStore((s) => s.phase);
  const turnKey = useGameStore((s) => s.turnKey);
  const paused = useGameStore((s) => s.paused);

  useEffect(() => {
    const s = useGameStore.getState();
    let delay = null;
    let action = null;

    if (phase === PHASE.ROLLING) [delay, action] = [ROLL_MS, s.finishRoll];
    if (phase === PHASE.MOVING) [delay, action] = [s.anim.duration, s.finishMove];
    if (phase === PHASE.PASSING && !paused) [delay, action] = [PASS_MS, s.finishPass];

    // A human with only one real choice does not have to tap.
    if (phase === PHASE.CHOOSING && !paused && s.autoMove && s.seats[s.current] === SEAT_TYPES.HUMAN) {
      const spots = new Set(s.validMoves.map((id) => s.tokens.find((t) => t.id === id).progress));
      if (spots.size === 1) [delay, action] = [AUTO_MOVE_DELAY, () => s.moveToken(s.validMoves[0])];
    }

    if (!action) return undefined;
    const timer = setTimeout(action, delay);
    return () => clearTimeout(timer);
  }, [phase, turnKey, paused]);
}
