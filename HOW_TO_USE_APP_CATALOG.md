# Fairfax County Criminal Justice Academy — Academy Prep: How to Use App Catalog — 4th Edition

**Visual Feature & Operations Catalog for Recruits, Instructors, Commanders, and Academy Supervisors**

**Fairfax County Criminal Justice Academy · Academy Prep Study & Schedule Companion**

**Live App (Installable PWA):** https://clayfolks.github.io/fairfax-cja-academy-prep/  
**GitHub Repository (IT & Source Code):** https://github.com/ClayFolks/fairfax-cja-academy-prep

## At a Glance

| Capability | What it provides | Where to start |
| --- | --- | --- |
| **35 Study Units** | Virginia law study notes, key rules, and citations | Study Materials |
| **208 Flashcards** | Recall practice with known and needs-review tracking | Flashcards |
| **173 Practice Questions** | Timed or untimed quizzes with explanations | Practice Exams |
| **8 Practical Checklists** | Skills checklists linked to scheduled practicals | Home → Practical Checklists |
| **32-Page Handbook** | Full law enforcement handbook and quick references | Reference & Handbook |
| **Commander Mode** | Assessment scheduling, retakes, and course locks | Header → Admin |
| **30-Day Offline Updates** | Countdown and update bundles that work offline | Update center |
| **Holiday-Aware Session Timelapse Manager** | Holiday conflict detection and session capacity | Commander Console |
| **4th Edition Pages** | Legal Courses, Field Sheets & Forms, PT / CT & Gym, Instructors & Supervisors Directory, Teams Materials, recruit reminders, and birthday reminders | Home · Academy pages bar · More menu |
| **100% Offline & Free** | No account, payment, or paywall; initially unlocked | Any installed device |

## Catalog Contents

| Audience | Sections |
| --- | --- |
| **Everyone** | **1.** Installing & Launching the App · **4.** Mandatory 30-Day Offline Updates |
| **Recruits and instructors** | **2.** Recruit Feature Catalog |
| **Instructors and commanders** | **3.** Commander / Instructor Operations Catalog |
| **Presenters and supervisors** | **5.** 5-Minute Supervisor Presentation Walkthrough |

> **Using this catalog:** Bold labels match the buttons and screens in the web app. The native iOS and Android app provides the same core features; a few button names differ and are noted where relevant. The Fairfax County Criminal Justice Academy (FCCJA) is an official Virginia Department of Criminal Justice Services (DCJS)–chartered government law enforcement and corrections training academy. It serves its member agencies: the Fairfax County Police Department, Fairfax County Sheriff's Office, Town of Vienna Police Department, and Town of Herndon Police Department. Statutory text and agency policies are subject to legislative and administrative updates. Recruits and officers should always verify current statutory language on the Virginia Legislative Information System (law.lis.virginia.gov) and follow current Fairfax County CJA and member-agency General Orders / SOPs.

<!-- pagebreak -->

## Section 1: Installing & Launching the App

The web app must be opened over **HTTPS** (or `localhost` on a computer) to install and save itself for offline use. Agency IT can host the contents of the `pwa/` folder on an internal HTTPS server. Open the live app at https://clayfolks.github.io/fairfax-cja-academy-prep/ (or the internal web address provided by the academy). Full source code and IT review files are in the GitHub repository at https://github.com/ClayFolks/fairfax-cja-academy-prep.

| Device | Installation steps |
| --- | --- |
| **iPhone / iPad** | 1. Open the academy web address in **Safari**. 2. Tap **Share**. 3. Tap **Add to Home Screen**, then **Add**. 4. Open the app once while online. |
| **Android** | 1. Open the academy web address in **Chrome**. 2. Tap the **⋮** menu. 3. Tap **Install app** (or **Add to Home screen**), then **Install**. 4. Open the app once while online. |
| **Desktop browser** | Open the academy web address in **Chrome** or **Edge**. Click the **Install** icon in the address bar, or use the browser menu → **Install app** / **Apps → Install this site as an app**. |
| **Local folder on a computer** | Unzip the academy package, open a terminal in the `pwa/` folder, and run `python3 -m http.server 8080`. Then browse to `http://localhost:8080/`. Double-clicking `index.html` opens the app, but installation and offline caching require a web server. |

### How offline mode works

- **First launch:** Stay connected until the app finishes loading. Open **Home → Backup & Settings** and confirm the message **Offline support is active**.
- **Everyday use:** Launch from the app icon. Study units, flashcards, practice exams, practical checklists, the schedule, and the handbook all work without Wi-Fi or cell service. An **Offline** indicator appears in the header when the device has no connection.
- **Local storage:** Progress, schedules, locks, and commander settings save automatically on that device. They do not sync between devices or upload to a server. Use JSON backups to move or restore personal data, and monthly update bundles to distribute academy changes.
- **What still needs a connection:** The initial download, and links in the **Official Reference Library** to the Code of Virginia, court opinions, and other external sources.

### Finding your way around

| Navigation | What opens |
| --- | --- |
| **Desktop header** | **Home**, **Study Materials**, **Schedule**, **Practice Exams**, **Flashcards**, **Reference & Handbook**, and **Admin** |
| **Phone bottom bar** | **Home**, **Study**, **Schedule**, **Exams**, **Cards**, and **Handbook** |
| **Home cards** | **Practical Checklists**, **Exam & Practical Schedule**, **Monthly Offline Update**, **Backup & Settings**, and **Commander Console** |

> **Native apps:** The `mobile/` folder is the Expo / React Native project for building separate iOS and Android apps. See the Agency Handoff & Install Guide for build instructions.

<!-- pagebreak -->

## Section 2: Recruit Feature Catalog

### 2.1 Home Dashboard — Home

| Dashboard area | What you see |
| --- | --- |
| **Monthly offline update bar** | Update status, bundle version, policy revision, last update date, next required date, and days left. Select **Update center** for details. |
| **Content totals** | 35 study units, study-note sections, 208 flashcards, and 173 practice questions. |
| **Readiness** | **Flashcards marked known**, **Schedule completed**, **Average practice-exam score**, and **Questions in weak-area review**. |
| **Next on the schedule** | The next scheduled block, with its week, day, time, and activity. |
| **Quick launch** | **Open study materials**, **Open schedule tracker**, and **Start a practice exam**, followed by cards for every feature. |

<!-- screenshot: home.png -->

### 2.2 Study Materials — 35 Units

1. Open **Study Materials**. Units are grouped into eight modules, such as **Constitutional Law, Miranda & Invocation** and **Virginia Criminal Law**. Each card shows a short summary and the number of notes, cards, and questions.
2. Type in **Search study materials** to search full text across notes, flashcards, questions, Virginia Code citations, and cases — for example, `Edwards`, `§ 18.2-57.2`, or `burglary`.
3. Open a unit to read its legal summary. Use the **Study notes**, **Flashcards**, and **Practice questions** tabs. Study notes list the key rules with their citations; items marked **Verify current text** should be checked against the current law.
4. Select **Mark unit as read** when finished, or continue with **Study flashcards** or **Take unit quiz**.

> **Locked content:** A restricted unit shows a lock and the words **Locked by Academy Commander**. Opening it displays a message that it will open when the Commander unlocks it, with a **Back to home** link. Other unlocked material remains available. Contact an instructor if access is needed sooner.

<!-- pagebreak -->

### 2.3 Flashcards — 208 Cards

| Step | Action |
| --- | --- |
| **1. Choose cards** | Open **Flashcards**. Under **Unit**, choose **All units** or a single unit. Under **Show**, choose **All cards**, **Needs review**, or **Known**. Select **Shuffle** to mix the deck. |
| **2. Flip** | Read the question, then tap the card where it says **Tap the card to reveal the answer**. |
| **3. Rate** | Select **Mark known** if the answer was recalled correctly, or **Needs review** to keep practicing. Use **Previous** and **Next →** to move through the deck. |
| **4. Track mastery** | Watch the count of cards marked known. Each unit also shows **Unit mastery**, **Flashcards known**, and **Last quiz score**. Unit mastery combines known flashcards with the latest quiz score. |

### 2.4 Practice Exams — 173 Questions

1. Open **Practice Exams → Set up an exam**.
2. Under **Question set**, choose **Mixed exam — all units**, **Weak-area review**, or an individual unit.
3. Choose **10**, **20**, **35**, or **All available** questions. Set **Timing** to **Untimed**, or to **Timed** with **10**, **20**, **30**, or **45** minutes.
4. Select **Start exam**. Choose an answer and select **Check answer** to see immediately whether it is correct, with an explanation and the statutory or constitutional citation. Then select **Next question**.
5. Select **See results** on the last question. The results screen shows the score and an **Answer review**. When a timer expires, unanswered questions count as incorrect.

> **Weak-area review:** Incorrect answers are collected automatically. Open **Practice Exams**, choose **Weak-area review**, or select **Review weak areas** from the results screen. This review draws from missed questions and units where the last score was below 80%. **Recent attempts** and **Mastery by unit** track progress over time.

From inside a unit, open **Practice questions** and select **Start unit quiz (untimed)** or **Start timed unit quiz**. For official assessment dates, select **View scheduled written exams & retake windows**.

<!-- pagebreak -->

### 2.5 Practical Checklists — 8 Core Skills

Open **Home → Practical Checklists** and select a skill. Check off each item as it is completed. The app saves every check and updates **Checklist items completed** and **Checklist progress**.

| Checklist | Focus |
| --- | --- |
| **Firearms Qualification** | Range safety, weapon handling, and qualification readiness |
| **Emergency Vehicle Operations (EVOC)** | Vehicle inspection, control, emergency driving, and pursuit policy |
| **Defensive Tactics** | Subject control, weapon retention, and use-of-force decisions |
| **Patrol Scenarios** | Field contacts, stops, building searches, and domestic response |
| **Jail & Custody Scenarios** | Booking, searches, supervision rounds, and inmate rights |
| **Legal & Report Writing** | Incident reports and legal documents |
| **PT & Fitness Assessments** | Physical training participation and fitness assessments |
| **Traffic Direction & Foot Pursuit** | Directing traffic safely and conducting a foot pursuit with sound tactics and communication. Linked to **Practical: Traffic Direction & Foot Pursuit** on Wednesday, December 30, 2026 (Week 1) |

At the bottom of a checklist, **Linked practical assessments & attempts** lists the associated published assessments: date, time, location, pass threshold, and the status of the **1st attempt**, **2nd attempt**, and **3rd attempt**. Some checklists also link to a related study unit. To see every published assessment, open **Home → Exam & Practical Schedule**.

### 2.6 Schedule Tracker

1. Open **Schedule**. The tracker groups training blocks by week and day. The included Session 93 schedule is an editable calendar for Fairfax County Criminal Justice Academy.
2. Check off a block when it is completed. Use **Add item** to create a block; use **Edit** or **Delete** on an existing block. Open a block's **Study** link to go to its unit, or use **Rename session** to change the session name.
3. Narrow the list with **Search**, or filter by **Week**, **Type** (**Class**, **PT session**, **Practical**, **Written exam**, **Reading assignment**, **Other**), and **Status** (**All**, **Not completed**, **Completed**).
4. Review **Holiday-aware session timelapse** at the top. It shows the session dates, scheduled hours, capacity, and **holiday/weekend/window conflicts**. Recruits can see these flags; the Commander applies schedule changes.
5. Select **Export schedule (JSON)** to save the current schedule, or **Import schedule (JSON)** and choose **Replace schedule** or **Add to current**. **Download blank template** saves the sample template; **Restore sample template** resets the schedule to that sample.

<!-- pagebreak -->

### 2.7 Reference & Handbook

Open **Reference & Handbook** (on a phone, **Handbook**).

| Resource | How to use it |
| --- | --- |
| **Full 32-page handbook** | The Virginia Law Enforcement & Sheriff's Office Handbook is bundled with the app. Select **Open handbook (PDF)** to read it, or **Download PDF** to save a separate copy. It covers statutes, field procedures, radio communications, emergency resources, and reminder cards. |
| **Quick-reference guides** | Use **Search quick reference** to find offense classifications, punishment ranges, constitutional amendments, encounters, searches, use of force, sheriff's office authority, radio templates, and emergency resources. |
| **Official Reference Library** | Scroll to the bottom for links to the Code of Virginia, constitutions, DCJS outcomes, and court opinions. These external links require an internet connection. |

### 2.8 Backup & Settings

Open **Home → Backup & Settings**.

| Task | Steps |
| --- | --- |
| **Save progress** | Select **Download backup (JSON)**. The file saves study progress, flashcard status, exam history, the schedule, and other device settings. Store it somewhere safe. |
| **Restore or move to another device** | On the receiving device, open **Backup & Settings**, select **Restore backup (JSON)**, and choose the saved file. Restoring replaces the current data on that device, so download a fresh backup first if anything there should be kept. |
| **Check installation and offline support** | The same screen repeats the phone installation instructions and shows whether offline support is active. |
| **Start studying over** | **Reset study progress** clears flashcard progress, exam history, and read markers after confirmation, while keeping the schedule. This also resets commander data, so download a backup before using it. |

> **Choose the right JSON file:** Use a **backup** to save or restore one person's progress. Use a **schedule export** to share only a schedule. Use a **monthly update bundle** to distribute commander-approved changes to recruits.

**Back up regularly.** Clearing browser data or switching browsers removes or separates locally stored progress. Save a backup before changing devices, clearing browser storage, making major schedule changes, or importing an update.

<!-- pagebreak -->

## Section 3: Commander / Instructor Operations Catalog

### 3.1 Entering & Securing Commander Mode

1. Tap **Admin** at the top right. Other entry points are **Home → Commander Console** and **Backup & Settings → Enter Commander Mode**. In the native app, **Admin** is also at the top right.
2. **Set up or enter the PIN**, following the table below.
3. The header changes to **Admin ✓**, and the **Commander Console** opens.

| Situation | What the commander does |
| --- | --- |
| **First use on a device** | Whether you use the hosted web app or the downloaded offline package, Commander Mode prompts the commander to create a Commander PIN (4–12 digits) on that device and confirm it. There is no default PIN, and no PIN is displayed on the screen. Select **Save PIN and open Commander Mode**, and keep the PIN private. |
| **Returning later** | Enter the PIN set for that device to open the console. |
| **Changing the PIN** | Open **Commander Console → Commander Settings**. Under **Commander PIN**, enter a **New PIN (4–12 digits)**, enter it again under **Confirm new PIN**, and select **Change PIN**. |

**Return to Recruit view:** Tap **Exit Admin** at the top right, or in **Overview** or **Commander Settings**, select **Exit Commander Mode**. Confirm that the notice bar reads **Recruit view**. Commander Mode otherwise remains active in the current browser tab or native app session. Use this exit whenever you need to verify what a recruit actually sees.

> **Classroom control:** The Commander PIN is a simple on-device control for training use. Do not store sensitive records in the app. Commander changes apply to the current device; send a monthly update bundle to share schedules, assessments, session settings, and locks with other devices.

### 3.2 Exams & Practicals Scheduler — Exams & Retakes

1. Select **+ Schedule written exam** or **+ Schedule practical**.
2. Enter the **Title** and **Kind**. Choose a specific **Date**, or leave it blank and set a **Week** and **Day**. Set **Start**, **End**, **Location**, and **Pass threshold (%)**.
3. Optionally link a **Practical checklist** and a **Linked study unit**.
4. Check **Publish to recruits** to make the assessment visible, then select **Save assessment**. Leave it unchecked to keep the assessment as an unpublished draft.
5. To change an assessment, select **Edit / reschedule**, update the fields, and select **Save assessment**. Use **Publish** or **Unpublish** in the assessment list to change visibility, or **Delete** to remove it.

Published assessments appear to recruits under **Home → Exam & Practical Schedule**.

<!-- pagebreak -->

### 3.3 1st, 2nd & 3rd Attempt Retake Manager

Open **Commander Console → Exams & Retakes**.

**Set the rules first.** Scroll to **Retake rules (remediation & cooldown)**. Configure **Written exams** and **Practicals** separately, then select **Save retake rules**.

| Rule | Purpose |
| --- | --- |
| **Cooldown before retake (days)** | Time for remediation before the next attempt |
| **2nd attempt window (days)** / **3rd attempt window (days)** | Length of each retake window |
| **Default pass threshold (%)** | Default passing score for new assessments of that type |
| **Remediation requirement** | Work the recruit must complete before retesting |

**Record results and schedule retakes:**

1. On the assessment, select **2nd / 3rd attempts** to open the **Attempt manager**.
2. For **1st attempt**, set **Status**, **Score (%)**, **Attempt date**, and any **Accommodation / notes**. Status options are **Pending**, **Scheduled**, **Passed**, **Failed**, and **Excused / accommodated**.
3. Select **Fill suggested retake windows from rules**. The app calculates dates after the cooldown and places suggested retakes on business days, skipping weekends and holidays.
4. Review or edit **2nd attempt (retake)** and **3rd attempt (final remediation board)**. Each has its own **Retake date**, **Retake window start**, **Retake window end**, score, status, and accommodation notes. Set an arranged retake to **Scheduled**.
5. Select **Save attempts**.

To fill windows for every failed attempt at once, select **Suggest retake windows for failed attempts** in **Exams & Retakes**. Retake dates are included in holiday conflict detection and session planning. Check the retake dates before saving if a window must end on a specific instructional day.

### 3.4 Lock & Unlock Course Data — Lock / Unlock

All course content starts unlocked. A commander can restrict material until the class reaches it. Select **Unlocked — lock** to restrict an item; select it again to unlock.

| Scope | Control |
| --- | --- |
| **Individual units (all 35)** | **Whole unit**, **Notes**, **Quiz**, or **Flashcards** for each unit |
| **Modules (phases)** | **Lock phase** or **Unlock phase** for any of the eight modules |
| **Schedule weeks** | Choose a **Schedule week**, then **Lock units in this week** or **Unlock units in this week** |
| **Entire course areas** | All practice exams / quizzes, all flashcards, exam & practical assessment schedule, all practical checklists, or the handbook |
| **Individual practicals and handbook sections** | Separate toggles under **Practical checklists** and **Handbook sections** |
| **Bulk actions** | **Lock all 35 units**, or **Unlock All** to clear every lock in one step |

Commanders can still open locked items while in Commander Mode. Select **Exit Commander Mode** to confirm the recruit sees **Locked by Academy Commander**.

<!-- pagebreak -->

### 3.5 Holiday-Aware Schedule & Session Timelapse Manager

**Resolve holiday conflicts — Holidays & Conflicts**

- The built-in calendar covers **2026–2028 federal, Virginia State, and Fairfax County holidays**, including observed dates when a holiday falls on a weekend. Christmas Eve is a half-day closure.
- For an additional closure, go to **Add custom county / academy closure**, enter a **Date** and **Name**, check **Half-day closure** if applicable, and select **Add closure day**.
- Review **Detected conflicts & suggestions**. The app flags training, written exams, practicals, and retakes that fall on holidays, weekends, or closures, or outside the session window.
- Select an **Apply** button, such as **Apply: Shift to next business day** or **Apply: Shift to previous business day**. The button shows the proposed date. Other suggestions move self-study or review blocks, shift retakes, or compress items into the session window.

**Set the session length — Session Timelapse**

| Field | What to enter |
| --- | --- |
| **Session name** / **Start date** | The class name and its first day |
| **Duration preset** / **Duration (weeks)** | 7, 12, 16, 20, or 24 weeks, or a custom number of weeks |
| **Exact end date (optional override)** | A specific final day, when the session must end on that date |
| **Daily instructional hours** | Hours available on each instructional day |
| **Minimum required curriculum hours** | Minimum curriculum hours the session must provide |
| **Retake buffer hours** | Time reserved for retakes and remediation |

Select **Save session timelapse**. The **Timelapse calculation** shows the session window, calendar days, and instructional days remaining after holidays.

**Read the capacity bar:** The bar compares scheduled curriculum, exam, and practical hours **plus the retake buffer** against available capacity. It also compares scheduled curriculum with the minimum required hours. A **Timelapse Overflow Warning** appears if items extend past the end date or the hours needed exceed capacity. A separate notice appears if scheduled curriculum is below the required minimum.

**Fit the curriculum:** Select **Auto-Reflow to Fit Session Timelapse**, available in both **Session Timelapse** and **Holidays & Conflicts**. The app moves holiday and weekend items to business days, pulls items back inside the session window, and, when hours exceed capacity, shortens flexible review blocks (to no less than 30 minutes) and then reduces the retake buffer if still needed.

> **After Auto-Reflow:** Read the list of changes and review the capacity bar. If an overflow warning remains, extend the session, adjust daily hours, or remove or shorten blocks. Save a backup before making large changes.

<!-- pagebreak -->

## Section 4: Mandatory 30-Day Offline Update Catalog

Each device requires an update at least once every 30 days so recruits receive current policy, schedule, assessment, and lock changes.

### 4.1 Update status and countdown

| Status | When it appears | What to do |
| --- | --- | --- |
| **Current** | More than 5 days remain before the next required update | Continue normal use. |
| **Due Soon** | 5 days or fewer remain | Obtain and import the next bundle from the Commander. |
| **Overdue** | After 30 days, with no update | Import an approved monthly bundle to continue as a recruit. |

The status bar on **Home** and in the **Monthly update center** shows the bundle version, policy revision, last update, next required date, and days left. Select **Update center** to read **Policy notes from the Commander** and **Update history**.

### 4.2 What recruits see when an update is overdue

The recruit sees **Mandatory monthly update required**, which blocks normal study screens until a valid bundle is imported. The screen includes the import options. A commander can still open **Commander Mode** to generate a bundle or manage the device.

<!-- screenshot: gate.png -->

<!-- pagebreak -->

### 4.3 Commander workflow: create, distribute, and import

1. **Prepare:** Open **Commander Console → Monthly Updates**. Make sure the current schedule, exams, retakes, locks, session settings, and closures are correct.
2. **Describe the update:** Under **Commander bundle generator**, enter a **Changelog (one item per line)**, **Policy notes**, and the **Policy revision**.
3. **Export:** Select **Generate & download bundle** (native app: **Generate & share bundle**). The app assigns a new version and saves a `.json` bundle. Generated bundles expire 45 days after they are issued, so distribute each monthly update promptly.
4. **Distribute:** Send the unchanged file by academy-approved email, intranet, AirDrop, or USB. Email and intranet delivery require a connection; importing a saved file works offline.
5. **Recruit import:** Open **Home → Monthly Offline Update**, select **Update center** from the status bar, or use the overdue screen. Select **Choose bundle file (.json)**. Alternatively, copy the entire contents into **Or paste bundle JSON** and select **Verify and apply pasted bundle**.
6. **Verify and confirm:** The app checks the bundle's integrity offline before applying it, including its **SHA-256 checksum**. It then applies the schedule, exams and retakes, locks, session settings, closures, retake rules, and policy notes. The status returns to **Current**, the overdue screen closes, and a new 30-day countdown begins.

> **Verification:** The hosted web app and the downloaded offline package both verify monthly update bundles with a SHA-256 checksum, along with the bundle format, version, and expiration. A checksum detects accidental changes or corruption; import only files received directly from the academy through an approved channel. If a bundle is rejected because it is altered, damaged, or expired, request a fresh copy from the Commander.

**Commander confirmation:** If a commander has confirmed that a device already matches the current academy schedule and policy, **Run approved offline sync verification** records that review and restarts the 30-day clock.

### 4.4 Demonstrate an overdue update

1. Generate a bundle first and keep the file available.
2. Open **Commander Console → Monthly Updates** and select **Simulate 30-Day Overdue**.
3. Select **Overview → Exit Commander Mode** to show the recruit's mandatory update screen.
4. Import the bundle to restore access. To cancel the demonstration without importing, return to **Commander Console → Monthly Updates** and select **Stop 30-day overdue simulation**.

<!-- pagebreak -->

## Section 5: 5-Minute Supervisor Presentation Walkthrough

> **Before starting:** Use a dedicated demonstration device or save a backup. Begin with the sample session, set the Commander PIN, confirm that all content is unlocked, and open the app once online so it works offline. Session 93 runs Monday, August 3, 2026 through Thursday, March 4, 2027. 7-month session: 1 mo Deputy School (4 wks) + 6 mo Joint School — Deputies & Police Officers (26 wks).

| Time | Show | Presenter actions and talking points |
| --- | --- | --- |
| **0:00–1:00** | **1. Recruit Mode** | Start on **Home**. Point out the update status, 35 units, 208 flashcards, 173 questions, and the next scheduled block. Open **Study Materials**, open a unit, and flip one flashcard. Open **Practical Checklists** and check off an item. Say: *"Every recruit gets the complete study library, free, and it works without a connection."* |
| **1:00–1:45** | **2. Commander Mode, lock and unlock** | Select **Commander** and enter the PIN. In **Lock / Unlock**, lock **Unit 8 — Miranda, custody, and voluntariness** using **Whole unit**. Select **Overview → Exit Commander Mode**, then open **Study Materials** to show **Locked by Academy Commander**. Re-enter Commander Mode, select **Lock / Unlock → Unlock All**, and note that individual notes, quizzes, flashcards, phases, weeks, practicals, and handbook sections can be controlled separately. |
| **1:45–2:40** | **3. Exams and 2nd / 3rd attempts** | Open **Exams & Retakes**. Show **+ Schedule written exam** and **+ Schedule practical**, or select **Edit / reschedule** on an existing assessment. Beside the sample written exam, select **2nd / 3rd attempts**. Set **1st attempt** to **Failed**, enter **68**, use the original assessment date, and select **Fill suggested retake windows from rules**. Set **2nd attempt** to **Scheduled** and select **Save attempts**. Say: *"Written exams and practicals have separate remediation rules, and suggested retakes start on available business days."* |
| **2:40–3:50** | **4. Holidays and session timelapse** | Open **Holidays & Conflicts**. Show the conflicts on Martin Luther King Jr. Day (January 18, 2027) and George Washington Day (February 15, 2027). Select one **Apply** suggestion. Open **Session Timelapse**, change **Duration (weeks)** to **6**, and select **Save session timelapse** to show the **Timelapse Overflow Warning**. Select **Auto-Reflow to Fit Session Timelapse** and review the resulting capacity bar. |
| **3:50–4:40** | **5. Monthly offline update** | Open **Monthly Updates** and select **Generate & download bundle**. Select **Simulate 30-Day Overdue**, then **Overview → Exit Commander Mode** to show **Mandatory monthly update required**. Select **Choose bundle file (.json)** and import the bundle just generated. Show that the status is **Current** again. |
| **4:40–5:00** | **6. Close** | Open **Reference & Handbook** and show **Open handbook (PDF)**. Turn on airplane mode if a live offline check is desired. Close with: *"Commanders control the schedule and access to course material, and every device stays current through monthly offline updates."* |

**IT & Source Code (GitHub):** The source code and release package for Fairfax County IT review are at https://github.com/ClayFolks/fairfax-cja-academy-prep. The same link appears in the app under **Backup & Settings** and **Reference & Handbook**.

**After the demonstration:** Restore the backup saved beforehand to return the device to its original schedule, locks, and assessment records. Confirm the update status is **Current** and that the device is in **Recruit view** before handing it to anyone else.

<!-- pagebreak -->

## Section 6: 4th Edition Features

The 4th Edition adds commander control over the schedule, exams, practicals, and category colors, plus new recruit pages. On a computer, use the **Academy pages** bar under the header. On a phone, tap **More** in the bottom bar.

### 6.1 Schedule, Exam & Practical Editor — Commander Console → Schedule Editor
- **Add** any number of schedule items, written exams, and practicals with **+ Schedule item**, **+ Written exam**, and **+ Practical**.
- **Edit** changes the title, date, week, day, time, location, category, status, and notes. **Delete** removes an entry.
- **Mark done** / **Mark upcoming** switches any entry between Done (completed) and Upcoming (yet to be done). **Scores & retakes** opens the attempt manager for completed exams and practicals.
- The category drop-down on each row assigns a color category. When Commander Mode is on, **Edit Schedule** in the Academy pages bar opens this editor directly.

### 6.2 Category Colors — Commander Console → Category Colors
- Each category (Exam, Practical, Legal, Firearms / Tactics, PT / CT, Patrol / Traffic, Class, Reading, Holiday, Special Event, Other) has a color picker and professional preset swatches.
- **Add category** creates a custom category with its own color. Custom categories can be renamed or deleted.
- Colors apply immediately to the Schedule, the Commander editor, and printable schedule sheets. **Reset default colors** restores the original palette.

### 6.3 Print Schedule Sheet — Schedule → Print Schedule Sheet
- Opens a US Letter schedule sheet with the academy header, session dates, and a color-coded category legend.
- Filter by **All items**, **Upcoming only**, or **Completed only**, and by **All weeks** or a specific week.
- **Print / Save PDF** prints the sheet in color for posting on the recruit bulletin board.

### 6.4 Recruit Birthday Reminders — Commander Console → Birthdays
- Add, edit, or delete recruits with name, birth month and day, optional squad / platoon, and notes.
- **Bulk import** accepts CSV (Name,MM-DD,Squad) or JSON pasted or uploaded from a commander spreadsheet. **Export roster (JSON)** saves the roster.
- Home and the Commander Console show **Today's birthdays** and birthdays in the **next 14 days**.

### 6.5 Microsoft Teams Sync — Commander Console → Microsoft Teams Sync
- Save Microsoft Teams channel or SharePoint folder links for each course or category.
- **Import Teams materials** parses pasted or uploaded JSON, CSV, or link lists, including Microsoft Graph channel messages or files responses.
- Manage synced materials: filter by category, open the link, mark required, edit, or delete. Recruits see them on **Teams Materials**.
- Synced materials, links, birthdays, directory, colors, reminders, custom sheets, and gym sheets are carried in the 30-day monthly update bundle.
- The **IT / Commander Teams Sync Guide** explains SharePoint links, SharePoint CSV export, Microsoft Graph JSON, and Power Automate exports.

### 6.6 Instructors & Supervisors Directory — Directory
- Each card shows name, rank / title, division / subject, phone (tap to call), email (tap to write), office / room, and any commander-defined custom fields.
- Commander Console → **Directory**: add, edit, or delete entries, and **Add custom field** (for example Radio Channel, Office Hours, Badge / Unit #, Backup Phone, Preferred Contact).
- Starter entries are marked **Example entry · editable by commanders** and contain no contact details until a commander fills them in.

### 6.7 Field Sheets & Forms — Field Sheets
- Tow Sheet (Vehicle Tow / Impound Report), Crime Scene Log Sheet, EPO (Va. Code §§ 16.1-253.4 and 19.2-152.8), ECO (Va. Code § 37.2-808), TDO (Va. Code § 37.2-809), Merrifield Crisis Response Center (Fairfax-Falls Church CSB), and Field Interview & Miranda Advisement.
- Entries are saved on the device. **Print Sheet** prints one sheet per page. **Clear entries** resets a practice sheet.
- Commanders can add custom agency sheets or links with **+ Add custom sheet**.

### 6.8 Random Recruit Reminders — Home
- The Home screen shows a random reminder on each launch from officer safety, gun safety rules, cruiser check and search spots, appearance and professionalism, and traffic stop and radio discipline.
- **Next Reminder** shows another reminder, the category pills filter the library, and **View All Reminders** lists every reminder.
- Commanders can add, edit, or delete custom reminders in Commander Console → **Reminders**.

### 6.9 Legal Courses — Legal Courses
- All Virginia legal, constitutional, statutory, and courtroom units grouped by course: Constitutional & Search / Seizure, Arrest & Miranda, Use of Force, Virginia Criminal Code, Traffic & DUI, Domestic Violence & Protective Orders, Mental Health ECO / TDO & Juvenile, and Courtroom Testimony.
- Search and open each unit's study notes, flashcards, or practice questions. The units remain available in Study Materials.

### 6.10 PT / CT & Gym — PT / CT & Gym
- **Academy PT / CT & Gym Sheets**: ready for the official academy gym sheets. Add or import a sheet (title, focus area, exercises, sets, reps, notes, or a PDF link) and print a workout card.
- **Home Exercises & Academy Conditioning**: push-up progression, core / sit-up and plank standards, 1.5-mile run pacing and intervals, 300 m sprint and agility drills, dynamic warm-up and mobility, and recovery / injury prevention.
- **Personal PT Log**: date, push-ups, sit-ups, 1.5-mile time, and notes, saved on the device.

### Offline storage and backups
All 4th Edition commander data is stored on the device, included in **Backup & settings → Download backup (JSON)**, restored with **Restore backup (JSON)**, and distributed in the 30-day monthly update bundle. The personal PT log and field-sheet entries stay on each device and are included in that device's backup.

**Built by [ClayFolks](https://github.com/ClayFolks/fairfax-cja-academy-prep)**

## Final 4th Edition: Control Tactics, Tele-Course, and Admin access

- Tap **Admin** at the top right to enter Commander Mode with the Commander PIN. Tap **Exit Admin** to return to Recruit view.
- **Academy Pages → Tele-Course** opens live tele-courses and class video coverage for everyone. The **How to Use** tab is available to everyone in the main navigation.
- **Schedule** displays calendar dates for each week and day.
- In Commander Mode, **Control Tactics** allows commanders to add, edit, reorder (Move Up / Move Down), and delete mat-room safety rules, Virginia legal and use-of-force rules, officer directives, practical evaluation checklist items, and individual instructor form items. Use **+ Add Rule / Directive** for directives such as "When feasible, the officer shall..." with an optional statute or category tag.
- Changes save automatically on the device. **Reset to Default Rules** restores the original rules and checklists after confirmation; separate instructor documents and links are kept.
- Export a **Monthly Offline Update Bundle** to distribute the current Control Tactics rules. Recruits import the bundle to see the updated rules in a read-only view. The same editing tools are available in the native mobile app.
- All 35 study units, quizzes, flashcards, the editable schedule, and the handbooks remain free and unlocked by default.
