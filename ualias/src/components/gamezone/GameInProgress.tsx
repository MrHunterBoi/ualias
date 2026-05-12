import { useEffect, useMemo } from 'react';
import useGameSocket from '../../hooks/useGameSocket';
import { useGameStore } from '../../store/game';
import { EventType } from '../../types/ws';
import { capitalizeString } from '../../util/string';
import { numberToTimer } from '../../util/time';

const GameInProgress = () => {
  const { sendSocketEvent } = useGameSocket();
  const { updateRoundTimer, gameInfo, clientInfo } = useGameStore();

  useEffect(() => {
    if (gameInfo.timers.roundTimer <= 0) {
      return;
    }

    const timer = setInterval(() => {
      updateRoundTimer(gameInfo.timers.roundTimer - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [gameInfo.gameState, gameInfo.timers.roundTimer]);

  const isShowingTimer = useMemo(
    () => gameInfo.timers.roundTimer > 0,
    [gameInfo.timers.roundTimer],
  );

  const handleAnswer = (answer: number) => {
    sendSocketEvent(EventType.SEND_ANSWER, { answer });
  };

  return (
    <div className="flex flex-col h-full items-center gap-4">
      <div className="p-8 rounded-lg bg-[#181818] w-fit min-w-80 max-w-[600px]">
        <p
          className={`text-center ${isShowingTimer ? 'text-6xl' : 'text-5xl'}`}
        >
          {isShowingTimer
            ? numberToTimer(gameInfo.timers.roundTimer)
            : 'Відповідайте заїбали'}
        </p>
      </div>

      <div className="flex flex-col flex-1 items-center gap-4">
        {(clientInfo.isGuessing || !clientInfo.isTeamGuessing) && (
          <div className="p-8 rounded-lg bg-[#181818] w-fit min-w-80 max-w-[600px] flex flex-col gap-4">
            {gameInfo.roundInfo.word && (
              <p className="text-5xl text-center">
                {capitalizeString(gameInfo.roundInfo.word)}
              </p>
            )}

            {!clientInfo.isTeamGuessing && (
              <p className="text-center">(Тихосінько нахуй)</p>
            )}
          </div>
        )}

        {clientInfo.isGuessing && (
          <div className="grid grid-cols-2 gap-4 w-full">
            <button
              className="bg-[#048706] hover:brightness-125 duration-300"
              onClick={() => handleAnswer(1)}
            >
              Є
            </button>

            <button
              className="bg-[#870404] hover:brightness-125 duration-300"
              onClick={() => handleAnswer(-1)}
            >
              В пізду
            </button>
          </div>
        )}

        <div className="p-8 rounded-lg bg-[#181818] flex flex-col w-fit min-w-80 max-w-[600px] justify-center">
          <p className="text-center text-5xl mb-4">Відповіді</p>

          {Object.entries(gameInfo.roundInfo.guesses || {}).map(
            ([word, value]) => (
              <p
                className={`text-center ${value > 0 ? 'text-[#048706]' : 'text-[#870404]'}`}
              >
                {capitalizeString(word)}
              </p>
            ),
          )}
        </div>
      </div>
    </div>
  );
};

export default GameInProgress;
