import { useGameState } from '../game/gameContext.ts';

export function DrawHistory() {
  const { draws } = useGameState();
  // Derived during render; toReversed() returns a new array and never mutates state.
  const newestFirst = draws.toReversed();

  return (
    <div
      role="region"
      aria-label="Drawn numbers"
      // Focusable so keyboard users can scroll it once it overflows.
      tabIndex={0}
      className="mt-4 h-19 overflow-y-auto rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700 ring-1 ring-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
    >
      <p>
        <span className="font-semibold text-slate-900">
          Drawn (<span className="tabular-nums">{draws.length}</span>):
        </span>{' '}
        {draws.length === 0 ? (
          <span className="text-slate-500">none yet</span>
        ) : (
          <span className="tabular-nums">{newestFirst.join(', ')}</span>
        )}
      </p>
    </div>
  );
}
