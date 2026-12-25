import { DEFAULT_FEELING_VALUE, parseStoredEntries, toLocalDateKey } from './session-storage';

const VALID_ENTRY = {
  id: 'e1',
  routeId: 'dalle-1',
  date: '2026-12-25',
  grade: '5c',
  heightM: 12,
  topped: true,
  flash: false,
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

    expect(entry).toMatchObject({ grade: '?', heightM: 0, topped: false, flash: false });
  });
});

describe('toLocalDateKey', () => {
  it('formate la date locale en AAAA-MM-JJ', () => {
    expect(toLocalDateKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});
