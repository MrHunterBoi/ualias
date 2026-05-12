import { useEffect } from 'react';
import { useGameStore } from '../store/game';

const useWS = () => {
  const { socket: connection, updateGameRoom } = useGameStore();

  useEffect(() => {
    const playerId = localStorage.getItem('playerId');
    const playerName = localStorage.getItem('playerName');

    const url = new URL(`wss://${import.meta.env.VITE_API_URL}/api`);
    playerId && url.searchParams.append('playerId', playerId);
    playerName && url.searchParams.append('playerName', playerName);

    const socket = new WebSocket(url);

    socket.addEventListener('open', () => {
      socket.send('Connection established');
    });

    socket.addEventListener('message', (event) => {
      const data = JSON.parse(event.data);

      if (data.playerId) {
        const player = data?.roomInfo?.players?.[data.playerId];

        if (player) {
          localStorage.setItem('playerId', player.id);
          localStorage.setItem('playerName', player.name);
        }
      }

      console.log('Message from server ', data);
      updateGameRoom(data);
    });

    connection.current = socket;

    return () => connection.current?.close();
  }, []);
};

export default useWS;
