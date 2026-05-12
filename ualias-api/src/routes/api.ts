import Elysia from 'elysia';
import { v4 as uuid } from 'uuid';
import { housePack } from '../data/packs';
import { GameState, IGameInfo, IRoom } from '../types/room';
import { EventType, RequestBody } from '../types/ws';
import {
  getNotDuplicateRandomFromArray,
  getRandomFromArray,
} from '../util/random';
import { getTeamColor } from '../util/team';

const defaultRoundConfig = {
  round: 1,
  word: '',
  guesses: {},
  teamsPlayed: [],
  nextTeam: '',
  nextGuesser: '',
  prevTeam: '',
  prevGuesser: '',
};

const defaultGameTimers = {
  initTimer: 0,
  roundTimer: 0,
};

const defaultGameConfig: IGameInfo = {
  gameState: GameState.WAITING,
  roundTime: 90,
  targetScore: 20,
  timers: {
    ...defaultGameTimers,
  },
  roundInfo: {
    ...defaultRoundConfig,
  },
};

let room: IRoom = {
  roomInfo: {
    players: {},
    teams: [],
    roomAdminId: '',
  },
  gameInfo: { ...defaultGameConfig },
};

const apiRoutes = new Elysia({ prefix: '/api' }).ws('/', {
  open(ws) {
    const { playerName, playerId } = ws.data.query;

    const player = { id: uuid(), name: 'Даун поміняй нік', isReady: false };

    if (playerName) {
      player.name = playerName;
    }

    if (playerId && !room.roomInfo.players[playerId]) {
      player.id = playerId;
    }

    if (Object.keys(room.roomInfo.players).length === 0) {
      room.roomInfo.roomAdminId = player.id;
      player.isReady = true;
    }

    room.roomInfo.players[player.id] = player;

    ws.data.headers.playerId = player.id;
    ws.data.headers.playerName = player.name;

    ws.subscribe('message');
    ws.send({
      ...room,
      playerId: player.id,
    });
    ws.publish('message', room);
  },

  message(ws, body) {
    const { playerId } = ws.data.headers;
    const { payload, type } = body as RequestBody;

    if (!playerId) {
      return;
    }

    switch (type) {
      case EventType.CREATE_TEAM:
        if (room.roomInfo.roomAdminId !== playerId) {
          return;
        }

        room.roomInfo.teams.push({
          id: uuid(),
          name: `Team ${room.roomInfo.teams.length + 1}`, // TODO: Later. Wayyyy later
          color: getTeamColor(room.roomInfo.teams),
          players: [],
          points: 0,
        });

        break;

      case EventType.REMOVE_TEAM:
        if (room.roomInfo.roomAdminId !== playerId) {
          return;
        }

        room.roomInfo.teams = room.roomInfo.teams.filter(
          (team) => team.id !== payload.teamId,
        );

        break;

      case EventType.CHANGE_TEAM:
        if (room.gameInfo.gameState === GameState.IN_PROGRESS) {
          return;
        }

        const { teamId } = payload;
        const player = room.roomInfo.players[playerId];

        if (!player) {
          return;
        }

        const currentTeamIndex = room.roomInfo.teams.findIndex((team) =>
          team.players.includes(playerId),
        );

        const targetTeamIndex = room.roomInfo.teams.findIndex(
          (team) => team.id === teamId,
        );

        if (targetTeamIndex < 0 || currentTeamIndex === targetTeamIndex) {
          return;
        }

        if (currentTeamIndex > -1) {
          room.roomInfo.teams[currentTeamIndex].players = room.roomInfo.teams[
            currentTeamIndex
          ].players.filter((p) => p !== playerId);
        }

        room.roomInfo.teams[targetTeamIndex].players.push(player.id);

        break;

      case EventType.CHANGE_USER:
        const player2 = room.roomInfo.players[playerId];

        if (!player2) {
          return;
        }

        room.roomInfo.players[player2.id] = {
          ...player2,
          ...payload,
        };

        break;

      case EventType.ROUND_START:
        if (
          room.roomInfo.roomAdminId !== playerId ||
          room.roomInfo.teams.length === 0
        ) {
          return;
        }

        const { roundTime, targetScore } = payload;

        room.gameInfo.gameState = GameState.INTERMISSION;
        room.gameInfo.roundInfo.nextTeam = room.roomInfo.teams[0].id;
        room.gameInfo.roundInfo.nextGuesser = room.roomInfo.teams[0].players[0];
        room.gameInfo.targetScore = targetScore;
        room.gameInfo.roundTime = roundTime;

        break;

      case EventType.SEND_ANSWER:
        if (room.gameInfo.gameState !== GameState.IN_PROGRESS) {
          return;
        }

        const { answer } = payload;

        room.gameInfo.roundInfo.guesses[room.gameInfo.roundInfo.word] = answer;

        if (room.gameInfo.timers.roundTimer <= 0) {
          room.gameInfo.roundInfo.guesses[room.gameInfo.roundInfo.word] =
            answer > 0 ? answer : 0;

          room.gameInfo.gameState = GameState.INTERMISSION;
          room.gameInfo.roundInfo.prevTeam = room.gameInfo.roundInfo.nextTeam;
          room.gameInfo.roundInfo.prevGuesser =
            room.gameInfo.roundInfo.nextGuesser;

          const prevTeamIndex = room.roomInfo.teams.findIndex(
            (t) => t.id === room.gameInfo.roundInfo.prevTeam,
          );

          const nextTeam =
            room.roomInfo.teams[
              (prevTeamIndex + 1) % room.roomInfo.teams.length
            ];

          room.gameInfo.roundInfo.teamsPlayed.push(
            room.gameInfo.roundInfo.prevTeam!,
          );

          if (
            room.gameInfo.roundInfo.teamsPlayed?.length ===
            room.roomInfo.teams.length
          ) {
            room.gameInfo.roundInfo.round++;
          }

          room.gameInfo.roundInfo.nextTeam = nextTeam?.id;
          room.gameInfo.roundInfo.nextGuesser =
            nextTeam.players[
              (room.gameInfo.roundInfo.round - 1) % nextTeam.players.length
            ];
          Object.keys(room.roomInfo.players).forEach((playerId) => {
            if (room.roomInfo.roomAdminId !== playerId) {
              room.roomInfo.players[playerId].isReady = false;
            }
          });
        }

        room.gameInfo.roundInfo.word = getNotDuplicateRandomFromArray(
          housePack,
          Object.keys(room.gameInfo.roundInfo.guesses),
        ); // TODO: Later

        break;

      case EventType.RESUME_GAME:
        if (
          room.roomInfo.roomAdminId !== playerId ||
          room.gameInfo.gameState !== GameState.INTERMISSION
        ) {
          return;
        }

        if (room.gameInfo.roundInfo.prevTeam) {
          const prevTeamIndex = room.roomInfo.teams.findIndex(
            (t) => t.id === room.gameInfo.roundInfo.prevTeam,
          );
          room.roomInfo.teams[prevTeamIndex].points += Object.values(
            room.gameInfo.roundInfo.guesses,
          ).reduce((acc, curr) => acc + curr, 0);
        }

        if (
          room.gameInfo.roundInfo.teamsPlayed?.length ===
          room.roomInfo.teams.length
        ) {
          let maxValue = -Infinity;
          let isDraw = false;

          room.roomInfo.teams.forEach((team) => {
            if (team.points > maxValue) {
              maxValue = team.points;
              isDraw = false;
            } else if (team.points === maxValue) {
              isDraw = true;
            }
          });

          if (!isDraw && maxValue >= room.gameInfo.targetScore) {
            room.gameInfo.gameState = GameState.FINALIZED;

            break;
          }

          room.gameInfo.roundInfo.teamsPlayed = [];
        }

        room.gameInfo.gameState = GameState.INITIALIZING;
        room.gameInfo.timers.initTimer = 3;
        room.gameInfo.timers.roundTimer = room.gameInfo.roundTime;
        room.gameInfo.roundInfo.guesses = {};

        const timer = setInterval(() => {
          room.gameInfo.timers.initTimer--;

          if (room.gameInfo.timers.initTimer === 0) {
            room.gameInfo.gameState = GameState.IN_PROGRESS;
            room.gameInfo.roundInfo.word = getRandomFromArray(housePack); // TODO: Later

            ws.send({
              ...room,
            });
            ws.publish('message', room);

            const roundTimer = setInterval(() => {
              room.gameInfo.timers.roundTimer--;

              if (room.gameInfo.timers.roundTimer === 0) {
                clearInterval(roundTimer);
              }
            }, 1000);

            clearInterval(timer);
          }
        }, 1000);

        break;

      case EventType.START_NEW:
        if (
          room.roomInfo.roomAdminId !== playerId ||
          room.gameInfo.gameState !== GameState.FINALIZED
        ) {
          return;
        }

        room = {
          ...room,
          gameInfo: {
            ...room.gameInfo,
            gameState: GameState.WAITING,
            timers: { ...defaultGameTimers },
            roundInfo: { ...defaultRoundConfig },
          },
        };

        room.roomInfo.teams.forEach((team) => {
          team.points = 0;
        });
        room.gameInfo.gameState = GameState.WAITING;
        Object.keys(room.roomInfo.players).forEach((playerId) => {
          room.roomInfo.players[playerId].isReady =
            room.roomInfo.roomAdminId === playerId;
        });

        break;

      case EventType.UPDATE_ROOM_INFO:
        if (room.roomInfo.roomAdminId !== playerId) {
          return;
        }

        room.gameInfo.roundInfo.guesses = payload.guesses;
        break;

      default:
        break;
    }

    console.log('🔔🔔🔔 ~ file: api.ts:40 ~ room => ', room);
    ws.send(room);
    ws.publish('message', room);
  },

  close(ws) {
    const { playerId } = ws.data.headers;

    if (!playerId) {
      return;
    }

    delete room.roomInfo.players[playerId];

    room.roomInfo.teams.forEach((team) => {
      team.players = team.players.filter((p) => p !== playerId);
    });

    if (room.roomInfo.roomAdminId === playerId) {
      room.roomInfo.roomAdminId =
        Object.keys(room.roomInfo.players)?.[0] ?? undefined;

      if (room.roomInfo.roomAdminId) {
        room.roomInfo.players[room.roomInfo.roomAdminId].isReady = true;
      }
    }

    ws.publish('message', room);
  },
});

export default apiRoutes;
