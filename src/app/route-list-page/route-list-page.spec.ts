import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ROUTES } from '../climbing/gym-data';
import { SessionService } from '../session/session.service';
import { RouteListPage } from './route-list-page';

const VOIE_COUNT = 131;
const BLOC_COUNT = 59;

describe('RouteListPage', () => {
  let fixture: ComponentFixture<RouteListPage>;
  let element: HTMLElement;

  beforeEach(async () => {
    localStorage.clear();
    fixture = TestBed.createComponent(RouteListPage);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  function rows(): HTMLElement[] {
    return [...element.querySelectorAll<HTMLElement>('li')];
  }

  function gradesOfRows(): (string | null | undefined)[] {
    return rows().map((row) => row.querySelector('.grade')?.textContent?.trim());
  }

  function click(selector: string): void {
    element.querySelector<HTMLElement>(selector)!.click();
    fixture.detectChanges();
  }

  function clickHeader(label: string): void {
    const header = [...element.querySelectorAll<HTMLElement>('.head button')].find((button) =>
      button.textContent?.includes(label),
    )!;
    header.click();
    fixture.detectChanges();
  }

  function showBlocs(): void {
    const blocTab = [...element.querySelectorAll<HTMLElement>('.disciplines button')].find(
      (button) => button.textContent?.trim() === 'Bloc',
    )!;
    blocTab.click();
    fixture.detectChanges();
  }

  it('liste toutes les voies de la salle sans avoir à choisir un point du plan', () => {
    expect(element.querySelector('h1')?.textContent).toBe('Liste des voies');
    expect(rows()).toHaveLength(VOIE_COUNT);
    expect(element.querySelector('.hint')?.textContent).toContain(`${VOIE_COUNT} voies`);
  });

  it('montre pour chaque ligne les propriétés, le relais, la cotation et la couleur', () => {
    const [first] = rows();

    expect(first.querySelector('.tag.style')?.textContent).toBe('bloc');
    expect(first.querySelector('.tag.profile')?.textContent).toBe('dièdre');
    expect(first.querySelector('.sector')?.textContent).toBe('3');
    expect(first.querySelector('.grade')?.textContent?.trim()).toBe('6a');
    expect(first.querySelector('.color')?.textContent?.trim()).toBe('Orange');
  });

  it('colore le cercle de cotation selon la dizaine', () => {
    const circle = rows()[0].querySelector<HTMLElement>('.grade')!;

    expect(circle.style.borderColor).toBe('rgb(6, 173, 239)');
  });

  it('garde une pastille vide et « Inconnue » pour une voie sans couleur', () => {
    const colorless = rows().filter((row) =>
      row.querySelector('.color')?.textContent?.includes('Inconnue'),
    );

    expect(colorless).toHaveLength(ROUTES.filter((route) => !route.color).length);
    expect(colorless[0].querySelector<HTMLElement>('.dot')?.style.backgroundColor).toBe(
      'transparent',
    );
  });

  it('trie par relais par défaut, puis inverse l’ordre au second clic', () => {
    expect(element.querySelector('.head')?.textContent).toContain('Relais ▲');
    expect(rows()[0].querySelector('.sector')?.textContent).toBe('3');

    clickHeader('Relais');

    expect(element.querySelector('.head')?.textContent).toContain('Relais ▼');
    expect(rows()[0].querySelector('.sector')?.textContent).toBe('44');
  });

  it('trie par cotation, de la plus facile à la plus dure puis l’inverse', () => {
    clickHeader('Cotation');

    expect(gradesOfRows()[0]).toBe('3');
    expect(gradesOfRows()[VOIE_COUNT - 1]).toBe('8a+');

    clickHeader('Cotation');

    expect(gradesOfRows()[0]).toBe('8a+');
    expect(gradesOfRows()[VOIE_COUNT - 1]).toBe('3');
  });

  it('bascule sur la liste des blocs, triée par secteur', () => {
    showBlocs();

    expect(element.querySelector('h1')?.textContent).toBe('Liste des blocs');
    expect(rows()).toHaveLength(BLOC_COUNT);
    expect(element.querySelector('.head')?.textContent).toContain('Secteur');
    expect(rows()[0].querySelector('.sector')?.textContent).toBe('1');
    expect(rows()[0].querySelector('.tag.style')?.textContent).toBe('classic');
  });

  it('déplie le détail d’une ligne au clic et le replie au second clic', () => {
    expect(element.querySelector('app-route-detail')).toBeNull();

    click('li .row');
    expect(element.querySelectorAll('app-route-detail')).toHaveLength(1);
    expect(element.querySelector('app-route-detail h2')?.textContent).toBe('Orange · dièdre');

    click('li .row');
    expect(element.querySelector('app-route-detail')).toBeNull();
  });

  it('referme le détail quand on change de liste', () => {
    click('li .row');
    expect(element.querySelector('app-route-detail')).not.toBeNull();

    showBlocs();

    expect(element.querySelector('app-route-detail')).toBeNull();
  });

  it('ajoute la ligne choisie à la séance du jour', () => {
    click('li .row');
    click('button[type="submit"]');

    const [entry] = TestBed.inject(SessionService).todayEntries();
    expect(entry).toMatchObject({ grade: '6a', attempts: 1, successes: 1 });
    expect(element.querySelector('.toast')?.textContent).toContain('Orange · dièdre (6a)');
  });
});
