import { Colors } from '../constants/colors';
import { ITeam } from '../types/team';
import { getRandomFromArray } from './random';

export const getTeamColor = (teams: ITeam[]) => {
  const assignedTeamColors = teams.map((team) => team.color);
  const colorValues = new Set(Object.values(Colors));

  if (colorValues.size <= assignedTeamColors.length) {
    return getRandomFromArray(Array.from(colorValues));
  }

  assignedTeamColors.forEach((color) => {
    colorValues.delete(color);
  });

  return getRandomFromArray(Array.from(colorValues));
};
