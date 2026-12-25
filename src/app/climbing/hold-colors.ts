import { HoldColor } from './route.model';

export const HOLD_COLOR_HEX: Record<HoldColor, string> = {
  jaune: '#f5c400',
  vert: '#2e9e4f',
  bleu: '#2f6fd6',
  rouge: '#d63a2f',
  noir: '#222222',
  blanc: '#f2f2f2',
  orange: '#f08a1c',
  violet: '#8a4fd1',
  rose: '#e865a8',
};

export function holdColorHex(color: HoldColor): string {
  return HOLD_COLOR_HEX[color];
}
