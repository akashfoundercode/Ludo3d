import { FINISH, LAST_TRACK_STEP, YARD } from './constants.js';
import { trackIndex, TRACK } from './boardPath.js';
import { getCaptures, isSafeIndex, targetProgress } from './gameRules.js';

// Number of opponent tokens that could hit this track square with one roll.
function threatsTo(tokens, player, index) {
  if (index === null || isSafeIndex(index)) return 0;
  return tokens.filter((t) => {
    if (t.player === player) return false;
    const from = trackIndex(t.player, t.progress);
    if (from === null) return false;
    const distance = (index - from + TRACK.length) % TRACK.length;
    // The opponent must still be able to travel that far before turning home.
    return distance >= 1 && distance <= 6 && t.progress + distance <= LAST_TRACK_STEP;
  }).length;
}

export function scoreMove(tokens, tokenId, dice) {
  const token = tokens.find((t) => t.id === tokenId);
  const to = targetProgress(token, dice);
  const { player, progress: from } = token;
  const fromIndex = trackIndex(player, from);
  const toIndex = trackIndex(player, to);

  let score = to * 0.5; // prefer advancing
  if (to === FINISH) score += 100;
  const captured = getCaptures(tokens, player, to);
  if (captured.length) score += 90 + captured.reduce((sum, t) => sum + t.progress, 0);
  if (from === YARD) score += 50;
  if (toIndex !== null && isSafeIndex(toIndex)) score += 35;
  if (from <= LAST_TRACK_STEP && to > LAST_TRACK_STEP) score += 30; // reach the home lane
  score -= threatsTo(tokens, player, toIndex) * 25;
  score += threatsTo(tokens, player, fromIndex) * 20; // escape danger
  return score;
}

export function chooseBotMove(tokens, validMoves, dice) {
  let best = null;
  let bestScore = -Infinity;
  for (const id of validMoves) {
    const score = scoreMove(tokens, id, dice);
    if (score > bestScore) {
      best = id;
      bestScore = score;
    }
  }
  return best;
}
