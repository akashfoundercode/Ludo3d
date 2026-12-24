import { TOKENS_PER_PLAYER } from './constants.js';

export function hasWon(tokens, player) {
  return tokens.filter((t) => t.player === player && t.isFinished).length === TOKENS_PER_PLAYER;
}
