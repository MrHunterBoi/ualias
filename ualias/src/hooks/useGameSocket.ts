import { useGameStore } from '../store/game';
import { EventType } from '../types/ws';

const useGameSocket = () => {
  const { socket } = useGameStore();

  const sendSocketEvent = (event: EventType, data: any) => {
    socket.current?.send(JSON.stringify({ type: event, payload: data }));
  };

  return { sendSocketEvent };
};

export default useGameSocket;
