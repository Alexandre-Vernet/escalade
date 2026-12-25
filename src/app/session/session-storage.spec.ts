import {
  DEFAULT_ATTEMPTS,
  DEFAULT_FEELING_VALUE,
  MAX_ATTEMPTS,
  MIN_ATTEMPTS,
  normalizeAttempts,
  normalizeSuccesses,
  parseStoredEntries,
  toLocalDateKey,
} from './session-storage';

const VALID_ENTRY = {
  id: 'e1',
  routeId: 'dalle-1',
  date: '2026-12-25',
  grade: '5c',
  heightM: 12,
  attempts: 5,
  successes: 2,
  feeling: { arms: 4, length: 2, holds: 5 },
};

describe('parseStoredEntries', () => {
  it('relit une montée valide telle quelle', () => {
    expect(parseStoredEntries(JSON.stringify([VALID_ENTRY]))).toEqual([VALID_ENTRY]);
  });

  it('renvoie une liste vide pour un contenu absent, invalide ou qui n’est pas un tableau', () => {
    expect(parseStoredEntries(null)).toEqual([]);
    expect(parseStoredEntries('{pas du json')).toEqual([]);
    expect(parseStoredEntries('{"id":"e1"}')).toEqual([]);
  });

  it('écarte les entrées sans id, voie ou date valide', () => {
    const raw = JSON.stringify([
      { ...VALID_ENTRY, id: 42 },
      { ...VALID_ENTRY, routeId: undefined },
      { ...VALID_ENTRY, date: '25/12/2026' },
      'texte',
      VALID_ENTRY,
    ]);

    expect(parseStoredEntries(raw)).toEqual([VALID_ENTRY]);
  });

  it('borne et répare le ressenti', () => {
    const raw = JSON.stringify([{ ...VALID_ENTRY, feeling: { arms: 12, length: -3, holds: 'x' } }]);

    expect(parseStoredEntries(raw)[0].feeling).toEqual({
      arms: 5,
      length: 1,
      holds: DEFAULT_FEELING_VALUE,
    });
  });

  it('donne des valeurs par défaut aux champs manquants', () => {
    const { id, routeId, date } = VALID_ENTRY;
    const [entry] = parseStoredEntries(JSON.stringify([{ id, routeId, date }]));

    expect(entry).toMatchObject({
      grade: '?',
      heightM: 0,
      attempts: DEFAULT_ATTEMPTS,
      successes: 0,
    });
  });

  it('borne et arrondit les essais', () => {
    const attempts = [0, -4, 3.6, 500, 'x'].map((value) => {
      const raw = JSON.stringify([{ ...VALID_ENTRY, attempts: value, successes: 0 }]);

      return parseStoredEntries(raw)[0].attempts;
    });

    expect(attempts).toEqual([MIN_ATTEMPTS, MIN_ATTEMPTS, 4, MAX_ATTEMPTS, 1]);
  });

  it('ne laisse jamais plus de réussites que d’essais', () => {
    const raw = JSON.stringify([{ ...VALID_ENTRY, attempts: 3, successes: 9 }]);

    expect(parseStoredEntries(raw)[0]).toMatchObject({ attempts: 3, successes: 3 });
  });

  describe('anciennes montées (nombre de montées, enchaînée, flash)', () => {
    const legacy = {
      id: 'old',
      routeId: 'r1',
      date: '2026-12-24',
      grade: '6a',
      heightM: 10,
      feeling: VALID_ENTRY.feeling,
    };

    it('une montée enchaînée devient un essai réussi', () => {
      const [entry] = parseStoredEntries(
        JSON.stringify([{ ...legacy, topped: true, flash: true }]),
      );

      expect(entry).toMatchObject({ attempts: 1, successes: 1 });
    });

    it('une montée non enchaînée devient un essai sans réussite', () => {
      const [entry] = parseStoredEntries(JSON.stringify([{ ...legacy, topped: false }]));

      expect(entry).toMatchObject({ attempts: 1, successes: 0 });
    });

    it('le nombre de montées devient le nombre d’essais, tous réussis si enchaînée', () => {
      const raw = JSON.stringify([
        { ...legacy, count: 3, topped: true },
        { ...legacy, id: 'old2', count: 4, topped: false },
      ]);

      const entries = parseStoredEntries(raw);

      expect(entries[0]).toMatchObject({ attempts: 3, successes: 3 });
      expect(entries[1]).toMatchObject({ attempts: 4, successes: 0 });
    });

    it('n’écrit plus les anciens champs', () => {
      const [entry] = parseStoredEntries(
        JSON.stringify([{ ...legacy, topped: true, flash: true }]),
      );

      expect(Object.keys(entry)).not.toContain('topped');
      expect(Object.keys(entry)).not.toContain('flash');
      expect(Object.keys(entry)).not.toContain('count');
    });
  });
});

describe('normalizeAttempts', () => {
  it('garde un entier valide tel quel', () => {
    expect(normalizeAttempts(1)).toBe(1);
    expect(normalizeAttempts(12)).toBe(12);
    expect(normalizeAttempts(MAX_ATTEMPTS)).toBe(MAX_ATTEMPTS);
  });

  it('retombe sur 1 pour une valeur absente ou illisible', () => {
    expect(normalizeAttempts(undefined)).toBe(1);
    expect(normalizeAttempts(Number.NaN)).toBe(1);
    expect(normalizeAttempts('3')).toBe(1);
  });
});

describe('normalizeSuccesses', () => {
  it('garde un entier entre 0 et le nombre d’essais', () => {
    expect(normalizeSuccesses(0, 5)).toBe(0);
    expect(normalizeSuccesses(2, 5)).toBe(2);
    expect(normalizeSuccesses(5, 5)).toBe(5);
  });

  it('ramène une valeur hors bornes dans [0, essais]', () => {
    expect(normalizeSuccesses(-3, 5)).toBe(0);
    expect(normalizeSuccesses(8, 5)).toBe(5);
    expect(normalizeSuccesses(2.6, 5)).toBe(3);
  });

  it('retombe sur 0 pour une valeur absente ou illisible', () => {
    expect(normalizeSuccesses(undefined, 5)).toBe(0);
    expect(normalizeSuccesses('2', 5)).toBe(0);
  });
});

describe('toLocalDateKey', () => {
  it('formate la date locale en AAAA-MM-JJ', () => {
    expect(toLocalDateKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});
