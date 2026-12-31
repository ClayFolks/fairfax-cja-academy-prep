// Staff Tab Access permissions (mobile). Shared definitions live in academy-core.js.
import { useSyncExternalStore } from "react";
import * as Core from "./academy-core.js";
import { directoryData, type AppState } from "./store";
import type { DirectoryEntry } from "./content";

export type TabKey = "schedule" | "exams" | "locks" | "controlTactics" | "sheets" | "teleCourse" | "athleticTrainer" | "directory" | "updates";
type CoreAccess = {
  TAB_ACCESS_AREAS: { key: TabKey; label: string; desc: string }[];
  TAB_ACCESS_KEYS: TabKey[];
  TAB_ACCESS_PRESETS: { id: string; label: string; access: TabKey[] }[];
  tabAccessPreset: (id: string) => TabKey[];
  normalizeTabAccess: (list: unknown) => TabKey[] | null;
  defaultTabAccessFor: (entry: Partial<DirectoryEntry>) => TabKey[];
  tabAccessLabel: (key: string) => string;
  isFullTabAccess: (list: unknown) => boolean;
  matchingPreset: (list: unknown) => string;
};
const A = Core as unknown as CoreAccess;
export const TAB_ACCESS_AREAS = A.TAB_ACCESS_AREAS;
export const TAB_ACCESS_PRESETS = A.TAB_ACCESS_PRESETS;
export const tabAccessPreset = (id: string) => A.tabAccessPreset(id);
export const tabAccessLabel = (key: string) => A.tabAccessLabel(key);
export const matchingPreset = (list: unknown) => A.matchingPreset(list);

export function staffAccess(entry: DirectoryEntry): TabKey[] {
  const n = A.normalizeTabAccess(entry.tabAccess);
  return n === null ? A.defaultTabAccessFor(entry) : n;
}
export function accessBadges(entry: DirectoryEntry): { label: string; tone: "full" | "view" | "tab" }[] {
  const a = staffAccess(entry);
  if (a.length === A.TAB_ACCESS_KEYS.length) return [{ label: "Full Admin (All Tabs)", tone: "full" }];
  if (!a.length) return [{ label: "View Only", tone: "view" }];
  return a.map((k) => ({ label: A.tabAccessLabel(k), tone: "tab" as const }));
}

let actingId = "";
const listeners = new Set<() => void>();
export function setActingStaff(id: string) { actingId = id || ""; listeners.forEach((l) => l()); }
export function useActingStaff(): string {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, () => actingId, () => actingId);
}

export type ActingInfo = { id: string; name: string; access: TabKey[]; full: boolean };
export function actingInfo(state: AppState): ActingInfo {
  if (actingId) {
    const s = directoryData(state).find((d) => d.id === actingId);
    if (s) { const access = staffAccess(s); return { id: s.id, name: s.name, access, full: A.isFullTabAccess(access) }; }
  }
  return { id: "", name: "Full Admin (All Tabs)", access: A.TAB_ACCESS_KEYS.slice(), full: true };
}
/** True when Admin Mode is on and the acting staff profile may manage this tab ("full" = Full Admin only). */
export function canAdminTab(state: AppState, commander: boolean, key: TabKey | "full"): boolean {
  if (!commander) return false;
  const info = actingInfo(state);
  if (info.full) return true;
  if (key === "full") return false;
  return info.access.indexOf(key) >= 0;
}
export function viewOnlyNotice(state: AppState, key: TabKey | "full"): string {
  const tab = key === "full" ? "This area" : A.tabAccessLabel(key);
  return "View-only for " + actingInfo(state).name + " — " + tab + " is managed by authorized staff.";
}
export function accessSummary(state: AppState): string {
  const info = actingInfo(state);
  if (info.full) return "Full Admin (All Tabs)";
  return info.access.length ? info.access.map(A.tabAccessLabel).join(", ") : "View Only";
}
