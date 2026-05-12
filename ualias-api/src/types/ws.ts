export enum EventType {
  CREATE_TEAM = 'create-team',
  REMOVE_TEAM = 'remove-team',
  CHANGE_TEAM = 'change-team',

  CHANGE_USER = 'change-user',

  UPDATE_ROOM_INFO = 'update-room-info',

  ROUND_START = 'round-start',
  SEND_ANSWER = 'send-answer',
  RESUME_GAME = 'resume-game',
  START_NEW = 'start-new',
}

export interface RequestBody {
  type: EventType;
  payload?: any;
}
