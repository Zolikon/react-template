import assert from 'node:assert/strict';
import { afterEach, describe, mock, test } from 'node:test';
import { fetchPrime, toDrawFailure } from '../src/api/fetchPrime.ts';
import { isBoardPrime } from '../src/game/primes.ts';

function stubFetch(respond: () => Promise<Response>) {
  return mock.method(globalThis, 'fetch', respond);
}

/** Runs fetchPrime against a stubbed response and returns the mapped failure. */
async function failureOf(respond: () => Promise<Response>) {
  stubFetch(respond);
  try {
    await fetchPrime(new AbortController().signal);
  } catch (error) {
    return toDrawFailure(error);
  }
  return assert.fail('fetchPrime should have rejected');
}

afterEach(() => mock.restoreAll());

describe('fetchPrime', () => {
  test('resolves with the prime of a 200 response', async () => {
    stubFetch(async () => Response.json({ number: 61 }));
    assert.equal(await fetchPrime(new AbortController().signal), 61);
  });

  test('reports the status of a non-OK response without parsing its body', async () => {
    assert.deepEqual(await failureOf(async () => Response.json({}, { status: 500 })), { kind: 'http', status: 500 });
    assert.deepEqual(await failureOf(async () => new Response('Too Many Requests', { status: 429 })), { kind: 'http', status: 429 });
  });

  test('rejects a 200 body that is not { number: <board prime> }', async () => {
    for (const body of ['<html>', '', 'null', '[]', '{}', '{"number":"61"}', '{"number":4}', '{"number":101}']) {
      assert.deepEqual(await failureOf(async () => new Response(body)), { kind: 'invalid-response' }, body);
    }
  });

  test('maps a fetch TypeError to network and a TimeoutError to timeout', async () => {
    assert.deepEqual(await failureOf(() => Promise.reject(new TypeError('Failed to fetch'))), { kind: 'network' });
    assert.deepEqual(await failureOf(() => Promise.reject(new DOMException('timed out', 'TimeoutError'))), { kind: 'timeout' });
  });

  test('passes fetch a signal that follows the caller signal', async () => {
    const controller = new AbortController();
    const stub = stubFetch(async () => Response.json({ number: 2 }));
    await fetchPrime(controller.signal);
    const init = stub.mock.calls[0].arguments[1];
    assert.equal(init?.signal?.aborted, false);
    controller.abort();
    assert.equal(init?.signal?.aborted, true);
  });
});

describe('isBoardPrime', () => {
  test('accepts only the 25 board primes', () => {
    assert.equal(isBoardPrime(2), true);
    assert.equal(isBoardPrime(97), true);
    for (const value of [1, 4, 101, 2.5, NaN, '5', null, undefined]) {
      assert.equal(isBoardPrime(value), false, String(value));
    }
  });
});
