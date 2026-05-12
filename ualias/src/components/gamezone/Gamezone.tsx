import { useGameStore } from '../../store/game';
import { GameState } from '../../types/room';
import Gameplay from './Gameplay';
import Settings from './Settings';
import Waiting from './Waiting';

const Gamezone = () => {
  const { clientInfo, gameInfo } = useGameStore();

  return (
    <div className="col-span-3 flex justify-center items-center">
      {gameInfo.gameState === GameState.WAITING ? (
        clientInfo.isRoomAdmin ? (
          <Settings />
        ) : (
          <Waiting />
        )
      ) : (
        <Gameplay />
      )}
    </div>
  );
};

export default Gamezone;
