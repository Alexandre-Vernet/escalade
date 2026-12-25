import { Injectable, computed, signal } from '@angular/core';
import { compareGrades } from './grade';
import { ROUTES, SECTORS } from './gym-data';
import { ClimbRoute, Discipline, Sector } from './route.model';

@Injectable({ providedIn: 'root' })
export class RouteService {
  readonly sectors = signal<Sector[]>(SECTORS).asReadonly();
  readonly routes = signal<ClimbRoute[]>(ROUTES).asReadonly();

  private readonly routesById = computed(
    () => new Map(this.routes().map((route) => [route.id, route])),
  );

  sectorsOf(discipline: Discipline): Sector[] {
    return this.sectors().filter((sector) => sector.discipline === discipline);
  }

  routesOfDiscipline(discipline: Discipline): ClimbRoute[] {
    const sectorIds = new Set(this.sectorsOf(discipline).map((sector) => sector.id));

    return this.routes().filter((route) => sectorIds.has(route.sectorId));
  }

  routesOfSector(sectorId: string): ClimbRoute[] {
    return this.routes()
      .filter((route) => route.sectorId === sectorId)
      .sort((a, b) => compareGrades(a.grade, b.grade));
  }

  findRoute(routeId: string): ClimbRoute | undefined {
    return this.routesById().get(routeId);
  }

  findSector(sectorId: string): Sector | undefined {
    return this.sectors().find((sector) => sector.id === sectorId);
  }
}
