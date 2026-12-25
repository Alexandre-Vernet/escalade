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

  it('place un point numéroté par relais sur le plan des voies', () => {
    const pins = [...element.querySelectorAll('.plan .pin')];

    expect(element.querySelector('img.floor')?.getAttribute('src')).toBe('plan-albi.svg');
    expect(pins).toHaveLength(SECTORS.filter((sector) => sector.discipline === 'voie').length);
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
    expect(detail.textContent).toContain('dièdre');
  });

  it('n’affiche ni niveau de difficulté ni hauteur dans le détail', () => {
    click('button[aria-label^="Relais 3 "]');

    const detail = element.querySelector('app-route-detail')!;
    expect(detail.textContent).not.toMatch(/débutant|intermédiaire|confirmé|expert|niveau/i);
    expect(detail.textContent).not.toMatch(/hauteur|d+ m/i);
    expect(detail.querySelector('.facts')?.textContent).toContain('Style');
    expect(detail.querySelector('.facts')?.textContent).toContain('Profil');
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

  it('ajoute les essais et les réussites d’une voie en une fois', () => {
    click('button[aria-label^="Relais 3 "]');
    click('button[aria-label="Essais : un de plus"]');
    click('button[aria-label="Essais : un de plus"]');
    click('button[type="submit"]');

    const sessionService = TestBed.inject(SessionService);
    const [entry] = sessionService.todayEntries();
    expect(entry).toMatchObject({ grade: '6a', attempts: 3, successes: 1 });
    expect(sessionService.todayMeters()).toBe(10);
    expect(element.querySelector('.toast')?.textContent).toContain('1 réussite sur 3 essais');
  });

  it('ajoute la voie à la séance du jour avec le ressenti', () => {
    click('button[aria-label^="Relais 3 "]');

    const armsSlider = element.querySelector<HTMLInputElement>('input[type="range"]')!;
    armsSlider.value = '5';
    armsSlider.dispatchEvent(new Event('input'));
    click('button[type="submit"]');

    const [entry] = TestBed.inject(SessionService).todayEntries();
    expect(entry).toMatchObject({ grade: '6a', attempts: 1, successes: 1, feeling: { arms: 5 } });
    expect(element.querySelector('.toast')?.textContent).toContain(
      'Ajouté à ta séance : Orange · dièdre (6a)',
    );
  });

  describe('plan des blocs', () => {
    function showBlocs(): void {
      const blocTab = [...element.querySelectorAll<HTMLElement>('.disciplines button')].find(
        (button) => button.textContent?.trim() === 'Bloc',
      )!;
      blocTab.click();
      fixture.detectChanges();
    }

    it('bascule sur le plan des blocs avec un point par secteur', () => {
      showBlocs();

      const pins = [...element.querySelectorAll('.plan .pin')];
      const numbers = pins.map((pin) => pin.textContent?.trim());

      expect(element.querySelector('img.floor')?.getAttribute('src')).toBe('plan-albi-blocs.svg');
      expect(numbers).toEqual(['1', '2', '3', '4', '5', '6', '7', '9', '12', '13']);
      expect(element.querySelector('.hint')?.textContent).toContain('secteur');
    });

    it('affiche les blocs du secteur 7, comme dans l’application de la salle', () => {
      showBlocs();
      click('button[aria-label^="Secteur 7 "]');

      const rows = [...element.querySelectorAll('.routes li')].map((row) => ({
        grade: row.querySelector('.grade')?.textContent,
        name: row.querySelector('.name')?.textContent,
      }));

      expect(rows).toEqual([
        { grade: '5a', name: 'Bleu · vertical' },
        { grade: '5c', name: 'Jaune · vertical' },
        { grade: '6b+', name: 'Bleu · vertical' },
        { grade: '6c', name: 'Mauve · vertical' },
        { grade: '7b', name: 'Noir · vertical' },
      ]);
      expect(element.querySelector('.routes h2')?.textContent).toBe('Secteur 7');
    });

    it('repart sans sélection quand on change de plan, et revient aux voies', () => {
      click('button[aria-label^="Relais 3 "]');
      expect(element.querySelector('app-route-detail')).not.toBeNull();

      showBlocs();
      expect(element.querySelector('.routes')).toBeNull();
      expect(element.querySelector('app-route-detail')).toBeNull();

      const voieTab = element.querySelector<HTMLElement>('.disciplines button')!;
      voieTab.click();
      fixture.detectChanges();

      expect(element.querySelector('img.floor')?.getAttribute('src')).toBe('plan-albi.svg');
      expect(element.querySelector('.routes')).toBeNull();
    });

    it('ajoute un bloc à la séance du jour', () => {
      showBlocs();
      click('button[aria-label^="Secteur 7 "]');
      click('button[type="submit"]');

      const [entry] = TestBed.inject(SessionService).todayEntries();
      expect(entry).toMatchObject({ grade: '5a', attempts: 1, successes: 1 });
    });
  });
});
