import { FormEvent } from 'react';
import useGameSocket from '../../hooks/useGameSocket';
import { useGameStore } from '../../store/game';
import { EventType } from '../../types/ws';
import IconSave from '../common/IconSave.tsx';

const Header = () => {
  const { player, changePlayerName } = useGameStore();
  const { sendSocketEvent } = useGameSocket();

  const saveName = (e: FormEvent) => {
    e.preventDefault();

    sendSocketEvent(EventType.CHANGE_USER, { name: player?.name });
    player?.name && localStorage.setItem('playerName', player.name);
  };

  const handleChangeName = (value: string) => {
    changePlayerName(value);
  };

  return (
    <div className="w-full p-12 bg-[#181818] flex justify-between">
      <p className="text-4xl">UAlias</p>

      <form className="flex items-center gap-4" onSubmit={saveName}>
        <p>Нік: </p>

        <input
          type="text"
          value={player?.name ?? ''}
          onChange={(e) => handleChangeName(e.target.value)}
        />

        <IconSave
          className="size-4 fill-white cursor-pointer"
          onClick={saveName}
        />
      </form>
    </div>
  );
};

export default Header;
