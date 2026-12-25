import { Component, computed, inject, signal } from '@angular/core';
import { holdColorHex } from '../climbing/hold-colors';
import { routeLabel } from '../climbing/route-label';
import { RouteService } from '../climbing/route.service';
import { FEELING_CRITERIA } from '../session/feeling-criteria';
import { MAX_FEELING } from '../session/session-storage';
import { SessionEntry } from '../session/session.model';
import { SessionService } from '../session/session.service';

const UNDO_DURATION_MS = 5000;

interface EntryRow {
  entry: SessionEntry;
  name: string;
  colorHex: string;
  status: string;
  feelings: string[];
}

function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count > 1 ? pluralForm : singular}`;
}

@Component({
  selector: 'app-session-page',
  templateUrl: './session-page.html',
  styleUrl: './session-page.scss',
})
export class SessionPage {
  private readonly routeService = inject(RouteService);
  private readonly sessionService = inject(SessionService);
  private undoTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly pendingUndo = signal<SessionEntry | null>(null);

  protected readonly date = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full' }).format(
    new Date(),
  );

  protected readonly rows = computed<EntryRow[]>(() =>
    this.sessionService.todayEntries().map((entry) => this.toRow(entry)),
  );

  protected readonly isEmpty = computed(() => this.rows().length === 0);

  protected readonly summary = computed(() => {
    const count = this.sessionService.todayEntries().length;
    const topped = this.sessionService.todayToppedCount();
    const meters = this.sessionService.todayMeters();

    return `${plural(count, 'voie', 'voies')} · ${plural(topped, 'enchaînée', 'enchaînées')} · ${meters} m grimpés`;
  });

  protected remove(entryId: string): void {
    const removed = this.sessionService.remove(entryId);

    if (!removed) {
      return;
    }

    this.offerUndo(removed);
  }

  protected undo(): void {
    const entry = this.pendingUndo();

    if (!entry) {
      return;
    }

    this.sessionService.restore(entry);
    this.clearUndo();
  }

  private offerUndo(entry: SessionEntry): void {
    clearTimeout(this.undoTimer);
    this.pendingUndo.set(entry);
    this.undoTimer = setTimeout(() => this.clearUndo(), UNDO_DURATION_MS);
  }

  private clearUndo(): void {
    clearTimeout(this.undoTimer);
    this.pendingUndo.set(null);
  }

  private toRow(entry: SessionEntry): EntryRow {
    const route = this.routeService.findRoute(entry.routeId);

    return {
      entry,
      name: route ? routeLabel(route) : 'Voie démontée',
      colorHex: route ? holdColorHex(route.color) : 'transparent',
      status: this.statusOf(entry),
      feelings: FEELING_CRITERIA.map(
        (criterion) => `${criterion.label} : ${entry.feeling[criterion.key]}/${MAX_FEELING}`,
      ),
    };
  }

  private statusOf(entry: SessionEntry): string {
    if (entry.flash) {
      return 'Flash ⚡';
    }

    if (entry.topped) {
      return 'Enchaînée ✓';
    }

    return 'Pas enchaînée';
  }
}
