// OWNED (P3): unit tests for the extracted presentation component (src/presentation.ts).
// Expected values come from board facts worked out by hand, NOT from running the function:
//   3x3 board, start (0,0), wall (1,1), treasure t1 at (2,0) worth 10, exit (2,2), 6 moves. North = y-1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeMoves, explainHint } from '../dist/presentation.js';
import { REFERENCE_BOARD } from '../dist/rules.js';

const board = REFERENCE_BOARD;
const state = (x, y, movesRemaining, extra = {}) => ({
  position: { x, y }, movesRemaining, score: 0, collected: [], status: 'playing', ...extra,
});
function deepFreeze(value) {
  if (typeof value === 'object' && value !== null) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

// ---- Normal input -------------------------------------------------------------------------------
test('normal: at the start, east and south are allowed; north and west hit the edge', () => {
  const view = describeMoves(board, deepFreeze(state(0, 0, 6)));
  assert.deepEqual(view.permitted, ['east', 'south']);
  assert.equal(view.summary, 'Allowed moves: east, south. Blocked: north (edge), west (edge).');
  assert.deepEqual(view.options.map((o) => [o.direction, o.permitted, o.reason]), [
    ['north', false, 'EDGE'], ['east', true, null], ['south', true, null], ['west', false, 'EDGE'],
  ]);
  assert.deepEqual(view.options[1].target, { x: 1, y: 0 });
});

test('normal: a permitted east hint at the start is explained from the rules', () => {
  assert.equal(
    explainHint(board, deepFreeze(state(0, 0, 6)), 'east'),
    'East is permitted: (1,0) is on the board and not a wall. It costs 1 move (5 left).',
  );
});

test('normal: beside the wall at (1,0), south is blocked by the wall and east collects t1', () => {
  const s = deepFreeze(state(1, 0, 5));
  assert.equal(describeMoves(board, s).summary, 'Allowed moves: east, west. Blocked: north (edge), south (wall).');
  assert.equal(
    explainHint(board, s, 'east'),
    'East is permitted: (2,0) is on the board and not a wall. It costs 1 move (4 left). It collects t1 (+10).',
  );
});

test('normal: near the goal holding t1, south reaches the exit and wins', () => {
  const s = deepFreeze(state(2, 1, 3, { score: 10, collected: ['t1'] }));
  assert.equal(describeMoves(board, s).summary, 'Allowed moves: north, south. Blocked: east (edge), west (wall).');
  assert.equal(
    explainHint(board, s, 'south'),
    'South is permitted: (2,2) is on the board and not a wall. It costs 1 move (2 left). It reaches the exit with all treasure: you win.',
  );
});

// ---- Boundary inputs ----------------------------------------------------------------------------
test('boundary: a completed game has no allowed moves and a null hint is explained', () => {
  const s = deepFreeze(state(2, 2, 2, { score: 10, collected: ['t1'], status: 'won' }));
  const view = describeMoves(board, s);
  assert.deepEqual(view.permitted, []);
  assert.ok(view.options.every((o) => !o.permitted && o.reason === 'GAME_COMPLETE'));
  assert.equal(view.summary, 'No allowed moves: the game is won. Press Reset to play again.');
  assert.equal(explainHint(board, s, null), 'No hint: the game is won, so no move is permitted.');
});

test('boundary: the final move is explained as a loss when it does not win', () => {
  assert.equal(
    explainHint(board, deepFreeze(state(0, 0, 1)), 'east'),
    'East is permitted: (1,0) is on the board and not a wall. It costs 1 move (0 left). It uses your last move without winning: the game would be lost.',
  );
});

test('boundary: reaching the exit without t1 is permitted but does not win', () => {
  assert.equal(
    explainHint(board, deepFreeze(state(2, 1, 3)), 'south'),
    'South is permitted: (2,2) is on the board and not a wall. It costs 1 move (2 left). It reaches the exit, but treasure is still uncollected, so it does not win yet.',
  );
});

test('boundary: an illegal direction is never explained as permitted', () => {
  assert.equal(
    explainHint(board, deepFreeze(state(0, 0, 6)), 'north'),
    'North is NOT permitted here (edge); ignore this advice.',
  );
});

test('presentation never changes the state it describes', () => {
  const s = state(1, 0, 5);
  const before = structuredClone(s);
  describeMoves(board, s);
  explainHint(board, s, 'east');
  assert.deepEqual(s, before);
});
