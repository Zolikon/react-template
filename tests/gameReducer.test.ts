import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  gameReducer,
  initialGameState,
  selectDerived,
  type GameState,
} from '../src/game/gameReducer.ts';

/** Freezes an object and everything reachable from it, so any mutation throws. */
function deepFreeze<T extends object>(value: T): T {
  for (const child of Object.values(value)) {
    if (typeof child === 'object' && child !== null) {
      deepFreeze(child);
    }
  }
  return Object.freeze(value);
}

const drawing: GameState = { draws: [5], isDrawing: true, error: null, failureCount: 0 };
const failed: GameState = {
  draws: [5],
  isDrawing: false,
  error: { kind: 'http', status: 500 },
  failureCount: 1,
};

describe('gameReducer', () => {
  test('drawStarted sets isDrawing and keeps the previous error', () => {
    const next = gameReducer(failed, { type: 'drawStarted' });
    assert.deepEqual(next, { ...failed, isDrawing: true });
  });

  test('drawStarted is ignored once the draws contain a completed line', () => {
    const won: GameState = { draws: [2, 3, 5, 7, 11], isDrawing: false, error: null, failureCount: 0 };
    assert.equal(gameReducer(won, { type: 'drawStarted' }), won);
  });

  test('drawSucceeded appends the prime, clears the error, stops drawing and keeps failureCount', () => {
    const retrying = gameReducer(failed, { type: 'drawStarted' });
    const next = gameReducer(retrying, { type: 'drawSucceeded', prime: 17 });
    assert.deepEqual(next, { draws: [5, 17], isDrawing: false, error: null, failureCount: 1 });
  });

  test('drawSucceeded keeps repeats in the list', () => {
    const next = gameReducer(drawing, { type: 'drawSucceeded', prime: 5 });
    assert.deepEqual(next.draws, [5, 5]);
  });

  test('drawFailed sets the error, stops drawing, marks nothing and increments failureCount', () => {
    const next = gameReducer(drawing, { type: 'drawFailed', failure: { kind: 'network' } });
    assert.deepEqual(next, {
      draws: [5],
      isDrawing: false,
      error: { kind: 'network' },
      failureCount: 1,
    });
  });

  test('a repeated identical failure still increments failureCount', () => {
    const retrying = gameReducer(failed, { type: 'drawStarted' });
    const next = gameReducer(retrying, { type: 'drawFailed', failure: { kind: 'http', status: 500 } });
    assert.deepEqual(next.error, failed.error);
    assert.equal(next.failureCount, 2);
  });

  test('drawCancelled stops drawing and leaves the error untouched', () => {
    const retrying = gameReducer(failed, { type: 'drawStarted' });
    const next = gameReducer(retrying, { type: 'drawCancelled' });
    assert.deepEqual(next, failed);
    assert.equal(next.failureCount, 1);
  });

  test('results that arrive when not drawing are ignored (defensive guard: the provider already drops aborted draws)', () => {
    assert.equal(gameReducer(failed, { type: 'drawSucceeded', prime: 7 }), failed);
    assert.equal(gameReducer(failed, { type: 'drawFailed', failure: { kind: 'timeout' } }), failed);
    assert.equal(gameReducer(failed, { type: 'drawCancelled' }), failed);
  });

  test('drawStarted while already drawing returns the same state', () => {
    assert.equal(gameReducer(drawing, { type: 'drawStarted' }), drawing);
  });

  test('newGame resets everything, failureCount included', () => {
    assert.equal(gameReducer(failed, { type: 'newGame' }), initialGameState);
    assert.equal(gameReducer(drawing, { type: 'newGame' }), initialGameState);
  });

  test('never mutates the previous state (deeply frozen state through all five actions)', () => {
    const frozen = deepFreeze<GameState>({
      draws: [5],
      isDrawing: true,
      error: { kind: 'http', status: 500 },
      failureCount: 1,
    });
    gameReducer(frozen, { type: 'drawStarted' });
    gameReducer(frozen, { type: 'drawSucceeded', prime: 2 });
    gameReducer(frozen, { type: 'drawFailed', failure: { kind: 'timeout' } });
    gameReducer(frozen, { type: 'drawCancelled' });
    gameReducer(frozen, { type: 'newGame' });
    const idle = deepFreeze<GameState>({ ...frozen, isDrawing: false });
    gameReducer(idle, { type: 'drawStarted' });
  });
});

describe('selectDerived', () => {
  test('derives nothing from an empty list', () => {
    const derived = selectDerived([]);
    assert.equal(derived.marked.size, 0);
    assert.equal(derived.lastDraw, null);
    assert.equal(derived.isLastDrawRepeat, false);
    assert.equal(derived.isBingo, false);
    assert.equal(derived.winningPrimes.size, 0);
  });

  test('counts each prime once in marked and spots a repeated last draw', () => {
    const derived = selectDerived([5, 17, 5]);
    assert.deepEqual([...derived.marked], [5, 17]);
    assert.equal(derived.lastDraw, 5);
    assert.equal(derived.isLastDrawRepeat, true);
  });

  test('a first-time last draw is not a repeat', () => {
    assert.equal(selectDerived([5, 17]).isLastDrawRepeat, false);
  });

  test('derives Bingo and the winning primes from a completed line', () => {
    const derived = selectDerived([2, 3, 89, 5, 7, 11]);
    assert.equal(derived.isBingo, true);
    assert.deepEqual([...derived.winningPrimes], [2, 3, 5, 7, 11]);
  });

  test('crossing lines yield each winning prime once', () => {
    // row-1 and column-1 cross at 2.
    const derived = selectDerived([2, 3, 5, 7, 11, 13, 31, 53, 73]);
    assert.equal(derived.winningPrimes.size, 9);
    assert.deepEqual([...derived.winningPrimes].toSorted((a, b) => a - b), [2, 3, 5, 7, 11, 13, 31, 53, 73]);
  });
});
