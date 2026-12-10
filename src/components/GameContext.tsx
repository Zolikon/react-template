import { createContext, useContext, useState } from 'react';

enum FieldState {
    NOT_DRAWN,
    DRAWN,
    WINNER
}

type State = {
    grid: number[][];
    gridState: FieldState[][];
    currentDraw: number | null;
    drawnNumbers: number[];
    isDrawInProgress: boolean;
    errorMessage: string | null;
    drawNewNumber: () => Promise<void>;
    newGame: () => void,
    isGameWon: boolean
}

const BingoContext = createContext<State>({
    grid: [],
    gridState: [],
    currentDraw: null,
    drawnNumbers: [],
    errorMessage: null,
    isDrawInProgress: false,
    drawNewNumber: () => new Promise<void>(() => { }),
    newGame: () => { },
    isGameWon: false
});

const GRID_WIDTH = 5;
function generatePrimes() {
    let numbers = []
    for (let i = 0; i < 100; i++) {
        numbers.push(0);
    }
    for (let i = 2; i <= 50; i++) {
        let current = i;
        while (current < 101) {
            numbers[current - 1] += 1
            current += i;
        }
    }
    return numbers.map((value, index) => {
        if (index != 0 && value <= 1) {
            return index + 1;
        }
        return 0;
    }).filter(t => t > 0);
}

function splitPrimes(primes: number[]): number[][] {
    let result: number[][] = [];
    for (let i = 0; i < 5; i++) {
        let temp = primes.slice(i * GRID_WIDTH, i * GRID_WIDTH + GRID_WIDTH);
        result.push(temp)
    }
    return result;
}

const BingoContextProvider = ({ children }: React.PropsWithChildren) => {
    const PRIMES: number[] = generatePrimes();
    const GRID: number[][] = splitPrimes(PRIMES);
    const BASE_GRID_STATE = GRID.map(t => t.map(() => FieldState.NOT_DRAWN));
    const [currentDraw, setCurrentDrawn] = useState<number | null>(null);
    const [isDrawInProgress, setIsDrawInProgress] = useState<boolean>(false);
    const [drawnNumbers, setDrawnNumbers] = useState<number[]>([]);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [gridState, setGridState] = useState<FieldState[][]>(BASE_GRID_STATE)
    const [isGameWon, setIsGameWon] = useState<boolean>(false);

    function newGame() {
        setCurrentDrawn(null);
        setErrorMessage(null);
        setDrawnNumbers([]);
        setGridState(BASE_GRID_STATE);
        setIsDrawInProgress(false);
        setIsGameWon(false);
    }

    function handleNumberDrawn(newNumber: number) {
        let index = PRIMES.indexOf(newNumber)
        if (index === -1) {
            return;
        }
        let [row, col] = [Math.floor(index / 5), index % 5]

        setCurrentDrawn(newNumber);
        setDrawnNumbers(c => [newNumber, ...c])
        let newGridState = gridState;
        newGridState[row][col] = FieldState.DRAWN;
        checkForWin(newGridState)
    }

    function checkForWin(newGridState: FieldState[][]) {
        for (let rowIndex = 0; rowIndex < GRID_WIDTH; rowIndex++) {
            let currentRow = newGridState[rowIndex];
            if (!currentRow.some(c => c === FieldState.NOT_DRAWN)) {
                newGridState[rowIndex] = currentRow.map(() => FieldState.WINNER)
                setGridState(newGridState);
                setIsGameWon(true);
                return;
            }
        }

        for (let colIndex = 0; colIndex < GRID_WIDTH; colIndex++) {
            let isWinningColumn = true;
            for (let rowIndex = 0; rowIndex < GRID_WIDTH; rowIndex++) {
                if (newGridState[rowIndex][colIndex] === FieldState.NOT_DRAWN) {
                    isWinningColumn = false;
                    break;
                }
            }
            if (isWinningColumn) {
                for (let rowIndex = 0; rowIndex < GRID_WIDTH; rowIndex++) {
                    newGridState[rowIndex][colIndex] = FieldState.WINNER;
                }
                setGridState(newGridState);
                setIsGameWon(true);
                return;
            }
        }

        setGridState(newGridState);
    }

    async function drawNewNumber(): Promise<void> {
        try {
            setIsDrawInProgress(true)
            setErrorMessage(null);
            const res = await fetch("https://5bndqtlzzj7yf7qz75r6dnkabm0autdm.lambda-url.eu-central-1.on.aws/api/data");
            if (!res.ok) {
                throw new Error("Something went wrong");
            }
            const { number } = await res.json()
            handleNumberDrawn(number)
        } catch (err) {
            setErrorMessage(String(err));
        } finally {
            setIsDrawInProgress(false);
        }
    }

    return (
        <BingoContext value={{
            grid: GRID,
            gridState,
            currentDraw,
            drawnNumbers,
            errorMessage,
            isDrawInProgress,
            drawNewNumber,
            newGame,
            isGameWon
        }}>
            {children}
        </BingoContext>
    );
};

const useBingo = () => {
    return useContext(BingoContext);
}

export { BingoContext, BingoContextProvider, useBingo, FieldState };
export type { State };