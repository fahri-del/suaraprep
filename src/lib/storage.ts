import type { CallSettings, SessionRecord } from '../types';

const HISTORY_KEY = 'suaraprep_sessions_v1';
const PREFS_KEY = 'suaraprep_prefs_v1';

export interface UserPrefs {
  selectedCharacterId: string;
  selectedTopicId: string;
  targetBand: number;
  settings: CallSettings;
}

export const DEFAULT_PREFS: UserPrefs = {
  selectedCharacterId: 'nadia',
  selectedTopicId: 'lingkungan-polusi-udara',
  targetBand: 7.5,
  settings: {
    languageMode: 'bilingual',
    sessionMode: 'free_call',
    expressionStyle: 'hangat',
    silenceSeconds: 8,
  },
};

export function loadSessions(): SessionRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSession(record: SessionRecord): SessionRecord[] {
  const existing = loadSessions();
  const next = [record, ...existing].slice(0, 40);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  return next;
}

export function deleteSession(id: string): SessionRecord[] {
  const next = loadSessions().filter((s) => s.id !== id);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function loadPrefs(): UserPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PREFS,
      ...parsed,
      settings: {
        ...DEFAULT_PREFS.settings,
        ...(parsed?.settings ?? {}),
      },
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePrefs(prefs: UserPrefs): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}
