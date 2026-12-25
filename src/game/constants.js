// Turn order is clockwise around the board: red -> green -> yellow -> blue.
export const PLAYER_IDS = ['red', 'green', 'yellow', 'blue'];

export const PLAYERS = {
  red: { name: 'Red', color: '#f01e1e', pawn: '#d91414', dark: '#a30d0d', corner: 'top-left' },
  green: { name: 'Green', color: '#19ab28', pawn: '#148f20', dark: '#0e6917', corner: 'top-right' },
  yellow: { name: 'Yellow', color: '#f7c911', pawn: '#e3b00b', dark: '#ab8004', corner: 'bottom-right' },
  blue: { name: 'Blue', color: '#1b7ef2', pawn: '#1466cc', dark: '#0d4a99', corner: 'bottom-left' },
};

export const SEAT_TYPES = { HUMAN: 'human', BOT: 'bot', OFF: 'off' };

export const BOARD_ANGLE = { blue: 0, yellow: -Math.PI / 2, green: Math.PI, red: Math.PI / 2 };

export const DEFAULT_SEATS = { red: 'bot', green: 'bot', yellow: 'bot', blue: 'human' };

export const TOKENS_PER_PLAYER = 4;

// A token's "progress": -1 = in the yard, 0..50 = main track,
// 51..55 = own home lane, 56 = finished.
export const YARD = -1;
export const LAST_TRACK_STEP = 50;
export const FINISH = 56;

export const PHASE = {
  IDLE: 'idle', // waiting for a roll
  ROLLING: 'rolling',
  CHOOSING: 'choosing', // waiting for a token to be picked
  MOVING: 'moving',
  PASSING: 'passing', // no legal move, short pause
  OVER: 'over',
};

// Timings in milliseconds
export const ROLL_MS = 900;
export const HOP_MS = 270;
export const CAPTURE_MS = 700;
export const SETTLE_MS = 150;
export const PASS_MS = 850;
export const BOT_ROLL_DELAY = 650;
export const BOT_MOVE_DELAY = 550;
export const AUTO_MOVE_DELAY = 300;
export const TURN_TIMEOUT_MS = 30000;
