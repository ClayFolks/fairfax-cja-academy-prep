# Fairfax County Criminal Justice Academy Prep — Agency Handoff & Install Guide — 4th Edition

**Fairfax County Criminal Justice Academy · Academy Prep Study & Schedule Companion**

A free training and scheduling package for Fairfax County Criminal Justice Academy. Every feature is unlocked, with no account, license key, payment, or paywall. All 35 study units, quizzes, flashcards, practical checklists, the editable schedule tracker, and the handbook are complete and work offline.

> The Fairfax County Criminal Justice Academy (FCCJA) is an official Virginia Department of Criminal Justice Services (DCJS)–chartered government law enforcement and corrections training academy. It serves its member agencies: the Fairfax County Police Department, Fairfax County Sheriff's Office, Town of Vienna Police Department, and Town of Herndon Police Department. Statutory text and agency policies are subject to legislative and administrative updates. Recruits and officers should always verify current statutory language on the Virginia Legislative Information System (law.lis.virginia.gov) and follow current Fairfax County CJA and member-agency General Orders / SOPs.

---

## 1. What is in this package

| Folder / file | What it is |
| --- | --- |
| `pwa/` | Installable web app (Progressive Web App) for **iPhone, iPad, Android, and computers**. Works offline after the first load. |
| `mobile/` | Native **iOS and Android** project (Expo / React Native, TypeScript) with the same study data and features. Used to build App Store / TestFlight and Google Play / APK apps. |
| `handbook/` — Virginia LEO handbook PDF | The 32-page Virginia Law Enforcement & Sheriff's Office Handbook, Fairfax County Criminal Justice Academy edition (also bundled inside the PWA and the mobile app). |
| `shared/` | Shared study data (units, library, handbook quick reference, sample schedule, practical checklists) and the shared academy logic (`academy-core.js`: holidays, conflicts, timelapse, locks, checksum-verified update bundles). |
| `preview-desktop.png`, `preview-mobile.png` | Screenshots of the web app. |
| `AGENCY_HANDOFF_AND_INSTALL_GUIDE.md` / `.pdf` | This guide. |

### Features (same in the web app and the native app)

- **Study Materials** — 35 units grouped into eight modules: Constitutional Law, Miranda & Invocation; Virginia Criminal Law; Domestic Violence, Protective Orders, Juveniles & Crisis Custody; Arrest, Search & Seizure; Use of Force; Traffic & DUI; Court Structure, Documents, Evidence & Testimony; and Ethics, Professionalism, Reports, Liability & Exam Strategy. Each unit has study notes, key rules, citations flagged for verification, flashcards, and practice questions. Full-text search covers notes, flashcards, questions, statutes, and cases.
- **Schedule Tracker** — a sample session template (87 items: classes, PT sessions, practicals, written exams, and reading assignments). Add, edit, delete, check off, filter, rename the session, and import or export the schedule as JSON.
- **Practice Exams** — timed or untimed quizzes by unit, mixed across all units, or weak-area review, with explanations and citations.
- **Flashcards** — 208 cards with flip, "Mark known" / "Needs review", filters, and shuffle.
- **Practical Checklists** — eight skills checklists: Firearms Qualification, Emergency Vehicle Operations (EVOC), Defensive Tactics, Patrol Scenarios, Jail & Custody Scenarios, Legal & Report Writing, PT & Fitness Assessments, and Traffic Direction & Foot Pursuit (linked to the practical on Wednesday, December 30, 2026). Each checklist tracks checked items on the device and links to the scheduled practical assessments and their 1st, 2nd, and 3rd attempts.
- **Exam & Practical Schedule** — written exams and practicals published by the Commander, with dates, times, locations, pass thresholds, and retake attempt status.
- **Reference & Handbook** — 12 quick-reference sections, the full handbook PDF, and an Official Reference Library of links to the Code of Virginia, constitutions, DCJS outcomes, and court opinions.
- **Commander Console** — Instructor / Commander Mode (below).
- **Monthly Offline Update** — 30-day update status and checksum-verified update bundles (below).
- **Backup & Settings** — JSON backup/restore of progress and schedule, install instructions, and the academy and training reference notice.

All progress stays on the device (browser storage in the web app, on-device storage in the native app). Nothing is sent to a server.

---

## 2. Commander Mode (Instructor / Commander Console)

Open **Commander** in the header (web app) or the **Commander** button at the top right (native app), or use the Commander Console card on Home.

- **On-device Commander PIN setup.** There is no default PIN, and no PIN is shown on screen. The first time Commander Mode is opened on a device, the commander is prompted to create a Commander PIN (4–12 digits) and confirm it. The PIN is saved only on that device.
- **Change the PIN** anytime in Commander Console → Commander Settings → Commander PIN (4–12 digits). After a PIN is set, later visits simply ask for it, with no hint shown.
- Commander Mode stays active for the current browser tab (web) or app session (native). Use **Exit Commander Mode** to return to the Recruit view. While Commander Mode is on, the Commander can open locked items; recruits cannot.

### Exam & practical scheduling
Commander Console → **Exams & Retakes**:
- **Schedule written exam** / **Schedule practical**: title, kind, date (or week and day), start/end time, location, pass threshold, linked practical checklist, linked study unit, and whether it is published to recruits.
- **Edit / reschedule**, **Publish / Unpublish**, and **Delete** each assessment.
- Recruits see published assessments under **Exam & Practical Schedule**.

### 2nd and 3rd attempt management
- **2nd / 3rd attempts** on each assessment opens the attempt manager: status (pending, scheduled, passed, failed, excused/accommodated), score, attempt or retake date, retake window start and end, and accommodation notes for the 1st attempt, the **2nd attempt (retake)**, and the **3rd attempt (final remediation board)**.
- **Retake rules** set the remediation cooldown (days), the 2nd attempt window, the 3rd attempt window, the default pass threshold, and the remediation requirement separately for written exams and practicals.
- **Fill suggested retake windows** calculates windows from the rules, skipping weekends and holidays. **Suggest retake windows for failed attempts** fills windows for every failed attempt at once.
- Retake dates are checked by the holiday conflict detector and counted in the session timelapse, so retakes can be accommodated without breaking the session calendar.

### Lock & unlock course data
Commander Console → **Lock / Unlock**:
- Lock or unlock any of the **35 study units**, or just a unit's **notes**, **quiz**, or **flashcards**.
- Lock or unlock **modules (phases)**, **all practice exams**, **all flashcards**, the **exam & practical schedule**, **practical checklists** (all or individual), the **handbook**, and individual **handbook sections**.
- **Bulk by week**: lock or unlock the study units linked on a chosen schedule week.
- **Unlock All** clears every lock. **Lock all 35 units** locks every unit at once.
- Out of the box, **all 35 units and the handbook are unlocked**. In Recruit view, a locked item shows **"Locked by Academy Commander"** and cannot be opened until unlocked. Locks can be toggled live during a demonstration.

---

## 3. Mandatory monthly offline update (30 days)

Because the app runs fully offline, each device tracks a required update at least once every 30 days.

- The **Monthly offline update** bar on Home shows **Current**, **Due Soon** (within 5 days), or **Overdue** (after 30 days), with the bundle version, policy revision, last update date, next required date, and days left.
- When overdue, recruits see a **Mandatory monthly update required** gate until a valid bundle is imported. Commanders can still open the Commander Console.
- **Simulate 30-Day Overdue** (Commander Console → Monthly Updates) turns the gate on for demonstration; turn it off the same way, or import a bundle.

### Checksum-verified, versioned update bundles
A bundle is a `.json` file with format `fccja-academy-monthly-update`, `bundleVersion`, `policyRevision`, `issuedAt`, `expiresAt`, changelog, policy notes, schedule, exam/retake assessments, locks, session timelapse, closures, and a SHA-256 checksum. On import the app verifies the SHA-256 checksum, format, version, and expiration offline, rejects altered, corrupted, incomplete, or expired bundles, applies the schedule, exam/retake, lock, session, and policy updates, and restarts the 30-day clock. Recruits can choose a bundle file or paste the bundle JSON.

### Commander bundle generator
Commander Console → **Monthly Updates** → **Generate & download bundle** (native app: **Generate & share bundle**). The bundle contains the current schedule, exam and retake dates, lock state, session settings, closures, and policy notes. Distribute it offline by email, intranet, AirDrop, or USB. **Run approved offline sync verification** records that the Commander confirmed the device is current and restarts the 30-day clock.

---

## 4. Holiday-aware schedule & session timelapse manager

- Built-in calendar of **federal, Virginia, and Fairfax County holidays for 2026–2028**: New Year's Day, Martin Luther King Jr. Day, George Washington Day (Presidents' Day), Memorial Day, Juneteenth, Independence Day, Labor Day, Columbus Day & Yorktown Victory Day (Indigenous Peoples' Day), Election Day, Veterans Day, Thanksgiving Day, Day After Thanksgiving, Christmas Eve (half-day closure), and Christmas Day, including observed dates when a holiday falls on a weekend. Commanders can add **custom county or academy closure days**.
- **Conflict detection**: any training item, written exam, practical, or 2nd/3rd attempt retake that falls on a holiday, weekend, academy closure, or outside the session window is listed with the reason. Each conflict offers concrete suggestions — shift to the next business day, shift to the previous business day, move a self-study or review block, shift a retake, or compress into the session window — with one-click **Apply**.
- Session 93 runs Monday, August 3, 2026 through Thursday, March 4, 2027. 7-month session: 1 mo Deputy School (4 wks) + 6 mo Joint School — Deputies & Police Officers (26 wks). The Schedule panel shows holidays during the session, including New Year's Day (January 1, 2027), Martin Luther King Jr. Day (January 18, 2027), and Presidents' Day (February 15, 2027).
- **Session Timelapse Manager** (Commander Console → Session Timelapse): session name, exact **start date**, duration in weeks (7, 12, 16, 20, 24, or custom) or an exact **end date**, **daily instructional hours**, **minimum required curriculum hours**, and **retake buffer hours**.
- It calculates scheduled curriculum, exam, practical, and retake-buffer hours against the instructional days in the session window (holidays removed), shows a capacity bar, and raises a **Timelapse Overflow Warning** if items run past the session end or required hours exceed capacity.
- **Auto-Reflow to Fit Session Timelapse** moves holiday and weekend items to business days, pulls items that run past the end date back into the window, and compresses flexible review blocks so the curriculum fits the exact session duration.

---

## 5. Use it right away: install the web app (PWA)

The web app must be served over **HTTPS** (or `localhost`) for installation and offline mode. Agency IT can place the contents of the `pwa/` folder on any internal HTTPS web server or static host. Opening `index.html` directly from a file will show the app, but offline caching and installation need a web server.

To try it on a computer:

```bash
cd pwa
python3 -m http.server 8080
# then open http://localhost:8080/
```

### iPhone / iPad
1. Open the app's web address in **Safari**.
2. Tap the **Share** button.
3. Tap **Add to Home Screen**, then **Add**.
4. Open it once while online so it can save itself for offline use.

### Android
1. Open the app's web address in **Chrome**.
2. Tap the **⋮** menu.
3. Tap **Install app** (or **Add to Home screen**), then **Install**.
4. Open it once while online so it can save itself for offline use.

### Desktop (Chrome / Edge)
1. Open the app's web address.
2. Click the **Install** icon in the address bar (or menu → **Install app** / **Apps → Install this site as an app**).

After installation the app opens full-screen from its own icon and works without a connection, including the handbook PDF.

---

## 6. Native apps for Apple iOS and Android

The `mobile/` folder is a complete Expo / React Native project (not a web wrapper). It contains the same 35 units, 208 flashcards, practice questions, schedule tracker, practical checklists, Commander Console, monthly update component, holiday and timelapse manager, and handbook.

Requirements on the build computer: Node.js 20 or newer.

```bash
cd mobile
npm install
npm run typecheck        # TypeScript check
npx expo-doctor          # project health check
npx expo start           # run on a phone with the Expo Go app, or a simulator
```

### Easiest path: Expo Application Services (EAS) cloud builds

```bash
npm install -g eas-cli
eas login
cd mobile
eas build:configure
```

| Goal | Command | Result |
| --- | --- | --- |
| Android test install | `eas build -p android --profile preview` | Installable **.apk** for direct download / sideloading |
| Android store release | `eas build -p android --profile production` | **.aab** for Google Play |
| iOS simulator test | `eas build -p ios --profile preview-ios-simulator` | Simulator build (no Apple signing needed) |
| iOS internal test | `eas build -p ios --profile preview` | Ad-hoc build for registered devices |
| iOS TestFlight / App Store | `eas build -p ios --profile production` then `eas submit -p ios` | Signed **.ipa** |

`eas.json` already defines the `development`, `preview`, `preview-ios-simulator`, and `production` profiles.

**Apple requirement:** signed iOS builds for TestFlight, ad-hoc distribution, or the App Store require an **Apple Developer Program membership (US$99/year)**. EAS can manage the signing certificates in the cloud, so a Mac is not required for EAS builds. Building locally with **Xcode** requires a Mac.

**Google requirement:** publishing on Google Play requires a Google Play Console developer account. An APK from the `preview` profile can be installed directly on Android devices without Google Play, if the agency allows it.

### Local builds (optional)
- **Android:** install Android Studio with the Android SDK and JDK 17, then run `npx expo prebuild -p android` and `cd android && ./gradlew assembleRelease`.
- **iOS:** on a Mac with Xcode, run `npx expo prebuild -p ios`, open the generated workspace in Xcode, and archive.

### Build status of this package
- TypeScript check (`tsc --noEmit`): passed.
- **No .apk or .ipa binary is included.** Use the EAS commands above to produce them.

App identifiers (change them if the agency prefers its own): iOS `com.vaacademyprep.companion`, Android `com.vaacademyprep.companion`.

---

## 7. Customizing curriculum and schedules for future sessions

### Session schedules
1. In the **Schedule** tab choose **Download blank template** (the sample template) or **Export schedule (JSON)** (the current schedule).
2. Edit the JSON in any text editor. Each item has `id`, `week`, `day` (Monday … Sunday), optional `date` (YYYY-MM-DD), `start`, `end`, `type` (`class`, `pt`, `practical`, `exam`, `reading`, or `other`), `title`, optional `unitId`, `location`, `notes`, and `done`.
3. Choose **Import schedule (JSON)** and pick **Replace schedule** or **Add to current**.

Items without a date are placed by week and day from the session start date. The sample template is saved at `shared/schedule-template.json` and `pwa/data/schedule-template.json`. This file is an editable calendar template for academy instructors.

### Study content
- Study units live in `pwa/data/units.json` (web app) and `mobile/src/data/units.json` (native app). Both are copies of `shared/units.json`.
- Practical checklists: `shared/practical-checklists.json` (copied to `pwa/data/` and `mobile/src/data/`).
- Shared academy logic: `shared/academy-core.js` (copied to `pwa/academy-core.js` and `mobile/src/academy-core.js`).
- After editing, copy the updated files into both `pwa/` and `mobile/src/` so the web and native apps stay identical. If the web app is already installed on phones, change the cache name in `pwa/sw.js` (for example `fccja-academy-prep-v3-1`) so devices pick up the new files.
- Keep the verification flags and check every citation against the current Code of Virginia at law.lis.virginia.gov.

---

## 8. IT & Source Code (GitHub)

Source code and release package for Fairfax County IT review: https://github.com/ClayFolks/fairfax-cja-academy-prep. The app links to it from **Backup & Settings** and **Reference & Handbook**.

## 9. Privacy and standing notes

- No accounts, analytics, advertising, or tracking.
- Progress, schedules, locks, and commander settings are stored only on the device. Recruits can back them up as JSON.
- The Commander PIN is a simple on-device access control for classroom use, not a security boundary for sensitive data.
- External links (Code of Virginia, court opinions, DCJS pages) open only when tapped and need an internet connection.

**Built by [ClayFolks](https://github.com/ClayFolks/fairfax-cja-academy-prep)**

## Final 4th Edition: Control Tactics, Tele-Course, and Admin access

- Tap **Admin** at the top right to enter Commander Mode with the Commander PIN. Tap **Exit Admin** to return to Recruit view.
- **Academy Pages → Tele-Course** opens live tele-courses and class video coverage for everyone. The **How to Use** tab is available to everyone in the main navigation.
- **Schedule** displays calendar dates for each week and day.
- In Commander Mode, **Control Tactics** allows commanders to add, edit, reorder (Move Up / Move Down), and delete mat-room safety rules, Virginia legal and use-of-force rules, officer directives, practical evaluation checklist items, and individual instructor form items. Use **+ Add Rule / Directive** for directives such as "When feasible, the officer shall..." with an optional statute or category tag.
- Changes save automatically on the device. **Reset to Default Rules** restores the original rules and checklists after confirmation; separate instructor documents and links are kept.
- Export a **Monthly Offline Update Bundle** to distribute the current Control Tactics rules. Recruits import the bundle to see the updated rules in a read-only view. The same editing tools are available in the native mobile app.
- All 35 study units, quizzes, flashcards, the editable schedule, and the handbooks remain free and unlocked by default.
