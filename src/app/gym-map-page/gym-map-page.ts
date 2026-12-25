import { Component, computed, inject, signal } from '@angular/core';
import { holdColorHex } from '../climbing/hold-colors';
import { routeLabel } from '../climbing/route-label';
import { RouteService } from '../climbing/route.service';
import { ClimbRoute, Discipline, Sector } from '../climbing/route.model';
import { RouteDetail } from '../route-detail/route-detail';
import { NewSessionEntry } from '../session/session.model';
import { SessionService } from '../session/session.service';

const CONFIRMATION_DURATION_MS = 2500;
const NORMAL_ZOOM_PERCENT = 100;
const ZOOMED_PERCENT = 220;

interface DisciplineConfig {
  value: Discipline;
  label: string;
  planUrl: string;
  planAlt: string;
  hint: string;
  singular: string;
  pluralForm: string;
}

interface DisciplineTab {
  value: Discipline;
  label: string;
  selected: boolean;
}

const DISCIPLINES: DisciplineConfig[] = [
  {
    value: 'voie',
    label: 'Voie',
    planUrl: 'plan-albi.svg',
    planAlt: "Plan de la salle d'escalade d'Albi, relais des voies",
    hint: 'Touche un relais pour voir ses voies.',
    singular: 'voie',
    pluralForm: 'voies',
  },
  {
    value: 'bloc',
    label: 'Bloc',
    planUrl: 'plan-albi-blocs.svg',
    planAlt: "Plan de la salle d'escalade d'Albi, secteurs de blocs",
    hint: 'Touche un secteur pour voir ses blocs.',
    singular: 'bloc',
    pluralForm: 'blocs',
  },
];

interface SectorPin {
  sector: Sector;
  number: string;
  label: string;
  selected: boolean;
}

interface RouteRow {
  route: ClimbRoute;
  label: string;
  colorHex: string;
  selected: boolean;
}

function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count > 1 ? pluralForm : singular}`;
}

@Component({
  selector: 'app-gym-map-page',
  imports: [RouteDetail],
  templateUrl: './gym-map-page.html',
  styleUrl: './gym-map-page.scss',
})
export class GymMapPage {
  private readonly routeService = inject(RouteService);
  private readonly sessionService = inject(SessionService);

  private readonly selectedSectorId = signal<string | null>(null);
  private readonly selectedRouteId = signal<string | null>(null);
  private readonly zoomed = signal(false);
  private readonly discipline = signal<Discipline>('voie');
  private confirmationTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly confirmation = signal<string | null>(null);

  protected readonly planWidthPercent = computed(() =>
    this.zoomed() ? ZOOMED_PERCENT : NORMAL_ZOOM_PERCENT,
  );

  protected readonly zoomLabel = computed(() =>
    this.zoomed() ? 'Réduire le plan' : 'Agrandir le plan',
  );

  private readonly config = computed(() =>
    DISCIPLINES.find((candidate) => candidate.value === this.discipline())!,
  );

  protected readonly tabs = computed<DisciplineTab[]>(() =>
    DISCIPLINES.map((candidate) => ({
      value: candidate.value,
      label: candidate.label,
      selected: candidate.value === this.discipline(),
    })),
  );

  protected readonly planUrl = computed(() => this.config().planUrl);
  protected readonly planAlt = computed(() => this.config().planAlt);
  protected readonly hint = computed(() => this.config().hint);

  protected readonly pins = computed<SectorPin[]>(() => {
    const { singular, pluralForm } = this.config();

    return this.routeService.sectorsOf(this.discipline()).map((sector) => {
      const routeCount = this.routeService.routesOfSector(sector.id).length;

      return {
        sector,
        number: String(sector.number),
        label: `${sector.name} — ${plural(routeCount, singular, pluralForm)}`,
        selected: sector.id === this.selectedSectorId(),
      };
    });
  });

  protected readonly selectedSector = computed(() => {
    const id = this.selectedSectorId();

    return id ? this.routeService.findSector(id) : undefined;
  });

  protected readonly sectorRoutes = computed<RouteRow[]>(() => {
    const id = this.selectedSectorId();

    if (!id) {
      return [];
    }

    return this.routeService.routesOfSector(id).map((route) => ({
      route,
      label: routeLabel(route),
      colorHex: holdColorHex(route.color),
      selected: route.id === this.selectedRouteId(),
    }));
  });

  protected readonly selectedRoute = computed(() => {
    const id = this.selectedRouteId();

    return id ? this.routeService.findRoute(id) : undefined;
  });

  protected selectDiscipline(discipline: Discipline): void {
    this.discipline.set(discipline);
    this.selectedSectorId.set(null);
    this.selectedRouteId.set(null);
  }

  protected toggleZoom(): void {
    this.zoomed.update((zoomed) => !zoomed);
  }

  protected selectSector(sectorId: string): void {
    this.selectedSectorId.set(sectorId);

    const [first] = this.routeService.routesOfSector(sectorId);
    this.selectedRouteId.set(first?.id ?? null);
  }

  protected selectRoute(routeId: string): void {
    this.selectedRouteId.set(routeId);
  }

  protected addToSession(route: ClimbRoute, details: NewSessionEntry): void {
    this.sessionService.add(route, details);
    this.showConfirmation(`Ajouté à ta séance : ${routeLabel(route)} (${route.grade})`);
  }

  private showConfirmation(message: string): void {
    clearTimeout(this.confirmationTimer);
    this.confirmation.set(message);
    this.confirmationTimer = setTimeout(
      () => this.confirmation.set(null),
      CONFIRMATION_DURATION_MS,
    );
  }
}
