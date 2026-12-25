/** Couleur du cercle de cotation par dizaine, reprise de l'application de la salle. */
const GRADE_BAND_COLOR_HEX: Record<string, string> = {
  '3': '#fff000',
  '4': '#fcb614',
  '5': '#f58220',
  '6': '#06adef',
  '7': '#d1222b',
  '8': '#c9c9c9',
};

export const UNKNOWN_GRADE_COLOR_HEX = '#c9c9c9';

export function gradeColorHex(grade: string): string {
  return GRADE_BAND_COLOR_HEX[grade.trim().charAt(0)] ?? UNKNOWN_GRADE_COLOR_HEX;
}
