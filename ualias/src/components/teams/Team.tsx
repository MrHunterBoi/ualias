import { FC, MouseEvent } from 'react';
import useGameSocket from '../../hooks/useGameSocket';
import { useGameStore } from '../../store/game';
import { GameState } from '../../types/room';
import { ITeam } from '../../types/team';
import { EventType } from '../../types/ws';
import IconCrown from '../common/IconCrown';
import IconTick from '../common/IconTick';
import IconTrash from '../common/IconTrash';

interface TeamProps {
  team: ITeam;
}

const Team: FC<TeamProps> = ({ team }) => {
  const { roomInfo, gameInfo, clientInfo } = useGameStore();
  const { sendSocketEvent } = useGameSocket();

  const onTeamClick = () => {
    if (team.id === clientInfo.currentTeam?.id) {
      return;
    }

    sendSocketEvent(EventType.CHANGE_TEAM, { teamId: team.id });
  };

  const onTrashClick = (e: MouseEvent<SVGElement>) => {
    e.stopPropagation();

    sendSocketEvent(EventType.REMOVE_TEAM, { teamId: team.id });
  };

  return (
    <div
      style={{ backgroundColor: team.color }}
      className={`p-4 rounded-xl flex flex-col gap-4 min-h-40 transition-[filter] hover:brightness-125 duration-300 ${clientInfo.currentTeam?.id === team.id ? 'border-2 border-white' : 'cursor-pointer'}`}
      onClick={onTeamClick}
    >
      <div className="flex justify-between">
        <p>{team.name}</p>

        {gameInfo.gameState === GameState.WAITING && clientInfo.isRoomAdmin && (
          <IconTrash
            className="fill-white size-4 cursor-pointer hover:fill-gray-500 duration-150"
            onClick={onTrashClick}
          />
        )}
      </div>

      {team.players.length > 0 ? (
        <div className="flex flex-col gap-2">
          <p className="text-center mb-2">Гравці:</p>

          {team.players.length > 0 &&
            team.players.map((player) => (
              <div className="flex justify-between relative" key={player}>
                <p className="text-xl" key={roomInfo.players[player]?.id}>
                  {roomInfo.players[player]?.name}
                </p>

                <div className="flex gap-2 items-center">
                  {roomInfo.roomAdminId === roomInfo.players[player]?.id && (
                    <IconCrown className="size-6 fill-white" />
                  )}

                  {(gameInfo.gameState === GameState.WAITING ||
                    gameInfo.gameState === GameState.INTERMISSION) && (
                    <div className="size-8 rounded-md bg-[#181818] p-1">
                      {roomInfo.players[player]?.isReady && (
                        <IconTick className="size-6 fill-green-500" />
                      )}
                    </div>
                  )}
                </div>

                {gameInfo.roundInfo.nextGuesser === player && (
                  <i className="absolute border-transparent border-r-white border-[16px] inline-block -right-10 animate-[bounce-x_3s_ease-in-out_infinite]" />
                )}
              </div>
            ))}
        </div>
      ) : (
        <p className="text-center text-xl">НЕМАЄ ГРАВЦІВ</p>
      )}
    </div>
  );
};

export default Team;
