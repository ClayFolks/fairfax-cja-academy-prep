// Type declarations for the shared academy logic (academy-core.js).
export type AcademySession = { name: string; startDate: string; weeks: number; deputySchoolWeeks: number; jointSchoolWeeks: number; sessionModel: number; endDate: string; dailyHours: number; requiredHours: number; retakeBufferHours: number };
export type AttemptStatus = "pending" | "scheduled" | "passed" | "failed" | "excused";
export type AttemptRecord = { status: AttemptStatus | string; score: string; date: string; windowStart: string; windowEnd: string; notes: string };
export type Assessment = {
  id: string; kind: "written" | "practical"; title: string; week: number; day: string; date: string; start: string; end: string;
  location: string; passThreshold: number; checklistId: string; unitId: string; published: boolean;
  attempts: { 1: AttemptRecord; 2: AttemptRecord; 3: AttemptRecord };
};
export type RetakeRule = { cooldownDays: number; attempt2WindowDays: number; attempt3WindowDays: number; passThreshold: number; remediation: string };
export type Closure = { id?: string; date: string; name: string; scope: string; halfDay: boolean; custom: boolean };
export type Academy = {
  version: number; pin: string; locks: Record<string, boolean>; session: AcademySession;
  customClosures: { id: string; date: string; name: string; halfDay: boolean }[];
  assessments: Assessment[];
  retakeRules: { written: RetakeRule; practical: RetakeRule };
  checklistDone: Record<string, boolean>;
  update: { lastUpdateAt: string; bundleVersion: string; policyRevision: string; history: { bundleVersion: string; appliedAt: string; policyRevision: string; sync?: boolean }[]; policyNotes: string };
  simulateOverdue: boolean;
};
export type Timelapse = {
  start: string; end: string; spanDays: number; weeks: number; businessDays: number; dailyHours: number; capacityHours: number;
  scheduledHours: number; examHours: number; practicalHours: number; retakeHours: number; bufferHours: number; totalNeededHours: number;
  requiredHours: number; lastDate: string; firstDate: string; overflowDays: number; beforeStartDays: number; hoursOverflow: boolean;
  requiredShortfall: boolean; utilization: number; overflow: boolean;
};
export type Suggestion = { id: string; label: string; date: string };
export type Conflict = { key: string; source: "schedule" | "assessment" | "window"; id: string; attempt: number; title: string; type: string; date: string; reasons: string[]; warningOnly: boolean; suggestions: Suggestion[] };
export type UpdateStatus = { status: "current" | "due-soon" | "overdue"; label: string; lastUpdateAt: string; nextRequiredUpdateAt: string; daysRemaining: number; daysElapsed: number; bundleVersion: string; policyRevision: string; simulated: boolean };
export type Bundle = Record<string, unknown> & { format: string; bundleVersion: string; policyRevision: string; checksum: string; expiresAt?: string };
export type ScheduleLike = { sessionName: string; note: string; items: { id: string; week: number; day: string; date: string; start: string; end: string; type: string; title: string; unitId: string }[] };
export type Group = { id: string; title: string; units: string[] };

export const DAYS: string[];
export const LOCK_LABEL: string;
export const BUNDLE_FORMAT: string;
export function parseISO(s: string): Date | null;
export function addDays(s: string, n: number): string;
export function mondayOf(s: string): string;
export function closureOn(date: string, academy: Academy): { date: string; name: string; scope: string; halfDay: boolean } | null;
export function todayISO(now?: number): string;
export function fmtDate(s: string): string;
export function allClosures(a: Academy): Closure[];
export function defaultAcademy(now?: number): Academy;
export function normalizeAcademy(raw: unknown, now?: number): Academy;
export function normalizeAssessment(x: unknown): Assessment;
export function itemDate(item: { date?: string; day?: string; week?: number }, session: AcademySession): string;
export function sessionEnd(s: AcademySession): string;
export function calendarDateLabel(date: string, withYear?: boolean): string;
export function scheduleWeekRange(week: number, items: { week: number; day?: string; date?: string }[], session: AcademySession): { start: string; end: string; full: string; short: string };
export function scheduleDayDate(item: { week: number; day?: string; date?: string }, items: { week: number; day?: string; date?: string }[], session: AcademySession): string;
export function timelapse(items: ScheduleLike["items"], a: Academy): Timelapse;
export function detectConflicts(items: ScheduleLike["items"], a: Academy): Conflict[];
export function applyDate(schedule: ScheduleLike, a: Academy, c: Conflict, newDate: string): boolean;
export function autoReflow(schedule: ScheduleLike, a: Academy): string[];
export function locked(a: Academy, key: string): boolean;
export function unitLocked(a: Academy, unitId: string, groups: Group[]): boolean;
export function setLock(a: Academy, key: string, value: boolean): void;
export function unitsForWeek(items: ScheduleLike["items"], week: number): string[];
export function updateStatus(a: Academy, now?: number): UpdateStatus;
export function sha256(s: string): string;
export function pinIsSet(a: Academy): boolean;
export function setPin(a: Academy, pin: string): void;
export function checkPin(a: Academy, pin: string): boolean;
export function buildBundle(a: Academy, schedule: ScheduleLike | null, opts?: { changelog?: string[]; policyNotes?: string; policyRevision?: string; bundleVersion?: string }, now?: number): Bundle;
export function verifyBundle(obj: unknown, now?: number): { ok: boolean; error?: string };
export function applyBundle(a: Academy, schedule: ScheduleLike, bundle: Bundle, now?: number): Academy;
export function approvedSync(a: Academy, now?: number): void;
export function isBusinessDay(date: string, a: Academy): boolean;
export function nextBusinessDay(date: string, a: Academy): string;

export type SessionPhases = { summary: string; totalWeeks: number; deputyWeeks: number; jointWeeks: number; deputyStart: string; deputyEnd: string; jointStart: string; jointEnd: string };
export function sessionPhases(s: AcademySession): SessionPhases;
export function sessionHolidays(items: ScheduleLike["items"], a: Academy): { date: string; name: string; halfDay: boolean; conflicts: number }[];
export function migrateStoredState(state: Record<string, unknown>): Record<string, unknown>;

export type RoutineState = { mode: string; offerBothRoutines: boolean; lastCustomBackup: unknown; lastReflowBackup: unknown; originalDone: Record<string, boolean> };
export function autoReflowPreserveOrder(schedule: ScheduleLike, a: Academy): string[];
export function routineOf(a: Academy): RoutineState;
export function resetCustomToOriginal(schedule: ScheduleLike, a: Academy, template: unknown): boolean;
export function moveCurriculumEntry(schedule: ScheduleLike, a: Academy, key: string, dir: number): boolean;
export function duplicateCurriculumEntry(schedule: ScheduleLike, a: Academy, key: string, newId?: string): string | null;

export type CTRule = { id: string; section: string; title: string; body: string; citation: string; custom: boolean; edited: boolean };
export type CTFormItem = { title: string; body: string; citation: string };
export type CTRulesData = {
  customRules: { id: string; section: string; title: string; body: string }[];
  customDocs: { id: string; title: string; url?: string; body?: string }[];
  formEdits: Record<string, string[]>;
  ruleItems?: CTRule[];
  formDetails?: Record<string, CTFormItem[]>;
};
export const CT_RULE_SECTIONS: { id: string; title: string }[];
export function ctRules(c: CTRulesData): CTRule[];
export function ctCommitRules(c: CTRulesData, list: CTRule[]): void;
export function ctFormItems(c: CTRulesData, id: string, defaultLines: string[]): CTFormItem[];
export function ctFormLine(item: CTFormItem): string;
export function ctSetFormItems(c: CTRulesData, id: string, list: CTFormItem[]): void;
export function ctReset(c: CTRulesData): void;
export function ctValidSection(s: string): boolean;

export function canonical(obj: unknown): string;

import type { DirectoryEntry } from "./content";
export function defaultDirectory(): DirectoryEntry[];
export function migrateDirectory(v: Record<string, unknown> | null | undefined): Record<string, unknown> & { directory: DirectoryEntry[] };
