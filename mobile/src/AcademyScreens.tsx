// Fairfax County Criminal Justice Academy — Commander Console, practical checklists,
// assessment/retake schedule, and mandatory monthly offline update screens (native app).
import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import * as Core from "./academy-core.js";
import type { Academy, Assessment, AttemptRecord, Bundle, Conflict, ScheduleLike } from "./academy-core.js";
import { GROUPS, handbook, scheduleTemplate, units, unitById } from "./content";
import practicalsJson from "./data/practical-checklists.json";
import { currentSchedule, type AppState } from "./store";
import { Button, C, Card, Chip, PageHead, Progress, Stat, st } from "./ui";

export type Checklist = { id: string; title: string; category: string; unitId: string; summary: string; items: string[] };
export const practicals = (practicalsJson as unknown as { checklists: Checklist[] }).checklists;

export type AcademyNav = { screen: "commander" | "practicals" | "assessments" | "updates"; id?: string };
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
      <Text style={[st.muted, { textAlign: "center", marginTop: 6 }]}>{what} is currently locked by the Academy Commander. It will open when the Commander unlocks it.</Text>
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
      <PageHead eyebrow="Exam & Practical Schedule" title="Written exams & practical assessments" desc="Dates, times, locations, pass thresholds, and 2nd/3rd attempt retake windows published by the Academy Commander." />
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
      <Text style={st.muted}>Choose the .json bundle issued by the Academy Commander, or paste its contents. The app checks the SHA-256 checksum offline, applies schedule, exam/retake, lock, and policy updates, and restarts the 30-day clock.</Text>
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
        <Text style={[st.h3, { marginTop: 10 }]}>Policy notes from the Commander</Text>
        <Text style={st.muted}>{ac.update.policyNotes || "None."}</Text>
        <Text style={[st.h3, { marginTop: 10 }]}>Update history</Text>
        {ac.update.history.length ? ac.update.history.slice().reverse().map((h, i) => <Text key={i} style={st.muted}>{Core.fmtDate(h.appliedAt)} · {h.bundleVersion}{h.sync ? " · approved offline sync verification" : ""}</Text>) : <Text style={st.muted}>No bundles imported yet.</Text>}
      </Card>
      <ImportPanel update={update} importJson={importJson} />
      {commander ? <Text style={st.muted}>Commander: generate monthly update bundles in the Commander Console → Monthly Updates.</Text> : null}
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
        <Text style={[st.body, { marginTop: 6 }]}>The last update was {Core.fmtDate(s.lastUpdateAt)} (bundle {s.bundleVersion}). The required 30-day offline update {s.simulated ? "is being simulated as overdue" : "was due by " + Core.fmtDate(s.nextRequiredUpdateAt)}. Import the current monthly update bundle from the Academy Commander to continue.</Text>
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
          <Text style={{ color: "#78350f", fontWeight: "700" }}>{conflicts.length} holiday/weekend/window conflict{conflicts.length === 1 ? "" : "s"} detected. {commander ? "Review suggestions in the Commander Console." : "The Academy Commander reviews and applies schedule changes."}</Text>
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
        {commander ? <Button title="Commander Console" small onPress={() => open({ screen: "commander" })} /> : null}
      </View>
    </Card>
  );
}

/* ---------------- Commander console ---------------- */
const CMD_TABS: [string, string][] = [["overview", "Overview"], ["assessments", "Exams & Retakes"], ["locks", "Lock / Unlock"], ["updates", "Monthly Updates"], ["holidays", "Holidays & Conflicts"], ["timelapse", "Session Timelapse"], ["settings", "Settings"]];

export function CommanderScreen({ state, update, commander, setCommander, exportJson, importJson }: Props) {
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [err, setErr] = useState("");
  const [tab, setTab] = useState("overview");
  const ac = academyOf(state);
  const mutate = (fn: (a: Academy, sched: ScheduleLike, p: AppState) => void) => update((p) => { const n = clone(p); const a = academyOf(n); const s = schedOf(n); fn(a, s, n); n.academy = a; n.schedule = s as unknown as AppState["schedule"]; return n; });
  if (!commander) {
    return (
      <View>
        <PageHead eyebrow="Instructor / Commander" title="Commander Console" desc="Commander Mode is locked." />
        <Card>
          {!Core.pinIsSet(ac) ? (
            <>
              <Text style={st.h3}>Set a Commander PIN for this device</Text>
              <Text style={st.muted}>Use 4–12 digits. You will need it the next time you open the Instructor / Commander Console.</Text>
              <Field label="New Commander PIN" value={pin} onChange={setPin} keyboard="numeric" secure />
              <Field label="Confirm PIN" value={pin2} onChange={setPin2} keyboard="numeric" secure />
              {err ? <Text style={{ color: C.bad }}>{err}</Text> : null}
              <Button title="Save PIN and open Commander Mode" onPress={() => {
                const p = pin.trim();
                if (!/^\d{4,12}$/.test(p)) { setErr("PIN must be 4–12 digits."); return; }
                if (p !== pin2.trim()) { setErr("PINs do not match."); return; }
                mutate((a) => { Core.setPin(a, p); });
                setCommander(true); setErr(""); setPin(""); setPin2("");
              }} style={{ marginTop: 10, alignSelf: "flex-start" }} />
            </>
          ) : (
            <>
              <Text style={st.h3}>Enter the Commander PIN</Text>
              <Field label="Commander PIN" value={pin} onChange={setPin} keyboard="numeric" secure />
              {err ? <Text style={{ color: C.bad }}>{err}</Text> : null}
              <Button title="Unlock Commander Mode" onPress={() => {
                const p = pin.trim();
                if (Core.checkPin(ac, p)) {
                  if (String(ac.pin).indexOf("sha256:") !== 0) mutate((a) => { Core.setPin(a, p); });
                  setCommander(true); setErr(""); setPin("");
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
      <PageHead eyebrow="Instructor / Commander Mode" title="Commander Console" desc="Schedule written exams and practicals, manage 2nd and 3rd attempts, lock or unlock course data, issue monthly offline updates, and fit the curriculum to the session timelapse." />
      <View style={[st.row, { gap: 6, marginBottom: 10 }]}>
        {CMD_TABS.map(([k, label]) => (
          <Pressable key={k} onPress={() => setTab(k)} style={[m.choice, tab === k && m.choiceOn]}><Text style={[m.choiceText, tab === k && { color: "#fff" }]}>{label}</Text></Pressable>
        ))}
      </View>
      {tab === "overview" ? <Overview ac={ac} state={state} setCommander={setCommander} /> : null}
      {tab === "assessments" ? <CmdAssessments ac={ac} mutate={mutate} /> : null}
      {tab === "locks" ? <CmdLocks ac={ac} state={state} mutate={mutate} /> : null}
      {tab === "updates" ? <CmdUpdates ac={ac} state={state} mutate={mutate} update={update} exportJson={exportJson} importJson={importJson} /> : null}
      {tab === "holidays" ? <CmdHolidays ac={ac} state={state} mutate={mutate} /> : null}
      {tab === "timelapse" ? <CmdTimelapse ac={ac} state={state} mutate={mutate} /> : null}
      {tab === "settings" ? <CmdSettings ac={ac} mutate={mutate} setCommander={setCommander} /> : null}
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
        <Text style={st.muted}>Exit Commander Mode to see exactly what recruits see, including locks and the monthly update gate.</Text>
        <Button title="Exit Commander Mode (Recruit view)" kind="secondary" onPress={() => setCommander(false)} style={{ marginTop: 8, alignSelf: "flex-start" }} />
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
        <Text style={st.h3}>Commander bundle generator</Text>
        <Text style={st.muted}>Exports a monthly update bundle (.json) with a SHA-256 checksum and the current schedule, exam and retake dates, lock state, session timelapse, closures, and policy notes. Distribute it offline by email, intranet, AirDrop, or USB.</Text>
        <Field label="Changelog (one item per line)" value={changelog} onChange={setChangelog} multiline />
        <Field label="Policy notes" value={notes} onChange={setNotes} multiline />
        <Field label="Policy revision" value={rev} onChange={setRev} />
        <Button title="Generate & share bundle" onPress={async () => {
          const bundle = Core.buildBundle(ac, schedOf(state), { changelog: changelog.split("\n").map((s) => s.trim()).filter(Boolean), policyNotes: notes, policyRevision: rev });
          mutate((a) => { a.update.policyNotes = notes; });
          setOut("Bundle " + bundle.bundleVersion + " generated · " + bundle.checksum.slice(0, 27) + "… · expires " + String(bundle.expiresAt ?? ""));
          await exportJson("fccja-monthly-update-" + bundle.bundleVersion + ".json", bundle);
        }} style={{ marginTop: 10, alignSelf: "flex-start" }} />
        {out ? <Text style={[st.muted, { marginTop: 6 }]}>{out}</Text> : null}
      </Card>
      <Card>
        <Text style={st.h3}>Demo & enforcement</Text>
        <Button title={ac.simulateOverdue ? "Stop 30-day overdue simulation" : "Simulate 30-Day Overdue"} kind={ac.simulateOverdue ? "primary" : "secondary"} small onPress={() => mutate((a) => { a.simulateOverdue = !a.simulateOverdue; })} style={{ alignSelf: "flex-start" }} />
        <Button title="Run approved offline sync verification" kind="secondary" small onPress={() => mutate((a) => Core.approvedSync(a))} style={{ alignSelf: "flex-start", marginTop: 8 }} />
        <Text style={[st.muted, { marginTop: 6 }]}>Turn on the simulation, exit Commander Mode, and the recruit sees the mandatory update gate.</Text>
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
        <Button title="Auto-Reflow to Fit Session Timelapse" onPress={() => { let l: string[] = []; mutate((a, s) => { l = Core.autoReflow(s, a); }); setLog(l); }} style={{ marginTop: 10, alignSelf: "flex-start" }} />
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
        <Button title="Auto-Reflow to Fit Session Timelapse" onPress={() => { let l: string[] = []; mutate((a, sch) => { l = Core.autoReflow(sch, a); }); setLog(l.length ? l : ["Nothing needed to move."]); }} style={{ marginTop: 10, alignSelf: "flex-start" }} />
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
        <Text style={st.h3}>Commander PIN</Text>
        <Text style={st.muted}>The Commander PIN is stored on this device. Change it here whenever you need a new one.</Text>
        <Field label="New PIN (4–12 digits)" value={p1} onChange={setP1} keyboard="numeric" secure />
        <Field label="Confirm new PIN" value={p2} onChange={setP2} keyboard="numeric" secure />
        <Button title="Change PIN" small onPress={() => {
          if (!/^\d{4,12}$/.test(p1)) { Alert.alert("PIN", "PIN must be 4–12 digits."); return; }
          if (p1 !== p2) { Alert.alert("PIN", "PINs do not match."); return; }
          mutate((a) => { Core.setPin(a, p1); }); setP1(""); setP2(""); Alert.alert("PIN", "Commander PIN changed.");
        }} style={{ marginTop: 10, alignSelf: "flex-start" }} />
      </Card>
      <Card>
        <Text style={st.h3}>Session</Text>
        <View style={[st.row, { gap: 8 }]}>
          <Button title="Exit Commander Mode" kind="secondary" small onPress={() => setCommander(false)} />
          <Button title="Reset commander data to defaults" kind="secondary" small onPress={() => Alert.alert("Reset", "Reset locks, assessments, session, closures, and update status to defaults?", [{ text: "Cancel" }, { text: "Reset", style: "destructive", onPress: () => mutate((a, _s, p) => { const d = Core.defaultAcademy(); a.locks = {}; a.session = d.session; a.customClosures = []; a.assessments = d.assessments; a.retakeRules = d.retakeRules; a.checklistDone = {}; a.update = d.update; a.simulateOverdue = false; }) }])} />
        </View>
        <Text style={[st.muted, { marginTop: 6 }]}>{Core.pinIsSet(ac) ? "A Commander PIN is saved on this device." : "No Commander PIN is saved on this device yet."}</Text>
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
