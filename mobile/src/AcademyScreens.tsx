// Fairfax County Criminal Justice Academy — Commander Console, practical checklists,
// assessment/retake schedule, and mandatory monthly offline update screens (native app).
import React, { useState } from "react";
import { Alert, Image, KeyboardAvoidingView, Linking, Modal, Platform, Pressable, ScrollView, Share, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { Asset } from "expo-asset";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { VideoView, useVideoPlayer } from "expo-video";
import { videoAssets } from "./video-assets";
import videoManifest from "../../shared/videos-manifest.json";
import * as Core from "./academy-core.js";
import type { Academy, Assessment, AttemptRecord, Bundle, Conflict, ScheduleLike, CTRule, CTFormItem, CTRulesData } from "./academy-core.js";
import { GROUPS, handbook, scheduleTemplate, units, unitById } from "./content";
import practicalsJson from "./data/practical-checklists.json";
import { addFieldSheetsToBundle, currentSchedule, receiveFieldSheetsFromBundle, type AppState } from "./store";
import { Button, C, Card, Chip, PageHead, Progress, Stat, st } from "./ui";
import { canAdminTab, setActingStaff, useActingStaff, type TabKey } from "./staff-access";
import { ActingAsBar, ViewOnlyNotice } from "./StaffAccessUI";
import { directoryData } from "./store";

export type Checklist = { id: string; title: string; category: string; unitId: string; summary: string; items: string[] };
export const practicals = (practicalsJson as unknown as { checklists: Checklist[] }).checklists;

export type AcademyNav = { screen: "commander" | "practicals" | "assessments" | "updates" | "control-tactics" | "tele-course" | "sheets" | "athletic-trainer" | "directory"; id?: string };
type Update = (fn: (p: AppState) => AppState) => void;
type Props = { state: AppState; update: Update; commander: boolean; setCommander: (v: boolean) => void; open: (n: AcademyNav) => void; exportJson: (filename: string, obj: unknown) => Promise<void>; importJson: () => Promise<unknown | null> };

export const academyOf = (s: AppState): Academy => Core.normalizeAcademy(s.academy);
const schedOf = (s: AppState): ScheduleLike => currentSchedule(s) as unknown as ScheduleLike;
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

export function unitIsLocked(s: AppState, commander: boolean, unitId: string) { return !commander && Core.unitLocked(academyOf(s), unitId, GROUPS); }
export function keyIsLocked(s: AppState, commander: boolean, key: string) { return !commander && Core.locked(academyOf(s), key); }
export function gateActive(s: AppState, commander: boolean) { return !commander && Core.updateStatus(academyOf(s)).status === "overdue"; }

export function LockedCard({ what }: { what: string }) {
  return (
    <Card style={{ alignItems: "center", paddingVertical: 28, borderStyle: "dashed" }}>
      <Text style={{ fontSize: 32 }}>🔒</Text>
      <Text style={[st.h2, { textAlign: "center" }]}>{Core.LOCK_LABEL}</Text>
      <Text style={[st.muted, { textAlign: "center", marginTop: 6 }]}>{what} is currently locked by the Academy Admin. It will open when the Admin unlocks it.</Text>
    </Card>
  );
}

export function UpdateBar({ state, open }: { state: AppState; open: (n: AcademyNav) => void }) {
  const s = Core.updateStatus(academyOf(state));
  const tone = s.status === "overdue" ? m.barBad : s.status === "due-soon" ? m.barWarn : m.barOk;
  const badge = s.status === "overdue" ? m.badgeBad : s.status === "due-soon" ? m.badgeWarn : m.badgeOk;
  return (
    <Pressable onPress={() => open({ screen: "updates" })} style={[m.bar, tone]} accessibilityRole="button">
      <View style={{ flex: 1 }}>
        <View style={st.row}>
          <View style={[m.badge, badge]}><Text style={m.badgeText}>{s.label}</Text></View>
          <Text style={m.barTitle}>  Monthly offline update · Bundle {s.bundleVersion}</Text>
        </View>
        <Text style={st.muted}>Last update {Core.fmtDate(s.lastUpdateAt)} · Next required by {Core.fmtDate(s.nextRequiredUpdateAt)}{s.simulated ? " · demo simulation" : ""}</Text>
      </View>
      <View style={{ alignItems: "center", marginLeft: 8 }}>
        <Text style={m.count}>{s.status === "overdue" ? 0 : s.daysRemaining}</Text>
        <Text style={{ fontSize: 11, color: C.muted }}>days left</Text>
      </View>
    </Pressable>
  );
}

function Field({ label, value, onChange, placeholder, keyboard, secure, multiline }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; keyboard?: "numeric" | "default"; secure?: boolean; multiline?: boolean }) {
  return (
    <View>
      <Text style={st.label}>{label}</Text>
      <TextInput style={[st.input, multiline && { minHeight: 80, textAlignVertical: "top" }]} value={value} onChangeText={onChange} placeholder={placeholder} keyboardType={keyboard ?? "default"} secureTextEntry={secure} multiline={multiline} autoCapitalize="none" />
    </View>
  );
}

function Choices({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <View style={[st.row, { gap: 6, marginTop: 4 }]}>
      {options.map(([v, label]) => (
        <Pressable key={v} onPress={() => onChange(v)} style={[m.choice, value === v && m.choiceOn]}>
          <Text style={[m.choiceText, value === v && { color: "#fff" }]}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const attemptName = (n: number) => (n === 1 ? "1st attempt" : n === 2 ? "2nd attempt" : "3rd attempt");
function assessmentDate(a: Assessment, ac: Academy) { return a.date && Core.parseISO(a.date) ? a.date : Core.itemDate(a, ac.session); }
function checklistById(id: string) { return practicals.find((c) => c.id === id) ?? null; }

function AttemptChips({ a }: { a: Assessment }) {
  return (
    <View style={[st.row, { gap: 6, marginTop: 6 }]}>
      {[1, 2, 3].map((n) => {
        const at = a.attempts[n as 1 | 2 | 3];
        let txt = at.status;
        if (at.score !== "" && at.score !== undefined) txt += " · " + at.score + "%";
        if (n > 1 && at.date) txt += " · " + Core.fmtDate(at.date);
        return <Chip key={n} label={attemptName(n) + ": " + txt} tone={at.status === "passed" ? "ok" : at.status === "failed" ? "bad" : "default"} />;
      })}
    </View>
  );
}

/* ---------------- Practical checklists ---------------- */
export function PracticalsScreen({ id, state, update, commander, open }: Props & { id?: string }) {
  const ac = academyOf(state);
  if (keyIsLocked(state, commander, "practicals")) return <LockedCard what="Practical checklists" />;
  if (id) {
    const c = checklistById(id);
    if (!c) return <Card><Text>Checklist not found.</Text></Card>;
    if (keyIsLocked(state, commander, "practical:" + c.id)) return <LockedCard what={"The " + c.title + " checklist"} />;
    const done = c.items.filter((_, i) => ac.checklistDone[c.id + ":" + i]).length;
    const linked = ac.assessments.filter((a) => a.checklistId === c.id);
    const u = c.unitId ? unitById(c.unitId) : null;
    return (
      <View>
        <Button title="← Practical checklists" kind="secondary" small onPress={() => open({ screen: "practicals" })} style={{ alignSelf: "flex-start" }} />
        <PageHead eyebrow={c.category} title={c.title} desc={c.summary} />
        <View style={st.row}><Stat value={done + " / " + c.items.length} label="Checklist items completed" /><Stat value={Math.round((done / c.items.length) * 100) + "%"} label="Checklist progress" /></View>
        <Card>
          {c.items.map((it, i) => {
            const k = c.id + ":" + i;
            const on = !!ac.checklistDone[k];
            return (
              <Pressable key={k} onPress={() => update((p) => { const n = clone(p); const a = academyOf(n); if (on) delete a.checklistDone[k]; else a.checklistDone[k] = true; n.academy = a; return n; })} style={m.checkRow} accessibilityRole="checkbox" accessibilityState={{ checked: on }}>
                <View style={[m.box, on && m.boxOn]}><Text style={{ color: "#fff", fontWeight: "700" }}>{on ? "✓" : ""}</Text></View>
                <Text style={[st.body, { flex: 1 }]}>{it}</Text>
              </Pressable>
            );
          })}
          {u ? <Text style={[st.muted, { marginTop: 8 }]}>Related study unit: Unit {u.number} · {u.title}</Text> : null}
        </Card>
        <Text style={st.h2}>Linked practical assessments & attempts</Text>
        {linked.length ? linked.map((a) => <AssessmentCard key={a.id} a={a} ac={ac} />) : <Card><Text style={st.muted}>No practical assessment is linked to this checklist yet.</Text></Card>}
      </View>
    );
  }
  return (
    <View>
      <PageHead eyebrow="Practical Skills" title="Practical checklists" desc="Firearms qualification, EVOC, defensive tactics, patrol and jail scenarios, legal and report writing, and PT/fitness assessments, linked to scheduled practicals and retake attempts." />
      {practicals.map((c) => {
        const done = c.items.filter((_, i) => ac.checklistDone[c.id + ":" + i]).length;
        const locked = keyIsLocked(state, commander, "practical:" + c.id);
        return (
          <Pressable key={c.id} disabled={locked} onPress={() => open({ screen: "practicals", id: c.id })}>
            <Card style={locked ? { backgroundColor: "#f1f3f7", borderStyle: "dashed" } : undefined}>
              <Text style={st.h3}>{locked ? "🔒 " : ""}{c.title}</Text>
              <Text style={st.muted}>{c.summary}</Text>
              <View style={[st.row, { gap: 6, marginTop: 6 }]}>
                {locked ? <Chip label={"🔒 " + Core.LOCK_LABEL} tone="bad" /> : <><Chip label={c.category} /><Chip label={done + " / " + c.items.length + " checked"} /></>}
              </View>
              {!locked ? <Progress value={(done / c.items.length) * 100} style={{ marginTop: 8 }} /> : null}
            </Card>
          </Pressable>
        );
      })}
      <Button title="Exam & practical schedule" kind="secondary" onPress={() => open({ screen: "assessments" })} style={{ marginTop: 8 }} />
    </View>
  );
}

function AssessmentCard({ a, ac, onChecklist }: { a: Assessment; ac: Academy; onChecklist?: (id: string) => void }) {
  const c = a.checklistId ? checklistById(a.checklistId) : null;
  return (
    <Card>
      <Text style={st.h3}>{a.title}</Text>
      <Text style={st.muted}>{a.kind === "practical" ? "Practical" : "Written exam"} · {Core.fmtDate(assessmentDate(a, ac))} · {a.start}{a.end ? "–" + a.end : ""}{a.location ? " · " + a.location : ""} · Pass {a.passThreshold}%{a.published ? "" : " · Draft"}</Text>
      <AttemptChips a={a} />
      {[2, 3].map((n) => { const at = a.attempts[n as 2 | 3]; return at.windowStart || at.windowEnd ? <Text key={n} style={st.muted}>{attemptName(n)} window: {at.windowStart || "—"} → {at.windowEnd || "—"}</Text> : null; })}
      {c ? <Pressable onPress={() => onChecklist && onChecklist(c.id)}><Text style={{ color: "#1d4e89", marginTop: 6, fontWeight: "600" }}>Checklist: {c.title}</Text></Pressable> : null}
    </Card>
  );
}

export function AssessmentsScreen({ state, commander, open }: Props) {
  const ac = academyOf(state);
  if (keyIsLocked(state, commander, "assessments")) return <LockedCard what="The exam and practical assessment schedule" />;
  const list = ac.assessments.filter((a) => a.published || commander).sort((x, y) => assessmentDate(x, ac).localeCompare(assessmentDate(y, ac)));
  const rules = ac.retakeRules;
  const ruleCard = (title: string, r: typeof rules.written) => (
    <Card><Text style={st.h3}>{title}</Text>
      <Text style={st.body}>Remediation cooldown: {r.cooldownDays} day(s)</Text>
      <Text style={st.body}>2nd attempt window: within {r.attempt2WindowDays} day(s) after cooldown</Text>
      <Text style={st.body}>3rd attempt window: within {r.attempt3WindowDays} day(s) (final remediation board)</Text>
      <Text style={st.body}>Pass threshold: {r.passThreshold}%</Text>
      <Text style={st.muted}>{r.remediation}</Text>
    </Card>
  );
  return (
    <View>
      <PageHead eyebrow="Exam & Practical Schedule" title="Written exams & practical assessments" desc="Dates, times, locations, pass thresholds, and 2nd/3rd attempt retake windows published by the Academy Admin." />
      <Text style={st.h2}>Written exams</Text>
      {list.filter((a) => a.kind === "written").map((a) => <AssessmentCard key={a.id} a={a} ac={ac} />)}
      <Text style={st.h2}>Practical assessments</Text>
      {list.filter((a) => a.kind === "practical").map((a) => <AssessmentCard key={a.id} a={a} ac={ac} onChecklist={(cid) => open({ screen: "practicals", id: cid })} />)}
      <Text style={st.h2}>Retake rules</Text>
      {ruleCard("Written exams", rules.written)}
      {ruleCard("Practicals", rules.practical)}
    </View>
  );
}

/* ---------------- Monthly update ---------------- */
async function applyBundleText(text: string, update: Update): Promise<string> {
  let obj: unknown;
  try { obj = JSON.parse(text); } catch { return "The bundle is not valid JSON."; }
  const v = Core.verifyBundle(obj);
  if (!v.ok) return v.error ?? "Bundle rejected.";
  try { await receiveFieldSheetsFromBundle(obj); } catch { return "Could not store the sheet files from this update. The update was not applied."; }
  update((p) => {
    const n = clone(p);
    const a = academyOf(n);
    const sched = schedOf(n);
    Core.applyBundle(a, sched, obj as Bundle);
    n.academy = a;
    n.schedule = sched as unknown as AppState["schedule"];
    return n;
  });
  return "Update bundle " + (obj as Bundle).bundleVersion + " verified and applied. 30-day clock restarted.";
}

function ImportPanel({ update, importJson }: { update: Update; importJson: () => Promise<unknown | null> }) {
  const [pasted, setPasted] = useState("");
  const [result, setResult] = useState("");
  return (
    <Card>
      <Text style={st.h3}>Import monthly update bundle</Text>
      <Text style={st.muted}>Choose the .json bundle issued by the Academy Admin, or paste its contents. The app checks the SHA-256 checksum offline, applies schedule, exam/retake, lock, and policy updates, and restarts the 30-day clock.</Text>
      <Button title="Choose bundle file (.json)" onPress={async () => { try { const obj = await importJson(); if (obj) setResult(await applyBundleText(JSON.stringify(obj), update)); } catch { setResult("That file could not be read."); } }} style={{ marginTop: 10, alignSelf: "flex-start" }} />
      <Field label="Or paste bundle JSON" value={pasted} onChange={setPasted} multiline placeholder='{ "format": "fccja-academy-monthly-update", ... }' />
      <Button title="Verify and apply pasted bundle" kind="secondary" onPress={async () => setResult(await applyBundleText(pasted, update))} style={{ marginTop: 8, alignSelf: "flex-start" }} />
      {result ? <Text style={[st.body, { marginTop: 8 }]}>{result}</Text> : null}
    </Card>
  );
}

export function UpdatesScreen({ state, update, commander, importJson }: Props) {
  const ac = academyOf(state);
  const s = Core.updateStatus(ac);
  return (
    <View>
      <PageHead eyebrow="Mandatory Monthly Offline Update" title="Monthly update center" desc="This app runs fully offline. A monthly update bundle keeps every device current with academy policy, schedule, exam, and lock changes at least once every 30 days." />
      <UpdateBar state={state} open={() => {}} />
      <Card>
        <Text style={st.h3}>Update status</Text>
        <Text style={st.body}>Status: {s.label}{s.simulated ? " (simulated)" : ""}</Text>
        <Text style={st.body}>Bundle version: {s.bundleVersion}</Text>
        <Text style={st.body}>Policy revision: {s.policyRevision}</Text>
        <Text style={st.body}>Last update: {Core.fmtDate(s.lastUpdateAt)}</Text>
        <Text style={st.body}>Next required update: {Core.fmtDate(s.nextRequiredUpdateAt)}</Text>
        <Text style={[st.h3, { marginTop: 10 }]}>Policy notes from the Admin</Text>
        <Text style={st.muted}>{ac.update.policyNotes || "None."}</Text>
        <Text style={[st.h3, { marginTop: 10 }]}>Update history</Text>
        {ac.update.history.length ? ac.update.history.slice().reverse().map((h, i) => <Text key={i} style={st.muted}>{Core.fmtDate(h.appliedAt)} · {h.bundleVersion}{h.sync ? " · approved offline sync verification" : ""}</Text>) : <Text style={st.muted}>No bundles imported yet.</Text>}
      </Card>
      <ImportPanel update={update} importJson={importJson} />
      {commander ? <Text style={st.muted}>Admin: generate monthly update bundles in the Admin Console → Monthly Updates.</Text> : null}
    </View>
  );
}

export function UpdateGate({ state, update, importJson }: { state: AppState; update: Update; importJson: () => Promise<unknown | null> }) {
  const s = Core.updateStatus(academyOf(state));
  return (
    <View>
      <Card style={{ borderTopWidth: 5, borderTopColor: C.bad }}>
        <Text style={{ fontSize: 32, textAlign: "center" }}>⏳</Text>
        <Text style={[st.h2, { textAlign: "center" }]}>Mandatory monthly update required</Text>
        <Text style={[st.body, { marginTop: 6 }]}>The last update was {Core.fmtDate(s.lastUpdateAt)} (bundle {s.bundleVersion}). The required 30-day offline update {s.simulated ? "is being simulated as overdue" : "was due by " + Core.fmtDate(s.nextRequiredUpdateAt)}. Import the current monthly update bundle from the Academy Admin to continue.</Text>
      </Card>
      <ImportPanel update={update} importJson={importJson} />
    </View>
  );
}

/* ---------------- Schedule panel ---------------- */
function capacityText(t: Core.Timelapse) {
  return "Scheduled " + t.scheduledHours + " h + retake buffer " + Math.max(t.bufferHours, t.retakeHours) + " h = " + t.totalNeededHours + " h · Capacity " + t.capacityHours + " h · Required minimum " + t.requiredHours + " h";
}
function overflowText(t: Core.Timelapse) {
  const parts: string[] = [];
  if (t.overflowDays) parts.push("scheduled items run " + t.overflowDays + " day(s) past the session end (" + Core.fmtDate(t.end) + ")");
  if (t.hoursOverflow) parts.push("required hours (" + t.totalNeededHours + " h including retake buffer) exceed session capacity (" + t.capacityHours + " h)");
  return parts.join("; ") + ".";
}
function SessionStructure({ session }: { session: Academy["session"] }) {
  const p = Core.sessionPhases(session);
  return (
    <View style={{ marginTop: 10, marginBottom: 8, padding: 10, borderLeftWidth: 4, borderLeftColor: C.gold, backgroundColor: C.goldSoft, borderRadius: 6 }}>
      <Text style={{ color: C.navy, fontWeight: "700" }}>{p.summary}</Text>
      <Text style={[st.muted, { marginTop: 4, fontSize: 13 }]}>Deputy School: {p.deputyWeeks ? Core.fmtDate(p.deputyStart) + " – " + Core.fmtDate(p.deputyEnd) : "not included"}</Text>
      <Text style={[st.muted, { fontSize: 13 }]}>Joint School — Deputies & Police Officers: {p.jointWeeks ? Core.fmtDate(p.jointStart) + " – " + Core.fmtDate(p.jointEnd) : "not included"}</Text>
      {Number(session.weeks) !== p.totalWeeks ? <Text style={[st.muted, { fontSize: 13 }]}>Configured session duration: {session.weeks} weeks; phase durations total {p.totalWeeks} weeks.</Text> : null}
    </View>
  );
}

export function SessionPanel({ state, commander, open }: { state: AppState; commander: boolean; open: (n: AcademyNav) => void }) {
  const ac = academyOf(state);
  const items = schedOf(state).items;
  const t = Core.timelapse(items, ac);
  const conflicts = Core.detectConflicts(items, ac).filter((c) => !c.warningOnly);
  return (
    <Card>
      <Text style={st.eyebrow}>HOLIDAY-AWARE SESSION TIMELAPSE</Text>
      <Text style={st.h3}>{ac.session.name}</Text>
      <Text style={st.muted}>{Core.fmtDate(t.start)} → {Core.fmtDate(t.end)} · {t.spanDays} days · {t.businessDays} instructional days after holidays</Text>
      <SessionStructure session={ac.session} />
      <Text style={[st.body, { marginTop: 6 }]}>{capacityText(t)}</Text>
      <Progress value={t.utilization} style={{ marginTop: 6 }} />
      <Text style={st.muted}>{t.utilization}% of session capacity</Text>
      {t.overflow ? <Text style={m.alertBad}>Timelapse Overflow Warning: {overflowText(t)}</Text> : <Text style={m.alertOk}>Curriculum fits within the session timelapse.</Text>}
      {conflicts.length ? (
        <View style={m.alertWarnBox}>
          <Text style={{ color: "#78350f", fontWeight: "700" }}>{conflicts.length} holiday/weekend/window conflict{conflicts.length === 1 ? "" : "s"} detected. {commander ? "Review suggestions in the Admin Console." : "The Academy Admin reviews and applies schedule changes."}</Text>
          {conflicts.slice(0, 6).map((c) => <Text key={c.key} style={{ color: "#78350f" }}>• {Core.fmtDate(c.date)} · {c.title} — {c.reasons.join("; ")}</Text>)}
        </View>
      ) : <Text style={m.alertOk}>No holiday or weekend conflicts on the schedule.</Text>}
      <View style={{ marginTop: 10 }}>
        <Text style={[st.body, { fontWeight: "700" }]}>Holidays and closures during this session</Text>
        {Core.sessionHolidays(items, ac).map((h) => (
          <Text key={h.date + h.name} style={[st.muted, { marginTop: 3 }]}>{Core.fmtDate(h.date)} · {h.name} — {h.conflicts ? h.conflicts + " scheduling conflict" + (h.conflicts === 1 ? "" : "s") : "no scheduled conflicts"}</Text>
        ))}
      </View>
      <View style={[st.row, { gap: 8, marginTop: 8 }]}>
        <Button title="Exam & practical schedule" kind="secondary" small onPress={() => open({ screen: "assessments" })} />
        {commander ? <Button title="Admin Console" small onPress={() => open({ screen: "commander" })} /> : null}
      </View>
    </Card>
  );
}

/* ---------------- Commander console ---------------- */
const CMD_TABS: [string, string][] = [["overview", "Overview"], ["order", "Curriculum & Schedule Order"], ["assessments", "Exams & Retakes"], ["locks", "Lock / Unlock"], ["updates", "Monthly Updates"], ["holidays", "Holidays & Conflicts"], ["timelapse", "Session Timelapse"], ["settings", "Settings"]];

export function CommanderScreen({ state, update, commander, setCommander, exportJson, importJson, open }: Props) {
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [err, setErr] = useState("");
  const [tab, setTab] = useState("overview");
  useActingStaff();
  const ac = academyOf(state);
  const mutate = (fn: (a: Academy, sched: ScheduleLike, p: AppState) => void) => update((p) => { const n = clone(p); const a = academyOf(n); const s = schedOf(n); fn(a, s, n); n.academy = a; n.schedule = s as unknown as AppState["schedule"]; return n; });
  if (!commander) {
    return (
      <View>
        <PageHead eyebrow="Instructor / Admin" title="Admin Console" desc="Admin Mode is locked." />
        <Card>
          {!Core.pinIsSet(ac) ? (
            <>
              <Text style={st.h3}>Set a Admin PIN for this device</Text>
              <Text style={st.muted}>Use 4–12 digits. You will need it the next time you open the Instructor / Admin Console.</Text>
              <Field label="New Admin PIN" value={pin} onChange={setPin} keyboard="numeric" secure />
              <Field label="Confirm PIN" value={pin2} onChange={setPin2} keyboard="numeric" secure />
              {err ? <Text style={{ color: C.bad }}>{err}</Text> : null}
              <Button title="Save PIN and open Admin Mode" onPress={() => {
                const p = pin.trim();
                if (!/^\d{4,12}$/.test(p)) { setErr("PIN must be 4–12 digits."); return; }
                if (p !== pin2.trim()) { setErr("PINs do not match."); return; }
                mutate((a) => { Core.setPin(a, p); });
                setCommander(true); setActingStaff(""); setErr(""); setPin(""); setPin2("");
              }} style={{ marginTop: 10, alignSelf: "flex-start" }} />
            </>
          ) : (
            <>
              <Text style={st.h3}>Enter the Admin PIN</Text>
              <Field label="Admin PIN" value={pin} onChange={setPin} keyboard="numeric" secure />
              {err ? <Text style={{ color: C.bad }}>{err}</Text> : null}
              <Button title="Unlock Admin Mode" onPress={() => {
                const p = pin.trim();
                if (Core.checkPin(ac, p)) {
                  if (String(ac.pin).indexOf("sha256:") !== 0) mutate((a) => { Core.setPin(a, p); });
                  setCommander(true); setActingStaff(""); setErr(""); setPin("");
                } else setErr("Incorrect PIN.");
              }} style={{ marginTop: 10, alignSelf: "flex-start" }} />
            </>
          )}
        </Card>
      </View>
    );
  }
  return (
    <View>
      <PageHead eyebrow="Instructor / Admin Mode" title="Admin Console" desc="Schedule written exams and practicals, manage 2nd and 3rd attempts, lock or unlock course data, issue monthly offline updates, and fit the curriculum to the session timelapse." />
      <View style={[st.row, { gap: 6, marginBottom: 10 }]}>
        {CMD_TABS.map(([k, label]) => (
          <Pressable key={k} onPress={() => setTab(k)} style={[m.choice, tab === k && m.choiceOn]}><Text style={[m.choiceText, tab === k && { color: "#fff" }]}>{label}</Text></Pressable>
        ))}
      </View>
      <ActingAsBar state={state} />
      {tab === "overview" ? <><Overview ac={ac} state={state} setCommander={setCommander} /><StaffAccessSummaryCard state={state} openDirectory={() => open({ screen: "directory" })} /></> : null}
      {tab === "assessments" ? (canAdminTab(state, commander, "exams") ? <CmdAssessments ac={ac} mutate={mutate} /> : <ViewOnlyNotice state={state} tab="exams" />) : null}
      {tab === "locks" ? (canAdminTab(state, commander, "locks") ? <CmdLocks ac={ac} state={state} mutate={mutate} /> : <ViewOnlyNotice state={state} tab="locks" />) : null}
      {tab === "updates" ? (canAdminTab(state, commander, "updates") ? <CmdUpdates ac={ac} state={state} mutate={mutate} update={update} exportJson={exportJson} importJson={importJson} /> : <ViewOnlyNotice state={state} tab="updates" />) : null}
      {tab === "holidays" ? (canAdminTab(state, commander, "schedule") ? <CmdHolidays ac={ac} state={state} mutate={mutate} /> : <ViewOnlyNotice state={state} tab="schedule" />) : null}
      {tab === "timelapse" ? (canAdminTab(state, commander, "schedule") ? <CmdTimelapse ac={ac} state={state} mutate={mutate} /> : <ViewOnlyNotice state={state} tab="schedule" />) : null}
      {tab === "order" ? (canAdminTab(state, commander, "schedule") ? <><RoutinePanel state={state} update={update} commander={commander} order /><CurriculumOrderPanel state={state} update={update} /></> : <ViewOnlyNotice state={state} tab="schedule" />) : null}
      {tab === "settings" ? (canAdminTab(state, commander, "updates") ? <CmdSettings ac={ac} mutate={mutate} setCommander={setCommander} /> : <><ViewOnlyNotice state={state} tab="updates" /><Button title="Exit Admin" kind="secondary" small onPress={() => { setCommander(false); setActingStaff(""); }} /></>) : null}
    </View>
  );
}

type Mutate = (fn: (a: Academy, sched: ScheduleLike, p: AppState) => void) => void;

function Overview({ ac, state, setCommander }: { ac: Academy; state: AppState; setCommander: (v: boolean) => void }) {
  const items = schedOf(state).items;
  const t = Core.timelapse(items, ac);
  const conflicts = Core.detectConflicts(items, ac).filter((c) => !c.warningOnly);
  const s = Core.updateStatus(ac);
  return (
    <View>
      <View style={st.row}>
        <Stat value={String(ac.assessments.length)} label="Scheduled exams & practicals" />
        <Stat value={String(Object.keys(ac.locks).length)} label="Active locks" />
        <Stat value={String(conflicts.length)} label="Holiday / window conflicts" />
        <Stat value={s.label} label="Monthly update status" />
      </View>
      <Card>
        <Text style={st.h3}>Session timelapse</Text>
        <Text style={st.body}>{capacityText(t)}</Text>
        <Progress value={t.utilization} style={{ marginTop: 6 }} />
        {t.overflow ? <Text style={m.alertBad}>Timelapse Overflow Warning: {overflowText(t)}</Text> : <Text style={m.alertOk}>Curriculum fits within the session timelapse ({Core.fmtDate(t.start)} → {Core.fmtDate(t.end)}).</Text>}
      </Card>
      <Card>
        <Text style={st.h3}>Demo controls</Text>
        <Text style={st.muted}>Exit Admin Mode to see exactly what recruits see, including locks and the monthly update gate.</Text>
        <Button title="Exit Admin (Recruit view)" kind="secondary" onPress={() => { setCommander(false); setActingStaff(""); }} style={{ marginTop: 8, alignSelf: "flex-start" }} />
      </Card>
    </View>
  );
}

type AssessDraft = { id?: string; kind: "written" | "practical"; title: string; week: string; day: string; date: string; start: string; end: string; location: string; passThreshold: string; checklistId: string; published: boolean };
function CmdAssessments({ ac, mutate }: { ac: Academy; mutate: Mutate }) {
  const [draft, setDraft] = useState<AssessDraft | null>(null);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [rules, setRules] = useState(() => clone(ac.retakeRules));
  const list = ac.assessments.slice().sort((x, y) => assessmentDate(x, ac).localeCompare(assessmentDate(y, ac)));
  const startNew = (kind: "written" | "practical") => setDraft({ kind, title: "", week: "1", day: "Monday", date: "", start: "09:00", end: "11:00", location: "", passThreshold: String(ac.retakeRules[kind].passThreshold), checklistId: "", published: true });
  const edit = (a: Assessment) => setDraft({ id: a.id, kind: a.kind, title: a.title, week: String(a.week), day: a.day, date: a.date, start: a.start, end: a.end, location: a.location, passThreshold: String(a.passThreshold), checklistId: a.checklistId, published: a.published });
  const saveDraft = () => {
    if (!draft) return;
    mutate((a) => {
      const existing = draft.id ? a.assessments.find((x) => x.id === draft.id) : undefined;
      const obj = Core.normalizeAssessment({ ...(existing ?? {}), id: existing ? existing.id : "as-" + Date.now().toString(36), kind: draft.kind, title: draft.title.trim() || "Assessment", week: draft.week, day: draft.day, date: draft.date.trim(), start: draft.start, end: draft.end, location: draft.location, passThreshold: Number(draft.passThreshold) || 80, checklistId: draft.checklistId, published: draft.published, attempts: existing ? existing.attempts : undefined });
      a.assessments = existing ? a.assessments.map((x) => (x.id === existing.id ? obj : x)) : a.assessments.concat([obj]);
    });
    setDraft(null);
  };
  const attemptTarget = attemptId ? ac.assessments.find((a) => a.id === attemptId) : null;
  return (
    <View>
      <View style={[st.row, { gap: 8, marginBottom: 8 }]}>
        <Button title="+ Schedule written exam" small onPress={() => startNew("written")} />
        <Button title="+ Schedule practical" small onPress={() => startNew("practical")} />
      </View>
      {draft ? (
        <Card style={{ borderColor: C.gold }}>
          <Text style={st.h3}>{draft.id ? "Edit / reschedule assessment" : "Schedule " + (draft.kind === "practical" ? "practical" : "written exam")}</Text>
          <Field label="Title" value={draft.title} onChange={(v) => setDraft({ ...draft, title: v })} />
          <Text style={st.label}>Kind</Text>
          <Choices value={draft.kind} onChange={(v) => setDraft({ ...draft, kind: v as "written" | "practical" })} options={[["written", "Written exam"], ["practical", "Practical"]]} />
          <Field label="Date (YYYY-MM-DD, optional — otherwise week/day)" value={draft.date} onChange={(v) => setDraft({ ...draft, date: v })} placeholder="2027-01-15" />
          <Field label="Week" value={draft.week} onChange={(v) => setDraft({ ...draft, week: v })} keyboard="numeric" />
          <Text style={st.label}>Day</Text>
          <Choices value={draft.day} onChange={(v) => setDraft({ ...draft, day: v })} options={Core.DAYS.map((d) => [d, d.slice(0, 3)] as [string, string])} />
          <Field label="Start (HH:MM)" value={draft.start} onChange={(v) => setDraft({ ...draft, start: v })} />
          <Field label="End (HH:MM)" value={draft.end} onChange={(v) => setDraft({ ...draft, end: v })} />
          <Field label="Location" value={draft.location} onChange={(v) => setDraft({ ...draft, location: v })} />
          <Field label="Pass threshold (%)" value={draft.passThreshold} onChange={(v) => setDraft({ ...draft, passThreshold: v })} keyboard="numeric" />
          <Text style={st.label}>Practical checklist</Text>
          <Choices value={draft.checklistId} onChange={(v) => setDraft({ ...draft, checklistId: v })} options={(([["", "None"]] as [string, string][]).concat(practicals.map((c) => [c.id, c.title] as [string, string])))} />
          <View style={[st.row, { marginTop: 10 }]}><Switch value={draft.published} onValueChange={(v) => setDraft({ ...draft, published: v })} /><Text style={{ marginLeft: 8 }}>Publish to recruits</Text></View>
          <View style={[st.row, { gap: 8, marginTop: 10 }]}><Button title="Save assessment" small onPress={saveDraft} /><Button title="Cancel" kind="secondary" small onPress={() => setDraft(null)} /></View>
        </Card>
      ) : null}
      {attemptTarget ? <AttemptEditor key={attemptTarget.id} a={attemptTarget} ac={ac} mutate={mutate} onClose={() => setAttemptId(null)} /> : null}
      {list.map((a) => (
        <Card key={a.id}>
          <Text style={st.h3}>{a.title}</Text>
          <Text style={st.muted}>{a.kind === "practical" ? "Practical" : "Written exam"} · {Core.fmtDate(assessmentDate(a, ac))} · {a.start}{a.end ? "–" + a.end : ""}{a.location ? " · " + a.location : ""} · Pass {a.passThreshold}% · {a.published ? "Published" : "Draft"}</Text>
          <AttemptChips a={a} />
          <View style={[st.row, { gap: 6, marginTop: 8 }]}>
            <Button title="Edit / reschedule" kind="secondary" small onPress={() => edit(a)} />
            <Button title="2nd / 3rd attempts" kind="secondary" small onPress={() => setAttemptId(a.id)} />
            <Button title={a.published ? "Unpublish" : "Publish"} kind="secondary" small onPress={() => mutate((x) => { const t = x.assessments.find((y) => y.id === a.id); if (t) t.published = !t.published; })} />
            <Button title="Delete" kind="danger" small onPress={() => Alert.alert("Delete assessment", 'Delete "' + a.title + '"?', [{ text: "Cancel" }, { text: "Delete", style: "destructive", onPress: () => mutate((x) => { x.assessments = x.assessments.filter((y) => y.id !== a.id); }) }])} />
          </View>
        </Card>
      ))}
      <Text style={st.h2}>Retake rules (remediation & cooldown)</Text>
      {(["written", "practical"] as const).map((k) => (
        <Card key={k}>
          <Text style={st.h3}>{k === "written" ? "Written exams" : "Practicals"}</Text>
          <Field label="Cooldown before retake (days)" value={String(rules[k].cooldownDays)} onChange={(v) => setRules({ ...rules, [k]: { ...rules[k], cooldownDays: Number(v) || 0 } })} keyboard="numeric" />
          <Field label="2nd attempt window (days)" value={String(rules[k].attempt2WindowDays)} onChange={(v) => setRules({ ...rules, [k]: { ...rules[k], attempt2WindowDays: Number(v) || 1 } })} keyboard="numeric" />
          <Field label="3rd attempt window (days)" value={String(rules[k].attempt3WindowDays)} onChange={(v) => setRules({ ...rules, [k]: { ...rules[k], attempt3WindowDays: Number(v) || 1 } })} keyboard="numeric" />
          <Field label="Default pass threshold (%)" value={String(rules[k].passThreshold)} onChange={(v) => setRules({ ...rules, [k]: { ...rules[k], passThreshold: Number(v) || 80 } })} keyboard="numeric" />
          <Field label="Remediation requirement" value={rules[k].remediation} onChange={(v) => setRules({ ...rules, [k]: { ...rules[k], remediation: v } })} multiline />
        </Card>
      ))}
      <View style={[st.row, { gap: 8 }]}>
        <Button title="Save retake rules" small onPress={() => mutate((a) => { a.retakeRules = clone(rules); })} />
        <Button title="Suggest retake windows for failed attempts" kind="secondary" small onPress={() => {
          let n = 0;
          mutate((a) => {
            a.assessments.forEach((x) => {
              const sw = suggestWindows(x, a);
              ([2, 3] as const).forEach((k) => {
                const prev = x.attempts[(k - 1) as 1 | 2];
                if (prev.status === "failed") {
                  x.attempts[k].windowStart = sw[k].start; x.attempts[k].windowEnd = sw[k].end;
                  if (!x.attempts[k].date) x.attempts[k].date = sw[k].start;
                  if (x.attempts[k].status === "pending") x.attempts[k].status = "scheduled";
                  n++;
                }
              });
            });
          });
          Alert.alert("Retake windows", n ? "Suggested retake windows filled for " + n + " retake(s)." : "No failed attempts need a retake window.");
        }} />
      </View>
    </View>
  );
}

function suggestWindows(a: Assessment, ac: Academy) {
  const rules = ac.retakeRules[a.kind];
  const base = a.attempts[1].date && Core.parseISO(a.attempts[1].date) ? a.attempts[1].date : assessmentDate(a, ac);
  const cd = Number(rules.cooldownDays) || 0;
  let w2s = Core.addDays(base, cd + 1);
  if (!Core.isBusinessDay(w2s, ac)) w2s = Core.nextBusinessDay(w2s, ac);
  const w2e = Core.addDays(w2s, Number(rules.attempt2WindowDays) || 7);
  const a2 = a.attempts[2].date && Core.parseISO(a.attempts[2].date) ? a.attempts[2].date : w2s;
  let w3s = Core.addDays(a2, cd + 1);
  if (!Core.isBusinessDay(w3s, ac)) w3s = Core.nextBusinessDay(w3s, ac);
  const w3e = Core.addDays(w3s, Number(rules.attempt3WindowDays) || 7);
  return { 2: { start: w2s, end: w2e }, 3: { start: w3s, end: w3e } };
}

function AttemptEditor({ a, ac, mutate, onClose }: { a: Assessment; ac: Academy; mutate: Mutate; onClose: () => void }) {
  const [att, setAtt] = useState(() => clone(a.attempts));
  const set = (n: 1 | 2 | 3, k: keyof AttemptRecord, v: string) => setAtt({ ...att, [n]: { ...att[n], [k]: v } });
  const rules = ac.retakeRules[a.kind];
  return (
    <Card style={{ borderColor: C.gold }}>
      <Text style={st.h3}>Attempt manager — {a.title}</Text>
      <Text style={st.muted}>Pass threshold {a.passThreshold}%. Cooldown {rules.cooldownDays} day(s); 2nd attempt window {rules.attempt2WindowDays} day(s); 3rd attempt window {rules.attempt3WindowDays} day(s).</Text>
      {([1, 2, 3] as const).map((n) => (
        <View key={n} style={m.attemptBlock}>
          <Text style={{ fontWeight: "700", color: C.navy }}>{attemptName(n)}{n === 3 ? " (final remediation board)" : n === 2 ? " (retake)" : ""}</Text>
          <Text style={st.label}>Status</Text>
          <Choices value={att[n].status} onChange={(v) => set(n, "status", v)} options={[["pending", "Pending"], ["scheduled", "Scheduled"], ["passed", "Passed"], ["failed", "Failed"], ["excused", "Excused / accommodated"]]} />
          <Field label="Score (%)" value={String(att[n].score ?? "")} onChange={(v) => set(n, "score", v)} keyboard="numeric" />
          <Field label={n === 1 ? "Attempt date (YYYY-MM-DD)" : "Retake date (YYYY-MM-DD)"} value={att[n].date} onChange={(v) => set(n, "date", v)} />
          {n > 1 ? <>
            <Field label="Retake window start" value={att[n].windowStart} onChange={(v) => set(n, "windowStart", v)} />
            <Field label="Retake window end" value={att[n].windowEnd} onChange={(v) => set(n, "windowEnd", v)} />
          </> : null}
          <Field label="Accommodation / notes" value={att[n].notes} onChange={(v) => set(n, "notes", v)} />
        </View>
      ))}
      <View style={[st.row, { gap: 8, marginTop: 8 }]}>
        <Button title="Fill suggested retake windows" kind="secondary" small onPress={() => { const w = suggestWindows({ ...a, attempts: att }, ac); setAtt({ ...att, 2: { ...att[2], windowStart: w[2].start, windowEnd: w[2].end, date: att[2].date || w[2].start }, 3: { ...att[3], windowStart: w[3].start, windowEnd: w[3].end, date: att[3].date || w[3].start } }); }} />
        <Button title="Save attempts" small onPress={() => { mutate((x) => { const t = x.assessments.find((y) => y.id === a.id); if (t) t.attempts = clone(att); }); onClose(); }} />
        <Button title="Cancel" kind="secondary" small onPress={onClose} />
      </View>
    </Card>
  );
}

function LockRow({ ac, k, label, sub, mutate }: { ac: Academy; k: string; label: string; sub?: string; mutate: Mutate }) {
  const on = !!ac.locks[k];
  return (
    <View style={m.lockRow}>
      <View style={{ flex: 1 }}><Text style={{ fontWeight: "600", color: C.navy }}>{label}</Text>{sub ? <Text style={st.muted}>{sub}</Text> : null}</View>
      <Button title={on ? "🔒 Locked — unlock" : "🔓 Unlocked — lock"} kind={on ? "primary" : "secondary"} small onPress={() => mutate((a) => Core.setLock(a, k, !a.locks[k]))} />
    </View>
  );
}

function CmdLocks({ ac, state, mutate }: { ac: Academy; state: AppState; mutate: Mutate }) {
  const items = schedOf(state).items;
  const weeks = Array.from(new Set(items.map((i) => i.week))).sort((a, b) => a - b);
  const [week, setWeek] = useState(String(weeks[0] ?? 1));
  const weekLock = (on: boolean) => mutate((a, s) => { Core.unitsForWeek(s.items, Number(week)).forEach((u) => Core.setLock(a, "unit:" + u, on)); });
  return (
    <View>
      <View style={[st.row, { gap: 8, marginBottom: 8 }]}>
        <Button title="Unlock All" kind="gold" small onPress={() => mutate((a) => { a.locks = {}; })} />
        <Button title="Lock all 35 units" kind="secondary" small onPress={() => mutate((a) => { units.forEach((u) => { a.locks["unit:" + u.id] = true; }); })} />
      </View>
      <Card>
        <Text style={st.h3}>Bulk lock / unlock by week or phase</Text>
        <Text style={st.label}>Schedule week</Text>
        <Choices value={week} onChange={setWeek} options={weeks.map((w) => [String(w), "Week " + w] as [string, string])} />
        <View style={[st.row, { gap: 8, marginTop: 8 }]}>
          <Button title="Lock units in this week" kind="secondary" small onPress={() => weekLock(true)} />
          <Button title="Unlock units in this week" kind="secondary" small onPress={() => weekLock(false)} />
        </View>
        <Text style={st.muted}>Week locks apply to the study units linked on that week's schedule.</Text>
      </Card>
      <Card>
        <Text style={st.h3}>Course areas</Text>
        <LockRow ac={ac} k="videos" label="Videos Library" mutate={mutate} />
        <LockRow ac={ac} k="quizzes" label="All practice exams / quizzes" mutate={mutate} />
        <LockRow ac={ac} k="flashcards" label="All flashcards" mutate={mutate} />
        <LockRow ac={ac} k="assessments" label="Exam & practical assessment schedule" mutate={mutate} />
        <LockRow ac={ac} k="practicals" label="All practical checklists" mutate={mutate} />
        <LockRow ac={ac} k="handbook" label="Handbook (PDF and quick reference)" mutate={mutate} />
        <LockRow ac={ac} k="control-tactics" label="Control Tactics" sub="Mat room safety rules, use-of-force standards, diagrams, handbook, and instructor forms. Unlocked by default." mutate={mutate} />
      </Card>
      <Card>
        <Text style={st.h3}>Modules (phases)</Text>
        {GROUPS.map((g) => (
          <View key={g.id}>
            <LockRow ac={ac} k={"module:" + g.id} label={g.title} sub={g.units.length + " units"} mutate={mutate} />
            <View style={[st.row, { gap: 6, marginBottom: 6 }]}>
              <Button title="Lock phase" kind="secondary" small onPress={() => mutate((a) => { Core.setLock(a, "module:" + g.id, true); g.units.forEach((u) => Core.setLock(a, "unit:" + u, true)); })} />
              <Button title="Unlock phase" kind="secondary" small onPress={() => mutate((a) => { Core.setLock(a, "module:" + g.id, false); g.units.forEach((u) => Core.setLock(a, "unit:" + u, false)); })} />
            </View>
          </View>
        ))}
      </Card>
      <Card>
        <Text style={st.h3}>Study units (all 35) — notes, quizzes, flashcards</Text>
        {units.slice().sort((a, b) => a.number - b.number).map((u) => (
          <View key={u.id} style={{ paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: "#eef1f6" }}>
            <Text style={{ fontWeight: "600", color: C.navy }}>Unit {u.number} · {u.title}</Text>
            <View style={[st.row, { gap: 6, marginTop: 4 }]}>
              {([["unit:", "Whole unit"], ["notes:", "Notes"], ["quiz:", "Quiz"], ["cards:", "Flashcards"]] as [string, string][]).map(([p, label]) => {
                const on = !!ac.locks[p + u.id];
                return <Button key={p} title={(on ? "🔒 " : "🔓 ") + label} kind={on ? "primary" : "secondary"} small onPress={() => mutate((a) => Core.setLock(a, p + u.id, !a.locks[p + u.id]))} />;
              })}
            </View>
          </View>
        ))}
      </Card>
      <Card>
        <Text style={st.h3}>Practical checklists</Text>
        {practicals.map((c) => <LockRow key={c.id} ac={ac} k={"practical:" + c.id} label={c.title} mutate={mutate} />)}
      </Card>
      <Card>
        <Text style={st.h3}>Handbook sections</Text>
        {handbook.map((s) => <LockRow key={s.id} ac={ac} k={"handbook:" + s.id} label={s.title} sub={s.part} mutate={mutate} />)}
      </Card>
    </View>
  );
}

function CmdUpdates({ ac, state, mutate, update, exportJson, importJson }: { ac: Academy; state: AppState; mutate: Mutate; update: Update; exportJson: (f: string, o: unknown) => Promise<void>; importJson: () => Promise<unknown | null> }) {
  const [changelog, setChangelog] = useState("Monthly curriculum, schedule, and policy refresh.");
  const [notes, setNotes] = useState(ac.update.policyNotes || "");
  const [rev, setRev] = useState(ac.update.policyRevision);
  const [out, setOut] = useState("");
  return (
    <View>
      <UpdateBar state={state} open={() => {}} />
      <Card>
        <Text style={st.h3}>Admin bundle generator</Text>
        <Text style={st.muted}>Exports a monthly update bundle (.json) with a SHA-256 checksum and the current schedule, exam and retake dates, lock state, session timelapse, closures, and policy notes. Distribute it offline by email, intranet, AirDrop, or USB.</Text>
        <Field label="Changelog (one item per line)" value={changelog} onChange={setChangelog} multiline />
        <Field label="Policy notes" value={notes} onChange={setNotes} multiline />
        <Field label="Policy revision" value={rev} onChange={setRev} />
        <Button title="Generate & share bundle" onPress={async () => {
          const bundle = Core.buildBundle(ac, schedOf(state), { changelog: changelog.split("\n").map((s) => s.trim()).filter(Boolean), policyNotes: notes, policyRevision: rev });
          mutate((a) => { a.update.policyNotes = notes; });
          setOut("Bundle " + bundle.bundleVersion + " generated · " + bundle.checksum.slice(0, 27) + "… · expires " + String(bundle.expiresAt ?? ""));
          try { await addFieldSheetsToBundle(bundle); }
          catch (e) { Alert.alert("Monthly update", e instanceof Error ? e.message : "Could not include attached sheet files."); return; }
          await exportJson("fccja-monthly-update-" + bundle.bundleVersion + ".json", bundle);
        }} style={{ marginTop: 10, alignSelf: "flex-start" }} />
        {out ? <Text style={[st.muted, { marginTop: 6 }]}>{out}</Text> : null}
      </Card>
      <Card>
        <Text style={st.h3}>Demo & enforcement</Text>
        <Button title={ac.simulateOverdue ? "Stop 30-day overdue simulation" : "Simulate 30-Day Overdue"} kind={ac.simulateOverdue ? "primary" : "secondary"} small onPress={() => mutate((a) => { a.simulateOverdue = !a.simulateOverdue; })} style={{ alignSelf: "flex-start" }} />
        <Button title="Run approved offline sync verification" kind="secondary" small onPress={() => mutate((a) => Core.approvedSync(a))} style={{ alignSelf: "flex-start", marginTop: 8 }} />
        <Text style={[st.muted, { marginTop: 6 }]}>Turn on the simulation, exit Admin Mode, and the recruit sees the mandatory update gate.</Text>
      </Card>
      <ImportPanel update={update} importJson={importJson} />
    </View>
  );
}

function CmdHolidays({ ac, state, mutate }: { ac: Academy; state: AppState; mutate: Mutate }) {
  const items = schedOf(state).items;
  const conflicts = Core.detectConflicts(items, ac);
  const closures = Core.allClosures(ac);
  const end = Core.sessionEnd(ac.session);
  const [date, setDate] = useState("");
  const [name, setName] = useState("");
  const [log, setLog] = useState<string[]>([]);
  return (
    <View>
      <Card>
        <Text style={st.h3}>Detected conflicts & suggestions</Text>
        {conflicts.length ? conflicts.map((c: Conflict) => (
          <View key={c.key} style={m.conflict}>
            <Text style={{ fontWeight: "700", color: C.navy }}>{c.title}</Text>
            <Text style={st.muted}>{Core.fmtDate(c.date)} · {c.reasons.join("; ")}</Text>
            <View style={[st.row, { gap: 6, marginTop: 6 }]}>
              {c.suggestions.map((sg, i) => (
                <Button key={sg.id + i} title={"Apply: " + sg.label} kind={i ? "secondary" : "primary"} small onPress={() => mutate((a, s) => {
                  const fresh = Core.detectConflicts(s.items, a).find((x) => x.key === c.key);
                  if (fresh) Core.applyDate(s, a, fresh, sg.date);
                })} />
              ))}
            </View>
          </View>
        )) : <Text style={m.alertOk}>No conflicts. Every scheduled item, exam, practical, and retake falls on an instructional day inside the session window.</Text>}
        <Button title="Auto-Reflow Around Holidays — Preserving Custom Order" onPress={() => { let l: string[] = []; mutate((a, s) => { l = Core.autoReflowPreserveOrder(s, a); }); setLog(l); }} style={{ marginTop: 10, alignSelf: "flex-start" }} />
        {log.map((l, i) => <Text key={i} style={st.muted}>• {l}</Text>)}
      </Card>
      <Card>
        <Text style={st.h3}>Add custom county / academy closure</Text>
        <Field label="Date (YYYY-MM-DD)" value={date} onChange={setDate} />
        <Field label="Name" value={name} onChange={setName} placeholder="e.g., Academy facility closure" />
        <Button title="Add closure day" small onPress={() => { if (Core.parseISO(date) && name.trim()) { mutate((a) => { a.customClosures.push({ id: "cl-" + Date.now().toString(36), date, name: name.trim(), halfDay: false }); }); setDate(""); setName(""); } else Alert.alert("Closure", "Enter a date as YYYY-MM-DD and a name."); }} style={{ marginTop: 8, alignSelf: "flex-start" }} />
        {ac.customClosures.map((c) => (
          <View key={c.id} style={[st.row, { justifyContent: "space-between", marginTop: 6 }]}>
            <Text style={st.body}>{Core.fmtDate(c.date)} · {c.name}</Text>
            <Button title="Remove" kind="secondary" small onPress={() => mutate((a) => { a.customClosures = a.customClosures.filter((x) => x.id !== c.id); })} />
          </View>
        ))}
      </Card>
      <Card>
        <Text style={st.h3}>Holiday calendar 2026–2028</Text>
        <Text style={st.muted}>Federal, Virginia state, and Fairfax County holidays, plus custom closures. Session window: {Core.fmtDate(ac.session.startDate)} → {Core.fmtDate(end)}.</Text>
        {closures.map((h, i) => {
          const inWin = h.date >= ac.session.startDate && h.date <= end;
          return <Text key={i} style={[st.body, inWin && { backgroundColor: C.goldSoft, fontWeight: "600" }]}>{Core.fmtDate(h.date)} · {h.name}{inWin ? " · In session" : ""} <Text style={st.muted}>({h.scope})</Text></Text>;
        })}
      </Card>
    </View>
  );
}

function CmdTimelapse({ ac, state, mutate }: { ac: Academy; state: AppState; mutate: Mutate }) {
  const s = ac.session;
  const [f, setF] = useState({ name: s.name, startDate: s.startDate, weeks: String(s.weeks), deputySchoolWeeks: String(s.deputySchoolWeeks), jointSchoolWeeks: String(s.jointSchoolWeeks), endDate: s.endDate, dailyHours: String(s.dailyHours), requiredHours: String(s.requiredHours), retakeBufferHours: String(s.retakeBufferHours) });
  const [log, setLog] = useState<string[]>([]);
  const t = Core.timelapse(schedOf(state).items, ac);
  return (
    <View>
      <Card>
        <Text style={st.h3}>Session configuration</Text>
        <SessionStructure session={s} />
        <Field label="Session name" value={f.name} onChange={(v) => setF({ ...f, name: v })} />
        <Field label="Start date (YYYY-MM-DD)" value={f.startDate} onChange={(v) => setF({ ...f, startDate: v })} />
        <Text style={st.label}>Duration preset</Text>
        <Choices value={f.weeks} onChange={(v) => setF({ ...f, weeks: v, endDate: "", ...(v === "30" ? { deputySchoolWeeks: "4", jointSchoolWeeks: "26" } : {}) })} options={["7", "12", "16", "20", "24", "30"].map((w) => [w, w + "-week"] as [string, string])} />
        <Field label="Deputy School (weeks)" value={f.deputySchoolWeeks} onChange={(v) => setF({ ...f, deputySchoolWeeks: v, weeks: String(Number(v) + Number(f.jointSchoolWeeks)) })} keyboard="numeric" />
        <Field label="Joint School — Deputies & Police Officers (weeks)" value={f.jointSchoolWeeks} onChange={(v) => setF({ ...f, jointSchoolWeeks: v, weeks: String(Number(f.deputySchoolWeeks) + Number(v)) })} keyboard="numeric" />
        <Field label="Duration (weeks)" value={f.weeks} onChange={(v) => setF({ ...f, weeks: v })} keyboard="numeric" />
        <Field label="Exact end date (optional override, YYYY-MM-DD)" value={f.endDate} onChange={(v) => setF({ ...f, endDate: v })} />
        <Field label="Daily instructional hours" value={f.dailyHours} onChange={(v) => setF({ ...f, dailyHours: v })} keyboard="numeric" />
        <Field label="Minimum required curriculum hours" value={f.requiredHours} onChange={(v) => setF({ ...f, requiredHours: v })} keyboard="numeric" />
        <Field label="Retake buffer hours" value={f.retakeBufferHours} onChange={(v) => setF({ ...f, retakeBufferHours: v })} keyboard="numeric" />
        <Button title="Save session timelapse" small onPress={() => {
          const dep = Number(f.deputySchoolWeeks), joint = Number(f.jointSchoolWeeks);
          if (f.deputySchoolWeeks.trim() === "" || f.jointSchoolWeeks.trim() === "" || !Number.isInteger(dep) || !Number.isInteger(joint) || dep < 0 || joint < 0 || dep > 60 || joint > 60 || dep + joint < 1) {
            Alert.alert("Session timelapse", "Enter whole weeks (0–60) for Deputy School and Joint School.");
            return;
          }
          mutate((a) => {
          a.session.deputySchoolWeeks = dep;
          a.session.jointSchoolWeeks = joint;
          a.session.name = f.name || a.session.name;
          if (Core.parseISO(f.startDate)) a.session.startDate = f.startDate;
          a.session.weeks = Math.max(1, Number(f.weeks) || a.session.weeks);
          a.session.endDate = Core.parseISO(f.endDate) ? f.endDate : "";
          a.session.dailyHours = Number(f.dailyHours) || a.session.dailyHours;
          a.session.requiredHours = Number(f.requiredHours) || 0;
          a.session.retakeBufferHours = Number(f.retakeBufferHours) || 0;
          });
        }} style={{ marginTop: 10, alignSelf: "flex-start" }} />
      </Card>
      <Card>
        <Text style={st.h3}>Timelapse calculation</Text>
        <SessionStructure session={s} />
        <Text style={st.muted}>Session window {Core.fmtDate(t.start)} → {Core.fmtDate(t.end)} ({t.spanDays} calendar days, {t.businessDays} instructional days). Last scheduled item: {Core.fmtDate(t.lastDate)}.</Text>
        <Text style={[st.body, { marginTop: 6 }]}>{capacityText(t)}</Text>
        <Progress value={t.utilization} style={{ marginTop: 6 }} />
        {t.overflow ? <Text style={m.alertBad}>Timelapse Overflow Warning: {overflowText(t)}</Text> : <Text style={m.alertOk}>Curriculum fits within the session timelapse.</Text>}
        {t.requiredShortfall ? <Text style={m.alertWarn}>Scheduled curriculum ({t.scheduledHours} h) is below the minimum required {t.requiredHours} h.</Text> : null}
        <Button title="Auto-Reflow Around Holidays — Preserving Custom Order" onPress={() => { let l: string[] = []; mutate((a, sch) => { l = Core.autoReflowPreserveOrder(sch, a); }); setLog(l.length ? l : ["Nothing needed to move."]); }} style={{ marginTop: 10, alignSelf: "flex-start" }} />
        {log.map((l, i) => <Text key={i} style={st.muted}>• {l}</Text>)}
      </Card>
    </View>
  );
}

function CmdSettings({ ac, mutate, setCommander }: { ac: Academy; mutate: Mutate; setCommander: (v: boolean) => void }) {
  const [p1, setP1] = useState("");
  const [p2, setP2] = useState("");
  return (
    <View>
      <Card>
        <Text style={st.h3}>Admin PIN</Text>
        <Text style={st.muted}>The Admin PIN is stored on this device. Change it here whenever you need a new one.</Text>
        <Field label="New PIN (4–12 digits)" value={p1} onChange={setP1} keyboard="numeric" secure />
        <Field label="Confirm new PIN" value={p2} onChange={setP2} keyboard="numeric" secure />
        <Button title="Change PIN" small onPress={() => {
          if (!/^\d{4,12}$/.test(p1)) { Alert.alert("PIN", "PIN must be 4–12 digits."); return; }
          if (p1 !== p2) { Alert.alert("PIN", "PINs do not match."); return; }
          mutate((a) => { Core.setPin(a, p1); }); setP1(""); setP2(""); Alert.alert("PIN", "Admin PIN changed.");
        }} style={{ marginTop: 10, alignSelf: "flex-start" }} />
      </Card>
      <Card>
        <Text style={st.h3}>Session</Text>
        <View style={[st.row, { gap: 8 }]}>
          <Button title="Exit Admin" kind="secondary" small onPress={() => { setCommander(false); setActingStaff(""); }} />
          <Button title="Reset admin data to defaults" kind="secondary" small onPress={() => Alert.alert("Reset", "Reset locks, assessments, session, closures, and update status to defaults?", [{ text: "Cancel" }, { text: "Reset", style: "destructive", onPress: () => mutate((a, _s, p) => { const d = Core.defaultAcademy(); a.locks = {}; a.session = d.session; a.customClosures = []; a.assessments = d.assessments; a.retakeRules = d.retakeRules; a.checklistDone = {}; a.update = d.update; a.simulateOverdue = false; }) }])} />
        </View>
        <Text style={[st.muted, { marginTop: 6 }]}>{Core.pinIsSet(ac) ? "An Admin PIN is saved on this device." : "No Admin PIN is saved on this device yet."}</Text>
      </Card>
    </View>
  );
}

const m = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: C.line, borderLeftWidth: 5, borderRadius: 10, padding: 10, marginBottom: 12, backgroundColor: "#fff" },
  barOk: { borderLeftColor: C.ok },
  barWarn: { borderLeftColor: "#b45309", backgroundColor: "#fffbeb" },
  barBad: { borderLeftColor: C.bad, backgroundColor: "#fef2f2" },
  barTitle: { fontWeight: "700", color: C.navy, flexShrink: 1 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  badgeOk: { backgroundColor: C.ok },
  badgeWarn: { backgroundColor: "#b45309" },
  badgeBad: { backgroundColor: C.bad },
  badgeText: { color: "#fff", fontWeight: "700", fontSize: 12 },
  count: { fontSize: 22, fontWeight: "700", color: C.navy },
  choice: { borderWidth: 1, borderColor: C.lineStrong, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: "#fff", marginBottom: 4 },
  choiceOn: { backgroundColor: C.navy, borderColor: C.navy },
  choiceText: { color: C.navy, fontSize: 13, fontWeight: "600" },
  checkRow: { flexDirection: "row", alignItems: "flex-start", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#eef1f6" },
  box: { width: 22, height: 22, borderRadius: 5, borderWidth: 1.5, borderColor: C.lineStrong, marginRight: 10, alignItems: "center", justifyContent: "center" },
  boxOn: { backgroundColor: C.ok, borderColor: C.ok },
  alertOk: { backgroundColor: C.okSoft, color: "#14532d", padding: 8, borderRadius: 8, marginTop: 8 },
  alertWarn: { backgroundColor: "#fffbeb", color: "#78350f", padding: 8, borderRadius: 8, marginTop: 8 },
  alertBad: { backgroundColor: "#fef2f2", color: "#7f1d1d", padding: 8, borderRadius: 8, marginTop: 8 },
  alertWarnBox: { backgroundColor: "#fffbeb", padding: 8, borderRadius: 8, marginTop: 8, borderWidth: 1, borderColor: "#fcd34d" },
  lockRow: { flexDirection: "row", alignItems: "center", paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: "#eef1f6", gap: 8 },
  conflict: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#e5e9f0" },
  attemptBlock: { borderWidth: 1, borderColor: C.line, borderRadius: 8, padding: 10, marginTop: 10 },
});

export { scheduleTemplate };

/* ---------------- Routine Mode (native): Commander Custom Order vs Original Standard Routine ---------------- */
type RoutineItem = ScheduleLike["items"][number] & { done?: boolean; order?: number; customOrder?: number; notes?: string; location?: string };
type SeqEntry = { src: "item" | "assessment"; id: string; obj: RoutineItem & { kind?: string; type?: string }; seq: number };
type CoreRoutine = typeof Core & {
  routineOf: (a: Academy) => { mode: string; offerBothRoutines: boolean; lastCustomBackup: unknown; lastReflowBackup: unknown; originalDone: Record<string, boolean> };
  viewedRoutine: (a: Academy, cmd: boolean, recruitView: string | null) => string;
  originalScheduleFrom: (t: unknown) => ScheduleLike;
  originalDoneMap: (a: Academy) => Record<string, boolean>;
  sortByCustomOrder: <T>(items: T[]) => T[];
  curriculumSequence: (s: ScheduleLike, assessments: Assessment[], session: Academy["session"]) => SeqEntry[];
  moveCurriculumEntry: (s: ScheduleLike, a: Academy, key: string, dir: number) => boolean;
  duplicateCurriculumEntry: (s: ScheduleLike, a: Academy, key: string, newId?: string) => string | null;
  deleteCurriculumEntry: (s: ScheduleLike, a: Academy, key: string) => boolean;
  addCurriculumEntry: (s: ScheduleLike, a: Academy, kind: string, fields: Record<string, unknown>, newId?: string) => string;
  placeCurriculumEntry: (s: ScheduleLike, a: Academy, key: string, fields: Record<string, unknown>) => boolean;
  sortCurriculumByPhaseWeek: (s: ScheduleLike, a: Academy) => number;
  resetCustomToOriginal: (s: ScheduleLike, a: Academy, t: unknown) => boolean;
  restorePreviousCustomOrder: (s: ScheduleLike, a: Academy) => boolean;
  autoReflowPreserveOrder: (s: ScheduleLike, a: Academy) => string[];
  undoReflow: (s: ScheduleLike, a: Academy) => boolean;
  routineSummary: (s: ScheduleLike, a: Academy, t: unknown) => { label: string; hasEdits: boolean };
  setRoutineMode: (a: Academy, mode: string) => void;
  setOfferBoth: (a: Academy, v: boolean) => void;
  phaseForWeek: (week: number, s: Academy["session"]) => string;
};
const RC = Core as unknown as CoreRoutine;
let recruitRoutineChoice: string | null = null;

export function mobileViewedRoutine(state: AppState, commander: boolean): string {
  return RC.viewedRoutine(academyOf(state), commander, recruitRoutineChoice);
}
export function mobileDisplaySchedule(state: AppState, commander: boolean): ScheduleLike {
  const custom = schedOf(state);
  if (mobileViewedRoutine(state, commander) !== "original") return custom;
  const ac = academyOf(state);
  const orig = RC.originalScheduleFrom(scheduleTemplate) as ScheduleLike;
  const done = RC.originalDoneMap(ac);
  (orig.items as RoutineItem[]).forEach((it) => { const k = "item:" + it.id; if (done[k] !== undefined) it.done = !!done[k]; });
  return orig;
}
export function mobileSortSchedule<T>(state: AppState, commander: boolean, items: T[]): T[] {
  if (mobileViewedRoutine(state, commander) === "original") return items;
  return RC.sortByCustomOrder(items);
}
export function mobileViewingOriginal(state: AppState, commander: boolean): boolean {
  return mobileViewedRoutine(state, commander) === "original";
}
export function mobileToggleOriginalDone(a: Academy, id: string, done: boolean) { RC.originalDoneMap(a)["item:" + id] = done; }

export function RoutinePanel({ state, update, commander, order, canEdit }: { state: AppState; update: Update; commander: boolean; order?: boolean; canEdit?: boolean }) {
  const editable = commander && canEdit !== false;
  const [, force] = useState(0);
  const ac = academyOf(state);
  const r = RC.routineOf(ac);
  const view = mobileViewedRoutine(state, commander);
  const sum = RC.routineSummary(schedOf(state), ac, scheduleTemplate);
  const mutate = (fn: (a: Academy, s: ScheduleLike) => void) => update((p) => { const n = clone(p); const a = academyOf(n); const s = schedOf(n); fn(a, s); n.academy = a; n.schedule = s as unknown as AppState["schedule"]; return n; });
  const showPills = commander || r.offerBothRoutines;
  const Pill = ({ id, label }: { id: string; label: string }) => (
    <Pressable accessibilityRole="tab" accessibilityState={{ selected: view === id }} onPress={() => {
      if (commander) mutate((a) => RC.setRoutineMode(a, id));
      else if (r.offerBothRoutines) { recruitRoutineChoice = id; force((x) => x + 1); }
    }} style={[m.choice, view === id && m.choiceOn, { marginRight: 6 }]}>
      <Text style={[m.choiceText, view === id && { color: "#fff" }]}>{label}</Text>
    </Pressable>
  );
  return (
    <Card>
      <Text style={st.label}>Routine</Text>
      <Text style={st.h3}>Showing: {view === "original" ? "Original Standard Routine" : "Admin Schedule"}</Text>
      <Text style={[st.muted, { fontSize: 13, marginBottom: 8 }]}>{sum.label}</Text>
      {showPills ? (
        <View style={st.row}>
          <Pill id="custom" label={commander ? "Admin Custom Order" : "Admin Schedule"} />
          <Pill id="original" label={commander ? "Original Standard Routine" : "Original Routine"} />
        </View>
      ) : <Text style={st.muted}>Your Admin selected this routine for recruits.</Text>}
      {view === "original" ? <Text style={[st.muted, { fontSize: 13, marginTop: 6 }]}>The Original Standard Routine is the built-in academy sequence. It is kept unchanged{commander ? "; edits and reordering always apply to the Admin Custom Schedule." : " and is read-only."}</Text> : null}
      {editable ? (
        <View style={{ marginTop: 10 }}>
          <View style={[st.row, { alignItems: "center" }]}>
            <Switch value={r.offerBothRoutines} onValueChange={(v) => mutate((a) => RC.setOfferBoth(a, v))} accessibilityLabel="Offer Both to Recruits" />
            <Text style={[st.body, { marginLeft: 8, flex: 1 }]}>Offer Both to Recruits — recruits can switch between Admin Schedule and Original Routine</Text>
          </View>
          <View style={[st.row, { marginTop: 8 }]}>
            <Button small title="Reset Custom to Original" onPress={() => Alert.alert("Reset Custom to Original", "Reset the Admin Custom Schedule to the Original Standard Routine? Your current custom order is backed up and can be restored.", [{ text: "Cancel", style: "cancel" }, { text: "Reset", onPress: () => mutate((a, s) => { RC.resetCustomToOriginal(s, a, scheduleTemplate); }) }])} style={{ marginRight: 8, marginBottom: 8 }} />
            <Button small kind="secondary" title="Restore Previous Custom Order" disabled={!r.lastCustomBackup} onPress={() => mutate((a, s) => { RC.restorePreviousCustomOrder(s, a); })} style={{ marginRight: 8, marginBottom: 8 }} />
            {r.lastReflowBackup ? <Button small kind="secondary" title="Undo Holiday Auto-Reflow" onPress={() => mutate((a, s) => { RC.undoReflow(s, a); })} style={{ marginBottom: 8 }} /> : null}
          </View>
          {order ? (
            <View style={st.row}>
              <Button small kind="secondary" title="Sort by Phase & Week" onPress={() => mutate((a, s) => { RC.sortCurriculumByPhaseWeek(s, a); })} style={{ marginRight: 8, marginBottom: 8 }} />
              <Button small kind="secondary" title="Auto-Reflow Around Holidays — Preserving Custom Order" onPress={() => mutate((a, s) => { RC.autoReflowPreserveOrder(s, a); })} style={{ marginBottom: 8 }} />
            </View>
          ) : null}
        </View>
      ) : null}
    </Card>
  );
}

export function CurriculumOrderPanel({ state, update }: { state: AppState; update: Update }) {
  const ac = academyOf(state);
  const sched = schedOf(state);
  const seq = RC.curriculumSequence(sched, ac.assessments, ac.session);
  const mutate = (fn: (a: Academy, s: ScheduleLike) => void) => update((p) => { const n = clone(p); const a = academyOf(n); const s = schedOf(n); fn(a, s); n.academy = a; n.schedule = s as unknown as AppState["schedule"]; return n; });
  const [week, setWeek] = useState("all");
  const [editing, setEditing] = useState<string | null>(null);
  const weeks = Array.from(new Set(seq.map((e) => Number(e.obj.week)))).sort((x, y) => x - y);
  const dayCount: Record<string, number> = {};
  const shown = seq.filter((e) => week === "all" || String(e.obj.week) === week);
  let lastWeek = -1, lastDay = "";
  return (
    <View>
      <Text style={st.h2}>Curriculum &amp; Schedule Order</Text>
      <Text style={st.muted}>Set the exact order of every class, practical, and exam in the Admin Custom Schedule with Move Up / Move Down, Duplicate, and Delete. The Original Standard Routine is always preserved.</Text>
      <View style={[st.row, { marginVertical: 8 }]}>
        <Button small title="+ Add Class" onPress={() => mutate((a, s) => { RC.addCurriculumEntry(s, a, "class", { title: "New class", week: 1, day: "Monday" }); })} style={{ marginRight: 8, marginBottom: 8 }} />
        <Button small title="+ Add Practical" onPress={() => mutate((a, s) => { RC.addCurriculumEntry(s, a, "practical", { title: "New practical", week: 1, day: "Monday" }); })} style={{ marginRight: 8, marginBottom: 8 }} />
        <Button small title="+ Add Exam" onPress={() => mutate((a, s) => { RC.addCurriculumEntry(s, a, "written", { title: "New written exam", week: 1, day: "Monday" }); })} style={{ marginBottom: 8 }} />
      </View>
      <Choices value={week} onChange={setWeek} options={[["all", "All weeks"], ...weeks.map((w) => [String(w), "Week " + w] as [string, string])]} />
      {shown.map((e) => {
        const key = e.src + ":" + e.id;
        const idx = seq.indexOf(e);
        const dk = e.obj.week + "|" + e.obj.day;
        dayCount[dk] = (dayCount[dk] || 0) + 1;
        const showWeek = Number(e.obj.week) !== lastWeek;
        if (showWeek) { lastWeek = Number(e.obj.week); lastDay = ""; }
        const showDay = e.obj.day !== lastDay;
        lastDay = e.obj.day;
        const phase = RC.phaseForWeek(Number(e.obj.week), ac.session) === "deputy" ? "Deputy School" : "Joint School";
        const isEditing = editing === key;
        return (
          <View key={key}>
            {showWeek ? <Text style={[st.h3, { marginTop: 12 }]}>Week {e.obj.week} · {phase}</Text> : null}
            {showDay ? <Text style={[st.label, { marginTop: 6 }]}>{e.obj.day}</Text> : null}
            <Card>
              <Text style={st.body}>#{e.seq} · {e.obj.title}</Text>
              <Text style={[st.muted, { fontSize: 13 }]}>{e.src === "assessment" ? (e.obj.kind === "practical" ? "Practical" : "Written exam") : (e.obj.type || "class")}{e.obj.start ? " · " + e.obj.start + (e.obj.end ? "–" + e.obj.end : "") : ""} · position {dayCount[dk]} on this day</Text>
              <View style={[st.row, { marginTop: 8 }]}>
                <Button small kind="secondary" title="▲ Move Up" disabled={idx === 0} onPress={() => mutate((a, s) => { RC.moveCurriculumEntry(s, a, key, -1); })} style={{ marginRight: 6, marginBottom: 6 }} />
                <Button small kind="secondary" title="▼ Move Down" disabled={idx === seq.length - 1} onPress={() => mutate((a, s) => { RC.moveCurriculumEntry(s, a, key, 1); })} style={{ marginRight: 6, marginBottom: 6 }} />
                <Button small kind="secondary" title={isEditing ? "Close" : "Edit"} onPress={() => setEditing(isEditing ? null : key)} style={{ marginRight: 6, marginBottom: 6 }} />
                <Button small kind="secondary" title="Duplicate" onPress={() => mutate((a, s) => { RC.duplicateCurriculumEntry(s, a, key); })} style={{ marginRight: 6, marginBottom: 6 }} />
                <Button small kind="danger" title="Delete" onPress={() => Alert.alert("Delete entry", 'Delete "' + e.obj.title + '" from the Admin Custom Schedule?', [{ text: "Cancel", style: "cancel" }, { text: "Delete", style: "destructive", onPress: () => mutate((a, s) => { RC.deleteCurriculumEntry(s, a, key); }) }])} style={{ marginBottom: 6 }} />
              </View>
              {isEditing ? <PlacementEditor entry={e} session={ac.session} position={dayCount[dk]} onSave={(fields) => { mutate((a, s) => { RC.placeCurriculumEntry(s, a, key, fields); }); setEditing(null); }} /> : null}
            </Card>
          </View>
        );
      })}
    </View>
  );
}

function PlacementEditor({ entry, session, position, onSave }: { entry: SeqEntry; session: Academy["session"]; position: number; onSave: (f: Record<string, unknown>) => void }) {
  const o = entry.obj;
  const [title, setTitle] = useState(String(o.title || ""));
  const [week, setWeek] = useState(String(o.week));
  const [day, setDay] = useState(String(o.day));
  const [start, setStart] = useState(String(o.start || ""));
  const [end, setEnd] = useState(String(o.end || ""));
  const [pos, setPos] = useState(String(position));
  const [phase, setPhase] = useState(RC.phaseForWeek(Number(o.week), session));
  const weeks: [string, string][] = [];
  for (let w = 1; w <= Math.max(30, Number(session.weeks) || 30); w++) weeks.push([String(w), String(w)]);
  return (
    <View style={{ marginTop: 8 }}>
      <Field label="Title" value={title} onChange={setTitle} />
      <Text style={st.label}>Phase</Text>
      <Choices value={phase} onChange={setPhase} options={[["deputy", "Deputy School"], ["joint", "Joint School"]]} />
      <Text style={st.label}>Week (1–30)</Text>
      <Choices value={week} onChange={setWeek} options={weeks} />
      <Text style={st.label}>Day</Text>
      <Choices value={day} onChange={setDay} options={Core.DAYS.slice(0, 5).map((d) => [d, d] as [string, string])} />
      <Field label="Start" value={start} onChange={setStart} placeholder="08:00" />
      <Field label="End" value={end} onChange={setEnd} placeholder="09:00" />
      <Field label="Order position on this day" value={pos} onChange={setPos} keyboard="numeric" />
      <Button small title="Save placement" onPress={() => {
        const fields: Record<string, unknown> = { title, week, day, start, end, position: pos };
        const phaseNow = RC.phaseForWeek(Number(o.week), session);
        if (phase !== phaseNow && String(week) === String(o.week)) fields.phase = phase;
        onSave(fields);
      }} style={{ alignSelf: "flex-start", marginTop: 6 }} />
    </View>
  );
}


/* ---------------- Control Tactics (native) ---------------- */
type CTData = CTRulesData;
type CoverageEntry = { id: string; itemId: string; title: string; unavailable: boolean; mode: "tele" | "video"; date: string; time: string; url: string; meetingId: string; proctor: string; notes: string; videoSource: "builtin" | "url" | "upload"; videoFile: string; videoUrl: string; uploadUri?: string; uploadName?: string; attended?: boolean };
type V4Any = { controlTactics?: CTData; coverage?: CoverageEntry[] } & Record<string, unknown>;
const v4Of = (a: Academy): V4Any => { const x = a as unknown as { v4?: V4Any }; if (!x.v4 || typeof x.v4 !== "object") x.v4 = {}; return x.v4; };
const ctOf = (a: Academy): CTData => { const v = v4Of(a); if (!v.controlTactics) v.controlTactics = { customRules: [], customDocs: [], formEdits: {} }; const c = v.controlTactics; c.customRules = c.customRules || []; c.customDocs = c.customDocs || []; c.formEdits = c.formEdits || {}; return c; };
const coverageOf = (a: Academy): CoverageEntry[] => { const v = v4Of(a); if (!Array.isArray(v.coverage)) v.coverage = []; return v.coverage; };
const CT_FORMS: { id: string; title: string; lines: string[] }[] = [
  { id: "ct-sterile-log", title: "Sterile Mat & Weapons Safety Check Log", lines: ["Date", "Class / session", "Instructor", "Instructor check complete (initials)", "Partner checks complete (initials)", "Self check & mat sweep complete (initials)", "Weapons secured location", "Late arrivals / re-entries re-checked", "Notes"] },
  { id: "ct-briefing", title: "Pre-Training Safety Briefing & Recruit Acknowledgement", lines: ["Date", "Briefing topics covered", "Recruit name", "Recruit signature", "Instructor signature", "Notes"] },
  { id: "ct-competency", title: "Control Tactics Practical Competency & 2nd/3rd Attempt Remediation Form", lines: ["Recruit name", "Skill area: handcuffing / weapon retention / ground defense / takedowns / tool transitions", "1st attempt date, result, score", "Remediation completed before 2nd attempt", "2nd attempt date, result, score", "Remediation completed before 3rd attempt", "3rd attempt date, result, score", "Instructor comments", "Instructor signature"] },
  { id: "ct-injury", title: "Training Injury / Incident Documentation Checklist", lines: ["Date & time", "Location", "Person(s) involved", "Drill in progress", "Description of injury / incident", "First aid rendered", "Medical help requested (EMS / clinic)", "Instructor notified", "Supervisor notified", "Witnesses", "Follow-up"] },
  { id: "ct-gear", title: "Protective Gear & Mat Inspection Log", lines: ["Date", "Inspector", "Mats clean and intact", "Wall padding secure", "Protective gear available and clean", "Training weapons clearly marked inert", "Damaged gear removed from service", "Notes"] },
];
const CT_DIAGRAMS: { src: number; title: string }[] = [
  { src: require("../assets/control-tactics/sterile-mat-protocol.png"), title: "Sterile Mat & Triple Weapons-Check Flow" },
  { src: require("../assets/control-tactics/use-of-force-spectrum.png"), title: "Use-of-Force & De-Escalation Decision Spectrum" },
  { src: require("../assets/control-tactics/handcuffing-recovery.png"), title: "Handcuffing Gap / Double-Lock & Recovery Position Guide" },
  { src: require("../assets/control-tactics/strike-zones-map.png"), title: "Control Tactics Target Zones & Medical Caution Map" },
];
const CT_PDF_URL = "https://clayfolks.github.io/fairfax-cja-academy-prep/handbook/Fairfax_CJA_Control_Tactics_Handbook.pdf";

async function openControlTacticsHandbook() {
  try {
    const asset = Asset.fromModule(require("../assets/Fairfax_CJA_Control_Tactics_Handbook.pdf"));
    await asset.downloadAsync();
    const src = asset.localUri ?? asset.uri;
    const dest = (FileSystem.cacheDirectory ?? "") + "Fairfax_CJA_Control_Tactics_Handbook.pdf";
    await FileSystem.copyAsync({ from: src, to: dest });
    if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(dest, { mimeType: "application/pdf", dialogTitle: "Control Tactics Handbook", UTI: "com.adobe.pdf" });
    else await Linking.openURL(dest);
  } catch {
    Linking.openURL(CT_PDF_URL).catch(() => Alert.alert("Control Tactics Handbook", "The handbook PDF could not be opened on this device."));
  }
}

type CTDraft = { id: string | null; section: string; index: number; title: string; body: string; citation: string };

export function ControlTacticsScreen({ state, update, commander: adminUnlocked }: { state: AppState; update: Update; commander: boolean }) {
  useActingStaff();
  const commander = canAdminTab(state, adminUnlocked, "controlTactics");
  const ac = academyOf(state);
  const ct = ctOf(ac);
  const [large, setLarge] = useState<number | null>(null);
  const [openForm, setOpenForm] = useState<string | null>(null);
  const [draft, setDraft] = useState<CTDraft | null>(null);
  const [draftError, setDraftError] = useState("");
  const mutate = (fn: (c: CTData) => void) => {
    if (!commander) return;
    update((p) => { const n = clone(p); const a = academyOf(n); fn(ctOf(a)); n.academy = a; return n; });
  };
  if (!adminUnlocked && Core.locked(ac, "control-tactics")) return <LockedCard what="Control Tactics" />;

  const confirmAction = (title: string, message: string, label: string, action: () => void) => {
    if (!commander) return;
    if (Platform.OS === "web") {
      if (typeof window !== "undefined" && window.confirm(title + "\n\n" + message)) action();
      return;
    }
    Alert.alert(title, message, [{ text: "Cancel", style: "cancel" }, { text: label, style: "destructive", onPress: action }]);
  };
  const addItem = (section: string) => {
    setDraftError("");
    setDraft({ id: null, section, index: -1, title: "", body: "", citation: "" });
  };
  const changeItem = (section: string, index: number, action: "up" | "down" | "delete", ruleId?: string) => {
    mutate((c) => {
      const isForm = section.startsWith("form:");
      const fid = isForm ? section.slice(5) : "";
      const f = CT_FORMS.find((x) => x.id === fid);
      const all: (CTRule | CTFormItem)[] = isForm ? (f ? Core.ctFormItems(c, fid, f.lines) : []) : Core.ctRules(c);
      const indices = all.map((r, i) => (isForm || (r as CTRule).section === section ? i : -1)).filter((i) => i >= 0);
      const pos = ruleId ? indices.findIndex((i) => (all[i] as CTRule).id === ruleId) : index;
      if (pos < 0 || pos >= indices.length) return;
      const at = indices[pos];
      if (action === "delete") all.splice(at, 1);
      else {
        const to = pos + (action === "up" ? -1 : 1);
        if (to < 0 || to >= indices.length) return;
        const other = indices[to];
        const tmp = all[at]; all[at] = all[other]; all[other] = tmp;
      }
      if (isForm) Core.ctSetFormItems(c, fid, all as CTFormItem[]);
      else Core.ctCommitRules(c, all as CTRule[]);
    });
  };
  const controls = (section: string, item: CTRule | CTFormItem, index: number, count: number) => {
    if (!commander) return null;
    const ruleId = "id" in item ? item.id : undefined;
    const gap = { marginRight: 6, marginTop: 6 };
    return (
      <View style={st.row}>
        <Button small kind="secondary" title="Edit" onPress={() => { setDraftError(""); setDraft({ id: ruleId ?? String(index), section, index, title: item.title, body: item.body, citation: item.citation }); }} style={gap} />
        <Button small kind="secondary" title="Move Up" disabled={index === 0} onPress={() => changeItem(section, index, "up", ruleId)} style={gap} />
        <Button small kind="secondary" title="Move Down" disabled={index === count - 1} onPress={() => changeItem(section, index, "down", ruleId)} style={gap} />
        <Button small kind="danger" title="Delete" onPress={() => confirmAction("Delete item", 'Delete "' + item.title + '"?', "Delete", () => changeItem(section, index, "delete", ruleId))} style={gap} />
      </View>
    );
  };
  const saveDraft = () => {
    if (!draft || !commander) return;
    const isForm = draft.section.startsWith("form:");
    const title = draft.title.trim(), body = draft.body.trim(), citation = draft.citation.trim();
    if (!title) { setDraftError("Enter a title."); return; }
    if (!isForm && !body) { setDraftError("Enter the rule or directive text."); return; }
    mutate((c) => {
      if (isForm) {
        const fid = draft.section.slice(5);
        const f = CT_FORMS.find((x) => x.id === fid);
        if (!f) return;
        const list = Core.ctFormItems(c, fid, f.lines);
        const item = { title, body, citation };
        if (draft.id !== null && list[draft.index]) list[draft.index] = item;
        else if (draft.id === null) list.push(item);
        Core.ctSetFormItems(c, fid, list);
      } else {
        const list = Core.ctRules(c);
        const at = list.findIndex((r) => r.id === draft.id);
        if (draft.id !== null && at >= 0) {
          const old = list[at];
          const item = { ...old, section: draft.section, title, body, citation, edited: true };
          if (old.section !== draft.section) { list.splice(at, 1); list.push(item); }
          else list[at] = item;
        } else if (draft.id === null) {
          list.push({ id: "ctr-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7), section: draft.section, title, body, citation, custom: true, edited: false });
        }
        Core.ctCommitRules(c, list);
      }
    });
    setDraft(null);
  };
  const activeRules = Core.ctRules(ct);
  const rules = (title: string, section: string) => {
    const list = activeRules.filter((r) => r.section === section);
    return (
      <Card>
        <Text style={st.h2}>{title}</Text>
        {list.length === 0 ? <Text style={st.muted}>No rules in this section.</Text> : null}
        {list.map((r, i) => (
          <View key={r.id} style={{ marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: C.line, ...(r.custom || r.edited ? { borderLeftWidth: 4, borderLeftColor: C.gold, paddingLeft: 10 } : {}) }}>
            <Text style={st.h3}>{r.title}{r.custom ? " · Instructor rule" : r.edited ? " · Updated" : ""}</Text>
            {r.citation ? <Text style={[st.muted, { fontSize: 12, fontWeight: "600", marginBottom: 4 }]}>{r.citation}</Text> : null}
            <Text style={st.body}>{r.body}</Text>
            {controls(section, r, i, list.length)}
          </View>
        ))}
        {commander ? <Button small title={section === "practical" ? "+ Add Checklist Item" : "+ Add Rule / Directive"} onPress={() => addItem(section)} style={{ alignSelf: "flex-start", marginTop: 12 }} /> : null}
      </Card>
    );
  };
  const formLines = (id: string) => { const f = CT_FORMS.find((x) => x.id === id); if (f) { const items = Core.ctFormItems(ct, id, f.lines); return { title: f.title, items, lines: items.map((x) => Core.ctFormLine(x)) }; } const d = ct.customDocs.find((x) => x.id === id); return d ? { title: d.title, items: [] as CTFormItem[], lines: String(d.body || "").split("\n").filter(Boolean) } : null; };
  const shown = openForm ? formLines(openForm) : null;
  return (
    <View>
      <PageHead eyebrow="Control Tactics Instructors" title="Control Tactics" desc="Mat room and safety rules, Virginia legal and use-of-force standards, training reference diagrams, the Control Tactics Handbook, and instructor forms." />
      {adminUnlocked ? <ActingAsBar state={state} /> : null}
      {adminUnlocked && !commander ? <ViewOnlyNotice state={state} tab="controlTactics" /> : null}
      {commander ? (
        <Card style={{ borderColor: C.gold, backgroundColor: "#fffdf5" }}>
          <Text style={st.h2}>Admin Mode · Edit Control Tactics</Text>
          <Button small kind="danger" title="Reset to Default Rules" onPress={() => confirmAction("Reset to Default Rules", "Reset all Control Tactics rules, officer directives, and checklist items to the original defaults? Custom rules and edits will be removed. Instructor documents and links will be kept.", "Reset", () => mutate((c) => Core.ctReset(c)))} style={{ alignSelf: "flex-start", marginBottom: 8 }} />
          <Text style={st.muted}>Add, edit, reorder, or delete rules, officer directives, and checklists. Changes are saved on this device and included in the Monthly Offline Update Bundle.</Text>
          <View style={[st.row, { marginTop: 8 }]}>
            <Button small kind="gold" title="+ Add Officer Directive" onPress={() => addItem("directives")} style={{ marginRight: 6, marginBottom: 6 }} />
            <Button small kind="secondary" title="+ Add Rule / Directive" onPress={() => addItem("mat")} style={{ marginBottom: 6 }} />
          </View>
        </Card>
      ) : null}
      <Card>
        <Text style={st.h2}>Control Tactics Handbook</Text>
        <Text style={st.muted}>Fairfax County Criminal Justice Academy — Control Tactics Handbook (PDF).</Text>
        <View style={[st.row, { marginTop: 8 }]}>
          <Button title="Open / Download PDF" kind="gold" onPress={openControlTacticsHandbook} style={{ marginRight: 8 }} />
        </View>
      </Card>
      <Card>
        <Text style={st.h2}>Training Reference Diagrams</Text>
        <Text style={st.muted}>Tap a diagram to view it larger.</Text>
        {CT_DIAGRAMS.map((d, i) => (
          <Pressable key={d.title} onPress={() => setLarge(i)} accessibilityRole="imagebutton" accessibilityLabel={"View larger: " + d.title} style={{ marginTop: 10 }}>
            <Image source={d.src} style={{ width: "100%", aspectRatio: 1.6, borderRadius: 8 }} resizeMode="contain" />
            <Text style={[st.body, { fontWeight: "600" }]}>{d.title}</Text>
          </Pressable>
        ))}
      </Card>
      {Core.CT_RULE_SECTIONS.map((section) => <React.Fragment key={section.id}>{rules(section.title, section.id)}</React.Fragment>)}
      <Card>
        <Text style={st.h2}>Instructor Documents & Forms</Text>
        {CT_FORMS.map((f) => <Button key={f.id} small kind="secondary" title={f.title} onPress={() => setOpenForm(f.id)} style={{ alignSelf: "flex-start", marginTop: 6 }} />)}
        <CTDocuments docs={ct.customDocs} commander={commander} onOpen={setOpenForm} mutate={mutate} confirmAction={confirmAction} />
      </Card>
      {shown ? (
        <Card>
          <Text style={st.h2}>{shown.title}</Text>
          {shown.lines.map((l, i) => <Text key={i} style={[st.body, { marginTop: 6, borderBottomWidth: 1, borderBottomColor: "#cbd5e1", paddingBottom: 10 }]}>{l}: ____________________</Text>)}
          {commander && openForm && CT_FORMS.some((f) => f.id === openForm) ? (
            <View style={{ marginTop: 12 }}>
              <Text style={st.h2}>Edit Checklist Items</Text>
              {shown.items.map((item, i) => (
                <View key={i} style={{ marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: C.line }}>
                  <Text style={st.h3}>{item.title}</Text>
                  {item.citation ? <Text style={st.muted}>{item.citation}</Text> : null}
                  {item.body ? <Text style={st.body}>{item.body}</Text> : null}
                  {controls("form:" + openForm, item, i, shown.items.length)}
                </View>
              ))}
              <View style={[st.row, { marginTop: 10 }]}>
                <Button small title="+ Add Checklist Item" onPress={() => addItem("form:" + openForm)} style={{ marginRight: 6 }} />
                {ct.formEdits[openForm] ? <Button small kind="secondary" title="Restore original fields" onPress={() => mutate((c) => { delete c.formEdits[openForm]; if (c.formDetails) delete c.formDetails[openForm]; })} /> : null}
              </View>
            </View>
          ) : null}
          <View style={[st.row, { marginTop: 10 }]}>
            <Button small kind="secondary" title="Export / Print form" onPress={() => Share.share({ title: shown.title, message: shown.title + "\nFairfax County Criminal Justice Academy — Control Tactics\n\n" + shown.lines.map((l) => l + ": ____________").join("\n") }).catch(() => {})} style={{ marginRight: 8 }} />
            {commander && CT_FORMS.some((f) => f.id === openForm) ? <Button small kind="secondary" title="Edit form fields" onPress={() => addItem("form:" + openForm)} style={{ marginRight: 8 }} /> : null}
            <Button small kind="secondary" title="Close" onPress={() => setOpenForm(null)} />
          </View>
        </Card>
      ) : null}
      <Modal visible={large !== null} transparent animationType="fade" onRequestClose={() => setLarge(null)}>
        <Pressable onPress={() => setLarge(null)} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.85)", justifyContent: "center" }}>
          {large !== null ? <Image source={CT_DIAGRAMS[large].src} style={{ width: "100%", aspectRatio: 1.6 }} resizeMode="contain" /> : null}
        </Pressable>
      </Modal>
      <Modal visible={commander && draft !== null} transparent animationType="fade" onRequestClose={() => setDraft(null)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", padding: 16 }}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}>
            {draft ? (
              <Card>
                <Text style={st.h2}>{(draft.id !== null ? "Edit" : "Add") + (draft.section.startsWith("form:") ? " checklist item" : " rule / directive")}</Text>
                <Text style={st.label}>Title / heading</Text>
                <TextInput accessibilityLabel="Title / heading" style={st.input} maxLength={300} value={draft.title} onChangeText={(title) => setDraft({ ...draft, title })} />
                {!draft.section.startsWith("form:") ? <>
                  <Text style={st.label}>Section</Text>
                  <View style={st.row}>
                    {Core.CT_RULE_SECTIONS.map((section) => <Button key={section.id} small kind={draft.section === section.id ? "primary" : "secondary"} title={section.title} onPress={() => setDraft({ ...draft, section: section.id })} style={{ marginRight: 6, marginBottom: 6 }} />)}
                  </View>
                </> : null}
                <Text style={st.label}>{draft.section.startsWith("form:") ? "Details (optional)" : "Rule / directive text"}</Text>
                <TextInput accessibilityLabel="Rule / directive text" style={[st.input, { minHeight: 110, textAlignVertical: "top" }]} multiline maxLength={4000} placeholder="When feasible, the officer shall..." value={draft.body} onChangeText={(body) => setDraft({ ...draft, body })} />
                <Text style={st.label}>Statute / citation or category tag (optional)</Text>
                <TextInput accessibilityLabel="Statute / citation or category tag (optional)" style={st.input} maxLength={200} placeholder="e.g., Va. Code § 19.2-83.5 or Officer directive" value={draft.citation} onChangeText={(citation) => setDraft({ ...draft, citation })} />
                {draftError ? <Text style={{ color: C.bad, marginTop: 8 }}>{draftError}</Text> : null}
                <View style={[st.row, { marginTop: 14 }]}>
                  <Button title="Save" onPress={saveDraft} style={{ marginRight: 8 }} />
                  <Button title="Cancel" kind="secondary" onPress={() => setDraft(null)} />
                </View>
              </Card>
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

function CTDocuments({ docs, commander, onOpen, mutate, confirmAction }: {
  docs: CTData["customDocs"];
  commander: boolean;
  onOpen: (id: string) => void;
  mutate: (fn: (c: CTData) => void) => void;
  confirmAction: (title: string, message: string, label: string, action: () => void) => void;
}) {
  const [doc, setDoc] = useState<{ id: string | null; title: string; url: string; body: string } | null>(null);
  const [error, setError] = useState("");
  const gap = { marginRight: 6, marginTop: 6 };
  const move = (id: string, dir: number) => mutate((c) => {
    const i = c.customDocs.findIndex((d) => d.id === id), j = i + dir;
    if (i >= 0 && j >= 0 && j < c.customDocs.length) { const t = c.customDocs[i]; c.customDocs[i] = c.customDocs[j]; c.customDocs[j] = t; }
  });
  return (
    <View>
      {docs.map((d, i) => (
        <View key={d.id} style={{ marginTop: 8 }}>
          <Text style={st.h3}>{d.title}</Text>
          {d.body ? <Text style={st.body}>{d.body}</Text> : null}
          {d.url && /^https?:\/\//i.test(d.url) ? <Text style={st.body} onPress={() => Linking.openURL(d.url as string).catch(() => {})}>{d.url}</Text> : null}
          <View style={st.row}>
            <Button small kind="secondary" title="Open / Print" onPress={() => onOpen(d.id)} style={gap} />
            {commander ? <>
              <Button small kind="secondary" title="Edit" onPress={() => { setError(""); setDoc({ id: d.id, title: d.title, url: d.url || "", body: d.body || "" }); }} style={gap} />
              <Button small kind="secondary" title="Move Up" disabled={i === 0} onPress={() => move(d.id, -1)} style={gap} />
              <Button small kind="secondary" title="Move Down" disabled={i === docs.length - 1} onPress={() => move(d.id, 1)} style={gap} />
              <Button small kind="danger" title="Delete" onPress={() => confirmAction("Delete document", 'Delete "' + d.title + '"?', "Delete", () => mutate((c) => { c.customDocs = c.customDocs.filter((x) => x.id !== d.id); }))} style={gap} />
            </> : null}
          </View>
        </View>
      ))}
      {commander ? <Button small title="+ Add document link / notes" onPress={() => { setError(""); setDoc({ id: null, title: "", url: "", body: "" }); }} style={{ alignSelf: "flex-start", marginTop: 10 }} /> : null}
      <Modal visible={commander && doc !== null} transparent animationType="fade" onRequestClose={() => setDoc(null)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", padding: 16 }}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}>
            {doc ? <Card>
              <Text style={st.h2}>{doc.id ? "Edit" : "Add"} instructor document</Text>
              <Text style={st.label}>Title</Text>
              <TextInput accessibilityLabel="Title" style={st.input} maxLength={160} value={doc.title} onChangeText={(title) => setDoc({ ...doc, title })} />
              <Text style={st.label}>Link (optional)</Text>
              <TextInput accessibilityLabel="Link (optional)" style={st.input} autoCapitalize="none" keyboardType="url" value={doc.url} onChangeText={(url) => setDoc({ ...doc, url })} />
              <Text style={st.label}>Notes / form lines (one per line)</Text>
              <TextInput accessibilityLabel="Notes" style={[st.input, { minHeight: 110, textAlignVertical: "top" }]} multiline maxLength={4000} value={doc.body} onChangeText={(body) => setDoc({ ...doc, body })} />
              {error ? <Text style={{ color: C.bad, marginTop: 8 }}>{error}</Text> : null}
              <View style={[st.row, { marginTop: 14 }]}>
                <Button title="Save" onPress={() => {
                  if (!doc.title.trim()) { setError("Enter a title."); return; }
                  if (doc.url.trim() && !/^https?:\/\//i.test(doc.url.trim())) { setError("Enter a link starting with http:// or https://."); return; }
                  const saved = { id: doc.id || "ctd-" + Date.now().toString(36), title: doc.title.trim(), url: doc.url.trim(), body: doc.body };
                  mutate((c) => { if (doc.id) c.customDocs = c.customDocs.map((d) => d.id === doc.id ? saved : d); else c.customDocs.push(saved); });
                  setDoc(null);
                }} style={{ marginRight: 8 }} />
                <Button title="Cancel" kind="secondary" onPress={() => setDoc(null)} />
              </View>
            </Card> : null}
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

/* ---------------- Instructor Coverage (native) ---------------- */
function CoverageVideo({ c }: { c: CoverageEntry }) {
  const key = c.videoFile.replace(/^videos\//, "").replace(/\.mp4$/, "");
  const bundled = c.videoSource === "builtin" ? videoAssets[key] : undefined;
  const source = bundled ?? (c.videoSource === "upload" ? c.uploadUri : c.videoUrl);
  const player = useVideoPlayer(source ?? null);
  if (!source) return <Text style={st.muted}>No class video assigned yet.</Text>;
  return <VideoView player={player} nativeControls contentFit="contain" allowsFullscreen style={{ width: "100%", height: 220, marginTop: 6 }} />;
}

export function CoverageBlock({ state, update, commander, entry }: { state: AppState; update: Update; commander: boolean; entry: CoverageEntry }) {
  const [watch, setWatch] = useState(false);
  const mutate = (fn: (list: CoverageEntry[]) => void) => update((p) => { const n = clone(p); const a = academyOf(n); fn(coverageOf(a)); n.academy = a; return n; });
  const url = /^https?:\/\//i.test(entry.url || "") ? entry.url : "";
  return (
    <View style={{ marginTop: 6, padding: 8, borderRadius: 8, backgroundColor: "#f8f5ea", borderWidth: 1, borderColor: "#e6d59a" }}>
      <View style={st.row}>
        <Chip label="Instructor Unavailable" />
        <Chip label={entry.mode === "tele" ? "Tele-Course" : "Class Video Assigned"} />
      </View>
      {entry.date || entry.time ? <Text style={[st.muted, { fontSize: 13 }]}>{entry.date}{entry.time ? " · " + entry.time : ""}</Text> : null}
      {entry.mode === "tele" ? (
        url ? <Button small kind="gold" title="Join Tele-Course" onPress={() => Linking.openURL(url).catch(() => {})} style={{ alignSelf: "flex-start", marginTop: 6 }} /> : <Text style={st.muted}>Tele-course link will be posted by the Admin.</Text>
      ) : (
        <Button small kind="gold" title={watch ? "Hide Class Video" : "Watch Class Video"} onPress={() => setWatch(!watch)} style={{ alignSelf: "flex-start", marginTop: 6 }} />
      )}
      {entry.mode === "video" && watch ? <CoverageVideo c={entry} /> : null}
      {entry.meetingId ? <Text style={[st.muted, { fontSize: 13 }]}>Meeting ID: {entry.meetingId}</Text> : null}
      {entry.proctor ? <Text style={[st.muted, { fontSize: 13 }]}>Proctor instructions: {entry.proctor}</Text> : null}
      {entry.notes ? <Text style={[st.muted, { fontSize: 13 }]}>{entry.notes}</Text> : null}
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: !!entry.attended }} onPress={() => mutate((list) => { const x = list.find((y) => y.id === entry.id); if (x) x.attended = !x.attended; })} style={[st.row, { alignItems: "center", marginTop: 6 }]}>
        <View style={[{ width: 22, height: 22, borderWidth: 2, borderColor: "#1d3a6b", borderRadius: 4, alignItems: "center", justifyContent: "center", marginRight: 8 }, entry.attended && { backgroundColor: "#1d3a6b" }]}>{entry.attended ? <Text style={{ color: "#fff", fontWeight: "700" }}>✓</Text> : null}</View>
        <Text style={st.body}>{entry.attended ? "Completed — tap to mark incomplete" : "Mark Complete"}</Text>
      </Pressable>
      {commander ? <Button small kind="danger" title="Remove coverage" onPress={() => mutate((list) => { const i = list.findIndex((y) => y.id === entry.id); if (i >= 0) list.splice(i, 1); })} style={{ alignSelf: "flex-start", marginTop: 6 }} /> : null}
    </View>
  );
}

export function CoveragePanel({ state, update, commander, itemId, home }: { state: AppState; update: Update; commander: boolean; itemId?: string; home?: boolean }) {
  const ac = academyOf(state);
  const list = coverageOf(ac);
  const [editing, setEditing] = useState<CoverageEntry | null | "new">(null);
  const mutate = (fn: (list: CoverageEntry[]) => void) => update((p) => { const n = clone(p); const a = academyOf(n); fn(coverageOf(a)); n.academy = a; return n; });
  if (itemId) {
    const c = list.find((x) => x.itemId === itemId);
    if (!c && !commander) return null;
    return (
      <View>
        {c ? <CoverageBlock state={state} update={update} commander={commander} entry={c} /> : null}
        {commander ? <Button small kind="secondary" title={c ? "Edit Instructor Coverage" : "Instructor Coverage"} onPress={() => setEditing(c ?? "new")} style={{ alignSelf: "flex-start", marginTop: 6 }} /> : null}
        {editing ? <CoverageEditor entry={editing === "new" ? null : editing} itemId={itemId} onClose={() => setEditing(null)} onSave={(e) => { mutate((l) => { const i = l.findIndex((x) => x.id === e.id); if (i >= 0) l[i] = e; else { for (let k = l.length - 1; k >= 0; k--) if (l[k].itemId === itemId) l.splice(k, 1); l.push(e); } }); setEditing(null); }} /> : null}
      </View>
    );
  }
  const standalone = home ? list : list.filter((x) => !x.itemId);
  if (!standalone.length && !commander) return null;
  return (
    <Card>
      <Text style={st.h3}>Instructor Coverage (Tele-Course &amp; Class Video)</Text>
      {!standalone.length ? <Text style={st.muted}>No standalone coverage entries. Use Instructor Coverage on any schedule item.</Text> : null}
      {standalone.map((c) => <View key={c.id}><Text style={st.body}>{c.title}</Text><CoverageBlock state={state} update={update} commander={commander} entry={c} /></View>)}
      {commander && !home ? <Button small title="+ Standalone coverage entry" onPress={() => setEditing("new")} style={{ alignSelf: "flex-start", marginTop: 8 }} /> : null}
      {editing ? <CoverageEditor entry={editing === "new" ? null : editing} itemId="" onClose={() => setEditing(null)} onSave={(e) => { mutate((l) => { const i = l.findIndex((x) => x.id === e.id); if (i >= 0) l[i] = e; else l.push(e); }); setEditing(null); }} /> : null}
    </Card>
  );
}

function CoverageEditor({ entry, itemId, onClose, onSave, initialMode }: { entry: CoverageEntry | null; itemId: string; onClose: () => void; onSave: (e: CoverageEntry) => void; initialMode?: "tele" | "video" }) {
  const [title, setTitle] = useState(entry?.title ?? "");
  const [mode, setMode] = useState<"tele" | "video">(entry?.mode ?? initialMode ?? "tele");
  const [url, setUrl] = useState(entry?.url ?? "");
  const [meetingId, setMeetingId] = useState(entry?.meetingId ?? "");
  const [proctor, setProctor] = useState(entry?.proctor ?? "");
  const [date, setDate] = useState(entry?.date ?? "");
  const [time, setTime] = useState(entry?.time ?? "");
  const [videoSource, setVideoSource] = useState<"builtin" | "url" | "upload">(entry?.videoSource ?? "builtin");
  const [videoFile, setVideoFile] = useState(entry?.videoFile ?? "");
  const [videoUrl, setVideoUrl] = useState(entry?.videoUrl ?? "");
  const [uploadUri, setUploadUri] = useState(entry?.uploadUri ?? "");
  const [uploadName, setUploadName] = useState(entry?.uploadName ?? "");
  const [notes, setNotes] = useState(entry?.notes ?? "");
  const vids = (videoManifest.videos as { title: string; file: string }[]);
  const pick = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({ type: ["video/mp4", "video/webm", "video/quicktime"], copyToCacheDirectory: true });
      if (res.canceled || !res.assets || !res.assets[0]) return;
      const f = res.assets[0];
      if (!/\.(mp4|webm|mov)$/i.test(f.name || "")) { Alert.alert("Upload video", "Choose an .mp4, .webm, or .mov video."); return; }
      const dest = (FileSystem.documentDirectory ?? "") + "coverage-" + Date.now().toString(36) + "-" + f.name.replace(/[^a-z0-9.]+/gi, "_");
      await FileSystem.copyAsync({ from: f.uri, to: dest });
      setUploadUri(dest); setUploadName(f.name); setVideoSource("upload");
    } catch { Alert.alert("Upload video", "The video could not be saved on this device."); }
  };
  return (
    <Card>
      <Text style={st.h3}>Instructor Coverage</Text>
      <Text style={st.muted}>Mark this class Instructor Unavailable and choose a Live Tele-Course or a Class Video.</Text>
      <Field label="Class / coverage title" value={title} onChange={setTitle} />
      <Choices value={mode} onChange={(v) => setMode(v as "tele" | "video")} options={[["tele", "Live Tele-Course"], ["video", "Class Video"]]} />
      <Field label="Date (YYYY-MM-DD)" value={date} onChange={setDate} />
      <Field label="Time (HH:MM)" value={time} onChange={setTime} />
      {mode === "tele" ? (
        <>
          <Field label="Meeting URL (Teams, Zoom, Webex, or county link)" value={url} onChange={setUrl} placeholder="https://" />
          <Field label="Meeting ID (optional)" value={meetingId} onChange={setMeetingId} />
          <Field label="Proctor instructions" value={proctor} onChange={setProctor} multiline />
        </>
      ) : (
        <>
          <Choices value={videoSource} onChange={(v) => setVideoSource(v as "builtin" | "url" | "upload")} options={[["builtin", "Built-in academy video"], ["url", "Hosted video URL"], ["upload", "Uploaded video file"]]} />
          {videoSource === "builtin" ? <Choices value={videoFile} onChange={setVideoFile} options={vids.map((v) => [v.file, v.title] as [string, string])} /> : null}
          {videoSource === "url" ? <Field label="Hosted video URL" value={videoUrl} onChange={setVideoUrl} placeholder="https://" /> : null}
          {videoSource === "upload" ? <Button small kind="secondary" title={uploadName ? "Replace uploaded video (" + uploadName + ")" : "Upload video (.mp4, .webm, .mov)"} onPress={pick} style={{ alignSelf: "flex-start", marginTop: 6 }} /> : null}
        </>
      )}
      <Field label="Notes" value={notes} onChange={setNotes} multiline />
      <View style={[st.row, { marginTop: 8 }]}>
        <Button small kind="secondary" title="Cancel" onPress={onClose} style={{ marginRight: 8 }} />
        <Button small title="Save coverage" onPress={() => onSave({ id: entry?.id ?? "cov-" + Date.now().toString(36), itemId, title: title.trim() || "Instructor coverage", unavailable: true, mode, date, time, url: url.trim(), meetingId, proctor, notes, videoSource, videoFile, videoUrl: videoUrl.trim(), uploadUri, uploadName, attended: entry?.attended ?? false })} />
      </View>
    </Card>
  );
}

/* ---------------- Dedicated Tele-Course screen ---------------- */
export function TeleCourseScreen({ state, update, commander: adminUnlocked, open, openSchedule }: { state: AppState; update: Update; commander: boolean; open: (n: AcademyNav) => void; openSchedule: () => void }) {
  type Editing = { key: number; entry: CoverageEntry | null; mode: "tele" | "video" };
  const [editing, setEditing] = useState<Editing | null>(null);
  const list = coverageOf(academyOf(state));
  useActingStaff();
  const commander = canAdminTab(state, adminUnlocked, "teleCourse");
  const items = currentSchedule(state).items;
  const mutate = (fn: (l: CoverageEntry[]) => void) => update((p) => { const n = clone(p); const a = academyOf(n); fn(coverageOf(a)); n.academy = a; return n; });
  const begin = (entry: CoverageEntry | null, mode: "tele" | "video") => setEditing({ key: Date.now(), entry, mode });
  const renderList = (entries: CoverageEntry[], empty: string) => entries.length ? entries.map((c) => {
    const item = c.itemId ? items.find((i) => i.id === c.itemId) : undefined;
    return (
      <Card key={c.id}>
        <Text style={st.h3}>{c.title || item?.title || "Instructor coverage"}</Text>
        <Text style={st.muted}>{item ? "Scheduled class: " + item.title : "Standalone coverage"}</Text>
        <CoverageBlock state={state} update={update} commander={commander} entry={c} />
        {commander ? <Button small kind="secondary" title="Edit" onPress={() => begin(c, c.mode)} style={{ alignSelf: "flex-start", marginTop: 8 }} /> : null}
      </Card>
    );
  }) : <Text style={[st.muted, { marginBottom: 12 }]}>{empty}</Text>;
  return (
    <View>
      <PageHead eyebrow="Academy Pages · Instructor Coverage" title="Tele-Course & Class Video Coverage" desc="When an instructor is unavailable, join a live tele-course here or watch an assigned or uploaded class video in class." />
      {adminUnlocked ? <ActingAsBar state={state} /> : null}
      {adminUnlocked && !commander ? <ViewOnlyNotice state={state} tab="teleCourse" /> : null}
      {commander ? (
        <Card>
          <View style={{ gap: 8 }}>
            <Button title="+ Add Live Tele-Course" onPress={() => begin(null, "tele")} />
            <Button title="+ Assign / Upload Class Video" onPress={() => begin(null, "video")} />
            <Button kind="secondary" title="Attach to a class in Schedule" onPress={openSchedule} />
          </View>
        </Card>
      ) : !adminUnlocked ? (
        <Card>
          <Text style={st.muted}>Instructors & Admins: enter Admin Mode to post a Live Tele-Course link or upload a class video.</Text>
          <Button small kind="secondary" title="Enter Admin Mode" onPress={() => open({ screen: "commander", id: "tele-course" })} style={{ alignSelf: "flex-start", marginTop: 8 }} />
        </Card>
      ) : null}
      {commander && editing ? (
        <CoverageEditor key={editing.key} entry={editing.entry} itemId={editing.entry?.itemId ?? ""} initialMode={editing.mode} onClose={() => setEditing(null)} onSave={(e) => {
          mutate((l) => { const i = l.findIndex((x) => x.id === e.id); if (i >= 0) l[i] = e; else l.push(e); });
          setEditing(null);
        }} />
      ) : null}
      {!list.length ? (
        <Card>
          <Text style={st.h2}>No tele-courses or class videos yet</Text>
          <Text style={st.muted}>When an instructor or admin posts a Live Tele-Course or assigns a Class Video, it will appear here. This includes coverage attached to a class in Schedule and standalone sessions.</Text>
          <Button small kind="secondary" title="Open Monthly Update" onPress={() => open({ screen: "updates" })} style={{ alignSelf: "flex-start", marginTop: 8 }} />
        </Card>
      ) : (
        <>
          <Text style={[st.h2, { marginBottom: 8 }]}>Live Tele-Courses</Text>
          {renderList(list.filter((c) => c.mode === "tele"), "No live tele-courses are currently posted.")}
          <Text style={[st.h2, { marginTop: 8, marginBottom: 8 }]}>Assigned Class Videos</Text>
          {renderList(list.filter((c) => c.mode !== "tele"), "No class videos are currently assigned.")}
        </>
      )}
    </View>
  );
}

export { FieldSheetsScreen } from "./FieldSheetsScreen";
export { AthleticTrainerScreen, DirectoryScreen } from "./AthleticTrainerScreen";

function StaffAccessSummaryCard({ state, openDirectory }: { state: AppState; openDirectory: () => void }) {
  const list = directoryData(state);
  return <Card>
    <Text style={st.h3}>Staff Tab Access</Text>
    <Text style={st.muted}>Assign which tabs each of the {list.length} staff members can manage: Schedule & Holidays, Exams & Attempts, Course Locks & Content, Control Tactics, Field Sheets & MSR, Tele-Course & Videos, Athletic Trainer, Directory & Staff Access, and Monthly Offline Updates. Use Acting as to operate or test Admin Mode as a staff member.</Text>
    <Button small title="Manage Staff Tab Access" onPress={openDirectory} style={{ marginTop: 8, alignSelf: "flex-start" }} />
  </Card>;
}
