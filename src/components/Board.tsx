import { useBingo } from "./GameContext";
import NumberBoard from "./NumberBoard";

const Board = () => {
    const { currentDraw, drawNewNumber, errorMessage, isDrawInProgress, newGame, isGameWon } = useBingo();

    return <div className="w-1/2 h-4/5 grid grid-cols-1 grid-rows-8 rounded-xl shadow-xl p-4">
        <div className="font-bold text-2xl row-span-1 p-2">Prime Bingo</div>
        <div className="flex items-center justify-start gap-2 row-span-1">
            <button disabled={isGameWon || isDrawInProgress} className="disabled:bg-gray-600 disabled:cursor-not-allowed bg-gray-800 text-gray-200 font-bold text-2xl rounded p-2 cursor-pointer w-[10rem]" onClick={() => drawNewNumber()}>{!isDrawInProgress ? "Draw" : "Drawing..."}</button>
            {currentDraw ?
                <p>Last draw: <strong className="text-xl">{currentDraw}</strong></p>
                :
                <p>Let's play</p>
            }
        </div>
        <div className="row-span-1">
            {errorMessage && <p className="bg-red-200 text-red-600 p-2 rounded">Something went wrong (500). Press Draw to try again.</p>}
        </div>
        <NumberBoard />

        <div className="row-span-1">

            <button className="bg-gray-800 text-gray-200 font-bold text-2xl rounded p-2 cursor-pointer w-[10rem]" onClick={newGame}>New game</button>
        </div>


    </div>
}

export default Board;