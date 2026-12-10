import { BOARD_SIZE, PRIMES, type Prime } from './primes.ts';

/** A winning line: a full row, a full column or a full diagonal. */
export type Line = {
  readonly id: string;
  readonly primes: readonly Prime[];
};

const INDICES = Array.from({ length: BOARD_SIZE }, (_, index) => index);

const ROWS: readonly Line[] = INDICES.map((row) => ({
  id: `row-${row + 1}`,
  primes: PRIMES.slice(row * BOARD_SIZE, row * BOARD_SIZE + BOARD_SIZE),
}));

const COLUMNS: readonly Line[] = INDICES.map((column) => ({
  id: `column-${column + 1}`,
  primes: PRIMES.filter((_, index) => index % BOARD_SIZE === column),
}));

// Extra x5: the two diagonals count as Bingo too.
const DIAGONALS: readonly Line[] = [
  {
    id: 'diagonal-down',
    primes: INDICES.map((index) => PRIMES[index * BOARD_SIZE + index]),
  },
  {
    id: 'diagonal-up',
    primes: INDICES.map((index) => PRIMES[index * BOARD_SIZE + (BOARD_SIZE - 1 - index)]),
  },
];

/** Every line that wins, defined in exactly one place. */
export const LINES: readonly Line[] = [...ROWS, ...COLUMNS, ...DIAGONALS];

function isLineComplete(line: Line, marked: ReadonlySet<number>): boolean {
  return line.primes.every((prime) => marked.has(prime));
}

/** All lines whose primes are all marked. */
export function getCompletedLines(marked: ReadonlySet<number>): readonly Line[] {
  return LINES.filter((line) => isLineComplete(line, marked));
}

/** Plain Bingo check (criterion f5c): true when some line is completely marked. */
export function isBingo(marked: ReadonlySet<number>): boolean {
  return LINES.some((line) => isLineComplete(line, marked));
}
