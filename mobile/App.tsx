// Fairfax County Criminal Justice Academy — Academy Prep native iOS & Android app (Expo / React Native, TypeScript).
// Free for academy and recruit use.
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert, Image, Linking, Modal, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Asset } from "expo-asset";
import {
  DAYS, GROUPS, NOTICE, TYPES, handbook, library, pct, scheduleTemplate, shuffle, sortItems, typeInfo, uid,
  unitById, unitMatches, units, parseScheduleImport,
  type ItemType, type Question, type Schedule, type ScheduleItem, type Unit,
} from "./src/content";
import { currentSchedule, emptyState, loadState, migrateAppState, saveState, type AppState } from "./src/store";
import { Button, C, Card, Chip, CitationLine, PageHead, Progress, Stat, st } from "./src/ui";
import { canAdminTab, setActingStaff, useActingStaff } from "./src/staff-access";
import { ActingAsBar, ViewOnlyNotice } from "./src/StaffAccessUI";
import * as Core from "./src/academy-core.js";
import { VideosScreen, videoCount } from "./src/VideosScreen";
import {
  AssessmentsScreen, CommanderScreen, LockedCard, PracticalsScreen, SessionPanel, UpdateBar, UpdateGate, UpdatesScreen, RoutinePanel, ControlTacticsScreen, TeleCourseScreen, CoveragePanel, mobileDisplaySchedule, mobileSortSchedule, mobileViewingOriginal, mobileToggleOriginalDone,
  FieldSheetsScreen, AthleticTrainerScreen, DirectoryScreen, academyOf, gateActive, keyIsLocked, unitIsLocked, type AcademyNav,
} from "./src/AcademyScreens";

type Tab = "home" | "study" | "videos" | "schedule" | "exams" | "cards" | "reference" | "howto";
type Nav = { tab: Tab; unitId?: string; unitTab?: "notes" | "cards" | "quiz"; deckUnit?: string; examUnit?: string; settings?: boolean; academy?: AcademyNav };

const TABS: { key: Tab; label: string; num: string }[] = [
  { key: "home", label: "Home", num: "01" },
  { key: "study", label: "Study", num: "02" },
  { key: "videos", label: "Videos", num: "03" },
  { key: "schedule", label: "Schedule", num: "04" },
  { key: "exams", label: "Exams", num: "05" },
  { key: "cards", label: "Cards", num: "06" },
  { key: "reference", label: "Handbook", num: "07" },
  { key: "howto", label: "How to Use", num: "08" },
];

async function exportJson(filename: string, obj: unknown) {
  const text = JSON.stringify(obj, null, 2);
  try {
    const uri = (FileSystem.cacheDirectory ?? "") + filename;
    await FileSystem.writeAsStringAsync(uri, text);
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, { mimeType: "application/json", dialogTitle: filename, UTI: "public.json" });
      return;
    }
  } catch { /* fall back to text share */ }
  await Share.share({ message: text, title: filename });
}

async function importJson(): Promise<unknown | null> {
  const res = await DocumentPicker.getDocumentAsync({ type: ["application/json", "text/plain", "*/*"], copyToCacheDirectory: true });
  if (res.canceled || !res.assets || !res.assets.length) return null;
  const text = await FileSystem.readAsStringAsync(res.assets[0].uri);
  return JSON.parse(text);
}

async function openHandbook() {
  try {
    const asset = Asset.fromModule(require("./assets/Virginia_Law_Enforcement_and_Sheriffs_Office_Handbook.pdf"));
    await asset.downloadAsync();
    const src = asset.localUri ?? asset.uri;
    const dest = (FileSystem.cacheDirectory ?? "") + "Virginia_Law_Enforcement_and_Sheriffs_Office_Handbook.pdf";
    await FileSystem.copyAsync({ from: src, to: dest });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(dest, { mimeType: "application/pdf", dialogTitle: "Virginia Law Enforcement & Sheriff's Office Handbook", UTI: "com.adobe.pdf" });
    } else {
      await Linking.openURL(dest);
    }
  } catch (e) {
    Alert.alert("Handbook", "The handbook PDF could not be opened on this device.");
  }
}

function unitMastery(u: Unit, s: AppState) {
  const known = u.cards.filter((c) => s.known[c.id]).length;
  const q = s.quizzes[u.id];
  const cardPct = pct(known, u.cards.length);
  const quizPct = q && q.total ? pct(q.correct, q.total) : null;
  return { known, cardPct, quizPct, overall: quizPct === null ? cardPct : Math.round((cardPct + quizPct) / 2) };
}

export default function App() {
  const [state, setStateRaw] = useState<AppState>(emptyState());
  const [loaded, setLoaded] = useState(false);
  const [nav, setNav] = useState<Nav>({ tab: "home" });
  const [commander, setCommander] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => { loadState().then((s) => { setStateRaw(s); setLoaded(true); }); }, []);

  const update = (fn: (prev: AppState) => AppState) => {
    setStateRaw((prev) => { const next = fn(prev); saveState(next); return next; });
  };

  const go = (n: Nav) => setNav(n);

  let screen: React.ReactNode = null;
  if (!loaded) screen = <Text style={[st.muted, { padding: 20 }]}>Loading…</Text>;
  else if (nav.academy) {
    const ap = { state, update, commander, setCommander, open: (n: AcademyNav) => setNav({ tab: "home", academy: n }), exportJson, importJson };
    if (nav.academy.screen === "commander") screen = <CommanderScreen {...ap} />;
    else if (nav.academy.screen === "practicals") screen = <PracticalsScreen {...ap} id={nav.academy.id} />;
    else if (nav.academy.screen === "assessments") screen = <AssessmentsScreen {...ap} />;
    else if (nav.academy.screen === "tele-course") screen = <TeleCourseScreen state={state} update={update} commander={commander} open={(n) => setNav({ tab: "home", academy: n })} openSchedule={() => setNav({ tab: "schedule" })} />;
    else if (nav.academy.screen === "sheets") screen = <FieldSheetsScreen key={nav.academy.id || "epo"} initialSheet={nav.academy.id} state={state} update={update} commander={commander} onAdmin={() => setNav({ tab: "home", academy: { screen: "commander" } })} />;
    else if (nav.academy.screen === "athletic-trainer") screen = <AthleticTrainerScreen state={state} update={update} commander={commander} openMSR={() => { setNav({ tab: "home", academy: { screen: "sheets", id: "msr" } }); scrollRef.current?.scrollTo({ y: 0, animated: false }); }} />;
    else if (nav.academy.screen === "directory") screen = <DirectoryScreen state={state} update={update} commander={commander} openTrainer={() => setNav({ tab: "home", academy: { screen: "athletic-trainer" } })} />;
    else if (nav.academy.screen === "control-tactics") screen = <ControlTacticsScreen state={state} update={update} commander={commander} />;
    else screen = <UpdatesScreen {...ap} />;
  }
  else if (nav.settings) screen = <SettingsScreen state={state} update={update} onBack={() => setNav({ tab: "home" })} />;
  else if (nav.tab === "home") screen = <><CoveragePanel state={state} update={update} commander={canAdminTab(state, commander, "teleCourse")} home /><HomeScreen state={state} go={go} /></>;
  else if (nav.tab === "study" && nav.unitId) screen = unitIsLocked(state, commander, nav.unitId) ? <LockedCard what="This study unit" /> : <UnitScreen unitId={nav.unitId} commander={commander} tab={nav.unitTab ?? "notes"} state={state} update={update} go={go} />;
  else if (nav.tab === "study") screen = <StudyScreen state={state} go={go} commander={commander} />;
  else if (nav.tab === "videos") screen = keyIsLocked(state, commander, "videos") ? <LockedCard what="The Videos Library" /> : <><CoveragePanel state={state} update={update} commander={canAdminTab(state, commander, "teleCourse")} home /><VideosScreen onSelect={() => scrollRef.current?.scrollTo({ y: 0, animated: true })} /></>;
  else if (nav.tab === "schedule") screen = <><SessionPanel state={state} commander={commander} open={(n) => setNav({ tab: "home", academy: n })} /><ScheduleScreen state={state} update={update} go={go}  commander={commander} /></>;
  else if (nav.tab === "exams") screen = keyIsLocked(state, commander, "quizzes") ? <LockedCard what="Practice exams" /> : <ExamScreen key={nav.examUnit ?? "setup"} commander={commander} initialUnit={nav.examUnit} state={state} update={update} go={go} />;
  else if (nav.tab === "cards") screen = keyIsLocked(state, commander, "flashcards") || (nav.deckUnit && (unitIsLocked(state, commander, nav.deckUnit) || keyIsLocked(state, commander, "cards:" + nav.deckUnit))) ? <LockedCard what="Flashcards" /> : <FlashcardScreen key={nav.deckUnit ?? "all"} commander={commander} initialUnit={nav.deckUnit} state={state} update={update} />;
  else if (nav.tab === "howto") screen = <HowToScreen go={go} />;
  else if (nav.tab === "reference") screen = keyIsLocked(state, commander, "handbook") ? <LockedCard what="The handbook" /> : <ReferenceScreen state={state} commander={commander} />;

  if (loaded && !nav.academy && gateActive(state, commander)) screen = <UpdateGate state={state} update={update} importJson={importJson} />;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={a.root} edges={["top", "left", "right"]}>
        <StatusBar style="light" backgroundColor={C.navy} />
        <View style={a.header}>
          <Image source={require("./assets/icon.png")} style={a.logo} />
          <View style={{ flex: 1 }}>
            <Text style={a.brand}>Fairfax County CJA</Text>
            <Text style={a.brandSub}>{commander ? "ADMIN MODE" : "ACADEMY PREP"} · 4TH EDITION</Text>
          </View>
          <Pressable onPress={() => setNav({ tab: "home", academy: { screen: "commander" } })} accessibilityRole="button" style={[a.settingsBtn, commander && { backgroundColor: C.gold, borderColor: C.gold }]}>
            <Text style={[a.settingsText, commander && { color: "#1a1405" }]}>{commander ? "Admin ✓" : "Admin"}</Text>
          </Pressable>
          {commander ? (
            <Pressable onPress={() => { setCommander(false); setActingStaff(""); setNav({ tab: "home" }); }} accessibilityRole="button" accessibilityLabel="Exit Admin and return to Recruit view" style={[a.settingsBtn, { marginLeft: 6, backgroundColor: "#fff" }]}>
              <Text style={[a.settingsText, { color: C.navy }]}>Exit Admin</Text>
            </Pressable>
          ) : null}
          <Pressable onPress={() => setNav({ tab: "home", settings: true })} accessibilityRole="button" style={[a.settingsBtn, { marginLeft: 6 }]}>
            <Text style={a.settingsText}>Backup</Text>
          </Pressable>
        </View>
        <View style={a.notice}><Text style={a.noticeText}>{NOTICE}</Text></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, backgroundColor: "#0b1220" }} contentContainerStyle={{ alignItems: "center", paddingHorizontal: 12, paddingVertical: 8, gap: 6 }} accessibilityLabel="Academy Pages">
          <Text style={{ color: "#e2c478", fontSize: 11, fontWeight: "700", letterSpacing: 0.6, marginRight: 4, maxWidth: 76 }}>ACADEMY PAGES</Text>
          {([
            { n: { tab: "home", academy: { screen: "tele-course" } }, label: "Tele-Course" },
            { n: { tab: "home", academy: { screen: "athletic-trainer" } }, label: "Athletic Trainer" },
            { n: { tab: "home", academy: { screen: "sheets" } }, label: "Field Sheets" },
            { n: { tab: "home", academy: { screen: "directory" } }, label: "Directory" },
            { n: { tab: "home", academy: { screen: "control-tactics" } }, label: "Control Tactics" },
            { n: { tab: "home", academy: { screen: "practicals" } }, label: "Practical Checklists" },
            { n: { tab: "home", academy: { screen: "assessments" } }, label: "Exam & Practical Dates" },
            { n: { tab: "home", academy: { screen: "updates" } }, label: "Monthly Update" },
          ] as { n: Nav; label: string }[]).map((item) => {
            const selected = !!item.n.academy && nav.academy?.screen === item.n.academy.screen;
            const prominent = item.label === "Tele-Course";
            return (
              <Pressable key={item.label} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => { setNav(item.n); scrollRef.current?.scrollTo({ y: 0, animated: false }); }}
                style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: prominent || selected ? C.gold : "rgba(255,255,255,0.2)", backgroundColor: prominent || selected ? C.gold : "transparent" }}>
                <Text style={{ color: prominent || selected ? "#1a1405" : "#dbe3ef", fontSize: 13, fontWeight: prominent ? "800" : "600" }}>{item.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={a.content} keyboardShouldPersistTaps="handled">
          {screen}
          <Text style={a.footer}>4th Edition. The Fairfax County Criminal Justice Academy (FCCJA) is an official Virginia Department of Criminal Justice Services (DCJS)–chartered government law enforcement and corrections training academy. It serves its member agencies: the Fairfax County Police Department, Fairfax County Sheriff's Office, Town of Vienna Police Department, and Town of Herndon Police Department. Statutory text and agency policies are subject to legislative and administrative updates. Recruits and officers should always verify current statutory language on the Virginia Legislative Information System (law.lis.virginia.gov) and follow current Fairfax County CJA and member-agency General Orders / SOPs. Free for agency and recruit use; progress stays on this device.</Text>
          <Text style={a.footer}>Built by <Text style={a.link} onPress={() => Linking.openURL("https://github.com/ClayFolks/fairfax-cja-academy-prep").catch(() => {})}>ClayFolks</Text></Text>
        </ScrollView>
        <SafeAreaView edges={["bottom"]} style={a.tabbarWrap}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={a.tabbar}>
            {TABS.map((t) => {
              const active = !nav.settings && !nav.academy && nav.tab === t.key;
              return (
                <Pressable key={t.key} accessibilityRole="tab" accessibilityState={{ selected: active }} onPress={() => setNav({ tab: t.key })} style={[a.tab, active && a.tabActive]}>
                  <Text style={[a.tabNum, active && a.tabTextActive]}>{t.num}</Text>
                  <Text style={[a.tabText, active && a.tabTextActive]}>{t.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </SafeAreaView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

type ScreenProps = { state: AppState; update: (fn: (p: AppState) => AppState) => void; go: (n: Nav) => void };


/* ---------------- How to Use (open to everyone; never locked) ---------------- */
function HowToScreen({ go }: { go: (n: Nav) => void }) {
  const H3 = ({ children }: { children: React.ReactNode }) => <Text style={[st.h3, { marginTop: 10, marginBottom: 4 }]}>{children}</Text>;
  const Item = ({ children }: { children: React.ReactNode }) => <Text style={[st.body, { marginBottom: 6 }]}>{"\u2022  "}{children}</Text>;
  const Step = ({ n, children }: { n: number; children: React.ReactNode }) => <Text style={[st.body, { marginBottom: 6 }]}>{n + ".  "}{children}</Text>;
  const B = ({ children }: { children: React.ReactNode }) => <Text style={{ fontWeight: "700" }}>{children}</Text>;
  const Link = ({ n, children }: { n: Nav; children: React.ReactNode }) => <Text style={{ color: "#1d4e89", fontWeight: "700" }} onPress={() => go(n)}>{children}</Text>;
  return (
    <View>
      <PageHead eyebrow="How to Use · 4th Edition · Session 93" title="How to Use Academy Prep" desc="A quick guide for recruits, instructors, and admins. Free, works offline, and keeps your progress on this device." />
      <Card>
        <Text style={st.h2}>Quick Start & Offline Install</Text>
        <H3>iPhone / iPad</H3>
        <Step n={1}>Open the app link in <B>Safari</B>.</Step>
        <Step n={2}>Tap the <B>Share</B> button (square with an arrow).</Step>
        <Step n={3}>Tap <B>Add to Home Screen</B>, then <B>Add</B>.</Step>
        <Step n={4}>Open the new icon once while online so everything saves for offline use.</Step>
        <H3>Android</H3>
        <Step n={1}>Open the app link in <B>Chrome</B>.</Step>
        <Step n={2}>Tap the menu, then <B>Install app</B> or <B>Add to Home screen</B>.</Step>
        <Step n={3}>Confirm, then open the new icon once while online.</Step>
        <H3>How offline use works</H3>
        <Item>After the first online visit, study units, quizzes, flashcards, the schedule, handbooks, diagrams, and Control Tactics forms are saved on your device.</Item>
        <Item>Videos stay available offline once opened or saved.</Item>
        <Item>Progress stays on this device. Use <Link n={{ tab: "home", settings: true }}>Backup & Settings</Link> to export or restore it.</Item>
        <Item>When a new edition is released, reconnect and reopen the app to update.</Item>
      </Card>
      <Card>
        <Text style={st.h2}>For Recruits — Daily Study</Text>
        <Item><Link n={{ tab: "study" }}>Study Materials</Link>: all 35 Virginia academy legal units with summaries, key rules, citations, and search.</Item>
        <Item><Link n={{ tab: "cards" }}>Flashcards</Link>: tap to flip, mark Known or Needs review, and track mastery.</Item>
        <Item><Link n={{ tab: "exams" }}>Practice Exams</Link>: timed or untimed quizzes with explanations, citations, and weak-area review.</Item>
        <Item><Link n={{ tab: "videos" }}>Academy Videos</Link>: 43 compressed videos — 28 legal units, 12 class courses, and 3 exam review / practical videos — with category filters and watched tracking.</Item>
        <Item><Link n={{ tab: "home", academy: { screen: "practicals" } }}>Practical Checklists</Link>: skills checklists, including Traffic Direction & Foot Pursuit.</Item>
        <Item><Link n={{ tab: "reference" }}>Reference & Handbook</Link>: quick-reference guides and the Virginia Law Enforcement & Sheriff's Office Handbook PDF.</Item>
        <Item><Link n={{ tab: "schedule" }}>Schedule</Link>: Session 93 runs August 3, 2026 – March 4, 2027 (about 7 months: 1 month of Deputy School, then 6 months of Joint School for deputies and police officers).</Item>
        <Item><B>Print Schedule Sheets</B> (web app: Schedule → Print Schedule Sheet): three printable formats — Academy Wall Board Grid (FCCJA calendar style with date range, two mini calendars, Monday–Friday hourly grid, color-coded blocks with instructors, notes rows, and holiday days such as New Year's Day — Holiday (Off)), Compact Weekly Table, and Daily Briefing Sheet. Choose one week or all weeks, Color or Ink-saver black & white, then Print / Save PDF. Blocks can list Instructor(s); block types include TO Counseling, Lunch, PT/CT, PT Conditioning, and Demo / Practical. Includes the academy Week 17 (Dec 14 – Dec 18, 2026) traffic block.</Item>
        <Item><B>Original Standard Routine vs. Admin Schedule:</B> when your admin turns on Offer Both to Recruits, the Schedule shows both; switch between them anytime. The Original Standard Routine is always kept unchanged.</Item>
      </Card>
      <Card>
        <Text style={st.h2}>For Control Tactics & Instructors</Text>
        <Item><Link n={{ tab: "home", academy: { screen: "sheets" } }}>Field Sheets</Link>: view EPO, ECO, TDO, MSR (Medical Status Report), and other forms offline. In <B>MSR (Medical Status Report)</B>, review the filing guide, fill in the report saved on your device, and print or share it as a PDF. In Admin Mode, use <B>Upload Sheet (PDF / Image)</B> to attach agency EPO, ECO, TDO, MSR, or other sheets, and <B>+ Add Sheet Tab</B> to add tabs for other agency forms.</Item>
        <Item><Link n={{ tab: "home", academy: { screen: "athletic-trainer" } }}>Athletic Trainer</Link>: open Academy Pages → Athletic Trainer or the Home screen card without entering Admin Mode. Find Anna M. August and the Injury Care Clinic, dynamic warm-ups, stretching routines, visual guides, injury prevention, offline handouts, and a direct link to the MSR. In Admin Mode, edit clinic details, add, edit, reorder, delete, or reset items, and upload handouts; changes are included in Monthly Offline Update Bundles.</Item>
        <Item><Link n={{ tab: "home", academy: { screen: "directory" } }}>Directory</Link>: find academy instructors, supervisors, scheduling staff, and the Athletic Trainer. Admins can update contact details.</Item>
        <Item><Link n={{ tab: "home", academy: { screen: "control-tactics" } }}>Control Tactics</Link>: mat-room and sterile safety rules, Virginia use-of-force standards (Graham v. Connor, Tennessee v. Garner, Va. Code §§ 19.2-83.4 and 19.2-83.5), four training diagrams, printable instructor forms including the 1st/2nd/3rd Attempt Remediation Sheet, and the Control Tactics Handbook PDF.</Item>
        <H3>Editing Control Tactics in Admin Mode</H3>
        <Item>Admins can add, edit, reorder, delete, or reset Control Tactics rules and officer directives in Admin Mode. Tap <B>Admin</B> at the top right, open <Link n={{ tab: "home", academy: { screen: "control-tactics" } }}>Control Tactics</Link>, and use Edit, Move Up, Move Down, or Delete. Use + Add Rule / Directive to add rules such as "When feasible, the officer shall..." with an optional statute or category tag. Practical evaluation checklists and individual instructor form items are also editable.</Item>
        <Item>Changes save automatically on the device. Reset to Default Rules asks for confirmation before restoring the original rules and checklists. Export a Monthly Offline Update Bundle to share the updated rules; recruits see them after importing it. Tap <B>Exit Admin</B> at the top right to return to Recruit view.</Item>
        <H3>Instructor Coverage (Tele-Course & Class Video)</H3>
        <Text style={st.body}>Open <Link n={{ tab: "home", academy: { screen: "tele-course" } }}>Tele-Course & Class Video Coverage</Link> directly from <B>Academy Pages → Tele-Course</B> at the top of the app, or use the coverage on any class block in <Link n={{ tab: "schedule" }}>Schedule</Link>.</Text>
      </Card>
      <Card>
        <Text style={st.h2}>Tele-Course & Class Video Coverage</Text>
        <Text style={[st.body, { marginBottom: 6 }]}>When an instructor is unavailable, tap <Link n={{ tab: "home", academy: { screen: "tele-course" } }}>Academy Pages → Tele-Course</Link> at the top of the app. Everyone can view this page without entering Admin Mode. It lists coverage for scheduled classes and standalone sessions. Coverage is also available from the class block in <Link n={{ tab: "schedule" }}>Schedule</Link>.</Text>
        <H3>Recruits</H3>
        <Step n={1}>Open <Link n={{ tab: "home", academy: { screen: "tele-course" } }}>Academy Pages → Tele-Course</Link>, or find the coverage on the class block in Schedule.</Step>
        <Step n={2}>Tap <B>Join Tele-Course</B> to open the live meeting link, or tap <B>Watch Class Video</B> to watch the assigned or uploaded video.</Step>
        <Step n={3}>Tap <B>Mark Complete</B> when finished. Tap again to mark it incomplete.</Step>
        <H3>Instructors & Admins</H3>
        <Step n={1}>Open Academy Pages → Tele-Course and tap <B>Enter Admin Mode</B>.</Step>
        <Step n={2}>Tap <B>+ Add Live Tele-Course</B> and post the meeting link (Teams, Zoom, Webex, or a county link).</Step>
        <Step n={3}>Tap <B>+ Assign / Upload Class Video</B> to assign a built-in academy video, add a hosted video link, or upload a video file (.mp4, .webm, or .mov).</Step>
        <Step n={4}>To attach coverage to a specific class block, open <Link n={{ tab: "schedule" }}>Schedule</Link>, choose <B>Instructor Coverage</B> on that block, select Live Tele-Course or Class Video, and save. The class is marked <B>Instructor Unavailable</B>.</Step>
        <Step n={5}>Use Edit or Remove coverage on the Tele-Course page to change or remove an entry.</Step>
        <Text style={st.body}>Send coverage to other devices with a <Link n={{ tab: "home", academy: { screen: "updates" } }}>Monthly Update Bundle</Link>. Uploaded video files are stored on the device where they were uploaded for offline playback.</Text>
      </Card>
      <Card>
        <Text style={st.h2}>For Admins</Text>
        <Step n={1}>Tap <B>Admin</B> at the top right. The first time, set your own Admin PIN on this device; afterwards enter that PIN.</Step>
        <Step n={2}>Tap the one-tap <B>Exit Admin</B> button at the top right to return to Recruit view.</Step>
        <Step n={3}>Use the <Link n={{ tab: "home", academy: { screen: "commander" } }}>Admin Console</Link> to schedule written exams and practicals and record 1st, 2nd, and 3rd attempt retakes.</Step>
        <Step n={4}>Reorder classes, practicals, and exams in the Admin Custom Schedule with Move Up / Move Down, or edit, add, duplicate, and delete entries.</Step>
        <Step n={5}>Offer Both to Recruits lets recruits switch between the Admin Schedule and the Original Routine. Reset Custom to Original restores the standard order and keeps a backup of the custom order.</Step>
        <Step n={6}>Lock or unlock modules for recruits. Everything is unlocked by default.</Step>
        <Step n={7}>Session timelapse and holidays: Session 93 runs August 3, 2026 – March 4, 2027 (1-month Deputy School + 6-month Joint School). Auto-Reflow Around Holidays keeps the custom order; Undo reverses it.</Step>
        <Step n={8}>Export the mandatory 30-day offline update bundle from <Link n={{ tab: "home", academy: { screen: "updates" } }}>Monthly Offline Update</Link>; recruits import it, and bundles are checked with a SHA-256 checksum.</Step>
            </Card>
      <Card>
        <Text style={st.h2}>Staff Tab Access</Text>
        <Text style={st.body}>Admins decide which tabs each staff member can manage. The <Link n={{ tab: "home", academy: { screen: "directory" } }}>Directory</Link> shows a Tab Access line on every staff card.</Text>
        <Step n={1}>Open the Directory in Admin Mode and tap <B>Edit</B> on a staff card, or tap <B>+ Add Staff</B>.</Step>
        <Step n={2}>Under <B>Tab Access Permissions</B>, pick a role preset: Full Admin, Instructor, Scheduling &amp; Exams, Athletic Trainer, or View Only.</Step>
        <Step n={3}>Fine-tune the nine tab areas: Schedule &amp; Holidays, Exams &amp; Attempts, Course Locks &amp; Content, Control Tactics, Field Sheets &amp; MSR, Tele-Course &amp; Videos, Athletic Trainer, Directory &amp; Staff Access, and Monthly Offline Updates. Then tap <B>Save</B>.</Step>
        <Step n={4}>To operate or test as a staff member, open the <B>Acting as</B> menu shown in Admin Mode and choose that person. Tabs they cannot manage show their content without edit, upload, or delete buttons, plus a view-only note.</Step>
        <Step n={5}>Switch <B>Acting as</B> back to <B>Full Admin (All Tabs)</B> to restore every control. Only Full Admin or staff with Directory &amp; Staff Access can add, edit, or delete staff or change permissions.</Step>
        <Text style={st.body}>Defaults: Deputy Chief Tonny Kim and Sgt. Bowers are Full Admin; Ms. Couch manages Schedule, Exams, Locks, Field Sheets, and Directory; Anna M. August manages Athletic Trainer and Field Sheets &amp; MSR; sworn Academy instructors manage Schedule, Control Tactics, Field Sheets, and Tele-Course. Staff tab access is saved on this device and travels with Monthly Offline Update Bundles.</Text>
</Card>
      <Card>
        <Text style={st.h2}>IT & Source Code</Text>
        <Text style={st.body}>Source code and release files:</Text>
        <Text style={[st.body, { color: "#1d4e89", fontWeight: "700" }]} onPress={() => Linking.openURL("https://github.com/ClayFolks/fairfax-cja-academy-prep").catch(() => {})}>github.com/ClayFolks/fairfax-cja-academy-prep</Text>
        <Text style={[st.body, { marginTop: 8, fontWeight: "700" }]}>Built by ClayFolks</Text>
      </Card>
    </View>
  );
}

/* ---------------- Home ---------------- */
function PledgeOfAllegiance() {
  return (
    <View style={{ backgroundColor: C.card, borderWidth: 1, borderColor: C.lineStrong, borderTopWidth: 4, borderTopColor: C.navy, borderRadius: 12, padding: 16, marginBottom: 14 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        <Text accessibilityRole="header" style={{ color: C.navy, fontSize: 19, fontWeight: "700" }}>Pledge of Allegiance</Text>
        <Text style={{ color: C.goldInk, fontSize: 12, fontWeight: "700" }}>4 U.S.C. § 4</Text>
      </View>
      <Text style={{ color: C.navy, fontSize: 17, lineHeight: 27, marginBottom: 12 }}>“I pledge allegiance to the Flag of the United States of America, and to the Republic for which it stands, one Nation under God, indivisible, with liberty and justice for all.”</Text>
      <Text style={{ color: C.slate, fontSize: 14, lineHeight: 20, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 10 }}>
        <Text style={{ fontWeight: "700", color: C.navy }}>Recruit etiquette: </Text>In uniform, face the Flag and render the military salute; in civilian attire, stand at attention facing the Flag with your right hand over your heart.
      </Text>
    </View>
  );
}

function HomeScreen({ state, go }: { state: AppState; go: (n: Nav) => void }) {
  const totals = useMemo(() => {
    let cards = 0, questions = 0, notes = 0, known = 0;
    units.forEach((u) => { cards += u.cards.length; questions += u.questions.length; notes += (u.notes ?? []).length; u.cards.forEach((c) => { if (state.known[c.id]) known++; }); });
    return { cards, questions, notes, known };
  }, [state.known]);
  const sched = currentSchedule(state);
  const done = sched.items.filter((i) => i.done).length;
  const avg = state.attempts.length ? Math.round(state.attempts.reduce((x, y) => x + pct(y.correct, y.total), 0) / state.attempts.length) : null;
  const next = sortItems(sched.items.filter((i) => !i.done))[0];
  const features: { n: Nav; title: string; desc: string }[] = [
    { n: { tab: "howto" }, title: "How to Use", desc: "Guide for recruits, instructors, and admins: install, offline study, videos, Control Tactics, and Admin tools." },
    { n: { tab: "study" }, title: "Study Materials", desc: "Structured Virginia academy legal units with summaries, key rules, citations, and search." },
    { n: { tab: "videos" }, title: "Videos (" + videoCount + ")", desc: "Legal units, class courses, exam reviews, and practical videos, available offline." },
    { n: { tab: "schedule" }, title: "Schedule Tracker", desc: "Multi-week session template. Add, edit, check off, filter, and import or export JSON schedules." },
    { n: { tab: "exams" }, title: "Practice Exams", desc: "Timed or untimed quizzes by unit or mixed, with explanations, citations, and weak-area review." },
    { n: { tab: "cards" }, title: "Flashcards", desc: "Flip through unit flashcards, mark known or needs review, and track mastery." },
    { n: { tab: "reference" }, title: "Reference & Handbook", desc: "Quick-reference guides and the full Virginia Law Enforcement & Sheriff's Office Handbook PDF." },
    { n: { tab: "home", settings: true }, title: "Backup & Settings", desc: "Back up or restore progress and schedules, and read the academy and training reference notice." },
    { n: { tab: "home", academy: { screen: "practicals" } }, title: "Practical Checklists", desc: "Firearms qualification, EVOC, defensive tactics, patrol and jail scenarios, report writing, PT/fitness, and traffic direction & foot pursuit checklists." },
    { n: { tab: "home", academy: { screen: "assessments" } }, title: "Exam & Practical Schedule", desc: "Published written exam and practical dates, pass thresholds, and 2nd/3rd attempt retake windows." },
    { n: { tab: "home", academy: { screen: "updates" } }, title: "Monthly Offline Update", desc: "30-day update status, countdown, and monthly update bundle import." },
    { n: { tab: "home", academy: { screen: "athletic-trainer" } }, title: "Athletic Trainer", desc: "Anna M. August and the Injury Care Clinic, dynamic warm-ups, stretching, and recovery guides." },
    { n: { tab: "home", academy: { screen: "directory" } }, title: "Instructor & Staff Directory", desc: "Academy instructors, supervisors, scheduling staff, and Athletic Trainer contact information." },
    { n: { tab: "home", academy: { screen: "sheets" } }, title: "Field Sheets", desc: "EPO, ECO, TDO, MSR (Medical Status Report), and other agency forms, with files available offline." },
    { n: { tab: "home", academy: { screen: "tele-course" } }, title: "Tele-Course", desc: "Join a live tele-course or watch an assigned or uploaded class video when an instructor is unavailable." },
    { n: { tab: "home", academy: { screen: "control-tactics" } }, title: "Control Tactics", desc: "Mat room and safety rules, Virginia use-of-force standards, training diagrams, the Control Tactics Handbook, and instructor forms." },
    { n: { tab: "home", academy: { screen: "commander" } }, title: "Admin Console", desc: "Instructor / Admin Mode: scheduling, retakes, locks, monthly updates, holidays, and session timelapse." },
  ];
  return (
    <View>
      <PledgeOfAllegiance />
      <UpdateBar state={state} open={(n) => go({ tab: "home", academy: n })} />
      <View style={a.hero}>
        <Text style={a.heroEyebrow}>FREE FOR AGENCY & RECRUIT USE</Text>
        <Text style={a.heroTitle}>Fairfax County Criminal Justice Academy study and schedule companion</Text>
        <Text style={a.heroText}>{NOTICE}. Review legal study units, follow a session schedule, and check readiness with practice exams and flashcards — offline, with every feature unlocked.</Text>
        <View style={st.row}>
          <Button title="Open study materials" kind="gold" onPress={() => go({ tab: "study" })} style={{ marginRight: 8, marginTop: 8 }} />
          <Button title="Schedule tracker" kind="secondary" onPress={() => go({ tab: "schedule" })} style={{ marginRight: 8, marginTop: 8 }} />
        </View>
        <View style={a.heroStats}>
          {[[units.length, "Study units"], [totals.notes, "Study-note sections"], [totals.cards, "Flashcards"], [totals.questions, "Practice questions"]].map(([v, l]) => (
            <View key={String(l)} style={a.heroStat}><Text style={a.heroStatValue}>{v}</Text><Text style={a.heroStatLabel}>{l}</Text></View>
          ))}
        </View>
      </View>
      <View style={[st.row, { marginHorizontal: -4, marginBottom: 12 }]}>
        <Stat value={pct(totals.known, totals.cards) + "%"} label={"Flashcards known (" + totals.known + " of " + totals.cards + ")"} />
        <Stat value={pct(done, sched.items.length) + "%"} label={"Schedule completed (" + done + " of " + sched.items.length + ")"} />
        <Stat value={avg === null ? "—" : avg + "%"} label={"Average exam score (" + state.attempts.length + " attempts)"} />
        <Stat value={String(Object.keys(state.missed).length)} label="Questions in weak-area review" />
      </View>
      {next ? (
        <Card>
          <Text style={st.eyebrow}>NEXT ON THE SCHEDULE</Text>
          <Text style={st.h3}>Week {next.week} · {next.day}{next.start ? " · " + next.start + (next.end ? "–" + next.end : "") : ""}</Text>
          <View style={st.row}><Text style={[st.body, { marginRight: 6 }]}>{next.title}</Text><Chip label={typeInfo(next.type).label} /></View>
        </Card>
      ) : null}
      {features.map((f) => (
        <Pressable key={f.title} onPress={() => go(f.n)} style={[st.card, a.feature]}>
          <Text style={st.h3}>{f.title}</Text>
          <Text style={[st.muted, { marginTop: 4 }]}>{f.desc}</Text>
          <Text style={a.go}>Open →</Text>
        </Pressable>
      ))}
    </View>
  );
}

/* ---------------- Study ---------------- */
function StudyScreen({ state, go, commander }: { state: AppState; go: (n: Nav) => void; commander: boolean }) {
  const [q, setQ] = useState("");
  const grouped = new Set(GROUPS.flatMap((g) => g.units));
  const sections = [
    ...GROUPS.map((g) => ({ title: g.title, list: g.units.map((id) => unitById(id)).filter((u): u is Unit => !!u) })),
    { title: "Additional units", list: units.filter((u) => !grouped.has(u.id)) },
  ].map((s) => ({ ...s, list: s.list.filter((u) => unitMatches(u, q)) })).filter((s) => s.list.length);
  return (
    <View>
      <PageHead eyebrow="Study Materials Hub" title="Virginia academy study units" desc="Thirty-five units covering constitutional law, Virginia criminal law, procedure, and professionalism. Every unit is open." />
      <Text style={st.label}>Search study materials</Text>
      <TextInput style={st.input} placeholder="Search topics, rules, statutes, or cases" placeholderTextColor="#8a96aa" value={q} onChangeText={setQ} />
      <View style={{ height: 14 }} />
      {!sections.length ? <Card><Text style={st.muted}>No study material matches “{q}”.</Text></Card> : null}
      {sections.map((s) => (
        <View key={s.title} style={{ marginBottom: 10 }}>
          <Text style={[st.h2, { marginTop: 6 }]}>{s.title}</Text>
          {s.list.map((u) => {
            const m = unitMastery(u, state);
            const locked = unitIsLocked(state, commander, u.id);
            return (
              <Pressable key={u.id} disabled={locked} onPress={() => go({ tab: "study", unitId: u.id })} style={[st.card, { flexDirection: "row" }, locked && { backgroundColor: "#f1f3f7", borderStyle: "dashed" }]}>
                <View style={a.unitNum}><Text style={a.unitNumText}>{u.number}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={st.h3}>{u.title}</Text>
                  <Text style={[st.muted, { marginTop: 3 }]}>{u.summary}</Text>
                  <View style={st.row}>
                    <Chip label={(u.notes ?? []).length + " notes"} /><Chip label={u.cards.length + " cards"} /><Chip label={u.questions.length + " questions"} />
                    {state.readUnits[u.id] ? <Chip label="Read" tone="ok" /> : null}
                    {locked ? <Chip label={"🔒 " + Core.LOCK_LABEL} tone="bad" /> : null}
                    {commander && Core.unitLocked(academyOf(state), u.id, GROUPS) ? <Chip label="🔒 Locked for recruits" tone="bad" /> : null}
                  </View>
                  <View style={[st.row, { marginTop: 8 }]}><Progress value={m.overall} style={{ flex: 1, marginRight: 8 }} /><Text style={st.muted}>{m.overall}%</Text></View>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

function UnitScreen({ unitId, tab, state, update, go, commander }: ScreenProps & { unitId: string; tab: "notes" | "cards" | "quiz"; commander: boolean }) {
  const u = unitById(unitId);
  if (!u) return <Card><Text>Unit not found.</Text></Card>;
  if (tab === "quiz" && (keyIsLocked(state, commander, "quizzes") || keyIsLocked(state, commander, "quiz:" + u.id))) return <LockedCard what="The quiz for this unit" />;
  if (tab === "cards" && (keyIsLocked(state, commander, "flashcards") || keyIsLocked(state, commander, "cards:" + u.id))) return <LockedCard what="The flashcards for this unit" />;
  if (tab === "notes" && keyIsLocked(state, commander, "notes:" + u.id)) return <LockedCard what="The study notes for this unit" />;
  const m = unitMastery(u, state);
  return (
    <View>
      <Pressable onPress={() => go({ tab: "study" })}><Text style={a.back}>← Study materials</Text></Pressable>
      <PageHead eyebrow={"Unit " + u.number + " · " + u.topic} title={u.title} desc={u.summary} />
      <View style={[st.row, { marginHorizontal: -4, marginBottom: 10 }]}>
        <Stat value={m.overall + "%"} label="Unit mastery" />
        <Stat value={m.known + " / " + u.cards.length} label="Flashcards known" />
        <Stat value={m.quizPct === null ? "—" : m.quizPct + "%"} label="Last quiz score" />
      </View>
      <View style={a.segRow}>
        {(["notes", "cards", "quiz"] as const).map((t) => (
          <Pressable key={t} onPress={() => go({ tab: "study", unitId, unitTab: t })} style={[a.seg, tab === t && a.segActive]}>
            <Text style={[a.segText, tab === t && a.segTextActive]}>{t === "notes" ? "Study notes" : t === "cards" ? "Flashcards" : "Practice questions"}</Text>
          </Pressable>
        ))}
      </View>
      {tab === "notes" ? (
        <Card>
          {(u.notes ?? []).map((n) => (
            <View key={n.id} style={a.note}>
              <Text style={st.h3}>{n.heading}</Text>
              {n.points.map((p, i) => <Text key={i} style={[st.body, { marginTop: 6 }]}>• {p}</Text>)}
              {n.citations.map((c, i) => <CitationLine key={i} citation={c} />)}
            </View>
          ))}
          <View style={st.row}>
            <Button title={state.readUnits[u.id] ? "Marked as read ✓" : "Mark unit as read"} kind={state.readUnits[u.id] ? "secondary" : "primary"} onPress={() => update((p) => ({ ...p, readUnits: { ...p.readUnits, [u.id]: !p.readUnits[u.id] } }))} style={{ marginRight: 8, marginTop: 8 }} />
            <Button title="Study flashcards" kind="secondary" onPress={() => go({ tab: "cards", deckUnit: u.id })} style={{ marginRight: 8, marginTop: 8 }} />
            <Button title="Take unit quiz" kind="secondary" onPress={() => go({ tab: "exams", examUnit: u.id })} style={{ marginTop: 8 }} />
          </View>
        </Card>
      ) : null}
      {tab === "cards" ? (
        <Card>
          <Button title={"Open " + u.cards.length + " flashcards"} onPress={() => go({ tab: "cards", deckUnit: u.id })} style={{ marginBottom: 12, alignSelf: "flex-start" }} />
          {u.cards.map((c) => (
            <View key={c.id} style={a.note}>
              <Text style={st.h3}>{c.front}</Text>
              <Text style={[st.body, { marginTop: 6 }]}>{c.back}</Text>
              <CitationLine citation={c.citation} />
            </View>
          ))}
        </Card>
      ) : null}
      {tab === "quiz" ? (
        <Card>
          <Text style={[st.muted, { marginBottom: 10 }]}>{u.questions.length} multiple-choice questions with explanations and citations.</Text>
          <View style={st.row}>
            <Button title="Start unit quiz" onPress={() => go({ tab: "exams", examUnit: u.id })} style={{ marginRight: 8, marginTop: 6 }} />
          </View>
          {m.quizPct !== null && state.quizzes[u.id] ? <Text style={{ marginTop: 12 }}>Last score: {state.quizzes[u.id].correct} / {state.quizzes[u.id].total} ({m.quizPct}%)</Text> : null}
        </Card>
      ) : null}
    </View>
  );
}

/* ---------------- Schedule ---------------- */
function ScheduleScreen({ state, update, go, commander }: ScreenProps & { commander: boolean }) {
  useActingStaff();
  const canSchedule = !commander || canAdminTab(state, commander, "schedule");
  const canTele = canAdminTab(state, commander, "teleCourse");
  const sched = mobileDisplaySchedule(state, commander) as unknown as Schedule;
  const viewingOriginal = mobileViewingOriginal(state, commander);
  const [q, setQ] = useState("");
  const [week, setWeek] = useState<string>("all");
  const [type, setType] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [editing, setEditing] = useState<ScheduleItem | null | "new">(null);
  const [renaming, setRenaming] = useState(false);
  const [pending, setPending] = useState<Schedule | null>(null);

  const setSched = (fn: (s: Schedule) => Schedule) => update((p) => ({ ...p, schedule: fn(JSON.parse(JSON.stringify(currentSchedule(p)))) }));
  const weeks = Array.from(new Set(sched.items.map((i) => i.week))).sort((x, y) => x - y);
  const session = academyOf(state).session;
  const weekRanges = new Map(weeks.map((w) => [w, Core.scheduleWeekRange(w, sched.items, session)] as const));
  const done = sched.items.filter((i) => i.done).length;
  const filtered = (viewingOriginal ? sortItems(sched.items) : mobileSortSchedule(state, commander, sched.items)).filter((i) =>
    (week === "all" || String(i.week) === week) &&
    (type === "all" || i.type === type) &&
    (status === "all" || (status === "done" ? i.done : !i.done)) &&
    (!q.trim() || (i.title + " " + i.notes + " " + i.location + " " + i.day).toLowerCase().includes(q.trim().toLowerCase()))
  );

  const doImport = async () => {
    try {
      const obj = await importJson();
      if (obj === null) return;
      const parsed = parseScheduleImport(obj);
      if (!parsed) { Alert.alert("Import schedule", "No schedule items found in that file."); return; }
      setPending(parsed);
    } catch { Alert.alert("Import schedule", "That file is not valid JSON."); }
  };

  let lastWeek = -1, lastDay = "";
  const dayDates = new Map<string, string>();
  return (
    <View>
      <RoutinePanel state={state} update={update} commander={commander} canEdit={canSchedule} />
      {commander ? <ActingAsBar state={state} /> : null}
      {commander && !canSchedule ? <ViewOnlyNotice state={state} tab="schedule" /> : null}
      <CoveragePanel state={state} update={update} commander={canTele} />
      <PageHead eyebrow="Recruit Schedule & Session Tracker" title="Schedule tracker" desc={"Session: " + (sched.sessionName || "Session schedule") + ". Add, edit, check off, filter, and import or export schedules as JSON so each class can load its own calendar."} />
      {!viewingOriginal && canSchedule ? <View style={st.row}>
        <Button title="Add item" onPress={() => setEditing("new")} style={{ marginRight: 8, marginBottom: 8 }} />
        <Button title="Rename session" kind="secondary" onPress={() => setRenaming(true)} style={{ marginBottom: 8 }} />
      </View> : null}
      <Card>
        <View style={st.row}>
          <Button small title="Export schedule (JSON)" kind="secondary" onPress={() => exportJson("va-academy-prep-schedule.json", sched)} style={{ marginRight: 8, marginBottom: 8 }} />
          {canSchedule ? <Button small title="Import schedule (JSON)" kind="secondary" onPress={doImport} style={{ marginRight: 8, marginBottom: 8 }} /> : null}
          <Button small title="Download blank template" kind="secondary" onPress={() => exportJson("va-academy-prep-schedule-template.json", scheduleTemplate)} style={{ marginRight: 8, marginBottom: 8 }} />
          {canSchedule ? <Button small title="Restore sample template" kind="secondary" onPress={() => Alert.alert("Reset Custom to Original", "Reset the Admin Custom Schedule to the Original Standard Routine? A backup of the current custom order is saved so it can be restored.", [{ text: "Cancel", style: "cancel" }, { text: "Reset", onPress: () => update((p) => { const n = JSON.parse(JSON.stringify(p)); const a = academyOf(n); const sc = JSON.parse(JSON.stringify(currentSchedule(n))); Core.resetCustomToOriginal(sc, a, scheduleTemplate); n.academy = a; n.schedule = sc; return n; }) }])} style={{ marginRight: 8, marginBottom: 8 }} /> : null}
          {canSchedule ? <Button small title="Clear all items" kind="danger" onPress={() => Alert.alert("Clear schedule", "Remove all schedule items?", [{ text: "Cancel", style: "cancel" }, { text: "Clear", style: "destructive", onPress: () => setSched((s) => ({ ...s, items: [] })) }])} style={{ marginBottom: 8 }} /> : null}
        </View>
        {sched.note ? <Text style={[st.muted, { fontSize: 13, marginTop: 4 }]}>{sched.note}</Text> : null}
      </Card>
      <View style={[st.row, { marginHorizontal: -4, marginBottom: 8 }]}>
        <Stat value={pct(done, sched.items.length) + "%"} label="Completed" />
        <Stat value={String(sched.items.length)} label="Scheduled items" />
        <Stat value={String(sched.items.filter((i) => i.type === "exam").length)} label="Written exams" />
        <Stat value={String(sched.items.filter((i) => i.type === "practical").length)} label="Practicals" />
      </View>
      <TextInput style={st.input} placeholder="Search schedule" placeholderTextColor="#8a96aa" value={q} onChangeText={setQ} />
      <Text style={st.label}>Week</Text>
      <ChoiceRow value={week} onChange={setWeek} options={[["all", "All weeks"], ...weeks.map((w) => [String(w), "Week " + w + " (" + weekRanges.get(w)!.short + ")"] as [string, string])]} />
      <Text style={st.label}>Type</Text>
      <ChoiceRow value={type} onChange={setType} options={[["all", "All types"], ...TYPES.map((t) => [t.key, t.label] as [string, string])]} />
      <Text style={st.label}>Status</Text>
      <ChoiceRow value={status} onChange={setStatus} options={[["all", "All"], ["open", "Not completed"], ["done", "Completed"]]} />
      <View style={{ height: 14 }} />
      {!sched.items.length ? <Card><Text style={st.muted}>The schedule is empty. Use Add item or Import schedule (JSON), or restore the sample template.</Text></Card> : null}
      {sched.items.length && !filtered.length ? <Card><Text style={st.muted}>No schedule items match these filters.</Text></Card> : null}
      {filtered.map((i, idx) => {
        const showWeek = i.week !== lastWeek;
        if (showWeek) { lastWeek = i.week; lastDay = ""; }
        const showDay = i.day !== lastDay;
        const prevDay = lastDay;
        lastDay = i.day;
        const wk = sched.items.filter((x) => x.week === i.week);
        const u = i.unitId ? unitById(i.unitId) : undefined;
        const dayKey = JSON.stringify([i.week, i.day]);
        if (!dayDates.has(dayKey)) dayDates.set(dayKey, Core.scheduleDayDate(i, sched.items, session));
        const dayDate = dayDates.get(dayKey)!;
        const holRows = (week: number, from: number, to: number) => {
          const out: { day: string; date: string; name: string }[] = [];
          const mon = Core.mondayOf(Core.scheduleWeekRange(week, sched.items, session).start);
          for (let d = Math.max(0, from); d < Math.min(5, to); d++) {
            const date = Core.addDays(mon, d);
            const hol = Core.closureOn(date, academyOf(state));
            if (hol && !sched.items.some((x) => Number(x.week) === Number(week) && x.day === DAYS[d])) out.push({ day: DAYS[d], date, name: hol.name });
          }
          return out;
        };
        const dayIdx = DAYS.indexOf(i.day);
        const before = holRows(i.week, showWeek ? 0 : DAYS.indexOf(prevDay) + 1, dayIdx);
        const next = filtered[idx + 1];
        const after = !next || next.week !== i.week ? holRows(i.week, dayIdx + 1, 5) : [];
        const holView = (h: { day: string; date: string; name: string }) => (
          <View key={"hol-" + h.date}>
            <View style={a.dayHead}><Text style={[a.dayHeadText, { color: "#9a3412" }]}>{h.day.toUpperCase()} · <Text style={{ letterSpacing: 0 }}>{Core.calendarDateLabel(h.date, true)}</Text></Text></View>
            <View style={[a.schedItem, { borderLeftColor: "#b45309", backgroundColor: "#fff7ed" }]}>
              <View style={{ flex: 1 }}>
                <Text style={a.schedTime}>All day</Text>
                <Text style={[a.schedTitle, { color: "#9a3412" }]}>{h.name} — Holiday (Off)</Text>
                <Text style={[st.muted, { fontSize: 13 }]}>No classes, practicals, or PT scheduled.</Text>
              </View>
            </View>
          </View>
        );
        return (
          <View key={i.id}>
            {before.map(holView)}
            {showWeek ? (
              <View style={a.weekHead}><Text style={a.weekHeadText}>Week {i.week} · <Text style={{ fontWeight: "500" }}>{weekRanges.get(i.week)!.full}</Text></Text><Text style={a.weekHeadSub}>{wk.filter((x) => x.done).length} of {wk.length} completed</Text></View>
            ) : null}
            {showDay ? <View style={a.dayHead}><Text style={a.dayHeadText}>{i.day.toUpperCase()} · <Text style={{ letterSpacing: 0 }}>{Core.calendarDateLabel(dayDate, true)}</Text></Text></View> : null}
            <View style={[a.schedItem, { borderLeftColor: typeInfo(i.type).color }]}>
              <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: i.done }} onPress={() => { if (viewingOriginal) { update((p) => { const n = JSON.parse(JSON.stringify(p)); const a = academyOf(n); mobileToggleOriginalDone(a, i.id, !i.done); n.academy = a; return n; }); } else setSched((s) => ({ ...s, items: s.items.map((x) => x.id === i.id ? { ...x, done: !x.done } : x) })); }} style={[a.checkbox, i.done && a.checkboxOn]}>
                {i.done ? <Text style={a.checkboxMark}>✓</Text> : null}
              </Pressable>
              <View style={{ flex: 1 }}>
                <Text style={a.schedTime}>{i.start || "—"}{i.end ? "–" + i.end : ""}{i.date && i.date !== dayDate ? "  ·  " + (Core.parseISO(i.date) ? "Custom date: " + Core.calendarDateLabel(Core.itemDate(i, session), true) : i.date) : ""}</Text>
                <Text style={[a.schedTitle, i.done && a.schedDone]}>{i.title}</Text>
                <View style={st.row}>
                  <Chip label={typeInfo(i.type).label} />
                  {i.instructor ? <Text style={[st.muted, { fontSize: 13, marginRight: 6, fontWeight: "600" }]}>Instructor: {i.instructor}</Text> : null}
                  {i.location ? <Text style={[st.muted, { fontSize: 13, marginRight: 6 }]}>{i.location}</Text> : null}
                  {i.notes ? <Text style={[st.muted, { fontSize: 13 }]}>{i.notes}</Text> : null}
                </View>
                {u ? <Text style={a.link} onPress={() => go({ tab: "study", unitId: u.id })}>Study: Unit {u.number} · {u.title}</Text> : null}
                <CoveragePanel state={state} update={update} commander={canTele} itemId={i.id} />
                {!viewingOriginal ? <View style={[st.row, { marginTop: 8 }]}>
                  {commander && canSchedule ? <Button small title="▲ Move Up" kind="secondary" onPress={() => update((p) => { const n = JSON.parse(JSON.stringify(p)); const a = academyOf(n); const sc = JSON.parse(JSON.stringify(currentSchedule(n))); Core.moveCurriculumEntry(sc, a, "item:" + i.id, -1); n.academy = a; n.schedule = sc; return n; })} style={{ marginRight: 8 }} /> : null}
                  {commander && canSchedule ? <Button small title="▼ Move Down" kind="secondary" onPress={() => update((p) => { const n = JSON.parse(JSON.stringify(p)); const a = academyOf(n); const sc = JSON.parse(JSON.stringify(currentSchedule(n))); Core.moveCurriculumEntry(sc, a, "item:" + i.id, 1); n.academy = a; n.schedule = sc; return n; })} style={{ marginRight: 8 }} /> : null}
                  {commander && canSchedule ? <Button small title="Duplicate" kind="secondary" onPress={() => update((p) => { const n = JSON.parse(JSON.stringify(p)); const a = academyOf(n); const sc = JSON.parse(JSON.stringify(currentSchedule(n))); Core.duplicateCurriculumEntry(sc, a, "item:" + i.id); n.academy = a; n.schedule = sc; return n; })} style={{ marginRight: 8 }} /> : null}
                  {canSchedule ? <Button small title="Edit" kind="secondary" onPress={() => setEditing(i)} style={{ marginRight: 8 }} /> : null}
                  {canSchedule ? <Button small title="Delete" kind="danger" onPress={() => Alert.alert("Delete item", 'Delete "' + i.title + '" from the schedule?', [{ text: "Cancel", style: "cancel" }, { text: "Delete", style: "destructive", onPress: () => setSched((s) => ({ ...s, items: s.items.filter((x) => x.id !== i.id) })) }])} /> : null}
                </View> : null}
              </View>
            </View>
            {after.map(holView)}
          </View>
        );
      })}

      <ScheduleForm visible={editing !== null} item={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSave={(item) => {
        setSched((s) => ({ ...s, items: s.items.some((x) => x.id === item.id) ? s.items.map((x) => x.id === item.id ? item : x) : [...s.items, item] }));
        setEditing(null);
      }} />
      <RenameModal visible={renaming} value={sched.sessionName} onClose={() => setRenaming(false)} onSave={(name) => { setSched((s) => ({ ...s, sessionName: name || "Session schedule" })); setRenaming(false); }} />
      <Modal visible={!!pending} transparent animationType="fade" onRequestClose={() => setPending(null)}>
        <View style={a.modalBg}><View style={a.modal}>
          <Text style={st.h2}>Import schedule</Text>
          <Text style={st.body}>Found {pending?.items.length} items in “{pending?.sessionName}”.</Text>
          <Text style={[st.muted, { marginTop: 6 }]}>Replace the current schedule, or add these items to it?</Text>
          <View style={[st.row, { justifyContent: "flex-end", marginTop: 16 }]}>
            <Button small title="Cancel" kind="secondary" onPress={() => setPending(null)} style={{ marginRight: 8 }} />
            <Button small title="Add to current" kind="secondary" onPress={() => { if (pending) setSched((s) => ({ ...s, items: [...s.items, ...pending.items.map((x) => ({ ...x, id: uid("item") }))] })); setPending(null); }} style={{ marginRight: 8 }} />
            <Button small title="Replace schedule" onPress={() => { if (pending) update((p) => ({ ...p, schedule: pending })); setPending(null); }} />
          </View>
        </View></View>
      </Modal>
    </View>
  );
}

function ChoiceRow({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 2 }}>
      {options.map(([k, label]) => (
        <Pressable key={k} onPress={() => onChange(k)} style={[a.pill, value === k && a.pillActive]}>
          <Text style={[a.pillText, value === k && a.pillTextActive]}>{label}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

function ScheduleForm({ visible, item, onClose, onSave }: { visible: boolean; item: ScheduleItem | null; onClose: () => void; onSave: (i: ScheduleItem) => void }) {
  const blank: ScheduleItem = { id: "", week: 1, day: "Monday", date: "", start: "08:00", end: "09:00", type: "class", title: "", unitId: "", location: "", notes: "", done: false };
  const [f, setF] = useState<ScheduleItem>(blank);
  useEffect(() => { if (visible) setF(item ? { ...item } : { ...blank, id: uid("item") }); }, [visible, item]);
  const set = (k: keyof ScheduleItem, v: string | number) => setF((p) => ({ ...p, [k]: v }));
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ padding: 18, paddingTop: 28 }} keyboardShouldPersistTaps="handled">
          <Text style={st.h1}>{item ? "Edit schedule item" : "Add schedule item"}</Text>
          <Text style={st.label}>Title</Text>
          <TextInput style={st.input} value={f.title} onChangeText={(v) => set("title", v)} maxLength={160} />
          <Text style={st.label}>Week</Text>
          <TextInput style={st.input} keyboardType="number-pad" value={String(f.week)} onChangeText={(v) => set("week", Math.max(1, parseInt(v || "1", 10) || 1))} />
          <Text style={st.label}>Day</Text>
          <ChoiceRow value={f.day} onChange={(v) => set("day", v)} options={DAYS.map((d) => [d, d] as [string, string])} />
          <Text style={st.label}>Date (optional, YYYY-MM-DD)</Text>
          <TextInput style={st.input} value={f.date} onChangeText={(v) => set("date", v)} placeholder="2027-01-04" placeholderTextColor="#8a96aa" />
          <Text style={st.label}>Type</Text>
          <ChoiceRow value={f.type} onChange={(v) => set("type", v as ItemType)} options={TYPES.map((t) => [t.key, t.label] as [string, string])} />
          <View style={{ flexDirection: "row" }}>
            <View style={{ flex: 1, marginRight: 8 }}><Text style={st.label}>Start (HH:MM)</Text><TextInput style={st.input} value={f.start} onChangeText={(v) => set("start", v)} /></View>
            <View style={{ flex: 1 }}><Text style={st.label}>End (HH:MM)</Text><TextInput style={st.input} value={f.end} onChangeText={(v) => set("end", v)} /></View>
          </View>
          <Text style={st.label}>Location (optional)</Text>
          <TextInput style={st.input} value={f.location} onChangeText={(v) => set("location", v)} />
          <Text style={st.label}>Instructor(s) (optional)</Text>
          <TextInput style={st.input} value={f.instructor || ""} onChangeText={(v) => set("instructor", v)} placeholder="e.g., MPO Kushner, Squad Leaders" placeholderTextColor="#8a96aa" />
          <Text style={st.label}>Linked study unit</Text>
          <ChoiceRow value={f.unitId} onChange={(v) => set("unitId", v)} options={[["", "None"], ...units.map((u) => [u.id, "Unit " + u.number + " · " + u.title] as [string, string])]} />
          <Text style={st.label}>Notes (optional)</Text>
          <TextInput style={[st.input, { minHeight: 80, textAlignVertical: "top" }]} multiline value={f.notes} onChangeText={(v) => set("notes", v)} />
          <View style={[st.row, { justifyContent: "flex-end", marginTop: 18 }]}>
            <Button title="Cancel" kind="secondary" onPress={onClose} style={{ marginRight: 8 }} />
            <Button title="Save item" onPress={() => { if (!f.title.trim()) { Alert.alert("Schedule item", "Enter a title."); return; } onSave({ ...f, title: f.title.trim() }); }} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

function RenameModal({ visible, value, onClose, onSave }: { visible: boolean; value: string; onClose: () => void; onSave: (v: string) => void }) {
  const [name, setName] = useState(value);
  useEffect(() => { if (visible) setName(value); }, [visible, value]);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={a.modalBg}><View style={a.modal}>
        <Text style={st.h2}>Rename session</Text>
        <TextInput style={st.input} value={name} onChangeText={setName} maxLength={120} />
        <View style={[st.row, { justifyContent: "flex-end", marginTop: 16 }]}>
          <Button small title="Cancel" kind="secondary" onPress={onClose} style={{ marginRight: 8 }} />
          <Button small title="Save" onPress={() => onSave(name.trim())} />
        </View>
      </View></View>
    </Modal>
  );
}

/* ---------------- Exams ---------------- */
type QuizItem = { q: Question; unit: Unit };
type QuizState = {
  label: string; scope: string; items: QuizItem[]; index: number; selected: number | null; checked: boolean;
  answers: { id: string; selected: number | null; correct: boolean }[]; finished: boolean; timed: boolean; secondsLeft: number; timeUp: boolean; correct: number;
};

function weakUnits(state: AppState) {
  return units.filter((u) => {
    const missedHere = u.questions.some((q) => state.missed[q.id]);
    const s = state.quizzes[u.id];
    return missedHere || (s && s.total > 0 && s.correct / s.total < 0.8);
  });
}

function ExamScreen({ initialUnit, state, update, go, commander }: ScreenProps & { initialUnit?: string; commander: boolean }) {
  const [scope, setScope] = useState(initialUnit ?? "all");
  const [count, setCount] = useState("20");
  const [timed, setTimed] = useState("no");
  const [minutes, setMinutes] = useState("20");
  const [quiz, setQuiz] = useState<QuizState | null>(null);
  const quizRef = useRef<QuizState | null>(null);
  quizRef.current = quiz;

  const finish = (timeUp: boolean) => {
    const qz = quizRef.current;
    if (!qz || qz.finished) return;
    const answers = [...qz.answers];
    if (answers.length === qz.index) {
      const cur = qz.items[qz.index].q;
      answers.push({ id: cur.id, selected: qz.checked ? qz.selected : null, correct: qz.checked && qz.selected === cur.correctIndex });
    }
    while (answers.length < qz.items.length) {
      const cur = qz.items[answers.length].q;
      answers.push({ id: cur.id, selected: null, correct: false });
    }
    const correct = answers.filter((x) => x.correct).length;
    const total = qz.items.length;
    update((p) => {
      const quizzes = { ...p.quizzes };
      if (qz.scope !== "all" && qz.scope !== "weak") quizzes[qz.scope] = { correct, total, at: new Date().toISOString() };
      else {
        const byUnit: Record<string, { correct: number; total: number }> = {};
        qz.items.forEach((it, idx) => {
          const k = it.unit.id;
          byUnit[k] = byUnit[k] ?? { correct: 0, total: 0 };
          byUnit[k].total++;
          if (answers[idx]?.correct) byUnit[k].correct++;
        });
        Object.keys(byUnit).forEach((k) => { quizzes[k] = { ...byUnit[k], at: new Date().toISOString() }; });
      }
      const attempts = [...p.attempts, { label: qz.label, correct, total, timed: qz.timed, at: new Date().toISOString() }].slice(-50);
      return { ...p, quizzes, attempts };
    });
    setQuiz({ ...qz, answers, correct, finished: true, timeUp });
  };

  useEffect(() => {
    if (!quiz || quiz.finished || !quiz.timed) return;
    const t = setInterval(() => {
      setQuiz((q) => (q && !q.finished ? { ...q, secondsLeft: q.secondsLeft - 1 } : q));
    }, 1000);
    return () => clearInterval(t);
  }, [quiz?.timed, quiz?.finished, !!quiz]);

  useEffect(() => {
    if (quiz && quiz.timed && !quiz.finished && quiz.secondsLeft <= 0) finish(true);
  }, [quiz?.secondsLeft]);

  const start = (sc: string) => {
    let pool: QuizItem[] = [];
    let label = "";
    if (sc === "all") { units.forEach((u) => u.questions.forEach((q) => pool.push({ q, unit: u }))); label = "Mixed exam — all units"; }
    else if (sc === "weak") {
      const weak = new Set(weakUnits(state).map((u) => u.id));
      units.forEach((u) => u.questions.forEach((q) => { if (state.missed[q.id] || weak.has(u.id)) pool.push({ q, unit: u }); }));
      label = "Weak-area review";
      if (!pool.length) { Alert.alert("Weak-area review", "No weak areas yet. Take an exam first."); return; }
    } else {
      const u = unitById(sc);
      if (!u) return;
      pool = u.questions.map((q) => ({ q, unit: u }));
      label = "Unit " + u.number + " · " + u.title;
    }
    if (!commander) pool = pool.filter((x) => !(Core.unitLocked(academyOf(state), x.unit.id, GROUPS) || Core.locked(academyOf(state), "quiz:" + x.unit.id)));
    if (!pool.length) { Alert.alert("Practice exam", "No unlocked questions are available for this exam."); return; }
    pool = shuffle(pool);
    if (count !== "all") pool = pool.slice(0, Math.min(parseInt(count, 10) || 20, pool.length));
    setQuiz({ label, scope: sc, items: pool, index: 0, selected: null, checked: false, answers: [], finished: false, timed: timed === "yes", secondsLeft: (parseInt(minutes, 10) || 20) * 60, timeUp: false, correct: 0 });
  };

  const letters = ["A", "B", "C", "D"];

  if (quiz && quiz.finished) {
    return (
      <View>
        <PageHead eyebrow="Practice Exam Results" title={quiz.label} desc={quiz.timeUp ? "Time expired. Unanswered questions are counted as incorrect." : undefined} />
        <Card style={{ alignItems: "center" }}>
          <Text style={a.score}>{quiz.correct} / {quiz.items.length}</Text>
          <Text style={st.muted}>{pct(quiz.correct, quiz.items.length)}% correct</Text>
          <View style={[st.row, { justifyContent: "center", marginTop: 12 }]}>
            <Button title="New exam" onPress={() => setQuiz(null)} style={{ marginRight: 8, marginTop: 6 }} />
            {Object.keys(state.missed).length ? <Button title="Review weak areas" kind="secondary" onPress={() => { setQuiz(null); setTimeout(() => start("weak"), 0); }} style={{ marginRight: 8, marginTop: 6 }} /> : null}
            <Button title="Study materials" kind="secondary" onPress={() => go({ tab: "study" })} style={{ marginTop: 6 }} />
          </View>
        </Card>
        <Card>
          <Text style={st.h2}>Answer review</Text>
          {quiz.items.map((it, idx) => {
            const ans = quiz.answers[idx] ?? { selected: null, correct: false };
            return (
              <View key={it.q.id + idx} style={a.review}>
                <View style={st.row}><Chip label={ans.correct ? "Correct" : "Incorrect"} tone={ans.correct ? "ok" : "bad"} /><Chip label={"Unit " + it.unit.number} /></View>
                <Text style={[st.body, { fontWeight: "700", marginTop: 6 }]}>{idx + 1}. {it.q.prompt}</Text>
                <Text style={[st.body, { marginTop: 4 }]}>Your answer: {ans.selected === null ? "Not answered" : letters[ans.selected] + ". " + it.q.choices[ans.selected]}</Text>
                <Text style={st.body}>Correct answer: {letters[it.q.correctIndex]}. {it.q.choices[it.q.correctIndex]}</Text>
                <Text style={[st.body, { marginTop: 4 }]}>{it.q.explanation}</Text>
                <CitationLine citation={it.q.citation} />
              </View>
            );
          })}
        </Card>
      </View>
    );
  }

  if (quiz) {
    const it = quiz.items[quiz.index];
    const q = it.q;
    const mm = Math.floor(Math.max(0, quiz.secondsLeft) / 60), ss = Math.max(0, quiz.secondsLeft) % 60;
    return (
      <View>
        <PageHead eyebrow="Practice Exam" title={quiz.label} />
        <Card>
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
            <Text style={st.muted}>Question {quiz.index + 1} of {quiz.items.length} · Unit {it.unit.number}</Text>
            <Text style={[a.timer, quiz.timed && quiz.secondsLeft <= 60 && { color: C.bad }]}>{quiz.timed ? mm + ":" + (ss < 10 ? "0" : "") + ss : "Untimed"}</Text>
          </View>
          <Progress value={pct(quiz.index + (quiz.checked ? 1 : 0), quiz.items.length)} style={{ marginBottom: 14 }} />
          <Text style={a.prompt}>{q.prompt}</Text>
          {q.choices.map((c, i) => {
            let extra = {};
            if (quiz.checked) { if (i === q.correctIndex) extra = { borderColor: C.ok, backgroundColor: C.okSoft }; else if (i === quiz.selected) extra = { borderColor: C.bad, backgroundColor: C.badSoft }; }
            else if (i === quiz.selected) extra = { borderColor: C.navy, backgroundColor: "#f1f5f9" };
            return (
              <Pressable key={i} disabled={quiz.checked} onPress={() => setQuiz({ ...quiz, selected: i })} style={[a.choice, extra]}>
                <View style={a.letter}><Text style={a.letterText}>{letters[i]}</Text></View>
                <Text style={[st.body, { flex: 1 }]}>{c}</Text>
              </Pressable>
            );
          })}
          {quiz.checked ? (
            <View style={a.explain}>
              <Text style={{ fontWeight: "700", color: C.navy }}>{quiz.selected === q.correctIndex ? "Correct." : "Incorrect. Correct answer: " + letters[q.correctIndex] + "."}</Text>
              <Text style={[st.body, { marginTop: 6 }]}>{q.explanation}</Text>
              <CitationLine citation={q.citation} />
            </View>
          ) : null}
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 14 }}>
            <Button title="End exam" kind="secondary" onPress={() => (quiz.answers.length ? finish(false) : setQuiz(null))} />
            {quiz.checked ? (
              <Button title={quiz.index + 1 < quiz.items.length ? "Next question" : "See results"} onPress={() => {
                if (quiz.index + 1 < quiz.items.length) setQuiz({ ...quiz, index: quiz.index + 1, selected: null, checked: false });
                else finish(false);
              }} />
            ) : (
              <Button title="Check answer" disabled={quiz.selected === null} onPress={() => {
                if (quiz.selected === null) return;
                const ok = quiz.selected === q.correctIndex;
                const answers = [...quiz.answers];
                answers[quiz.index] = { id: q.id, selected: quiz.selected, correct: ok };
                update((p) => { const missed = { ...p.missed }; if (ok) delete missed[q.id]; else missed[q.id] = true; return { ...p, missed }; });
                setQuiz({ ...quiz, checked: true, answers });
              }} />
            )}
          </View>
        </Card>
      </View>
    );
  }

  const missedCount = Object.keys(state.missed).length;
  const weak = weakUnits(state);
  return (
    <View>
      <PageHead eyebrow="Interactive Practice Exams" title="Practice exams" desc="Choose a unit or a mixed exam, timed or untimed. Every answer shows an explanation with its Virginia statutory or constitutional citation." />
      <Card>
        <Text style={st.h2}>Set up an exam</Text>
        <Text style={st.label}>Question set</Text>
        <ChoiceRow value={scope} onChange={setScope} options={[["all", "Mixed — all units"], ["weak", "Weak-area review" + (missedCount ? " (" + missedCount + ")" : "")], ...units.map((u) => [u.id, "Unit " + u.number + " · " + u.title] as [string, string])]} />
        <Text style={st.label}>Number of questions</Text>
        <ChoiceRow value={count} onChange={setCount} options={[["10", "10"], ["20", "20"], ["35", "35"], ["all", "All available"]]} />
        <Text style={st.label}>Timing</Text>
        <ChoiceRow value={timed} onChange={setTimed} options={[["no", "Untimed"], ["yes", "Timed"]]} />
        <Text style={st.label}>Minutes (timed)</Text>
        <ChoiceRow value={minutes} onChange={setMinutes} options={[["10", "10"], ["20", "20"], ["30", "30"], ["45", "45"]]} />
        <Button title="Start exam" onPress={() => start(scope)} style={{ marginTop: 16, alignSelf: "flex-start" }} />
        <Text style={[st.muted, { fontSize: 13, marginTop: 10 }]}>Weak-area review draws from questions answered incorrectly and units with a last score below 80%.</Text>
      </Card>
      <Card>
        <Text style={st.h2}>Recent attempts</Text>
        {state.attempts.length ? state.attempts.slice(-6).reverse().map((x, i) => (
          <View key={i} style={{ marginBottom: 10 }}>
            <Text style={{ fontWeight: "700", color: C.navy }}>{x.label}</Text>
            <Text style={[st.muted, { fontSize: 12 }]}>{new Date(x.at).toLocaleString()}{x.timed ? " · timed" : ""}</Text>
            <View style={[st.row, { marginTop: 4 }]}><Progress value={pct(x.correct, x.total)} style={{ flex: 1, marginRight: 8 }} /><Text style={{ fontWeight: "700" }}>{x.correct}/{x.total}</Text></View>
          </View>
        )) : <Text style={st.muted}>No exams taken yet.</Text>}
      </Card>
      <Card>
        <Text style={st.h2}>Mastery by unit</Text>
        {weak.length ? <Text style={[st.muted, { fontSize: 13, marginBottom: 6 }]}>Units to review: {weak.map((u) => "Unit " + u.number).join(", ")}</Text> : null}
        {units.map((u) => {
          const s = state.quizzes[u.id];
          const p = s && s.total ? pct(s.correct, s.total) : null;
          return (
            <Pressable key={u.id} onPress={() => go({ tab: "study", unitId: u.id })} style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#edf0f5" }}>
              <Text style={a.link}>Unit {u.number} · {u.title}</Text>
              <View style={[st.row, { marginTop: 4 }]}><Progress value={p ?? 0} style={{ flex: 1, marginRight: 8 }} /><Text style={p === null ? st.muted : { fontWeight: "700" }}>{p === null ? "—" : p + "%"}</Text></View>
            </Pressable>
          );
        })}
      </Card>
    </View>
  );
}

/* ---------------- Flashcards ---------------- */
function FlashcardScreen({ initialUnit, state, update, commander }: { initialUnit?: string; state: AppState; update: (fn: (p: AppState) => AppState) => void; commander: boolean }) {
  const [unit, setUnit] = useState(initialUnit ?? "all");
  const [filter, setFilter] = useState("all");
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [order, setOrder] = useState<string[] | null>(null);

  const deck = useMemo(() => {
    let cards: { c: Unit["cards"][number]; u: Unit }[] = [];
    units.forEach((u) => { if (unit !== "all" && u.id !== unit) return; if (!commander && (Core.unitLocked(academyOf(state), u.id, GROUPS) || Core.locked(academyOf(state), "cards:" + u.id))) return; u.cards.forEach((c) => cards.push({ c, u })); });
    if (filter === "review") cards = cards.filter((x) => !state.known[x.c.id]);
    if (filter === "known") cards = cards.filter((x) => !!state.known[x.c.id]);
    if (order) { const pos = new Map(order.map((id, i) => [id, i])); cards = [...cards].sort((x, y) => (pos.get(x.c.id) ?? 0) - (pos.get(y.c.id) ?? 0)); }
    return cards;
  }, [unit, filter, state.known, order]);

  const allInScope = units.filter((u) => unit === "all" || u.id === unit).flatMap((u) => u.cards);
  const knownCount = allInScope.filter((c) => state.known[c.id]).length;
  const idx = Math.min(index, Math.max(0, deck.length - 1));
  const cur = deck[idx];
  const move = (d: number) => { if (!deck.length) return; setIndex((idx + d + deck.length) % deck.length); setFlipped(false); };

  return (
    <View>
      <PageHead eyebrow="Flashcards" title="Flashcards" desc="Flip each card, then mark it known or keep it in review. Progress is saved on this device." />
      <Text style={st.label}>Unit</Text>
      <ChoiceRow value={unit} onChange={(v) => { setUnit(v); setIndex(0); setFlipped(false); }} options={[["all", "All units"], ...units.map((u) => [u.id, "Unit " + u.number + " · " + u.title] as [string, string])]} />
      <Text style={st.label}>Show</Text>
      <View style={st.row}>
        <View style={{ flex: 1 }}><ChoiceRow value={filter} onChange={(v) => { setFilter(v); setIndex(0); setFlipped(false); }} options={[["all", "All cards"], ["review", "Needs review"], ["known", "Known"]]} /></View>
        <Button small title="Shuffle" kind="secondary" onPress={() => { setOrder(shuffle(allInScope.map((c) => c.id))); setIndex(0); setFlipped(false); }} />
      </View>
      <View style={[st.row, { marginTop: 14, marginBottom: 10 }]}>
        <Text style={[st.muted, { marginRight: 8 }]}>{knownCount} of {allInScope.length} marked known</Text>
        <Progress value={pct(knownCount, allInScope.length)} style={{ flex: 1, marginRight: 8 }} />
        <Text style={{ fontWeight: "700" }}>{pct(knownCount, allInScope.length)}%</Text>
      </View>
      {!cur ? <Card><Text style={st.muted}>No flashcards match this filter.</Text></Card> : (
        <Pressable onPress={() => setFlipped(!flipped)} style={[a.flash, flipped && a.flashBack]}>
          <Text style={[a.flashSide, flipped && { color: C.gold2 }]}>{flipped ? "ANSWER" : "QUESTION"} · UNIT {cur.u.number} · CARD {idx + 1} OF {deck.length}</Text>
          <Text style={[a.flashText, flipped && { color: "#fff", fontSize: 17, textAlign: "left" }]}>{flipped ? cur.c.back : cur.c.front}</Text>
          {flipped ? <CitationLine citation={cur.c.citation} /> : <Text style={[st.muted, { marginTop: 18 }]}>Tap the card to reveal the answer</Text>}
        </Pressable>
      )}
      {cur ? (
        <View style={{ marginTop: 14 }}>
          <View style={[st.row, { justifyContent: "center" }]}>
            <Button title="Needs review" kind="secondary" onPress={() => { update((p) => { const known = { ...p.known }; delete known[cur.c.id]; return { ...p, known }; }); move(1); }} style={{ marginRight: 8 }} />
            <Button title={state.known[cur.c.id] ? "Known ✓" : "Mark known"} kind="gold" onPress={() => { update((p) => ({ ...p, known: { ...p.known, [cur.c.id]: true } })); if (filter !== "known") move(1); }} />
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 10 }}>
            <Button title="← Previous" kind="secondary" onPress={() => move(-1)} />
            <Button title="Next →" kind="secondary" onPress={() => move(1)} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

/* ---------------- Reference ---------------- */
function ReferenceScreen({ state, commander }: { state: AppState; commander: boolean }) {
  const [q, setQ] = useState("");
  const ql = q.trim().toLowerCase();
  return (
    <View>
      <PageHead eyebrow="Reference & Handbook" title="Reference & handbook" desc="Quick-reference guides drawn from the Virginia Law Enforcement & Sheriff's Office Handbook, the full handbook PDF, and official source links." />
      <PledgeOfAllegiance />
      <View style={a.handbook}>
        <Text style={a.handbookTitle}>Virginia Law Enforcement & Sheriff's Office Handbook</Text>
        <Text style={a.handbookText}>Statutes, field procedures, radio communications, emergency resources, and detachable reminder cards. Bundled inside the app for offline use (32 pages).</Text>
        <Button title="Open handbook (PDF)" kind="gold" onPress={openHandbook} style={{ alignSelf: "flex-start", marginTop: 8 }} />
      </View>
      <TextInput style={st.input} placeholder="Search quick reference" placeholderTextColor="#8a96aa" value={q} onChangeText={setQ} />
      <View style={{ height: 14 }} />
      {handbook.map((sec) => {
        const rows = sec.rows.filter((r) => !ql || (sec.title + " " + r[0] + " " + r[1]).toLowerCase().includes(ql));
        if (!rows.length) return null;
        if (!commander && Core.locked(academyOf(state), "handbook:" + sec.id)) return <Card key={sec.id}><Text style={st.h3}>{sec.title}</Text><Chip label={"🔒 " + Core.LOCK_LABEL} tone="bad" /></Card>;
        return (
          <Card key={sec.id}>
            <Text style={st.eyebrow}>{sec.part.toUpperCase()}</Text>
            <Text style={st.h3}>{sec.title}</Text>
            {sec.intro ? <Text style={[st.muted, { fontSize: 13, marginTop: 4 }]}>{sec.intro}</Text> : null}
            {rows.map((r, i) => (
              <View key={i} style={a.refRow}>
                <Text style={a.refKey}>{r[0]}</Text>
                <Text style={[st.body, { flex: 1 }]}>{r[1]}</Text>
              </View>
            ))}
          </Card>
        );
      })}
      <Text style={[st.h2, { marginTop: 10 }]}>Official Reference Library</Text>
      <Text style={[st.muted, { fontSize: 13, marginBottom: 8 }]}>External links open official sources and need an internet connection.</Text>
      {library.map((g) => (
        <Card key={g.id}>
          <Text style={st.h3}>{g.title}</Text>
          {g.entries.map((e) => (
            <View key={e.href + e.title} style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#edf0f5" }}>
              <Text style={a.link} onPress={() => Linking.openURL(e.href).catch(() => {})}>{e.title}</Text>
              <Text style={[st.muted, { fontSize: 13, marginTop: 2 }]}>{e.detail}</Text>
            </View>
          ))}
        </Card>
      ))}
      <Text style={[st.h2, { marginTop: 10 }]}>IT & Source Code (GitHub)</Text>
      <Card>
        <Text style={a.link} onPress={() => Linking.openURL("https://github.com/ClayFolks/fairfax-cja-academy-prep").catch(() => {})}>IT & Source Code (GitHub)</Text>
        <Text style={[st.muted, { fontSize: 13, marginTop: 2 }]}>Source code and release package for Fairfax County IT review: https://github.com/ClayFolks/fairfax-cja-academy-prep</Text>
      </Card>
    </View>
  );
}

/* ---------------- Settings ---------------- */
function SettingsScreen({ state, update, onBack }: { state: AppState; update: (fn: (p: AppState) => AppState) => void; onBack: () => void }) {
  const restore = async () => {
    try {
      const obj = await importJson();
      if (obj === null) return;
      const o = obj as Record<string, unknown>;
      const d = (o.format === "va-academy-prep-backup" ? o.data : o) as Partial<AppState> | undefined;
      if (!d || typeof d !== "object") { Alert.alert("Restore backup", "That file is not a VA Academy Prep backup."); return; }
      const fresh: AppState = { ...emptyState(), ...d };
      if (fresh.schedule) fresh.schedule = parseScheduleImport(fresh.schedule);
      update(() => migrateAppState(fresh));
      Alert.alert("Restore backup", "Backup restored.");
    } catch { Alert.alert("Restore backup", "That file is not valid JSON."); }
  };
  return (
    <View>
      <Pressable onPress={onBack}><Text style={a.back}>← Home</Text></Pressable>
      <PageHead eyebrow="Backup & Settings" title="Backup & settings" desc="Progress, flashcard status, exam history, and the schedule are stored only on this device. Backups use the same JSON format as the web app." />
      <Card>
        <Text style={st.h2}>Backup and restore</Text>
        <View style={st.row}>
          <Button title="Share backup (JSON)" onPress={() => exportJson("va-academy-prep-backup.json", { format: "va-academy-prep-backup", version: 1, exportedAt: new Date().toISOString(), data: { ...state, schedule: currentSchedule(state) } })} style={{ marginRight: 8, marginTop: 6 }} />
          <Button title="Restore backup (JSON)" kind="secondary" onPress={restore} style={{ marginTop: 6 }} />
        </View>
      </Card>
      <Card>
        <Text style={st.h2}>Academy & Training Reference Notice</Text>
        <Text style={[st.body, { marginBottom: 8 }]}>Fairfax County Criminal Justice Academy Prep · 4th Edition</Text>
        <Text style={st.body}>{NOTICE}.</Text>
        <Text style={[st.muted, { marginTop: 8 }]}>The Fairfax County Criminal Justice Academy (FCCJA) is an official Virginia Department of Criminal Justice Services (DCJS)–chartered government law enforcement and corrections training academy. It serves its member agencies: the Fairfax County Police Department, Fairfax County Sheriff's Office, Town of Vienna Police Department, and Town of Herndon Police Department. Statutory text and agency policies are subject to legislative and administrative updates. Recruits and officers should always verify current statutory language on the Virginia Legislative Information System (law.lis.virginia.gov) and follow current Fairfax County CJA and member-agency General Orders / SOPs.</Text>
      </Card>
      <Card>
        <Text style={st.h2}>IT & Source Code (GitHub)</Text>
        <Text style={st.muted}>Source code and release package for Fairfax County IT review.</Text>
        <Text style={[a.link, { marginTop: 8 }]} onPress={() => Linking.openURL("https://github.com/ClayFolks/fairfax-cja-academy-prep").catch(() => {})}>IT & Source Code (GitHub)</Text>
        <Text style={[st.muted, { fontSize: 13, marginTop: 2 }]}>https://github.com/ClayFolks/fairfax-cja-academy-prep</Text>
      </Card>
      <Card>
        <Text style={st.h2}>Reset</Text>
        <Text style={[st.muted, { marginBottom: 10 }]}>Clear study progress and exam history on this device. The schedule is managed separately in the Schedule tab.</Text>
        <Button title="Reset study progress" kind="danger" onPress={() => Alert.alert("Reset study progress", "Clear flashcard progress, exam history, and read markers?", [{ text: "Cancel", style: "cancel" }, { text: "Reset", style: "destructive", onPress: () => update((p) => ({ ...emptyState(), schedule: p.schedule })) }])} style={{ alignSelf: "flex-start" }} />
      </Card>
    </View>
  );
}

const a = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.navy },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingTop: 28, paddingBottom: 12, backgroundColor: C.navy },
  logo: { width: 40, height: 40, borderRadius: 8, marginRight: 12 },
  brand: { color: "#fff", fontSize: 19, fontWeight: "700" },
  brandSub: { color: C.gold2, fontSize: 11, letterSpacing: 1.2, marginTop: 2 },
  settingsBtn: { borderWidth: 1, borderColor: "rgba(255,255,255,0.35)", borderRadius: 6, paddingHorizontal: 10, paddingVertical: 6 },
  settingsText: { color: "#fff", fontWeight: "600", fontSize: 13 },
  notice: { backgroundColor: "#0b1220", paddingVertical: 6, paddingHorizontal: 14, borderBottomWidth: 3, borderBottomColor: C.gold },
  noticeText: { color: "#cbd5e1", fontSize: 11.5, textAlign: "center", lineHeight: 16 },
  content: { padding: 16, paddingBottom: 32, backgroundColor: C.bg, flexGrow: 1 },
  footer: { color: C.muted, fontSize: 12, marginTop: 12, lineHeight: 17 },
  tabbarWrap: { backgroundColor: C.navy },
  tabbar: { flexDirection: "row", flexGrow: 1, justifyContent: "space-around", backgroundColor: C.navy, borderTopWidth: 3, borderTopColor: C.gold },
  tab: { minWidth: 72, alignItems: "center", paddingVertical: 9, paddingHorizontal: 8 },
  tabActive: { backgroundColor: "rgba(201,162,74,0.14)" },
  tabNum: { color: "#94a3b8", fontSize: 10, letterSpacing: 1 },
  tabText: { color: "#cbd5e1", fontSize: 10.5, fontWeight: "700", marginTop: 2 },
  tabTextActive: { color: C.gold2 },
  hero: { backgroundColor: C.navy, borderRadius: 14, padding: 20, marginBottom: 14, borderBottomWidth: 4, borderBottomColor: C.gold },
  heroEyebrow: { color: C.gold2, fontWeight: "700", letterSpacing: 1.2, fontSize: 11, marginBottom: 8 },
  heroTitle: { color: "#fff", fontSize: 25, fontWeight: "700", lineHeight: 32 },
  heroText: { color: "#d5deeb", marginTop: 10, lineHeight: 22 },
  heroStats: { flexDirection: "row", flexWrap: "wrap", marginTop: 14, marginHorizontal: -4 },
  heroStat: { flexBasis: "46%", flexGrow: 1, margin: 4, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: "rgba(226,196,120,0.35)", backgroundColor: "rgba(255,255,255,0.06)" },
  heroStatValue: { color: C.gold2, fontSize: 24, fontWeight: "700" },
  heroStatLabel: { color: "#d5deeb", fontSize: 13 },
  feature: { borderTopWidth: 3, borderTopColor: C.gold },
  go: { color: C.goldInk, fontWeight: "700", marginTop: 8 },
  unitNum: { width: 44, height: 44, borderRadius: 8, backgroundColor: C.navy, alignItems: "center", justifyContent: "center", marginRight: 12 },
  unitNumText: { color: C.gold2, fontWeight: "700", fontSize: 16 },
  back: { color: "#1d4e89", fontWeight: "600", marginBottom: 10 },
  segRow: { flexDirection: "row", borderBottomWidth: 2, borderBottomColor: C.line, marginBottom: 14 },
  seg: { paddingVertical: 10, paddingHorizontal: 10, borderBottomWidth: 3, borderBottomColor: "transparent", marginBottom: -2 },
  segActive: { borderBottomColor: C.gold },
  segText: { color: C.slate, fontWeight: "700" },
  segTextActive: { color: C.navy },
  note: { borderLeftWidth: 3, borderLeftColor: C.gold, paddingLeft: 12, marginBottom: 18 },
  weekHead: { backgroundColor: C.navy, paddingHorizontal: 14, paddingVertical: 10, borderTopLeftRadius: 8, borderTopRightRadius: 8, flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 4, columnGap: 12, justifyContent: "space-between", marginTop: 12 },
  weekHeadText: { color: "#fff", fontWeight: "700", fontSize: 16, flexShrink: 1 },
  weekHeadSub: { color: "#cbd5e1", fontSize: 13 },
  dayHead: { backgroundColor: "#e9edf3", paddingHorizontal: 14, paddingVertical: 6, borderLeftWidth: 1, borderRightWidth: 1, borderColor: C.line },
  dayHeadText: { color: C.slate, fontWeight: "700", fontSize: 12, letterSpacing: 1 },
  schedItem: { flexDirection: "row", backgroundColor: "#fff", borderWidth: 1, borderColor: C.line, borderLeftWidth: 4, padding: 12 },
  checkbox: { width: 24, height: 24, borderRadius: 5, borderWidth: 2, borderColor: C.navy, alignItems: "center", justifyContent: "center", marginRight: 12, marginTop: 2 },
  checkboxOn: { backgroundColor: C.navy },
  checkboxMark: { color: "#fff", fontWeight: "700", fontSize: 14 },
  schedTime: { color: C.slate, fontWeight: "600", fontSize: 13 },
  schedTitle: { fontWeight: "600", fontSize: 16, color: C.navy, marginTop: 2 },
  schedDone: { textDecorationLine: "line-through", color: C.muted },
  link: { color: "#1d4e89", fontWeight: "600", marginTop: 6 },
  pill: { borderWidth: 1, borderColor: C.lineStrong, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7, marginRight: 6, backgroundColor: "#fff" },
  pillActive: { backgroundColor: C.navy, borderColor: C.navy },
  pillText: { color: C.slate, fontWeight: "600", fontSize: 13 },
  pillTextActive: { color: "#fff" },
  modalBg: { flex: 1, backgroundColor: "rgba(15,23,42,0.55)", justifyContent: "center", padding: 18 },
  modal: { backgroundColor: "#fff", borderRadius: 12, padding: 18, borderTopWidth: 4, borderTopColor: C.gold },
  score: { fontSize: 44, fontWeight: "700", color: C.navy },
  review: { borderTopWidth: 1, borderTopColor: C.line, paddingVertical: 12 },
  timer: { fontWeight: "700", color: C.navy },
  prompt: { fontSize: 18, fontWeight: "600", color: C.navy, marginBottom: 14, lineHeight: 25 },
  choice: { flexDirection: "row", alignItems: "flex-start", borderWidth: 1.5, borderColor: C.lineStrong, borderRadius: 8, padding: 12, marginBottom: 10, backgroundColor: "#fff" },
  letter: { width: 28, height: 28, borderRadius: 6, backgroundColor: "#eef2f7", alignItems: "center", justifyContent: "center", marginRight: 10 },
  letterText: { fontWeight: "700", color: C.navy },
  explain: { borderWidth: 1, borderColor: C.line, borderLeftWidth: 4, borderLeftColor: C.gold, backgroundColor: "#fffdf7", borderRadius: 8, padding: 12, marginTop: 4 },
  flash: { minHeight: 280, backgroundColor: "#fff", borderWidth: 1, borderColor: C.line, borderTopWidth: 4, borderTopColor: C.gold, borderRadius: 12, padding: 22, alignItems: "center", justifyContent: "center" },
  flashBack: { backgroundColor: C.navy, borderColor: C.navy, borderTopColor: C.gold, alignItems: "stretch" },
  flashSide: { color: C.goldInk, fontWeight: "700", fontSize: 11, letterSpacing: 1.4, marginBottom: 14, textAlign: "center" },
  flashText: { fontSize: 20, color: C.navy, textAlign: "center", lineHeight: 28 },
  handbook: { backgroundColor: C.navy, borderRadius: 12, padding: 18, marginBottom: 14, borderBottomWidth: 4, borderBottomColor: C.gold },
  handbookTitle: { color: "#fff", fontSize: 20, fontWeight: "700" },
  handbookText: { color: "#d5deeb", marginTop: 6, lineHeight: 21 },
  refRow: { flexDirection: "row", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#edf0f5" },
  refKey: { width: 110, fontWeight: "700", color: C.navy, paddingRight: 8 },
});
