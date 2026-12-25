import { HoldColor } from './route.model';

/** Pastille vide (bordure seule) quand la salle n'indique pas la couleur. */
export const UNKNOWN_HOLD_COLOR_HEX = 'transparent';

export const HOLD_COLOR_HEX: Record<HoldColor, string> = {
  jaune: '#f5c400',
  vert: '#2e9e4f',
  bleu: '#2f6fd6',
  rouge: '#d63a2f',
  noir: '#222222',
  orange: '#f08a1c',
  mauve: '#9b59b6',
  rose: '#e865a8',
  blanc: '#f2f2f2',
  gris: '#9a9a9a',
  marron: '#7a4a2b',
};

export function holdColorHex(color: HoldColor | undefined): string {
  if (!color) {
    return UNKNOWN_HOLD_COLOR_HEX;
  }

  return HOLD_COLOR_HEX[color];
}
