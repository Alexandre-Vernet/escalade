/** Ressenti noté de 1 (facile) à 5 (très dur). */
export interface Feeling {
  /** Ça tire sur les bras. */
  arms: number;
  /** Voie longue / endurance. */
  length: number;
  /** Prises galères. */
  holds: number;
}

export type FeelingKey = keyof Feeling;

/** Une montée ajoutée à une séance. */
export interface SessionEntry {
  id: string;
  routeId: string;
  /** Jour de la séance, au format AAAA-MM-JJ (heure locale). */
  date: string;
  /**
   * Cotation et hauteur copiées au moment de l'ajout : la salle change ses voies,
   * l'historique et les stats doivent rester justes.
   */
  grade: string;
  heightM: number;
  topped: boolean;
  flash: boolean;
  feeling: Feeling;
}

export type NewSessionEntry = Pick<SessionEntry, 'topped' | 'flash' | 'feeling'>;
