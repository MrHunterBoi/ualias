import { MutableRefObject } from 'react';
import { create } from 'zustand';
import { GameState, IClientRoom } from '../types/room';

interface IGameStore extends IClientRoom {
  socket: MutableRefObject<WebSocket | null>;
  updateGameRoom: (gameroomInfo: Partial<IClientRoom>) => void;
  updateInitTimer: (value: number) => void;
  updateRoundTimer: (value: number) => void;
  changePlayerName: (name: string) => void;
}

export const useGameStore = create<IGameStore>((set) => ({
  socket: { current: null },
  roomInfo: {
    players: {},
    teams: [],
    roomAdminId: '',
  },
  gameInfo: {
    targetScore: 0,
    roundTime: 0,
    gameState: GameState.WAITING,
    roundInfo: {
      guesses: {},
      round: 1,
      teamsPlayed: [],
      word: '',
    },
    timers: {
      initTimer: 0,
      roundTimer: 0,
    },
  },
  clientInfo: {},
  playerId: '',

  updateGameRoom: (gameroomInfo) =>
    set((state) => {
      const data = {
        ...state,
        ...gameroomInfo,
      };

      return {
        ...data,
        clientInfo: {
          currentTeam: gameroomInfo.roomInfo?.teams?.find((team) =>
            team.players.includes(state.player?.id || ''),
          ),
          isRoomAdmin: state.player?.id === gameroomInfo.roomInfo?.roomAdminId,
          isRoomReady: Object.values(
            gameroomInfo.roomInfo?.players || {},
          ).every((player) => player.isReady),
          isGuessing:
            gameroomInfo.gameInfo?.roundInfo.nextGuesser === state.player?.id,
          isTeamGuessing:
            gameroomInfo.gameInfo?.roundInfo.nextTeam ===
            state.clientInfo?.currentTeam?.id,
        },
        ...(data.playerId && {
          player: gameroomInfo.roomInfo?.players[data.playerId],
        }),
      };
    }),

  updateInitTimer: (initTimer: number) =>
    set((state) => ({
      gameInfo: {
        ...state.gameInfo,
        timers: {
          ...state.gameInfo.timers,
          initTimer,
        },
      },
    })),

  updateRoundTimer: (roundTimer: number) =>
    set((state) => ({
      gameInfo: {
        ...state.gameInfo,
        timers: {
          ...state.gameInfo.timers,
          roundTimer,
        },
      },
    })),

  changePlayerName: (name: string) =>
    set((state) => ({
      player: {
        ...state.player!,
        name,
      },
    })),
}));
