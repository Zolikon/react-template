import { getCompletedLines, isBingo } from './bingo.ts';
import type { DrawFailure } from './drawFailure.ts';
import type { Prime } from './primes.ts';

/** The only state the game stores. Everything else is derived from `draws`. */
export type GameState = {
  /** Every drawn prime, repeats included, OLDEST FIRST (newest is the last item). */
  readonly draws: readonly Prime[];
  readonly isDrawing: boolean;
  readonly error: DrawFailure | null;
  /**
   * Incremented by every failed draw. It exists only so the UI can tell a repeated
   * identical failure from the previous one.
   */
  readonly failureCount: number;
};

export type GameAction =
  | { type: 'drawStarted' }
  | { type: 'drawSucceeded'; prime: Prime }
  | { type: 'drawFailed'; failure: DrawFailure }
  | { type: 'drawCancelled' }
  | { type: 'newGame' };

export const initialGameState: GameState = {
  draws: [],
  isDrawing: false,
  error: null,
  failureCount: 0,
};

/** Pure: no side effects, never mutates `state`, safe to call twice (StrictMode). */
export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'drawStarted':
      if (state.isDrawing || isBingo(new Set(state.draws))) {
        return state;
      }
      // Keep `error`: it disappears only on the next SUCCESSFUL draw (f2b).
      return { ...state, isDrawing: true };
    case 'drawSucceeded':
      if (!state.isDrawing) {
        return state; // defensive: the provider already drops results of aborted draws
      }
      return { ...state, draws: [...state.draws, action.prime], isDrawing: false, error: null };
    case 'drawFailed':
      if (!state.isDrawing) {
        return state; // defensive: the provider already drops results of aborted draws
      }
      return {
        ...state,
        isDrawing: false,
        error: action.failure,
        failureCount: state.failureCount + 1,
      };
    case 'drawCancelled':
      if (!state.isDrawing) {
        return state;
      }
      // A cancelled draw is not an error: leave `error` as it was.
      return { ...state, isDrawing: false };
    case 'newGame':
      return initialGameState;
  }
}

/** Values derived from the draws during render; never stored in state. */
export type GameDerived = {
  readonly marked: ReadonlySet<Prime>;
  /** Primes that belong to at least one completed line. */
  readonly winningPrimes: ReadonlySet<Prime>;
  readonly isBingo: boolean;
  readonly lastDraw: Prime | null;
  /** True when the last drawn prime had already been drawn before. */
  readonly isLastDrawRepeat: boolean;
};

export function selectDerived(draws: readonly Prime[]): GameDerived {
  const marked = new Set(draws);
  const completedLines = getCompletedLines(marked);
  const lastDraw = draws.at(-1) ?? null;
  return {
    marked,
    winningPrimes: new Set(completedLines.flatMap((line) => line.primes)),
    isBingo: isBingo(marked),
    lastDraw,
    isLastDrawRepeat: lastDraw !== null && draws.indexOf(lastDraw) < draws.length - 1,
  };
}
