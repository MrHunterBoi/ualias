import { useMemo } from 'react';
import useGameSocket from '../../hooks/useGameSocket';
import { useGameStore } from '../../store/game';
import { EventType } from '../../types/ws';
import { capitalizeString } from '../../util/string';

const GameIntermission = () => {
  const { sendSocketEvent } = useGameSocket();
  const { gameInfo, roomInfo, clientInfo, player } = useGameStore();

  const teamScoreDelta = useMemo(() => {
    return Object.values(gameInfo.roundInfo.guesses || {}).reduce(
      (acc, value) => acc + value,
      0,
    );
  }, [gameInfo.roundInfo.guesses]);

  const getColorClassForValue = (value: number) => {
    if (value > 0) {
      return 'text-[#048706]';
    } else if (value < 0) {
      return 'text-[#870404]';
    }

    return '';
  };

  const handleUpdateWordValue = (word: string, value: number) => {
    sendSocketEvent(EventType.UPDATE_ROOM_INFO, {
      guesses: {
        ...gameInfo.roundInfo.guesses,
        [word]: (gameInfo.roundInfo.guesses[word] || 0) + value,
      },
    });
  };

  const prevTeam = useMemo(
    () => roomInfo.teams.find((t) => gameInfo.roundInfo.prevTeam === t.id),
    [roomInfo.teams, gameInfo.roundInfo.prevTeam],
  );

  const handleStartGame = () => {
    if (clientInfo.isRoomReady) {
      sendSocketEvent(EventType.RESUME_GAME, {});
    }
  };

  const handleClickReady = () => {
    sendSocketEvent(EventType.CHANGE_USER, { isReady: !player?.isReady });
  };

  return (
    <div className="grid grid-cols-5 gap-8 h-full w-full">
      <div className="flex flex-col w-fit min-w-80 max-w-[600px] h-fit col-span-2 gap-6">
        <div className="p-8 rounded-lg bg-[#181818] justify-center">
          <p className="text-center text-4xl mb-4">Очки</p>

          {roomInfo.teams.map((team) => {
            const isPrevTeam = gameInfo.roundInfo.prevTeam === team.id;

            return (
              <div className="flex justify-between" key={team.id}>
                <p style={{ color: team.color }}>{team.name}</p>

                <div>
                  {isPrevTeam ? team.points + teamScoreDelta : team.points}{' '}
                  {isPrevTeam && (
                    <span className={getColorClassForValue(teamScoreDelta)}>
                      ({teamScoreDelta > 0 ? '+' : ''}
                      {teamScoreDelta})
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {clientInfo.isRoomAdmin ? (
          <button
            className={`hover:brightness-125 duration-300 ${clientInfo.isRoomReady ? 'bg-[#048706]' : 'bg-[#141414] cursor-not-allowed'}`}
            onClick={handleStartGame}
          >
            {clientInfo.isRoomReady ? 'ГО' : 'Та почекай на інших заєбав'}
          </button>
        ) : (
          <button
            className="hover:brightness-125 duration-300"
            style={{
              backgroundColor: player?.isReady ? '#870404' : '#048706',
            }}
            onClick={handleClickReady}
          >
            {player?.isReady ? 'Та падажжи' : 'Готовий'}
          </button>
        )}
      </div>

      {Object.keys(gameInfo.roundInfo.guesses).length > 0 && (
        <div className="flex flex-col h-full items-center gap-8 col-span-3">
          <div className="p-8 rounded-lg bg-[#181818] w-fit min-w-80 max-w-[600px]">
            <p className="text-center text-6xl">
              Результати команди{' '}
              <span style={{ color: prevTeam?.color }}>{prevTeam?.name}</span>
            </p>
          </div>

          <div className="p-8 rounded-lg bg-[#181818] flex flex-col w-fit min-w-80 max-w-[600px] justify-center gap-2">
            <p className="text-center text-4xl mb-4">Відповіді</p>

            {Object.entries(gameInfo.roundInfo.guesses).map(([word, value]) => (
              <div className="flex justify-between" key={word}>
                <p className={`text-center ${getColorClassForValue(value)}`}>
                  {capitalizeString(word)}
                </p>

                <div className="flex gap-4 items-center">
                  <p>{value}</p>

                  {clientInfo?.isRoomAdmin && (
                    <div className="flex flex-col">
                      <i
                        className="border-[#048706] border-r-[3px] border-b-[3px] p-1 inline-block -rotate-[135deg] cursor-pointer"
                        onClick={() => {
                          handleUpdateWordValue(word, 1);
                        }}
                      />

                      <i
                        className="border-[#870404] border-r-[3px] border-b-[3px] p-1 inline-block rotate-45  cursor-pointer"
                        onClick={() => {
                          handleUpdateWordValue(word, -1);
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default GameIntermission;
