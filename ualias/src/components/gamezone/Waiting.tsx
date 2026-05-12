import useGameSocket from '../../hooks/useGameSocket';
import { useGameStore } from '../../store/game';
import { EventType } from '../../types/ws';

const Waiting = () => {
  const { clientInfo, player } = useGameStore();
  const { sendSocketEvent } = useGameSocket();

  const handleClickReady = () => {
    sendSocketEvent(EventType.CHANGE_USER, { isReady: !player?.isReady });
  };

  return clientInfo.currentTeam ? (
    <div className="p-8 rounded-lg bg-[#181818] flex flex-col w-fit min-w-80 max-w-[600px] justify-center gap-4">
      <div className="text-4xl text-center">
        Ти в команді
        <p style={{ color: clientInfo.currentTeam?.color }}>
          {clientInfo.currentTeam.name}
        </p>
      </div>

      <button
        className="hover:brightness-125 duration-300"
        style={{
          backgroundColor: player?.isReady ? '#870404' : '#048706',
        }}
        onClick={handleClickReady}
      >
        {player?.isReady ? 'Ой нє' : 'Готовий'}
      </button>
    </div>
  ) : (
    <div className="text-4xl">Зайшов за команду зліва, бистра</div>
  );
};

export default Waiting;
