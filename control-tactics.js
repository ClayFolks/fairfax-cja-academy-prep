
/* Fairfax County Criminal Justice Academy — Control Tactics tab and Instructor Coverage
   (Live Tele-Course & Class Video) module. Loaded after features.js. */
(function () {
  "use strict";
  var UI = window.AcademyUI;
  if (!UI || UI.__ct) return;
  UI.__ct = true;
  var H = null;
  var C = window.AcademyCore;
  var HANDBOOK = "handbook/Fairfax_CJA_Control_Tactics_Handbook.pdf";
  var IMG = "images/control-tactics/";
  var DIAGRAMS = [
    ["sterile-mat-protocol.svg", "Sterile Mat & Triple Weapons-Check Flow"],
    ["use-of-force-spectrum.svg", "Use-of-Force & De-Escalation Decision Spectrum"],
    ["handcuffing-recovery.svg", "Handcuffing Gap / Double-Lock & Recovery Position Guide"],
    ["strike-zones-map.svg", "Control Tactics Target Zones & Medical Caution Map"]
  ];
  var MAT_RULES = [
    ["Sterile mat / zero-live-weapons triple-check", "Before anyone steps on the mat, complete three checks: (1) instructor check of every recruit, (2) partner check confirmed aloud, and (3) self check plus instructor mat and bag sweep. Firearms, magazines, knives, OC, batons, TASERs, keys, and pens are removed and secured. Anyone who leaves the mat room is checked again before returning."],
    ["Tap-out & verbal STOP rule", "Two taps on a partner or the mat, or a clear verbal \"STOP\", ends the drill immediately. Partners release at once and check on each other."],
    ["Mandatory protective gear", "Wear the protective gear required by the instructor for the drill (for example mouthguard, groin protection, headgear, gloves, or training-weapon holsters). Gear is inspected before use."],
    ["Progressive resistance & partner safety", "Resistance increases gradually as directed by the instructor. Control speed and power, protect your partner's head, neck, and joints, and match intensity to the drill."],
    ["Medical stop / injury reporting", "Stop training immediately for injury, breathing difficulty, loss of consciousness, or medical distress. Notify the instructor, render aid, call for medical help when needed, and document the event on the Training Injury / Incident Documentation Checklist."]
  ];
  var LEGAL_RULES = [
    ["Graham v. Connor (1989)", "Use of force is judged by objective reasonableness from the perspective of a reasonable officer on the scene, considering the severity of the crime, whether the person poses an immediate threat, and whether the person is actively resisting or attempting to flee."],
    ["Tennessee v. Garner (1985)", "Deadly force to stop a fleeing suspect is not justified unless the officer has probable cause to believe the suspect poses a significant threat of death or serious physical injury to the officer or others."],
    ["Va. Code § 19.2-83.5 — deadly force & de-escalation", "Sets standards for the use of deadly force by law-enforcement officers, including de-escalation and other measures when feasible, warnings when feasible, and limits on deadly force. Verify the current text on law.lis.virginia.gov."],
    ["Va. Code § 19.2-83.4 — neck restraint ban", "Prohibits the use of neck restraints (chokeholds and carotid restraints) by law-enforcement officers except when deadly force is justified. Verify the current text."],
    ["Positional asphyxia / recovery position & duty to render aid", "Avoid prolonged prone restraint. As soon as it is safe, move the person off the stomach, sit them upright or place them in the recovery position, monitor breathing, request medical help for any distress, and render aid."],
    ["Duty to intervene", "Officers and recruits must intervene when they observe another officer using excessive or unauthorized force, when it is safe to do so, and report it as required by policy."],
    ["Force articulation", "Document the facts known at the time: the person's actions, warnings and commands given, de-escalation attempted, the force used and why, injuries, and aid rendered."]
  ];
  var FORMS = [
    ["ct-sterile-log", "Sterile Mat & Weapons Safety Check Log", ["Date", "Class / session", "Instructor", "Instructor check complete (initials)", "Partner checks complete (initials)", "Self check & mat sweep complete (initials)", "Weapons secured location", "Late arrivals / re-entries re-checked", "Notes"]],
    ["ct-briefing", "Pre-Training Safety Briefing & Recruit Acknowledgement", ["Date", "Briefing topics covered: triple weapons check, tap-out / STOP, protective gear, progressive resistance, injury reporting", "Recruit name", "Recruit signature", "Instructor signature", "Notes"]],
    ["ct-competency", "Control Tactics Practical Competency & 2nd/3rd Attempt Remediation Form", ["Recruit name", "Skill area: handcuffing / weapon retention / ground defense / takedowns / tool transitions", "1st attempt date, result, score", "Remediation completed before 2nd attempt", "2nd attempt date, result, score", "Remediation completed before 3rd attempt", "3rd attempt date, result, score", "Instructor comments", "Instructor signature"]],
    ["ct-injury", "Training Injury / Incident Documentation Checklist", ["Date & time", "Location", "Person(s) involved", "Drill in progress", "Description of injury / incident", "First aid rendered", "Medical help requested (EMS / clinic)", "Instructor notified", "Supervisor notified", "Witnesses", "Follow-up"]],
    ["ct-gear", "Protective Gear & Mat Inspection Log", ["Date", "Inspector", "Mats clean and intact", "Wall padding secure", "Mouthguards / headgear / gloves / groin protection available and clean", "Training weapons clearly marked inert", "Damaged gear removed from service", "Notes"]]
  ];

  function A() { return H.state().academy; }
  function esc(s) { return H.esc(s); }
  function commander() { return !!(UI.isCommander && UI.isCommander()); }
  function lockedForRecruit() { return !commander() && C.locked(A(), "control-tactics"); }
  function V() {
    var a = A();
    if (!a.v4 || typeof a.v4 !== "object") a.v4 = {};
    if (!a.v4.controlTactics || typeof a.v4.controlTactics !== "object") a.v4.controlTactics = { customRules: [], customDocs: [], formEdits: {} };
    var ct = a.v4.controlTactics;
    if (!Array.isArray(ct.customRules)) ct.customRules = [];
    if (!Array.isArray(ct.customDocs)) ct.customDocs = [];
    if (!ct.formEdits || typeof ct.formEdits !== "object") ct.formEdits = {};
    if (!Array.isArray(a.v4.coverage)) a.v4.coverage = [];
    return a.v4;
  }
  function ct() { return V().controlTactics; }
  function save() { H.save(); }
  function toast(m) { H.toast(m); }
  function safeUrl(u) { u = String(u || "").trim(); return /^https?:\/\//i.test(u) ? u : ""; }

  function rulesHtml(title, rules, section) {
    var custom = ct().customRules.filter(function (r) { return r.section === section; });
    return '<div class="section-card"><div class="section-head"><h2>' + title + "</h2>" + (commander() ? '<button class="btn small" data-action="ct-rule-add" data-id="' + section + '">+ Add custom rule</button>' : "") + "</div>" +
      rules.map(function (r) { return '<div class="ct-rule"><h3>' + esc(r[0]) + "</h3><p>" + esc(r[1]) + "</p></div>"; }).join("") +
      custom.map(function (r) { return '<div class="ct-rule custom"><h3>' + esc(r.title) + ' <span class="chip gold">Instructor rule</span></h3><p>' + esc(r.body) + "</p>" +
        (commander() ? '<div class="btn-row"><button class="btn small secondary" data-action="ct-rule-edit" data-id="' + esc(r.id) + '">Edit</button><button class="btn small danger" data-action="ct-rule-del" data-id="' + esc(r.id) + '">Delete</button></div>' : "") + "</div>"; }).join("") +
      "</div>";
  }
  function formBody(id) {
    var f = FORMS.filter(function (x) { return x[0] === id; })[0];
    if (!f) return null;
    var edit = ct().formEdits[id];
    return { id: id, title: f[1], lines: Array.isArray(edit) ? edit : f[2] };
  }
  function formSheetHtml(f) {
    return '<div class="ct-form-sheet" id="ctSheet"><div class="print-head"><img src="icons/icon-192.png" alt=""><div><div class="sub">Fairfax County Criminal Justice Academy · Control Tactics</div><h1>' + esc(f.title) + "</h1></div></div>" +
      '<table class="ct-form-table"><tbody>' + f.lines.map(function (l) { return "<tr><th>" + esc(l) + '</th><td>&nbsp;</td></tr>'; }).join("") + "</tbody></table>" +
      '<p class="muted small">Fairfax County Criminal Justice Academy · Control Tactics instructor form · Built by ClayFolks</p></div>';
  }
  function viewControlTactics(formId) {
    var main = H.main();
    if (lockedForRecruit()) {
      main.innerHTML = H.pageHead("Control Tactics", "Control Tactics", "Control Tactics is locked.") + '<div class="card locked-card"><div class="lock-ico">🔒</div><h2>' + esc(C.LOCK_LABEL) + "</h2></div>";
      return;
    }
    if (formId) {
      var f = formBody(formId);
      var custom = ct().customDocs.filter(function (d) { return d.id === formId; })[0];
      if (!f && custom) f = { id: custom.id, title: custom.title, lines: String(custom.body || "").split(/\n/).filter(Boolean) };
      if (!f) { main.innerHTML = '<div class="card empty">Form not found. <a href="#/control-tactics">Back to Control Tactics</a></div>'; return; }
      main.innerHTML = H.pageHead("Control Tactics · Instructor Form", f.title, "Print or save this form as PDF.",
        '<button class="btn gold" data-action="ct-print">Print / Save PDF</button><button class="btn secondary" data-action="ct-export" data-id="' + esc(f.id) + '">Export form (text)</button><a class="btn secondary" href="#/control-tactics">Back to Control Tactics</a>') +
        (commander() && formBody(formId) ? '<div class="btn-row print-controls" style="margin-bottom:12px"><button class="btn small secondary" data-action="ct-form-edit" data-id="' + esc(f.id) + '">Edit form fields (Commander)</button>' + (ct().formEdits[formId] ? '<button class="btn small secondary" data-action="ct-form-reset" data-id="' + esc(f.id) + '">Restore original fields</button>' : "") + "</div>" : "") +
        '<div class="card">' + formSheetHtml(f) + "</div>";
      return;
    }
    var html = H.pageHead("Control Tactics Instructors", "Control Tactics", "Mat room and safety rules, Virginia legal and use-of-force standards, training reference diagrams, the Control Tactics Handbook, and printable instructor forms." + (commander() ? " Commander Mode: add custom rules or documents and edit forms." : "")) +
      '<div class="card ct-handbook" id="ctHandbookCard"><div class="ct-handbook-row"><div><div class="eyebrow muted small" style="font-weight:700;letter-spacing:.08em;text-transform:uppercase">Handbook</div><h2 style="margin:4px 0">Control Tactics Handbook</h2><p class="muted small" style="margin:0">Fairfax County Criminal Justice Academy — Control Tactics Handbook: sterile mat safety rules, Virginia use-of-force standards, handcuffing, weapon retention, ground defense, and printable instructor forms.</p></div>' +
      '<div class="btn-row"><a class="btn gold" id="ctHandbookOpen" href="' + HANDBOOK + '" target="_blank" rel="noopener">Open PDF</a><a class="btn secondary" id="ctHandbookDownload" href="' + HANDBOOK + '" download="Fairfax_CJA_Control_Tactics_Handbook.pdf">Download PDF</a></div></div>' +
      '<div class="ct-handbook-viewer"><iframe src="' + HANDBOOK + '#view=FitH" title="Control Tactics Handbook PDF" loading="lazy"></iframe></div></div>' +
      '<div class="section-card"><div class="section-head"><h2>Training Reference Diagrams</h2></div><div class="ct-gallery">' +
      DIAGRAMS.map(function (d) { return '<button type="button" class="ct-thumb" data-action="ct-img" data-id="' + d[0] + '" aria-label="View larger: ' + esc(d[1]) + '"><img src="' + IMG + d[0] + '" alt="' + esc(d[1]) + '" loading="lazy"><span>' + esc(d[1]) + "</span></button>"; }).join("") +
      "</div></div>" +
      rulesHtml("Mat Room &amp; Safety Rules", MAT_RULES, "mat") +
      rulesHtml("Virginia Legal &amp; Use-of-Force Rules", LEGAL_RULES, "legal") +
      '<div class="section-card"><div class="section-head"><h2>Instructor Documents &amp; Forms</h2>' + (commander() ? '<button class="btn small" data-action="ct-doc-add">+ Add document link / notes</button>' : "") + "</div>" +
      '<div class="sheet-grid">' + FORMS.map(function (f) { return '<a class="sheet-tile" href="#/control-tactics/' + f[0] + '"><div class="eyebrow muted small" style="font-weight:700;letter-spacing:.08em;text-transform:uppercase">Printable form</div><h3>' + esc(f[1]) + '</h3><p>Open, print, or export.</p></a>'; }).join("") + "</div>" +
      (ct().customDocs.length ? '<h3 style="margin-top:14px">Instructor documents &amp; links</h3>' + ct().customDocs.map(function (d) {
        var u = safeUrl(d.url);
        return '<div class="teams-item"><div class="grow"><b>' + esc(d.title) + "</b>" + (d.body ? '<div class="muted small" style="white-space:pre-wrap">' + esc(d.body) + "</div>" : "") + (u ? '<div><a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(u) + "</a></div>" : "") + "</div>" +
          '<div class="btn-row"><a class="btn small secondary" href="#/control-tactics/' + esc(d.id) + '">Open / Print</a>' + (commander() ? '<button class="btn small secondary" data-action="ct-doc-edit" data-id="' + esc(d.id) + '">Edit</button><button class="btn small danger" data-action="ct-doc-del" data-id="' + esc(d.id) + '">Delete</button>' : "") + "</div></div>";
      }).join("") : "") + "</div>";
    main.innerHTML = html;
  }

  /* ---------------- Instructor Coverage ---------------- */
  function coverage() { return V().coverage; }
  function coverageFor(itemId) { return coverage().filter(function (c) { return c.itemId === itemId; })[0] || null; }
  var DB_NAME = "fccja-coverage-videos";
  function idb() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error("IndexedDB unavailable")); return; }
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function () { req.result.createObjectStore("videos"); };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }
  function idbPut(id, blob) { return idb().then(function (db) { return new Promise(function (res, rej) { var tx = db.transaction("videos", "readwrite"); tx.objectStore("videos").put(blob, id); tx.oncomplete = function () { res(true); }; tx.onerror = function () { rej(tx.error); }; }); }); }
  function idbGet(id) { return idb().then(function (db) { return new Promise(function (res, rej) { var tx = db.transaction("videos", "readonly"); var r = tx.objectStore("videos").get(id); r.onsuccess = function () { res(r.result || null); }; r.onerror = function () { rej(r.error); }; }); }); }
  function idbDel(id) { return idb().then(function (db) { return new Promise(function (res) { var tx = db.transaction("videos", "readwrite"); tx.objectStore("videos").delete(id); tx.oncomplete = function () { res(true); }; tx.onerror = function () { res(false); }; }); }).catch(function () { return false; }); }
  function manifestVideos() {
    var m = window.__fccjaVideoManifest;
    return m && Array.isArray(m.videos) ? m.videos : [];
  }
  function loadManifest() {
    if (window.__fccjaVideoManifest) return Promise.resolve();
    return fetch("data/videos-manifest.json").then(function (r) { return r.json(); }).then(function (m) { window.__fccjaVideoManifest = m; }).catch(function () {});
  }
  function coverageBadge(c) {
    if (!c) return "";
    if (c.mode === "tele") return '<span class="chip cov-badge tele">Tele-Course</span>';
    return '<span class="chip cov-badge video">Class Video Assigned</span>';
  }
  function coverageBlock(c, compact) {
    if (!c) return "";
    var html = '<div class="cov-block" data-cov="' + esc(c.id) + '"><div class="cov-line"><span class="chip cov-badge unavail">Instructor Unavailable</span> ' + coverageBadge(c) + (c.date || c.time ? ' <span class="muted small">' + esc(c.date || "") + (c.time ? " · " + esc(c.time) : "") + "</span>" : "") + "</div>";
    if (c.mode === "tele") {
      var u = safeUrl(c.url);
      html += '<div class="btn-row" style="margin-top:6px">' + (u ? '<a class="btn small gold" href="' + esc(u) + '" target="_blank" rel="noopener">Join Tele-Course</a>' : '<span class="muted small">Tele-course link will be posted by the Commander.</span>') + "</div>";
      if (c.meetingId) html += '<div class="muted small">Meeting ID: ' + esc(c.meetingId) + "</div>";
      if (c.proctor) html += '<div class="muted small">Proctor instructions: ' + esc(c.proctor) + "</div>";
    } else {
      html += '<div class="btn-row" style="margin-top:6px"><button type="button" class="btn small gold" data-action="cov-watch" data-id="' + esc(c.id) + '">Watch Class Video</button></div><div class="cov-player" id="covPlayer-' + esc(c.id) + '"></div>';
    }
    if (c.notes) html += '<div class="muted small">' + esc(c.notes) + "</div>";
    html += '<label class="cov-attend"><input type="checkbox" data-action="cov-attend" data-id="' + esc(c.id) + '"' + (c.attended ? " checked" : "") + "> Completion / attendance check</label>";
    if (commander()) html += '<div class="btn-row"><button type="button" class="btn small secondary" data-action="cov-edit" data-id="' + esc(c.id) + '">Edit coverage</button><button type="button" class="btn small danger" data-action="cov-del" data-id="' + esc(c.id) + '">Remove coverage</button></div>';
    return html + "</div>";
  }
  function decorateSchedule() {
    var main = H.main();
    var list = main.querySelector("#schedList");
    if (!list) return;
    list.querySelectorAll(".sched-item").forEach(function (el) {
      var c = coverageFor(el.getAttribute("data-id"));
      var actions = el.querySelector(".sched-actions");
      if (commander() && actions && !actions.querySelector('[data-action="cov-set"]')) {
        actions.insertAdjacentHTML("beforeend", '<button type="button" class="btn small secondary" data-action="cov-set" data-id="' + esc(el.getAttribute("data-id")) + '">' + (c ? "Coverage ✓" : "Instructor Coverage") + "</button>");
      }
      if (c && !el.querySelector(".cov-block")) el.insertAdjacentHTML("beforeend", coverageBlock(c));
    });
    if (commander() && !main.querySelector("#covPanel")) {
      var panel = document.createElement("div");
      panel.id = "covPanel";
      panel.className = "card";
      panel.style.marginBottom = "16px";
      var standalone = coverage().filter(function (c) { return !c.itemId || !H.schedule().items.some(function (i) { return i.id === c.itemId; }); });
      panel.innerHTML = '<div class="section-head"><div><h3 style="margin:0">Instructor Coverage (Tele-Course &amp; Class Video)</h3><p class="muted small" style="margin:4px 0 0">If an instructor is unavailable, mark the class <b>Instructor Unavailable</b> and assign a Live Tele-Course or a Class Video. Use <b>Instructor Coverage</b> on any schedule item.</p></div><button class="btn small" data-action="cov-new">+ Standalone coverage entry</button></div>' +
        (standalone.length ? standalone.map(function (c) { return '<div class="cov-standalone"><b>' + esc(c.title || "Coverage") + "</b>" + coverageBlock(c) + "</div>"; }).join("") : '<p class="muted small">' + coverage().length + " coverage assignment(s) on scheduled classes.</p>");
      var anchor = main.querySelector("#routinePanel") || main.querySelector(".page-head");
      if (anchor) anchor.insertAdjacentHTML("afterend", panel.outerHTML);
    } else if (!commander()) {
      var standaloneR = coverage().filter(function (c) { return !c.itemId || !H.schedule().items.some(function (i) { return i.id === c.itemId; }); });
      if (standaloneR.length && !main.querySelector("#covPanel")) {
        var p2 = '<div class="card" id="covPanel" style="margin-bottom:16px"><h3 style="margin-top:0">Instructor Coverage</h3>' + standaloneR.map(function (c) { return '<div class="cov-standalone"><b>' + esc(c.title || "Coverage") + "</b>" + coverageBlock(c) + "</div>"; }).join("") + "</div>";
        var a2 = main.querySelector("#routinePanel") || main.querySelector(".page-head");
        if (a2) a2.insertAdjacentHTML("afterend", p2);
      }
    }
  }
  function decorateHome() {
    var main = H.main();
    var list = coverage();
    if (!list.length || main.querySelector("#covHome")) return;
    var html = '<div class="card" id="covHome" style="margin-bottom:20px"><div class="eyebrow muted small" style="font-weight:700;letter-spacing:.08em;text-transform:uppercase">Instructor Coverage</div>' +
      list.map(function (c) { return '<div class="cov-standalone"><b>' + esc(c.title || "Scheduled class") + "</b>" + coverageBlock(c) + "</div>"; }).join("") + '<p style="margin:8px 0 0"><a href="#/tele-course">Open Tele-Course</a> · <a href="#/schedule">Open Schedule</a> · <a href="#/videos">Open Videos</a></p></div>';
    var hero = main.querySelector(".hero");
    if (hero) hero.insertAdjacentHTML("afterend", html); else main.insertAdjacentHTML("afterbegin", html);
  }
  function decorateVideos() {
    var main = H.main();
    var list = coverage().filter(function (c) { return c.mode === "video"; });
    if (!list.length || main.querySelector("#covVideos")) return;
    var html = '<div class="card" id="covVideos" style="margin-bottom:16px"><h3 style="margin-top:0">Class Videos Assigned for Instructor Coverage</h3>' + list.map(function (c) { return '<div class="cov-standalone"><b>' + esc(c.title || "Scheduled class") + "</b>" + coverageBlock(c) + "</div>"; }).join("") + "</div>";
    var head = main.querySelector(".page-head");
    if (head) head.insertAdjacentHTML("afterend", html); else main.insertAdjacentHTML("afterbegin", html);
  }
  /* ---------------- Dedicated Tele-Course page ---------------- */
  function linkedItem(c) {
    if (!c || !c.itemId) return null;
    var items = H.schedule().items || [];
    var found = items.filter(function (i) { return i.id === c.itemId; })[0];
    if (!found && H.displaySchedule) found = (H.displaySchedule().items || []).filter(function (i) { return i.id === c.itemId; })[0];
    return found || null;
  }
  function coverageDate(d) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d || ""));
    if (!m) return String(d || "");
    var dt = new Date(+m[1], +m[2] - 1, +m[3]);
    return dt.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  }
  function teleCard(c) {
    var item = linkedItem(c);
    var date = c.date || (item && item.date) || "";
    var time = c.time || (item && !c.date ? item.start : "") || "";
    var html = '<article class="card tele-card' + (c.attended ? " is-complete" : "") + '" data-cov="' + esc(c.id) + '">' +
      '<div class="cov-line"><span class="chip cov-badge unavail">Instructor Unavailable</span> ' + coverageBadge(c) +
      (c.attended ? ' <span class="chip tele-done">Completed</span>' : "") + "</div>" +
      "<h3>" + esc(c.title || (item && item.title) || "Instructor coverage") + "</h3>";
    html += '<p class="muted small tele-meta">' + (item ? "Scheduled class: " + esc(item.title) : "Standalone coverage") +
      (date ? " · " + esc(coverageDate(date)) : "") + (time ? " · " + esc(time) : "") + "</p>";
    if (c.mode === "tele") {
      var u = safeUrl(c.url);
      html += '<div class="btn-row">' + (u ? '<a class="btn gold" href="' + esc(u) + '" target="_blank" rel="noopener">Join Tele-Course</a>' : '<span class="muted small">Tele-course link will be posted by the Commander.</span>');
    } else {
      html += '<div class="btn-row"><button type="button" class="btn gold" data-action="cov-watch" data-id="' + esc(c.id) + '">Watch Class Video</button>';
    }
    html += '<button type="button" class="btn secondary" data-action="tele-complete" data-id="' + esc(c.id) + '" aria-pressed="' + (c.attended ? "true" : "false") + '">' +
      (c.attended ? "✓ Completed — Mark Incomplete" : "Mark Complete") + "</button></div>";
    if (c.mode !== "tele") html += '<div class="cov-player" id="covPlayer-' + esc(c.id) + '"></div>';
    html += '<div class="tele-details">';
    if (c.mode === "tele" && c.meetingId) html += "<p><b>Meeting ID:</b> " + esc(c.meetingId) + "</p>";
    if (c.mode === "tele" && c.proctor) html += "<p><b>Proctor instructions:</b> " + esc(c.proctor) + "</p>";
    if (c.mode !== "tele" && c.videoSource === "upload" && c.uploadName) html += "<p><b>Uploaded video:</b> " + esc(c.uploadName) + "</p>";
    if (c.notes) html += "<p>" + esc(c.notes) + "</p>";
    html += "</div>";
    if (commander()) html += '<div class="btn-row tele-manage"><button type="button" class="btn small secondary" data-action="cov-edit" data-id="' + esc(c.id) + '">Edit</button><button type="button" class="btn small danger" data-action="cov-del" data-id="' + esc(c.id) + '">Delete</button></div>';
    return html + "</article>";
  }
  function viewTeleCourse() {
    var list = coverage().filter(function (c) {
      return c && c.active !== false && c.status !== "inactive" && c.status !== "cancelled";
    });
    var tele = list.filter(function (c) { return c.mode === "tele"; });
    var vids = list.filter(function (c) { return c.mode !== "tele"; });
    var html = H.pageHead("Academy Pages · Instructor Coverage", "Tele-Course & Class Video Coverage",
      "When an instructor is unavailable, join a live tele-course here or watch an assigned or uploaded class video in class.");
    if (commander()) {
      html += '<section class="section-card tele-admin" aria-label="Manage instructor coverage"><div class="btn-row">' +
        '<button type="button" class="btn" data-action="cov-new-tele">+ Add Live Tele-Course</button>' +
        '<button type="button" class="btn" data-action="cov-new-video">+ Assign / Upload Class Video</button>' +
        '<a class="btn secondary" href="#/schedule">Attach to a class in Schedule</a></div>' +
        '<p class="muted small">New entries here are standalone. To attach coverage to a specific class block, open Schedule and choose <b>Instructor Coverage</b> on that block. Share coverage with other devices through <a href="#/updates">Monthly Update Bundles</a>.</p></section>';
    } else {
      html += '<section class="tele-unlock"><p>Instructors &amp; Commanders: enter Commander Mode to post a Live Tele-Course link or upload a class video.</p>' +
        '<button type="button" class="btn small secondary" data-action="cmd-open">Enter Commander Mode</button></section>';
    }
    if (!list.length) {
      html += '<section class="card empty tele-empty"><h2>No tele-courses or class videos yet</h2>' +
        "<p>When an instructor is unavailable and an instructor or commander posts a Live Tele-Course or assigns a Class Video, it will appear here. This includes coverage attached to a class in Schedule and standalone sessions.</p>" +
        '<p>If your commander gave you a Monthly Update Bundle, import it in <a href="#/updates">Monthly Update</a> to see the latest coverage.</p>' +
        '<div class="btn-row tele-empty-actions"><a class="btn secondary" href="#/schedule">Open Schedule</a><a class="btn secondary" href="#/videos">Open Videos</a></div></section>';
    } else {
      var groups = [["Live Tele-Courses", tele, "No live tele-courses are currently posted."], ["Assigned Class Videos", vids, "No class videos are currently assigned."]];
      groups.forEach(function (g) {
        html += '<section class="tele-section"><h2>' + g[0] + ' <span class="chip">' + g[1].length + "</span></h2>";
        html += g[1].length ? '<div class="tele-grid">' + g[1].map(teleCard).join("") + "</div>" : '<p class="muted">' + g[2] + "</p>";
        html += "</section>";
      });
    }
    H.main().innerHTML = html;
  }

  function coverageForm(c, itemId, initialMode) {
    var item = itemId ? H.schedule().items.filter(function (i) { return i.id === itemId; })[0] : null;
    var x = c || { itemId: itemId || "", title: item ? item.title : "", mode: initialMode === "video" ? "video" : "tele", url: "", meetingId: "", proctor: "", notes: "", date: item ? (item.date || "") : "", time: item ? (item.start || "") : "", videoSource: "builtin", videoFile: "", videoUrl: "" };
    var vids = manifestVideos();
    H.openModal("<h2>Instructor Coverage</h2><p class=\"muted small\">Mark this class <b>Instructor Unavailable</b> and choose a Live Tele-Course or a Class Video.</p>" +
      '<form id="covForm" data-id="' + (c ? esc(c.id) : "") + '" data-item="' + esc(x.itemId || "") + '"><div class="form-grid">' +
      '<label class="field full"><span><input type="checkbox" name="unavailable" checked disabled> Instructor Unavailable</span></label>' +
      '<label class="field full">Class / coverage title<input type="text" name="title" maxlength="160" value="' + esc(x.title || "") + '"></label>' +
      '<label class="field">Coverage type<select name="mode" id="covMode"><option value="tele"' + (x.mode !== "video" ? " selected" : "") + '>Live Tele-Course</option><option value="video"' + (x.mode === "video" ? " selected" : "") + ">Class Video</option></select></label>" +
      '<label class="field">Date<input type="date" name="date" value="' + esc(x.date || "") + '"></label>' +
      '<label class="field">Time<input type="time" name="time" value="' + esc(x.time || "") + '"></label>' +
      '<label class="field full">Tele-course meeting URL (Teams, Zoom, Webex, or county link)<input type="url" name="url" value="' + esc(x.url || "") + '" placeholder="https://"></label>' +
      '<label class="field">Meeting ID (optional)<input type="text" name="meetingId" maxlength="80" value="' + esc(x.meetingId || "") + '"></label>' +
      '<label class="field full">Proctor instructions<textarea name="proctor" maxlength="600">' + esc(x.proctor || "") + "</textarea></label>" +
      '<label class="field">Class video source<select name="videoSource"><option value="builtin"' + (x.videoSource === "builtin" ? " selected" : "") + '>Built-in academy video</option><option value="url"' + (x.videoSource === "url" ? " selected" : "") + '>Hosted video URL</option><option value="upload"' + (x.videoSource === "upload" ? " selected" : "") + ">Upload video file (.mp4, .webm, .mov)</option></select></label>" +
      '<label class="field full">Built-in academy video<select name="videoFile"><option value="">Choose a video</option>' + vids.map(function (v) { return '<option value="' + esc(v.file) + '"' + (v.file === x.videoFile ? " selected" : "") + ">" + esc(v.title) + "</option>"; }).join("") + "</select></label>" +
      '<label class="field full">Hosted video URL<input type="url" name="videoUrl" value="' + esc(x.videoUrl || "") + '" placeholder="https://"></label>' +
      '<label class="field full">Upload video file<input type="file" name="upload" accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"></label>' +
      (c && c.uploadName ? '<p class="muted small full">Current uploaded video: ' + esc(c.uploadName) + "</p>" : "") +
      '<label class="field full">Notes<textarea name="notes" maxlength="600">' + esc(x.notes || "") + "</textarea></label>" +
      '</div><div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button type="submit" class="btn">Save coverage</button></div></form>');
  }
  function watchVideo(id) {
    var c = coverage().filter(function (x) { return x.id === id; })[0];
    var box = document.getElementById("covPlayer-" + id);
    if (!c || !box) return;
    if (c.videoSource === "upload") {
      idbGet(c.uploadId || c.id).then(function (blob) {
        if (!blob) { box.innerHTML = '<p class="muted small">The uploaded video is not stored on this device. Ask the Commander to upload it again.</p>'; return; }
        box.innerHTML = '<video controls playsinline preload="metadata" class="cov-video"></video>';
        box.querySelector("video").src = URL.createObjectURL(blob);
      }).catch(function () { box.innerHTML = '<p class="muted small">Offline video storage is unavailable.</p>'; });
      return;
    }
    var src = c.videoSource === "url" ? safeUrl(c.videoUrl) : (c.videoFile ? c.videoFile : "");
    if (!src) { box.innerHTML = '<p class="muted small">No class video assigned yet.</p>'; return; }
    if (c.videoSource === "url" && !/\.(mp4|webm|mov)(\?|$)/i.test(src)) {
      box.innerHTML = '<p><a class="btn small secondary" href="' + esc(src) + '" target="_blank" rel="noopener">Open Class Video</a></p>';
      return;
    }
    box.innerHTML = '<video controls playsinline preload="metadata" class="cov-video" src="' + esc(src) + '"></video>';
  }

  function onAction(action, t, id) {
    if (action === "tele-complete") {
      var doneEntry = coverage().filter(function (c) { return c.id === id; })[0];
      if (doneEntry) {
        doneEntry.attended = !doneEntry.attended;
        save();
        t.setAttribute("aria-pressed", doneEntry.attended ? "true" : "false");
        t.textContent = doneEntry.attended ? "✓ Completed — Mark Incomplete" : "Mark Complete";
        var card = t.closest(".tele-card");
        if (card) {
          card.classList.toggle("is-complete", doneEntry.attended);
          var badge = card.querySelector(".tele-done");
          if (badge) badge.remove();
          if (doneEntry.attended) card.querySelector(".cov-line").insertAdjacentHTML("beforeend", ' <span class="chip tele-done">Completed</span>');
        }
        toast(doneEntry.attended ? "Marked complete." : "Marked not complete.");
      }
      return true;
    }
    if (action === "ct-img") {
      var d = DIAGRAMS.filter(function (x) { return x[0] === id; })[0];
      if (d) H.openModal('<h2>' + esc(d[1]) + '</h2><img class="ct-large" src="' + IMG + d[0] + '" alt="' + esc(d[1]) + '"><div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Close</button></div>');
      return true;
    }
    if (action === "ct-print") { document.body.classList.add("print-mode"); window.print(); setTimeout(function () { document.body.classList.remove("print-mode"); }, 500); return true; }
    if (action === "ct-export") {
      var f = formBody(id) || (function () { var c = ct().customDocs.filter(function (x) { return x.id === id; })[0]; return c ? { title: c.title, lines: String(c.body || "").split(/\n/) } : null; })();
      if (f) {
        var blob = new Blob([f.title + "\nFairfax County Criminal Justice Academy — Control Tactics\n\n" + f.lines.map(function (l) { return l + ": ______________________________"; }).join("\n")], { type: "text/plain" });
        var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = f.title.replace(/[^a-z0-9]+/gi, "_") + ".txt"; document.body.appendChild(a); a.click(); a.remove();
      }
      return true;
    }
    if (action === "cov-watch") { watchVideo(id); return true; }
    if (action.indexOf("ct-") === 0 || action.indexOf("cov-") === 0) {
      if (action === "cov-attend") return false;
      if (!commander()) { toast("Commander Mode required."); return true; }
    } else return false;
    var x;
    if (action === "ct-rule-add") { ruleForm(null, id); return true; }
    if (action === "ct-rule-edit") { x = ct().customRules.filter(function (r) { return r.id === id; })[0]; if (x) ruleForm(x, x.section); return true; }
    if (action === "ct-rule-del") { if (confirm("Delete this custom rule?")) { ct().customRules = ct().customRules.filter(function (r) { return r.id !== id; }); save(); H.route(); } return true; }
    if (action === "ct-doc-add") { docForm(null); return true; }
    if (action === "ct-doc-edit") { x = ct().customDocs.filter(function (d) { return d.id === id; })[0]; if (x) docForm(x); return true; }
    if (action === "ct-doc-del") { if (confirm("Delete this document?")) { ct().customDocs = ct().customDocs.filter(function (d) { return d.id !== id; }); save(); H.route(); } return true; }
    if (action === "ct-form-edit") { f = formBody(id); if (f) H.openModal('<h2>Edit form fields</h2><form id="ctFormEdit" data-id="' + esc(id) + '"><label class="field full">One field per line<textarea name="lines" rows="10">' + esc(f.lines.join("\n")) + '</textarea></label><div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button type="submit" class="btn">Save</button></div></form>'); return true; }
    if (action === "ct-form-reset") { delete ct().formEdits[id]; save(); H.route(); return true; }
    if (action === "cov-set") { loadManifest().then(function () { coverageForm(coverageFor(id), id); }); return true; }
    if (action === "cov-new") { loadManifest().then(function () { coverageForm(null, ""); }); return true; }
    if (action === "cov-new-tele" || action === "cov-new-video") {
      var initialMode = action === "cov-new-video" ? "video" : "tele";
      loadManifest().then(function () { if (commander()) coverageForm(null, "", initialMode); });
      return true;
    }
    if (action === "cov-edit") { x = coverage().filter(function (c) { return c.id === id; })[0]; if (x) loadManifest().then(function () { coverageForm(x, x.itemId); }); return true; }
    if (action === "cov-del") { x = coverage().filter(function (c) { return c.id === id; })[0]; if (x && confirm("Remove this instructor coverage assignment?")) { if (x.uploadId) idbDel(x.uploadId); V().coverage = coverage().filter(function (c) { return c.id !== id; }); save(); H.route(); } return true; }
    return false;
  }
  var f;
  function ruleForm(r, section) {
    H.openModal("<h2>" + (r ? "Edit" : "Add") + ' custom rule</h2><form id="ctRuleForm" data-id="' + (r ? esc(r.id) : "") + '" data-section="' + esc(section) + '"><label class="field full">Title<input type="text" name="title" required maxlength="160" value="' + esc(r ? r.title : "") + '"></label><label class="field full">Rule<textarea name="body" rows="5" maxlength="2000">' + esc(r ? r.body : "") + '</textarea></label><div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button type="submit" class="btn">Save</button></div></form>');
  }
  function docForm(d) {
    H.openModal("<h2>" + (d ? "Edit" : "Add") + ' instructor document</h2><form id="ctDocForm" data-id="' + (d ? esc(d.id) : "") + '"><label class="field full">Title<input type="text" name="title" required maxlength="160" value="' + esc(d ? d.title : "") + '"></label><label class="field full">Link (optional)<input type="url" name="url" value="' + esc(d ? d.url || "" : "") + '"></label><label class="field full">Notes / form lines (one per line)<textarea name="body" rows="6" maxlength="4000">' + esc(d ? d.body || "" : "") + '</textarea></label><div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button type="submit" class="btn">Save</button></div></form>');
  }
  function onSubmit(fm) {
    if (!fm || !fm.id) return false;
    if (["ctRuleForm", "ctDocForm", "ctFormEdit", "covForm"].indexOf(fm.id) < 0) return false;
    if (!commander()) { toast("Commander Mode required."); return true; }
    var fd = new FormData(fm);
    var id = fm.getAttribute("data-id");
    if (fm.id === "ctRuleForm") {
      var title = String(fd.get("title") || "").trim();
      if (!title) { toast("Enter a title."); return true; }
      if (id) ct().customRules = ct().customRules.map(function (r) { return r.id === id ? { id: id, section: r.section, title: title, body: String(fd.get("body") || "") } : r; });
      else ct().customRules.push({ id: H.uid("ctr"), section: fm.getAttribute("data-section") || "mat", title: title, body: String(fd.get("body") || "") });
    } else if (fm.id === "ctDocForm") {
      var dt = String(fd.get("title") || "").trim();
      if (!dt) { toast("Enter a title."); return true; }
      var doc = { id: id || H.uid("ctd"), title: dt, url: String(fd.get("url") || ""), body: String(fd.get("body") || "") };
      if (id) ct().customDocs = ct().customDocs.map(function (d) { return d.id === id ? doc : d; }); else ct().customDocs.push(doc);
    } else if (fm.id === "ctFormEdit") {
      ct().formEdits[id] = String(fd.get("lines") || "").split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    } else if (fm.id === "covForm") {
      var existing = id ? coverage().filter(function (c) { return c.id === id; })[0] : null;
      var entry = existing || { id: H.uid("cov"), attended: false };
      entry.itemId = fm.getAttribute("data-item") || "";
      entry.unavailable = true;
      entry.title = String(fd.get("title") || "").trim() || "Instructor coverage";
      entry.mode = fd.get("mode") === "video" ? "video" : "tele";
      entry.date = String(fd.get("date") || ""); entry.time = String(fd.get("time") || "");
      entry.url = String(fd.get("url") || "").trim(); entry.meetingId = String(fd.get("meetingId") || ""); entry.proctor = String(fd.get("proctor") || "");
      entry.videoSource = ["builtin", "url", "upload"].indexOf(fd.get("videoSource")) >= 0 ? fd.get("videoSource") : "builtin";
      entry.videoFile = String(fd.get("videoFile") || ""); entry.videoUrl = String(fd.get("videoUrl") || "").trim();
      entry.notes = String(fd.get("notes") || "");
      if (entry.mode === "tele" && entry.url && !safeUrl(entry.url)) { toast("Meeting URL must start with https://"); return true; }
      var file = fd.get("upload");
      var finish = function () {
        if (!existing) coverage().push(entry);
        if (entry.itemId && !existing) V().coverage = coverage().filter(function (c) { return c === entry || c.itemId !== entry.itemId; });
        save(); H.closeModal(); H.route(); toast("Instructor coverage saved.");
      };
      if (entry.mode === "video" && entry.videoSource === "upload" && file && file.size) {
        if (!/\.(mp4|webm|mov)$/i.test(file.name || "")) { toast("Upload an .mp4, .webm, or .mov video."); return true; }
        entry.uploadId = entry.uploadId || entry.id;
        entry.uploadName = file.name;
        entry.uploadType = file.type || "";
        entry.uploadSize = file.size;
        idbPut(entry.uploadId, file).then(finish).catch(function () { toast("Could not store the video on this device."); });
        return true;
      }
      finish();
      return true;
    }
    save(); H.closeModal(); H.route(); toast("Saved.");
    return true;
  }

  function afterRender(r) {
    if (!H) return;
    if (r.name === "schedule") decorateSchedule();
    if (r.name === "home") decorateHome();
    if (r.name === "videos") decorateVideos();
    if (r.name === "commander" && commander() && (!r.a || r.a === "overview")) {
      var ov = H.main().querySelector(".cmd-tabs");
      if (ov && !H.main().querySelector("#covCmdCard")) ov.insertAdjacentHTML("afterend", '<div class="section-card" id="covCmdCard"><div class="section-head"><h2>Instructor Coverage (Tele-Course &amp; Class Video)</h2></div><p class="muted small">Mark a class Instructor Unavailable and assign a Live Tele-Course link or a Class Video (built-in, hosted URL, or uploaded file stored offline on this device). Coverage is included in Monthly Update Bundles.</p><div class="btn-row"><a class="btn secondary small" href="#/tele-course">Open Tele-Course</a><a class="btn secondary small" href="#/schedule">Manage coverage on Schedule</a><a class="btn secondary small" href="#/control-tactics">Control Tactics</a></div></div>');
    }
    // nav links
    var more = document.querySelector('.subnav-inner');
    if (more && !more.querySelector('a[href="#/control-tactics"]')) more.insertAdjacentHTML("beforeend", '<a href="#/control-tactics"' + (r.name === "control-tactics" ? ' aria-current="page"' : "") + ">Control Tactics</a>");
  }

  var origInit = UI.init;
  UI.init = function (host) { H = host; return origInit.apply(this, arguments); };
  var origAfter = UI.afterRender;
  UI.afterRender = function (r) { if (origAfter) origAfter(r); afterRender(r); };
  var origGuard = UI.guard;
  UI.guard = function (r) {
    if (r.name === "tele-course") {
      if (origGuard && origGuard(r)) return true;
      viewTeleCourse();
      return true;
    }
    if (r.name === "control-tactics") { viewControlTactics(r.a); return true; }
    return origGuard ? origGuard(r) : false;
  };
  var origAction = UI.handleAction;
  UI.handleAction = function (action, t, id) {
    if (H && onAction(action, t, id)) return true;
    return origAction ? origAction(action, t, id) : false;
  };
  var origSubmit = UI.handleSubmit;
  UI.handleSubmit = function (fm) {
    if (H && onSubmit(fm)) return true;
    return origSubmit ? origSubmit(fm) : false;
  };
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (H && t && t.form && t.form.id === "covForm" && t.name === "upload" && t.files && t.files.length) {
      t.form.elements.namedItem("mode").value = "video";
      t.form.elements.namedItem("videoSource").value = "upload";
      return;
    }
    if (!H || !t || !t.getAttribute || t.getAttribute("data-action") !== "cov-attend") return;
    var c = coverage().filter(function (x) { return x.id === t.getAttribute("data-id"); })[0];
    if (c) { c.attended = t.checked; save(); toast(c.attended ? "Marked complete." : "Marked not complete."); }
  });
})();
