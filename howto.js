/* Fairfax County Criminal Justice Academy — Academy Prep 4th Edition
   Two separate "How to Use" guides:
   - Recruit "How to Use" (#/how-to): public, recruit study and install instructions only.
   - Admin & Instructor "How to Use" (#/commander/how-to): only inside the Admin Console
     after logging in to Admin Mode. Available to Full Admin and to instructors / staff. */
(function () {
  "use strict";
  var REPO = "https://github.com/ClayFolks/fairfax-cja-academy-prep";
  var ADMIN_HOWTO = "#/commander/how-to";

  function section(id, eyebrow, title, body) {
    return '<section class="card howto-section" id="' + id + '"><div class="eyebrow muted small howto-eyebrow">' + eyebrow + '</div><h2>' + title + '</h2>' + body + '</section>';
  }
  function steps(items) {
    return '<ol class="howto-list">' + items.map(function (i) { return "<li>" + i + "</li>"; }).join("") + "</ol>";
  }
  function bullets(items) {
    return '<ul class="howto-list">' + items.map(function (i) { return "<li>" + i + "</li>"; }).join("") + "</ul>";
  }
  function isFullAdmin() {
    if (!isAdmin()) return false;
    if (window.StaffAccess && typeof window.StaffAccess.canAdminTab === "function") return !!window.StaffAccess.canAdminTab("full");
    try { return !sessionStorage.getItem("fccja-acting-as"); } catch (e) { return true; }
  }
  function isAdmin() {
    var ui = window.AcademyUI;
    if (ui && ui.isCommander) return !!ui.isCommander();
    try { return sessionStorage.getItem("fccja-role") === "commander"; } catch (e) { return false; }
  }
  function routeParts() {
    var h = (location.hash || "").replace(/^#\/?/, "");
    return h.split("?")[0].split("/").filter(Boolean);
  }
  function isHowTo() { return routeParts()[0] === "how-to"; }
  function isAdminHowTo() { var p = routeParts(); return p[0] === "commander" && p[1] === "how-to"; }

  function bindJump(root) {
    root.querySelectorAll(".howto-jump a").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var t = document.getElementById(a.getAttribute("href").slice(1));
        if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  /* ---------------- Recruit guide (public) ---------------- */
  function viewAdminStandalone() {
    var main = document.getElementById("main");
    if (!main) return;
    main.innerHTML =
      '<div class="page-head"><div><div class="eyebrow">Admin &amp; Instructor Guide · 4th Edition · Session 93</div><h1>Admin &amp; Instructor How to Use</h1>' +
      '<p>You are signed in to Admin Mode. This guide covers the Admin Console, staff tab access, equipment checklist, scheduling, and academy tools.</p></div>' +
      '<div class="page-actions"><a class="btn" href="#/commander">Open Admin Console</a><a class="btn secondary small" href="#/how-to/recruit">Preview Recruit Guide</a></div></div>' +
      adminGuideHtml();
    var inserted = main.querySelector("#adminHowTo");
    if (inserted) inserted.setAttribute("data-full-admin", isFullAdmin() ? "1" : "0");
    bindJump(main);
  }

  function view(previewRecruit) {
    var main = document.getElementById("main");
    main.innerHTML =
      (previewRecruit && isAdmin() ? '<div class="card" id="adminRecruitPreviewBar" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px"><span><b>Previewing Recruit Guide</b> — Recruits see this page when logged out.</span><a class="btn small" href="#/how-to">← Back to Admin &amp; Instructor Guide</a></div>' : "") +
      '<div class="page-head"><div><div class="eyebrow">Recruit Guide · 4th Edition · Session 93</div><h1>How to Use Academy Prep</h1>' +
      '<p>A quick guide for recruits. Everything here works offline after the first visit, and your progress stays on this device.</p></div>' +
      '<div class="page-actions"><a class="btn secondary" href="#/home">Back to Home</a></div></div>' +
      '<nav class="howto-jump" aria-label="How to Use sections">' +
        '<a href="#howto-start">Quick Start &amp; Install</a><a href="#howto-recruits">Study Tools</a><a href="#howto-schedule">Schedule &amp; Pledge</a><a href="#howto-ct">Control Tactics</a><a href="#howto-tele">Tele-Course &amp; Class Video</a><a href="#howto-offline">Offline Use</a>' +
      '</nav>' +

      section("howto-start", "Quick Start", "Install on your phone &amp; use offline",
        '<div class="howto-cols">' +
        '<div><h3>iPhone / iPad</h3>' + steps([
          "Open the app link in <b>Safari</b>.",
          "Tap the <b>Share</b> button (square with an arrow).",
          "Scroll down and tap <b>Add to Home Screen</b>, then <b>Add</b>.",
          "Open the new <b>FCCJA Prep</b> icon once while online so everything saves for offline use."
        ]) + '</div>' +
        '<div><h3>Android</h3>' + steps([
          "Open the app link in <b>Chrome</b>.",
          "Tap the <b>⋮</b> menu, then <b>Install app</b> or <b>Add to Home screen</b>.",
          "Confirm, then open the new icon once while online."
        ]) + '</div></div>') +

      section("howto-recruits", "For Recruits", "Study tools",
        bullets([
          '<b><a href="#/study">Study Materials</a>:</b> all 35 Virginia academy legal units with summaries, key rules, citations, and full-text search. Open a unit to read notes, flip its flashcards, or take its quiz.',
          '<b><a href="#/flashcards">Flashcards</a>:</b> tap a card to flip it, mark it <i>Known</i> or <i>Needs review</i>, and track mastery by unit.',
          '<b><a href="#/exams">Practice Exams</a>:</b> timed or untimed quizzes by unit or mixed. Review explanations and citations, and revisit missed questions in weak-area review.',
          '<b><a href="#/videos">Academy Videos</a>:</b> 43 compressed videos — 28 legal units, 12 class courses, and 3 exam review / practical videos. Filter by category, search by title, and mark videos watched.',
          '<b><a href="#/assessments">Exam &amp; Practical Dates</a>:</b> see published written exams, practicals, and any scheduled make-up exam dates.',
          '<b><a href="#/practicals">Practical Checklists</a>:</b> step-by-step skills checklists, including Traffic Direction &amp; Foot Pursuit.',
          '<b><a href="#/athletic-trainer">Athletic Trainer</a>:</b> open <b>Academy Pages → Athletic Trainer</b>, the Home screen card, or <b>More → Athletic Trainer</b>. Find Anna M. August and the Injury Care Clinic, dynamic warm-ups, stretching routines, visual guides, injury prevention, and offline handouts, with a direct link to the <a href="#/sheets/msr">MSR</a>.',
          '<b><a href="#/directory">Directory</a>:</b> find academy instructors, supervisors, scheduling staff, and the Athletic Trainer.',
          '<b><a href="#/reference">Reference &amp; Handbook</a>:</b> quick-reference guides and the full Virginia Law Enforcement &amp; Sheriff\'s Office Handbook PDF.',
          '<b><a href="#/sheets">Field Sheets</a>:</b> switch between EPO, ECO, TDO, <a href="#/sheets/msr">MSR (Medical Status Report)</a>, and the other sheet tabs to preview, open, print, or download attached forms offline. In <b>MSR (Medical Status Report)</b>, review the filing guide, fill in the report (saved only on your device), and use <b>Print / Save MSR PDF</b> for a one-page copy or <b>Clear Form</b> to remove your entries.',
          '<b><a href="#/pt">PT / CT &amp; Gym</a>:</b> gym sheets, home exercises, and your personal PT log.'
        ])) +

      section("howto-schedule", "For Recruits", "Schedule, printing &amp; the Pledge of Allegiance",
        bullets([
          '<b><a href="#/schedule">Schedule</a>:</b> Session 93 runs August 3, 2026 – March 4, 2027 (about 7 months: 1 month of Deputy School, then 6 months of Joint School for deputies and police officers). Check off completed blocks. Holiday days are marked, for example <b>New Year\'s Day — Holiday (Off)</b>.',
          '<b>Two schedule tabs:</b> if your schedule shows two tabs — <b>Admin Schedule</b> and <b>Original Routine</b> — switch between them anytime. The Original Standard Routine is always kept unchanged.',
          '<b><a href="#/print-schedule">Print Schedule Sheets</a>:</b> open <b>Schedule → Print Schedule Sheet</b> and choose one of three printable formats: <b>Academy Wall Board Grid</b>, <b>Compact Weekly Table</b>, or <b>Daily Briefing Sheet</b>. Recruits can view and print only the sheet for this week or the upcoming week, and only after Ms. Couch or Full Admin has verified that week. Choose a printable format, Color or Ink-saver black &amp; white, preview, then <b>Print Weekly Sheet</b>.',
          '<b>Pledge of Allegiance:</b> the Pledge appears on <a href="#/home">Home</a> and on <a href="#/reference">Reference &amp; Handbook</a>. In uniform, face the Flag and render the military salute; in civilian attire, stand at attention facing the Flag with your right hand over your heart.'
        ])) +

      section("howto-ct", "For Recruits", "Control Tactics",
        '<p>Open the <a href="#/control-tactics">Control Tactics</a> tab from <b>Academy Pages</b>.</p>' +
        bullets([
          "Mat-room and sterile safety rules, including the triple weapons check, tap-out / STOP rule, and injury reporting.",
          "Virginia use-of-force legal standards (<i>Graham v. Connor</i>, <i>Tennessee v. Garner</i>, Va. Code §§ 19.2-83.4 and 19.2-83.5).",
          "Four training reference diagrams; tap a diagram to enlarge it.",
          "Printable practical forms. Open a form and use <b>Print / Save PDF</b>.",
          'The <b>Control Tactics Handbook PDF</b>: <a href="handbook/Fairfax_CJA_Control_Tactics_Handbook.pdf" target="_blank" rel="noopener">open or download the handbook</a>.'
        ])) +

      section("howto-tele", "For Recruits", "Tele-Course &amp; Class Video Coverage",
        '<p>When an instructor is unavailable, open <b>Academy Pages → <a href="#/tele-course">Tele-Course</a></b> at the top of the app on your phone or computer. You can also open coverage from the class block itself in <a href="#/schedule">Schedule</a>.</p>' +
        steps([
          'Open <a href="#/tele-course">Academy Pages → Tele-Course</a>, or find the coverage on the class block in <a href="#/schedule">Schedule</a>.',
          'For a live session, tap <b>Join Tele-Course</b> to open the meeting link.',
          'For a class video, tap <b>Watch Class Video</b> to watch the assigned video.',
          'When finished, tap <b>Mark Complete</b>. Tap the same button again if you need to mark it incomplete.'
        ])) +

      section("howto-offline", "Offline Use", "How offline use works",
        bullets([
          "After the first online visit, the app saves the study units, quizzes, flashcards, schedule, handbooks, diagrams, and Control Tactics forms on your device.",
          "Videos play inline. Open a video once while online (or use its offline option) and it stays available without a connection.",
          "Your progress, schedule check-offs, flashcard marks, and quiz scores stay on this device. Use <a href=\"#/settings\">Backup &amp; Settings</a> to export or restore them.",
          "When a new edition is released, reconnect to the internet and reopen the app; it updates itself automatically."
        ]));

    bindJump(main);
  }

  /* ---------------- Admin & Instructor guide (Admin Console only) ---------------- */
  function adminGuideHtml() {
    return '<div class="howto-admin" id="adminHowTo">' +
      '<div class="card howto-section howto-admin-intro"><div class="eyebrow muted small howto-eyebrow">Admin &amp; Instructor Console</div>' +
      '<h2>Admin &amp; Instructor How to Use</h2>' +
      '<p>This guide is only visible inside the Admin Console after logging in to Admin Mode. It is available to <b>Full Admin</b> and to logged-in <b>instructors and staff</b>. Recruits never see it.</p>' +
      '<p class="muted small">Each section says who can use it: <b>Full Admin only</b>, or <b>Full Admin and staff with the matching tab access</b>. Staff without access to a tab can still read that tab, but its edit buttons are hidden.</p></div>' +
      '<nav class="howto-jump" aria-label="Admin &amp; Instructor How to Use sections">' +
        '<a href="#ahowto-login">Login &amp; Exit</a><a href="#ahowto-roles">Roles &amp; Staff Tab Access</a><a href="#ahowto-alerts">Agency Update Alerts</a><a href="#ahowto-schedule">Scheduling &amp; Holidays</a><a href="#ahowto-exams">Exams &amp; Retakes</a><a href="#ahowto-locks">Lock / Unlock</a><a href="#ahowto-updates">Monthly Update Bundles</a><a href="#ahowto-timelapse">Session Timelapse</a><a href="#ahowto-recruits">Session Recruits</a><a href="#ahowto-directory">Directory &amp; Reminders</a><a href="#ahowto-staff-info">Staff Info</a><a href="#ahowto-print">Print Schedule Sheets</a><a href="#ahowto-content">Content, Tele-Course &amp; Sheets</a>' + (isFullAdmin() ? '<a href="#ahowto-it">IT &amp; Source Code</a>' : '') +
      '</nav>' +

      section("ahowto-login", "Everyone in Admin Mode", "Logging in &amp; exiting Admin Mode",
        steps([
          "Tap <b>Admin</b> at the top right. The first time on a device, set the Admin PIN; afterwards enter that PIN.",
          "The <a href=\"#/commander\">Admin Console</a> opens. Use the tabs across the top to move between tools.",
          "To check what recruits see, use <b>Preview Recruit view (stay unlocked)</b> on the Overview tab.",
          "<b>Individual instructor PINs:</b> every instructor and staff member has their own PIN. Entering the <b>Main Admin / Supervisor PIN</b> opens Full Admin. Entering an individual instructor PIN signs you in directly as that staff member (for example <b>Signed in as Ms. Couch</b>) and locks the session to that person: you can edit only your assigned pages, and the <b>Acting as</b> switcher, <b>Staff PINs &amp; Credentials</b>, <b>Manage Staff Tab Access</b>, and <b>IT &amp; Source Code</b> are not available.",
          "<b>Forgot PIN? Verify by phone:</b> on the PIN sign-in window, tap <b>Forgot PIN? Verify by phone</b> if a supervisor is not available. Choose <b>Instructor / Staff</b> and your name, or <b>Main Admin (Supervisor)</b>, then enter your registered recovery phone number. If it matches the number on file, you can set a new unique PIN and you are signed in right away. If no recovery phone is on file, ask a Supervisor to add one in <b>Staff PINs &amp; Credentials</b>.",
          "To leave, tap the one-tap <b>Exit Admin</b> button at the top right (or <b>Exit Admin</b> on the Overview tab) to return to Recruit view. Always exit before handing a shared device to a recruit."
        ])) +

      section("ahowto-roles", "Full Admin sets access · all staff can view", "Switching roles &amp; staff tab access",
        '<p>The <b>Acting as</b> menu in the Admin Mode bar (and on the Overview <b>Staff Tab Access</b> card) switches the console to a staff member\'s permissions, so you can operate or test as that person.</p>' +
        bullets([
          "<b>Full Admin (All Tabs):</b> every console tool, plus Agency Update Alerts and staff permission changes.",
          "<b>Instructors and staff:</b> see every console tab, including this How to Use guide, but can only edit the tab areas assigned to them. Other tabs show their content without edit, upload, or delete buttons, plus a note that the area is managed by authorized staff.",
          "<b>View Only</b> staff can read every tab but cannot change anything.",
           "<b>Default page ownership:</b> Ms. Couch edits Scheduling (Schedule Editor, weekly verification, holidays, curriculum order, session timelapse, print sheets, and exams &amp; retakes). Ms. August edits the Athletic Trainer page. MPO Bork and MPO Mulhorn edit Control Tactics. Full Admin can edit every page and can change these assignments in Manage Staff Tab Access."
        ]) +
        '<h3>Assigning tab access <span class="howto-role">Full Admin, or staff with Directory &amp; Staff Access</span></h3>' +
        steps([
          'Open <a href="#/directory">Directory</a> in Admin Mode and tap <b>Edit</b> on a staff card (or <b>+ Add Staff</b>).',
          'Under <b>Tab Access Permissions</b>, pick a role preset: <b>Full Admin</b>, <b>Instructor</b>, <b>Scheduling &amp; Exams</b>, <b>Athletic Trainer</b>, or <b>View Only</b>.',
          'Fine-tune the nine tab areas: <b>Schedule &amp; Holidays</b>, <b>Exams &amp; Attempts</b>, <b>Course Locks &amp; Content</b>, <b>Control Tactics</b>, <b>Field Sheets &amp; MSR</b>, <b>Tele-Course &amp; Videos</b>, <b>Athletic Trainer</b>, <b>Directory &amp; Staff Access</b>, and <b>Monthly Offline Updates</b>. Then tap <b>Save Staff</b>.',
          'Switch <b>Acting as</b> back to <b>Full Admin (All Tabs)</b> to restore every control.'
        ]) +
        '<h3>Staff PINs &amp; Credentials <span class="howto-role full">Main Admin (Supervisors) only</span></h3>' +
        '<p>Main Admin (Supervisors) can open <b>Staff PINs &amp; Credentials</b> from the Admin Mode bar, the Overview <b>Staff Tab Access</b> card, or <a href="#/commander/credentials">Admin Console → Staff PINs &amp; Credentials</a> (also shown on the Directory / Manage Staff Tab Access page). It lists every staff member\'s name, role or title, assigned pages, PIN, and recovery phone number.</p>' +
        steps([
          "PINs are masked by default. Use <b>Show</b> / <b>Hide</b> on a row, <b>Show All</b> / <b>Hide All</b>, or <b>Copy PIN</b>.",
          "Use <b>Change / Set PIN</b> to set a custom 4–6 digit PIN, or <b>Regenerate PIN</b> for a new random PIN. PINs must be unique and cannot match the Main Admin PIN. <b>Reset Default Staff PINs</b> restores the originally assigned PINs.",
          "Set the <b>Main Admin (Supervisor) recovery phone</b> at the top of the panel, and each staff member's <b>Recovery phone number</b> (pre-filled from the Directory phone). These numbers are used by <b>Forgot PIN? Verify by phone</b>.",
          "Use <b>Print Credentials Sheet</b>, <b>Export CSV</b>, or <b>Export JSON</b> to keep a supervisor copy. PINs are stored locally on the device and are included in Admin Backup/Export.",
          "New staff members added to the Directory automatically receive a unique PIN. Instructors signed in with their own PIN never see this list."
        ]) +
        '<p>The Directory shows a <b>Tab Access</b> line on every staff card. Staff tab access is saved on this device and travels with Monthly Offline Update Bundles.</p>') +

      section("ahowto-alerts", "Full Admin only", "Agency Update Alerts",
        '<p><span class="howto-role full">Full Admin only</span> The <b>Agency Update Alerts</b> panel appears at the top of the Admin Console for Full Admin. It stays hidden for recruits, logged-out visitors, and instructors or staff acting with restricted access.</p>' +
        bullets([
          "The panel lists verified public updates from <b>DCJS</b>, <b>Virginia LIS</b>, <b>Fairfax CJA</b>, and <b>FCSO</b>, with an unread count badge and the last-checked time.",
          "Use the source links to open the official agency page for each update.",
          "<b>Mark Read</b> / <b>Mark All Read</b> clears the unread badge; <b>Dismiss</b> hides an alert (use <b>Restore Dismissed</b> to bring it back).",
          "<b>Refresh Alerts</b> checks the agency feed again right away.",
          "The weekly app update and the daily brief check add new verified agency updates to this panel automatically."
        ])) +

      section("ahowto-schedule", "Schedule &amp; Holidays access", "Scheduling, holidays &amp; closures",
        '<p><span class="howto-role">Full Admin and staff with Schedule &amp; Holidays</span></p>' +
        bullets([
          '<b><a href="#/commander/schedule">Schedule Editor</a>:</b> add, edit, duplicate, move, or delete schedule blocks, set times, categories, and <b>Instructor(s)</b>. Block types include class, exam, TO Counseling, Lunch, PT/CT, PT Conditioning, and Demo / Practical.',
          '<b><a href="#/commander/order">Curriculum &amp; Schedule Order</a>:</b> reorder classes, practicals, and exams with <b>Move Up</b> / <b>Move Down</b>.',
          "<b>Offer Both to Recruits</b> lets recruits switch between the Admin Schedule and the Original Routine. <b>Reset Custom to Original</b> restores the standard order and keeps a backup of your custom order.",
          '<b><a href="#/commander/colors">Category Colors</a>:</b> change the color of each block category used on the schedule and printed sheets.',
          '<b><a href="#/commander/holidays">Holidays &amp; Conflicts</a>:</b> review detected holiday, weekend, and window conflicts and apply a suggestion. Use <b>Add closure day</b> / <b>Add custom county / academy closure</b> for closures, and <b>Remove</b> to delete one.',
          "<b>Auto-Reflow Around Holidays — Preserving Custom Order</b> moves items off holidays and closures; <b>Undo Holiday Auto-Reflow</b> reverses it."
        ])) +

      section("ahowto-exams", "Exams &amp; Attempts access", "Exams &amp; retake windows",
        '<p><span class="howto-role">Full Admin and staff with Exams &amp; Attempts</span></p>' +
        steps([
          'Open <a href="#/commander/assessments">Exams &amp; Retakes</a>.',
          "Tap <b>+ Schedule written exam</b> or <b>+ Schedule practical</b>, set the date, time, and pass threshold, and save. Use <b>Publish</b> so recruits see it on Exam &amp; Practical Dates, or <b>Unpublish</b> to hide it.",
          "Use <b>Edit / reschedule</b> to change an exam, or <b>Delete</b> to remove it.",
          "Open <b>2nd / 3rd attempts</b> to record retakes. <b>Fill suggested retake windows from rules</b> proposes retake dates from the written exam and practical retake rules; adjust them and tap <b>Save attempts</b>.",
          "Update the retake rules themselves with <b>Save retake rules</b> when academy policy changes."
        ])) +

      section("ahowto-locks", "Course Locks &amp; Content access", "Locking &amp; unlocking modules",
        '<p><span class="howto-role">Full Admin and staff with Course Locks &amp; Content</span></p>' +
        bullets([
          'Open <a href="#/commander/locks">Lock / Unlock</a>. Everything is unlocked by default.',
          "Lock or unlock whole <b>Modules (phases)</b>, <b>Course areas</b> (such as quizzes, flashcards, videos, or the handbook), practical checklists, or handbook sections.",
          "Under <b>Study units (all 35)</b>, lock or unlock notes, quizzes, and flashcards for individual units, or use <b>Lock all 35 units</b> / <b>Unlock All</b>.",
          "Use <b>Bulk lock / unlock by week or phase</b> to lock a whole week at once.",
          "Locked items show a lock to recruits; Admin Mode always sees everything."
        ])) +

      section("ahowto-updates", "Monthly Offline Updates access", "Monthly offline update bundles",
        '<p><span class="howto-role">Full Admin and staff with Monthly Offline Updates</span></p>' +
        steps([
          'Open <a href="#/commander/updates">Monthly Updates</a> (or <a href="#/updates">More → Monthly Update</a>).',
          "In the <b>Admin bundle generator</b>, tap <b>Generate &amp; download bundle</b> to create the 30-day update bundle with schedule, content, locks, directory, and sheet changes.",
          "Share the bundle file with recruits and staff on other devices.",
          "To apply a bundle, use <b>Choose bundle file (.json)</b> or <b>Verify and apply pasted bundle</b>. Bundles are checked with a SHA-256 checksum before they are applied."
        ])) +

      section("ahowto-timelapse", "Schedule &amp; Holidays access", "Session timelapse",
        '<p><span class="howto-role">Full Admin and staff with Schedule &amp; Holidays</span></p>' +
        bullets([
          'Open <a href="#/commander/timelapse">Session Timelapse</a>. Session 93 runs August 3, 2026 – March 4, 2027 (1-month Deputy School + 6-month Joint School).',
          "Under <b>Session configuration</b>, set the session start and end dates and available training days, then tap <b>Save session timelapse</b>.",
          "The <b>Timelapse calculation</b> shows whether the curriculum fits. A <b>Timelapse Overflow Warning</b> means content runs past the session end; move or combine blocks, or adjust closures."
        ])) +

      section("ahowto-recruits", "All Admin Mode staff can view · Recruits access to edit", "Session Recruits",
        bullets([
          '<b><a href="#/commander/recruits">Session Recruits</a></b>: browse the whole session, each platoon, or breakout groups, and search by name, EIN, badge, phone, email, or license plate. Recruit information is <b>stored locally on this device only</b>.',
          '<b>Full Admin and staff with Session Recruits access</b> can add, edit, and delete recruits, including photos, contact details, uniform / PT fitting sizes (Shirt Size and Pant Size), resumes, and vehicles; track courses, written exams, and practical skills; and add timestamped notes.',
          '<b>Edit Tabs / Groups</b> lets you add, rename, reorder, or remove platoons and any number of breakout groups. Removing a group lets you move its recruits to another group.',
          '<b>Recruit Intake Window</b> is closed by default. Open it to let a recruit submit their own information. Recruits can enter their own Shirt Size and Pant Size under <b>Uniform / Fitting Sizes</b>. After submission, the recruit is locked out until an admin uses <b>Reset / Re-allow Device Submission</b> or <b>Allow Re-submission</b> in the recruit’s profile.',
          'Use <b>Share Intake with Other Devices</b> for recruits on their own phones. They download a submission packet and send it to you privately; use <b>Import Recruit Submission(s)</b> to add one or more packets to the roster.',
          'Export JSON backups (including photos, resumes, and groups), import a backup, export or import CSV (including Shirt Size and Pant Size), or print the current view. <b>Load Example Roster</b> previews fictional records; <b>Clear Example Data</b> removes only those examples. Full Admin assigns Recruits access through <b>Staff Tab Access</b>.'
        ])) +

      section("ahowto-directory", "Directory &amp; Staff Access", "Directory, birthdays &amp; reminders",
        bullets([
          '<b><a href="#/commander/directory">Directory</a></b> <span class="howto-role">Full Admin and staff with Directory &amp; Staff Access</span>: add staff with <b>+ Add Staff</b>, or <b>Edit</b> a staff card to update names, roles, contact details, and tab access.',
          '<b><a href="#/commander/staff-info">Staff Info</a></b> <span class="howto-role">Full Admin (Supervisors) and each instructor for their own profile</span>: open <b>Staff Info</b> in the Admin Console, next to <b>Session Recruits</b> and <b>Directory</b>. Full Admin can view, search, and filter every staff profile by agency or role / assignment, and can add, edit, delete, print a summary, and export or import JSON or CSV. Each instructor signed in with their own instructor PIN can view and edit <b>only their own</b> Staff Info profile (personal contact, emergency contact, badge / EIN, certifications, and vehicle). They cannot see other staff members\' private records. Profiles are linked to the Staff Directory: a staff member added later in the Directory automatically gets a Staff Info record, and a profile added by Full Admin on Staff Info is also added to the Staff Directory so that person receives an individual instructor PIN and a Forgot-PIN recovery phone slot. Personal, EIN, badge, emergency contact, and vehicle details stay <b>on this device only</b> and are never committed to the public repository.',
          '<b><a href="#/commander/birthdays">Birthdays</a></b> <span class="howto-role">Admin Mode</span>: add recruits one at a time or use <b>Bulk import roster</b> from a spreadsheet. Upcoming birthdays appear as reminders on Home.',
          '<b><a href="#/commander/reminders">Reminders</a></b> <span class="howto-role">Admin Mode</span>: manage the built-in reminder library and add custom recruit reminders shown on Home.',
          '<b>Recruit Equipment Carry Checklist</b> in <a href="#/commander/reminders">Reminders</a>: Full Admin and staff with Reminders access can set the current active stage and add, edit, reorder, or remove training stages and equipment. Customizations are included in Monthly Update Bundles.'
        ])) +

      section("ahowto-print", "Everyone in Admin Mode", "Printing schedule sheets",
        steps([
          'Open <a href="#/print-schedule">Print Schedule Sheet</a> from the Academy Pages bar, the Overview <b>4th Edition admin tools</b>, or <b>Schedule → Print Schedule Sheet</b>.',
          "Choose a format: <b>Academy Wall Board Grid</b> (FCCJA calendar style with mini monthly calendars, a Monday–Friday hourly grid, color-coded blocks with instructor names, notes rows, and holiday days), <b>Compact Weekly Table</b>, or <b>Daily Briefing Sheet</b>.",
          "Choose one week or all weeks, Color or Ink-saver black &amp; white, preview, then <b>Print / Save PDF</b>.",
          "Staff with Schedule &amp; Holidays can use <b>Edit Schedule</b> to fix blocks before printing.",
          "<b>Weekly Schedule Verification:</b> Ms. Couch and Full Admin verify this week or the upcoming week before recruits can view or print that weekly sheet. Open <b>Admin Console → Overview</b>, <b>Schedule Editor</b>, or <b>Print Schedule Sheet</b> and use <b>Weekly Schedule Verification</b>. Choose <b>Verify Week for Recruit Printing</b>, or <b>Revoke Verification</b> to hide it again. Other instructors and staff can see the status but cannot change it. Recruits only see a verified sheet for this week or the upcoming week."
        ])) +

      section("ahowto-content", "Matching tab access", "Control Tactics, Tele-Course, Field Sheets &amp; Athletic Trainer",
        bullets([
          '<b><a href="#/control-tactics">Control Tactics</a></b> <span class="howto-role">Full Admin and staff with Control Tactics</span>: in Admin Mode use <b>Edit</b>, <b>Move Up</b>, <b>Move Down</b>, or <b>Delete</b> on rules, officer directives, practical checklists, and instructor form items, or <b>+ Add Rule / Directive</b>. <b>Reset to Default Rules</b> restores the originals after confirmation.',
          '<b><a href="#/tele-course">Tele-Course &amp; Class Video</a></b> <span class="howto-role">Full Admin and staff with Tele-Course &amp; Videos</span>: tap <b>+ Add Live Tele-Course</b> to post a meeting link, or <b>+ Assign / Upload Class Video</b> to assign a built-in video, add a hosted link, or upload an .mp4, .webm, or .mov file. To attach coverage to a class, open <a href="#/schedule">Schedule</a>, choose <b>Instructor Coverage</b> on that block, and save. Use <b>Edit</b> or <b>Delete</b> to change an entry.',
          '<b><a href="#/sheets">Field Sheets</a></b> <span class="howto-role">Full Admin and staff with Field Sheets &amp; MSR</span>: use <b>Upload Sheet (PDF / Image)</b> to attach agency forms and <b>+ Add Sheet Tab</b> to create tabs. Custom tabs can be edited or deleted, and files replaced or deleted. The same tools are under <a href="#/commander/sheets">Custom Sheets</a>.',
          '<b><a href="#/athletic-trainer">Athletic Trainer</a></b> <span class="howto-role">Full Admin and staff with Athletic Trainer</span>: edit clinic details, add, edit, reorder, delete, or reset items, and upload handouts.',
          "Share these changes with other devices through a Monthly Offline Update Bundle."
        ])) +

      (isFullAdmin() ? section("ahowto-it", "Full Admin only · For agency IT", "IT &amp; Source Code",
        '<p>Source code and release files: <a href="' + REPO + '" target="_blank" rel="noopener">github.com/ClayFolks/fairfax-cja-academy-prep</a></p>' +
        '<p>The app is a static offline web app. It can be hosted on any web server or moved to an agency domain without code changes.</p>' +
        '<div class="agency-license-notice" data-agency-license="1"><h3>Agency Licensing &amp; Commercial Rights (FCPD &amp; FCSO)</h3><p><b>Fairfax County Police Department (FCPD)</b> and <b>Fairfax County Sheriff’s Office (FCSO)</b> are explicitly granted permission to license or <b>sell this app or parts of its app data, curriculum content, templates, or modules to other counties or agencies for profit</b> if deemed necessary by either agency. This permission is perpetual, irrevocable, worldwide, and royalty-free.</p><p class="agency-license-privacy"><b>Privacy:</b> Locally stored recruit personal information is not part of this grant and must remain protected under agency privacy laws and policies.</p></div>' +
        '<p class="btn-row"><a class="btn secondary" href="https://github.com/ClayFolks/fairfax-cja-academy-prep" target="_blank" rel="noopener">IT &amp; Source Code (GitHub)</a><a class="btn secondary" href="https://github.com/ClayFolks/fairfax-cja-academy-prep/blob/main/APP_DEVELOPMENT_PROGRESS.md" target="_blank" rel="noopener">App Development Progress Log</a><a class="btn secondary" href="https://github.com/ClayFolks/fairfax-cja-academy-prep/blob/main/AGENCY_LICENSING_GRANT.md" target="_blank" rel="noopener">Agency Licensing Grant (FCPD &amp; FCSO)</a></p>' +
        '<p class="credit"><b>Built by ClayFolks</b></p>') : '') +
      '</div>';
  }

  function decorateAdminConsole(r) {
    if (!r || r.name !== "commander") return;
    var main = document.getElementById("main");
    if (!main) return;
    if (!isAdmin()) {
      // Logged out or Recruit view: never leave admin guide content or links in the page.
      main.querySelectorAll('#adminHowTo, a[href="' + ADMIN_HOWTO + '"]').forEach(function (el) { el.remove(); });
      return;
    }
    var tabs = main.querySelector(".cmd-tabs");
    if (!tabs) return;
    var active = r.a === "how-to";
    var link = tabs.querySelector('a[href="' + ADMIN_HOWTO + '"]');
    if (!link) {
      tabs.insertAdjacentHTML("beforeend", '<a role="tab" class="howto-admin-tab" href="' + ADMIN_HOWTO + '" aria-selected="false">How to Use</a>');
      link = tabs.querySelector('a[href="' + ADMIN_HOWTO + '"]');
    }
    if (!active) {
      link.classList.remove("active");
      link.setAttribute("aria-selected", "false");
      return;
    }
    tabs.querySelectorAll("a.active").forEach(function (a) {
      if (a !== link) { a.classList.remove("active"); a.setAttribute("aria-selected", "false"); }
    });
    link.classList.add("active");
    link.setAttribute("aria-selected", "true");
    var guide = main.querySelector("#adminHowTo");
    if (guide && (guide.getAttribute("data-full-admin") === "1") !== isFullAdmin()) {
      guide.remove();
      guide = null;
    }
    if (!guide) {
      var node = tabs.nextSibling;
      while (node) { var nx = node.nextSibling; node.remove(); node = nx; }
      tabs.insertAdjacentHTML("afterend", adminGuideHtml());
      var inserted = main.querySelector("#adminHowTo");
      if (inserted) inserted.setAttribute("data-full-admin", isFullAdmin() ? "1" : "0");
      bindJump(main);
    }
    main.querySelectorAll(".staff-access-notice[data-access-key]").forEach(function (n) {
      if (n.getAttribute("data-access-key") === "full") n.remove();
    });
  }

  /* ---------------- Navigation ---------------- */
  function decorateNav() {
    var active = isHowTo();
    var top = document.getElementById("topnav");
    if (top && !top.querySelector('a[href="#/how-to"]')) {
      top.insertAdjacentHTML("beforeend", '<a href="#/how-to"' + (active ? ' aria-current="page"' : "") + ">How to Use</a>");
    }
    // The Academy Pages bar keeps a single How to Use entry only where the top bar is hidden (small screens handled below).
    var bottom = document.getElementById("bottomnav");
    if (bottom && !bottom.querySelector('a[href="#/how-to"]')) {
      var moreBtn = bottom.querySelector(".more-btn");
      var linkHtml = '<a href="#/how-to"' + (active ? ' aria-current="page"' : "") + '><span class="ico">?</span>How to</a>';
      if (moreBtn) moreBtn.insertAdjacentHTML("beforebegin", linkHtml);
      else bottom.insertAdjacentHTML("beforeend", linkHtml);
    }
    if (active) {
      document.querySelectorAll('#topnav a[aria-current="page"], #bottomnav [aria-current="page"], .subnav a[aria-current="page"]').forEach(function (el) {
        if (el.getAttribute("href") !== "#/how-to") el.removeAttribute("aria-current");
      });
    }
    var more = document.querySelector(".more-grid");
    if (more) {
      var moreLink = more.querySelector('a[href="#/how-to"]');
      var moreDesc = isAdmin() ? "Admin &amp; Instructor guide: console, staff access, and tools" : "Recruit guide: study tools, install, and offline use";
      if (!moreLink) {
        more.insertAdjacentHTML("afterbegin", '<a href="#/how-to" data-action="more-link"' + (active ? ' aria-current="page"' : "") + ">How to Use<small>" + moreDesc + "</small></a>");
      } else {
        var sm = moreLink.querySelector("small");
        if (sm) sm.innerHTML = moreDesc;
      }
    }
    // Admin guide links exist only while Admin Mode is on.
    if (!isAdmin()) {
      document.querySelectorAll('a[href="' + ADMIN_HOWTO + '"]').forEach(function (el) { el.remove(); });
    }
  }

  function decorateHome() {
    var main = document.getElementById("main");
    if (!main) return;
    var existing = main.querySelector("#howToHome");
    if (existing) existing.remove();
    var admin = isAdmin();
    var html = admin
      ? '<a class="card howto-home" id="howToHome" href="#/how-to"><div><div class="eyebrow muted small howto-eyebrow">Admin Mode</div><h3>Admin &amp; Instructor How to Use</h3><p>Console tabs, staff tab access, weekly schedule verification, equipment checklist, and session tools.</p></div><span class="go">Open Admin guide →</span></a>'
      : '<a class="card howto-home" id="howToHome" href="#/how-to"><div><div class="eyebrow muted small howto-eyebrow">New here?</div><h3>How to Use Academy Prep</h3><p>Install on your phone, study with flashcards and practice exams, find videos, and use the app offline.</p></div><span class="go">Open guide →</span></a>';
    var hero = main.querySelector(".hero");
    if (hero) hero.insertAdjacentHTML("afterend", html); else main.insertAdjacentHTML("afterbegin", html);
  }

  function install() {
    var UI = window.AcademyUI;
    if (!UI) { setTimeout(install, 30); return; }
    var origGuard = UI.guard;
    UI.guard = function (r) {
      if (r && r.name === "how-to") {
        if (isAdmin() && r.a !== "recruit") { viewAdminStandalone(); return true; }
        view(r.a === "recruit");
        return true;
      }
      return origGuard ? origGuard(r) : false;
    };
    var origAfter = UI.afterRender;
    UI.afterRender = function (r) {
      if (origAfter) origAfter(r);
      decorateNav();
      if (r && r.name === "home") decorateHome();
      decorateAdminConsole(r);
    };
    document.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest('[data-action="more-open"]');
      if (t) setTimeout(decorateNav, 0);
    });
    decorateNav();
    var h = location.hash || "";
    if (isHowTo() || isAdminHowTo() || h === "" || h === "#" || h.indexOf("#/home") === 0) window.dispatchEvent(new HashChangeEvent("hashchange"));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install); else install();
})();
