import { useMemo } from 'react';
import { useGameStore } from '../../store/game';
import { GameState } from '../../types/room';
import GameFinalized from './GameFinalized';
import GameInitializing from './GameInitializing';
import GameInProgress from './GameInProgress';
import GameIntermission from './GameIntermission';

const Gameplay = () => {
  const { gameInfo } = useGameStore();

  const gamePart = useMemo(() => {
    switch (gameInfo.gameState) {
      case GameState.INITIALIZING:
        return <GameInitializing />;

      case GameState.IN_PROGRESS:
        return <GameInProgress />;

      case GameState.INTERMISSION:
        return <GameIntermission />;

      case GameState.FINALIZED:
        return <GameFinalized />;

      default:
        return <>Ти цього не повинен бачити. Розробник даун</>;
    }
  }, [gameInfo.gameState]);

  return gamePart;
};

export default Gameplay;
