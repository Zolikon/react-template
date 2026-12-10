/** Why a draw failed. A user cancel is deliberately NOT a failure. */
export type DrawFailure =
  | { kind: 'http'; status: number }
  | { kind: 'network' }
  | { kind: 'timeout' }
  | { kind: 'invalid-response' };
