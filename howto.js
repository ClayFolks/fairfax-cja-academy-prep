/* Fairfax County Criminal Justice Academy — Academy Prep 4th Edition
   "How to Use" tab: open to everyone (recruits, instructors, commanders). Never locked. */
(function () {
  "use strict";
  var REPO = "https://github.com/ClayFolks/fairfax-cja-academy-prep";

  function section(id, eyebrow, title, body) {
    return '<section class="card howto-section" id="' + id + '"><div class="eyebrow muted small howto-eyebrow">' + eyebrow + '</div><h2>' + title + '</h2>' + body + '</section>';
  }
  function steps(items) {
    return '<ol class="howto-list">' + items.map(function (i) { return "<li>" + i + "</li>"; }).join("") + "</ol>";
  }
  function bullets(items) {
    return '<ul class="howto-list">' + items.map(function (i) { return "<li>" + i + "</li>"; }).join("") + "</ul>";
  }

  function view() {
    var main = document.getElementById("main");
    main.innerHTML =
      '<div class="page-head"><div><div class="eyebrow">How to Use · 4th Edition · Session 93</div><h1>How to Use Academy Prep</h1>' +
      '<p>A quick guide for recruits, instructors, and admins. Everything here is free, works offline after the first visit, and keeps your progress on this device.</p></div>' +
      '<div class="page-actions"><a class="btn secondary" href="#/home">Back to Home</a></div></div>' +
      '<nav class="howto-jump" aria-label="How to Use sections">' +
        '<a href="#howto-start">Quick Start &amp; Install</a><a href="#howto-recruits">For Recruits</a><a href="#howto-ct">Control Tactics &amp; Instructors</a><a href="#howto-tele">Tele-Course &amp; Class Video</a><a href="#howto-commanders">For Admins</a><a href="#howto-it">IT &amp; Source Code</a>' +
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
        ]) + '</div></div>' +
        '<h3>How offline use works</h3>' +
        bullets([
          "After the first online visit, the app saves the study units, quizzes, flashcards, schedule, handbooks, diagrams, and Control Tactics forms on your device.",
          "Videos play inline. Open a video once while online (or use its offline option) and it stays available without a connection.",
          "Your progress, schedule check-offs, flashcard marks, and quiz scores stay on this device. Use <a href=\"#/settings\">Backup &amp; Settings</a> to export or restore them.",
          "When a new edition is released, reconnect to the internet and reopen the app; it updates itself automatically."
        ])) +

      section("howto-recruits", "For Recruits", "Daily study",
        bullets([
          '<b><a href="#/study">Study Materials</a>:</b> all 35 Virginia academy legal units with summaries, key rules, citations, and full-text search. Open a unit to read notes, flip its flashcards, or take its quiz.',
          '<b><a href="#/flashcards">Flashcards</a>:</b> tap a card to flip it, mark it <i>Known</i> or <i>Needs review</i>, and track mastery by unit.',
          '<b><a href="#/exams">Practice Exams</a>:</b> timed or untimed quizzes by unit or mixed. Review explanations and citations, and revisit missed questions in weak-area review.',
          '<b><a href="#/videos">Academy Videos</a>:</b> 42 compressed videos — 28 legal units, 11 class courses, and 3 exam review / practical videos. Filter by category, search by title, and mark videos watched.',
          '<b><a href="#/practicals">Practical Checklists</a>:</b> step-by-step skills checklists, including Traffic Direction &amp; Foot Pursuit.',
          '<b><a href="#/athletic-trainer">Athletic Trainer</a>:</b> open <b>Academy Pages → Athletic Trainer</b>, the Home screen card, or <b>More → Athletic Trainer</b> without entering Admin Mode. Find Anna M. August and the Injury Care Clinic, dynamic warm-ups, stretching routines, visual guides, injury prevention, and offline handouts, with a direct link to the <a href="#/sheets/msr">MSR</a>. Admins can edit clinic details, add, edit, reorder, delete, or reset items, and upload handouts. Changes are included in Monthly Offline Update Bundles.',
          '<b><a href="#/directory">Directory</a>:</b> find academy instructors, supervisors, scheduling staff, and the Athletic Trainer. Admins can update contact details in Admin Mode.',
          '<b><a href="#/reference">Reference &amp; Handbook</a>:</b> quick-reference guides and the full Virginia Law Enforcement &amp; Sheriff\'s Office Handbook PDF.',
          '<b><a href="#/sheets">Field Sheets</a>:</b> switch between EPO, ECO, TDO, <a href="#/sheets/msr">MSR (Medical Status Report)</a>, and the other sheet tabs to preview, open, print, or download attached forms offline. In <b>MSR (Medical Status Report)</b>, review the filing guide, fill in the report (saved only on your device), and use <b>Print / Save MSR PDF</b> for a one-page copy or <b>Clear Form</b> to remove your entries. In Admin Mode, use <b>Upload Sheet (PDF / Image)</b> to attach agency EPO, ECO, TDO, MSR, or other PDF, image, and Word files, and <b>+ Add Sheet Tab</b> to create tabs for additional sheets. Admins can edit or delete custom tabs and replace or delete files. Custom tabs and attachments can be shared in Monthly Offline Update Bundles.',
          '<b><a href=\"#/schedule\">Schedule</a>:</b> Session 93 runs August 3, 2026 – March 4, 2027 (about 7 months: 1 month of Deputy School, then 6 months of Joint School for deputies and police officers). Check off completed blocks.',
        '<b><a href="#/print-schedule">Print Schedule Sheets</a>:</b> open <b>Schedule → Print Schedule Sheet</b> and choose one of three printable formats: <b>Academy Wall Board Grid</b> (FCCJA calendar style with the date range, two mini monthly calendars, a Monday–Friday hourly grid, color-coded exam, TO Counseling, demo/practical, class, lunch, and PT/CT blocks with instructor names, notes rows, and holiday days such as <b>New Year\'s Day — Holiday (Off)</b>), <b>Compact Weekly Table</b> (agenda by week and day with times, categories, instructors, focus, and checkboxes), or <b>Daily Briefing Sheet</b> (one page per day with instructors, tele-course / coverage status, linked study units, and notes space). Choose one week or all weeks, Color or Ink-saver black &amp; white, preview, then <b>Print / Save PDF</b>. Schedule blocks can list their <b>Instructor(s)</b>, and block types include TO Counseling, Lunch, PT/CT, PT Conditioning, and Demo / Practical. The schedule includes the academy <b>Week 17 (Dec 14 – Dec 18, 2026)</b> traffic block.',
          '<b>Original Standard Routine vs. Admin Schedule:</b> when your admin turns on <b>Offer Both to Recruits</b>, the Schedule shows two tabs — <b>Admin Schedule</b> and <b>Original Routine</b>. Switch between them anytime; the Original Standard Routine is always kept unchanged.'
        ])) +

      section("howto-ct", "For Control Tactics &amp; Instructors", "Control Tactics tab &amp; Instructor Coverage",
        '<h3><a href="#/control-tactics">Control Tactics</a> tab</h3>' +
        bullets([
          "Mat-room and sterile safety rules, including the triple weapons check, tap-out / STOP rule, and injury reporting.",
          "Virginia use-of-force legal standards (<i>Graham v. Connor</i>, <i>Tennessee v. Garner</i>, Va. Code §§ 19.2-83.4 and 19.2-83.5).",
          "Four training reference diagrams; tap a diagram to enlarge it.",
          "Printable instructor forms, including the Practical Competency &amp; 1st/2nd/3rd Attempt Remediation Sheet. Open a form and use <b>Print / Save PDF</b>.",
          'The <b>Control Tactics Handbook PDF</b>: <a href="handbook/Fairfax_CJA_Control_Tactics_Handbook.pdf" target="_blank" rel="noopener">open or download the handbook</a>.'
        ]) +
        '<h3>Editing Control Tactics in Admin Mode</h3>' +
        '<p>Admins can add, edit, reorder, delete, or reset Control Tactics rules and officer directives in <b>Admin Mode</b>. Tap <b>Admin</b> at the top right, open <a href="#/control-tactics">Control Tactics</a>, and use <b>Edit</b>, <b>Move Up</b>, <b>Move Down</b>, or <b>Delete</b> on an item. Use <b>+ Add Rule / Directive</b> to add rules such as "When feasible, the officer shall..." with an optional statute or category tag. The same controls are available for practical evaluation checklists and individual instructor form items.</p>' +
        '<p>Changes save automatically on the device. <b>Reset to Default Rules</b> at the top of Control Tactics asks for confirmation before restoring the original rules and checklists. To share changes with every recruit, export a <b>Monthly Offline Update Bundle</b> from the monthly updates area; recruits see the updated rules after importing it. Tap <b>Exit Admin</b> at the top right to return to Recruit view.</p>' +
        '<h3>Instructor Coverage (Tele-Course &amp; Class Video)</h3>' +
        '<p>Open <a href="#/tele-course">Tele-Course &amp; Class Video Coverage</a> directly from <b>Academy Pages → Tele-Course</b> at the top of the app. Coverage attached to a class also appears on that class block in <a href="#/schedule">Schedule</a>.</p>') +

      section("howto-tele", "For Everyone", "Tele-Course &amp; Class Video Coverage",
        '<p>When an instructor is unavailable, open <b>Academy Pages → <a href="#/tele-course">Tele-Course</a></b> at the top of the app on your phone or computer. Everyone can view this page without entering Admin Mode. It lists both coverage attached to scheduled classes and standalone sessions. You can also open coverage from the class block itself in <a href="#/schedule">Schedule</a>.</p>' +
        '<h3>Recruits</h3>' + steps([
          'Open <a href="#/tele-course">Academy Pages → Tele-Course</a>, or find the coverage on the class block in <a href="#/schedule">Schedule</a>.',
          'For a live session, tap <b>Join Tele-Course</b> to open the meeting link.',
          'For a class video, tap <b>Watch Class Video</b> to watch the assigned or uploaded video.',
          'When finished, tap <b>Mark Complete</b>. Tap the same button again if you need to mark it incomplete.'
        ]) +
        '<h3>Instructors &amp; Admins</h3>' + steps([
          'Open <a href="#/tele-course">Academy Pages → Tele-Course</a> and tap <b>Enter Admin Mode</b>.',
          'Tap <b>+ Add Live Tele-Course</b> to post a meeting link (Teams, Zoom, Webex, or a county link).',
          'Tap <b>+ Assign / Upload Class Video</b> to assign a built-in academy video, add a hosted video link, or choose <b>Upload video file</b> and upload an .mp4, .webm, or .mov file.',
          'To attach coverage to a specific class block, open <a href="#/schedule">Schedule</a>, choose <b>Instructor Coverage</b> on that block, select Live Tele-Course or Class Video, and save. The class is marked <b>Instructor Unavailable</b>.',
          'Use <b>Edit</b> or <b>Delete</b> on the Tele-Course page to change or remove an entry.'
        ]) +
        '<p>Coverage also appears on Home and Schedule, and assigned class videos appear in Videos. Send coverage to other devices with a <a href="#/updates">Monthly Update Bundle</a>. Uploaded video files are stored on the device where they were uploaded for offline playback.</p>') +

      section("howto-commanders", "For Admins", "Admin Mode",
        steps([
          "Tap <b>Admin</b> at the top right. The first time, set your own Admin PIN on this device; afterwards enter that PIN.",
          "To leave, tap the one-tap <b>Exit Admin</b> button at the top right (or use Exit inside the Admin Console) to return to Recruit view.",
          'Open the <a href="#/commander">Admin Console</a> to schedule written exams and practicals, set pass thresholds, and record 1st, 2nd, and 3rd attempt retakes.',
          "<b>Control Tactics:</b> add, edit, reorder, delete, or reset rules, officer directives, and checklists. All changes are included in the Monthly Offline Update Bundle.",
          "<b>Curriculum &amp; Schedule Order:</b> reorder classes, practicals, and exams with <b>Move Up</b> / <b>Move Down</b>, or edit, add, duplicate, and delete entries in the Admin Custom Schedule.",
          "<b>Offer Both to Recruits</b> lets recruits switch between the Admin Schedule and the Original Routine. <b>Reset Custom to Original</b> restores the standard order and keeps a backup of your custom order.",
          "<b>Locks:</b> lock or unlock modules for recruits. Everything is unlocked by default.",
          "<b>Session timelapse &amp; holidays:</b> Session 93 runs August 3, 2026 – March 4, 2027 (1-month Deputy School + 6-month Joint School). Use <b>Auto-Reflow Around Holidays — Preserving Custom Order</b> to move items off holidays, and <b>Undo Holiday Auto-Reflow</b> to reverse it.",
          '<b>Monthly offline updates:</b> export the 30-day update bundle from the <a href="#/updates">Monthly Update</a> center and have recruits import it; bundles are checked with a SHA-256 checksum.'
        ])) +

      section("howto-staff-access", "For Admins", "Staff Tab Access",
        '<p>Admins decide which tabs each staff member can manage. The <a href="#/directory">Directory</a> shows a <b>Tab Access</b> line on every staff card.</p>' +
        steps([
          'Open <a href="#/directory">Directory</a> in <b>Admin Mode</b> and tap <b>Edit</b> on a staff card (or <b>+ Add Staff</b>).',
          'Under <b>Tab Access Permissions</b>, pick a role preset: <b>Full Admin</b>, <b>Instructor</b>, <b>Scheduling &amp; Exams</b>, <b>Athletic Trainer</b>, or <b>View Only</b>.',
          'Fine-tune the nine tab areas with the checkboxes: <b>Schedule &amp; Holidays</b>, <b>Exams &amp; Attempts</b>, <b>Course Locks &amp; Content</b>, <b>Control Tactics</b>, <b>Field Sheets &amp; MSR</b>, <b>Tele-Course &amp; Videos</b>, <b>Athletic Trainer</b>, <b>Directory &amp; Staff Access</b>, and <b>Monthly Offline Updates</b>. Then tap <b>Save Staff</b>.',
          'To operate or test as a staff member, use the <b>Acting as</b> menu in the Admin Mode bar (or on the Admin Console <b>Staff Tab Access</b> card) and choose that person. Tabs they cannot manage show their content without edit, upload, or delete buttons, plus a note such as “View-only for … is managed by authorized staff.”',
          'Switch <b>Acting as</b> back to <b>Full Admin (All Tabs)</b> to restore every control. Only Full Admin or staff with <b>Directory &amp; Staff Access</b> can add, edit, or delete staff or change permissions.',
          'Defaults: Deputy Chief Tonny Kim and Sgt. Bowers are Full Admin; Ms. Couch manages Schedule, Exams, Locks, Field Sheets, and Directory; Anna M. August manages Athletic Trainer and Field Sheets &amp; MSR; sworn Academy instructors manage Schedule, Control Tactics, Field Sheets, and Tele-Course.'
        ]) +
        '<p>Staff tab access is saved on this device and travels with Monthly Offline Update Bundles.</p>') +

      section("howto-it", "IT &amp; Source Code", "For agency IT",
        '<p>Source code and release files: <a href="' + REPO + '" target="_blank" rel="noopener">github.com/ClayFolks/fairfax-cja-academy-prep</a></p>' +
        '<p>The app is a static offline web app. It can be hosted on any web server or moved to an agency domain without code changes.</p>' +
        '<p class="credit"><b>Built by ClayFolks</b></p>');

    // In-page section links should scroll without changing the app route.
    main.querySelectorAll(".howto-jump a").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var t = document.getElementById(a.getAttribute("href").slice(1));
        if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  function isHowTo() {
    var h = (location.hash || "").replace(/^#\/?/, "");
    return h.split("?")[0].split("/").filter(Boolean)[0] === "how-to";
  }

  function decorateNav() {
    var active = isHowTo();
    var top = document.getElementById("topnav");
    if (top && !top.querySelector('a[href="#/how-to"]')) {
      top.insertAdjacentHTML("beforeend", '<a href="#/how-to"' + (active ? ' aria-current="page"' : "") + ">How to Use</a>");
    }
    var sub = document.querySelector(".subnav-inner");
    if (sub && !sub.querySelector('a[href="#/how-to"]')) {
      sub.insertAdjacentHTML("beforeend", '<a href="#/how-to"' + (active ? ' aria-current="page"' : "") + ">How to Use</a>");
    }
    var bottom = document.getElementById("bottomnav");
    if (bottom && !bottom.querySelector('a[href="#/how-to"]')) {
      var moreBtn = bottom.querySelector(".more-btn");
      var linkHtml = '<a href="#/how-to"' + (active ? ' aria-current="page"' : "") + '><span class="ico">?</span>How to</a>';
      if (moreBtn) moreBtn.insertAdjacentHTML("beforebegin", linkHtml);
      else bottom.insertAdjacentHTML("beforeend", '<a href="#/how-to"' + (active ? ' aria-current="page"' : "") + '><span class="ico">?</span>How to</a>');
    }
    if (active) {
      document.querySelectorAll('#topnav a[aria-current="page"], #bottomnav [aria-current="page"], .subnav a[aria-current="page"]').forEach(function (el) {
        if (el.getAttribute("href") !== "#/how-to") el.removeAttribute("aria-current");
      });
    }
    var more = document.querySelector(".more-grid");
    if (more && !more.querySelector('a[href="#/how-to"]')) {
      more.insertAdjacentHTML("afterbegin", '<a href="#/how-to" data-action="more-link"' + (active ? ' aria-current="page"' : "") + ">How to Use<small>Guide for recruits, instructors, and admins</small></a>");
    }
  }

  function decorateHome() {
    var main = document.getElementById("main");
    if (!main || main.querySelector("#howToHome")) return;
    var html = '<a class="card howto-home" id="howToHome" href="#/how-to"><div><div class="eyebrow muted small howto-eyebrow">New here?</div><h3>How to Use Academy Prep</h3><p>Install on your phone, study offline, find videos, and learn the Control Tactics and Admin tools.</p></div><span class="go">Open guide →</span></a>';
    var hero = main.querySelector(".hero");
    if (hero) hero.insertAdjacentHTML("afterend", html); else main.insertAdjacentHTML("afterbegin", html);
  }

  function install() {
    var UI = window.AcademyUI;
    if (!UI) { setTimeout(install, 30); return; }
    var origGuard = UI.guard;
    UI.guard = function (r) {
      if (r && r.name === "how-to") { view(); return true; }
      return origGuard ? origGuard(r) : false;
    };
    var origAfter = UI.afterRender;
    UI.afterRender = function (r) {
      if (origAfter) origAfter(r);
      decorateNav();
      if (r && r.name === "home") decorateHome();
    };
    // The More sheet is built on click; add the link after it opens.
    document.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest('[data-action="more-open"]');
      if (t) setTimeout(decorateNav, 0);
    });
    decorateNav();
    // Scripts run after the first route, so re-render when landing directly on How to Use or Home.
    var h = location.hash || "";
    if (isHowTo() || h === "" || h === "#" || h.indexOf("#/home") === 0) window.dispatchEvent(new HashChangeEvent("hashchange"));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install); else install();
})();
