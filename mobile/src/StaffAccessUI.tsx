import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { directoryData, type AppState } from "./store";
import { accessSummary, actingInfo, setActingStaff, useActingStaff, viewOnlyNotice, type TabKey } from "./staff-access";
import { C, st } from "./ui";

export function ViewOnlyNotice({ state, tab }: { state: AppState; tab: TabKey | "full" }) {
  useActingStaff();
  return <View accessibilityRole="text" style={{ flexDirection: "row", gap: 8, backgroundColor: "#f1f5f9", borderWidth: 1, borderColor: "#cbd5e1", borderLeftWidth: 4, borderLeftColor: "#64748b", borderRadius: 8, padding: 10, marginBottom: 14 }}>
    <Text style={{ color: "#334155", flex: 1 }}>🔒 {viewOnlyNotice(state, tab)}</Text>
  </View>;
}

export function ActingAsBar({ state }: { state: AppState }) {
  const acting = useActingStaff();
  const [open, setOpen] = useState(false);
  const info = actingInfo(state);
  const options = [{ id: "", label: "Full Admin (All Tabs)" }].concat(directoryData(state).map((d) => ({ id: d.id, label: d.name + (d.rank ? " — " + d.rank : "") })));
  return <View style={{ backgroundColor: "#fff8e6", borderWidth: 1, borderColor: C.gold, borderRadius: 10, padding: 10, marginBottom: 14 }}>
    <Text style={{ fontWeight: "700", color: C.navy, marginBottom: 6 }}>Admin Mode · Acting as</Text>
    <Pressable accessibilityRole="button" accessibilityLabel="Acting as staff member" onPress={() => setOpen((o) => !o)} style={{ backgroundColor: "#fff", borderWidth: 1, borderColor: C.lineStrong, borderRadius: 8, padding: 10 }}>
      <Text style={{ color: C.navy }}>{info.id ? info.name : "Full Admin (All Tabs)"} {open ? "▲" : "▼"}</Text>
    </Pressable>
    {open ? <View style={{ marginTop: 6, borderWidth: 1, borderColor: C.line, borderRadius: 8, backgroundColor: "#fff" }}>
      {options.map((o) => <Pressable key={o.id || "full"} accessibilityRole="button" onPress={() => { setActingStaff(o.id); setOpen(false); }} style={{ padding: 10, borderBottomWidth: 1, borderBottomColor: "#eef2f7", backgroundColor: (acting || "") === o.id ? "#f8f1de" : "#fff" }}>
        <Text style={{ color: C.navy, fontWeight: (acting || "") === o.id ? "700" : "400" }}>{o.label}</Text>
      </Pressable>)}
    </View> : null}
    <Text style={[st.muted, { fontSize: 12, marginTop: 6 }]}>Tab access: {accessSummary(state)}</Text>
  </View>;
}
