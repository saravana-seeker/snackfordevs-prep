import {createMMKV} from 'react-native-mmkv';

const storage = createMMKV({id: 'snackfordevs-prep'});

const KEYS = {
  masteredIds: 'masteredIds',
  bookmarkedIds: 'bookmarkedIds',
  dailyStreak: 'dailyStreak',
  lastStudiedDate: 'lastStudiedDate',
} as const;

export interface ProgressState {
  masteredIds: string[];
  bookmarkedIds: string[];
  dailyStreak: number;
  lastStudiedDate: string;
}

function readStringArray(key: string): string[] {
  const raw = storage.getString(key);
  if (!raw) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string');
    }
    return [];
  } catch {
    return [];
  }
}

function writeStringArray(key: string, values: string[]): void {
  storage.set(key, JSON.stringify(values));
}

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getProgress(): ProgressState {
  return {
    masteredIds: readStringArray(KEYS.masteredIds),
    bookmarkedIds: readStringArray(KEYS.bookmarkedIds),
    dailyStreak: storage.getNumber(KEYS.dailyStreak) ?? 0,
    lastStudiedDate: storage.getString(KEYS.lastStudiedDate) ?? '',
  };
}

export function markMastered(id: string): ProgressState {
  const current = readStringArray(KEYS.masteredIds);
  if (!current.includes(id)) {
    writeStringArray(KEYS.masteredIds, [...current, id]);
  }
  return getProgress();
}

export function unmarkMastered(id: string): ProgressState {
  const current = readStringArray(KEYS.masteredIds);
  if (current.includes(id)) {
    writeStringArray(
      KEYS.masteredIds,
      current.filter(item => item !== id),
    );
  }
  return getProgress();
}

export function toggleBookmark(id: string): ProgressState {
  const current = readStringArray(KEYS.bookmarkedIds);
  const next = current.includes(id)
    ? current.filter(item => item !== id)
    : [...current, id];
  writeStringArray(KEYS.bookmarkedIds, next);
  return getProgress();
}

export function recordStudySession(now: Date = new Date()): ProgressState {
  const today = formatLocalDate(now);
  const prevDate = storage.getString(KEYS.lastStudiedDate) ?? '';
  const prevStreak = storage.getNumber(KEYS.dailyStreak) ?? 0;

  let nextStreak = 1;
  if (prevDate === today) {
    nextStreak = Math.max(prevStreak, 1);
  } else if (prevDate) {
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    if (prevDate === formatLocalDate(yesterday)) {
      nextStreak = prevStreak + 1;
    }
  }

  storage.set(KEYS.dailyStreak, nextStreak);
  storage.set(KEYS.lastStudiedDate, today);
  return getProgress();
}

export function resetProgress(): ProgressState {
  storage.remove(KEYS.masteredIds);
  storage.remove(KEYS.bookmarkedIds);
  storage.remove(KEYS.dailyStreak);
  storage.remove(KEYS.lastStudiedDate);
  return getProgress();
}
