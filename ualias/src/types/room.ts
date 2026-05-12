import { IPlayer } from './player';
import { ITeam } from './team';

export enum GameState {
  WAITING = 'waiting',
  INITIALIZING = 'initializing',
  IN_PROGRESS = 'in-progress',
  INTERMISSION = 'intermission',
  FINALIZED = 'finalized',
}

export interface IRoom {
  roomInfo: IRoomInfo;
  gameInfo: IGameInfo;
}

export interface IRoomInfo {
  players: Record<string, IPlayer>;
  teams: ITeam[];
  roomAdminId: string;
}

export interface IGameInfo {
  gameState: GameState;
  targetScore: number;
  roundTime: number;
  timers: IGameTimers;
  roundInfo: IRoundInfo;
}

export interface IGameTimers {
  initTimer: number;
  roundTimer: number;
}

export interface IRoundInfo {
  round: number;
  word: string;
  guesses: Record<string, number>;
  teamsPlayed: string[];
  nextTeam?: string;
  nextGuesser?: string;
  prevTeam?: string;
  prevGuesser?: string;
}

export interface IClientRoom extends IRoom {
  playerId?: string;
  player?: IPlayer;
  clientInfo: IClientRoomInfo;
}

export interface IClientRoomInfo {
  currentTeam?: ITeam;
  isRoomAdmin?: boolean;
  isRoomReady?: boolean;
  isGuessing?: boolean;
  isTeamGuessing?: boolean;
}
