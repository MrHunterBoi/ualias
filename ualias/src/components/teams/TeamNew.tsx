import useGameSocket from '../../hooks/useGameSocket';
import { useGameStore } from '../../store/game';
import { EventType } from '../../types/ws';
import IconPlus from '../common/IconPlus';

const TeamNew = () => {
  const { sendSocketEvent } = useGameSocket();
  const { player } = useGameStore();

  const addTeam = () => {
    sendSocketEvent(EventType.CREATE_TEAM, { user: player });
  };

  return (
    <div
      className="p-4 rounded-xl min-h-10 bg-[#181818] hover:brightness-125 duration-300 flex items-center justify-center cursor-pointer"
      onClick={addTeam}
    >
      <IconPlus className="fill-white size-8" />
    </div>
  );
};

export default TeamNew;
