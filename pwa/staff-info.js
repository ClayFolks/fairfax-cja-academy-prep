/* Fairfax County Criminal Justice Academy Prep — Admin Staff Info records.
   Personal, credential, badge/EIN, emergency contact, and vehicle records for academy staff.
   Stored locally on this device only (localStorage). Nothing here is committed to the public repository. */
(function () {
  "use strict";

  var KEY = "fccja-staff-info.v1";
  var FORMAT = "fccja-staff-info";
  var ROUTE = "staff-info";
  var DIR_STORE = "va-academy-prep.release.v1";
  var AGENCIES = ["FCPD", "FCSO", "County", "Civilian"];
  var FIELDS = [
    ["fullName", "Full Name"], ["rank", "Rank / Title"], ["agency", "Agency"], ["role", "Role / Assignment"],
    ["dob", "Date of Birth"], ["phone", "Phone"], ["email", "Email"], ["address", "Home Address"],
    ["emergencyName", "Emergency Contact Name"], ["emergencyPhone", "Emergency Contact Phone"],
    ["ein", "EIN"], ["badge", "Badge Number"], ["callSign", "Radio / Call Sign"], ["certifications", "Certifications & Instructor Specialties"],
    ["vehicleYear", "Vehicle Year"], ["vehicleMake", "Vehicle Make"], ["vehicleModel", "Vehicle Model"], ["vehicleColor", "Vehicle Color"],
    ["plate", "License Plate"], ["permit", "Parking Permit / Decal #"], ["cruiser", "Assigned Cruiser / Take-Home Unit #"],
    ["locker", "Locker / Office #"], ["gear", "Issued Equipment"], ["notes", "Admin Notes"]
  ];
  var TEXT_FIELDS = FIELDS.map(function (f) { return f[0]; });

  var ui = { q: "", agency: "", role: "", editing: "", adding: false, message: "", messageKind: "ok", pendingPhoto: null, photoDirty: false, draft: null };
  var root = null;
  var scheduled = false;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function uid() { return "si-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8); }
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function clean(v, max) { return String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max || 300); }

  function routeParts() {
    var h = (location.hash || "").replace(/^#\/?/, "");
    var parts = h.split("?")[0].split("/").filter(Boolean);
    return { name: parts[0] || "home", a: parts[1] || "" };
  }
  function onPage() { var r = routeParts(); return r.name === "commander" && r.a === ROUTE; }
  function loggedIn() { try { return sessionStorage.getItem("fccja-role") === "commander"; } catch (e) { return false; } }

  /* Identity. An individual instructor PIN session (Stage 20) is locked to one staff member.
     A Full Admin session that uses Acting as to preview a staff member is treated the same way,
     so private staff records are never shown while the console is operating as that person. */
  function pinStaffId() { try { return sessionStorage.getItem("fccja-pin-staff") || ""; } catch (e) { return ""; } }
  function actingId() { try { return sessionStorage.getItem("fccja-acting-as") || ""; } catch (e) { return ""; } }
  function directory() {
    var C = window.AcademyCore;
    var list = null;
    try {
      if (window.StaffAccess && typeof window.StaffAccess.directory === "function") list = window.StaffAccess.directory();
    } catch (e) { list = null; }
    if (!Array.isArray(list)) {
      try {
        var raw = localStorage.getItem(DIR_STORE);
        var st = raw ? JSON.parse(raw) : null;
        var v4 = st && st.academy && st.academy.v4;
        if (v4 && Array.isArray(v4.directory)) list = v4.directory;
      } catch (e) { list = null; }
    }
    if (!Array.isArray(list) && C && typeof C.defaultDirectory === "function") list = C.defaultDirectory();
    return (list || []).filter(function (d) { return d && d.id && d.name; });
  }
  function staffById(id) { return directory().filter(function (d) { return d.id === id; })[0] || null; }
  function access() {
    if (!loggedIn()) return { mode: "locked" };
    var pin = pinStaffId();
    if (pin) return { mode: "own", staffId: pin, via: "pin" };
    var act = actingId();
    if (act && act !== "full" && act !== "__full__") {
      var SA = window.StaffAccess;
      var full = false;
      try {
        if (SA && typeof SA.actingStaffId === "function" && SA.actingStaffId() && window.AcademyCore && typeof window.AcademyCore.isFullTabAccess === "function") {
          var s = staffById(SA.actingStaffId());
          full = !!(s && window.AcademyCore.isFullTabAccess(s.tabAccess || []));
        }
      } catch (e) { full = false; }
      if (!full) return { mode: "own", staffId: act, via: "acting" };
    }
    return { mode: "full" };
  }

  /* ---------------- Storage ---------------- */
  function blankRecord() {
    var r = { id: uid(), directoryId: "", photo: "", custom: false, updatedAt: "" };
    TEXT_FIELDS.forEach(function (k) { r[k] = ""; });
    return r;
  }
  function normPhoto(p) {
    if (typeof p !== "string" || !p) return "";
    if (p.length > 400000) return "";
    return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(p) ? p : "";
  }
  function normRecord(x) {
    if (!x || typeof x !== "object") return null;
    var r = blankRecord();
    r.id = clean(x.id, 80) || uid();
    r.directoryId = clean(x.directoryId, 80);
    r.custom = !!x.custom || !r.directoryId;
    r.photo = normPhoto(x.photo);
    r.updatedAt = clean(x.updatedAt, 40);
    TEXT_FIELDS.forEach(function (k) { r[k] = clean(x[k], k === "notes" || k === "certifications" || k === "address" || k === "gear" ? 1200 : 200); });
    if (r.ein) r.ein = r.ein.replace(/\D/g, "").slice(0, 6);
    if (!r.fullName) return null;
    return r;
  }
  function readStore() {
    var out = { version: 1, records: [], removed: [] };
    try {
      var raw = localStorage.getItem(KEY);
      var v = raw ? JSON.parse(raw) : null;
      if (v && Array.isArray(v.records)) {
        var seen = {};
        v.records.forEach(function (x) { var r = normRecord(x); if (r && !seen[r.id]) { seen[r.id] = 1; out.records.push(r); } });
      }
      if (v && Array.isArray(v.removed)) out.removed = v.removed.map(function (x) { return clean(x, 80); }).filter(Boolean);
    } catch (e) { /* unreadable local data: start from directory links */ }
    return out;
  }
  function writeStore(s) {
    localStorage.setItem(KEY, JSON.stringify({ format: FORMAT, version: 1, records: s.records, removed: s.removed }));
  }

  function agencyFromDivision(div) {
    var d = String(div || "");
    if (/civilian/i.test(d)) return "Civilian";
    if (/sheriff|fcso/i.test(d)) return "FCSO";
    if (/\bfcpd\b|fairfax county police/i.test(d)) return "FCPD";
    if (/^county$|fairfax county$/i.test(d.trim())) return "County";
    return clean(d, 80);
  }
  function rankFromName(name) {
    var m = String(name || "").match(/^(Deputy Chief|Chief|Major|Captain|Capt\.|1st Lt\.|2nd Lt\.|Lt\.|Lieutenant|Sgt\.|Sergeant|MPO|SPO|MDS|Ms\.|Mr\.|Mrs\.)\s+/i);
    return m ? m[1] : "";
  }


  function hostDirectory() {
    try {
      if (window.AcademyHost && typeof window.AcademyHost.state === "function") {
        var st = window.AcademyHost.state();
        if (!st.academy || typeof st.academy !== "object") st.academy = {};
        if (!st.academy.v4 || typeof st.academy.v4 !== "object") st.academy.v4 = {};
        if (!Array.isArray(st.academy.v4.directory)) st.academy.v4.directory = [];
        return { list: st.academy.v4.directory, save: function () { if (window.AcademyHost.save) window.AcademyHost.save(); } };
      }
    } catch (e) {}
    return null;
  }

  /* Full Admin additions on Staff Info also join the Staff Directory, so instructor PIN
     and Forgot-PIN phone recovery are provisioned for them. Personal phone, email,
     EIN, badge, and vehicle details are not copied onto the recruit-visible directory. */
  function ensureDirectoryLink(record) {
    if (!record || record.directoryId) return false;
    var name = clean(record.fullName, 120);
    if (!name) return false;
    var host = hostDirectory();
    var list;
    var stored = null;
    if (host) list = host.list;
    else {
      try { stored = JSON.parse(localStorage.getItem(DIR_STORE) || "null"); } catch (e) { stored = null; }
      if (!stored || typeof stored !== "object") stored = {};
      if (!stored.academy || typeof stored.academy !== "object") stored.academy = {};
      if (!stored.academy.v4 || typeof stored.academy.v4 !== "object") stored.academy.v4 = {};
      if (!Array.isArray(stored.academy.v4.directory)) stored.academy.v4.directory = directory().map(function (d) { return d; });
      list = stored.academy.v4.directory;
    }
    var existing = list.filter(function (d) { return d && d.name && String(d.name).toLowerCase() === name.toLowerCase(); })[0];
    if (existing && existing.id) {
      record.directoryId = existing.id;
      record.custom = false;
      return true;
    }
    var id = "dir-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
    list.push({
      id: id,
      name: name,
      rank: clean(record.role || record.rank, 120),
      division: clean(record.agency, 120),
      phone: "",
      email: "",
      office: "",
      notes: "",
      custom: {},
      example: false,
      tabAccess: [],
      tabAccessVersion: 4
    });
    record.directoryId = id;
    record.custom = false;
    try {
      if (host) host.save();
      else localStorage.setItem(DIR_STORE, JSON.stringify(stored));
    } catch (e) { return false; }
    try { if (window.StaffAccess && typeof window.StaffAccess.ensureStaffPins === "function") window.StaffAccess.ensureStaffPins(); } catch (e) {}
    return true;
  }

  function linkCustomProfiles(s) {
    if (access().mode !== "full") return s;
    var changed = false;
    s.records.forEach(function (r) {
      if (!r.directoryId && ensureDirectoryLink(r)) changed = true;
    });
    if (changed) { try { writeStore(s); } catch (e) {} }
    return s;
  }

  /* Link directory staff to staff-info rows. Sensitive fields stay blank until entered on this device. */
  function synced() {
    var s = readStore();
    var changed = false;
    directory().forEach(function (d) {
      if (s.removed.indexOf(d.id) >= 0) return;
      var hit = s.records.filter(function (r) { return r.directoryId === d.id; })[0];
      if (hit) return;
      var byName = s.records.filter(function (r) { return !r.directoryId && r.fullName.toLowerCase() === String(d.name).toLowerCase(); })[0];
      if (byName) { byName.directoryId = d.id; byName.custom = false; changed = true; return; }
      var r = blankRecord();
      r.directoryId = d.id;
      r.custom = false;
      r.fullName = clean(d.name, 200);
      r.rank = rankFromName(d.name);
      r.role = clean(d.rank, 200);
      r.agency = agencyFromDivision(d.division);
      s.records.push(r);
      changed = true;
    });
    if (changed) { try { writeStore(s); } catch (e) { /* storage full or unavailable */ } }
    return linkCustomProfiles(s);
  }

  function ownRecord(s, staffId) {
    var hit = s.records.filter(function (r) { return r.directoryId === staffId; })[0];
    if (hit) return hit;
    var d = staffById(staffId);
    if (!d) return null;
    var r = blankRecord();
    r.directoryId = d.id;
    r.custom = false;
    r.fullName = clean(d.name, 200);
    r.rank = rankFromName(d.name);
    r.role = clean(d.rank, 200);
    r.agency = agencyFromDivision(d.division);
    s.records.push(r);
    s.removed = s.removed.filter(function (x) { return x !== d.id; });
    try { writeStore(s); } catch (e) {}
    return r;
  }

  /* ---------------- Rendering ---------------- */
  function agencyOptions(records) {
    var out = AGENCIES.slice();
    records.forEach(function (r) { if (r.agency && out.indexOf(r.agency) < 0) out.push(r.agency); });
    return out;
  }
  function distinct(records, key) {
    var out = [];
    records.forEach(function (r) { if (r[key] && out.indexOf(r[key]) < 0) out.push(r[key]); });
    return out.sort(function (a, b) { return a.localeCompare(b); });
  }
  function matches(r) {
    if (ui.agency && r.agency !== ui.agency) return false;
    if (ui.role && r.role !== ui.role) return false;
    var q = ui.q.trim().toLowerCase();
    if (!q) return true;
    var hay = TEXT_FIELDS.map(function (k) { return r[k]; }).join(" ").toLowerCase();
    return q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
  }
  function sortRecords(list) {
    return list.slice().sort(function (a, b) { return a.fullName.localeCompare(b.fullName); });
  }
  function avatar(r, cls) {
    if (r.photo) return '<img class="si-avatar ' + cls + '" src="' + r.photo + '" alt="Photo of ' + esc(r.fullName) + '">';
    var initials = String(r.fullName || "?").replace(/^(Deputy Chief|2nd Lt\.|Sgt\.|MPO|SPO|MDS|Ms\.)\s+/i, "").split(/\s+/).map(function (w) { return w.charAt(0); }).filter(function (c) { return /[A-Za-z]/.test(c); }).slice(0, 2).join("").toUpperCase() || "?";
    return '<span class="si-avatar si-initials ' + cls + '" aria-hidden="true">' + esc(initials) + "</span>";
  }
  function val(label, v) { return '<div class="si-kv"><dt>' + esc(label) + "</dt><dd>" + (v ? esc(v) : '<span class="si-empty">Not entered</span>') + "</dd></div>"; }
  function vehicleLine(r) {
    return [r.vehicleYear, r.vehicleMake, r.vehicleModel, r.vehicleColor].filter(Boolean).join(" ");
  }

  function cardHtml(r, full) {
    return '<article class="si-card" data-si-id="' + esc(r.id) + '">' +
      '<div class="si-card-head">' + avatar(r, "") +
        '<div class="si-card-title"><h3>' + esc(r.fullName) + "</h3>" +
        '<div class="si-sub">' + esc([r.rank, r.role].filter(Boolean).join(" · ")) + "</div>" +
        (r.agency ? '<span class="si-chip">' + esc(r.agency) + "</span>" : "") +
        (r.custom ? '<span class="si-chip si-chip-custom">Added profile</span>' : "") + "</div></div>" +
      '<div class="si-sections">' +
        '<section><h4>Personal Info</h4><dl>' + val("Phone", r.phone) + val("Email", r.email) + val("Date of Birth", r.dob) + val("Home Address", r.address) + val("Emergency Contact", [r.emergencyName, r.emergencyPhone].filter(Boolean).join(" · ")) + "</dl></section>" +
        '<section><h4>Credentials &amp; ID</h4><dl>' + val("EIN", r.ein) + val("Badge Number", r.badge) + val("Radio / Call Sign", r.callSign) + val("Certifications & Specialties", r.certifications) + "</dl></section>" +
        '<section><h4>Vehicle Info</h4><dl>' + val("Vehicle", vehicleLine(r)) + val("License Plate", r.plate) + val("Parking Permit / Decal #", r.permit) + val("Cruiser / Take-Home Unit #", r.cruiser) + "</dl></section>" +
        '<section><h4>Notes / Issued Gear</h4><dl>' + val("Locker / Office #", r.locker) + val("Issued Equipment", r.gear) + val("Admin Notes", r.notes) + "</dl></section>" +
      "</div>" +
      '<div class="btn-row si-card-actions"><button type="button" class="btn small" data-si="edit" data-id="' + esc(r.id) + '">Edit</button>' +
      (full ? '<button type="button" class="btn small danger" data-si="delete" data-id="' + esc(r.id) + '">Delete</button>' : "") + "</div>" +
    "</article>";
  }

  function field(name, label, value, opts) {
    opts = opts || {};
    var attrs = ' name="' + name + '" maxlength="' + (opts.max || 200) + '"' + (opts.extra || "");
    var input;
    if (opts.area) input = "<textarea" + attrs + ' rows="3">' + esc(value) + "</textarea>";
    else input = '<input type="' + (opts.type || "text") + '"' + attrs + ' value="' + esc(value) + '"' + (opts.placeholder ? ' placeholder="' + esc(opts.placeholder) + '"' : "") + ">";
    return '<label class="field' + (opts.full ? " full" : "") + '">' + esc(label) + input + (opts.hint ? '<span class="si-hint">' + esc(opts.hint) + "</span>" : "") + "</label>";
  }
  function agencySelect(value, records) {
    var opts = agencyOptions(records);
    if (value && opts.indexOf(value) < 0) opts.push(value);
    return '<label class="field">Agency<select name="agency"><option value="">Select agency</option>' + opts.map(function (a) { return '<option value="' + esc(a) + '"' + (a === value ? " selected" : "") + ">" + esc(a) + "</option>"; }).join("") + "</select></label>";
  }

  function formHtml(r, isNew, records, full) {
    var photo = ui.photoDirty ? ui.pendingPhoto : r.photo;
    var shown = Object.assign({}, r, ui.draft || {});
    return '<form class="si-form section-card" id="staffInfoForm" data-id="' + esc(isNew ? "" : r.id) + '" novalidate>' +
      "<h3>" + (isNew ? "Add staff profile" : "Edit Staff Info — " + esc(r.fullName)) + "</h3>" +
      '<fieldset class="si-fieldset"><legend>Personal Info</legend>' +
        '<div class="si-photo-row"><div id="siPhotoPreview">' + avatar({ fullName: shown.fullName || "?", photo: photo }, "si-avatar-lg") + "</div>" +
        '<div class="si-photo-controls"><label class="field">Photo<input type="file" id="siPhotoInput" accept="image/*"></label>' +
        '<button type="button" class="btn small secondary" data-si="remove-photo"' + (photo ? "" : " hidden") + ">Remove photo</button>" +
        '<p class="si-hint">Saved on this device only as a small thumbnail.</p></div></div>' +
        '<div class="form-grid">' +
          field("fullName", "Full Name", shown.fullName, { extra: " required" }) +
          field("rank", "Rank / Title", shown.rank) +
          agencySelect(shown.agency, records) +
          field("role", "Role / Assignment", shown.role) +
          field("dob", "Date of Birth", shown.dob, { type: "date" }) +
          field("phone", "Phone", shown.phone, { type: "tel" }) +
          field("email", "Email", shown.email, { type: "email" }) +
          field("address", "Home Address", shown.address, { full: true, max: 300 }) +
          field("emergencyName", "Emergency Contact Name", shown.emergencyName) +
          field("emergencyPhone", "Emergency Contact Phone", shown.emergencyPhone, { type: "tel" }) +
        "</div></fieldset>" +
      '<fieldset class="si-fieldset"><legend>Credentials &amp; ID</legend><div class="form-grid">' +
        field("ein", "6-digit EIN", shown.ein, { extra: ' inputmode="numeric" pattern="\\d{6}"', max: 6, hint: "Exactly 6 digits, or leave blank." }) +
        field("badge", "Badge Number", shown.badge, { hint: "If applicable." }) +
        field("callSign", "Radio / Call Sign", shown.callSign) +
        field("certifications", "Certifications & Instructor Specialties", shown.certifications, { full: true, area: true, max: 1200, placeholder: "e.g., DCJS Instructor, LAT/ATC/CSCS, Control Tactics, Firearms, EVOC" }) +
      "</div></fieldset>" +
      '<fieldset class="si-fieldset"><legend>Vehicle Info</legend><div class="form-grid">' +
        field("vehicleYear", "Vehicle Year", shown.vehicleYear, { extra: ' inputmode="numeric"', max: 4 }) +
        field("vehicleMake", "Vehicle Make", shown.vehicleMake) +
        field("vehicleModel", "Vehicle Model", shown.vehicleModel) +
        field("vehicleColor", "Vehicle Color", shown.vehicleColor) +
        field("plate", "License Plate", shown.plate, { max: 20 }) +
        field("permit", "Parking Permit / Decal #", shown.permit) +
        field("cruiser", "Assigned Cruiser / Take-Home Unit #", shown.cruiser, { hint: "If applicable." }) +
      "</div></fieldset>" +
      '<fieldset class="si-fieldset"><legend>Notes / Issued Gear</legend><div class="form-grid">' +
        field("locker", "Locker / Office #", shown.locker) +
        field("gear", "Issued Equipment", shown.gear, { full: true, area: true, max: 1200 }) +
        (full || !isNew ? field("notes", "Admin Notes", shown.notes, { full: true, area: true, max: 1200 }) : "") +
      "</div></fieldset>" +
      '<div id="siFormError" class="si-error" role="alert"></div>' +
      '<div class="btn-row"><button type="submit" class="btn">Save Staff Info</button><button type="button" class="btn secondary" data-si="cancel">Cancel</button></div>' +
    "</form>";
  }

  function privacyBanner() {
    return '<div class="si-privacy" role="note"><span aria-hidden="true">🔒</span><div><strong>Stored locally on this device only.</strong> Staff personal, EIN, badge, emergency contact, and vehicle records stay in this browser\'s local storage. They are never uploaded and are never committed to the public GitHub repository. Use JSON or CSV export to keep a private backup.</div></div>';
  }
  function messageHtml() {
    return ui.message ? '<div class="alert ' + (ui.messageKind === "bad" ? "bad" : "ok") + '" id="siMessage" role="status">' + esc(ui.message) + "</div>" : "";
  }

  function fullHtml(s) {
    var all = sortRecords(s.records);
    var list = all.filter(matches);
    var editing = ui.editing ? all.filter(function (r) { return r.id === ui.editing; })[0] : null;
    return '<section class="si-page" id="staffInfoPage" aria-labelledby="siTitle">' +
      '<div class="si-header"><div><div class="si-eyebrow">Admin Console · Supervisors</div><h2 id="siTitle">Staff Info</h2>' +
      "<p>Personal details, badge / EIN, emergency contacts, certifications, and vehicle records for academy staff and instructors.</p></div></div>" +
      privacyBanner() + messageHtml() +
      '<div class="si-toolbar">' +
        '<label class="field si-search">Search<input type="search" id="siSearch" value="' + esc(ui.q) + '" placeholder="Name, EIN, badge, phone, plate…" autocomplete="off"></label>' +
        '<label class="field">Agency<select id="siAgency"><option value="">All agencies</option>' + agencyOptions(all).map(function (a) { return '<option value="' + esc(a) + '"' + (a === ui.agency ? " selected" : "") + ">" + esc(a) + "</option>"; }).join("") + "</select></label>" +
        '<label class="field">Role / Assignment<select id="siRole"><option value="">All roles</option>' + distinct(all, "role").map(function (a) { return '<option value="' + esc(a) + '"' + (a === ui.role ? " selected" : "") + ">" + esc(a) + "</option>"; }).join("") + "</select></label>" +
      "</div>" +
      '<div class="btn-row si-actions">' +
        '<button type="button" class="btn gold" data-si="add">+ Add Staff Profile</button>' +
        '<button type="button" class="btn secondary" data-si="print">Print Summary</button>' +
        '<button type="button" class="btn secondary" data-si="export-json">Export JSON</button>' +
        '<button type="button" class="btn secondary" data-si="export-csv">Export CSV</button>' +
        '<button type="button" class="btn secondary" data-si="import">Import JSON / CSV</button>' +
        '<input type="file" id="siImportFile" accept=".json,.csv,application/json,text/csv" hidden>' +
      "</div>" +
      (ui.adding ? formHtml(blankRecord(), true, all, true) : editing ? formHtml(editing, false, all, true) : "") +
      '<p class="muted small si-count" id="siCount">Showing ' + list.length + " of " + all.length + " staff profiles</p>" +
      '<div class="si-list" id="siList">' + (list.length ? list.map(function (r) { return cardHtml(r, true); }).join("") : '<div class="muted-box">No staff profiles match this search or filter.</div>') + "</div>" +
      printHtml(list) +
    "</section>";
  }

  function ownHtml(s, acc) {
    var r = ownRecord(s, acc.staffId);
    var who = staffById(acc.staffId);
    if (!r) {
      return '<section class="si-page" id="staffInfoPage"><h2>Staff Info</h2>' + privacyBanner() + '<div class="muted-box">Your staff profile could not be matched to the Staff Directory. Ask a supervisor to check your directory entry.</div></section>';
    }
    return '<section class="si-page si-own" id="staffInfoPage" aria-labelledby="siTitle">' +
      '<div class="si-header"><div><div class="si-eyebrow">Admin Console · My Staff Info</div><h2 id="siTitle">My Staff Info</h2>' +
      "<p>Signed in as <b>" + esc(who ? who.name : r.fullName) + "</b>. You can view and update only your own Staff Info profile. Other staff members' personal, EIN, badge, and vehicle records are visible only to Full Admin supervisors.</p></div></div>" +
      privacyBanner() + messageHtml() +
      (ui.editing === r.id ? formHtml(r, false, s.records, false) : cardHtml(r, false)) +
    "</section>";
  }

  function printHtml(list) {
    return '<div class="si-print" id="siPrint"><h1>Fairfax County Criminal Justice Academy</h1><h2>Staff Info Summary</h2><p>Printed ' + esc(today()) + " · Local device records · Handle as private staff information.</p>" +
      "<table><thead><tr><th>Name</th><th>Rank / Title</th><th>Agency</th><th>Role / Assignment</th><th>Phone</th><th>Email</th><th>EIN</th><th>Badge</th><th>Call Sign</th><th>Vehicle</th><th>Plate</th><th>Emergency Contact</th></tr></thead><tbody>" +
      list.map(function (r) { return "<tr><td>" + esc(r.fullName) + "</td><td>" + esc(r.rank) + "</td><td>" + esc(r.agency) + "</td><td>" + esc(r.role) + "</td><td>" + esc(r.phone) + "</td><td>" + esc(r.email) + "</td><td>" + esc(r.ein) + "</td><td>" + esc(r.badge) + "</td><td>" + esc(r.callSign) + "</td><td>" + esc(vehicleLine(r)) + "</td><td>" + esc(r.plate) + "</td><td>" + esc([r.emergencyName, r.emergencyPhone].filter(Boolean).join(" · ")) + "</td></tr>"; }).join("") +
      "</tbody></table></div>";
  }

  function render(keepScroll) {
    if (!root || !root.isConnected) return;
    var y = window.scrollY;
    var acc = access();
    if (acc.mode === "locked") { root.innerHTML = ""; return; }
    var s = synced();
    root.innerHTML = acc.mode === "full" ? fullHtml(s) : ownHtml(s, acc);
    if (keepScroll) window.scrollTo(0, y);
  }

  /* ---------------- Tab link ---------------- */
  function ensureTab() {
    if (!loggedIn()) {
      document.querySelectorAll('.cmd-tabs a[href="#/commander/staff-info"], a.si-tab-link').forEach(function (a) { a.remove(); });
      return;
    }
    var r = routeParts();
    if (r.name !== "commander") return;
    var tabs = document.querySelector("#main .cmd-tabs");
    if (!tabs || tabs.querySelector('a[href="#/commander/staff-info"]')) return;
    var a = document.createElement("a");
    a.setAttribute("role", "tab");
    a.href = "#/commander/staff-info";
    a.className = "si-tab-link" + (onPage() ? " active" : "");
    a.setAttribute("aria-selected", onPage() ? "true" : "false");
    a.textContent = "Staff Info";
    var anchor = tabs.querySelector('a[href="#/commander/directory"]') || tabs.querySelector('a[href="#/commander/recruits"]');
    if (anchor && anchor.getAttribute("href") === "#/commander/directory") anchor.insertAdjacentElement("afterend", a);
    else if (anchor) anchor.insertAdjacentElement("afterend", a);
    else tabs.appendChild(a);
    if (onPage()) tabs.querySelectorAll("a.active").forEach(function (x) { if (x !== a) { x.classList.remove("active"); x.setAttribute("aria-selected", "false"); } });
  }

  function ensureMount() {
    if (!onPage()) { root = null; return; }
    var main = document.getElementById("main");
    if (!main) return;
    if (!loggedIn()) { root = null; return; }
    var tabs = main.querySelector(".cmd-tabs");
    var mount = document.getElementById("staffInfoMount");
    if (!mount) {
      mount = document.createElement("div");
      mount.id = "staffInfoMount";
      if (tabs) {
        var node = tabs.nextSibling;
        while (node) { var nx = node.nextSibling; node.remove(); node = nx; }
        tabs.insertAdjacentElement("afterend", mount);
      } else main.appendChild(mount);
      ui.editing = ""; ui.adding = false; ui.draft = null; ui.photoDirty = false; ui.pendingPhoto = null;
    }
    root = mount;
    if (!mount.querySelector("#staffInfoPage")) render(true);
  }

  function sync() {
    scheduled = false;
    try { ensureTab(); ensureMount(); } catch (e) { if (window.console) console.warn("staff info", e); }
  }
  function schedule() { if (scheduled) return; scheduled = true; setTimeout(sync, 0); }

  /* ---------------- Export / import ---------------- */
  function download(name, content, type) {
    var blob = new Blob([content], { type: type || "application/octet-stream" });
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = name; a.hidden = true;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }
  function csvCell(v) {
    var s = String(v == null ? "" : v);
    if (/^[\s]*[=+\-@]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function exportJson() {
    var s = synced();
    download("fccja-staff-info-" + today() + ".json", JSON.stringify({ format: FORMAT, version: 1, exportedAt: new Date().toISOString(), records: sortRecords(s.records) }, null, 2), "application/json");
    note("Staff Info JSON backup downloaded. Keep the file private.");
  }
  function exportCsv() {
    var s = synced();
    var rows = [FIELDS.map(function (f) { return f[1]; })];
    sortRecords(s.records).forEach(function (r) { rows.push(FIELDS.map(function (f) { return r[f[0]]; })); });
    download("fccja-staff-info-" + today() + ".csv", "\uFEFF" + rows.map(function (row) { return row.map(csvCell).join(","); }).join("\r\n"), "text/csv;charset=utf-8");
    note("Staff Info CSV downloaded. Keep the file private.");
  }
  function parseCsv(text) {
    var rows = [], row = [], cell = "", i = 0, q = false;
    text = String(text || "").replace(/^\uFEFF/, "");
    while (i < text.length) {
      var c = text.charAt(i);
      if (q) {
        if (c === '"') { if (text.charAt(i + 1) === '"') { cell += '"'; i++; } else q = false; }
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text.charAt(i + 1) === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
      else cell += c;
      i++;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (x) { return String(x).trim(); }); });
  }
  function csvToRecords(text) {
    var rows = parseCsv(text);
    if (rows.length < 2) throw new Error("The CSV file has no staff rows.");
    var head = rows[0].map(function (h) { return h.trim().toLowerCase(); });
    var idx = FIELDS.map(function (f) { var i = head.indexOf(f[1].toLowerCase()); if (i < 0) i = head.indexOf(f[0].toLowerCase()); return i; });
    if (idx[0] < 0) throw new Error("The CSV file is missing the Full Name column.");
    return rows.slice(1).map(function (row) {
      var o = {};
      FIELDS.forEach(function (f, n) { if (idx[n] >= 0) o[f[0]] = String(row[idx[n]] || "").replace(/^'/, ""); });
      return o;
    });
  }
  function importRecords(incoming) {
    var s = synced();
    var added = 0, updated = 0;
    incoming.forEach(function (x) {
      var r = normRecord(x);
      if (!r) return;
      var hit = null;
      if (x && x.directoryId) hit = s.records.filter(function (y) { return y.directoryId === x.directoryId; })[0];
      if (!hit && x && x.id) hit = s.records.filter(function (y) { return y.id === x.id; })[0];
      if (!hit) hit = s.records.filter(function (y) { return y.fullName.toLowerCase() === r.fullName.toLowerCase(); })[0];
      if (hit) {
        TEXT_FIELDS.forEach(function (k) { hit[k] = r[k]; });
        if (r.photo) hit.photo = r.photo;
        hit.updatedAt = new Date().toISOString();
        updated++;
      } else {
        if (s.records.some(function (y) { return y.id === r.id; })) r.id = uid();
        if (r.directoryId) s.removed = s.removed.filter(function (d) { return d !== r.directoryId; });
        s.records.push(r);
        added++;
      }
    });
    s.records.forEach(function (r) { if (!r.directoryId) ensureDirectoryLink(r); });
    writeStore(s);
    return { added: added, updated: updated };
  }
  function note(msg, kind, focusId) {
    ui.message = msg; ui.messageKind = kind || "ok"; render(true);
    if (focusId && root) {
      var card = root.querySelector('.si-card[data-si-id="' + focusId + '"]');
      if (card) card.scrollIntoView({ block: "center" });
    }
  }

  /* ---------------- Photo ---------------- */
  function compressPhoto(file) {
    if (!file || (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|gif|bmp)$/i.test(file.name))) return Promise.reject(new Error("Choose an image file for the photo."));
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
          if (!side) throw new Error("empty");
          ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
          resolve(c.toDataURL("image/jpeg", 0.78));
        } catch (e) { reject(new Error("Could not process this photo. Try a JPEG or PNG image.")); }
        URL.revokeObjectURL(url);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("This image could not be opened. Try a JPEG or PNG photo.")); };
      img.src = url;
    });
  }

  function captureDraft(form) {
    var d = {};
    TEXT_FIELDS.forEach(function (k) { var el = form.elements[k]; if (el) d[k] = el.value; });
    ui.draft = d;
  }

  function canEdit(s, acc, id) {
    var r = s.records.filter(function (x) { return x.id === id; })[0];
    if (!r) return null;
    if (acc.mode === "full") return r;
    if (acc.mode === "own" && r.directoryId === acc.staffId) return r;
    return null;
  }

  /* ---------------- Events ---------------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-si]");
    if (!t || !onPage() || !loggedIn()) return;
    var acc = access();
    if (acc.mode === "locked") return;
    var a = t.getAttribute("data-si");
    var id = t.getAttribute("data-id") || "";
    var s = synced();
    if (a === "edit") {
      if (!canEdit(s, acc, id)) return;
      ui.editing = id; ui.adding = false; ui.draft = null; ui.photoDirty = false; ui.pendingPhoto = null; ui.message = "";
      render(true);
      var f = document.getElementById("staffInfoForm");
      if (f) f.scrollIntoView({ block: "start" });
      return;
    }
    if (a === "cancel") { ui.editing = ""; ui.adding = false; ui.draft = null; ui.photoDirty = false; render(true); return; }
    if (acc.mode !== "full") return;
    if (a === "add") { ui.adding = true; ui.editing = ""; ui.draft = null; ui.photoDirty = false; ui.pendingPhoto = null; ui.message = ""; render(true); var nf = document.getElementById("staffInfoForm"); if (nf) nf.scrollIntoView({ block: "start" }); return; }
    if (a === "delete") {
      var r = s.records.filter(function (x) { return x.id === id; })[0];
      if (!r) return;
      if (!window.confirm("Delete the Staff Info profile for " + r.fullName + "? This removes it from this device only.")) return;
      s.records = s.records.filter(function (x) { return x.id !== id; });
      if (r.directoryId && s.removed.indexOf(r.directoryId) < 0) s.removed.push(r.directoryId);
      writeStore(s);
      if (ui.editing === id) ui.editing = "";
      note("Deleted the Staff Info profile for " + r.fullName + ".");
      return;
    }
    if (a === "remove-photo") {
      var form = document.getElementById("staffInfoForm");
      if (form) captureDraft(form);
      ui.photoDirty = true; ui.pendingPhoto = "";
      render(true);
      return;
    }
    if (a === "print") { document.body.classList.add("si-printing"); window.print(); setTimeout(function () { document.body.classList.remove("si-printing"); }, 500); return; }
    if (a === "export-json") { exportJson(); return; }
    if (a === "export-csv") { exportCsv(); return; }
    if (a === "import") { var inp = document.getElementById("siImportFile"); if (inp) inp.click(); return; }
  });

  document.addEventListener("input", function (e) {
    if (e.target && e.target.id === "siSearch" && onPage()) {
      ui.q = e.target.value;
      var s = synced();
      var list = sortRecords(s.records).filter(matches);
      var box = document.getElementById("siList");
      var count = document.getElementById("siCount");
      if (box) box.innerHTML = list.length ? list.map(function (r) { return cardHtml(r, true); }).join("") : '<div class="muted-box">No staff profiles match this search or filter.</div>';
      if (count) count.textContent = "Showing " + list.length + " of " + s.records.length + " staff profiles";
      var pr = document.getElementById("siPrint");
      if (pr) pr.outerHTML = printHtml(list);
    }
  });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (!t || !onPage() || !loggedIn()) return;
    if (t.id === "siAgency" || t.id === "siRole") {
      if (t.id === "siAgency") ui.agency = t.value; else ui.role = t.value;
      render(true);
      return;
    }
    if (t.id === "siPhotoInput" && t.files && t.files[0]) {
      var form = document.getElementById("staffInfoForm");
      if (form) captureDraft(form);
      compressPhoto(t.files[0]).then(function (data) { ui.photoDirty = true; ui.pendingPhoto = data; render(true); }).catch(function (err) {
        var er = document.getElementById("siFormError"); if (er) er.textContent = err.message;
      });
      return;
    }
    if (t.id === "siImportFile" && t.files && t.files[0]) {
      if (access().mode !== "full") { t.value = ""; return; }
      var file = t.files[0];
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var text = String(reader.result || "");
          var incoming;
          if (/\.csv$/i.test(file.name) || (!/^\s*[\[{]/.test(text) && /,/.test(text))) incoming = csvToRecords(text);
          else {
            var data = JSON.parse(text);
            if (Array.isArray(data)) incoming = data;
            else if (data && data.format === FORMAT && Array.isArray(data.records)) incoming = data.records;
            else throw new Error("This file is not a Staff Info backup.");
          }
          var res = importRecords(incoming);
          note("Import complete: " + res.added + " added, " + res.updated + " updated.");
        } catch (err) { note(err && err.message ? err.message : "Could not import this file.", "bad"); }
        t.value = "";
      };
      reader.onerror = function () { note("Could not read the selected file.", "bad"); };
      reader.readAsText(file);
    }
  });

  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (!form || form.id !== "staffInfoForm") return;
    e.preventDefault();
    e.stopPropagation();
    if (!onPage() || !loggedIn()) return;
    var acc = access();
    var s = synced();
    var id = form.getAttribute("data-id") || "";
    var isNew = !id;
    if (isNew && acc.mode !== "full") return;
    var target = isNew ? null : canEdit(s, acc, id);
    if (!isNew && !target) return;
    var fd = new FormData(form);
    var vals = {};
    TEXT_FIELDS.forEach(function (k) { vals[k] = clean(fd.get(k), k === "notes" || k === "certifications" || k === "gear" ? 1200 : 300); });
    var err = document.getElementById("siFormError");
    if (!vals.fullName) { if (err) err.textContent = "Enter the full name."; return; }
    if (vals.ein && !/^\d{6}$/.test(vals.ein)) { if (err) err.textContent = "EIN must be exactly 6 digits."; return; }
    if (vals.vehicleYear && !/^\d{4}$/.test(vals.vehicleYear)) { if (err) err.textContent = "Vehicle year must be a 4-digit year."; return; }
    if (vals.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(vals.email)) { if (err) err.textContent = "Enter a valid email address, or leave it blank."; return; }
    if (isNew) {
      target = blankRecord();
      target.custom = true;
      s.records.push(target);
    }
    TEXT_FIELDS.forEach(function (k) { if (k === "notes" && acc.mode !== "full" && fd.get(k) == null) return; target[k] = vals[k]; });
    if (ui.photoDirty) target.photo = normPhoto(ui.pendingPhoto || "");
    target.updatedAt = new Date().toISOString();
    if (acc.mode === "full" && !target.directoryId) ensureDirectoryLink(target);
    try { writeStore(s); } catch (ex) { if (err) err.textContent = "Could not save on this device. Storage may be full."; return; }
    ui.editing = ""; ui.adding = false; ui.draft = null; ui.photoDirty = false; ui.pendingPhoto = null;
    note("Saved Staff Info for " + target.fullName + ".", "ok", target.id);
  }, true);

  window.addEventListener("hashchange", function () { ui.message = ""; schedule(); });
  window.addEventListener("load", schedule);
  window.addEventListener("storage", function (e) { if (e.key === KEY || e.key === DIR_STORE) schedule(); });
  document.addEventListener("DOMContentLoaded", schedule);
  var mainEl = document.getElementById("main");
  if (mainEl) new MutationObserver(function () { if (routeParts().name === "commander") schedule(); }).observe(mainEl, { childList: true });
  schedule();

  window.StaffInfo = { refresh: schedule, key: KEY };
})();
