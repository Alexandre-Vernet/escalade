export type HoldColor =
  | 'jaune'
  | 'vert'
  | 'bleu'
  | 'rouge'
  | 'noir'
  | 'blanc'
  | 'orange'
  | 'mauve'
  | 'rose'
  | 'gris'
  | 'marron';

/** Voie (corde) ou bloc : la salle a un plan pour chacun. */
export type Discipline = 'voie' | 'bloc';

/** Style des voies (bloc, continuité, résistance) puis des blocs (classic, coordo…). */
export type RouteStyle =
  'bloc' | 'continuité' | 'résistance' | 'classic' | 'coordo' | 'physic' | 'technic' | 'tricky';

export type RouteProfile = 'vertical' | 'dalle' | 'dièdre' | 'dévers' | 'toit';

/**
 * Point numéroté du plan : un relais (voies, 1 à 4 voies) ou un secteur (blocs, jusqu'à
 * 14 blocs). Coordonnées en % du plan.
 */
export interface Sector {
  /** Unique sur toute la salle : « R3 » pour le relais 3, « S7 » pour le secteur de blocs 7. */
  id: string;
  discipline: Discipline;
  /** Numéro affiché sur le point du plan. */
  number: number;
  name: string;
  x: number;
  y: number;
}

/** Une voie ou un bloc (la discipline est celle de son secteur). */
export interface ClimbRoute {
  id: string;
  sectorId: string;
  /** Cotation française, ex. « 5c », « 6a+ » (ou « 3 », « 4+ » pour les plus faciles). */
  grade: string;
  /** Absente si la salle ne l'indique pas. */
  color?: HoldColor;
  style?: RouteStyle;
  profile?: RouteProfile;
  /** Pas encore connue pour les voies de la salle : compte pour 0 m dans les mètres grimpés. */
  heightM?: number;
}
