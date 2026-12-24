// The game clock: moves the game forward once an animation has had time to play.
import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { AUTO_MOVE_DELAY, PASS_MS, PHASE, ROLL_MS, SEAT_TYPES, TURN_TIMEOUT_MS } from '../game/constants.js';
import { chooseBotMove } from '../game/botLogic.js';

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

    // 30-second turn timer for human players: skip turn if they don't roll, or auto-pick if they don't choose.
    if (!action && !paused && s.seats[s.current] === SEAT_TYPES.HUMAN) {
      if (phase === PHASE.IDLE) {
        [delay, action] = [TURN_TIMEOUT_MS, () => useGameStore.getState().endTurn(false)];
      } else if (phase === PHASE.CHOOSING) {
        [delay, action] = [
          TURN_TIMEOUT_MS,
          () => {
            const now = useGameStore.getState();
            now.moveToken(chooseBotMove(now.tokens, now.validMoves, now.dice));
          },
        ];
      }
    }

    if (!action) return undefined;
    const timer = setTimeout(action, delay);
    return () => clearTimeout(timer);
  }, [phase, turnKey, paused]);
}
