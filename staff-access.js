/* Fairfax County Criminal Justice Academy Prep — Staff Tab Access permissions (web PWA). */
(function () {
  "use strict";
  var C = window.AcademyCore;
  if (!C || !C.TAB_ACCESS_AREAS) return;
  var AREAS = C.TAB_ACCESS_AREAS;
  var ACTING_KEY = "fccja-acting-as";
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
  function actingId() { try { return sessionStorage.getItem(ACTING_KEY) || FULL; } catch (e) { return FULL; } }
  function actingStaff() {
    var id = actingId();
    if (!id) return null;
    var s = directory().filter(function (d) { return d.id === id; })[0];
    return s || null;
  }
  function setActing(id) {
    try { if (id) sessionStorage.setItem(ACTING_KEY, id); else sessionStorage.removeItem(ACTING_KEY); } catch (e) {}
  }
  function actingAccess() {
    if (!actingId()) return C.TAB_ACCESS_KEYS.slice();
    var s = actingStaff();
    if (!s) { setActing(FULL); return C.TAB_ACCESS_KEYS.slice(); }
    return C.normalizeTabAccess(s.tabAccess) || [];
  }
  function actingName() { var s = actingStaff(); return s ? s.name : "Full Admin (All Tabs)"; }
  function isFullActing() { return !actingId() || C.isFullTabAccess(actingAccess()); }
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
    var html = '<div class="admin-acting-inner"><b>Admin Mode</b>' + actingSelectHtml("actingAsBanner") +
      '<span class="acting-summary muted small">Tab access: ' + esc(accessSummary()) + '</span><a class="small" href="#/directory">Manage staff tab access</a></div>';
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
    var card = '<div class="card staff-access-card" id="staffAccessCard"><h3>Staff Tab Access</h3>' +
      '<p class="muted small">Assign which tabs each staff member can manage (Session Recruits, Schedule &amp; Holidays, Exams &amp; Attempts, Course Locks, Control Tactics, Field Sheets &amp; MSR, Tele-Course, Athletic Trainer, Directory, Monthly Updates). Use <b>Acting as</b> to operate or test as a staff member.</p>' +
      '<p class="muted small" id="responsibleInstructorNote"><b>Default page ownership:</b> Ms. Couch edits Scheduling. Ms. August edits Athletic Trainer. MPO Bork and MPO Mulhorn edit Control Tactics. Full Admin can edit every page and can change any staff member\'s permissions here.</p>' +
      actingSelectHtml("actingAsPanel") +
      '<div class="btn-row" style="margin-top:10px"><a class="btn small" href="#/directory">Manage Staff Tab Access →</a></div></div>';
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
      decorateDirectory(); decorateAdminPanel(); enforce();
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
    if (action === "cmd-exit") setActing(FULL);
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
    if (!form || form.querySelector("#tabAccessFieldset")) return;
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

  window.StaffAccess = { canAdminTab: canAdminTab, actingName: actingName, actingStaffId: actingStaffId, setActing: setActing, refresh: refresh, directory: directory, routeKey: routeKey, canVerifyWeeklySchedule: canVerifyWeeklySchedule, isMsCouch: isMsCouch, weeklyVerifierLabel: weeklyVerifierLabel };
})();
