/* Fairfax County Criminal Justice Academy Prep — stage-based recruit equipment carry checklist. */
(function () {
  "use strict";
  var C = window.AcademyCore;
  var H = null;
  var reminderContent = null;
  var CHECKS = "fccja-equipment-daily-checks-v1";
  var viewed = null, lastActive = null, editingStage = null, editingItem = null;
  var memoryChecks = {};

  function uid(prefix) { return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8); }
  function copy(v) { return JSON.parse(JSON.stringify(v)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function text(v, max) { return String(v == null ? "" : v).trim().slice(0, max); }

  function defaults() {
    var stages = [
      ["Orientation & Classroom Basics", [
        ["Academy ID / badge holder", "Keep visible as directed by academy staff."],
        ["Black ink pens ×2", "Carry two pens for notes, forms, and reports."],
        ["Spiral notebook / legal pad", ""],
        ["Virginia Code / Study Binder", "Bring the binder to every training day."],
        ["Water bottle", "Fill before reporting."],
        ["Watch with seconds", ""],
        ["Clean academy polo/khakis or issued recruit uniform", ""],
        ["Belt", ""],
        ["Polished black boots/shoes", ""]
      ]],
      ["PT, Drill & Inspection Gear", [
        ["Academy PT shirt & shorts/sweats", ""],
        ["Running shoes", ""],
        ["Extra socks & towel", ""],
        ["Garment bag / spare uniform", "Keep the spare uniform clean and pressed."],
        ["Boot polish kit / lint roller", ""],
        ["Whistle / inspection notebook", ""]
      ]],
      ["Control Tactics & Defensive Tactics", [
        ["Mouthguard", "Keep in a clean protective case."],
        ["Groin protection / athletic cup", ""],
        ["Training gear / mat shoes or grappling attire", "Follow the Control Tactics mat protocol."],
        ["Training handcuffs & key", "Carry training equipment only."],
        ["Knee pads", "Carry if issued.", false],
        ["Extra hydration", "Bring an additional water bottle or refill supply."]
      ]],
      ["Duty Belt, Firearms & Range Issued", [
        ["Full duty belt & keepers", ""],
        ["Issued holster & mag pouches", ""],
        ["Eye protection & ear protection", "Required for range training."],
        ["Range bag", ""],
        ["Cleaning kit", ""],
        ["Tactical flashlight", "Check that the light works before reporting."],
        ["Baton / OC inert trainer", "Use only academy-issued training equipment."],
        ["Radio holder", ""]
      ]],
      ["EVOC, Scenarios & Field Practicals", [
        ["Traffic safety vest", ""],
        ["Clipboard & field citation/report forms", "Use training forms supplied or approved by the academy."],
        ["Reflective gear", ""],
        ["Rain jacket / weather layer", ""],
        ["Spare batteries", "Bring the sizes used by your issued equipment."],
        ["Scenario gear bag", ""],
        ["Tourniquet / IFAK", "Carry if issued; inspect before practicals.", false]
      ]]
    ];
    return {
      version: 1,
      activeStageId: "eq-stage-1",
      stages: stages.map(function (s, i) {
        return {
          id: "eq-stage-" + (i + 1),
          name: s[0],
          items: s[1].map(function (it, j) {
            return { id: "eq-s" + (i + 1) + "-" + (j + 1), name: it[0], note: it[1] || "", required: it[2] !== false };
          })
        };
      })
    };
  }

  function normalize(raw) {
    if (!raw || typeof raw !== "object" || !Array.isArray(raw.stages) || !raw.stages.length) return defaults();
    var stageIds = Object.create(null), itemIds = Object.create(null);
    var stages = [];
    raw.stages.forEach(function (s, i) {
      if (!s || typeof s !== "object" || !text(s.name, 100)) return;
      var sid = text(s.id, 80) || "eq-stage-import-" + (i + 1);
      while (stageIds[sid]) sid += "-x";
      stageIds[sid] = true;
      var items = [];
      (Array.isArray(s.items) ? s.items : []).forEach(function (it, j) {
        if (!it || typeof it !== "object" || !text(it.name, 160)) return;
        var iid = text(it.id, 80) || sid + "-item-" + (j + 1);
        while (itemIds[iid]) iid += "-x";
        itemIds[iid] = true;
        items.push({ id: iid, name: text(it.name, 160), note: text(it.note, 240), required: it.required !== false });
      });
      stages.push({ id: sid, name: text(s.name, 100), items: items });
    });
    if (!stages.length) return defaults();
    var out = { version: 1, activeStageId: stageIds[raw.activeStageId] ? raw.activeStageId : stages[0].id, stages: stages };
    if (raw.updatedAt) out.updatedAt = text(raw.updatedAt, 40);
    return out;
  }

  function commander() { return !!(window.AcademyUI && window.AcademyUI.isCommander && window.AcademyUI.isCommander()); }
  function canEdit() {
    if (!commander() || !window.StaffAccess) return false;
    return window.StaffAccess.canAdminTab("full") || window.StaffAccess.canAdminTab("reminders");
  }
  function v4() {
    var a = H.state().academy;
    if (!a.v4 || typeof a.v4 !== "object") a.v4 = {};
    return a.v4;
  }
  function data() { return normalize(v4().equipmentChecklist); }
  function indexOf(d, id) {
    for (var i = 0; i < d.stages.length; i++) if (d.stages[i].id === id) return i;
    return -1;
  }
  function label(s, i) { return "Stage " + (i + 1) + " — " + s.name; }
  function gated() {
    return !commander() && C.updateStatus(H.state().academy).status === "overdue";
  }

  function checks() {
    var out = Object.create(null);
    try {
      var raw = JSON.parse(localStorage.getItem(CHECKS) || "null");
      var src = raw && typeof raw === "object" ? raw : {};
      Object.keys(src).forEach(function (k) { if (src[k] === true) out[k] = true; });
    } catch (e) {
      Object.keys(memoryChecks).forEach(function (k) { out[k] = memoryChecks[k]; });
    }
    return out;
  }
  function saveChecks(c) {
    memoryChecks = c;
    try { localStorage.setItem(CHECKS, JSON.stringify(c)); return true; }
    catch (e) { H.toast("Could not save daily checks on this device."); return false; }
  }
  function cumulative(d, idx) {
    return d.stages.slice(0, idx + 1).reduce(function (all, s) { return all.concat(s.items); }, []);
  }
  function counts(items) {
    var c = checks();
    var packed = items.filter(function (it) { return !!c[it.id]; }).length;
    var missingRequired = items.filter(function (it) { return it.required && !c[it.id]; }).length;
    return { packed: packed, total: items.length, pct: items.length ? Math.round(packed / items.length * 100) : 0, missingRequired: missingRequired };
  }
  function recruitIndex(d) {
    if (lastActive !== d.activeStageId) { viewed = null; lastActive = d.activeStageId; }
    var i = viewed ? indexOf(d, viewed) : -1;
    if (i < 0) i = Math.max(0, indexOf(d, d.activeStageId));
    return i;
  }
  function btn(action, content, id, cls, extra) {
    return '<button type="button" class="btn small ' + (cls || "secondary") + '" data-eq="' + action + '"' +
      (id != null ? ' data-eq-id="' + esc(id) + '"' : "") + (extra || "") + ">" + content + "</button>";
  }
  function requirement(it) {
    return '<span class="eq-tag ' + (it.required ? "eq-required" : "eq-optional") + '">' + (it.required ? "Required" : "Optional") + "</span>";
  }

  function recruitItems(items, c) {
    if (!items.length) return '<p class="eq-empty">No additional equipment is listed for this stage.</p>';
    return '<ul class="eq-list">' + items.map(function (it) {
      var done = !!c[it.id];
      return '<li><label class="eq-item' + (done ? " is-packed" : "") + '"><input type="checkbox" data-eq-check="' + esc(it.id) + '"' + (done ? " checked" : "") + '>' +
        '<span class="eq-item-copy"><span class="eq-item-name">' + esc(it.name) + "</span>" +
        (it.note ? '<span class="eq-note">' + esc(it.note) + "</span>" : "") + "</span>" + requirement(it) + "</label></li>";
    }).join("") + "</ul>";
  }

  function recruitHtml() {
    var d = data();
    var idx = recruitIndex(d);
    var active = Math.max(0, indexOf(d, d.activeStageId));
    var s = d.stages[idx];
    var c = checks();
    var n = counts(cumulative(d, idx));
    var relation = idx === active ? "Current active stage" : idx > active ? "Preview — upcoming stage" : "Previous stage";
    var html = '<div id="equipmentChecklist" class="eq-panel">' +
      '<div class="eq-head"><div><div class="eq-eyebrow">Daily pack check</div><h2>Equipment Carry Checklist</h2>' +
      '<p class="eq-intro">Equipment builds as training progresses. Check everything you need to carry before reporting.</p></div>' +
      (canEdit() ? '<a class="btn small eq-light" href="#/commander/reminders">Edit Equipment Checklist</a>' : "") + "</div>";
    html += '<div class="eq-body"><div class="eq-stages" role="group" aria-label="Equipment stages">' + d.stages.map(function (st, i) {
      return '<button type="button" class="eq-stage' + (i === idx ? " selected" : "") + (i === active ? " active" : "") + '" data-eq="view-stage" data-eq-id="' + esc(st.id) + '" aria-pressed="' + (i === idx) + '" title="' + esc(label(st, i)) + '">' +
        "<strong>Stage " + (i + 1) + "</strong>" + (i === active ? '<span class="eq-current">Active</span>' : "") + "<span>" + esc(st.name) + "</span></button>";
    }).join("") + "</div>";
    html += '<div class="eq-selected"><div><span class="eq-status' + (idx === active ? " active" : "") + '">' + relation + "</span><h3>" + esc(label(s, idx)) + "</h3></div>" +
      (idx !== active ? btn("return-active", "Return to Active Stage") : "") + "</div>";
    html += '<div class="eq-progress-box"><div class="eq-progress-top"><div><strong id="eqProgressText" aria-live="polite">' + n.packed + " / " + n.total + ' packed</strong><span class="eq-muted" id="eqRequiredText">' + requiredText(n) + "</span></div>" +
      btn("reset-checks", "Reset Daily Checks") + '</div><div class="eq-progress" id="eqProgress" role="progressbar" aria-label="Equipment packed" aria-valuemin="0" aria-valuemax="' + n.total + '" aria-valuenow="' + n.packed + '"><span style="width:' + n.pct + '%"></span></div>' +
      '<p class="eq-help">Your checks are saved on this device. Use Reset Daily Checks each morning to start a new pack check.</p></div>';
    html += '<section class="eq-group eq-new" id="eqAdded"><div class="eq-group-head"><h3>' + (idx === 0 ? "Added in Stage 1" : "Added in Stage " + (idx + 1)) + '</h3><span class="eq-tag eq-newtag">' + s.items.length + (s.items.length === 1 ? " new item" : " new items") + "</span></div>" +
      recruitItems(s.items, c) + "</section>";
    if (idx > 0) {
      var carried = cumulative(d, idx - 1);
      html += '<section class="eq-group eq-carried" id="eqCarried"><div class="eq-group-head"><h3>Carried Forward from Earlier Stages (' + (idx === 1 ? "Stage 1" : "Stages 1 to " + idx) + ')</h3><span class="eq-tag">' + carried.length + " items</span></div>" +
        d.stages.slice(0, idx).map(function (st, i) {
          return st.items.length ? '<div class="eq-subgroup"><h4>' + esc(label(st, i)) + "</h4>" + recruitItems(st.items, c) + "</div>" : "";
        }).join("") + (!carried.length ? '<p class="eq-empty">No equipment from earlier stages.</p>' : "") + "</section>";
    }
    html += "</div></div>";
    return html;
  }
  function requiredText(n) {
    if (!n.total) return "No equipment listed";
    return n.missingRequired ? n.missingRequired + (n.missingRequired === 1 ? " required item remaining" : " required items remaining") : "All required items packed";
  }
  function updateProgress() {
    var root = document.getElementById("equipmentChecklist");
    if (!root) return;
    var d = data(), c = checks();
    var n = counts(cumulative(d, recruitIndex(d)));
    root.querySelector("#eqProgressText").textContent = n.packed + " / " + n.total + " packed";
    root.querySelector("#eqRequiredText").textContent = requiredText(n);
    var p = root.querySelector("#eqProgress");
    p.setAttribute("aria-valuenow", String(n.packed));
    p.setAttribute("aria-valuemax", String(n.total));
    p.firstElementChild.style.width = n.pct + "%";
    root.querySelectorAll("[data-eq-check]").forEach(function (el) {
      el.checked = !!c[el.getAttribute("data-eq-check")];
      el.closest(".eq-item").classList.toggle("is-packed", el.checked);
    });
  }

  function renderRecruit() {
    H.main().innerHTML = H.pageHead("Recruit Reminders", "Reminders & Equipment Checklist", "Review your academy reminders and prepare the full equipment load for your training stage.") +
      recruitHtml() + '<div class="eq-reminders" id="eqReminders">' + (reminderContent ? reminderContent() : "") + "</div>";
    showSelectedStage();
  }
  function showSelectedStage() {
    var list = document.querySelector("#equipmentChecklist .eq-stages");
    var selected = list && list.querySelector(".eq-stage.selected");
    if (!list || !selected || list.scrollWidth <= list.clientWidth) return;
    list.scrollLeft = Math.max(0, selected.offsetLeft - list.offsetLeft - 4);
  }

  function itemForm(kind, it) {
    var edit = kind === "save-item";
    return '<form class="eq-form" action="javascript:void(0)" data-eq-form="' + kind + '"' + (it ? ' data-eq-id="' + esc(it.id) + '"' : "") + ">" +
      '<label class="field eq-grow">' + (edit ? "Equipment item" : "New equipment item") + '<input type="text" name="name" maxlength="160" required value="' + esc(it ? it.name : "") + '" placeholder="e.g., Reflective gloves"></label>' +
      '<label class="field eq-grow">Carry note (optional)<input type="text" name="note" maxlength="240" value="' + esc(it ? it.note : "") + '" placeholder="Short instruction for recruits"></label>' +
      '<label class="field">Requirement<select name="required"><option value="yes"' + (!it || it.required ? " selected" : "") + '>Required</option><option value="no"' + (it && !it.required ? " selected" : "") + ">Optional</option></select></label>" +
      '<div class="eq-form-actions"><button type="submit" class="btn small">' + (edit ? "Save Item" : "+ Add Item") + "</button>" + (edit ? btn("cancel-item", "Cancel") : "") + "</div></form>";
  }

  function adminInnerHtml() {
    var d = data();
    if (!canEdit()) {
      var ai = Math.max(0, indexOf(d, d.activeStageId));
      return '<h2>Recruit Equipment Carry Checklist</h2><p class="muted">Current active stage: <strong>' + esc(label(d.stages[ai], ai)) + '</strong>. Only Full Admin and staff with Reminders access can edit this checklist.</p><a class="btn secondary small" href="#/reminders">View Equipment Checklist</a>';
    }
    var idx = editingStage ? indexOf(d, editingStage) : -1;
    if (idx < 0) idx = Math.max(0, indexOf(d, d.activeStageId));
    var s = d.stages[idx];
    editingStage = s.id;
    var html = '<div class="eq-admin-head"><div><div class="eq-admin-eyebrow">Recruit Reminders</div><h2>Recruit Equipment Carry Checklist</h2><p class="muted small">Manage the equipment recruits carry at each training stage. Each stage adds to all earlier stages.</p></div><a class="btn secondary small" href="#/reminders">View Recruit Checklist</a></div>';
    html += '<form class="eq-active-form" action="javascript:void(0)" data-eq-form="active"><label class="field">Current Active Stage<select name="activeStageId" id="eqActiveStage">' +
      d.stages.map(function (st, i) { return '<option value="' + esc(st.id) + '"' + (st.id === d.activeStageId ? " selected" : "") + ">" + esc(label(st, i)) + "</option>"; }).join("") +
      '</select></label><p class="muted small">Recruits open this stage by default. Changes are saved on this device; distribute them to other devices with a <a href="#/updates">Monthly Update Bundle</a>.</p></form>';

    html += '<div class="eq-admin-grid"><div class="eq-stage-manager"><h3>Training stages</h3><ol class="eq-stage-list">' + d.stages.map(function (st, i) {
      return '<li class="' + (st.id === s.id ? "selected" : "") + '"><button type="button" class="eq-stage-select" data-eq="edit-stage" data-eq-id="' + esc(st.id) + '" aria-pressed="' + (st.id === s.id) + '"><strong>' + esc(label(st, i)) + "</strong><small>" + st.items.length + (st.items.length === 1 ? " item" : " items") + (st.id === d.activeStageId ? " · Active stage" : "") + "</small></button>" +
        '<div class="eq-order">' +
        btn("stage-up", "↑", st.id, "secondary", ' aria-label="Move ' + esc(label(st, i)) + ' up"' + (i === 0 ? " disabled" : "")) +
        btn("stage-down", "↓", st.id, "secondary", ' aria-label="Move ' + esc(label(st, i)) + ' down"' + (i === d.stages.length - 1 ? " disabled" : "")) +
        "</div></li>";
    }).join("") + '</ol><form class="eq-add-stage" action="javascript:void(0)" data-eq-form="add-stage"><label class="field">New stage name<input type="text" name="name" maxlength="100" required placeholder="e.g., Field Training Preparation"></label><button type="submit" class="btn small gold">+ Add Stage</button></form></div>';

    html += '<div class="eq-stage-editor"><div class="eq-editor-top"><h3>Edit ' + esc(label(s, idx)) + "</h3>" +
      (s.id === d.activeStageId ? '<span class="chip ok">Current active stage</span>' : btn("set-active", "Set as Active Stage", s.id)) + "</div>" +
      '<form class="eq-rename" action="javascript:void(0)" data-eq-form="rename-stage" data-eq-id="' + esc(s.id) + '"><label class="field">Stage name<input type="text" name="name" maxlength="100" required value="' + esc(s.name) + '"></label><button type="submit" class="btn small secondary">Rename Stage</button>' +
      btn("stage-delete", "Delete Stage", s.id, "danger", d.stages.length === 1 ? " disabled" : "") + "</form>" +
      '<ul class="eq-admin-items">' + s.items.map(function (it, i) {
        if (editingItem === it.id) return '<li class="eq-editing">' + itemForm("save-item", it) + "</li>";
        return '<li class="eq-admin-item"><div class="eq-admin-copy"><strong>' + esc(it.name) + "</strong>" + (it.note ? '<span class="eq-note">' + esc(it.note) + "</span>" : "") + "</div>" +
          '<div class="eq-item-actions">' + btn("toggle-item", it.required ? "Required" : "Optional", it.id, it.required ? "eq-toggle-required" : "secondary", ' aria-label="' + esc(it.name) + ": " + (it.required ? "Required" : "Optional") + '. Toggle requirement" title="Toggle Required / Optional"') +
          btn("item-edit", "Edit", it.id, "secondary", ' aria-label="Edit ' + esc(it.name) + '"') +
          btn("item-delete", "Delete", it.id, "danger", ' aria-label="Delete ' + esc(it.name) + '"') + "</div></li>";
      }).join("") + "</ul>" + (!s.items.length ? '<p class="eq-empty">No equipment in this stage yet. Add the first item below.</p>' : "") +
      '<div class="eq-add-item"><h3>Add equipment to Stage ' + (idx + 1) + "</h3>" + itemForm("add-item", null) + "</div></div></div>";
    html += '<div class="eq-admin-foot"><span class="muted small">Restore the five default stages and their equipment. Recruit daily checks are personal and are never included in update bundles.</span>' +
      btn("reset-default", "Reset to Default Checklist", null, "danger") + "</div>";
    return html;
  }
  function adminHtml() {
    return '<section class="section-card' + (canEdit() ? " eq-admin" : "") + '" id="equipmentChecklistAdmin">' + adminInnerHtml() + "</section>";
  }

  function rerenderAdmin() {
    var el = document.getElementById("equipmentChecklistAdmin");
    if (!el) return;
    var y = window.scrollY;
    var prevH = el.offsetHeight;
    if (prevH > 0) el.style.minHeight = prevH + "px";
    el.className = "section-card" + (canEdit() ? " eq-admin" : "");
    el.innerHTML = adminInnerHtml();
    el.style.minHeight = "";
    window.scrollTo(0, y);
    if (window.requestAnimationFrame) window.requestAnimationFrame(function () { window.scrollTo(0, y); });
  }
  function rerenderRecruit() {
    var el = document.getElementById("equipmentChecklist");
    if (el) { el.outerHTML = recruitHtml(); showSelectedStage(); }
  }
  function commit(d, message) {
    if (!canEdit()) { H.toast("You do not have permission to edit the equipment checklist."); return false; }
    var v = v4();
    var had = Object.prototype.hasOwnProperty.call(v, "equipmentChecklist");
    var previous = v.equipmentChecklist;
    d.updatedAt = new Date().toISOString();
    v.equipmentChecklist = normalize(d);
    if (H.save() === false) {
      if (had) v.equipmentChecklist = previous; else delete v.equipmentChecklist;
      rerenderAdmin();
      return false;
    }
    rerenderAdmin();
    if (message) H.toast(message);
    return true;
  }

  function onClick(e) {
    var t = e.target.closest && e.target.closest("[data-eq]");
    if (!t || !H) return;
    e.preventDefault();
    var action = t.getAttribute("data-eq");
    var id = t.getAttribute("data-eq-id");
    var d = data();
    if (action === "view-stage" || action === "return-active") {
      viewed = action === "return-active" || id === d.activeStageId ? null : id;
      rerenderRecruit();
      var root = document.getElementById("equipmentChecklist");
      var selected = root && root.querySelector('.eq-stage[aria-pressed="true"]');
      if (selected) selected.focus({ preventScroll: true });
      return;
    }
    if (action === "reset-checks") {
      saveChecks(Object.create(null));
      updateProgress();
      H.toast("Daily equipment checks reset.");
      return;
    }
    if (!canEdit()) { H.toast("You do not have permission to edit the equipment checklist."); return; }
    var si = indexOf(d, editingStage);
    var stage = si >= 0 ? d.stages[si] : null;
    var target = indexOf(d, id);
    if (action === "edit-stage") { editingStage = id; editingItem = null; rerenderAdmin(); return; }
    if (action === "item-edit") {
      editingItem = id; rerenderAdmin();
      var input = document.querySelector('[data-eq-form="save-item"] input[name="name"]');
      if (input) input.focus({ preventScroll: true });
      return;
    }
    if (action === "cancel-item") { editingItem = null; rerenderAdmin(); return; }
    if (action === "set-active" && target >= 0) {
      d.activeStageId = id; viewed = null;
      commit(d, "Current active stage updated."); return;
    }
    if ((action === "stage-up" || action === "stage-down") && target >= 0) {
      var to = target + (action === "stage-up" ? -1 : 1);
      if (to < 0 || to >= d.stages.length) return;
      var moved = d.stages.splice(target, 1)[0];
      d.stages.splice(to, 0, moved);
      commit(d, "Stage order updated."); return;
    }
    if (action === "stage-delete" && target >= 0) {
      if (d.stages.length <= 1) { H.toast("Keep at least one training stage."); return; }
      var removed = d.stages[target];
      if (!confirm('Delete "' + label(removed, target) + '" and its ' + removed.items.length + ' equipment item(s)?')) return;
      d.stages.splice(target, 1);
      var fallback = d.stages[Math.min(target, d.stages.length - 1)].id;
      if (d.activeStageId === id) d.activeStageId = fallback;
      editingStage = fallback; editingItem = null; viewed = null;
      commit(d, "Stage deleted."); return;
    }
    if (action === "reset-default") {
      if (!confirm("Reset the equipment checklist to the default five stages and make Stage 1 active? All custom stages and equipment changes will be removed.")) return;
      editingStage = null; editingItem = null; viewed = null;
      commit(defaults(), "Default equipment checklist restored."); return;
    }
    if (!stage) return;
    var ii = -1;
    stage.items.forEach(function (it, i) { if (it.id === id) ii = i; });
    if (ii < 0) return;
    if (action === "toggle-item") {
      stage.items[ii].required = !stage.items[ii].required;
      commit(d, "Equipment requirement updated.");
    } else if (action === "item-delete") {
      if (!confirm('Delete "' + stage.items[ii].name + '" from this stage?')) return;
      stage.items.splice(ii, 1);
      if (editingItem === id) editingItem = null;
      commit(d, "Equipment item deleted.");
    }
  }

  function handleEqForm(f) {
    if (!f || !f.getAttribute || !f.getAttribute("data-eq-form") || !H) return false;
    if (!canEdit()) { H.toast("You do not have permission to edit the equipment checklist."); return; }
    var kind = f.getAttribute("data-eq-form");
    var d = data();
    var id = f.getAttribute("data-eq-id");
    function val(name) { return f.elements[name] ? String(f.elements[name].value || "").trim() : ""; }
    var si = indexOf(d, kind === "rename-stage" ? id : editingStage);
    if (kind === "active") {
      var next = val("activeStageId");
      if (indexOf(d, next) < 0) return;
      d.activeStageId = next; editingStage = next; editingItem = null; viewed = null;
      commit(d, "Current active stage updated."); return;
    }
    var name = text(val("name"), kind === "add-stage" || kind === "rename-stage" ? 100 : 160);
    if (!name) { H.toast("Enter a name before saving."); f.elements.name.focus(); return; }
    if (kind === "add-stage") {
      var st = { id: uid("eq-stage"), name: name, items: [] };
      d.stages.push(st); editingStage = st.id; editingItem = null;
      commit(d, "Stage added."); return;
    }
    if (si < 0) return;
    var s = d.stages[si];
    if (kind === "rename-stage") { s.name = name; commit(d, "Stage renamed."); return; }
    if (kind === "add-item" || kind === "save-item") {
      var item = { id: kind === "save-item" ? id : uid("eq-item"), name: name, note: text(val("note"), 240), required: val("required") !== "no" };
      if (kind === "save-item") {
        var target = -1;
        s = null;
        d.stages.forEach(function (stage) { stage.items.forEach(function (it, i) { if (it.id === id) { s = stage; target = i; } }); });
        if (!s) return;
        s.items[target] = item;
        editingItem = null;
        commit(d, "Equipment item updated.");
      } else {
        // An item-add form belongs to the currently selected stage.
        var current = indexOf(d, editingStage);
        if (current < 0) return;
        d.stages[current].items.push(item);
        commit(d, "Equipment item added.");
      }
    }
    return true;
  }
  function onSubmit(e) {
    var f = e.target;
    if (!f || !f.getAttribute || !f.getAttribute("data-eq-form") || !H) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    try { handleEqForm(f); } catch (err) { console.error("Equipment checklist submit failed", err); }
  }

  function homeHtml() {
    var d = data();
    var i = Math.max(0, indexOf(d, d.activeStageId));
    var n = counts(cumulative(d, i));
    return '<a class="eq-home" id="equipmentChecklistHome" href="#/reminders"><span class="eq-home-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10l1.5 1.5L13 9M9 16l1.5 1.5L13 15M15 11h1M15 17h1"/></svg></span>' +
      '<span class="eq-home-copy"><strong>Reminders &amp; Equipment Checklist</strong><span>' + esc(label(d.stages[i], i)) + " · " + n.packed + " / " + n.total + " packed</span></span>" +
      '<span class="eq-home-go">Open checklist →</span></a>';
  }

  function afterRender(r) {
    if (!H || !r) return;
    var main = H.main();
    if (r.name === "home" && !gated() && !document.getElementById("equipmentChecklistHome")) {
      var pledge = main.querySelector(".pledge-card");
      if (pledge) pledge.insertAdjacentHTML("afterend", homeHtml());
      else main.insertAdjacentHTML("afterbegin", homeHtml());
    }
  }

  function install() {
    var UI = window.AcademyUI;
    if (!UI) return;
    var origInit = UI.init;
    UI.init = function (host) {
      H = host;
      origInit(host);
      if (!H.state().academy.v4 || !H.state().academy.v4.equipmentChecklist) {
        v4().equipmentChecklist = defaults();
        H.save();
      }
    };
    var origGuard = UI.guard;
    UI.guard = function (r) {
      if (H && r && r.name === "reminders" && !gated()) {
        viewed = null;
        renderRecruit();
        return true;
      }
      return origGuard(r);
    };
    var origAfter = UI.afterRender;
    UI.afterRender = function (r) { origAfter(r); afterRender(r); };
    var origSubmit = UI.handleSubmit;
    UI.handleSubmit = function (f) {
      if (f && f.getAttribute && f.getAttribute("data-eq-form") && H) {
        try { handleEqForm(f); } catch (err) { console.error("Equipment checklist submit failed", err); }
        return true;
      }
      return origSubmit ? origSubmit(f) : false;
    };
    document.addEventListener("click", onClick);
    document.addEventListener("submit", onSubmit, true);
    document.addEventListener("change", function (e) {
      var t = e.target;
      if (!H || !t || !t.getAttribute) return;
      if (t.hasAttribute("data-eq-check")) {
        var c = checks(), id = t.getAttribute("data-eq-check");
        if (t.checked) c[id] = true; else delete c[id];
        saveChecks(c);
        updateProgress();
      } else if (t.id === "eqActiveStage") {
        if (!canEdit()) { rerenderAdmin(); return; }
        var d = data();
        if (indexOf(d, t.value) < 0) return;
        d.activeStageId = t.value; editingStage = t.value; editingItem = null; viewed = null;
        commit(d, "Current active stage updated.");
        var sel = document.getElementById("eqActiveStage");
        var coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
        if (sel && !coarse) sel.focus({ preventScroll: true });
      }
    });
    window.addEventListener("storage", function (e) {
      if (H && e.key === CHECKS && document.getElementById("equipmentChecklist")) updateProgress();
    });
  }

  window.EquipmentChecklist = {
    defaults: defaults,
    normalize: normalize,
    adminHtml: function () { return H ? adminHtml() : ""; },
    setReminderContent: function (fn) { reminderContent = fn; }
  };
  install();
})();
