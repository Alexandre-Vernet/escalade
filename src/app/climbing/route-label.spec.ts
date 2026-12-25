import { routeLabel } from './route-label';

describe('routeLabel', () => {
  it('combine la couleur des prises et le profil', () => {
    expect(
      routeLabel({ id: '1', sectorId: '3', grade: '6a', color: 'orange', profile: 'dièdre' }),
    ).toBe('Orange · dièdre');
  });

  it('se contente de ce que la salle indique', () => {
    expect(routeLabel({ id: '1', sectorId: '3', grade: '6a', color: 'vert' })).toBe('Vert');
    expect(routeLabel({ id: '1', sectorId: '3', grade: '6a', profile: 'dalle' })).toBe('Dalle');
  });

  it('retombe sur « Voie » sans couleur ni profil', () => {
    expect(routeLabel({ id: '1', sectorId: '3', grade: '4' })).toBe('Voie');
  });
});
