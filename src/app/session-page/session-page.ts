import { Component, computed, inject, signal } from '@angular/core';
import { holdColorHex } from '../climbing/hold-colors';
import { routeLabel } from '../climbing/route-label';
import { RouteService } from '../climbing/route.service';
import { FEELING_CRITERIA } from '../session/feeling-criteria';
import { MAX_FEELING } from '../session/session-storage';
import { SessionEntry } from '../session/session.model';
import { SessionService } from '../session/session.service';
import { plural } from '../shared/plural';

const UNDO_DURATION_MS = 5000;

interface EntryRow {
  entry: SessionEntry;
  name: string;
  colorHex: string;
  details: string;
  feelings: string[];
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
    const attempts = this.sessionService.todayAttemptCount();
    const successes = this.sessionService.todaySuccessCount();
    const meters = this.sessionService.todayMeters();

    return `${plural(attempts, 'essai', 'essais')} · ${plural(successes, 'réussite', 'réussites')} · ${meters} m grimpés`;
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
      details: this.detailsOf(entry),
      feelings: FEELING_CRITERIA.map(
        (criterion) => `${criterion.label} : ${entry.feeling[criterion.key]}/${MAX_FEELING}`,
      ),
    };
  }

  private detailsOf(entry: SessionEntry): string {
    return [
      plural(entry.attempts, 'essai', 'essais'),
      plural(entry.successes, 'réussite', 'réussites'),
      `${entry.heightM * entry.successes} m`,
    ].join(' · ');
  }
}
