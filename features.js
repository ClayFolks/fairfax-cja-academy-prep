/* Fairfax County Criminal Justice Academy — Academy Prep 4th Edition modules.
   Commander schedule / exam / practical editor, category colors, printable schedule sheets,
   recruit birthdays, Microsoft Teams materials, instructor & supervisor directory, field sheets,
   random recruit reminders, legal courses, and PT/CT & gym. Offline-first: all data lives in localStorage. */
(function () {
  "use strict";
  var C = window.AcademyCore;
  var H = null;
  var MORE_ROUTES = ["athletic-trainer", "tele-course", "sheets", "legal", "pt", "directory", "teams", "commander", "settings", "updates", "practicals", "assessments", "flashcards", "reference", "print-schedule", "control-tactics"];
  var PRIMARY = [["home", "Home", "01"], ["study", "Study Materials", "02"], ["videos", "Videos", "03"], ["schedule", "Schedule", "04"], ["exams", "Practice Exams", "05"]];
  var SECONDARY = [["reminders", "Reminders & Equipment Checklist"], ["athletic-trainer", "Athletic Trainer"], ["flashcards", "Flashcards"], ["reference", "Reference & Handbook"], ["legal", "Legal Courses"], ["sheets", "Field Sheets"], ["pt", "PT / CT & Gym"], ["directory", "Directory"], ["teams", "Teams Materials"], ["control-tactics", "Control Tactics"]];

  var DEFAULT_CATEGORIES = [
    { id: "exam", label: "Exam", color: "#b45309" },
    { id: "practical", label: "Practical", color: "#7c3aed" },
    { id: "legal", label: "Legal", color: "#1d4e89" },
    { id: "firearms", label: "Firearms / Tactics", color: "#991b1b" },
    { id: "pt", label: "PT / CT", color: "#0f766e" },
    { id: "demo", label: "Demo / Practical", color: "#2e7d32" },
    { id: "counseling", label: "TO Counseling", color: "#b45309" },
    { id: "lunch", label: "Lunch", color: "#64748b" },
    { id: "conditioning", label: "PT Conditioning", color: "#0f766e" },
    { id: "patrol", label: "Patrol / Traffic", color: "#1e40af" },
    { id: "class", label: "Class", color: "#334155" },
    { id: "reading", label: "Reading", color: "#475569" },
    { id: "holiday", label: "Holiday", color: "#a16207" },
    { id: "special", label: "Special Event", color: "#be185d" },
    { id: "other", label: "Other", color: "#64748b" }
  ];
  var PRESETS = ["#0f172a", "#1d4e89", "#1e40af", "#0f766e", "#166534", "#a16207", "#b45309", "#991b1b", "#be185d", "#7c3aed", "#475569", "#7a5b12"];
  var TYPE_TO_CAT = { exam: "exam", practical: "practical", pt: "pt", class: "class", reading: "reading", other: "other", demo: "demo", counseling: "counseling", lunch: "lunch", ptct: "pt", conditioning: "conditioning" };

  var REMINDER_CATEGORIES = [
    ["officer-safety", "Officer Safety", "#991b1b"],
    ["gun-safety", "Gun Safety Rules", "#b45309"],
    ["cruiser", "Cruiser Check & Search Spots", "#1d4e89"],
    ["appearance", "Appearance & Professionalism", "#7a5b12"],
    ["traffic-radio", "Traffic Stop & Radio Discipline", "#0f766e"]
  ];
  var BUILTIN_REMINDERS = [
    ["officer-safety", "Keep a reactionary gap of at least six feet when practical, and keep your gun side away from the subject."],
    ["officer-safety", "Watch the hands and the waistband. Hands tell you what a person is about to do."],
    ["officer-safety", "Contact and cover: one officer talks, the other watches. Never both look down at paperwork at the same time."],
    ["officer-safety", "Never turn your back on a subject, even one who is handcuffed and searched."],
    ["officer-safety", "Use a bladed stance with your weapon side back, and keep your hands free and above your waist."],
    ["officer-safety", "Reload or clear a malfunction behind cover, not in the open."],
    ["officer-safety", "Scan 360 degrees when you arrive on scene. Threats come from behind and above as well as in front."],
    ["officer-safety", "Approach every call with a plan for where you will go if things go wrong, and know where your cover is."],
    ["gun-safety", "Rule 1: Treat every firearm as if it is loaded, every time."],
    ["gun-safety", "Rule 2: Never point the muzzle at anything you are not willing to destroy."],
    ["gun-safety", "Rule 3: Keep your finger off the trigger and outside the trigger guard until you have made the decision to fire."],
    ["gun-safety", "Rule 4: Be sure of your target and what is beyond it."],
    ["gun-safety", "Holster discipline: re-holster slowly, by feel and sight if needed, and keep clothing and fingers clear of the holster mouth."],
    ["gun-safety", "On the range, follow every range command immediately. Cease fire means stop, keep the muzzle downrange, and wait."],
    ["gun-safety", "Clear a weapon in a designated safe direction or clearing barrel, remove the magazine first, then lock the slide back and inspect the chamber."],
    ["gun-safety", "Store off-duty firearms unloaded or secured, locked away from unauthorized hands."],
    ["cruiser", "Start of shift: check fluids, tires, lights, siren, MDT, in-car camera, body camera, first-aid kit, AED, fire extinguisher, and flares."],
    ["cruiser", "Search the back seat before your shift and before and after every transport."],
    ["cruiser", "Back-seat search spots: under the seat cushion, behind and under the seatbelt buckles, and along the seat seams."],
    ["cruiser", "Check door seals, floor mat edges and seams, and the gaps around the prisoner cage or partition."],
    ["cruiser", "Document any damage or missing equipment before you leave the lot, and report it to your supervisor."],
    ["appearance", "Check your gig line: shirt placket, belt buckle, and trouser fly in one straight line."],
    ["appearance", "Boots shined, brass polished, and badge and nameplate aligned and level."],
    ["appearance", "Uniform pressed and complete, duty belt squared away, and hair within academy standards."],
    ["appearance", "Carry yourself with bearing: stand tall, make eye contact, and speak with a calm, clear command voice."],
    ["appearance", "Integrity is on duty and off duty. Do the right thing when no one is watching."],
    ["appearance", "In court: arrive early, dress professionally, address the judge as \"Your Honor,\" and testify only to what you know."],
    ["traffic-radio", "Before approaching, give dispatch the location, plate, vehicle description, and occupant count."],
    ["traffic-radio", "Position the cruiser offset to the left, about a car length behind, with wheels turned left for cover."],
    ["traffic-radio", "Check mirrors and watch approaching traffic before stepping out of the cruiser."],
    ["traffic-radio", "Keep radio traffic brief, professional, and clear. Use plain language and acknowledge transmissions."],
    ["traffic-radio", "At night, use takedown and spotlight to illuminate the passenger compartment and obscure your approach."]
  ];

  var LEGAL_TABS = [
    ["all", "All Legal Courses", null],
    ["constitutional", "Constitutional & Search / Seizure", ["constitutional-amendments", "terry-stops", "search-warrants", "vehicle-searches", "search-of-persons", "civil-criminal"]],
    ["arrest", "Arrest & Miranda", ["arrest-warrants", "warrantless-arrest", "miranda", "edwards-invocation"]],
    ["force", "Use of Force", ["use-of-force"]],
    ["criminal", "Virginia Criminal Code", ["assault-domestic", "robbery-carjacking", "burglary", "larceny", "homicide", "abduction", "fraud-identity", "trespass-disorderly", "firearms", "controlled-substances"]],
    ["traffic", "Traffic & DUI", ["dwi", "traffic-essentials"]],
    ["domestic", "Domestic Violence & Protective Orders", ["domestic-procedure"]],
    ["mental", "Mental Health ECO / TDO & Juvenile", ["emergency-custody", "crisis-intervention", "juvenile"]],
    ["courtroom", "Courtroom Testimony", ["court-documents", "courts-testimony", "evidence", "report-writing", "liability-civil-rights", "records-privacy"]]
  ];

  function esc(s) { return H.esc(s); }
  function A() { return H.state().academy; }
  function commander() { var ui = window.AcademyUI; return !!(ui && ui.isCommander && ui.isCommander()); }
  function uid(p) { return H.uid(p); }
  function toast(m) { H.toast(m); }
  function today() { return C.todayISO(); }

  /* ---------------- Data model ---------------- */
  function defaultV4() {
    return {
      categories: DEFAULT_CATEGORIES.map(function (c) { return { id: c.id, label: c.label, color: c.color, builtin: true }; }),
      birthdays: [],
      teamsLinks: [],
      teamsMaterials: [],
      directoryFields: [],
      directory: C.defaultDirectory(),
      directoryStaffVersion: 2,
      customSheets: [],
      reminders: [],
      gymSheets: []
    };
  }
  function str(v, max) { var s = v == null ? "" : String(v); return max ? s.slice(0, max) : s; }
  function hex(c, fallback) { return /^#[0-9a-fA-F]{6}$/.test(String(c || "")) ? String(c).toLowerCase() : fallback; }
  function safeUrl(u) {
    u = String(u || "").trim();
    if (!u) return "";
    if (/^https?:\/\//i.test(u)) return u;
    if (/^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(u)) return "https://" + u;
    return "";
  }
  function normalizeV4(raw) {
    var d = defaultV4();
    if (!raw || typeof raw !== "object") return d;
    var out = d;
    if (Array.isArray(raw.categories) && raw.categories.length) {
      var cats = [];
      raw.categories.forEach(function (c) {
        if (!c || !c.id) return;
        var base = DEFAULT_CATEGORIES.filter(function (x) { return x.id === c.id; })[0];
        cats.push({ id: str(c.id, 60), label: str(c.label || (base && base.label) || c.id, 60), color: hex(c.color, base ? base.color : "#475569"), builtin: !!base });
      });
      DEFAULT_CATEGORIES.forEach(function (b) { if (!cats.some(function (c) { return c.id === b.id; })) cats.push({ id: b.id, label: b.label, color: b.color, builtin: true }); });
      out.categories = cats;
    }
    if (Array.isArray(raw.birthdays)) out.birthdays = raw.birthdays.map(normBirthday).filter(Boolean);
    if (Array.isArray(raw.teamsLinks)) out.teamsLinks = raw.teamsLinks.filter(function (x) { return x && x.url; }).map(function (x) { return { id: str(x.id) || uid("tl"), title: str(x.title, 160) || "Teams channel", category: str(x.category, 80), url: safeUrl(x.url), notes: str(x.notes, 600) }; }).filter(function (x) { return x.url; });
    if (Array.isArray(raw.teamsMaterials)) out.teamsMaterials = raw.teamsMaterials.map(normMaterial).filter(Boolean);
    if (Array.isArray(raw.directoryFields)) out.directoryFields = raw.directoryFields.filter(function (f) { return f && f.label; }).map(function (f) { return { id: str(f.id) || uid("df"), label: str(f.label, 60) }; });
    var migratedDirectory = C.migrateDirectory(JSON.parse(JSON.stringify(raw)));
    out.directory = migratedDirectory.directory.map(normDirectory).filter(Boolean);
    out.directoryStaffVersion = 2;
    (migratedDirectory.directoryFields || []).forEach(function (f) {
      if (f && f.id && f.label && !out.directoryFields.some(function (x) { return x.id === f.id; })) out.directoryFields.push({ id: str(f.id), label: str(f.label, 60) });
    });
    if (Array.isArray(raw.customSheets)) out.customSheets = raw.customSheets.filter(function (s) { return s && s.title; }).map(function (s) {
      var c = { id: str(s.id) || uid("cs"), title: str(s.title, 160), body: str(s.body, 8000), url: safeUrl(s.url) };
      if (s.tabName) c.tabName = str(s.tabName, 40);
      if (s.subtitle) c.subtitle = str(s.subtitle, 200);
      return c;
    });
    if (Array.isArray(raw.reminders)) out.reminders = raw.reminders.filter(function (r) { return r && r.text; }).map(function (r) { return { id: str(r.id) || uid("rm"), category: str(r.category, 40) || "officer-safety", text: str(r.text, 400) }; });
    if (Array.isArray(raw.gymSheets)) out.gymSheets = raw.gymSheets.filter(function (g) { return g && g.title; }).map(normGym);
    // Preserve Control Tactics and instructor coverage imported in monthly update bundles.
    Object.keys(raw).forEach(function (key) {
      if (key === "__norm" || key === "__proto__" || key === "constructor" || key === "prototype") return;
      if (!Object.prototype.hasOwnProperty.call(out, key)) out[key] = JSON.parse(JSON.stringify(raw[key]));
    });
    return out;
  }
  function normBirthday(b) {
    if (!b || typeof b !== "object") return null;
    var name = str(b.name, 120).trim();
    var m = parseInt(b.month, 10), d = parseInt(b.day, 10);
    if (!name || !(m >= 1 && m <= 12) || !(d >= 1 && d <= 31)) return null;
    return { id: str(b.id) || uid("bd"), name: name, month: m, day: d, squad: str(b.squad, 60), notes: str(b.notes, 300) };
  }
  function normMaterial(x) {
    if (!x || typeof x !== "object") return null;
    var title = str(x.title || x.name || x.subject, 200).trim();
    var url = safeUrl(x.url || x.webUrl || x.link);
    if (!title && !url) return null;
    return { id: str(x.id && String(x.id).indexOf("tm-") === 0 ? x.id : "") || uid("tm"), title: title || url, category: str(x.category, 80), url: url, summary: str(x.summary || x.notes || x.description, 1000), datePosted: str(x.datePosted || x.date || (x.createdDateTime ? String(x.createdDateTime).slice(0, 10) : "") || (x.lastModifiedDateTime ? String(x.lastModifiedDateTime).slice(0, 10) : ""), 20), required: !!x.required, source: str(x.source, 40) || "Microsoft Teams" };
  }
  function normDirectory(x) {
    if (!x || typeof x !== "object") return null;
    var name = str(x.name, 120).trim();
    if (!name) return null;
    var custom = {};
    if (x.custom && typeof x.custom === "object") Object.keys(x.custom).forEach(function (k) { custom[k] = str(x.custom[k], 200); });
    var entry = { id: str(x.id) || uid("dir"), name: name, rank: str(x.rank || x.title, 120), division: str(x.division || x.subject, 120), phone: str(x.phone, 40), email: str(x.email, 120), office: str(x.office || x.room, 80), custom: custom, example: !!x.example };
    if (x.notes) entry.notes = str(x.notes, 1000);
    var ta = C.migrateTabAccess ? C.migrateTabAccess(x.tabAccess, x.tabAccessVersion) : C.normalizeTabAccess(x.tabAccess);
    entry.tabAccess = ta === null ? C.defaultTabAccessFor(entry) : ta;
    entry.tabAccessVersion = Number(x.tabAccessVersion) >= 4 ? 4 : 3;
    return entry;
  }
  function normGym(g) {
    return { id: str(g.id) || uid("gym"), title: str(g.title, 160), focus: str(g.focus, 120), body: str(g.body, 8000), link: safeUrl(g.link), date: str(g.date, 20) };
  }
  function V() {
    var a = A();
    if (!a.v4 || !a.v4.__norm) { a.v4 = normalizeV4(a.v4); a.v4.__norm = true; }
    return a.v4;
  }
  function P() {
    var st = H.state();
    if (!st.personal || typeof st.personal !== "object") st.personal = {};
    if (!st.personal.ptLog) st.personal.ptLog = [];
    if (!st.personal.sheets) st.personal.sheets = {};
    return st.personal;
  }
  function save() { H.save(); }

  function categories() { return V().categories; }
  function catById(id) { return categories().filter(function (c) { return c.id === id; })[0] || null; }
  function catLabel(id) { var c = catById(id); return c ? c.label : "Other"; }
  function catColor(id) { var c = catById(id); return c ? c.color : "#64748b"; }
  function itemCat(i) { return i.category && catById(i.category) ? i.category : (TYPE_TO_CAT[i.type] || "other"); }
  function assessCat(a) { return a.category && catById(a.category) ? a.category : (a.kind === "practical" ? "practical" : "exam"); }
  function assessDone(a) {
    if (a.done === true) return true;
    if (a.done === false) return false;
    var at = a.attempts || {};
    return [1, 2, 3].some(function (n) { return at[n] && (at[n].status === "passed" || at[n].status === "failed"); }) && !([2, 3].some(function (n) { return at[n] && at[n].status === "scheduled"; }));
  }
  function badge(catId) { return '<span class="cat-badge" style="--c:' + esc(catColor(catId)) + '">' + esc(catLabel(catId)) + "</span>"; }
  function statusPill(done) { return done ? '<span class="status-pill done">Done</span>' : '<span class="status-pill upcoming">Upcoming</span>'; }
  function catOptions(sel) { return categories().map(function (c) { return '<option value="' + esc(c.id) + '"' + (c.id === sel ? " selected" : "") + ">" + esc(c.label) + "</option>"; }).join(""); }

  /* ---------------- Unified schedule rows ---------------- */
  function shortDate(d) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ""); if (!m) return ""; return (+m[2]) + "/" + (+m[3]) + "/" + m[1]; }
  function normTitle(t) { return String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
  function allRows(dedupe, forceCustom) {
    var rows = [];
    var useOriginal = !forceCustom && viewingOriginal();
    var srcItems = useOriginal && H.displaySchedule ? H.displaySchedule().items : H.schedule().items;
    var srcAssess = useOriginal ? C.originalAssessments() : A().assessments;
    srcItems.forEach(function (i) {
      rows.push({ src: "item", id: i.id, title: i.title, week: i.week, day: i.day, date: C.itemDate(i, A().session), explicitDate: i.date, start: i.start, end: i.end, location: i.location, notes: i.notes, instructor: i.instructor || "", cat: itemCat(i), done: !!i.done, ref: i });
    });
    var itemKeys = {};
    rows.forEach(function (r) { itemKeys[normTitle(r.title) + "|" + r.date] = true; });
    srcAssess.forEach(function (a) {
      if (!a.published && !commander()) return;
      var ad = a.date && C.parseISO(a.date) ? a.date : C.itemDate(a, A().session);
      if (dedupe && itemKeys[normTitle(a.title) + "|" + ad]) return;
      rows.push({ src: "assessment", id: a.id, title: a.title, week: a.week, day: a.day, date: a.date && C.parseISO(a.date) ? a.date : C.itemDate(a, A().session), explicitDate: a.date, start: a.start, end: a.end, location: a.location, notes: a.notes || "", instructor: a.instructor || "", cat: assessCat(a), done: assessDone(a), kind: a.kind, ref: a, draft: !a.published });
    });
    rows.sort(function (x, y) {
      if (x.date && y.date && x.date !== y.date) return x.date < y.date ? -1 : 1;
      if (x.week !== y.week) return x.week - y.week;
      if (!useOriginal) {
        var ox = Number(x.ref.customOrder || x.ref.order), oy = Number(y.ref.customOrder || y.ref.order);
        if (ox > 0 && oy > 0 && ox !== oy) return ox - oy;
      }
      return String(x.start).localeCompare(String(y.start));
    });
    return rows;
  }

  /* ---------------- Birthdays ---------------- */
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function nextBirthday(b, fromISO) {
    var y = Number(fromISO.slice(0, 4));
    function mk(yy) { var d = b.day; if (b.month === 2 && d === 29 && !((yy % 4 === 0 && yy % 100 !== 0) || yy % 400 === 0)) d = 28; return yy + "-" + (b.month < 10 ? "0" : "") + b.month + "-" + (d < 10 ? "0" : "") + d; }
    var t = mk(y);
    if (t < fromISO) t = mk(y + 1);
    return t;
  }
  function birthdayBuckets() {
    var t = today();
    var list = V().birthdays.map(function (b) { var n = nextBirthday(b, t); return { b: b, next: n, inDays: C.diffDays(t, n) }; }).sort(function (x, y) { return x.inDays - y.inDays || x.b.name.localeCompare(y.b.name); });
    return { all: list, today: list.filter(function (x) { return x.inDays === 0; }), upcoming: list.filter(function (x) { return x.inDays > 0 && x.inDays <= 14; }) };
  }
  function onBirthdaysTab() {
    var h = (location.hash || "").replace(/^#\/?/, "").split("?")[0].split("/").filter(Boolean);
    return h[0] === "commander" && h[1] === "birthdays";
  }
  var pendingRosterJump = false;
  function jumpToBirthdayRoster() {
    var sec = document.getElementById("birthdayRosterSection");
    if (!sec) return false;
    sec.scrollIntoView({ behavior: "smooth", block: "start" });
    sec.classList.remove("roster-highlight");
    void sec.offsetWidth;
    sec.classList.add("roster-highlight");
    setTimeout(function () { sec.classList.remove("roster-highlight"); }, 2200);
    var target = sec.querySelector('[data-action="bd-add"]') || sec.querySelector('[data-action="bd-edit"]');
    if (target) { try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); } }
    return true;
  }
  function birthdayCard(compact) {
    var bk = birthdayBuckets();
    var total = V().birthdays.length;
    var html = '<div class="card bday-card"><div class="section-head"><div><div class="eyebrow muted small" style="font-weight:700;letter-spacing:.08em;text-transform:uppercase">Recruit birthdays</div><h2 style="margin-top:2px">Birthday reminders</h2></div>' +
      (commander() ? (onBirthdaysTab() ? '<button type="button" class="btn small secondary" data-action="bd-manage-roster" aria-controls="birthdayRosterSection">Manage roster ↓</button>' : '<a class="btn small secondary" href="#/commander/birthdays" data-action="bd-manage-roster">Manage roster</a>') : "") + "</div>";
    if (!total) {
      html += '<div class="muted-box">No recruit birthdays entered yet. ' + (commander() ? 'Add recruits or bulk-import the roster from a spreadsheet in <a href="#/commander/birthdays">Admin Mode → Birthdays</a>.' : "The Academy Admin adds or imports the recruit roster; upcoming birthdays will appear here.") + "</div>";
    } else {
      var show = bk.today.concat(bk.upcoming);
      if (!show.length) html += '<p class="muted" style="margin:0">No birthdays today or in the next 14 days. ' + total + " recruit" + (total === 1 ? "" : "s") + " on the roster.</p>";
      else html += '<ul class="bday-list">' + show.map(function (x) {
        return '<li class="' + (x.inDays === 0 ? "today" : "") + '"><div class="bday-date"><span>' + MONTHS[x.b.month - 1] + "</span><b>" + x.b.day + '</b></div><div><div class="bday-name">' + esc(x.b.name) + (x.b.squad ? ' <span class="muted small">· ' + esc(x.b.squad) + "</span>" : "") + '</div><div class="bday-when">' + (x.inDays === 0 ? "Happy birthday — today!" : x.inDays === 1 ? "Tomorrow" : "In " + x.inDays + " days · " + esc(C.dayName(x.next))) + "</div></div></li>";
      }).join("") + "</ul>";
      if (!compact) html += '<p class="muted small" style="margin:8px 0 0">' + bk.today.length + " today · " + bk.upcoming.length + " in the next 14 days · " + total + " on roster</p>";
    }
    return html + "</div>";
  }

  /* ---------------- Random reminders ---------------- */
  var remFilter = "all";
  var remCurrent = null;
  function reminderLibrary() {
    var list = BUILTIN_REMINDERS.map(function (r, i) { return { id: "br-" + i, category: r[0], text: r[1], builtin: true }; });
    return list.concat(V().reminders.map(function (r) { return { id: r.id, category: r.category, text: r.text, builtin: false }; }));
  }
  function remCatInfo(id) { return REMINDER_CATEGORIES.filter(function (c) { return c[0] === id; })[0] || ["", "Reminder", "#c9a24a"]; }
  function pickReminder(excludeId) {
    var pool = reminderLibrary().filter(function (r) { return remFilter === "all" || r.category === remFilter; });
    if (pool.length > 1 && excludeId) pool = pool.filter(function (r) { return r.id !== excludeId; });
    if (!pool.length) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function reminderCardHtml() {
    if (!remCurrent || (remFilter !== "all" && remCurrent.category !== remFilter) || !reminderLibrary().some(function (r) { return r.id === remCurrent.id; })) remCurrent = pickReminder(null);
    var r = remCurrent;
    var info = r ? remCatInfo(r.category) : ["", "", "#c9a24a"];
    return '<div class="reminder-card" id="reminderCard"><div class="reminder-top"><div><div class="eyebrow">Recruit reminder</div><h2>Safety &amp; professionalism</h2></div>' + (r ? '<span class="cat-badge" style="--rc:' + info[2] + '">' + esc(info[1]) + "</span>" : "") + "</div>" +
      '<div class="reminder-filters" role="group" aria-label="Reminder category"><button type="button" class="pill-btn' + (remFilter === "all" ? " on" : "") + '" data-action="rem-filter" data-id="all">All</button>' +
      REMINDER_CATEGORIES.map(function (c) { return '<button type="button" class="pill-btn' + (remFilter === c[0] ? " on" : "") + '" data-action="rem-filter" data-id="' + c[0] + '">' + esc(c[1]) + "</button>"; }).join("") + "</div>" +
      '<p class="reminder-text" id="reminderText">' + (r ? esc(r.text) : "No reminders in this category yet.") + "</p>" +
      '<div class="reminder-actions"><button type="button" class="btn gold small" data-action="rem-next">Next Reminder</button><button type="button" class="btn secondary small" data-action="rem-all">View All Reminders</button>' + (commander() ? '<a class="btn secondary small" href="#/commander/reminders">Edit reminders</a>' : "") + "</div></div>";
  }
  function refreshReminderCard() { var el = document.getElementById("reminderCard"); if (el) el.outerHTML = reminderCardHtml(); }
  function allRemindersModal() {
    var lib = reminderLibrary();
    H.openModal('<h2>All recruit reminders</h2><p class="muted small">' + lib.length + ' reminders across officer safety, gun safety, cruiser checks, appearance, and traffic stops.</p>' +
      REMINDER_CATEGORIES.map(function (c) {
        var items = lib.filter(function (r) { return r.category === c[0]; });
        return '<h3 style="margin-top:14px"><span class="cat-badge" style="--c:' + c[2] + '">' + esc(c[1]) + "</span></h3><ul>" + items.map(function (r) { return "<li>" + esc(r.text) + (r.builtin ? "" : ' <span class="muted small">(added by Admin)</span>') + "</li>"; }).join("") + "</ul>";
      }).join("") + '<div class="modal-actions"><button type="button" class="btn" data-action="modal-close">Close</button></div>');
  }

  /* ---------------- Navigation ---------------- */
  function currentRoute() {
    var h = (location.hash || "#/home").replace(/^#\/?/, "");
    return h.split("?")[0].split("/").filter(Boolean)[0] || "home";
  }
  function renderNav() {
    var active = currentRoute();
    if (active === "unit") active = "study";
    var top = document.getElementById("topnav");
    top.innerHTML = PRIMARY.map(function (n) { return '<a href="#/' + n[0] + '"' + (n[0] === active ? ' aria-current="page"' : "") + ">" + n[1] + "</a>"; }).join("");
    var sub = document.getElementById("subnav");
    if (!sub) {
      sub = document.createElement("nav");
      sub.className = "subnav"; sub.id = "subnav"; sub.setAttribute("aria-label", "Academy pages");
      document.querySelector(".topbar").appendChild(sub);
    }
    sub.innerHTML = '<div class="subnav-inner"><span class="subnav-label">Academy pages</span><a class="subnav-tele" href="#/tele-course"' + (active === "tele-course" ? ' aria-current="page"' : "") + '>Tele-Course</a>' + SECONDARY.map(function (n) { return '<a href="#/' + n[0] + '"' + (n[0] === active ? ' aria-current="page"' : "") + ">" + n[1] + "</a>"; }).join("") +
      '<a href="#/assessments"' + (active === "assessments" ? ' aria-current="page"' : "") + '>Exam &amp; Practical Dates</a>' +
      (commander() ? '<a class="cmd-only" href="#/commander/schedule"' + (active === "commander" ? ' aria-current="page"' : "") + '>Edit Schedule</a><a class="cmd-only" href="#/print-schedule">Print Schedule Sheet</a>' : '<a href="#/print-schedule"' + (active === "print-schedule" ? ' aria-current="page"' : "") + ">Print Schedule Sheet</a>") +
      "</div>";
    var bottom = document.getElementById("bottomnav");
    var shortNames = { home: "Home", study: "Study", videos: "Videos", schedule: "Schedule", exams: "Exams" };
    var moreActive = MORE_ROUTES.indexOf(active) >= 0;
    bottom.innerHTML = PRIMARY.map(function (n) { return '<a href="#/' + n[0] + '"' + (n[0] === active ? ' aria-current="page"' : "") + '><span class="ico">' + n[2] + "</span>" + shortNames[n[0]] + "</a>"; }).join("") +
      '<button type="button" class="more-btn" data-action="more-open" aria-haspopup="dialog"' + (moreActive ? ' aria-current="page"' : "") + '><span class="ico">•••</span>More</button>';
  }
  function openMore() {
    var active = currentRoute();
    var items = [["reminders", "Reminders &amp; Equipment Checklist", "Daily equipment by training stage and recruit reminders"], ["athletic-trainer", "Athletic Trainer", "Injury Care Clinic, warm-ups, stretching, and recovery"], ["tele-course", "Tele-Course", "Join a live tele-course or watch a class video"], ["flashcards", "Flashcards", "Flip, mark known, track mastery"], ["reference", "Reference &amp; Handbook", "Quick reference and handbook PDF"], ["legal", "Legal Courses", "Virginia legal study units"], ["sheets", "Field Sheets", "Tow, crime scene log, EPO, ECO, TDO, MSR, Merrifield"], ["pt", "PT / CT &amp; Gym", "Gym sheets, home exercises, PT log"], ["directory", "Directory", "Instructors &amp; supervisors"], ["teams", "Teams Materials", "Materials shared from Microsoft Teams"], ["assessments", "Exam &amp; Practical Dates", "Published assessments and retakes"], ["practicals", "Practical Checklists", "Skills checklists"], ["print-schedule", "Print Schedule Sheet", "Color-coded sheet for the bulletin board"], ["updates", "Monthly Update", "30-day offline update center"], ["commander", "Admin Console", commander() ? "Admin Mode is on" : "Admin PIN required"], ["settings", "Backup &amp; Settings", "Backup, restore, install"]];
    var root = document.getElementById("moreRoot");
    root.innerHTML = '<div class="more-backdrop" data-action="more-close"><div class="more-sheet" role="dialog" aria-modal="true" aria-label="More pages"><div class="section-head"><h2>More pages</h2><button type="button" class="btn secondary small" data-action="more-close">Close</button></div><div class="more-grid">' +
      items.map(function (i) { return '<a href="#/' + i[0] + '" data-action="more-link"' + (i[0] === active ? ' aria-current="page"' : "") + ">" + i[1] + "<small>" + i[2] + "</small></a>"; }).join("") + "</div></div></div>";
  }
  function closeMore() { var r = document.getElementById("moreRoot"); if (r) r.innerHTML = ""; }

  /* ---------------- Commander gate ---------------- */
  function commanderGate(title) {
    return H.pageHead("Instructor / Admin", title, "Admin Mode is locked.") + '<div class="card locked-card"><div class="lock-ico">🔒</div><h2>Admin Mode requires the Admin PIN</h2><div class="btn-row" style="justify-content:center"><button class="btn" data-action="cmd-open">Enter Admin PIN</button></div></div>';
  }

  /* ---------------- Commander: schedule editor ---------------- */
  var edFilter = { kind: "all", status: "all", week: "all", q: "" };
  function cmdScheduleEditor() {
    var rows = allRows();
    var weeks = [];
    rows.forEach(function (r) { if (weeks.indexOf(r.week) < 0) weeks.push(r.week); });
    weeks.sort(function (a, b) { return a - b; });
    var exams = A().assessments.filter(function (a) { return a.kind !== "practical"; }).length;
    var pracs = A().assessments.filter(function (a) { return a.kind === "practical"; }).length;
    var doneN = rows.filter(function (r) { return r.done; }).length;
    var html = '<div class="stat-row"><div class="stat"><b>' + H.schedule().items.length + '</b><span>Schedule items</span></div><div class="stat"><b>' + exams + '</b><span>Written exams</span></div><div class="stat"><b>' + pracs + '</b><span>Practicals</span></div><div class="stat"><b>' + doneN + " / " + (rows.length - doneN) + '</b><span>Done / upcoming</span></div></div>' +
      '<div class="section-card"><div class="section-head"><div><h2>Schedule, exam &amp; practical editor</h2><p class="muted small" style="margin:4px 0 0">Add, edit, reschedule, or delete any schedule item, written exam, or practical. Switch any entry between <b>Done</b> and <b>Upcoming</b>, record scores and retakes, and assign a color category.</p></div>' +
      '<div class="btn-row"><button class="btn" data-action="ed-add" data-kind="item">+ Schedule item</button><button class="btn" data-action="ed-add" data-kind="written">+ Written exam</button><button class="btn" data-action="ed-add" data-kind="practical">+ Practical</button><a class="btn secondary" href="#/print-schedule">Print Schedule Sheet</a><a class="btn secondary" href="#/commander/colors">Category colors</a></div></div>' +
      '<div class="toolbar light-pills" style="margin-bottom:10px">' +
      '<label class="field grow">Search<input type="search" id="edQ" placeholder="Search title, location, notes" value="' + esc(edFilter.q) + '"></label>' +
      '<label class="field">Show<select id="edKind"><option value="all">All entries</option><option value="item"' + (edFilter.kind === "item" ? " selected" : "") + '>Schedule items</option><option value="written"' + (edFilter.kind === "written" ? " selected" : "") + '>Written exams</option><option value="practical"' + (edFilter.kind === "practical" ? " selected" : "") + ">Practicals</option></select></label>" +
      '<label class="field">Status<select id="edStatus"><option value="all">Done &amp; upcoming</option><option value="upcoming"' + (edFilter.status === "upcoming" ? " selected" : "") + '>Upcoming</option><option value="done"' + (edFilter.status === "done" ? " selected" : "") + ">Done</option></select></label>" +
      '<label class="field">Week<select id="edWeek"><option value="all">All weeks</option>' + weeks.map(function (w) { return '<option value="' + w + '"' + (String(edFilter.week) === String(w) ? " selected" : "") + ">Week " + w + "</option>"; }).join("") + "</select></label>" +
      '</div><div id="edList"></div></div>';
    setTimeout(function () {
      ["edQ", "edKind", "edStatus", "edWeek"].forEach(function (id) {
        var el = document.getElementById(id);
        if (!el) return;
        el.addEventListener(id === "edQ" ? "input" : "change", function () {
          edFilter.q = document.getElementById("edQ").value; edFilter.kind = document.getElementById("edKind").value; edFilter.status = document.getElementById("edStatus").value; edFilter.week = document.getElementById("edWeek").value;
          renderEditorList();
        });
      });
      renderEditorList();
    }, 0);
    return html;
  }
  function renderEditorList() {
    var box = document.getElementById("edList");
    if (!box) return;
    var q = edFilter.q.trim().toLowerCase();
    var rows = allRows().filter(function (r) {
      if (edFilter.kind === "item" && r.src !== "item") return false;
      if (edFilter.kind === "written" && !(r.src === "assessment" && r.kind !== "practical")) return false;
      if (edFilter.kind === "practical" && !(r.src === "assessment" && r.kind === "practical")) return false;
      if (edFilter.status === "done" && !r.done) return false;
      if (edFilter.status === "upcoming" && r.done) return false;
      if (edFilter.week !== "all" && String(r.week) !== String(edFilter.week)) return false;
      if (q && (r.title + " " + r.location + " " + r.notes).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    if (!rows.length) { box.innerHTML = '<div class="muted-box">No entries match these filters.</div>'; return; }
    box.innerHTML = '<div class="table-scroll"><table class="editor-table stack"><thead><tr><th>Entry</th><th>When</th><th>Category</th><th>Status</th><th>Actions</th></tr></thead><tbody>' +
      rows.map(function (r) {
        var kindLabel = r.src === "item" ? "Schedule item" : r.kind === "practical" ? "Practical" : "Written exam";
        var key = r.src + ":" + r.id;
        return '<tr class="' + (r.done ? "row-done" : "") + '"><td class="stripe" style="--c:' + esc(catColor(r.cat)) + '"><div class="row-title">' + esc(r.title) + '</div><div class="muted small">' + kindLabel + (r.draft ? " · Draft (not published)" : "") + (r.location ? " · " + esc(r.location) : "") + "</div>" + (r.notes ? '<div class="muted small">' + esc(r.notes) + "</div>" : "") +
          (r.src === "assessment" ? '<div class="muted small">' + attemptLine(r.ref) + "</div>" : "") + "</td>" +
          '<td data-label="When">Week ' + esc(r.week) + " · " + esc(r.day) + '<div class="muted small">' + esc(C.fmtDate(r.date)) + (r.start ? " · " + esc(r.start) + (r.end ? "–" + esc(r.end) : "") : "") + "</div></td>" +
          '<td data-label="Category"><select class="cat-select" data-action="ed-cat" data-id="' + esc(key) + '" aria-label="Category for ' + esc(r.title) + '">' + catOptions(r.cat) + "</select></td>" +
          '<td data-label="Status">' + statusPill(r.done) + "</td>" +
          '<td><div class="btn-row"><button class="btn small ' + (r.done ? "secondary" : "") + '" data-action="ed-toggle" data-id="' + esc(key) + '">' + (r.done ? "Mark upcoming" : "Mark done") + '</button><button class="btn small secondary" data-action="ed-edit" data-id="' + esc(key) + '">Edit</button>' +
          (r.src === "assessment" ? '<button class="btn small secondary" data-action="as-attempts" data-id="' + esc(r.id) + '">Scores &amp; retakes</button>' : "") +
          '<button class="btn small danger" data-action="ed-delete" data-id="' + esc(key) + '">Delete</button></div></td></tr>';
      }).join("") + "</tbody></table></div>";
  }
  function attemptLine(a) {
    return [1, 2, 3].map(function (n) { var at = a.attempts[n]; if (!at) return ""; if (n > 1 && at.status === "pending" && !at.date) return ""; return (n === 1 ? "1st" : n === 2 ? "2nd" : "3rd") + ": " + at.status + (at.score !== "" && at.score != null ? " " + at.score + "%" : ""); }).filter(Boolean).join(" · ");
  }
  function findRow(key) {
    var p = key.split(":"); var src = p[0], id = p.slice(1).join(":");
    if (src === "item") return { src: src, obj: H.schedule().items.filter(function (i) { return i.id === id; })[0] };
    return { src: "assessment", obj: A().assessments.filter(function (a) { return a.id === id; })[0] };
  }
  function editorForm(src, kind, obj) {
    var isA = src === "assessment";
    var x = obj || (isA ? { kind: kind, title: "", week: 1, day: "Monday", date: "", start: "09:00", end: "11:00", location: "", notes: "", published: true } : { title: "", week: 1, day: "Monday", date: "", start: "08:00", end: "09:00", type: "class", location: "", notes: "" });
    var cat = obj ? (isA ? assessCat(obj) : itemCat(obj)) : (isA ? (kind === "practical" ? "practical" : "exam") : "class");
    var done = obj ? (isA ? assessDone(obj) : !!obj.done) : false;
    var heading = obj ? "Edit " : "Add ";
    heading += isA ? (x.kind === "practical" ? "practical" : "written exam") : "schedule item";
    H.openModal("<h2>" + heading + '</h2><form id="edForm" data-src="' + (isA ? "assessment" : "item") + '" data-id="' + (obj ? esc(obj.id) : "") + '"><div class="form-grid">' +
      '<label class="field full">Title<input type="text" name="title" required maxlength="160" value="' + esc(x.title) + '"></label>' +
      (isA ? '<label class="field">Kind<select name="kind"><option value="written"' + (x.kind !== "practical" ? " selected" : "") + '>Written exam</option><option value="practical"' + (x.kind === "practical" ? " selected" : "") + ">Practical</option></select></label>"
        : '<label class="field">Type<select name="type">' + [["class", "Class"], ["pt", "PT session"], ["practical", "Practical"], ["exam", "Written exam"], ["reading", "Reading assignment"], ["demo", "Demo / Practical"], ["counseling", "TO Counseling"], ["lunch", "Lunch"], ["ptct", "PT/CT"], ["conditioning", "PT Conditioning"], ["other", "Other"]].map(function (t) { return '<option value="' + t[0] + '"' + (t[0] === x.type ? " selected" : "") + ">" + t[1] + "</option>"; }).join("") + "</select></label>") +
      '<label class="field">Category (color)<select name="category">' + catOptions(cat) + "</select></label>" +
      '<label class="field">Status<select name="done"><option value="upcoming"' + (!done ? " selected" : "") + '>Upcoming (yet to be done)</option><option value="done"' + (done ? " selected" : "") + ">Done (completed)</option></select></label>" +
      '<label class="field">Date<input type="date" name="date" value="' + esc(x.date || "") + '"></label>' +
      '<label class="field">Week<input type="number" name="week" min="1" max="60" value="' + esc(x.week) + '"></label>' +
      '<label class="field">Day<select name="day">' + C.DAYS.map(function (d) { return "<option" + (d === x.day ? " selected" : "") + ">" + d + "</option>"; }).join("") + "</select></label>" +
      '<label class="field">Start<input type="time" name="start" value="' + esc(x.start || "") + '"></label>' +
      '<label class="field">End<input type="time" name="end" value="' + esc(x.end || "") + '"></label>' +
      '<label class="field">Location<input type="text" name="location" maxlength="120" value="' + esc(x.location || "") + '"></label>' +
      '<label class="field">Instructor(s)<input type="text" name="instructor" maxlength="120" placeholder="e.g., MPO Kushner, Squad Leaders" value="' + esc(x.instructor || "") + '"></label>' +
      (isA ? '<label class="field">Pass threshold (%)<input type="number" name="passThreshold" min="1" max="100" value="' + esc(x.passThreshold || A().retakeRules[x.kind === "practical" ? "practical" : "written"].passThreshold) + '"></label><label class="field"><span><input type="checkbox" name="published"' + (x.published !== false ? " checked" : "") + "> Publish to recruits</span></label>" : "") +
      '<label class="field full">Notes<textarea name="notes" maxlength="600">' + esc(x.notes || "") + "</textarea></label>" +
      '</div><div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button type="submit" class="btn">Save</button></div></form>');
  }

  /* ---------------- Commander: colors ---------------- */
  function cmdColors() {
    return '<div class="section-card"><div class="section-head"><div><h2>Category color editor</h2><p class="muted small" style="margin:4px 0 0">Choose the color for every schedule category. Changes apply immediately to the Schedule, the Home timeline, the Admin editor, and printable schedule sheets. Add custom categories with their own color.</p></div>' +
      '<div class="btn-row"><button class="btn secondary" data-action="col-reset">Reset default colors</button><a class="btn secondary" href="#/commander/schedule">Back to schedule editor</a></div></div>' +
      '<div class="color-grid">' + categories().map(function (c) {
        return '<div class="color-row" style="--c:' + esc(c.color) + '"><div class="color-name"><span>' + esc(c.label) + (c.builtin ? "" : ' <span class="muted small">(custom)</span>') + '</span>' + badge(c.id) + '</div>' +
          '<div class="btn-row" style="margin-top:8px;align-items:center"><input type="color" value="' + esc(c.color) + '" data-action="col-pick" data-id="' + esc(c.id) + '" aria-label="Color for ' + esc(c.label) + '"><span class="hex">' + esc(c.color) + "</span>" +
          (c.builtin ? "" : '<button class="btn small secondary" data-action="col-rename" data-id="' + esc(c.id) + '">Rename</button><button class="btn small danger" data-action="col-delete" data-id="' + esc(c.id) + '">Delete</button>') + "</div>" +
          '<div class="swatches" aria-label="Preset colors">' + PRESETS.map(function (p) { return '<button type="button" class="swatch' + (p === c.color ? " on" : "") + '" style="background:' + p + '" data-action="col-preset" data-id="' + esc(c.id) + '" data-color="' + p + '" aria-label="Use ' + p + " for " + esc(c.label) + '"></button>'; }).join("") + "</div></div>";
      }).join("") + "</div>" +
      '<form id="catAddForm" class="form-grid" style="margin-top:16px"><label class="field">New custom category<input type="text" name="label" maxlength="40" placeholder="e.g., EVOC, Inspections, Graduation"></label><label class="field">Color<input type="color" name="color" value="#1d4e89"></label><div class="field" style="justify-content:flex-end"><button class="btn" type="submit">Add category</button></div></form></div>';
  }


  /* ---------------- Weekly schedule verification (Ms. Couch + Full Admin) ---------------- */
  function verificationStore() {
    var v = V();
    if (!v.weeklyScheduleVerification || typeof v.weeklyScheduleVerification !== "object" || Array.isArray(v.weeklyScheduleVerification)) {
      v.weeklyScheduleVerification = {};
    }
    return v.weeklyScheduleVerification;
  }
  function weekVerification(week) {
    var rec = verificationStore()[String(week)];
    if (!rec || typeof rec !== "object" || rec.verified !== true) return null;
    return rec;
  }
  function canVerifyWeeklySchedule() {
    if (!commander()) return false;
    var SA = window.StaffAccess;
    if (SA && typeof SA.canVerifyWeeklySchedule === "function") return !!SA.canVerifyWeeklySchedule();
    try { return !sessionStorage.getItem("fccja-acting-as"); } catch (e) { return true; }
  }
  function weeklyVerifierLabel() {
    var SA = window.StaffAccess;
    if (SA && typeof SA.weeklyVerifierLabel === "function") return SA.weeklyVerifierLabel();
    return "Full Admin";
  }
  function academyWeekList() {
    var seen = {};
    var weeks = [];
    function add(w) {
      var n = Number(w);
      if (!Number.isFinite(n) || n < 1 || seen[n]) return;
      seen[n] = true;
      weeks.push(n);
    }
    (H.schedule().items || []).forEach(function (it) { if (it) add(it.week); });
    (A().assessments || []).forEach(function (a) { if (a) add(a.week); });
    var items = H.schedule().items || [];
    var session = A().session;
    return weeks.map(function (w) {
      var range = C.scheduleWeekRange(w, items, session);
      var monday = C.mondayOf(range.start);
      return { week: w, start: range.start, end: range.end, monday: monday, sunday: C.addDays(monday, 6), short: range.short, full: range.full };
    }).sort(function (a, b) {
      if (a.monday < b.monday) return -1;
      if (a.monday > b.monday) return 1;
      return a.week - b.week;
    });
  }
  /* Current week = the academy week whose Monday-Sunday contains today.
     If the session has not started yet, the first academy week is the active session week,
     and the following academy week is the upcoming week.
     If today falls in a gap between academy weeks, there is no current week and the next
     academy week is the upcoming week. After the last academy week, both are empty. */
  function currentAndUpcomingWeeks(today) {
    today = today || C.todayISO();
    var weeks = academyWeekList();
    var mon = C.mondayOf(today);
    var current = null, upcoming = null, reason = "";
    var idx = -1;
    for (var i = 0; i < weeks.length; i++) if (weeks[i].monday === mon) { idx = i; break; }
    if (idx >= 0) {
      current = weeks[idx];
      upcoming = weeks[idx + 1] || null;
      reason = "today";
    } else if (weeks.length && today < weeks[0].monday) {
      current = weeks[0];
      upcoming = weeks[1] || null;
      reason = "before-session";
    } else {
      for (var j = 0; j < weeks.length; j++) {
        if (weeks[j].monday > mon) { upcoming = weeks[j]; break; }
      }
      reason = upcoming ? "gap" : "after-session";
    }
    return { today: today, current: current, upcoming: upcoming, reason: reason, weeks: weeks };
  }
  function recruitEligibleWeeks(today) {
    var cu = currentAndUpcomingWeeks(today);
    var out = [];
    if (cu.current) out.push(cu.current);
    if (cu.upcoming && (!cu.current || Number(cu.upcoming.week) !== Number(cu.current.week))) out.push(cu.upcoming);
    return out;
  }
  function recruitPrintableWeeks(today) {
    return recruitEligibleWeeks(today).filter(function (w) { return !!weekVerification(w.week); });
  }
  function verifiedDateLabel(iso) {
    if (!iso) return "";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return C.fmtDate(String(iso).slice(0, 10));
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
  function verificationBadgeHtml(week) {
    var rec = weekVerification(week);
    if (!rec) return '<span class="week-verify-badge pending">Not verified</span>';
    var by = rec.verifiedBy || "Ms. Couch";
    var when = verifiedDateLabel(rec.verifiedAt);
    return '<span class="week-verify-badge verified">Verified by ' + esc(by) + (when ? " · " + esc(when) : "") + "</span>";
  }
  function weekVerifyRow(info, tag) {
    var rec = weekVerification(info.week);
    var can = canVerifyWeeklySchedule();
    var actions = "";
    if (can) {
      actions = rec
        ? '<button type="button" class="btn secondary small" data-action="week-unverify" data-id="' + esc(info.week) + '">Revoke Verification</button>'
        : '<button type="button" class="btn small" data-action="week-verify" data-id="' + esc(info.week) + '">Verify Week for Recruit Printing</button>';
    } else {
      actions = '<span class="muted small">Read-only</span>';
    }
    return '<div class="week-verify-row' + (tag ? " is-focus" : "") + '" data-week="' + esc(info.week) + '">' +
      '<div class="week-verify-copy"><div class="week-verify-title">' + (tag ? '<span class="week-verify-tag">' + esc(tag) + "</span> " : "") +
      "<b>Week " + esc(info.week) + '</b> <span class="muted">' + esc(info.full || info.short || "") + "</span></div>" +
      verificationBadgeHtml(info.week) + "</div>" +
      '<div class="week-verify-actions">' + actions + "</div></div>";
  }
  function weeklyVerificationPanelHtml() {
    if (!commander()) return "";
    var cu = currentAndUpcomingWeeks();
    var focus = [];
    if (cu.current) focus.push({ info: cu.current, tag: cu.reason === "before-session" ? "This Week · Active session week" : "This Week" });
    if (cu.upcoming && (!cu.current || Number(cu.upcoming.week) !== Number(cu.current.week))) focus.push({ info: cu.upcoming, tag: "Upcoming Week" });
    var focusIds = {};
    focus.forEach(function (f) { focusIds[String(f.info.week)] = true; });
    var rest = cu.weeks.filter(function (w) { return !focusIds[String(w.week)]; });
    var can = canVerifyWeeklySchedule();
    var note = can
      ? "Verify this week or the upcoming week so recruits can view and print that weekly schedule sheet. You can also verify any other academy week ahead of time; recruits still only see this week and the upcoming week."
      : "Read-only status. Only Ms. Couch and Full Admin can verify or revoke a weekly schedule for recruit printing.";
    var html = '<section class="section-card week-verify" id="weeklyScheduleVerification" aria-labelledby="weeklyScheduleVerificationTitle">' +
      '<div class="section-head"><div><h2 id="weeklyScheduleVerificationTitle">Weekly Schedule Verification</h2>' +
      '<p class="muted small" style="margin:4px 0 0">' + note + "</p></div>" +
      '<a class="btn secondary small" href="#/print-schedule">Print Schedule Sheet</a></div>';
    if (focus.length) {
      html += '<div class="week-verify-list">' + focus.map(function (f) { return weekVerifyRow(f.info, f.tag); }).join("") + "</div>";
    } else {
      html += '<div class="muted-box">No current or upcoming academy week is on the schedule for today.</div>';
    }
    if (rest.length) {
      html += '<details class="week-verify-more"><summary>Other academy weeks</summary><div class="week-verify-list">' +
        rest.map(function (w) { return weekVerifyRow(w, ""); }).join("") + "</div></details>";
    }
    html += "</section>";
    return html;
  }
  function setWeekVerification(week, verified) {
    if (!canVerifyWeeklySchedule()) {
      toast("Only Ms. Couch and Full Admin can verify weekly schedules.");
      return;
    }
    var n = Number(week);
    if (!Number.isFinite(n) || n < 1) return;
    var store = verificationStore();
    if (verified) {
      store[String(n)] = { verified: true, verifiedBy: weeklyVerifierLabel(), verifiedAt: new Date().toISOString() };
      toast("Week " + n + " verified for recruit printing.");
    } else {
      delete store[String(n)];
      toast("Verification revoked for Week " + n + ".");
    }
    save();
    var y = window.scrollY;
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    window.scrollTo(0, y);
  }
  function recruitGateNoticeHtml() {
    return '<div class="card recruit-week-gate" id="recruitWeekGate" role="status"><h2>Weekly schedule sheets are not available yet</h2>' +
      "<p>Weekly schedule sheets are hidden until Ms. Couch verifies this week's or the upcoming week's schedule.</p></div>";
  }
  function recruitVerifiedBannerHtml(weeks) {
    return '<div class="recruit-verified-banner" id="recruitVerifiedBanner">' + weeks.map(function (w) {
      return '<div class="recruit-verified-item"><b>Week ' + esc(w.week) + '</b> <span class="muted">' + esc(w.full || w.short || "") + "</span> " + verificationBadgeHtml(w.week) + "</div>";
    }).join("") + "</div>";
  }

  /* ---------------- Printable schedule sheets (3 formats) ---------------- */
  var printFilter = { status: "all", week: "all", format: "wall", ink: "color" };
  var PRINT_FORMATS = [
    ["wall", "Academy Wall Board Grid", "Outlook / FCCJA calendar style: date range, two mini calendars, Monday–Friday hourly grid, color-coded blocks with instructors, and notes rows."],
    ["compact", "Compact Weekly Table", "Structured agenda grouped by week and day with times, categories, instructors, focus areas, and completion checkboxes."],
    ["daily", "Daily Briefing Sheet", "One expanded sheet per day with instructors, tele-course / coverage status, linked study units, and notes space."]
  ];
  var MONTH_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function longDate(isoDate) { var d = C.parseISO(isoDate); return d ? MONTH_FULL[d.getUTCMonth()] + " " + d.getUTCDate() + ", " + d.getUTCFullYear() : isoDate; }
  function printStamp() {
    var n = new Date();
    var h = n.getHours(), mi = n.getMinutes();
    return (n.getMonth() + 1) + "/" + n.getDate() + "/" + n.getFullYear() + " " + (h % 12 || 12) + ":" + (mi < 10 ? "0" : "") + mi + " " + (h < 12 ? "AM" : "PM");
  }
  function toMin(t) { var m = /^(\d{1,2}):(\d{2})$/.exec(t || ""); return m ? (+m[1]) * 60 + (+m[2]) : null; }
  function hourLabel(h) { var x = h % 24; if (x === 0) return "12 AM"; if (x === 12) return "12 PM"; if (x === 7) return "7 AM"; return String(x > 12 ? x - 12 : x); }
  function fmt12(t) { var m = toMin(t); if (m == null) return t || ""; var h = Math.floor(m / 60), mm = m % 60; return (h % 12 || 12) + ":" + (mm < 10 ? "0" : "") + mm + (h >= 12 ? " PM" : " AM"); }
  function typeName(r) {
    var t = r.ref && r.ref.type;
    var map = { exam: "Exam", practical: "Practical", pt: "PT / CT", class: "Class", reading: "Reading", demo: "Demo / Practical", counseling: "TO Counseling", lunch: "Lunch", ptct: "PT/CT", conditioning: "PT Conditioning", other: "Other" };
    if (r.src === "assessment") return r.kind === "practical" ? "Practical" : "Written exam";
    return map[t] || catLabelSafe(r.cat);
  }
  function catLabelSafe(id) { var c = catById(id); return c ? c.label : "Other"; }
  function unitOf(r) { var id = r.ref && r.ref.unitId; if (!id || !H.data || !H.data().units) return null; return H.data().units.filter(function (u) { return u.id === id; })[0] || null; }
  function coverageOf(r) {
    var list = (V().coverage || []);
    return list.filter(function (c) { return c && (c.itemId === r.id || (c.date && c.date === r.date && c.title && c.title === r.title)); })[0] || null;
  }
  function coverageText(c) {
    if (!c) return "In-person (no tele-course / class video posted)";
    var kind = c.mode === "video" || c.kind === "video" || c.type === "video" ? "Class Video" : "Live Tele-Course";
    return "Instructor Unavailable · " + kind + (c.title ? ": " + c.title : "");
  }
  function weekDays(week, rows) {
    var range = C.scheduleWeekRange(week, H.schedule().items, A().session);
    var mon = C.mondayOf(range.start);
    var out = [];
    for (var d = 0; d < 5; d++) {
      var date = C.addDays(mon, d);
      var dayRows = rows.filter(function (r) { return Number(r.week) === Number(week) && r.day === C.DAYS[d]; }).sort(function (a, b) { return String(a.start).localeCompare(String(b.start)); });
      if (!dayRows.length) {
        var any = rows.filter(function (r) { return Number(r.week) === Number(week) && r.day === C.DAYS[d]; })[0];
        if (any) date = any.date;
      } else {
        var dd = C.scheduleDayDate({ week: week, day: C.DAYS[d], date: dayRows[0].explicitDate || "" }, H.schedule().items, A().session);
        if (dd) date = dd;
      }
      out.push({ day: C.DAYS[d], date: date, rows: dayRows, holiday: C.closureOn(date, A()) });
    }
    return { range: range, mon: mon, days: out };
  }
  function miniCal(year, month, hiStart, hiEnd) {
    var first = new Date(Date.UTC(year, month, 1));
    var startDow = first.getUTCDay();
    var dim = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    var html = '<div class="wb-mini"><div class="wb-mini-title">' + MONTH_FULL[month] + " " + year + '</div><table><thead><tr><th>Su</th><th>Mo</th><th>Tu</th><th>We</th><th>Th</th><th>Fr</th><th>Sa</th></tr></thead><tbody><tr>';
    var cell = 0;
    for (var i = 0; i < startDow; i++) { html += "<td></td>"; cell++; }
    for (var d = 1; d <= dim; d++) {
      if (cell === 7) { html += "</tr><tr>"; cell = 0; }
      var iso = year + "-" + (month + 1 < 10 ? "0" : "") + (month + 1) + "-" + (d < 10 ? "0" : "") + d;
      var cls = (hiStart && iso >= hiStart && iso <= hiEnd) ? ' class="wb-hi"' : "";
      html += "<td" + cls + ">" + d + "</td>";
      cell++;
    }
    while (cell < 7) { html += "<td></td>"; cell++; }
    html += "</tr></tbody></table></div>";
    return html;
  }
  function wbKind(r) {
    var t = (r.ref && r.ref.type) || "";
    var title = String(r.title || "").toLowerCase();
    if (t === "lunch" || r.cat === "lunch" || /^lunch\b/.test(title)) return "lunch";
    if (t === "counseling" || r.cat === "counseling" || /counsel/.test(title)) return "exam";
    if (r.src === "assessment" || t === "exam" || r.cat === "exam" || /\bexam\b|\bquiz\b/.test(title)) return "exam";
    if (t === "demo" || t === "practical" || r.cat === "demo" || r.cat === "practical" || /demo|practical/.test(title)) return "demo";
    if (t === "pt" || t === "ptct" || t === "conditioning" || r.cat === "pt" || r.cat === "conditioning" || /^pt\b|physical training|conditioning/.test(title)) return "pt";
    return "class";
  }
  function wallBoard(week, rows, pageNo) {
    var info = weekDays(week, rows);
    var mon = info.mon, fri = C.addDays(mon, 4);
    var startD = C.parseISO(mon);
    var m1 = { y: startD.getUTCFullYear(), m: startD.getUTCMonth() };
    var m2 = m1.m === 11 ? { y: m1.y + 1, m: 0 } : { y: m1.y, m: m1.m + 1 };
    var railStart = 7 * 60, railEnd = 16 * 60;
    info.days.forEach(function (d) { d.rows.forEach(function (r) { var e = toMin(r.end); if (e != null && e > railEnd) railEnd = Math.ceil(e / 60) * 60; var s = toMin(r.start); if (s != null && s < railStart) railStart = Math.floor(s / 60) * 60; }); });
    var hours = (railEnd - railStart) / 60;
    var html = '<section class="wb-page" data-week="' + esc(week) + '"><div class="wb-header"><div class="wb-range"><div>' + esc(longDate(mon)) + ' -</div><div>' + esc(longDate(fri)) + '</div></div><div class="wb-minis">' +
      miniCal(m1.y, m1.m, mon, fri) + miniCal(m2.y, m2.m, mon, fri) + '</div></div>';
    var rowPx = Math.max(26, Math.min(62, Math.floor(560 / hours)));
    html += '<div class="wb-grid" style="--hours:' + hours + ';--row:' + rowPx + 'px"><div class="wb-corner"></div>';
    info.days.forEach(function (d, i) {
      var dn = C.parseISO(d.date);
      html += '<div class="wb-dayhead' + (d.holiday ? " is-holiday" : "") + '"><div class="wb-dayname">' + esc(d.day.toUpperCase()) + '</div><div class="wb-daynum">' + (dn ? dn.getUTCDate() : "") + "</div>" +
        (i === 0 ? '<div class="wb-weekbadge">Week ' + esc(week) + "</div>" : "") + "</div>";
    });
    html += '<div class="wb-rail">';
    for (var h = 0; h < hours; h++) html += '<div class="wb-hour" style="top:' + (h / hours * 100) + '%">' + hourLabel(railStart / 60 + h) + "</div>";
    html += "</div>";
    info.days.forEach(function (d) {
      html += '<div class="wb-col' + (d.holiday ? " is-holiday" : "") + '">';
      for (var g = 1; g < hours; g++) html += '<div class="wb-line" style="top:' + (g / hours * 100) + '%"></div>';
      if (d.holiday && !d.rows.length) {
        html += '<div class="wb-holiday"><div class="wb-holiday-name">' + esc(d.holiday.name) + '</div><div class="wb-holiday-off">Holiday (Off)</div><div class="wb-holiday-sub">No classes, practicals, or PT scheduled</div></div>';
      }
      // Lay overlapping blocks side by side.
      var placed = d.rows.map(function (r) { var s = toMin(r.start); var e = toMin(r.end); if (s == null) s = railStart; if (e == null || e <= s) e = s + 30; return { r: r, s: s, e: e }; });
      placed.forEach(function (p, idx) {
        var overlap = placed.filter(function (q) { return q.s < p.e && p.s < q.e; });
        p.n = overlap.length; p.k = overlap.indexOf(p);
      });
      placed.forEach(function (p) {
        var r = p.r, kind = wbKind(r);
        var top = (p.s - railStart) / (railEnd - railStart) * 100;
        var hgt = (p.e - p.s) / (railEnd - railStart) * 100;
        var w = 100 / p.n;
        var short = (p.e - p.s) <= 30;
        html += '<div class="wb-ev wb-' + kind + (short ? " wb-short" : "") + '" style="top:calc(' + top + '% + 2px);height:calc(' + hgt + '% - 4px);left:calc(' + (p.k * w) + '% + 3px);width:calc(' + w + '% - 6px)">' +
          '<div class="wb-ev-title">' + esc(r.title) + (kind === "lunch" ? ' <span class="wb-recur" title="Recurring">↻</span>' : "") + "</div>" +
          (r.instructor ? '<div class="wb-ev-inst">' + esc(r.instructor) + "</div>" : "") +
          (d.holiday ? '<div class="wb-ev-inst">(' + esc(d.holiday.name) + " — Holiday Off; verify)</div>" : "") + "</div>";
      });
      html += "</div>";
    });
    html += "</div>";
    html += '<div class="wb-notes">';
    for (var n = 0; n < 4; n++) html += '<div class="wb-note-row"><span></span><span></span><span></span><span></span><span></span></div>';
    html += "</div>";
    html += '<div class="wb-foot"><span>Fairfax County Criminal Justice Academy</span><span>' + pageNo + "</span><span>" + esc(printStamp()) + "</span></div></section>";
    return html;
  }
  function compactTable(weeks, rows) {
    var sess = A().session;
    var html = '<div class="print-sheet" id="printSheet"><div class="print-head"><img src="icons/icon-192.png" alt=""><div><div class="sub">Fairfax County Criminal Justice Academy</div><h1>Compact Weekly Schedule</h1><div>' + esc(sess.name || "") + "</div></div></div>" +
      '<div class="print-meta"><span><b>Showing:</b> ' + (printFilter.week !== "all" ? "Week " + esc(printFilter.week) : "All weeks") + "</span><span><b>Entries:</b> " + rows.length + "</span><span><b>Printed:</b> " + esc(printStamp()) + "</span></div>";
    if (!rows.length) html += '<div class="muted-box">No schedule entries match this selection.</div>';
    weeks.forEach(function (w) {
      var info = weekDays(w, rows);
      html += '<section class="print-week"><h2>Week ' + esc(w) + "<span>" + esc(longDate(info.mon)) + " – " + esc(longDate(C.addDays(info.mon, 4))) + "</span></h2>";
      info.days.forEach(function (d) {
        if (!d.rows.length && !d.holiday) return;
        html += '<h3 class="cw-day' + (d.holiday ? " is-holiday" : "") + '">' + esc(d.day) + " · " + esc(longDate(d.date)) + (d.holiday ? ' <span class="cw-holiday-tag">' + esc(d.holiday.name) + " — Holiday (Off)</span>" : "") + "</h3>";
        if (d.holiday && !d.rows.length) { html += '<div class="cw-holiday-row">' + esc(d.holiday.name) + " — Holiday (Off) · No classes, practicals, or PT scheduled.</div>"; return; }
        html += '<table class="print-table cw-table"><thead><tr><th class="cw-chk">✓</th><th>Time</th><th>Category</th><th>Title</th><th>Instructor(s)</th><th>Focus / Notes</th></tr></thead><tbody>';
        d.rows.forEach(function (r) {
          html += '<tr class="' + (r.done ? "is-done" : "") + '"><td class="cw-chk"><span class="cw-box">' + (r.done ? "✓" : "") + '</span></td><td class="print-date">' + esc(fmt12(r.start) || "—") + (r.end ? " – " + esc(fmt12(r.end)) : "") + '</td><td class="cat-cell" style="--c:' + esc(catColor(r.cat)) + '">' + esc(typeName(r)) + "</td><td class='cw-title'><b>" + esc(r.title) + "</b>" + (r.location ? '<div class="muted small">' + esc(r.location) + "</div>" : "") + "</td><td class='cw-inst' data-label='Instructor(s)'>" + esc(r.instructor || "") + "</td><td class='cw-notes' data-label='Focus / Notes'>" + esc(r.notes || "") + "</td></tr>";
        });
        html += "</tbody></table>";
      });
      html += "</section>";
    });
    html += '<div class="print-foot"><span>Fairfax County Criminal Justice Academy · Compact Weekly Table</span><span>Printed ' + esc(printStamp()) + "</span></div></div>";
    return html;
  }
  function dailySheets(weeks, rows) {
    var html = '<div class="print-sheet daily-sheet" id="printSheet">';
    var count = 0;
    weeks.forEach(function (w) {
      var info = weekDays(w, rows);
      info.days.forEach(function (d) {
        if (!d.rows.length && !d.holiday) return;
        count++;
        html += '<section class="db-page"><div class="print-head"><img src="icons/icon-192.png" alt=""><div><div class="sub">Fairfax County Criminal Justice Academy · Daily Briefing Sheet</div><h1>' + esc(d.day) + ", " + esc(longDate(d.date)) + "</h1><div>Week " + esc(w) + " · " + esc(A().session.name || "") + "</div></div></div>";
        if (d.holiday) html += '<div class="cw-holiday-row db-holiday">' + esc(d.holiday.name) + " — Holiday (Off)" + (d.rows.length ? "" : " · No classes, practicals, or PT scheduled.") + "</div>";
        d.rows.forEach(function (r) {
          var u = unitOf(r);
          var cov = coverageOf(r);
          html += '<div class="db-block" style="--c:' + esc(catColor(r.cat)) + '"><div class="db-time">' + esc(fmt12(r.start) || "—") + (r.end ? "<br>" + esc(fmt12(r.end)) : "") + '</div><div class="db-main"><div class="db-title">' + esc(r.title) + ' <span class="chip">' + esc(typeName(r)) + "</span>" + (r.done ? ' <span class="status-pill done">Done</span>' : "") + "</div>" +
            '<div class="db-meta"><span><b>Instructor(s):</b> ' + esc(r.instructor || "—") + "</span>" + (r.location ? "<span><b>Location:</b> " + esc(r.location) + "</span>" : "") + "</div>" +
            '<div class="db-meta"><span><b>Tele-Course / Coverage:</b> ' + esc(coverageText(cov)) + "</span></div>" +
            '<div class="db-meta"><span><b>Linked study unit:</b> ' + (u ? "Unit " + esc(u.number) + " · " + esc(u.title) : "—") + "</span></div>" +
            (r.notes ? '<div class="db-meta"><span><b>Focus / Notes:</b> ' + esc(r.notes) + "</span></div>" : "") +
            "</div></div>";
        });
        html += '<div class="db-notes"><div><b>Instructor notes</b><div class="db-lines"></div></div><div><b>Recruit notes</b><div class="db-lines"></div></div></div>';
        html += '<div class="wb-foot"><span>Fairfax County Criminal Justice Academy</span><span>' + count + "</span><span>" + esc(printStamp()) + "</span></div></section>";
      });
    });
    if (!count) html += '<div class="muted-box">No schedule entries match this selection.</div>';
    html += "</div>";
    return html;
  }
  function viewPrintSchedule() {
    var rows = allRows(true);
    var weeks = [];
    rows.forEach(function (r) { if (weeks.indexOf(r.week) < 0) weeks.push(r.week); });
    H.schedule().items.forEach(function (r) { if (weeks.indexOf(r.week) < 0) weeks.push(r.week); });
    weeks.sort(function (a, b) { return a - b; });
    var admin = commander();
    var main = H.main();
    if (!admin) {
      var allowed = recruitPrintableWeeks();
      if (!allowed.length) {
        printFilter.week = "";
        main.innerHTML = H.pageHead("Printable Schedule Sheets", "Print schedule sheets", "Weekly schedule sheets for recruits are released only after Ms. Couch verifies this week or the upcoming week.",
          '<a class="btn secondary" href="#/schedule">Back to schedule</a>').replace('class="page-head"', 'class="page-head print-controls"') +
          recruitGateNoticeHtml();
        return;
      }
      var allowedIds = allowed.map(function (w) { return String(w.week); });
      if (allowedIds.indexOf(String(printFilter.week)) < 0) printFilter.week = allowedIds.length > 1 ? "allowed" : allowedIds[0];
      var weekOptions = (allowed.length > 1 ? '<option value="allowed"' + (printFilter.week === "allowed" ? " selected" : "") + ">Verified this week and upcoming week</option>" : "") +
        allowed.map(function (w) { return '<option value="' + w.week + '"' + (String(printFilter.week) === String(w.week) ? " selected" : "") + ">Week " + w.week + " (" + esc(w.short) + ")</option>"; }).join("");
      main.innerHTML = H.pageHead("Printable Schedule Sheets", "Print schedule sheets", "You can view and print the verified schedule for this week or the upcoming week.",
        '<button class="btn gold" data-action="print-now">Print Weekly Sheet</button><a class="btn secondary" href="#/schedule">Back to schedule</a>').replace('class="page-head"', 'class="page-head print-controls"') +
        recruitVerifiedBannerHtml(allowed) +
        '<div class="card print-controls" style="margin-bottom:16px"><div class="print-format-grid" role="radiogroup" aria-label="Print format">' + PRINT_FORMATS.map(function (f) {
          return '<label class="print-format' + (printFilter.format === f[0] ? " on" : "") + '"><input type="radio" name="prFormat" value="' + f[0] + '"' + (printFilter.format === f[0] ? " checked" : "") + "><b>" + f[1] + "</b><small>" + f[2] + "</small></label>";
        }).join("") + '</div><div class="toolbar" style="margin:12px 0 0"><label class="field">Weeks<select id="prWeek">' + weekOptions + '</select></label>' +
        '<label class="field">Color<select id="prInk"><option value="color">Color</option><option value="bw"' + (printFilter.ink === "bw" ? " selected" : "") + '>Ink-saver black &amp; white</option></select></label>' +
        '<label class="field">Include<select id="prStatus"><option value="all">All items</option><option value="upcoming"' + (printFilter.status === "upcoming" ? " selected" : "") + '>Upcoming only</option><option value="done"' + (printFilter.status === "done" ? " selected" : "") + '>Completed only</option></select></label>' +
        '<div class="field" style="justify-content:flex-end"><button class="btn" data-action="print-now">Print Weekly Sheet</button></div></div></div>' +
        '<div class="print-preview-label print-controls muted small">Live preview</div><div id="printSheetWrap"></div>';
    } else {
      if (printFilter.week === "all" && printFilter.format === "wall") printFilter.week = weeks.indexOf(17) >= 0 ? "17" : String(weeks[0] || "all");
      if (printFilter.week === "allowed" || printFilter.week === "") printFilter.week = weeks.indexOf(17) >= 0 ? "17" : String(weeks[0] || "all");
      main.innerHTML = weeklyVerificationPanelHtml() +
        H.pageHead("Printable Schedule Sheets", "Print schedule sheets", "Choose a printable format: the Academy Wall Board Grid (FCCJA calendar style), the Compact Weekly Table, or the Daily Briefing Sheet. Pick a week or all weeks, choose color or ink-saver black &amp; white, preview, then print or save as PDF. Admin Mode can preview and print any week while verifying it.",
        '<button class="btn gold" data-action="print-now">Print / Save PDF</button><a class="btn secondary" href="#/schedule">Back to schedule</a>').replace('class="page-head"', 'class="page-head print-controls"') +
        '<div class="card print-controls" style="margin-bottom:16px"><div class="print-format-grid" role="radiogroup" aria-label="Print format">' + PRINT_FORMATS.map(function (f) {
          return '<label class="print-format' + (printFilter.format === f[0] ? " on" : "") + '"><input type="radio" name="prFormat" value="' + f[0] + '"' + (printFilter.format === f[0] ? " checked" : "") + "><b>" + f[1] + "</b><small>" + f[2] + "</small></label>";
        }).join("") + '</div><div class="toolbar" style="margin:12px 0 0"><label class="field">Weeks<select id="prWeek"><option value="all"' + (printFilter.week === "all" ? " selected" : "") + '>All weeks</option>' + weeks.map(function (w) { return '<option value="' + w + '"' + (String(printFilter.week) === String(w) ? " selected" : "") + ">Week " + w + " (" + esc(C.scheduleWeekRange(w, H.schedule().items, A().session).short) + ")</option>"; }).join("") + '</select></label>' +
        '<label class="field">Color<select id="prInk"><option value="color">Color</option><option value="bw"' + (printFilter.ink === "bw" ? " selected" : "") + '>Ink-saver black &amp; white</option></select></label>' +
        '<label class="field">Include<select id="prStatus"><option value="all">All items</option><option value="upcoming"' + (printFilter.status === "upcoming" ? " selected" : "") + '>Upcoming only</option><option value="done"' + (printFilter.status === "done" ? " selected" : "") + '>Completed only</option></select></label>' +
        '<div class="field" style="justify-content:flex-end"><button class="btn" data-action="print-now">Print / Save PDF</button></div></div></div>' +
        '<div class="print-preview-label print-controls muted small">Live preview</div><div id="printSheetWrap"></div>';
    }
    Array.prototype.forEach.call(main.querySelectorAll('input[name="prFormat"]'), function (el) {
      el.addEventListener("change", function (e) {
        printFilter.format = e.target.value;
        Array.prototype.forEach.call(main.querySelectorAll(".print-format"), function (l) { l.classList.toggle("on", l.querySelector("input").checked); });
        renderPrintSheet();
      });
    });
    var st = document.getElementById("prStatus");
    if (st) st.addEventListener("change", function (e) { printFilter.status = e.target.value; renderPrintSheet(); });
    var wk = document.getElementById("prWeek");
    if (wk) wk.addEventListener("change", function (e) { printFilter.week = e.target.value; renderPrintSheet(); });
    var ink = document.getElementById("prInk");
    if (ink) ink.addEventListener("change", function (e) { printFilter.ink = e.target.value; renderPrintSheet(); });
    renderPrintSheet();
  }
  function renderPrintSheet() {
    var wrap = document.getElementById("printSheetWrap");
    if (!wrap) return;
    var recruitAllowed = null;
    if (!commander()) {
      recruitAllowed = recruitPrintableWeeks().map(function (w) { return String(w.week); });
      if (!recruitAllowed.length) { wrap.innerHTML = ""; return; }
      if (printFilter.week !== "allowed" && recruitAllowed.indexOf(String(printFilter.week)) < 0) {
        printFilter.week = recruitAllowed.length > 1 ? "allowed" : recruitAllowed[0];
      }
    }
    var rows = allRows(true).filter(function (r) {
      if (printFilter.status === "upcoming" && r.done) return false;
      if (printFilter.status === "done" && !r.done) return false;
      if (recruitAllowed) {
        if (recruitAllowed.indexOf(String(r.week)) < 0) return false;
        if (printFilter.week !== "allowed" && String(r.week) !== String(printFilter.week)) return false;
        return true;
      }
      if (printFilter.week !== "all" && String(r.week) !== String(printFilter.week)) return false;
      return true;
    });
    var weeks = [];
    rows.forEach(function (r) { if (weeks.indexOf(r.week) < 0) weeks.push(r.week); });
    if (!recruitAllowed && printFilter.week !== "all" && weeks.indexOf(Number(printFilter.week)) < 0 && weeks.indexOf(printFilter.week) < 0) weeks.push(Number(printFilter.week) || printFilter.week);
    if (recruitAllowed && printFilter.week !== "allowed" && weeks.indexOf(Number(printFilter.week)) < 0 && weeks.indexOf(printFilter.week) < 0 && recruitAllowed.indexOf(String(printFilter.week)) >= 0) weeks.push(Number(printFilter.week) || printFilter.week);
    weeks.sort(function (a, b) { return a - b; });
    var html;
    if (printFilter.format === "wall") {
      html = '<div class="wb-wrap' + (printFilter.ink === "bw" ? " ink-bw" : "") + '" id="printSheet">' + weeks.map(function (w, i) { return wallBoard(w, rows.filter(function (r) { return Number(r.week) === Number(w); }), i + 1); }).join("") + "</div>";
    } else if (printFilter.format === "daily") {
      html = dailySheets(weeks, rows);
    } else {
      html = compactTable(weeks, rows);
    }
    wrap.innerHTML = html;
    wrap.classList.toggle("ink-bw", printFilter.ink === "bw");
    document.body.classList.toggle("print-landscape", printFilter.format === "wall");
  }

  /* ---------------- Commander: birthdays ---------------- */
  function cmdBirthdays() {
    var list = V().birthdays.slice().sort(function (a, b) { return a.month - b.month || a.day - b.day || a.name.localeCompare(b.name); });
    return '<div class="grid grid-2" style="margin-bottom:16px">' + birthdayCard(false) +
      '<div class="card"><div class="section-head"><h2>Bulk import roster</h2></div><p class="muted small">Paste or upload a CSV or JSON roster exported from an admin spreadsheet. CSV format: <code>Name,MM-DD,Squad</code> (one recruit per line; a header row is optional). JSON: <code>[{"name":"…","birthday":"MM-DD","squad":"…"}]</code>.</p>' +
      '<label class="field">Paste roster<textarea id="bdPaste" rows="5" placeholder="Name,MM-DD,Squad"></textarea></label>' +
      '<div class="btn-row"><button class="btn" data-action="bd-import-paste">Import pasted roster</button><button class="btn secondary" data-action="bd-import-file">Upload CSV / JSON file</button><button class="btn secondary" data-action="bd-export">Export roster (JSON)</button></div></div></div>' +
      '<div class="section-card" id="birthdayRosterSection" tabindex="-1"><div class="section-head"><div><div class="eyebrow muted small" style="font-weight:700;letter-spacing:.08em;text-transform:uppercase">Roster management</div><h2 style="margin:2px 0 0">Add &amp; edit recruit birthdays</h2><div class="muted small">Recruit roster (' + list.length + ')</div></div><div class="btn-row"><button class="btn" data-action="bd-add">+ Add recruit</button><a class="btn secondary" href="#/commander/recruits">Session Recruits</a></div></div>' +
      (list.length ? '<div class="table-scroll"><table class="editor-table stack"><thead><tr><th>Name</th><th>Birthday</th><th>Squad / Platoon</th><th>Notes</th><th>Actions</th></tr></thead><tbody>' + list.map(function (b) {
        return '<tr><td class="row-title">' + esc(b.name) + '</td><td data-label="Birthday">' + MONTHS[b.month - 1] + " " + b.day + '</td><td data-label="Squad">' + esc(b.squad || "—") + '</td><td data-label="Notes">' + esc(b.notes || "") + '</td><td><div class="btn-row"><button class="btn small secondary" data-action="bd-edit" data-id="' + esc(b.id) + '">Edit</button><button class="btn small danger" data-action="bd-delete" data-id="' + esc(b.id) + '">Delete</button></div></td></tr>';
      }).join("") + "</tbody></table></div>" : '<div class="muted-box">No recruits on the roster yet. Use <b>Add recruit</b> or import a roster above.</div>') + "</div>";
  }
  function birthdayForm(b) {
    var x = b || { name: "", month: 1, day: 1, squad: "", notes: "" };
    H.openModal("<h2>" + (b ? "Edit recruit birthday" : "Add recruit birthday") + '</h2><form id="bdForm" data-id="' + (b ? esc(b.id) : "") + '"><div class="form-grid">' +
      '<label class="field full">Recruit name<input type="text" name="name" required maxlength="120" value="' + esc(x.name) + '"></label>' +
      '<label class="field">Birth month<select name="month">' + MONTHS.map(function (m, i) { return '<option value="' + (i + 1) + '"' + (x.month === i + 1 ? " selected" : "") + ">" + m + "</option>"; }).join("") + "</select></label>" +
      '<label class="field">Birth day<input type="number" name="day" min="1" max="31" value="' + esc(x.day) + '"></label>' +
      '<label class="field">Squad / Platoon (optional)<input type="text" name="squad" maxlength="60" value="' + esc(x.squad) + '"></label>' +
      '<label class="field full">Notes (optional)<input type="text" name="notes" maxlength="300" value="' + esc(x.notes) + '"></label>' +
      '</div><div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button class="btn" type="submit">Save</button></div></form>');
  }
  function parseMonthDay(v) {
    v = String(v || "").trim();
    var m = /^(\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.]\d{2,4})?$/.exec(v);
    if (m) return { month: +m[1], day: +m[2] };
    m = /^\d{4}-(\d{1,2})-(\d{1,2})/.exec(v);
    if (m) return { month: +m[1], day: +m[2] };
    m = /^([A-Za-z]{3,9})\.?\s+(\d{1,2})$/.exec(v);
    if (m) { var idx = MONTHS.map(function (x) { return x.toLowerCase(); }).indexOf(m[1].slice(0, 3).toLowerCase()); if (idx >= 0) return { month: idx + 1, day: +m[2] }; }
    return null;
  }
  function splitCsvLine(line) {
    var out = [], cur = "", q = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (ch === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
      else if ((ch === "," || ch === "\t" || ch === ";") && !q) { out.push(cur); cur = ""; }
      else cur += ch;
    }
    out.push(cur);
    return out.map(function (s) { return s.trim(); });
  }
  function parseBirthdayRoster(text) {
    text = String(text || "").trim();
    var out = [];
    if (!text) return out;
    if (text[0] === "[" || text[0] === "{") {
      var obj = JSON.parse(text);
      var arr = Array.isArray(obj) ? obj : Array.isArray(obj.birthdays) ? obj.birthdays : Array.isArray(obj.recruits) ? obj.recruits : [];
      arr.forEach(function (r) {
        if (!r) return;
        var md = r.month && r.day ? { month: +r.month, day: +r.day } : parseMonthDay(r.birthday || r.dob || r.birthdate || r.date);
        if (md) out.push(normBirthday({ name: r.name || ((r.firstName || "") + " " + (r.lastName || "")).trim(), month: md.month, day: md.day, squad: r.squad || r.platoon || "", notes: r.notes || "" }));
      });
      return out.filter(Boolean);
    }
    text.split(/\r?\n/).forEach(function (line) {
      if (!line.trim()) return;
      var cols = splitCsvLine(line);
      if (/^name$/i.test(cols[0])) return;
      var md = null, mdIdx = -1;
      for (var i = 1; i < cols.length; i++) { md = parseMonthDay(cols[i]); if (md) { mdIdx = i; break; } }
      if (!md && cols.length >= 3 && /^\d{1,2}$/.test(cols[1]) && /^\d{1,2}$/.test(cols[2])) { md = { month: +cols[1], day: +cols[2] }; mdIdx = 2; }
      if (!md) return;
      var squad = cols.filter(function (_, i) { return i > mdIdx; })[0] || "";
      out.push(normBirthday({ name: cols[0], month: md.month, day: md.day, squad: squad }));
    });
    return out.filter(Boolean);
  }
  function importBirthdays(text) {
    var list;
    try { list = parseBirthdayRoster(text); } catch (e) { toast("Could not read that roster. Use CSV (Name,MM-DD,Squad) or JSON."); return; }
    if (!list.length) { toast("No recruit birthdays found. Use the format Name,MM-DD,Squad."); return; }
    var added = 0;
    list.forEach(function (b) {
      var dup = V().birthdays.some(function (x) { return x.name.toLowerCase() === b.name.toLowerCase() && x.month === b.month && x.day === b.day; });
      if (!dup) { V().birthdays.push(b); added++; }
    });
    save(); H.route(); toast("Imported " + added + " recruit birthday" + (added === 1 ? "" : "s") + (added < list.length ? " (" + (list.length - added) + " duplicate skipped)" : "") + ".");
  }

  /* ---------------- Microsoft Teams ---------------- */
  function teamsGuide() {
    return '<details class="guide"><summary>IT / Admin Teams Sync Guide</summary><ol>' +
      "<li><b>SharePoint / channel link:</b> In Microsoft Teams open the channel, choose <b>Files</b>, then <b>Open in SharePoint</b>. Copy the address from the browser and paste it under <b>Channel &amp; folder links</b>. Recruits can open it when online.</li>" +
      "<li><b>File list export:</b> In the SharePoint document library, switch to list view and export to CSV or Excel (save as CSV). Upload or paste it under <b>Import Teams materials</b>. Columns such as <code>Name</code>, <code>Link</code>, and <code>Modified</code> are recognized.</li>" +
      "<li><b>Microsoft Graph API:</b> County IT can export channel messages (<code>/teams/{id}/channels/{id}/messages</code>) or drive items (<code>/drives/{id}/items/{id}/children</code>) as JSON. Paste the JSON response; the app reads the <code>value</code> list, titles, links, and dates.</li>" +
      "<li><b>Power Automate:</b> A flow can list channel files or posts and write them to a CSV/JSON file or email. Save that file and import it here.</li>" +
      "<li><b>Distribute offline:</b> Synced materials and links are included in the 30-day monthly update bundle, so recruits receive them even without a network connection.</li>" +
      '</ol><p class="muted small">The app works fully offline and never signs in to Microsoft Teams itself. Links open in Teams or SharePoint when the device is online.</p></details>';
  }
  function materialsListHtml(editable) {
    var mats = V().teamsMaterials;
    var cats = [];
    mats.forEach(function (m) { if (m.category && cats.indexOf(m.category) < 0) cats.push(m.category); });
    var shown = mats.filter(function (m) { return teamsFilter === "all" || (m.category || "") === teamsFilter; });
    var html = '<div class="light-pills reminder-filters" style="margin-bottom:8px"><button type="button" class="pill-btn' + (teamsFilter === "all" ? " on" : "") + '" data-action="tm-filter" data-id="all">All</button>' + cats.map(function (c) { return '<button type="button" class="pill-btn' + (teamsFilter === c ? " on" : "") + '" data-action="tm-filter" data-id="' + esc(c) + '">' + esc(c) + "</button>"; }).join("") + "</div>";
    if (!mats.length) return html + '<div class="muted-box">No Teams materials synced yet.' + (editable ? " Paste or upload a Teams / SharePoint export above." : " Materials shared by the Academy Admin will appear here.") + "</div>";
    if (!shown.length) return html + '<div class="muted-box">No materials in this category.</div>';
    return html + shown.map(function (m) {
      return '<div class="teams-item"><div class="grow"><div><b>' + esc(m.title) + "</b> " + (m.required ? '<span class="cat-badge req-chip">Required</span> ' : "") + (m.category ? '<span class="chip">' + esc(m.category) + "</span>" : "") + "</div>" +
        (m.summary ? '<div class="small">' + esc(m.summary) + "</div>" : "") + '<div class="muted small">' + esc(m.source || "Microsoft Teams") + (m.datePosted ? " · Posted " + esc(m.datePosted) : "") + (m.url ? ' · <a href="' + esc(m.url) + '" target="_blank" rel="noopener">Open link</a>' : "") + "</div></div>" +
        '<div class="btn-row">' + (m.url ? '<a class="btn small secondary" href="' + esc(m.url) + '" target="_blank" rel="noopener">Open</a>' : "") +
        (editable ? '<button class="btn small secondary" data-action="tm-required" data-id="' + esc(m.id) + '">' + (m.required ? "Unmark required" : "Mark required") + '</button><button class="btn small secondary" data-action="tm-edit" data-id="' + esc(m.id) + '">Edit</button><button class="btn small danger" data-action="tm-delete" data-id="' + esc(m.id) + '">Delete</button>' : "") + "</div></div>";
    }).join("");
  }
  var teamsFilter = "all";
  function teamsLinksHtml(editable) {
    var links = V().teamsLinks;
    if (!links.length) return '<div class="muted-box">No Teams channel or SharePoint folder links saved yet.</div>';
    return links.map(function (l) {
      return '<div class="teams-item"><div class="grow"><b>' + esc(l.title) + "</b> " + (l.category ? '<span class="chip">' + esc(l.category) + "</span>" : "") + '<div class="muted small" style="overflow-wrap:anywhere">' + esc(l.url) + "</div>" + (l.notes ? '<div class="small">' + esc(l.notes) + "</div>" : "") + "</div>" +
        '<div class="btn-row"><a class="btn small secondary" href="' + esc(l.url) + '" target="_blank" rel="noopener">Open in Teams</a>' + (editable ? '<button class="btn small secondary" data-action="tl-edit" data-id="' + esc(l.id) + '">Edit</button><button class="btn small danger" data-action="tl-delete" data-id="' + esc(l.id) + '">Delete</button>' : "") + "</div></div>";
    }).join("");
  }
  function cmdTeams() {
    return '<div class="grid grid-2"><div class="section-card"><div class="section-head"><h2>Channel &amp; folder links</h2></div><p class="muted small">Link Microsoft Teams channels or SharePoint folders for each course or category.</p>' +
      '<form id="tlForm"><div class="form-grid"><label class="field">Title<input type="text" name="title" maxlength="160" placeholder="e.g., Legal block — channel files"></label><label class="field">Course / category<input type="text" name="category" maxlength="80" placeholder="e.g., Legal"></label>' +
      '<label class="field full">Teams channel or SharePoint folder URL<input type="url" name="url" placeholder="https://…" required></label><label class="field full">Notes (optional)<input type="text" name="notes" maxlength="600"></label></div><div class="btn-row" style="margin-top:10px"><button class="btn" type="submit">Save link</button></div></form>' +
      '<div style="margin-top:12px">' + teamsLinksHtml(true) + "</div></div>" +
      '<div class="section-card"><div class="section-head"><h2>Import Teams materials</h2></div><p class="muted small">Paste or upload a Teams / SharePoint JSON, CSV, or list of links (title, category, URL, summary, date posted), or paste a Microsoft Graph channel messages / files JSON response.</p>' +
      '<label class="field">Paste materials<textarea id="tmPaste" rows="6" placeholder="Title,Category,URL,Summary,Date posted"></textarea></label>' +
      '<div class="btn-row"><button class="btn" data-action="tm-import-paste">Parse and import</button><button class="btn secondary" data-action="tm-import-file">Upload JSON / CSV file</button><button class="btn secondary" data-action="tm-add">+ Add material manually</button></div>' +
      teamsGuide() + "</div></div>" +
      '<div class="section-card"><div class="section-head"><h2>Synced Teams materials (' + V().teamsMaterials.length + ')</h2><a class="btn secondary small" href="#/teams">Recruit view</a></div><div id="tmList">' + materialsListHtml(true) + "</div></div>";
  }
  function viewTeams() {
    H.main().innerHTML = H.pageHead("Microsoft Teams", "Teams materials", "Course materials and channel links shared by the Academy Admin from Microsoft Teams. Links open in Teams or SharePoint when online; the list itself is stored on this device for offline use.",
      commander() ? '<a class="btn" href="#/commander/teams">Manage Teams sync</a>' : "") +
      '<div class="section-card"><h2>Channel &amp; folder links</h2>' + teamsLinksHtml(false) + "</div>" +
      '<div class="section-card"><h2>Materials (' + V().teamsMaterials.length + ')</h2><div id="tmList">' + materialsListHtml(false) + "</div></div>";
  }
  function materialForm(m) {
    var x = m || { title: "", category: "", url: "", summary: "", datePosted: "", required: false };
    H.openModal("<h2>" + (m ? "Edit Teams material" : "Add Teams material") + '</h2><form id="tmForm" data-id="' + (m ? esc(m.id) : "") + '"><div class="form-grid">' +
      '<label class="field full">Title<input type="text" name="title" required maxlength="200" value="' + esc(x.title) + '"></label>' +
      '<label class="field">Category<input type="text" name="category" maxlength="80" value="' + esc(x.category) + '"></label>' +
      '<label class="field">Date posted<input type="date" name="datePosted" value="' + esc(/^\d{4}-\d{2}-\d{2}$/.test(x.datePosted) ? x.datePosted : "") + '"></label>' +
      '<label class="field full">Teams / SharePoint URL<input type="url" name="url" value="' + esc(x.url) + '" placeholder="https://…"></label>' +
      '<label class="field full">Summary / notes<textarea name="summary" maxlength="1000">' + esc(x.summary) + "</textarea></label>" +
      '<label class="field"><span><input type="checkbox" name="required"' + (x.required ? " checked" : "") + "> Required reading</span></label>" +
      '</div><div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button class="btn" type="submit">Save</button></div></form>');
  }
  function linkForm(l) {
    H.openModal('<h2>Edit Teams link</h2><form id="tlEditForm" data-id="' + esc(l.id) + '"><div class="form-grid"><label class="field">Title<input type="text" name="title" maxlength="160" value="' + esc(l.title) + '"></label><label class="field">Course / category<input type="text" name="category" maxlength="80" value="' + esc(l.category) + '"></label>' +
      '<label class="field full">URL<input type="url" name="url" required value="' + esc(l.url) + '"></label><label class="field full">Notes<input type="text" name="notes" maxlength="600" value="' + esc(l.notes) + '"></label></div><div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button class="btn" type="submit">Save</button></div></form>');
  }
  function graphBody(m) {
    var b = m && m.body && m.body.content ? String(m.body.content) : "";
    return b.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim().slice(0, 400);
  }
  function parseTeamsMaterials(text) {
    text = String(text || "").trim();
    var out = [];
    if (!text) return out;
    if (text[0] === "[" || text[0] === "{") {
      var obj = JSON.parse(text);
      var arr = Array.isArray(obj) ? obj : Array.isArray(obj.value) ? obj.value : Array.isArray(obj.materials) ? obj.materials : Array.isArray(obj.items) ? obj.items : [];
      arr.forEach(function (m) {
        if (!m) return;
        var atts = Array.isArray(m.attachments) ? m.attachments : [];
        var title = m.title || m.name || m.subject || (m.fileName) || "";
        var url = m.url || m.webUrl || m.link || "";
        if (!title && atts.length) title = atts[0].name || "";
        if (!url && atts.length) url = atts[0].contentUrl || "";
        if (!title && m.body) title = graphBody(m).slice(0, 80);
        var summary = m.summary || m.notes || m.description || (m.body ? graphBody(m) : "");
        var cat = m.category || m.course || "";
        var n = normMaterial({ title: title, url: url, category: cat, summary: summary, datePosted: m.datePosted, date: m.date, createdDateTime: m.createdDateTime, lastModifiedDateTime: m.lastModifiedDateTime, required: m.required });
        if (n) { if (atts.length && !n.summary) n.summary = atts.map(function (a) { return a.name; }).filter(Boolean).join(", "); out.push(n); }
      });
      return out;
    }
    var lines = text.split(/\r?\n/).filter(function (l) { return l.trim(); });
    var header = null;
    lines.forEach(function (line, idx) {
      var cols = splitCsvLine(line);
      if (idx === 0 && /^(title|name|subject)$/i.test(cols[0])) { header = cols.map(function (c) { return c.toLowerCase(); }); return; }
      var get = function (names, fallbackIdx) {
        if (header) { for (var i = 0; i < header.length; i++) if (names.indexOf(header[i]) >= 0) return cols[i] || ""; return ""; }
        return fallbackIdx < cols.length ? cols[fallbackIdx] : "";
      };
      var url = get(["url", "link", "weburl", "path"], -1);
      if (!url) { var found = cols.filter(function (c) { return /^https?:\/\//i.test(c) || /^[\w.-]+\.(com|us|org|net)\//i.test(c); })[0]; url = found || (cols.length === 1 ? cols[0] : ""); }
      var title = get(["title", "name", "subject", "filename"], 0);
      if (/^https?:\/\//i.test(title) && cols.length === 1) title = title.split("/").filter(Boolean).pop();
      var n = normMaterial({ title: title, category: get(["category", "course", "channel"], 1) === url ? "" : get(["category", "course", "channel"], 1), url: url, summary: get(["summary", "notes", "description"], 3), datePosted: get(["date posted", "date", "modified", "posted", "created"], 4) });
      if (n && n.category && /^https?:/i.test(n.category)) n.category = "";
      if (n) out.push(n);
    });
    return out;
  }
  function importTeams(text) {
    var list;
    try { list = parseTeamsMaterials(text); } catch (e) { toast("Could not read that Teams export. Use JSON, CSV, or one link per line."); return; }
    if (!list.length) { toast("No Teams materials found in that text."); return; }
    var added = 0;
    list.forEach(function (m) {
      var dup = V().teamsMaterials.some(function (x) { return (m.url && x.url === m.url) || (!m.url && x.title === m.title); });
      if (!dup) { V().teamsMaterials.push(m); added++; }
    });
    save(); H.route(); toast("Imported " + added + " Teams material" + (added === 1 ? "" : "s") + (added < list.length ? " (" + (list.length - added) + " already in library)" : "") + ".");
  }

  /* ---------------- Directory ---------------- */
  function dirCard(d, editable) {
    var fields = V().directoryFields;
    var extra = fields.map(function (f) { return "<dt>" + esc(f.label) + "</dt><dd>" + (d.custom && d.custom[f.id] ? esc(d.custom[f.id]) : '<span class="muted">—</span>') + "</dd>"; }).join("");
    Object.keys(d.custom || {}).forEach(function (k) {
      if (d.custom[k] && !fields.some(function (f) { return f.id === k; })) extra += "<dt>" + esc(k) + "</dt><dd>" + esc(d.custom[k]) + "</dd>";
    });
    return '<div class="dir-card' + (d.example ? " example" : "") + '" data-dir-id="' + esc(d.id) + '">' + (d.example ? '<span class="example-tag">Example entry · editable by Admins</span>' : "") +
      '<h3 style="margin-top:6px">' + esc(d.name) + '</h3><div class="muted">' + esc(d.rank || "") + (d.division ? (d.rank ? " · " : "") + esc(d.division) : "") + "</div>" +
      "<dl><dt>Phone</dt><dd>" + (d.phone ? '<a href="tel:' + esc(d.phone.replace(/[^\d+]/g, "")) + '">' + esc(d.phone) + "</a>" : '<span class="muted">Not entered</span>') + "</dd>" +
      "<dt>Email</dt><dd>" + (d.email ? '<a href="mailto:' + esc(d.email) + '">' + esc(d.email) + "</a>" : '<span class="muted">Not entered</span>') + "</dd>" +
      "<dt>Office / Room</dt><dd>" + (d.office ? esc(d.office) : '<span class="muted">—</span>') + "</dd>" +
      (d.notes ? '<dt>Notes</dt><dd class="dir-notes">' + esc(d.notes) + "</dd>" : "") + extra + "</dl>" +
      (editable && commander() ? '<div class="btn-row dir-card-actions"><button type="button" class="btn small" data-action="dir-edit" data-id="' + esc(d.id) + '" aria-label="Edit ' + esc(d.name) + '">Edit</button><button type="button" class="btn small danger" data-action="dir-delete" data-id="' + esc(d.id) + '" aria-label="Delete ' + esc(d.name) + '">Delete</button></div>' : "") + "</div>";
  }
  function dirAdminBar(title) {
    return '<div class="dir-admin-bar"><div><h2>' + (title || "Directory") + " (" + V().directory.length + ')</h2><p>' +
      (commander() ? "Add staff or edit any staff card. Changes are saved on this device and included in Monthly Offline Update Bundles." : "Admins can add or edit staff in Admin Mode.") +
      '</p></div>' + (commander() ? '<button type="button" class="btn gold dir-add-staff" data-action="dir-add">+ Add Staff</button>' : "") + "</div>";
  }
  function viewDirectory() {
    var list = V().directory;
    H.main().innerHTML = H.pageHead("Academy Contacts", "Instructors & supervisors directory", "Phone numbers, email addresses, offices, and contact details for academy instructors and supervisors. Tap a phone number to call or an email address to write.") +
      (commander() ? dirAdminBar("Directory") : '<p class="muted small dir-recruit-note">Admins can add or edit staff in Admin Mode.</p>') +
      (list.length ? '<div class="dir-grid">' + list.map(function (d) { return dirCard(d, commander()); }).join("") + "</div>" : '<div class="muted-box">The directory is empty. The Academy Admin adds instructors and supervisors in Admin Mode.</div>');
  }
  function cmdDirectory() {
    var fields = V().directoryFields;
    return dirAdminBar("Instructors &amp; supervisors") +
      (V().directory.length ? '<div class="dir-grid">' + V().directory.map(function (d) { return dirCard(d, true); }).join("") + "</div>" : '<div class="muted-box">No entries yet.</div>') +
      '<div class="section-card" style="margin-top:20px"><div class="section-head"><div><h2>Admin-defined custom fields</h2><p class="muted small" style="margin:4px 0 0">Add extra fields such as Radio Channel, Office Hours, Badge / Unit #, Backup Phone, or Preferred Contact. Each field appears on every directory card.</p></div></div>' +
      '<div class="btn-row" style="margin-bottom:10px">' + (fields.length ? fields.map(function (f) { return '<span class="chip">' + esc(f.label) + ' <button type="button" class="btn small danger" style="margin-left:6px;padding:0 6px" data-action="df-delete" data-id="' + esc(f.id) + '" aria-label="Remove field ' + esc(f.label) + '">×</button></span>'; }).join("") : '<span class="muted small">No custom fields yet.</span>') + "</div>" +
      '<form id="dfForm" class="form-grid"><label class="field">New custom field label<input type="text" name="label" maxlength="60" placeholder="e.g., Radio Channel"></label><div class="field" style="justify-content:flex-end"><button class="btn" type="submit">Add custom field</button></div></form></div>';
  }
  function directoryForm(d) {
    if (!commander()) { toast("Admin Mode required."); return; }
    var x = d || { name: "", rank: "", division: "", phone: "", email: "", office: "", notes: "", custom: {} };
    var extra = Object.keys(x.custom || {}).filter(function (k) { return !V().directoryFields.some(function (f) { return f.id === k; }); }).map(function (k) { return { id: k, label: k }; });
    H.openModal("<h2>" + (d ? "Edit Staff" : "Add Staff") + '</h2><form id="dirForm" data-id="' + (d ? esc(d.id) : "") + '"><div class="form-grid">' +
      '<label class="field full">Name / Rank<input type="text" name="name" required maxlength="120" placeholder="e.g., MPO Smith" value="' + esc(x.name) + '"></label>' +
      '<label class="field">Agency<input type="text" name="division" maxlength="120" placeholder="e.g., FCPD or FCSO" value="' + esc(x.division) + '"></label>' +
      '<label class="field">Role / Subjects<input type="text" name="rank" maxlength="120" placeholder="e.g., Academy Instructor · Traffic Code" value="' + esc(x.rank) + '"></label>' +
      '<label class="field">Phone<input type="tel" name="phone" maxlength="40" value="' + esc(x.phone) + '"></label>' +
      '<label class="field">Email<input type="email" name="email" maxlength="120" value="' + esc(x.email) + '"></label>' +
      '<label class="field full">Office / Room<input type="text" name="office" maxlength="80" value="' + esc(x.office) + '"></label>' +
      '<label class="field full">Notes<textarea name="notes" rows="3" maxlength="1000">' + esc(x.notes || "") + "</textarea></label>" +
      V().directoryFields.concat(extra).map(function (f) { return '<label class="field">' + esc(f.label) + '<input type="text" name="cf_' + esc(f.id) + '" maxlength="200" value="' + esc((x.custom && x.custom[f.id]) || "") + '"></label>'; }).join("") +
      '<label class="field">New custom field (optional)<input type="text" name="dirNewFieldLabel" maxlength="60" placeholder="e.g., Radio Channel"></label>' +
      '<label class="field">Custom field value<input type="text" name="dirNewFieldValue" maxlength="200"></label>' +
      '</div><div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button class="btn" type="submit">Save Staff</button></div></form>');
  }

  window.AcademyFeaturesPart1 = true;

  /* ---------------- Field sheets ---------------- */
  var SHEETS = [
    { id: "tow", title: "Tow Sheet", sub: "Vehicle Tow / Impound Report", desc: "Vehicle information, VIN and plate, tow company, reason for tow, and inventory checklist." },
    { id: "csl", title: "Crime Scene Log Sheet", sub: "Scene Security Log", desc: "Incident details, perimeter, chronological entry/exit log, and chain-of-custody reminders." },
    { id: "epo", title: "EPO", sub: "Emergency Protective Order", desc: "Virginia §§ 16.1-253.4 and 19.2-152.8 quick-sheet, expiration rule, service and VCIN checklist." },
    { id: "eco", title: "ECO", sub: "Emergency Custody Order", desc: "Virginia § 37.2-808 quick-sheet, 8-hour custody period, evaluation, and transport checklist." },
    { id: "tdo", title: "TDO", sub: "Temporary Detention Order", desc: "Virginia § 37.2-809 quick-sheet, CSB pre-screening, execution window, and custody transfer." },
    { id: "msr", title: "MSR", sub: "Medical Status Report", desc: "Fillable and printable Medical Status Report for work-related and off-duty injuries, restrictions, and return to duty." },
    { id: "merrifield", title: "Merrifield Crisis Response Center", sub: "Fairfax-Falls Church CSB", desc: "Intake and drop-off checklist, required documents, and weapon security reminders." },
    { id: "fi", title: "Field Interview & Miranda", sub: "FI Notes & Miranda Advisement", desc: "Structured field interview notes and a verbatim Miranda advisement checklist." }
  ];
  function field(sheet, name, label, wide, type) {
    var vals = P().sheets[sheet] || {};
    return '<label' + (wide ? ' class="wide"' : "") + ">" + esc(label) + '<input type="' + (type || "text") + '" data-sheet="' + sheet + '" data-field="' + esc(name) + '" value="' + esc(vals[name] || "") + '"></label>';
  }
  function area(sheet, name, label) {
    var vals = P().sheets[sheet] || {};
    return '<label class="wide">' + esc(label) + '<textarea data-sheet="' + sheet + '" data-field="' + esc(name) + '">' + esc(vals[name] || "") + "</textarea></label>";
  }
  function checks(sheet, items) {
    var vals = P().sheets[sheet] || {};
    return '<ul class="check-list">' + items.map(function (t, i) { var k = "chk" + i; return '<li><label><input type="checkbox" data-sheet="' + sheet + '" data-field="' + k + '"' + (vals[k] ? " checked" : "") + "><span>" + esc(t) + "</span></label></li>"; }).join("") + "</ul>";
  }
  function logTable(sheet, cols, rows) {
    var vals = P().sheets[sheet] || {};
    var h = '<div class="table-scroll"><table class="log-table"><thead><tr>' + cols.map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") + "</tr></thead><tbody>";
    for (var r = 0; r < rows; r++) h += "<tr>" + cols.map(function (c, i) { var k = "log" + r + "_" + i; return '<td><input type="text" data-sheet="' + sheet + '" data-field="' + k + '" value="' + esc(vals[k] || "") + '" aria-label="' + esc(c) + " row " + (r + 1) + '"></td>'; }).join("") + "</tr>";
    return h + "</tbody></table></div>";
  }
  function sec(title, inner) { return '<div class="sheet-section"><h3>' + title + "</h3>" + inner + "</div>"; }
  function sheetBanner(title, sub) {
    return '<div class="sheet-banner"><div><div class="agency">Fairfax County Criminal Justice Academy</div><div class="muted small">Academy Prep · Recruit practice &amp; reference sheet</div></div><div style="text-align:right"><h2 class="sheet-title" style="margin:0">' + esc(title) + '</h2><div class="muted">' + esc(sub) + "</div></div></div>";
  }
  var DISCLAIMER = '<p class="cite-line">Fairfax County Criminal Justice Academy training reference. Verify current statutory language on law.lis.virginia.gov and follow current Fairfax County CJA and member-agency General Orders / SOPs. Entries on this practice sheet stay on this device.</p>';
  function sheetBody(id) {
    if (id === "msr") return window.AcademyMSR.render();
    var s = id;
    if (id === "tow") return sheetBanner("Tow Sheet", "Vehicle Tow / Impound Report") +
      sec("Report information", '<div class="form-lines">' + field(s, "case", "Case / Event #") + field(s, "date", "Date", false, "date") + field(s, "time", "Time", false, "time") + field(s, "officer", "Officer / Badge") + field(s, "location", "Location of tow", true) + "</div>") +
      sec("Vehicle information", '<div class="form-lines">' + field(s, "plate", "License plate") + field(s, "state", "State") + field(s, "vin", "VIN") + field(s, "year", "Year") + field(s, "make", "Make") + field(s, "model", "Model") + field(s, "color", "Color") + field(s, "odo", "Odometer") + field(s, "owner", "Registered owner") + field(s, "ownerphone", "Owner phone") + "</div>") +
      sec("Reason for tow", checks(s, ["Driver arrested", "Crash / disabled vehicle", "Abandoned on public roadway", "Stolen vehicle recovered", "Evidence hold", "Parked in violation / hazard", "No valid license or registration", "Other (explain in notes)"])) +
      sec("Tow company", '<div class="form-lines">' + field(s, "company", "Tow company") + field(s, "driver", "Tow driver") + field(s, "truck", "Truck #") + field(s, "called", "Time called", false, "time") + field(s, "arrived", "Time arrived", false, "time") + field(s, "storage", "Storage lot / destination") + "</div>") +
      sec("Vehicle inventory", checks(s, ["Keys released to owner / driver", "Doors locked", "Windows closed", "Trunk / cargo area checked", "Personal property listed", "Damage noted on diagram / photos", "Weapons or contraband secured as evidence", "Owner notified"])) +
      sec("Property and damage notes", '<div class="form-lines">' + area(s, "notes", "Inventory, damage, and remarks") + "</div>") +
      sec("Signatures", '<div class="form-lines">' + field(s, "sigofficer", "Officer signature") + field(s, "sigtow", "Tow driver signature") + field(s, "sigowner", "Owner / driver signature") + "</div>") + DISCLAIMER;
    if (id === "csl") return sheetBanner("Crime Scene Log Sheet", "Scene Security Log") +
      sec("Incident", '<div class="form-lines">' + field(s, "incident", "Incident / Case #") + field(s, "type", "Type of incident") + field(s, "date", "Date", false, "date") + field(s, "location", "Location") + field(s, "officer", "Log officer / Badge") + field(s, "supervisor", "Scene supervisor") + field(s, "inner", "Inner perimeter") + field(s, "outer", "Outer perimeter") + "</div>") +
      sec("Entry / exit log", logTable(s, ["#", "Name", "Agency / Badge", "Time in", "Time out", "Purpose"], 10)) +
      sec("Chain of custody reminders", checks(s, ["Only authorized personnel enter the scene", "Record every entry and exit, including times", "Protect evidence from weather, contamination, and handling", "Photograph and document before moving items", "Each transfer of evidence is signed, dated, and timed", "Keep the log with the case file"])) + DISCLAIMER;
    if (id === "epo") return sheetBanner("Emergency Protective Order", "EPO Quick-Sheet") +
      sec("Which statute applies", '<div class="rule-box"><b>Family abuse — Va. Code § 16.1-253.4.</b> Issued when there is probable danger of further acts of family abuse or a warrant for assault and battery against a family or household member.</div><div class="rule-box"><b>Act of violence, force, or threat — Va. Code § 19.2-152.8.</b> Issued when there is probable danger of a further act, or a petition or warrant has been issued for an offense resulting from an act of violence, force, or threat.</div>') +
      sec("72-hour expiration rule", '<div class="rule-box gold">An EPO expires at <b>11:59 p.m. on the third day following issuance</b>. If that day is a day the court is not in session, the order is extended until 11:59 p.m. on the next day that court is in session.</div>') +
      sec("Order details", '<div class="form-lines">' + field(s, "case", "Case / Event #") + field(s, "statute", "Statute (§ 16.1-253.4 or § 19.2-152.8)") + field(s, "petitioner", "Protected person") + field(s, "respondent", "Respondent") + field(s, "issued", "Issued (date / time)") + field(s, "expires", "Expires (date / time)") + field(s, "magistrate", "Issuing judge / magistrate") + field(s, "officer", "Officer / Badge") + "</div>") +
      sec("Service & VCIN entry checklist", checks(s, ["Obtain the EPO from the magistrate or judge (written or oral, then written)", "Serve a copy on the respondent and note date and time of service", "Give a copy to the protected person with information on protective orders", "Enter the order into VCIN as required", "File the return of service with the court", "Explain how to petition for a preliminary protective order before expiration", "Document the incident and any lethality concerns in the report"])) + DISCLAIMER;
    if (id === "eco") return sheetBanner("Emergency Custody Order", "ECO Quick-Sheet · Va. Code § 37.2-808") +
      sec("Standard", '<div class="rule-box">A magistrate issues an ECO on probable cause that a person has a mental illness and there is a substantial likelihood that, as a result, the person will in the near future cause serious physical harm to self or others, or suffer serious harm due to lack of capacity to protect self from harm or to provide for basic human needs.</div><div class="rule-box gold"><b>8-hour custody period:</b> the period of custody shall not exceed eight hours from the time the law-enforcement officer takes the person into custody. An officer may also take a person into custody without an order (paperless ECO) under the statutory criteria, then go before a magistrate.</div>') +
      sec("Order details", '<div class="form-lines">' + field(s, "case", "Case / Event #") + field(s, "person", "Person in custody") + field(s, "dob", "Date of birth", false, "date") + field(s, "officer", "Officer / Badge") + field(s, "custody", "Time taken into custody", false, "time") + field(s, "deadline", "8-hour custody ends", false, "time") + field(s, "magistrate", "Magistrate") + field(s, "csb", "CSB evaluator") + field(s, "facility", "Evaluation location") + "</div>") +
      sec("Officer safety & transport checklist", checks(s, ["Confirm the ECO and the time custody began; track the 8-hour limit", "Search the person and secure weapons before transport", "Request EMS if there is a medical emergency or injury", "Transport to the evaluation location (e.g., Merrifield Crisis Response Center)", "Remain with the person until custody is transferred or released as directed", "CSB evaluation conducted; await TDO, voluntary admission, or release", "Document observations, statements, and times in the report"])) + DISCLAIMER;
    if (id === "tdo") return sheetBanner("Temporary Detention Order", "TDO Quick-Sheet · Va. Code § 37.2-809") +
      sec("Standard", '<div class="rule-box">A magistrate may issue a TDO when there is probable cause that the person has a mental illness and there exists a substantial likelihood that, as a result of mental illness, the person will, in the near future, cause serious physical harm to self or others, or suffer serious harm due to lack of capacity to protect self from harm or to provide for basic human needs, and the person is unwilling to volunteer or incapable of volunteering for treatment. The magistrate considers recommendations of the local CSB evaluator.</div><div class="rule-box gold"><b>Timing:</b> a TDO not executed within 24 hours of issuance (or a shorter period stated in the order) is void. Temporary detention lasts no longer than 72 hours before a hearing, with extensions when that period ends on a weekend, holiday, or court closure.</div>') +
      sec("Order details", '<div class="form-lines">' + field(s, "case", "Case / Event #") + field(s, "person", "Person detained") + field(s, "issued", "TDO issued (date / time)") + field(s, "executed", "TDO executed (date / time)") + field(s, "facility", "Detention facility / bed") + field(s, "csb", "CSB prescreener") + field(s, "officer", "Transport officer / Badge") + field(s, "magistrate", "Magistrate") + "</div>") +
      sec("Facility, transport & paperwork checklist", checks(s, ["CSB pre-screening completed or exception documented", "Confirm the TDO is valid and within the execution window", "Confirm the receiving facility and bed before transport", "Search the person; secure weapons and belongings", "Medical clearance obtained if required by the facility", "Deliver the TDO and required paperwork to the facility", "Document custody transfer time and receiving staff", "Complete the incident report"])) + DISCLAIMER;
    if (id === "merrifield") return sheetBanner("Merrifield Crisis Response Center", "Fairfax-Falls Church Community Services Board") +
      '<div class="rule-box"><b>Location:</b> Sharon Bulova Center for Community Health, 8221 Willow Oaks Corporate Drive, Fairfax, Virginia 22031. The Merrifield Crisis Response Center provides 24-hour walk-in psychiatric emergency services. CSB emergency line: 703-573-5679.</div>' +
      sec("Drop-off information", '<div class="form-lines">' + field(s, "case", "Case / Event #") + field(s, "person", "Person") + field(s, "authority", "Voluntary / ECO / TDO") + field(s, "arrive", "Arrival time", false, "time") + field(s, "officer", "Officer / Badge") + field(s, "staff", "Receiving staff") + field(s, "depart", "Departure / transfer time", false, "time") + "</div>") +
      sec("Intake / drop-off checklist", checks(s, ["Notify dispatch of arrival", "Secure firearm(s) in the designated lockers before entering", "Enter through the designated law-enforcement / sally-port entrance", "Bring the ECO or TDO paperwork and any medical clearance", "Search the person and secure belongings per facility procedure", "Provide observations, statements, and risk information to CSB staff", "Remain until custody is transferred or you are released by staff", "Obtain the receiving staff name and transfer time"])) +
      sec("Notes", '<div class="form-lines">' + area(s, "notes", "Notes") + "</div>") + DISCLAIMER;
    if (id === "fi") return sheetBanner("Field Interview & Miranda Advisement", "FI Notes Sheet") +
      sec("Contact information", '<div class="form-lines">' + field(s, "case", "Case / Event #") + field(s, "date", "Date", false, "date") + field(s, "time", "Time", false, "time") + field(s, "location", "Location") + field(s, "officer", "Officer / Badge") + field(s, "reason", "Reason for contact") + "</div>") +
      sec("Person interviewed", '<div class="form-lines">' + field(s, "name", "Name") + field(s, "dob", "Date of birth", false, "date") + field(s, "address", "Address") + field(s, "phone", "Phone") + field(s, "id", "ID type / number") + field(s, "desc", "Description / clothing") + field(s, "vehicle", "Vehicle / plate") + field(s, "assoc", "Associates") + "</div>") +
      sec("Miranda advisement (read verbatim)", '<div class="rule-box gold">Give Miranda warnings before custodial interrogation. Read each line clearly and confirm understanding.</div>' + checks(s, ["You have the right to remain silent.", "Anything you say can and will be used against you in a court of law.", "You have the right to talk to a lawyer and have the lawyer present with you while you are being questioned.", "If you cannot afford to hire a lawyer, one will be appointed to represent you before any questioning, if you wish.", "Do you understand the rights I have just read to you?", "With these rights in mind, do you wish to speak to me?"])) +
      sec("Waiver / invocation", '<div class="form-lines">' + field(s, "advised", "Time advised", false, "time") + field(s, "response", "Response (waived / invoked silence / invoked counsel)") + area(s, "statement", "Statement summary (use the person's own words where possible)") + "</div>") + DISCLAIMER;
    return "";
  }
  window.FieldSheets && window.FieldSheets.init({
    H: function () { return H; }, V: V, admin: commander, sheets: SHEETS, safeUrl: safeUrl,
    render: function (id) { var y = window.scrollY; if (id === "athletic-trainer-handouts") window.AthleticTrainer.render(); else viewSheets(id); window.scrollTo(0, y); }
  });
  window.AthleticTrainer && window.AthleticTrainer.init({ H: function () { return H; }, V: V, admin: commander });
  function viewSheets(id) {
    var main = H.main();
    if (!id) {
      main.innerHTML = H.pageHead("Recruit Reference & Practice", "Field sheets & forms", "Necessary sheets for recruits: tow sheet, crime scene log, protective orders, emergency custody and detention, Medical Status Report (MSR), Merrifield Crisis Response Center, and field interview notes. Fill them in on this device and print each sheet individually.") +
        window.FieldSheets.tabs("") +
        '<div class="sheet-grid">' + SHEETS.map(function (s) { return '<a class="sheet-tile" href="#/sheets/' + s.id + '"><div class="eyebrow muted small" style="font-weight:700;letter-spacing:.08em;text-transform:uppercase">' + esc(s.sub) + "</div><h3>" + esc(s.title) + "</h3><p>" + esc(window.FieldSheets.hasFiles(s.id) ? "Uploaded agency form available offline." : s.desc) + '</p><span class="go">Open sheet →</span></a>'; }).join("") +
        V().customSheets.map(function (c) { return '<a class="sheet-tile" href="#/sheets/' + esc(encodeURIComponent(c.id)) + '"><div class="eyebrow muted small" style="font-weight:700;letter-spacing:.08em;text-transform:uppercase">' + esc(c.subtitle || "Admin sheet") + "</div><h3>" + esc(c.title) + "</h3><p>" + esc((c.body || "").slice(0, 140)) + (c.url ? " · Link included" : "") + '</p><span class="go">Open sheet →</span></a>'; }).join("") + "</div>";
      window.FieldSheets.hydrate();
      return;
    }
    var custom = V().customSheets.filter(function (c) { return c.id === id; })[0];
    var known = SHEETS.filter(function (s) { return s.id === id; })[0];
    if (!custom && !known) { main.innerHTML = '<div class="card empty">Sheet not found. <a href="#/sheets">Back to field sheets</a></div>' + window.FieldSheets.tabs(""); return; }
    var body = custom ? sheetBanner(custom.title, custom.subtitle || "Admin sheet") + '<div class="sheet-section">' + String(custom.body || "").split(/\n/).map(function (l) { return l.trim() ? "<p>" + esc(l) + "</p>" : ""; }).join("") + (custom.url ? '<p><a href="' + esc(custom.url) + '" target="_blank" rel="noopener">Open linked document</a></p>' : "") + "</div>" : sheetBody(id);
    main.innerHTML = window.FieldSheets.tabs(id) +
      '<div class="btn-row sheet-toolbar" style="margin-bottom:14px"><a class="btn secondary" href="#/sheets">← All field sheets</a><button class="btn gold" data-action="print-now">Print Sheet</button>' + (custom ? "" : '<button class="btn secondary" data-action="sheet-clear" data-id="' + esc(id) + '">Clear entries</button>') + (custom && commander() ? '<button class="btn secondary" data-action="cs-edit" data-id="' + esc(id) + '">Edit Sheet Tab</button><button class="btn danger" data-action="cs-delete" data-id="' + esc(id) + '">Delete Sheet Tab</button>' : "") + "</div>" +
      window.FieldSheets.panel(id) +
      '<div class="sheet-doc" id="sheetDoc">' + body + "</div>";
    if (id === "msr") {
      var msrPrint = main.querySelector('.sheet-toolbar [data-action="print-now"]');
      var msrClear = main.querySelector('.sheet-toolbar [data-action="sheet-clear"]');
      [[msrPrint, "print", "Print / Save MSR PDF"], [msrClear, "clear", "Clear Form"]].forEach(function (x) {
        if (x[0]) { x[0].removeAttribute("data-action"); x[0].setAttribute("data-msr-action", x[1]); x[0].textContent = x[2]; }
      });
    }
    if (!custom && window.FieldSheets.hasFiles(id)) {
      var doc = main.querySelector("#sheetDoc");
      var reference = document.createElement("details");
      reference.className = "fs-reference";
      var summary = document.createElement("summary");
      summary.textContent = "Reference Notes (Built-In Placeholder)";
      reference.appendChild(summary);
      var referenceActions = document.createElement("div");
      referenceActions.className = "btn-row sheet-toolbar fs-reference-actions";
      main.querySelectorAll(".sheet-toolbar > button").forEach(function (button) { referenceActions.appendChild(button); });
      reference.appendChild(referenceActions);
      doc.parentNode.insertBefore(reference, doc);
      reference.appendChild(doc);
    }
    window.FieldSheets.hydrate();
  }
  function customSheetForm(c) { window.FieldSheets.customForm(c); }

  /* ---------------- Legal courses ---------------- */
  var legalTab = "all";
  var legalQ = "";
  function viewLegal() {
    H.main().innerHTML = H.pageHead("Virginia Law for Recruits", "Legal courses", "All Virginia legal, constitutional, statutory, and courtroom study units in one place. Open study notes, flashcards, or practice questions for each course.") +
      '<div class="toolbar"><label class="field grow">Search legal courses<input type="search" id="legalSearch" placeholder="Search topics, statutes, or cases" value="' + esc(legalQ) + '"></label></div>' +
      '<div class="legal-tabs light-pills" role="tablist">' + LEGAL_TABS.map(function (t) { return '<button type="button" role="tab" class="pill-btn' + (legalTab === t[0] ? " on" : "") + '" data-action="legal-tab" data-id="' + t[0] + '">' + esc(t[1]) + "</button>"; }).join("") + "</div>" +
      '<div id="legalResults"></div>';
    document.getElementById("legalSearch").addEventListener("input", function (e) { legalQ = e.target.value; renderLegal(); });
    renderLegal();
  }
  function unitText(u) { return (u.title + " " + (u.summary || "") + " " + (u.topic || "")).toLowerCase(); }
  function renderLegal() {
    var box = document.getElementById("legalResults");
    if (!box) return;
    var units = H.data().units;
    var q = legalQ.trim().toLowerCase();
    var tabs = LEGAL_TABS.filter(function (t) { return t[2] && (legalTab === "all" || legalTab === t[0]); });
    var html = "";
    var count = 0;
    tabs.forEach(function (t) {
      var list = t[2].map(function (id) { return units.filter(function (u) { return u.id === id; })[0]; }).filter(Boolean).filter(function (u) { return !q || q.split(/\s+/).every(function (w) { return unitText(u).indexOf(w) >= 0; }); });
      if (!list.length) return;
      count += list.length;
      html += '<h2 style="margin-top:18px">' + esc(t[1]) + ' <span class="muted small">· ' + list.length + " unit" + (list.length === 1 ? "" : "s") + '</span></h2><div class="legal-grid">' + list.map(function (u) {
        var locked = window.AcademyUI && window.AcademyUI.unitLocked && window.AcademyUI.unitLocked(u.id);
        if (locked) return '<div class="legal-unit"><div class="muted small">Unit ' + u.number + '</div><h3>' + esc(u.title) + '</h3><span class="chip lock-chip">🔒 Locked by Admin</span></div>';
        return '<div class="legal-unit"><div class="muted small">Unit ' + u.number + " · " + esc(u.topic || "") + "</div><h3>" + esc(u.title) + '</h3><p class="muted small" style="margin:0">' + esc(u.summary || "") + '</p><div class="unit-links"><a class="btn small" href="#/unit/' + esc(u.id) + '">Study notes</a><a class="btn small secondary" href="#/flashcards/' + esc(u.id) + '">Flashcards (' + u.cards.length + ')</a><button class="btn small secondary" data-action="start-unit-quiz" data-unit="' + esc(u.id) + '">Practice (' + u.questions.length + ")</button></div></div>";
      }).join("") + "</div>";
    });
    box.innerHTML = count ? html : '<div class="muted-box">No legal courses match this search.</div>';
  }

  /* ---------------- PT / CT & Gym ---------------- */
  var ptTab = "gym";
  var HOME_EXERCISES = [
    ["Push-up progression", ["Wall push-ups: 3 × 15, controlled tempo", "Incline push-ups (hands on bench): 3 × 12", "Knee push-ups: 3 × 10–15", "Standard push-ups: 3 × 10, build toward academy standard", "Tempo push-ups: 3 seconds down, 1 second up, 3 × 8", "Rest 60–90 seconds between sets; keep a straight line from head to heels"]],
    ["Core: sit-ups & plank standards", ["Sit-ups: 3 × 15–25, full range, hands at chest or temples per academy standard", "Forearm plank: 3 × 30–60 seconds", "Dead bug: 3 × 10 per side", "Bird dog: 3 × 10 per side", "Side plank: 2 × 20–40 seconds per side"]],
    ["1.5-mile run pacing & intervals", ["Know your goal time; divide by 6 to get target pace per quarter mile", "Week base: 3 runs per week at conversational pace, 20–30 minutes", "Intervals: 6 × 400 m at goal pace with 200 m jog recovery", "Tempo: 1 mile at goal pace after warm-up", "Track splits and adjust pace; finish with a cool-down walk"]],
    ["300 m sprint & agility drills", ["Warm up thoroughly before sprinting", "300 m repeats: 4–6 reps at strong effort, walk-back recovery", "Shuttle runs: 5-10-5 drill, 4–6 reps", "Ladder or cone drills for footwork, 3 rounds", "Practice smooth deceleration and turns"]],
    ["Dynamic warm-up & mobility", ["Light jog or jumping jacks: 3 minutes", "Leg swings, walking lunges, high knees, butt kicks", "Arm circles and torso rotations", "Hip mobility: world's greatest stretch, 5 per side", "Save static stretching for after training"]],
    ["Recovery & injury prevention", ["Sleep 7–9 hours and hydrate throughout the day", "Increase weekly running volume gradually", "Rotate shoes and replace worn footwear", "Foam roll calves, quads, and glutes after training", "Report pain that changes your stride to academy staff; do not train through sharp pain"]]
  ];
  function viewPT() {
    var main = H.main();
    main.innerHTML = H.pageHead("Physical Training & Fitness", "PT / CT & gym", "Academy PT/CT and gym sheets, home conditioning progressions, and a personal PT log saved on this device.") +
      '<div class="pt-tabs" role="tablist"><button type="button" role="tab" class="' + (ptTab === "gym" ? "on" : "") + '" data-action="pt-tab" data-id="gym">Academy PT / CT &amp; Gym Sheets</button><button type="button" role="tab" class="' + (ptTab === "home" ? "on" : "") + '" data-action="pt-tab" data-id="home">Home Exercises &amp; Academy Conditioning</button><button type="button" role="tab" class="' + (ptTab === "log" ? "on" : "") + '" data-action="pt-tab" data-id="log">Personal PT Log</button></div><div id="ptBody"></div>';
    var body = document.getElementById("ptBody");
    if (ptTab === "gym") {
      var sheets = V().gymSheets;
      body.innerHTML = '<div class="section-card"><div class="section-head"><div><h2>Academy PT / CT &amp; gym sheets</h2><p class="muted small" style="margin:4px 0 0">Ready for Academy Gym Sheets — Admins or recruits can add or import official PT/CT sheets below.</p></div></div>' +
        (sheets.length ? sheets.map(function (g) { return '<div class="workout-card" id="gym-' + esc(g.id) + '"><div class="section-head"><div><h3 style="margin:0">' + esc(g.title) + '</h3><div class="muted small">' + esc(g.focus || "") + (g.date ? " · " + esc(g.date) : "") + '</div></div><div class="btn-row"><button class="btn small secondary" data-action="gym-print" data-id="' + esc(g.id) + '">Print workout card</button>' + (commander() ? '<button class="btn small secondary" data-action="gym-edit" data-id="' + esc(g.id) + '">Edit</button><button class="btn small danger" data-action="gym-delete" data-id="' + esc(g.id) + '">Delete</button>' : "") + "</div></div>" +
          String(g.body || "").split(/\n/).map(function (l) { return l.trim() ? "<div>" + esc(l) + "</div>" : ""; }).join("") + (g.link ? '<p style="margin:6px 0 0"><a href="' + esc(g.link) + '" target="_blank" rel="noopener">Open linked sheet (PDF)</a></p>' : "") + "</div>"; }).join("") : '<div class="muted-box">No gym sheets added yet.</div>') + "</div>" +
        '<div class="section-card"><h2>Add / import gym sheet</h2><form id="gymForm"><div class="form-grid"><label class="field">Title<input type="text" name="title" required maxlength="160" placeholder="e.g., Week 2 PT circuit"></label><label class="field">Focus area<input type="text" name="focus" maxlength="120" placeholder="e.g., Upper body & core"></label><label class="field">Date (optional)<input type="date" name="date"></label><label class="field">PDF / sheet link (optional)<input type="url" name="link" placeholder="https://…"></label>' +
        '<label class="field full">Exercises, sets, reps, notes (or paste sheet text)<textarea name="body" rows="6" placeholder="Push-ups — 3 × 15&#10;Sit-ups — 3 × 20&#10;Plank — 3 × 45 sec"></textarea></label></div><div class="btn-row" style="margin-top:10px"><button class="btn" type="submit">Save gym sheet</button><button class="btn secondary" type="button" data-action="gym-upload">Upload sheet text (.txt / .csv)</button></div></form></div>';
    } else if (ptTab === "home") {
      body.innerHTML = '<div class="legal-grid">' + HOME_EXERCISES.map(function (x) { return '<div class="exercise-card"><h3>' + esc(x[0]) + "</h3><ul>" + x[1].map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul></div>"; }).join("") + '</div><p class="cite-line" style="margin-top:12px">General conditioning guidance. Follow academy PT/CT instructions and medical guidance.</p>';
    } else {
      var log = P().ptLog.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      body.innerHTML = '<div class="section-card"><h2>Add PT log entry</h2><form id="ptLogForm"><div class="form-grid"><label class="field">Date<input type="date" name="date" value="' + esc(today()) + '"></label><label class="field">Push-ups (reps)<input type="number" name="pushups" min="0" max="500"></label><label class="field">Sit-ups (reps)<input type="number" name="situps" min="0" max="500"></label><label class="field">1.5-mile time (mm:ss)<input type="text" name="mile" maxlength="8" placeholder="12:30"></label><label class="field full">Notes<input type="text" name="notes" maxlength="300"></label></div><div class="btn-row" style="margin-top:10px"><button class="btn" type="submit">Save log entry</button></div></form></div>' +
        '<div class="section-card"><h2>Personal PT log (' + log.length + ')</h2>' + (log.length ? '<div class="table-scroll"><table class="editor-table stack"><thead><tr><th>Date</th><th>Push-ups</th><th>Sit-ups</th><th>1.5-mile</th><th>Notes</th><th></th></tr></thead><tbody>' + log.map(function (l) { return "<tr><td>" + esc(C.fmtDate(l.date)) + '</td><td data-label="Push-ups">' + esc(l.pushups) + '</td><td data-label="Sit-ups">' + esc(l.situps) + '</td><td data-label="1.5-mile">' + esc(l.mile) + '</td><td data-label="Notes">' + esc(l.notes) + '</td><td><button class="btn small danger" data-action="ptlog-delete" data-id="' + esc(l.id) + '">Delete</button></td></tr>'; }).join("") + "</tbody></table></div>" : '<div class="muted-box">No PT log entries yet. Log your push-ups, sit-ups, and 1.5-mile time to track progress.</div>') + "</div>";
    }
  }
  function gymForm(g) {
    H.openModal('<h2>Edit gym sheet</h2><form id="gymEditForm" data-id="' + esc(g.id) + '"><div class="form-grid"><label class="field full">Title<input type="text" name="title" required maxlength="160" value="' + esc(g.title) + '"></label><label class="field">Focus area<input type="text" name="focus" maxlength="120" value="' + esc(g.focus) + '"></label><label class="field">Date<input type="date" name="date" value="' + esc(g.date) + '"></label><label class="field full">Link<input type="url" name="link" value="' + esc(g.link) + '"></label><label class="field full">Exercises<textarea name="body" rows="6">' + esc(g.body) + '</textarea></label></div><div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button class="btn" type="submit">Save</button></div></form>');
  }

  /* ---------------- Commander: birthdays/teams/directory/reminders tabs & wrapper ---------------- */
  var EXTRA_TABS = [["order", "Curriculum & Schedule Order"], ["schedule", "Schedule Editor"], ["colors", "Category Colors"], ["birthdays", "Birthdays"], ["teams", "Microsoft Teams Sync"], ["directory", "Directory"], ["reminders", "Reminders"], ["sheets", "Custom Sheets"]];
  function cmdReminders() {
    return (window.EquipmentChecklist ? window.EquipmentChecklist.adminHtml() : "") + '<div class="section-card"><div class="section-head"><h2>Custom recruit reminders</h2></div><p class="muted small">Built-in library: ' + BUILTIN_REMINDERS.length + ' reminders. Add academy-specific reminders below; they rotate on the Home screen with the built-in library.</p>' +
      '<form id="rmForm"><div class="form-grid"><label class="field">Category<select name="category">' + REMINDER_CATEGORIES.map(function (c) { return '<option value="' + c[0] + '">' + esc(c[1]) + "</option>"; }).join("") + '</select></label><label class="field full">Reminder text<textarea name="text" maxlength="400" required></textarea></label></div><div class="btn-row" style="margin-top:10px"><button class="btn" type="submit">Add reminder</button></div></form>' +
      '<div style="margin-top:14px">' + (V().reminders.length ? V().reminders.map(function (r) { return '<div class="teams-item"><div class="grow"><span class="cat-badge" style="--c:' + remCatInfo(r.category)[2] + '">' + esc(remCatInfo(r.category)[1]) + "</span><div>" + esc(r.text) + '</div></div><div class="btn-row"><button class="btn small secondary" data-action="rm-edit" data-id="' + esc(r.id) + '">Edit</button><button class="btn small danger" data-action="rm-delete" data-id="' + esc(r.id) + '">Delete</button></div></div>'; }).join("") : '<div class="muted-box">No custom reminders yet.</div>') + "</div></div>" +
      '<div class="section-card"><h2>Built-in reminder library</h2>' + REMINDER_CATEGORIES.map(function (c) { return '<h3 style="margin-top:10px"><span class="cat-badge" style="--c:' + c[2] + '">' + esc(c[1]) + "</span></h3><ul>" + BUILTIN_REMINDERS.filter(function (r) { return r[0] === c[0]; }).map(function (r) { return "<li>" + esc(r[1]) + "</li>"; }).join("") + "</ul>"; }).join("") + "</div>";
  }
  function reminderForm(r) {
    H.openModal('<h2>Edit reminder</h2><form id="rmEditForm" data-id="' + esc(r.id) + '"><div class="form-grid"><label class="field">Category<select name="category">' + REMINDER_CATEGORIES.map(function (c) { return '<option value="' + c[0] + '"' + (c[0] === r.category ? " selected" : "") + ">" + esc(c[1]) + "</option>"; }).join("") + '</select></label><label class="field full">Reminder text<textarea name="text" maxlength="400" required>' + esc(r.text) + '</textarea></label></div><div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button class="btn" type="submit">Save</button></div></form>');
  }
  function cmdCustomSheets() {
    return '<div class="section-card"><div class="section-head"><h2>Admin custom sheets</h2><button class="btn" data-action="cs-add">+ Add Sheet Tab</button></div><p class="muted small">Custom agency sheets and links appear on the Field Sheets page for recruits.</p>' +
      (V().customSheets.length ? V().customSheets.map(function (c) { return '<div class="teams-item"><div class="grow"><b>' + esc(c.title) + '</b><div class="muted small">' + esc((c.body || "").slice(0, 160)) + '</div></div><div class="btn-row"><a class="btn small secondary" href="#/sheets/' + esc(c.id) + '">Open</a><button class="btn small secondary" data-action="cs-edit" data-id="' + esc(c.id) + '">Edit</button><button class="btn small danger" data-action="cs-delete" data-id="' + esc(c.id) + '">Delete</button></div></div>'; }).join("") : '<div class="muted-box">No custom sheets yet.</div>') + "</div>";
  }

  function routeInfo() {
    var h = (location.hash || "#/home").replace(/^#\/?/, "");
    var parts = h.split("?")[0].split("/").filter(Boolean);
    return { name: parts[0] || "home", a: parts[1] ? decodeURIComponent(parts[1]) : "", b: parts[2] || "" };
  }

  function applyColorsToSchedule() {
    var items = H.schedule().items;
    document.querySelectorAll("#schedList .sched-item").forEach(function (el) {
      var it = items.filter(function (i) { return i.id === el.getAttribute("data-id"); })[0];
      if (!it) return;
      var cat = itemCat(it);
      el.style.borderLeftColor = catColor(cat);
      var chip = el.querySelector(".sched-sub .chip");
      if (chip && it.category && catById(it.category)) chip.outerHTML = badge(cat);
      else if (chip) { chip.style.background = catColor(cat); chip.style.color = "#fff"; chip.style.borderColor = catColor(cat); }
    });
    var legend = document.querySelector("#main .legend");
    if (legend) legend.innerHTML = categories().map(function (c) { return '<span style="--c:' + esc(c.color) + '">' + esc(c.label) + "</span>"; }).join("");
  }

  function afterRender(r) {
    renderNav();
    if (pendingRosterJump && r.name === "commander" && r.a === "birthdays") {
      pendingRosterJump = false;
      setTimeout(function () { jumpToBirthdayRoster(); }, 60);
    }
    var main = H.main();
    document.body.classList.toggle("print-mode", r.name === "print-schedule" || r.name === "sheets" && !!r.a || r.name === "pt");
    if (r.name === "home") {
      var grid = main.querySelector(".grid.grid-3");
      var duo = document.createElement("div");
      duo.className = "home-duo";
      duo.innerHTML = reminderCardHtml() + birthdayCard(true);
      var stats = main.querySelector(".stat-row");
      if (stats && stats.nextSibling) main.insertBefore(duo, stats.nextSibling); else main.insertBefore(duo, grid);
      var nextCard = main.querySelector(".card h3");
      if (grid) {
        grid.insertAdjacentHTML("beforeend",
          '<a class="card feature" href="#/legal"><h3>Legal Courses</h3><p>Virginia legal, constitutional, statutory, and courtroom units grouped by course, with notes, flashcards, and practice.</p><span class="go">Open →</span></a>' +
          '<a class="card feature" href="#/sheets"><h3>Field Sheets &amp; Forms</h3><p>Tow sheet, crime scene log, EPO, ECO, TDO, MSR (Medical Status Report), Merrifield Crisis Response Center, and field interview sheets.</p><span class="go">Open →</span></a>' +
          '<a class="card feature" href="#/athletic-trainer"><h3>Athletic Trainer</h3><p>Anna M. August and the Injury Care Clinic, dynamic warm-ups, stretching routines, and recovery guides.</p><span class="go">Open →</span></a>' +
          '<a class="card feature" href="#/pt"><h3>PT / CT &amp; Gym</h3><p>Academy gym sheets, home conditioning progressions, and your personal PT log.</p><span class="go">Open →</span></a>' +
          '<a class="card feature" href="#/directory"><h3>Instructors &amp; Supervisors</h3><p>Directory with phone, email, office, and Admin-defined contact fields.</p><span class="go">Open →</span></a>' +
          '<a class="card feature" href="#/teams"><h3>Teams Materials</h3><p>Course materials and channel links shared by admins from Microsoft Teams.</p><span class="go">Open →</span></a>');
      }
      // color next-on-schedule card
      var nextTitle = main.querySelector(".card .chip");
    }
    if (r.name === "schedule") {
      decorateScheduleForRoutine();
      var actions = main.querySelector(".page-actions");
      if (actions) actions.insertAdjacentHTML("beforeend", '<button class="btn gold" data-action="print-open">Print Schedule Sheet</button>' + (commander() ? '<a class="btn" href="#/commander/schedule">Edit Schedule</a>' : ""));
      applyColorsToSchedule();
    }
    if (r.name === "commander" && commander()) {
      var tabs = main.querySelector(".cmd-tabs");
      if (tabs) {
        var tab = EXTRA_TABS.some(function (t) { return t[0] === r.a; }) ? r.a : null;
        tabs.insertAdjacentHTML("beforeend", EXTRA_TABS.map(function (t) { return '<a role="tab" href="#/commander/' + t[0] + '"' + (t[0] === tab ? ' class="active" aria-selected="true"' : ' aria-selected="false"') + ">" + t[1] + "</a>"; }).join(""));
        if (r.a === "order") {
          tabs.querySelectorAll("a.active").forEach(function (a) { if (a.getAttribute("href") !== "#/commander/order") { a.classList.remove("active"); a.setAttribute("aria-selected", "false"); } });
          var nodeO = tabs.nextSibling;
          while (nodeO) { var nxO = nodeO.nextSibling; nodeO.remove(); nodeO = nxO; }
          tabs.insertAdjacentHTML("afterend", cmdOrderPanel());
          renderOrderList();
        } else if (tab) {
          tabs.querySelectorAll("a.active").forEach(function (a) { if (a.getAttribute("href") !== "#/commander/" + tab) { a.classList.remove("active"); a.setAttribute("aria-selected", "false"); } });
          var node = tabs.nextSibling;
          while (node) { var nx = node.nextSibling; node.remove(); node = nx; }
          var body = tab === "schedule" ? cmdScheduleEditor() : tab === "colors" ? cmdColors() : tab === "birthdays" ? cmdBirthdays() : tab === "teams" ? cmdTeams() : tab === "directory" ? cmdDirectory() : tab === "reminders" ? cmdReminders() : cmdCustomSheets();
          tabs.insertAdjacentHTML("afterend", body);
          if (tab === "schedule") {
            renderEditorList();
            var edTabs = main.querySelector(".cmd-tabs");
            if (edTabs && !document.getElementById("weeklyScheduleVerification")) edTabs.insertAdjacentHTML("afterend", weeklyVerificationPanelHtml());
          }
        }
      }
      if (!r.a || r.a === "overview") {
        var ov = main.querySelector(".cmd-tabs");
        if (ov) {
          ov.insertAdjacentHTML("afterend", '<div class="section-card"><div class="section-head"><h2>4th Edition admin tools</h2></div><div class="btn-row">' + EXTRA_TABS.map(function (t) { return '<a class="btn secondary small" href="#/commander/' + t[0] + '">' + t[1] + "</a>"; }).join("") + '<a class="btn secondary small" href="#/print-schedule">Print Schedule Sheet</a></div></div>' + birthdayCard(true));
          if (!document.getElementById("weeklyScheduleVerification")) ov.insertAdjacentHTML("afterend", weeklyVerificationPanelHtml());
        }
      }
    }
  }

  function handleRoute(r) {
    var main = H.main();
    switch (r.name) {
      case "sheets": viewSheets(r.a); return true;
      case "legal": viewLegal(); return true;
      case "pt": viewPT(); return true;
      case "staff":
      case "directory": viewDirectory(); return true;
      case "athletic-trainer": window.AthleticTrainer.render(); return true;
      case "teams": viewTeams(); return true;
      case "print-schedule": viewPrintSchedule(); return true;
    }
    return false;
  }

  /* ---------------- File helpers ---------------- */
  function pickText(cb) {
    var input = document.createElement("input");
    input.type = "file"; input.accept = ".json,.csv,.txt,application/json,text/csv,text/plain";
    input.addEventListener("change", function () {
      var f = input.files && input.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () { cb(String(rd.result)); };
      rd.readAsText(f);
    });
    input.click();
  }

  function setColor(id, color) {
    var c = catById(id);
    if (!c || !hex(color)) return;
    c.color = hex(color);
    save();
  }

  function onClick(e) {
    var t = e.target.closest("[data-action]");
    if (!t) return false;
    var action = t.getAttribute("data-action");
    var id = t.getAttribute("data-id") || "";
    if (action.indexOf("at-") === 0 && window.AthleticTrainer) return window.AthleticTrainer.action(action, id);
    if ((action === "cs-delete" || action.indexOf("fs-") === 0) && window.FieldSheets) return window.FieldSheets.action(action, id);
    if (action === "more-open") { openMore(); return true; }
    if (action === "more-close") { if (e.target === t || t.tagName === "BUTTON") closeMore(); return true; }
    if (action === "more-link") { closeMore(); return true; }
    if (action === "rem-next") { remCurrent = pickReminder(remCurrent && remCurrent.id); refreshReminderCard(); return true; }
    if (action === "rem-filter") { remFilter = id; remCurrent = pickReminder(null); refreshReminderCard(); return true; }
    if (action === "rem-all") { allRemindersModal(); return true; }
    if (action === "print-open") { location.hash = "#/print-schedule"; return true; }
    if (action.indexOf("rt-") === 0) { if (routineAction(action, t, id)) return true; }
    if (viewingOriginal() && ["sched-edit", "sched-delete", "sched-add", "sched-rename", "sched-import", "sched-reset", "sched-clear"].indexOf(action) >= 0) { toast("The Original Standard Routine is read-only. Switch to Admin Schedule to make changes."); return true; }
    if (action === "week-verify") { setWeekVerification(id, true); return true; }
    if (action === "week-unverify") { setWeekVerification(id, false); return true; }
    if (action === "print-now") {
      var onPrintSchedule = (location.hash || "").indexOf("print-schedule") >= 0;
      if (onPrintSchedule && !commander() && !recruitPrintableWeeks().length) {
        toast("Weekly schedule sheets are hidden until Ms. Couch verifies this week's or the upcoming week's schedule.");
        return true;
      }
      document.body.classList.add("print-mode"); window.print(); return true;
    }
    if (action === "legal-tab") { legalTab = id; viewLegal(); return true; }
    if (action === "pt-tab") { ptTab = id; viewPT(); return true; }
    if (action === "tm-filter") { teamsFilter = id; var box = document.getElementById("tmList"); if (box) box.innerHTML = materialsListHtml(commander() && routeInfo().name === "commander"); return true; }
    if (action === "sheet-clear") { if (confirm("Clear the entries on this practice sheet?")) { delete P().sheets[id]; save(); viewSheets(id); } return true; }
    if (action === "gym-print") {
      var card = document.getElementById("gym-" + id);
      if (card) { document.body.classList.add("print-mode"); var hidden = []; document.querySelectorAll("#main .section-card, #main .page-head, #main .pt-tabs, #main .workout-card").forEach(function (el) { if (el !== card && !el.contains(card)) { el.setAttribute("data-print-hide", "1"); el.style.display = "none"; hidden.push(el); } }); window.print(); setTimeout(function () { hidden.forEach(function (el) { el.style.display = ""; }); }, 500); }
      return true;
    }
    if (action === "ptlog-delete") { P().ptLog = P().ptLog.filter(function (l) { return l.id !== id; }); save(); viewPT(); return true; }
    if (action === "gym-upload") {
      pickText(function (txt) { var ta = document.querySelector('#gymForm textarea[name="body"]'); if (ta) ta.value = txt.slice(0, 8000); toast("Sheet text loaded. Add a title and save."); });
      return true;
    }
    // commander-only actions
    var cmdActions = ["ed-", "col-", "bd-", "tl-", "tm-", "dir-", "df-", "rm-", "cs-", "gym-edit", "gym-delete"];
    if (!cmdActions.some(function (p) { return action.indexOf(p) === 0; })) return false;
    if (!commander()) { toast("Admin Mode required."); return true; }
    var row, x;
    if (action === "ed-add") { var k = t.getAttribute("data-kind"); editorForm(k === "item" ? "item" : "assessment", k, null); return true; }
    if (action === "ed-edit") { row = findRow(id); if (row.obj) editorForm(row.src, null, row.obj); return true; }
    if (action === "ed-toggle") { row = findRow(id); if (row.obj) { if (row.src === "item") row.obj.done = !row.obj.done; else row.obj.done = !assessDone(row.obj); save(); renderEditorList(); toast(row.obj.done ? "Marked done." : "Marked upcoming."); } return true; }
    if (action === "ed-delete") { row = findRow(id); if (row.obj && confirm('Delete "' + row.obj.title + '"?')) { if (row.src === "item") H.schedule().items = H.schedule().items.filter(function (i) { return i !== row.obj; }); else A().assessments = A().assessments.filter(function (a) { return a !== row.obj; }); save(); renderEditorList(); toast("Deleted."); } return true; }
    if (action === "col-preset") { setColor(id, t.getAttribute("data-color")); H.route(); return true; }
    if (action === "col-reset") { if (confirm("Reset all built-in category colors to defaults?")) { V().categories.forEach(function (c) { var b = DEFAULT_CATEGORIES.filter(function (d) { return d.id === c.id; })[0]; if (b) c.color = b.color; }); save(); H.route(); } return true; }
    if (action === "col-rename") { x = catById(id); if (x) { var nm = prompt("Category name", x.label); if (nm && nm.trim()) { x.label = nm.trim().slice(0, 40); save(); H.route(); } } return true; }
    if (action === "col-delete") { x = catById(id); if (x && !x.builtin && confirm('Delete category "' + x.label + '"? Entries using it return to their default category.')) { V().categories = V().categories.filter(function (c) { return c.id !== id; }); H.schedule().items.forEach(function (i) { if (i.category === id) delete i.category; }); A().assessments.forEach(function (a) { if (a.category === id) delete a.category; }); save(); H.route(); } return true; }
    if (action === "bd-manage-roster") {
      if (onBirthdaysTab() && document.getElementById("birthdayRosterSection")) { jumpToBirthdayRoster(); return true; }
      pendingRosterJump = true;
      if ((location.hash || "").indexOf("commander/birthdays") >= 0) H.route();
      else location.hash = "#/commander/birthdays";
      setTimeout(function () { if (pendingRosterJump && jumpToBirthdayRoster()) pendingRosterJump = false; }, 450);
      return true;
    }
    if (action === "bd-add") { birthdayForm(null); return true; }
    if (action === "bd-edit") { x = V().birthdays.filter(function (b) { return b.id === id; })[0]; if (x) birthdayForm(x); return true; }
    if (action === "bd-delete") { x = V().birthdays.filter(function (b) { return b.id === id; })[0]; if (x && confirm("Remove " + x.name + " from the birthday roster?")) { V().birthdays = V().birthdays.filter(function (b) { return b.id !== id; }); save(); H.route(); } return true; }
    if (action === "bd-import-paste") { importBirthdays(document.getElementById("bdPaste").value); return true; }
    if (action === "bd-import-file") { pickText(importBirthdays); return true; }
    if (action === "bd-export") { H.download("fccja-recruit-birthdays.json", { format: "fccja-recruit-birthdays", birthdays: V().birthdays }); return true; }
    if (action === "tm-import-paste") { importTeams(document.getElementById("tmPaste").value); return true; }
    if (action === "tm-import-file") { pickText(importTeams); return true; }
    if (action === "tm-add") { materialForm(null); return true; }
    if (action === "tm-edit") { x = V().teamsMaterials.filter(function (m) { return m.id === id; })[0]; if (x) materialForm(x); return true; }
    if (action === "tm-required") { x = V().teamsMaterials.filter(function (m) { return m.id === id; })[0]; if (x) { x.required = !x.required; save(); H.route(); } return true; }
    if (action === "tm-delete") { if (confirm("Delete this Teams material?")) { V().teamsMaterials = V().teamsMaterials.filter(function (m) { return m.id !== id; }); save(); H.route(); } return true; }
    if (action === "tl-edit") { x = V().teamsLinks.filter(function (m) { return m.id === id; })[0]; if (x) linkForm(x); return true; }
    if (action === "tl-delete") { if (confirm("Delete this Teams link?")) { V().teamsLinks = V().teamsLinks.filter(function (m) { return m.id !== id; }); save(); H.route(); } return true; }
    if (action.indexOf("dir-") === 0 && !commander()) { toast("Admin Mode required."); return true; }
    if ((action.indexOf("dir-") === 0 || action === "df-delete") && window.StaffAccess && !window.StaffAccess.canAdminTab("directory")) { toast("View-only for " + window.StaffAccess.actingName() + " — Directory & Staff Access is managed by authorized staff."); return true; }
    if (action === "dir-add") { directoryForm(null); return true; }
    if (action === "dir-edit") { x = V().directory.filter(function (d) { return d.id === id; })[0]; if (x) directoryForm(x); return true; }
    if (action === "dir-delete") { if (confirm("Delete this staff member from the directory?")) { V().directory = V().directory.filter(function (d) { return d.id !== id; }); save(); H.route(); } return true; }
    if (action === "df-delete") { if (confirm("Remove this custom field from all directory entries?")) { V().directoryFields = V().directoryFields.filter(function (f) { return f.id !== id; }); save(); H.route(); } return true; }
    if (action === "rm-edit") { x = V().reminders.filter(function (r) { return r.id === id; })[0]; if (x) reminderForm(x); return true; }
    if (action === "rm-delete") { var yRm = window.scrollY; V().reminders = V().reminders.filter(function (r) { return r.id !== id; }); save(); H.route(); window.scrollTo(0, yRm); return true; }
    if (action === "cs-add") { customSheetForm(null); return true; }
    if (action === "cs-edit") { x = V().customSheets.filter(function (c) { return c.id === id; })[0]; if (x) customSheetForm(x); return true; }
    if (action === "cs-delete") { if (confirm("Delete this custom sheet?")) { V().customSheets = V().customSheets.filter(function (c) { return c.id !== id; }); save(); location.hash = "#/sheets"; H.route(); } return true; }
    if (action === "gym-edit") { x = V().gymSheets.filter(function (g) { return g.id === id; })[0]; if (x) gymForm(x); return true; }
    if (action === "gym-delete") { if (confirm("Delete this gym sheet?")) { V().gymSheets = V().gymSheets.filter(function (g) { return g.id !== id; }); save(); viewPT(); } return true; }
    return true;
  }

  function onChange(e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    if (t.matches && t.matches('input[data-action="sched-toggle"]')) setTimeout(applyColorsToSchedule, 0);
    if (t.getAttribute("data-action") === "col-pick") { if (commander()) { setColor(t.getAttribute("data-id"), t.value); H.route(); } return; }
    if (t.getAttribute("data-action") === "ed-cat") {
      if (!commander()) return;
      var row = findRow(t.getAttribute("data-id"));
      if (row.obj) { row.obj.category = t.value; save(); renderEditorList(); toast("Category updated."); }
      return;
    }
    var sheet = t.getAttribute("data-sheet");
    if (sheet) {
      var p = P();
      if (!p.sheets[sheet]) p.sheets[sheet] = {};
      p.sheets[sheet][t.getAttribute("data-field")] = t.type === "checkbox" ? t.checked : t.value;
      save();
    }
  }

  function onSubmit(e) {
    var f = e.target;
    if (!f || !f.id) return false;
    if (f.id === "atClinicForm" || f.id === "atItemForm") { e.preventDefault(); window.AthleticTrainer.submit(f); return true; }
    if (f.id === "csForm" || f.id === "fsUploadForm") { e.preventDefault(); window.FieldSheets.submit(f); return true; }
    var fd = new FormData(f);
    var ids = ["edForm", "catAddForm", "bdForm", "tlForm", "tlEditForm", "tmForm", "dirForm", "dfForm", "rmForm", "rmEditForm", "csForm", "gymForm", "gymEditForm", "ptLogForm"];
    if (ids.indexOf(f.id) < 0) return false;
    e.preventDefault();
    if (f.id !== "ptLogForm" && f.id !== "gymForm" && !commander()) { toast("Admin Mode required."); return true; }
    var x;
    if (f.id === "edForm") {
      var src = f.getAttribute("data-src"), id = f.getAttribute("data-id");
      var title = String(fd.get("title") || "").trim();
      if (!title) { toast("Enter a title."); return true; }
      var week = Math.max(1, parseInt(fd.get("week"), 10) || 1);
      var done = fd.get("done") === "done";
      if (src === "item") {
        var items = H.schedule().items;
        var it = id ? items.filter(function (i) { return i.id === id; })[0] : null;
        if (!it) { it = { id: uid("item"), unitId: "" }; items.push(it); }
        it.title = title; it.week = week; it.day = fd.get("day"); it.date = fd.get("date") || ""; it.start = fd.get("start") || ""; it.end = fd.get("end") || ""; it.type = fd.get("type") || "other"; it.location = fd.get("location") || ""; it.instructor = String(fd.get("instructor") || "").trim(); it.notes = fd.get("notes") || ""; it.done = done; it.category = fd.get("category");
      } else {
        var ex = id ? A().assessments.filter(function (a) { return a.id === id; })[0] : null;
        var obj = C.normalizeAssessment({ id: ex ? ex.id : uid("as"), kind: fd.get("kind"), title: title, week: week, day: fd.get("day"), date: fd.get("date") || "", start: fd.get("start"), end: fd.get("end"), location: fd.get("location"), passThreshold: fd.get("passThreshold"), checklistId: ex ? ex.checklistId : "", unitId: ex ? ex.unitId : "", published: !!fd.get("published"), attempts: ex ? ex.attempts : undefined, done: done, category: fd.get("category"), notes: fd.get("notes") || "" });
        if (ex) A().assessments = A().assessments.map(function (a) { return a.id === id ? obj : a; }); else A().assessments.push(obj);
      }
      save(); H.closeModal(); H.route(); toast(id ? "Entry updated." : "Entry added.");
      return true;
    }
    if (f.id === "catAddForm") {
      var label = String(fd.get("label") || "").trim();
      if (!label) { toast("Enter a category name."); return true; }
      V().categories.push({ id: uid("cat"), label: label.slice(0, 40), color: hex(fd.get("color"), "#1d4e89"), builtin: false });
      save(); H.route(); toast("Category added."); return true;
    }
    if (f.id === "bdForm") {
      var b = normBirthday({ id: f.getAttribute("data-id") || uid("bd"), name: fd.get("name"), month: fd.get("month"), day: fd.get("day"), squad: fd.get("squad"), notes: fd.get("notes") });
      if (!b) { toast("Enter a name and a valid birth month and day."); return true; }
      var bid = f.getAttribute("data-id");
      if (bid) V().birthdays = V().birthdays.map(function (y) { return y.id === bid ? b : y; }); else V().birthdays.push(b);
      save(); H.closeModal(); H.route(); toast("Birthday saved."); return true;
    }
    if (f.id === "tlForm" || f.id === "tlEditForm") {
      var url = safeUrl(fd.get("url"));
      if (!url) { toast("Enter a valid https:// Teams or SharePoint link."); return true; }
      var lid = f.getAttribute("data-id");
      var link = { id: lid || uid("tl"), title: String(fd.get("title") || "").trim() || "Teams channel", category: String(fd.get("category") || "").trim(), url: url, notes: String(fd.get("notes") || "").trim() };
      if (lid) V().teamsLinks = V().teamsLinks.map(function (l) { return l.id === lid ? link : l; }); else V().teamsLinks.push(link);
      save(); H.closeModal(); H.route(); toast("Teams link saved."); return true;
    }
    if (f.id === "tmForm") {
      var mid = f.getAttribute("data-id");
      var m = normMaterial({ id: mid || uid("tm"), title: fd.get("title"), category: fd.get("category"), url: fd.get("url"), summary: fd.get("summary"), datePosted: fd.get("datePosted"), required: !!fd.get("required") });
      if (!m) { toast("Enter a title."); return true; }
      if (mid) { var old = V().teamsMaterials.filter(function (y) { return y.id === mid; })[0]; if (old) m.source = old.source; V().teamsMaterials = V().teamsMaterials.map(function (y) { return y.id === mid ? m : y; }); } else V().teamsMaterials.push(m);
      save(); H.closeModal(); H.route(); toast("Teams material saved."); return true;
    }
    if (f.id === "dirForm") {
      var did = f.getAttribute("data-id");
      var previous = did ? V().directory.filter(function (y) { return y.id === did; })[0] : null;
      if (did && !previous) { toast("This staff member is no longer in the directory."); return true; }
      var custom = {};
      var allFields = V().directoryFields.map(function (fl) { return fl.id; });
      if (previous) Object.keys(previous.custom || {}).forEach(function (k) { if (allFields.indexOf(k) < 0) allFields.push(k); });
      allFields.forEach(function (k) {
        var value = String(fd.get("cf_" + k) || "").trim();
        if (k === "__proto__" || k === "constructor" || k === "prototype") return;
        custom[k] = value;
      });
      var newLabel = String(fd.get("dirNewFieldLabel") || "").trim().slice(0, 60);
      var newValue = String(fd.get("dirNewFieldValue") || "").trim().slice(0, 200);
      if (!newLabel && newValue) { toast("Enter a label for the new custom field."); return true; }
      var d = normDirectory({ id: did || uid("dir"), name: fd.get("name"), rank: fd.get("rank"), division: fd.get("division"), phone: fd.get("phone"), email: fd.get("email"), office: fd.get("office"), notes: String(fd.get("notes") || "").trim(), custom: custom, example: false });
      if (!d) { toast("Enter a name."); return true; }
      if (newLabel) {
        var existingField = V().directoryFields.filter(function (fl) { return fl.label.toLowerCase() === newLabel.toLowerCase(); })[0];
        if (!existingField) { existingField = { id: uid("df"), label: newLabel }; V().directoryFields.push(existingField); }
        d.custom[existingField.id] = newValue;
      }
      var accessBoxes = f.querySelectorAll('input[name="tabAccess"]');
      if (accessBoxes.length) d.tabAccess = C.normalizeTabAccess(Array.prototype.filter.call(accessBoxes, function (b) { return b.checked; }).map(function (b) { return b.value; })) || [];
      else if (previous && Array.isArray(previous.tabAccess)) d.tabAccess = previous.tabAccess.slice();
      else if (!did) d.tabAccess = [];
      // Keep an administrator's saved tab choices from being replaced by the one-time responsible-instructor defaults.
      d.tabAccessVersion = 4;
      if (did) V().directory = V().directory.map(function (y) { return y.id === did ? d : y; }); else V().directory.push(d);
      save(); H.closeModal(); H.route(); toast("Staff member saved."); return true;
    }
    if (f.id === "dfForm") {
      var fl = String(fd.get("label") || "").trim();
      if (!fl) { toast("Enter a field label."); return true; }
      V().directoryFields.push({ id: uid("df"), label: fl.slice(0, 60) });
      save(); H.route(); toast("Custom field added."); return true;
    }
    if (f.id === "rmForm" || f.id === "rmEditForm") {
      var text = String(fd.get("text") || "").trim();
      if (!text) { toast("Enter reminder text."); return true; }
      var rid = f.getAttribute("data-id");
      var rem = { id: rid || uid("rm"), category: fd.get("category") || "officer-safety", text: text.slice(0, 400) };
      if (rid) V().reminders = V().reminders.map(function (y) { return y.id === rid ? rem : y; }); else V().reminders.push(rem);
      var yRm = window.scrollY; save(); H.closeModal(); H.route(); window.scrollTo(0, yRm); toast("Reminder saved."); return true;
    }
    if (f.id === "gymForm" || f.id === "gymEditForm") {
      var gid = f.getAttribute("data-id");
      var gt = String(fd.get("title") || "").trim();
      if (!gt) { toast("Enter a sheet title."); return true; }
      var g = normGym({ id: gid || uid("gym"), title: gt, focus: fd.get("focus"), body: fd.get("body"), link: fd.get("link"), date: fd.get("date") });
      if (gid) V().gymSheets = V().gymSheets.map(function (y) { return y.id === gid ? g : y; }); else V().gymSheets.push(g);
      save(); H.closeModal(); viewPT(); toast("Gym sheet saved."); return true;
    }
    if (f.id === "ptLogForm") {
      P().ptLog.push({ id: uid("pt"), date: fd.get("date") || today(), pushups: String(fd.get("pushups") || ""), situps: String(fd.get("situps") || ""), mile: String(fd.get("mile") || ""), notes: String(fd.get("notes") || "") });
      save(); viewPT(); toast("PT log entry saved."); return true;
    }
    return true;
  }

  /* ---------------- Install hooks ---------------- */

  /* ---------------- Routine Mode: Commander Custom Order vs Original Standard Routine ---------------- */
  var orderFilter = { week: "all", q: "" };
  function routine() { return C.routineOf(A()); }
  function viewingOriginal() { return !!(H.viewedRoutine && H.viewedRoutine() === "original"); }
  function customSched() { return H.schedule(); }
  function template() { return H.data().template; }
  function refreshAll() { save(); H.route(); }
  function routinePanelHtml(context) {
    var r = routine();
    var cmd = commander();
    var view = H.viewedRoutine ? H.viewedRoutine() : "custom";
    var sum = C.routineSummary(customSched(), A(), template());
    var showPills = cmd || r.offerBothRoutines;
    var html = '<div class="card routine-panel" id="routinePanel" data-context="' + esc(context || "schedule") + '">';
    html += '<div class="routine-head"><div><div class="eyebrow muted small routine-eyebrow">Routine</div><h3 style="margin:2px 0 4px">Showing: <span id="routineShowing">' + (view === "original" ? "Original Standard Routine" : "Admin Schedule") + '</span></h3></div>' +
      '<span class="routine-badge ' + (sum.hasEdits ? "edited" : "same") + '" id="routineSummary">' + esc(sum.label) + "</span></div>";
    if (showPills) {
      html += '<div class="routine-pills" role="tablist" aria-label="Routine selector">' +
        '<button type="button" role="tab" class="pill-btn routine-pill' + (view === "custom" ? " on" : "") + '" aria-selected="' + (view === "custom") + '" data-action="rt-view" data-id="custom">' + (cmd ? "Admin Custom Order" : "Admin Schedule") + "</button>" +
        '<button type="button" role="tab" class="pill-btn routine-pill' + (view === "original" ? " on" : "") + '" aria-selected="' + (view === "original") + '" data-action="rt-view" data-id="original">' + (cmd ? "Original Standard Routine" : "Original Routine") + "</button></div>";
    } else {
      html += '<p class="muted small" style="margin:6px 0 0">Your Admin selected this routine for recruits.</p>';
    }
    if (view === "original") html += '<p class="muted small routine-note">The Original Standard Routine is the built-in academy sequence. It is kept unchanged' + (cmd ? "; edits and reordering always apply to the Admin Custom Schedule." : " and is read-only.") + "</p>";
    if (cmd) {
      html += '<div class="routine-controls"><label class="routine-toggle"><input type="checkbox" data-action="rt-offer"' + (r.offerBothRoutines ? " checked" : "") + '> <span><b>Offer Both to Recruits</b> — recruits can switch between Admin Schedule and Original Routine</span></label>' +
        '<div class="btn-row" style="margin-top:8px">' +
        '<button type="button" class="btn small" data-action="rt-reset">Reset Custom to Original</button>' +
        '<button type="button" class="btn small secondary" data-action="rt-restore"' + (r.lastCustomBackup ? "" : " disabled") + ">Restore Previous Custom Order</button>" +
        (context === "order" ? "" : '<a class="btn small secondary" href="#/commander/order">Curriculum &amp; Schedule Order</a>') +
        (r.lastReflowBackup ? '<button type="button" class="btn small secondary" data-action="rt-undo-reflow">Undo Holiday Auto-Reflow</button>' : "") +
        "</div></div>";
    }
    return html + "</div>";
  }
  function phaseLabel(week) { return C.phaseForWeek(week, A().session) === "deputy" ? "Deputy School" : "Joint School"; }
  function cmdOrderPanel() {
    var seq = C.curriculumSequence(customSched(), A().assessments, A().session);
    var weeks = [];
    seq.forEach(function (e) { if (weeks.indexOf(Number(e.obj.week)) < 0) weeks.push(Number(e.obj.week)); });
    weeks.sort(function (a, b) { return a - b; });
    return routinePanelHtml("order") +
      '<div class="section-card"><div class="section-head"><div><h2>Curriculum &amp; Schedule Order</h2><p class="muted small" style="margin:4px 0 0">Set the exact order of every class, practical, and exam in the Admin Custom Schedule. Use <b>Move Up</b> / <b>Move Down</b>, or <b>Edit</b> to set the sequence position, week (1–30), day, time, type, and Deputy School / Joint School phase. The Original Standard Routine is always preserved.</p></div>' +
      '<div class="btn-row"><button class="btn" data-action="rt-add" data-kind="class">+ Add Class</button><button class="btn" data-action="rt-add" data-kind="practical">+ Add Practical</button><button class="btn" data-action="rt-add" data-kind="exam">+ Add Exam</button></div></div>' +
      '<div class="btn-row" style="margin-bottom:10px"><button class="btn secondary small" data-action="rt-sort">Sort by Phase &amp; Week</button><button class="btn secondary small" data-action="rt-reflow">Auto-Reflow Around Holidays — Preserving Custom Order</button>' +
      (routine().lastReflowBackup ? '<button class="btn secondary small" data-action="rt-undo-reflow">Undo Holiday Auto-Reflow</button>' : "") + '<a class="btn secondary small" href="#/schedule">Open Schedule</a></div>' +
      '<div id="rtReflowLog" class="small"></div>' +
      '<div class="toolbar" style="margin-bottom:10px"><label class="field grow">Search<input type="search" id="rtQ" placeholder="Search classes, practicals, exams" value="' + esc(orderFilter.q) + '"></label>' +
      '<label class="field">Week<select id="rtWeek"><option value="all">All weeks</option>' + weeks.map(function (w) { return '<option value="' + w + '"' + (String(orderFilter.week) === String(w) ? " selected" : "") + ">Week " + w + "</option>"; }).join("") + "</select></label></div>" +
      '<div id="rtOrderList"></div></div>';
  }
  function renderOrderList() {
    var box = document.getElementById("rtOrderList");
    if (!box) return;
    var seq = C.curriculumSequence(customSched(), A().assessments, A().session);
    var q = orderFilter.q.trim().toLowerCase();
    var dayCount = {};
    seq.forEach(function (e) { var k = e.obj.week + "|" + e.obj.day; dayCount[k] = (dayCount[k] || 0) + 1; e.pos = dayCount[k]; });
    var rows = seq.filter(function (e) {
      if (orderFilter.week !== "all" && String(e.obj.week) !== String(orderFilter.week)) return false;
      if (q && String(e.obj.title || "").toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    if (!rows.length) { box.innerHTML = '<div class="muted-box">No curriculum entries match.</div>'; return; }
    var html = "", curWeek = null, curDay = null;
    rows.forEach(function (e) {
      var o = e.obj;
      if (Number(o.week) !== curWeek) { curWeek = Number(o.week); curDay = null; html += '<div class="rt-week">Week ' + esc(o.week) + ' <span class="muted small">· ' + phaseLabel(o.week) + "</span></div>"; }
      if (o.day !== curDay) { curDay = o.day; html += '<div class="day-head">' + esc(o.day) + " · " + esc(C.fmtDate(C.itemDate(o, A().session))) + "</div>"; }
      var key = e.src + ":" + e.id;
      var kind = e.src === "assessment" ? (o.kind === "practical" ? "Practical (exam record)" : "Written exam (exam record)") : ({ "class": "Class", pt: "PT session", practical: "Practical", exam: "Written exam", reading: "Reading assignment", other: "Other" }[o.type] || "Other");
      var idx = seq.indexOf(e);
      html += '<div class="rt-row" data-key="' + esc(key) + '"><div class="rt-seq" title="Sequence #' + e.seq + '">#' + e.seq + '</div><div class="rt-main"><div class="row-title">' + esc(o.title) + '</div><div class="muted small">' + esc(kind) + " · position " + e.pos + " of " + dayCount[o.week + "|" + o.day] + " on this day" + (o.start ? " · " + esc(o.start) + (o.end ? "–" + esc(o.end) : "") : "") + "</div></div>" +
        '<div class="btn-row rt-actions"><button type="button" class="btn small secondary" data-action="rt-up" data-id="' + esc(key) + '"' + (idx === 0 ? " disabled" : "") + ' aria-label="Move up ' + esc(o.title) + '">▲ Move Up</button>' +
        '<button type="button" class="btn small secondary" data-action="rt-down" data-id="' + esc(key) + '"' + (idx === seq.length - 1 ? " disabled" : "") + ' aria-label="Move down ' + esc(o.title) + '">▼ Move Down</button>' +
        '<button type="button" class="btn small secondary" data-action="rt-edit" data-id="' + esc(key) + '">Edit</button>' +
        '<button type="button" class="btn small secondary" data-action="rt-dup" data-id="' + esc(key) + '">Duplicate</button>' +
        '<button type="button" class="btn small danger" data-action="rt-del" data-id="' + esc(key) + '">Delete</button></div></div>';
    });
    box.innerHTML = html;
  }
  function findSeqEntry(key) {
    var seq = C.curriculumSequence(customSched(), A().assessments, A().session);
    return seq.filter(function (e) { return e.src + ":" + e.id === key; })[0] || null;
  }
  function orderForm(key, addKind) {
    var e = key ? findSeqEntry(key) : null;
    var o = e ? e.obj : { week: 1, day: "Monday", start: "08:00", end: "09:00", type: addKind === "practical" ? "practical" : addKind === "exam" ? "exam" : "class", title: "", date: "" };
    var isA = e ? e.src === "assessment" : false;
    var weeks = [];
    for (var w = 1; w <= Math.max(30, Number(A().session.weeks) || 30); w++) weeks.push(w);
    var pos = 1, dayLen = 0;
    if (e) {
      var seq = C.curriculumSequence(customSched(), A().assessments, A().session);
      seq.forEach(function (x) { if (Number(x.obj.week) === Number(o.week) && x.obj.day === o.day) { dayLen++; if (x === e) pos = dayLen; } });
    }
    var phase = C.phaseForWeek(o.week, A().session);
    H.openModal("<h2>" + (e ? "Edit sequence, week, day &amp; time" : "Add " + (addKind === "practical" ? "practical" : addKind === "exam" ? "exam" : "class")) + '</h2><form id="rtForm" data-key="' + esc(key || "") + '" data-kind="' + esc(addKind || "") + '"><div class="form-grid">' +
      '<label class="field full">Title<input type="text" name="title" required maxlength="160" value="' + esc(o.title) + '"></label>' +
      (isA ? '<label class="field">Type<select name="kind"><option value="written"' + (o.kind !== "practical" ? " selected" : "") + '>Written exam</option><option value="practical"' + (o.kind === "practical" ? " selected" : "") + ">Practical</option></select></label>"
        : '<label class="field">Type<select name="type">' + [["class", "Class"], ["pt", "PT session"], ["practical", "Practical"], ["exam", "Written exam"], ["reading", "Reading assignment"], ["demo", "Demo / Practical"], ["counseling", "TO Counseling"], ["lunch", "Lunch"], ["ptct", "PT/CT"], ["conditioning", "PT Conditioning"], ["other", "Other"]].map(function (t) { return '<option value="' + t[0] + '"' + (t[0] === o.type ? " selected" : "") + ">" + t[1] + "</option>"; }).join("") + "</select></label>") +
      '<label class="field">Phase<select name="phase"><option value="deputy"' + (phase === "deputy" ? " selected" : "") + '>Deputy School (weeks 1–' + (A().session.deputySchoolWeeks || 4) + ')</option><option value="joint"' + (phase === "joint" ? " selected" : "") + ">Joint School</option></select></label>" +
      '<label class="field">Week<select name="week">' + weeks.map(function (n) { return '<option value="' + n + '"' + (Number(o.week) === n ? " selected" : "") + ">Week " + n + " · " + phaseLabel(n) + "</option>"; }).join("") + "</select></label>" +
      '<label class="field">Day<select name="day">' + C.DAYS.map(function (d) { return "<option" + (d === o.day ? " selected" : "") + ">" + d + "</option>"; }).join("") + "</select></label>" +
      '<label class="field">Date (optional)<input type="date" name="date" value="' + esc(o.date || "") + '"></label>' +
      '<label class="field">Start<input type="time" name="start" value="' + esc(o.start || "") + '"></label>' +
      '<label class="field">End<input type="time" name="end" value="' + esc(o.end || "") + '"></label>' +
      (e ? '<label class="field">Order position on this day<input type="number" name="position" min="1" max="99" value="' + pos + '"></label>' : "") +
      '</div><div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button type="submit" class="btn">Save</button></div></form>');
  }
  function decorateScheduleForRoutine() {
    var main = H.main();
    var head = main.querySelector(".page-head");
    if (head && !document.getElementById("routinePanel")) head.insertAdjacentHTML("afterend", routinePanelHtml("schedule"));
    var cmd = commander();
    var original = viewingOriginal();
    if (original) {
      main.querySelectorAll('[data-action="sched-add"], [data-action="sched-rename"], [data-action="sched-import"], [data-action="sched-reset"], [data-action="sched-clear"], [data-action="sched-edit"], [data-action="sched-delete"]').forEach(function (b) { b.hidden = true; });
    }
    if (cmd && !original) {
      var items = customSched().items;
      var sorted = C.sortByCustomOrder(items);
      main.querySelectorAll("#schedList .sched-item").forEach(function (el) {
        var id = el.getAttribute("data-id");
        var idx = sorted.findIndex(function (i) { return i.id === id; });
        var actions = el.querySelector(".sched-actions");
        if (!actions || actions.querySelector('[data-action="rt-up"]')) return;
        actions.insertAdjacentHTML("afterbegin", '<button type="button" class="btn secondary small" data-action="rt-up" data-id="item:' + esc(id) + '"' + (idx <= 0 ? " disabled" : "") + ">▲ Move Up</button>" +
          '<button type="button" class="btn secondary small" data-action="rt-down" data-id="item:' + esc(id) + '"' + (idx < 0 || idx === sorted.length - 1 ? " disabled" : "") + ">▼ Move Down</button>" +
          '<button type="button" class="btn secondary small" data-action="rt-dup" data-id="item:' + esc(id) + '">Duplicate</button>');
      });
    }
  }
  function routineAction(action, t, id) {
    if (action === "rt-view") {
      if (commander()) C.setRoutineMode(A(), id);
      else { if (!routine().offerBothRoutines) return true; try { localStorage.setItem("fccja-recruit-routine-view", id === "original" ? "original" : "custom"); } catch (e) {} }
      refreshAll(); return true;
    }
    if (action.indexOf("rt-") !== 0) return false;
    if (!commander()) { toast("Admin Mode required."); return true; }
    if (action === "rt-reset") {
      if (confirm("Reset the Admin Custom Schedule to the Original Standard Routine? Your current custom order is backed up and can be restored.")) { C.resetCustomToOriginal(customSched(), A(), template()); refreshAll(); toast("Custom Schedule reset to the Original Standard Routine."); }
      return true;
    }
    if (action === "rt-restore") { if (C.restorePreviousCustomOrder(customSched(), A())) { refreshAll(); toast("Previous custom order restored."); } else toast("No previous custom order backup yet."); return true; }
    if (action === "rt-up" || action === "rt-down") {
      var moved = C.moveCurriculumEntry(customSched(), A(), id, action === "rt-up" ? -1 : 1);
      save();
      if (document.getElementById("rtOrderList")) renderOrderList(); else H.route();
      if (moved) toast(action === "rt-up" ? "Moved up in the Admin order." : "Moved down in the Admin order.");
      return true;
    }
    if (action === "rt-dup") { var nid = C.duplicateCurriculumEntry(customSched(), A(), id); save(); if (document.getElementById("rtOrderList")) renderOrderList(); else H.route(); toast(nid ? "Entry duplicated." : "Entry not found."); return true; }
    if (action === "rt-del") { var en = findSeqEntry(id); if (en && confirm('Delete "' + en.obj.title + '" from the Admin Custom Schedule?')) { C.deleteCurriculumEntry(customSched(), A(), id); save(); if (document.getElementById("rtOrderList")) renderOrderList(); else H.route(); toast("Entry deleted."); } return true; }
    if (action === "rt-edit") { orderForm(id); return true; }
    if (action === "rt-add") { orderForm(null, t.getAttribute("data-kind") || "class"); return true; }
    if (action === "rt-sort") { C.sortCurriculumByPhaseWeek(customSched(), A()); refreshAll(); toast("Admin Custom Schedule sorted by phase and week."); return true; }
    if (action === "rt-reflow") {
      var log = C.autoReflowPreserveOrder(customSched(), A());
      save(); H.route();
      var rl = document.getElementById("rtReflowLog");
      if (rl) rl.innerHTML = log.length ? "<ul>" + log.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul>" : "Nothing needed to move.";
      toast(log.length ? "Auto-reflow moved " + log.length + " item(s), keeping the custom order." : "Schedule already fits around holidays.");
      return true;
    }
    if (action === "rt-undo-reflow") { if (C.undoReflow(customSched(), A())) { refreshAll(); toast("Holiday Auto-Reflow undone."); } else toast("No Auto-Reflow to undo."); return true; }
    return false;
  }
  function routineSubmit(f) {
    if (!f || f.id !== "rtForm") return false;
    if (!commander()) { toast("Admin Mode required."); return true; }
    var fd = new FormData(f);
    var key = f.getAttribute("data-key");
    var fields = { title: fd.get("title"), phase: fd.get("phase"), week: fd.get("week"), day: fd.get("day"), date: fd.get("date") || "", start: fd.get("start") || "", end: fd.get("end") || "", position: fd.get("position") };
    if (fd.get("type")) fields.type = fd.get("type");
    if (fd.get("kind")) fields.kind = fd.get("kind");
    if (!String(fields.title || "").trim()) { toast("Enter a title."); return true; }
    if (key) {
      var en = findSeqEntry(key);
      var phaseNow = en ? C.phaseForWeek(en.obj.week, A().session) : null;
      if (phaseNow && fields.phase === phaseNow) delete fields.phase;
      // If the week was changed explicitly, week wins over phase.
      if (en && String(fields.week) !== String(en.obj.week)) delete fields.phase;
      C.placeCurriculumEntry(customSched(), A(), key, fields);
    } else {
      var kind = f.getAttribute("data-kind") || "class";
      var nid = C.addCurriculumEntry(customSched(), A(), kind === "exam" ? "written" : kind, { title: fields.title, week: fields.week, day: fields.day, date: fields.date, start: fields.start, end: fields.end, type: fields.type });
      C.placeCurriculumEntry(customSched(), A(), (kind === "exam" ? "assessment:" : "item:") + nid, fields);
    }
    save(); H.closeModal(); H.route(); toast(key ? "Curriculum entry updated." : "Curriculum entry added.");
    return true;
  }
  function routineChange(e) {
    var t = e.target;
    if (!t) return;
    if (t.id === "rtQ" || t.id === "rtWeek") { orderFilter.q = document.getElementById("rtQ").value; orderFilter.week = document.getElementById("rtWeek").value; renderOrderList(); return; }
    if (t.getAttribute && t.getAttribute("data-action") === "rt-offer") {
      if (!commander()) return;
      C.setOfferBoth(A(), t.checked); refreshAll(); toast(t.checked ? "Recruits can now switch between both routines." : "Recruits now see only the active routine.");
    }
  }

  function install() {
    var UI = window.AcademyUI;
    if (!UI || UI.__v4) return;
    UI.__v4 = true;
    var origInit = UI.init;
    UI.init = function (host) {
      H = host;
      origInit(host);
      V(); P(); save();
      if (!document.getElementById("moreRoot")) { var mr = document.createElement("div"); mr.id = "moreRoot"; document.body.appendChild(mr); }
    };
    var origAfter = UI.afterRender;
    UI.afterRender = function (r) { origAfter(r); if (H) afterRender(r); };
    var origGuard = UI.guard;
    UI.guard = function (r) {
      if (H && handleRoute(r)) return true;
      return origGuard(r);
    };
    var origAction = UI.handleAction;
    UI.handleAction = function (action, t, id) {
      if (H && onClick({ target: t, __synthetic: true })) return true;
      return origAction(action, t, id);
    };
    var origSubmit = UI.handleSubmit;
    UI.handleSubmit = function (f) {
      if (H && routineSubmit(f)) { return true; }
    if (H && onSubmit({ target: f, preventDefault: function () {} })) return true;
      return origSubmit(f);
    };
    document.addEventListener("change", function (e) { if (H) { routineChange(e); onChange(e); } });
    document.addEventListener("input", function (e) { if (H && e.target && e.target.id === "rtQ") routineChange(e); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMore(); });
  }
  window.AcademyWeekVerification = {
    currentAndUpcomingWeeks: currentAndUpcomingWeeks,
    recruitEligibleWeeks: recruitEligibleWeeks,
    recruitPrintableWeeks: recruitPrintableWeeks,
    weekVerification: weekVerification,
    canVerifyWeeklySchedule: canVerifyWeeklySchedule
  };
  if (window.EquipmentChecklist) window.EquipmentChecklist.setReminderContent(function () {
    return reminderCardHtml() + '<details class="section-card eq-all-reminders"><summary>All recruit reminders (' + reminderLibrary().length + ')</summary>' +
      REMINDER_CATEGORIES.map(function (c) {
        return '<h3 style="margin-top:14px">' + esc(c[1]) + "</h3><ul>" + reminderLibrary().filter(function (r) { return r.category === c[0]; }).map(function (r) { return "<li>" + esc(r.text) + "</li>"; }).join("") + "</ul>";
      }).join("") + "</details>";
  });
  install();
})();
