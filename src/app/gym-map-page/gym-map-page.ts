import { Component, computed, inject, signal } from '@angular/core';
import { holdColorHex } from '../climbing/hold-colors';
import { routeLabel } from '../climbing/route-label';
import { RouteService } from '../climbing/route.service';
import { ClimbRoute, Sector } from '../climbing/route.model';
import { RouteDetail } from '../route-detail/route-detail';
import { NewSessionEntry } from '../session/session.model';
import { SessionService } from '../session/session.service';

const CONFIRMATION_DURATION_MS = 2500;
const NORMAL_ZOOM_PERCENT = 100;
const ZOOMED_PERCENT = 220;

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
  private confirmationTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly confirmation = signal<string | null>(null);

  protected readonly planWidthPercent = computed(() =>
    this.zoomed() ? ZOOMED_PERCENT : NORMAL_ZOOM_PERCENT,
  );

  protected readonly zoomLabel = computed(() =>
    this.zoomed() ? 'Réduire le plan' : 'Agrandir le plan',
  );

  protected readonly pins = computed<SectorPin[]>(() =>
    this.routeService.sectors().map((sector) => {
      const routeCount = this.routeService.routesOfSector(sector.id).length;

      return {
        sector,
        number: sector.id,
        label: `${sector.name} — ${plural(routeCount, 'voie', 'voies')}`,
        selected: sector.id === this.selectedSectorId(),
      };
    }),
  );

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
    this.showConfirmation(`${routeLabel(route)} (${route.grade}) ajoutée à ta séance`);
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
