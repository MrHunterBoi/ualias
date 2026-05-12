import { useState } from 'react';
import useGameSocket from '../../hooks/useGameSocket';
import { useGameStore } from '../../store/game';
import { EventType } from '../../types/ws';

const Settings = () => {
  const { sendSocketEvent } = useGameSocket();
  const { clientInfo, gameInfo } = useGameStore();

  const [formData, setFormData] = useState({
    pack: 'Пак 1',
    roundTime: gameInfo.roundTime || 90,
    targetScore: gameInfo.targetScore || 20,
  });

  const handleClickStart = () => {
    if (!clientInfo?.isRoomReady) {
      return;
    }

    sendSocketEvent(EventType.ROUND_START, formData);
  };

  return (
    <div className="p-8 rounded-lg bg-[#181818] flex flex-col w-fit min-w-80 max-w-[600px] justify-center gap-4">
      <p className="text-2xl mb-2 text-center">Налаштування кімнати</p>

      <div className="flex justify-between text-xl">
        <p>Пак: </p>

        <select
          onChange={(e) => setFormData({ ...formData, pack: e.target.value })}
        >
          <option>Пак 1</option>

          <option>Пак 2</option>
        </select>
      </div>

      <div className="flex justify-between text-xl">
        <p>Час на раунд: </p>

        <div className="flex">
          <input
            value={formData.roundTime}
            onChange={(e) =>
              setFormData({ ...formData, roundTime: +e.target.value })
            }
            type="number"
            className="w-12 text-right [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            max={300}
            min={0}
          />

          <p>с</p>
        </div>
      </div>

      <div className="flex justify-between text-xl">
        <p>Очок для виграшу: </p>

        <input
          value={formData.targetScore}
          onChange={(e) =>
            setFormData({ ...formData, targetScore: +e.target.value })
          }
          type="number"
          className="w-12 text-right [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          max={300}
          min={0}
        />
      </div>

      <button
        className={`hover:brightness-125 duration-300 ${clientInfo?.isRoomReady ? 'cursor-pointer' : 'cursor-not-allowed'}`}
        style={{
          backgroundColor: clientInfo?.isRoomReady ? '#048706' : '#141414',
        }}
        onClick={handleClickStart}
      >
        {clientInfo?.isRoomReady ? 'ПОГНАЛИ' : 'Почекай інших нє?'}
      </button>
    </div>
  );
};

export default Settings;
