# Prime Bingo

A small React app: press **Draw**, get a random prime from a real HTTP API and mark it on a
5×5 board of the 25 primes below 100. Complete a row, a column or a diagonal and you win.

Built with Vite, React 19, TypeScript and Tailwind CSS 4. Plain `fetch`, no other runtime
libraries. Desktop layout only.

## Features

- **Draw** calls `GET /api/data` and shows the result as "Last draw". While the request runs the
  button reads `Drawing...` and is disabled. A **Cancel** button stops a running request
  (a cancelled draw is not an error). Requests time out after 5 seconds.
- Errors (HTTP status, network, timeout, unexpected body) show a short message. Nothing is
  marked, and the message disappears on the next successful draw.
- The board marks every drawn prime. The most recent draw has a ring. Cells in a completed line
  turn green.
- "Drawn (n): ..." lists every draw, newest first, repeats included.
- "Bingo!" on a full row, column or diagonal. Draw is then disabled. **New game** starts over.
- The browser tab title shows the marked count, e.g. `Prime Bingo 7/25`.
- Accessible: screen readers hear each draw result, errors are announced, a pending draw is announced, focus moves to
  the "Bingo!" message on Bingo (never to **New game**) and back to **Draw** after New game, a cancel or a finished draw.

## Scripts

```sh
npm install      # install dependencies
npm run dev      # start the dev server (http://localhost:5173)
npm run build    # type-check (tsc -b) and build into dist/
npm run preview  # serve the production build
npm run lint     # ESLint
npm test         # unit tests (node:test; Node 22.18+ runs the .ts files directly)
```

## Structure

```text
src/
  api/fetchPrime.ts         fetch + 5 s timeout + runtime validation
  game/primes.ts            the 25 primes, Prime type, isBoardPrime guard, BOARD_SIZE
  game/drawFailure.ts       DrawFailure type
  game/bingo.ts             winning lines (rows, columns, diagonals), isBingo (no React)
  game/gameReducer.ts       reducer with typed actions + selectDerived (no React)
  game/gameContext.ts       state and actions contexts, useGameState / useGameActions
  game/GameProvider.tsx     useReducer, AbortController ref, stable actions
  hooks/useDocumentTitle.ts tab title effect
  components/               Game, DrawControls, ErrorMessage, Board, Cell, DrawHistory, GameFooter,
                            isFocusLost
tests/                      node:test unit tests for bingo.ts, gameReducer.ts and fetchPrime.ts
```

State is four values: the list of draws, whether a request is running, the current error and a
failure counter (so the UI can tell a repeated identical failure apart). Marked cells, the last
draw, winning primes and Bingo are derived from the list during render.
