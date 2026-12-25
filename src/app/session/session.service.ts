import { Injectable, computed, effect, signal } from '@angular/core';
import { ClimbRoute } from '../climbing/route.model';
import {
  normalizeAttempts,
  normalizeSuccesses,
  parseStoredEntries,
  toLocalDateKey,
} from './session-storage';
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

  readonly todayAttemptCount = computed(() =>
    this.todayEntries().reduce((total, entry) => total + entry.attempts, 0),
  );

  readonly todaySuccessCount = computed(() =>
    this.todayEntries().reduce((total, entry) => total + entry.successes, 0),
  );

  /** Mètres des montées réussies : un essai raté ne compte pas (hauteur atteinte inconnue). */
  readonly todayMeters = computed(() =>
    this.todayEntries().reduce((total, entry) => total + entry.heightM * entry.successes, 0),
  );

  constructor() {
    effect(() => {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(this.entries()));
    });
  }

  add(route: ClimbRoute, details: NewSessionEntry): SessionEntry {
    const attempts = normalizeAttempts(details.attempts);
    const entry: SessionEntry = {
      id: crypto.randomUUID(),
      routeId: route.id,
      date: this.today(),
      grade: route.grade,
      heightM: route.heightM ?? 0,
      attempts,
      successes: normalizeSuccesses(details.successes, attempts),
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
