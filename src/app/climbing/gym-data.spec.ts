import { gradeRank } from './grade';
import { ROUTES, SECTORS } from './gym-data';

const FIRST_RELAIS = 3;
const LAST_RELAIS = 44;
const MIN_ROUTES_PER_SECTOR = 1;
const MAX_ROUTES_PER_SECTOR = 4;

describe('données de la salle', () => {
  it('couvre les relais 3 à 44 du plan, chacun une seule fois', () => {
    const ids = SECTORS.map((sector) => sector.id);
    const expected = Array.from({ length: LAST_RELAIS - FIRST_RELAIS + 1 }, (_, index) =>
      String(FIRST_RELAIS + index),
    );

    expect([...ids].sort((a, b) => Number(a) - Number(b))).toEqual(expected);
  });

  it('chaque secteur regroupe 1 à 4 voies', () => {
    for (const sector of SECTORS) {
      const count = ROUTES.filter((route) => route.sectorId === sector.id).length;
      expect(count, sector.id).toBeGreaterThanOrEqual(MIN_ROUTES_PER_SECTOR);
      expect(count, sector.id).toBeLessThanOrEqual(MAX_ROUTES_PER_SECTOR);
    }
  });

  it('chaque voie a un secteur existant, un id unique et une cotation lisible', () => {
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

  it('deux secteurs ne sont jamais au même endroit', () => {
    const positions = new Set(SECTORS.map((sector) => `${sector.x}/${sector.y}`));

    expect(positions.size).toBe(SECTORS.length);
  });
});
