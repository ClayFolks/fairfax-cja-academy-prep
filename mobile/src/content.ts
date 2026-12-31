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
  { id: "msr", title: "MSR", subtitle: "Medical Status Report", desc: "Fillable and printable Medical Status Report for work-related and off-duty injuries, restrictions, and return to duty." },
  { id: "tow", title: "Tow Sheet", subtitle: "Vehicle Tow / Impound Report", desc: "Vehicle information, VIN and plate, tow company, reason for tow, and inventory checklist." },
  { id: "csl", title: "Crime Scene Log Sheet", subtitle: "Scene Security Log", desc: "Incident details, perimeter, chronological entry/exit log, and chain-of-custody reminders." },
  { id: "merrifield", title: "Merrifield Crisis Response Center", subtitle: "Fairfax-Falls Church CSB", desc: "Intake and drop-off checklist, required documents, and weapon security reminders." },
  { id: "fi", title: "Field Interview & Miranda", subtitle: "FI Notes & Miranda Advisement", desc: "Structured field interview notes and a verbatim Miranda advisement checklist." },
];

export const MSR = {
  "sections": [
    {
      "title": "Section 1 — Employee / Recruit & Incident Info",
      "fields": [
        {
          "key": "claim",
          "label": "Claim Number",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "name",
          "label": "Full Name",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "employeeId",
          "label": "Employee ID / EIN",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "occupation",
          "label": "Occupation",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "agency",
          "label": "Agency / Division",
          "type": "text",
          "wide": false,
          "placeholder": "e.g., Fairfax County Sheriff's Office / CJA",
          "options": []
        },
        {
          "key": "session",
          "label": "Session / Squad",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "supervisor",
          "label": "Supervisor Name",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "incidentDate",
          "label": "Date of Injury / Illness",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "employeeDate",
          "label": "Today's Date (Employee)",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "injuryType",
          "label": "Injury Type",
          "type": "select",
          "wide": false,
          "placeholder": "",
          "options": [
            "Work-Related",
            "Off-Duty"
          ]
        },
        {
          "key": "missedWork",
          "label": "Missed days from work due to this incident?",
          "type": "select",
          "wide": false,
          "placeholder": "",
          "options": [
            "Yes",
            "No"
          ]
        },
        {
          "key": "missedDays",
          "label": "How many days missed?",
          "type": "number",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "complaint",
          "label": "Complaint",
          "type": "textarea",
          "wide": true,
          "placeholder": "",
          "options": []
        }
      ]
    },
    {
      "title": "Section 2 — Physician's Initial Report / Visit Update",
      "fields": [
        {
          "key": "physician",
          "label": "Treating Physician Name",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "facility",
          "label": "Clinic / Facility",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "physicianPhone",
          "label": "Physician / Facility Phone",
          "type": "tel",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "examDate",
          "label": "Date of Examination",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "visitType",
          "label": "Visit Type",
          "type": "select",
          "wide": false,
          "placeholder": "",
          "options": [
            "Initial Evaluation",
            "Follow-Up",
            "Return to Full Duty"
          ]
        },
        {
          "key": "workRelated",
          "label": "Confirms Absence / Restriction Is Due to Work-Related Injury",
          "type": "select",
          "wide": false,
          "placeholder": "",
          "options": [
            "Yes",
            "No",
            "N/A"
          ]
        },
        {
          "key": "diagnosis",
          "label": "Diagnosis",
          "type": "textarea",
          "wide": true,
          "placeholder": "",
          "options": []
        },
        {
          "key": "treatment",
          "label": "Treatment (include medications, physical therapy, surgery)",
          "type": "textarea",
          "wide": true,
          "placeholder": "",
          "options": []
        },
        {
          "key": "referred",
          "label": "Referred To",
          "type": "text",
          "wide": true,
          "placeholder": "",
          "options": []
        }
      ]
    },
    {
      "title": "Section 3 — Duty Status Determination",
      "fields": [
        {
          "key": "duty",
          "label": "Duty Status",
          "type": "radio",
          "wide": true,
          "placeholder": "",
          "options": [
            "Full Duty — No Restrictions",
            "Temporary Medically Restricted / Light Duty",
            "Injury Leave / Off Duty (Totally Disabled for Work)"
          ]
        },
        {
          "key": "fullStart",
          "label": "Full Duty Effective Timing",
          "type": "select",
          "wide": false,
          "placeholder": "",
          "options": [
            "Immediately",
            "On a specified date"
          ]
        },
        {
          "key": "fullDate",
          "label": "Full Duty Effective Date",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "restrictedStart",
          "label": "Restricted / Light Duty Start Date",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "restrictedEnd",
          "label": "Restricted / Light Duty End Date",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "leaveStart",
          "label": "Injury Leave Start Date & Time",
          "type": "datetime-local",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "leaveEnd",
          "label": "Injury Leave End Date & Time",
          "type": "datetime-local",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "recovery",
          "label": "Anticipated Recovery Period",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        }
      ]
    },
    {
      "title": "Section 4 — Detailed Functional & Training Restrictions",
      "fields": [
        {
          "key": "lifting",
          "label": "Lifting Limit (lbs.)",
          "type": "number",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "liftingDuration",
          "label": "Lifting Restriction Duration / Frequency",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "walking",
          "label": "Walking",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "standing",
          "label": "Standing",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "sitting",
          "label": "Sitting",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "driving",
          "label": "Driving",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "medication",
          "label": "Medication prevents employee from operating machinery / vehicle",
          "type": "check",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "sedentary",
          "label": "Sedentary / office work only",
          "type": "check",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "otherRestrictions",
          "label": "Other Restrictions (bending, etc.)",
          "type": "textarea",
          "wide": true,
          "placeholder": "",
          "options": []
        },
        {
          "key": "pt",
          "label": "Academy PT",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "ct",
          "label": "Control Tactics",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "firearms",
          "label": "Firearms",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "notes",
          "label": "Physician Notes / Limitations",
          "type": "textarea",
          "wide": true,
          "placeholder": "",
          "options": []
        }
      ]
    },
    {
      "title": "Section 5 — Expected Return & Follow-Up",
      "fields": [
        {
          "key": "returnDate",
          "label": "Expected Date of Return to Full Duty",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "nextDate",
          "label": "Next Scheduled Appointment Date",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "nextTime",
          "label": "Next Scheduled Appointment Time",
          "type": "time",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "psohc",
          "label": "PSOHC Clearance Required",
          "type": "select",
          "wide": false,
          "placeholder": "",
          "options": [
            "Yes",
            "No"
          ]
        },
        {
          "key": "psohcDate",
          "label": "PSOHC Clearance Date (if applicable)",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        }
      ]
    },
    {
      "title": "Section 6 — Signatures & Routing",
      "fields": [
        {
          "key": "supervisorReceipt",
          "label": "Supervisor Receipt Name",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "supervisorDate",
          "label": "Supervisor Receipt Date",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "hrDate",
          "label": "HR Branch / Risk Management Routing Date",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        }
      ]
    }
  ],
  "policy": [
    "Report a work-related injury or illness to your immediate supervisor without delay. If that supervisor is unavailable, notify the next supervisor in your chain of command. The supervisor completing the Employer's Accident Report provides the Medical Status Report when applicable.",
    "Give the MSR to the physician before treatment. For work-related injuries, use a facility or physician approved by the Risk Management Division (the Workers' Compensation Authorized Physicians' Panel). The physician completes the initial report, and a new MSR is required for each visit.",
    "Return the completed form to your supervisor within 48 hours of treatment. If you are on Injury Leave and cannot present it in person, send it electronically to your supervisor or the Human Resources Branch.",
    "Injury Leave requires a physician-signed MSR documenting the injury, the date and time leave became necessary, the Injury Leave date(s), and the estimated date of return to full duty. For an employee already on restricted duty, the MSR must confirm that the absence is due to the work-related injury or illness.",
    "Restricted duty requires detailed restrictions (lifting, walking, standing, sitting, etc.), an expected full-duty return date, and the physician's signature and telephone number. This applies to work-related and non-work-related injuries. For non-work-related injuries, the cause of the restrictions does not need to be identified for restricted-duty approval.",
    "Record the next appointment. If it is not clearly indicated, you are responsible for providing medical status updates to your supervisor.",
    "On restricted duty, physical fitness training requires written approval from the treating physician stating the type, frequency, and duration. Continue other training only if it does not conflict with your medical restrictions.",
    "Before returning to full duty, present a doctor's certificate clearing you for full duty and promptly notify your supervisor. The agency may also use the Public Safety Occupational Health Center (PSOHC) to determine fitness for duty."
  ],
  "source": "This printable form is based on a publicly available copy of the Fairfax County Government Medical Status Report (Revised 1/14), with additional fields from FCSO SOP 051 and SOP 051a. If your supervisor provides a newer county version, an Admin can attach it to this tab using Upload Sheet (PDF / Image) so it is available offline.",
  "rec": "All Fairfax County agencies offer temporary modified duty for recovering employees. The goal is to ensure a timely return to productive employment as soon as medically appropriate. By working with the employee's individualized medical treatment plan, most injured workers are able to return to their pre-injury status by gradually phasing back into their regular duty job tasks.",
  "sop51": "https://www.fairfaxcounty.gov/sheriff/sites/sheriff/files/assets/documents/sop%20051%20employee%20injury%20illness.pdf",
  "sop51a": "https://www.fairfaxcounty.gov/sheriff/sites/sheriff/files/assets/documents/sop%20051a%20restricted%20duty.pdf"
};

import * as AthleticTrainerContentImport from "./athletic-trainer-data.js";
export const AthleticTrainerContent = AthleticTrainerContentImport;
export type { ATData, ATItem } from "./athletic-trainer-data.js";
import { defaultDirectory as getDefaultDirectory } from "./academy-core.js";
export type DirectoryEntry = { id: string; name: string; rank: string; division: string; phone: string; email: string; office: string; custom: Record<string, string>; example: boolean; notes?: string; tabAccess?: string[] };
export const DEFAULT_DIRECTORY: DirectoryEntry[] = getDefaultDirectory();
