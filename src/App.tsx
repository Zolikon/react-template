import Board from "./components/Board";
import { BingoContextProvider } from "./components/GameContext";

function App() {
  return <div className="bg-[#ffffff] w-full h-full flex items-center justify-center">
    <BingoContextProvider>
      <Board />
    </BingoContextProvider>
  </div>;
}

export default App
