// Converts game state into 3D positions. World units = board cells,
// board centre at (0, 0), +x to the right, +z towards the player.
import { FINISH, YARD } from '../game/constants.js';
import { progressToCell } from '../game/boardPath.js';

export const SURFACE_Y = 0.14;

export const cellToWorld = ([col, row]) => [col - 7, row - 7];

export const HOME_CENTERS = {
  red: [-4.5, -4.5],
  green: [4.5, -4.5],
  yellow: [4.5, 4.5],
  blue: [-4.5, 4.5],
};

export function yardSlot(player, slot) {
  const [cx, cz] = HOME_CENTERS[player];
  return [cx + (slot % 2 ? 1 : -1), cz + (slot < 2 ? -1 : 1)];
}

const FINISH_CENTERS = {
  red: [-0.95, 0],
  green: [0, -0.95],
  yellow: [0.95, 0],
  blue: [0, 0.95],
};

const STACK_OFFSETS = [
  [[0, 0]],
  [[-0.2, 0], [0.2, 0]],
  [[-0.22, -0.16], [0.22, -0.16], [0, 0.2]],
  [[-0.21, -0.2], [0.21, -0.2], [-0.21, 0.2], [0.21, 0.2]],
];

export function tokenBasePosition(token, progress = token.progress) {
  if (progress === YARD) return yardSlot(token.player, token.slot);
  if (progress === FINISH) return FINISH_CENTERS[token.player];
  return cellToWorld(progressToCell(token.player, progress));
}

// Spreads out tokens that share a square so they do not overlap.
export function getTokenLayout(tokens) {
  const groups = new Map();
  for (const token of tokens) {
    const key = tokenBasePosition(token).join(',');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(token);
  }

  const layout = {};
  for (const group of groups.values()) {
    const count = group.length;
    group.forEach((token, i) => {
      const [x, z] = tokenBasePosition(token);
      let offset;
      let scale;
      if (token.progress === YARD) {
        offset = [0, 0];
        scale = 1.45;
      } else if (count <= 4) {
        offset = STACK_OFFSETS[count - 1][i];
        scale = count === 1 ? 1.45 : count === 2 ? 0.95 : 0.78;
      } else {
        const perRow = Math.ceil(Math.sqrt(count));
        offset = [
          ((i % perRow) - (perRow - 1) / 2) * (0.7 / perRow),
          (Math.floor(i / perRow) - (perRow - 1) / 2) * (0.7 / perRow),
        ];
        scale = 0.45;
      }
      if (token.progress === FINISH) scale = Math.min(scale, count === 1 ? 1.25 : 0.85);
      layout[token.id] = { x: x + offset[0], z: z + offset[1], scale };
    });
  }
  return layout;
}
