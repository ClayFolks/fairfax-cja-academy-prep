import React, { useState } from "react";
import { Alert, Image, Linking, Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { AthleticTrainerContent as D, type FieldSheetFile, type DirectoryEntry, type ATData, type ATItem } from "./content";
import { athleticTrainerData, directoryData, fieldSheetData, fieldSheetUri, pickFieldSheetFiles, removeFieldSheetFiles, saveAthleticTrainerData, saveDirectoryData, updateFieldSheets, type AppState } from "./store";
import { Button, C, Card, PageHead, st } from "./ui";
import { TAB_ACCESS_AREAS, TAB_ACCESS_PRESETS, accessBadges, canAdminTab, matchingPreset, staffAccess, tabAccessPreset, type TabKey } from "./staff-access";
import { ActingAsBar, ViewOnlyNotice } from "./StaffAccessUI";
import { useActingStaff } from "./staff-access";

type Props = { state: AppState; update: (fn: (p: AppState) => AppState) => void; commander: boolean; openMSR: () => void };
const HANDOUTS = "athletic-trainer-handouts";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const newId = (prefix: string) => prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
const dial = (p: string) => { void Linking.openURL("tel:" + p.split(/x|ext/i)[0].replace(/[^\d+]/g, "")).catch(() => Alert.alert("Phone", p)); };

function Field({ label, value, onChange, multiline = false, maxLength = 300 }: { label: string; value: string; onChange: (s: string) => void; multiline?: boolean; maxLength?: number }) {
  return <View><Text style={st.label}>{label}</Text><TextInput accessibilityLabel={label} value={value} onChangeText={onChange} multiline={multiline} maxLength={maxLength} style={[st.input, multiline ? { minHeight: 90, textAlignVertical: "top" } : null]} /></View>;
}
function Editor({ title, children, onClose, onSave }: { title: string; children: React.ReactNode; onClose: () => void; onSave: () => void }) {
  return <Modal visible animationType="slide" onRequestClose={onClose}>
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 48 }} keyboardShouldPersistTaps="handled">
      <Text style={st.h1}>{title}</Text>{children}
      <View style={[st.row, { gap: 8, marginTop: 20, marginBottom: 30 }]}><Button title="Save" onPress={onSave} /><Button title="Cancel" kind="secondary" onPress={onClose} /></View>
    </ScrollView>
  </Modal>;
}
function confirm(title: string, message: string, label: string, run: () => void) {
  Alert.alert(title, message, [{ text: "Cancel", style: "cancel" }, { text: label, style: "destructive", onPress: run }]);
}

export function AthleticTrainerScreen({ state, update, commander: adminUnlocked, openMSR }: Props) {
  useActingStaff();
  const commander = canAdminTab(state, adminUnlocked, "athleticTrainer");
  const d = athleticTrainerData(state), c = d.clinic;
  const [clinic, setClinic] = useState<ATData["clinic"] | null>(null);
  const [item, setItem] = useState<ATItem | null>(null);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<Record<string, boolean>>({});
  const files = fieldSheetData(state).sheetFiles.filter(f => f.sheetId === HANDOUTS);
  const save = (fn: (current: ATData) => ATData) => {
    if (!commander) return;
    update(p => saveAthleticTrainerData(p, fn(athleticTrainerData(p))));
  };
  const error = (e: unknown) => Alert.alert("Athletic Trainer", e instanceof Error ? e.message : "Could not complete this action.");
  const openFile = async (f: FieldSheetFile) => {
    try {
      const uri = fieldSheetUri(f);
      if (!(await FileSystem.getInfoAsync(uri)).exists) throw new Error("This file is not stored on this device. Import the latest Monthly Offline Update Bundle.");
      if (!(await Sharing.isAvailableAsync())) throw new Error("File sharing is not available on this device.");
      await Sharing.shareAsync(uri, { mimeType: f.type, dialogTitle: f.label || f.name });
    } catch (e) { error(e); }
  };
  const upload = async (old?: FieldSheetFile) => {
    if (!commander || busy) return;
    setBusy(true);
    try {
      const available = await pickFieldSheetFiles(HANDOUTS, old ? old.label || "" : label, !old);
      const rejected = available.filter(p => !(p.file.type === "application/pdf" || p.file.type.startsWith("image/")));
      if (rejected.length) await removeFieldSheetFiles(rejected.map(p => p.file));
      const picked = available.filter(p => !rejected.includes(p)).map(p => p.file);
      if (picked.length) {
        update(p => updateFieldSheets(p, current => ({
          ...current,
          sheetFiles: old ? current.sheetFiles.flatMap(f => f.id === old.id ? [picked[0]] : [f]) : current.sheetFiles.concat(picked),
        })));
        if (old) void removeFieldSheetFiles([old]);
        setLabel("");
      }
      if (rejected.length) Alert.alert("Athletic Trainer", "Choose a PDF or image file.");
    } catch (e) { error(e); }
    finally { setBusy(false); }
  };
  const detail = (title: string, value: string, fallback = "Not listed — confirm through the Academy Main Line.") =>
    <View key={title} style={{ marginTop: 10 }}><Text style={[st.muted, { fontSize: 12, fontWeight: "700" }]}>{title.toUpperCase()}</Text><Text style={st.body}>{value || fallback}</Text></View>;

  const renderSection = (id: string) => {
    const s = D.sections.find(x => x.id === id)!;
    const list = d.items.filter(x => x.section === id);
    return <Card key={id} style={id === "emergency" ? { backgroundColor: C.badSoft, borderColor: "#e4b4b4" } : undefined}>
      <Text style={[st.h2, id === "emergency" ? { color: C.bad } : null]}>{s.title}</Text>
      <Text style={[st.muted, { marginBottom: 10 }]}>{s.desc}</Text>
      {list.map((x, i) => <View key={x.id} style={{ borderTopWidth: 1, borderTopColor: C.line, paddingVertical: 12 }}>
        {id === "warmup" ?
          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: !!checked[x.id] }} onPress={() => setChecked(p => ({ ...p, [x.id]: !p[x.id] }))}>
            <Text style={st.h3}>{checked[x.id] ? "☑ " : "☐ "}{x.title}</Text>
          </Pressable> : <Text style={st.h3}>{x.title}</Text>}
        {x.dose ? <Text style={{ color: C.goldInk, fontWeight: "700", marginVertical: 4 }}>{x.dose}</Text> : null}
        <Text style={st.body}>{x.body}</Text>
        {commander ? <View style={[st.row, { gap: 6, marginTop: 10 }]}>
          <Button small kind="secondary" title="Edit" onPress={() => setItem({ ...x })} />
          <Button small kind="secondary" title="↑ Move Up" disabled={i === 0} onPress={() => save(cur => D.move(cur, x.id, -1))} />
          <Button small kind="secondary" title="↓ Move Down" disabled={i === list.length - 1} onPress={() => save(cur => D.move(cur, x.id, 1))} />
          <Button small kind="danger" title="Delete" onPress={() => confirm("Delete item?", x.title, "Delete", () => save(cur => ({ ...cur, items: cur.items.filter(y => y.id !== x.id) })))} />
        </View> : null}
      </View>)}
      {!list.length ? <Text style={st.muted}>No items in this section.</Text> : null}
      {id === "warmup" ? <Button small kind="secondary" title="Clear checklist" onPress={() => setChecked({})} style={{ alignSelf: "flex-start", marginBottom: commander ? 8 : 0 }} /> : null}
      {commander ? <Button small title="+ Add Item" onPress={() => setItem({ id: "", section: id, title: "", dose: "", body: "" })} style={{ alignSelf: "flex-start" }} /> : null}
    </Card>;
  };
  const renderDiagram = (index: number) => {
    const g = D.diagrams[index];
    return <Card key={g.id}><Text style={st.h2}>{g.title}</Text><Text style={[st.muted, { marginBottom: 10 }]}>{g.desc}</Text>
      <Image accessibilityLabel={g.title} source={index === 0 ? require("../assets/athletic-trainer/dynamic-warmup.png") : require("../assets/athletic-trainer/recovery-stretches.png")} resizeMode="contain" style={{ width: "100%", aspectRatio: index === 0 ? 2 / 3 : 600 / 1125 }} />
    </Card>;
  };

  return <View>
    <PageHead eyebrow="Academy Pages · Injury Care & Prevention" title="Athletic Trainer" desc="Warm up, stretch after training, and find injury care and recovery resources. Available offline to all recruits and staff." />
    {adminUnlocked ? <ActingAsBar state={state} /> : null}
    {adminUnlocked && !commander ? <ViewOnlyNotice state={state} tab="athleticTrainer" /> : null}
    <Button kind="gold" title="Open MSR — Medical Status Report" onPress={openMSR} style={{ marginBottom: 14 }} />
    {commander ? <View style={[st.row, { gap: 8, marginBottom: 14 }]}>
      <Button title="Edit Clinic Details" onPress={() => setClinic({ ...c })} />
      <Button kind="secondary" title="Reset to Defaults" onPress={() => confirm("Reset to Defaults?", "Reset clinic details and all Athletic Trainer content? Uploaded handouts will be kept.", "Reset", () => save(() => D.defaults()))} />
    </View> : null}
    <Card style={{ borderTopWidth: 4, borderTopColor: C.gold }}>
      <Text style={st.eyebrow}>ATHLETIC TRAINER & INJURY CARE CLINIC</Text>
      <Text style={st.h2}>{c.name}</Text><Text style={[st.body, { fontWeight: "600" }]}>{c.title}</Text>
      {detail("Location", c.location)}
      {detail("Academy Main Line", c.mainPhone)}
      {detail("Clinic Hours", c.hours, "Not yet entered — confirm through the Academy Main Line.")}
      {detail("Direct Phone / Extension", c.phone)}
      {detail("Clinic Email", c.email, "Not listed")}
      {detail("Room / Doorbell Instructions", c.room, "Ring the doorbell at the Criminal Justice Academy for the Injury Care Clinic.")}
      {detail("Appointment Notes", c.appointments, "")}
      <View style={[st.row, { gap: 8, marginVertical: 14 }]}>
        <Button title="Call Academy Main Line" onPress={() => dial(c.mainPhone)} />
        {c.phone && /\d{7}/.test(c.phone.replace(/\D/g, "")) ? <Button kind="secondary" title="Call Clinic" onPress={() => dial(c.phone)} /> : null}
        {c.email ? <Button kind="secondary" title="Email Clinic" onPress={() => { void Linking.openURL("mailto:" + c.email).catch(() => Alert.alert("Clinic Email", c.email)); }} /> : null}
      </View>
      <Text style={st.h3}>Services</Text>
      {D.services.map(s => <Text key={s} style={st.body}>• {s}</Text>)}
      <Text style={[st.h3, { marginTop: 12 }]}>Credentials & certifications</Text>
      <View style={[st.row, { gap: 4 }]}>{D.credentials.map(s => <View key={s} style={{ backgroundColor: "#eef2f7", borderRadius: 6, padding: 6 }}><Text style={{ color: C.slate, fontSize: 12 }}>{s}</Text></View>)}</View>
    </Card>
    {renderSection("warmup")}
    {renderDiagram(0)}
    <Text style={[st.h1, { marginBottom: 6 }]}>Post-PT & Post-CT Stretching & Recovery</Text>
    <Text style={[st.body, { marginBottom: 14 }]}>Hold each static stretch for 30–45 seconds. Breathe normally, do not bounce, and stop if a movement causes sharp pain, numbness, or tingling.</Text>
    {["lower", "upper", "core"].map(renderSection)}
    {renderDiagram(1)}
    {["prevention", "environment", "recovery", "emergency"].map(renderSection)}
    <Button kind="gold" title="Open MSR — Medical Status Report" onPress={openMSR} style={{ marginBottom: 14 }} />
    <Card>
      <Text style={st.h2}>Athletic Trainer Handouts & Rehabilitation Materials</Text>
      <Text style={[st.muted, { marginBottom: 10 }]}>Available offline on this device. Included in Monthly Offline Update Bundles.</Text>
      {commander ? <View style={{ marginBottom: 12 }}>
        <Field label="Handout label / note (optional)" value={label} onChange={setLabel} />
        <Button title={busy ? "Uploading…" : "Upload Handout (PDF / Image)"} disabled={busy} onPress={() => { void upload(); }} style={{ marginTop: 8 }} />
      </View> : null}
      {!files.length ? <Text style={st.muted}>No athletic trainer handouts have been uploaded yet.</Text> : null}
      {files.map(f => <View key={f.id} style={{ borderTopWidth: 1, borderTopColor: C.line, paddingVertical: 12 }}>
        <Text style={st.h3}>{f.label || f.name}</Text>
        <Text style={[st.muted, { marginBottom: 8 }]}>{f.name} · {(f.size / 1024).toFixed(1)} KB</Text>
        <View style={[st.row, { gap: 6 }]}>
          {f.type.startsWith("image/") ? <Button small kind="secondary" title={preview[f.id] ? "Hide Preview" : "Preview"} onPress={() => setPreview(p => ({ ...p, [f.id]: !p[f.id] }))} /> : null}
          <Button small title="Open / Print / Share" onPress={() => { void openFile(f); }} />
          {commander ? <>
            <Button small kind="secondary" title="Replace" disabled={busy} onPress={() => { void upload(f); }} />
            <Button small kind="danger" title="Delete" onPress={() => confirm("Delete handout?", f.label || f.name, "Delete", () => {
              update(p => updateFieldSheets(p, cur => ({ ...cur, sheetFiles: cur.sheetFiles.filter(x => x.id !== f.id) })));
              void removeFieldSheetFiles([f]);
            })} />
          </> : null}
        </View>
        {preview[f.id] ? <Image source={{ uri: fieldSheetUri(f) }} resizeMode="contain" style={{ width: "100%", height: 320, marginTop: 10 }} /> : null}
      </View>)}
    </Card>
    {commander && clinic ? <Editor title="Edit Clinic Details" onClose={() => setClinic(null)} onSave={() => {
      if (!clinic.name.trim()) { Alert.alert("Athletic Trainer", "Enter the Athletic Trainer's name."); return; }
      if (clinic.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clinic.email.trim())) { Alert.alert("Athletic Trainer", "Enter a valid clinic email address."); return; }
      const cleaned = { ...clinic };
      D.clinicFields.forEach(([k]) => { cleaned[k] = cleaned[k].trim(); });
      save(cur => ({ ...cur, clinic: cleaned })); setClinic(null);
    }}>
      {D.clinicFields.map(([k, title]) => <Field key={k} label={title} value={clinic[k]} multiline={k === "appointments" || k === "room"} maxLength={k === "appointments" || k === "room" ? 1000 : 300} onChange={v => setClinic(p => p ? { ...p, [k]: v } : p)} />)}
    </Editor> : null}
    {commander && item ? <Editor title={item.id ? "Edit Athletic Trainer Item" : "Add Athletic Trainer Item"} onClose={() => setItem(null)} onSave={() => {
      if (!item.title.trim() || !item.body.trim()) { Alert.alert("Athletic Trainer", "Enter a title and instructions."); return; }
      const next = { ...item, id: item.id || newId("at"), title: item.title.trim(), dose: item.dose.trim(), body: item.body.trim() };
      save(cur => {
        const old = cur.items.find(x => x.id === next.id);
        if (old && old.section === next.section) return { ...cur, items: cur.items.map(x => x.id === next.id ? next : x) };
        return { ...cur, items: cur.items.filter(x => x.id !== next.id).concat(next) };
      });
      setItem(null);
    }}>
      <Text style={st.label}>Section</Text>
      <View style={[st.row, { gap: 6 }]}>{D.sections.map(s => <Button key={s.id} small title={s.title} kind={item.section === s.id ? "primary" : "secondary"} onPress={() => setItem(p => p ? { ...p, section: s.id } : p)} />)}</View>
      <Field label="Title" value={item.title} maxLength={160} onChange={v => setItem(p => p ? { ...p, title: v } : p)} />
      <Field label="Duration / repetitions / cue" value={item.dose} maxLength={160} onChange={v => setItem(p => p ? { ...p, dose: v } : p)} />
      <Field label="Instructions" value={item.body} multiline maxLength={4000} onChange={v => setItem(p => p ? { ...p, body: v } : p)} />
    </Editor> : null}
  </View>;
}

export function DirectoryScreen({ state, update, commander, openTrainer }: { state: AppState; update: Props["update"]; commander: boolean; openTrainer: () => void }) {
  const list = directoryData(state);
  const canManage = canAdminTab(state, commander, "directory");
  const [draft, setDraft] = useState<DirectoryEntry | null>(null);
  const [newField, setNewField] = useState({ label: "", value: "" });
  const fields: [keyof Pick<DirectoryEntry, "name" | "rank" | "division" | "phone" | "email" | "office">, string, number][] = [
    ["name", "Name / Rank", 120], ["division", "Agency", 120], ["rank", "Role / Subjects", 120],
    ["phone", "Phone", 40], ["email", "Email", 120], ["office", "Office / Room", 80]
  ];
  const draftAccess: TabKey[] = draft ? staffAccess(draft) : [];
  const setAccess = (access: TabKey[]) => setDraft(p => p ? { ...p, tabAccess: access } : p);
  const openDraft = (d: DirectoryEntry) => { setNewField({ label: "", value: "" }); setDraft({ ...d, custom: { ...d.custom }, tabAccess: staffAccess(d) }); };
  return <View>
    <PageHead eyebrow="Academy Pages · Academy Contacts" title="Instructors & Supervisors Directory" desc="Contact details for academy instructors, supervisors, and staff." />
    {commander ? <ActingAsBar state={state} /> : null}
    {commander && !canManage ? <ViewOnlyNotice state={state} tab="directory" /> : null}
    {canManage ? <Button title="+ Add Staff" kind="gold" style={{ marginBottom: 14 }} onPress={() => openDraft({ id: newId("dir"), name: "", rank: "", division: "", phone: "", email: "", office: "", notes: "", custom: {}, example: false, tabAccess: tabAccessPreset("instructor") })} /> : !commander ? <Text style={[st.muted, { marginBottom: 12 }]}>Admins can add or edit staff in Admin Mode.</Text> : null}
    {list.map(p => <Card key={p.id}>
      <Text style={st.h2}>{p.name}</Text>
      <Text style={st.body}>{[p.rank, p.division].filter(Boolean).join(" · ")}</Text>
      <View style={[st.row, { gap: 6, marginTop: 8, alignItems: "center" }]} accessibilityLabel={"Tab access for " + p.name}>
        <Text style={{ fontSize: 11, fontWeight: "700", color: C.slate, letterSpacing: 0.4 }}>TAB ACCESS:</Text>
        {accessBadges(p).map(b => <View key={b.label} style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, borderWidth: 1, backgroundColor: b.tone === "full" ? "#fdf3d3" : b.tone === "view" ? "#f1f5f9" : "#e8eef7", borderColor: b.tone === "full" ? "#e6cf7a" : "#c7d5ea" }}><Text style={{ fontSize: 12, fontWeight: "600", color: b.tone === "full" ? "#6b4e00" : "#1e3a5f" }}>{b.label}</Text></View>)}
      </View>
      {p.phone ? <Text style={[st.body, { marginTop: 8 }]}>Phone: {p.phone}</Text> : null}
      {p.email ? <Text style={st.body}>Email: {p.email}</Text> : null}
      {p.office ? <Text style={st.body}>Office: {p.office}</Text> : null}
      {p.notes ? <Text style={st.body}>Notes: {p.notes}</Text> : null}
      {Object.entries(p.custom || {}).filter(([, v]) => !!v).map(([k, v]) => <Text key={k} style={st.body}>{directoryFieldLabel(state, k)}: {v}</Text>)}
      <View style={[st.row, { gap: 8, marginTop: 10 }]}>
        {p.phone ? <Button small kind="secondary" title="Call" onPress={() => dial(p.phone)} /> : null}
        {p.email ? <Button small kind="secondary" title="Email" onPress={() => { void Linking.openURL("mailto:" + p.email).catch(() => Alert.alert("Email", p.email)); }} /> : null}
        {(p.id === "dir-staff-august" || /Anna.*August/i.test(p.name)) ? <Button small kind="secondary" title="Athletic Trainer" onPress={openTrainer} /> : null}
        {canManage ? <>
          <Button small title="Edit" onPress={() => openDraft(p)} />
          <Button small kind="danger" title="Delete" onPress={() => confirm("Delete directory entry?", p.name, "Delete", () => update(s => saveDirectoryData(s, directoryData(s).filter(x => x.id !== p.id))))} />
        </> : null}
      </View>
    </Card>)}
    {!list.length ? <Card><Text style={st.muted}>The directory is empty.</Text></Card> : null}
    {canManage && draft ? <Editor title={list.some(p => p.id === draft.id) ? "Edit Staff" : "Add Staff"} onClose={() => setDraft(null)} onSave={() => {
      if (!draft.name.trim()) { Alert.alert("Directory", "Enter a name."); return; }
      if (draft.email.trim() && !EMAIL_RE.test(draft.email.trim())) { Alert.alert("Directory", "Enter a valid email address."); return; }
      const label = newField.label.trim().slice(0, 60), value = newField.value.trim().slice(0, 200);
      if (!label && value) { Alert.alert("Directory", "Enter a label for the new custom field."); return; }
      const fieldId = newId("df");
      update(s => {
        const cur = directoryData(s);
        const customFields = directoryFields(s).slice();
        const next = { ...draft, name: draft.name.trim(), notes: (draft.notes || "").trim(), custom: { ...draft.custom }, example: false, tabAccess: staffAccess(draft) };
        if (label) {
          let field = customFields.find(f => f.label.toLowerCase() === label.toLowerCase());
          if (!field) { field = { id: fieldId, label }; customFields.push(field); }
          next.custom[field.id] = value;
        }
        return saveDirectoryData(s, cur.some(x => x.id === next.id) ? cur.map(x => x.id === next.id ? next : x) : cur.concat(next), customFields);
      });
      setDraft(null);
    }}>
      {fields.map(([k, title, max]) => <Field key={k} label={title} value={draft[k]} maxLength={max} onChange={v => setDraft(p => p ? { ...p, [k]: v } : p)} />)}
      <Field label="Notes" multiline maxLength={1000} value={draft.notes || ""} onChange={v => setDraft(p => p ? { ...p, notes: v } : p)} />
      {Object.keys(draft.custom || {}).filter(k => !directoryFields(state).some(f => f.id === k)).map(k => <Field key={k} label={k} value={draft.custom[k] || ""} maxLength={200} onChange={v => setDraft(p => p ? { ...p, custom: { ...p.custom, [k]: v } } : p)} />)}
      {directoryFields(state).map(f => <Field key={f.id} label={f.label} value={draft.custom[f.id] || ""} maxLength={200} onChange={v => setDraft(p => p ? { ...p, custom: { ...p.custom, [f.id]: v } } : p)} />)}
      <Field label="New custom field (optional)" value={newField.label} maxLength={60} onChange={v => setNewField(p => ({ ...p, label: v }))} />
      <Field label="Custom field value" value={newField.value} maxLength={200} onChange={v => setNewField(p => ({ ...p, value: v }))} />
      <View style={{ marginTop: 16, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 12 }}>
        <Text style={st.h3}>Tab Access Permissions</Text>
        <Text style={[st.muted, { fontSize: 13 }]}>Choose a role preset, then fine-tune individual tabs. These permissions apply when Admin Mode is used with Acting as set to this staff member.</Text>
        <View style={[st.row, { gap: 6, marginTop: 8 }]}>
          {TAB_ACCESS_PRESETS.map(pr => <Button key={pr.id} small kind={matchingPreset(draftAccess) === pr.id ? "primary" : "secondary"} title={pr.label} onPress={() => setAccess(tabAccessPreset(pr.id))} />)}
        </View>
        {TAB_ACCESS_AREAS.map(area => {
          const on = draftAccess.indexOf(area.key) >= 0;
          return <Pressable key={area.key} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={area.label} onPress={() => setAccess(on ? draftAccess.filter(k => k !== area.key) : TAB_ACCESS_AREAS.map(x => x.key).filter(k => k === area.key || draftAccess.indexOf(k) >= 0))} style={{ flexDirection: "row", gap: 10, alignItems: "flex-start", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#eef2f7" }}>
            <View style={{ width: 22, height: 22, borderRadius: 4, borderWidth: 2, borderColor: on ? C.navy : C.lineStrong, backgroundColor: on ? C.navy : "#fff", alignItems: "center", justifyContent: "center" }}>{on ? <Text style={{ color: "#fff", fontWeight: "700", fontSize: 14 }}>✓</Text> : null}</View>
            <View style={{ flex: 1 }}><Text style={{ fontWeight: "700", color: C.navy }}>{area.label}</Text><Text style={[st.muted, { fontSize: 12 }]}>{area.desc}</Text></View>
          </Pressable>;
        })}
      </View>
    </Editor> : null}
  </View>;
}
function directoryFields(s: AppState): { id: string; label: string }[] {
  const a = s.academy as unknown as { v4?: { directoryFields?: { id: string; label: string }[] } } | null;
  return Array.isArray(a?.v4?.directoryFields) ? a!.v4!.directoryFields! : [];
}
function directoryFieldLabel(s: AppState, key: string) {
  return directoryFields(s).find(f => f.id === key)?.label || key;
}
