// The board is a 15 x 15 grid. Cells are [column, row], row 0 at the top.
import { FINISH, LAST_TRACK_STEP, YARD } from './constants.js';

// The 52 main cells, clockwise, beginning at Red's start cell.
export const TRACK = [
  [1, 6], [2, 6], [3, 6], [4, 6], [5, 6],
  [6, 5], [6, 4], [6, 3], [6, 2], [6, 1], [6, 0],
  [7, 0], [8, 0],
  [8, 1], [8, 2], [8, 3], [8, 4], [8, 5],
  [9, 6], [10, 6], [11, 6], [12, 6], [13, 6], [14, 6],
  [14, 7], [14, 8],
  [13, 8], [12, 8], [11, 8], [10, 8], [9, 8],
  [8, 9], [8, 10], [8, 11], [8, 12], [8, 13], [8, 14],
  [7, 14], [6, 14],
  [6, 13], [6, 12], [6, 11], [6, 10], [6, 9],
  [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  [0, 7], [0, 6],
];

export const START_INDEX = { red: 0, green: 13, yellow: 26, blue: 39 };

export const STAR_INDICES = [8, 21, 34, 47];

// Start cells and star cells protect every token standing on them.
export const SAFE_INDICES = new Set([...Object.values(START_INDEX), ...STAR_INDICES]);

export const HOME_LANES = {
  red: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]],
  green: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]],
  yellow: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]],
  blue: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]],
};

// Arrow cells that lead into each home lane, with the direction [dx, dz].
export const ENTRY_ARROWS = {
  red: { cell: [0, 7], dir: [1, 0] },
  green: { cell: [7, 0], dir: [0, 1] },
  yellow: { cell: [14, 7], dir: [-1, 0] },
  blue: { cell: [7, 14], dir: [0, -1] },
};

// Index on the shared track, or null when the token is not on it.
export function trackIndex(player, progress) {
  if (progress <= YARD || progress > LAST_TRACK_STEP) return null;
  return (START_INDEX[player] + progress) % TRACK.length;
}

// Grid cell for a token that is on the track or in its home lane.
export function progressToCell(player, progress) {
  if (progress <= YARD || progress >= FINISH) return null;
  const index = trackIndex(player, progress);
  if (index !== null) return TRACK[index];
  return HOME_LANES[player][progress - LAST_TRACK_STEP - 1];
}
