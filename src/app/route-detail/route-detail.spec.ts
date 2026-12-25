import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ClimbRoute } from '../climbing/route.model';
import { MAX_ATTEMPTS } from '../session/session-storage';
import { NewSessionEntry } from '../session/session.model';
import { RouteDetail } from './route-detail';

const ROUTE: ClimbRoute = { id: 'a', sectorId: 'R3', grade: '6a', color: 'orange', heightM: 10 };
const OTHER_ROUTE: ClimbRoute = {
  id: 'b',
  sectorId: 'R4',
  grade: '5c',
  color: 'vert',
  heightM: 10,
};

describe('RouteDetail — essais et réussites', () => {
  let fixture: ComponentFixture<RouteDetail>;
  let element: HTMLElement;
  let added: NewSessionEntry[];

  beforeEach(async () => {
    fixture = TestBed.createComponent(RouteDetail);
    fixture.componentRef.setInput('route', ROUTE);
    added = [];
    fixture.componentInstance.added.subscribe((details) => added.push(details));
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  function click(selector: string): void {
    element.querySelector<HTMLElement>(selector)!.click();
    fixture.detectChanges();
  }

  function button(label: string, direction: 'plus' | 'moins'): HTMLButtonElement {
    const text = direction === 'plus' ? 'un de plus' : 'un de moins';

    return element.querySelector<HTMLButtonElement>(`button[aria-label="${label} : ${text}"]`)!;
  }

  function step(label: string, direction: 'plus' | 'moins', times = 1): void {
    for (let index = 0; index < times; index++) {
      button(label, direction).click();
      fixture.detectChanges();
    }
  }

  function shown(label: string): string | undefined {
    return element.querySelector(`.stepper[aria-label="${label}"] output`)?.textContent?.trim();
  }

  it('n’a plus de case « enchaînée » ni « flash »', () => {
    expect(element.querySelector('input[type="checkbox"]')).toBeNull();
    expect(element.textContent).not.toContain('Flash');
    expect(element.textContent).not.toContain('Enchaînée');
  });

  it('propose un essai et une réussite par défaut', () => {
    expect(shown('Essais')).toBe('1');
    expect(shown('Réussites')).toBe('1');

    click('button[type="submit"]');

    expect(added[0]).toMatchObject({ attempts: 1, successes: 1 });
  });

  it('enregistre « j’ai essayé 5 fois, j’ai réussi 2 fois »', () => {
    step('Essais', 'plus', 4);
    step('Réussites', 'plus');

    expect(shown('Essais')).toBe('5');
    expect(shown('Réussites')).toBe('2');

    click('button[type="submit"]');

    expect(added[0]).toMatchObject({ attempts: 5, successes: 2 });
  });

  it('permet zéro réussite : un essai qui n’aboutit pas', () => {
    step('Réussites', 'moins');

    expect(shown('Réussites')).toBe('0');
    expect(button('Réussites', 'moins').disabled).toBe(true);

    click('button[type="submit"]');

    expect(added[0]).toMatchObject({ attempts: 1, successes: 0 });
  });

  it('ne permet pas plus de réussites que d’essais', () => {
    expect(button('Réussites', 'plus').disabled).toBe(true);

    step('Essais', 'plus', 2);
    expect(button('Réussites', 'plus').disabled).toBe(false);

    step('Réussites', 'plus', 2);
    expect(shown('Réussites')).toBe('3');
    expect(button('Réussites', 'plus').disabled).toBe(true);
  });

  it('ramène les réussites au nombre d’essais quand on retire des essais', () => {
    step('Essais', 'plus', 3);
    step('Réussites', 'plus', 3);
    expect(shown('Réussites')).toBe('4');

    step('Essais', 'moins', 2);

    expect(shown('Essais')).toBe('2');
    expect(shown('Réussites')).toBe('2');
  });

  it('ne descend jamais sous un essai', () => {
    expect(button('Essais', 'moins').disabled).toBe(true);

    button('Essais', 'moins').click();
    fixture.detectChanges();

    expect(shown('Essais')).toBe('1');
  });

  it('ne dépasse pas le maximum d’essais', () => {
    step('Essais', 'plus', MAX_ATTEMPTS + 5);

    expect(shown('Essais')).toBe(String(MAX_ATTEMPTS));
    expect(button('Essais', 'plus').disabled).toBe(true);
  });

  it('revient à un essai et une réussite après l’ajout', () => {
    step('Essais', 'plus', 2);
    step('Réussites', 'plus');
    click('button[type="submit"]');

    expect(shown('Essais')).toBe('1');
    expect(shown('Réussites')).toBe('1');
  });

  it('repart à un essai et une réussite quand on change de voie', () => {
    step('Essais', 'plus', 2);

    fixture.componentRef.setInput('route', OTHER_ROUTE);
    fixture.detectChanges();

    expect(shown('Essais')).toBe('1');
    expect(shown('Réussites')).toBe('1');
  });
});
