import { Component, computed, inject, signal } from '@angular/core';
import { gradeColorHex } from '../climbing/grade-colors';
import { holdColorHex } from '../climbing/hold-colors';
import { addedToSessionMessage } from '../climbing/route-label';
import { SortDirection, SortKey, compareRoutes } from '../climbing/route-sort';
import { ClimbRoute, Discipline } from '../climbing/route.model';
import { RouteService } from '../climbing/route.service';
import { ConfirmationService } from '../confirmation/confirmation.service';
import { DisciplineSwitch } from '../discipline-switch/discipline-switch';
import { RouteDetail } from '../route-detail/route-detail';
import { NewSessionEntry } from '../session/session.model';
import { SessionService } from '../session/session.service';
import { plural } from '../shared/plural';

const UNKNOWN_COLOR_LABEL = 'inconnue';

interface DisciplineText {
  title: string;
  sectorHeader: string;
  singular: string;
  pluralForm: string;
}

const DISCIPLINE_TEXTS: Record<Discipline, DisciplineText> = {
  voie: { title: 'Liste des voies', sectorHeader: 'Relais', singular: 'voie', pluralForm: 'voies' },
  bloc: {
    title: 'Liste des blocs',
    sectorHeader: 'Secteur',
    singular: 'bloc',
    pluralForm: 'blocs',
  },
};

interface SortState {
  key: SortKey;
  direction: SortDirection;
}

interface SortHeader {
  text: string;
  ariaSort: 'ascending' | 'descending' | 'none';
}

interface ListRow {
  route: ClimbRoute;
  sectorNumber: number;
  grade: string;
  style: string | undefined;
  profile: string | undefined;
  gradeColorHex: string;
  colorName: string;
  colorHex: string;
  accessibleName: string;
  selected: boolean;
}

@Component({
  selector: 'app-route-list-page',
  imports: [DisciplineSwitch, RouteDetail],
  templateUrl: './route-list-page.html',
  styleUrl: './route-list-page.scss',
})
export class RouteListPage {
  private readonly routeService = inject(RouteService);
  private readonly sessionService = inject(SessionService);
  private readonly confirmationService = inject(ConfirmationService);

  private readonly selectedRouteId = signal<string | null>(null);
  private readonly sort = signal<SortState>({ key: 'sector', direction: 'asc' });

  protected readonly discipline = signal<Discipline>('voie');
  protected readonly confirmation = this.confirmationService.message;

  private readonly text = computed(() => DISCIPLINE_TEXTS[this.discipline()]);

  protected readonly title = computed(() => this.text().title);

  protected readonly sectorHeader = computed(() =>
    this.headerOf('sector', this.text().sectorHeader),
  );

  protected readonly gradeHeader = computed(() => this.headerOf('grade', 'Cotation'));

  protected readonly rows = computed<ListRow[]>(() => {
    const { key, direction } = this.sort();
    const sign = direction === 'asc' ? 1 : -1;
    const sectorNumbers = new Map(
      this.routeService
        .sectorsOf(this.discipline())
        .map((sector) => [sector.id, sector.number] as const),
    );

    return this.routeService
      .routesOfDiscipline(this.discipline())
      .map((route) => this.toRow(route, sectorNumbers.get(route.sectorId) ?? 0))
      .sort((a, b) => sign * compareRoutes(key, a, b));
  });

  protected readonly count = computed(() => {
    const { singular, pluralForm } = this.text();

    return plural(this.rows().length, singular, pluralForm);
  });

  protected selectDiscipline(discipline: Discipline): void {
    this.discipline.set(discipline);
    this.selectedRouteId.set(null);
  }

  protected sortBy(key: SortKey): void {
    this.sort.update((current) => {
      if (current.key !== key) {
        return { key, direction: 'asc' };
      }

      return { key, direction: current.direction === 'asc' ? 'desc' : 'asc' };
    });
  }

  protected toggleRoute(routeId: string): void {
    this.selectedRouteId.update((current) => (current === routeId ? null : routeId));
  }

  protected addToSession(route: ClimbRoute, details: NewSessionEntry): void {
    this.sessionService.add(route, details);
    this.confirmationService.show(
      addedToSessionMessage(route, details.attempts, details.successes),
    );
  }

  private headerOf(key: SortKey, label: string): SortHeader {
    const { key: activeKey, direction } = this.sort();

    if (key !== activeKey) {
      return { text: label, ariaSort: 'none' };
    }

    if (direction === 'asc') {
      return { text: `${label} ▲`, ariaSort: 'ascending' };
    }

    return { text: `${label} ▼`, ariaSort: 'descending' };
  }

  private toRow(route: ClimbRoute, sectorNumber: number): ListRow {
    const colorName = route.color ?? UNKNOWN_COLOR_LABEL;

    return {
      route,
      sectorNumber,
      grade: route.grade,
      style: route.style,
      profile: route.profile,
      gradeColorHex: gradeColorHex(route.grade),
      colorName: colorName.charAt(0).toUpperCase() + colorName.slice(1),
      colorHex: holdColorHex(route.color),
      accessibleName: `${this.text().sectorHeader} ${sectorNumber}, ${route.grade}, ${colorName}`,
      selected: route.id === this.selectedRouteId(),
    };
  }
}
