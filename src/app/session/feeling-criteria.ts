import { FeelingKey } from './session.model';

export interface FeelingCriterion {
  key: FeelingKey;
  label: string;
  lowLabel: string;
  highLabel: string;
}

export const FEELING_CRITERIA: FeelingCriterion[] = [
  { key: 'arms', label: 'Ça tire sur les bras', lowLabel: 'Pas du tout', highLabel: 'Bras en feu' },
  {
    key: 'length',
    label: 'Longueur / endurance',
    lowLabel: 'Vite fait',
    highLabel: 'Interminable',
  },
  { key: 'holds', label: 'Prises galères', lowLabel: 'Faciles', highLabel: 'Horribles' },
];
