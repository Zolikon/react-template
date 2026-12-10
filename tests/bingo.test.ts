import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { LINES, getCompletedLines, isBingo } from '../src/game/bingo.ts';
import { BOARD_SIZE, PRIMES } from '../src/game/primes.ts';

describe('LINES', () => {
  test('has 5 rows, 5 columns and 2 diagonals with unique ids', () => {
    assert.equal(LINES.length, 12);
    assert.equal(new Set(LINES.map((line) => line.id)).size, 12);
    for (const line of LINES) {
      assert.equal(line.primes.length, 5);
    }
  });

  test('builds rows, columns and diagonals from the board order', () => {
    const byId = new Map(LINES.map((line) => [line.id, line.primes]));
    assert.deepEqual(byId.get('row-1'), [2, 3, 5, 7, 11]);
    assert.deepEqual(byId.get('row-5'), [73, 79, 83, 89, 97]);
    assert.deepEqual(byId.get('column-1'), [2, 13, 31, 53, 73]);
    assert.deepEqual(byId.get('column-5'), [11, 29, 47, 71, 97]);
    assert.deepEqual(byId.get('diagonal-down'), [2, 17, 41, 67, 97]);
    assert.deepEqual(byId.get('diagonal-up'), [11, 23, 41, 59, 73]);
  });
});

describe('PRIMES', () => {
  test('fills the board exactly', () => {
    assert.equal(PRIMES.length, BOARD_SIZE ** 2);
  });
});

describe('isBingo', () => {
  test('is false for an empty board', () => {
    assert.equal(isBingo(new Set()), false);
  });

  test('is false for four of a row', () => {
    assert.equal(isBingo(new Set([2, 3, 5, 7])), false);
  });

  test('is true for a full row', () => {
    assert.equal(isBingo(new Set([31, 37, 41, 43, 47])), true);
  });

  test('is true for a full column', () => {
    assert.equal(isBingo(new Set([3, 17, 37, 59, 79])), true);
  });

  test('is true for each diagonal', () => {
    assert.equal(isBingo(new Set([2, 17, 41, 67, 97])), true);
    assert.equal(isBingo(new Set([11, 23, 41, 59, 73])), true);
  });

  for (const line of LINES) {
    test(`${line.id}: the full line is Bingo, the line minus any one prime is not`, () => {
      assert.equal(isBingo(new Set(line.primes)), true);
      for (const missing of line.primes) {
        const rest = line.primes.filter((prime) => prime !== missing);
        assert.equal(isBingo(new Set(rest)), false, `without ${missing}`);
      }
    });
  }

  test('is false for a scattered board with no full line', () => {
    assert.equal(isBingo(new Set([2, 3, 5, 7, 13, 17, 19, 23, 53, 89])), false);
  });

  test('is true for a full board', () => {
    assert.equal(isBingo(new Set(PRIMES)), true);
  });
});

describe('getCompletedLines', () => {
  test('returns nothing when no line is full', () => {
    assert.deepEqual(getCompletedLines(new Set([2, 3, 5])), []);
  });

  test('returns every completed line, crossing lines included', () => {
    const marked = new Set([2, 3, 5, 7, 11, 13, 31, 53, 73]);
    assert.deepEqual(
      getCompletedLines(marked).map((line) => line.id),
      ['row-1', 'column-1'],
    );
  });
});
