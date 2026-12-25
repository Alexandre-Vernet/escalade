import { addedToSessionMessage, routeLabel } from './route-label';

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

describe('addedToSessionMessage', () => {
  it('rappelle le libellé et la cotation', () => {
    const route = {
      id: '1',
      sectorId: 'R3',
      grade: '6a',
      color: 'orange',
      profile: 'dièdre',
    } as const;

    expect(addedToSessionMessage(route)).toBe('Ajouté à ta séance : Orange · dièdre (6a)');
  });

  it('indique les réussites et les essais dès qu’ils ne sont pas 1 sur 1', () => {
    const route = {
      id: '1',
      sectorId: 'R3',
      grade: '6a',
      color: 'orange',
      profile: 'dièdre',
    } as const;

    expect(addedToSessionMessage(route, 1, 1)).not.toContain('essai');
    expect(addedToSessionMessage(route, 5, 2)).toBe(
      'Ajouté à ta séance : Orange · dièdre (6a) · 2 réussites sur 5 essais',
    );
    expect(addedToSessionMessage(route, 1, 0)).toBe(
      'Ajouté à ta séance : Orange · dièdre (6a) · 0 réussite sur 1 essai',
    );
  });
});
