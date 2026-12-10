import type { DrawFailure } from '../game/drawFailure.ts';
import { isBoardPrime, type Prime } from '../game/primes.ts';

export const API_URL =
  'https://5bndqtlzzj7yf7qz75r6dnkabm0autdm.lambda-url.eu-central-1.on.aws/api/data';

/** Client-side timeout recommended by the OpenAPI document. */
const TIMEOUT_MS = 5000;

/** Hand-written type of a successful (200) response body (criterion f1c). */
export type PrimeResponse = {
  number: number;
};

/** Carries a DrawFailure through a rejected promise. */
class DrawFailureError extends Error {
  readonly failure: DrawFailure;

  constructor(failure: DrawFailure) {
    super(`Draw failed: ${failure.kind}`);
    this.name = 'DrawFailureError';
    this.failure = failure;
  }
}

/** Runtime check that an unknown JSON value has the PrimeResponse shape. */
function isPrimeResponse(body: unknown): body is PrimeResponse {
  return (
    typeof body === 'object' &&
    body !== null &&
    'number' in body &&
    typeof body.number === 'number'
  );
}

/**
 * GET one random prime. Rejects when `signal` aborts (user cancel), after
 * TIMEOUT_MS (TimeoutError), on a network error (TypeError), on a non-OK status
 * or on a body that is not `{ "number": <one of the 25 primes> }`.
 */
export async function fetchPrime(signal: AbortSignal): Promise<Prime> {
  const response = await fetch(API_URL, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
    cache: 'no-store',
  });

  // fetch does not reject on 500 or 429: check the status before reading the body.
  if (!response.ok) {
    throw new DrawFailureError({ kind: 'http', status: response.status });
  }

  const body: unknown = await response.json();
  if (!isPrimeResponse(body) || !isBoardPrime(body.number)) {
    throw new DrawFailureError({ kind: 'invalid-response' });
  }
  return body.number;
}

/** Map anything fetchPrime can reject with to a DrawFailure. */
export function toDrawFailure(error: unknown): DrawFailure {
  if (error instanceof DrawFailureError) {
    return error.failure;
  }
  if (error instanceof DOMException && error.name === 'TimeoutError') {
    return { kind: 'timeout' };
  }
  if (error instanceof SyntaxError) {
    // response.json() could not parse the body.
    return { kind: 'invalid-response' };
  }
  // TypeError from fetch: offline, DNS failure, or a 429 without CORS headers.
  if (!(error instanceof TypeError)) {
    console.error('Unexpected draw failure', error);
  }
  return { kind: 'network' };
}
