import { plural } from './plural';

describe('plural', () => {
  it('met le pluriel à partir de 2', () => {
    expect(plural(2, 'voie', 'voies')).toBe('2 voies');
    expect(plural(131, 'voie', 'voies')).toBe('131 voies');
  });

  it('garde le singulier pour 0 et 1', () => {
    expect(plural(1, 'bloc', 'blocs')).toBe('1 bloc');
    expect(plural(0, 'bloc', 'blocs')).toBe('0 bloc');
  });
});
