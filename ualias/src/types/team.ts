import { Colors } from '../constants/colors';

export interface ITeam {
  id: string;
  name: string;
  color: Colors;
  points: number;
  players: string[];
}
