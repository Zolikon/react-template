import { useEffect, useMemo, useReducer, useRef, type ReactNode, type RefObject } from 'react';
import { fetchPrime, toDrawFailure } from '../api/fetchPrime.ts';
import { GameActionsContext, GameStateContext, type GameActions } from './gameContext.ts';
import { gameReducer, initialGameState, selectDerived } from './gameReducer.ts';

/**
 * Aborts the in-flight request, if any, and forgets it. Shared by cancel,
 * newGame and the unmount cleanup. Module level, so it is not a dependency.
 */
function abortInFlight(controllerRef: RefObject<AbortController | null>): void {
  controllerRef.current?.abort();
  controllerRef.current = null;
}

type GameProviderProps = {
  children: ReactNode;
};

export function GameProvider({ children }: GameProviderProps) {
  const [state, dispatch] = useReducer(gameReducer, initialGameState);
  const controllerRef = useRef<AbortController | null>(null);

  // Created once: `dispatch` and `controllerRef` never change, so consumers of
  // GameActionsContext never re-render because of a new actions object.
  const actions = useMemo<GameActions>(() => {
    async function runDraw(): Promise<void> {
      if (controllerRef.current !== null) {
        return; // a request is already running (double-click guard)
      }
      const controller = new AbortController();
      controllerRef.current = controller;
      dispatch({ type: 'drawStarted' });
      try {
        const prime = await fetchPrime(controller.signal);
        if (!controller.signal.aborted) {
          dispatch({ type: 'drawSucceeded', prime });
        }
      } catch (error) {
        // Aborted by the user (Cancel, New game, unmount): not an error, dispatch nothing.
        if (!controller.signal.aborted) {
          dispatch({ type: 'drawFailed', failure: toDrawFailure(error) });
        }
      } finally {
        // Only clear the ref if a newer draw has not replaced this controller.
        if (controllerRef.current === controller) {
          controllerRef.current = null;
        }
      }
    }

    return {
      draw() {
        void runDraw();
      },
      cancel() {
        abortInFlight(controllerRef);
        dispatch({ type: 'drawCancelled' });
      },
      newGame() {
        abortInFlight(controllerRef);
        dispatch({ type: 'newGame' });
      },
    };
  }, []);

  // Abort a running request when the provider unmounts. The dispatch keeps the
  // state consistent if it outlives the effect; it is a no-op after a real unmount
  // and under StrictMode's simulated one, which runs when nothing is in flight.
  useEffect(() => {
    return () => {
      abortInFlight(controllerRef);
      dispatch({ type: 'drawCancelled' });
    };
  }, []);

  // Derived during render from the single source of truth (state.draws).
  const value = { ...state, ...selectDerived(state.draws) };

  return (
    <GameStateContext value={value}>
      <GameActionsContext value={actions}>{children}</GameActionsContext>
    </GameStateContext>
  );
}
