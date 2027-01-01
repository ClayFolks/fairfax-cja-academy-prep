/* Fairfax County Criminal Justice Academy — Academy Prep commander, update, practical, and holiday modules (PWA). */
(function () {
  "use strict";
  var C = window.AcademyCore;
  var H = null;
  var role = "recruit";
  try { role = sessionStorage.getItem("fccja-role") === "commander" ? "commander" : "recruit"; } catch (e) { role = "recruit"; }
  var cmdTab = "overview";
  var lockWeek = 1;

  function A() { return H.state().academy; }
  function esc(s) { return H.esc(s); }
  function commander() { return role === "commander"; }
  function setRole(r) { role = r; try { sessionStorage.setItem("fccja-role", r); } catch (e) {} if (r !== "commander" && window.AgencyAlerts) window.AgencyAlerts.clear(); if (r !== "commander" && window.SessionRecruits) window.SessionRecruits.clear(); updateHeader(); }

  function updateHeader() {
    var b = document.getElementById("roleBtn");
    if (!b) return;
    b.textContent = commander() ? "Admin ✓" : "Admin";
    b.classList.toggle("on", commander());
    var xb = document.getElementById("exitCmdBtn");
    if (!xb) {
      xb = document.createElement("button");
      xb.type = "button";
      xb.id = "exitCmdBtn";
      xb.className = "role-btn exit-cmd-btn";
      xb.setAttribute("data-action", "cmd-exit");
      xb.textContent = "Exit Admin";
      xb.setAttribute("aria-label", "Exit Admin and return to Recruit view");
      b.insertAdjacentElement("afterend", xb);
    }
    xb.hidden = !commander();
    var pill = document.getElementById("rolePill");
    if (pill) pill.textContent = commander() ? "Admin view" : "Recruit view";
  }

  /* ---------------- Locks ---------------- */
  function groups() { return H.groups(); }
  function unitLocked(id) { return !commander() && C.unitLocked(A(), id, groups()); }
  function keyLocked(key) { return !commander() && C.locked(A(), key); }
  function lockedCard(what) {
    return '<div class="card locked-card" role="status"><div class="lock-ico" aria-hidden="true">🔒</div><h2>' + esc(C.LOCK_LABEL) + '</h2><p class="muted">' + esc(what) + ' is currently locked by the Academy Admin. It will open when the Admin unlocks it.</p><p><a class="btn secondary" href="#/home">Back to home</a></p></div>';
  }
  function lockBadge() { return '<span class="chip lock-chip">🔒 ' + esc(C.LOCK_LABEL) + "</span>"; }

  /* ---------------- Monthly update status ---------------- */
  function status() { return C.updateStatus(A()); }
  function statusBar() {
    var s = status();
    var cls = s.status === "overdue" ? "bad" : s.status === "due-soon" ? "warn" : "ok";
    var msg = s.status === "overdue" ? "Mandatory monthly update is overdue." : s.status === "due-soon" ? "Monthly update due in " + s.daysRemaining + " day" + (s.daysRemaining === 1 ? "" : "s") + "." : s.daysRemaining + " days until the next required monthly update.";
    return '<div class="update-bar ' + cls + '" id="updateBar"><div><span class="update-badge ' + cls + '">' + esc(s.label) + '</span> <b>Monthly offline update</b> · Bundle ' + esc(s.bundleVersion) + " · Policy " + esc(s.policyRevision) +
      '<div class="small">Last update ' + esc(C.fmtDate(s.lastUpdateAt)) + " · Next required by " + esc(C.fmtDate(s.nextRequiredUpdateAt)) + " · " + esc(msg) + (s.simulated ? " (demo simulation)" : "") + "</div></div>" +
      '<div class="update-count"><b>' + (s.status === "overdue" ? "0" : s.daysRemaining) + '</b><span>days left</span></div>' +
      '<a class="btn small secondary" href="#/updates">Update center</a></div>';
  }
  function gateActive() { return status().status === "overdue" && !commander(); }

  function importPanel(prefix) {
    return '<div class="card"><h3>Import monthly update bundle</h3><p class="muted small">Choose the <code>.json</code> bundle issued by the Academy Admin, or paste its contents. The app checks the SHA-256 checksum offline, applies schedule, exam/retake, lock, and policy updates, and restarts the 30-day clock.</p>' +
      '<div class="btn-row"><button class="btn" data-action="upd-import-file">Choose bundle file (.json)</button></div>' +
      '<label class="field" style="margin-top:12px">Or paste bundle JSON<textarea id="' + prefix + 'Paste" rows="4" placeholder="{ &quot;format&quot;: &quot;fccja-academy-monthly-update&quot;, ... }"></textarea></label>' +
      '<div class="btn-row"><button class="btn secondary" data-action="upd-import-paste" data-id="' + prefix + '">Verify and apply pasted bundle</button></div>' +
      '<div id="' + prefix + 'Result" class="small" style="margin-top:8px"></div></div>';
  }
  function applyBundleObject(obj) {
    var v = C.verifyBundle(obj);
    if (!v.ok) { H.toast(v.error); return v; }
    var st = H.state();
    var sched = H.schedule();
    C.applyBundle(st.academy, sched, obj);
    H.save();
    H.toast("Update bundle " + obj.bundleVersion + " verified and applied. 30-day clock restarted.");
    return v;
  }

  function importUpdate(obj) {
    if (window.FieldSheets && obj && obj.fieldSheetFiles) {
      window.FieldSheets.importBundle(obj).then(function () { rerender(); }).catch(function () { H.toast("Could not import the update bundle."); });
      return;
    }
    var previousSheets = A().v4 && Array.isArray(A().v4.sheetFiles) ? A().v4.sheetFiles.slice() : [];
    var result = applyBundleObject(obj);
    rerender();
    if (result && result.ok && window.FieldSheets) window.FieldSheets.cleanup(previousSheets);
  }

  function viewUpdates() {
    var s = status();
    var hist = A().update.history || [];
    H.main().innerHTML = H.pageHead("Mandatory Monthly Offline Update", "Monthly update center", "This app runs fully offline. A monthly update bundle keeps every device current with academy policy, schedule, exam, and lock changes at least once every 30 days.") +
      statusBar() +
      '<div class="grid grid-2"><div class="card"><h3>Update status</h3><table class="ref-table"><tbody>' +
      "<tr><th>Status</th><td>" + esc(s.label) + (s.simulated ? " (simulated)" : "") + "</td></tr>" +
      "<tr><th>Bundle version</th><td>" + esc(s.bundleVersion) + "</td></tr>" +
      "<tr><th>Policy revision</th><td>" + esc(s.policyRevision) + "</td></tr>" +
      "<tr><th>Last update</th><td>" + esc(C.fmtDate(s.lastUpdateAt)) + "</td></tr>" +
      "<tr><th>Next required update</th><td>" + esc(C.fmtDate(s.nextRequiredUpdateAt)) + "</td></tr>" +
      "<tr><th>Days remaining</th><td>" + (s.status === "overdue" ? "Overdue" : s.daysRemaining) + "</td></tr>" +
      '</tbody></table><h3 style="margin-top:14px">Policy notes from the Admin</h3><p class="muted">' + esc(A().update.policyNotes || "None.") + "</p>" +
      '<h3 style="margin-top:14px">Update history</h3>' + (hist.length ? "<ul>" + hist.slice().reverse().map(function (h) { return "<li>" + esc(C.fmtDate(h.appliedAt)) + " · " + esc(h.bundleVersion) + (h.sync ? " · approved offline sync verification" : "") + "</li>"; }).join("") + "</ul>" : '<p class="muted small">No bundles imported yet.</p>') +
      "</div>" + importPanel("upd") + "</div>";
  }

  function renderGate() {
    var s = status();
    H.main().innerHTML = '<div class="card gate" role="alertdialog" aria-labelledby="gateTitle"><div class="lock-ico" aria-hidden="true">⏳</div><h1 id="gateTitle">Mandatory monthly update required</h1>' +
      "<p>The last update was " + esc(C.fmtDate(s.lastUpdateAt)) + " (bundle " + esc(s.bundleVersion) + "). The required 30-day offline update " + (s.simulated ? "is being simulated as overdue" : "was due by " + esc(C.fmtDate(s.nextRequiredUpdateAt))) + ". Import the current monthly update bundle from the Academy Admin to continue.</p>" +
      importPanel("gate") +
      '<p class="muted small">Admins can open Admin Mode to generate a bundle or turn off the demo simulation.</p></div>';
  }

  /* ---------------- Practical checklists ---------------- */
  function checklists() { return (H.data().practicals && H.data().practicals.checklists) || []; }
  function checklistById(id) { return checklists().filter(function (c) { return c.id === id; })[0] || null; }
  function checklistProgress(c) {
    var done = A().checklistDone || {};
    var n = c.items.filter(function (_, i) { return done[c.id + ":" + i]; }).length;
    return { done: n, total: c.items.length, pct: c.items.length ? Math.round(n / c.items.length * 100) : 0 };
  }
  function assessmentsForChecklist(id) { return A().assessments.filter(function (a) { return a.checklistId === id; }); }
  function assessmentDate(a) { return a.date && C.parseISO(a.date) ? a.date : C.itemDate(a, A().session); }
  function attemptLabel(n) { return n === 1 ? "1st attempt" : n === 2 ? "2nd attempt" : "3rd attempt"; }
  function attemptSummary(a) {
    return [1, 2, 3].map(function (n) {
      var at = a.attempts[n];
      var txt = at.status === "pending" ? "pending" : at.status;
      if (at.score !== "" && at.score !== undefined) txt += " · " + at.score + "%";
      if (n > 1 && at.date) txt += " · " + C.fmtDate(at.date);
      return '<span class="chip ' + (at.status === "passed" ? "ok" : at.status === "failed" ? "bad-chip" : "") + '">' + attemptLabel(n) + ": " + esc(txt) + "</span>";
    }).join(" ");
  }

  function viewPracticals(id) {
    if (id) return viewChecklist(id);
    if (keyLocked("practicals")) { H.main().innerHTML = lockedCard("Practical checklists"); return; }
    var list = checklists();
    var html = list.map(function (c) {
      var p = checklistProgress(c);
      var locked = keyLocked("practical:" + c.id);
      var linked = assessmentsForChecklist(c.id);
      if (locked) return '<div class="unit-card locked"><div class="unit-num">🔒</div><div><h3>' + esc(c.title) + "</h3><p>" + esc(c.summary) + '</p><div class="unit-meta">' + lockBadge() + "</div></div></div>";
      return '<a class="unit-card" href="#/practicals/' + esc(c.id) + '"><div class="unit-num">' + p.pct + '%</div><div><h3>' + esc(c.title) + "</h3><p>" + esc(c.summary) + '</p><div class="unit-meta"><span class="chip">' + esc(c.category) + '</span><span class="chip">' + p.done + " / " + p.total + " checked</span>" +
        linked.map(function (a) { return '<span class="chip gold">' + esc(a.title) + " · " + esc(C.fmtDate(assessmentDate(a))) + "</span>"; }).join("") +
        '<div class="progress"><span style="width:' + p.pct + '%"></span></div></div></div></a>';
    }).join("");
    var prac = A().assessments.filter(function (a) { return a.kind === "practical" && (a.published || commander()); });
    H.main().innerHTML = H.pageHead("Practical Skills", "Practical checklists", "Skills checklists for firearms qualification, EVOC, defensive tactics, patrol and jail scenarios, legal and report writing, and PT/fitness assessments, linked to scheduled practical assessments and retake attempts.") +
      '<div class="unit-list">' + html + "</div>" +
      '<h2 style="margin-top:26px">Scheduled practical assessments</h2>' + assessmentTable(prac, false);
  }
  function viewChecklist(id) {
    var c = checklistById(id);
    if (!c) { H.main().innerHTML = '<div class="card empty">Checklist not found. <a href="#/practicals">Back to practical checklists</a></div>'; return; }
    if (keyLocked("practicals") || keyLocked("practical:" + c.id)) { H.main().innerHTML = lockedCard("The " + c.title + " checklist"); return; }
    var p = checklistProgress(c);
    var done = A().checklistDone || {};
    var u = c.unitId ? H.unitById(c.unitId) : null;
    var linked = assessmentsForChecklist(c.id);
    H.main().innerHTML = '<p><a href="#/practicals">← Practical checklists</a></p>' + H.pageHead(esc(c.category), c.title, esc(c.summary)) +
      '<div class="stat-row"><div class="stat"><b>' + p.done + " / " + p.total + '</b><span>Checklist items completed</span></div><div class="stat"><b>' + p.pct + '%</b><span>Checklist progress</span></div></div>' +
      '<div class="card"><ul class="checklist">' + c.items.map(function (it, i) {
        var k = c.id + ":" + i;
        return '<li><label><input type="checkbox" data-check="' + esc(k) + '"' + (done[k] ? " checked" : "") + "> <span>" + esc(it) + "</span></label></li>";
      }).join("") + "</ul>" +
      (u ? '<p style="margin-top:10px">Related study unit: <a href="#/unit/' + esc(u.id) + '">Unit ' + u.number + " · " + esc(u.title) + "</a></p>" : "") + "</div>" +
      '<h2 style="margin-top:22px">Linked practical assessments &amp; attempts</h2>' + (linked.length ? assessmentTable(linked, false) : '<div class="card empty">No practical assessment is linked to this checklist yet. Admins can link one in Admin Mode.</div>');
  }

  function assessmentTable(list, showUnpublished) {
    if (!list.length) return '<div class="card empty">No assessments scheduled.</div>';
    return '<div class="card table-wrap"><table class="data-table"><thead><tr><th>Assessment</th><th>Date</th><th>Time</th><th>Location</th><th>Pass</th><th>Attempts</th><th>Checklist</th></tr></thead><tbody>' +
      list.map(function (a) {
        var c = a.checklistId ? checklistById(a.checklistId) : null;
        return "<tr><td><b>" + esc(a.title) + '</b><div class="muted small">' + (a.kind === "practical" ? "Practical" : "Written exam") + (a.published ? "" : " · Draft (not published)") + "</div></td><td>" + esc(C.fmtDate(assessmentDate(a))) + "</td><td>" + esc(a.start) + (a.end ? "–" + esc(a.end) : "") + "</td><td>" + esc(a.location || "—") + "</td><td>" + esc(a.passThreshold) + "%</td><td>" + attemptSummary(a) + "</td><td>" + (c ? '<a href="#/practicals/' + esc(c.id) + '">' + esc(c.title) + "</a>" : "—") + "</td></tr>";
      }).join("") + "</tbody></table></div>";
  }

  function viewAssessments() {
    if (keyLocked("assessments")) { H.main().innerHTML = lockedCard("The exam and practical assessment schedule"); return; }
    var list = A().assessments.filter(function (a) { return a.published || commander(); }).slice().sort(function (x, y) { return assessmentDate(x) < assessmentDate(y) ? -1 : 1; });
    var written = list.filter(function (a) { return a.kind === "written"; });
    var practical = list.filter(function (a) { return a.kind === "practical"; });
    var rules = A().retakeRules;
    H.main().innerHTML = H.pageHead("Exam & Practical Schedule", "Written exams & practical assessments", "Dates, times, locations, pass thresholds, and 2nd/3rd attempt retake windows published by the Academy Admin.") +
      "<h2>Written exams</h2>" + assessmentTable(written) +
      '<h2 style="margin-top:22px">Practical assessments</h2>' + assessmentTable(practical) +
      '<div class="grid grid-2" style="margin-top:22px"><div class="card"><h3>Written exam retake rules</h3>' + rulesHtml(rules.written) + '</div><div class="card"><h3>Practical retake rules</h3>' + rulesHtml(rules.practical) + "</div></div>" +
      '<p style="margin-top:16px"><a class="btn secondary" href="#/practicals">Open practical checklists</a></p>';
  }
  function rulesHtml(r) {
    return '<table class="ref-table"><tbody><tr><th>Remediation cooldown</th><td>' + esc(r.cooldownDays) + " day(s)</td></tr><tr><th>2nd attempt window</th><td>within " + esc(r.attempt2WindowDays) + " day(s) after cooldown</td></tr><tr><th>3rd attempt window</th><td>within " + esc(r.attempt3WindowDays) + " day(s) (final remediation board)</td></tr><tr><th>Pass threshold</th><td>" + esc(r.passThreshold) + "%</td></tr><tr><th>Remediation</th><td>" + esc(r.remediation) + "</td></tr></tbody></table>";
  }

  /* ---------------- Schedule additions ---------------- */
  function sessionStructureHtml() {
    var p = C.sessionPhases(A().session);
    return '<div class="session-structure" style="margin-top:12px;padding:12px;border-left:4px solid var(--gold);background:var(--gold-soft);border-radius:6px"><b>' + esc(p.summary) + '</b>' +
      '<div class="muted small" style="margin-top:5px">Deputy School: ' + (p.deputyWeeks ? esc(C.fmtDate(p.deputyStart)) + " – " + esc(C.fmtDate(p.deputyEnd)) + " (weeks 1–" + p.deputyWeeks + ")" : "not included") + '<br>Joint School — Deputies &amp; Police Officers: ' + (p.jointWeeks ? esc(C.fmtDate(p.jointStart)) + " – " + esc(C.fmtDate(p.jointEnd)) + " (beginning week " + (p.deputyWeeks + 1) + ")" : "not included") + "</div>" +
      (Number(A().session.weeks) !== p.totalWeeks ? '<div class="small" style="margin-top:5px">Configured session duration: ' + esc(A().session.weeks) + " weeks; phase durations total " + p.totalWeeks + " weeks.</div>" : "") + "</div>";
  }
  function sessionHolidaysHtml() {
    var hs = C.sessionHolidays(H.schedule().items, A());
    if (!hs.length) return "";
    return '<details class="session-holidays" id="sessionHolidays" open style="margin-top:12px"><summary><b>Holidays and closures during this session (' + hs.length + ')</b></summary><ul style="margin:8px 0 0">' +
      hs.map(function (h) {
        return "<li>" + esc(C.fmtDate(h.date)) + " · " + esc(h.name) + " — " +
          (h.conflicts ? '<b>' + h.conflicts + " scheduling conflict" + (h.conflicts === 1 ? "" : "s") + "</b>" : "no scheduled conflicts") + "</li>";
      }).join("") + "</ul></details>";
  }

  function schedulePanel() {
    var sched = H.schedule();
    var t = C.timelapse(sched.items, A());
    var conflicts = C.detectConflicts(sched.items, A());
    var hard = conflicts.filter(function (c) { return !c.warningOnly; });
    return '<div class="card session-panel" id="sessionPanel"><div class="session-head"><div><div class="eyebrow">Holiday-aware session timelapse</div><h3 style="margin:2px 0">' + esc(A().session.name) + '</h3><div class="muted small">' + esc(C.fmtDate(t.start)) + " → " + esc(C.fmtDate(t.end)) + " · " + t.spanDays + " days · " + t.businessDays + " instructional days after holidays</div></div>" +
      '<div class="btn-row">' + (commander() ? '<a class="btn small" href="#/commander/timelapse">Manage session timelapse</a>' : "") + '<a class="btn small secondary" href="#/assessments">Exam &amp; practical schedule</a></div></div>' +
      sessionStructureHtml() +
      capacityBar(t) +
      (t.overflow ? '<div class="alert bad" id="overflowWarn"><b>Timelapse Overflow Warning:</b> ' + overflowText(t) + "</div>" : '<div class="alert ok">Curriculum fits within the session timelapse.</div>') +
      (hard.length ? '<div class="alert warn" id="conflictSummary"><b>' + hard.length + " holiday/weekend/window conflict" + (hard.length === 1 ? "" : "s") + " detected.</b> " + (commander() ? '<a href="#/commander/holidays">Review suggestions in Admin Mode</a>' : "The Academy Admin reviews and applies schedule changes.") + "<ul>" + hard.slice(0, 6).map(function (c) { return "<li>" + esc(C.fmtDate(c.date)) + " · " + esc(c.title) + " — " + esc(c.reasons.join("; ")) + "</li>"; }).join("") + (hard.length > 6 ? "<li>…and " + (hard.length - 6) + " more</li>" : "") + "</ul></div>" : '<div class="alert ok">No holiday or weekend conflicts on the schedule.</div>') +
      sessionHolidaysHtml() +
      "</div>";
  }
  function overflowText(t) {
    var parts = [];
    if (t.overflowDays) parts.push("scheduled items run " + t.overflowDays + " day(s) past the session end (" + C.fmtDate(t.end) + ")");
    if (t.hoursOverflow) parts.push("required hours (" + t.totalNeededHours + " h including retake buffer) exceed session capacity (" + t.capacityHours + " h)");
    return parts.join("; ") + ".";
  }
  function capacityBar(t) {
    var w = Math.min(100, t.utilization);
    return '<div class="capacity"><div class="capacity-labels"><span>Scheduled ' + t.scheduledHours + " h + retake buffer " + Math.max(t.bufferHours, t.retakeHours) + " h = <b>" + t.totalNeededHours + " h</b></span><span>Capacity <b>" + t.capacityHours + " h</b> · Required minimum " + t.requiredHours + " h</span></div>" +
      '<div class="progress big"><span class="' + (t.overflow ? "over" : "") + '" style="width:' + w + '%"></span></div><div class="muted small">' + t.utilization + "% of session capacity · exams " + t.examHours + " h · practicals " + t.practicalHours + " h" + (t.requiredShortfall ? " · scheduled hours are below the required minimum" : "") + "</div></div>";
  }

  /* ---------------- Commander console ---------------- */
  var CMD_TABS = [["overview", "Overview"], ["recruits", "Recruits"], ["assessments", "Exams & Retakes"], ["locks", "Lock / Unlock"], ["updates", "Monthly Updates"], ["holidays", "Holidays & Conflicts"], ["timelapse", "Session Timelapse"], ["settings", "Admin Settings"]];

  function afterPinHash() { return /^#\/?tele-course(?:[/?]|$)/.test(location.hash) ? "#/tele-course" : /^#\/?commander\/[a-z0-9-]+(?:[/?]|$)/i.test(location.hash) ? location.hash.split("?")[0] : "#/commander"; }
  function completePinSignIn(staffId, prefix) {
    var SA = window.StaffAccess;
    setRole("commander");
    if (staffId) { if (SA && SA.startInstructorSession) SA.startInstructorSession(staffId); }
    else if (SA && SA.startSupervisorSession) SA.startSupervisorSession();
    else { try { sessionStorage.removeItem("fccja-acting-as"); sessionStorage.removeItem("fccja-pin-staff"); } catch (e) {} }
    H.closeModal();
    location.hash = afterPinHash();
    rerender();
    if (staffId && SA) H.toast((prefix || "") + "Signed in as " + SA.actingName() + ".");
    else H.toast((prefix || "") + "Admin Mode unlocked.");
  }

  function openPinModal() {
    if (!C.pinIsSet(A())) {
      H.openModal('<h2>Admin Mode</h2><p class="muted">Set a Admin PIN for this device. Use 4–12 digits. You will need it the next time you open the Instructor / Admin Console.</p><form id="pinForm"><label class="field">New Admin PIN<input type="password" inputmode="numeric" name="pin" id="pinInput" autocomplete="off" maxlength="12"></label><label class="field">Confirm PIN<input type="password" inputmode="numeric" name="pin2" id="pinConfirm" autocomplete="off" maxlength="12"></label><div id="pinError" class="small" style="color:#991b1b"></div>' + '<div class="forgot-pin-row"><button type="button" class="btn small secondary" data-forgot-action="open" id="forgotPinBtn">Forgot PIN? Verify by phone</button></div>' + '<div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button class="submit btn" type="submit">Save PIN and open Admin Mode</button></div></form>');
    } else {
      H.openModal('<h2>Admin Mode</h2><p class="muted">Enter the Main Admin / Supervisor PIN, or your own individual instructor / staff PIN, to open the Instructor / Admin Console.</p><form id="pinForm"><label class="field">Admin or Instructor PIN<input type="password" inputmode="numeric" name="pin" id="pinInput" autocomplete="off" maxlength="12"></label><div id="pinError" class="small" style="color:#991b1b"></div>' + '<div class="forgot-pin-row"><button type="button" class="btn small secondary" data-forgot-action="open" id="forgotPinBtn">Forgot PIN? Verify by phone</button></div>' + '<div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button class="submit btn" type="submit">Unlock Admin Mode</button></div></form>');
    }
    var i = document.getElementById("pinInput"); if (i) i.focus();
  }

  function viewCommander(tab) {
    if (window.SessionRecruits) window.SessionRecruits.leave();
    if (!commander()) {
      H.main().innerHTML = H.pageHead("Instructor / Admin", "Admin Console", "Admin Mode is locked.") + '<div class="card locked-card"><div class="lock-ico">🔒</div><h2>Admin Mode requires the Main Admin PIN or your individual instructor PIN</h2><div class="btn-row" style="justify-content:center"><button class="btn" data-action="cmd-open">Enter Admin PIN</button></div></div>';
      setTimeout(openPinModal, 50);
      return;
    }
    var isCoreTab = !tab || CMD_TABS.some(function (t) { return t[0] === tab; });
    if (tab && isCoreTab) cmdTab = tab;
    var body = "";
    if (tab === "staff-info") body = '<div id="staffInfoMount"></div>';
    else if (!isCoreTab) body = "";
    else if (cmdTab === "overview") body = cmdOverview();
    else if (cmdTab === "recruits") body = '<div id="srMount"></div>';
    else if (cmdTab === "assessments") body = cmdAssessments();
    else if (cmdTab === "locks") body = cmdLocks();
    else if (cmdTab === "updates") body = cmdUpdates();
    else if (cmdTab === "holidays") body = cmdHolidays();
    else if (cmdTab === "timelapse") body = cmdTimelapse();
    else body = cmdSettings();
    H.main().innerHTML = H.pageHead("Instructor / Admin Mode", "Admin Console", "Schedule written exams and practicals, manage 2nd and 3rd attempts, lock or unlock course data, issue monthly offline updates, and fit the curriculum to the session timelapse.") +
      '<div class="tabs cmd-tabs" role="tablist">' + CMD_TABS.map(function (t) { return '<a role="tab" href="#/commander/' + t[0] + '"' + (isCoreTab && t[0] === cmdTab ? ' class="active" aria-selected="true"' : ' aria-selected="false"') + ">" + t[1] + "</a>"; }).join("") + "</div>" + body;
    if (window.AgencyAlerts && isCoreTab && cmdTab !== "recruits") window.AgencyAlerts.mount(commander);
    else if (window.AgencyAlerts) window.AgencyAlerts.clear();
    if (cmdTab === "recruits" && window.SessionRecruits) window.SessionRecruits.mount(commander);
    if (tab === "staff-info" && window.StaffInfo) window.StaffInfo.refresh();
  }

  function cmdOverview() {
    var sched = H.schedule();
    var t = C.timelapse(sched.items, A());
    var conflicts = C.detectConflicts(sched.items, A()).filter(function (c) { return !c.warningOnly; });
    var lockedCount = Object.keys(A().locks).length;
    var s = status();
    return '<div class="stat-row"><div class="stat"><b>' + A().assessments.length + '</b><span>Scheduled exams &amp; practicals</span></div><div class="stat"><b>' + lockedCount + '</b><span>Active locks</span></div><div class="stat"><b>' + conflicts.length + '</b><span>Holiday / window conflicts</span></div><div class="stat"><b>' + esc(s.label) + '</b><span>Monthly update status</span></div></div>' +
      '<div class="grid grid-2"><div class="card"><h3>Session timelapse</h3>' + capacityBar(t) + (t.overflow ? '<div class="alert bad"><b>Timelapse Overflow Warning:</b> ' + overflowText(t) + "</div>" : '<div class="alert ok">Curriculum fits within the session timelapse (' + esc(C.fmtDate(t.start)) + " → " + esc(C.fmtDate(t.end)) + ").</div>") + '<a class="btn secondary small" href="#/commander/timelapse">Open Session Timelapse Manager</a></div>' +
      '<div class="card"><h3>Demo controls</h3><p class="muted small">Switch to Recruit view to see exactly what recruits see, including locks and the monthly update gate.</p><div class="btn-row"><button class="btn secondary" data-action="cmd-recruit-view">Preview Recruit view (stay unlocked)</button><button class="btn secondary" data-action="cmd-exit">Exit Admin</button></div>' +
      '<p class="muted small" style="margin-top:12px">Quick demo: lock a unit in Lock / Unlock, schedule a 2nd or 3rd attempt in Exams &amp; Retakes, apply a holiday suggestion in Holidays &amp; Conflicts, then generate a monthly bundle in Monthly Updates.</p></div></div>';
  }

  function cmdAssessments() {
    var list = A().assessments.slice().sort(function (x, y) { return assessmentDate(x) < assessmentDate(y) ? -1 : 1; });
    var rules = A().retakeRules;
    return '<div class="btn-row" style="margin-bottom:12px"><button class="btn" data-action="as-add" data-kind="written">+ Schedule written exam</button><button class="btn" data-action="as-add" data-kind="practical">+ Schedule practical</button></div>' +
      '<div class="card table-wrap"><table class="data-table"><thead><tr><th>Assessment</th><th>Date</th><th>Time / place</th><th>Pass</th><th>Attempts &amp; retakes</th><th>Actions</th></tr></thead><tbody>' +
      list.map(function (a) {
        return "<tr><td><b>" + esc(a.title) + '</b><div class="muted small">' + (a.kind === "practical" ? "Practical" : "Written exam") + (a.checklistId && checklistById(a.checklistId) ? " · " + esc(checklistById(a.checklistId).title) : "") + "</div></td><td>" + esc(C.fmtDate(assessmentDate(a))) + (a.published ? '<div class="chip ok">Published</div>' : '<div class="chip">Draft</div>') + "</td><td>" + esc(a.start) + (a.end ? "–" + esc(a.end) : "") + '<div class="muted small">' + esc(a.location || "") + "</div></td><td>" + esc(a.passThreshold) + "%</td><td>" + attemptSummary(a) +
          [2, 3].map(function (n) { var at = a.attempts[n]; return at.windowStart || at.windowEnd ? '<div class="muted small">' + attemptLabel(n) + " window: " + esc(at.windowStart || "—") + " → " + esc(at.windowEnd || "—") + "</div>" : ""; }).join("") +
          '</td><td><div class="btn-row"><button class="btn small secondary" data-action="as-edit" data-id="' + esc(a.id) + '">Edit / reschedule</button><button class="btn small secondary" data-action="as-attempts" data-id="' + esc(a.id) + '">2nd / 3rd attempts</button><button class="btn small secondary" data-action="as-publish" data-id="' + esc(a.id) + '">' + (a.published ? "Unpublish" : "Publish") + '</button><button class="btn small secondary" data-action="as-delete" data-id="' + esc(a.id) + '">Delete</button></div></td></tr>';
      }).join("") + "</tbody></table></div>" +
      '<h2 style="margin-top:22px">Retake rules (remediation &amp; cooldown)</h2><form id="rulesForm" class="grid grid-2">' + ["written", "practical"].map(function (k) {
        var r = rules[k];
        return '<div class="card"><h3>' + (k === "written" ? "Written exams" : "Practicals") + '</h3><div class="form-grid">' +
          '<label class="field">Cooldown before retake (days)<input type="number" min="0" max="60" name="' + k + '.cooldownDays" value="' + esc(r.cooldownDays) + '"></label>' +
          '<label class="field">2nd attempt window (days)<input type="number" min="1" max="90" name="' + k + '.attempt2WindowDays" value="' + esc(r.attempt2WindowDays) + '"></label>' +
          '<label class="field">3rd attempt window (days)<input type="number" min="1" max="90" name="' + k + '.attempt3WindowDays" value="' + esc(r.attempt3WindowDays) + '"></label>' +
          '<label class="field">Default pass threshold (%)<input type="number" min="1" max="100" name="' + k + '.passThreshold" value="' + esc(r.passThreshold) + '"></label>' +
          '<label class="field full">Remediation requirement<textarea name="' + k + '.remediation" maxlength="400">' + esc(r.remediation) + "</textarea></label></div></div>";
      }).join("") + '</div><div class="btn-row" style="margin-top:12px"><button class="btn" type="button" data-action="rules-save">Save retake rules</button><button class="btn secondary" type="button" data-action="retake-suggest">Suggest retake windows for failed attempts</button></div>';
  }

  function assessmentForm(a, kind) {
    var x = a || { kind: kind || "written", title: "", week: 1, day: "Monday", date: "", start: "09:00", end: "11:00", location: "", passThreshold: A().retakeRules[kind || "written"].passThreshold, checklistId: "", unitId: "", published: true };
    H.openModal("<h2>" + (a ? "Edit / reschedule assessment" : "Schedule " + (x.kind === "practical" ? "practical" : "written exam")) + '</h2><form id="assessForm" data-id="' + (a ? esc(a.id) : "") + '"><div class="form-grid">' +
      '<label class="field full">Title<input type="text" name="title" required maxlength="160" value="' + esc(x.title) + '"></label>' +
      '<label class="field">Kind<select name="kind"><option value="written"' + (x.kind === "written" ? " selected" : "") + '>Written exam</option><option value="practical"' + (x.kind === "practical" ? " selected" : "") + ">Practical</option></select></label>" +
      '<label class="field">Date (optional — otherwise week/day)<input type="date" name="date" value="' + esc(x.date) + '"></label>' +
      '<label class="field">Week<input type="number" name="week" min="1" max="60" value="' + esc(x.week) + '"></label>' +
      '<label class="field">Day<select name="day">' + C.DAYS.map(function (d) { return "<option" + (d === x.day ? " selected" : "") + ">" + d + "</option>"; }).join("") + "</select></label>" +
      '<label class="field">Start<input type="time" name="start" value="' + esc(x.start) + '"></label>' +
      '<label class="field">End<input type="time" name="end" value="' + esc(x.end) + '"></label>' +
      '<label class="field">Location<input type="text" name="location" maxlength="120" value="' + esc(x.location) + '"></label>' +
      '<label class="field">Pass threshold (%)<input type="number" name="passThreshold" min="1" max="100" value="' + esc(x.passThreshold) + '"></label>' +
      '<label class="field">Practical checklist<select name="checklistId"><option value="">None</option>' + checklists().map(function (c) { return '<option value="' + esc(c.id) + '"' + (c.id === x.checklistId ? " selected" : "") + ">" + esc(c.title) + "</option>"; }).join("") + "</select></label>" +
      '<label class="field">Linked study unit<select name="unitId"><option value="">None</option>' + H.data().units.map(function (u) { return '<option value="' + esc(u.id) + '"' + (u.id === x.unitId ? " selected" : "") + ">Unit " + u.number + " · " + esc(u.title) + "</option>"; }).join("") + "</select></label>" +
      '<label class="field"><span><input type="checkbox" name="published"' + (x.published ? " checked" : "") + "> Publish to recruits</span></label>" +
      '</div><div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button type="submit" class="btn">Save assessment</button></div></form>');
  }

  function attemptsForm(a) {
    var rules = A().retakeRules[a.kind];
    function block(n) {
      var at = a.attempts[n];
      return '<fieldset class="attempt-block"><legend>' + attemptLabel(n) + (n === 3 ? " (final remediation board)" : n === 2 ? " (retake)" : "") + '</legend><div class="form-grid">' +
        '<label class="field">Status<select name="s' + n + '">' + [["pending", "Pending"], ["scheduled", "Scheduled"], ["passed", "Passed"], ["failed", "Failed"], ["excused", "Excused / accommodated"]].map(function (o) { return '<option value="' + o[0] + '"' + (at.status === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></label>" +
        '<label class="field">Score (%)<input type="number" min="0" max="100" name="c' + n + '" value="' + esc(at.score) + '"></label>' +
        '<label class="field">' + (n === 1 ? "Attempt date" : "Retake date") + '<input type="date" name="d' + n + '" value="' + esc(at.date) + '"></label>' +
        (n > 1 ? '<label class="field">Retake window start<input type="date" name="ws' + n + '" value="' + esc(at.windowStart) + '"></label><label class="field">Retake window end<input type="date" name="we' + n + '" value="' + esc(at.windowEnd) + '"></label>' : "") +
        '<label class="field full">Accommodation / notes<input type="text" name="n' + n + '" maxlength="300" value="' + esc(at.notes) + '"></label></div></fieldset>';
    }
    H.openModal("<h2>Attempt manager — " + esc(a.title) + '</h2><p class="muted small">Pass threshold ' + esc(a.passThreshold) + "%. Cooldown " + esc(rules.cooldownDays) + " day(s); 2nd attempt window " + esc(rules.attempt2WindowDays) + " day(s); 3rd attempt window " + esc(rules.attempt3WindowDays) + ' day(s).</p><form id="attemptsForm" data-id="' + esc(a.id) + '">' +
      block(1) + block(2) + block(3) +
      '<div class="btn-row"><button type="button" class="btn secondary small" data-action="attempts-auto" data-id="' + esc(a.id) + '">Fill suggested retake windows from rules</button></div>' +
      '<div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button type="submit" class="btn">Save attempts</button></div></form>');
  }
  function suggestWindows(a) {
    var rules = A().retakeRules[a.kind];
    var base = a.attempts[1].date && C.parseISO(a.attempts[1].date) ? a.attempts[1].date : assessmentDate(a);
    var cd = Number(rules.cooldownDays) || 0;
    var w2s = C.addDays(base, cd + 1);
    if (!C.isBusinessDay(w2s, A())) w2s = C.nextBusinessDay(w2s, A());
    var w2e = C.addDays(w2s, Number(rules.attempt2WindowDays) || 7);
    var a2 = a.attempts[2].date && C.parseISO(a.attempts[2].date) ? a.attempts[2].date : w2s;
    var w3s = C.addDays(a2, cd + 1);
    if (!C.isBusinessDay(w3s, A())) w3s = C.nextBusinessDay(w3s, A());
    var w3e = C.addDays(w3s, Number(rules.attempt3WindowDays) || 7);
    return { 2: { start: w2s, end: w2e }, 3: { start: w3s, end: w3e } };
  }

  function cmdLocks() {
    var L = A().locks;
    var units = H.data().units;
    var weeks = [];
    H.schedule().items.forEach(function (i) { if (weeks.indexOf(i.week) < 0) weeks.push(i.week); });
    weeks.sort(function (a, b) { return a - b; });
    function toggle(key, label, sub) {
      var on = !!L[key];
      return '<div class="lock-row"><div><b>' + esc(label) + "</b>" + (sub ? '<div class="muted small">' + esc(sub) + "</div>" : "") + '</div><button class="btn small ' + (on ? "" : "secondary") + '" data-action="lock-toggle" data-id="' + esc(key) + '" aria-pressed="' + on + '">' + (on ? "🔒 Locked — unlock" : "🔓 Unlocked — lock") + "</button></div>";
    }
    var html = '<div class="btn-row" style="margin-bottom:12px"><button class="btn gold" data-action="lock-unlock-all">Unlock All</button><button class="btn secondary" data-action="lock-all-units">Lock all 35 units</button></div>' +
      '<div class="card"><h3>Bulk lock / unlock by week or phase</h3><div class="form-grid"><label class="field">Schedule week<select id="lockWeek">' + weeks.map(function (w) { return "<option" + (Number(w) === Number(lockWeek) ? " selected" : "") + ">" + esc(w) + "</option>"; }).join("") + '</select></label></div><div class="btn-row"><button class="btn secondary small" data-action="lock-week" data-v="1">Lock units in this week</button><button class="btn secondary small" data-action="lock-week" data-v="0">Unlock units in this week</button></div>' +
      '<div class="muted small" style="margin-top:6px">Week locks apply to the study units linked on that week\'s schedule.</div></div>' +
      '<div class="card" style="margin-top:16px"><h3>Course areas</h3>' +
      toggle("videos", "Videos Library", "All academy study videos. Unlocked by default.") + toggle("quizzes", "All practice exams / quizzes") + toggle("flashcards", "All flashcards") + toggle("assessments", "Exam & practical assessment schedule") + toggle("practicals", "All practical checklists") + toggle("handbook", "Handbook (PDF and quick reference)") + toggle("control-tactics", "Control Tactics", "Mat room safety rules, use-of-force standards, diagrams, handbook, and instructor forms. Unlocked by default.") + "</div>" +
      '<div class="card" style="margin-top:16px"><h3>Modules (phases)</h3>' + groups().map(function (g) { return toggle("module:" + g.id, g.title, g.units.length + " units") + '<div class="btn-row small-row"><button class="btn small secondary" data-action="lock-phase" data-id="' + esc(g.id) + '" data-v="1">Lock phase</button><button class="btn small secondary" data-action="lock-phase" data-id="' + esc(g.id) + '" data-v="0">Unlock phase</button></div>'; }).join("") + "</div>" +
      '<div class="card" style="margin-top:16px"><h3>Study units (all 35) — notes, quizzes, flashcards</h3>' + units.slice().sort(function (a, b) { return a.number - b.number; }).map(function (u) {
        return '<div class="unit-lock"><div class="lock-row"><div><b>Unit ' + u.number + ' · ' + esc(u.title) + '</b></div></div><div class="btn-row">' +
          [["unit:" + u.id, "Whole unit"], ["notes:" + u.id, "Notes"], ["quiz:" + u.id, "Quiz"], ["cards:" + u.id, "Flashcards"]].map(function (p) {
            var on = !!L[p[0]];
            return '<button class="btn small ' + (on ? "" : "secondary") + '" data-action="lock-toggle" data-id="' + esc(p[0]) + '">' + (on ? "🔒 " : "🔓 ") + p[1] + "</button>";
          }).join("") + "</div></div>";
      }).join("") + "</div>" +
      '<div class="card" style="margin-top:16px"><h3>Practical checklists</h3>' + checklists().map(function (c) { return toggle("practical:" + c.id, c.title); }).join("") + "</div>" +
      '<div class="card" style="margin-top:16px"><h3>Handbook sections</h3>' + H.data().handbook.map(function (s) { return toggle("handbook:" + s.id, s.title, s.part); }).join("") + "</div>";
    return html;
  }

  function cmdUpdates() {
    var s = status();
    return statusBar() + '<div class="grid grid-2"><div class="card"><h3>Admin bundle generator</h3><p class="muted small">Exports a monthly update bundle (.json) with a SHA-256 checksum and the current schedule, exam and retake dates, lock state, session timelapse, closures, and policy notes. Distribute it offline by email, intranet, AirDrop, or USB.</p>' +
      '<form id="bundleForm"><label class="field">Changelog (one item per line)<textarea name="changelog" rows="3">Monthly curriculum, schedule, and policy refresh.</textarea></label><label class="field">Policy notes<textarea name="policyNotes" rows="3">' + esc(A().update.policyNotes || "") + '</textarea></label><label class="field">Policy revision<input type="text" name="policyRevision" maxlength="30" value="' + esc(A().update.policyRevision) + '"></label></form>' +
      '<div class="btn-row"><button class="btn" data-action="upd-generate">Generate &amp; download bundle</button></div><div id="bundleOut" class="small" style="margin-top:8px"></div></div>' +
      '<div class="card"><h3>Demo &amp; enforcement</h3><p class="muted small">Simulate a device that has missed its monthly update to show the mandatory update gate.</p><div class="btn-row"><button class="btn ' + (A().simulateOverdue ? "" : "secondary") + '" data-action="upd-simulate">' + (A().simulateOverdue ? "Stop 30-day overdue simulation" : "Simulate 30-Day Overdue") + '</button><button class="btn secondary" data-action="upd-sync">Run approved offline sync verification</button></div>' +
      '<p class="muted small" style="margin-top:10px">Current status: <b>' + esc(s.label) + "</b>. Approved sync verification records that the Admin confirmed this device matches the current academy schedule and policy while offline.</p></div></div>" +
      '<div style="margin-top:16px">' + importPanel("cmd") + "</div>";
  }

  function cmdHolidays() {
    var sched = H.schedule();
    var conflicts = C.detectConflicts(sched.items, A());
    var closures = C.allClosures(A());
    var s = A().session;
    var end = C.sessionEnd(s);
    return '<div class="card"><h3>Detected conflicts &amp; suggestions</h3>' + (conflicts.length ? conflicts.map(function (c) {
      return '<div class="conflict' + (c.warningOnly ? " warnonly" : "") + '" data-conflict="' + esc(c.key) + '"><div><b>' + esc(c.title) + '</b> <span class="muted small">· ' + esc(C.fmtDate(c.date)) + "</span><div class=\"small\">" + esc(c.reasons.join("; ")) + "</div></div>" +
        '<div class="btn-row">' + c.suggestions.map(function (sg, i) { return '<button class="btn small ' + (i ? "secondary" : "") + '" data-action="conflict-apply" data-id="' + esc(c.key) + '" data-date="' + esc(sg.date) + '">Apply: ' + esc(sg.label) + "</button>"; }).join("") + "</div></div>";
    }).join("") : '<div class="alert ok">No conflicts. Every scheduled item, exam, practical, and retake falls on an instructional day inside the session window.</div>') +
      '<div class="btn-row" style="margin-top:10px"><button class="btn" data-action="reflow">Auto-Reflow Around Holidays — Preserving Custom Order</button>' + (A().routine && A().routine.lastReflowBackup ? ' <button class="btn secondary" data-action="rt-undo-reflow">Undo Holiday Auto-Reflow</button>' : '') + '</div></div>' +
      '<div class="grid grid-2" style="margin-top:16px"><div class="card"><h3>Add custom county / academy closure</h3><form id="closureForm"><div class="form-grid"><label class="field">Date<input type="date" name="date" required></label><label class="field">Name<input type="text" name="name" maxlength="120" placeholder="e.g., Academy facility closure" required></label><label class="field"><span><input type="checkbox" name="halfDay"> Half-day closure</span></label></div><div class="btn-row"><button class="btn" type="submit">Add closure day</button></div></form>' +
      (A().customClosures.length ? '<ul style="margin-top:10px">' + A().customClosures.map(function (c) { return "<li>" + esc(C.fmtDate(c.date)) + " · " + esc(c.name) + (c.halfDay ? " (half-day)" : "") + ' <button class="btn small secondary" data-action="closure-delete" data-id="' + esc(c.id) + '">Remove</button></li>'; }).join("") + "</ul>" : "") + "</div>" +
      '<div class="card"><h3>Holiday calendar 2026–2028</h3><p class="muted small">Federal, Virginia state, and Fairfax County holidays, plus custom closures. Session window: ' + esc(C.fmtDate(s.startDate)) + " → " + esc(C.fmtDate(end)) + '.</p><div class="table-wrap holiday-list"><table class="data-table"><thead><tr><th>Date</th><th>Holiday</th><th>Scope</th></tr></thead><tbody>' +
      closures.map(function (h) { var inWin = h.date >= s.startDate && h.date <= end; return "<tr" + (inWin ? ' class="in-window"' : "") + "><td>" + esc(C.fmtDate(h.date)) + "</td><td>" + esc(h.name) + (inWin ? ' <span class="chip gold">In session</span>' : "") + "</td><td class=\"small\">" + esc(h.scope) + "</td></tr>"; }).join("") + "</tbody></table></div></div></div>";
  }

  function cmdTimelapse() {
    var s = A().session;
    var t = C.timelapse(H.schedule().items, A());
    return '<div class="card"><h3>Session configuration</h3>' + sessionStructureHtml() + '<form id="sessionForm" style="margin-top:14px"><div class="form-grid">' +
      '<label class="field full">Session name<input type="text" name="name" maxlength="120" value="' + esc(s.name) + '"></label>' +
      '<label class="field">Start date<input type="date" name="startDate" value="' + esc(s.startDate) + '" required></label>' +
      '<label class="field">Duration preset<select id="weeksPreset"><option value="">Custom</option>' + [7, 12, 16, 20, 24, 30].map(function (w) { return '<option value="' + w + '"' + (Number(s.weeks) === w && !s.endDate ? " selected" : "") + ">" + w + "-week session</option>"; }).join("") + "</select></label>" +
      '<label class="field">Deputy School (weeks)<input type="number" name="deputySchoolWeeks" id="deputySchoolWeeks" min="0" max="60" step="1" value="' + esc(s.deputySchoolWeeks) + '" required></label>' +
      '<label class="field">Joint School — Deputies &amp; Police Officers (weeks)<input type="number" name="jointSchoolWeeks" id="jointSchoolWeeks" min="0" max="60" step="1" value="' + esc(s.jointSchoolWeeks) + '" required></label>' +
      '<label class="field">Duration (weeks)<input type="number" name="weeks" id="weeksInput" min="1" max="120" value="' + esc(s.weeks) + '"></label>' +
      '<label class="field">Exact end date (optional override)<input type="date" name="endDate" value="' + esc(s.endDate) + '"></label>' +
      '<label class="field">Daily instructional hours<input type="number" name="dailyHours" min="1" max="16" step="0.5" value="' + esc(s.dailyHours) + '"></label>' +
      '<label class="field">Minimum required curriculum hours<input type="number" name="requiredHours" min="0" max="3000" value="' + esc(s.requiredHours) + '"></label>' +
      '<label class="field">Retake buffer hours<input type="number" name="retakeBufferHours" min="0" max="200" step="0.5" value="' + esc(s.retakeBufferHours) + '"></label>' +
      '</div><div class="btn-row"><button class="btn" type="submit">Save session timelapse</button></div></form></div>' +
      '<div class="card" style="margin-top:16px"><h3>Timelapse calculation</h3><p class="muted small">Session window ' + esc(C.fmtDate(t.start)) + " → " + esc(C.fmtDate(t.end)) + " (" + t.spanDays + " calendar days, " + t.businessDays + " instructional days). Last scheduled item: " + esc(C.fmtDate(t.lastDate)) + ".</p>" + sessionStructureHtml() + capacityBar(t) +
      (t.overflow ? '<div class="alert bad" id="overflowWarn"><b>Timelapse Overflow Warning:</b> ' + overflowText(t) + "</div>" : '<div class="alert ok">Curriculum fits within the session timelapse.</div>') +
      (t.requiredShortfall ? '<div class="alert warn">Scheduled curriculum (' + t.scheduledHours + " h) is below the minimum required " + t.requiredHours + " h.</div>" : "") +
      '<div class="btn-row"><button class="btn" data-action="reflow">Auto-Reflow Around Holidays — Preserving Custom Order</button>' + (A().routine && A().routine.lastReflowBackup ? ' <button class="btn secondary" data-action="rt-undo-reflow">Undo Holiday Auto-Reflow</button>' : '') + '<a class="btn secondary" href="#/commander/holidays">Review holiday conflicts</a></div><div id="reflowLog" class="small"></div></div>';
  }

  function cmdSettings() {
    return '<div class="grid grid-2"><div class="card"><h3>Admin PIN</h3><p class="muted small">The Admin PIN is stored on this device. Change it here whenever you need a new one.</p><form id="pinChangeForm"><label class="field">New PIN (4–12 digits)<input type="password" inputmode="numeric" name="pin" maxlength="12" autocomplete="off"></label><label class="field">Confirm new PIN<input type="password" inputmode="numeric" name="pin2" maxlength="12" autocomplete="off"></label><div class="btn-row"><button class="btn" type="submit">Change PIN</button></div></form></div>' +
      '<div class="card"><h3>Session</h3><p class="muted small">Admin Mode stays active in this browser tab until you exit.</p><div class="btn-row"><button class="btn secondary" data-action="cmd-exit">Exit Admin</button><button class="btn secondary" data-action="cmd-reset-academy">Reset admin data to defaults</button></div></div></div>';
  }

  /* ---------------- Events ---------------- */
  function rerender() { H.route(); updateHeader(); }
  function findAssessment(id) { return A().assessments.filter(function (a) { return a.id === id; })[0]; }

  function handleAction(action, t, id) {
    if (action.indexOf("cmd-") !== 0 && action.indexOf("as-") !== 0 && action.indexOf("lock-") !== 0 && action.indexOf("upd-") !== 0 && action.indexOf("conflict-") !== 0 && action.indexOf("closure-") !== 0 && action !== "reflow" && action !== "rules-save" && action !== "retake-suggest" && action !== "attempts-auto") return false;
    if (action === "cmd-open") { if (commander()) location.hash = "#/commander"; else openPinModal(); return true; }
    if (!commander() && action !== "upd-import-file" && action !== "upd-import-paste") { H.toast("Admin Mode required."); return true; }
    var a;
    switch (action) {
      case "cmd-recruit-view": location.hash = "#/home"; H.toast("Showing Recruit view. Admin Mode stays unlocked."); return true;
      case "cmd-exit": if (window.StaffAccess && window.StaffAccess.clearSessions) window.StaffAccess.clearSessions(); setRole("recruit"); location.hash = "#/home"; rerender(); H.toast("Exited Admin Mode."); return true;
      case "cmd-reset-academy":
        if (confirm("Reset commander data (locks, assessments, session, closures, update status) to defaults?")) { H.state().academy = C.defaultAcademy(); H.save(); rerender(); }
        return true;
      case "as-add": assessmentForm(null, t.getAttribute("data-kind")); return true;
      case "as-edit": a = findAssessment(id); if (a) assessmentForm(a); return true;
      case "as-attempts": a = findAssessment(id); if (a) attemptsForm(a); return true;
      case "as-publish": a = findAssessment(id); if (a) { a.published = !a.published; H.save(); rerender(); H.toast(a.published ? "Assessment published to recruits." : "Assessment unpublished."); } return true;
      case "as-delete": a = findAssessment(id); if (a && confirm('Delete "' + a.title + '"?')) { A().assessments = A().assessments.filter(function (x) { return x.id !== id; }); H.save(); rerender(); } return true;
      case "attempts-auto": {
        a = findAssessment(id); if (!a) return true;
        var w = suggestWindows(a);
        var f = document.getElementById("attemptsForm");
        f.elements.ws2.value = w[2].start; f.elements.we2.value = w[2].end; f.elements.ws3.value = w[3].start; f.elements.we3.value = w[3].end;
        if (!f.elements.d2.value) f.elements.d2.value = w[2].start;
        if (!f.elements.d3.value) f.elements.d3.value = w[3].start;
        return true;
      }
      case "rules-save": {
        var rf = document.getElementById("rulesForm");
        ["written", "practical"].forEach(function (k) {
          ["cooldownDays", "attempt2WindowDays", "attempt3WindowDays", "passThreshold"].forEach(function (fld) { var v = Number(rf.elements[k + "." + fld].value); if (!isNaN(v)) A().retakeRules[k][fld] = v; });
          A().retakeRules[k].remediation = rf.elements[k + ".remediation"].value;
        });
        H.save(); rerender(); H.toast("Retake rules saved."); return true;
      }
      case "retake-suggest": {
        var n = 0;
        A().assessments.forEach(function (x) {
          var sw = suggestWindows(x);
          [2, 3].forEach(function (k) {
            var prev = x.attempts[k - 1];
            if (prev.status === "failed") {
              x.attempts[k].windowStart = sw[k].start; x.attempts[k].windowEnd = sw[k].end;
              if (!x.attempts[k].date) x.attempts[k].date = sw[k].start;
              if (x.attempts[k].status === "pending") x.attempts[k].status = "scheduled";
              n++;
            }
          });
        });
        H.save(); rerender(); H.toast(n ? "Suggested retake windows filled for " + n + " retake(s)." : "No failed attempts need a retake window."); return true;
      }
      case "lock-toggle": C.setLock(A(), id, !A().locks[id]); H.save(); rerender(); return true;
      case "lock-unlock-all": A().locks = {}; H.save(); rerender(); H.toast("All course data unlocked."); return true;
      case "lock-all-units": H.data().units.forEach(function (u) { A().locks["unit:" + u.id] = true; }); H.save(); rerender(); return true;
      case "lock-week": {
        var wk = document.getElementById("lockWeek"); lockWeek = wk ? wk.value : lockWeek;
        var ids = C.unitsForWeek(H.schedule().items, lockWeek);
        ids.forEach(function (u) { C.setLock(A(), "unit:" + u, t.getAttribute("data-v") === "1"); });
        H.save(); rerender(); H.toast((t.getAttribute("data-v") === "1" ? "Locked " : "Unlocked ") + ids.length + " unit(s) linked in week " + lockWeek + "."); return true;
      }
      case "lock-phase": {
        var g = groups().filter(function (x) { return x.id === id; })[0];
        if (g) { var on = t.getAttribute("data-v") === "1"; C.setLock(A(), "module:" + g.id, on); g.units.forEach(function (u) { C.setLock(A(), "unit:" + u, on); }); H.save(); rerender(); }
        return true;
      }
      case "upd-generate": {
        var bf = document.getElementById("bundleForm");
        var changelog = bf ? String(bf.elements.changelog.value || "").split("\n").map(function (s) { return s.trim(); }).filter(Boolean) : [];
        var bundle = C.buildBundle(A(), H.schedule(), { changelog: changelog, policyNotes: bf ? bf.elements.policyNotes.value : undefined, policyRevision: bf ? bf.elements.policyRevision.value : undefined });
        var finishBundle = function (bundle) {
        H.download("fccja-monthly-update-" + bundle.bundleVersion + ".json", bundle);
        var out = document.getElementById("bundleOut");
        if (out) out.innerHTML = "Bundle <b>" + esc(bundle.bundleVersion) + "</b> generated · " + esc(bundle.checksum.slice(0, 27)) + "… · expires " + esc(bundle.expiresAt);
        window.__lastBundle = bundle;
        H.toast("Monthly update bundle downloaded.");
        };
        if (window.FieldSheets && bundle.commanderData && Array.isArray(bundle.commanderData.sheetFiles) && bundle.commanderData.sheetFiles.length) {
          window.FieldSheets.enrichBundle(bundle).then(finishBundle).catch(function () { H.toast("Could not read the attached sheet files. The update bundle was not downloaded."); });
        } else finishBundle(bundle);
        return true;
      }
      case "upd-simulate": A().simulateOverdue = !A().simulateOverdue; H.save(); rerender(); H.toast(A().simulateOverdue ? "30-day overdue simulation on. Switch to Recruit view to see the gate." : "Overdue simulation off."); return true;
      case "upd-sync": C.approvedSync(A()); H.save(); rerender(); H.toast("Approved offline sync verification recorded. 30-day clock restarted."); return true;
      case "upd-import-file":
        H.pickFile(function (obj) { importUpdate(obj); });
        return true;
      case "upd-import-paste": {
        var ta = document.getElementById(id + "Paste");
        var obj = null;
        try { obj = JSON.parse(ta ? ta.value : ""); } catch (e) { H.toast("The pasted text is not valid JSON."); return true; }
        importUpdate(obj); return true;
      }
      case "conflict-apply": {
        var key = id;
        var c = C.detectConflicts(H.schedule().items, A()).filter(function (x) { return x.key === key; })[0];
        if (c && C.applyDate(H.schedule(), A(), c, t.getAttribute("data-date"))) { H.save(); rerender(); H.toast("Suggestion applied: " + c.title + " → " + C.fmtDate(t.getAttribute("data-date"))); }
        return true;
      }
      case "closure-delete": A().customClosures = A().customClosures.filter(function (c) { return c.id !== id; }); H.save(); rerender(); return true;
      case "reflow": {
        var log = C.autoReflowPreserveOrder(H.schedule(), A());
        H.save(); rerender();
        var rl = document.getElementById("reflowLog");
        if (rl) rl.innerHTML = log.length ? "<ul>" + log.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul>" : "Nothing needed to move.";
        H.toast(log.length ? "Auto-reflow moved " + log.length + " item(s)." : "Schedule already fits the session timelapse.");
        return true;
      }
    }
    return true;
  }

  function handleSubmit(f) {
    if (f.id === "pinForm") {
      var pinFd = new FormData(f);
      var pin = String(pinFd.get("pin") || "").trim();
      var er = document.getElementById("pinError");
      var SA = window.StaffAccess;
      if (SA && SA.ensureStaffPins) SA.ensureStaffPins();
      if (!C.pinIsSet(A())) {
        var staffHit = SA && SA.identifyPin ? SA.identifyPin(pin) : null;
        if (staffHit && staffHit.kind === "staff") { completePinSignIn(staffHit.id); return true; }
        var pin2 = String(pinFd.get("pin2") || "").trim();
        if (!/^\d{4,12}$/.test(pin)) { if (er) er.textContent = "PIN must be 4–12 digits."; return true; }
        if (pin !== pin2) { if (er) er.textContent = "PINs do not match."; return true; }
        if (SA && SA.staffPinTaken && SA.staffPinTaken(pin)) { if (er) er.textContent = "That PIN is already assigned to a staff member. Choose a different Main Admin PIN."; return true; }
        C.setPin(A(), pin); H.save();
        completePinSignIn("", "Admin PIN saved. ");
        return true;
      }
      var hit = SA && SA.identifyPin ? SA.identifyPin(pin) : (C.checkPin(A(), pin) ? { kind: "admin" } : null);
      if (hit && hit.kind === "admin") {
        if (String(A().pin).indexOf("sha256:") !== 0) { C.setPin(A(), pin); H.save(); }
        completePinSignIn("");
      } else if (hit && hit.kind === "staff") {
        completePinSignIn(hit.id);
      } else if (er) er.textContent = "Incorrect PIN.";
      return true;
    }
    if (!commander() && ["assessForm", "attemptsForm", "closureForm", "sessionForm", "pinChangeForm"].indexOf(f.id) >= 0) return true;
    var fd = new FormData(f);
    if (f.id === "assessForm") {
      var id = f.getAttribute("data-id");
      var existing = id ? findAssessment(id) : null;
      var obj = C.normalizeAssessment({
        id: existing ? existing.id : H.uid("as"), kind: fd.get("kind"), title: String(fd.get("title") || "").trim() || "Assessment", week: fd.get("week"), day: fd.get("day"), date: fd.get("date") || "",
        start: fd.get("start"), end: fd.get("end"), location: fd.get("location"), passThreshold: fd.get("passThreshold"), checklistId: fd.get("checklistId"), unitId: fd.get("unitId"), published: !!fd.get("published"),
        attempts: existing ? existing.attempts : undefined,
        done: existing ? existing.done : undefined, category: existing ? existing.category : "", notes: existing ? existing.notes : ""
      });
      if (existing) A().assessments = A().assessments.map(function (x) { return x.id === id ? obj : x; }); else A().assessments.push(obj);
      H.save(); H.closeModal(); rerender(); H.toast("Assessment saved.");
      return true;
    }
    if (f.id === "attemptsForm") {
      var aa = findAssessment(f.getAttribute("data-id"));
      if (aa) {
        [1, 2, 3].forEach(function (n) {
          var at = aa.attempts[n];
          at.status = fd.get("s" + n) || "pending";
          at.score = fd.get("c" + n) === null ? "" : String(fd.get("c" + n));
          at.date = fd.get("d" + n) || "";
          if (n > 1) { at.windowStart = fd.get("ws" + n) || ""; at.windowEnd = fd.get("we" + n) || ""; }
          at.notes = fd.get("n" + n) || "";
        });
        H.save();
      }
      H.closeModal(); rerender(); H.toast("Attempts saved.");
      return true;
    }
    if (f.id === "closureForm") {
      var d = fd.get("date"), nm = String(fd.get("name") || "").trim();
      if (C.parseISO(d) && nm) { A().customClosures.push({ id: H.uid("cl"), date: d, name: nm, halfDay: !!fd.get("halfDay") }); H.save(); rerender(); H.toast("Closure day added."); }
      return true;
    }
    if (f.id === "sessionForm") {
      var s = A().session;
      s.name = String(fd.get("name") || s.name);
      if (C.parseISO(fd.get("startDate"))) s.startDate = fd.get("startDate");
      var dep = Number(fd.get("deputySchoolWeeks")), joint = Number(fd.get("jointSchoolWeeks"));
      if (!Number.isInteger(dep) || !Number.isInteger(joint) || dep < 0 || joint < 0 || dep > 60 || joint > 60 || dep + joint < 1) {
        H.toast("Enter whole weeks (0–60) for Deputy School and Joint School."); return true;
      }
      var phasesChanged = dep !== Number(s.deputySchoolWeeks) || joint !== Number(s.jointSchoolWeeks);
      s.deputySchoolWeeks = dep;
      s.jointSchoolWeeks = joint;
      s.weeks = Math.max(1, Number(fd.get("weeks")) || s.weeks);
      if (phasesChanged && s.weeks !== dep + joint) s.weeks = dep + joint;
      s.endDate = C.parseISO(fd.get("endDate")) ? fd.get("endDate") : "";
      s.dailyHours = Number(fd.get("dailyHours")) || s.dailyHours;
      s.requiredHours = Number(fd.get("requiredHours")) || 0;
      s.retakeBufferHours = Number(fd.get("retakeBufferHours")) || 0;
      H.save(); rerender(); H.toast("Session timelapse saved.");
      return true;
    }
    if (f.id === "pinChangeForm") {
      var p1 = String(fd.get("pin") || ""), p2 = String(fd.get("pin2") || "");
      if (!/^\d{4,12}$/.test(p1)) { H.toast("PIN must be 4–12 digits."); return true; }
      if (p1 !== p2) { H.toast("PINs do not match."); return true; }
      if (window.StaffAccess && window.StaffAccess.staffPinTaken && window.StaffAccess.staffPinTaken(p1)) { H.toast("That PIN is already assigned to a staff member. Choose a different Main Admin PIN."); return true; }
      C.setPin(A(), p1); H.save(); H.toast("Admin PIN changed.");
      return true;
    }
    return false;
  }

  /* ---------------- Route integration ---------------- */
  function guard(route) {
    if (gateActive() && route.name !== "updates") { renderGate(); return true; }
    switch (route.name) {
      case "recruit-intake": if (window.SessionRecruits) { window.SessionRecruits.renderIntake(); return true; } return false;
      case "commander": viewCommander(route.a); return true;
      case "practicals": viewPracticals(route.a); return true;
      case "assessments": viewAssessments(); return true;
      case "updates": viewUpdates(); return true;
      case "unit": {
        var uid = route.a, tab = route.b || "notes";
        if (unitLocked(uid)) { H.main().innerHTML = lockedCard("This study unit"); return true; }
        if (tab === "quiz" && (keyLocked("quizzes") || keyLocked("quiz:" + uid))) { H.main().innerHTML = lockedCard("The quiz for this unit"); return true; }
        if (tab === "cards" && (keyLocked("flashcards") || keyLocked("cards:" + uid))) { H.main().innerHTML = lockedCard("The flashcards for this unit"); return true; }
        if (tab === "notes" && keyLocked("notes:" + uid)) { H.main().innerHTML = lockedCard("The study notes for this unit"); return true; }
        return false;
      }
      case "exams": if (keyLocked("quizzes")) { H.main().innerHTML = lockedCard("Practice exams"); return true; } return false;
      case "flashcards":
        if (keyLocked("flashcards")) { H.main().innerHTML = lockedCard("Flashcards"); return true; }
        if (route.a && (unitLocked(route.a) || keyLocked("cards:" + route.a))) { H.main().innerHTML = lockedCard("The flashcards for this unit"); return true; }
        return false;
      case "videos": if (keyLocked("videos")) { H.main().innerHTML = lockedCard("The Videos Library"); return true; } return false;
      case "reference": if (keyLocked("handbook")) { H.main().innerHTML = lockedCard("The handbook"); return true; } return false;
    }
    return false;
  }

  function afterRender(route) {
    updateHeader();
    var main = H.main();
    if (gateActive()) return;
    if (route.name === "home" || route.name === "settings") {
      var holder = document.createElement("div");
      holder.innerHTML = statusBar();
      main.insertBefore(holder.firstChild, main.firstChild);
    }
    if (route.name === "home") {
      var grid = main.querySelector(".grid.grid-3");
      if (grid) {
        grid.insertAdjacentHTML("beforeend",
          '<a class="feature" href="#/practicals"><h3>Practical Checklists</h3><p>Firearms qualification, EVOC, defensive tactics, patrol and jail scenarios, report writing, PT/fitness, and traffic direction & foot pursuit checklists linked to practical assessments.</p></a>' +
          '<a class="feature" href="#/assessments"><h3>Exam &amp; Practical Schedule</h3><p>Published written exam and practical dates, pass thresholds, and 2nd/3rd attempt retake windows.</p></a>' +
          '<a class="feature" href="#/updates"><h3>Monthly Offline Update</h3><p>30-day update status, countdown, and monthly update bundle import.</p></a>' +
          '<a class="feature" href="#/commander"><h3>Admin Console</h3><p>Instructor / Admin Mode: scheduling, retakes, locks, monthly updates, holidays, and session timelapse.</p></a>');
      }
    }
    if (route.name === "study") {
      main.querySelectorAll(".unit-card").forEach(function (card) {
        var href = card.getAttribute("href") || "";
        var id = decodeURIComponent(href.replace("#/unit/", ""));
        if (unitLocked(id)) {
          var div = document.createElement("div");
          div.className = "unit-card locked";
          div.innerHTML = '<div class="unit-num">🔒</div><div><h3>' + esc((card.querySelector("h3") || {}).textContent || "") + "</h3><p>" + esc((card.querySelector("p") || {}).textContent || "") + '</p><div class="unit-meta">' + lockBadge() + "</div></div>";
          var videoWrapper = card.parentElement;
          if (videoWrapper && videoWrapper.classList.contains("unit-video-card")) videoWrapper.replaceWith(div);
          else card.replaceWith(div);
        } else if (commander() && C.unitLocked(A(), id, groups())) {
          var meta = card.querySelector(".unit-meta");
          if (meta) meta.insertAdjacentHTML("beforeend", '<span class="chip lock-chip">🔒 Locked for recruits</span>');
        }
      });
    }
    if (route.name === "schedule") {
      var head = main.querySelector(".page-head");
      var holder2 = document.createElement("div");
      holder2.innerHTML = schedulePanel();
      if (head && head.nextSibling) main.insertBefore(holder2.firstChild, head.nextSibling); else main.appendChild(holder2.firstChild);
    }
    if (route.name === "exams") {
      var sel = document.getElementById("examScope");
      if (sel && !commander()) Array.prototype.slice.call(sel.options).forEach(function (o) { if (C.unitLocked(A(), o.value, groups()) || C.locked(A(), "quiz:" + o.value)) o.remove(); });
      var head2 = main.querySelector(".page-head");
      if (head2) head2.insertAdjacentHTML("afterend", '<p><a class="btn secondary small" href="#/assessments">View scheduled written exams &amp; retake windows</a></p>');
    }
    if (route.name === "flashcards") {
      var ds = document.getElementById("deckUnit");
      if (ds && !commander()) Array.prototype.slice.call(ds.options).forEach(function (o) { if (o.value !== "all" && (C.unitLocked(A(), o.value, groups()) || C.locked(A(), "cards:" + o.value))) o.remove(); });
    }
    if (route.name === "reference" && !commander()) {
      var secs = main.querySelectorAll(".ref-section");
      var idx = 0;
      H.data().handbook.forEach(function (s) {
        // sections render in order, skipping those filtered by search; match by title
      });
      secs.forEach(function (sec) {
        var title = (sec.querySelector("h3") || {}).textContent;
        var s = H.data().handbook.filter(function (x) { return x.title === title; })[0];
        if (s && C.locked(A(), "handbook:" + s.id)) sec.outerHTML = '<section class="card ref-section locked"><h3>' + esc(s.title) + "</h3>" + lockBadge() + "</section>";
      });
    }
    if (route.name === "settings") {
      main.insertAdjacentHTML("beforeend", '<div class="card" style="margin-top:16px"><h2>Admin Mode</h2><p class="muted">Instructors and admins manage exam scheduling, retakes, locks, monthly updates, and the session timelapse.</p><div class="btn-row"><button class="btn secondary" data-action="cmd-open">' + (commander() ? "Open Admin Console" : "Enter Admin Mode") + "</button></div></div>");
    }
  }

  function deckFilter(cards) {
    if (commander()) return cards;
    return cards.filter(function (x) { var id = x.u.id; return !(C.unitLocked(A(), id, groups()) || C.locked(A(), "cards:" + id)); });
  }
  function questionFilter(items) {
    if (commander()) return items;
    return items.filter(function (x) { var id = x.unit.id; return !(C.unitLocked(A(), id, groups()) || C.locked(A(), "quiz:" + id)); });
  }

  window.AcademyUI = {
    init: function (host) {
      H = host;
      window.AcademyHost = host;
      var hostState = H.state();
      C.migrateStoredState(hostState);
      H.save();
      updateHeader();
      document.addEventListener("input", function (e) {
        var el = e.target;
        if (el && (el.id === "deputySchoolWeeks" || el.id === "jointSchoolWeeks")) {
          var dp = document.getElementById("deputySchoolWeeks"), jp = document.getElementById("jointSchoolWeeks");
          var wi = document.getElementById("weeksInput");
          if (dp && jp && wi && dp.value !== "" && jp.value !== "") {
            var total = Number(dp.value) + Number(jp.value);
            if (total >= 1) wi.value = String(total);
          }
        }
      });
      document.addEventListener("change", function (e) {
        var el = e.target;
        if (el && el.getAttribute && el.getAttribute("data-check")) {
          var k = el.getAttribute("data-check");
          if (el.checked) A().checklistDone[k] = true; else delete A().checklistDone[k];
          H.save();
          var cid = k.split(":")[0];
          viewChecklist(cid);
        }
        if (el && el.id === "weeksPreset" && el.value === "30") {
          var dp = document.getElementById("deputySchoolWeeks"), jp = document.getElementById("jointSchoolWeeks");
          if (dp) dp.value = "4"; if (jp) jp.value = "26";
        }
        if (el && el.id === "weeksPreset" && el.value) { var wi = document.getElementById("weeksInput"); if (wi) wi.value = el.value; var ed = document.querySelector('#sessionForm input[name="endDate"]'); if (ed) ed.value = ""; }
        if (el && el.id === "lockWeek") lockWeek = el.value;
      });
    },
    guard: guard,
    afterRender: afterRender,
    handleAction: handleAction,
    handleSubmit: handleSubmit,
    deckFilter: deckFilter,
    questionFilter: questionFilter,
    isCommander: commander,
    openPinModal: openPinModal,
    completePinSignIn: completePinSignIn,
    unitLocked: unitLocked,
    applyBundleObject: applyBundleObject,
    navActive: function (name) { return name; }
  };
})();
