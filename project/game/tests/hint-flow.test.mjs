// OWNED (P3): integration checks for the hint request through the SUPPLIED handler and serve-mode
// clients, plus the owned explanation of the returned hint. Expected values are worked out by hand
// from the reference board (see tests/presentation.test.mjs header) and the documented fallback
// order (first permitted move in north/east/south/west order, or null).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleHint } from '../dist/handler.js';
import { initialState, REFERENCE_BOARD } from '../dist/rules.js';
import { modeClient } from '../dist/scenarios.js';
import { explainHint } from '../dist/presentation.js';

const board = REFERENCE_BOARD;
const FALLBACK = 'A permitted next move.';

// One request through the real handler; returns the envelope, the single terminal event and the
// posted body so each test can check that advice left the state unchanged.
async function ask(mode, state, timeoutMs = 2000) {
  const body = { boardId: 'reference', state, stateVersion: 3 };
  const before = structuredClone(body);
  const events = [];
  const client = modeClient(mode);
  const envelope = await handleHint(body, { requestId: `req-${mode}`, client, timeoutMs, emit: (e) => events.push(e) });
  assert.deepEqual(body, before, 'requesting advice never changes position, budget, score or collected');
  assert.equal(events.length, 1, 'exactly one terminal event per request');
  return { envelope, event: events[0], client };
}

test('permitted response: success mode at the start returns model east, explained as permitted', async () => {
  const { envelope, event } = await ask('success', initialState());
  assert.deepEqual(envelope, {
    hint: { action: { type: 'move', direction: 'east' }, explanation: 'Explore the open eastern square.' },
    source: 'model',
    requestId: 'req-success',
  });
  assert.deepEqual({ ...event, latencyMs: 0 }, { requestId: 'req-success', latencyMs: 0, outcome: 'model-success', fallback: false });
  assert.match(explainHint(board, initialState(), envelope.hint.action.direction), /^East is permitted: \(1,0\)/);
});

test('valid-shaped illegal action: validation mode (north at the start) falls back to east', async () => {
  const { envelope, event } = await ask('validation', initialState());
  assert.deepEqual(envelope.hint, { action: { type: 'move', direction: 'east' }, explanation: FALLBACK });
  assert.equal(envelope.source, 'fallback');
  assert.equal(event.outcome, 'validation-failure');
  assert.equal(event.fallback, true);
});

test('timeout: a hanging client falls back to the same legal east, with a distinct timeout event', async () => {
  const { envelope, event } = await ask('timeout', initialState(), 50);
  assert.deepEqual(envelope.hint, { action: { type: 'move', direction: 'east' }, explanation: FALLBACK });
  assert.equal(envelope.source, 'fallback');
  assert.equal(event.outcome, 'timeout', 'timeout is distinguishable from validation-failure');
  assert.equal(event.fallback, true);
});

test('fallback beside the wall at (1,0): first permitted in N/E/S/W order is east (north=edge)', async () => {
  const state = { position: { x: 1, y: 0 }, movesRemaining: 5, score: 0, collected: [], status: 'playing' };
  const { envelope } = await ask('provider-failure', state);
  assert.deepEqual(envelope.hint, { action: { type: 'move', direction: 'east' }, explanation: FALLBACK });
});

test('no permitted action: a won game returns a null hint, no model call, and is explained', async () => {
  const won = { position: { x: 2, y: 2 }, movesRemaining: 2, score: 10, collected: ['t1'], status: 'won' };
  const { envelope, event, client } = await ask('success', won);
  assert.deepEqual(envelope, { hint: null, source: 'fallback', requestId: 'req-success' });
  assert.equal(client.calls.length, 0, 'no model call when nothing is permitted');
  assert.equal(event.outcome, 'no-action');
  assert.equal(explainHint(board, won, null), 'No hint: the game is won, so no move is permitted.');
});

test('irrelevant explanation is LEGAL (passes the automatic gate); usefulness needs human review', async () => {
  const { envelope, event } = await ask('irrelevant', initialState());
  assert.equal(envelope.source, 'model');
  assert.equal(envelope.hint.explanation, 'Bananas are yellow.');
  assert.equal(event.outcome, 'model-success');
  // The owned explanation still states the rule-based reason, whatever the model text says.
  assert.match(explainHint(board, initialState(), envelope.hint.action.direction), /^East is permitted/);
});
