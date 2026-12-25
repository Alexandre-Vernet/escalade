import { TestBed } from '@angular/core/testing';
import { ROUTES } from '../climbing/gym-data';
import { ClimbRoute } from '../climbing/route.model';
import { NewSessionEntry } from './session.model';
import { SESSION_STORAGE_KEY, SessionService } from './session.service';

const SHORT_ROUTE: ClimbRoute = { id: 'a', sectorId: '3', grade: '6a', heightM: 12 };
const LONG_ROUTE: ClimbRoute = { id: 'b', sectorId: '3', grade: '6b', heightM: 18 };
const UNMEASURED_ROUTE: ClimbRoute = { id: 'c', sectorId: '3', grade: '4' };

const DETAILS: NewSessionEntry = {
  topped: true,
  flash: false,
  feeling: { arms: 3, length: 3, holds: 3 },
};

describe('SessionService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  function createService(): SessionService {
    return TestBed.inject(SessionService);
  }

  it('ajoute une voie à la séance du jour et cumule les mètres', () => {
    const service = createService();

    service.add(SHORT_ROUTE, DETAILS);
    service.add(LONG_ROUTE, { ...DETAILS, topped: false });

    expect(service.todayEntries().length).toBe(2);
    expect(service.todayMeters()).toBe(SHORT_ROUTE.heightM! + LONG_ROUTE.heightM!);
    expect(service.todayToppedCount()).toBe(1);
  });

  it('cumule les vraies hauteurs des voies de la salle', () => {
    const service = createService();
    const lowWallRoute = ROUTES.find((route) => route.sectorId === 'R3')!;
    const highWallRoute = ROUTES.find((route) => route.sectorId === 'R18')!;

    service.add(lowWallRoute, DETAILS);
    service.add(highWallRoute, DETAILS);

    expect(service.todayMeters()).toBe(10 + 15);
  });

  it('compte 0 m pour une voie dont la hauteur est inconnue', () => {
    const service = createService();

    const entry = service.add(UNMEASURED_ROUTE, DETAILS);

    expect(entry.heightM).toBe(0);
    expect(service.todayMeters()).toBe(0);
  });

  it('ne garde pas un flash sur une voie non enchaînée', () => {
    const service = createService();

    const entry = service.add(SHORT_ROUTE, { ...DETAILS, topped: false, flash: true });

    expect(entry.flash).toBe(false);
  });

  it('persiste les montées dans le localStorage', () => {
    const service = createService();

    service.add(SHORT_ROUTE, DETAILS);
    TestBed.tick();

    expect(JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY)!)).toHaveLength(1);
  });

  it('supprime puis restaure une montée sans doublon', () => {
    const service = createService();
    const entry = service.add(SHORT_ROUTE, DETAILS);

    const removed = service.remove(entry.id)!;
    expect(service.todayEntries()).toEqual([]);

    service.restore(removed);
    service.restore(removed);
    expect(service.todayEntries()).toEqual([entry]);
  });
});
