import { Game } from './components/Game.tsx';
import { GameProvider } from './game/GameProvider.tsx';

function App() {
  return (
    <GameProvider>
      <Game />
    </GameProvider>
  );
}

export default App;
