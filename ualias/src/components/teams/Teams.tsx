import { useGameStore } from '../../store/game';
import { GameState } from '../../types/room';
import Team from './Team';
import TeamNew from './TeamNew';

const Teams = () => {
  const { roomInfo, clientInfo, gameInfo } = useGameStore();

  return (
    <div className="flex flex-col gap-4 bg-[#202020] p-1 rounded-lg">
      {roomInfo.teams.map((team) => (
        <Team key={team.id} team={team} />
      ))}

      {gameInfo.gameState === GameState.WAITING && clientInfo.isRoomAdmin && (
        <TeamNew />
      )}
    </div>
  );
};

export default Teams;
