import AsyncStorage from "@react-native-async-storage/async-storage";
import { scheduleTemplate, type Schedule } from "./content";
import * as Core from "./academy-core.js";
import type { Academy } from "./academy-core.js";

export const STORE_KEY = "va-academy-prep.release.v1";

export type QuizSave = { correct: number; total: number; at: string };
export type Attempt = { label: string; correct: number; total: number; timed: boolean; at: string };
export type AppState = {
  known: Record<string, true>;
  quizzes: Record<string, QuizSave>;
  attempts: Attempt[];
  missed: Record<string, true>;
  readUnits: Record<string, boolean>;
  schedule: Schedule | null;
  academy: Academy | null;
};

export const emptyState = (): AppState => ({ known: {}, quizzes: {}, attempts: [], missed: {}, readUnits: {}, schedule: null, academy: null });

export async function loadState(): Promise<AppState> {
  try {
    const raw = await AsyncStorage.getItem(STORE_KEY);
    if (!raw) return emptyState();
    const p = JSON.parse(raw) as Partial<AppState>;
    return migrateAppState({ ...emptyState(), ...p });
  } catch {
    return emptyState();
  }
}

export function migrateAppState(s: AppState): AppState {
  return Core.migrateStoredState(s as unknown as Record<string, unknown>) as unknown as AppState;
}

export async function saveState(s: AppState): Promise<void> {
  try { await AsyncStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch { /* storage unavailable */ }
}

export const currentSchedule = (s: AppState): Schedule => {
  if (!s.schedule) return JSON.parse(JSON.stringify(scheduleTemplate));
  const sched = s.schedule;
  const items = (sched as unknown as { items?: { id?: string; week?: number; day?: string }[] }).items;
  const tplItems = (scheduleTemplate as unknown as { items: { id: string }[] }).items;
  const add = tplItems.find((i) => i.id === "tpl-087");
  // Saved sample schedule from the earlier release: add the Dec 30, 2026 practical from the updated template.
  if (Array.isArray(items) && add && items.some((i) => i && i.id === "tpl-001") && !items.some((i) => i && i.id === "tpl-087")) {
    let at = -1;
    items.forEach((i, n) => { if (i && Number(i.week) === 1 && i.day === "Wednesday") at = n; });
    items.splice(at + 1, 0, JSON.parse(JSON.stringify(add)));
  }
  return sched;
};
