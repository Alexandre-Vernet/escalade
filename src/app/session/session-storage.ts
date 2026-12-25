import { Feeling, SessionEntry } from './session.model';

export const MIN_FEELING = 1;
export const MAX_FEELING = 5;
export const DEFAULT_FEELING_VALUE = 3;

export const MIN_ATTEMPTS = 1;
export const MAX_ATTEMPTS = 50;
export const DEFAULT_ATTEMPTS = 1;
export const MIN_SUCCESSES = 0;
export const DEFAULT_SUCCESSES = 1;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

function clampFeeling(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_FEELING_VALUE;
  }

  return Math.min(MAX_FEELING, Math.max(MIN_FEELING, Math.round(value)));
}

/** Ramène un nombre d'essais dans les bornes (entier de 1 à 50), 1 par défaut. */
export function normalizeAttempts(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_ATTEMPTS;
  }

  return Math.min(MAX_ATTEMPTS, Math.max(MIN_ATTEMPTS, Math.round(value)));
}

/** Ramène un nombre de réussites dans les bornes (entier de 0 à `attempts`), 0 par défaut. */
export function normalizeSuccesses(value: unknown, attempts: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return MIN_SUCCESSES;
  }

  return Math.min(attempts, Math.max(MIN_SUCCESSES, Math.round(value)));
}

/**
 * Les anciennes montées avaient un nombre de montées (`count`) et une case « enchaînée » :
 * elles deviennent autant d'essais, tous réussis si elles étaient enchaînées, aucun sinon.
 */
function readSuccesses(value: UnknownRecord, attempts: number): unknown {
  if ('successes' in value) {
    return value['successes'];
  }

  return value['topped'] === true ? attempts : MIN_SUCCESSES;
}

function parseFeeling(value: unknown): Feeling {
  const raw = isRecord(value) ? value : {};

  return {
    arms: clampFeeling(raw['arms']),
    length: clampFeeling(raw['length']),
    holds: clampFeeling(raw['holds']),
  };
}

function parseEntry(value: unknown): SessionEntry | null {
  if (!isRecord(value)) {
    return null;
  }

  const { id, routeId, date, grade, heightM } = value;

  if (typeof id !== 'string' || typeof routeId !== 'string') {
    return null;
  }

  if (typeof date !== 'string' || !DATE_PATTERN.test(date)) {
    return null;
  }

  const attempts = normalizeAttempts('attempts' in value ? value['attempts'] : value['count']);

  return {
    id,
    routeId,
    date,
    grade: typeof grade === 'string' ? grade : '?',
    heightM: typeof heightM === 'number' && heightM > 0 ? heightM : 0,
    attempts,
    successes: normalizeSuccesses(readSuccesses(value, attempts), attempts),
    feeling: parseFeeling(value['feeling']),
  };
}

/** Relit les montées enregistrées sans faire confiance au `localStorage`. */
export function parseStoredEntries(raw: string | null): SessionEntry[] {
  if (!raw) {
    return [];
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }

  if (!Array.isArray(parsed)) {
    return [];
  }

  return parsed.map(parseEntry).filter((entry): entry is SessionEntry => entry !== null);
}

/** Date locale du jour au format AAAA-MM-JJ. */
export function toLocalDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${date.getFullYear()}-${month}-${day}`;
}
