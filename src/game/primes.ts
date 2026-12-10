/** The 25 primes below 100, in board order (row by row, left to right). */
export const PRIMES = [
  2, 3, 5, 7, 11,
  13, 17, 19, 23, 29,
  31, 37, 41, 43, 47,
  53, 59, 61, 67, 71,
  73, 79, 83, 89, 97,
] as const;

export type Prime = (typeof PRIMES)[number];

/** Number of cells per row and per column. */
export const BOARD_SIZE = 5;

/** Runtime type guard: true only for one of the 25 primes on the board. */
export function isBoardPrime(value: unknown): value is Prime {
  return PRIMES.some((prime) => prime === value);
}
