import { useEffect, useRef, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { useGameActions, useGameState } from '../game/gameContext.ts';
import { isFocusLost } from './isFocusLost.ts';

type GameFooterProps = {
  drawButtonRef: RefObject<HTMLButtonElement | null>;
};

const BUTTON_BASE =
  'h-10 rounded-lg px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 cursor-pointer disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-100 disabled:text-slate-500 disabled:shadow-none';
const BUTTON_PRIMARY = 'border border-slate-900 bg-slate-900 text-white shadow-sm hover:bg-slate-700';
const BUTTON_SECONDARY = 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50';

export function GameFooter({ drawButtonRef }: GameFooterProps) {
  const { draws, isDrawing, error, isBingo } = useGameState();
  const { newGame } = useGameActions();
  const bingoRef = useRef<HTMLParagraphElement>(null);
  const hasSomethingToReset = draws.length > 0 || isDrawing || error !== null;

  // Bingo is reached when a draw settles asynchronously and disables the focused Draw
  // button. Focus the message, not New game: a following Enter would wipe the winning board.
  useEffect(() => {
    if (isBingo && isFocusLost()) {
      bingoRef.current?.focus();
    }
  }, [isBingo]);

  function handleNewGame() {
    // Commit the reset synchronously so the Draw button is enabled before we focus it.
    flushSync(() => {
      newGame();
    });
    drawButtonRef.current?.focus();
  }

  return (
    <div className="mt-4 flex h-10 items-center justify-between">
      <p
        ref={bingoRef}
        tabIndex={isBingo ? -1 : undefined}
        className="rounded text-2xl font-bold text-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600"
      >
        {isBingo ? 'Bingo!' : ''}
      </p>
      <button
        type="button"
        onClick={handleNewGame}
        disabled={!hasSomethingToReset}
        className={`${BUTTON_BASE} ${isBingo ? BUTTON_PRIMARY : BUTTON_SECONDARY}`}
      >
        New game
      </button>
    </div>
  );
}
