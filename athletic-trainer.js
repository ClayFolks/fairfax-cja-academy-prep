/* Fairfax County Criminal Justice Academy — Athletic Trainer, stretching, and injury care. */
(function () {
  "use strict";
  var ctx = null, checked = {};
  var D = window.AthleticTrainerData;
  function H() { return ctx.H(); }
  function V() { return ctx.V(); }
  function esc(s) { return H().esc(s); }
  function admin() { return ctx.admin(); }
  function data() { return D.read(V()); }
  function button(action, label, id, extra, disabled) {
    return '<button type="button" class="btn small ' + (extra || "secondary") + '" data-action="at-' + action + '" data-id="' + esc(id || "") + '"' + (disabled ? " disabled" : "") + '>' + label + '</button>';
  }
  function save(d, message) {
    if (!admin()) { H().toast("Admin Mode required."); return false; }
    var v = V(), had = Object.prototype.hasOwnProperty.call(v, "athleticTrainer"), previous = v.athleticTrainer;
    if (d) v.athleticTrainer = d; else delete v.athleticTrainer;
    if (!H().save()) {
      if (had) v.athleticTrainer = previous; else delete v.athleticTrainer;
      H().toast("Could not save the change on this device."); return false;
    }
    H().closeModal();
    var y = window.scrollY; render(); window.scrollTo(0, y);
    H().toast(message); return true;
  }
  function sectionLink(id, label) { return '<button type="button" class="at-jump" data-action="at-jump" data-id="' + id + '">' + label + '</button>'; }
  function msr() {
    return '<a class="btn gold at-msr" href="#/sheets/msr">Open MSR — Medical Status Report</a>';
  }
  function row(label, value, fallback) {
    return '<div><dt>' + esc(label) + '</dt><dd>' + (value ? esc(value) : '<span class="muted">' + esc(fallback || "Not yet entered — confirm through the Academy Main Line.") + '</span>') + '</dd></div>';
  }
  function tel(s) {
    // Only dial the main number, not digits belonging to an extension.
    return String(s || "").split(/x|ext/i)[0].replace(/[^\d+]/g, "");
  }
  function item(x, d) {
    var siblings = d.items.filter(function (i) { return i.section === x.section; });
    var index = siblings.map(function (i) { return i.id; }).indexOf(x.id);
    var warm = x.section === "warmup";
    return '<article class="at-item"><div class="at-item-head">' +
      (warm ? '<label class="at-check"><input type="checkbox" data-at-check="' + esc(x.id) + '"' + (checked[x.id] ? " checked" : "") + '><span><b>' + esc(x.title) + '</b></span></label>' : '<h4>' + esc(x.title) + '</h4>') +
      (x.dose ? '<span class="at-dose">' + esc(x.dose) + '</span>' : "") + '</div><p>' + esc(x.body) + '</p>' +
      (admin() ? '<div class="btn-row at-controls">' + button("edit", "Edit", x.id) + button("up", "↑ Move Up", x.id, "secondary", index === 0) + button("down", "↓ Move Down", x.id, "secondary", index === siblings.length - 1) + button("delete", "Delete", x.id, "danger") + '</div>' : "") +
      '</article>';
  }
  function section(s, d) {
    var list = d.items.filter(function (x) { return x.section === s.id; });
    return '<div class="at-subsection' + (s.id === "emergency" ? " at-emergency" : "") + '" id="at-' + s.id + '"><div class="at-subhead"><h3>' + esc(s.title) + '</h3>' +
      (admin() ? button("add", "+ Add Item", s.id) : "") + '</div><p class="muted">' + esc(s.desc) + '</p>' +
      '<div class="at-grid">' + (list.length ? list.map(function (x) { return item(x, d); }).join("") : '<p class="muted">No items in this section.</p>') + '</div>' +
      (s.id === "warmup" ? '<div class="btn-row" style="margin-top:12px"><span class="muted small" id="atProgress">' + progress(d) + '</span>' + button("clear", "Clear checklist") + '</div>' : "") +
      '</div>';
  }
  function progress(d) {
    var w = d.items.filter(function (x) { return x.section === "warmup"; });
    return w.filter(function (x) { return checked[x.id]; }).length + " of " + w.length + " warm-up movements complete";
  }
  function diagrams() {
    return D.diagrams.map(function (g) {
      return '<figure class="at-diagram"><figcaption><h3>' + esc(g.title) + '</h3><p class="muted small">' + esc(g.desc) + '</p></figcaption><div class="at-figures">' +
        g.figures.map(function (f) { return '<div class="at-figure">' + f.svg + '</div>'; }).join("") + '</div></figure>';
    }).join("");
  }
  function render() {
    var d = data(), c = d.clinic;
    var S = {}; D.sections.forEach(function (s) { S[s.id] = section(s, d); });
    var html = H().pageHead("Academy Pages · Injury Care & Prevention", "Athletic Trainer", "Warm up, stretch after training, and find injury care and recovery resources. Available offline to all recruits and staff.",
      admin() ? button("clinic", "Edit Clinic Details", "", "") + button("reset", "Reset to Defaults") : "");
    html += '<div class="at-page"><nav class="at-jumps" aria-label="Athletic Trainer sections">' +
      sectionLink("clinic", "Clinic") + sectionLink("warmup", "Warm-Up") + sectionLink("cooling", "Stretching & Recovery") + sectionLink("diagrams", "Visual Guides") + sectionLink("safety", "Injury Prevention") + sectionLink("handouts", "Handouts") +
      '</nav><div class="at-actions">' + msr() + '<a class="btn secondary" href="tel:' + esc(tel(c.mainPhone)) + '">Call Academy Main Line</a></div>';
    html += '<section class="section-card at-clinic" id="at-clinic"><div class="at-subhead"><div><div class="eyebrow">Athletic Trainer &amp; Injury Care Clinic</div><h2>' + esc(c.name) + '</h2><p class="at-title">' + esc(c.title) + '</p></div>' +
      (admin() ? button("clinic", "Edit") : "") + '</div><dl class="at-details">' +
      row("Location", c.location) + '<div><dt>Academy Main Line</dt><dd><a href="tel:' + esc(tel(c.mainPhone)) + '">' + esc(c.mainPhone) + '</a></dd></div>' +
      row("Clinic Hours", c.hours) + row("Direct Phone / Extension", c.phone, "Not listed — use the Academy Main Line.") +
      (c.email ? '<div><dt>Clinic Email</dt><dd><a href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a></dd></div>' : row("Clinic Email", "", "Not listed")) +
      row("Room / Doorbell Instructions", c.room, "Ring the doorbell at the Criminal Justice Academy for the Injury Care Clinic.") +
      '</dl><div class="at-appointments"><b>Appointment Notes</b><p>' + esc(c.appointments) + '</p></div>' +
      '<h3>Services</h3><ul class="at-services">' + D.services.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") + '</ul>' +
      '<h3>Credentials &amp; certifications</h3><div class="at-chips">' + D.credentials.map(function (s) { return '<span>' + esc(s) + '</span>'; }).join("") + '</div></section>';
    html += '<section class="section-card">' + S.warmup + '</section>';
    html += '<section class="section-card" id="at-cooling"><h2>Post-PT &amp; Post-CT Stretching &amp; Recovery</h2><p class="muted">Hold each static stretch for 30–45 seconds. Breathe normally, do not bounce, and stop if a movement causes sharp pain, numbness, or tingling.</p>' + S.lower + S.upper + S.core + '</section>';
    html += '<section class="section-card" id="at-diagrams"><h2>Visual Stretching &amp; Mobility Guides</h2>' + diagrams() + '</section>';
    html += '<section class="section-card" id="at-safety"><h2>Injury Prevention, Hydration &amp; Recovery</h2>' + S.prevention + S.environment + S.recovery + S.emergency + '<div class="at-reporting"><h3>Document an injury or return-to-duty restriction</h3><p>Report work-related injuries to your supervisor and follow their instructions for completing a Medical Status Report.</p>' + msr() + '</div></section>';
    html += '<div id="at-handouts">' + window.FieldSheets.panel("athletic-trainer-handouts") + '</div></div>';
    H().main().innerHTML = html;
    window.FieldSheets.hydrate();
  }
  function clinicForm() {
    if (!admin()) return;
    var c = data().clinic;
    H().openModal('<h2>Edit Athletic Trainer &amp; Clinic Details</h2><form id="atClinicForm"><div class="form-grid">' +
      D.clinicFields.map(function (f) {
        var k = f[0], multi = k === "appointments" || k === "room";
        return '<label class="field full">' + esc(f[1]) + (multi ? '<textarea name="' + k + '" rows="3" maxlength="1000">' + esc(c[k]) + '</textarea>' :
          '<input type="' + (k === "email" ? "email" : "text") + '" name="' + k + '" maxlength="' + (k === "mainPhone" || k === "phone" ? 80 : 300) + '" value="' + esc(c[k]) + '"' + (k === "name" ? " required" : "") + '>') + '</label>';
      }).join("") + '</div><div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button class="btn" type="submit">Save Clinic Details</button></div></form>');
  }
  function itemForm(x) {
    if (!admin()) return;
    H().openModal('<h2>' + (x.id ? "Edit Athletic Trainer Item" : "Add Athletic Trainer Item") + '</h2><form id="atItemForm" data-id="' + esc(x.id || "") + '"><div class="form-grid">' +
      '<label class="field full">Section<select name="section">' + D.sections.map(function (s) { return '<option value="' + s.id + '"' + (s.id === x.section ? " selected" : "") + '>' + esc(s.title) + '</option>'; }).join("") + '</select></label>' +
      '<label class="field full">Title<input name="title" required maxlength="160" value="' + esc(x.title || "") + '"></label>' +
      '<label class="field full">Duration / repetitions / cue<input name="dose" maxlength="160" value="' + esc(x.dose || "") + '"></label>' +
      '<label class="field full">Instructions<textarea name="body" required rows="5" maxlength="4000">' + esc(x.body || "") + '</textarea></label>' +
      '</div><div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button class="btn" type="submit">Save Item</button></div></form>');
  }
  function action(a, id) {
    if (a === "at-jump") { var el = document.getElementById("at-" + id); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); return true; }
    if (a === "at-clear") { checked = {}; var y = window.scrollY; render(); window.scrollTo(0, y); return true; }
    if (!admin()) { H().toast("Admin Mode required."); return true; }
    var d = data(), x = d.items.filter(function (i) { return i.id === id; })[0];
    if (a === "at-clinic") clinicForm();
    else if (a === "at-add") itemForm({ section: D.sections.some(function (s) { return s.id === id; }) ? id : "warmup" });
    else if (a === "at-edit" && x) itemForm(x);
    else if ((a === "at-up" || a === "at-down") && x) { D.move(d, id, a === "at-up" ? -1 : 1); save(d, "Order updated."); }
    else if (a === "at-delete" && x) {
      if (confirm('Delete "' + x.title + '"?')) { d.items = d.items.filter(function (i) { return i.id !== id; }); save(d, "Item deleted."); }
    } else if (a === "at-reset") {
      if (confirm("Reset clinic details and all Athletic Trainer content to defaults? Uploaded handouts will be kept.")) {
        // Store an explicit default copy so a reset is also carried by Monthly Offline Update Bundles.
        save(D.defaults(), "Athletic Trainer content reset to defaults.");
      }
    }
    return true;
  }
  function submit(f) {
    if (!admin()) { H().toast("Admin Mode required."); return true; }
    var fd = new FormData(f), d = data();
    function val(k) { return String(fd.get(k) || "").trim(); }
    if (f.id === "atClinicForm") {
      D.clinicFields.forEach(function (pair) { d.clinic[pair[0]] = val(pair[0]); });
      if (!d.clinic.name) { H().toast("Enter the Athletic Trainer's name."); return true; }
      if (d.clinic.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.clinic.email)) { H().toast("Enter a valid clinic email address."); return true; }
      save(d, "Clinic details saved.");
    } else if (f.id === "atItemForm") {
      var id = f.getAttribute("data-id"), x = { id: id || H().uid("at"), section: val("section"), title: val("title"), dose: val("dose"), body: val("body") };
      if (!x.title || !x.body || !D.sections.some(function (s) { return s.id === x.section; })) { H().toast("Enter a section, title, and instructions."); return true; }
      var old = d.items.filter(function (i) { return i.id === id; })[0];
      if (old && old.section === x.section) d.items = d.items.map(function (i) { return i.id === id ? x : i; });
      else { d.items = d.items.filter(function (i) { return i.id !== id; }); d.items.push(x); }
      save(d, "Athletic Trainer item saved.");
    }
    return true;
  }
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (!ctx || !t || !t.hasAttribute || !t.hasAttribute("data-at-check")) return;
    checked[t.getAttribute("data-at-check")] = t.checked;
    var p = document.getElementById("atProgress"); if (p) p.textContent = progress(data());
  });
  window.AthleticTrainer = { init: function (c) { ctx = c; }, render: render, action: action, submit: submit, diagrams: diagrams };
})();
