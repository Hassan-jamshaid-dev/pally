import type { GuidanceState } from '@/guidance/engine';
import { redactSecrets } from '@/safety/rules';

/** Local-only persistence. No accounts. Never stores passwords/codes. */

export interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export type SpeechPace = 'slow' | 'normal';
export type Preferences = {
  /**
   * True only after the user finishes name (+ optional emergency contact).
   * Missing / undefined must be treated as false (not onboarded).
   * Legacy welcome set this true without collecting a name — see needsOnboarding.
   */
  onboarded: boolean;
  /** First name used in Home greeting. Empty until onboarding. */
  userName: string;
  voiceEnabled: boolean;
  pace: SpeechPace;
  textSize: 'standard' | 'large' | 'xl';
  highContrast: boolean;
  buttonSize: 'standard' | 'larger';
  trusted: { id: string; name: string; phone: string; relation: string }[];
};
export const DEFAULT_PREFS: Preferences = {
  onboarded: false,
  userName: '',
  voiceEnabled: true,
  pace: 'slow',
  textSize: 'standard',
  highContrast: false,
  buttonSize: 'standard',
  trusted: [],
};

/**
 * Profile onboarding is incomplete until we have a real name.
 * Old builds marked `onboarded: true` on "Let's Get Started" alone — those users
 * must see name + emergency contact again.
 */
export function needsOnboarding(prefs: Pick<Preferences, 'onboarded' | 'userName'>): boolean {
  if (!prefs.onboarded) return true;
  if (!prefs.userName.trim()) return true;
  return false;
}

/** Emergency contact stored in trusted with this relation (onboarding + Settings). */
export const EMERGENCY_RELATION = 'Emergency contact';

export function getEmergencyContact(prefs: Pick<Preferences, 'trusted'>) {
  return prefs.trusted.find((t) => t.relation === EMERGENCY_RELATION) ?? null;
}

/**
 * Normalize prefs read from disk. Missing `onboarded` → false.
 * One-time migration: onboarded without a name is forced back to not onboarded.
 */
export function normalizePrefs(raw: Partial<Preferences> | null | undefined): {
  prefs: Preferences;
  migrated: boolean;
} {
  const merged: Preferences = { ...DEFAULT_PREFS, ...(raw ?? {}) };
  // Explicit: missing / non-boolean onboarded is not onboarded (welcome-seen alone is not enough).
  if (typeof (raw as { onboarded?: unknown } | null | undefined)?.onboarded !== 'boolean') {
    merged.onboarded = false;
  }
  let migrated = false;
  if (merged.onboarded && !merged.userName.trim()) {
    merged.onboarded = false;
    migrated = true;
  }
  return { prefs: merged, migrated };
}

export type HistoryEntry = {
  id: string;
  title: string;
  question: string;
  summary: string;
  outcome: 'completed' | 'stopped';
  stepsDone: number;
  stepsTotal: number;
  finishedAt: number;
};

export const MAX_HISTORY = 50;
const K = { prefs: 'pally.prefs.v1', history: 'pally.history.v1', task: 'pally.task.v1' };

export type InProgress = { question: string; state: GuidanceState; savedAt: number };

export function createStorage(kv: KeyValueStore) {
  async function readJson<T>(key: string): Promise<T | null> {
    try {
      const raw = await kv.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }
  async function writeJson(key: string, value: unknown): Promise<boolean> {
    try {
      await kv.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  return {
    async getPrefs(): Promise<Preferences> {
      const p = await readJson<Partial<Preferences>>(K.prefs);
      const { prefs, migrated } = normalizePrefs(p);
      // Persist the migration so subsequent loads stay consistent.
      if (migrated) await writeJson(K.prefs, prefs);
      return prefs;
    },
    async setPrefs(patch: Partial<Preferences>): Promise<Preferences> {
      const next = { ...(await this.getPrefs()), ...patch };
      // Never mark fully onboarded without a name.
      if (next.onboarded && !next.userName.trim()) next.onboarded = false;
      await writeJson(K.prefs, next);
      return next;
    },

    async getHistory(): Promise<HistoryEntry[]> {
      const h = await readJson<HistoryEntry[]>(K.history);
      return Array.isArray(h) ? h : [];
    },
    async addHistory(entry: HistoryEntry): Promise<HistoryEntry[]> {
      const safe: HistoryEntry = {
        ...entry,
        question: redactSecrets(entry.question),
        title: redactSecrets(entry.title),
        summary: redactSecrets(entry.summary),
      };
      const next = [safe, ...(await this.getHistory()).filter((e) => e.id !== entry.id)].slice(0, MAX_HISTORY);
      await writeJson(K.history, next);
      return next;
    },
    async clearHistory(): Promise<void> {
      await kv.removeItem(K.history).catch(() => undefined);
    },

    async getInProgress(): Promise<InProgress | null> {
      const t = await readJson<InProgress>(K.task);
      if (!t || !t.state || !Array.isArray(t.state.steps) || t.state.steps.length === 0) return null;
      if (t.state.status === 'complete' || t.state.status === 'stopped' || t.state.status === 'blocked') return null;
      return t;
    },
    async saveInProgress(value: InProgress): Promise<void> {
      await writeJson(K.task, value);
    },
    async clearInProgress(): Promise<void> {
      await kv.removeItem(K.task).catch(() => undefined);
    },

    async clearAll(): Promise<void> {
      await Promise.all(Object.values(K).map((k) => kv.removeItem(k).catch(() => undefined)));
    },
  };
}
