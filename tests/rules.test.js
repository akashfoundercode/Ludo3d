import test from 'node:test';
import assert from 'node:assert/strict';
import { FINISH, PLAYER_IDS, YARD } from '../src/game/constants.js';
import { HOME_LANES, SAFE_INDICES, TRACK, progressToCell, trackIndex } from '../src/game/boardPath.js';
import { createTokens, earnsExtraTurn, getValidMoves, nextPlayer } from '../src/game/gameRules.js';
import { applyMove } from '../src/game/movement.js';
import { chooseBotMove } from '../src/game/botLogic.js';
import { useGameStore } from '../src/store/gameStore.js';

const ALL_BOTS = { red: 'bot', green: 'bot', yellow: 'bot', blue: 'bot' };
const place = (tokens, id, progress) =>
  tokens.map((t) => (t.id === id ? { ...t, progress, isHome: progress === YARD, isFinished: progress === FINISH } : t));
const adjacent = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) === 1;

test('track has 52 unique, connected cells', () => {
  assert.equal(TRACK.length, 52);
  assert.equal(new Set(TRACK.map(String)).size, 52);
  TRACK.forEach((cell, i) => assert.ok(adjacent(cell, TRACK[(i + 1) % 52]), `gap after ${i}`));
});

test('every colour walks a connected route into its own lane', () => {
  for (const player of PLAYER_IDS) {
    for (let p = 0; p < FINISH - 1; p++) {
      assert.ok(adjacent(progressToCell(player, p), progressToCell(player, p + 1)), `${player} ${p}`);
    }
    assert.deepEqual(progressToCell(player, 51), HOME_LANES[player][0]);
  }
  assert.equal(SAFE_INDICES.size, 8);
});

test('a six is needed to leave the yard', () => {
  const tokens = createTokens(ALL_BOTS);
  for (let d = 1; d <= 5; d++) assert.equal(getValidMoves(tokens, 'red', d).length, 0);
  assert.equal(getValidMoves(tokens, 'red', 6).length, 4);
});

test('exact roll is needed to finish', () => {
  const tokens = place(createTokens(ALL_BOTS), 'red-0', 53);
  assert.deepEqual(getValidMoves(tokens, 'red', 4), []);
  assert.equal(applyMove(tokens, 'red-0', 4), null);
  assert.equal(applyMove(tokens, 'red-0', 3).finished, true);
});

test('capture works on normal cells and not on safe cells', () => {
  // red progress 3 = track 3; green progress 42 = track (13 + 42) % 52 = 3
  let tokens = place(place(createTokens(ALL_BOTS), 'red-0', 1), 'green-0', 42);
  const hit = applyMove(tokens, 'red-0', 2);
  assert.deepEqual(hit.captured.map((t) => t.id), ['green-0']);
  assert.equal(hit.tokens.find((t) => t.id === 'green-0').progress, YARD);

  // track 8 is a star
  tokens = place(place(createTokens(ALL_BOTS), 'red-0', 6), 'green-0', 47);
  assert.equal(trackIndex('green', 47), 8);
  assert.equal(applyMove(tokens, 'red-0', 2).captured.length, 0);
});

test('bot prefers the capture', () => {
  const tokens = place(place(place(createTokens(ALL_BOTS), 'red-0', 1), 'red-1', 20), 'green-0', 42);
  assert.equal(chooseBotMove(tokens, ['red-0', 'red-1'], 2), 'red-0');
});

test('turns skip empty seats', () => {
  const seats = { red: 'off', green: 'bot', yellow: 'off', blue: 'human' };
  assert.equal(nextPlayer('blue', seats), 'green');
  assert.equal(nextPlayer('green', seats), 'blue');
});

test('extra turn after a six, capture, or reaching center home, and rolling is locked mid-turn', () => {
  assert.equal(earnsExtraTurn(3, 1, false), true);
  assert.equal(earnsExtraTurn(3, 0, true), true);
  assert.equal(earnsExtraTurn(3, 0, false), false);

  const g = () => useGameStore.getState();
  g().newGame(ALL_BOTS);
  assert.equal(g().rollDice(6), true);
  assert.equal(g().rollDice(6), false);
  g().finishRoll();
  assert.equal(g().moveToken('red-0'), false, 'cannot move an opponent token');
  g().moveToken('blue-0');
  g().finishMove();
  assert.equal(g().current, 'blue');
});

test('300 complete games reach a winner for 2, 3 and 4 players', () => {
  const tables = [ALL_BOTS, { ...ALL_BOTS, red: 'off' }, { ...ALL_BOTS, red: 'off', yellow: 'off' }];
  const g = () => useGameStore.getState();
  for (let game = 0; game < 300; game++) {
    g().newGame(tables[game % 3]);
    let steps = 0;
    while (g().phase !== 'over') {
      assert.ok(++steps < 20000, 'game did not finish');
      const { phase, tokens, validMoves, dice } = g();
      if (phase === 'idle') g().rollDice();
      else if (phase === 'rolling') g().finishRoll();
      else if (phase === 'choosing') assert.ok(g().moveToken(chooseBotMove(tokens, validMoves, dice)));
      else if (phase === 'moving') g().finishMove();
      else g().finishPass();
      for (const t of g().tokens) assert.ok(t.progress >= YARD && t.progress <= FINISH);
    }
    assert.equal(g().tokens.filter((t) => t.player === g().winner && t.isFinished).length, 4);
  }
});
