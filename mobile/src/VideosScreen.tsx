import React, { useEffect, useMemo, useState } from "react";
import { Linking, Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { VideoView, useVideoPlayer } from "expo-video";
import manifest from "../../shared/videos-manifest.json";
import { videoAssets } from "./video-assets";
import { Button, C, Card, Chip, PageHead, Progress, st } from "./ui";

export type AcademyVideo = (typeof manifest.videos)[number];
const videos: AcademyVideo[] = manifest.videos;
const KEY = "fccja-academy-prep.videos.watched.v1";
const WEB_BASE = "https://clayfolks.github.io/fairfax-cja-academy-prep/";
type Category = "all" | "legal" | "class" | "extra";
const GROUPS: { key: Exclude<Category, "all">; title: string }[] = [
  { key: "legal", title: "Legal Units" },
  { key: "class", title: "Class Courses" },
  { key: "extra", title: "Exams & Practicals" },
];

export const videoCount = videos.length;

function videoLabel(v: AcademyVideo): string {
  if (v.category === "legal") return "Legal Unit " + v.number;
  if (v.category === "class") return "Class " + v.number;
  return v.categoryLabel;
}

function videoSubtitle(v: AcademyVideo): string {
  return "subtitle" in v && typeof v.subtitle === "string" ? v.subtitle : "";
}

function videoTitle(v: AcademyVideo): string {
  return v.category === "class" ? videoLabel(v) + ": " + v.title : v.title;
}

function Player({ video, onEnded }: { video: AcademyVideo; onEnded: () => void }) {
  const { width, height } = useWindowDimensions();
  const bundled = videoAssets[video.id];
  const source = bundled ?? WEB_BASE + video.file;
  const player = useVideoPlayer(source);
  const [error, setError] = useState("");
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const ended = player.addListener("playToEnd", onEnded);
    const status = player.addListener("statusChange", (e) => {
      if (e.status === "error") setError(e.error?.message || "This video could not be played.");
    });
    const changed = player.addListener("playingChange", (e) => setPlaying(e.isPlaying));
    return () => {
      ended.remove();
      status.remove();
      changed.remove();
    };
    // The parent mounts a separate player for each selected video.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player]);

  const ratio = video.width / video.height;
  const available = Math.max(200, width - 64);
  const maxHeight = Math.max(240, height * 0.55);
  const viewHeight = Math.min(maxHeight, available / ratio);

  return (
    <View>
      <View style={s.stage}>
        <VideoView player={player} nativeControls contentFit="contain" allowsFullscreen style={{ width: "100%", height: viewHeight }} />
      </View>
      <View style={{ marginTop: 10, flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        <Button small title={playing ? "Pause" : "Play video"} onPress={() => { if (playing) player.pause(); else player.play(); }} />
        <Button small kind="secondary" title="Open on web" onPress={() => {
          player.pause();
          Linking.openURL(WEB_BASE + video.file).catch(() => setError("Could not open the web video."));
        }} />
      </View>
      <Text style={[st.muted, { fontSize: 12, marginTop: 6 }]}>{bundled ? "Included for offline playback." : "Streaming from the academy web app."}</Text>
      {error ? <Text style={{ color: C.bad, marginTop: 6 }}>{error}</Text> : null}
    </View>
  );
}

export function VideosScreen({ onSelect }: { onSelect?: () => void }) {
  const [category, setCategory] = useState<Category>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [watched, setWatched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((raw) => {
      if (!raw) return;
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) setWatched(parsed as Record<string, boolean>);
    }).catch(() => {});
  }, []);

  const mark = (id: string, value: boolean) => {
    setWatched((prev) => {
      const next = { ...prev };
      if (value) next[id] = true; else delete next[id];
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  const filtered = useMemo(() => {
    const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return videos.filter((v) => {
      if (category !== "all" && v.category !== category) return false;
      const text = [v.title, videoSubtitle(v), videoLabel(v), v.categoryLabel, v.id].join(" ").toLowerCase();
      return terms.every((term) => text.includes(term));
    });
  }, [category, query]);

  const current = videos.find((v) => v.id === selected) ?? null;
  const sequence = filtered.some((v) => v.id === selected) ? filtered : videos;
  const index = sequence.findIndex((v) => v.id === selected);
  const watchedCount = videos.filter((v) => watched[v.id]).length;

  const open = (id: string) => { setSelected(id); onSelect?.(); };
  const filters: { key: Category; title: string }[] = [{ key: "all", title: "All" }, ...GROUPS];

  return (
    <View>
      <PageHead eyebrow="Academy Prep" title="Videos Library" desc="Legal unit reviews, class courses, exam reviews, and practical demonstrations." />
      {current ? (
        <Card style={{ borderTopWidth: 3, borderTopColor: C.gold }}>
          <Player key={current.id} video={current} onEnded={() => mark(current.id, true)} />
          <View style={s.badges}>
            <Chip label={videoLabel(current)} tone="gold" />
            <Chip label={current.durationLabel} />
            <Chip label={current.sizeLabel} />
          </View>
          <Text style={[st.h2, { marginTop: 8 }]}>{videoTitle(current)}</Text>
          {videoSubtitle(current) ? <Text style={st.muted}>{videoSubtitle(current)}</Text> : null}
          <View style={s.controls}>
            <Button small kind="secondary" title="← Previous Video" disabled={index <= 0} onPress={() => open(sequence[index - 1].id)} />
            <Button small kind="secondary" title="Next Video →" disabled={index < 0 || index >= sequence.length - 1} onPress={() => open(sequence[index + 1].id)} />
            <Button small kind="gold" title={watched[current.id] ? "✓ Watched — mark unwatched" : "Mark as watched"} onPress={() => mark(current.id, !watched[current.id])} />
            <Button small kind="secondary" title="Close player" onPress={() => setSelected(null)} />
          </View>
        </Card>
      ) : null}

      <Card>
        <TextInput
          accessibilityLabel="Search videos"
          value={query}
          onChangeText={setQuery}
          placeholder="Search by title, legal unit, or class…"
          placeholderTextColor={C.muted}
          style={s.search}
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
        <View style={s.filters}>
          {filters.map((f) => {
            const active = category === f.key;
            const count = f.key === "all" ? videos.length : videos.filter((v) => v.category === f.key).length;
            return (
              <Pressable key={f.key} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => setCategory(f.key)} style={[s.filter, active && s.filterActive]}>
                <Text style={[s.filterText, active && { color: "#fff" }]}>{f.title} ({count})</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={[st.muted, { marginBottom: 8 }]}>{watchedCount} of {videos.length} watched · {filtered.length} shown</Text>
        <Progress value={videos.length ? watchedCount / videos.length * 100 : 0} />
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <Text style={st.h3}>No videos found</Text>
          <Text style={[st.muted, { marginVertical: 8 }]}>Try another search or category.</Text>
          <Button small kind="secondary" title="Clear filters" onPress={() => { setQuery(""); setCategory("all"); }} />
        </Card>
      ) : null}

      {GROUPS.map((g) => {
        const items = filtered.filter((v) => v.category === g.key);
        if (!items.length) return null;
        return (
          <View key={g.key} style={{ marginBottom: 12 }}>
            <Text style={[st.h2, { marginTop: 4 }]}>{g.title} ({items.length})</Text>
            {items.map((v) => {
              const active = v.id === selected;
              return (
                <View key={v.id} style={[s.item, active && s.itemActive]}>
                  <Pressable accessibilityRole="button" accessibilityLabel={"Play " + v.title} onPress={() => open(v.id)} style={s.itemMain}>
                    <View style={s.thumb}><Text style={s.thumbText}>{v.category === "extra" ? "▶" : String(v.number).padStart(2, "0")}</Text></View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.category}>{videoLabel(v)}</Text>
                      <Text style={st.h3}>{videoTitle(v)}</Text>
                      {videoSubtitle(v) ? <Text style={[st.muted, { fontSize: 12 }]}>{videoSubtitle(v)}</Text> : null}
                      <View style={s.badges}>
                        <Chip label={v.durationLabel} />
                        <Chip label={v.sizeLabel} />
                        {active ? <Chip label="Selected" tone="gold" /> : null}
                      </View>
                    </View>
                  </Pressable>
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: !!watched[v.id] }}
                    accessibilityLabel={(watched[v.id] ? "Mark as unwatched: " : "Mark as watched: ") + v.title}
                    onPress={() => mark(v.id, !watched[v.id])}
                    style={[s.check, watched[v.id] ? s.checkDone : null]}
                  >
                    <Text style={{ color: watched[v.id] ? "#fff" : "#94a3b8", fontWeight: "800" }}>✓</Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  stage: { backgroundColor: "#080e1c", borderRadius: 8, overflow: "hidden", alignItems: "center", justifyContent: "center" },
  badges: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", marginBottom: 2 },
  controls: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  search: { borderWidth: 1, borderColor: C.lineStrong, borderRadius: 7, paddingHorizontal: 12, paddingVertical: 10, color: C.navy, fontSize: 16, backgroundColor: "#fff" },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginVertical: 12 },
  filter: { borderWidth: 1, borderColor: C.lineStrong, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: "#fff" },
  filterActive: { backgroundColor: C.navy, borderColor: C.navy },
  filterText: { color: C.navy, fontWeight: "600", fontSize: 13 },
  item: { flexDirection: "row", alignItems: "center", backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingRight: 12, marginBottom: 10 },
  itemActive: { borderColor: C.gold, backgroundColor: C.goldSoft },
  itemMain: { flex: 1, flexDirection: "row", alignItems: "center", padding: 12, gap: 10 },
  thumb: { width: 40, height: 48, borderRadius: 6, backgroundColor: C.navy, alignItems: "center", justifyContent: "center" },
  thumbText: { color: C.gold2, fontWeight: "700" },
  category: { color: C.goldInk, fontSize: 11, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 2 },
  check: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: C.lineStrong, alignItems: "center", justifyContent: "center", backgroundColor: "#fff" },
  checkDone: { backgroundColor: C.ok, borderColor: C.ok },
});
