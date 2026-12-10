import { useBingo } from "./GameContext";
import NumberCard from "./NumberCard";

const NumberBoard = () => {
    const { grid, gridState } = useBingo();


    return <div className="flex flex-col w-full justify-center items-center row-span-4">
        {grid.map((row, rowIndex) => (
            <div key={rowIndex} className="flex w-full gap-2 items-center justify-center">
                {row.map((element, colIndex) => (
                    <NumberCard key={element} number={element} state={gridState[rowIndex][colIndex]} />
                ))}
            </div>
        )
        )
        }

    </div>
}

export default NumberBoard;