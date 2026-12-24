import { FINISH, YARD } from './constants.js';
import { trackIndex } from './boardPath.js';
import { getCaptures, isSafeIndex, targetProgress } from './gameRules.js';

// Pure function: returns the new token list and everything the animation needs.
// Returns null for an illegal move.
export function applyMove(tokens, tokenId, dice) {
  const token = tokens.find((t) => t.id === tokenId);
  if (!token) return null;
  const to = targetProgress(token, dice);
  if (to === null) return null;

  const captured = getCaptures(tokens, token.player, to);
  const capturedIds = new Set(captured.map((t) => t.id));

  const nextTokens = tokens.map((t) => {
    if (t.id === tokenId) {
      return { ...t, progress: to, isHome: false, isFinished: to === FINISH };
    }
    if (capturedIds.has(t.id)) return { ...t, progress: YARD, isHome: true };
    return t;
  });

  // Every progress value the token passes through, including the first one.
  const path = [token.progress];
  if (token.progress === YARD) path.push(0);
  else for (let p = token.progress + 1; p <= to; p++) path.push(p);

  const landIndex = trackIndex(token.player, to);
  const safe = token.progress !== YARD && landIndex !== null && isSafeIndex(landIndex);

  return {
    tokens: nextTokens,
    token,
    captured,
    path,
    entered: token.progress === YARD,
    finished: to === FINISH,
    safe,
  };
}
