import React, { useEffect, useRef, useState } from "react";
import { Alert, Linking, Pressable, Text, TextInput, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { MSR } from "./content";
import { Button, C, Card, st } from "./ui";
import { Asset } from "expo-asset";

const KEY = "fccja-msr-medical-status-v1";
type Values = Record<string, string>;

function ascii(s: string): string {
  return s.replace(/[–—]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
    .replace(/[^\x20-\x7e\n]/g, "?");
}
function pdfEscape(s: string): string {
  return ascii(s).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function createPdf(values: Values): string {
  // Generate a single-page, two-column Letter PDF without additional native dependencies.
  const rows: { left: string; right?: string; heading?: boolean; title?: boolean }[] = [];
  for (const section of MSR.sections) {
    rows.push({ left: section.title, heading: true });
    let pair: string[] = [];
    const flush = () => {
      for (let i = 0; i < pair.length; i += 2) rows.push({ left: pair[i], right: pair[i + 1] });
      pair = [];
    };
    for (const f of section.fields) {
      const v = values[f.key] || "";
      const text = f.label + ": " + (v || "______ ");
      if (f.wide || f.type === "textarea") {
        flush();
        rows.push({ left: text });
      } else pair.push(text);
    }
    flush();
  }
  rows.push({ left: "Attending Physician Signature: __________________________", right: "Date: __________________" });
  rows.push({ left: "Send Original to: Risk Management" });

  const wrap = (text: string, max: number): string[] => {
    const out: string[] = [];
    for (const paragraph of ascii(text).split(/\n/)) {
      let line = "";
      for (const word of paragraph.split(/\s+/)) {
        let w = word;
        while (w.length > max) {
          if (line) { out.push(line); line = ""; }
          out.push(w.slice(0, max)); w = w.slice(max);
        }
        if (!line) line = w;
        else if (line.length + 1 + w.length <= max) line += " " + w;
        else { out.push(line); line = w; }
      }
      out.push(line);
    }
    return out;
  };
  const lines: { left: string; right: string; heading: boolean }[] = [];
  for (const r of rows) {
    const a = wrap(r.left, r.right !== undefined ? 54 : 112);
    const b = r.right ? wrap(r.right, 54) : [];
    for (let i = 0; i < Math.max(a.length, b.length); i++) lines.push({ left: a[i] || "", right: b[i] || "", heading: !!r.heading });
  }
  const step = Math.min(12, 680 / Math.max(1, lines.length));
  const size = Math.min(8, step * 0.82);
  const commands: string[] = [];
  const draw = (text: string, x: number, y: number, font: number, bold = false) => {
    commands.push("BT /" + (bold ? "F2" : "F1") + " " + font.toFixed(2) + " Tf " + x.toFixed(2) + " " + y.toFixed(2) + " Td (" + pdfEscape(text) + ") Tj ET");
  };
  draw("FAIRFAX COUNTY GOVERNMENT", 190, 758, 15, true);
  draw("MEDICAL STATUS REPORT (MSR)", 177, 739, 15, true);
  draw("Give to physician prior to treatment. Return completed form to your supervisor within 48 hours of treatment.", 30, 718, 9, true);
  lines.forEach((l, i) => {
    const y = 696 - i * step;
    draw(l.left, 30, y, size, l.heading);
    if (l.right) draw(l.right, 314, y, size);
  });
  draw("Based on Fairfax County MSR (Revised 1/14) and FCSO SOP 051 / 051a.", 30, 12, 7);
  const stream = commands.join(String.fromCharCode(10));
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 3 0 R /Kids >>",
  ];
  objects[2] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>";
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
  objects.push("<< /Length " + stream.length + " >>" + String.fromCharCode(10) + "stream" + String.fromCharCode(10) + stream + String.fromCharCode(10) + "endstream");
  const nl = String.fromCharCode(10);
  let pdf = "%PDF-1.4" + nl;
  const offsets: number[] = [];
  objects.forEach((o, i) => {
    offsets.push(pdf.length);
    pdf += (i + 1) + " 0 obj" + nl + o + nl + "endobj" + nl;
  });
  const xref = pdf.length;
  pdf += "xref" + nl + "0 " + (objects.length + 1) + nl + "0000000000 65535 f " + nl;
  offsets.forEach((o) => { pdf += String(o).padStart(10, "0") + " 00000 n " + nl; });
  pdf += "trailer" + nl + "<< /Size " + (objects.length + 1) + " /Root 1 0 R >>" + nl + "startxref" + nl + xref + nl + "%%EOF" + nl;
  return pdf;
}

export function MedicalStatusReport() {
  const [values, setValues] = useState<Values>({});
  const current = useRef<Values>({});
  const queue = useRef<Promise<void>>(Promise.resolve());
  const [loaded, setLoaded] = useState(false);
  const [guide, setGuide] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        const parsed: unknown = raw ? JSON.parse(raw) : {};
        const next: Values = {};
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          for (const [k, v] of Object.entries(parsed)) if (typeof v === "string") next[k] = v;
        }
        if (alive) { current.current = next; setValues(next); }
      } catch {
        if (alive) Alert.alert("Medical Status Report", "Could not load the saved form on this device.");
      } finally { if (alive) setLoaded(true); }
    })();
    return () => { alive = false; };
  }, []);

  const enqueue = (task: () => Promise<void>) => {
    queue.current = queue.current.then(task).catch(() => {
      Alert.alert("Medical Status Report", "Could not save this change on the device.");
    });
  };
  const set = (key: string, value: string) => {
    const next = { ...current.current, [key]: value };
    current.current = next;
    setValues(next);
    enqueue(() => AsyncStorage.setItem(KEY, JSON.stringify(next)));
  };
  const clear = () => Alert.alert("Clear Form", "Clear all Medical Status Report entries on this device? Attached files will remain.", [
    { text: "Cancel", style: "cancel" },
    { text: "Clear Form", style: "destructive", onPress: () => {
      current.current = {}; setValues({});
      enqueue(async () => {
        await AsyncStorage.removeItem(KEY);
        const uri = (FileSystem.cacheDirectory ?? "") + "Fairfax_County_Medical_Status_Report.pdf";
        await FileSystem.deleteAsync(uri, { idempotent: true });
      });
    } },
  ]);
  const print = async () => {
    try {
      if (!(await Sharing.isAvailableAsync())) throw new Error("Sharing is not available on this device.");
      const uri = (FileSystem.cacheDirectory ?? "") + "Fairfax_County_Medical_Status_Report.pdf";
      await FileSystem.writeAsStringAsync(uri, createPdf(current.current));
      await Sharing.shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: "Print / Save MSR PDF" });
    } catch (e) {
      Alert.alert("Medical Status Report", e instanceof Error ? e.message : "Could not create the PDF.");
    }
  };

  const openOriginal = async () => {
    try {
      const asset = Asset.fromModule(require("../assets/Fairfax_County_Medical_Status_Report.pdf"));
      await asset.downloadAsync();
      const src = asset.localUri ?? asset.uri;
      const dest = (FileSystem.cacheDirectory ?? "") + "Fairfax_County_MSR_Blank.pdf";
      await FileSystem.copyAsync({ from: src, to: dest });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(dest, { mimeType: "application/pdf", dialogTitle: "Blank County Medical Status Report", UTI: "com.adobe.pdf" });
      else await Linking.openURL(dest);
    } catch {
      Linking.openURL("https://clayfolks.github.io/fairfax-cja-academy-prep/handbook/Fairfax_County_Medical_Status_Report.pdf").catch(() => Alert.alert("Medical Status Report", "The blank PDF could not be opened on this device."));
    }
  };

  return (
    <View>
      <Card>
        <Text style={st.h2}>Policy &amp; Filing Guide</Text>
        <Text style={st.body}>Give to physician prior to treatment. Return completed form to your supervisor within 48 hours of treatment.</Text>
        <Button small kind="secondary" title={guide ? "Hide Filing Guide" : "Show Filing Guide"} onPress={() => setGuide(!guide)} style={{ alignSelf: "flex-start", marginVertical: 10 }} />
        {guide ? MSR.policy.map((p, i) => <Text key={i} style={[st.body, { marginBottom: 8 }]}>{(i + 1) + ". " + p}</Text>) : null}
        <View style={[st.row, { gap: 8 }]}>
          <Button small kind="secondary" title="FCSO SOP 051" onPress={() => { void Linking.openURL(MSR.sop51); }} />
          <Button small kind="secondary" title="FCSO SOP 051a" onPress={() => { void Linking.openURL(MSR.sop51a); }} />
        </View>
        <Text style={[st.muted, { marginTop: 12 }]}>{MSR.source}</Text>
        <Text style={[st.muted, { marginTop: 8 }]}>Entries are saved automatically on this device only. Medical entries are not included in shared update bundles.</Text>
      </Card>
      {!loaded ? <Text style={st.muted}>Loading Medical Status Report…</Text> : <>
        {MSR.sections.map((section, index) => (
          <Card key={section.title}>
            <Text style={st.h3}>{section.title}</Text>
            {index === 2 ? <Text style={[st.muted, { marginTop: 6 }]}>{MSR.rec}</Text> : null}
            {section.fields.map((f) => (
              <View key={f.key}>
                <Text style={st.label}>{f.label}</Text>
                {f.type === "select" || f.type === "radio" || f.type === "check" ? (
                  <View style={[st.row, { gap: 6 }]}>
                    {(f.type === "check" ? ["Yes"] : f.options).map((o) => {
                      const on = values[f.key] === o;
                      return (
                        <Pressable key={o} accessibilityRole={f.type === "check" ? "checkbox" : "radio"} accessibilityLabel={f.label + ": " + o}
                          accessibilityState={{ checked: on }} onPress={() => set(f.key, on ? "" : o)}
                          style={{ paddingHorizontal: 11, paddingVertical: 9, borderRadius: 7, borderWidth: 1, borderColor: on ? C.navy : C.lineStrong, backgroundColor: on ? C.navy : "#fff" }}>
                          <Text style={{ color: on ? "#fff" : C.navy }}>{o}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ) : (
                  <TextInput accessibilityLabel={f.label} value={values[f.key] || ""} onChangeText={(v) => set(f.key, v)}
                    multiline={f.type === "textarea"} maxLength={f.type === "textarea" ? 300 : 120}
                    keyboardType={f.type === "number" ? "numeric" : f.type === "tel" ? "phone-pad" : "default"}
                    placeholder={f.placeholder || (f.type === "date" ? "MM/DD/YYYY" : f.type === "datetime-local" ? "MM/DD/YYYY and time" : f.type === "time" ? "e.g., 10:00 AM" : "")}
                    style={[st.input, f.type === "textarea" ? { minHeight: 72, textAlignVertical: "top" } : null]} />
                )}
              </View>
            ))}
            {index === 5 ? <Text style={[st.muted, { marginTop: 14 }]}>The attending physician signs and dates the printed report. Send the original to Risk Management.</Text> : null}
          </Card>
        ))}
        <View style={[st.row, { gap: 8, marginBottom: 14 }]}>
          <Button kind="gold" title="Print / Save MSR PDF" onPress={() => { void print(); }} />
          <Button kind="secondary" title="Clear Form" onPress={clear} />
        </View>
      </>}
    </View>
  );
}
