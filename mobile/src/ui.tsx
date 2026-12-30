import React from "react";
import { Linking, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import type { Citation } from "./content";

export const C = {
  navy: "#0f172a", navy2: "#172540", slate: "#334155", muted: "#52607a", line: "#d9dee8", lineStrong: "#c3cbd9",
  bg: "#f4f6f9", card: "#ffffff", gold: "#c9a24a", gold2: "#e2c478", goldInk: "#7a5b12", goldSoft: "#f8f1de",
  ok: "#166534", okSoft: "#e7f4ec", bad: "#991b1b", badSoft: "#fbeaea",
};

export function Button({ title, onPress, kind = "primary", small, disabled, style }: { title: string; onPress: () => void; kind?: "primary" | "secondary" | "gold" | "danger"; small?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const bg = kind === "primary" ? C.navy : kind === "gold" ? C.gold : "#fff";
  const border = kind === "primary" ? C.navy : kind === "gold" ? C.gold : kind === "danger" ? "#e4b4b4" : C.lineStrong;
  const color = kind === "primary" ? "#fff" : kind === "gold" ? "#1a1405" : kind === "danger" ? C.bad : C.navy;
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({ pressed }) => [st.btn, { backgroundColor: bg, borderColor: border, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 }, small && st.btnSmall, style]}>
      <Text style={[st.btnText, { color }, small && { fontSize: 13 }]}>{title}</Text>
    </Pressable>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[st.card, style]}>{children}</View>;
}

export function Chip({ label, tone = "default" }: { label: string; tone?: "default" | "ok" | "bad" | "gold" }) {
  const bg = tone === "ok" ? C.okSoft : tone === "bad" ? C.badSoft : tone === "gold" ? C.goldSoft : "#eef2f7";
  const color = tone === "ok" ? C.ok : tone === "bad" ? C.bad : tone === "gold" ? C.goldInk : C.slate;
  return <View style={[st.chip, { backgroundColor: bg }]}><Text style={[st.chipText, { color }]}>{label}</Text></View>;
}

export function Progress({ value, style }: { value: number; style?: StyleProp<ViewStyle> }) {
  const w = Math.max(0, Math.min(100, value));
  return <View style={[st.progress, style]}><View style={[st.progressFill, { width: w + "%" } as ViewStyle]} /></View>;
}

export function PageHead({ eyebrow, title, desc }: { eyebrow: string; title: string; desc?: string }) {
  return (
    <View style={st.pageHead}>
      <Text style={st.eyebrow}>{eyebrow.toUpperCase()}</Text>
      <Text style={st.h1}>{title}</Text>
      {desc ? <Text style={st.desc}>{desc}</Text> : null}
    </View>
  );
}

export function CitationLine({ citation }: { citation?: Citation }) {
  if (!citation) return null;
  const open = (href?: string) => { if (href) Linking.openURL(href).catch(() => {}); };
  return (
    <View style={st.citeRow}>
      <Text style={[st.cite, citation.href ? st.citeLink : null]} onPress={() => open(citation.href)}>{citation.label}</Text>
      {(citation.also ?? []).map((a) => <Text key={a.href} style={[st.cite, st.citeLink]} onPress={() => open(a.href)}> · {a.label}</Text>)}
      {citation.needsVerification ? <Text style={st.verify}>Verify current text</Text> : null}
    </View>
  );
}

export function Stat({ value, label }: { value: string; label: string }) {
  return <View style={st.stat}><Text style={st.statValue}>{value}</Text><Text style={st.statLabel}>{label}</Text></View>;
}

export const st = StyleSheet.create({
  btn: { borderWidth: 1, borderRadius: 7, paddingVertical: 10, paddingHorizontal: 14, minHeight: 42, alignItems: "center", justifyContent: "center" },
  btnSmall: { paddingVertical: 6, paddingHorizontal: 10, minHeight: 34 },
  btnText: { fontWeight: "600", fontSize: 15 },
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 16, marginBottom: 14 },
  chip: { borderRadius: 999, paddingHorizontal: 9, paddingVertical: 2, marginRight: 6, marginTop: 4 },
  chipText: { fontSize: 12, fontWeight: "700" },
  progress: { height: 8, backgroundColor: "#e6eaf1", borderRadius: 999, overflow: "hidden" },
  progressFill: { height: 8, backgroundColor: C.gold },
  pageHead: { marginBottom: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: C.line },
  eyebrow: { color: C.goldInk, fontWeight: "700", letterSpacing: 1.2, fontSize: 11, marginBottom: 4 },
  h1: { fontSize: 24, fontWeight: "700", color: C.navy },
  h2: { fontSize: 18, fontWeight: "700", color: C.navy, marginBottom: 8 },
  h3: { fontSize: 16, fontWeight: "700", color: C.navy },
  desc: { color: C.muted, marginTop: 6, lineHeight: 21 },
  citeRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", marginTop: 6 },
  cite: { fontSize: 13, color: C.slate },
  citeLink: { color: "#1d4e89", fontWeight: "600" },
  verify: { fontSize: 11, color: C.goldInk, backgroundColor: C.goldSoft, borderRadius: 4, paddingHorizontal: 5, marginLeft: 6, fontWeight: "700", overflow: "hidden" },
  stat: { flexBasis: "47%", flexGrow: 1, backgroundColor: "#fff", borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 12, margin: 4 },
  statValue: { fontSize: 22, fontWeight: "700", color: C.navy },
  statLabel: { color: C.muted, fontSize: 12, marginTop: 2 },
  row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center" },
  input: { borderWidth: 1, borderColor: C.lineStrong, borderRadius: 7, paddingHorizontal: 11, paddingVertical: 9, backgroundColor: "#fff", minHeight: 42, fontSize: 15, color: C.navy },
  label: { fontWeight: "600", color: C.slate, marginBottom: 5, marginTop: 10, fontSize: 14 },
  muted: { color: C.muted },
  body: { color: "#1e293b", lineHeight: 22, fontSize: 15 },
});
