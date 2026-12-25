import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SECTORS } from '../climbing/gym-data';
import { SessionService } from '../session/session.service';
import { GymMapPage } from './gym-map-page';

describe('GymMapPage', () => {
  let fixture: ComponentFixture<GymMapPage>;
  let element: HTMLElement;

  beforeEach(async () => {
    localStorage.clear();
    fixture = TestBed.createComponent(GymMapPage);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  function click(selector: string): void {
    element.querySelector<HTMLElement>(selector)!.click();
    fixture.detectChanges();
  }

  it('place un point numéroté par relais sur le plan de la salle', () => {
    const pins = [...element.querySelectorAll('.plan .pin')];

    expect(element.querySelector('img.floor')?.getAttribute('src')).toBe('plan-albi.svg');
    expect(pins).toHaveLength(SECTORS.length);
    expect(pins[0].textContent?.trim()).toBe('3');
    expect(pins[pins.length - 1].textContent?.trim()).toBe('44');
  });

  it('affiche les voies d’un relais, de la plus facile à la plus dure, quand on clique sur son point', () => {
    expect(element.querySelector('.routes')).toBeNull();

    click('button[aria-label^="Relais 3 "]');

    const names = [...element.querySelectorAll('.routes .name')].map((n) => n.textContent);
    const grades = [...element.querySelectorAll('.routes .grade')].map((n) => n.textContent);
    expect(names).toEqual(['Orange · dièdre', 'Noir · dièdre', 'Vert · dièdre', 'Mauve · dièdre']);
    expect(grades).toEqual(['6a', '6b', '6c', '7a']);
    expect(element.querySelector('app-route-detail h2')?.textContent).toBe('Orange · dièdre');
  });

  it('affiche le détail de la voie choisie', () => {
    click('button[aria-label^="Relais 3 "]');

    element.querySelectorAll<HTMLElement>('.routes button')[3].click();
    fixture.detectChanges();

    const detail = element.querySelector('app-route-detail')!;
    expect(detail.querySelector('h2')?.textContent).toBe('Mauve · dièdre');
    expect(detail.textContent).toContain('7a');
    expect(detail.textContent).toContain('expert');
    expect(detail.textContent).toContain('dièdre');
  });

  it('indique « non renseigné » quand la salle ne donne pas la hauteur', () => {
    click('button[aria-label^="Relais 3 "]');

    const facts = element.querySelector('app-route-detail .facts')!;
    expect(facts.textContent).toContain('non renseigné');
  });

  it('garde une pastille et un libellé pour une voie sans couleur', () => {
    click('button[aria-label^="Relais 35 "]');

    const colorless = element.querySelectorAll('.routes li')[1];

    expect(colorless.querySelector('.grade')?.textContent).toBe('6b+');
    expect(colorless.querySelector('.name')?.textContent).toBe('Dévers');
    expect(colorless.querySelector<HTMLElement>('.dot')?.style.backgroundColor).toBe('transparent');
  });

  it('agrandit puis réduit le plan avec le bouton de zoom', () => {
    const plan = element.querySelector<HTMLElement>('.plan')!;
    expect(plan.style.width).toBe('100%');

    click('.zoom');
    expect(plan.style.width).toBe('220%');
    expect(element.querySelector('.zoom')?.textContent).toBe('Réduire le plan');

    click('.zoom');
    expect(plan.style.width).toBe('100%');
  });

  it('ajoute la voie à la séance du jour avec le ressenti', () => {
    click('button[aria-label^="Relais 3 "]');

    const armsSlider = element.querySelector<HTMLInputElement>('input[type="range"]')!;
    armsSlider.value = '5';
    armsSlider.dispatchEvent(new Event('input'));
    click('button[type="submit"]');

    const [entry] = TestBed.inject(SessionService).todayEntries();
    expect(entry).toMatchObject({ grade: '6a', topped: true, feeling: { arms: 5 } });
    expect(element.querySelector('.toast')?.textContent).toContain('Orange · dièdre (6a)');
  });
});
