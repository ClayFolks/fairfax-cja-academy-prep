/* Fairfax County Criminal Justice Academy Prep — Staff Tab Access permissions (web PWA). */
(function () {
  "use strict";
  var C = window.AcademyCore;
  if (!C || !C.TAB_ACCESS_AREAS) return;
  var AREAS = C.TAB_ACCESS_AREAS;
  var ACTING_KEY = "fccja-acting-as";
  var PIN_STAFF_KEY = "fccja-pin-staff";
  var FULL = "";

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function unlocked() { try { return sessionStorage.getItem("fccja-role") === "commander"; } catch (e) { return false; } }
  function directory() {
    var v4 = null;
    try {
      var raw = localStorage.getItem(storeKey());
      var st = raw ? JSON.parse(raw) : null;
      v4 = st && st.academy && st.academy.v4;
    } catch (e) { v4 = null; }
    if (!v4 || !Array.isArray(v4.directory)) return C.defaultDirectory();
    return C.backfillTabAccess({ directory: JSON.parse(JSON.stringify(v4.directory)) }).directory;
  }
  var cachedKey = null;
  function storeKey() { return "va-academy-prep.release.v1"; }
  /* Individual instructor PIN session: locked to one staff member until Exit Admin. */
  function pinStaffId() { try { return sessionStorage.getItem(PIN_STAFF_KEY) || ""; } catch (e) { return ""; } }
  function isInstructorPinSession() { return unlocked() && !!pinStaffId(); }
  function isSupervisorSession() { return unlocked() && !pinStaffId(); }
  function actingId() {
    var locked = pinStaffId();
    if (locked) return locked;
    try { return sessionStorage.getItem(ACTING_KEY) || FULL; } catch (e) { return FULL; }
  }
  function actingStaff() {
    var id = actingId();
    if (!id) return null;
    var s = directory().filter(function (d) { return d.id === id; })[0];
    return s || null;
  }
  function setActing(id) {
    if (pinStaffId()) return; /* instructor PIN sessions cannot switch identity */
    try { if (id) sessionStorage.setItem(ACTING_KEY, id); else sessionStorage.removeItem(ACTING_KEY); } catch (e) {}
  }
  function actingAccess() {
    if (!actingId()) return C.TAB_ACCESS_KEYS.slice();
    var s = actingStaff();
    if (!s) { if (pinStaffId()) return []; setActing(FULL); return C.TAB_ACCESS_KEYS.slice(); }
    return C.normalizeTabAccess(s.tabAccess) || [];
  }
  function actingName() { var s = actingStaff(); return s ? s.name : "Full Admin (All Tabs)"; }
  function isFullActing() { if (pinStaffId()) return false; return !actingId() || C.isFullTabAccess(actingAccess()); }
  /* Permission for a tab area. key "full" = areas reserved for Full Admin. */
  function canAdminTab(key) {
    if (!unlocked()) return false;
    if (isFullActing()) return true;
    if (!key || key === "full") return false;
    return actingAccess().indexOf(key) >= 0;
  }
  function routeInfo() {
    var h = (location.hash || "").replace(/^#\/?/, "");
    var parts = h.split(/[\/?]/);
    return { name: parts[0] || "home", a: parts[1] || "" };
  }
  function routeKey(r) {
    r = r || routeInfo();
    var n = r.name, a = r.a;
    if (n === "schedule" || n === "print-schedule") return "schedule";
    if (n === "assessments") return "exams";
    if (n === "control-tactics") return "controlTactics";
    if (n === "sheets") return "sheets";
    if (n === "tele-course") return "teleCourse";
    if (n === "athletic-trainer") return "athleticTrainer";
    if (n === "directory" || n === "staff") return "directory";
    if (n === "updates") return "updates";
    if (n === "commander") {
      if (a === "assessments") return "exams";
      if (a === "locks") return "locks";
      if (a === "updates" || a === "settings") return "updates";
      if (["holidays", "timelapse", "order", "schedule", "colors"].indexOf(a) >= 0) return "schedule";
      if (a === "directory") return "directory";
      if (a === "recruits") return "recruits";
      if (a === "reminders") return "reminders";
      if (a === "sheets") return "sheets";
      if (!a || a === "overview") return "overview";
      if (a === "how-to") return "overview"; /* Admin & Instructor How to Use: open to every logged-in admin, instructor, and staff member */
      if (a === "staff-info") return "overview"; /* Staff Info: every logged-in admin or instructor; the page itself limits instructors to their own profile */
      return "full";
    }
    if (n === "teams" || n === "pt") return "full";
    return "";
  }

  var ACTION_TAB = {};
  function map(key, list) { list.forEach(function (a) { ACTION_TAB[a] = key; }); }
  map("schedule", ["reflow", "sched-add", "sched-edit", "sched-delete", "sched-rename", "sched-import", "sched-import-replace", "sched-import-merge", "sched-clear", "sched-reset",
    "rt-add", "rt-del", "rt-down", "rt-dup", "rt-edit", "rt-offer", "rt-reflow", "rt-reset", "rt-restore", "rt-sort", "rt-undo-reflow", "rt-up",
    "ed-add", "ed-cat", "ed-delete", "ed-edit", "ed-toggle", "closure-delete", "conflict-apply",
    "col-delete", "col-pick", "col-preset", "col-rename", "col-reset"]);
  map("exams", ["as-add", "as-attempts", "as-delete", "as-edit", "as-publish", "attempts-auto", "retake-suggest", "rules-save"]);
  map("locks", ["lock-all-units", "lock-phase", "lock-toggle", "lock-unlock-all", "lock-week"]);
  map("controlTactics", ["ct-item-edit", "ct-item-up", "ct-item-down", "ct-item-del", "ct-doc-add", "ct-doc-del", "ct-doc-down", "ct-doc-edit", "ct-doc-up", "ct-export", "ct-form-edit", "ct-form-reset", "ct-rule-add", "ct-rules-reset"]);
  map("sheets", ["cs-add", "cs-delete", "cs-edit"]);
  map("teleCourse", ["cov-del", "cov-edit", "cov-new", "cov-new-tele", "cov-new-video", "cov-set"]);
  map("athleticTrainer", ["at-add", "at-clinic", "at-delete", "at-down", "at-edit", "at-reset", "at-up"]);
  map("directory", ["dir-add", "dir-delete", "dir-edit", "df-delete"]);
  map("updates", ["upd-generate", "upd-simulate", "upd-sync", "cmd-reset-academy"]);
  map("full", ["bd-add", "bd-delete", "bd-edit", "bd-export", "bd-import-file", "bd-import-paste", "tm-add", "tm-delete", "tm-edit", "tm-import-file", "tm-import-paste", "tm-required", "gym-delete", "gym-edit", "gym-upload", "tl-delete", "tl-edit"]);

  map("reminders", ["rm-delete", "rm-edit"]);

  var FORM_TAB = {
    srRecruitForm: "recruits", srGroupsForm: "recruits", srNoteForm: "recruits",
    schedForm: "schedule", renameForm: "schedule", edForm: "schedule", rtForm: "schedule", closureForm: "schedule", catAddForm: "schedule", sessionForm: "schedule",
    assessForm: "exams", attemptsForm: "exams", rulesForm: "exams",
    ctRuleForm: "controlTactics", ctDocForm: "controlTactics", ctFormEdit: "controlTactics",
    csForm: "sheets", fsUploadForm: "sheets",
    covForm: "teleCourse",
    atClinicForm: "athleticTrainer", atItemForm: "athleticTrainer",
    dirForm: "directory", dfForm: "directory",
    bundleForm: "updates", pinChangeForm: "updates",
    bdForm: "full", tmForm: "full", tlForm: "full", tlEditForm: "full", rmForm: "reminders", rmEditForm: "reminders", gymForm: "full", gymEditForm: "full"
  };

  function actionKey(action, el) {
    if (action === "fs-upload" || action === "fs-replace" || action === "fs-delete") {
      var sid = el && el.getAttribute ? el.getAttribute("data-id") : "";
      if (routeInfo().name === "athletic-trainer" || sid === "athletic-trainer-handouts") return "athleticTrainer";
      return "sheets";
    }
    return ACTION_TAB[action] || "";
  }

  function noticeText(key) {
    var tab = key === "full" ? "This area" : key === "overview" ? "Some Admin Console tools" : C.tabAccessLabel(key);
    return "View-only for " + actingName() + " — " + tab + " " + (key === "overview" ? "are" : "is") + " managed by authorized staff.";
  }
  function noticeHtml(key) {
    return '<div class="staff-access-notice" role="status" data-access-key="' + esc(key) + '"><span aria-hidden="true">🔒</span> ' + esc(noticeText(key)) + "</div>";
  }

  function hide(el) { if (el && !el.hasAttribute("data-access-hidden")) { el.setAttribute("data-access-hidden", "1"); el.hidden = true; } }

  function enforce() {
    var main = document.getElementById("main");
    if (!main) return;
    renderBanner();
    var sig = (unlocked() ? "1" : "0") + "|" + actingId() + "|" + actingAccess().join(",") + "|" + location.hash;
    var fresh = main.getAttribute("data-access-sig") !== sig;
    if (fresh) {
      main.querySelectorAll("[data-access-hidden]").forEach(function (el) { el.hidden = false; el.removeAttribute("data-access-hidden"); });
      main.querySelectorAll(".staff-access-notice").forEach(function (el) { el.remove(); });
      main.setAttribute("data-access-sig", sig);
    }
    if (isInstructorPinSession()) enforceInstructorSessionLocks(main);
    if (!unlocked() || isFullActing()) return;
    var r = routeInfo();
    var key = routeKey(r);
    var denied = key && key !== "overview" && key !== "recruits" && !canAdminTab(key);
    var scope = [main, document.getElementById("modalRoot")];
    scope.forEach(function (root) {
      if (!root) return;
      root.querySelectorAll("[data-action]").forEach(function (el) {
        var k = actionKey(el.getAttribute("data-action"), el);
        if (k && !canAdminTab(k)) hide(el.tagName === "INPUT" && el.type === "color" ? (el.closest("label") || el) : el);
      });
      root.querySelectorAll('a[href^="#/commander/"]').forEach(function (el) {
        var tab = el.getAttribute("href").split("/")[2] || "";
        var k = routeKey({ name: "commander", a: tab });
        if (k && k !== "overview" && !canAdminTab(k) && el.classList.contains("cmd-only")) hide(el);
      });
      root.querySelectorAll('a[href="#/commander/schedule"]').forEach(function (el) { if (!canAdminTab("schedule")) hide(el); });
      root.querySelectorAll("form").forEach(function (f) {
        var k = FORM_TAB[f.id];
        if (f.id === "tlForm" && r.name !== "teams") k = "";
        if (k && !canAdminTab(k)) hide(f.closest(".section-card") && f.closest(".section-card").querySelectorAll("form").length === 1 && f.id === "gymForm" ? f.closest(".section-card") : f);
      });
      root.querySelectorAll('input[data-action="rt-offer"], input[data-action="col-pick"]').forEach(function (el) { if (!canAdminTab("schedule")) el.disabled = true; });
    });
    if (denied && !main.querySelector(".staff-access-notice")) {
      var head = main.querySelector(".page-head");
      var anchor = main.querySelector(".cmd-tabs") || head;
      if (anchor) anchor.insertAdjacentHTML("afterend", noticeHtml(key));
      else main.insertAdjacentHTML("afterbegin", noticeHtml(key));
    } else if (key === "overview") {
      var tabs = main.querySelector(".cmd-tabs");
      if (tabs && !main.querySelector(".staff-access-notice")) tabs.insertAdjacentHTML("afterend", '<div class="staff-access-notice" role="status"><span aria-hidden="true">👤</span> Acting as ' + esc(actingName()) + ". Edit controls appear only on the tabs this staff member can manage.</div>");
    }
  }

  function actingOptions() {
    var cur = actingId();
    var opts = '<option value=""' + (cur ? "" : " selected") + ">Full Admin (All Tabs)</option>";
    directory().forEach(function (d) {
      opts += '<option value="' + esc(d.id) + '"' + (d.id === cur ? " selected" : "") + ">" + esc(d.name) + (d.rank ? " — " + esc(d.rank) : "") + "</option>";
    });
    return opts;
  }
  function actingSelectHtml(id) {
    return '<label class="acting-as"><span>Acting as</span><select id="' + id + '" data-acting-select aria-label="Acting as staff member">' + actingOptions() + "</select></label>";
  }
  function accessSummary() {
    if (isFullActing()) return "Full Admin (All Tabs)";
    var a = actingAccess();
    return a.length ? a.map(C.tabAccessLabel).join(", ") : "View Only";
  }
  function renderBanner() {
    var header = document.querySelector("header.topbar");
    if (!header) return;
    var bar = document.getElementById("adminActingBar");
    if (!unlocked()) { if (bar) bar.remove(); return; }
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "adminActingBar";
      bar.className = "admin-acting-bar";
      header.insertAdjacentElement("afterend", bar);
    }
    var html = isInstructorPinSession()
      ? '<div class="admin-acting-inner instructor-pin-session" id="signedInAsBar"><b>Admin Mode</b><span class="signed-in-as" id="signedInAs">Signed in as <b>' + esc(actingName()) + '</b></span>' +
        '<span class="acting-summary muted small">Your assigned pages: ' + esc(accessSummary()) + '</span></div>'
      : '<div class="admin-acting-inner"><b>Admin Mode</b>' + actingSelectHtml("actingAsBanner") +
        '<span class="acting-summary muted small">Tab access: ' + esc(accessSummary()) + '</span><a class="small" href="#/directory">Manage staff tab access</a>' +
        '<a class="small" href="#/commander/credentials" id="credentialsBarLink">Staff PINs &amp; Credentials</a></div>';
    if (bar.getAttribute("data-sig") !== html) { bar.innerHTML = html; bar.setAttribute("data-sig", html); }
  }

  /* Directory badges and admin panel summary */
  function badgesHtml(d) {
    var a = C.normalizeTabAccess(d.tabAccess) || C.defaultTabAccessFor(d);
    var pills;
    if (a.length === C.TAB_ACCESS_KEYS.length) pills = '<span class="access-pill full">Full Admin (All Tabs)</span>';
    else if (!a.length) pills = '<span class="access-pill view">View Only</span>';
    else pills = a.map(function (k) { return '<span class="access-pill">' + esc(C.tabAccessLabel(k)) + "</span>"; }).join("");
    return '<div class="access-badges" aria-label="Tab access for ' + esc(d.name) + '"><span class="access-label">Tab Access:</span>' + pills + "</div>";
  }
  function decorateDirectory() {
    var list = directory();
    document.querySelectorAll(".dir-card[data-dir-id]").forEach(function (card) {
      var d = list.filter(function (x) { return x.id === card.getAttribute("data-dir-id"); })[0];
      if (!d) return;
      var old = card.querySelector(".access-badges");
      var html = badgesHtml(d);
      if (old) { if (old.outerHTML !== html) old.outerHTML = html; return; }
      var dl = card.querySelector("dl");
      if (dl) dl.insertAdjacentHTML("beforebegin", html); else card.insertAdjacentHTML("beforeend", html);
    });
  }
  function decorateAdminPanel() {
    var r = routeInfo();
    if (r.name !== "commander" || !unlocked()) return;
    var main = document.getElementById("main");
    if (!main || main.querySelector("#staffAccessCard")) return;
    if (r.a && r.a !== "overview") return;
    if (isInstructorPinSession()) {
      var own = '<div class="card staff-access-card instructor-pin-card" id="staffAccessCard"><h3 id="signedInAsCard">Signed in as ' + esc(actingName()) + '</h3>' +
        '<p class="muted small">You are signed in with your individual instructor PIN. You can edit only your assigned pages: <b>' + esc(accessSummary()) + '</b>. Other pages are view-only.</p>' +
        '<p class="muted small">Staff PINs &amp; Credentials, Manage Staff Tab Access, and IT &amp; Source Code are reserved for Main Admin (Supervisors).</p></div>';
      var g0 = main.querySelector(".grid.grid-2");
      if (g0) g0.insertAdjacentHTML("beforeend", own); else main.insertAdjacentHTML("beforeend", own);
      return;
    }
    var card = '<div class="card staff-access-card" id="staffAccessCard"><h3>Staff Tab Access</h3>' +
      '<p class="muted small">Assign which tabs each staff member can manage (Session Recruits, Schedule &amp; Holidays, Exams &amp; Attempts, Course Locks, Control Tactics, Field Sheets &amp; MSR, Tele-Course, Athletic Trainer, Directory, Monthly Updates). Use <b>Acting as</b> to operate or test as a staff member.</p>' +
      '<p class="muted small" id="responsibleInstructorNote"><b>Default page ownership:</b> Ms. Couch edits Scheduling. Ms. August edits Athletic Trainer. MPO Bork and MPO Mulhorn edit Control Tactics. Full Admin can edit every page and can change any staff member\'s permissions here.</p>' +
      actingSelectHtml("actingAsPanel") +
      '<div class="btn-row" style="margin-top:10px"><a class="btn small" href="#/directory">Manage Staff Tab Access →</a><a class="btn small secondary" href="#/commander/credentials">Staff PINs &amp; Credentials (Supervisors) →</a></div></div>';
    var grid = main.querySelector(".grid.grid-2");
    if (grid) grid.insertAdjacentHTML("beforeend", card); else main.insertAdjacentHTML("beforeend", card);
  }

  function permissionsHtml(d) {
    var a = d && Array.isArray(d.tabAccess) ? (C.normalizeTabAccess(d.tabAccess) || []) : (d ? C.defaultTabAccessFor(d) : C.tabAccessPreset("instructor"));
    var preset = C.matchingPreset(a);
    return '<fieldset class="tab-access-fieldset full" id="tabAccessFieldset"><legend>Tab Access Permissions</legend>' +
      '<p class="muted small">Choose a role preset, then fine-tune individual tabs. These permissions apply when Admin Mode is used with <b>Acting as</b> set to this staff member.</p>' +
      '<div class="btn-row preset-row" role="group" aria-label="Role presets">' + C.TAB_ACCESS_PRESETS.map(function (p) {
        return '<button type="button" class="btn small ' + (p.id === preset ? "" : "secondary") + ' preset-btn" data-access-preset="' + p.id + '" aria-pressed="' + (p.id === preset) + '">' + esc(p.label) + "</button>";
      }).join("") + "</div>" +
      '<div class="tab-access-grid">' + AREAS.map(function (x) {
        return '<label class="tab-access-option"><input type="checkbox" name="tabAccess" value="' + x.key + '"' + (a.indexOf(x.key) >= 0 ? " checked" : "") + '><span><b>' + esc(x.label) + "</b><small>" + esc(x.desc) + "</small></span></label>";
      }).join("") + "</div></fieldset>";
  }
  function syncPresetButtons(form) {
    var checked = Array.prototype.map.call(form.querySelectorAll('input[name="tabAccess"]:checked'), function (i) { return i.value; });
    var preset = C.matchingPreset(checked);
    form.querySelectorAll("[data-access-preset]").forEach(function (b) {
      var on = b.getAttribute("data-access-preset") === preset;
      b.setAttribute("aria-pressed", String(on));
      b.classList.toggle("secondary", !on);
    });
  }

  function refresh() {
    try {
      if (window.AgencyAlerts) window.AgencyAlerts.syncAccess();
      if (window.SessionRecruits) window.SessionRecruits.syncAccess();
      decorateDirectory(); decorateAdminPanel(); enforce(); afterRenderCredentials();
    } catch (e) { if (window.console) console.warn("staff access", e); }
  }
  var pending = false;
  function scheduleRefresh() { if (pending) return; pending = true; setTimeout(function () { pending = false; refresh(); }, 0); }

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-action], [data-access-preset]") : null;
    if (!t) return;
    var preset = t.getAttribute("data-access-preset");
    if (preset) {
      e.preventDefault();
      var form = t.closest("form");
      var access = C.tabAccessPreset(preset);
      form.querySelectorAll('input[name="tabAccess"]').forEach(function (i) { i.checked = access.indexOf(i.value) >= 0; });
      syncPresetButtons(form);
      return;
    }
    var action = t.getAttribute("data-action");
    if (action === "cmd-exit") { try { sessionStorage.removeItem(PIN_STAFF_KEY); } catch (e) {} setActing(FULL); }
    if (!unlocked()) { scheduleRefresh(); return; }
    var k = actionKey(action, t);
    if (k && !canAdminTab(k)) {
      e.preventDefault(); e.stopImmediatePropagation();
      toastDenied(k);
      return;
    }
    scheduleRefresh();
  }, true);
  function toastDenied(k) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = noticeText(k);
    t.classList.add("show");
    setTimeout(function () { t.classList.remove("show"); }, 3200);
  }
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f || !unlocked()) return;
    var k = FORM_TAB[f.id];
    if (k && !canAdminTab(k)) { e.preventDefault(); e.stopImmediatePropagation(); toastDenied(k); }
  }, true);
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (!t) return;
    if (t.hasAttribute && t.hasAttribute("data-acting-select")) {
      if (pinStaffId()) { t.value = pinStaffId(); return; }
      setActing(t.value);
      var y = window.scrollY;
      window.dispatchEvent(new HashChangeEvent("hashchange"));
      window.scrollTo(0, y);
      scheduleRefresh();
      return;
    }
    if (t.name === "tabAccess" && t.form) { syncPresetButtons(t.form); return; }
    var action = t.getAttribute && t.getAttribute("data-action");
    if (action && unlocked()) {
      var k = actionKey(action, t);
      if (k && !canAdminTab(k)) { e.preventDefault(); e.stopImmediatePropagation(); t.checked = !t.checked; toastDenied(k); }
    }
  }, true);

  /* Add Tab Access Permissions to the Add / Edit Staff form. */
  var modalRoot = document.getElementById("modalRoot");
  if (modalRoot) new MutationObserver(function () {
    var form = document.getElementById("dirForm");
    if (!form || form.querySelector("#tabAccessFieldset") || isInstructorPinSession()) return;
    var id = form.getAttribute("data-id");
    var d = id ? directory().filter(function (x) { return x.id === id; })[0] : null;
    var grid = form.querySelector(".form-grid");
    if (grid) grid.insertAdjacentHTML("beforeend", permissionsHtml(d));
  }).observe(modalRoot, { childList: true, subtree: true });

  window.addEventListener("hashchange", scheduleRefresh);
  window.addEventListener("load", scheduleRefresh);
  var mainEl = document.getElementById("main");
  if (mainEl) new MutationObserver(scheduleRefresh).observe(mainEl, { childList: true, subtree: true });
  scheduleRefresh();

  function actingStaffId() { return actingId(); }
  /* Weekly schedule verification is reserved for Ms. Couch and Full Admin.
     Other logged-in staff may see the status, but cannot verify or revoke. */
  function isMsCouch() {
    var s = actingStaff();
    if (!s) return false;
    if (s.id === "dir-staff-couch") return true;
    return C.staffKeyOf(s) === "couch";
  }
  function canVerifyWeeklySchedule() {
    if (!unlocked()) return false;
    if (isFullActing()) return true;
    return isMsCouch();
  }
  function weeklyVerifierLabel() {
    if (isMsCouch() && !isFullActing()) return "Ms. Couch";
    return "Full Admin";
  }


  /* ===================== Individual Staff PINs & Supervisor Credentials ===================== */
  var PIN_STORE_FALLBACK = null;
  function hostState() {
    try { if (window.AcademyHost && window.AcademyHost.state) return window.AcademyHost.state(); } catch (e) {}
    return null;
  }
  function academyObj() {
    var st = hostState();
    if (st) {
      if (!st.academy || typeof st.academy !== "object") st.academy = {};
      if (!st.academy.v4 || typeof st.academy.v4 !== "object") st.academy.v4 = {};
      return st.academy;
    }
    return null;
  }
  function persist() {
    try { if (window.AcademyHost && window.AcademyHost.save) window.AcademyHost.save(); } catch (e) {}
  }
  function toastMsg(m) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = m;
    t.classList.add("show");
    setTimeout(function () { t.classList.remove("show"); }, 3400);
  }
  function liveDirectory() {
    var a = academyObj();
    if (a && a.v4 && Array.isArray(a.v4.directory)) return a.v4.directory;
    return directory();
  }
  function creds() {
    var a = academyObj();
    if (!a) return null;
    var v = a.v4;
    if (!v.staffPins || typeof v.staffPins !== "object" || Array.isArray(v.staffPins)) v.staffPins = {};
    if (!v.staffPinDefaults || typeof v.staffPinDefaults !== "object" || Array.isArray(v.staffPinDefaults)) v.staffPinDefaults = {};
    if (!v.staffRecoveryPhones || typeof v.staffRecoveryPhones !== "object" || Array.isArray(v.staffRecoveryPhones)) v.staffRecoveryPhones = {};
    if (typeof v.adminRecoveryPhone !== "string") v.adminRecoveryPhone = "";
    return v;
  }
  function adminPinMatches(pin) {
    var a = academyObj();
    return !!(a && C.pinIsSet(a) && C.checkPin(a, pin));
  }
  function pinTaken(pin, exceptId) {
    pin = String(pin);
    if (adminPinMatches(pin)) return true;
    var v = creds();
    if (!v) return false;
    return liveDirectory().some(function (d) { return d && d.id && d.id !== exceptId && String(v.staffPins[d.id] || "") === pin; });
  }
  function randomPin() {
    var n = 0;
    try { var b = new Uint32Array(1); window.crypto.getRandomValues(b); n = b[0] % 1000000; }
    catch (e) { n = Math.floor(Math.random() * 1000000); }
    var s = String(n);
    while (s.length < 6) s = "0" + s;
    return s;
  }
  function freshPin(exceptId) {
    for (var i = 0; i < 5000; i++) { var p = randomPin(); if (!pinTaken(p, exceptId)) return p; }
    return "";
  }
  /* Auto-assign a unique PIN to every staff member (including newly added staff). */
  function ensureStaffPins() {
    var v = creds();
    if (!v || !Array.isArray(v.directory)) return;
    var changed = false;
    v.directory.forEach(function (d) {
      if (!d || !d.id) return;
      var cur = String(v.staffPins[d.id] || "");
      if (!/^\d{4,6}$/.test(cur) || pinTaken(cur, d.id)) {
        var p = freshPin(d.id);
        if (!p) return;
        v.staffPins[d.id] = p;
        if (!v.staffPinDefaults[d.id]) v.staffPinDefaults[d.id] = p;
        changed = true;
      } else if (!v.staffPinDefaults[d.id]) { v.staffPinDefaults[d.id] = cur; changed = true; }
    });
    if (changed) persist();
  }
  function staffIdForPin(pin) {
    pin = String(pin || "");
    if (!pin) return "";
    var v = creds();
    if (!v) return "";
    var list = liveDirectory();
    for (var i = 0; i < list.length; i++) {
      var d = list[i];
      if (d && d.id && String(v.staffPins[d.id] || "") === pin) return d.id;
    }
    return "";
  }
  function staffById(id) { return liveDirectory().filter(function (d) { return d && d.id === id; })[0] || null; }
  function validateStaffPin(pin, exceptId) {
    if (!/^\d{4,6}$/.test(pin)) return "PIN must be 4–6 digits.";
    if (adminPinMatches(pin)) return "That PIN is already used by the Main Admin / Supervisor PIN. Choose a different PIN.";
    if (pinTaken(pin, exceptId)) return "That PIN is already assigned to another staff member. Choose a different PIN.";
    return "";
  }
  function normPhone(p) {
    var d = String(p || "").replace(/\D+/g, "");
    if (d.length === 11 && d.charAt(0) === "1") d = d.slice(1);
    return d;
  }
  function recoveryPhoneFor(id) {
    var v = creds();
    if (!v) return "";
    if (Object.prototype.hasOwnProperty.call(v.staffRecoveryPhones, id)) return String(v.staffRecoveryPhones[id] || "");
    var s = staffById(id);
    return s ? String(s.phone || "") : "";
  }
  function assignedPages(d) {
    var a = Array.isArray(d.tabAccess) ? (C.normalizeTabAccess(d.tabAccess) || []) : C.defaultTabAccessFor(d);
    if (a.length === C.TAB_ACCESS_KEYS.length) return "Full Admin (All Tabs)";
    if (!a.length) return "View Only";
    return a.map(C.tabAccessLabel).join(", ");
  }

  /* Session helpers used by academy.js */
  function startInstructorSession(id) {
    try { sessionStorage.setItem(PIN_STAFF_KEY, id); sessionStorage.setItem(ACTING_KEY, id); } catch (e) {}
  }
  function startSupervisorSession() {
    try { sessionStorage.removeItem(PIN_STAFF_KEY); sessionStorage.removeItem(ACTING_KEY); } catch (e) {}
  }
  function clearSessions() {
    try { sessionStorage.removeItem(PIN_STAFF_KEY); sessionStorage.removeItem(ACTING_KEY); } catch (e) {}
  }
  /* Returns {kind:"admin"} | {kind:"staff", id, name} | null */
  function identifyPin(pin) {
    ensureStaffPins();
    if (adminPinMatches(pin)) return { kind: "admin" };
    var id = staffIdForPin(pin);
    if (id) { var s = staffById(id); return { kind: "staff", id: id, name: s ? s.name : "Instructor / Staff" }; }
    return null;
  }

  function enforceInstructorSessionLocks(main) {
    var roots = [main, document.getElementById("modalRoot"), document.getElementById("adminActingBar")];
    roots.forEach(function (root) {
      if (!root) return;
      root.querySelectorAll("[data-acting-select]").forEach(function (el) { hide(el.closest("label") || el); });
      root.querySelectorAll('a[href="#/commander/credentials"], a[href="#/directory"]').forEach(function (el) {
        if (/staff tab access|credentials/i.test(el.textContent || "") || el.id === "credentialsBarLink") hide(el);
      });
      root.querySelectorAll("#pinChangeForm, [data-action='cmd-reset-academy'], #staffCredentialsPanel, #tabAccessFieldset").forEach(function (el) {
        hide(el.tagName === "FORM" && el.id === "pinChangeForm" ? (el.closest(".card") || el) : el);
      });
      root.querySelectorAll("[data-admin-it]").forEach(function (el) { el.remove(); });
    });
  }

  /* ---------------- Supervisor-only Staff PINs & Credentials panel ---------------- */
  var revealed = {};
  var revealAll = false;
  function isShown(id) { return revealAll || !!revealed[id]; }
  function credentialsPanelHtml() {
    ensureStaffPins();
    var v = creds();
    var rows = liveDirectory().filter(function (d) { return d && d.id; }).map(function (d) {
      var pin = String(v.staffPins[d.id] || "");
      var shown = isShown(d.id);
      return '<div class="cred-row" data-cred-id="' + esc(d.id) + '">' +
        '<div class="cred-main"><div class="cred-name"><b>' + esc(d.name) + '</b></div>' +
        '<div class="muted small cred-role">' + esc(d.rank || "Instructor / Staff") + '</div>' +
        '<div class="small cred-pages"><span class="cred-label">Assigned pages:</span> ' + esc(assignedPages(d)) + '</div></div>' +
        '<div class="cred-pin"><span class="cred-label">PIN</span> <span class="cred-pin-value" data-cred-pin="' + esc(d.id) + '">' + (shown ? esc(pin) : "••••••") + '</span>' +
        '<div class="btn-row cred-actions">' +
        '<button type="button" class="btn small secondary" data-cred-action="toggle" data-id="' + esc(d.id) + '">' + (shown ? "Hide" : "Show") + '</button>' +
        '<button type="button" class="btn small secondary" data-cred-action="copy" data-id="' + esc(d.id) + '">Copy PIN</button>' +
        '<button type="button" class="btn small secondary" data-cred-action="custom" data-id="' + esc(d.id) + '">Change / Set PIN</button>' +
        '<button type="button" class="btn small secondary" data-cred-action="regen" data-id="' + esc(d.id) + '">Regenerate PIN</button>' +
        '</div></div>' +
        '<div class="cred-phone"><label class="field">Recovery phone number<input type="tel" inputmode="tel" data-cred-phone="' + esc(d.id) + '" value="' + esc(recoveryPhoneFor(d.id)) + '" placeholder="Not set" autocomplete="off"></label>' +
        '<button type="button" class="btn small secondary" data-cred-action="save-phone" data-id="' + esc(d.id) + '">Save phone</button></div>' +
        '</div>';
    }).join("");
    return '<section class="section-card staff-credentials" id="staffCredentialsPanel" aria-label="Staff PINs and Credentials, Supervisors only">' +
      '<div class="section-head"><div><div class="eyebrow muted small">Main Admin (Supervisors) only</div><h2>Staff PINs &amp; Credentials</h2></div></div>' +
      '<p class="muted small">Each instructor and staff member signs in to Admin Mode with their own individual PIN and is locked to their own identity and assigned pages. Use this list to look up, change, regenerate, or hand out staff PINs.</p>' +
      '<div class="alert warn small cred-note"><b>Supervisor note:</b> PINs and recovery phone numbers are stored locally on this device. Supervisors can customize or rotate them anytime and back them up with <b>Backup &amp; Settings → Download backup (JSON)</b> (Admin Backup/Export). Keep printed or exported credential sheets secure.</div>' +
      '<div class="cred-admin-phone card"><h3>Main Admin (Supervisor) recovery phone</h3>' +
      '<p class="muted small">Used by <b>Forgot PIN? Verify by phone</b> if a supervisor forgets the Main Admin PIN.</p>' +
      '<div class="cred-phone"><label class="field">Recovery phone number<input type="tel" inputmode="tel" id="adminRecoveryPhone" value="' + esc(v.adminRecoveryPhone) + '" placeholder="Not set" autocomplete="off"></label>' +
      '<button type="button" class="btn small" data-cred-action="save-admin-phone">Save phone</button></div></div>' +
      '<div class="btn-row cred-toolbar">' +
      '<button type="button" class="btn small secondary" data-cred-action="' + (revealAll ? "hide-all" : "show-all") + '">' + (revealAll ? "Hide All" : "Show All") + '</button>' +
      '<button type="button" class="btn small secondary" data-cred-action="reset-defaults">Reset Default Staff PINs</button>' +
      '<button type="button" class="btn small secondary" data-cred-action="print">Print Credentials Sheet</button>' +
      '<button type="button" class="btn small secondary" data-cred-action="csv">Export CSV</button>' +
      '<button type="button" class="btn small secondary" data-cred-action="json">Export JSON</button>' +
      '</div>' +
      '<div class="cred-list">' + (rows || '<p class="muted">No staff members in the directory.</p>') + '</div>' +
      '<p class="muted small">New staff members added to the Directory automatically receive a unique PIN.</p>' +
      '</section>';
  }
  function mountCredentials() {
    var r = routeInfo();
    var main = document.getElementById("main");
    if (!main) return;
    var existing = document.getElementById("staffCredentialsPanel");
    var onCredRoute = r.name === "commander" && r.a === "credentials";
    var onDir = (r.name === "directory") || (r.name === "commander" && r.a === "directory");
    if (!isSupervisorSession() || !(onCredRoute || onDir)) { if (existing) existing.remove(); return; }
    if (onCredRoute) {
      var tabs = main.querySelector(".cmd-tabs");
      if (tabs && !tabs.querySelector('a[href="#/commander/credentials"].active')) {
        tabs.querySelectorAll("a.active").forEach(function (a) { a.classList.remove("active"); a.setAttribute("aria-selected", "false"); });
      }
    }
    if (existing) return;
    var html = credentialsPanelHtml();
    if (onCredRoute) {
      var t = main.querySelector(".cmd-tabs");
      if (t) t.insertAdjacentHTML("afterend", html); else main.insertAdjacentHTML("beforeend", html);
    } else {
      var head = main.querySelector(".page-head");
      if (head) head.insertAdjacentHTML("afterend", html); else main.insertAdjacentHTML("afterbegin", html);
    }
  }
  function rerenderCredentials() {
    var existing = document.getElementById("staffCredentialsPanel");
    if (existing) existing.remove();
    mountCredentials();
  }
  function downloadText(name, text, type) {
    try {
      var blob = new Blob([text], { type: type || "text/plain" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 500);
    } catch (e) { toastMsg("Download is not available in this browser."); }
  }
  function csvCell(s) { s = String(s == null ? "" : s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function credentialRows() {
    var v = creds();
    return liveDirectory().filter(function (d) { return d && d.id; }).map(function (d) {
      return { name: d.name || "", role: d.rank || "", assignedPages: assignedPages(d), pin: String(v.staffPins[d.id] || ""), recoveryPhone: recoveryPhoneFor(d.id) };
    });
  }
  function openCustomPin(id) {
    var s = staffById(id);
    if (!s) return;
    var root = document.getElementById("modalRoot");
    if (!root) return;
    root.innerHTML = '<div class="modal-backdrop" data-action="modal-close"><div class="modal" role="dialog" aria-modal="true"><h2>Change / Set PIN</h2><p class="muted">Set a custom PIN for <b>' + esc(s.name) + '</b>. Use 4–6 digits. It must be different from every other staff PIN and the Main Admin PIN.</p>' +
      '<form id="staffPinCustomForm" data-id="' + esc(id) + '"><label class="field">New PIN<input type="password" inputmode="numeric" name="pin" maxlength="6" autocomplete="off"></label><label class="field">Confirm PIN<input type="password" inputmode="numeric" name="pin2" maxlength="6" autocomplete="off"></label><div id="staffPinError" class="small" style="color:#991b1b"></div><div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button class="btn" type="submit">Save PIN</button></div></form></div></div>';
    var i = root.querySelector("input"); if (i) i.focus();
  }
  function printCredentials() {
    var rows = credentialRows();
    var v = creds();
    var w = window.open("", "_blank");
    if (!w) { toastMsg("Allow pop-ups to print the credentials sheet."); return; }
    var html = '<!doctype html><html><head><meta charset="utf-8"><title>Staff PINs &amp; Credentials — Supervisors only</title><style>body{font-family:Arial,sans-serif;margin:24px;color:#111}h1{font-size:20px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:6px 8px;text-align:left;font-size:13px}th{background:#eee}.note{font-size:12px;color:#444}</style></head><body>' +
      '<h1>Fairfax County CJA Academy Prep — Staff PINs &amp; Credentials</h1><p class="note">Main Admin (Supervisors) only. Keep this sheet secure.</p>' +
      '<p class="note">Main Admin recovery phone: ' + esc(v.adminRecoveryPhone || "Not set") + '</p><table><thead><tr><th>Name</th><th>Role / Title</th><th>Assigned Pages</th><th>PIN</th><th>Recovery Phone</th></tr></thead><tbody>' +
      rows.map(function (r) { return "<tr><td>" + esc(r.name) + "</td><td>" + esc(r.role) + "</td><td>" + esc(r.assignedPages) + "</td><td>" + esc(r.pin) + "</td><td>" + esc(r.recoveryPhone || "Not set") + "</td></tr>"; }).join("") +
      '</tbody></table><script>window.onload=function(){window.print();}<\/script></body></html>';
    w.document.open(); w.document.write(html); w.document.close();
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-cred-action], [data-forgot-action]") : null;
    if (!b) return;
    if (b.hasAttribute("data-forgot-action")) { e.preventDefault(); handleForgotAction(b.getAttribute("data-forgot-action")); return; }
    if (!isSupervisorSession()) return;
    e.preventDefault();
    var act = b.getAttribute("data-cred-action");
    var id = b.getAttribute("data-id");
    var v = creds();
    if (act === "toggle") { revealed[id] = !isShown(id) ; if (revealAll && !revealed[id]) { revealAll = false; liveDirectory().forEach(function (d) { revealed[d.id] = d.id !== id; }); } rerenderCredentials(); }
    else if (act === "show-all") { revealAll = true; rerenderCredentials(); }
    else if (act === "hide-all") { revealAll = false; revealed = {}; rerenderCredentials(); }
    else if (act === "copy") {
      var pin = String(v.staffPins[id] || "");
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(pin).then(function () { toastMsg("PIN copied."); }, function () { toastMsg("Could not copy the PIN."); });
      else toastMsg("Copy is not available in this browser.");
    }
    else if (act === "custom") openCustomPin(id);
    else if (act === "regen") {
      var p = freshPin(id);
      if (!p) { toastMsg("Could not generate a unique PIN."); return; }
      v.staffPins[id] = p; persist(); revealed[id] = true; rerenderCredentials(); toastMsg("New random PIN generated for " + ((staffById(id) || {}).name || "staff member") + ".");
    }
    else if (act === "reset-defaults") {
      if (!window.confirm("Reset every staff PIN to its default? Custom staff PINs will be replaced.")) return;
      var skipped = 0;
      liveDirectory().forEach(function (d) {
        if (!d || !d.id) return;
        var def = String(v.staffPinDefaults[d.id] || "");
        if (/^\d{4,6}$/.test(def) && !pinTaken(def, d.id)) v.staffPins[d.id] = def;
        else { var np = freshPin(d.id); if (np) { v.staffPins[d.id] = np; v.staffPinDefaults[d.id] = np; } skipped++; }
      });
      persist(); rerenderCredentials(); toastMsg("Default staff PINs restored.");
    }
    else if (act === "save-phone") {
      var inp = document.querySelector('[data-cred-phone="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]');
      var val = inp ? String(inp.value || "").trim() : "";
      if (val && normPhone(val).length !== 10) { toastMsg("Enter a 10-digit phone number."); return; }
      v.staffRecoveryPhones[id] = val; persist(); toastMsg("Recovery phone saved.");
    }
    else if (act === "save-admin-phone") {
      var ai = document.getElementById("adminRecoveryPhone");
      var av = ai ? String(ai.value || "").trim() : "";
      if (av && normPhone(av).length !== 10) { toastMsg("Enter a 10-digit phone number."); return; }
      v.adminRecoveryPhone = av; persist(); toastMsg("Main Admin recovery phone saved.");
    }
    else if (act === "print") printCredentials();
    else if (act === "csv") {
      var rows = credentialRows();
      var csv = "Name,Role / Title,Assigned Pages,PIN,Recovery Phone\n" + rows.map(function (r) { return [r.name, r.role, r.assignedPages, r.pin, r.recoveryPhone].map(csvCell).join(","); }).join("\n") + "\n";
      downloadText("fccja-staff-credentials.csv", csv, "text/csv");
    }
    else if (act === "json") {
      downloadText("fccja-staff-credentials.json", JSON.stringify({ exportedAt: new Date().toISOString(), adminRecoveryPhone: v.adminRecoveryPhone || "", staff: credentialRows() }, null, 2), "application/json");
    }
  });

  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f) return;
    if (f.id === "staffPinCustomForm") {
      e.preventDefault(); e.stopImmediatePropagation();
      if (!isSupervisorSession()) return;
      var id = f.getAttribute("data-id");
      var fd = new FormData(f);
      var p1 = String(fd.get("pin") || "").trim(), p2 = String(fd.get("pin2") || "").trim();
      var err = document.getElementById("staffPinError");
      var msg = validateStaffPin(p1, id);
      if (!msg && p1 !== p2) msg = "PINs do not match.";
      if (msg) { if (err) err.textContent = msg; return; }
      creds().staffPins[id] = p1; persist();
      var root = document.getElementById("modalRoot"); if (root) root.innerHTML = "";
      revealed[id] = true; rerenderCredentials(); toastMsg("Staff PIN saved.");
      return;
    }
    if (f.id === "forgotPhoneForm" || f.id === "forgotResetForm" || f.id === "forgotRoleForm") {
      e.preventDefault(); e.stopImmediatePropagation();
      handleForgotSubmit(f);
    }
  }, true);

  /* ---------------- Forgot PIN? Verify by phone ---------------- */
  var forgot = { role: "", id: "", verified: false };
  var OFFLINE_NOTICE = '<div class="alert warn small" id="forgotOfflineNotice"><b>Offline verification notice:</b> This is an offline-capable static app without an SMS gateway, so phone-number verification runs locally on this device. Fairfax County IT can connect a live SMS one-time-code (OTP) service later.</div>';
  function setModal(html) {
    var root = document.getElementById("modalRoot");
    if (root) root.innerHTML = '<div class="modal-backdrop" data-action="modal-close"><div class="modal forgot-pin-modal" role="dialog" aria-modal="true">' + html + "</div></div>";
  }
  function openForgot() {
    forgot = { role: "", id: "", verified: false };
    var opts = liveDirectory().filter(function (d) { return d && d.id; }).map(function (d) { return '<option value="' + esc(d.id) + '">' + esc(d.name) + "</option>"; }).join("");
    setModal('<h2>Forgot PIN?</h2><p class="muted">Verify by phone to set a new PIN. Choose whose PIN you forgot.</p>' +
      '<form id="forgotRoleForm"><fieldset class="forgot-role"><legend>Who is signing in?</legend>' +
      '<label class="forgot-option"><input type="radio" name="forgotRole" value="staff" checked> <span>Instructor / Staff</span></label>' +
      '<label class="forgot-option"><input type="radio" name="forgotRole" value="admin"> <span>Main Admin (Supervisor)</span></label></fieldset>' +
      '<label class="field" id="forgotStaffWrap">Your name<select name="staffId" id="forgotStaffSelect">' + opts + '</select></label>' +
      '<div class="modal-actions"><button type="button" class="btn secondary" data-forgot-action="back">Back to PIN sign-in</button><button class="btn" type="submit">Continue</button></div></form>');
    var sel = document.getElementById("forgotStaffSelect");
    document.querySelectorAll('input[name="forgotRole"]').forEach(function (r) { r.addEventListener("change", function () { var w = document.getElementById("forgotStaffWrap"); if (w) w.hidden = r.value === "admin" && r.checked; }); });
  }
  function phoneStep() {
    var who = forgot.role === "admin" ? "Main Admin (Supervisor)" : ((staffById(forgot.id) || {}).name || "Instructor / Staff");
    setModal('<h2>Verify by phone</h2><p class="muted">Enter the registered recovery phone number for <b>' + esc(who) + '</b>.</p>' +
      '<form id="forgotPhoneForm"><label class="field">Registered phone number<input type="tel" inputmode="tel" name="phone" id="forgotPhoneInput" autocomplete="off"></label><div id="forgotError" class="small" style="color:#991b1b"></div>' +
      '<div class="modal-actions"><button type="button" class="btn secondary" data-forgot-action="restart">Back</button><button class="btn" type="submit">Verify phone</button></div></form>');
    var i = document.getElementById("forgotPhoneInput"); if (i) i.focus();
  }
  function resetStep() {
    setModal('<h2>Phone verified</h2>' + OFFLINE_NOTICE + '<p class="muted">Set a new ' + (forgot.role === "admin" ? "Main Admin PIN (4–12 digits)" : "PIN (4–6 digits)") + '. You will be signed in right away.</p>' +
      '<form id="forgotResetForm"><label class="field">New PIN<input type="password" inputmode="numeric" name="pin" maxlength="12" autocomplete="off"></label><label class="field">Confirm new PIN<input type="password" inputmode="numeric" name="pin2" maxlength="12" autocomplete="off"></label><div id="forgotError" class="small" style="color:#991b1b"></div>' +
      '<div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button class="btn" type="submit">Save new PIN and sign in</button></div></form>');
  }
  function handleForgotAction(a) {
    if (a === "open") openForgot();
    else if (a === "restart") openForgot();
    else if (a === "back") { if (window.AcademyUI && window.AcademyUI.openPinModal) window.AcademyUI.openPinModal(); }
  }
  function handleForgotSubmit(f) {
    var fd = new FormData(f);
    if (f.id === "forgotRoleForm") {
      forgot.role = String(fd.get("forgotRole") || "staff") === "admin" ? "admin" : "staff";
      forgot.id = forgot.role === "staff" ? String(fd.get("staffId") || "") : "";
      if (forgot.role === "staff" && !staffById(forgot.id)) return;
      phoneStep();
      return;
    }
    var err = document.getElementById("forgotError");
    if (f.id === "forgotPhoneForm") {
      ensureStaffPins();
      var entered = normPhone(fd.get("phone"));
      var v = creds();
      var stored = forgot.role === "admin" ? String(v.adminRecoveryPhone || "") : recoveryPhoneFor(forgot.id);
      var storedN = normPhone(stored);
      if (!storedN) { if (err) err.textContent = "No recovery phone number is on file for this account yet. Ask a Supervisor to add a recovery phone number in Staff PINs & Credentials."; return; }
      if (entered.length !== 10 || entered !== storedN) { if (err) err.textContent = "That phone number does not match the recovery phone number on file."; return; }
      forgot.verified = true;
      resetStep();
      return;
    }
    if (f.id === "forgotResetForm") {
      if (!forgot.verified) return;
      var p1 = String(fd.get("pin") || "").trim(), p2 = String(fd.get("pin2") || "").trim();
      var msg = "";
      if (forgot.role === "admin") {
        if (!/^\d{4,12}$/.test(p1)) msg = "PIN must be 4–12 digits.";
        else if (staffIdForPin(p1)) msg = "That PIN is already assigned to a staff member. Choose a different PIN.";
      } else msg = validateStaffPin(p1, forgot.id);
      if (!msg && p1 !== p2) msg = "PINs do not match.";
      if (msg) { if (err) err.textContent = msg; return; }
      var role = forgot.role, id = forgot.id;
      if (role === "admin") C.setPin(academyObj(), p1);
      else creds().staffPins[id] = p1;
      persist();
      forgot = { role: "", id: "", verified: false };
      if (window.AcademyUI && window.AcademyUI.completePinSignIn) window.AcademyUI.completePinSignIn(role === "admin" ? "" : id, "New PIN saved. ");
    }
  }

  function afterRenderCredentials() {
    try { ensureStaffPins(); mountCredentials(); } catch (e) { if (window.console) console.warn("credentials", e); }
  }

  window.StaffAccess = { canAdminTab: canAdminTab, actingName: actingName, actingStaffId: actingStaffId, setActing: setActing, refresh: refresh, directory: directory, routeKey: routeKey, canVerifyWeeklySchedule: canVerifyWeeklySchedule, isMsCouch: isMsCouch, weeklyVerifierLabel: weeklyVerifierLabel, ensureStaffPins: ensureStaffPins, identifyPin: identifyPin, startInstructorSession: startInstructorSession, startSupervisorSession: startSupervisorSession, clearSessions: clearSessions, isInstructorPinSession: isInstructorPinSession, isSupervisorSession: isSupervisorSession, pinTakenByStaff: function (pin) { ensureStaffPins(); return !!staffIdForPin(pin); }, staffPinTaken: function (pin) { ensureStaffPins(); var v = creds(); return liveDirectory().some(function (d) { return d && String(v.staffPins[d.id] || "") === String(pin); }); } };
})();
