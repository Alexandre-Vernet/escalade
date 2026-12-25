import { ComponentFixture, TestBed } from '@angular/core/testing';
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

  it('affiche les voies d’un secteur quand on clique sur son point', async () => {
    expect(element.querySelector('.routes')).toBeNull();

    click('button[aria-label^="La dalle"]');

    const names = [...element.querySelectorAll('.routes .name')].map((n) => n.textContent);
    expect(names).toEqual(['Premiers pas', 'Équilibre', 'Pieds de fée']);
    expect(element.querySelector('app-route-detail h2')?.textContent).toBe('Premiers pas');
  });

  it('affiche le détail de la voie choisie', () => {
    click('button[aria-label^="La dalle"]');

    element.querySelectorAll<HTMLElement>('.routes button')[2].click();
    fixture.detectChanges();

    const detail = element.querySelector('app-route-detail')!;
    expect(detail.querySelector('h2')?.textContent).toBe('Pieds de fée');
    expect(detail.textContent).toContain('6a');
    expect(detail.textContent).toContain('10 m');
    expect(detail.textContent).toContain('réglette');
  });

  it('ajoute la voie à la séance du jour avec le ressenti', () => {
    click('button[aria-label^="Le dévers"]');

    const armsSlider = element.querySelector<HTMLInputElement>('input[type="range"]')!;
    armsSlider.value = '5';
    armsSlider.dispatchEvent(new Event('input'));
    click('button[type="submit"]');

    const [entry] = TestBed.inject(SessionService).todayEntries();
    expect(entry).toMatchObject({ routeId: 'devers-1', topped: true, feeling: { arms: 5 } });
    expect(element.querySelector('.toast')?.textContent).toContain('Gros bras');
  });
});
