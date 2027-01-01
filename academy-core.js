/* Fairfax County Criminal Justice Academy — Academy Prep shared academy logic.
   Pure functions: holidays, schedule dating, conflict detection, session timelapse,
   lock model, and monthly offline update bundles. No DOM, no storage.
   Used by the PWA (window.AcademyCore) and the native app (academy-core.js + academy-core.d.ts). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.AcademyCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var DAY_MS = 86400000;
  var DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  var UPDATE_INTERVAL_DAYS = 30;
  var DUE_SOON_DAYS = 5;
  var BUNDLE_FORMAT = "fccja-academy-monthly-update";

  /* ---------------- Dates ---------------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()); }
  function parseISO(s) {
    if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
    var p = s.split("-").map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    return iso(d) === s ? d : null;
  }
  function addDays(s, n) { var d = parseISO(s); if (!d) return ""; return iso(new Date(d.getTime() + n * DAY_MS)); }
  function diffDays(a, b) { var x = parseISO(a), y = parseISO(b); if (!x || !y) return 0; return Math.round((y.getTime() - x.getTime()) / DAY_MS); }
  function dow(s) { var d = parseISO(s); return d ? d.getUTCDay() : -1; } // 0 Sun .. 6 Sat
  function dayName(s) { var d = dow(s); return d < 0 ? "" : DAYS[(d + 6) % 7]; }
  function isWeekend(s) { var d = dow(s); return d === 0 || d === 6; }
  function mondayOf(s) { var d = dow(s); if (d < 0) return s; return addDays(s, -((d + 6) % 7)); }
  function todayISO(now) { var d = now ? new Date(now) : new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function fmtDate(s) {
    var d = parseISO(s); if (!d) return s || "—";
    var m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return dayName(s).slice(0, 3) + ", " + m[d.getUTCMonth()] + " " + d.getUTCDate() + ", " + d.getUTCFullYear();
  }
  function nthWeekday(year, month, weekday, n) { // month 1-12, weekday 0 Sun
    var first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    var day = 1 + ((weekday - first + 7) % 7) + (n - 1) * 7;
    return iso(new Date(Date.UTC(year, month - 1, day)));
  }
  function lastWeekday(year, month, weekday) {
    var last = new Date(Date.UTC(year, month, 0));
    var back = (last.getUTCDay() - weekday + 7) % 7;
    return iso(new Date(last.getTime() - back * DAY_MS));
  }
  function observed(s) { var d = dow(s); if (d === 6) return addDays(s, -1); if (d === 0) return addDays(s, 1); return s; }

  /* ---------------- Holidays: Federal, Virginia, Fairfax County (2026-2028) ---------------- */
  function holidaysForYear(y) {
    var out = [];
    function add(date, name, scope, opts) {
      opts = opts || {};
      out.push({ date: date, name: name, scope: scope, halfDay: !!opts.halfDay, observedFor: opts.observedFor || "" });
    }
    function fixed(month, day, name, scope) {
      var d = iso(new Date(Date.UTC(y, month - 1, day)));
      add(d, name, scope);
      var o = observed(d);
      if (o !== d) add(o, name + " (observed)", scope, { observedFor: d });
    }
    fixed(1, 1, "New Year's Day", "Federal · Virginia · Fairfax County");
    add(nthWeekday(y, 1, 1, 3), "Martin Luther King Jr. Day", "Federal · Virginia · Fairfax County");
    add(nthWeekday(y, 2, 1, 3), "George Washington Day (Presidents' Day)", "Federal · Virginia · Fairfax County");
    add(lastWeekday(y, 5, 1), "Memorial Day", "Federal · Virginia · Fairfax County");
    fixed(6, 19, "Juneteenth National Independence Day", "Federal · Virginia · Fairfax County");
    fixed(7, 4, "Independence Day", "Federal · Virginia · Fairfax County");
    add(nthWeekday(y, 9, 1, 1), "Labor Day", "Federal · Virginia · Fairfax County");
    add(nthWeekday(y, 10, 1, 2), "Columbus Day & Yorktown Victory Day (Indigenous Peoples' Day)", "Federal · Virginia · Fairfax County");
    var election = addDays(nthWeekday(y, 11, 1, 1), 1);
    add(election, "Election Day", "Virginia · Fairfax County");
    fixed(11, 11, "Veterans Day", "Federal · Virginia · Fairfax County");
    var thanks = nthWeekday(y, 11, 4, 4);
    add(thanks, "Thanksgiving Day", "Federal · Virginia · Fairfax County");
    add(addDays(thanks, 1), "Day After Thanksgiving", "Virginia · Fairfax County");
    var xeve = iso(new Date(Date.UTC(y, 11, 24)));
    if (!isWeekend(xeve)) add(xeve, "Christmas Eve (half-day closure)", "Virginia · Fairfax County", { halfDay: true });
    fixed(12, 25, "Christmas Day", "Federal · Virginia · Fairfax County");
    return out;
  }
  function builtinHolidays() {
    var all = [];
    [2026, 2027, 2028].forEach(function (y) { all = all.concat(holidaysForYear(y)); });
    return all;
  }
  function allClosures(academy) {
    var list = builtinHolidays().map(function (h) { return { date: h.date, name: h.name, scope: h.scope, halfDay: h.halfDay, custom: false }; });
    ((academy && academy.customClosures) || []).forEach(function (c) {
      list.push({ date: c.date, name: c.name, scope: "Custom academy closure", halfDay: !!c.halfDay, custom: true, id: c.id });
    });
    return list.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }
  function closureOn(date, academy) {
    var list = allClosures(academy);
    for (var i = 0; i < list.length; i++) if (list[i].date === date && !list[i].halfDay) return list[i];
    return null;
  }
  function halfDayOn(date, academy) {
    var list = allClosures(academy);
    for (var i = 0; i < list.length; i++) if (list[i].date === date && list[i].halfDay) return list[i];
    return null;
  }
  function isBusinessDay(date, academy) { return !isWeekend(date) && !closureOn(date, academy); }
  function nextBusinessDay(date, academy) { var d = addDays(date, 1); var guard = 0; while (!isBusinessDay(d, academy) && guard++ < 60) d = addDays(d, 1); return d; }
  function prevBusinessDay(date, academy) { var d = addDays(date, -1); var guard = 0; while (!isBusinessDay(d, academy) && guard++ < 60) d = addDays(d, -1); return d; }

  /* ---------------- Defaults ---------------- */
  function defaultAcademy(now) {
    var today = todayISO(now);
    return {
      version: 1,
      pin: "",
      locks: {},
      session: {
        name: "Fairfax County Criminal Justice Academy — Session 93",
        startDate: "2026-08-03",
        weeks: 30,
        deputySchoolWeeks: 4,
        jointSchoolWeeks: 26,
        sessionModel: 2,
        endDate: "2027-03-04",
        dailyHours: 8,
        requiredHours: 240,
        retakeBufferHours: 8
      },
      customClosures: [],
      assessments: seedAssessments(),
      retakeRules: {
        written: { cooldownDays: 3, attempt2WindowDays: 7, attempt3WindowDays: 7, passThreshold: 80, remediation: "Mandatory remediation with the assigned instructor before each retake." },
        practical: { cooldownDays: 2, attempt2WindowDays: 7, attempt3WindowDays: 10, passThreshold: 80, remediation: "Skills remediation block with the practical instructor before each retake; 3rd attempt is reviewed by the remediation board." }
      },
      checklistDone: {},
      update: {
        lastUpdateAt: today,
        bundleVersion: "2026.12.0",
        policyRevision: "PR-1",
        history: [],
        policyNotes: "Initial Fairfax County Criminal Justice Academy release. All 35 units and the handbook are unlocked."
      },
      simulateOverdue: false
    };
  }
  function seedAssessments() {
    function a(id, kind, title, week, day, start, end, location, checklistId, unitId) {
      return { id: id, kind: kind, title: title, week: week, day: day, date: "", start: start, end: end, location: location, passThreshold: 80, checklistId: checklistId || "", unitId: unitId || "", published: true,
        attempts: { 1: blankAttempt(), 2: blankAttempt(), 3: blankAttempt() } };
    }
    return [
      practicalOnDate(a("as-w1", "written", "Written quiz: foundations", 22, "Thursday", "16:00", "18:00", "Classroom A", "", "civil-criminal"), "2026-12-31"),
      practicalOnDate(a("as-p0", "practical", "Practical: Traffic Direction & Foot Pursuit", 22, "Wednesday", "16:00", "18:00", "Scenario village", "pc-traffic-foot", "traffic-essentials"), "2026-12-30"),
      a("as-w2", "written", "Written exam: search and seizure", 23, "Friday", "13:00", "15:00", "Classroom A", "", "search-warrants"),
      a("as-p1", "practical", "Practical: field contacts and Terry stops", 23, "Monday", "09:00", "12:00", "Scenario village", "pc-patrol", "terry-stops"),
      a("as-p2", "practical", "Practical: defensive tactics", 24, "Wednesday", "09:00", "12:00", "Mat room", "pc-dt", "use-of-force"),
      a("as-p3", "practical", "Practical: report writing exercise", 24, "Thursday", "13:00", "16:00", "Classroom B", "pc-report", "report-writing"),
      a("as-p4", "practical", "Practical: firearms range", 26, "Thursday", "08:00", "16:00", "Firearms range", "pc-firearms", "firearms"),
      a("as-w7", "written", "Comprehensive written examination", 28, "Thursday", "08:30", "11:30", "Classroom A", "", "exam-prep-strategy"),
      a("as-p7", "practical", "Practical skills evaluation", 28, "Wednesday", "08:00", "16:00", "Scenario village", "pc-jail", "")
    ];
  }
  function practicalOnDate(x, date) { x.date = date; return x; }
  function legacySampleSession(s) {
    if (!s || typeof s !== "object" || Number(s.sessionModel) >= 2) return false;
    return (s.startDate === "2026-12-28" && Number(s.weeks) === 10 && s.endDate === "2027-03-04") ||
      (s.startDate === "2027-01-04" && Number(s.weeks) === 7 && !s.endDate);
  }
  function phaseWeeks(value, fallback) {
    var n = Number(value);
    return Number.isInteger(n) && n >= 0 && n <= 60 ? n : fallback;
  }
  function reanchorItems(items, oldSession, newSession) {
    (items || []).forEach(function (it) {
      if (!it || typeof it !== "object") return;
      var date = itemDate(it, oldSession);
      var wd = weekDayForDate(date, newSession);
      if (wd.week >= 1) {
        it.week = wd.week;
        it.day = wd.day;
      }
    });
  }
  function legacyBase(s) {
    // The previous release moved the Jan 4, 2027 sample to Dec 28, 2026.
    return { startDate: "2026-12-28", weeks: 10, endDate: "2027-03-04" };
  }
  function upgradeSampleSession(out, raw) {
    var s = raw && raw.session;
    if (legacySampleSession(s)) {
      var legacy = legacyBase(s);
      out.session.startDate = "2026-08-03";
      out.session.weeks = 30;
      out.session.deputySchoolWeeks = 4;
      out.session.jointSchoolWeeks = 26;
      out.session.endDate = "2027-03-04";
      if (Array.isArray(raw.assessments)) reanchorItems(out.assessments, legacy, out.session);
      if (!s.name || s.name === "Fairfax County Criminal Justice Academy — Sample Session") {
        out.session.name = "Fairfax County Criminal Justice Academy — Session 93";
      }
    } else if (s && typeof s === "object" && (Number(s.sessionModel) || 0) < 2) {
      // Preserve a commander-customized session and its dates.
      if (s.name === "Fairfax County Criminal Justice Academy — Sample Session") {
        out.session.name = "Fairfax County Criminal Justice Academy — Session 93";
      }
    }
    // Friday, January 1, 2027 is New Year's Day (holiday off): move the default Week 22 Friday quiz to Thursday, Dec 31, 2026.
    if (Array.isArray(out.assessments)) out.assessments.forEach(function (x) {
      if (x && x.id === "as-w1" && Number(x.week) === 22 && x.day === "Friday" && !x.date) { x.day = "Thursday"; x.date = "2026-12-31"; x.start = "16:00"; x.end = "18:00"; }
    });
    if (Array.isArray(raw && raw.assessments) && !out.assessments.some(function (x) { return x.id === "as-p0"; })) {
      var seeded = raw.assessments.some(function (x) { return x && x.id === "as-w1"; });
      if (seeded) {
        var p0 = practicalOnDate(seedAssessments().filter(function (x) { return x.id === "as-p0"; })[0], "2026-12-30");
        var wd = weekDayForDate(p0.date, out.session);
        if (wd.week >= 1) { p0.week = wd.week; p0.day = wd.day; }
        out.assessments = [p0].concat(out.assessments);
      }
    }
    out.session.deputySchoolWeeks = phaseWeeks(out.session.deputySchoolWeeks, 4);
    out.session.jointSchoolWeeks = phaseWeeks(out.session.jointSchoolWeeks, 26);
    out.session.sessionModel = 2;
    return out;
  }
  function migrateStoredState(state) {
    if (!state || typeof state !== "object") return state;
    var raw = state.academy;
    var legacy = raw && legacySampleSession(raw.session);
    var missing = (!raw || !raw.session) && state.schedule && Array.isArray(state.schedule.items);
    if (legacy || missing) {
      var old = legacyBase(raw && raw.session);
      var current = defaultAcademy().session;
      if (state.schedule && Array.isArray(state.schedule.items)) {
        state.schedule = JSON.parse(JSON.stringify(state.schedule));
        reanchorItems(state.schedule.items, old, current);
      }
    }
    state.academy = normalizeAcademy(raw);
    return state;
  }
  function sessionPhases(s) {
    var deputy = phaseWeeks(s.deputySchoolWeeks, 4);
    var joint = phaseWeeks(s.jointSchoolWeeks, 26);
    var start = s.startDate;
    var deputyStart = start;
    var jointStart = addDays(mondayOf(start), deputy * 7);
    if (jointStart < start) jointStart = start;
    var deputyEnd = deputy === 0 ? "" : addDays(jointStart, -1);
    var jointEnd = sessionEnd(s);
    if (deputyEnd > jointEnd) deputyEnd = jointEnd;
    var summary = deputy === 4 && joint === 26
      ? "7-month session: 1 mo Deputy School (4 wks) + 6 mo Joint School — Deputies & Police Officers (26 wks)"
      : "Custom session: Deputy School (" + deputy + " wks) + Joint School — Deputies & Police Officers (" + joint + " wks)";
    return {
      summary: summary,
      totalWeeks: deputy + joint,
      deputyWeeks: deputy,
      jointWeeks: joint,
      deputyStart: deputyStart,
      deputyEnd: deputyEnd,
      jointStart: jointStart,
      jointEnd: jointEnd
    };
  }
  function sessionHolidays(items, academy) {
    var conflicts = detectConflicts(items, academy);
    var start = academy.session.startDate, end = sessionEnd(academy.session);
    return allClosures(academy).filter(function (h) { return h.date >= start && h.date <= end; }).map(function (h) {
      return {
        date: h.date, name: h.name, halfDay: !!h.halfDay,
        conflicts: conflicts.filter(function (c) { return c.date === h.date; }).length
      };
    });
  }
  function blankAttempt() { return { status: "pending", score: "", date: "", windowStart: "", windowEnd: "", notes: "" }; }
  /* ---------------- Instructor & Staff Directory ---------------- */
  var DIRECTORY_STAFF = [
    ["kim", "Deputy Chief Tonny Kim", "Commander, Criminal Justice Academy", "FCPD", ["tonny","tony"]],
    ["bowers", "Sgt. Bowers", "Academy Supervisor", "FCSO / Academy", []],
    ["vazquez", "MPO Juan Vazquez", "Academy Instructor", "Town of Vienna PD", ["juan"]],
    ["kushner", "MPO Kushner", "Academy Instructor · Traffic Code, VA Uniform Summons, Traffic Stops & Crash", "FCPD", []],
    ["granofsky", "MPO Granofsky", "Academy Instructor · Vehicle Search", "FCPD", []],
    ["cosmos", "MPO Cosmos", "Academy Instructor", "FCPD", []],
    ["lincoln", "MPO Lincoln", "Academy Instructor", "FCPD", []],
    ["henry", "MDS Henry", "Academy Instructor / Staff", "Fairfax County Sheriff's Office", []],
    ["arvelo", "MDS Arvelo", "Academy Instructor / Staff", "Fairfax County Sheriff's Office", []],
    ["waple", "MDS Waple", "Academy Instructor / Staff", "Fairfax County Sheriff's Office", []],
    ["depoto", "SPO Depoto", "Academy Instructor (Sworn Staff)", "Academy", []],
    ["mulhorn", "MPO Mulhorn", "Academy Instructor (Sworn Staff)", "Academy", []],
    ["bork", "MPO Bork", "Control Tactics Instructor", "Academy", []],
    ["skowronski", "MPO Skowronski", "Academy Instructor (Sworn Staff)", "Academy", []],
    ["lascola", "MPO Lascola", "Academy Instructor (Sworn Staff)", "Academy", []],
    ["foster", "2nd Lt. Jennifer Foster", "General Instructor · Stress Management & ABLE", "Fairfax County Sheriff's Office", ["jennifer","jen","jenny"]],
    ["couch", "Ms. Couch", "Academy Scheduling & Exams", "Civilian Staff", []],
    ["august", "Anna M. August, MS, LAT, ATC, CSCS", "Athletic Trainer & Director of Injury Care and Prevention", "Injury Care Clinic", ["anna"]]
  ];

  /* ---------------- Staff Tab Access Permissions ---------------- */
  var TAB_ACCESS_AREAS = [
    { key: "recruits", label: "Session Recruits", desc: "View the session roster; manage recruits, photos, resumes, groups, intake, and training progress" },
    { key: "schedule", label: "Schedule & Holidays", desc: "Edit schedule blocks, holidays, curriculum order, and print sheets" },
    { key: "exams", label: "Exams & Attempts", desc: "Schedule written and practical exams and 2nd & 3rd attempts" },
    { key: "locks", label: "Course Locks & Content", desc: "Lock or unlock units, modules, exams, and study materials" },
    { key: "controlTactics", label: "Control Tactics", desc: "Add, edit, reorder, or delete rules, directives, checklists, and forms" },
    { key: "sheets", label: "Field Sheets & MSR", desc: "Upload EPO, ECO, TDO, and MSR PDFs or images and add or edit custom sheet tabs" },
    { key: "teleCourse", label: "Tele-Course & Videos", desc: "Manage live tele-course links and class coverage videos" },
    { key: "athleticTrainer", label: "Athletic Trainer", desc: "Edit Injury Care Clinic hours and contact, stretching and recovery guides, and handouts" },
    { key: "directory", label: "Directory & Staff Access", desc: "Add, edit, or delete staff and manage staff tab access permissions" },
    { key: "updates", label: "Monthly Offline Updates", desc: "Export, import, or publish monthly offline update bundles and admin settings" },
    { key: "reminders", label: "Reminders & Equipment", desc: "Manage recruit reminders, training stages, and the equipment carry checklist" }
  ];
  var TAB_ACCESS_KEYS = TAB_ACCESS_AREAS.map(function (a) { return a.key; });
  var TAB_ACCESS_PRESETS = [
    { id: "full", label: "Full Admin", access: TAB_ACCESS_KEYS.slice() },
    { id: "instructor", label: "Instructor", access: ["schedule", "controlTactics", "sheets", "teleCourse"] },
    { id: "scheduling", label: "Scheduling & Exams", access: ["schedule", "exams", "locks", "sheets", "directory"] },
    { id: "athletic", label: "Athletic Trainer", access: ["athleticTrainer", "sheets"] },
    { id: "control", label: "Control Tactics", access: ["controlTactics"] },
    { id: "view", label: "View Only", access: [] }
  ];
  var STAFF_DEFAULT_PRESET = { kim: "full", bowers: "full", couch: "scheduling", august: "athletic", mulhorn: "control", bork: "control" };
  var RESPONSIBLE_PERMS_VERSION = 4;
  function tabAccessPreset(id) {
    var p = TAB_ACCESS_PRESETS.filter(function (x) { return x.id === id; })[0];
    return p ? p.access.slice() : [];
  }
  function normalizeTabAccess(list) {
    if (!Array.isArray(list)) return null;
    return TAB_ACCESS_KEYS.filter(function (k) { return list.indexOf(k) >= 0; });
  }
  function staffKeyOf(entry) {
    for (var i = 0; i < DIRECTORY_STAFF.length; i++) if (directoryMatches(entry, DIRECTORY_STAFF[i])) return DIRECTORY_STAFF[i][0];
    return "";
  }
  function defaultTabAccessFor(entry) {
    var key = staffKeyOf(entry);
    if (!key) return [];
    return tabAccessPreset(STAFF_DEFAULT_PRESET[key] || "instructor");
  }
  function migrateTabAccess(list, version) {
    var norm = normalizeTabAccess(list);
    if (!norm || version === 3) return norm;
    var baseFull = TAB_ACCESS_KEYS.filter(function (k) { return k !== "recruits" && k !== "reminders"; }).every(function (k) { return norm.indexOf(k) >= 0; });
    if (baseFull) {
      if (version !== 2 && norm.indexOf("recruits") < 0) norm.push("recruits");
      if (norm.indexOf("recruits") >= 0 && norm.indexOf("reminders") < 0) norm.push("reminders");
    }
    return normalizeTabAccess(norm);
  }
  function responsibleRoleOf(entry) {
    if (!entry) return "";
    if (entry.id === "dir-staff-couch") return "couch";
    if (entry.id === "dir-staff-august") return "august";
    if (entry.id === "dir-staff-mulhorn") return "mulhorn";
    if (entry.id === "dir-staff-bork") return "bork";
    var key = staffKeyOf(entry);
    if (key === "couch" || key === "august" || key === "mulhorn" || key === "bork") return key;
    return "";
  }
  function applyResponsibleInstructorAccess(entry) {
    var role = responsibleRoleOf(entry);
    if (!role) return;
    if (Number(entry.tabAccessVersion) >= RESPONSIBLE_PERMS_VERSION) return;
    var access = normalizeTabAccess(entry.tabAccess);
    if (!access) access = defaultTabAccessFor(entry);
    function add(k) { if (access.indexOf(k) < 0) access.push(k); }
    function drop(k) { access = access.filter(function (x) { return x !== k; }); }
    if (role === "couch") {
      add("schedule");
      add("exams");
      drop("athleticTrainer");
      drop("controlTactics");
    } else if (role === "august") {
      add("athleticTrainer");
      drop("schedule");
      drop("exams");
      drop("controlTactics");
    } else {
      add("controlTactics");
      drop("schedule");
      drop("exams");
      drop("athleticTrainer");
    }
    entry.tabAccess = normalizeTabAccess(access) || [];
    entry.tabAccessVersion = RESPONSIBLE_PERMS_VERSION;
  }
  function ensureBork(v) {
    if (!v || !Array.isArray(v.directory)) return;
    var already = v.directory.some(function (d) { return Number(d && d.tabAccessVersion) >= RESPONSIBLE_PERMS_VERSION; });
    var present = v.directory.some(function (d) {
      if (!d) return false;
      if (d.id === "dir-staff-bork") return true;
      return directoryTokens(d.name).indexOf("bork") >= 0;
    });
    if (present || already) return;
    var def = defaultDirectory().filter(function (d) { return d.id === "dir-staff-bork"; })[0];
    if (def) v.directory.push(def);
  }
  function backfillTabAccess(v) {
    if (!v || !Array.isArray(v.directory)) return v;
    ensureBork(v);
    v.directory.forEach(function (d) {
      if (!d || typeof d !== "object") return;
      if (d.id === "dir-staff-bork" && d.name === "Bork") d.name = "MPO Bork";
      var keptVersion = Number(d.tabAccessVersion) >= RESPONSIBLE_PERMS_VERSION ? RESPONSIBLE_PERMS_VERSION : 3;
      var norm = migrateTabAccess(d.tabAccess, d.tabAccessVersion);
      d.tabAccess = norm === null ? defaultTabAccessFor(d) : norm;
      d.tabAccessVersion = keptVersion;
      applyResponsibleInstructorAccess(d);
    });
    return v;
  }
  function tabAccessLabel(key) {
    var a = TAB_ACCESS_AREAS.filter(function (x) { return x.key === key; })[0];
    return a ? a.label : key;
  }
  function isFullTabAccess(list) {
    var n = normalizeTabAccess(list) || [];
    return n.length === TAB_ACCESS_KEYS.length;
  }
  function matchingPreset(list) {
    var n = (normalizeTabAccess(list) || []).join(",");
    var p = TAB_ACCESS_PRESETS.filter(function (x) { return x.access.join(",") === n; })[0];
    return p ? p.id : "custom";
  }
  function defaultDirectory() {
    return DIRECTORY_STAFF.map(function (s) {
      var responsible = s[0] === "couch" || s[0] === "august" || s[0] === "mulhorn" || s[0] === "bork";
      return { id: "dir-staff-" + s[0], name: s[1], rank: s[2], division: s[3], phone: "703-449-7200", email: "", office: s[0] === "august" ? "Injury Care Clinic, 14601 Lee Road, Chantilly, VA 20151" : "", custom: {}, example: false, tabAccessVersion: responsible ? RESPONSIBLE_PERMS_VERSION : 3, tabAccess: tabAccessPreset(STAFF_DEFAULT_PRESET[s[0]] || "instructor") };
    });
  }
  function directoryTokens(name) {
    var titles = { spo:1, senior:1, deputy:1, chief:1, sgt:1, sergeant:1, mpo:1, mds:1, master:1, deputyofficer:1, officer:1, detective:1, "2nd":1, second:1, lieutenant:1, lt:1, ms:1, mrs:1, mr:1, miss:1, instructor:1, athletic:1, trainer:1, m:1 };
    var base = String(name || "").normalize ? String(name || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "") : String(name || "");
    base = base.toLowerCase().replace(/,\s*(ms|lat|atc|cscs|tsac-f)\b.*$/g, "");
    return base.replace(/[^a-z0-9]+/g, " ").trim().split(/\s+/).filter(function (t) { return t && !titles[t]; });
  }
  function directoryMatches(entry, staff) {
    if (!entry) return false;
    if (entry.id === "dir-staff-" + staff[0]) return true;
    var t = directoryTokens(entry.name);
    if (t.indexOf(staff[0]) < 0) return false;
    if (typeof NEW_DIRECTORY_STAFF !== "undefined" && NEW_DIRECTORY_STAFF.indexOf(staff[0]) >= 0) return true;
    return t.every(function (x) { return x === staff[0] || staff[4].indexOf(x) >= 0 || x === "fcpd" || x === "fcso" || x === "academy"; });
  }
  var NEW_DIRECTORY_STAFF = ["depoto", "mulhorn", "skowronski", "lascola"];
  function migrateDirectory(v) {
    if (!v || typeof v !== "object") v = {};
    if (v.directoryStaffVersion === 2 && Array.isArray(v.directory)) return backfillTabAccess(v);
    var defs = defaultDirectory();
    var oldExamples = {
      "dir-ex-1": "Example — Academy Commander",
      "dir-ex-2": "Example — Class Supervisor",
      "dir-ex-3": "Example — Lead Instructor"
    };
    var list = Array.isArray(v.directory) ? JSON.parse(JSON.stringify(v.directory)).filter(function (d) { return d && d.name; }) : [];
    list = list.filter(function (d) {
      if (!d.example || oldExamples[d.id] !== d.name) return true;
      var changed = (d.rank && d.rank !== "Rank / Title (edit)") || d.phone || d.email || d.office ||
        Object.keys(d.custom || {}).some(function (k) { return !!d.custom[k]; });
      return !!changed;
    });
    defs.forEach(function (def, i) {
      var staff = DIRECTORY_STAFF[i];
      if (v.directoryStaffVersion === 1 && Array.isArray(v.directory)) {
        // Preserve all previous Admin edits and deletions; add only the newly confirmed staff.
        if (NEW_DIRECTORY_STAFF.indexOf(staff[0]) < 0) return;
        var present = list.some(function (d) { return d.id === def.id || directoryTokens(d.name).indexOf(staff[0]) >= 0; });
        if (!present) list.push(def);
        return;
      }
      var indices = [];
      list.forEach(function (d, n) { if (directoryMatches(d, DIRECTORY_STAFF[i])) indices.push(n); });
      if (!indices.length) { list.push(def); return; }
      var first = list[indices[0]];
      // Keep saved contact details and custom fields; fill only missing professional details.
      ["rank","division","office"].forEach(function (k) { if (!first[k]) first[k] = def[k]; });
      if (!first.phone) first.phone = def.phone;
      for (var j = indices.length - 1; j > 0; j--) {
        var other = list[indices[j]];
        var conflict = false;
        ["phone","email","office"].forEach(function (k) {
          if (first[k] && other[k] && first[k] !== other[k]) conflict = true;
        });
        Object.keys(other.custom || {}).forEach(function (k) {
          if (first.custom && first.custom[k] && other.custom[k] && first.custom[k] !== other.custom[k]) conflict = true;
        });
        if (conflict) {
          // Preserve conflicting saved details in a separate custom field rather than losing information.
          first.custom = first.custom || {};
          ["phone","email","office"].forEach(function (k) {
            if (other[k] && other[k] !== first[k]) first.custom["additional-" + k + "-" + j] = String(other[k]).slice(0, 200);
          });
        }
        ["phone","email","office"].forEach(function (k) { if (!first[k] && other[k]) first[k] = other[k]; });
        if (!first.notes && other.notes) first.notes = other.notes;
        first.custom = Object.assign({}, other.custom || {}, first.custom || {});
        if (conflict) {
          ["phone","email","office"].forEach(function (k) {
            if (other[k] && other[k] !== first[k]) first.custom["additional-" + k + "-" + j] = String(other[k]).slice(0, 200);
          });
        }
        list.splice(indices[j], 1);
      }
    });
    v.directory = list;
    backfillTabAccess(v);
    v.directoryStaffVersion = 2;
    if (!Array.isArray(v.directoryFields)) v.directoryFields = [];
    list.forEach(function (d) {
      Object.keys(d.custom || {}).forEach(function (k) {
        if (k.indexOf("additional-") === 0 && !v.directoryFields.some(function (f) { return f.id === k; })) {
          var kind = k.split("-")[1];
          v.directoryFields.push({ id: k, label: "Additional " + (kind === "office" ? "Office / Room" : kind.charAt(0).toUpperCase() + kind.slice(1)) });
        }
      });
    });
    return v;
  }

  function normalizeAcademy(raw, now) {
    var d = defaultAcademy(now);
    if (!raw || typeof raw !== "object") { d.routine = defaultRoutine(); return d; }
    var out = d;
    if (typeof raw.pin === "string" && raw.pin) out.pin = raw.pin;
    if (raw.locks && typeof raw.locks === "object") out.locks = raw.locks;
    if (raw.session && typeof raw.session === "object") Object.keys(d.session).forEach(function (k) { if (raw.session[k] !== undefined) out.session[k] = raw.session[k]; });
    if (Array.isArray(raw.customClosures)) out.customClosures = raw.customClosures;
    if (Array.isArray(raw.assessments)) out.assessments = raw.assessments.map(normalizeAssessment);
    if (raw.retakeRules && typeof raw.retakeRules === "object") ["written", "practical"].forEach(function (k) { if (raw.retakeRules[k]) Object.keys(d.retakeRules[k]).forEach(function (f) { if (raw.retakeRules[k][f] !== undefined) out.retakeRules[k][f] = raw.retakeRules[k][f]; }); });
    if (raw.checklistDone && typeof raw.checklistDone === "object") out.checklistDone = raw.checklistDone;
    if (raw.update && typeof raw.update === "object") Object.keys(d.update).forEach(function (k) { if (raw.update[k] !== undefined) out.update[k] = raw.update[k]; });
    out.simulateOverdue = !!raw.simulateOverdue;
    if (raw.v4 && typeof raw.v4 === "object") out.v4 = migrateDirectory(JSON.parse(JSON.stringify(raw.v4)));
    out.routine = normalizeRoutine(raw.routine);
    return upgradeSampleSession(out, raw);
  }
  function normalizeAssessment(x) {
    x = x || {};
    var at = x.attempts || {};
    function att(n) { var b = blankAttempt(); var s = at[n] || at[String(n)] || {}; Object.keys(b).forEach(function (k) { if (s[k] !== undefined) b[k] = s[k]; }); return b; }
    return {
      id: String(x.id || "as-" + Math.random().toString(36).slice(2, 8)),
      kind: x.kind === "practical" ? "practical" : "written",
      title: String(x.title || "Assessment"),
      week: Math.max(1, parseInt(x.week, 10) || 1),
      day: DAYS.indexOf(x.day) >= 0 ? x.day : "Monday",
      date: typeof x.date === "string" ? x.date : "",
      start: String(x.start || ""), end: String(x.end || ""),
      location: String(x.location || ""),
      passThreshold: Number(x.passThreshold) || 80,
      checklistId: String(x.checklistId || ""),
      unitId: String(x.unitId || ""),
      published: x.published !== false,
      attempts: { 1: att(1), 2: att(2), 3: att(3) },
      done: typeof x.done === "boolean" ? x.done : undefined,
      category: typeof x.category === "string" ? x.category : "",
      order: (Number(x.order) > 0 ? Number(x.order) : undefined),
      customOrder: (Number(x.customOrder) > 0 ? Number(x.customOrder) : (Number(x.order) > 0 ? Number(x.order) : undefined)),
      notes: typeof x.notes === "string" ? x.notes : ""
    };
  }

  /* ---------------- Schedule dating ---------------- */
  function itemDate(item, session) {
    if (item && parseISO(item.date)) return item.date;
    var start = session && parseISO(session.startDate) ? session.startDate : "2026-08-03";
    var monday = mondayOf(start);
    var di = DAYS.indexOf(item && item.day); if (di < 0) di = 0;
    var week = Math.max(1, parseInt(item && item.week, 10) || 1);
    return addDays(monday, (week - 1) * 7 + di);
  }
  function calendarDateLabel(date, withYear) {
    var d = parseISO(date); if (!d) return date || "";
    var m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return m[d.getUTCMonth()] + " " + d.getUTCDate() + (withYear ? ", " + d.getUTCFullYear() : "");
  }
  /* Calendar range for a schedule week. Use the unfiltered schedule so filters do not change it. */
  function scheduleWeekRange(week, items, session) {
    session = session || {};
    var w = Math.max(1, parseInt(week, 10) || 1);
    var start = itemDate({ week: w, day: "Monday" }, session);
    var end = itemDate({ week: w, day: "Friday" }, session);
    // A week whose items carry explicit calendar dates (for example the academy's Week 17, Dec 14-18, 2026)
    // is dated from those dates when they fall outside the week computed from the session start.
    var explicit = (items || []).filter(function (it) { return it && Number(it.week) === w && parseISO(it.date) && DAYS.indexOf(it.day) >= 0 && DAYS.indexOf(it.day) <= 4; });
    if (explicit.length && !explicit.some(function (it) { var m = mondayOf(it.date); return m === start; })) {
      var anchor = explicit[0];
      var mon = addDays(anchor.date, -DAYS.indexOf(anchor.day));
      start = mon; end = addDays(mon, 4);
    }
    (items || []).forEach(function (it) {
      if (Number(it.week) !== w || DAYS.indexOf(it.day) < 0) return;
      var d = itemDate({ week: w, day: it.day }, session);
      if (d > end && (it.day === "Saturday" || it.day === "Sunday")) end = d;
      if (parseISO(it.date) && isWeekend(it.date)) {
        var monday = mondayOf(start);
        if (it.date >= monday && it.date <= addDays(monday, 6) && it.date > end) end = it.date;
      }
    });
    var first = parseISO(session.startDate) ? session.startDate : "2026-08-03";
    var last = sessionEnd(session);
    var weekStart = start, weekEnd = addDays(start, 6);
    if (first > start && first <= weekEnd && first <= end) start = first;
    if (last >= start && last <= weekEnd && last < end) end = last;

    var sameYear = start.slice(0, 4) === end.slice(0, 4);
    var sameMonth = start.slice(0, 7) === end.slice(0, 7);
    var full, short;
    if (start === end) {
      full = calendarDateLabel(start, true);
      short = calendarDateLabel(start, false);
    } else {
      full = calendarDateLabel(start, !sameYear) + " – " + calendarDateLabel(end, true);
      short = calendarDateLabel(start, false) + "–" + (sameMonth ? String(parseISO(end).getUTCDate()) : calendarDateLabel(end, false));
    }
    return { start: start, end: end, full: full, short: short };
  }
  /* A day whose items share one date shows that date; mixed overrides retain the week's calendar day. */
  function scheduleDayDate(item, items, session) {
    var base = itemDate({ week: item.week, day: item.day }, session);
    if (!(item && parseISO(item.date)) && DAYS.indexOf(item && item.day) >= 0) {
      var wr = scheduleWeekRange(item.week, items, session);
      var shifted = addDays(mondayOf(wr.start), DAYS.indexOf(item.day));
      if (shifted !== base && !(items || []).some(function (it) { return it && String(it.week) === String(item.week) && it.day === item.day && parseISO(it.date); })) base = shifted;
    }
    var found = "";
    var list = items || [item];
    for (var n = 0; n < list.length; n++) {
      var it = list[n];
      if (String(it.week) !== String(item.week) || it.day !== item.day) continue;
      var d = itemDate(it, session);
      if (found && found !== d) return base;
      found = d;
    }
    return found || base;
  }

  function weekDayForDate(date, session) {
    var monday = mondayOf(session && session.startDate ? session.startDate : "2026-08-03");
    var diff = diffDays(monday, date);
    return { week: Math.floor(diff / 7) + 1, day: dayName(date) };
  }
  function hoursOf(item, dailyHours) {
    var s = /^(\d{1,2}):(\d{2})$/.exec(item.start || ""), e = /^(\d{1,2}):(\d{2})$/.exec(item.end || "");
    if (!s || !e) return 0;
    var mins = (Number(e[1]) * 60 + Number(e[2])) - (Number(s[1]) * 60 + Number(s[2]));
    return mins > 0 ? mins / 60 : 0;
  }

  /* ---------------- Session window / timelapse ---------------- */
  function sessionEnd(session) {
    if (parseISO(session.endDate)) return session.endDate;
    var weeks = Math.max(1, Number(session.weeks) || 7);
    return addDays(mondayOf(session.startDate), weeks * 7 - 3); // Friday of the final week
  }
  function businessDaysBetween(start, end, academy) {
    var n = 0, d = start, guard = 0;
    while (d <= end && guard++ < 1000) { if (isBusinessDay(d, academy)) n++; else if (!isWeekend(d) && halfDayOn(d, academy)) n += 0.5; d = addDays(d, 1); }
    return n;
  }
  function timelapse(scheduleItems, academy) {
    var s = academy.session;
    var end = sessionEnd(s);
    var start = s.startDate;
    var daily = Number(s.dailyHours) || 8;
    var scheduled = 0, examHours = 0, practicalHours = 0, lastDate = "", firstDate = "";
    (scheduleItems || []).forEach(function (it) {
      var h = hoursOf(it);
      scheduled += h;
      if (it.type === "exam") examHours += h;
      if (it.type === "practical") practicalHours += h;
      var d = itemDate(it, s);
      if (!lastDate || d > lastDate) lastDate = d;
      if (!firstDate || d < firstDate) firstDate = d;
    });
    var retakeHours = 0;
    (academy.assessments || []).forEach(function (a) {
      [2, 3].forEach(function (n) {
        var at = a.attempts[n];
        if (at && (at.date || at.windowStart)) retakeHours += a.kind === "practical" ? 3 : 2;
      });
    });
    var buffer = Number(s.retakeBufferHours) || 0;
    var totalNeeded = scheduled + Math.max(buffer, retakeHours);
    var bizDays = businessDaysBetween(start, end, academy);
    var capacity = bizDays * daily;
    var required = Number(s.requiredHours) || 0;
    var overflowDays = lastDate && lastDate > end ? diffDays(end, lastDate) : 0;
    var beforeStart = firstDate && firstDate < start ? diffDays(firstDate, start) : 0;
    var spanDays = diffDays(start, end) + 1;
    return {
      start: start, end: end, spanDays: spanDays, weeks: Math.round(spanDays / 7 * 10) / 10,
      businessDays: bizDays, dailyHours: daily, capacityHours: capacity,
      scheduledHours: Math.round(scheduled * 10) / 10, examHours: examHours, practicalHours: practicalHours,
      retakeHours: retakeHours, bufferHours: buffer, totalNeededHours: Math.round(totalNeeded * 10) / 10,
      requiredHours: required, lastDate: lastDate, firstDate: firstDate,
      overflowDays: overflowDays, beforeStartDays: beforeStart,
      hoursOverflow: totalNeeded > capacity,
      requiredShortfall: required > 0 && scheduled < required,
      utilization: capacity ? Math.round((totalNeeded / capacity) * 100) : 0,
      overflow: overflowDays > 0 || totalNeeded > capacity
    };
  }

  /* ---------------- Conflicts & suggestions ---------------- */
  function eventsFor(scheduleItems, academy) {
    var s = academy.session;
    var ev = [];
    (scheduleItems || []).forEach(function (it) {
      ev.push({ source: "schedule", id: it.id, title: it.title, type: it.type, date: itemDate(it, s), flexible: it.type === "reading" || /review/i.test(it.title || "") });
    });
    (academy.assessments || []).forEach(function (a) {
      ev.push({ source: "assessment", id: a.id, attempt: 1, title: a.title, type: a.kind, date: a.date && parseISO(a.date) ? a.date : itemDate(a, s) });
      [2, 3].forEach(function (n) {
        var at = a.attempts[n];
        if (at && parseISO(at.date)) ev.push({ source: "assessment", id: a.id, attempt: n, title: a.title + " — " + (n === 2 ? "2nd" : "3rd") + " attempt", type: a.kind, date: at.date });
        if (at && parseISO(at.windowEnd) && at.windowEnd > sessionEnd(s)) ev.push({ source: "window", id: a.id, attempt: n, title: a.title + " — " + (n === 2 ? "2nd" : "3rd") + " attempt window ends", type: a.kind, date: at.windowEnd, windowOnly: true });
      });
    });
    return ev;
  }
  function detectConflicts(scheduleItems, academy) {
    var s = academy.session;
    var end = sessionEnd(s);
    var out = [];
    eventsFor(scheduleItems, academy).forEach(function (ev) {
      var reasons = [];
      var hol = closureOn(ev.date, academy);
      if (hol) reasons.push((hol.custom ? "Academy closure: " : "Holiday: ") + hol.name);
      if (isWeekend(ev.date)) reasons.push("Weekend (" + dayName(ev.date) + ")");
      if (ev.date > end) reasons.push("After session end (" + fmtDate(end) + ")");
      if (ev.date < s.startDate) reasons.push("Before session start (" + fmtDate(s.startDate) + ")");
      var half = halfDayOn(ev.date, academy);
      if (!reasons.length && !half) return;
      var suggestions = [];
      if (hol || isWeekend(ev.date)) {
        var nb = nextBusinessDay(ev.date, academy);
        var pb = prevBusinessDay(ev.date, academy);
        suggestions.push({ id: "next", label: "Shift to next business day — " + fmtDate(nb), date: nb });
        if (pb >= s.startDate) suggestions.push({ id: "prev", label: "Shift to previous business day — " + fmtDate(pb), date: pb });
        if (ev.flexible) {
          var wk = addDays(mondayOf(ev.date), 7);
          var target = isBusinessDay(wk, academy) ? wk : nextBusinessDay(wk, academy);
          suggestions.push({ id: "review", label: "Move self-study / review block to " + fmtDate(target), date: target });
        }
      } else if (half) {
        reasons.push("Half-day closure: " + half.name + " — confirm the session ends by midday or shift");
        suggestions.push({ id: "next", label: "Shift to next business day — " + fmtDate(nextBusinessDay(ev.date, academy)), date: nextBusinessDay(ev.date, academy) });
      }
      if (ev.date > end || (suggestions.length && suggestions[0].date > end)) {
        var back = end;
        if (!isBusinessDay(back, academy)) back = prevBusinessDay(back, academy);
        suggestions.push({ id: "compress", label: "Compress into the session window — " + fmtDate(back), date: back });
      }
      if (ev.attempt && ev.attempt > 1) {
        suggestions.forEach(function (sg) { sg.label = sg.label.replace(/^Shift/, "Shift retake"); });
      }
      out.push({ key: ev.source + ":" + ev.id + ":" + (ev.attempt || 0), source: ev.source, id: ev.id, attempt: ev.attempt || 0, title: ev.title, type: ev.type, date: ev.date, reasons: reasons, warningOnly: !reasons.length && !!half, suggestions: suggestions });
    });
    return out;
  }
  function applyDate(scheduleObj, academy, conflict, newDate) {
    if (!parseISO(newDate)) return false;
    var wd = weekDayForDate(newDate, academy.session);
    if (conflict.source === "schedule") {
      var it = (scheduleObj.items || []).filter(function (i) { return i.id === conflict.id; })[0];
      if (!it) return false;
      it.date = newDate;
      if (wd.week >= 1) it.week = wd.week;
      it.day = wd.day;
      return true;
    }
    var a = academy.assessments.filter(function (x) { return x.id === conflict.id; })[0];
    if (!a) return false;
    if (conflict.source === "window") { a.attempts[conflict.attempt].windowEnd = newDate; return true; }
    if (conflict.attempt && conflict.attempt > 1) { a.attempts[conflict.attempt].date = newDate; return true; }
    a.date = newDate;
    if (wd.week >= 1) a.week = wd.week;
    a.day = wd.day;
    return true;
  }
  /* Auto-reflow: move holiday/weekend events to the next business day; pull anything past the end
     back into the window (latest free business day), and compact flexible review blocks earlier when hours exceed capacity. */
  function autoReflow(scheduleObj, academy) {
    var log = [];
    var end = sessionEnd(academy.session);
    for (var pass = 0; pass < 4; pass++) {
      var conflicts = detectConflicts(scheduleObj.items, academy).filter(function (c) { return c.suggestions.length && !c.warningOnly; });
      if (!conflicts.length) break;
      conflicts.forEach(function (c) {
        var pick = null;
        if (c.date > end) pick = c.suggestions.filter(function (s) { return s.id === "compress"; })[0];
        if (!pick) pick = c.suggestions.filter(function (s) { return s.id === "next" && s.date <= end; })[0];
        if (!pick) pick = c.suggestions.filter(function (s) { return s.date <= end && s.date >= academy.session.startDate; })[0];
        if (!pick) pick = c.suggestions[0];
        if (pick && applyDate(scheduleObj, academy, c, pick.date)) log.push(c.title + ": " + fmtDate(c.date) + " → " + fmtDate(pick.date));
      });
    }
    var t = timelapse(scheduleObj.items, academy);
    if (t.hoursOverflow) {
      // Compact flexible review blocks: shorten their scheduled duration by moving end time earlier (minimum 30 min).
      var excess = t.totalNeededHours - t.capacityHours;
      (scheduleObj.items || []).forEach(function (it) {
        if (excess <= 0) return;
        if (!(it.type === "reading" || /review/i.test(it.title || ""))) return;
        var h = hoursOf(it);
        if (h <= 0.5) return;
        var cut = Math.min(h - 0.5, excess);
        var e = /^(\d{1,2}):(\d{2})$/.exec(it.end);
        var mins = Number(e[1]) * 60 + Number(e[2]) - Math.round(cut * 60);
        it.end = pad(Math.floor(mins / 60)) + ":" + pad(mins % 60);
        excess -= cut;
        log.push("Compressed review block “" + it.title + "” by " + (Math.round(cut * 10) / 10) + " h");
      });
      if (excess > 0 && academy.session.retakeBufferHours > 0) {
        var rb = Math.min(academy.session.retakeBufferHours, excess);
        academy.session.retakeBufferHours = Math.round((academy.session.retakeBufferHours - rb) * 10) / 10;
        excess -= rb;
        log.push("Reduced retake buffer by " + (Math.round(rb * 10) / 10) + " h");
      }
    }
    return log;
  }

  /* ---------------- Locks ---------------- */
  var LOCK_LABEL = "Locked by Admin";
  function isCommander(role) { return role === "commander"; }
  function locked(academy, key) { return !!(academy && academy.locks && academy.locks[key]); }
  function unitLocked(academy, unitId, groups) {
    if (locked(academy, "unit:" + unitId)) return true;
    var g = (groups || []).filter(function (gr) { return gr.units.indexOf(unitId) >= 0; })[0];
    return !!(g && locked(academy, "module:" + g.id));
  }
  function setLock(academy, key, value) { if (value) academy.locks[key] = true; else delete academy.locks[key]; }
  function unitsForWeek(scheduleItems, week) {
    var ids = {};
    (scheduleItems || []).forEach(function (it) { if (Number(it.week) === Number(week) && it.unitId) ids[it.unitId] = true; });
    return Object.keys(ids);
  }

  /* ---------------- Monthly offline update ---------------- */
  function updateStatus(academy, now) {
    var last = academy.update.lastUpdateAt;
    var next = addDays(last, UPDATE_INTERVAL_DAYS);
    var today = todayISO(now);
    var elapsed = diffDays(last, today);
    var remaining = UPDATE_INTERVAL_DAYS - elapsed;
    if (academy.simulateOverdue) { remaining = -1; elapsed = UPDATE_INTERVAL_DAYS + 1; }
    var status = remaining < 0 ? "overdue" : remaining <= DUE_SOON_DAYS ? "due-soon" : "current";
    return { status: status, label: status === "overdue" ? "Overdue" : status === "due-soon" ? "Due Soon" : "Current", lastUpdateAt: last, nextRequiredUpdateAt: academy.simulateOverdue ? addDays(today, -1) : next, daysRemaining: remaining, daysElapsed: elapsed, bundleVersion: academy.update.bundleVersion, policyRevision: academy.update.policyRevision, simulated: !!academy.simulateOverdue };
  }

  /* SHA-256 (pure JS, UTF-8 input, hex output) */
  function sha256(ascii) {
    function rightRotate(value, amount) { return (value >>> amount) | (value << (32 - amount)); }
    var mathPow = Math.pow, maxWord = mathPow(2, 32), result = "", words = [], asciiBitLength;
    var hash = sha256.h = sha256.h || [], k = sha256.k = sha256.k || [], primeCounter = k.length;
    var isComposite = {};
    for (var candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (var i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    var s = unescape(encodeURIComponent(ascii));
    asciiBitLength = s.length * 8;
    s += "\x80";
    while ((s.length % 64) - 56) s += "\x00";
    for (i = 0; i < s.length; i++) {
      var j = s.charCodeAt(i);
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;
    for (j = 0; j < words.length;) {
      var w = words.slice(j, (j += 16));
      var oldHash = hash;
      hash = hash.slice(0, 8);
      for (i = 0; i < 64; i++) {
        var w15 = w[i - 15], w2 = w[i - 2];
        var a = hash[0], e = hash[4];
        var temp1 = hash[7] + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) + ((e & hash[5]) ^ (~e & hash[6])) + k[i] +
          (w[i] = i < 16 ? w[i] : (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
        var temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) { var b = (hash[i] >> (j * 8)) & 255; result += (b < 16 ? "0" : "") + b.toString(16); }
    return result;
  }
  function hmacSha256(key, msg) {
    function toBytes(str) { var s = unescape(encodeURIComponent(str)); var b = []; for (var i = 0; i < s.length; i++) b.push(s.charCodeAt(i)); return b; }
    // Work on latin1 strings so sha256's UTF-8 step is bypassed: use a raw variant.
    var kb = toBytes(key);
    if (kb.length > 64) kb = hexToBytes(sha256Bytes(kb));
    while (kb.length < 64) kb.push(0);
    var o = [], ip = [];
    for (var i = 0; i < 64; i++) { o.push(kb[i] ^ 0x5c); ip.push(kb[i] ^ 0x36); }
    var inner = hexToBytes(sha256Bytes(ip.concat(toBytes(msg))));
    return sha256Bytes(o.concat(inner));
  }
  function hexToBytes(h) { var b = []; for (var i = 0; i < h.length; i += 2) b.push(parseInt(h.substr(i, 2), 16)); return b; }
  function sha256Bytes(bytes) {
    var str = "";
    for (var i = 0; i < bytes.length; i++) str += String.fromCharCode(bytes[i]);
    // sha256 applies encodeURIComponent; map bytes back through latin1 by escaping
    return sha256(decodeURIComponent(escape(str).replace(/%([0-9A-F]{2})/g, function (m, h) { return "%" + h; })).split("").map(function (c) { return c; }).join("") === str ? latin1ToUtf8Safe(str) : str);
  }
  // sha256() UTF-8 encodes its input. For raw bytes, pre-decode latin1 into code points == byte values,
  // which encodeURIComponent then re-encodes identically only for < 0x80. So implement raw hashing by
  // converting each byte to a char and using a version that does not UTF-8 encode.
  function latin1ToUtf8Safe(str) { return str; }
  var _sha256utf8 = sha256;
  function sha256Raw(bytes) {
    // Convert raw bytes to a binary string and call a latin1-safe SHA-256.
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return sha256Latin1(bin);
  }
  function sha256Latin1(s) {
    // Same as sha256 but treats each char as one byte.
    function rightRotate(value, amount) { return (value >>> amount) | (value << (32 - amount)); }
    var mathPow = Math.pow, maxWord = mathPow(2, 32), result = "", words = [];
    var hash = [], k = [], primeCounter = 0, isComposite = {};
    for (var candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (var q = 0; q < 313; q += candidate) isComposite[q] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    var bitLen = s.length * 8;
    s += "\x80";
    while ((s.length % 64) - 56) s += "\x00";
    for (var i = 0; i < s.length; i++) words[i >> 2] |= s.charCodeAt(i) << (((3 - i) % 4) * 8);
    words[words.length] = (bitLen / maxWord) | 0;
    words[words.length] = bitLen;
    for (var j = 0; j < words.length;) {
      var w = words.slice(j, (j += 16));
      var oldHash = hash;
      hash = hash.slice(0, 8);
      for (i = 0; i < 64; i++) {
        var w15 = w[i - 15], w2 = w[i - 2];
        var a = hash[0], e = hash[4];
        var t1 = hash[7] + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) + ((e & hash[5]) ^ (~e & hash[6])) + k[i] +
          (w[i] = i < 16 ? (w[i] | 0) : (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
        var t2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(t1 + t2) | 0].concat(hash);
        hash[4] = (hash[4] + t1) | 0;
      }
      for (i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) { var b = (hash[i] >> (j * 8)) & 255; result += (b < 16 ? "0" : "") + b.toString(16); }
    return result;
  }
  sha256Bytes = sha256Raw;
  function hmac(key, msg) {
    function toBytes(str) { var s = unescape(encodeURIComponent(str)); var b = []; for (var i = 0; i < s.length; i++) b.push(s.charCodeAt(i)); return b; }
    var kb = toBytes(key);
    if (kb.length > 64) kb = hexToBytes(sha256Raw(kb));
    while (kb.length < 64) kb.push(0);
    var o = [], ip = [];
    for (var i = 0; i < 64; i++) { o.push(kb[i] ^ 0x5c); ip.push(kb[i] ^ 0x36); }
    var inner = hexToBytes(sha256Raw(ip.concat(toBytes(msg))));
    return sha256Raw(o.concat(inner));
  }
  function canonical(v) {
    if (v === null || typeof v !== "object") return JSON.stringify(v);
    if (Array.isArray(v)) return "[" + v.map(canonical).join(",") + "]";
    return "{" + Object.keys(v).sort().filter(function (k) { return v[k] !== undefined && k !== "signature"; }).map(function (k) { return JSON.stringify(k) + ":" + canonical(v[k]); }).join(",") + "}";
  }
  function pinIsSet(academy) { return !!(academy && typeof academy.pin === "string" && academy.pin); }
  function hashPin(pin) { return "sha256:" + sha256("fccja-commander-pin:" + String(pin)); }
  function setPin(academy, pin) { academy.pin = hashPin(pin); }
  function checkPin(academy, pin) {
    if (!pinIsSet(academy)) return false;
    var stored = String(academy.pin);
    if (stored.indexOf("sha256:") === 0) return stored === hashPin(pin);
    return stored === String(pin);
  }

  /* ---------------- Shared editable Control Tactics rules ---------------- */
  var CT_DEFAULT_RULES = [
  {
    "id": "ct-mat-1",
    "section": "mat",
    "title": "Sterile mat / zero-live-weapons triple-check",
    "body": "Before anyone steps on the mat, complete three checks: (1) instructor check of every recruit, (2) partner check confirmed aloud, and (3) self check plus instructor mat and bag sweep. Firearms, magazines, knives, OC, batons, TASERs, keys, and pens are removed and secured. Anyone who leaves the mat room is checked again before returning.",
    "citation": "",
    "custom": false,
    "edited": false
  },
  {
    "id": "ct-mat-2",
    "section": "mat",
    "title": "Tap-out & verbal STOP rule",
    "body": "Two taps on a partner or the mat, or a clear verbal \"STOP\", ends the drill immediately. Partners release at once and check on each other.",
    "citation": "",
    "custom": false,
    "edited": false
  },
  {
    "id": "ct-mat-3",
    "section": "mat",
    "title": "Mandatory protective gear",
    "body": "Wear the protective gear required by the instructor for the drill (for example mouthguard, groin protection, headgear, gloves, or training-weapon holsters). Gear is inspected before use.",
    "citation": "",
    "custom": false,
    "edited": false
  },
  {
    "id": "ct-mat-4",
    "section": "mat",
    "title": "Progressive resistance & partner safety",
    "body": "Resistance increases gradually as directed by the instructor. Control speed and power, protect your partner's head, neck, and joints, and match intensity to the drill.",
    "citation": "",
    "custom": false,
    "edited": false
  },
  {
    "id": "ct-mat-5",
    "section": "mat",
    "title": "Medical stop / injury reporting",
    "body": "Stop training immediately for injury, breathing difficulty, loss of consciousness, or medical distress. Notify the instructor, render aid, call for medical help when needed, and document the event on the Training Injury / Incident Documentation Checklist.",
    "citation": "",
    "custom": false,
    "edited": false
  },
  {
    "id": "ct-legal-1",
    "section": "legal",
    "title": "Graham v. Connor (1989)",
    "body": "Use of force is judged by objective reasonableness from the perspective of a reasonable officer on the scene, considering the severity of the crime, whether the person poses an immediate threat, and whether the person is actively resisting or attempting to flee.",
    "citation": "Graham v. Connor (1989)",
    "custom": false,
    "edited": false
  },
  {
    "id": "ct-legal-2",
    "section": "legal",
    "title": "Tennessee v. Garner (1985)",
    "body": "Deadly force to stop a fleeing suspect is not justified unless the officer has probable cause to believe the suspect poses a significant threat of death or serious physical injury to the officer or others.",
    "citation": "Tennessee v. Garner (1985)",
    "custom": false,
    "edited": false
  },
  {
    "id": "ct-legal-3",
    "section": "legal",
    "title": "Va. Code § 19.2-83.5 — deadly force & de-escalation",
    "body": "Sets standards for the use of deadly force by law-enforcement officers, including de-escalation and other measures when feasible, warnings when feasible, and limits on deadly force. Verify the current text on law.lis.virginia.gov.",
    "citation": "Va. Code § 19.2-83.5",
    "custom": false,
    "edited": false
  },
  {
    "id": "ct-legal-4",
    "section": "legal",
    "title": "Va. Code § 19.2-83.4 — neck restraint ban",
    "body": "Prohibits the use of neck restraints (chokeholds and carotid restraints) by law-enforcement officers except when deadly force is justified. Verify the current text.",
    "citation": "Va. Code § 19.2-83.4",
    "custom": false,
    "edited": false
  },
  {
    "id": "ct-legal-5",
    "section": "legal",
    "title": "Positional asphyxia / recovery position & duty to render aid",
    "body": "Avoid prolonged prone restraint. As soon as it is safe, move the person off the stomach, sit them upright or place them in the recovery position, monitor breathing, request medical help for any distress, and render aid.",
    "citation": "",
    "custom": false,
    "edited": false
  },
  {
    "id": "ct-legal-6",
    "section": "legal",
    "title": "Duty to intervene",
    "body": "Officers and recruits must intervene when they observe another officer using excessive or unauthorized force, when it is safe to do so, and report it as required by policy.",
    "citation": "",
    "custom": false,
    "edited": false
  },
  {
    "id": "ct-legal-7",
    "section": "legal",
    "title": "Force articulation",
    "body": "Document the facts known at the time: the person's actions, warnings and commands given, de-escalation attempted, the force used and why, injuries, and aid rendered.",
    "citation": "",
    "custom": false,
    "edited": false
  },
  {
    "id": "ct-directives-1",
    "section": "directives",
    "title": "Verbal warning when feasible",
    "body": "When feasible, the officer shall issue a clear verbal warning and give lawful commands before using force.",
    "citation": "Officer directive",
    "custom": false,
    "edited": false
  },
  {
    "id": "ct-directives-2",
    "section": "directives",
    "title": "De-escalation when feasible",
    "body": "When feasible, the officer shall use de-escalation, distance, and time to resolve the situation before using force.",
    "citation": "Va. Code § 19.2-83.5",
    "custom": false,
    "edited": false
  },
  {
    "id": "ct-directives-3",
    "section": "directives",
    "title": "Discontinue force and render aid",
    "body": "The officer shall discontinue force once the person is controlled and no longer poses a threat, check the person's condition, and request medical aid when needed.",
    "citation": "Officer safety & duty to render aid",
    "custom": false,
    "edited": false
  },
  {
    "id": "ct-practical-1",
    "section": "practical",
    "title": "Pre-scenario safety check",
    "body": "Confirm the mat is sterile, approved training equipment is being used, and all participants know the tap-out and verbal STOP signals.",
    "citation": "Practical evaluation",
    "custom": false,
    "edited": false
  },
  {
    "id": "ct-practical-2",
    "section": "practical",
    "title": "Professional presence and verbal commands",
    "body": "Maintain a safe position, issue clear and lawful commands, and attempt de-escalation when feasible.",
    "citation": "Practical evaluation",
    "custom": false,
    "edited": false
  },
  {
    "id": "ct-practical-3",
    "section": "practical",
    "title": "Handcuffing and double-lock",
    "body": "Apply handcuffs using the academy-approved technique, check fit and double-lock, and maintain control of the person.",
    "citation": "Practical evaluation",
    "custom": false,
    "edited": false
  },
  {
    "id": "ct-practical-4",
    "section": "practical",
    "title": "Control, recovery position, and debrief",
    "body": "Stop when the instructor calls the end, move the person into a safe recovery position when appropriate, and report any injury to the instructor.",
    "citation": "Practical evaluation",
    "custom": false,
    "edited": false
  }
];
  var CT_RULE_SECTIONS = [
    { id: "mat", title: "Mat Room & Safety Rules" },
    { id: "legal", title: "Virginia Legal & Use-of-Force Rules" },
    { id: "directives", title: "Use-of-Force & Officer Directives" },
    { id: "practical", title: "Practical Evaluation Checklists" }
  ];
  function ctCopy(v) { return JSON.parse(JSON.stringify(v)); }
  function ctValidSection(s) { return CT_RULE_SECTIONS.some(function (x) { return x.id === s; }); }
  function ctCleanRules(list) {
    var seen = {};
    return (Array.isArray(list) ? list : []).filter(function (r) { return r && typeof r === "object" && typeof r.title === "string"; }).map(function (r, i) {
      var id = String(r.id || "ctr-imported-" + (i + 1));
      while (Object.prototype.hasOwnProperty.call(seen, "__" + id)) id += "-1";
      seen["__" + id] = true;
      return {
        id: id,
        section: ctValidSection(r.section) ? r.section : "directives",
        title: String(r.title),
        body: String(r.body == null ? "" : r.body),
        citation: String(r.citation == null ? "" : r.citation),
        custom: !!r.custom,
        edited: !!r.edited
      };
    });
  }
  function ctRules(c) {
    c = c && typeof c === "object" ? c : {};
    var list;
    if (Array.isArray(c.ruleItems)) list = ctCleanRules(c.ruleItems);
    else list = ctCopy(CT_DEFAULT_RULES);
    // Migrate custom rules created by earlier versions without changing their content.
    if (Array.isArray(c.customRules) && c.customRules.length) {
      list = list.concat(c.customRules.filter(Boolean).map(function (r) {
        return { id: r.id, section: r.section, title: r.title || "Instructor rule", body: r.body || "", citation: r.citation || "", custom: true, edited: false };
      }));
    }
    return ctCleanRules(list);
  }
  function ctSnapshot(c) {
    c = c && typeof c === "object" ? c : {};
    var out = ctCopy(c);
    out.ruleItems = ctRules(c);
    out.customRules = [];
    if (!Array.isArray(out.customDocs)) out.customDocs = [];
    if (!out.formEdits || typeof out.formEdits !== "object") out.formEdits = {};
    if (!out.formDetails || typeof out.formDetails !== "object") out.formDetails = {};
    return out;
  }
  function ctCommitRules(c, list) {
    c.ruleItems = ctCleanRules(list);
    c.customRules = [];
  }
  function ctFormItems(c, id, defaultLines) {
    c = c || {};
    if (c.formDetails && Array.isArray(c.formDetails[id])) return ctCopy(c.formDetails[id]);
    var lines = c.formEdits && Array.isArray(c.formEdits[id]) ? c.formEdits[id] : defaultLines;
    return (lines || []).map(function (l) { return { title: String(l), body: "", citation: "" }; });
  }
  function ctFormLine(item) {
    return item.title + (item.body ? " — " + item.body : "") + (item.citation ? " (" + item.citation + ")" : "");
  }
  function ctSetFormItems(c, id, list) {
    if (!c.formDetails || typeof c.formDetails !== "object") c.formDetails = {};
    if (!c.formEdits || typeof c.formEdits !== "object") c.formEdits = {};
    c.formDetails[id] = list.map(function (x) { return { title: String(x.title || ""), body: String(x.body || ""), citation: String(x.citation || "") }; });
    c.formEdits[id] = c.formDetails[id].map(ctFormLine);
  }
  function ctReset(c) {
    ctCommitRules(c, ctCopy(CT_DEFAULT_RULES));
    c.formEdits = {};
    c.formDetails = {};
  }

  function buildBundle(academy, scheduleObj, opts, now) {
    opts = opts || {};
    var issued = todayISO(now);
    var payload = {
      format: BUNDLE_FORMAT,
      bundleVersion: opts.bundleVersion || nextVersion(academy.update.bundleVersion, issued),
      policyRevision: opts.policyRevision || academy.update.policyRevision,
      issuedAt: issued,
      expiresAt: addDays(issued, 45),
      issuer: "Fairfax County Criminal Justice Academy — Commander",
      changelog: opts.changelog && opts.changelog.length ? opts.changelog : ["Monthly curriculum, schedule, and policy refresh."],
      policyNotes: opts.policyNotes !== undefined ? opts.policyNotes : academy.update.policyNotes,
      schedule: scheduleObj ? JSON.parse(JSON.stringify(scheduleObj)) : null,
      locks: JSON.parse(JSON.stringify(academy.locks || {})),
      assessments: JSON.parse(JSON.stringify(academy.assessments || [])),
      session: JSON.parse(JSON.stringify(academy.session)),
      customClosures: JSON.parse(JSON.stringify(academy.customClosures || [])),
      retakeRules: JSON.parse(JSON.stringify(academy.retakeRules)),
      commanderData: academy.v4 ? JSON.parse(JSON.stringify(academy.v4)) : null
      ,routineMode: routineOf(academy).mode,
      offerBothRoutines: routineOf(academy).offerBothRoutines,
      customSchedule: scheduleObj ? JSON.parse(JSON.stringify(scheduleObj)) : null,
      customAssessments: JSON.parse(JSON.stringify(academy.assessments || []))
    };
    if (!payload.commanderData) payload.commanderData = {};
    payload.commanderData = migrateDirectory(payload.commanderData);
    payload.commanderData.controlTactics = ctSnapshot(payload.commanderData.controlTactics);
    payload.commanderData.sheetFiles = Array.isArray(payload.commanderData.sheetFiles) ? payload.commanderData.sheetFiles : [];
    if (typeof window !== "undefined" && window.EquipmentChecklist) {
      payload.commanderData.equipmentChecklist = window.EquipmentChecklist.normalize(payload.commanderData.equipmentChecklist);
    }
    payload.controlTacticsRules = ctCopy(payload.commanderData.controlTactics);
    delete payload.commanderData.__norm;
    payload.checksum = "sha256:" + sha256(canonical(payload));
    return payload;
  }
  function nextVersion(v, issued) {
    var parts = String(issued).split("-");
    var base = parts[0] + "." + parts[1];
    var m = /^(\d{4}\.\d{2})\.(\d+)$/.exec(v || "");
    if (m && m[1] === base) return base + "." + (Number(m[2]) + 1);
    return base + ".1";
  }
  function verifyBundle(obj, now) {
    if (!obj || typeof obj !== "object") return { ok: false, error: "The update is not a valid bundle." };
    if (obj.format !== BUNDLE_FORMAT) return { ok: false, error: "Not a Fairfax County Criminal Justice Academy monthly update bundle." };
    if (!obj.checksum) return { ok: false, error: "Bundle is missing its checksum." };
    var c2 = JSON.parse(JSON.stringify(obj));
    var checksum = c2.checksum;
    delete c2.checksum;
    if (checksum !== "sha256:" + sha256(canonical(c2))) return { ok: false, error: "Checksum mismatch — the bundle is corrupted." };
    if (obj.expiresAt && parseISO(obj.expiresAt) && todayISO(now) > obj.expiresAt) return { ok: false, error: "This bundle expired on " + fmtDate(obj.expiresAt) + ". Ask the Admin for the current monthly bundle." };
    return { ok: true };
  }
  function applyBundle(academy, scheduleObj, bundle, now) {
    var legacyBundle = !!(bundle.session && legacySampleSession(bundle.session));
    if (bundle.schedule && Array.isArray(bundle.schedule.items)) {
      scheduleObj.sessionName = bundle.schedule.sessionName || scheduleObj.sessionName;
      scheduleObj.note = bundle.schedule.note || scheduleObj.note;
      scheduleObj.items = bundle.schedule.items.map(function (raw) {
        var item = JSON.parse(JSON.stringify(raw || {}));
        var week = parseInt(item.week, 10);
        item.week = isNaN(week) || week < 1 ? 1 : week;
        return item;
      });
    }
    if (legacyBundle && bundle.schedule && Array.isArray(bundle.schedule.items)) reanchorItems(scheduleObj.items, legacyBase(bundle.session), defaultAcademy().session);
    if (bundle.locks && typeof bundle.locks === "object") academy.locks = JSON.parse(JSON.stringify(bundle.locks));
    if (Array.isArray(bundle.assessments)) academy.assessments = bundle.assessments.map(normalizeAssessment);
    if (legacyBundle && Array.isArray(bundle.assessments)) reanchorItems(academy.assessments, legacyBase(bundle.session), defaultAcademy().session);
    if (bundle.session) {
      var incomingSession = JSON.parse(JSON.stringify(bundle.session));
      if (legacyBundle) {
        incomingSession = normalizeAcademy({ session: incomingSession, assessments: [] }).session;
      } else if (!incomingSession.sessionModel) {
        incomingSession.sessionModel = 2;
        if (incomingSession.name === "Fairfax County Criminal Justice Academy — Sample Session") incomingSession.name = "Fairfax County Criminal Justice Academy — Session 93";
      }
      Object.keys(academy.session).forEach(function (k) { if (incomingSession[k] !== undefined) academy.session[k] = incomingSession[k]; });
    }
    if (Array.isArray(bundle.customClosures)) academy.customClosures = JSON.parse(JSON.stringify(bundle.customClosures));
    if (bundle.retakeRules) academy.retakeRules = JSON.parse(JSON.stringify(bundle.retakeRules));
    if (bundle.commanderData && typeof bundle.commanderData === "object") {
      var previousV4 = academy.v4 || {};
      academy.v4 = JSON.parse(JSON.stringify(bundle.commanderData));
      migrateDirectory(academy.v4);
      // Older monthly bundles predate the stage-based equipment checklist.
      if (Object.prototype.hasOwnProperty.call(bundle.commanderData, "equipmentChecklist")) {
        if (typeof window !== "undefined" && window.EquipmentChecklist) academy.v4.equipmentChecklist = window.EquipmentChecklist.normalize(bundle.commanderData.equipmentChecklist);
      } else if (previousV4.equipmentChecklist) {
        academy.v4.equipmentChecklist = JSON.parse(JSON.stringify(previousV4.equipmentChecklist));
      }
      // Older monthly bundles predate the Athletic Trainer page.
      if (!Object.prototype.hasOwnProperty.call(bundle.commanderData, "athleticTrainer") && previousV4.athleticTrainer) {
        academy.v4.athleticTrainer = JSON.parse(JSON.stringify(previousV4.athleticTrainer));
      }
      // Older monthly bundles predate field sheet attachments.
      if (!Array.isArray(bundle.commanderData.sheetFiles) && Array.isArray(previousV4.sheetFiles)) {
        academy.v4.sheetFiles = JSON.parse(JSON.stringify(previousV4.sheetFiles));
        if (!Array.isArray(academy.v4.customSheets)) academy.v4.customSheets = [];
        (Array.isArray(previousV4.customSheets) ? previousV4.customSheets : []).forEach(function (old) {
          if (academy.v4.sheetFiles.some(function (f) { return f.sheetId === old.id; }) && !academy.v4.customSheets.some(function (c) { return c.id === old.id; })) academy.v4.customSheets.push(JSON.parse(JSON.stringify(old)));
        });
      }
    }
    if (bundle.controlTacticsRules && typeof bundle.controlTacticsRules === "object" && Array.isArray(bundle.controlTacticsRules.ruleItems)) {
      if (!academy.v4 || typeof academy.v4 !== "object") academy.v4 = {};
      academy.v4.controlTactics = ctSnapshot(bundle.controlTacticsRules);
    }
    academy.update.history = (academy.update.history || []).concat([{ bundleVersion: bundle.bundleVersion, appliedAt: todayISO(now), policyRevision: bundle.policyRevision }]).slice(-24);
    academy.update.lastUpdateAt = todayISO(now);
    academy.update.bundleVersion = bundle.bundleVersion;
    academy.update.policyRevision = bundle.policyRevision || academy.update.policyRevision;
    if (bundle.policyNotes !== undefined) academy.update.policyNotes = bundle.policyNotes;
    if (bundle.routineMode !== undefined || bundle.offerBothRoutines !== undefined || bundle.customSchedule || bundle.customAssessments) {
      var rt = routineOf(academy);
      if (bundle.routineMode !== undefined) rt.mode = bundle.routineMode === "original" ? "original" : "custom";
      if (bundle.offerBothRoutines !== undefined) rt.offerBothRoutines = bundle.offerBothRoutines !== false;
      if (bundle.customSchedule && Array.isArray(bundle.customSchedule.items)) {
        Object.keys(scheduleObj).forEach(function (k) { delete scheduleObj[k]; });
        var cs = JSON.parse(JSON.stringify(bundle.customSchedule));
        Object.keys(cs).forEach(function (k) { scheduleObj[k] = cs[k]; });
      }
      if (Array.isArray(bundle.customAssessments)) academy.assessments = bundle.customAssessments.map(normalizeAssessment);
    }
    academy.simulateOverdue = false;
    return academy;
  }
  function approvedSync(academy, now) {
    academy.update.history = (academy.update.history || []).concat([{ bundleVersion: academy.update.bundleVersion, appliedAt: todayISO(now), policyRevision: academy.update.policyRevision, sync: true }]).slice(-24);
    academy.update.lastUpdateAt = todayISO(now);
    academy.simulateOverdue = false;
  }


  /* ---------------- Dual routine: Original Standard Routine + Commander Custom Schedule ---------------- */
  function cloneJson(v) { return JSON.parse(JSON.stringify(v)); }
  function defaultRoutine() {
    return { mode: "custom", offerBothRoutines: true, lastCustomBackup: null, lastReflowBackup: null, originalDone: {}, customAssessments: null };
  }
  function normalizeRoutine(raw) {
    var d = defaultRoutine();
    if (!raw || typeof raw !== "object") return d;
    d.mode = raw.mode === "original" ? "original" : "custom";
    d.offerBothRoutines = raw.offerBothRoutines !== false;
    if (raw.lastCustomBackup && typeof raw.lastCustomBackup === "object") d.lastCustomBackup = cloneJson(raw.lastCustomBackup);
    if (raw.lastReflowBackup && typeof raw.lastReflowBackup === "object") d.lastReflowBackup = cloneJson(raw.lastReflowBackup);
    if (raw.originalDone && typeof raw.originalDone === "object") d.originalDone = cloneJson(raw.originalDone);
    if (Array.isArray(raw.customAssessments)) d.customAssessments = raw.customAssessments.map(normalizeAssessment);
    return d;
  }
  function routineOf(academy) {
    if (!academy.routine || typeof academy.routine !== "object") academy.routine = defaultRoutine();
    return academy.routine;
  }
  function orderValue(x) {
    var n = Number(x && (x.customOrder !== undefined ? x.customOrder : x.order));
    return isFinite(n) && n > 0 ? n : null;
  }
  function setOrder(x, n) { x.order = n; x.customOrder = n; }
  function dayIndex(day) { var i = DAYS.indexOf(day); return i < 0 ? 0 : i; }
  function slotKey(x) { return (Math.max(1, parseInt(x.week, 10) || 1)) * 10 + dayIndex(x.day); }
  function baseCompare(a, b) {
    var wa = Math.max(1, parseInt(a.week, 10) || 1), wb = Math.max(1, parseInt(b.week, 10) || 1);
    if (wa !== wb) return wa - wb;
    var da = dayIndex(a.day), db = dayIndex(b.day);
    if (da !== db) return da - db;
    return String(a.start || "").localeCompare(String(b.start || ""));
  }
  /* Unified curriculum sequence: schedule items + exams/practicals (assessments). */
  function routineTitle(t) { return String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
  function curriculumSequence(scheduleObj, assessments, session) {
    var list = [];
    ((scheduleObj && scheduleObj.items) || []).forEach(function (it, i) { if (it) list.push({ src: "item", id: String(it.id), obj: it, idx: i }); });
    // Exams/practicals that already appear as schedule items (same title and date) are represented by that schedule item.
    var itemKeys = {};
    list.forEach(function (e) { itemKeys[routineTitle(e.obj.title) + "|" + itemDate(e.obj, session)] = true; });
    (assessments || []).forEach(function (a, i) {
      if (!a) return;
      if (itemKeys[routineTitle(a.title) + "|" + itemDate(a, session)]) return;
      list.push({ src: "assessment", id: String(a.id), obj: a, idx: 100000 + i });
    });
    var missing = list.some(function (e) { return orderValue(e.obj) === null; });
    if (missing) {
      var known = list.filter(function (e) { return orderValue(e.obj) !== null; });
      if (!known.length) {
        var sorted = list.slice().sort(function (x, y) { return baseCompare(x.obj, y.obj) || (x.idx - y.idx); });
        sorted.forEach(function (e, n) { setOrder(e.obj, n + 1); });
      } else {
        // Keep the Commander's existing order; slot new entries (added elsewhere) at the end of their day.
        list.filter(function (e) { return orderValue(e.obj) === null; }).forEach(function (e) {
          var slot = slotKey(e.obj);
          var maxSame = 0, minAfter = null;
          list.forEach(function (o) {
            var ov = orderValue(o.obj);
            if (o === e || ov === null) return;
            if (slotKey(o.obj) === slot && ov > maxSame) maxSame = ov;
            if (slotKey(o.obj) > slot && (minAfter === null || ov < minAfter)) minAfter = ov;
          });
          var val;
          if (maxSame) val = maxSame + 0.5;
          else if (minAfter !== null) val = minAfter - 0.5;
          else val = 0.5;
          setOrder(e.obj, val);
        });
      }
    }
    list.sort(function (x, y) {
      var sx = slotKey(x.obj), sy = slotKey(y.obj);
      if (sx !== sy) return sx - sy;
      var ox = orderValue(x.obj), oy = orderValue(y.obj);
      if (ox !== oy) return ox - oy;
      return baseCompare(x.obj, y.obj) || (x.idx - y.idx);
    });
    list.forEach(function (e, n) { e.seq = n + 1; });
    return list;
  }
  function renumber(list) { list.forEach(function (e, n) { setOrder(e.obj, n + 1); }); }
  function adoptSlot(obj, from) {
    obj.week = Math.max(1, parseInt(from.week, 10) || 1);
    obj.day = DAYS.indexOf(from.day) >= 0 ? from.day : "Monday";
    obj.date = typeof from.date === "string" ? from.date : "";
  }
  function findSeq(list, key) {
    for (var i = 0; i < list.length; i++) if (list[i].src + ":" + list[i].id === key) return i;
    return -1;
  }
  /* Move an entry one step earlier/later in the exact Commander sequence.
     Crossing into another day/week moves the entry onto that day (taking that slot). */
  function moveCurriculumEntry(scheduleObj, academy, key, dir) {
    var list = curriculumSequence(scheduleObj, academy.assessments, academy.session);
    var i = findSeq(list, key);
    if (i < 0) return false;
    var j = dir < 0 ? i - 1 : i + 1;
    if (j < 0 || j >= list.length) return false;
    var me = list[i], other = list[j];
    if (slotKey(me.obj) !== slotKey(other.obj)) adoptSlot(me.obj, other.obj);
    list[i] = other; list[j] = me;
    renumber(list);
    return true;
  }
  function phaseForWeek(week, session) {
    var deputy = phaseWeeks(session && session.deputySchoolWeeks, 4);
    return Number(week) <= deputy ? "deputy" : "joint";
  }
  /* Direct editor: week / day / date / time / type / phase / position within the day. */
  function placeCurriculumEntry(scheduleObj, academy, key, fields) {
    fields = fields || {};
    var list = curriculumSequence(scheduleObj, academy.assessments, academy.session);
    var i = findSeq(list, key);
    if (i < 0) return false;
    var obj = list[i].obj;
    var deputy = phaseWeeks(academy.session.deputySchoolWeeks, 4);
    if (fields.phase === "deputy" || fields.phase === "joint") {
      var cur = phaseForWeek(obj.week, academy.session);
      if (cur !== fields.phase) {
        obj.week = fields.phase === "deputy" ? 1 : deputy + 1;
        obj.date = "";
      }
    }
    if (fields.week !== undefined && fields.week !== "") { var w = parseInt(fields.week, 10); if (w >= 1) { if (w !== Number(obj.week)) obj.date = ""; obj.week = w; } }
    if (fields.day && DAYS.indexOf(fields.day) >= 0) { if (fields.day !== obj.day) obj.date = ""; obj.day = fields.day; }
    if (fields.date !== undefined) obj.date = fields.date && parseISO(fields.date) ? fields.date : "";
    if (obj.date) { var wd = weekDayForDate(obj.date, academy.session); if (wd.week >= 1) { obj.week = wd.week; obj.day = wd.day; } }
    if (fields.start !== undefined) obj.start = String(fields.start || "");
    if (fields.end !== undefined) obj.end = String(fields.end || "");
    if (fields.title !== undefined && String(fields.title).trim()) obj.title = String(fields.title).trim();
    if (fields.type && list[i].src === "item") obj.type = String(fields.type);
    if (fields.kind && list[i].src === "assessment") obj.kind = fields.kind === "practical" ? "practical" : "written";
    // Re-sequence: pull entry out, then insert at requested position within its day (default: keep relative spot / end of day).
    list = curriculumSequence(scheduleObj, academy.assessments, academy.session);
    i = findSeq(list, key);
    var entry = list.splice(i, 1)[0];
    var slot = slotKey(entry.obj);
    var dayIdx = [];
    list.forEach(function (e, n) { if (slotKey(e.obj) === slot) dayIdx.push(n); });
    var insertAt;
    var pos = parseInt(fields.position, 10);
    if (pos >= 1) {
      if (!dayIdx.length) {
        insertAt = list.length;
        for (var n = 0; n < list.length; n++) if (slotKey(list[n].obj) > slot) { insertAt = n; break; }
      } else if (pos <= dayIdx.length) insertAt = dayIdx[pos - 1];
      else insertAt = dayIdx[dayIdx.length - 1] + 1;
    } else {
      // keep it after the entries that were before it in sequence and share... simplest: end of its day
      if (dayIdx.length) insertAt = dayIdx[dayIdx.length - 1] + 1;
      else { insertAt = list.length; for (var m = 0; m < list.length; m++) if (slotKey(list[m].obj) > slot) { insertAt = m; break; } }
    }
    list.splice(insertAt, 0, entry);
    renumber(list);
    return true;
  }
  function duplicateCurriculumEntry(scheduleObj, academy, key, newId) {
    var list = curriculumSequence(scheduleObj, academy.assessments, academy.session);
    var i = findSeq(list, key);
    if (i < 0) return null;
    var e = list[i];
    var copy = cloneJson(e.obj);
    copy.id = newId || (e.src === "item" ? "item" : "as") + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
    copy.title = String(copy.title || "") + " (copy)";
    copy.done = false;
    if (e.src === "assessment") copy.attempts = { 1: blankAttempt(), 2: blankAttempt(), 3: blankAttempt() };
    if (e.src === "item") scheduleObj.items.push(copy); else academy.assessments.push(copy);
    list.splice(i + 1, 0, { src: e.src, id: copy.id, obj: copy });
    renumber(list);
    return copy.id;
  }
  function deleteCurriculumEntry(scheduleObj, academy, key) {
    var p = String(key).split(":"); var src = p[0], id = p.slice(1).join(":");
    if (src === "item") scheduleObj.items = (scheduleObj.items || []).filter(function (x) { return String(x.id) !== id; });
    else academy.assessments = (academy.assessments || []).filter(function (x) { return String(x.id) !== id; });
    renumber(curriculumSequence(scheduleObj, academy.assessments, academy.session));
    return true;
  }
  function addCurriculumEntry(scheduleObj, academy, kind, fields, newId) {
    fields = fields || {};
    var week = Math.max(1, parseInt(fields.week, 10) || 1);
    var day = DAYS.indexOf(fields.day) >= 0 ? fields.day : "Monday";
    var obj;
    if (kind === "written" || kind === "practical-assessment") {
      obj = normalizeAssessment({ id: newId, kind: kind === "written" ? "written" : "practical", title: fields.title || "New exam", week: week, day: day, date: fields.date || "", start: fields.start || "09:00", end: fields.end || "11:00", location: fields.location || "" });
      academy.assessments.push(obj);
    } else {
      obj = { id: newId || "item-" + Date.now().toString(36), week: week, day: day, date: fields.date || "", start: fields.start || "08:00", end: fields.end || "09:00", type: fields.type || (kind === "practical" ? "practical" : kind === "exam" ? "exam" : "class"), title: fields.title || "New class", unitId: "", location: fields.location || "", notes: "", done: false };
      scheduleObj.items.push(obj);
    }
    var list = curriculumSequence(scheduleObj, academy.assessments, academy.session);
    var src = (kind === "written" || kind === "practical-assessment") ? "assessment" : "item";
    var i = findSeq(list, src + ":" + obj.id);
    var entry = list.splice(i, 1)[0];
    var slot = slotKey(obj), at = list.length;
    var last = -1;
    list.forEach(function (e, n) { if (slotKey(e.obj) === slot) last = n; });
    if (last >= 0) at = last + 1; else { at = list.length; for (var m = 0; m < list.length; m++) if (slotKey(list[m].obj) > slot) { at = m; break; } }
    list.splice(at, 0, entry);
    renumber(list);
    return obj.id;
  }
  /* Sort by Phase & Week: chronological order (phase, week, day, start time). */
  function sortCurriculumByPhaseWeek(scheduleObj, academy) {
    var list = curriculumSequence(scheduleObj, academy.assessments, academy.session);
    list.sort(function (x, y) { return slotKey(x.obj) - slotKey(y.obj) || String(x.obj.start || "").localeCompare(String(y.obj.start || "")); });
    renumber(list);
    return list.length;
  }
  function snapshotCustom(scheduleObj, academy) {
    return { schedule: cloneJson(scheduleObj), assessments: cloneJson(academy.assessments || []), savedAt: new Date().toISOString() };
  }
  function restoreSnapshot(scheduleObj, academy, snap) {
    if (!snap || !snap.schedule) return false;
    Object.keys(scheduleObj).forEach(function (k) { delete scheduleObj[k]; });
    var s = cloneJson(snap.schedule);
    Object.keys(s).forEach(function (k) { scheduleObj[k] = s[k]; });
    academy.assessments = cloneJson(snap.assessments || []);
    return true;
  }
  function originalScheduleFrom(template) {
    var t = cloneJson(template || { format: "va-academy-prep-schedule", version: 1, sessionName: "Original Standard Routine", items: [] });
    (t.items || []).forEach(function (it, n) { setOrder(it, n + 1); });
    return t;
  }
  function originalAssessments() {
    var list = seedAssessments().map(normalizeAssessment);
    list.forEach(function (a, n) { setOrder(a, n + 1); });
    return list;
  }
  function resetCustomToOriginal(scheduleObj, academy, template) {
    var r = routineOf(academy);
    r.lastCustomBackup = snapshotCustom(scheduleObj, academy);
    var orig = originalScheduleFrom(template);
    Object.keys(scheduleObj).forEach(function (k) { delete scheduleObj[k]; });
    Object.keys(orig).forEach(function (k) { scheduleObj[k] = orig[k]; });
    academy.assessments = originalAssessments();
    r.mode = "custom";
    return true;
  }
  function restorePreviousCustomOrder(scheduleObj, academy) {
    var r = routineOf(academy);
    if (!r.lastCustomBackup) return false;
    var current = snapshotCustom(scheduleObj, academy);
    restoreSnapshot(scheduleObj, academy, r.lastCustomBackup);
    r.lastCustomBackup = current;
    r.mode = "custom";
    return true;
  }
  /* Holiday auto-reflow that keeps the Commander's exact custom sequence (relative order). */
  function autoReflowPreserveOrder(scheduleObj, academy) {
    var r = routineOf(academy);
    var before = curriculumSequence(scheduleObj, academy.assessments, academy.session);
    var orderById = {};
    before.forEach(function (e, n) { orderById[e.src + ":" + e.id] = n + 1; });
    r.lastReflowBackup = snapshotCustom(scheduleObj, academy);
    var log = autoReflow(scheduleObj, academy);
    var after = curriculumSequence(scheduleObj, academy.assessments, academy.session);
    // Within each day, keep the pre-reflow relative sequence of entries.
    var groups = {};
    after.forEach(function (e) { var k = slotKey(e.obj); (groups[k] = groups[k] || []).push(e); });
    Object.keys(groups).forEach(function (k) {
      var g = groups[k];
      var slots = g.map(function (e) { return orderValue(e.obj); }).sort(function (a, b) { return a - b; });
      g.sort(function (x, y) { return orderById[x.src + ":" + x.id] - orderById[y.src + ":" + y.id]; });
      g.forEach(function (e, n) { setOrder(e.obj, slots[n]); });
    });
    if (!log.length) r.lastReflowBackup = r.lastReflowBackup; // keep snapshot even if nothing moved
    return log;
  }
  function undoReflow(scheduleObj, academy) {
    var r = routineOf(academy);
    if (!r.lastReflowBackup) return false;
    var current = snapshotCustom(scheduleObj, academy);
    restoreSnapshot(scheduleObj, academy, r.lastReflowBackup);
    r.lastReflowBackup = current;
    return true;
  }
  function routineSummary(scheduleObj, academy, template) {
    var orig = originalScheduleFrom(template);
    var origA = originalAssessments();
    var oItems = {}; orig.items.forEach(function (i) { oItems[i.id] = i; });
    var oAs = {}; origA.forEach(function (a) { oAs[a.id] = a; });
    var added = 0, edited = 0, removed = 0, moved = 0;
    var fields = ["title", "week", "day", "date", "start", "end", "type", "location", "notes"];
    var seen = {};
    (scheduleObj.items || []).forEach(function (it) {
      seen[it.id] = true;
      var o = oItems[it.id];
      if (!o) { added++; return; }
      var changed = fields.some(function (f) { return String(it[f] == null ? "" : it[f]) !== String(o[f] == null ? "" : o[f]); });
      if (changed) edited++;
    });
    orig.items.forEach(function (o) { if (!seen[o.id]) removed++; });
    var seenA = {};
    (academy.assessments || []).forEach(function (a) {
      seenA[a.id] = true;
      var o = oAs[a.id];
      if (!o) { added++; return; }
      if (["title", "week", "day", "date", "start", "end", "kind"].some(function (f) { return String(a[f] == null ? "" : a[f]) !== String(o[f] == null ? "" : o[f]); })) edited++;
    });
    origA.forEach(function (o) { if (!seenA[o.id]) removed++; });
    // Reordered: compare relative order of shared schedule items against original order.
    var shared = (scheduleObj.items || []).filter(function (it) { return oItems[it.id]; });
    var seq = curriculumSequence({ items: shared }, [], academy.session).map(function (e) { return e.id; });
    var origSeq = orig.items.filter(function (o) { return shared.some(function (s) { return s.id === o.id; }); }).slice().sort(baseCompare).map(function (o) { return o.id; });
    for (var i = 0; i < seq.length; i++) if (seq[i] !== origSeq[i]) moved++;
    var total = added + edited + removed + moved;
    return { added: added, edited: edited, removed: removed, reordered: moved, total: total, hasEdits: total > 0,
      label: total > 0 ? "Custom Schedule has edits vs. Original: " + moved + " reordered · " + added + " added · " + edited + " edited · " + removed + " removed" : "Custom Schedule matches the Original Standard Routine" };
  }
  /* Which routine a viewer sees. recruitView is the recruit's local pill choice ("custom" | "original" | null). */
  function viewedRoutine(academy, isCommanderRole, recruitView) {
    var r = routineOf(academy);
    if (isCommanderRole) return r.mode;
    if (r.offerBothRoutines && (recruitView === "custom" || recruitView === "original")) return recruitView;
    return r.mode;
  }
  function setRoutineMode(academy, mode) { routineOf(academy).mode = mode === "original" ? "original" : "custom"; }
  function setOfferBoth(academy, value) { routineOf(academy).offerBothRoutines = !!value; }
  /* Original routine check-offs are stored separately so the built-in template is never modified. */
  function originalDoneMap(academy) { return routineOf(academy).originalDone || (routineOf(academy).originalDone = {}); }
  function sortByCustomOrder(items) {
    return (items || []).slice().sort(function (a, b) {
      var s = slotKey(a) - slotKey(b);
      if (s) return s;
      var oa = orderValue(a), ob = orderValue(b);
      if (oa !== null && ob !== null && oa !== ob) return oa - ob;
      return String(a.start || "").localeCompare(String(b.start || ""));
    });
  }

  return {
    DAYS: DAYS, LOCK_LABEL: LOCK_LABEL, BUNDLE_FORMAT: BUNDLE_FORMAT, UPDATE_INTERVAL_DAYS: UPDATE_INTERVAL_DAYS,
    iso: iso, parseISO: parseISO, addDays: addDays, diffDays: diffDays, dayName: dayName, isWeekend: isWeekend, mondayOf: mondayOf, todayISO: todayISO, fmtDate: fmtDate,
    builtinHolidays: builtinHolidays, allClosures: allClosures, closureOn: closureOn, isBusinessDay: isBusinessDay, nextBusinessDay: nextBusinessDay, prevBusinessDay: prevBusinessDay,
    CT_RULE_SECTIONS: CT_RULE_SECTIONS, ctRules: ctRules, ctCommitRules: ctCommitRules, ctFormItems: ctFormItems, ctFormLine: ctFormLine, ctSetFormItems: ctSetFormItems, ctReset: ctReset, ctValidSection: ctValidSection,
    defaultDirectory: defaultDirectory, migrateDirectory: migrateDirectory,
    TAB_ACCESS_AREAS: TAB_ACCESS_AREAS, TAB_ACCESS_KEYS: TAB_ACCESS_KEYS, TAB_ACCESS_PRESETS: TAB_ACCESS_PRESETS, tabAccessPreset: tabAccessPreset, normalizeTabAccess: normalizeTabAccess, migrateTabAccess: migrateTabAccess, defaultTabAccessFor: defaultTabAccessFor, backfillTabAccess: backfillTabAccess, tabAccessLabel: tabAccessLabel, isFullTabAccess: isFullTabAccess, matchingPreset: matchingPreset, staffKeyOf: staffKeyOf,
    defaultAcademy: defaultAcademy, normalizeAcademy: normalizeAcademy, migrateStoredState: migrateStoredState, sessionPhases: sessionPhases, sessionHolidays: sessionHolidays, normalizeAssessment: normalizeAssessment, blankAttempt: blankAttempt,
    itemDate: itemDate, calendarDateLabel: calendarDateLabel, scheduleWeekRange: scheduleWeekRange, scheduleDayDate: scheduleDayDate, weekDayForDate: weekDayForDate, hoursOf: hoursOf, sessionEnd: sessionEnd, timelapse: timelapse,
    detectConflicts: detectConflicts, applyDate: applyDate, autoReflow: autoReflow,
    locked: locked, unitLocked: unitLocked, setLock: setLock, unitsForWeek: unitsForWeek,
    updateStatus: updateStatus, sha256: sha256, hmac: hmac, canonical: canonical, pinIsSet: pinIsSet, setPin: setPin, checkPin: checkPin, buildBundle: buildBundle, verifyBundle: verifyBundle, applyBundle: applyBundle, approvedSync: approvedSync,
    routineOf: routineOf, normalizeRoutine: normalizeRoutine, curriculumSequence: curriculumSequence, moveCurriculumEntry: moveCurriculumEntry,
    placeCurriculumEntry: placeCurriculumEntry, duplicateCurriculumEntry: duplicateCurriculumEntry, deleteCurriculumEntry: deleteCurriculumEntry,
    addCurriculumEntry: addCurriculumEntry, sortCurriculumByPhaseWeek: sortCurriculumByPhaseWeek, originalScheduleFrom: originalScheduleFrom,
    originalAssessments: originalAssessments, resetCustomToOriginal: resetCustomToOriginal, restorePreviousCustomOrder: restorePreviousCustomOrder,
    autoReflowPreserveOrder: autoReflowPreserveOrder, undoReflow: undoReflow, routineSummary: routineSummary, viewedRoutine: viewedRoutine,
    setRoutineMode: setRoutineMode, setOfferBoth: setOfferBoth, originalDoneMap: originalDoneMap, sortByCustomOrder: sortByCustomOrder,
    phaseForWeek: phaseForWeek, snapshotCustom: snapshotCustom
  };
});
