import * as AthleticData from "./athletic-trainer-data.js";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { scheduleTemplate, type Schedule } from "./content";
import * as FileSystem from "expo-file-system";
import * as DocumentPicker from "expo-document-picker";
import type { CustomFieldSheet, FieldSheetData, FieldSheetFile } from "./content";
import * as Core from "./academy-core.js";
import type { Academy, Bundle } from "./academy-core.js";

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
    const migrated = migrateAppState({ ...emptyState(), ...p });
    const a = (migrated.academy ?? Core.defaultAcademy()) as ExtendedAcademy;
    a.v4 = Core.migrateDirectory(a.v4 ?? {});
    migrated.academy = a;
    await saveState(migrated);
    return migrated;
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
  if (Array.isArray(items) && items.some((i) => i && i.id === "tpl-001")) {
    const list = items as unknown as { id?: string; week?: number; day?: string; date?: string; start?: string; end?: string; notes?: string }[];
    const tpl = tplItems as unknown as { id: string; day: string; date: string; start: string; end: string; notes: string }[];
    // Add the academy Week 17 (Dec 14-18, 2026) wall-board schedule to saved sample schedules.
    if (!list.some((i) => i && String(i.id || "").startsWith("tpl-w17-"))) {
      const w17 = tpl.filter((i) => String(i.id).startsWith("tpl-w17-"));
      const at = list.findIndex((i) => i && Number(i.week) >= 22);
      list.splice(at < 0 ? list.length : at, 0, ...JSON.parse(JSON.stringify(w17)));
    }
    // Friday, January 1, 2027 is New Year's Day (holiday off): move default Week 22 Friday blocks to Thursday, Dec 31, 2026.
    list.forEach((i) => {
      if (!i || (i.id !== "tpl-013" && i.id !== "tpl-014") || Number(i.week) !== 22 || i.day !== "Friday") return;
      const t = tpl.find((x) => x.id === i.id);
      if (!t) return;
      i.day = t.day; i.date = t.date; i.start = t.start; i.end = t.end;
      if (String(i.notes || "").indexOf("New Year's Day") < 0) i.notes = t.notes;
    });
  }
  return sched;
};

// Field sheet attachments are stored as native offline files; only metadata is kept in app state.
export function fieldSheetData(s: AppState): FieldSheetData {
  const a = (s.academy ?? Core.defaultAcademy()) as Academy & { v4?: Record<string, unknown> };
  const v = a.v4 ?? {};
  return {
    customSheets: Array.isArray(v.customSheets) ? v.customSheets as CustomFieldSheet[] : [],
    sheetFiles: Array.isArray(v.sheetFiles) ? v.sheetFiles as FieldSheetFile[] : [],
  };
}

export function updateFieldSheets(s: AppState, change: (d: FieldSheetData) => FieldSheetData): AppState {
  const a = Core.normalizeAcademy(s.academy) as Academy & { v4?: Record<string, unknown> };
  const next = change(fieldSheetData(s));
  a.v4 = { ...(a.v4 ?? {}), customSheets: next.customSheets, sheetFiles: next.sheetFiles };
  return { ...s, academy: a };
}

export function fieldSheetUri(f: FieldSheetFile): string {
  const ext = (/\.([a-z0-9]+)$/i.exec(f.name)?.[1] ?? "bin").toLowerCase();
  return (FileSystem.documentDirectory ?? FileSystem.cacheDirectory ?? "") + "field-sheet-" + f.id.replace(/[^a-z0-9_-]/gi, "_") + "." + ext;
}

export async function removeFieldSheetFiles(list: FieldSheetFile[]): Promise<void> {
  await Promise.all(list.map((f) => FileSystem.deleteAsync(fieldSheetUri(f), { idempotent: true }).catch(() => undefined)));
}

export function fieldSheetMime(name: string): string {
  const ext = (/\.([a-z0-9]+)$/i.exec(name)?.[1] ?? "").toLowerCase();
  const types: Record<string, string> = {
    pdf: "application/pdf", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp",
    bmp: "image/bmp", avif: "image/avif", heic: "image/heic", heif: "image/heif", tif: "image/tiff", tiff: "image/tiff",
    doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  };
  return Object.prototype.hasOwnProperty.call(types, ext) ? types[ext] : "";
}

export type PickedFieldSheet = { file: FieldSheetFile; base64?: string; uri?: string };

export async function pickFieldSheetFiles(sheetId: string, label: string, multiple = true): Promise<PickedFieldSheet[]> {
  const res = await DocumentPicker.getDocumentAsync({
    type: ["application/pdf", "image/*", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
    copyToCacheDirectory: true, multiple,
  });
  if (res.canceled) return [];
  const out: PickedFieldSheet[] = [];
  try {
    for (const asset of res.assets) {
      const type = fieldSheetMime(asset.name);
      if (!type) throw new Error("Choose a PDF, image, or Word (.doc, .docx) file.");
      const info = await FileSystem.getInfoAsync(asset.uri);
      const size = asset.size ?? (info.exists ? info.size : 0);
      if (!size) throw new Error("The selected file is empty.");
      if (size > 25 * 1024 * 1024) throw new Error("Choose a file smaller than 25 MB.");
      const file: FieldSheetFile = {
        id: "sf-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10),
        sheetId, name: asset.name.slice(0, 200), type, size, uploadedAt: new Date().toISOString(), label: label.trim().slice(0, 300),
      };
      await FileSystem.copyAsync({ from: asset.uri, to: fieldSheetUri(file) });
      out.push({ file });
    }
    return out;
  } catch (e) {
    await removeFieldSheetFiles(out.map((x) => x.file));
    throw e;
  }
}

type SheetBundle = Bundle & { commanderData?: FieldSheetData & Record<string, unknown>; fieldSheetFiles?: Record<string, string> };

export async function addFieldSheetsToBundle(bundle: Bundle): Promise<Bundle> {
  const b = bundle as SheetBundle;
  const list = b.commanderData?.sheetFiles ?? [];
  if (!list.length) return bundle;
  const embedded: Record<string, string> = {};
  for (const f of list) {
    const uri = fieldSheetUri(f);
    const info = await FileSystem.getInfoAsync(uri);
    if (!info.exists) throw new Error('The attached file "' + f.name + '" is not available on this device.');
    embedded[f.id] = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
  }
  b.fieldSheetFiles = embedded;
  delete (b as Partial<Bundle>).checksum;
  b.checksum = "sha256:" + Core.sha256(Core.canonical(b));
  return b;
}

export async function receiveFieldSheetsFromBundle(obj: unknown): Promise<void> {
  if (!Core.verifyBundle(obj).ok) return;
  const b = obj as SheetBundle;
  const list = b.commanderData?.sheetFiles ?? [];
  const embedded = b.fieldSheetFiles ?? {};
  if (!Array.isArray(list)) throw new Error("Invalid sheet files.");
  for (const f of list) {
    if (!f || !fieldSheetMime(f.name)) throw new Error("Invalid sheet file.");
    if (Object.prototype.hasOwnProperty.call(embedded, f.id)) {
      const data = embedded[f.id];
      if (typeof data !== "string") throw new Error("Invalid sheet file.");
      await FileSystem.writeAsStringAsync(fieldSheetUri(f), data, { encoding: FileSystem.EncodingType.Base64 });
    }
  }
}

type ExtendedAcademy = Academy & { v4?: Record<string, unknown> };
export function athleticTrainerData(s: AppState): AthleticData.ATData {
  return AthleticData.read((s.academy as ExtendedAcademy | null)?.v4);
}
export function saveAthleticTrainerData(s: AppState, data: AthleticData.ATData): AppState {
  const a = Core.normalizeAcademy(s.academy) as ExtendedAcademy;
  a.v4 = { ...(a.v4 ?? {}), athleticTrainer: JSON.parse(JSON.stringify(data)) };
  return { ...s, academy: a };
}
export function directoryData(s: AppState): import("./content").DirectoryEntry[] {
  const v = (s.academy as ExtendedAcademy | null)?.v4;
  if (v && v.directoryStaffVersion === 2 && Array.isArray(v.directory)) return v.directory as import("./content").DirectoryEntry[];
  return Core.migrateDirectory(v ? JSON.parse(JSON.stringify(v)) : {}).directory;
}
export function saveDirectoryData(s: AppState, directory: import("./content").DirectoryEntry[], directoryFields?: { id: string; label: string }[]): AppState {
  const a = Core.normalizeAcademy(s.academy) as ExtendedAcademy;
  const migrated = Core.migrateDirectory(a.v4 ?? {});
  a.v4 = { ...migrated, directory, directoryStaffVersion: 2, ...(directoryFields ? { directoryFields } : {}) };
  return { ...s, academy: a };
}
