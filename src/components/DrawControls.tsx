import { useEffect, useRef, type RefObject } from 'react';
import { useGameActions, useGameState } from '../game/gameContext.ts';
import { isFocusLost } from './isFocusLost.ts';

type DrawControlsProps = {
  drawButtonRef: RefObject<HTMLButtonElement | null>;
};

export function DrawControls({ drawButtonRef }: DrawControlsProps) {
  const { draws, isDrawing, isBingo, lastDraw, isLastDrawRepeat } = useGameState();
  const { draw, cancel } = useGameActions();
  const wasDrawingRef = useRef(isDrawing);

  // When a draw settles or is cancelled, the Draw button was disabled (or the
  // Cancel button removed) and focus fell back to <body>. Put it back on Draw.
  // An effect, because the draw settles asynchronously, outside any handler here.
  useEffect(() => {
    const hasSettled = wasDrawingRef.current && !isDrawing;
    wasDrawingRef.current = isDrawing;
    if (hasSettled && !isBingo && isFocusLost()) {
      drawButtonRef.current?.focus();
    }
  }, [isDrawing, isBingo, drawButtonRef]);

  return (
    <div className="mt-4 flex h-10 items-center gap-3">
      <button
        ref={drawButtonRef}
        type="button"
        onClick={draw}
        disabled={isDrawing || isBingo}
        className="h-10 w-28 shrink-0 cursor-pointer rounded-lg bg-slate-900 text-sm font-semibold text-white shadow-sm hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600 disabled:shadow-none"
      >
        {isDrawing ? 'Drawing...' : 'Draw'}
      </button>
      <span role="status" className="sr-only">
        {isDrawing ? 'Drawing...' : ''}
      </span>

      <p className="text-sm text-slate-600">
        Last draw:{' '}
        {lastDraw === null ? (
          <>
            <span aria-hidden="true" className="text-base font-semibold text-slate-500">
              —
            </span>
            <span className="sr-only">none yet</span>
          </>
        ) : (
          // The key restarts the animation on every draw, including a repeat of the same prime.
          <span
            key={draws.length}
            className="inline-block text-base font-semibold text-slate-900 tabular-nums motion-safe:animate-pop"
          >
            {lastDraw}
          </span>
        )}
      </p>
      {isLastDrawRepeat && (
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
          already marked
        </span>
      )}

      {/* Fixed-size slot: the Cancel button appears and disappears without moving anything. */}
      <div className="ml-auto flex w-20 shrink-0 justify-end">
        {isDrawing && (
          <button
            type="button"
            onClick={cancel}
            className="h-10 cursor-pointer rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
