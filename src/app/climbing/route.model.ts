export type HoldColor =
  'jaune' | 'vert' | 'bleu' | 'rouge' | 'noir' | 'blanc' | 'orange' | 'violet' | 'rose';

export type HoldType = 'bac' | 'réglette' | 'plat' | 'pince' | 'trou' | 'volume' | 'inverse';

/** Point du plan de la salle, regroupant 2 ou 3 voies. Coordonnées en % du plan. */
export interface Sector {
  id: string;
  name: string;
  x: number;
  y: number;
}

export interface ClimbRoute {
  id: string;
  sectorId: string;
  name: string;
  /** Cotation française, ex. « 5c », « 6a+ ». */
  grade: string;
  color: HoldColor;
  heightM: number;
  holdTypes: HoldType[];
}
