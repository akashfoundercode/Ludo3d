import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { BOT_MOVE_DELAY, BOT_ROLL_DELAY, PHASE, SEAT_TYPES } from '../game/constants.js';
import { chooseBotMove } from '../game/botLogic.js';

export function useBot() {
  const phase = useGameStore((s) => s.phase);
  const turnKey = useGameStore((s) => s.turnKey);
  const paused = useGameStore((s) => s.paused);

  useEffect(() => {
    const s = useGameStore.getState();
    if (paused || s.seats[s.current] !== SEAT_TYPES.BOT) return undefined;

    let timer;
    if (phase === PHASE.IDLE) {
      s.setOption('botAction', 'rolling');
      timer = setTimeout(() => useGameStore.getState().rollDice(), BOT_ROLL_DELAY);
    } else if (phase === PHASE.CHOOSING) {
      s.setOption('botAction', 'thinking');
      timer = setTimeout(() => {
        const now = useGameStore.getState();
        now.moveToken(chooseBotMove(now.tokens, now.validMoves, now.dice));
      }, BOT_MOVE_DELAY);
    }
    return () => clearTimeout(timer);
  }, [phase, turnKey, paused]);
}
