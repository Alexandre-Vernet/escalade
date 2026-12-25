import { UNKNOWN_GRADE_COLOR_HEX, gradeColorHex } from './grade-colors';

describe('gradeColorHex', () => {
  it('donne la même couleur à toutes les cotations d’une même dizaine', () => {
    expect(gradeColorHex('6a')).toBe(gradeColorHex('6c+'));
    expect(gradeColorHex('7a')).toBe(gradeColorHex('7b+'));
    expect(gradeColorHex('3')).toBe(gradeColorHex('3+'));
  });

  it('distingue les dizaines de 3 à 8', () => {
    const colors = ['3', '4', '5a', '6a', '7a', '8a'].map(gradeColorHex);

    expect(new Set(colors).size).toBe(colors.length);
  });

  it('retombe sur le gris pour une cotation illisible', () => {
    expect(gradeColorHex('?')).toBe(UNKNOWN_GRADE_COLOR_HEX);
    expect(gradeColorHex('')).toBe(UNKNOWN_GRADE_COLOR_HEX);
  });
});
