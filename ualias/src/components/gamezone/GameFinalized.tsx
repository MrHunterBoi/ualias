import { useMemo } from 'react';
import useGameSocket from '../../hooks/useGameSocket';
import { useGameStore } from '../../store/game';
import { EventType } from '../../types/ws';

const GameFinalized = () => {
  const { sendSocketEvent } = useGameSocket();
  const { roomInfo, clientInfo } = useGameStore();

  const winnerTeam = useMemo(() => {
    return roomInfo.teams.reduce((acc, team) => {
      return team.points > acc.points ? team : acc;
    });
  }, [roomInfo.teams]);

  return (
    <div className="flex flex-col h-full items-center gap-8 col-span-3">
      <div className="p-8 rounded-lg bg-[#181818] w-fit min-w-80 max-w-[600px]">
        <p className="text-center text-6xl">
          ПЕРЕМОГА КОМАНДИ{' '}
          <span style={{ color: winnerTeam.color }}>{winnerTeam.name}</span>
        </p>
      </div>

      <div className="p-8 rounded-lg bg-[#181818] flex flex-col w-fit min-w-80 max-w-[600px] justify-center gap-2">
        <p className="text-center text-4xl mb-4">Очки</p>

        {roomInfo.teams.map((team) => (
          <div className="flex justify-between" key={team.id}>
            <p style={{ color: team.color }}>{team.name}</p>

            <p>{team.points}</p>
          </div>
        ))}
      </div>

      {clientInfo?.isRoomAdmin && (
        <button
          className="bg-[#048706] hover:brightness-125 duration-300"
          onClick={() => sendSocketEvent(EventType.START_NEW, {})}
        >
          Давай по новій
        </button>
      )}
    </div>
  );
};

export default GameFinalized;
