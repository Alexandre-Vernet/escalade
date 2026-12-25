import { BLOC_HEIGHT_M, HIGH_WALL_HEIGHT_M, LOW_WALL_HEIGHT_M, relaisHeightM } from './wall-height';

describe('relaisHeightM', () => {
  it('donne 10 m aux relais 3 à 17, bornes comprises', () => {
    expect(relaisHeightM(3)).toBe(LOW_WALL_HEIGHT_M);
    expect(relaisHeightM(10)).toBe(LOW_WALL_HEIGHT_M);
    expect(relaisHeightM(17)).toBe(LOW_WALL_HEIGHT_M);
  });

  it('donne 10 m aux relais 43 et 44', () => {
    expect(relaisHeightM(43)).toBe(LOW_WALL_HEIGHT_M);
    expect(relaisHeightM(44)).toBe(LOW_WALL_HEIGHT_M);
  });

  it('donne 15 m à tous les autres, juste après les bornes comprises', () => {
    expect(relaisHeightM(18)).toBe(HIGH_WALL_HEIGHT_M);
    expect(relaisHeightM(25)).toBe(HIGH_WALL_HEIGHT_M);
    expect(relaisHeightM(42)).toBe(HIGH_WALL_HEIGHT_M);
  });
});

describe('BLOC_HEIGHT_M', () => {
  it('vaut 4 m pour tous les murs de blocs', () => {
    expect(BLOC_HEIGHT_M).toBe(4);
  });
});
