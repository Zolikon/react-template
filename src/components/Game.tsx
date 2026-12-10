import { useRef } from 'react';
import { useGameState } from '../game/gameContext.ts';
import { PRIMES, type Prime } from '../game/primes.ts';
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts';
import { Board } from './Board.tsx';
import { DrawControls } from './DrawControls.tsx';
import { DrawHistory } from './DrawHistory.tsx';
import { ErrorMessage } from './ErrorMessage.tsx';
import { GameFooter } from './GameFooter.tsx';

function describeDraw(lastDraw: Prime | null, isRepeat: boolean, isBingo: boolean): string {
  if (lastDraw === null) {
    return '';
  }
  const result = isRepeat ? `Drew ${lastDraw}, already marked.` : `Drew ${lastDraw}.`;
  return isBingo ? `${result} Bingo!` : result;
}

export function Game() {
  const { draws, marked, lastDraw, isLastDrawRepeat, isBingo } = useGameState();
  // Shared by DrawControls (owner of the button) and GameFooter (focuses it after New game).
  const drawButtonRef = useRef<HTMLButtonElement>(null);

  useDocumentTitle(`Prime Bingo ${marked.size}/${PRIMES.length}`);

  return (
    <main className="min-h-screen bg-slate-100 py-6 text-slate-900">
      <div className="mx-auto w-120 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-2xl font-bold tracking-tight">Prime Bingo</h1>
        <DrawControls drawButtonRef={drawButtonRef} />
        <ErrorMessage />
        <Board />
        <DrawHistory />
        <GameFooter drawButtonRef={drawButtonRef} />
        {/* Always rendered so screen readers register it before content arrives.
            The key makes a repeated identical message a new node, so it is announced again. */}
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          <p key={draws.length}>{describeDraw(lastDraw, isLastDrawRepeat, isBingo)}</p>
        </div>
      </div>
    </main>
  );
}
