import { useEffect } from 'react';
import { useGameStore } from '../../store/game';

const GameInitializing = () => {
  const { gameInfo, updateInitTimer } = useGameStore();

  useEffect(() => {
    if (gameInfo.timers.initTimer <= 1) {
      return;
    }

    let timer = setInterval(() => {
      updateInitTimer(gameInfo.timers.initTimer - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [gameInfo.gameState, gameInfo.timers.initTimer]);

  return (
    <div className="p-8 rounded-lg bg-[#181818] flex flex-col w-fit min-w-80 max-w-[600px] justify-center gap-6">
      <p className="text-2xl text-center">Починаємо через...</p>

      <p className="text-6xl text-center">{gameInfo.timers.initTimer}</p>
    </div>
  );
};

export default GameInitializing;
