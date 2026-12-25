import { Feeling, SessionEntry } from './session.model';

export const MIN_FEELING = 1;
export const MAX_FEELING = 5;
export const DEFAULT_FEELING_VALUE = 3;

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

  return {
    id,
    routeId,
    date,
    grade: typeof grade === 'string' ? grade : '?',
    heightM: typeof heightM === 'number' && heightM > 0 ? heightM : 0,
    topped: value['topped'] === true,
    flash: value['flash'] === true,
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
