import { useGameState } from '../game/gameContext.ts';
import { PRIMES } from '../game/primes.ts';
import { Cell } from './Cell.tsx';

export function Board() {
  const { marked, winningPrimes, lastDraw } = useGameState();

  return (
    // role="list": Safari drops list semantics when list-style is none (Tailwind's reset).
    <ul role="list" aria-label="Bingo board" className="mt-3 grid grid-cols-5 gap-2">
      {PRIMES.map((prime) => (
        <Cell
          key={prime}
          value={prime}
          isMarked={marked.has(prime)}
          isLastDraw={prime === lastDraw}
          isWinning={winningPrimes.has(prime)}
        />
      ))}
    </ul>
  );
}
