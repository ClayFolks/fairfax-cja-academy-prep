/* Fairfax County Criminal Justice Academy Prep — Session Recruits roster.
   All recruit records stay in this browser's localStorage. */
(function () {
  "use strict";
  var KEY = "fccja-session-recruits-v1";
  var MAX_RESUME = 2 * 1024 * 1024;
  var PRACTICALS = [
    ["firearms", "Firearms"], ["evoc", "EVOC / Driving"], ["control", "Control Tactics / DT"],
    ["dui", "DUI / SFST"], ["scenarios", "Scenario Practicals"], ["pt", "PT / Fitness"]
  ];
  var STATUSES = ["Not Started", "In Progress", "Passed", "Remediation"];
  var TYPES = {
    pdf: "application/pdf",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    txt: "text/plain"
  };
  var root = null, modal = null, isAdmin = function () { return false; };
  var ui = { view: "all", group: "", q: "" };
  var draft = null, groupDraft = null, pendingImport = null;
  var generation = 0, blobUrls = [];
  var message = "", messageBad = false, lastPermission = "";

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function uid(prefix) { return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10); }
  function defaults() {
    return {
      version: 1,
      platoons: [{ id: "platoon-1", name: "Platoon 1" }, { id: "platoon-2", name: "Platoon 2" }],
      groups: ["A", "B", "C", "D"].map(function (x, i) { return { id: "group-" + (i + 1), name: "Group " + x }; }),
      recruits: [],
      intake: { open: false }
    };
  }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function acting() { try { return sessionStorage.getItem("fccja-acting-as") || ""; } catch (e) { return ""; } }
  function loggedIn() {
    try { return !!isAdmin() && sessionStorage.getItem("fccja-role") === "commander"; } catch (e) { return false; }
  }
  function canManage() {
    if (!loggedIn()) return false;
    if (window.StaffAccess) return !!window.StaffAccess.canAdminTab("recruits");
    if (!acting()) return true;
    var C = window.AcademyCore;
    try {
      var st = JSON.parse(localStorage.getItem("va-academy-prep.release.v1") || "{}");
      var dir = st.academy && st.academy.v4 && st.academy.v4.directory;
      dir = dir ? C.backfillTabAccess({ directory: dir }).directory : C.defaultDirectory();
      var s = dir.filter(function (d) { return d.id === acting(); })[0];
      return !!s && (C.normalizeTabAccess(s.tabAccess) || []).indexOf("recruits") >= 0;
    } catch (e) { return false; }
  }
  function author() {
    if (!acting()) return "Full Admin";
    return window.StaffAccess ? window.StaffAccess.actingName() : "Instructor / Staff";
  }
  function permissionSig() { return (loggedIn() ? "1" : "0") + "|" + acting() + "|" + (canManage() ? "1" : "0"); }
  function text(v, max, label) {
    if (v == null) return "";
    if (typeof v !== "string" && typeof v !== "number") throw new Error((label || "A field") + " has an invalid value.");
    var s = String(v).trim();
    if (s.length > max) throw new Error((label || "A field") + " is too long (maximum " + max + " characters).");
    return s;
  }
  function validDate(s) {
    if (!s) return true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var d = new Date(s + "T12:00:00Z");
    return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function fmtDate(s) {
    if (!s) return "—";
    var d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(s) ? s + "T12:00:00" : s);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  }
  function fmtTime(s) {
    var d = new Date(s);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleString("en-US", { timeZone: "America/New_York", year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" });
  }
  function ext(name) { var m = /\.([a-z0-9]+)$/i.exec(name || ""); return m ? m[1].toLowerCase() : ""; }
  function unitsRate(r) { return Math.round(r.coursesCompleted / 35 * 100); }
  function average(scores) {
    if (!scores.length) return null;
    return scores.reduce(function (a, s) { return a + s.score; }, 0) / scores.length;
  }
  function pct(n) { return n == null ? "—" : (Math.round(n * 10) / 10) + "%"; }
  function label(list, id) {
    var x = list.filter(function (g) { return g.id === id; })[0];
    return x ? x.name : "Unassigned";
  }
  function configList(list, name) {
    if (!Array.isArray(list) || !list.length) throw new Error("Keep at least one " + name + ".");
    if (list.length > 200) throw new Error("A roster supports up to 200 " + name + " entries.");
    var ids = Object.create(null), names = Object.create(null);
    return list.map(function (g) {
      if (!g || typeof g !== "object") throw new Error("Invalid " + name + ".");
      var id = text(g.id, 100, "Tab ID"), n = text(g.name, 60, "Tab name");
      if (!id || !n) throw new Error("Every " + name + " needs a name.");
      if (ids[id]) throw new Error("Duplicate tab identifier.");
      if (names[n.toLowerCase()]) throw new Error("Duplicate name: " + n + ".");
      if (["whole session", "breakout groups"].indexOf(n.toLowerCase()) >= 0) throw new Error("\"" + n + "\" is reserved. Choose another tab name.");
      ids[id] = true; names[n.toLowerCase()] = true;
      return { id: id, name: n };
    });
  }
  function byteLength(b64) {
    var pad = b64.endsWith("==") ? 2 : b64.endsWith("=") ? 1 : 0;
    return Math.floor(b64.length * 3 / 4) - pad;
  }
  function normalizeResume(f) {
    if (!f) return null;
    if (typeof f !== "object") throw new Error("Invalid resume file.");
    var name = text(f.name, 255, "Resume filename"), e = ext(name);
    if (!Object.prototype.hasOwnProperty.call(TYPES, e)) throw new Error("Resume must be a PDF, DOC, DOCX, or TXT file.");
    var data = typeof f.data === "string" ? f.data : "";
    var prefix = "data:" + TYPES[e] + ";base64,";
    if (data.indexOf(prefix) !== 0) throw new Error("The resume file data is invalid.");
    var b64 = data.slice(prefix.length);
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(b64) || b64.length % 4 !== 0) throw new Error("The resume file data is invalid.");
    var size = byteLength(b64);
    if (size > MAX_RESUME) throw new Error("Resume exceeds the 2 MB limit.");
    return { name: name, type: TYPES[e], size: size, data: data };
  }
  function iso(v) {
    var d = new Date(v || Date.now());
    return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
  }
  function normalizeRecruit(r, state) {
    if (!r || typeof r !== "object" || Array.isArray(r)) throw new Error("Invalid recruit record.");
    var name = text(r.name, 120, "Full name");
    if (!name) throw new Error("Full name is required.");
    var ein = text(r.ein, 20, "EIN");
    if (!/^\d{6}$/.test(ein)) throw new Error("EIN must contain exactly 6 digits.");
    var dob = text(r.dob, 10, "Date of birth");
    if (!validDate(dob) || (dob && dob > today())) throw new Error("Enter a valid date of birth that is not in the future.");
    var email = text(r.email, 200, "Email");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
    var platoon = text(r.platoon, 100, "Platoon"), group = text(r.group, 100, "Breakout group");
    if (!state.platoons.some(function (p) { return p.id === platoon; })) throw new Error("Choose a valid platoon for " + name + ".");
    if (!state.groups.some(function (g) { return g.id === group; })) throw new Error("Choose a valid breakout group for " + name + ".");
    var photo = r.photo || "";
    if (photo && (typeof photo !== "string" || photo.length > 500000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(photo))) throw new Error("The photo data is invalid.");
    var completed = Number(r.coursesCompleted || 0);
    if (!Number.isInteger(completed) || completed < 0 || completed > 35) throw new Error("Courses completed must be a whole number from 0 to 35.");
    var car = r.car || {};
    var year = text(car.year, 4, "Vehicle year");
    if (year && !/^\d{4}$/.test(year)) throw new Error("Vehicle year must be four digits.");
    var practicals = {};
    PRACTICALS.forEach(function (p) {
      var v = r.practicals && r.practicals[p[0]] || "Not Started";
      if (STATUSES.indexOf(v) < 0) throw new Error("Invalid practical status.");
      practicals[p[0]] = v;
    });
    var exams = r.exams || [], notes = r.notes || [];
    if (!Array.isArray(exams) || !Array.isArray(notes) || exams.length > 500 || notes.length > 2000) throw new Error("Invalid exam or activity history.");
    exams = exams.map(function (x) {
      if (!x || typeof x !== "object") throw new Error("Invalid exam score.");
      var score = Number(x.score);
      if (x.score === "" || x.score == null || !isFinite(score) || score < 0 || score > 100) throw new Error("Written exam scores must be between 0 and 100.");
      var date = text(x.date, 10, "Exam date");
      if (!validDate(date)) throw new Error("Enter a valid exam date.");
      return { id: text(x.id, 100) || uid("exam"), title: text(x.title, 160, "Exam name") || "Written Exam", score: score, date: date };
    });
    notes = notes.map(function (n) {
      if (!n || typeof n !== "object") throw new Error("Invalid activity entry.");
      return { at: iso(n.at), by: text(n.by, 160, "Note author") || "Instructor / Staff", text: text(n.text, 4000, "Activity note") };
    }).filter(function (n) { return !!n.text; });
    var result = {
      id: text(r.id, 100) || uid("recruit"), name: name, platoon: platoon, group: group,
      dob: dob, ein: ein, badge: text(r.badge, 40, "Badge number"), phone: text(r.phone, 40, "Phone"),
      address: text(r.address, 400, "Address"), email: email, photo: photo,
      shirtSize: text(r.shirtSize, 40, "Shirt Size"), pantSize: text(r.pantSize, 40, "Pant Size"),
      resume: normalizeResume(r.resume), resumeSummary: text(r.resumeSummary, 8000, "Resume summary"),
      car: { year: year, make: text(car.make, 80, "Vehicle make"), model: text(car.model, 80, "Vehicle model"), color: text(car.color, 60, "Vehicle color"), plate: text(car.plate, 30, "License plate") },
      coursesCompleted: completed, exams: exams, practicals: practicals, notes: notes,
      example: r.example === true, createdAt: iso(r.createdAt), updatedAt: iso(r.updatedAt)
    };
    if (r.source === "recruit-intake") {
      result.source = "recruit-intake";
      result.submittedAt = iso(r.submittedAt);
      result.submissionId = text(r.submissionId, 100);
      result.resubmission = r.resubmission === true;
    }
    return result;
  }
  function normalizeState(s) {
    if (!s || typeof s !== "object" || !Array.isArray(s.recruits)) throw new Error("This file is not a Session Recruits roster backup.");
    var out = { version: 1, intake: { open: !!(s.intake && s.intake.open === true) }, platoons: configList(s.platoons, "platoon"), groups: configList(s.groups, "breakout group"), recruits: [] };
    if (s.recruits.length > 2000) throw new Error("The roster contains too many records.");
    var ids = Object.create(null), eins = Object.create(null);
    out.recruits = s.recruits.map(function (r) {
      var n = normalizeRecruit(r, out);
      if (eins[n.ein]) throw new Error("EIN " + n.ein + " is already assigned to another recruit.");
      if (ids[n.id]) throw new Error("Duplicate recruit record identifier.");
      eins[n.ein] = true; ids[n.id] = true;
      return n;
    });
    return out;
  }
  function read() {
    var raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    try { return normalizeState(JSON.parse(raw)); }
    catch (e) { throw new Error("The saved roster could not be read. Existing data has not been changed. Import a valid JSON backup to restore it. (" + e.message + ")"); }
  }
  function save(s, trustedImport) {
    if (!canManage()) throw new Error("You do not have permission to change the roster.");
    var next = normalizeState(s);
    try { localStorage.setItem(KEY, JSON.stringify(next)); }
    catch (e) { throw new Error("Could not save the roster because device storage is full or unavailable. Your changes were not saved. Export a JSON backup, remove unnecessary attachments, or use a written resume summary instead."); }
    return next;
  }
  function note(r, t) { r.notes.push({ at: new Date().toISOString(), by: author(), text: t }); }
  function find(s, id) { return s.recruits.filter(function (r) { return r.id === id; })[0]; }
  function sortedNotes(r) { return r.notes.slice().sort(function (a, b) { return b.at.localeCompare(a.at); }); }
  function sortedExams(r) {
    return r.exams.map(function (x, i) { return { x: x, i: i }; }).sort(function (a, b) {
      return (b.x.date || "").localeCompare(a.x.date || "") || b.i - a.i;
    }).map(function (v) { return v.x; });
  }
  function btn(action, title, id, cls, extra) {
    return '<button type="button" class="btn ' + (cls == null ? "secondary small" : cls) + '" data-sr="' + esc(action) + '"' +
      (id != null ? ' data-sr-id="' + esc(id) + '"' : "") + (extra || "") + ">" + esc(title) + "</button>";
  }
  function avatar(r, cls) {
    if (r.photo) return '<img class="sr-avatar ' + (cls || "") + '" src="' + esc(r.photo) + '" alt="Photo of ' + esc(r.name || "recruit") + '">';
    var clean = (r.name || "").replace(/^Example\s*[—-]\s*/i, "");
    var parts = clean.trim().split(/\s+/).filter(Boolean);
    var initials = parts.length ? (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() : "?";
    return '<span class="sr-avatar sr-initials ' + (cls || "") + '" aria-hidden="true">' + esc(initials) + "</span>";
  }
  function carText(c) { return [c.year, c.color, c.make, c.model].filter(Boolean).join(" "); }
  function sizeText(n) { return n < 1024 ? n + " B" : n < 1048576 ? Math.ceil(n / 1024) + " KB" : (n / 1048576).toFixed(2) + " MB"; }
  function statusClass(s) { return s === "Passed" ? "passed" : s === "Remediation" ? "remediation" : s === "In Progress" ? "progress" : "none"; }
  function attention(r) { return PRACTICALS.filter(function (p) { return r.practicals[p[0]] === "Remediation"; }).length; }
  function filtered(s) {
    var q = ui.q.trim().toLowerCase();
    var digits = q.replace(/\D/g, "");
    var compact = q.replace(/[\s-]/g, "");
    return s.recruits.filter(function (r) {
      if (ui.view.indexOf("platoon:") === 0 && r.platoon !== ui.view.slice(8)) return false;
      if (ui.view === "groups" && ui.group && r.group !== ui.group) return false;
      if (!q) return true;
      var fields = [r.name, r.ein, r.badge, r.phone, r.email, r.car.plate, r.shirtSize, r.pantSize];
      if (r.shirtSize && ("shirt " + r.shirtSize).toLowerCase().indexOf(q) >= 0 && q.indexOf("shirt") === 0) return true;
      if (r.pantSize && ("pant " + r.pantSize).toLowerCase().indexOf(q) >= 0 && q.indexOf("pant") === 0) return true;
      if (fields.some(function (v) { return String(v || "").toLowerCase().indexOf(q) >= 0; })) return true;
      if (/^[\d\s()+.-]+$/.test(q) && digits && r.phone.replace(/\D/g, "").indexOf(digits) >= 0) return true;
      return !!compact && r.car.plate.toLowerCase().replace(/[\s-]/g, "").indexOf(compact) >= 0;
    });
  }
  function fixFilters(s) {
    if (ui.view.indexOf("platoon:") === 0 && !s.platoons.some(function (p) { return "platoon:" + p.id === ui.view; })) ui.view = "all";
    if (ui.group && !s.groups.some(function (g) { return g.id === ui.group; })) ui.group = "";
  }


  var SHIRT_SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL"];
  function fittingText(r) {
    if (!r.shirtSize && !r.pantSize) return "";
    return "Fitting: " + [r.shirtSize ? "Shirt " + r.shirtSize : "", r.pantSize ? "Pant " + r.pantSize : ""].filter(Boolean).join(" · ");
  }
  function fittingHtml(r) {
    var t = fittingText(r);
    return t ? '<p class="sr-fitting">' + esc(t) + "</p>" : "";
  }
  function fittingFields(r) {
    return '<fieldset class="sr-form-section"><legend>Uniform / Fitting Sizes</legend><div class="sr-form-grid">' +
      input("shirtSize", "Shirt Size", r.shirtSize, "text", 'list="srShirtSizes" maxlength="40" autocomplete="off" placeholder="e.g. L or L Tall"') +
      input("pantSize", "Pant Size", r.pantSize, "text", 'list="srPantSizes" maxlength="40" autocomplete="off" placeholder="e.g. 32x30 or M / 8"') +
      '<datalist id="srShirtSizes">' + SHIRT_SIZES.map(function (x) { return '<option value="' + x + '">'; }).join("") + "</datalist>" +
      '<datalist id="srPantSizes">' + SHIRT_SIZES.map(function (x) { return '<option value="' + x + '">'; }).join("") + "</datalist>" +
      '<p class="sr-help sr-full" style="margin:0">Uniform and PT sizes (optional). Choose a standard size or type a custom fit, such as L Tall or a waist × inseam measurement.</p>' +
      "</div></fieldset>";
  }
  function detail(name, value) {
    return "<div><dt>" + esc(name) + "</dt><dd>" + (value ? esc(value) : '<span class="sr-muted">—</span>') + "</dd></div>";
  }
  function progressHtml(r) {
    var p = unitsRate(r);
    return '<div class="sr-progress-label"><span>Courses completed</span><strong>' + r.coursesCompleted + " / 35 · " + p + '%</strong></div>' +
      '<div class="sr-progress" role="progressbar" aria-label="Course progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + p + '"><span style="width:' + p + '%"></span></div>';
  }
  function practicalHtml(r, editable) {
    return '<div class="sr-practicals">' + PRACTICALS.map(function (p) {
      var v = r.practicals[p[0]];
      return '<div class="sr-practical"><span>' + esc(p[1]) + "</span>" +
        (editable ? '<select class="sr-status ' + statusClass(v) + '" data-sr-practical="' + p[0] + '" data-sr-id="' + esc(r.id) + '" aria-label="' + esc(p[1] + " for " + r.name) + '">' +
          STATUSES.map(function (x) { return '<option' + (x === v ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select>" :
          '<span class="sr-status ' + statusClass(v) + '">' + esc(v) + "</span>") + "</div>";
    }).join("") + "</div>";
  }
  function card(r, s, edit) {
    var latest = sortedExams(r)[0];
    var last = sortedNotes(r)[0];
    var passed = PRACTICALS.filter(function (p) { return r.practicals[p[0]] === "Passed"; }).length;
    var rem = attention(r);
    return '<article class="sr-card" data-sr-card="' + esc(r.id) + '">' +
      '<div class="sr-card-head">' + avatar(r) + '<div class="sr-identity"><h3>' + esc(r.name) + '</h3><div class="sr-tags"><span>' + esc(label(s.platoons, r.platoon)) + "</span><span>" + esc(label(s.groups, r.group)) + "</span>" +
      (r.example ? '<span class="sr-example-tag">Fictional example</span>' : "") + (r.source === "recruit-intake" ? '<span class="sr-intake-tag">Recruit submitted</span>' : "") + "</div></div></div>" +
      fittingHtml(r) +
      '<dl class="sr-details sr-compact">' + detail("EIN", r.ein) + detail("Badge #", r.badge) + detail("Phone", r.phone) + detail("Email", r.email) +
      detail("Vehicle", carText(r.car)) + detail("License plate", r.car.plate) + "</dl>" +
      '<div class="sr-card-progress">' + progressHtml(r) +
      '<div class="sr-metrics"><div><span>Written exam avg.</span><strong>' + pct(average(r.exams)) + '</strong></div><div><span>Latest exam</span><strong>' + (latest ? pct(latest.score) : "—") + '</strong></div><div><span>Practicals passed</span><strong>' + passed + " / " + PRACTICALS.length + "</strong></div></div>" +
      (rem ? '<div class="sr-alert">' + rem + " practical" + (rem === 1 ? "" : "s") + " in remediation</div>" : "") + "</div>" +
      '<div class="sr-last">' + (last ? "<span>Latest activity · " + esc(fmtTime(last.at)) + "</span><p>" + esc(last.text) + "</p>" : '<span>No activity recorded yet</span>') + "</div>" +
      '<div class="sr-card-actions">' + btn("profile", "View Profile", r.id, "secondary small") +
      (edit ? btn("edit", "Edit", r.id, "secondary small") + btn("delete", "Delete", r.id, "danger small") : "") + "</div></article>";
  }
  function statsHtml(s) {
    var avg = s.recruits.length ? Math.round(s.recruits.reduce(function (a, r) { return a + r.coursesCompleted / 35 * 100; }, 0) / s.recruits.length) : 0;
    var rem = s.recruits.reduce(function (a, r) { return a + attention(r); }, 0);
    var stats = [["Total Recruits", s.recruits.length]];
    s.platoons.forEach(function (p) { stats.push([p.name, s.recruits.filter(function (r) { return r.platoon === p.id; }).length]); });
    stats.push(["Breakout Groups", s.groups.length], ["Average Course Progress", avg + "%"], ["Practicals Needing Attention", rem]);
    return '<div class="sr-stats" aria-label="Whole session summary" title="Summary of the whole session">' + stats.map(function (x, i) {
      return '<div class="sr-stat' + (i === stats.length - 1 && rem ? " sr-stat-warn" : "") + '"><strong>' + esc(x[1]) + "</strong><span>" + esc(x[0]) + "</span></div>";
    }).join("") + "</div>";
  }
  function resultsHtml(s) {
    var list = filtered(s), edit = canManage();
    var count = '<div class="sr-results-head"><h3>' + esc(viewLabel(s)) + '</h3><span class="sr-muted">Showing ' + list.length + " of " + s.recruits.length + " recruits</span></div>";
    if (!list.length) {
      return count + '<div class="sr-empty"><h3>' + (s.recruits.length ? "No matching recruits" : "No recruits added yet") + "</h3><p>" +
        (s.recruits.length ? "Try another view or change your search." : edit ? "Add the first recruit, import a JSON backup, or load the fictional example roster to preview this page." : "An administrator or authorized instructor has not added recruit records on this device.") + "</p>" +
        (s.recruits.length ? btn("reset-filter", "Clear filters") : edit ? btn("add", "Add Recruit", null, "") : "") + "</div>";
    }
    if (ui.view === "groups") {
      return count + s.groups.filter(function (g) { return !ui.group || g.id === ui.group; }).map(function (g) {
        var members = list.filter(function (r) { return r.group === g.id; });
        if (!members.length) return "";
        return '<section class="sr-group-section"><h3>' + esc(g.name) + ' <span class="sr-muted">(' + members.length + ')</span></h3><div class="sr-grid">' +
          members.map(function (r) { return card(r, s, edit); }).join("") + "</div></section>";
      }).join("");
    }
    return count + '<div class="sr-grid">' + list.map(function (r) { return card(r, s, edit); }).join("") + "</div>";
  }
  function viewLabel(s) {
    if (ui.view.indexOf("platoon:") === 0) return label(s.platoons, ui.view.slice(8));
    if (ui.view === "groups") return ui.group ? label(s.groups, ui.group) : "All Breakout Groups";
    return "Whole Session";
  }
  function privacy() {
    return '<div class="sr-privacy" role="note"><span aria-hidden="true">🔒</span><div><strong>Stored locally on this device only — never uploaded publicly.</strong><span>Records do not sync to other devices. Export a JSON backup regularly and keep exported or printed records secure. Clearing browser data removes this roster.</span></div></div>';
  }
  function render() {
    if (!root) return;
    if (!loggedIn() || !root.isConnected) { clear(); return; }
    var s;
    try { s = read(); }
    catch (e) {
      root.innerHTML = privacy() + '<div class="sr-message sr-error" role="alert">' + esc(e.message) + "</div>" +
        (canManage() ? btn("import", "Import Roster JSON") + fileInputs() : "");
      return;
    }
    fixFilters(s);
    lastPermission = permissionSig();
    var edit = canManage(), examples = s.recruits.some(function (r) { return r.example; });
    function viewBtn(value, name) {
      return '<button type="button" class="sr-pill' + (ui.view === value ? " active" : "") + '" data-sr="view" data-sr-id="' + esc(value) + '" aria-pressed="' + (ui.view === value) + '">' + esc(name) + "</button>";
    }
    var html = privacy() +
      '<div class="sr-header"><div><div class="sr-eyebrow">Admin &amp; Instructor Console</div><h2 id="srTitle">Session Recruits</h2><p>Platoons, breakout groups, recruit profiles, and training progress.</p></div>' +
      '<div class="sr-actions">' + (edit ? btn("groups", "Edit Tabs / Groups", null, "secondary") + btn("add", "+ Add Recruit", null, "") : '<span class="sr-readonly">View only</span>') + "</div></div>" +
      '<div class="sr-message' + (messageBad ? " sr-error" : "") + '" id="srMessage" role="status" aria-live="polite"' + (message ? "" : " hidden") + ">" + esc(message) + "</div>";
    if (!edit) html += '<div class="sr-notice">You can view this roster. Full Admin can grant Recruits access in Staff Tab Access to allow editing and progress updates.</div>';
    html += intakeControls(s, edit) + statsHtml(s) +
      '<div class="sr-toolbar"><div class="sr-filter-line"><div class="sr-pills" role="group" aria-label="Roster views">' + viewBtn("all", "Whole Session") +
      s.platoons.map(function (p) { return viewBtn("platoon:" + p.id, p.name); }).join("") + viewBtn("groups", "Breakout Groups") + "</div></div>";
    if (ui.view === "groups") {
      html += '<div class="sr-group-filter"><div class="sr-pills" role="group" aria-label="Breakout group filters">' +
        [{ id: "", name: "All Groups" }].concat(s.groups).map(function (g) {
          return '<button type="button" class="sr-pill sr-subpill' + (ui.group === g.id ? " active" : "") + '" data-sr="group" data-sr-id="' + esc(g.id) + '" aria-pressed="' + (ui.group === g.id) + '">' + esc(g.name) + "</button>";
        }).join("") + '</div><label class="sr-group-select"><span>Breakout group</span><select id="srGroupFilter">' + '<option value="">All Groups</option>' +
        s.groups.map(function (g) { return '<option value="' + esc(g.id) + '"' + (ui.group === g.id ? " selected" : "") + ">" + esc(g.name) + "</option>"; }).join("") + "</select></label></div>";
    }
    html += '<label class="sr-search"><span>Search recruits</span><input type="search" id="srSearch" placeholder="Search by name, EIN, badge #, phone, email, license plate, or fitting size" value="' + esc(ui.q) + '" autocomplete="off"></label></div>';
    html += '<div class="sr-data-actions"><div class="sr-actions">' + btn("export-json", "Export Roster JSON") +
      (edit ? btn("import", "Import Roster JSON") : "") + (edit ? btn("import-csv", "Import Roster CSV") : "") + btn("export-csv", "Export CSV") + btn("print", "Print Roster Sheet") + "</div>" +
      '<div class="sr-actions">' + (examples ? btn("clear-example", "Clear Example Data", null, "danger small", edit ? "" : " disabled") :
      (edit ? btn("load-example", "Load Example Roster", null, "gold small") : "")) + "</div></div>" + fileInputs();
    if (examples) html += '<div class="sr-example-banner"><strong>Fictional example data:</strong> Records marked “Fictional example” are sample entries for preview only. Clearing example data keeps all other recruit records.</div>';
    else if (!s.recruits.length && edit) html += '<p class="sr-help">Load Example Roster adds four fictional sample recruits for preview. You can also start with this blank roster by adding recruits directly.</p>';
    html += '<div id="srResults">' + resultsHtml(s) + "</div>";
    root.innerHTML = html;
  }
  function fileInputs() { return '<input type="file" id="srImportFile" accept=".json,application/json" hidden><input type="file" id="srCsvImportFile" accept=".csv,text/csv" hidden>'; }
  function notify(t, bad) {
    message = t; messageBad = !!bad;
    var target = modal && (modal.querySelector("#srModalError"));
    if (bad && target) {
      target.textContent = t; target.hidden = false;
      target.scrollIntoView({ block: "nearest" });
      return;
    }
    var el = root && root.querySelector("#srMessage");
    if (el) { el.textContent = t; el.hidden = !t; el.classList.toggle("sr-error", !!bad); }
  }
  function clearModal() {
    generation++;
    if (modal) modal.remove();
    modal = null; draft = null; groupDraft = null; pendingImport = null;
    blobUrls.forEach(function (u) { URL.revokeObjectURL(u); });
    blobUrls = [];
    if (document.body) document.body.classList.remove("sr-modal-open");
  }
  var returnFocus = null;
  function openModal(title, body, wide) {
    if (!loggedIn()) { clear(); return null; }
    if (!modal) returnFocus = document.activeElement;
    else {
      // Replace the current dialog without retaining its contents.
      modal.remove();
      blobUrls.forEach(function (u) { URL.revokeObjectURL(u); }); blobUrls = [];
    }
    modal = document.createElement("div");
    modal.className = "sr-overlay";
    modal.id = "srModal";
    modal.innerHTML = '<div class="sr-dialog' + (wide ? " sr-wide" : "") + '" role="dialog" aria-modal="true" aria-labelledby="srModalTitle" tabindex="-1">' +
      '<div class="sr-dialog-head"><h2 id="srModalTitle">' + esc(title) + '</h2><button type="button" class="sr-close" data-sr="close" aria-label="Close dialog">×</button></div>' +
      '<div class="sr-dialog-body"><div id="srModalError" class="sr-message sr-error" role="alert" hidden></div>' + body + "</div></div>";
    document.body.appendChild(modal);
    document.body.classList.add("sr-modal-open");
    modal.querySelector(".sr-dialog").focus({ preventScroll: true });
    return modal;
  }
  function closeModal() {
    clearModal();
    if (returnFocus && returnFocus.isConnected && loggedIn()) returnFocus.focus({ preventScroll: true });
    returnFocus = null;
  }
  function clear() {
    clearModal();
    if (root) root.remove();
    document.querySelectorAll("#srRoster, #srModal, #srPrint").forEach(function (el) { el.remove(); });
    document.body.classList.remove("sr-printing");
    root = null; isAdmin = function () { return false; };
    ui = { view: "all", group: "", q: "" };
    message = ""; messageBad = false; lastPermission = ""; returnFocus = null;
  }
  function syncAccess() {
    if (!root) return;
    if (!loggedIn() || !root.isConnected) { clear(); return; }
    if (lastPermission !== permissionSig()) { clearModal(); message = ""; render(); }
  }
  function options(list, selected) {
    return list.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === selected ? " selected" : "") + ">" + esc(x.name) + "</option>"; }).join("");
  }
  function input(name, title, value, type, attrs, full) {
    return '<label class="sr-field' + (full ? " sr-full" : "") + '"><span>' + esc(title) + '</span><input name="' + name + '" type="' + (type || "text") + '" value="' + esc(value || "") + '" ' + (attrs || "") + "></label>";
  }
  function resumeHtml(r) {
    var h = "";
    if (r.resume) h += '<div class="sr-file"><div><strong>' + esc(r.resume.name) + '</strong><small>' + sizeText(r.resume.size) + '</small></div><div class="sr-actions">' +
      btn("resume-view", "View Resume", r.id) + btn("resume-download", "Download Resume", r.id) + "</div></div>";
    if (r.resumeSummary) h += '<p class="sr-pre">' + esc(r.resumeSummary) + "</p>";
    return h || '<p class="sr-muted">No resume or prior experience recorded.</p>';
  }
  function notesHtml(r) {
    var n = sortedNotes(r);
    return n.length ? '<ol class="sr-notes">' + n.map(function (x) {
      return '<li><div class="sr-note-meta"><strong>' + esc(x.by) + '</strong><time datetime="' + esc(x.at) + '">' + esc(fmtTime(x.at)) + "</time></div><p>" + esc(x.text) + "</p></li>";
    }).join("") + "</ol>" : '<p class="sr-muted">No activity or notes recorded yet.</p>';
  }
  function profile(id) {
    var s = read(), r = find(s, id);
    if (!r) throw new Error("Recruit record not found.");
    var edit = canManage();
    var exams = sortedExams(r);
    var body = '<div class="sr-profile-head">' + avatar(r, "sr-avatar-lg") + '<div><div class="sr-tags"><span>' + esc(label(s.platoons, r.platoon)) + "</span><span>" + esc(label(s.groups, r.group)) + "</span>" +
      (r.example ? '<span class="sr-example-tag">Fictional example</span>' : "") + (r.source === "recruit-intake" ? '<span class="sr-intake-tag">Recruit submitted</span>' : "") + "</div>" +
      '<p class="sr-muted sr-small">EIN ' + esc(r.ein) + (r.badge ? " · Badge " + esc(r.badge) : "") + "</p></div></div>" +
      '<section class="sr-section"><h3>Personal &amp; contact information</h3><dl class="sr-details">' +
      detail("Date of birth", r.dob ? fmtDate(r.dob) : "") + detail("EIN", r.ein) + detail("Badge number", r.badge) +
      detail("Phone", r.phone) + detail("Email", r.email) + detail("Address", r.address) + "</dl></section>" +
      (r.shirtSize || r.pantSize ? '<section class="sr-section"><h3>Uniform / Fitting Sizes</h3><dl class="sr-details">' +
        (r.shirtSize ? detail("Shirt Size", r.shirtSize) : "") + (r.pantSize ? detail("Pant Size", r.pantSize) : "") + "</dl></section>" : "") +
      '<section class="sr-section"><h3>Vehicle</h3><dl class="sr-details sr-car">' + detail("Year", r.car.year) + detail("Make", r.car.make) + detail("Model", r.car.model) + detail("Color", r.car.color) + detail("License plate", r.car.plate) + "</dl></section>" +
      '<section class="sr-section"><h3>Resume &amp; prior experience</h3>' + resumeHtml(r) + "</section>" +
      '<section class="sr-section"><h3>Courses &amp; written exams</h3>' + progressHtml(r) +
      '<p class="sr-exam-average"><strong>Written exam average: ' + pct(average(r.exams)) + "</strong></p>" +
      (exams.length ? '<div class="sr-table-wrap"><table class="sr-table"><thead><tr><th>Exam</th><th>Date</th><th>Score</th></tr></thead><tbody>' +
        exams.map(function (x) { return "<tr><td>" + esc(x.title) + "</td><td>" + esc(fmtDate(x.date)) + "</td><td>" + pct(x.score) + "</td></tr>"; }).join("") + "</tbody></table></div>" : '<p class="sr-muted">No written exam scores recorded.</p>') + "</section>" +
      '<section class="sr-section"><h3>Practical skills</h3>' + practicalHtml(r, edit) + "</section>" +
      '<section class="sr-section" id="srProfileActivity"><h3>Activity log &amp; instructor notes</h3>' +
      (edit ? '<form id="srNoteForm" data-id="' + esc(r.id) + '"><label class="sr-field"><span>Add a note or activity entry</span><textarea name="note" rows="2" maxlength="4000" required placeholder="Record training activity, observations, or follow-up"></textarea></label><div class="sr-actions sr-spaced">' +
        '<button type="submit" class="btn secondary small">Add Note</button></div></form>' : "") + notesHtml(r) + "</section>" +
      (edit || r.source === "recruit-intake" ? '<section class="sr-section"><h3>Recruit intake</h3>' +
        (r.source === "recruit-intake" ? '<p class="sr-help">Submitted by recruit on ' + esc(fmtTime(r.submittedAt)) + '.</p>' : '') +
        (edit ? '<p class="sr-help">Allow this recruit to resubmit on this device, or share a re-submission link for the recruit’s own phone. This does not change training progress.</p><div class="sr-actions">' +
          btn("allow-resubmit", "Allow Re-submission", r.id) + btn("remote-resubmit", "Share Re-submission Link", r.id) + '</div>' : '') + '</section>' : '') +
      '<div class="sr-dialog-actions">' + btn("close", "Close", null, "secondary") + (edit ? btn("delete", "Delete Recruit", r.id, "danger") + btn("edit", "Edit Recruit", r.id, "") : "") + "</div>";
    openModal(r.name, body, true);
    if (modal) modal.setAttribute("data-profile", r.id);
  }


  function personalFields(r, s, intake) {
    return '<fieldset class="sr-form-section"><legend>Photo</legend><div class="sr-photo-edit"><div id="srPhotoPreview">' + avatar(r, "sr-avatar-lg") + '</div><div class="sr-photo-controls">' +
      '<label class="sr-field"><span>Upload photo</span><input type="file" id="srPhoto" accept="image/*"></label>' +
      '<label class="sr-field"><span>Take a photo with camera</span><input type="file" id="srCamera" accept="image/*" capture="user"></label>' +
      btn("remove-photo", "Remove Photo") + '<small>Photos are automatically resized and compressed on this device.</small></div></div></fieldset>' +
      '<fieldset class="sr-form-section"><legend>Personal &amp; assignment information</legend><div class="sr-form-grid">' +
      input("name", "Full Name *", r.name, "text", 'required maxlength="120" autocomplete="off"', true) +
      '<label class="sr-field"><span>Platoon *</span><select name="platoon" required>' + (intake ? '<option value="">Select platoon</option>' : "") + options(s.platoons, r.platoon) + "</select></label>" +
      '<label class="sr-field"><span>Breakout Group *</span><select name="group" required>' + (intake ? '<option value="">Select breakout group</option>' : "") + options(s.groups, r.group) + "</select></label>" +
      input("dob", "Date of Birth", r.dob, "date", 'max="' + today() + '"') +
      input("ein", "6-Digit EIN *", r.ein, "text", 'required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" minlength="6" autocomplete="off" placeholder="6 digits"') +
      input("badge", "Badge Number (if applicable)", r.badge, "text", 'maxlength="40"') +
      input("phone", "Phone", r.phone, "tel", 'maxlength="40"') +
      input("email", "Email", r.email, "email", 'maxlength="200"') +
      input("address", "Address", r.address, "text", 'maxlength="400"', true) +
      "</div></fieldset>" +
      fittingFields(r) +
      '<fieldset class="sr-form-section"><legend>Resume &amp; prior experience</legend>' +
      '<label class="sr-field"><span>Upload resume (PDF, DOC, DOCX, or TXT; up to 2 MB)</span><input type="file" id="srResume" accept=".pdf,.doc,.docx,.txt"></label>' +
      '<div id="srResumeInfo" class="sr-upload-info"></div>' +
      '<label class="sr-field sr-spaced"><span>Resume summary / prior experience (optional)</span><textarea name="resumeSummary" rows="3" maxlength="8000">' + esc(r.resumeSummary || "") + "</textarea></label></fieldset>" +
      '<fieldset class="sr-form-section"><legend>Vehicle information</legend><div class="sr-form-grid">' +
      input("carYear", "Year", r.car.year, "text", 'inputmode="numeric" maxlength="4" pattern="[0-9]{4}" placeholder="e.g. 2020"') +
      input("carMake", "Make", r.car.make, "text", 'maxlength="80"') +
      input("carModel", "Model", r.car.model, "text", 'maxlength="80"') +
      input("carColor", "Color", r.car.color, "text", 'maxlength="60"') +
      input("carPlate", "License Plate", r.car.plate, "text", 'maxlength="30"') +
      "</div></fieldset>";
  }
  function blank() {
    var p = {};
    PRACTICALS.forEach(function (x) { p[x[0]] = "Not Started"; });
    return { id: "", name: "", platoon: "", group: "", dob: "", shirtSize: "", pantSize: "", ein: "", badge: "", phone: "", address: "", email: "", photo: "", resume: null, resumeSummary: "",
      car: { year: "", make: "", model: "", color: "", plate: "" }, coursesCompleted: 0, exams: [], practicals: p, notes: [], example: false };
  }
  function examRows() {
    return draft.exams.map(function (x, i) {
      return '<div class="sr-exam-row" data-exam-row="' + i + '">' +
        '<label class="sr-field"><span>Exam name</span><input data-exam="title" maxlength="160" value="' + esc(x.title) + '"></label>' +
        '<label class="sr-field"><span>Date</span><input type="date" data-exam="date" value="' + esc(x.date) + '"></label>' +
        '<label class="sr-field"><span>Score (%)</span><input type="number" data-exam="score" min="0" max="100" step="0.1" required value="' + esc(x.score) + '"></label>' +
        btn("remove-exam", "Remove", String(i)) + "</div>";
    }).join("");
  }
  function editRecruit(id) {
    requireManage();
    var s = read(), existing = id ? find(s, id) : null;
    if (id && !existing) throw new Error("Recruit record not found.");
    clearModal();
    draft = existing ? clone(existing) : blank();
    if (!existing) {
      draft.platoon = ui.view.indexOf("platoon:") === 0 ? ui.view.slice(8) : s.platoons[0].id;
      draft.group = ui.view === "groups" && ui.group ? ui.group : s.groups[0].id;
    }
    var r = draft;
    var body = '<form id="srRecruitForm" data-id="' + esc(r.id) + '" autocomplete="off"><p class="sr-help">Fields marked * are required. All information is saved only on this device.</p>' +
      personalFields(r, s, false) +
      '<fieldset class="sr-form-section"><legend>Courses &amp; written exams</legend><div class="sr-form-grid">' +
      input("coursesCompleted", "Courses completed (out of 35)", r.coursesCompleted, "number", 'min="0" max="35" step="1" required').replace('value=""', 'value="0"') +
      '<label class="sr-field"><span>Course progress (%)</span><input id="srPercent" type="number" min="0" max="100" step="1" value="' + unitsRate(r) + '"></label></div>' +
      '<p class="sr-help">Entering a percentage selects the nearest number of completed units.</p>' +
      '<h4>Written exam scores</h4><div id="srExamRows">' + examRows() + "</div>" + btn("add-exam", "+ Add Exam Score") + "</fieldset>" +
      '<fieldset class="sr-form-section"><legend>Practical skills</legend><div class="sr-practicals sr-two">' +
      PRACTICALS.map(function (p) { return '<label class="sr-practical"><span>' + esc(p[1]) + '</span><select name="practical_' + p[0] + '">' +
        STATUSES.map(function (v) { return '<option' + (r.practicals[p[0]] === v ? " selected" : "") + ">" + v + "</option>"; }).join("") + "</select></label>"; }).join("") +
      "</div></fieldset>" +
      '<fieldset class="sr-form-section"><legend>Activity &amp; notes</legend><label class="sr-field"><span>Add a timestamped note (optional)</span><textarea name="newNote" rows="2" maxlength="4000"></textarea></label></fieldset>' +
      '<div class="sr-dialog-actions">' + btn("close", "Cancel", null, "secondary") + '<button class="btn" type="submit">Save Recruit</button></div></form>';
    openModal(existing ? "Edit Recruit" : "Add Recruit", body, true);
    if (modal) {
      modal.querySelector('[name="coursesCompleted"]').value = String(r.coursesCompleted);
      updateUploads(modal);
    }
  }
  function requireManage() {
    if (!canManage()) throw new Error("You do not have permission to change the roster.");
  }
  function formValue(f, name) { var el = f.elements.namedItem(name); return el ? String(el.value || "").trim() : ""; }
  function collectPersonal(f, r) {
    ["name", "platoon", "group", "dob", "ein", "badge", "phone", "address", "email", "shirtSize", "pantSize", "resumeSummary"].forEach(function (k) { r[k] = formValue(f, k); });
    r.car = { year: formValue(f, "carYear"), make: formValue(f, "carMake"), model: formValue(f, "carModel"), color: formValue(f, "carColor"), plate: formValue(f, "carPlate") };
    return r;
  }
  function collectExams() {
    if (!draft || !modal) return;
    var rows = modal.querySelectorAll("[data-exam-row]");
    rows.forEach(function (row) {
      var x = draft.exams[Number(row.getAttribute("data-exam-row"))];
      if (!x) return;
      row.querySelectorAll("[data-exam]").forEach(function (el) { x[el.getAttribute("data-exam")] = el.value; });
    });
  }
  var pendingUploads = 0;
  function updateUploads(scope) {
    if (!scope || !draft) return;
    var photo = scope.querySelector("#srPhotoPreview"), info = scope.querySelector("#srResumeInfo");
    if (photo) photo.innerHTML = avatar(draft, "sr-avatar-lg");
    var rm = scope.querySelector('[data-sr="remove-photo"]');
    if (rm) rm.hidden = !draft.photo;
    if (info) info.innerHTML = draft.resume ? '<strong>' + esc(draft.resume.name) + "</strong> · " + sizeText(draft.resume.size) + " " + btn("remove-resume", "Remove Resume") : '<span class="sr-muted">No resume attached.</span>';
  }
  function readData(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(String(reader.result || "")); };
      reader.onerror = function () { reject(new Error("Could not read the selected file.")); };
      reader.readAsDataURL(file);
    });
  }
  function readText(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(String(reader.result || "")); };
      reader.onerror = function () { reject(new Error("Could not read the selected file.")); };
      reader.readAsText(file);
    });
  }
  function compressPhoto(file) {
    if (!file || (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|gif|heic|heif|bmp)$/i.test(file.name))) return Promise.reject(new Error("Choose an image file for the photo."));
    if (file.size > 20 * 1024 * 1024) return Promise.reject(new Error("Choose a photo smaller than 20 MB."));
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        try {
          var size = 280, c = document.createElement("canvas");
          c.width = size; c.height = size;
          var ctx = c.getContext("2d");
          ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, size, size);
          var side = Math.min(img.naturalWidth, img.naturalHeight);
          if (!side) throw new Error("Empty image");
          ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
          resolve(c.toDataURL("image/jpeg", 0.78));
        } catch (e) { reject(new Error("Could not process this photo. Try a JPEG or PNG image.")); }
        URL.revokeObjectURL(url);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("This image could not be opened. Try a JPEG or PNG photo.")); };
      img.src = url;
    });
  }
  async function readResume(file) {
    var e = ext(file.name);
    if (!Object.prototype.hasOwnProperty.call(TYPES, e)) throw new Error("Resume must be a PDF, DOC, DOCX, or TXT file.");
    if (file.size > MAX_RESUME) throw new Error("Resume exceeds the 2 MB limit. Choose a smaller file or write a resume summary.");
    var data = await readData(file);
    var comma = data.indexOf(",");
    return normalizeResume({ name: file.name, data: "data:" + TYPES[e] + ";base64," + data.slice(comma + 1) });
  }
  function base64Bytes(data) {
    var raw = atob(data.slice(data.indexOf(",") + 1));
    var bytes = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return bytes;
  }
  function download(name, content, type) {
    var blob = content instanceof Blob ? content : new Blob([content], { type: type || "application/octet-stream" });
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = name; a.hidden = true;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }
  function saveRecruitForm(f) {
    requireManage();
    if (!draft) return;
    if (pendingUploads) throw new Error("Wait for the selected file to finish loading before saving.");
    collectExams();
    var s = read(), r = collectPersonal(f, clone(draft)), old = r.id ? find(s, r.id) : null;
    if (r.id && !old) throw new Error("This recruit was removed in another window.");
    var courses = formValue(f, "coursesCompleted");
    if (courses === "") throw new Error("Enter the number of completed courses.");
    r.coursesCompleted = Number(courses);
    PRACTICALS.forEach(function (p) { r.practicals[p[0]] = formValue(f, "practical_" + p[0]); });
    r.exams = r.exams.map(function (x) { var y = Object.assign({}, x); return y; });
    r.notes = old ? clone(old.notes) : [];
    if (!r.id) { r.id = uid("recruit"); r.createdAt = new Date().toISOString(); }
    r.updatedAt = new Date().toISOString();
    note(r, old ? "Recruit profile updated." : "Recruit added to the session roster.");
    if (old) PRACTICALS.forEach(function (p) {
      if (old.practicals[p[0]] !== r.practicals[p[0]]) note(r, p[1] + ": " + old.practicals[p[0]] + " → " + r.practicals[p[0]] + ".");
    });
    var n = formValue(f, "newNote");
    if (n) note(r, n);
    r = normalizeRecruit(r, s);
    if (old) s.recruits = s.recruits.map(function (x) { return x.id === r.id ? r : x; });
    else s.recruits.push(r);
    save(s);
    clearModal();
    message = old ? "Recruit updated." : "Recruit added."; messageBad = false;
    render();
  }

  /* Editable platoons and breakout groups */
  function editGroups() {
    requireManage();
    var s = read();
    clearModal();
    groupDraft = { platoons: clone(s.platoons), groups: clone(s.groups), original: clone({ platoons: s.platoons, groups: s.groups }), reassign: {} };
    openModal("Edit Tabs / Groups", '<form id="srGroupsForm"><p class="sr-help">Add, rename, reorder, or remove platoons and breakout groups. Changes update the roster views and the assignment choices in recruit forms.</p>' +
      '<div id="srGroupsEditor"></div><div class="sr-dialog-actions">' + btn("close", "Cancel", null, "secondary") + '<button type="submit" class="btn">Save Tabs / Groups</button></div></form>', true);
    renderGroups();
  }
  function collectGroups() {
    if (!groupDraft || !modal) return;
    modal.querySelectorAll("[data-group-name]").forEach(function (el) {
      var kind = el.getAttribute("data-group-name"), id = el.getAttribute("data-sr-id");
      groupDraft[kind].forEach(function (g) { if (g.id === id) g.name = el.value; });
    });
    modal.querySelectorAll("[data-reassign]").forEach(function (el) { groupDraft.reassign[el.getAttribute("data-reassign")] = el.value; });
  }
  function renderGroups() {
    var box = modal && modal.querySelector("#srGroupsEditor");
    if (!box || !groupDraft) return;
    var s = read();
    box.innerHTML = ["platoons", "groups"].map(function (kind) {
      var isP = kind === "platoons", list = groupDraft[kind], singular = isP ? "Platoon" : "Breakout Group";
      var field = isP ? "platoon" : "group";
      return '<fieldset class="sr-form-section"><legend>' + (isP ? "Platoons" : "Breakout Groups") + " (" + list.length + ")</legend>" +
        list.map(function (g, i) {
          var count = s.recruits.filter(function (r) { return r[field] === g.id; }).length;
          function gb(action, title, disabled, aria) {
            return '<button type="button" class="btn secondary small" data-sr="' + action + '" data-kind="' + kind + '" data-sr-id="' + esc(g.id) + '" aria-label="' + esc(aria + " " + (g.name || singular)) + '"' + (disabled ? " disabled" : "") + ">" + title + "</button>";
          }
          return '<div class="sr-group-edit" data-group-row="' + esc(g.id) + '"><label class="sr-field"><span class="sr-visually-hidden">' + singular + " " + (i + 1) + '</span><input data-group-name="' + kind + '" data-sr-id="' + esc(g.id) + '" maxlength="60" required value="' + esc(g.name) + '" aria-label="' + singular + " " + (i + 1) + ' name"></label>' +
            '<span class="sr-count">' + count + (count === 1 ? " recruit" : " recruits") + "</span>" +
            '<div class="sr-actions">' + gb("group-up", "↑", i === 0, "Move up") + gb("group-down", "↓", i === list.length - 1, "Move down") + gb("group-remove", "Remove", list.length <= 1, "Remove") + "</div></div>";
        }).join("") +
        '<div class="sr-add-group"><label class="sr-field"><span>New ' + singular.toLowerCase() + '</span><input id="srNew-' + kind + '" maxlength="60" placeholder="' + (isP ? "Platoon " + (list.length + 1) : "Group " + (list.length < 26 ? String.fromCharCode(65 + list.length) : list.length + 1)) + '"></label>' +
        '<button type="button" class="btn secondary" data-sr="group-add" data-kind="' + kind + '">+ Add ' + singular + "</button></div>" +
        (!isP ? '<div class="sr-add-group"><label class="sr-field"><span>Set number of breakout groups</span><input id="srGroupCount" type="number" min="1" max="50" step="1" placeholder="e.g. 2, 3, 4, or 6"></label><button type="button" class="btn secondary" data-sr="group-count">Apply Number</button></div><p class="sr-help">Keeps existing groups in their current order, then adds or removes groups at the end.</p>' : "") +
        "</fieldset>";
    }).join("") +
    ["platoons", "groups"].map(function (kind) {
      var field = kind === "platoons" ? "platoon" : "group";
      return groupDraft.original[kind].filter(function (g) {
        return !groupDraft[kind].some(function (x) { return x.id === g.id; });
      }).map(function (g) {
        var count = s.recruits.filter(function (r) { return r[field] === g.id; }).length;
        var key = kind + ":" + g.id;
        return '<div class="sr-removed"><div><strong>Removed: ' + esc(g.name) + '</strong>' +
          (count ? '<label class="sr-field sr-spaced"><span>Move ' + count + " recruit" + (count === 1 ? "" : "s") + ' to</span><select data-reassign="' + esc(key) + '" required><option value="">Select destination</option>' + options(groupDraft[kind], groupDraft.reassign[key]) + "</select></label>" : '<div class="sr-help">No recruits are assigned.</div>') +
          '</div><button type="button" class="btn secondary small" data-sr="group-restore" data-kind="' + kind + '" data-sr-id="' + esc(g.id) + '">Undo</button></div>';
      }).join("");
    }).join("");
  }
  function uniqueGroupName(list, isP) {
    for (var i = 0; i < 1000; i++) {
      var n = isP ? "Platoon " + (i + 1) : "Group " + (i < 26 ? String.fromCharCode(65 + i) : i + 1);
      if (!list.some(function (g) { return g.name.trim().toLowerCase() === n.toLowerCase(); })) return n;
    }
    return "Custom " + uid("tab");
  }
  function addGroup(kind) {
    var el = modal.querySelector("#srNew-" + kind);
    var name = el ? el.value.trim() : "";
    var list = groupDraft[kind];
    if (!name) name = uniqueGroupName(list, kind === "platoons");
    if (list.some(function (g) { return g.name.trim().toLowerCase() === name.toLowerCase(); })) throw new Error("A tab named \"" + name + "\" already exists.");
    var g = { id: uid(kind === "platoons" ? "platoon" : "group"), name: name };
    list.push(g);
    return g;
  }
  function saveGroups() {
    requireManage();
    collectGroups();
    // Do not silently discard a name the administrator entered but did not add yet.
    ["platoons", "groups"].forEach(function (kind) {
      var el = modal.querySelector("#srNew-" + kind);
      if (el && el.value.trim()) addGroup(kind);
    });
    var s = read();
    var next = { version: 1, platoons: configList(groupDraft.platoons, "platoon"), groups: configList(groupDraft.groups, "breakout group"), recruits: s.recruits, intake: s.intake };
    ["platoons", "groups"].forEach(function (kind) {
      var field = kind === "platoons" ? "platoon" : "group";
      s.recruits.forEach(function (r) {
        if (!next[kind].some(function (g) { return g.id === r[field]; })) {
          var dest = groupDraft.reassign[kind + ":" + r[field]];
          if (!dest || !next[kind].some(function (g) { return g.id === dest; })) throw new Error("Choose where to move recruits from removed " + (kind === "platoons" ? "platoon " : "breakout group ") + label(s[kind], r[field]) + ".");
          var from = label(s[kind], r[field]);
          r[field] = dest;
          r.updatedAt = new Date().toISOString();
          note(r, "Moved from " + from + " to " + label(next[kind], dest) + ".");
        }
      });
    });
    save(next);
    clearModal();
    message = "Tabs and groups saved."; messageBad = false;
    render();
  }


  /* Import, export, and print */
  function backup() {
    var s = read();
    download("fccja-session-recruits-" + today() + ".json", JSON.stringify({
      format: "fccja-session-recruits", version: 1, exportedAt: new Date().toISOString(),
      platoons: s.platoons, groups: s.groups, recruits: s.recruits, intake: s.intake
    }, null, 2), "application/json");
  }
  function csvCell(v) {
    var s = String(v == null ? "" : v);
    if (/^[\s]*[=+\-@]/.test(s) || /^[\t\r\n]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function exportCsv() {
    var s = read();
    var rows = [["Full Name", "Platoon", "Breakout Group", "Date of Birth", "EIN", "Badge Number", "Phone", "Address", "Email",
      "Resume File", "Resume Summary", "Car Year", "Car Make", "Car Model", "Car Color", "License Plate",
      "Courses Completed", "Course Progress %", "Written Exam Average %", "Latest Exam", "Latest Exam Score %"]
      .concat(PRACTICALS.map(function (p) { return p[1]; }), ["Latest Activity", "Data Type", "Shirt Size", "Pant Size"])];
    filtered(s).forEach(function (r) {
      var ex = sortedExams(r)[0], n = sortedNotes(r)[0], a = average(r.exams);
      rows.push([r.name, label(s.platoons, r.platoon), label(s.groups, r.group), r.dob, r.ein, r.badge, r.phone, r.address, r.email,
        r.resume ? r.resume.name : "", r.resumeSummary, r.car.year, r.car.make, r.car.model, r.car.color, r.car.plate,
        r.coursesCompleted, unitsRate(r), a == null ? "" : Math.round(a * 10) / 10, ex ? ex.title : "", ex ? ex.score : ""]
        .concat(PRACTICALS.map(function (p) { return r.practicals[p[0]]; }), [n ? fmtTime(n.at) + " — " + n.text : "", r.example ? "Fictional example" : "Recruit record", r.shirtSize || "", r.pantSize || ""]));
    });
    download("fccja-session-recruits-" + today() + ".csv", "\uFEFF" + rows.map(function (row) { return row.map(csvCell).join(","); }).join("\r\n"), "text/csv;charset=utf-8");
  }
  function printRoster() {
    if (!loggedIn()) return;
    var s = read(), list = filtered(s);
    var old = document.getElementById("srPrint");
    if (old) old.remove();
    var p = document.createElement("div");
    p.id = "srPrint";
    p.innerHTML = "<h1>Fairfax County Criminal Justice Academy</h1><h2>Session Recruits — " + esc(viewLabel(s)) + "</h2>" +
      "<p>Confidential — authorized Academy staff only · " + esc(fmtTime(new Date().toISOString())) + " · " + list.length + " recruits</p>" +
      '<table><thead><tr><th>Recruit</th><th>Assignment</th><th>Contact</th><th>Vehicle</th><th>Training progress</th></tr></thead><tbody>' +
      list.map(function (r) {
        return "<tr><td><strong>" + esc(r.name) + "</strong>" + (r.example ? "<br>Fictional example" : "") + "<br>EIN: " + esc(r.ein) +
          (r.badge ? "<br>Badge: " + esc(r.badge) : "") + (fittingText(r) ? "<br>" + esc(fittingText(r)) : "") + (r.dob ? "<br>DOB: " + esc(fmtDate(r.dob)) : "") + "</td><td>" +
          esc(label(s.platoons, r.platoon)) + "<br>" + esc(label(s.groups, r.group)) + "</td><td>" +
          esc(r.phone) + "<br>" + esc(r.email) + "<br>" + esc(r.address) + "</td><td>" + esc(carText(r.car)) +
          (r.car.plate ? "<br>Plate: " + esc(r.car.plate) : "") + "</td><td>" + r.coursesCompleted + " / 35 courses (" + unitsRate(r) + "%)<br>Exam avg.: " +
          pct(average(r.exams)) + "<br>" + PRACTICALS.filter(function (x) { return r.practicals[x[0]] === "Passed"; }).length + " / " + PRACTICALS.length +
          " practicals passed" + (attention(r) ? "<br>" + attention(r) + " in remediation" : "") + "</td></tr>";
      }).join("") + "</tbody></table>";
    document.body.appendChild(p);
    document.body.classList.add("sr-printing");
    function done() {
      p.remove();
      document.body.classList.remove("sr-printing");
      window.removeEventListener("afterprint", done);
    }
    window.addEventListener("afterprint", done);
    window.print();
  }
  function mapNamed(list, name, prefix) {
    var n = text(name, 60, "Tab name");
    var found = list.filter(function (g) { return g.name.toLowerCase() === n.toLowerCase(); })[0];
    if (found) return found.id;
    if (!n) throw new Error("Missing platoon or breakout group name.");
    var g = { id: uid(prefix), name: n };
    list.push(g);
    configList(list, prefix === "platoon" ? "platoon" : "breakout group");
    return g.id;
  }
  function currentForImport() {
    try { return { state: read(), corrupt: false }; }
    catch (e) { return { state: defaults(), corrupt: true }; }
  }
  async function importBackupFile(file) {
    requireManage();
    var gen = generation;
    if (file.size > 30 * 1024 * 1024) throw new Error("Backup file is too large to import.");
    var raw = await readText(file);
    if (gen !== generation || !canManage()) return;
    var data;
    try { data = JSON.parse(raw); } catch (e) { throw new Error("The selected file is not valid JSON."); }
    if (data && data.format === "fccja-recruit-submission") {
      showSubmissionImport([data]);
      return;
    }
    if (!data || (data.format && data.format !== "fccja-session-recruits")) throw new Error("This file is not a Session Recruits roster backup.");
    var incoming = normalizeState(data), cur = currentForImport();
    clearModal();
    pendingImport = { kind: "backup", data: incoming };
    openModal("Import Roster JSON", "<p>The backup contains <strong>" + incoming.recruits.length + "</strong> recruits, <strong>" + incoming.platoons.length + "</strong> platoons, and <strong>" + incoming.groups.length + "</strong> breakout groups.</p>" +
      "<p>Merge adds new records and keeps existing records when an EIN already exists. Replace restores the entire backup, including its tabs and groups.</p>" +
      (cur.corrupt ? '<p class="sr-alert">The current saved roster is unreadable. Replace it with this backup.</p>' : "") +
      '<div class="sr-dialog-actions">' + btn("close", "Cancel", null, "secondary") +
      (cur.corrupt ? "" : btn("import-merge", "Merge with Existing", null, "secondary")) +
      btn("import-replace", "Replace Roster", null, "danger") + "</div>");
  }
  function applyBackup(replace) {
    requireManage();
    if (!pendingImport || pendingImport.kind !== "backup") return;
    var incoming = pendingImport.data;
    if (replace) {
      if (!window.confirm("Replace the entire roster and its tabs with this backup? This cannot be undone unless you exported the current roster.")) return;
      var current = currentForImport().state;
      incoming.intake = { open: current.intake.open };
      save(incoming);
      clearModal(); message = "Roster restored from backup."; messageBad = false; render(); return;
    }
    var s = read(), added = 0, skipped = 0;
    var pl = {}, gr = {};
    incoming.platoons.forEach(function (p) { pl["id:" + p.id] = mapNamed(s.platoons, p.name, "platoon"); });
    incoming.groups.forEach(function (g) { gr["id:" + g.id] = mapNamed(s.groups, g.name, "group"); });
    incoming.recruits.forEach(function (r) {
      if (s.recruits.some(function (x) { return x.ein === r.ein; })) { skipped++; return; }
      var n = clone(r);
      n.platoon = pl["id:" + r.platoon]; n.group = gr["id:" + r.group];
      if (s.recruits.some(function (x) { return x.id === n.id; })) n.id = uid("recruit");
      s.recruits.push(n); added++;
    });
    save(s); clearModal();
    message = "Imported " + added + " recruit" + (added === 1 ? "" : "s") + "." + (skipped ? " Kept " + skipped + " existing record" + (skipped === 1 ? "" : "s") + " with matching EINs." : "");
    messageBad = false; render();
  }

  function parseRosterCsv(raw) {
    var rows = [], row = [], cell = "", quoted = false, closed = false;
    raw = String(raw || "").replace(/^\uFEFF/, "");
    for (var i = 0; i < raw.length; i++) {
      var c = raw.charAt(i);
      if (quoted) {
        if (c === '"') {
          if (raw.charAt(i + 1) === '"') { cell += '"'; i++; }
          else { quoted = false; closed = true; }
        } else cell += c;
      } else if (c === ",") {
        row.push(cell); cell = ""; closed = false;
      } else if (c === "\n" || c === "\r") {
        if (c === "\r" && raw.charAt(i + 1) === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = ""; closed = false;
      } else if (c === '"' && !cell && !closed) {
        quoted = true;
      } else {
        if (closed) throw new Error("The CSV file has unexpected text after a quoted value.");
        cell += c;
      }
    }
    if (quoted) throw new Error("The CSV file contains an unclosed quoted value.");
    if (cell || row.length || closed) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (v) { return String(v).trim() !== ""; }); });
  }
  var CSV_FIELDS = [
    ["name", ["fullname", "name"]], ["platoon", ["platoon"]], ["group", ["breakoutgroup", "group"]],
    ["dob", ["dateofbirth", "dob"]], ["ein", ["ein"]], ["badge", ["badgenumber", "badge"]],
    ["phone", ["phone"]], ["address", ["address"]], ["email", ["email"]],
    ["resumeSummary", ["resumesummary"]], ["carYear", ["caryear"]], ["carMake", ["carmake"]],
    ["carModel", ["carmodel"]], ["carColor", ["carcolor"]], ["carPlate", ["licenseplate"]],
    ["shirtSize", ["shirtsize", "shirt"]], ["pantSize", ["pantsize", "pantssize", "pants"]],
    ["coursesCompleted", ["coursescompleted"]]
  ];
  function csvKey(v) { return String(v || "").toLowerCase().replace(/[^a-z0-9]/g, ""); }
  async function importCsvFile(file) {
    requireManage();
    var gen = generation;
    if (file.size > 30 * 1024 * 1024) throw new Error("CSV file is too large to import.");
    var raw = await readText(file);
    if (gen !== generation || !canManage()) return;
    var rows = parseRosterCsv(raw);
    if (rows.length < 2) throw new Error("The CSV file has no recruit rows.");
    if (rows.length > 2001) throw new Error("A roster supports up to 2000 recruits.");
    var head = rows[0].map(csvKey), columns = Object.create(null);
    CSV_FIELDS.forEach(function (field) {
      var found = head.map(function (h, i) { return field[1].indexOf(h) >= 0 ? i : -1; }).filter(function (i) { return i >= 0; });
      if (found.length > 1) throw new Error("The CSV file has duplicate columns for " + field[0] + ".");
      if (found.length) columns[field[0]] = found[0];
    });
    PRACTICALS.forEach(function (pr) {
      var i = head.indexOf(csvKey(pr[1]));
      if (i >= 0) columns["practical_" + pr[0]] = i;
    });
    var typeIndex = head.indexOf("datatype");
    if (columns.name === undefined || columns.ein === undefined) throw new Error("The CSV file needs Full Name and EIN columns.");
    var seen = Object.create(null);
    var records = rows.slice(1).map(function (row, index) {
      if (row.length !== head.length) throw new Error("CSV recruit row " + (index + 1) + " does not match the number of column headers. Nothing was imported.");
      var values = Object.create(null);
      Object.keys(columns).forEach(function (k) {
        var v = String(row[columns[k]] || "");
        if (/^'[\s]*[=+\-@\t\r\n]/.test(v)) v = v.slice(1);
        values[k] = v.trim();
      });
      try {
        if (!values.name || !/^\d{6}$/.test(values.ein)) throw new Error("Full Name and a 6-digit EIN are required.");
        if (seen[values.ein]) throw new Error("Duplicate EIN " + values.ein + ".");
        seen[values.ein] = true;
        var example = typeIndex >= 0 && row[typeIndex].trim() === "Fictional example";
        csvRecord(read(), values, example);
      } catch (e) { throw new Error("CSV recruit row " + (index + 1) + ": " + e.message + " Nothing was imported."); }
      return { values: values, example: typeIndex >= 0 && row[typeIndex].trim() === "Fictional example" };
    });
    clearModal();
    pendingImport = { kind: "csv", data: records };
    openModal("Import Roster CSV", "<p>The CSV file contains <strong>" + records.length + "</strong> recruits.</p>" +
      "<p>Add New Recruits Only keeps existing records when an EIN matches. Add New and Update Existing also replaces personal, fitting, and vehicle details for matching EINs, keeping their photos, attached resumes, exams, and activity. Columns missing from the CSV leave existing values unchanged.</p>" +
      '<div class="sr-dialog-actions">' + btn("close", "Cancel", null, "secondary") +
      btn("csv-add", "Add New Recruits Only", null, "secondary") + btn("csv-update", "Add New and Update Existing", null, "") + "</div>");
  }
  function csvRecord(s, values, example) {
    var old = s.recruits.filter(function (r) { return r.ein === values.ein; })[0];
    var r = old ? clone(old) : blank();
    function has(k) { return Object.prototype.hasOwnProperty.call(values, k); }
    ["name", "dob", "ein", "badge", "phone", "address", "email", "resumeSummary", "shirtSize", "pantSize"].forEach(function (k) {
      if (has(k)) r[k] = values[k];
    });
    [["carYear", "year"], ["carMake", "make"], ["carModel", "model"], ["carColor", "color"], ["carPlate", "plate"]].forEach(function (k) {
      if (has(k[0])) r.car[k[1]] = values[k[0]];
    });
    if (has("platoon") && values.platoon) r.platoon = mapNamed(s.platoons, values.platoon, "platoon");
    else if (!old) r.platoon = s.platoons[0].id;
    if (has("group") && values.group) r.group = mapNamed(s.groups, values.group, "group");
    else if (!old) r.group = s.groups[0].id;
    if (!old) {
      if (has("coursesCompleted") && values.coursesCompleted) r.coursesCompleted = Number(values.coursesCompleted);
      PRACTICALS.forEach(function (pr) {
        var v = values["practical_" + pr[0]];
        if (v) r.practicals[pr[0]] = v;
      });
      r.example = !!example;
      note(r, "Recruit imported from CSV.");
    }
    r.updatedAt = new Date().toISOString();
    return normalizeRecruit(r, s);
  }
  function applyCsv(updateExisting) {
    requireManage();
    if (!pendingImport || pendingImport.kind !== "csv") return;
    var s = read(), added = 0, updated = 0, skipped = 0;
    pendingImport.data.forEach(function (item) {
      var old = s.recruits.filter(function (r) { return r.ein === item.values.ein; })[0];
      if (old && !updateExisting) { skipped++; return; }
      if (old) {
        var updatedRecord = csvRecord(s, item.values, item.example);
        note(updatedRecord, "Recruit details updated from CSV.");
        s.recruits = s.recruits.map(function (r) { return r.id === old.id ? updatedRecord : r; });
        updated++;
      } else {
        s.recruits.push(csvRecord(s, item.values, item.example)); added++;
      }
    });
    save(s); clearModal();
    message = "CSV imported: " + added + " added, " + updated + " updated, " + skipped + " existing records kept.";
    messageBad = false; render();
  }

  /* Recruit self-submission */
  var DEVICE_KEY = "fccja-recruit-intake-device-v1";
  var intakeRoot = null, intakeReceipt = null;

  function device() {
    try {
      var raw = localStorage.getItem(DEVICE_KEY);
      if (!raw) return { locked: false, recruitId: "" };
      var d = JSON.parse(raw);
      if (!d || typeof d !== "object") return { locked: true, recruitId: "" };
      return d;
    } catch (e) { return { locked: true, recruitId: "" }; }
  }
  function setDevice(d) {
    try { localStorage.setItem(DEVICE_KEY, JSON.stringify(d)); }
    catch (e) { throw new Error("Could not save intake access on this device."); }
  }
  function intakeAvailable() {
    try { return read().intake.open && !device().locked; } catch (e) { return false; }
  }
  function personalOnly(r) {
    var n = blank();
    ["id", "name", "platoon", "group", "dob", "ein", "badge", "phone", "address", "email", "shirtSize", "pantSize", "photo", "resume", "resumeSummary", "car"].forEach(function (k) {
      if (r[k] !== undefined) n[k] = clone(r[k]);
    });
    return n;
  }
  function packetFor(r, s) {
    var p = personalOnly(r);
    p.source = "recruit-intake";
    p.submittedAt = r.submittedAt;
    p.submissionId = r.submissionId;
    return { format: "fccja-recruit-submission", version: 1, platoonName: label(s.platoons, r.platoon), groupName: label(s.groups, r.group), recruit: p, resubmission: !!r.resubmission };
  }
  function intakeControls(s, edit) {
    var d = device(), open = s.intake.open;
    var linked = d.recruitId ? find(s, d.recruitId) : null;
    return '<section class="sr-intake-controls" aria-label="Admin Intake Control"><div class="sr-intake-top"><div><div class="sr-eyebrow">Admin Intake Control</div><h3>Recruit Intake Window <span class="sr-window ' + (open ? "open" : "closed") + '" id="srIntakeStatus">' + (open ? "Open" : "Closed") + "</span></h3>" +
      '<p class="sr-help">' + (d.locked ? "This device has submitted recruit information and is locked" + (linked ? " (" + esc(linked.name) + ")" : "") + "." :
        d.recruitId ? "This device is allowed to resubmit" + (linked ? " for " + esc(linked.name) : "") + "." : "This device is ready for a new recruit submission.") + "</p></div>" +
      (edit ? '<div class="sr-actions">' + btn("intake-toggle", open ? "Close Intake" : "Open Intake", null, open ? "secondary small" : "gold small", ' role="switch" aria-checked="' + open + '" aria-label="Recruit Intake Window"') +
        btn("intake-reset", "Reset / Re-allow Device Submission") + "</div>" : "") + "</div>" +
      (edit ? '<div class="sr-actions">' + btn("import-submissions", "Import Recruit Submission(s)") + btn("intake-share", "Share Intake with Other Devices") + "</div>" : "") +
      '<p class="sr-help sr-spaced">Intake settings apply to this device. For recruits using their own phones, share an intake link or settings file; they can then download a submission packet to send privately to an administrator.</p>' +
      '<input type="file" id="srSubmissionFiles" accept=".json,application/json" multiple hidden></section>';
  }
  function encodeSetup(obj) {
    var bytes = new TextEncoder().encode(JSON.stringify(obj));
    var binary = "";
    bytes.forEach(function (b) { binary += String.fromCharCode(b); });
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function decodeSetup(str) {
    if (!str || str.length > 30000) throw new Error("Invalid intake settings.");
    str = str.replace(/-/g, "+").replace(/_/g, "/");
    while (str.length % 4) str += "=";
    var raw = atob(str), bytes = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  function setupPacket(r) {
    var s = read();
    return {
      format: "fccja-intake-settings", version: 1, token: uid("setup"), open: !!s.intake.open,
      platoons: s.platoons.map(function (p) { return p.name; }),
      groups: s.groups.map(function (g) { return g.name; }),
      resubmitRecruitId: r ? r.id : ""
    };
  }
  function setupLink(p) {
    return location.origin + location.pathname + "#/recruit-intake?setup=" + encodeSetup(p);
  }
  function applySetup(p) {
    if (!p || p.format !== "fccja-intake-settings" || typeof p.open !== "boolean") throw new Error("This is not an intake settings file.");
    var token = text(p.token, 100);
    if (!token) throw new Error("Invalid intake settings.");
    var platoons = configList((Array.isArray(p.platoons) ? p.platoons : []).map(function (n, i) { return { id: "platoon-" + (i + 1), name: n }; }), "platoon");
    var groups = configList((Array.isArray(p.groups) ? p.groups : []).map(function (n, i) { return { id: "group-" + (i + 1), name: n }; }), "breakout group");
    var d = device();
    if (d.appliedTokens && d.appliedTokens.indexOf(token) >= 0) return;
    var s = read();
    var resubmit = text(p.resubmitRecruitId, 100);
    // Do not let a shared setup link change an existing administrator roster.
    var ownOnly = s.recruits.every(function (r) { return r.source === "recruit-intake" && r.id === d.recruitId; });
    if (ownOnly) {
      platoons.forEach(function (g) { g.id = uid("platoon"); });
      groups.forEach(function (g) { g.id = uid("group"); });
      s.recruits.forEach(function (r) {
        var pn = label(s.platoons, r.platoon), gn = label(s.groups, r.group);
        r.platoon = mapNamed(platoons, pn, "platoon");
        r.group = mapNamed(groups, gn, "group");
      });
      s.platoons = platoons; s.groups = groups;
      s.intake = { open: p.open };
    } else {
      throw new Error("This device already contains an Academy roster. Change its intake settings from the Session Recruits page in Admin Mode.");
    }
    var tokens = Array.isArray(d.appliedTokens) ? d.appliedTokens.slice(-30) : [];
    tokens.push(token); d.appliedTokens = tokens;
    if (resubmit) {
      var own = find(s, resubmit);
      if (own && d.recruitId === resubmit) { d.locked = false; d.recruitId = own.id; }
    }
    // Save device marker first; if roster storage fails, report the failure.
    try {
      localStorage.setItem(KEY, JSON.stringify(normalizeState(s)));
      setDevice(d);
    } catch (e) { throw new Error("Could not apply intake settings on this device."); }
  }
  function shareIntake(id) {
    requireManage();
    var s = read(), r = id ? find(s, id) : null;
    if (id && !r) throw new Error("Recruit record not found.");
    var p = setupPacket(r), link = setupLink(p);
    clearModal();
    pendingImport = { kind: "setup", data: p };
    openModal(r ? "Allow Re-submission — " + r.name : "Share Intake with Other Devices",
      '<p>This link transfers only the intake window status and the current platoon and breakout group names. It contains no recruit names, contact details, or roster records.</p>' +
      (r ? "<p>Send this link only to this recruit. On the recruit’s original phone, it allows that recruit to submit again while intake is open.</p>" : "") +
      '<label class="sr-field"><span>Recruit intake link — current window: ' + (p.open ? "Open" : "Closed") + '</span><textarea id="srShareLink" readonly rows="4">' + esc(link) + "</textarea></label>" +
      '<p class="sr-help sr-spaced">This website stores data separately on each device. If you change the intake window or groups later, send an updated link or settings file. Recruit submissions from other devices must be imported as submission packets.</p>' +
      '<div class="sr-dialog-actions">' + btn("copy-link", "Copy Link", null, "secondary") + btn("download-setup", "Download Intake Settings", null, "secondary") + btn("close", "Done", null, "") + "</div>");
  }
  function consumeSetup() {
    var h = location.hash || "";
    if (!/^#\/?recruit-intake(?:\?|$)/.test(h)) return "";
    var q = h.indexOf("?");
    if (q < 0) return "";
    var params = new URLSearchParams(h.slice(q + 1)), setup = params.get("setup");
    if (!setup) return "";
    var error = "";
    try { applySetup(decodeSetup(setup)); } catch (e) { error = e.message || "Invalid intake settings."; }
    try { history.replaceState(null, "", location.pathname + location.search + "#/recruit-intake"); } catch (e) {}
    return error;
  }
  function decorateRecruitNav() {
    document.querySelectorAll("[data-intake-link]").forEach(function (el) { el.remove(); });
    if (!intakeAvailable()) return;
    try { if (sessionStorage.getItem("fccja-role") === "commander") return; } catch (e) { return; }
    var top = document.getElementById("topnav"), bottom = document.getElementById("bottomnav");
    var active = /^#\/?recruit-intake(?:[/?]|$)/.test(location.hash);
    if (top) top.insertAdjacentHTML("beforeend", '<a data-intake-link href="#/recruit-intake"' + (active ? ' aria-current="page"' : "") + ">Recruit Info Intake</a>");
    if (bottom) bottom.insertAdjacentHTML("beforeend", '<a data-intake-link class="sr-intake-mobile" href="#/recruit-intake"' + (active ? ' aria-current="page"' : "") + '><span class="ico" aria-hidden="true">✎</span>My Info</a>');
    if (/^#\/?home(?:[/?]|$)/.test(location.hash) || !location.hash || location.hash === "#" || location.hash === "#/") {
      var main = document.getElementById("main"), hero = main && main.querySelector(".hero");
      if (hero) hero.insertAdjacentHTML("afterend", '<a class="card sr-intake-home" data-intake-link href="#/recruit-intake"><div><h3>Recruit Info Intake</h3><p>Recruit intake is open. Submit your contact information, photo, resume, and vehicle details to the Academy.</p></div><span class="sr-intake-go">Submit My Info →</span></a>');
    }
  }
  function leaveIntake() {
    if (!intakeRoot) return;
    generation++;
    if (intakeRoot) intakeRoot.remove();
    intakeRoot = null; intakeReceipt = null; draft = null;
  }
  function renderIntake(error) {
    var main = document.getElementById("main");
    if (!main) return;
    clear();
    leaveIntake();
    var setupError = consumeSetup();
    intakeRoot = document.createElement("section");
    intakeRoot.id = "srIntake";
    intakeRoot.className = "sr-roster sr-intake";
    main.innerHTML = "";
    main.appendChild(intakeRoot);
    var s, d = device();
    try { s = read(); } catch (e) { s = null; }
    if (d.locked) {
      intakeRoot.innerHTML = '<div class="card locked-card sr-locked" id="srIntakeLocked"><div class="lock-ico" aria-hidden="true">🔒</div><h2>Recruit Info Intake</h2><p>Your recruit info has been submitted. This page is locked unless reopened by an admin.</p><a class="btn secondary" href="#/home">Back to home</a></div>';
    } else if (!s || !s.intake.open) {
      intakeRoot.innerHTML = '<div class="card locked-card sr-locked" id="srIntakeLocked"><div class="lock-ico" aria-hidden="true">🔒</div><h2>Recruit Info Intake is closed</h2><p>This page is locked unless opened by an admin.</p>' +
        ((setupError || error) ? '<p class="sr-alert" role="alert">' + esc(setupError || error) + "</p>" : "") +
        '<div class="sr-actions sr-center"><a class="btn secondary" href="#/home">Back to home</a><button type="button" class="btn secondary" data-sr="load-setup">Load Intake Settings</button></div><input type="file" id="srSetupFile" accept=".json,application/json" hidden></div>';
    } else {
      var own = d.recruitId ? find(s, d.recruitId) : null;
      draft = own ? personalOnly(own) : blank();
      if (draft.platoon && !s.platoons.some(function (p) { return p.id === draft.platoon; })) draft.platoon = "";
      if (draft.group && !s.groups.some(function (g) { return g.id === draft.group; })) draft.group = "";
      intakeRoot.innerHTML = '<div class="sr-header"><div><div class="sr-eyebrow">Fairfax County Criminal Justice Academy</div><h2>Recruit Info Intake</h2><p>Enter your own information and review it before submitting. After you submit, this page will lock unless an admin reopens it.</p></div></div>' +
        '<div class="sr-privacy" role="note"><span aria-hidden="true">🔒</span><div><strong>Stored locally on this device only — never uploaded publicly.</strong><span>If you are using your own phone, download your submission packet after submitting and send it privately to your Academy administrator.</span></div></div>' +
        (own ? '<div class="sr-notice">An admin allowed you to resubmit your information. Review your details below.</div>' : "") +
        '<div id="srIntakeError" class="sr-message sr-error" role="alert"' + ((setupError || error) ? "" : " hidden") + ">" + esc(setupError || error || "") + "</div>" +
        '<form id="srIntakeForm" class="sr-intake-form" autocomplete="off"><p class="sr-help">Fields marked * are required.</p>' + personalFields(draft, s, true) +
        '<label class="sr-confirm"><input type="checkbox" name="confirmInfo" required><span>I confirm that the information above is my own and is accurate.</span></label>' +
        '<div class="sr-dialog-actions"><a class="btn secondary" href="#/home">Cancel</a><button type="submit" class="btn">Submit My Info</button></div></form>';
      updateUploads(intakeRoot);
    }
    decorateRecruitNav();
  }
  function submitIntake(f) {
    if (!intakeRoot || !intakeRoot.isConnected || !draft) throw new Error("Recruit intake is not available.");
    if (!intakeAvailable()) { renderIntake(); return; }
    if (pendingUploads) throw new Error("Wait for the selected file to finish loading before submitting.");
    if (!f.elements.namedItem("confirmInfo").checked) throw new Error("Confirm that your information is accurate before submitting.");
    var s = read(), d = device(), r = collectPersonal(f, personalOnly(draft));
    var old = d.recruitId ? find(s, d.recruitId) : null;
    var duplicate = s.recruits.filter(function (x) { return x.ein === r.ein && (!old || x.id !== old.id); })[0];
    if (duplicate) throw new Error("This information could not be submitted with that EIN. Check your EIN or contact an Academy administrator.");
    var now = new Date().toISOString();
    r.id = old ? old.id : uid("recruit");
    r.source = "recruit-intake"; r.submittedAt = now; r.submissionId = uid("submission");
    r.resubmission = !!old;
    r.createdAt = old ? old.createdAt : now; r.updatedAt = now;
    if (old) {
      r.coursesCompleted = old.coursesCompleted; r.exams = clone(old.exams);
      r.practicals = clone(old.practicals); r.notes = clone(old.notes); r.example = old.example;
    }
    r.notes.push({ at: now, by: "Recruit", text: old ? "Recruit resubmitted personal information." : "Recruit submitted personal information through Recruit Info Intake." });
    r = normalizeRecruit(r, s);
    if (old) s.recruits = s.recruits.map(function (x) { return x.id === old.id ? r : x; });
    else s.recruits.push(r);
    var nextDevice = { locked: true, recruitId: r.id, submittedAt: now, appliedTokens: d.appliedTokens || [] };
    var previous = localStorage.getItem(DEVICE_KEY);
    setDevice(nextDevice);
    try { localStorage.setItem(KEY, JSON.stringify(normalizeState(s))); }
    catch (e) {
      try { if (previous == null) localStorage.removeItem(DEVICE_KEY); else localStorage.setItem(DEVICE_KEY, previous); } catch (err) {}
      throw new Error("Could not submit because device storage is full or unavailable. Nothing was submitted. Try a smaller resume file or contact an administrator.");
    }
    var packet = packetFor(r, s);
    generation++; draft = null; intakeReceipt = packet;
    intakeRoot.innerHTML = '<div class="card locked-card sr-locked" id="srIntakeLocked"><div class="lock-ico" aria-hidden="true">🔒</div><h2>Recruit Info Intake</h2><p>Your recruit info has been submitted. This page is locked unless reopened by an admin.</p>' +
      '<div class="sr-receipt"><p><strong>Using your own phone?</strong> Download your submission packet now and send it privately to your Academy administrator. Do not upload it to a public website.</p>' +
      btn("download-submission", "Download Submission Packet (.json)", null, "") + '</div><a class="btn secondary" href="#/home">Back to home</a></div>';
    decorateRecruitNav();
    window.scrollTo(0, 0);
  }
  async function importSubmissionFiles(files) {
    requireManage();
    var gen = generation, packets = [];
    if (files.length > 200) throw new Error("Import no more than 200 submission files at a time.");
    for (var i = 0; i < files.length; i++) {
      if (files[i].size > 5 * 1024 * 1024) throw new Error(files[i].name + " is too large.");
      var raw = await readText(files[i]);
      if (gen !== generation || !canManage()) return;
      try { packets.push(JSON.parse(raw)); }
      catch (e) { throw new Error(files[i].name + " is not valid JSON. No submissions were imported."); }
    }
    showSubmissionImport(packets);
  }
  function parseSubmission(p) {
    if (!p || p.format !== "fccja-recruit-submission" || !p.recruit || typeof p.recruit !== "object") throw new Error("One of the selected files is not a recruit submission packet.");
    var temp = defaults(), r = personalOnly(p.recruit);
    r.id = text(p.recruit.id, 100) || uid("recruit");
    r.platoon = temp.platoons[0].id; r.group = temp.groups[0].id;
    r.source = "recruit-intake";
    r.submittedAt = iso(p.recruit.submittedAt);
    r.submissionId = text(p.recruit.submissionId, 100) || uid("submission");
    r.resubmission = p.resubmission === true;
    r = normalizeRecruit(r, temp);
    var pn = text(p.platoonName, 60, "Platoon"), gn = text(p.groupName, 60, "Breakout group");
    if (!pn || !gn) throw new Error("A submission is missing its platoon or breakout group.");
    var missingFitting = ["shirtSize", "pantSize"].filter(function (k) { return p.recruit[k] === undefined || p.recruit[k] === null; });
    return { recruit: r, platoonName: pn, groupName: gn, missingFitting: missingFitting };
  }
  function mergeSubmissions(items, updateExisting) {
    var s = read(), added = 0, updated = 0, skipped = 0;
    items.forEach(function (item) {
      var r = clone(item.recruit);
      var existing = s.recruits.filter(function (x) { return x.ein === r.ein; })[0];
      if (s.recruits.some(function (x) { return x.submissionId && x.submissionId === r.submissionId; })) { skipped++; return; }
      r.platoon = mapNamed(s.platoons, item.platoonName, "platoon");
      r.group = mapNamed(s.groups, item.groupName, "group");
      if (existing) {
        if (!updateExisting) { skipped++; return; }
        var keep = clone(existing);
        ["name", "platoon", "group", "dob", "ein", "badge", "phone", "address", "email", "resumeSummary"].forEach(function (k) { keep[k] = r[k]; });
        ["shirtSize", "pantSize"].forEach(function (k) {
          if ((item.missingFitting || []).indexOf(k) < 0) keep[k] = r[k];
        });
        if (r.photo) keep.photo = r.photo;
        if (r.resume) keep.resume = r.resume;
        keep.car = r.car;
        keep.source = "recruit-intake"; keep.submittedAt = r.submittedAt; keep.submissionId = r.submissionId;
        keep.resubmission = r.resubmission; keep.updatedAt = new Date().toISOString();
        note(keep, "Imported updated recruit information from a recruit submission packet.");
        s.recruits = s.recruits.map(function (x) { return x.id === existing.id ? keep : x; });
        updated++;
      } else {
        if (s.recruits.some(function (x) { return x.id === r.id; })) r.id = uid("recruit");
        note(r, "Imported recruit submission packet.");
        s.recruits.push(r); added++;
      }
    });
    return { state: s, added: added, updated: updated, skipped: skipped };
  }
  function showSubmissionImport(packets) {
    requireManage();
    var items = packets.map(parseSubmission);
    var check = mergeSubmissions(items, false);
    normalizeState(check.state);
    var s = read();
    var conflicts = items.some(function (item, i) {
      return s.recruits.some(function (r) { return r.ein === item.recruit.ein; }) ||
        items.slice(0, i).some(function (x) { return x.recruit.ein === item.recruit.ein; });
    });
    if (!conflicts) { saveSubmissionMerge(check); return; }
    clearModal();
    pendingImport = { kind: "submissions", data: items };
    openModal("Import Recruit Submissions", "<p>Selected <strong>" + items.length + "</strong> submission" + (items.length === 1 ? "" : "s") + ". Some EINs or submission packets already exist in the roster.</p>" +
      "<p>Updating replaces personal details from the submission while keeping existing course progress, practical results, and instructor notes. Previously imported identical packets are skipped.</p>" +
      '<div class="sr-dialog-actions">' + btn("close", "Cancel", null, "secondary") + btn("submissions-skip", "Keep Existing Records", null, "secondary") + btn("submissions-update", "Update Existing with Submissions", null, "") + "</div>");
  }
  function saveSubmissionMerge(result) {
    save(result.state); clearModal();
    message = "Recruit submissions imported: " + result.added + " added, " + result.updated + " updated, " + result.skipped + " skipped.";
    messageBad = false; render();
  }


  function loadExamples() {
    requireManage();
    var s = read();
    if (s.recruits.some(function (r) { return r.example; })) return;
    var names = ["Alex Morgan", "Jordan Ellis", "Taylor Brooks", "Casey Rivera"];
    var cars = [
      { year: "2019", make: "Toyota", model: "Corolla", color: "Silver" },
      { year: "2021", make: "Honda", model: "Civic", color: "Blue" },
      { year: "2018", make: "Ford", model: "Escape", color: "White" },
      { year: "2020", make: "Hyundai", model: "Elantra", color: "Gray" }
    ];
    var progress = [24, 18, 28, 12];
    names.forEach(function (name, i) {
      var r = blank(), ein = 900001 + i;
      while (s.recruits.some(function (x) { return x.ein === String(ein); })) ein++;
      r.id = uid("example"); r.example = true; r.name = "Example — " + name;
      r.platoon = s.platoons[i % s.platoons.length].id;
      r.group = s.groups[i % s.groups.length].id;
      r.dob = "199" + (i + 5) + "-0" + (i + 3) + "-15";
      r.ein = String(ein); r.badge = i === 0 ? "EX-101" : "";
      r.phone = "202-555-01" + (10 + i);
      r.address = (100 + i) + " Example Lane, Sampletown, VA";
      r.email = "example" + (i + 1) + "@example.com";
      r.car = Object.assign({}, cars[i], { plate: "EX-200" + i });
      r.resumeSummary = "Fictional example: prior public service, customer support, and community volunteer experience.";
      var resumeText = "FICTIONAL EXAMPLE RESUME\n\n" + r.name + "\n\nPrior experience in public service and community volunteering.\n";
      r.resume = normalizeResume({ name: "example-resume-" + (i + 1) + ".txt", data: "data:text/plain;base64," + btoa(Array.from(new TextEncoder().encode(resumeText), function (b) { return String.fromCharCode(b); }).join("")) });
      r.coursesCompleted = progress[i];
      r.exams = [
        { id: uid("exam"), title: "Written Exam 1", score: [88, 76, 94, 82][i], date: today() },
        { id: uid("exam"), title: "Written Exam 2", score: [92, 80, 90, 85][i], date: today() }
      ];
      PRACTICALS.forEach(function (p, j) {
        r.practicals[p[0]] = j < 2 + (i % 2) ? "Passed" : j < 4 ? "In Progress" : "Not Started";
      });
      if (i === 1) r.practicals.control = "Remediation";
      note(r, "Fictional example entry loaded for preview.");
      s.recruits.push(normalizeRecruit(r, s));
    });
    save(s); message = "Four fictional example recruits loaded."; messageBad = false; render();
  }
  function resumeBlob(r) {
    return new Blob([base64Bytes(r.resume.data)], { type: r.resume.type });
  }
  function viewResume(id) {
    var s = read(), r = find(s, id);
    if (!r || !r.resume) throw new Error("Resume not found.");
    var content = "";
    if (r.resume.type === "text/plain") {
      content = '<pre class="sr-resume-text">' + esc(new TextDecoder().decode(base64Bytes(r.resume.data))) + "</pre>";
    } else if (r.resume.type === "application/pdf") {
      var url = URL.createObjectURL(resumeBlob(r));
      content = '<iframe class="sr-pdf" title="Resume PDF" src="' + esc(url) + '"></iframe><p class="sr-help">If the PDF does not appear on this device, use Download Resume.</p>';
      clearModal();
      openModal(r.resume.name, content + '<div class="sr-dialog-actions">' + btn("profile", "Back to Profile", id) + btn("resume-download", "Download Resume", id, "") + "</div>", true);
      blobUrls.push(url);
      return;
    } else {
      content = '<p>Word documents cannot be previewed directly in this browser. Download the resume to open it in a document app.</p>' +
        (r.resumeSummary ? '<section class="sr-section"><h3>Resume summary</h3><p class="sr-pre">' + esc(r.resumeSummary) + "</p></section>" : "");
    }
    clearModal();
    openModal(r.resume.name, content + '<div class="sr-dialog-actions">' + btn("profile", "Back to Profile", id) + btn("resume-download", "Download Resume", id, "") + "</div>", true);
  }
  function refreshProfile(id) {
    var scroll = modal ? modal.querySelector(".sr-dialog").scrollTop : 0;
    render();
    profile(id);
    if (modal) modal.querySelector(".sr-dialog").scrollTop = scroll;
  }
  function report(e) {
    var t = e && e.message ? e.message : "Something went wrong. Please try again.";
    if (intakeRoot && intakeRoot.isConnected) {
      var el = intakeRoot.querySelector("#srIntakeError");
      if (el) { el.textContent = t; el.hidden = false; el.scrollIntoView({ block: "nearest" }); return; }
      var locked = intakeRoot.querySelector(".sr-locked");
      if (locked) {
        var existing = locked.querySelector(".sr-intake-setup-error");
        if (!existing) { existing = document.createElement("p"); existing.className = "sr-alert sr-intake-setup-error"; existing.setAttribute("role", "alert"); locked.appendChild(existing); }
        existing.textContent = t; return;
      }
    }
    if (root && loggedIn()) {
      notify(t, true);
      if (!modal && !root.querySelector("#srMessage")) window.alert(t);
    }
  }
  var writeActions = ["import-csv", "csv-add", "csv-update", "add", "edit", "delete", "import", "load-example", "clear-example", "groups", "group-add", "group-up", "group-down", "group-remove", "group-restore", "group-count",
    "import-merge", "import-replace", "intake-toggle", "intake-reset", "intake-share", "allow-resubmit", "remote-resubmit", "import-submissions", "submissions-skip", "submissions-update", "copy-link", "download-setup"];

  async function action(el) {
    var a = el.getAttribute("data-sr"), id = el.getAttribute("data-sr-id"), kind = el.getAttribute("data-kind");
    if (intakeRoot && intakeRoot.contains(el)) {
      if (a === "download-submission" && intakeReceipt) {
        download("fccja-recruit-submission-" + today() + ".json", JSON.stringify(intakeReceipt, null, 2), "application/json");
      } else if (a === "remove-photo" && draft) {
        draft.photo = ""; updateUploads(intakeRoot);
      } else if (a === "remove-resume" && draft) {
        draft.resume = null; updateUploads(intakeRoot);
      } else if (a === "load-setup") {
        intakeRoot.querySelector("#srSetupFile").click();
      }
      return;
    }
    if (!root || !loggedIn()) { if (root || modal) clear(); return; }
    if (writeActions.indexOf(a) >= 0) requireManage();
    var s, r;
    switch (a) {
      case "close": closeModal(); break;
      case "view": ui.view = id; if (id !== "groups") ui.group = ""; message = ""; render(); restoreFilterFocus(a, id); break;
      case "group": ui.group = id; ui.view = "groups"; render(); restoreFilterFocus(a, id); break;
      case "reset-filter": ui = { view: "all", group: "", q: "" }; render(); break;
      case "add": editRecruit(""); break;
      case "edit": editRecruit(id); break;
      case "profile": profile(id); break;
      case "delete":
        s = read(); r = find(s, id);
        if (r && window.confirm("Delete " + r.name + " and all of this recruit’s profile, resume, and progress data from this device? This cannot be undone.")) {
          s.recruits = s.recruits.filter(function (x) { return x.id !== id; });
          save(s); clearModal(); message = "Recruit deleted."; messageBad = false; render();
        }
        break;
      case "export-json": backup(); break;
      case "export-csv": exportCsv(); break;
      case "import-csv": root.querySelector("#srCsvImportFile").click(); break;
      case "csv-add": applyCsv(false); break;
      case "csv-update": applyCsv(true); break;
      case "print": printRoster(); break;
      case "import": root.querySelector("#srImportFile").click(); break;
      case "import-submissions": root.querySelector("#srSubmissionFiles").click(); break;
      case "import-merge": applyBackup(false); break;
      case "import-replace": applyBackup(true); break;
      case "submissions-skip":
      case "submissions-update":
        if (pendingImport && pendingImport.kind === "submissions") saveSubmissionMerge(mergeSubmissions(pendingImport.data, a === "submissions-update"));
        break;
      case "load-example": loadExamples(); break;
      case "clear-example":
        s = read(); s.recruits = s.recruits.filter(function (x) { return !x.example; });
        save(s); message = "Fictional example data cleared. Other recruit records were kept."; messageBad = false; render(); break;
      case "groups": editGroups(); break;
      case "group-add":
        collectGroups();
        var added = addGroup(kind); renderGroups();
        var rows = modal.querySelectorAll('[data-group-name="' + kind + '"]');
        Array.prototype.forEach.call(rows, function (x) { if (x.getAttribute("data-sr-id") === added.id) x.focus(); });
        break;
      case "group-up":
      case "group-down":
      case "group-remove":
      case "group-restore":
        collectGroups();
        var list = groupDraft[kind], index = -1;
        list.forEach(function (g, i) { if (g.id === id) index = i; });
        if (a === "group-remove") {
          if (list.length <= 1) throw new Error("Keep at least one " + (kind === "platoons" ? "platoon." : "breakout group."));
          if (index >= 0) list.splice(index, 1);
        } else if (a === "group-restore") {
          var original = groupDraft.original[kind].filter(function (g) { return g.id === id; })[0];
          if (original && index < 0) {
            var at = Math.min(groupDraft.original[kind].indexOf(original), list.length);
            list.splice(at, 0, clone(original));
          }
        } else {
          var target = index + (a === "group-up" ? -1 : 1);
          if (index >= 0 && target >= 0 && target < list.length) { var temp = list[index]; list[index] = list[target]; list[target] = temp; }
        }
        renderGroups(); break;
      case "group-count":
        collectGroups();
        var desired = Number(modal.querySelector("#srGroupCount").value);
        if (!Number.isInteger(desired) || desired < 1 || desired > 50) throw new Error("Enter a whole number of breakout groups from 1 to 50.");
        if (desired < groupDraft.groups.length) groupDraft.groups = groupDraft.groups.slice(0, desired);
        while (groupDraft.groups.length < desired) groupDraft.groups.push({ id: uid("group"), name: uniqueGroupName(groupDraft.groups, false) });
        renderGroups(); break;
      case "remove-photo": if (draft) { draft.photo = ""; updateUploads(modal); } break;
      case "remove-resume": if (draft) { draft.resume = null; updateUploads(modal); } break;
      case "add-exam":
        collectExams(); draft.exams.push({ id: uid("exam"), title: "Written Exam " + (draft.exams.length + 1), date: today(), score: "" });
        modal.querySelector("#srExamRows").innerHTML = examRows(); break;
      case "remove-exam":
        collectExams(); draft.exams.splice(Number(id), 1);
        modal.querySelector("#srExamRows").innerHTML = examRows(); break;
      case "resume-view": viewResume(id); break;
      case "resume-download":
        s = read(); r = find(s, id);
        if (r && r.resume) download(r.resume.name, resumeBlob(r));
        break;
      case "intake-toggle":
        s = read(); s.intake.open = !s.intake.open; save(s);
        message = "Recruit intake is now " + (s.intake.open ? "open." : "closed."); messageBad = false; render(); break;
      case "intake-reset":
        if (window.confirm("Reset this device's intake submission so a recruit can submit a new, blank form? Existing roster records will be kept.")) {
          setDevice({ locked: false, recruitId: "", appliedTokens: device().appliedTokens || [] });
          s = read(); message = "Device intake access reset." + (s.intake.open ? "" : " Open the Recruit Intake Window to allow submissions."); messageBad = false; render();
        }
        break;
      case "allow-resubmit":
        s = read(); r = find(s, id);
        if (!r) throw new Error("Recruit record not found.");
        setDevice({ locked: false, recruitId: r.id, appliedTokens: device().appliedTokens || [] });
        note(r, "Allowed recruit to resubmit personal information.");
        save(s); refreshProfile(id);
        notify("Re-submission allowed on this device for " + r.name + "." + (s.intake.open ? "" : " Open the Recruit Intake Window before the recruit submits."), false);
        showModalInfo("Re-submission allowed on this device." + (s.intake.open ? "" : " Open the Recruit Intake Window before the recruit submits."));
        break;
      case "intake-share": shareIntake(""); break;
      case "remote-resubmit": shareIntake(id); break;
      case "copy-link":
        var link = modal.querySelector("#srShareLink");
        link.focus(); link.select();
        try {
          if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(link.value);
          else if (!document.execCommand("copy")) throw new Error("copy");
          if (modal) showModalInfo("Intake link copied.");
        } catch (e) { if (modal) showModalInfo("Select the link and copy it manually."); }
        break;
      case "download-setup":
        if (pendingImport && pendingImport.kind === "setup") download("fccja-intake-settings.json", JSON.stringify(pendingImport.data, null, 2), "application/json");
        break;
    }
  }
  function showModalInfo(t) {
    if (!modal) return;
    var body = modal.querySelector(".sr-dialog-body"), el = body.querySelector(".sr-modal-info");
    if (!el) {
      el = document.createElement("div"); el.className = "sr-notice sr-modal-info"; el.setAttribute("role", "status");
      body.insertBefore(el, body.firstChild);
    }
    el.textContent = t;
    modal.querySelector(".sr-dialog").scrollTop = 0;
  }
  function restoreFilterFocus(a, id) {
    if (!root) return;
    Array.prototype.forEach.call(root.querySelectorAll("[data-sr]"), function (el) {
      if (el.getAttribute("data-sr") === a && el.getAttribute("data-sr-id") === id) el.focus({ preventScroll: true });
    });
  }
  function owns(el) {
    return el && ((root && root.contains(el)) || (modal && modal.contains(el)) || (intakeRoot && intakeRoot.contains(el)));
  }
  document.addEventListener("click", function (e) {
    var el = e.target.closest ? e.target.closest("[data-sr]") : null;
    if (!el || !owns(el)) return;
    e.preventDefault();
    Promise.resolve().then(function () { return action(el); }).catch(report);
  });

  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f || ["srRecruitForm", "srGroupsForm", "srNoteForm", "srIntakeForm"].indexOf(f.id) < 0) return;
    e.preventDefault(); e.stopImmediatePropagation();
    try {
      if (f.id === "srIntakeForm") { submitIntake(f); return; }
      requireManage();
      if (f.id === "srRecruitForm") saveRecruitForm(f);
      else if (f.id === "srGroupsForm") saveGroups();
      else {
        var s = read(), id = f.getAttribute("data-id"), r = find(s, id), t = formValue(f, "note");
        if (!r) throw new Error("Recruit record not found.");
        if (!t) throw new Error("Enter a note before saving.");
        note(r, t); r.updatedAt = new Date().toISOString(); save(s); refreshProfile(id);
      }
    } catch (err) { report(err); }
  }, true);

  document.addEventListener("input", function (e) {
    var el = e.target;
    if (!owns(el)) return;
    if (el.id === "srSearch" && root && loggedIn()) {
      try { ui.q = el.value; root.querySelector("#srResults").innerHTML = resultsHtml(read()); } catch (err) { report(err); }
    } else if (el.name === "coursesCompleted" && modal) {
      var n = Number(el.value);
      if (el.value !== "" && n >= 0 && n <= 35) modal.querySelector("#srPercent").value = String(Math.round(n / 35 * 100));
    } else if (el.id === "srPercent" && modal) {
      var p = Number(el.value);
      if (el.value !== "" && p >= 0 && p <= 100) modal.querySelector('[name="coursesCompleted"]').value = String(Math.round(p / 100 * 35));
    }
  });

  document.addEventListener("change", async function (e) {
    var el = e.target;
    if (!owns(el)) return;
    try {
      var intake = !!(intakeRoot && intakeRoot.contains(el));
      if (intake && el.id === "srSetupFile") {
        var setupFile = el.files && el.files[0];
        if (!setupFile) return;
        if (setupFile.size > 100000) throw new Error("Invalid intake settings file.");
        var gen0 = generation, setupText = await readText(setupFile);
        if (gen0 !== generation) return;
        var setup;
        try { setup = JSON.parse(setupText); } catch (err) { throw new Error("The selected file is not valid JSON."); }
        applySetup(setup); renderIntake(); return;
      }
      if (el.id === "srPhoto" || el.id === "srCamera" || el.id === "srResume") {
        if (intake ? !intakeAvailable() : !canManage()) throw new Error("You do not have permission to upload files.");
        var file = el.files && el.files[0];
        if (!file || !draft) return;
        var target = draft, gen = generation, scope = intake ? intakeRoot : modal;
        pendingUploads++;
        try {
          if (el.id === "srResume") {
            var resume = await readResume(file);
            if (gen === generation && draft === target) target.resume = resume;
          } else {
            var photo = await compressPhoto(file);
            if (gen === generation && draft === target) target.photo = photo;
          }
          if (gen === generation && draft === target) {
            updateUploads(scope);
            var errEl = scope.querySelector(intake ? "#srIntakeError" : "#srModalError");
            if (errEl) { errEl.hidden = true; errEl.textContent = ""; }
          }
        } finally {
          pendingUploads = Math.max(0, pendingUploads - 1);
          el.value = "";
        }
        return;
      }
      if (!loggedIn()) return;
      if (el.id === "srGroupFilter") { ui.group = el.value; render(); return; }
      if (el.id === "srCsvImportFile") {
        requireManage();
        var csvFile = el.files && el.files[0];
        el.value = "";
        if (csvFile) await importCsvFile(csvFile);
        return;
      }
      if (el.id === "srImportFile" || el.id === "srSubmissionFiles") {
        requireManage();
        var files = Array.prototype.slice.call(el.files || []);
        el.value = "";
        if (!files.length) return;
        if (el.id === "srImportFile") await importBackupFile(files[0]);
        else await importSubmissionFiles(files);
        return;
      }
      if (el.hasAttribute("data-sr-practical")) {
        requireManage();
        var s = read(), id = el.getAttribute("data-sr-id"), r = find(s, id), key = el.getAttribute("data-sr-practical");
        if (!r) throw new Error("Recruit record not found.");
        var p = PRACTICALS.filter(function (x) { return x[0] === key; })[0];
        if (!p || STATUSES.indexOf(el.value) < 0) throw new Error("Invalid practical status.");
        note(r, p[1] + ": " + r.practicals[key] + " → " + el.value + ".");
        r.practicals[key] = el.value; r.updatedAt = new Date().toISOString();
        save(s); refreshProfile(id);
      }
    } catch (err) { report(err); }
  });

  document.addEventListener("keydown", function (e) {
    if (intakeRoot && owns(e.target) || modal && owns(e.target)) {
      // Allow adding a group with Enter without submitting the whole editor.
      if (e.key === "Enter" && e.target.id && e.target.id.indexOf("srNew-") === 0) {
        e.preventDefault();
        var kind = e.target.id.slice(6);
        var b = modal && modal.querySelector('[data-sr="group-add"][data-kind="' + kind + '"]');
        if (b) b.click();
        return;
      }
    }
    if (!modal) return;
    if (e.key === "Escape") { e.preventDefault(); closeModal(); return; }
    if (e.key === "Tab") {
      var nodes = Array.prototype.filter.call(modal.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], iframe, [tabindex="0"]'), function (n) {
        return !n.hidden && n.getClientRects().length > 0;
      });
      if (!nodes.length) { e.preventDefault(); return; }
      var first = nodes[0], last = nodes[nodes.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === modal.querySelector(".sr-dialog"))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || document.activeElement === modal.querySelector(".sr-dialog"))) { e.preventDefault(); first.focus(); }
    }
  });

  function mount(adminCheck) {
    leaveIntake();
    document.querySelectorAll("#srRoster").forEach(function (el) { el.remove(); });
    root = null;
    isAdmin = typeof adminCheck === "function" ? adminCheck : function () { return false; };
    if (!loggedIn()) { clear(); return; }
    var placeholder = document.getElementById("srMount");
    if (!placeholder) { clear(); return; }
    root = document.createElement("section");
    root.id = "srRoster"; root.className = "sr-roster"; root.setAttribute("aria-label", "Session Recruits");
    placeholder.replaceWith(root);
    render();
  }
  function leave() {
    if (root || modal || document.getElementById("srRoster") || document.getElementById("srPrint")) clear();
    leaveIntake();
  }
  function afterRender(r) {
    if (r && r.name !== "recruit-intake") leaveIntake();
    if (root && (!r || r.name !== "commander")) clear();
    decorateRecruitNav();
  }
  window.addEventListener("storage", function (e) {
    if ([KEY, DEVICE_KEY, null].indexOf(e.key) < 0) return;
    decorateRecruitNav();
    if (root && loggedIn() && !modal) render();
    if (intakeRoot && intakeRoot.isConnected) {
      var d = device();
      if (d.locked || !intakeAvailable()) {
        if (!intakeReceipt || !d.locked) renderIntake();
      } else if (!intakeRoot.querySelector("#srIntakeForm")) renderIntake();
    }
  });
  window.addEventListener("hashchange", function () {
    var h = location.hash || "";
    if (root && !/^#\/?commander\/recruits(?:[/?]|$)/.test(h)) clear();
    if (intakeRoot && !/^#\/?recruit-intake(?:[/?]|$)/.test(h)) leaveIntake();
  });

  window.SessionRecruits = {
    mount: mount, clear: clear, leave: leave, syncAccess: syncAccess,
    renderIntake: renderIntake, afterRender: afterRender
  };
})();
