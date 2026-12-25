import { gradeRank } from './grade';
import { ROUTES, SECTORS } from './gym-data';
import { Discipline } from './route.model';
import { BLOC_HEIGHT_M, relaisHeightM } from './wall-height';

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

  it('chaque voie a la hauteur de son relais et chaque bloc 4 m', () => {
    for (const route of ROUTES) {
      const sector = SECTORS.find((candidate) => candidate.id === route.sectorId)!;

      if (sector.discipline === 'voie') {
        expect(route.heightM, route.id).toBe(relaisHeightM(sector.number));
      } else {
        expect(route.heightM, route.id).toBe(BLOC_HEIGHT_M);
      }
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

  it('place les secteurs de blocs comme sur le plan de la salle', () => {
    const at = (number: number) => SECTORS.find((sector) => sector.id === `S${number}`)!;
    const roomSectors = sectorsOf('bloc').filter((sector) => sector.number !== 13);

    // Rangée du bas, de gauche à droite : 1, 2, 3.
    expect(at(1).x).toBeLessThan(at(2).x);
    expect(at(2).x).toBeLessThan(at(3).x);
    expect(at(1).y).toBeGreaterThan(85);
    expect(at(2).y).toBeGreaterThan(85);
    expect(at(3).y).toBeGreaterThan(85);

    // Îlot central : 7 en haut, 5 à gauche, 6 à droite.
    expect(at(5).x).toBeLessThan(at(7).x);
    expect(at(7).x).toBeLessThan(at(6).x);
    expect(at(7).y).toBeLessThan(at(5).y);
    expect(at(7).y).toBeLessThan(at(6).y);

    // Mur de droite : 4 au-dessus du 3. Mur de gauche : 9, à gauche de l'îlot.
    expect(at(4).x).toBeGreaterThan(80);
    expect(at(4).y).toBeLessThan(at(3).y);
    expect(at(9).x).toBeLessThan(at(5).x);

    // 12 est le point le plus haut de la salle de blocs ; 13 est dans la grande salle.
    expect(Math.min(...roomSectors.map((sector) => sector.y))).toBe(at(12).y);
    expect(at(13).y).toBeLessThan(at(12).y);
  });

  it('deux secteurs d’un même plan ne sont jamais au même endroit', () => {
    for (const discipline of ['voie', 'bloc'] as const) {
      const sectors = sectorsOf(discipline);
      const positions = new Set(sectors.map((sector) => `${sector.x}/${sector.y}`));

      expect(positions.size, discipline).toBe(sectors.length);
    }
  });
});
