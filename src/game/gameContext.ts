import { createContext, useContext } from 'react';
import type { GameDerived, GameState } from './gameReducer.ts';

/** What components read: the stored state plus the values derived from it. */
export type GameStateValue = GameState & GameDerived;

/** Referentially stable for the lifetime of the provider. */
export type GameActions = {
  draw: () => void;
  cancel: () => void;
  newGame: () => void;
};

export const GameStateContext = createContext<GameStateValue | null>(null);
export const GameActionsContext = createContext<GameActions | null>(null);

export function useGameState(): GameStateValue {
  const value = useContext(GameStateContext);
  if (value === null) {
    throw new Error('useGameState must be used inside <GameProvider>');
  }
  return value;
}

export function useGameActions(): GameActions {
  const value = useContext(GameActionsContext);
  if (value === null) {
    throw new Error('useGameActions must be used inside <GameProvider>');
  }
  return value;
}
