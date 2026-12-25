import { gradeRank } from './grade';
import { ROUTES, SECTORS } from './gym-data';

describe('données de la salle', () => {
  it('chaque secteur regroupe 2 ou 3 voies', () => {
    for (const sector of SECTORS) {
      const count = ROUTES.filter((route) => route.sectorId === sector.id).length;
      expect(count, sector.id).toBeGreaterThanOrEqual(2);
      expect(count, sector.id).toBeLessThanOrEqual(3);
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
});
