// Shared study data — identical JSON to the PWA (pwa/data).
import unitsJson from "./data/units.json";
import libraryJson from "./data/library.json";
import handbookJson from "./data/handbook-reference.json";
import templateJson from "./data/schedule-template.json";

export type CitationLink = { label: string; href: string };
export type Citation = { label: string; href?: string; also?: CitationLink[]; needsVerification?: boolean };
export type Flashcard = { id: string; front: string; back: string; citation: Citation };
export type Question = { id: string; prompt: string; choices: string[]; correctIndex: number; explanation: string; citation: Citation };
export type StudyNote = { id: string; heading: string; points: string[]; citations: Citation[] };
export type Unit = { id: string; number: number; title: string; summary: string; topic: string; free: boolean; cards: Flashcard[]; questions: Question[]; notes?: StudyNote[] };
export type LibraryGroup = { id: string; title: string; entries: { title: string; detail: string; href: string }[] };
export type RefSection = { id: string; part: string; title: string; intro?: string; rows: string[][] };

export type ItemType = "class" | "pt" | "practical" | "exam" | "reading" | "demo" | "counseling" | "lunch" | "ptct" | "conditioning" | "other";
export type ScheduleItem = {
  id: string; week: number; day: string; date: string; start: string; end: string;
  type: ItemType; title: string; unitId: string; location: string; notes: string; done: boolean; instructor?: string; category?: string;
};
export type Schedule = { format: string; version: number; sessionName: string; note: string; items: ScheduleItem[] };

export const units = unitsJson as unknown as Unit[];
export const library = libraryJson as unknown as LibraryGroup[];
export const handbook = handbookJson as unknown as RefSection[];
export const scheduleTemplate = templateJson as unknown as Schedule;

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const TYPES: { key: ItemType; label: string; color: string }[] = [
  { key: "class", label: "Class", color: "#1d4e89" },
  { key: "pt", label: "PT session", color: "#0f766e" },
  { key: "practical", label: "Practical", color: "#7c3aed" },
  { key: "exam", label: "Written exam", color: "#b45309" },
  { key: "reading", label: "Reading assignment", color: "#475569" },
  { key: "demo", label: "Demo / Practical", color: "#2e7d32" },
  { key: "counseling", label: "TO Counseling", color: "#b45309" },
  { key: "lunch", label: "Lunch", color: "#64748b" },
  { key: "ptct", label: "PT/CT", color: "#0f766e" },
  { key: "conditioning", label: "PT Conditioning", color: "#0f766e" },
  { key: "other", label: "Other", color: "#94a3b8" },
];
export const GROUPS: { id: string; title: string; units: string[] }[] = [
  { id: "constitutional", title: "Constitutional Law, Miranda & Invocation", units: ["civil-criminal", "constitutional-amendments", "miranda", "edwards-invocation"] },
  { id: "criminal", title: "Virginia Criminal Law", units: ["assault-domestic", "robbery-carjacking", "burglary", "larceny", "homicide", "abduction", "fraud-identity", "trespass-disorderly", "firearms", "controlled-substances"] },
  { id: "domestic", title: "Domestic Violence, Protective Orders, Juveniles & Crisis Custody", units: ["domestic-procedure", "juvenile", "emergency-custody", "crisis-intervention"] },
  { id: "search", title: "Arrest, Search & Seizure", units: ["arrest-warrants", "warrantless-arrest", "terry-stops", "search-warrants", "vehicle-searches", "search-of-persons"] },
  { id: "force", title: "Use of Force", units: ["use-of-force"] },
  { id: "traffic", title: "Traffic & DUI", units: ["dwi", "traffic-essentials"] },
  { id: "courts", title: "Court Structure, Documents, Evidence & Testimony", units: ["court-documents", "courts-testimony", "evidence"] },
  { id: "ethics", title: "Ethics, Professionalism, Reports, Liability & Exam Strategy", units: ["ethics-professionalism", "report-writing", "liability-civil-rights", "records-privacy", "exam-prep-strategy"] },
];

export const NOTICE = "Fairfax County Criminal Justice Academy · Academy Prep Study & Schedule Companion";

export const unitById = (id: string): Unit | undefined => units.find((u) => u.id === id);
export const typeInfo = (t: string) => TYPES.find((x) => x.key === t) ?? TYPES[TYPES.length - 1];
export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
export const uid = (p: string) => p + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);

export function sortItems(items: ScheduleItem[]): ScheduleItem[] {
  return [...items].sort((a, b) => a.week - b.week || DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.start.localeCompare(b.start));
}

export function normalizeItem(raw: unknown): ScheduleItem | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const title = String(r.title ?? "").trim();
  if (!title) return null;
  const week = parseInt(String(r.week ?? "1"), 10);
  const type = TYPES.some((t) => t.key === r.type) ? (r.type as ItemType) : "other";
  const unitId = typeof r.unitId === "string" && unitById(r.unitId) ? r.unitId : "";
  return {
    id: r.id ? String(r.id) : uid("item"),
    week: isNaN(week) || week < 1 ? 1 : week,
    day: typeof r.day === "string" && DAYS.includes(r.day) ? r.day : "Monday",
    date: typeof r.date === "string" ? r.date : "",
    start: typeof r.start === "string" ? r.start : "",
    end: typeof r.end === "string" ? r.end : "",
    type, title, unitId,
    location: typeof r.location === "string" ? r.location : "",
    notes: typeof r.notes === "string" ? r.notes : "",
    done: !!r.done,
    instructor: typeof r.instructor === "string" ? r.instructor : "",
    category: typeof r.category === "string" ? r.category : "",
  };
}

export function parseScheduleImport(obj: unknown): Schedule | null {
  const items = Array.isArray(obj) ? obj : obj && typeof obj === "object" && Array.isArray((obj as Record<string, unknown>).items) ? ((obj as Record<string, unknown>).items as unknown[]) : null;
  if (!items) return null;
  const clean = items.map(normalizeItem).filter((x): x is ScheduleItem => !!x);
  if (!clean.length) return null;
  const meta: Record<string, unknown> = Array.isArray(obj) ? {} : (obj as Record<string, unknown>);
  return {
    format: "va-academy-prep-schedule",
    version: 1,
    sessionName: typeof meta.sessionName === "string" ? meta.sessionName : "Imported session schedule",
    note: typeof meta.note === "string" ? meta.note : "",
    items: clean,
  };
}

export function unitMatches(u: Unit, q: string): boolean {
  if (!q.trim()) return true;
  const hay: string[] = [u.title, u.summary, u.topic];
  (u.notes ?? []).forEach((n) => { hay.push(n.heading, ...n.points); n.citations.forEach((c) => hay.push(c.label)); });
  u.cards.forEach((c) => hay.push(c.front, c.back, c.citation?.label ?? ""));
  u.questions.forEach((x) => hay.push(x.prompt, x.explanation, x.citation?.label ?? ""));
  const text = hay.join(" ").toLowerCase();
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => text.includes(w));
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export type CustomFieldSheet = { id: string; tabName?: string; title: string; subtitle?: string; body: string; url?: string };
export type FieldSheetFile = { id: string; sheetId: string; name: string; type: string; size: number; uploadedAt: string; label?: string };
export type FieldSheetData = { customSheets: CustomFieldSheet[]; sheetFiles: FieldSheetFile[] };
export const FIELD_SHEETS: { id: string; title: string; subtitle: string; desc: string }[] = [
  { id: "epo", title: "EPO", subtitle: "Emergency Protective Order", desc: "Virginia §§ 16.1-253.4 and 19.2-152.8 quick-sheet, expiration rule, service and VCIN checklist." },
  { id: "eco", title: "ECO", subtitle: "Emergency Custody Order", desc: "Virginia § 37.2-808 quick-sheet, 8-hour custody period, evaluation, and transport checklist." },
  { id: "tdo", title: "TDO", subtitle: "Temporary Detention Order", desc: "Virginia § 37.2-809 quick-sheet, CSB pre-screening, execution window, and custody transfer." },
  { id: "tow", title: "Tow Sheet", subtitle: "Vehicle Tow / Impound Report", desc: "Vehicle information, VIN and plate, tow company, reason for tow, and inventory checklist." },
  { id: "csl", title: "Crime Scene Log Sheet", subtitle: "Scene Security Log", desc: "Incident details, perimeter, chronological entry/exit log, and chain-of-custody reminders." },
  { id: "merrifield", title: "Merrifield Crisis Response Center", subtitle: "Fairfax-Falls Church CSB", desc: "Intake and drop-off checklist, required documents, and weapon security reminders." },
  { id: "fi", title: "Field Interview & Miranda", subtitle: "FI Notes & Miranda Advisement", desc: "Structured field interview notes and a verbatim Miranda advisement checklist." },
];
