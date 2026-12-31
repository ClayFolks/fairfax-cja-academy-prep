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
      a("as-w1", "written", "Written quiz: foundations", 22, "Friday", "13:00", "14:00", "Classroom A", "", "civil-criminal"),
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
  function normalizeAcademy(raw, now) {
    var d = defaultAcademy(now);
    if (!raw || typeof raw !== "object") return d;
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
    if (raw.v4 && typeof raw.v4 === "object") out.v4 = JSON.parse(JSON.stringify(raw.v4));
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
  var LOCK_LABEL = "Locked by Academy Commander";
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
    };
    if (payload.commanderData) delete payload.commanderData.__norm;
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
    if (obj.expiresAt && parseISO(obj.expiresAt) && todayISO(now) > obj.expiresAt) return { ok: false, error: "This bundle expired on " + fmtDate(obj.expiresAt) + ". Ask the Commander for the current monthly bundle." };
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
    if (bundle.commanderData && typeof bundle.commanderData === "object") academy.v4 = JSON.parse(JSON.stringify(bundle.commanderData));
    academy.update.history = (academy.update.history || []).concat([{ bundleVersion: bundle.bundleVersion, appliedAt: todayISO(now), policyRevision: bundle.policyRevision }]).slice(-24);
    academy.update.lastUpdateAt = todayISO(now);
    academy.update.bundleVersion = bundle.bundleVersion;
    academy.update.policyRevision = bundle.policyRevision || academy.update.policyRevision;
    if (bundle.policyNotes !== undefined) academy.update.policyNotes = bundle.policyNotes;
    academy.simulateOverdue = false;
    return academy;
  }
  function approvedSync(academy, now) {
    academy.update.history = (academy.update.history || []).concat([{ bundleVersion: academy.update.bundleVersion, appliedAt: todayISO(now), policyRevision: academy.update.policyRevision, sync: true }]).slice(-24);
    academy.update.lastUpdateAt = todayISO(now);
    academy.simulateOverdue = false;
  }

  return {
    DAYS: DAYS, LOCK_LABEL: LOCK_LABEL, BUNDLE_FORMAT: BUNDLE_FORMAT, UPDATE_INTERVAL_DAYS: UPDATE_INTERVAL_DAYS,
    iso: iso, parseISO: parseISO, addDays: addDays, diffDays: diffDays, dayName: dayName, isWeekend: isWeekend, mondayOf: mondayOf, todayISO: todayISO, fmtDate: fmtDate,
    builtinHolidays: builtinHolidays, allClosures: allClosures, closureOn: closureOn, isBusinessDay: isBusinessDay, nextBusinessDay: nextBusinessDay, prevBusinessDay: prevBusinessDay,
    defaultAcademy: defaultAcademy, normalizeAcademy: normalizeAcademy, migrateStoredState: migrateStoredState, sessionPhases: sessionPhases, sessionHolidays: sessionHolidays, normalizeAssessment: normalizeAssessment, blankAttempt: blankAttempt,
    itemDate: itemDate, weekDayForDate: weekDayForDate, hoursOf: hoursOf, sessionEnd: sessionEnd, timelapse: timelapse,
    detectConflicts: detectConflicts, applyDate: applyDate, autoReflow: autoReflow,
    locked: locked, unitLocked: unitLocked, setLock: setLock, unitsForWeek: unitsForWeek,
    updateStatus: updateStatus, sha256: sha256, hmac: hmac, canonical: canonical, pinIsSet: pinIsSet, setPin: setPin, checkPin: checkPin, buildBundle: buildBundle, verifyBundle: verifyBundle, applyBundle: applyBundle, approvedSync: approvedSync
  };
});
