import { compareGrades, gradeLevel, gradeRank } from './grade';

describe('gradeRank', () => {
  it('ordonne les cotations françaises', () => {
    expect(gradeRank('3a')).toBe(0);
    expect(gradeRank('3a+')).toBe(1);
    expect(gradeRank('3b')).toBe(2);
    expect(gradeRank('4a')).toBe(6);
  });

  it('lit les cotations sans lettre comme la lettre « a »', () => {
    expect(gradeRank('3')).toBe(gradeRank('3a'));
    expect(gradeRank('4')).toBe(gradeRank('4a'));
    expect(gradeRank('4')!).toBeLessThan(gradeRank('4a+')!);
  });

  it('lit « 3+ » et « 4+ » comme « 3a+ » et « 4a+ »', () => {
    expect(gradeRank('3+')).toBe(gradeRank('3a+'));
    expect(gradeRank('4+')).toBe(gradeRank('4a+'));
    expect(gradeRank('4+')!).toBeGreaterThan(gradeRank('4')!);
    expect(gradeRank('+')).toBeNull();
  });

  it('ignore la casse et les espaces', () => {
    expect(gradeRank(' 6A+ ')).toBe(gradeRank('6a+'));
  });

  it('renvoie null pour une cotation illisible', () => {
    expect(gradeRank('V5')).toBeNull();
    expect(gradeRank('')).toBeNull();
    expect(gradeRank('6d')).toBeNull();
  });
});

describe('compareGrades', () => {
  it('trie du plus facile au plus dur, les cotations illisibles en dernier', () => {
    expect(['6b', '?', '4c', '6a+'].sort(compareGrades)).toEqual(['4c', '6a+', '6b', '?']);
  });
});

describe('gradeLevel', () => {
  it('classe chaque cotation dans un niveau', () => {
    expect(gradeLevel('3')).toBe('débutant');
    expect(gradeLevel('4c+')).toBe('débutant');
    expect(gradeLevel('5a')).toBe('intermédiaire');
    expect(gradeLevel('6c+')).toBe('confirmé');
    expect(gradeLevel('7a')).toBe('expert');
    expect(gradeLevel('n/a')).toBeNull();
  });
});
