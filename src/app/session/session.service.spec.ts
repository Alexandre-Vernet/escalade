import { TestBed } from '@angular/core/testing';
import { ROUTES } from '../climbing/gym-data';
import { NewSessionEntry } from './session.model';
import { SESSION_STORAGE_KEY, SessionService } from './session.service';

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

    service.add(ROUTES[0], DETAILS);
    service.add(ROUTES[3], { ...DETAILS, topped: false });

    expect(service.todayEntries().length).toBe(2);
    expect(service.todayMeters()).toBe(ROUTES[0].heightM + ROUTES[3].heightM);
    expect(service.todayToppedCount()).toBe(1);
  });

  it('ne garde pas un flash sur une voie non enchaînée', () => {
    const service = createService();

    const entry = service.add(ROUTES[0], { ...DETAILS, topped: false, flash: true });

    expect(entry.flash).toBe(false);
  });

  it('persiste les montées dans le localStorage', () => {
    const service = createService();

    service.add(ROUTES[0], DETAILS);
    TestBed.tick();

    expect(JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY)!)).toHaveLength(1);
  });

  it('supprime puis restaure une montée sans doublon', () => {
    const service = createService();
    const entry = service.add(ROUTES[0], DETAILS);

    const removed = service.remove(entry.id)!;
    expect(service.todayEntries()).toEqual([]);

    service.restore(removed);
    service.restore(removed);
    expect(service.todayEntries()).toEqual([entry]);
  });
});
