import { gradeRank } from './grade';
import { ROUTES, SECTORS } from './gym-data';
import { Discipline } from './route.model';

const FIRST_RELAIS = 3;
const LAST_RELAIS = 44;
const MAX_ROUTES_PER_RELAIS = 4;
const BLOC_SECTOR_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 9, 12, 13];
const MAX_BLOCS_PER_SECTOR = 14;

function sectorsOf(discipline: Discipline): typeof SECTORS {
  return SECTORS.filter((sector) => sector.discipline === discipline);
}

function routeCount(sectorId: string): number {
  return ROUTES.filter((route) => route.sectorId === sectorId).length;
}

describe('données de la salle', () => {
  it('couvre les relais 3 à 44 du plan des voies, chacun une seule fois', () => {
    const numbers = sectorsOf('voie')
      .map((sector) => sector.number)
      .sort((a, b) => a - b);
    const expected = Array.from(
      { length: LAST_RELAIS - FIRST_RELAIS + 1 },
      (_, index) => FIRST_RELAIS + index,
    );

    expect(numbers).toEqual(expected);
  });

  it('couvre les secteurs de blocs de la salle, chacun une seule fois', () => {
    const numbers = sectorsOf('bloc')
      .map((sector) => sector.number)
      .sort((a, b) => a - b);

    expect(numbers).toEqual(BLOC_SECTOR_NUMBERS);
  });

  it('chaque secteur a un id unique, préfixé par sa discipline', () => {
    const ids = SECTORS.map((sector) => sector.id);

    expect(new Set(ids).size).toBe(SECTORS.length);

    for (const sector of SECTORS) {
      const prefix = sector.discipline === 'voie' ? 'R' : 'S';
      expect(sector.id).toBe(`${prefix}${sector.number}`);
    }
  });

  it('chaque relais regroupe 1 à 4 voies', () => {
    for (const sector of sectorsOf('voie')) {
      expect(routeCount(sector.id), sector.id).toBeGreaterThanOrEqual(1);
      expect(routeCount(sector.id), sector.id).toBeLessThanOrEqual(MAX_ROUTES_PER_RELAIS);
    }
  });

  it('chaque secteur de blocs regroupe au moins 1 et au plus 14 blocs', () => {
    for (const sector of sectorsOf('bloc')) {
      expect(routeCount(sector.id), sector.id).toBeGreaterThanOrEqual(1);
      expect(routeCount(sector.id), sector.id).toBeLessThanOrEqual(MAX_BLOCS_PER_SECTOR);
    }
  });

  it('chaque voie ou bloc a un secteur existant, un id unique et une cotation lisible', () => {
    const sectorIds = new Set(SECTORS.map((sector) => sector.id));
    const routeIds = new Set(ROUTES.map((route) => route.id));

    expect(routeIds.size).toBe(ROUTES.length);

    for (const route of ROUTES) {
      expect(sectorIds.has(route.sectorId), route.id).toBe(true);
      expect(gradeRank(route.grade), route.id).not.toBeNull();
    }
  });

  it('les secteurs sont placés dans le plan (0–100 %)', () => {
    for (const sector of SECTORS) {
      expect(sector.x).toBeGreaterThanOrEqual(0);
      expect(sector.x).toBeLessThanOrEqual(100);
      expect(sector.y).toBeGreaterThanOrEqual(0);
      expect(sector.y).toBeLessThanOrEqual(100);
    }
  });

  it('deux secteurs d’un même plan ne sont jamais au même endroit', () => {
    for (const discipline of ['voie', 'bloc'] as const) {
      const sectors = sectorsOf(discipline);
      const positions = new Set(sectors.map((sector) => `${sector.x}/${sector.y}`));

      expect(positions.size, discipline).toBe(sectors.length);
    }
  });
});
