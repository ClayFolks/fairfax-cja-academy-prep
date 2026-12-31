import React, { useEffect, useState } from "react";
import { Alert, Image, Linking, Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { FIELD_SHEETS, type FieldSheetFile } from "./content";
import { fieldSheetData, fieldSheetUri, pickFieldSheetFiles, removeFieldSheetFiles, updateFieldSheets, type AppState } from "./store";
import { Button, C, Card, PageHead, st } from "./ui";
import { canAdminTab, useActingStaff } from "./staff-access";
import { ActingAsBar, ViewOnlyNotice } from "./StaffAccessUI";
import { MedicalStatusReport } from "./MedicalStatusReport";

type Draft = { id?: string; tabName: string; title: string; subtitle: string; body: string; url: string };
type FileDraft = { sheetId: string; replace?: FieldSheetFile; label: string };

export function FieldSheetsScreen({ state, update, commander: adminUnlocked, onAdmin, initialSheet = "epo" }: {
  initialSheet?: string;
  state: AppState; update: (fn: (p: AppState) => AppState) => void; commander: boolean; onAdmin: () => void;
}) {
  useActingStaff();
  const commander = canAdminTab(state, adminUnlocked, "sheets");
  const data = fieldSheetData(state);
  const [selected, setSelected] = useState(initialSheet);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [initialFiles, setInitialFiles] = useState<FieldSheetFile[]>([]);
  const [fileDraft, setFileDraft] = useState<FileDraft | null>(null);
  const [busy, setBusy] = useState(false);
  const [referenceOpen, setReferenceOpen] = useState(false);
  const all = FIELD_SHEETS.map((s) => ({ id: s.id, label: s.title, title: s.title, subtitle: s.subtitle, body: s.desc, url: "", custom: false }))
    .concat(data.customSheets.map((s) => ({ id: s.id, label: s.tabName || s.title, title: s.title, subtitle: s.subtitle || "Admin sheet", body: s.body || "", url: s.url || "", custom: true })));
  const active = all.find((s) => s.id === selected) ?? all[0];
  const attached = data.sheetFiles.filter((f) => f.sheetId === active.id);
  useEffect(() => { setReferenceOpen(false); }, [active.id, attached.length]);
  const primaryUpload = attached.length > 0 && !active.custom;

  const error = (e: unknown) => Alert.alert("Field Sheets", e instanceof Error ? e.message : "Could not complete this action.");
  const openFile = async (f: FieldSheetFile) => {
    try {
      const uri = fieldSheetUri(f);
      if (!(await FileSystem.getInfoAsync(uri)).exists) throw new Error("This file is not stored on this device. Import the latest Monthly Offline Update Bundle.");
      if (!(await Sharing.isAvailableAsync())) throw new Error("File sharing is not available on this device.");
      await Sharing.shareAsync(uri, { mimeType: f.type, dialogTitle: f.label || f.name });
    } catch (e) { error(e); }
  };
  const confirm = (title: string, message: string, run: () => void) =>
    Alert.alert(title, message, [{ text: "Cancel", style: "cancel" }, { text: "Delete", style: "destructive", onPress: run }]);

  const closeDraft = () => {
    if (busy) return;
    void removeFieldSheetFiles(initialFiles);
    setInitialFiles([]); setDraft(null);
  };
  const chooseInitial = async () => {
    if (!commander || !draft || busy) return;
    const id = draft.id || ("cs-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8));
    setDraft({ ...draft, id });
    setBusy(true);
    try {
      const picked = await pickFieldSheetFiles(id, "");
      setInitialFiles((prev) => prev.concat(picked.map((p) => p.file)));
    } catch (e) { error(e); } finally { setBusy(false); }
  };
  const saveDraft = () => {
    if (!commander || !draft || busy) return;
    const tabName = draft.tabName.trim().slice(0, 40);
    if (!tabName) { Alert.alert("Field Sheets", "Enter a tab name."); return; }
    const id = draft.id || ("cs-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8));
    if (all.some((s) => s.id !== id && s.label.toLowerCase() === tabName.toLowerCase())) { Alert.alert("Field Sheets", "A sheet tab with that name already exists."); return; }
    const url = draft.url.trim();
    if (url && !/^https?:\/\//i.test(url)) { Alert.alert("Field Sheets", "Enter an http or https document link."); return; }
    const sheet = { id, tabName, title: draft.title.trim().slice(0, 160) || tabName, subtitle: draft.subtitle.trim().slice(0, 200), body: draft.body.slice(0, 8000), url };
    update((p) => updateFieldSheets(p, (d) => ({
      customSheets: d.customSheets.some((s) => s.id === id) ? d.customSheets.map((s) => s.id === id ? sheet : s) : d.customSheets.concat(sheet),
      sheetFiles: d.sheetFiles.concat(initialFiles),
    })));
    setSelected(id); setInitialFiles([]); setDraft(null);
  };
  const upload = async () => {
    if (!commander || !fileDraft || busy) return;
    setBusy(true);
    try {
      const picked = (await pickFieldSheetFiles(fileDraft.sheetId, fileDraft.label, !fileDraft.replace)).map((p) => p.file);
      if (!picked.length) return;
      const old = fileDraft.replace;
      update((p) => updateFieldSheets(p, (d) => ({
        ...d,
        sheetFiles: old ? d.sheetFiles.flatMap((f) => f.id === old.id ? [picked[0]] : [f]) : d.sheetFiles.concat(picked),
      })));
      if (old) void removeFieldSheetFiles([old]);
      setFileDraft(null);
    } catch (e) { error(e); } finally { setBusy(false); }
  };
  const input = (label: string, value: string, onChangeText: (v: string) => void, multiline = false, maxLength = 200) => (
    <View key={label}>
      <Text style={st.label}>{label}</Text>
      <TextInput accessibilityLabel={label} style={[st.input, multiline ? { minHeight: 100, textAlignVertical: "top" } : null]} value={value} onChangeText={onChangeText} multiline={multiline} maxLength={maxLength} />
    </View>
  );

  return (
    <View>
      <PageHead eyebrow="Recruit Reference & Practice" title="Field sheets & forms" desc="EPO, ECO, TDO, MSR (Medical Status Report), and other agency forms. Attached files are stored offline on this device." />
      {adminUnlocked ? <ActingAsBar state={state} /> : null}
      {adminUnlocked && !commander ? <ViewOnlyNotice state={state} tab="sheets" /> : null}
      <View style={[st.row, { gap: 8, marginBottom: 14 }]}>
        {all.map((s) => (
          <Pressable key={s.id} accessibilityRole="tab" accessibilityState={{ selected: s.id === active.id }} onPress={() => setSelected(s.id)}
            style={{ paddingHorizontal: 13, paddingVertical: 9, borderRadius: 999, borderWidth: 1, borderColor: s.id === active.id ? C.navy : C.lineStrong, backgroundColor: s.id === active.id ? C.navy : "#fff" }}>
            <Text style={{ color: s.id === active.id ? "#fff" : C.navy, fontWeight: "600" }}>{s.label}</Text>
          </Pressable>
        ))}
        {commander ? <Button small kind="gold" title="+ Add Sheet Tab" onPress={() => { setInitialFiles([]); setDraft({ tabName: "", title: "", subtitle: "", body: "", url: "" }); }} /> : null}
      </View>
      {primaryUpload ? <>      <Card>
        <Text style={st.h2}>Uploaded Sheets — {active.label}</Text>
        {commander ? <Button title="Upload Sheet (PDF / Image)" onPress={() => setFileDraft({ sheetId: active.id, label: "" })} style={{ alignSelf: "flex-start", marginBottom: 12 }} /> : null}
        {!attached.length ? <Text style={st.muted}>No agency forms have been uploaded to this sheet yet.</Text> : null}
        {attached.map((f) => (
          <View key={f.id} style={{ borderTopWidth: 1, borderTopColor: C.line, paddingVertical: 12 }}>
            <Text style={st.h3}>{f.label || f.name}</Text>
            <Text style={st.muted}>{(f.label ? f.name + " · " : "") + Math.max(1, Math.round(f.size / 1024)) + " KB · " + new Date(f.uploadedAt).toLocaleDateString("en-US")}</Text>
            {f.type.indexOf("image/") === 0 ? <Image source={{ uri: fieldSheetUri(f) }} accessibilityLabel={f.label || f.name} resizeMode="contain" style={{ width: "100%", height: 240, marginTop: 8 }} /> : null}
            <View style={[st.row, { gap: 8, marginTop: 10 }]}>
              <Button small title="Open / Print" onPress={() => { void openFile(f); }} />
              <Button small kind="secondary" title="Save / Share" onPress={() => { void openFile(f); }} />
              {commander ? <Button small kind="secondary" title="Replace" onPress={() => setFileDraft({ sheetId: active.id, replace: f, label: f.label || "" })} /> : null}
              {commander ? <Button small kind="danger" title="Delete" onPress={() => confirm("Delete file", 'Delete "' + (f.label || f.name) + '"?', () => {
                update((p) => updateFieldSheets(p, (d) => ({ ...d, sheetFiles: d.sheetFiles.filter((x) => x.id !== f.id) })));
                void removeFieldSheetFiles([f]);
              })} /> : null}
            </View>
          </View>
        ))}
      </Card>
</> : null}
      {primaryUpload ? (
        <View>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: referenceOpen }} onPress={() => setReferenceOpen(v => !v)}
            style={{ paddingVertical: 12, paddingHorizontal: 14, marginBottom: 10, borderWidth: 1, borderColor: C.line, borderRadius: 8 }}>
            <Text style={st.muted}>{referenceOpen ? "▾" : "▸"} Reference Notes (Built-In Placeholder)</Text>
          </Pressable>
          {referenceOpen ? <>
      <Card>
        <Text style={st.h2}>{active.title}</Text>
        <Text style={st.muted}>{active.subtitle}</Text>
        {active.body.split(/\n/).filter((l) => l.trim()).map((l, i) => <Text key={i} style={[st.body, { marginTop: 6 }]}>{l}</Text>)}
        {active.url && /^https?:\/\//i.test(active.url) ? <Button small kind="secondary" title="Open linked document" onPress={() => { void Linking.openURL(active.url); }} style={{ marginTop: 10, alignSelf: "flex-start" }} /> : null}
        {commander && active.custom ? (
          <View style={[st.row, { gap: 8, marginTop: 12 }]}>
            <Button small kind="secondary" title="Edit Sheet Tab" onPress={() => {
              const c = data.customSheets.find((s) => s.id === active.id);
              if (c) { setInitialFiles([]); setDraft({ id: c.id, tabName: c.tabName || c.title.slice(0, 40), title: c.title, subtitle: c.subtitle || "", body: c.body || "", url: c.url || "" }); }
            }} />
            <Button small kind="danger" title="Delete Sheet Tab" onPress={() => confirm("Delete Sheet Tab", 'Delete "' + active.label + '" and all attached files?', () => {
              const id = active.id;
              update((p) => updateFieldSheets(p, (d) => ({ customSheets: d.customSheets.filter((s) => s.id !== id), sheetFiles: d.sheetFiles.filter((f) => f.sheetId !== id) })));
              void removeFieldSheetFiles(attached); setSelected("epo");
            })} />
          </View>
        ) : null}
        {!adminUnlocked ? <Button small kind="secondary" title="Enter Admin Mode" onPress={onAdmin} style={{ marginTop: 12, alignSelf: "flex-start" }} /> : null}
      </Card>
      {active.id === "msr" ? <MedicalStatusReport /> : null}
          </> : null}
        </View>
      ) : <>
      <Card>
        <Text style={st.h2}>{active.title}</Text>
        <Text style={st.muted}>{active.subtitle}</Text>
        {active.body.split(/\n/).filter((l) => l.trim()).map((l, i) => <Text key={i} style={[st.body, { marginTop: 6 }]}>{l}</Text>)}
        {active.url && /^https?:\/\//i.test(active.url) ? <Button small kind="secondary" title="Open linked document" onPress={() => { void Linking.openURL(active.url); }} style={{ marginTop: 10, alignSelf: "flex-start" }} /> : null}
        {commander && active.custom ? (
          <View style={[st.row, { gap: 8, marginTop: 12 }]}>
            <Button small kind="secondary" title="Edit Sheet Tab" onPress={() => {
              const c = data.customSheets.find((s) => s.id === active.id);
              if (c) { setInitialFiles([]); setDraft({ id: c.id, tabName: c.tabName || c.title.slice(0, 40), title: c.title, subtitle: c.subtitle || "", body: c.body || "", url: c.url || "" }); }
            }} />
            <Button small kind="danger" title="Delete Sheet Tab" onPress={() => confirm("Delete Sheet Tab", 'Delete "' + active.label + '" and all attached files?', () => {
              const id = active.id;
              update((p) => updateFieldSheets(p, (d) => ({ customSheets: d.customSheets.filter((s) => s.id !== id), sheetFiles: d.sheetFiles.filter((f) => f.sheetId !== id) })));
              void removeFieldSheetFiles(attached); setSelected("epo");
            })} />
          </View>
        ) : null}
        {!adminUnlocked ? <Button small kind="secondary" title="Enter Admin Mode" onPress={onAdmin} style={{ marginTop: 12, alignSelf: "flex-start" }} /> : null}
      </Card>
      <Card>
        <Text style={st.h2}>Uploaded Sheets — {active.label}</Text>
        {commander ? <Button title="Upload Sheet (PDF / Image)" onPress={() => setFileDraft({ sheetId: active.id, label: "" })} style={{ alignSelf: "flex-start", marginBottom: 12 }} /> : null}
        {!attached.length ? <Text style={st.muted}>No agency forms have been uploaded to this sheet yet.</Text> : null}
        {attached.map((f) => (
          <View key={f.id} style={{ borderTopWidth: 1, borderTopColor: C.line, paddingVertical: 12 }}>
            <Text style={st.h3}>{f.label || f.name}</Text>
            <Text style={st.muted}>{(f.label ? f.name + " · " : "") + Math.max(1, Math.round(f.size / 1024)) + " KB · " + new Date(f.uploadedAt).toLocaleDateString("en-US")}</Text>
            {f.type.indexOf("image/") === 0 ? <Image source={{ uri: fieldSheetUri(f) }} accessibilityLabel={f.label || f.name} resizeMode="contain" style={{ width: "100%", height: 240, marginTop: 8 }} /> : null}
            <View style={[st.row, { gap: 8, marginTop: 10 }]}>
              <Button small title="Open / Print" onPress={() => { void openFile(f); }} />
              <Button small kind="secondary" title="Save / Share" onPress={() => { void openFile(f); }} />
              {commander ? <Button small kind="secondary" title="Replace" onPress={() => setFileDraft({ sheetId: active.id, replace: f, label: f.label || "" })} /> : null}
              {commander ? <Button small kind="danger" title="Delete" onPress={() => confirm("Delete file", 'Delete "' + (f.label || f.name) + '"?', () => {
                update((p) => updateFieldSheets(p, (d) => ({ ...d, sheetFiles: d.sheetFiles.filter((x) => x.id !== f.id) })));
                void removeFieldSheetFiles([f]);
              })} /> : null}
            </View>
          </View>
        ))}
      </Card>
      {active.id === "msr" ? <MedicalStatusReport /> : null}
      </>}


      <Modal visible={!!draft} transparent animationType="slide" onRequestClose={closeDraft}>
        <View style={{ flex: 1, justifyContent: "center", backgroundColor: "rgba(15,23,42,0.55)", padding: 18 }}>
          <ScrollView style={{ flexGrow: 0, backgroundColor: "#fff", borderRadius: 12 }} contentContainerStyle={{ padding: 18 }} keyboardShouldPersistTaps="handled">
            {draft ? <>
              <Text style={st.h2}>{all.some((s) => s.id === draft.id) ? "Edit Sheet Tab" : "Add Sheet Tab"}</Text>
              {input("Tab Name", draft.tabName, (v) => setDraft({ ...draft, tabName: v }), false, 40)}
              {input("Full Sheet Title", draft.title, (v) => setDraft({ ...draft, title: v }), false, 160)}
              {input("Subtitle", draft.subtitle, (v) => setDraft({ ...draft, subtitle: v }))}
              {input("Quick Reference / Checklist Items (optional)", draft.body, (v) => setDraft({ ...draft, body: v }), true, 8000)}
              {input("Link to document (optional)", draft.url, (v) => setDraft({ ...draft, url: v }), false, 2000)}
              <Button kind="secondary" title="Upload Sheet (PDF / Image)" disabled={busy} onPress={() => { void chooseInitial(); }} style={{ marginTop: 14 }} />
              {initialFiles.map((f) => <Text key={f.id} style={st.muted}>{f.name}</Text>)}
              <View style={[st.row, { gap: 8, marginTop: 16 }]}>
                <Button kind="secondary" title="Cancel" disabled={busy} onPress={closeDraft} />
                <Button title="Save Sheet Tab" disabled={busy} onPress={saveDraft} />
              </View>
            </> : null}
          </ScrollView>
        </View>
      </Modal>
      <Modal visible={!!fileDraft} transparent animationType="fade" onRequestClose={() => { if (!busy) setFileDraft(null); }}>
        <View style={{ flex: 1, justifyContent: "center", backgroundColor: "rgba(15,23,42,0.55)", padding: 18 }}>
          <View style={{ backgroundColor: "#fff", borderRadius: 12, padding: 18 }}>
            {fileDraft ? <>
              <Text style={st.h2}>{fileDraft.replace ? "Replace uploaded sheet" : "Upload Sheet (PDF / Image)"}</Text>
              <Text style={st.muted}>PDF, image, or Word document; up to 25 MB per file.</Text>
              {input("Label / note (optional)", fileDraft.label, (v) => setFileDraft({ ...fileDraft, label: v }), false, 300)}
              <View style={[st.row, { gap: 8, marginTop: 16 }]}>
                <Button kind="secondary" title="Cancel" disabled={busy} onPress={() => setFileDraft(null)} />
                <Button title={busy ? "Saving…" : "Choose file"} disabled={busy} onPress={() => { void upload(); }} />
              </View>
            </> : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}
