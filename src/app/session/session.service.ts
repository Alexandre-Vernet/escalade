import { Injectable, computed, effect, signal } from '@angular/core';
import { ClimbRoute } from '../climbing/route.model';
import { parseStoredEntries, toLocalDateKey } from './session-storage';
import { NewSessionEntry, SessionEntry } from './session.model';

export const SESSION_STORAGE_KEY = 'escalade.entries';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly entries = signal<SessionEntry[]>(
    parseStoredEntries(localStorage.getItem(SESSION_STORAGE_KEY)),
  );

  private readonly today = signal(toLocalDateKey(new Date()));

  readonly allEntries = this.entries.asReadonly();

  readonly todayEntries = computed(() =>
    this.entries().filter((entry) => entry.date === this.today()),
  );

  readonly todayMeters = computed(() =>
    this.todayEntries().reduce((total, entry) => total + entry.heightM, 0),
  );

  readonly todayToppedCount = computed(
    () => this.todayEntries().filter((entry) => entry.topped).length,
  );

  constructor() {
    effect(() => {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(this.entries()));
    });
  }

  add(route: ClimbRoute, details: NewSessionEntry): SessionEntry {
    const entry: SessionEntry = {
      id: crypto.randomUUID(),
      routeId: route.id,
      date: this.today(),
      grade: route.grade,
      heightM: route.heightM ?? 0,
      topped: details.topped,
      flash: details.topped && details.flash,
      feeling: { ...details.feeling },
    };

    this.entries.update((entries) => [...entries, entry]);

    return entry;
  }

  remove(entryId: string): SessionEntry | undefined {
    const removed = this.entries().find((entry) => entry.id === entryId);

    this.entries.update((entries) => entries.filter((entry) => entry.id !== entryId));

    return removed;
  }

  restore(entry: SessionEntry): void {
    if (this.entries().some((existing) => existing.id === entry.id)) {
      return;
    }

    this.entries.update((entries) => [...entries, entry]);
  }
}
