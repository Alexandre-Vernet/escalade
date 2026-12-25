import { compareGrades } from './grade';

export type SortKey = 'sector' | 'grade';

export type SortDirection = 'asc' | 'desc';

export interface SortableRoute {
  sectorNumber: number;
  grade: string;
}

/** Ordre croissant ; à égalité sur la clé choisie, l'autre critère départage. */
export function compareRoutes(key: SortKey, a: SortableRoute, b: SortableRoute): number {
  const bySector = a.sectorNumber - b.sectorNumber;
  const byGrade = compareGrades(a.grade, b.grade);

  if (key === 'sector') {
    return bySector || byGrade;
  }

  return byGrade || bySector;
}
