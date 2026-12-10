import type { DrawFailure } from '../game/drawFailure.ts';
import { useGameState } from '../game/gameContext.ts';

function describeFailure(failure: DrawFailure): string {
  switch (failure.kind) {
    case 'http':
      return failure.status === 429
        ? 'Server is busy (429). Wait a moment, then press Draw.'
        : `Something went wrong (${failure.status}). Press Draw to try again.`;
    case 'network':
      return 'Could not reach the server. Press Draw to try again.';
    case 'timeout':
      return 'The request timed out. Press Draw to try again.';
    case 'invalid-response':
      return 'Unexpected server response. Press Draw to try again.';
  }
}

export function ErrorMessage() {
  const { error, failureCount, isDrawing } = useGameState();

  // The alert container is always rendered with a fixed height, so the board never jumps
  // and screen readers announce the message when it is inserted.
  return (
    <div role="alert" className="mt-3 h-10">
      {error !== null && (
        // The key makes a repeated identical failure a new node, so the alert is announced again.
        // While a retry runs, the shown error is stale: dim it.
        <p
          key={failureCount}
          className={`flex h-full items-center rounded-lg bg-red-50 px-3 py-1 text-sm leading-4 text-red-800 ring-1 ring-red-200 motion-safe:transition-opacity ${isDrawing ? 'opacity-75' : ''}`}
        >
          {describeFailure(error)}
        </p>
      )}
    </div>
  );
}
