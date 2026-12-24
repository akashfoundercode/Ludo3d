import { create } from 'zustand';
import {
  CAPTURE_MS, DEFAULT_SEATS, HOP_MS, PHASE, PLAYER_IDS, PLAYERS, SEAT_TYPES, SETTLE_MS, YARD,
} from '../game/constants.js';
import { createTokens, earnsExtraTurn, getValidMoves, nextPlayer } from '../game/gameRules.js';
import { applyMove } from '../game/movement.js';
import { hasWon } from '../game/winnerLogic.js';
import { loadSetting, rollDie, saveSetting } from '../utils/helpers.js';
import { tokenBasePosition } from '../utils/coordinates.js';

export function seatLabel(seats, player) {
  if (seats[player] === SEAT_TYPES.BOT) return 'Bot';
  if (seats[player] === SEAT_TYPES.OFF) return 'Empty';
  const humans = PLAYER_IDS.filter((p) => seats[p] === SEAT_TYPES.HUMAN);
  return humans.length === 1 ? 'You' : PLAYERS[player].name;
}

function freshGame(seats, starter) {
  // Use chosen starting color if playing, else Blue (bottom-left) or next active seat.
  const current = starter && seats[starter] !== SEAT_TYPES.OFF
    ? starter
    : seats.blue !== SEAT_TYPES.OFF
      ? 'blue'
      : nextPlayer('blue', seats);
  const bottomPlayer = starter && seats[starter] !== SEAT_TYPES.OFF ? starter : 'blue';
  return {
    seats,
    bottomPlayer,
    tokens: createTokens(seats),
    current,
    dice: null,
    lastRolls: { red: 6, green: 5, yellow: 3, blue: 5 },
    phase: PHASE.IDLE,
    validMoves: [],
    anim: null,
    winner: null,
    botAction: null,
    message: 'Roll the dice. You need a 6 to bring a token out.',
  };
}

// Saved seats are only trusted if they describe a playable table.
function savedSeats() {
  const seats = loadSetting('seats', DEFAULT_SEATS);
  const types = Object.values(SEAT_TYPES);
  const valid = PLAYER_IDS.every((p) => types.includes(seats?.[p]));
  const playing = valid && PLAYER_IDS.filter((p) => seats[p] !== SEAT_TYPES.OFF).length >= 2;
  return playing ? seats : DEFAULT_SEATS;
}

export const useGameStore = create((set, get) => ({
  ...freshGame(savedSeats()),
  gameId: 1,
  turnKey: 0, // bumps on every state change so timers restart cleanly
  paused: false,
  soundOn: loadSetting('sound', true),
  musicOn: loadSetting('music', true),
  autoMove: loadSetting('autoMove', true),
  highQuality: loadSetting('highQuality', true),

  newGame(seats = get().seats, starter) {
    saveSetting('seats', seats);
    set((s) => ({ ...freshGame(seats, starter), gameId: s.gameId + 1, turnKey: s.turnKey + 1 }));
  },

  setOption(key, value) {
    const storageKey = key === 'soundOn' ? 'sound' : key === 'musicOn' ? 'music' : key;
    if (key !== 'paused' && key !== 'botAction') saveSetting(storageKey, value);
    set({ [key]: value });
  },

  rollDice(forcedValue) {
    const s = get();
    if (s.phase !== PHASE.IDLE) return false;
    const dice = forcedValue ?? rollDie();
    set({
      phase: PHASE.ROLLING,
      dice,
      lastRolls: { ...s.lastRolls, [s.current]: dice },
      anim: null,
      turnKey: s.turnKey + 1,
      message: `${seatLabel(s.seats, s.current)} rolling...`,
    });
    return true;
  },

  finishRoll() {
    const s = get();
    if (s.phase !== PHASE.ROLLING) return;
    const validMoves = getValidMoves(s.tokens, s.current, s.dice);
    const who = seatLabel(s.seats, s.current);
    set({
      validMoves,
      phase: validMoves.length ? PHASE.CHOOSING : PHASE.PASSING,
      message: validMoves.length ? `${who} rolled ${s.dice}. Pick a token.` : `${who} rolled ${s.dice}. No move.`,
      turnKey: s.turnKey + 1,
    });
  },

  moveToken(tokenId) {
    const s = get();
    if (s.phase !== PHASE.CHOOSING || !s.validMoves.includes(tokenId)) return false;
    const result = applyMove(s.tokens, tokenId, s.dice);
    if (!result) return false;

    const { token, path, captured } = result;
    const hopTime = (path.length - 1) * HOP_MS;
    const capturedAnims = captured.map((t) => {
      const cells = [];
      for (let p = t.progress; p >= 0; p -= 1) cells.push(tokenBasePosition(t, p));
      cells.push(tokenBasePosition(t, YARD));
      return {
        id: t.id,
        delay: hopTime,
        duration: Math.max(CAPTURE_MS, (cells.length - 1) * 55),
        cells,
      };
    });
    const captureTime = capturedAnims.reduce((max, c) => Math.max(max, c.duration), 0);
    const anim = {
      id: s.turnKey + 1,
      tokenId,
      attacker: s.current,
      cells: path.map((p) => tokenBasePosition(token, p)),
      captured: capturedAnims,
      entered: result.entered,
      finished: result.finished,
      safe: result.safe,
      duration: hopTime + captureTime + SETTLE_MS,
    };

    set({
      tokens: result.tokens,
      anim,
      validMoves: [],
      phase: PHASE.MOVING,
      turnKey: s.turnKey + 1,
      message: captured.length
        ? `${seatLabel(s.seats, s.current)} captured a token!`
        : result.finished
          ? 'A token reached home!'
          : `${seatLabel(s.seats, s.current)} moves ${s.dice}.`,
    });
    return true;
  },

  finishMove() {
    const s = get();
    if (s.phase !== PHASE.MOVING) return;
    if (hasWon(s.tokens, s.current)) {
      set({
        phase: PHASE.OVER,
        winner: s.current,
        turnKey: s.turnKey + 1,
        message: `${PLAYERS[s.current].name} wins the game!`,
      });
      return;
    }
    get().endTurn(earnsExtraTurn(s.dice, s.anim?.captured.length ?? 0, Boolean(s.anim?.finished)));
  },

  finishPass() {
    const s = get();
    if (s.phase !== PHASE.PASSING) return;
    get().endTurn(s.dice === 6);
  },

  endTurn(extraTurn) {
    const s = get();
    const current = extraTurn ? s.current : nextPlayer(s.current, s.seats);
    const who = seatLabel(s.seats, current);
    set({
      current,
      phase: PHASE.IDLE,
      validMoves: [],
      botAction: null,
      turnKey: s.turnKey + 1,
      message: extraTurn
        ? `${who === 'You' ? 'You get' : `${who} gets`} another turn.`
        : who === 'You' ? 'Your turn. Tap the dice.' : `${who}'s turn.`,
    });
  },
}));
