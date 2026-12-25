export const LOW_WALL_HEIGHT_M = 10;
export const HIGH_WALL_HEIGHT_M = 15;
export const BLOC_HEIGHT_M = 4;

const LOW_WALL_FIRST_RELAIS = 3;
const LOW_WALL_LAST_RELAIS = 17;
const LOW_WALL_EXTRA_RELAIS = [43, 44];

/**
 * Hauteur des voies d'un relais : 10 m pour les relais 3 à 17 inclus, 43 et 44, 15 m pour
 * tous les autres (renseignée par l'utilisateur, la source de la salle ne la donne pas).
 */
export function relaisHeightM(relaisNumber: number): number {
  const isLowWall =
    (relaisNumber >= LOW_WALL_FIRST_RELAIS && relaisNumber <= LOW_WALL_LAST_RELAIS) ||
    LOW_WALL_EXTRA_RELAIS.includes(relaisNumber);

  return isLowWall ? LOW_WALL_HEIGHT_M : HIGH_WALL_HEIGHT_M;
}
