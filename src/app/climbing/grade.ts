// La salle note « 3 », « 4 » ou « 4+ » sans lettre : on les range comme « 3a », « 4a » ou « 4a+ ».
const GRADE_PATTERN = /^([3-9])([abc])?(\+?)$/;
const LETTER_RANK: Record<string, number> = { a: 0, b: 1, c: 2 };
const STEPS_PER_NUMBER = 6;

export type GradeLevel = 'débutant' | 'intermédiaire' | 'confirmé' | 'expert';

/**
 * Rang numérique d'une cotation française (3a → 0, 3a+ → 1, 3b → 2…), pour trier
 * les voies. Une cotation illisible renvoie `null`.
 */
export function gradeRank(grade: string): number | null {
  const match = GRADE_PATTERN.exec(grade.trim().toLowerCase());

  if (!match) {
    return null;
  }

  const [, number, letter, plus] = match;

  return (Number(number) - 3) * STEPS_PER_NUMBER + LETTER_RANK[letter ?? 'a'] * 2 + (plus ? 1 : 0);
}

export function compareGrades(a: string, b: string): number {
  return (gradeRank(a) ?? Number.MAX_SAFE_INTEGER) - (gradeRank(b) ?? Number.MAX_SAFE_INTEGER);
}

export function gradeLevel(grade: string): GradeLevel | null {
  const rank = gradeRank(grade);

  if (rank === null) {
    return null;
  }

  if (rank < gradeRank('5a')!) {
    return 'débutant';
  }

  if (rank < gradeRank('6a')!) {
    return 'intermédiaire';
  }

  if (rank < gradeRank('7a')!) {
    return 'confirmé';
  }

  return 'expert';
}
