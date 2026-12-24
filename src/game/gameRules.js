import { FINISH, PLAYER_IDS, SEAT_TYPES, TOKENS_PER_PLAYER, YARD } from './constants.js';
import { SAFE_INDICES, trackIndex } from './boardPath.js';

export function createTokens(seats) {
  return PLAYER_IDS.filter((p) => seats[p] !== SEAT_TYPES.OFF).flatMap((player) =>
    Array.from({ length: TOKENS_PER_PLAYER }, (_, slot) => ({
      id: `${player}-${slot}`,
      player,
      slot,
      progress: YARD,
      isHome: true, // still inside its home yard
      isFinished: false,
    })),
  );
}

// Where a token would end up, or null if it cannot use this roll.
export function targetProgress(token, dice) {
  if (token.progress === FINISH) return null;
  if (token.progress === YARD) return dice === 6 ? 0 : null;
  const target = token.progress + dice;
  return target <= FINISH ? target : null; // exact roll needed to finish
}

export function getValidMoves(tokens, player, dice) {
  return tokens
    .filter((t) => t.player === player && targetProgress(t, dice) !== null)
    .map((t) => t.id);
}

export function isSafeIndex(index) {
  return SAFE_INDICES.has(index);
}

// Opponent tokens that would be sent home by landing on `progress`.
export function getCaptures(tokens, player, progress) {
  const index = trackIndex(player, progress);
  if (index === null || isSafeIndex(index)) return [];
  return tokens.filter((t) => t.player !== player && trackIndex(t.player, t.progress) === index);
}

export function nextPlayer(current, seats) {
  const start = PLAYER_IDS.indexOf(current);
  for (let step = 1; step <= PLAYER_IDS.length; step++) {
    const id = PLAYER_IDS[(start + step) % PLAYER_IDS.length];
    if (seats[id] !== SEAT_TYPES.OFF) return id;
  }
  return current;
}

// A six, a capture, or reaching center home earns another turn.
export function earnsExtraTurn(dice, capturedCount, finished = false) {
  return dice === 6 || capturedCount > 0 || finished;
}
