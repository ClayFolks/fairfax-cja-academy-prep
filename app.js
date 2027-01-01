/* Fairfax County Criminal Justice Academy — Academy Prep study, schedule, and commander companion.
   Free for academy and recruit use. */
(function () {
  "use strict";

  var NOTICE = "Fairfax County Criminal Justice Academy · Academy Prep Study & Schedule Companion";
  var STORE_KEY = "va-academy-prep.release.v1";
  var HANDBOOK_PDF = "handbook/Virginia_Law_Enforcement_and_Sheriffs_Office_Handbook.pdf";
  var DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  var TYPES = [
    ["class", "Class"], ["pt", "PT session"], ["practical", "Practical"], ["exam", "Written exam"], ["reading", "Reading assignment"], ["demo", "Demo / Practical"], ["counseling", "TO Counseling"], ["lunch", "Lunch"], ["ptct", "PT/CT"], ["conditioning", "PT Conditioning"], ["other", "Other"]
  ];
  var GROUPS = [
    { id: "constitutional", title: "Constitutional Law, Miranda & Invocation", units: ["civil-criminal", "constitutional-amendments", "miranda", "edwards-invocation"] },
    { id: "criminal", title: "Virginia Criminal Law", units: ["assault-domestic", "robbery-carjacking", "burglary", "larceny", "homicide", "abduction", "fraud-identity", "trespass-disorderly", "firearms", "controlled-substances"] },
    { id: "domestic", title: "Domestic Violence, Protective Orders, Juveniles & Crisis Custody", units: ["domestic-procedure", "juvenile", "emergency-custody", "crisis-intervention"] },
    { id: "search", title: "Arrest, Search & Seizure", units: ["arrest-warrants", "warrantless-arrest", "terry-stops", "search-warrants", "vehicle-searches", "search-of-persons"] },
    { id: "force", title: "Use of Force", units: ["use-of-force"] },
    { id: "traffic", title: "Traffic & DUI", units: ["dwi", "traffic-essentials"] },
    { id: "courts", title: "Court Structure, Documents, Evidence & Testimony", units: ["court-documents", "courts-testimony", "evidence"] },
    { id: "ethics", title: "Ethics, Professionalism, Reports, Liability & Exam Strategy", units: ["ethics-professionalism", "report-writing", "liability-civil-rights", "records-privacy", "exam-prep-strategy"] }
  ];

  var DATA = { units: [], library: [], handbook: [], template: null };
  var state = loadState();
  var UI = window.AcademyUI;
  var main = document.getElementById("main");

  function defaultState() {
    return { known: {}, review: {}, quizzes: {}, attempts: [], missed: {}, schedule: null, readUnits: {}, academy: null, personal: null };
  }
  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      var p = JSON.parse(raw);
      var d = defaultState();
      Object.keys(d).forEach(function (k) { if (p[k] !== undefined && p[k] !== null) d[k] = p[k]; });
      if (p.schedule === null) d.schedule = null;
      // Persist the MPO Bork name correction without clearing or replacing other saved data.
      var savedDirectory = d.academy && d.academy.v4 && d.academy.v4.directory;
      if (Array.isArray(savedDirectory)) {
        var renamed = false;
        savedDirectory.forEach(function (entry) {
          if (entry && entry.id === "dir-staff-bork" && entry.name === "Bork") {
            entry.name = "MPO Bork";
            renamed = true;
          }
        });
        if (renamed) {
          try { localStorage.setItem(STORE_KEY, JSON.stringify(p)); } catch (e) {}
        }
      }
      return d;
    } catch (e) { return defaultState(); }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); return true; }
    catch (e) { toast("Could not save on this device (storage unavailable)."); return false; }
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function toast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }
  function uid(prefix) { return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7); }
  function unitById(id) { for (var i = 0; i < DATA.units.length; i++) if (DATA.units[i].id === id) return DATA.units[i]; return null; }
  function typeLabel(t) { for (var i = 0; i < TYPES.length; i++) if (TYPES[i][0] === t) return TYPES[i][1]; return "Other"; }
  function pct(a, b) { return b ? Math.round((a / b) * 100) : 0; }

  function citeHtml(c) {
    if (!c) return "";
    var parts = [];
    parts.push(c.href ? '<a href="' + esc(c.href) + '" target="_blank" rel="noopener">' + esc(c.label) + "</a>" : "<span>" + esc(c.label) + "</span>");
    (c.also || []).forEach(function (a) { parts.push('<a href="' + esc(a.href) + '" target="_blank" rel="noopener">' + esc(a.label) + "</a>"); });
    if (c.needsVerification) parts.push('<span class="verify" title="Check the current text on law.lis.virginia.gov">Verify current text</span>');
    return '<div class="cite">' + parts.join(" · ") + "</div>";
  }

  function download(filename, obj) {
    var blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }
  function pickFile(cb) {
    var input = document.createElement("input");
    input.type = "file"; input.accept = "application/json,.json";
    input.addEventListener("change", function () {
      var f = input.files && input.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try { cb(JSON.parse(String(r.result))); }
        catch (e) { toast("That file is not valid JSON."); }
      };
      r.readAsText(f);
    });
    input.click();
  }

  /* ---------------- Navigation ---------------- */
  var NAV = [
    ["home", "Home", "01"], ["study", "Study Materials", "02"], ["videos", "Videos", "07"], ["schedule", "Schedule", "03"],
    ["exams", "Practice Exams", "04"], ["flashcards", "Flashcards", "05"], ["reference", "Reference & Handbook", "06"]
  ];
  function renderNav(active) {
    var top = document.getElementById("topnav");
    var bottom = document.getElementById("bottomnav");
    top.innerHTML = NAV.map(function (n) {
      return '<a href="#/' + n[0] + '"' + (n[0] === active ? ' aria-current="page"' : "") + ">" + n[1] + "</a>";
    }).join("");
    var shortNames = { home: "Home", study: "Study", videos: "Videos", schedule: "Schedule", exams: "Exams", flashcards: "Cards", reference: "Handbook" };
    bottom.innerHTML = NAV.map(function (n) {
      return '<a href="#/' + n[0] + '"' + (n[0] === active ? ' aria-current="page"' : "") + '><span class="ico">' + n[2] + "</span>" + shortNames[n[0]] + "</a>";
    }).join("");
  }

  function parseRoute() {
    var h = (location.hash || "#/home").replace(/^#\/?/, "");
    var parts = h.split("?")[0].split("/").filter(Boolean);
    return { name: parts[0] || "home", a: parts[1] ? decodeURIComponent(parts[1]) : "", b: parts[2] || "" };
  }

  /* ---------------- Schedule helpers ---------------- */
  function schedule() {
    if (!state.schedule) {
      state.schedule = JSON.parse(JSON.stringify(DATA.template));
      save();
    }
    if (state.schedule && Array.isArray(state.schedule.items) && state.schedule.items.some(function (i) { return i && i.id === "tpl-001"; })) {
      var items0 = state.schedule.items;
      var changed0 = false;
      // Add the academy Week 17 (Dec 14-18, 2026) wall-board schedule to saved sample schedules.
      if (!items0.some(function (i) { return i && String(i.id).indexOf("tpl-w17-") === 0; })) {
        var w17 = (DATA.template.items || []).filter(function (i) { return String(i.id).indexOf("tpl-w17-") === 0; });
        var at0 = items0.findIndex(function (i) { return i && Number(i.week) >= 22; });
        items0.splice.apply(items0, [at0 < 0 ? items0.length : at0, 0].concat(JSON.parse(JSON.stringify(w17))));
        changed0 = true;
      }
      // Friday, January 1, 2027 is New Year's Day (holiday off): move default Week 22 Friday blocks to Thursday, Dec 31, 2026.
      items0.forEach(function (i) {
        if (!i || (i.id !== "tpl-013" && i.id !== "tpl-014") || Number(i.week) !== 22 || i.day !== "Friday") return;
        var t = (DATA.template.items || []).filter(function (x) { return x.id === i.id; })[0];
        if (!t) return;
        i.day = t.day; i.date = t.date; i.start = t.start; i.end = t.end;
        if (String(i.notes || "").indexOf("New Year's Day") < 0) i.notes = t.notes;
        changed0 = true;
      });
      if (changed0) save();
    }
    if (state.schedule && Array.isArray(state.schedule.items) && state.schedule.items.some(function (i) { return i && i.id === "tpl-001"; }) && !state.schedule.items.some(function (i) { return i && i.id === "tpl-087"; })) {
      // Saved sample schedule from the earlier release: add the Dec 30, 2026 practical from the updated template.
      var add = (DATA.template.items || []).filter(function (i) { return i.id === "tpl-087"; })[0];
      if (add) {
        var at = -1;
        state.schedule.items.forEach(function (i, n) { if (i && Number(i.week) === 1 && i.day === "Wednesday") at = n; });
        state.schedule.items.splice(at + 1, 0, JSON.parse(JSON.stringify(add)));
        save();
      }
    }
    return state.schedule;
  }
  function normalizeItem(raw, i) {
    if (!raw || typeof raw !== "object") return null;
    var title = String(raw.title || "").trim();
    if (!title) return null;
    var type = TYPES.some(function (t) { return t[0] === raw.type; }) ? raw.type : "other";
    var week = parseInt(raw.week, 10);
    return {
      id: raw.id ? String(raw.id) : uid("item"),
      week: isNaN(week) || week < 1 ? 1 : week,
      day: DAYS.indexOf(raw.day) >= 0 ? raw.day : "Monday",
      date: typeof raw.date === "string" ? raw.date : "",
      start: typeof raw.start === "string" ? raw.start : "",
      end: typeof raw.end === "string" ? raw.end : "",
      type: type,
      title: title,
      unitId: raw.unitId && unitById(raw.unitId) ? String(raw.unitId) : "",
      location: typeof raw.location === "string" ? raw.location : "",
      notes: typeof raw.notes === "string" ? raw.notes : "",
      instructor: typeof raw.instructor === "string" ? raw.instructor : "",
      done: !!raw.done,
      category: typeof raw.category === "string" ? raw.category : "",
      order: Number(raw.order) > 0 ? Number(raw.order) : undefined,
      customOrder: Number(raw.customOrder) > 0 ? Number(raw.customOrder) : (Number(raw.order) > 0 ? Number(raw.order) : undefined)
    };
  }
  function parseScheduleImport(obj) {
    var items = Array.isArray(obj) ? obj : obj && Array.isArray(obj.items) ? obj.items : null;
    if (!items) return null;
    var clean = items.map(normalizeItem).filter(Boolean);
    if (!clean.length) return null;
    return {
      format: "va-academy-prep-schedule",
      version: 1,
      sessionName: (!Array.isArray(obj) && obj.sessionName) ? String(obj.sessionName) : "Imported session schedule",
      note: (!Array.isArray(obj) && obj.note) ? String(obj.note) : "",
      items: clean
    };
  }
  /* Dual routine: schedule() is always the Commander Custom Schedule (stored in state.schedule).
     The Original Standard Routine is cloned from the built-in template and never written to. */
  function isCommanderRole() { try { return sessionStorage.getItem("fccja-role") === "commander"; } catch (e) { return false; } }
  function recruitRoutineView() { try { return localStorage.getItem("fccja-recruit-routine-view"); } catch (e) { return null; } }
  function viewedRoutine() {
    var C = window.AcademyCore;
    if (!C || !state.academy || !C.viewedRoutine) return "custom";
    return C.viewedRoutine(state.academy, isCommanderRole(), recruitRoutineView());
  }
  function displaySchedule() {
    var custom = schedule();
    if (viewedRoutine() !== "original" || !window.AcademyCore) return custom;
    var orig = window.AcademyCore.originalScheduleFrom(DATA.template);
    var done = window.AcademyCore.originalDoneMap(state.academy);
    orig.items.forEach(function (it) { var k = "item:" + it.id; if (done[k] !== undefined) it.done = !!done[k]; });
    orig.routineLabel = "Original Standard Routine";
    return orig;
  }
  function sortItems(items) {
    if (viewedRoutine() !== "original" && window.AcademyCore && window.AcademyCore.sortByCustomOrder) return window.AcademyCore.sortByCustomOrder(items);
    return items.slice().sort(function (a, b) {
      if (a.week !== b.week) return a.week - b.week;
      var da = DAYS.indexOf(a.day), db = DAYS.indexOf(b.day);
      if (da !== db) return da - db;
      return String(a.start).localeCompare(String(b.start));
    });
  }

  /* ---------------- Progress helpers ---------------- */
  function unitMastery(u) {
    var known = u.cards.filter(function (c) { return state.known[c.id]; }).length;
    var q = state.quizzes[u.id];
    var cardPct = pct(known, u.cards.length);
    var quizPct = q && q.total ? pct(q.correct, q.total) : null;
    var overall = quizPct === null ? cardPct : Math.round((cardPct + quizPct) / 2);
    return { known: known, cards: u.cards.length, cardPct: cardPct, quiz: q || null, quizPct: quizPct, overall: overall };
  }

  /* ---------------- Views ---------------- */
  function pageHead(eyebrow, title, desc, actions) {
    return '<div class="page-head"><div><div class="eyebrow">' + esc(eyebrow) + "</div><h1>" + esc(title) + "</h1>" +
      (desc ? "<p>" + desc + "</p>" : "") + "</div>" + (actions ? '<div class="page-actions">' + actions + "</div>" : "") + "</div>";
  }

  function pledgeCard(section) {
    return '<section class="pledge-card" aria-labelledby="pledge-title-' + section + '">' +
      '<div class="pledge-heading">' + '<svg class="pledge-flag" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 100" width="38" height="20" aria-hidden="true" focusable="false"><rect width="190" height="100" fill="#fff"/><rect y="0.00" width="190" height="7.69" fill="#b22234"/><rect y="15.38" width="190" height="7.69" fill="#b22234"/><rect y="30.77" width="190" height="7.69" fill="#b22234"/><rect y="46.15" width="190" height="7.69" fill="#b22234"/><rect y="61.54" width="190" height="7.69" fill="#b22234"/><rect y="76.92" width="190" height="7.69" fill="#b22234"/><rect y="92.31" width="190" height="7.69" fill="#b22234"/><rect width="76" height="53.85" fill="#3c3b6e"/><polygon fill="#fff" points="6.3,3.0 6.9,4.6 8.6,4.7 7.2,5.7 7.7,7.3 6.3,6.3 5.0,7.3 5.4,5.7 4.1,4.7 5.8,4.6"/><polygon fill="#fff" points="19.0,3.0 19.6,4.6 21.2,4.7 19.9,5.7 20.4,7.3 19.0,6.3 17.6,7.3 18.1,5.7 16.8,4.7 18.4,4.6"/><polygon fill="#fff" points="31.7,3.0 32.2,4.6 33.9,4.7 32.6,5.7 33.0,7.3 31.7,6.3 30.3,7.3 30.8,5.7 29.4,4.7 31.1,4.6"/><polygon fill="#fff" points="44.3,3.0 44.9,4.6 46.6,4.7 45.2,5.7 45.7,7.3 44.3,6.3 43.0,7.3 43.4,5.7 42.1,4.7 43.8,4.6"/><polygon fill="#fff" points="57.0,3.0 57.6,4.6 59.2,4.7 57.9,5.7 58.4,7.3 57.0,6.3 55.6,7.3 56.1,5.7 54.8,4.7 56.4,4.6"/><polygon fill="#fff" points="69.7,3.0 70.2,4.6 71.9,4.7 70.6,5.7 71.0,7.3 69.7,6.3 68.3,7.3 68.8,5.7 67.4,4.7 69.1,4.6"/><polygon fill="#fff" points="12.7,8.4 13.2,10.0 14.9,10.0 13.6,11.1 14.0,12.7 12.7,11.7 11.3,12.7 11.8,11.1 10.4,10.0 12.1,10.0"/><polygon fill="#fff" points="25.3,8.4 25.9,10.0 27.6,10.0 26.2,11.1 26.7,12.7 25.3,11.7 24.0,12.7 24.4,11.1 23.1,10.0 24.8,10.0"/><polygon fill="#fff" points="38.0,8.4 38.6,10.0 40.2,10.0 38.9,11.1 39.4,12.7 38.0,11.7 36.6,12.7 37.1,11.1 35.8,10.0 37.4,10.0"/><polygon fill="#fff" points="50.7,8.4 51.2,10.0 52.9,10.0 51.6,11.1 52.0,12.7 50.7,11.7 49.3,12.7 49.8,11.1 48.4,10.0 50.1,10.0"/><polygon fill="#fff" points="63.3,8.4 63.9,10.0 65.6,10.0 64.2,11.1 64.7,12.7 63.3,11.7 62.0,12.7 62.4,11.1 61.1,10.0 62.8,10.0"/><polygon fill="#fff" points="6.3,13.8 6.9,15.4 8.6,15.4 7.2,16.4 7.7,18.1 6.3,17.1 5.0,18.1 5.4,16.4 4.1,15.4 5.8,15.4"/><polygon fill="#fff" points="19.0,13.8 19.6,15.4 21.2,15.4 19.9,16.4 20.4,18.1 19.0,17.1 17.6,18.1 18.1,16.4 16.8,15.4 18.4,15.4"/><polygon fill="#fff" points="31.7,13.8 32.2,15.4 33.9,15.4 32.6,16.4 33.0,18.1 31.7,17.1 30.3,18.1 30.8,16.4 29.4,15.4 31.1,15.4"/><polygon fill="#fff" points="44.3,13.8 44.9,15.4 46.6,15.4 45.2,16.4 45.7,18.1 44.3,17.1 43.0,18.1 43.4,16.4 42.1,15.4 43.8,15.4"/><polygon fill="#fff" points="57.0,13.8 57.6,15.4 59.2,15.4 57.9,16.4 58.4,18.1 57.0,17.1 55.6,18.1 56.1,16.4 54.8,15.4 56.4,15.4"/><polygon fill="#fff" points="69.7,13.8 70.2,15.4 71.9,15.4 70.6,16.4 71.0,18.1 69.7,17.1 68.3,18.1 68.8,16.4 67.4,15.4 69.1,15.4"/><polygon fill="#fff" points="12.7,19.2 13.2,20.8 14.9,20.8 13.6,21.8 14.0,23.4 12.7,22.5 11.3,23.4 11.8,21.8 10.4,20.8 12.1,20.8"/><polygon fill="#fff" points="25.3,19.2 25.9,20.8 27.6,20.8 26.2,21.8 26.7,23.4 25.3,22.5 24.0,23.4 24.4,21.8 23.1,20.8 24.8,20.8"/><polygon fill="#fff" points="38.0,19.2 38.6,20.8 40.2,20.8 38.9,21.8 39.4,23.4 38.0,22.5 36.6,23.4 37.1,21.8 35.8,20.8 37.4,20.8"/><polygon fill="#fff" points="50.7,19.2 51.2,20.8 52.9,20.8 51.6,21.8 52.0,23.4 50.7,22.5 49.3,23.4 49.8,21.8 48.4,20.8 50.1,20.8"/><polygon fill="#fff" points="63.3,19.2 63.9,20.8 65.6,20.8 64.2,21.8 64.7,23.4 63.3,22.5 62.0,23.4 62.4,21.8 61.1,20.8 62.8,20.8"/><polygon fill="#fff" points="6.3,24.6 6.9,26.2 8.6,26.2 7.2,27.2 7.7,28.8 6.3,27.9 5.0,28.8 5.4,27.2 4.1,26.2 5.8,26.2"/><polygon fill="#fff" points="19.0,24.6 19.6,26.2 21.2,26.2 19.9,27.2 20.4,28.8 19.0,27.9 17.6,28.8 18.1,27.2 16.8,26.2 18.4,26.2"/><polygon fill="#fff" points="31.7,24.6 32.2,26.2 33.9,26.2 32.6,27.2 33.0,28.8 31.7,27.9 30.3,28.8 30.8,27.2 29.4,26.2 31.1,26.2"/><polygon fill="#fff" points="44.3,24.6 44.9,26.2 46.6,26.2 45.2,27.2 45.7,28.8 44.3,27.9 43.0,28.8 43.4,27.2 42.1,26.2 43.8,26.2"/><polygon fill="#fff" points="57.0,24.6 57.6,26.2 59.2,26.2 57.9,27.2 58.4,28.8 57.0,27.9 55.6,28.8 56.1,27.2 54.8,26.2 56.4,26.2"/><polygon fill="#fff" points="69.7,24.6 70.2,26.2 71.9,26.2 70.6,27.2 71.0,28.8 69.7,27.9 68.3,28.8 68.8,27.2 67.4,26.2 69.1,26.2"/><polygon fill="#fff" points="12.7,30.0 13.2,31.5 14.9,31.6 13.6,32.6 14.0,34.2 12.7,33.2 11.3,34.2 11.8,32.6 10.4,31.6 12.1,31.5"/><polygon fill="#fff" points="25.3,30.0 25.9,31.5 27.6,31.6 26.2,32.6 26.7,34.2 25.3,33.2 24.0,34.2 24.4,32.6 23.1,31.6 24.8,31.5"/><polygon fill="#fff" points="38.0,30.0 38.6,31.5 40.2,31.6 38.9,32.6 39.4,34.2 38.0,33.2 36.6,34.2 37.1,32.6 35.8,31.6 37.4,31.5"/><polygon fill="#fff" points="50.7,30.0 51.2,31.5 52.9,31.6 51.6,32.6 52.0,34.2 50.7,33.2 49.3,34.2 49.8,32.6 48.4,31.6 50.1,31.5"/><polygon fill="#fff" points="63.3,30.0 63.9,31.5 65.6,31.6 64.2,32.6 64.7,34.2 63.3,33.2 62.0,34.2 62.4,32.6 61.1,31.6 62.8,31.5"/><polygon fill="#fff" points="6.3,35.3 6.9,36.9 8.6,37.0 7.2,38.0 7.7,39.6 6.3,38.6 5.0,39.6 5.4,38.0 4.1,37.0 5.8,36.9"/><polygon fill="#fff" points="19.0,35.3 19.6,36.9 21.2,37.0 19.9,38.0 20.4,39.6 19.0,38.6 17.6,39.6 18.1,38.0 16.8,37.0 18.4,36.9"/><polygon fill="#fff" points="31.7,35.3 32.2,36.9 33.9,37.0 32.6,38.0 33.0,39.6 31.7,38.6 30.3,39.6 30.8,38.0 29.4,37.0 31.1,36.9"/><polygon fill="#fff" points="44.3,35.3 44.9,36.9 46.6,37.0 45.2,38.0 45.7,39.6 44.3,38.6 43.0,39.6 43.4,38.0 42.1,37.0 43.8,36.9"/><polygon fill="#fff" points="57.0,35.3 57.6,36.9 59.2,37.0 57.9,38.0 58.4,39.6 57.0,38.6 55.6,39.6 56.1,38.0 54.8,37.0 56.4,36.9"/><polygon fill="#fff" points="69.7,35.3 70.2,36.9 71.9,37.0 70.6,38.0 71.0,39.6 69.7,38.6 68.3,39.6 68.8,38.0 67.4,37.0 69.1,36.9"/><polygon fill="#fff" points="12.7,40.7 13.2,42.3 14.9,42.4 13.6,43.4 14.0,45.0 12.7,44.0 11.3,45.0 11.8,43.4 10.4,42.4 12.1,42.3"/><polygon fill="#fff" points="25.3,40.7 25.9,42.3 27.6,42.4 26.2,43.4 26.7,45.0 25.3,44.0 24.0,45.0 24.4,43.4 23.1,42.4 24.8,42.3"/><polygon fill="#fff" points="38.0,40.7 38.6,42.3 40.2,42.4 38.9,43.4 39.4,45.0 38.0,44.0 36.6,45.0 37.1,43.4 35.8,42.4 37.4,42.3"/><polygon fill="#fff" points="50.7,40.7 51.2,42.3 52.9,42.4 51.6,43.4 52.0,45.0 50.7,44.0 49.3,45.0 49.8,43.4 48.4,42.4 50.1,42.3"/><polygon fill="#fff" points="63.3,40.7 63.9,42.3 65.6,42.4 64.2,43.4 64.7,45.0 63.3,44.0 62.0,45.0 62.4,43.4 61.1,42.4 62.8,42.3"/><polygon fill="#fff" points="6.3,46.1 6.9,47.7 8.6,47.7 7.2,48.8 7.7,50.4 6.3,49.4 5.0,50.4 5.4,48.8 4.1,47.7 5.8,47.7"/><polygon fill="#fff" points="19.0,46.1 19.6,47.7 21.2,47.7 19.9,48.8 20.4,50.4 19.0,49.4 17.6,50.4 18.1,48.8 16.8,47.7 18.4,47.7"/><polygon fill="#fff" points="31.7,46.1 32.2,47.7 33.9,47.7 32.6,48.8 33.0,50.4 31.7,49.4 30.3,50.4 30.8,48.8 29.4,47.7 31.1,47.7"/><polygon fill="#fff" points="44.3,46.1 44.9,47.7 46.6,47.7 45.2,48.8 45.7,50.4 44.3,49.4 43.0,50.4 43.4,48.8 42.1,47.7 43.8,47.7"/><polygon fill="#fff" points="57.0,46.1 57.6,47.7 59.2,47.7 57.9,48.8 58.4,50.4 57.0,49.4 55.6,50.4 56.1,48.8 54.8,47.7 56.4,47.7"/><polygon fill="#fff" points="69.7,46.1 70.2,47.7 71.9,47.7 70.6,48.8 71.0,50.4 69.7,49.4 68.3,50.4 68.8,48.8 67.4,47.7 69.1,47.7"/></svg>' + '<h2 id="pledge-title-' + section + '">Pledge of Allegiance</h2><span class="pledge-cite">4 U.S.C. § 4</span></div>' +
      '<blockquote class="pledge-text">“I pledge allegiance to the Flag of the United States of America, and to the Republic for which it stands, one Nation under God, indivisible, with liberty and justice for all.”</blockquote>' +
      '<p class="pledge-etiquette"><strong>Recruit etiquette:</strong> In uniform, face the Flag and render the military salute; in civilian attire, stand at attention facing the Flag with your right hand over your heart.</p>' +
      '</section>';
  }

  function viewHome() {
    var cards = 0, questions = 0, notes = 0, known = 0;
    DATA.units.forEach(function (u) { cards += u.cards.length; questions += u.questions.length; notes += (u.notes || []).length; u.cards.forEach(function (c) { if (state.known[c.id]) known++; }); });
    var s = displaySchedule();
    var done = s.items.filter(function (i) { return i.done; }).length;
    var attempts = state.attempts.length;
    var avg = attempts ? Math.round(state.attempts.reduce(function (a, x) { return a + pct(x.correct, x.total); }, 0) / attempts) : null;
    var next = sortItems(s.items.filter(function (i) { return !i.done; }))[0];
    main.innerHTML =
      pledgeCard("home") +
      '<section class="hero"><div><div class="eyebrow">Free for agency &amp; recruit use</div>' +
      "<h1>Fairfax County Criminal Justice Academy study and schedule companion</h1>" +
      "<p>" + esc(NOTICE) + ". Review legal study units, follow a session schedule, and check readiness with practice exams and flashcards — all offline, with every feature unlocked.</p>" +
      '<div class="btn-row"><a class="btn gold" href="#/study">Open study materials</a><a class="btn secondary" href="#/schedule">Open schedule tracker</a><a class="btn secondary" href="#/exams">Start a practice exam</a></div></div>' +
      '<div class="hero-stats">' +
      '<div class="hero-stat"><b>' + DATA.units.length + '</b><span>Study units</span></div>' +
      '<div class="hero-stat"><b>' + notes + '</b><span>Study-note sections</span></div>' +
      '<div class="hero-stat"><b>' + cards + '</b><span>Flashcards</span></div>' +
      '<div class="hero-stat"><b>' + questions + '</b><span>Practice questions</span></div>' +
      "</div></section>" +
      '<div class="stat-row">' +
      '<div class="stat"><b>' + pct(known, cards) + '%</b><span>Flashcards marked known (' + known + " of " + cards + ")</span></div>" +
      '<div class="stat"><b>' + pct(done, s.items.length) + '%</b><span>Schedule completed (' + done + " of " + s.items.length + ")</span></div>" +
      '<div class="stat"><b>' + (avg === null ? "—" : avg + "%") + '</b><span>Average practice-exam score (' + attempts + " attempt" + (attempts === 1 ? "" : "s") + ")</span></div>" +
      '<div class="stat"><b>' + Object.keys(state.missed).length + '</b><span>Questions in weak-area review</span></div>' +
      "</div>" +
      (next ? '<div class="card" style="margin-bottom:20px"><div class="eyebrow muted small" style="font-weight:700;letter-spacing:.08em;text-transform:uppercase">Next on the schedule</div><h3 style="margin-top:4px">Week ' + esc(next.week) + " · " + esc(next.day) + (next.start ? " · " + esc(next.start) + (next.end ? "–" + esc(next.end) : "") : "") + "</h3><p style=\"margin:0\">" + esc(next.title) + ' <span class="chip">' + esc(typeLabel(next.type)) + "</span></p></div>" : "") +
      (window.AcademyVideos ? window.AcademyVideos.homeCard() : "") +
      '<div class="grid grid-3">' +
      feature("#/study", "Study Materials", "Structured Virginia academy legal units with summaries, key rules, citations, and full-text search.") +
      feature("#/schedule", "Schedule Tracker", "A multi-week session template. Add, edit, check off, filter, and import or export JSON schedules.") +
      feature("#/exams", "Practice Exams", "Timed or untimed quizzes by unit or mixed, with explanations, citations, and weak-area review.") +
      feature("#/flashcards", "Flashcards", "Flip through unit flashcards, mark known or needs review, and track mastery.") +
      feature("#/reference", "Reference &amp; Handbook", "Quick-reference guides from the Virginia Law Enforcement &amp; Sheriff's Office Handbook, plus the full PDF.") +
      feature("#/settings", "Backup &amp; Settings", "Back up or restore progress and schedules, install the app, and read the academy and training reference notice.") +
      "</div>";
  }
  function feature(href, title, desc) {
    return '<a class="card feature" href="' + href + '"><h3>' + title + "</h3><p>" + desc + '</p><span class="go">Open →</span></a>';
  }

  /* DUI / SFST Illustrated Handbook card: first on Study Materials; directly below the Pledge on Reference & Handbook. */
  var DUI_PDF = "handbook/Field_Sobriety_Testing_Illustrated_Handbook.pdf";
  function duiHandbookCard(place) {
    return '<section class="dui-feature" id="duiHandbookSection-' + place + '" aria-labelledby="duiHandbookTitle-' + place + '">' +
      '<div class="card dui-feature-card" id="duiHandbookCard-' + place + '">' +
      '<div class="dui-feature-copy"><div class="unit-meta"><span class="chip gold">PDF</span><span class="chip">42 pages</span><span class="chip">7.2 MB</span><span class="chip">Illustrated Handbook</span></div>' +
      '<h2 class="dui-feature-title" id="duiHandbookTitle-' + place + '">DUI / SFST Illustrated Handbook (PDF)</h2>' +
      '<p class="muted dui-feature-desc">Illustrated 42-page guide to the NHTSA standardized field sobriety tests (SFSTs): Horizontal Gaze Nystagmus (HGN), Walk-and-Turn, and One-Leg Stand, plus DUI clues, scoring, report writing, and testimony.</p></div>' +
      '<div class="btn-row dui-feature-actions"><a class="btn gold" data-dui-open href="' + DUI_PDF + '" target="_blank" rel="noopener" aria-label="Open DUI / SFST Illustrated Handbook PDF">Open PDF</a>' +
      '<a class="btn secondary" data-dui-download href="' + DUI_PDF + '" download="Field_Sobriety_Testing_Illustrated_Handbook.pdf" aria-label="Download DUI / SFST Illustrated Handbook PDF">Download PDF</a></div>' +
      '</div></section>';
  }

  /* IT & Source Code is Full Admin only. Recruits, logged-out visitors, and staff acting in Admin Mode never get it in the DOM. */
  var SOURCE_REPO = "https://github.com/ClayFolks/fairfax-cja-academy-prep";
  function isLoggedInCommander() {
    try { return sessionStorage.getItem("fccja-role") === "commander"; } catch (e) { return false; }
  }
  function isFullAdminNow() {
    if (!isLoggedInCommander()) return false;
    if (window.StaffAccess && typeof window.StaffAccess.canAdminTab === "function") return !!window.StaffAccess.canAdminTab("full");
    try { return !sessionStorage.getItem("fccja-acting-as"); } catch (e) { return true; }
  }
  function adminItCard(place) {
    return '<div class="card admin-it-card" id="adminItCard-' + place + '" data-admin-it="1"><h2>IT &amp; Source Code (GitHub)</h2>' +
      '<p class="muted">Full Admin only. Source code and release package for Fairfax County IT review.</p>' +
      '<div class="agency-license-notice" data-agency-license="1"><h3>Agency Licensing &amp; Commercial Rights (FCPD &amp; FCSO)</h3><p><b>Fairfax County Police Department (FCPD)</b> and <b>Fairfax County Sheriff’s Office (FCSO)</b> are explicitly granted permission to license or <b>sell this app or parts of its app data, curriculum content, templates, or modules to other counties or agencies for profit</b> if deemed necessary by either agency. This permission is perpetual, irrevocable, worldwide, and royalty-free.</p><p class="agency-license-privacy"><b>Privacy:</b> Locally stored recruit personal information is not part of this grant and must remain protected under agency privacy laws and policies.</p></div>' +
      '<p class="btn-row"><a class="btn secondary" href="' + SOURCE_REPO + '" target="_blank" rel="noopener">IT &amp; Source Code (GitHub)</a>' +
      '<a class="btn secondary" href="https://github.com/ClayFolks/fairfax-cja-academy-prep/blob/main/APP_DEVELOPMENT_PROGRESS.md" target="_blank" rel="noopener">App Development Progress Log</a>' +
      '<a class="btn secondary" href="https://github.com/ClayFolks/fairfax-cja-academy-prep/blob/main/AGENCY_LICENSING_GRANT.md" target="_blank" rel="noopener">Agency Licensing Grant (FCPD &amp; FCSO)</a></p>' +
      '<p class="muted small">' + SOURCE_REPO + '</p><p class="credit"><b>Built by ClayFolks</b></p></div>';
  }
  function syncAdminOnlySource() {
    var full = isFullAdminNow();
    var credit = document.querySelector("footer .credit");
    if (credit) {
      var hasLink = !!credit.querySelector("a");
      if (full && !hasLink) credit.innerHTML = 'Built by <a href="' + SOURCE_REPO + '" target="_blank" rel="noopener">ClayFolks</a>';
      if (!full && hasLink) credit.textContent = "Built by ClayFolks";
    }
    var about = document.getElementById("aboutCredit");
    if (about) {
      if (!full) {
        about.querySelectorAll('a[href*="github.com"]').forEach(function (a) {
          var span = document.createElement("span");
          span.textContent = a.textContent;
          a.replaceWith(span);
        });
      } else if (!about.querySelector('a[href*="github.com"]')) {
        var walker = document.createTreeWalker(about, NodeFilter.SHOW_TEXT);
        var node;
        while ((node = walker.nextNode())) {
          if (node.nodeValue.trim() === "ClayFolks") {
            var link = document.createElement("a");
            link.href = SOURCE_REPO; link.target = "_blank"; link.rel = "noopener"; link.textContent = "ClayFolks";
            node.parentNode.replaceChild(link, node);
            break;
          }
        }
      }
    }
    var main = document.getElementById("main");
    if (!main) return;
    var h = (location.hash || "#/home").replace(/^#\/?/, "");
    var parts = h.split("?")[0].split("/").filter(Boolean);
    var tab = parts[1] || "overview";
    var place = "";
    if (parts[0] === "commander" && isLoggedInCommander()) {
      if (tab === "settings") place = "settings";
      else if (tab === "overview") place = "overview";
    }
    var existing = Array.prototype.slice.call(main.querySelectorAll("[data-admin-it]"));
    if (!full || !place) { existing.forEach(function (el) { el.remove(); }); return; }
    if (main.querySelector("#adminItCard-" + place)) return;
    existing.forEach(function (el) { el.remove(); });
    if (place === "settings") {
      var grid = main.querySelector(".grid.grid-2");
      if (grid) grid.insertAdjacentHTML("beforeend", adminItCard(place));
      else main.insertAdjacentHTML("beforeend", adminItCard(place));
    } else {
      var tabs = main.querySelector(".cmd-tabs");
      if (tabs) tabs.insertAdjacentHTML("afterend", adminItCard(place));
    }
  }

  var studyQuery = "";
  function unitMatches(u, q) {
    if (!q) return true;
    var hay = [u.title, u.summary, u.topic];
    (u.notes || []).forEach(function (n) { hay.push(n.heading); hay = hay.concat(n.points); (n.citations || []).forEach(function (c) { hay.push(c.label); }); });
    u.cards.forEach(function (c) { hay.push(c.front, c.back, c.citation && c.citation.label); });
    u.questions.forEach(function (x) { hay.push(x.prompt, x.explanation, x.citation && x.citation.label); });
    var text = hay.join(" ").toLowerCase();
    return q.toLowerCase().split(/\s+/).filter(Boolean).every(function (w) { return text.indexOf(w) >= 0; });
  }
  function viewStudy() {
    main.innerHTML = duiHandbookCard("study") +
      pageHead("Study Materials Hub", "Virginia academy study units", "Thirty-five units covering constitutional law, Virginia criminal law, procedure, and professionalism. Every unit is open.") +
      '<div class="toolbar"><label class="field grow">Search study materials<input type="search" id="studySearch" placeholder="Search topics, rules, statutes, or cases (e.g., Edwards, § 18.2-57.2, burglary)" value="' + esc(studyQuery) + '"></label></div>' +
      '<div id="studyResults"></div>';
    var input = document.getElementById("studySearch");
    input.addEventListener("input", function () { studyQuery = input.value; renderStudyResults(); });
    renderStudyResults();
  }
  function renderStudyResults() {
    var box = document.getElementById("studyResults");
    var q = studyQuery.trim();
    var html = "";
    var total = 0;
    GROUPS.forEach(function (g) {
      var units = g.units.map(unitById).filter(Boolean).filter(function (u) { return unitMatches(u, q); });
      if (!units.length) return;
      total += units.length;
      html += '<section class="group"><div class="group-head"><h2>' + esc(g.title) + '</h2><span class="muted small">' + units.length + " unit" + (units.length === 1 ? "" : "s") + "</span></div><div class=\"unit-list\">" +
        units.map(unitCard).join("") + "</div></section>";
    });
    var grouped = {};
    GROUPS.forEach(function (g) { g.units.forEach(function (id) { grouped[id] = true; }); });
    var others = DATA.units.filter(function (u) { return !grouped[u.id] && unitMatches(u, q); });
    if (others.length) { total += others.length; html += '<section class="group"><div class="group-head"><h2>Additional units</h2></div><div class="unit-list">' + others.map(unitCard).join("") + "</div></section>"; }
    if (!total) html = '<div class="card empty">No study material matches “' + esc(q) + '”.</div>';
    else if (q) html = '<p class="muted small">' + total + " unit" + (total === 1 ? "" : "s") + " match “" + esc(q) + "”.</p>" + html;
    box.innerHTML = html;
  }
  function unitCard(u) {
    var m = unitMastery(u);
    var card = '<a class="unit-card" href="#/unit/' + esc(u.id) + '"><div class="unit-num">' + u.number + '</div><div><h3>' + esc(u.title) + "</h3><p>" + esc(u.summary) + '</p><div class="unit-meta">' +
      '<span class="chip">' + (u.notes || []).length + ' notes</span><span class="chip">' + u.cards.length + ' cards</span><span class="chip">' + u.questions.length + " questions</span>" +
      (state.readUnits[u.id] ? '<span class="chip ok">Read</span>' : "") +
      '<div class="progress" title="Mastery ' + m.overall + '%"><span style="width:' + m.overall + '%"></span></div><span class="muted small">' + m.overall + "%</span></div></div></a>";
    var videoLinks = window.AcademyVideos && window.AcademyVideos.unitLinks ? window.AcademyVideos.unitLinks(u, false) : "";
    return videoLinks ? '<div class="unit-video-card">' + card + videoLinks + "</div>" : card;
  }

  function viewUnit(id, tab) {
    var u = unitById(id);
    if (!u) { main.innerHTML = '<div class="card empty">Unit not found. <a href="#/study">Back to study materials</a></div>'; return; }
    tab = tab || "notes";
    var m = unitMastery(u);
    var tabs = [["notes", "Study notes"], ["cards", "Flashcards"], ["quiz", "Practice questions"]];
    var body = "";
    if (tab === "cards") {
      body = '<p class="muted">Review this unit\'s flashcards.</p><a class="btn" href="#/flashcards/' + esc(u.id) + '">Open ' + u.cards.length + " flashcards</a>" +
        '<div style="margin-top:18px">' + u.cards.map(function (c) {
          return '<div class="note"><h3>' + esc(c.front) + "</h3><p>" + esc(c.back) + "</p>" + citeHtml(c.citation) + "</div>";
        }).join("") + "</div>";
    } else if (tab === "quiz") {
      body = '<p class="muted">' + u.questions.length + " multiple-choice questions with explanations and citations.</p>" +
        '<div class="btn-row"><button class="btn" data-action="start-unit-quiz" data-unit="' + esc(u.id) + '">Start unit quiz (untimed)</button><button class="btn secondary" data-action="start-unit-quiz-timed" data-unit="' + esc(u.id) + '">Start timed unit quiz</button></div>' +
        (m.quiz ? '<p style="margin-top:14px">Last score: <b>' + m.quiz.correct + " / " + m.quiz.total + "</b> (" + m.quizPct + "%)</p>" : "");
    } else {
      var notes = u.notes || [];
      body = notes.length ? notes.map(function (n) {
        return '<div class="note"><h3>' + esc(n.heading) + "</h3><ul>" + n.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>" +
          (n.citations || []).map(citeHtml).join("") + "</div>";
      }).join("") : '<p class="muted">Study notes for this unit are covered in the flashcards.</p>';
      body += '<div class="btn-row" style="margin-top:10px"><button class="btn ' + (state.readUnits[u.id] ? "secondary" : "") + '" data-action="toggle-read" data-unit="' + esc(u.id) + '">' + (state.readUnits[u.id] ? "Marked as read ✓" : "Mark unit as read") + "</button>" +
        '<a class="btn secondary" href="#/flashcards/' + esc(u.id) + '">Study flashcards</a><button class="btn secondary" data-action="start-unit-quiz" data-unit="' + esc(u.id) + '">Take unit quiz</button></div>';
    }
    main.innerHTML = '<p><a href="#/study">← Study materials</a></p>' +
      pageHead("Unit " + u.number + " · " + u.topic, u.title, esc(u.summary)) +
      (window.AcademyVideos && window.AcademyVideos.unitLinks ? window.AcademyVideos.unitLinks(u, true) : "") +
      '<div class="stat-row"><div class="stat"><b>' + m.overall + '%</b><span>Unit mastery</span></div><div class="stat"><b>' + m.known + " / " + m.cards + '</b><span>Flashcards known</span></div><div class="stat"><b>' + (m.quiz ? m.quizPct + "%" : "—") + '</b><span>Last quiz score</span></div><div class="stat"><b>' + (u.notes || []).length + '</b><span>Study-note sections</span></div></div>' +
      '<div class="tabs" role="tablist">' + tabs.map(function (t) {
        return '<a role="tab" href="#/unit/' + esc(u.id) + "/" + t[0] + '"' + (t[0] === tab ? ' aria-selected="true" class="active"' : ' aria-selected="false"') + ">" + t[1] + "</a>";
      }).join("") + "</div>" +
      '<div class="card">' + body + "</div>";
  }

  /* ---------------- Schedule view ---------------- */
  var schedFilter = { week: "all", type: "all", status: "all", q: "" };
  function viewSchedule() {
    var s = displaySchedule();
    var C = window.AcademyCore;
    var session = state.academy && state.academy.session || (C && C.defaultAcademy().session);
    var weeks = [];
    s.items.forEach(function (i) { if (weeks.indexOf(i.week) < 0) weeks.push(i.week); });
    weeks.sort(function (a, b) { return a - b; });
    main.innerHTML = pageHead("Recruit Schedule & Session Tracker", "Schedule tracker", "Session: <b id=\"sessionName\">" + esc(s.sessionName || "Session schedule") + "</b>. Add, edit, check off, filter, and import or export schedules as JSON so each class can load its own calendar.",
      '<button class="btn" data-action="sched-add">Add item</button><button class="btn secondary" data-action="sched-rename">Rename session</button>') +
      '<div class="card" style="margin-bottom:16px"><div class="btn-row">' +
      '<button class="btn secondary small" data-action="sched-export">Export schedule (JSON)</button>' +
      '<button class="btn secondary small" data-action="sched-import">Import schedule (JSON)</button>' +
      '<button class="btn secondary small" data-action="sched-template">Download blank template</button>' +
      '<button class="btn secondary small" data-action="sched-reset">Restore sample template</button>' +
      '<button class="btn danger small" data-action="sched-clear">Clear all items</button>' +
      "</div>" + (s.note ? '<p class="muted small" style="margin:10px 0 0">' + esc(s.note) + "</p>" : "") + "</div>" +
      '<div class="sched-summary" id="schedSummary"></div>' +
      '<div class="toolbar">' +
      '<label class="field grow">Search<input type="search" id="schedQ" placeholder="Search schedule" value="' + esc(schedFilter.q) + '"></label>' +
      '<label class="field">Week<select id="schedWeek"><option value="all">All weeks</option>' + weeks.map(function (w) { return '<option value="' + esc(w) + '"' + (String(schedFilter.week) === String(w) ? " selected" : "") + ">Week " + esc(w) + (C ? " (" + esc(C.scheduleWeekRange(w, s.items, session).short) + ")" : "") + "</option>"; }).join("") + "</select></label>" +
      '<label class="field">Type<select id="schedType"><option value="all">All types</option>' + TYPES.map(function (t) { return '<option value="' + t[0] + '"' + (schedFilter.type === t[0] ? " selected" : "") + ">" + t[1] + "</option>"; }).join("") + "</select></label>" +
      '<label class="field">Status<select id="schedStatus"><option value="all">All</option><option value="open"' + (schedFilter.status === "open" ? " selected" : "") + '>Not completed</option><option value="done"' + (schedFilter.status === "done" ? " selected" : "") + ">Completed</option></select></label>" +
      "</div>" +
      '<div class="legend">' + [["#1d4e89", "Class"], ["#0f766e", "PT session"], ["#7c3aed", "Practical"], ["#b45309", "Written exam"], ["#475569", "Reading"], ["#94a3b8", "Other"]].map(function (l) { return '<span style="--c:' + l[0] + '">' + l[1] + "</span>"; }).join("") + "</div>" +
      '<div id="schedList"></div>';
    document.getElementById("schedQ").addEventListener("input", function (e) { schedFilter.q = e.target.value; renderSchedList(); });
    document.getElementById("schedWeek").addEventListener("change", function (e) { schedFilter.week = e.target.value; renderSchedList(); });
    document.getElementById("schedType").addEventListener("change", function (e) { schedFilter.type = e.target.value; renderSchedList(); });
    document.getElementById("schedStatus").addEventListener("change", function (e) { schedFilter.status = e.target.value; renderSchedList(); });
    renderSchedList();
  }
  function renderSchedList() {
    var s = displaySchedule();
    var C = window.AcademyCore;
    var session = state.academy && state.academy.session || (C && C.defaultAcademy().session);
    var curDayDate = "";
    var weekSelect = document.getElementById("schedWeek");
    if (C && weekSelect) {
      Array.prototype.forEach.call(weekSelect.options, function (opt) {
        if (opt.value !== "all") opt.textContent = "Week " + opt.value + " (" + C.scheduleWeekRange(Number(opt.value), s.items, session).short + ")";
      });
    }
    var done = s.items.filter(function (i) { return i.done; }).length;
    var exams = s.items.filter(function (i) { return i.type === "exam"; }).length;
    var practicals = s.items.filter(function (i) { return i.type === "practical"; }).length;
    var sum = document.getElementById("schedSummary");
    if (sum) sum.innerHTML =
      '<div class="stat"><b>' + pct(done, s.items.length) + '%</b><span>Completed</span><div class="progress" style="margin-top:8px"><span style="width:' + pct(done, s.items.length) + '%"></span></div></div>' +
      '<div class="stat"><b>' + s.items.length + '</b><span>Scheduled items</span></div>' +
      '<div class="stat"><b>' + exams + '</b><span>Written exams</span></div>' +
      '<div class="stat"><b>' + practicals + '</b><span>Practicals</span></div>';
    var q = schedFilter.q.trim().toLowerCase();
    var items = sortItems(s.items).filter(function (i) {
      if (schedFilter.week !== "all" && String(i.week) !== String(schedFilter.week)) return false;
      if (schedFilter.type !== "all" && i.type !== schedFilter.type) return false;
      if (schedFilter.status === "open" && i.done) return false;
      if (schedFilter.status === "done" && !i.done) return false;
      if (q && (i.title + " " + i.notes + " " + i.location + " " + i.day).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var list = document.getElementById("schedList");
    if (!list) return;
    if (!s.items.length) { list.innerHTML = '<div class="card empty">The schedule is empty. Use <b>Add item</b> or <b>Import schedule (JSON)</b>, or restore the sample template.</div>'; return; }
    if (!items.length) { list.innerHTML = '<div class="card empty">No schedule items match these filters.</div>'; return; }
    var html = "";
    var curWeek = null, curDay = null;
    var holidayRows = function (week, fromIdx, toIdx) {
      if (!C || !state.academy) return "";
      var out = "";
      var mon = C.mondayOf(C.scheduleWeekRange(week, s.items, session).start);
      for (var d = fromIdx; d < toIdx; d++) {
        var date = C.addDays(mon, d);
        var hol = C.closureOn(date, state.academy);
        if (!hol) continue;
        if (s.items.some(function (x) { return Number(x.week) === Number(week) && x.day === DAYS[d]; })) continue;
        out += '<div class="day-head holiday-day" data-date="' + esc(date) + '"><span>' + esc(DAYS[d]) + '</span> <span class="day-date">· ' + esc(C.calendarDateLabel(date, true)) + '</span></div>' +
          '<div class="sched-item sched-holiday" data-holiday="' + esc(date) + '"><div class="sched-time">All day</div><div class="sched-main"><div class="sched-title">' + esc(hol.name) + ' — Holiday (Off)</div><div class="sched-sub"><span class="chip holiday-chip">Holiday · No classes</span><span>' + esc(hol.scope || "") + '</span></div></div></div>';
      }
      return out;
    };
    items.forEach(function (i) {
      if (i.week !== curWeek) {
        if (curWeek !== null) html += holidayRows(curWeek, curDay ? DAYS.indexOf(curDay) + 1 : 0, 5) + "</section>";
        curWeek = i.week; curDay = null;
        var wk = s.items.filter(function (x) { return x.week === i.week; });
        html += '<section class="week-block" data-week="' + esc(i.week) + '"><div class="week-head"><h2>Week ' + esc(i.week) + (C ? ' <span class="week-dates">· ' + esc(C.scheduleWeekRange(i.week, s.items, session).full) + "</span>" : "") + '</h2><span class="muted small">' + wk.filter(function (x) { return x.done; }).length + " of " + wk.length + " completed</span></div>";
      }
      if (i.day !== curDay) {
        var prevIdx = curDay ? DAYS.indexOf(curDay) + 1 : 0;
        if (DAYS.indexOf(i.day) > prevIdx) html += holidayRows(i.week, prevIdx, Math.min(5, DAYS.indexOf(i.day)));
        curDay = i.day;
        curDayDate = C ? C.scheduleDayDate(i, s.items, session) : "";
        html += '<div class="day-head"' + (C ? ' data-date="' + esc(curDayDate) + '"' : "") + '><span>' + esc(i.day) + "</span>" +
          (C ? ' <span class="day-date">· ' + esc(C.calendarDateLabel(curDayDate, true)) + "</span>" : "") + "</div>";
      }
      var u = i.unitId ? unitById(i.unitId) : null;
      html += '<div class="sched-item type-' + esc(i.type) + (i.done ? " done" : "") + '" data-id="' + esc(i.id) + '">' +
        '<input type="checkbox" data-action="sched-toggle" data-id="' + esc(i.id) + '"' + (i.done ? " checked" : "") + ' aria-label="Mark ' + esc(i.title) + ' completed">' +
        '<div class="sched-time">' + esc(i.start || "—") + (i.end ? "–" + esc(i.end) : "") + (i.date && (!C || i.date !== curDayDate) ? '<div class="muted small sched-override-date">' + (C && C.parseISO(i.date) ? "Custom date: " + esc(C.calendarDateLabel(C.itemDate(i, session), true)) : esc(i.date)) + "</div>" : "") + "</div>" +
        '<div class="sched-main"><div class="sched-title">' + esc(i.title) + '</div><div class="sched-sub"><span class="chip">' + esc(typeLabel(i.type)) + "</span>" +
        (i.instructor ? '<span class="sched-instructor">Instructor: ' + esc(i.instructor) + '</span>' : '') + (i.location ? "<span>" + esc(i.location) + "</span>" : "") + (i.notes ? "<span>" + esc(i.notes) + "</span>" : "") +
        (u ? '<a href="#/unit/' + esc(u.id) + '">Study: Unit ' + u.number + " · " + esc(u.title) + "</a>" : "") + "</div></div>" +
        '<div class="sched-actions btn-row"><button class="btn secondary small" data-action="sched-edit" data-id="' + esc(i.id) + '">Edit</button><button class="btn danger small" data-action="sched-delete" data-id="' + esc(i.id) + '">Delete</button></div>' +
        "</div>";
    });
    if (curWeek !== null) html += holidayRows(curWeek, curDay ? DAYS.indexOf(curDay) + 1 : 0, 5) + "</section>";
    list.innerHTML = html;
  }

  function openModal(html) {
    var root = document.getElementById("modalRoot");
    root.innerHTML = '<div class="modal-backdrop" data-action="modal-close"><div class="modal" role="dialog" aria-modal="true">' + html + "</div></div>";
    var first = root.querySelector("input, select, textarea, button");
    if (first) first.focus();
  }
  function closeModal() { document.getElementById("modalRoot").innerHTML = ""; }

  function schedForm(item) {
    var it = item || { week: 1, day: "Monday", date: "", start: "08:00", end: "09:00", type: "class", title: "", unitId: "", location: "", notes: "" };
    openModal("<h2>" + (item ? "Edit schedule item" : "Add schedule item") + '</h2><form id="schedForm" data-id="' + (item ? esc(item.id) : "") + '"><div class="form-grid">' +
      '<label class="field full">Title<input type="text" name="title" required maxlength="160" value="' + esc(it.title) + '"></label>' +
      '<label class="field">Week<input type="number" name="week" min="1" max="60" value="' + esc(it.week) + '"></label>' +
      '<label class="field">Day<select name="day">' + DAYS.map(function (d) { return "<option" + (d === it.day ? " selected" : "") + ">" + d + "</option>"; }).join("") + "</select></label>" +
      '<label class="field">Date (optional)<input type="date" name="date" value="' + esc(it.date) + '"></label>' +
      '<label class="field">Type<select name="type">' + TYPES.map(function (t) { return '<option value="' + t[0] + '"' + (t[0] === it.type ? " selected" : "") + ">" + t[1] + "</option>"; }).join("") + "</select></label>" +
      '<label class="field">Start<input type="time" name="start" value="' + esc(it.start) + '"></label>' +
      '<label class="field">End<input type="time" name="end" value="' + esc(it.end) + '"></label>' +
      '<label class="field">Location (optional)<input type="text" name="location" maxlength="120" value="' + esc(it.location) + '"></label>' +
      '<label class="field">Instructor(s) (optional)<input type="text" name="instructor" maxlength="120" placeholder="e.g., MPO Kushner, Squad Leaders" value="' + esc(it.instructor || "") + '"></label>' +
      '<label class="field">Linked study unit<select name="unitId"><option value="">None</option>' + DATA.units.map(function (u) { return '<option value="' + esc(u.id) + '"' + (u.id === it.unitId ? " selected" : "") + ">Unit " + u.number + " · " + esc(u.title) + "</option>"; }).join("") + "</select></label>" +
      '<label class="field full">Notes (optional)<textarea name="notes" maxlength="600">' + esc(it.notes) + "</textarea></label>" +
      '</div><div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button type="submit" class="btn">Save item</button></div></form>');
  }

  /* ---------------- Exams ---------------- */
  var quiz = null;
  var examSetup = { scope: "all", count: "20", timed: "no", minutes: "20" };

  function allQuestions() {
    var out = [];
    DATA.units.forEach(function (u) { u.questions.forEach(function (q) { out.push({ q: q, unit: u }); }); });
    return out;
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function weakUnits() {
    return DATA.units.filter(function (u) {
      var missedHere = u.questions.some(function (q) { return state.missed[q.id]; });
      var s = state.quizzes[u.id];
      return missedHere || (s && s.total && s.correct / s.total < 0.8);
    });
  }
  function viewExams() {
    if (quiz && !quiz.finished) { renderQuiz(); return; }
    if (quiz && quiz.finished) { renderResults(); return; }
    var missedCount = Object.keys(state.missed).length;
    var weak = weakUnits();
    main.innerHTML = pageHead("Interactive Practice Exams", "Practice exams", "Choose a unit or a mixed exam, timed or untimed. Every answer shows an explanation with its Virginia statutory or constitutional citation.") +
      '<div class="quiz-setup"><div class="card"><h2>Set up an exam</h2>' +
      '<div class="form-grid">' +
      '<label class="field full">Question set<select id="examScope"><option value="all">Mixed exam — all units</option><option value="weak">Weak-area review' + (missedCount ? " (" + missedCount + " missed question" + (missedCount === 1 ? "" : "s") + ")" : "") + "</option>" +
      DATA.units.map(function (u) { return '<option value="' + esc(u.id) + '">Unit ' + u.number + " · " + esc(u.title) + "</option>"; }).join("") + "</select></label>" +
      '<label class="field">Number of questions<select id="examCount"><option value="10">10</option><option value="20" selected>20</option><option value="35">35</option><option value="all">All available</option></select></label>' +
      '<label class="field">Timing<select id="examTimed"><option value="no">Untimed</option><option value="yes">Timed</option></select></label>' +
      '<label class="field">Minutes (timed)<select id="examMinutes"><option value="10">10</option><option value="20" selected>20</option><option value="30">30</option><option value="45">45</option></select></label>' +
      "</div>" +
      '<div class="btn-row" style="margin-top:16px"><button class="btn" data-action="exam-start">Start exam</button></div>' +
      '<p class="muted small" style="margin-top:12px">Weak-area review draws from questions answered incorrectly and units with a last score below 80%.</p>' +
      "</div>" +
      '<div class="card"><h2>Recent attempts</h2>' + (state.attempts.length ? state.attempts.slice(-6).reverse().map(function (a) {
        return '<div class="mastery-row"><div><b>' + esc(a.label) + '</b><div class="muted small">' + esc(new Date(a.at).toLocaleString()) + (a.timed ? " · timed" : "") + '</div></div><div class="progress"><span style="width:' + pct(a.correct, a.total) + '%"></span></div><div><b>' + a.correct + "/" + a.total + "</b></div></div>";
      }).join("") : '<p class="muted">No exams taken yet.</p>') + "</div></div>" +
      '<div class="card" style="margin-top:16px"><h2>Mastery by unit</h2>' +
      (weak.length ? '<p class="muted small">Units to review: ' + weak.map(function (u) { return "Unit " + u.number; }).join(", ") + "</p>" : "") +
      DATA.units.map(function (u) {
        var m = unitMastery(u);
        return '<div class="mastery-row"><div><a href="#/unit/' + esc(u.id) + '">Unit ' + u.number + " · " + esc(u.title) + '</a></div><div class="progress"><span style="width:' + (m.quizPct === null ? 0 : m.quizPct) + '%"></span></div><div>' + (m.quiz ? "<b>" + m.quizPct + "%</b>" : '<span class="muted">—</span>') + "</div></div>";
      }).join("") + "</div>";
    document.getElementById("examScope").value = examSetup.scope;
  }

  function startExam(scope, count, timed, minutes) {
    var pool = [];
    var label = "";
    if (scope === "all") { pool = allQuestions(); label = "Mixed exam — all units"; }
    else if (scope === "weak") {
      var weakIds = {};
      weakUnits().forEach(function (u) { weakIds[u.id] = true; });
      pool = allQuestions().filter(function (x) { return state.missed[x.q.id] || weakIds[x.unit.id]; });
      label = "Weak-area review";
      if (!pool.length) { toast("No weak areas yet. Take an exam first."); return; }
    } else {
      var u = unitById(scope);
      if (!u) return;
      pool = u.questions.map(function (q) { return { q: q, unit: u }; });
      label = "Unit " + u.number + " · " + u.title;
    }
    if (UI) pool = UI.questionFilter(pool);
    if (!pool.length) { toast("No unlocked questions are available for this exam."); return; }
    pool = shuffle(pool);
    if (count !== "all") pool = pool.slice(0, Math.min(parseInt(count, 10) || 20, pool.length));
    quiz = {
      label: label, scope: scope, items: pool, index: 0, answers: [], selected: null, checked: false, finished: false,
      timed: timed, secondsLeft: timed ? (parseInt(minutes, 10) || 20) * 60 : 0, startedAt: Date.now()
    };
    if (quiz.timed) {
      clearInterval(startExam._timer);
      startExam._timer = setInterval(function () {
        if (!quiz || quiz.finished) { clearInterval(startExam._timer); return; }
        quiz.secondsLeft--;
        var el = document.getElementById("timer");
        if (el) { el.textContent = fmtTime(quiz.secondsLeft); el.classList.toggle("low", quiz.secondsLeft <= 60); }
        if (quiz.secondsLeft <= 0) { clearInterval(startExam._timer); finishQuiz(true); }
      }, 1000);
    }
    if (location.hash.indexOf("#/exams") !== 0) location.hash = "#/exams"; else renderQuiz();
  }
  function fmtTime(s) { s = Math.max(0, s); var m = Math.floor(s / 60); var r = s % 60; return m + ":" + (r < 10 ? "0" : "") + r; }

  function renderQuiz() {
    var item = quiz.items[quiz.index];
    var q = item.q;
    var letters = ["A", "B", "C", "D"];
    main.innerHTML = pageHead("Practice Exam", quiz.label, "") +
      '<div class="card"><div class="q-meta"><span>Question ' + (quiz.index + 1) + " of " + quiz.items.length + " · Unit " + item.unit.number + "</span>" +
      (quiz.timed ? '<span class="timer' + (quiz.secondsLeft <= 60 ? " low" : "") + '" id="timer">' + fmtTime(quiz.secondsLeft) + "</span>" : "<span>Untimed</span>") + "</div>" +
      '<div class="progress" style="margin-bottom:18px"><span style="width:' + pct(quiz.index + (quiz.checked ? 1 : 0), quiz.items.length) + '%"></span></div>' +
      '<div class="q-prompt">' + esc(q.prompt) + "</div>" +
      q.choices.map(function (c, i) {
        var cls = "choice";
        if (quiz.checked) { if (i === q.correctIndex) cls += " correct"; else if (i === quiz.selected) cls += " wrong"; }
        else if (i === quiz.selected) cls += "";
        return '<button class="' + cls + '" data-action="quiz-select" data-i="' + i + '"' + (quiz.checked ? " disabled" : "") + (quiz.selected === i && !quiz.checked ? ' style="border-color:#0f172a;background:#f1f5f9"' : "") + '><span class="letter">' + letters[i] + "</span><span>" + esc(c) + "</span></button>";
      }).join("") +
      (quiz.checked ? '<div class="explain" role="status"><b>' + (quiz.selected === q.correctIndex ? "Correct." : quiz.selected === null ? "Not answered. Correct answer: " + letters[q.correctIndex] + "." : "Incorrect. Correct answer: " + letters[q.correctIndex] + ".") + "</b><p style=\"margin:6px 0\">" + esc(q.explanation) + "</p>" + citeHtml(q.citation) + "</div>" : "") +
      '<div class="btn-row" style="margin-top:16px;justify-content:space-between"><button class="btn secondary" data-action="quiz-quit">End exam</button>' +
      (quiz.checked ? '<button class="btn" data-action="quiz-next">' + (quiz.index + 1 < quiz.items.length ? "Next question" : "See results") + "</button>" : '<button class="btn" data-action="quiz-check"' + (quiz.selected === null ? " disabled" : "") + ">Check answer</button>") +
      "</div></div>";
  }

  function finishQuiz(timeUp) {
    if (!quiz || quiz.finished) return;
    if (quiz.checked === false && quiz.selected !== null && !timeUp) { /* ignore */ }
    // record unanswered current question if time ran out
    if (quiz.answers.length === quiz.index) {
      var cur = quiz.items[quiz.index].q;
      quiz.answers.push({ id: cur.id, selected: quiz.checked ? quiz.selected : null, correct: quiz.checked && quiz.selected === cur.correctIndex });
    }
    clearInterval(startExam._timer);
    var correct = quiz.answers.filter(function (a) { return a.correct; }).length;
    quiz.correct = correct;
    quiz.finished = true;
    quiz.timeUp = !!timeUp;
    var total = quiz.items.length;
    state.attempts.push({ label: quiz.label, correct: correct, total: total, timed: quiz.timed, at: new Date().toISOString() });
    if (state.attempts.length > 50) state.attempts = state.attempts.slice(-50);
    if (quiz.scope !== "all" && quiz.scope !== "weak") state.quizzes[quiz.scope] = { correct: correct, total: total, at: new Date().toISOString() };
    else {
      var byUnit = {};
      quiz.items.forEach(function (it, idx) {
        var a = quiz.answers[idx];
        var k = it.unit.id;
        byUnit[k] = byUnit[k] || { correct: 0, total: 0 };
        byUnit[k].total++;
        if (a && a.correct) byUnit[k].correct++;
      });
      Object.keys(byUnit).forEach(function (k) { state.quizzes[k] = { correct: byUnit[k].correct, total: byUnit[k].total, at: new Date().toISOString() }; });
    }
    save();
    renderResults();
  }

  function renderResults() {
    var total = quiz.items.length;
    var letters = ["A", "B", "C", "D"];
    var score = pct(quiz.correct, total);
    main.innerHTML = pageHead("Practice Exam Results", quiz.label, quiz.timeUp ? "Time expired. Unanswered questions are counted as incorrect." : "") +
      '<div class="card" style="text-align:center;margin-bottom:16px"><div class="result-score" id="resultScore">' + quiz.correct + " / " + total + '</div><p class="muted">' + score + "% correct</p>" +
      '<div class="btn-row" style="justify-content:center"><button class="btn" data-action="exam-again">New exam</button>' + (Object.keys(state.missed).length ? '<button class="btn secondary" data-action="exam-weak">Review weak areas</button>' : "") + '<a class="btn secondary" href="#/study">Back to study materials</a></div></div>' +
      '<div class="card"><h2>Answer review</h2>' + quiz.items.map(function (it, idx) {
        var a = quiz.answers[idx] || { selected: null, correct: false };
        var q = it.q;
        return '<div class="review-item"><div class="btn-row" style="margin-bottom:6px"><span class="chip ' + (a.correct ? "ok" : "bad") + '">' + (a.correct ? "Correct" : "Incorrect") + '</span><span class="chip">Unit ' + it.unit.number + "</span></div>" +
          "<p><b>" + (idx + 1) + ". " + esc(q.prompt) + "</b></p>" +
          '<p class="small">Your answer: ' + (a.selected === null ? "<i>Not answered</i>" : letters[a.selected] + ". " + esc(q.choices[a.selected])) + "<br>Correct answer: " + letters[q.correctIndex] + ". " + esc(q.choices[q.correctIndex]) + "</p>" +
          '<p class="small">' + esc(q.explanation) + "</p>" + citeHtml(q.citation) + "</div>";
      }).join("") + "</div>";
  }

  /* ---------------- Flashcards ---------------- */
  var deck = { unit: "all", filter: "all", index: 0, flipped: false, order: null };
  function buildDeck() {
    var cards = [];
    DATA.units.forEach(function (u) {
      if (deck.unit !== "all" && u.id !== deck.unit) return;
      u.cards.forEach(function (c) { cards.push({ c: c, u: u }); });
    });
    if (deck.filter === "review") cards = cards.filter(function (x) { return !state.known[x.c.id]; });
    if (deck.filter === "known") cards = cards.filter(function (x) { return state.known[x.c.id]; });
    if (UI) cards = UI.deckFilter(cards);
    return cards;
  }
  function viewFlashcards(unitId) {
    if (unitId && unitById(unitId) && deck.unit !== unitId) { deck.unit = unitId; deck.index = 0; deck.flipped = false; }
    var cards = buildDeck();
    if (deck.index >= cards.length) deck.index = Math.max(0, cards.length - 1);
    var knownTotal = 0, total = 0;
    DATA.units.forEach(function (u) { if (deck.unit !== "all" && u.id !== deck.unit) return; u.cards.forEach(function (c) { total++; if (state.known[c.id]) knownTotal++; }); });
    var cur = cards[deck.index];
    var cardHtml;
    if (!cur) cardHtml = '<div class="card empty">No flashcards match this filter.</div>';
    else if (!deck.flipped) cardHtml = '<div class="flashcard" data-action="card-flip" role="button" tabindex="0" aria-label="Show answer"><div class="side">Question · Unit ' + cur.u.number + " · Card " + (deck.index + 1) + " of " + cards.length + '</div><div class="text">' + esc(cur.c.front) + '</div><p class="muted small" style="margin-top:18px">Tap the card to reveal the answer</p></div>';
    else cardHtml = '<div class="flashcard back" data-action="card-flip" role="button" tabindex="0" aria-label="Show question"><div class="side" style="text-align:center">Answer · Unit ' + cur.u.number + " · " + esc(cur.u.title) + '</div><div class="text">' + esc(cur.c.back) + "</div>" + citeHtml(cur.c.citation) + "</div>";
    main.innerHTML = pageHead("Flashcards", "Flashcards", "Flip each card, then mark it known or keep it in review. Progress is saved on this device.") +
      '<div class="toolbar"><label class="field grow">Unit<select id="deckUnit"><option value="all">All units</option>' + DATA.units.map(function (u) { return '<option value="' + esc(u.id) + '"' + (deck.unit === u.id ? " selected" : "") + ">Unit " + u.number + " · " + esc(u.title) + "</option>"; }).join("") + "</select></label>" +
      '<label class="field">Show<select id="deckFilter"><option value="all">All cards</option><option value="review"' + (deck.filter === "review" ? " selected" : "") + '>Needs review</option><option value="known"' + (deck.filter === "known" ? " selected" : "") + ">Known</option></select></label>" +
      '<button class="btn secondary" data-action="deck-shuffle">Shuffle</button></div>' +
      '<div class="flash-wrap"><div class="flash-progress"><div class="muted small">' + knownTotal + " of " + total + ' marked known</div><div class="progress"><span style="width:' + pct(knownTotal, total) + '%"></span></div><div><b>' + pct(knownTotal, total) + "%</b></div></div>" +
      cardHtml +
      (cur ? '<div class="flash-controls"><button class="btn secondary" data-action="card-prev">← Previous</button><div class="btn-row"><button class="btn secondary" data-action="card-review" data-id="' + esc(cur.c.id) + '">Needs review</button><button class="btn gold" data-action="card-known" data-id="' + esc(cur.c.id) + '">' + (state.known[cur.c.id] ? "Known ✓" : "Mark known") + '</button></div><button class="btn secondary" data-action="card-next">Next →</button></div>' : "") +
      "</div>";
    document.getElementById("deckUnit").addEventListener("change", function (e) { deck.unit = e.target.value; deck.index = 0; deck.flipped = false; viewFlashcards(); });
    document.getElementById("deckFilter").addEventListener("change", function (e) { deck.filter = e.target.value; deck.index = 0; deck.flipped = false; viewFlashcards(); });
  }

  /* ---------------- Reference ---------------- */
  var refQuery = "";
  function viewReference() {
    main.innerHTML = pledgeCard("reference") +
      duiHandbookCard("reference") +
      pageHead("Reference & Handbook", "Reference & handbook", "Quick-reference guides drawn from the Virginia Law Enforcement &amp; Sheriff's Office Handbook, the full handbook PDF, and official source links.") +
      '<div class="handbook-banner"><div class="handbook-cover"><b>Virginia Law Enforcement &amp; Sheriff\'s Office</b>Handbook<br>32 pages</div><div><h2>Virginia Law Enforcement &amp; Sheriff\'s Office Handbook</h2><p>Statutes, field procedures, radio communications, emergency resources, and detachable reminder cards. Bundled with this app and available offline once the app has loaded.</p>' +
      '<div class="btn-row"><a class="btn gold" id="handbookOpen" href="' + HANDBOOK_PDF + '" target="_blank" rel="noopener">Open handbook (PDF)</a><a class="btn secondary" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.45)" href="' + HANDBOOK_PDF + '" download>Download PDF</a></div></div></div>' +
      '<div class="toolbar"><label class="field grow">Search quick reference<input type="search" id="refSearch" placeholder="Search reference guides" value="' + esc(refQuery) + '"></label></div>' +
      '<div id="refResults"></div>' +
      '<h2 style="margin-top:26px">Official Reference Library</h2><p class="muted small">External links open official sources and need an internet connection.</p><div class="grid grid-2" id="libGroups"></div>' +
      '';
    document.getElementById("refSearch").addEventListener("input", function (e) { refQuery = e.target.value; renderRef(); });
    renderRef();
    document.getElementById("libGroups").innerHTML = DATA.library.map(function (g) {
      return '<div class="card lib-group"><h3>' + esc(g.title) + "</h3>" + g.entries.map(function (e) {
        return '<div class="lib-entry"><a href="' + esc(e.href) + '" target="_blank" rel="noopener">' + esc(e.title) + "</a><p>" + esc(e.detail) + "</p></div>";
      }).join("") + "</div>";
    }).join("");
  }
  function renderRef() {
    var q = refQuery.trim().toLowerCase();
    var html = DATA.handbook.map(function (s) {
      var rows = s.rows.filter(function (r) { return !q || (s.title + " " + r[0] + " " + r[1]).toLowerCase().indexOf(q) >= 0; });
      if (!rows.length) return "";
      return '<section class="card ref-section"><div class="ref-part">' + esc(s.part) + "</div><h3>" + esc(s.title) + "</h3>" + (s.intro ? '<p class="muted small">' + esc(s.intro) + "</p>" : "") +
        '<table class="ref-table"><tbody>' + rows.map(function (r) { return "<tr><th scope=\"row\">" + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td></tr>"; }).join("") + "</tbody></table></section>";
    }).join("");
    document.getElementById("refResults").innerHTML = html || '<div class="card empty">No reference entries match.</div>';
  }

  /* ---------------- Settings ---------------- */
  function viewSettings() {
    main.innerHTML = pageHead("Backup & Settings", "Backup & settings", "Progress, flashcard status, exam history, and the schedule are stored only on this device.") +
      '<div class="grid grid-2"><div class="card"><h2>Backup and restore</h2><p class="muted">Save a JSON backup of all progress and the current schedule, or restore one.</p><div class="btn-row"><button class="btn" data-action="backup-export">Download backup (JSON)</button><button class="btn secondary" data-action="backup-import">Restore backup (JSON)</button></div></div>' +
      '<div class="card"><h2>Install on a phone</h2><p class="muted"><b>iPhone / iPad:</b> open this app in Safari, tap Share, then <b>Add to Home Screen</b>.</p><p class="muted"><b>Android:</b> open this app in Chrome, tap the menu, then <b>Install app</b> or <b>Add to Home screen</b>.</p><p class="muted small" id="swStatus">Checking offline support…</p></div>' +
      '<div class="card" id="aboutCredit"><h2>About</h2><p>Fairfax County Criminal Justice Academy Prep · 4th Edition.</p><p>Built by <span>ClayFolks</span></p></div>' +
      '<div class="card"><h2>Academy &amp; Training Reference Notice</h2><p><b>Fairfax County Criminal Justice Academy Prep · 4th Edition</b></p><p>' + esc(NOTICE) + '.</p><p class="muted">The Fairfax County Criminal Justice Academy (FCCJA) is an official Virginia Department of Criminal Justice Services (DCJS)–chartered government law enforcement and corrections training academy. It serves its member agencies: the Fairfax County Police Department, Fairfax County Sheriff\'s Office, Town of Vienna Police Department, and Town of Herndon Police Department. Statutory text and agency policies are subject to legislative and administrative updates. Recruits and officers should always verify current statutory language on the Virginia Legislative Information System (law.lis.virginia.gov) and follow current Fairfax County CJA and member-agency General Orders / SOPs.</p></div>' +
      '<div class="card"><h2>Reset</h2><p class="muted">Clear study progress and exam history on this device. The schedule is managed separately in the Schedule tab.</p><button class="btn danger" data-action="reset-progress">Reset study progress</button></div></div>';
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistration().then(function (reg) {
        var el = document.getElementById("swStatus");
        if (el) el.textContent = reg && (reg.active || reg.installing || reg.waiting) ? "Offline support is active: study materials, schedule, exams, flashcards, and the handbook are cached on this device." : "Offline support is not active yet. Serve the app over HTTPS or localhost.";
      });
    }
  }

  /* ---------------- Router ---------------- */
  function route() {
    var r = parseRoute();
    if (window.SessionRecruits) window.SessionRecruits.leave();
    if (window.AgencyAlerts && r.name !== "commander") window.AgencyAlerts.clear();
    if (window.AcademyVideos) window.AcademyVideos.stop();
    var active = r.name;
    if (r.name === "unit") active = "study";
    if (r.name === "settings") active = "";
    renderNav(active);
    if (r.name !== "exams" && quiz && !quiz.finished) { /* keep quiz state but stop timer display updates are fine */ }
    if (!(UI && UI.guard(r))) switch (r.name) {
      case "home": viewHome(); break;
      case "study": viewStudy(); break;
      case "videos": window.AcademyVideos.render(r.a); break;
      case "unit": viewUnit(r.a, r.b); break;
      case "schedule": viewSchedule(); break;
      case "exams": viewExams(); break;
      case "flashcards": viewFlashcards(r.a); break;
      case "reference": viewReference(); break;
      case "settings": viewSettings(); break;
      default: main.innerHTML = '<div class="card empty">Page not found. <a href="#/home">Go home</a></div>';
    }
    if (UI) UI.afterRender(r);
    if (window.SessionRecruits) window.SessionRecruits.afterRender(r);
    if (r.name === "home" || r.name === "reference") {
      var homePledge = main.querySelector(".pledge-card");
      if (homePledge && main.firstElementChild !== homePledge) main.insertBefore(homePledge, main.firstElementChild);
      if (r.name === "reference" && homePledge) {
        var refDui = document.getElementById("duiHandbookSection-reference");
        if (refDui && homePledge.nextElementSibling !== refDui) homePledge.insertAdjacentElement("afterend", refDui);
      }
    }
    window.scrollTo(0, 0);
  }

  /* ---------------- Actions ---------------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-action]");
    if (!t) return;
    var action = t.getAttribute("data-action");
    var id = t.getAttribute("data-id");
    var s;
    if (UI && UI.handleAction(action, t, id)) return;
    if (action === "modal-close") { if (e.target === t || t.tagName === "BUTTON") closeModal(); return; }
    if (action === "toggle-read") { var u = t.getAttribute("data-unit"); state.readUnits[u] = !state.readUnits[u]; save(); route(); return; }
    if (action === "start-unit-quiz") { startExam(t.getAttribute("data-unit"), "all", false, 0); return; }
    if (action === "start-unit-quiz-timed") { startExam(t.getAttribute("data-unit"), "all", true, 10); return; }

    if (action === "sched-add") { schedForm(null); return; }
    if (action === "sched-edit") { s = schedule(); schedForm(s.items.filter(function (i) { return i.id === id; })[0]); return; }
    if (action === "sched-delete") {
      s = schedule();
      var item = s.items.filter(function (i) { return i.id === id; })[0];
      if (item && confirm('Delete "' + item.title + '" from the schedule?')) { s.items = s.items.filter(function (i) { return i.id !== id; }); save(); renderSchedList(); toast("Schedule item deleted."); }
      return;
    }
    if (action === "sched-rename") {
      s = schedule();
      openModal('<h2>Rename session</h2><form id="renameForm"><label class="field">Session name<input type="text" name="sessionName" maxlength="120" value="' + esc(s.sessionName || "") + '"></label><div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button class="btn" type="submit">Save</button></div></form>');
      return;
    }
    if (action === "sched-export") { s = schedule(); download("va-academy-prep-schedule.json", s); toast("Schedule exported."); return; }
    if (action === "sched-template") { download("va-academy-prep-schedule-template.json", DATA.template); return; }
    if (action === "sched-import") {
      pickFile(function (obj) {
        var parsed = parseScheduleImport(obj);
        if (!parsed) { toast("No schedule items found in that file."); return; }
        openModal("<h2>Import schedule</h2><p>Found <b>" + parsed.items.length + "</b> items in “" + esc(parsed.sessionName) + "”.</p><p class=\"muted\">Replace the current schedule, or add these items to it?</p><div class=\"modal-actions\"><button class=\"btn secondary\" data-action=\"modal-close\">Cancel</button><button class=\"btn secondary\" data-action=\"sched-import-merge\">Add to current</button><button class=\"btn\" data-action=\"sched-import-replace\">Replace schedule</button></div>");
        pendingImport = parsed;
      });
      return;
    }
    if (action === "sched-import-replace" || action === "sched-import-merge") {
      if (!pendingImport) { closeModal(); return; }
      s = schedule();
      if (action === "sched-import-replace") state.schedule = pendingImport;
      else { s.items = s.items.concat(pendingImport.items.map(function (i) { i.id = uid("item"); return i; })); }
      pendingImport = null;
      save(); closeModal(); schedFilter = { week: "all", type: "all", status: "all", q: "" }; viewSchedule(); toast("Schedule imported.");
      return;
    }
    if (action === "sched-reset") {
      if (confirm("Reset the Admin Custom Schedule to the Original Standard Routine? A backup of the current custom order is saved so it can be restored.")) { if (window.AcademyCore && state.academy) window.AcademyCore.resetCustomToOriginal(schedule(), state.academy, DATA.template); else state.schedule = JSON.parse(JSON.stringify(DATA.template)); save(); schedFilter = { week: "all", type: "all", status: "all", q: "" }; viewSchedule(); toast("Sample template restored."); }
      return;
    }
    if (action === "sched-clear") {
      if (confirm("Remove all schedule items?")) { s = schedule(); s.items = []; save(); renderSchedList(); toast("Schedule cleared."); }
      return;
    }

    if (action === "exam-start") {
      var scope = document.getElementById("examScope").value;
      examSetup.scope = scope;
      startExam(scope, document.getElementById("examCount").value, document.getElementById("examTimed").value === "yes", document.getElementById("examMinutes").value);
      return;
    }
    if (action === "quiz-select") { if (!quiz.checked) { quiz.selected = parseInt(t.getAttribute("data-i"), 10); renderQuiz(); } return; }
    if (action === "quiz-check") {
      if (quiz.selected === null) return;
      var q = quiz.items[quiz.index].q;
      quiz.checked = true;
      var ok = quiz.selected === q.correctIndex;
      quiz.answers[quiz.index] = { id: q.id, selected: quiz.selected, correct: ok };
      if (ok) delete state.missed[q.id]; else state.missed[q.id] = true;
      save();
      renderQuiz();
      return;
    }
    if (action === "quiz-next") {
      if (quiz.index + 1 < quiz.items.length) { quiz.index++; quiz.selected = null; quiz.checked = false; renderQuiz(); }
      else finishQuiz(false);
      return;
    }
    if (action === "quiz-quit") { if (quiz.answers.length) finishQuiz(false); else { clearInterval(startExam._timer); quiz = null; viewExams(); } return; }
    if (action === "exam-again") { quiz = null; viewExams(); return; }
    if (action === "exam-weak") { quiz = null; startExam("weak", "all", false, 0); return; }

    if (action === "card-flip") { deck.flipped = !deck.flipped; viewFlashcards(); return; }
    if (action === "card-prev") { var c1 = buildDeck(); deck.index = (deck.index - 1 + c1.length) % Math.max(1, c1.length); deck.flipped = false; viewFlashcards(); return; }
    if (action === "card-next") { var c2 = buildDeck(); deck.index = (deck.index + 1) % Math.max(1, c2.length); deck.flipped = false; viewFlashcards(); return; }
    if (action === "card-known") { state.known[id] = true; save(); var c3 = buildDeck(); if (deck.filter !== "known") deck.index = Math.min(deck.index + 1, Math.max(0, c3.length - 1)); deck.flipped = false; viewFlashcards(); return; }
    if (action === "card-review") { delete state.known[id]; save(); var c4 = buildDeck(); deck.index = Math.min(deck.index + 1, Math.max(0, c4.length - 1)); deck.flipped = false; viewFlashcards(); return; }
    if (action === "deck-shuffle") { deck.index = Math.floor(Math.random() * Math.max(1, buildDeck().length)); deck.flipped = false; viewFlashcards(); return; }

    if (action === "backup-export") {
      download("va-academy-prep-backup.json", { format: "va-academy-prep-backup", version: 1, exportedAt: new Date().toISOString(), data: state });
      toast("Backup downloaded.");
      return;
    }
    if (action === "backup-import") {
      pickFile(function (obj) {
        var d = obj && obj.format === "va-academy-prep-backup" ? obj.data : obj;
        if (!d || typeof d !== "object") { toast("That file is not a VA Academy Prep backup."); return; }
        var fresh = defaultState();
        Object.keys(fresh).forEach(function (k) { if (d[k] !== undefined) fresh[k] = d[k]; });
        if (fresh.schedule) { var p = parseScheduleImport(fresh.schedule); fresh.schedule = p; }
        if (window.AcademyCore) window.AcademyCore.migrateStoredState(fresh);
        state = fresh; save(); toast("Backup restored."); route();
      });
      return;
    }
    if (action === "reset-progress") {
      if (confirm("Reset flashcard progress, exam history, and read markers on this device?")) {
        var keep = state.schedule;
        var keepAcademy = state.academy; state = defaultState(); state.schedule = keep; state.academy = keepAcademy; save(); toast("Study progress reset."); route();
      }
      return;
    }
  });
  var pendingImport = null;

  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t && t.matches && t.matches('input[data-action="sched-toggle"]')) {
      var id = t.getAttribute("data-id");
      if (viewedRoutine() === "original" && window.AcademyCore) {
        window.AcademyCore.originalDoneMap(state.academy)["item:" + id] = t.checked;
        save();
        renderSchedList();
        return;
      }
      var s = schedule();
      s.items.forEach(function (i) { if (i.id === id) i.done = t.checked; });
      save();
      renderSchedList();
    }
  });
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (UI && UI.handleSubmit(f)) { e.preventDefault(); return; }
    if (f.id === "schedForm") {
      e.preventDefault();
      var fd = new FormData(f);
      var s = schedule();
      var id = f.getAttribute("data-id");
      var existing = id ? s.items.filter(function (i) { return i.id === id; })[0] : null;
      var raw = { id: id || uid("item"), title: fd.get("title"), week: fd.get("week"), day: fd.get("day"), date: fd.get("date"), start: fd.get("start"), end: fd.get("end"), type: fd.get("type"), unitId: fd.get("unitId"), location: fd.get("location"), notes: fd.get("notes"), instructor: fd.get("instructor") || "", done: existing ? existing.done : false, category: existing ? existing.category : "" };
      var clean = normalizeItem(raw);
      if (!clean) { toast("Enter a title."); return; }
      if (existing) s.items = s.items.map(function (i) { return i.id === id ? clean : i; }); else s.items.push(clean);
      save(); closeModal(); viewSchedule(); toast(existing ? "Schedule item updated." : "Schedule item added.");
    }
    if (f.id === "renameForm") {
      e.preventDefault();
      var name = String(new FormData(f).get("sessionName") || "").trim();
      schedule().sessionName = name || "Session schedule";
      save(); closeModal(); viewSchedule();
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModal();
    if ((e.key === " " || e.key === "Enter") && e.target.classList && e.target.classList.contains("flashcard")) { e.preventDefault(); deck.flipped = !deck.flipped; viewFlashcards(); }
  });
  document.getElementById("modalRoot").addEventListener("click", function (e) {
    if (e.target.classList && e.target.classList.contains("modal-backdrop")) closeModal();
  });

  function updateOnline() { document.getElementById("offlinePill").hidden = navigator.onLine; }
  window.addEventListener("online", updateOnline);
  window.addEventListener("offline", updateOnline);
  updateOnline();

  var INSTALL_TIP_KEY = "va-academy-prep.install-tip-dismissed";
  var deferredInstallPrompt = null;

  function isStandaloneApp() {
    return window.matchMedia("(display-mode: standalone)").matches ||
      window.matchMedia("(display-mode: fullscreen)").matches ||
      window.navigator.standalone === true;
  }
  function isIosDevice() {
    var ua = navigator.userAgent || "";
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }
  function isAndroidDevice() {
    return /Android/i.test(navigator.userAgent || "");
  }
  function installTipCopy() {
    if (isIosDevice()) {
      return "In Safari, tap Share, then Add to Home Screen. Open the new icon once while online so study materials and the handbook save for offline use.";
    }
    if (isAndroidDevice()) {
      return "In Chrome, tap the menu, then Install app or Add to Home screen. Open the new icon once while online so study materials and the handbook save for offline use.";
    }
    return "On iPhone, open this page in Safari, tap Share, then Add to Home Screen. On Android, open it in Chrome, tap the menu, then Install app.";
  }
  function hideInstallTip() {
    var tip = document.getElementById("installTip");
    if (tip) tip.hidden = true;
  }
  function showInstallTip() {
    var tip = document.getElementById("installTip");
    var text = document.getElementById("installTipText");
    var action = document.getElementById("installTipAction");
    if (!tip || !text) return;
    if (isStandaloneApp()) { hideInstallTip(); return; }
    try { if (localStorage.getItem(INSTALL_TIP_KEY) === "1") { hideInstallTip(); return; } } catch (e) {}
    text.textContent = installTipCopy();
    if (action) action.hidden = !deferredInstallPrompt;
    tip.hidden = false;
  }
  function setupInstallTip() {
    var dismiss = document.getElementById("installTipDismiss");
    var action = document.getElementById("installTipAction");
    if (dismiss) {
      dismiss.addEventListener("click", function () {
        try { localStorage.setItem(INSTALL_TIP_KEY, "1"); } catch (e) {}
        hideInstallTip();
      });
    }
    if (action) {
      action.addEventListener("click", function () {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        deferredInstallPrompt.userChoice.finally(function () {
          deferredInstallPrompt = null;
          hideInstallTip();
        });
      });
    }
    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      deferredInstallPrompt = e;
      showInstallTip();
    });
    window.addEventListener("appinstalled", function () {
      deferredInstallPrompt = null;
      try { localStorage.setItem(INSTALL_TIP_KEY, "1"); } catch (e) {}
      hideInstallTip();
    });
    showInstallTip();
  }

  function loadJson(path) { return fetch(path).then(function (r) { if (!r.ok) throw new Error("Failed to load " + path); return r.json(); }); }
  Promise.all([
    loadJson("data/units.json"), loadJson("data/library.json"), loadJson("data/handbook-reference.json"), loadJson("data/schedule-template.json"), loadJson("data/practical-checklists.json"),
    loadJson("data/videos-manifest.json").catch(function () { return null; })
  ]).then(function (res) {
    DATA.units = res[0]; DATA.library = res[1]; DATA.handbook = res[2]; DATA.template = res[3]; DATA.practicals = res[4];
    if (UI) UI.init({
      state: function () { return state; }, save: save, schedule: schedule, data: function () { return DATA; }, groups: function () { return GROUPS; },
      esc: esc, toast: toast, download: download, pickFile: pickFile, openModal: openModal, closeModal: closeModal, route: route, pageHead: pageHead,
      main: function () { return main; }, unitById: unitById, uid: uid,
      displaySchedule: displaySchedule, viewedRoutine: viewedRoutine, renderSchedList: renderSchedList, viewSchedule: viewSchedule
    });
    if (window.AcademyVideos) window.AcademyVideos.init({ main: function () { return main; }, state: function () { return state; }, esc: esc, toast: toast, pageHead: pageHead }, res[5]);
    window.addEventListener("hashchange", route);
    route();
    setupInstallTip();
    window.__vaPrepReady = true;
  }).catch(function (err) {
    main.innerHTML = '<div class="card empty">Study data could not be loaded. ' + esc(err.message) + "</div>";
  });

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    // When an updated service worker takes over a page controlled by an older one, reload once so the new app files are shown.
    var hadController = !!navigator.serviceWorker.controller;
    var reloadingForUpdate = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (!hadController || reloadingForUpdate) return;
      reloadingForUpdate = true;
      try {
        if (sessionStorage.getItem("fccja-sw-reload") === "v22") return;
        sessionStorage.setItem("fccja-sw-reload", "v22");
      } catch (e) { /* Reload anyway. */ }
      window.location.reload();
    });
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(function (reg) {
        if (reg && reg.update) reg.update().catch(function () {});
      }).catch(function (err) { console.warn("Service worker registration failed", err); });
    });
  }

  // Keep Full Admin-only IT & Source Code out of every recruit / logged-out view, including after login, logout, or Acting as changes.
  window.addEventListener("hashchange", function () { setTimeout(syncAdminOnlySource, 0); setTimeout(syncAdminOnlySource, 250); });
  document.addEventListener("click", function () { setTimeout(syncAdminOnlySource, 60); setTimeout(syncAdminOnlySource, 350); });
  document.addEventListener("change", function () { setTimeout(syncAdminOnlySource, 60); setTimeout(syncAdminOnlySource, 350); });
  document.addEventListener("submit", function () { setTimeout(syncAdminOnlySource, 350); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", syncAdminOnlySource); else syncAdminOnlySource();
  window.addEventListener("load", function () { syncAdminOnlySource(); setTimeout(syncAdminOnlySource, 500); });

})();
