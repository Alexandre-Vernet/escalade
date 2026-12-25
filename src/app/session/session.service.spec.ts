import { TestBed } from '@angular/core/testing';
import { ROUTES } from '../climbing/gym-data';
import { ClimbRoute } from '../climbing/route.model';
import { NewSessionEntry } from './session.model';
import { SESSION_STORAGE_KEY, SessionService } from './session.service';

const SHORT_ROUTE: ClimbRoute = { id: 'a', sectorId: '3', grade: '6a', heightM: 12 };
const LONG_ROUTE: ClimbRoute = { id: 'b', sectorId: '3', grade: '6b', heightM: 18 };
const UNMEASURED_ROUTE: ClimbRoute = { id: 'c', sectorId: '3', grade: '4' };

const DETAILS: NewSessionEntry = {
  attempts: 1,
  successes: 1,
  feeling: { arms: 3, length: 3, holds: 3 },
};

describe('SessionService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  function createService(): SessionService {
    return TestBed.inject(SessionService);
  }

  it('ajoute une voie à la séance du jour et cumule les mètres des réussites', () => {
    const service = createService();

    service.add(SHORT_ROUTE, DETAILS);
    service.add(LONG_ROUTE, DETAILS);

    expect(service.todayEntries().length).toBe(2);
    expect(service.todayMeters()).toBe(SHORT_ROUTE.heightM! + LONG_ROUTE.heightM!);
  });

  it('cumule les vraies hauteurs des voies de la salle', () => {
    const service = createService();
    const lowWallRoute = ROUTES.find((route) => route.sectorId === 'R3')!;
    const highWallRoute = ROUTES.find((route) => route.sectorId === 'R18')!;

    service.add(lowWallRoute, DETAILS);
    service.add(highWallRoute, DETAILS);

    expect(service.todayMeters()).toBe(10 + 15);
  });

  it('compte 4 m par réussite pour un bloc', () => {
    const service = createService();
    const bloc = ROUTES.find((route) => route.sectorId === 'S7')!;

    const entry = service.add(bloc, { ...DETAILS, attempts: 3, successes: 2 });

    expect(entry.heightM).toBe(4);
    expect(service.todayMeters()).toBe(8);
  });

  it('compte 0 m pour une voie dont la hauteur est inconnue', () => {
    const service = createService();

    const entry = service.add(UNMEASURED_ROUTE, DETAILS);

    expect(entry.heightM).toBe(0);
    expect(service.todayMeters()).toBe(0);
  });

  it('garde les essais et les réussites d’une voie : « 5 essais, 2 réussites »', () => {
    const service = createService();

    const entry = service.add(SHORT_ROUTE, { ...DETAILS, attempts: 5, successes: 2 });

    expect(entry).toMatchObject({ attempts: 5, successes: 2 });
  });

  it('cumule essais, réussites et mètres sur toute la séance', () => {
    const service = createService();

    service.add(SHORT_ROUTE, { ...DETAILS, attempts: 5, successes: 2 });
    service.add(LONG_ROUTE, { ...DETAILS, attempts: 1, successes: 1 });

    expect(service.todayEntries()).toHaveLength(2);
    expect(service.todayAttemptCount()).toBe(6);
    expect(service.todaySuccessCount()).toBe(3);
    expect(service.todayMeters()).toBe(2 * SHORT_ROUTE.heightM! + LONG_ROUTE.heightM!);
  });

  it('ne compte aucun mètre pour une voie essayée sans réussite', () => {
    const service = createService();

    service.add(SHORT_ROUTE, { ...DETAILS, attempts: 3, successes: 0 });

    expect(service.todayAttemptCount()).toBe(3);
    expect(service.todaySuccessCount()).toBe(0);
    expect(service.todayMeters()).toBe(0);
  });

  it('ramène des essais et des réussites incohérents dans les bornes', () => {
    const service = createService();

    expect(service.add(SHORT_ROUTE, { ...DETAILS, attempts: 0 }).attempts).toBe(1);
    expect(service.add(SHORT_ROUTE, { ...DETAILS, attempts: 999 }).attempts).toBe(50);

    const tooManySuccesses = service.add(SHORT_ROUTE, { ...DETAILS, attempts: 2, successes: 7 });
    expect(tooManySuccesses.successes).toBe(2);

    const negativeSuccesses = service.add(SHORT_ROUTE, { ...DETAILS, attempts: 2, successes: -1 });
    expect(negativeSuccesses.successes).toBe(0);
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
