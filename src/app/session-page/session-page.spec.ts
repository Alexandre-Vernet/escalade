import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ROUTES } from '../climbing/gym-data';
import { NewSessionEntry } from '../session/session.model';
import { SessionService } from '../session/session.service';
import { SessionPage } from './session-page';

const DETAILS: NewSessionEntry = {
  attempts: 1,
  successes: 1,
  feeling: { arms: 3, length: 3, holds: 3 },
};

describe('SessionPage', () => {
  let fixture: ComponentFixture<SessionPage>;
  let element: HTMLElement;
  let sessionService: SessionService;

  beforeEach(async () => {
    localStorage.clear();
    sessionService = TestBed.inject(SessionService);
    fixture = TestBed.createComponent(SessionPage);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  const lowWallRoute = () => ROUTES.find((route) => route.sectorId === 'R3')!;
  const highWallRoute = () => ROUTES.find((route) => route.sectorId === 'R18')!;

  function summary(): string | null | undefined {
    return element.querySelector('.summary')?.textContent?.trim();
  }

  function firstDetails(): string | null | undefined {
    return element.querySelector('.entries .hint')?.textContent;
  }

  it('résume la séance en essais, réussites et mètres', () => {
    sessionService.add(lowWallRoute(), { ...DETAILS, attempts: 5, successes: 2 });
    sessionService.add(highWallRoute(), { ...DETAILS, attempts: 1, successes: 1 });
    fixture.detectChanges();

    expect(summary()).toBe('6 essais · 3 réussites · 35 m grimpés');
  });

  it('détaille les essais, les réussites et les mètres d’une ligne', () => {
    sessionService.add(lowWallRoute(), { ...DETAILS, attempts: 5, successes: 2 });
    fixture.detectChanges();

    expect(firstDetails()).toBe('5 essais · 2 réussites · 20 m');
  });

  it('écrit au singulier pour un essai réussi', () => {
    sessionService.add(lowWallRoute(), DETAILS);
    fixture.detectChanges();

    expect(firstDetails()).toBe('1 essai · 1 réussite · 10 m');
  });

  it('affiche 0 réussite et 0 m pour une voie essayée sans succès', () => {
    sessionService.add(lowWallRoute(), { ...DETAILS, attempts: 3, successes: 0 });
    fixture.detectChanges();

    expect(firstDetails()).toBe('3 essais · 0 réussite · 0 m');
    expect(summary()).toBe('3 essais · 0 réussite · 0 m grimpés');
  });

  it('n’affiche plus « enchaînée » ni « flash »', () => {
    sessionService.add(lowWallRoute(), DETAILS);
    fixture.detectChanges();

    expect(element.textContent).not.toMatch(/enchaîn|flash/i);
  });

  it('retire une ligne avec ses essais, et l’annulation les rend', () => {
    sessionService.add(lowWallRoute(), { ...DETAILS, attempts: 2, successes: 2 });
    fixture.detectChanges();
    expect(summary()).toContain('2 essais');

    element.querySelector<HTMLElement>('.entries button.ghost')!.click();
    fixture.detectChanges();
    expect(summary()).toContain('0 essai');

    element.querySelector<HTMLElement>('.toast button')!.click();
    fixture.detectChanges();
    expect(summary()).toContain('2 essais');
  });
});
