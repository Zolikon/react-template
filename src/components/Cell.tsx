import type { Prime } from '../game/primes.ts';

type CellProps = {
  value: Prime;
  isMarked: boolean;
  isLastDraw: boolean;
  isWinning: boolean;
};

function cellColors(isMarked: boolean, isWinning: boolean): string {
  if (isWinning) {
    return 'border-emerald-700 bg-emerald-700 text-white';
  }
  if (isMarked) {
    return 'border-slate-900 bg-slate-900 text-white';
  }
  return 'border-slate-300 bg-white text-slate-900';
}

export function Cell({ value, isMarked, isLastDraw, isWinning }: CellProps) {
  const ring = isLastDraw ? 'ring-2 ring-slate-900 ring-offset-2' : '';

  return (
    <li
      className={`flex h-14 items-center justify-center rounded-lg border text-lg font-semibold tabular-nums motion-safe:transition-colors motion-safe:duration-300 ${cellColors(isMarked, isWinning)} ${ring}`}
    >
      {value}
      {isMarked && <span className="sr-only">{isWinning ? ', marked, winning line' : ', marked'}</span>}
    </li>
  );
}
