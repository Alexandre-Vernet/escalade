export type HoldColor =
  'jaune' | 'vert' | 'bleu' | 'rouge' | 'noir' | 'orange' | 'mauve' | 'rose' | 'gris' | 'marron';

export type RouteStyle = 'bloc' | 'continuité' | 'résistance';

export type RouteProfile = 'vertical' | 'dalle' | 'dièdre' | 'dévers' | 'toit';

/** Relais de la salle : un point numéroté du plan, avec 1 à 4 voies. Coordonnées en % du plan. */
export interface Sector {
  id: string;
  name: string;
  x: number;
  y: number;
}

export interface ClimbRoute {
  id: string;
  sectorId: string;
  /** Cotation française, ex. « 5c », « 6a+ » (ou « 3 », « 4 » pour les voies faciles). */
  grade: string;
  /** Absente si la salle ne l'indique pas. */
  color?: HoldColor;
  style?: RouteStyle;
  profile?: RouteProfile;
  /** Pas encore connue pour les voies de la salle : compte pour 0 m dans les mètres grimpés. */
  heightM?: number;
}
