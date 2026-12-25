import { SortableRoute, compareRoutes } from './route-sort';

const EASY_LATE: SortableRoute = { sectorNumber: 9, grade: '4' };
const HARD_EARLY: SortableRoute = { sectorNumber: 3, grade: '7a' };
const MID_EARLY: SortableRoute = { sectorNumber: 3, grade: '5c' };

describe('compareRoutes', () => {
  it('trie par secteur puis par cotation', () => {
    const sorted = [EASY_LATE, HARD_EARLY, MID_EARLY].sort((a, b) => compareRoutes('sector', a, b));

    expect(sorted).toEqual([MID_EARLY, HARD_EARLY, EASY_LATE]);
  });

  it('trie par cotation puis par secteur', () => {
    const sorted = [HARD_EARLY, EASY_LATE, MID_EARLY].sort((a, b) => compareRoutes('grade', a, b));

    expect(sorted).toEqual([EASY_LATE, MID_EARLY, HARD_EARLY]);
  });

  it('départage deux cotations égales par le secteur', () => {
    const first: SortableRoute = { sectorNumber: 4, grade: '6a' };
    const second: SortableRoute = { sectorNumber: 12, grade: '6a' };

    expect(compareRoutes('grade', first, second)).toBeLessThan(0);
    expect(compareRoutes('grade', second, first)).toBeGreaterThan(0);
  });

  it('renvoie 0 pour deux voies identiques', () => {
    expect(compareRoutes('sector', MID_EARLY, { ...MID_EARLY })).toBe(0);
  });
});
