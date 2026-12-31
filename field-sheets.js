/* Fairfax County Criminal Justice Academy — offline field sheet files and custom sheet tabs. */
(function () {
  "use strict";
  var ctx = null;
  var ACCEPT = ".pdf,image/*,.doc,.docx";
  var MAX_SIZE = 25 * 1024 * 1024;
  var previewUrls = [];
  var dbPromise = null;
  function H() { return ctx.H(); }
  function V() { return ctx.V(); }
  function esc(s) { return H().esc(s); }
  function admin() { return ctx.admin(); }
  function toast(m) { H().toast(m); }
  function idb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error("IndexedDB unavailable")); return; }
      var req = indexedDB.open("fccja-field-sheets", 1);
      req.onupgradeneeded = function () { req.result.createObjectStore("files"); };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    }).catch(function (e) { dbPromise = null; throw e; });
    return dbPromise;
  }
  function tx(mode, fn) {
    return idb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var t = db.transaction("files", mode), result;
        var r = fn(t.objectStore("files"));
        if (r) r.onsuccess = function () { result = r.result; };
        t.oncomplete = function () { resolve(result); };
        t.onerror = function () { reject(t.error || new Error("Storage error")); };
        t.onabort = function () { reject(t.error || new Error("Storage aborted")); };
      });
    });
  }
  function get(id) { return tx("readonly", function (s) { return s.get(id); }); }
  function put(id, blob) { return tx("readwrite", function (s) { return s.put(blob, id); }); }
  function del(id) {
    return tx("readwrite", function (s) { return s.delete(id); }).catch(function () { return null; });
  }
  var TYPES = {
    pdf: "application/pdf", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp",
    bmp: "image/bmp", avif: "image/avif", heic: "image/heic", heif: "image/heif", tif: "image/tiff", tiff: "image/tiff",
    doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  };
  function mimeFor(name) {
    var m = /\.([a-z0-9]+)$/i.exec(String(name || ""));
    var ext = m ? m[1].toLowerCase() : "";
    return Object.prototype.hasOwnProperty.call(TYPES, ext) ? TYPES[ext] : "";
  }
  function files() {
    var v = V();
    if (!Array.isArray(v.sheetFiles)) v.sheetFiles = [];
    return v.sheetFiles;
  }
  function find(id) { return files().filter(function (f) { return f.id === id; })[0]; }
  function exists(sheet) {
    return sheet === "athletic-trainer-handouts" || ctx.sheets.some(function (s) { return s.id === sheet; }) || V().customSheets.some(function (s) { return s.id === sheet; });
  }
  function validate(list) {
    for (var i = 0; i < list.length; i++) {
      var f = list[i];
      if (!mimeFor(f.name)) { toast("Choose a PDF, image (PNG, JPG, GIF, WebP, HEIC), or Word (.doc, .docx) file."); return false; }
      if (!f.size) { toast('"' + f.name + '" is empty. Choose another file.'); return false; }
      if (f.size > MAX_SIZE) { toast('"' + f.name + '" is larger than 25 MB. Choose a smaller file.'); return false; }
    }
    return true;
  }
  function selected(input) { return input && input.files ? Array.prototype.slice.call(input.files) : []; }
  async function store(sheet, list, label) {
    var added = [];
    try {
      for (var i = 0; i < list.length; i++) {
        var f = list[i], type = mimeFor(f.name), id = H().uid("sf");
        await put(id, f.slice(0, f.size, type));
        added.push({ id: id, sheetId: sheet, name: f.name.slice(0, 200), type: type, size: f.size, uploadedAt: new Date().toISOString(), label: String(label || "").trim().slice(0, 300) });
      }
      return added;
    } catch (e) {
      await Promise.all(added.map(function (m) { return del(m.id); }));
      throw e;
    }
  }
  function persist(previous) {
    if (H().save()) return true;
    previous();
    toast("Could not save the change on this device.");
    return false;
  }
  function size(n) {
    n = Number(n) || 0;
    if (n < 1024) return n + " B";
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
    return (n / 1024 / 1024).toFixed(1) + " MB";
  }
  function date(s) {
    var d = new Date(s);
    return isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
  function tabs(active) {
    var order = ["epo", "eco", "tdo", "msr"];
    var builtin = ctx.sheets.slice().sort(function (a, b) {
      var x = order.indexOf(a.id), y = order.indexOf(b.id);
      if (x >= 0 || y >= 0) return (x < 0 ? 99 : x) - (y < 0 ? 99 : y);
      return 0;
    });
    var first = order.map(function (id) { return ctx.sheets.filter(function (s) { return s.id === id; })[0]; }).filter(Boolean);
    builtin = first.concat(ctx.sheets.filter(function (s) { return order.indexOf(s.id) < 0; }));
    var all = builtin.map(function (s) { return { id: s.id, label: s.title }; }).concat(V().customSheets.map(function (s) { return { id: s.id, label: s.tabName || s.title }; }));
    return '<nav class="fs-tabs" aria-label="Field sheet tabs">' + all.map(function (s) {
      var count = files().filter(function (f) { return f.sheetId === s.id; }).length;
      return '<a class="fs-tab' + (active === s.id ? " on" : "") + '" href="#/sheets/' + encodeURIComponent(s.id) + '"' + (active === s.id ? ' aria-current="page"' : "") + ">" + esc(s.label) + (count ? ' <span class="fs-count" aria-label="' + count + ' attached file(s)">' + count + "</span>" : "") + "</a>";
    }).join("") + (admin() ? '<button type="button" class="btn gold fs-add" data-action="cs-add">+ Add Sheet Tab</button>' : "") + "</nav>";
  }
  function panel(sheet) {
    var list = files().filter(function (f) { return f.sheetId === sheet; });
    var s = ctx.sheets.filter(function (x) { return x.id === sheet; })[0] || V().customSheets.filter(function (x) { return x.id === sheet; })[0];
    var title = s ? (s.tabName || s.title) : "this";
    if (sheet === "athletic-trainer-handouts") return athleticPanel(list);
    var h = '<section class="section-card fs-panel' + (list.length ? ' fs-primary' : '') + '" id="fsPanel"><div class="fs-head"><div><h2>Uploaded Sheets — ' + esc(title) + '</h2><p class="muted small">Official forms and samples attached to this sheet. Available offline on this device.</p></div>';
    if (admin()) h += '<button type="button" class="btn" id="fsUploadBtn" data-action="fs-upload" data-id="' + esc(sheet) + '">Upload Sheet (PDF / Image)</button>';
    h += "</div>";
    if (!list.length) h += '<p class="muted fs-empty">' + (admin() ? "No files attached yet. Attach the blank form, a completed sample, or other supporting documents." : "No agency forms have been uploaded to this sheet yet.") + "</p>";
    h += list.map(function (f) {
      return '<article class="fs-file" data-fs-file="' + esc(f.id) + '"><h3>' + esc(f.label || f.name) + '</h3><p class="muted small fs-meta">' + (f.label ? "<span>" + esc(f.name) + "</span> · " : "") + esc(size(f.size)) + " · " + esc(date(f.uploadedAt)) + '</p><div class="btn-row">' +
        '<button type="button" class="btn small" data-action="fs-open" data-id="' + esc(f.id) + '">Open / Print</button>' +
        '<button type="button" class="btn small secondary" data-action="fs-download" data-id="' + esc(f.id) + '">Download</button>' +
        (admin() ? '<button type="button" class="btn small secondary" data-action="fs-replace" data-id="' + esc(f.id) + '">Replace</button><button type="button" class="btn small danger" data-action="fs-delete" data-id="' + esc(f.id) + '">Delete</button>' : "") +
        '</div><div class="fs-preview" data-fs-preview="' + esc(f.id) + '"><p class="muted small">Loading file…</p></div></article>';
    }).join("");
    return h + "</section>";
  }
  function fileList(list) {
    return list.map(function (f) {
      return '<article class="fs-file" data-fs-file="' + esc(f.id) + '"><h3>' + esc(f.label || f.name) + '</h3><p class="muted small fs-meta">' + (f.label ? "<span>" + esc(f.name) + "</span> · " : "") + esc(size(f.size)) + " · " + esc(date(f.uploadedAt)) + '</p><div class="btn-row">' +
        '<button type="button" class="btn small" data-action="fs-open" data-id="' + esc(f.id) + '">Open / Print</button>' +
        '<button type="button" class="btn small secondary" data-action="fs-download" data-id="' + esc(f.id) + '">Download</button>' +
        (admin() ? '<button type="button" class="btn small secondary" data-action="fs-replace" data-id="' + esc(f.id) + '">Replace</button><button type="button" class="btn small danger" data-action="fs-delete" data-id="' + esc(f.id) + '">Delete</button>' : "") +
        '</div><div class="fs-preview" data-fs-preview="' + esc(f.id) + '"><p class="muted small">Loading file…</p></div></article>';
    }).join("");
  }
  function athleticPanel(list) {
    return '<section class="section-card fs-panel" id="fsPanel"><div class="fs-head"><div><h2>Athletic Trainer Handouts &amp; Rehabilitation Materials</h2><p class="muted small">Stretching guides and rehabilitation materials available offline on this device. Uploads are included in Monthly Offline Update Bundles.</p></div>' +
      (admin() ? '<button type="button" class="btn" id="atUploadBtn" data-action="fs-upload" data-id="athletic-trainer-handouts">Upload Handout (PDF / Image)</button>' : "") +
      '</div>' + (list.length ? fileList(list) : '<p class="muted fs-empty">No athletic trainer handouts have been uploaded yet.</p>') + '</section>';
  }
  function safeBlob(blob, f) { return blob ? new Blob([blob], { type: mimeFor(f.name) || "application/octet-stream" }) : null; }
  function hydrate() {
    var panelEl = document.getElementById("fsPanel");
    var old = previewUrls;
    previewUrls = [];
    // Delay revocation so a newly opened document can finish loading.
    setTimeout(function () { old.forEach(function (u) { URL.revokeObjectURL(u); }); }, 60000);
    if (!panelEl) return;
    files().forEach(function (f) {
      var boxes = panelEl.querySelectorAll("[data-fs-preview]");
      var box = Array.prototype.filter.call(boxes, function (b) { return b.getAttribute("data-fs-preview") === f.id; })[0];
      if (!box) return;
      get(f.id).then(function (raw) {
        if (!document.documentElement.contains(box)) return;
        if (!raw) { box.innerHTML = '<p class="muted small">This file is not stored on this device. Import the latest Monthly Offline Update Bundle or ask an Admin to upload it.</p>'; return; }
        var url = URL.createObjectURL(safeBlob(raw, f));
        previewUrls.push(url);
        var type = mimeFor(f.name);
        if (type.indexOf("image/") === 0) {
          var d = document.createElement("details");
          d.open = true;
          d.innerHTML = '<summary>Preview image</summary><img class="fs-image" alt="' + esc(f.label || f.name) + '" src="' + url + '">';
          var img = d.querySelector("img");
          img.addEventListener("error", function () { d.innerHTML = '<summary>Preview image</summary><p class="muted small">This browser cannot preview this image format. Use Download to open it in another app.</p>'; });
          box.innerHTML = ""; box.appendChild(d);
        } else if (type === "application/pdf") {
                    if (navigator.pdfViewerEnabled === false) {
            box.innerHTML = '<p class="muted small">Use Open / Print or Download to view this PDF.</p>';
          } else {
            box.innerHTML = '<details open><summary>Preview PDF</summary><iframe class="fs-pdf" title="' + esc(f.label || f.name) + '" src="' + url + '"></iframe><p class="muted small">If the PDF does not appear, use Open / Print or Download.</p></details>';
          }
        } else {
          box.innerHTML = '<p class="muted small">Word document — download it to open and print in a compatible document app.</p>';
        }
      }).catch(function () {
        box.innerHTML = '<p class="muted small">Offline file storage is unavailable on this device.</p>';
      });
    });
  }
  function uploadForm(sheet, replaceId) {
    if (!admin()) return;
    var old = replaceId ? find(replaceId) : null;
    H().openModal('<h2>' + (old ? (sheet === "athletic-trainer-handouts" ? "Replace handout" : "Replace uploaded sheet") : (sheet === "athletic-trainer-handouts" ? "Upload Athletic Trainer Handout" : "Upload Sheet (PDF / Image)")) + '</h2><form id="fsUploadForm" data-sheet-id="' + esc(sheet) + '" data-replace="' + esc(replaceId || "") + '"><div class="form-grid">' +
      '<label class="field full">File' + (old ? "" : "s") + '<input type="file" name="sheetFile" accept="' + ACCEPT + '"' + (old ? "" : " multiple") + ' required><span class="muted small">PDF, image, or Word document; up to 25 MB per file.</span></label>' +
      '<label class="field full">Label / note (optional)<input type="text" name="label" maxlength="300" value="' + esc(old ? old.label || "" : "") + '" placeholder="e.g., Virginia DC-382 EPO Form (Rev. 2026)"></label></div>' +
      '<div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button class="btn" type="submit">' + (old ? "Replace" : (sheet === "athletic-trainer-handouts" ? "Upload Handout" : "Upload Sheet")) + "</button></div></form>");
  }
  function customForm(c) {
    if (!admin()) { toast("Admin Mode required."); return; }
    var x = c || { title: "", tabName: "", subtitle: "", body: "", url: "" };
    H().openModal('<h2>' + (c ? "Edit Sheet Tab" : "Add Sheet Tab") + '</h2><form id="csForm" data-id="' + (c ? esc(c.id) : "") + '"><div class="form-grid">' +
      '<label class="field full">Tab Name<input type="text" name="tabName" required maxlength="40" value="' + esc(x.tabName || (x.title || "").slice(0, 40)) + '" placeholder="e.g., FR300 Crash"></label>' +
      '<label class="field full">Full Sheet Title<input type="text" name="title" maxlength="160" value="' + esc(x.title) + '" placeholder="e.g., Virginia Police Crash Report (FR300)"></label>' +
      '<label class="field full">Subtitle<input type="text" name="subtitle" maxlength="200" value="' + esc(x.subtitle || "") + '" placeholder="e.g., Traffic crash reporting and investigation"></label>' +
      '<label class="field full">Quick Reference / Checklist Items (optional)<textarea name="body" rows="5" maxlength="8000" placeholder="One step or note per line">' + esc(x.body || "") + "</textarea></label>" +
      '<label class="field full">Link to document (optional)<input type="url" name="url" value="' + esc(x.url || "") + '" placeholder="https://…"></label>' +
      '<label class="field full">Upload Sheet (PDF / Image) — optional<input type="file" name="sheetFile" accept="' + ACCEPT + '" multiple><span class="muted small">Upload now or add files later on the tab. PDF, image, or Word; up to 25 MB per file.</span></label>' +
      '<label class="field full">File label / note (optional)<input type="text" name="fileLabel" maxlength="300" placeholder="e.g., Blank FR300 form"></label></div>' +
      '<div class="modal-actions"><button type="button" class="btn secondary" data-action="modal-close">Cancel</button><button class="btn" type="submit">' + (c ? "Save Sheet Tab" : "Add Sheet Tab") + "</button></div></form>");
  }
  function go(sheet) {
    var target = sheet ? "#/sheets/" + encodeURIComponent(sheet) : "#/sheets";
    if (location.hash !== target) location.hash = target;
    H().route();
  }
  function busy(f, on) {
    f.setAttribute("data-busy", on ? "1" : "");
    var b = f.querySelector('button[type="submit"]');
    if (b) b.disabled = on;
  }
  async function removeAttachments(ids) {
    await Promise.all(ids.map(del));
  }
  async function submit(f) {
    if (!admin()) { toast("Admin Mode required."); return; }
    if (f.getAttribute("data-busy") === "1") return;
    var fd = new FormData(f);
    var list = selected(f.elements.namedItem("sheetFile"));
    if (!validate(list)) return;
    if (f.id === "csForm") {
      var cid = f.getAttribute("data-id");
      var tabName = String(fd.get("tabName") || "").trim().slice(0, 40);
      var title = String(fd.get("title") || "").trim().slice(0, 160) || tabName;
      if (!tabName) { toast("Enter a tab name."); return; }
      var duplicate = ctx.sheets.map(function (s) { return { id: s.id, name: s.title }; }).concat(V().customSheets.map(function (s) { return { id: s.id, name: s.tabName || s.title }; })).some(function (s) {
        return s.id !== cid && String(s.name).toLowerCase() === tabName.toLowerCase();
      });
      if (duplicate) { toast("A sheet tab with that name already exists. Choose another name."); return; }
      var lower = String(fd.get("url") || "").trim();
      if (lower && !ctx.safeUrl(lower)) { toast("Enter a valid document link."); return; }
      busy(f, true);
      var added = [];
      try {
        var sheetId = cid || H().uid("cs");
        added = await store(sheetId, list, fd.get("fileLabel"));
        if (cid && !exists(cid)) throw new Error("Sheet no longer exists");
        var beforeCustom = V().customSheets.slice(), beforeFiles = files().slice();
        var cs = { id: sheetId, tabName: tabName, title: title, subtitle: String(fd.get("subtitle") || "").trim().slice(0, 200), body: String(fd.get("body") || "").slice(0, 8000), url: ctx.safeUrl(lower) };
        if (cid) V().customSheets = V().customSheets.map(function (y) { return y.id === cid ? cs : y; });
        else V().customSheets.push(cs);
        V().sheetFiles = files().concat(added);
        if (!persist(function () { V().customSheets = beforeCustom; V().sheetFiles = beforeFiles; })) throw new Error("Save failed");
        H().closeModal(); go(sheetId); toast(cid ? "Sheet tab updated." : "Sheet tab added.");
      } catch (e) {
        await removeAttachments(added.filter(function (a) { return !find(a.id); }).map(function (a) { return a.id; }));
        busy(f, false); toast("Could not save the sheet tab on this device.");
      }
      return;
    }
    var sheet = f.getAttribute("data-sheet-id"), replaceId = f.getAttribute("data-replace");
    if (!list.length) { toast("Choose a file to upload."); return; }
    if (!exists(sheet)) { toast("This sheet no longer exists."); return; }
    busy(f, true);
    var stored = [];
    try {
      stored = await store(sheet, replaceId ? list.slice(0, 1) : list, fd.get("label"));
      if (!exists(sheet) || (replaceId && !find(replaceId))) throw new Error("Sheet no longer exists");
      var previous = files().slice();
      if (replaceId) V().sheetFiles = files().map(function (x) { return x.id === replaceId ? stored[0] : x; });
      else V().sheetFiles = files().concat(stored);
      if (!persist(function () { V().sheetFiles = previous; })) throw new Error("Save failed");
      if (replaceId) await del(replaceId);
      H().closeModal(); ctx.render(sheet); toast(replaceId ? "Sheet file replaced." : "Sheet file saved for offline use.");
    } catch (e) {
      await removeAttachments(stored.filter(function (a) { return !find(a.id); }).map(function (a) { return a.id; }));
      busy(f, false); toast("Could not store the sheet on this device. Check available storage.");
    }
  }
  function download(blob, name) {
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  }
  function openFile(f) {
    var type = mimeFor(f.name);
    if (type !== "application/pdf" && type.indexOf("image/") !== 0) {
      get(f.id).then(function (b) { if (b) download(safeBlob(b, f), f.name); else toast("This file is not stored on this device."); }).catch(function () { toast("Could not open this file."); });
      return;
    }
    var w = window.open("", "_blank");
    if (w) {
      try { w.opener = null; w.document.title = f.label || f.name; } catch (e) { w = null; }
    }
    get(f.id).then(function (raw) {
      if (!raw) { if (w) w.close(); toast("This file is not stored on this device."); return; }
      var url = URL.createObjectURL(safeBlob(raw, f));
      if (!w) {
        H().openModal('<h2>' + esc(f.label || f.name) + '</h2><p>Use the link below to open this sheet.</p><div class="modal-actions"><a class="btn" target="_blank" rel="noopener" href="' + url + '">Open file</a><button class="btn secondary" data-action="modal-close">Close</button></div>');
        setTimeout(function () { URL.revokeObjectURL(url); }, 300000);
        return;
      }
      var d = w.document;
      d.title = f.label || f.name;
      var style = d.createElement("style");
      style.textContent = "body{margin:0;font-family:Arial,sans-serif;background:#fff;color:#0f172a}.bar{display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:12px;background:#f4f6f9}.bar strong{flex:1;overflow-wrap:anywhere}button,a{font:inherit}button{padding:8px 14px;cursor:pointer}img{display:block;max-width:100%;height:auto;margin:16px auto}iframe{display:block;border:0;width:100%;height:calc(100vh - 70px)}@media print{.bar{display:none}img{max-width:100%;margin:0}iframe{height:100vh}}";
      d.head.appendChild(style);
      var vp = d.createElement("meta"); vp.name = "viewport"; vp.content = "width=device-width, initial-scale=1"; d.head.appendChild(vp);
      var bar = d.createElement("div"); bar.className = "bar";
      var title = d.createElement("strong"); title.textContent = f.label || f.name; bar.appendChild(title);
      var print = d.createElement("button"); print.type = "button"; print.textContent = "Print";
      var content;
      if (type === "application/pdf") {
        content = d.createElement("iframe"); content.title = f.name; content.src = url;
      } else {
        content = d.createElement("img"); content.alt = f.name; content.src = url;
      }
      print.addEventListener("click", function () {
        try {
          if (type === "application/pdf") { content.contentWindow.focus(); content.contentWindow.print(); }
          else w.print();
        } catch (e) { w.location.href = url; }
      });
      bar.appendChild(print);
      var link = d.createElement("a"); link.href = url; link.textContent = "Open original"; link.target = "_blank"; link.rel = "noopener"; bar.appendChild(link);
      var dl = d.createElement("a"); dl.href = url; dl.download = f.name; dl.textContent = "Download"; bar.appendChild(dl);
      d.body.appendChild(bar); d.body.appendChild(content);
      var timer = setInterval(function () {
        if (w.closed) { clearInterval(timer); URL.revokeObjectURL(url); }
      }, 5000);
    }).catch(function () { if (w) w.close(); toast("Could not open this file."); });
  }
  function action(a, id) {
    if (!ctx) return false;
    if (a === "cs-delete") {
      if (!admin()) { toast("Admin Mode required."); return true; }
      var c = V().customSheets.filter(function (x) { return x.id === id; })[0];
      if (!c) return true;
      if (!confirm('Delete the "' + (c.tabName || c.title) + '" sheet tab and all of its attached files?')) return true;
      var removed = files().filter(function (f) { return f.sheetId === id; });
      var beforeC = V().customSheets.slice(), beforeF = files().slice();
      V().customSheets = beforeC.filter(function (x) { return x.id !== id; });
      V().sheetFiles = beforeF.filter(function (f) { return f.sheetId !== id; });
      if (persist(function () { V().customSheets = beforeC; V().sheetFiles = beforeF; })) {
        removeAttachments(removed.map(function (f) { return f.id; }));
        go(""); toast("Sheet tab deleted.");
      }
      return true;
    }
    if (a.indexOf("fs-") !== 0) return false;
    var f = find(id);
    if (a === "fs-open" || a === "fs-download") {
      if (!f) { toast("File not found."); return true; }
      if (a === "fs-open") openFile(f);
      else get(id).then(function (b) { if (b) download(safeBlob(b, f), f.name); else toast("This file is not stored on this device."); }).catch(function () { toast("Could not download this file."); });
      return true;
    }
    if (!admin()) { toast("Admin Mode required."); return true; }
    if (a === "fs-upload" && exists(id)) uploadForm(id, "");
    else if (a === "fs-replace" && f) uploadForm(f.sheetId, f.id);
    else if (a === "fs-delete" && f) {
      if (confirm('Delete "' + (f.label || f.name) + '"?')) {
        var prev = files().slice();
        V().sheetFiles = prev.filter(function (x) { return x.id !== id; });
        if (persist(function () { V().sheetFiles = prev; })) {
          del(id); ctx.render(f.sheetId); toast("Sheet file deleted.");
        }
      }
    }
    return true;
  }
  function readBase64(blob) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { var s = String(r.result); resolve(s.slice(s.indexOf(",") + 1)); };
      r.onerror = function () { reject(r.error); };
      r.readAsDataURL(blob);
    });
  }
  function decode(b64, type) {
    var bin = atob(b64), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: type });
  }
  async function enrichBundle(bundle) {
    var list = bundle.commanderData && Array.isArray(bundle.commanderData.sheetFiles) ? bundle.commanderData.sheetFiles : [];
    var embedded = {}, missing = 0;
    for (var i = 0; i < list.length; i++) {
      var f = list[i], b = await get(f.id);
      if (b) embedded[f.id] = await readBase64(b); else missing++;
    }
    if (list.length) {
      bundle.fieldSheetFiles = embedded;
      delete bundle.checksum;
      bundle.checksum = "sha256:" + window.AcademyCore.sha256(window.AcademyCore.canonical(bundle));
    }
    if (missing) toast(missing + " sheet file(s) were unavailable on this device and could not be included.");
    return bundle;
  }
  async function importBundle(obj) {
    var v = window.AcademyCore.verifyBundle(obj);
    if (!v.ok) { toast(v.error); return v; }
    var list = obj.commanderData && Array.isArray(obj.commanderData.sheetFiles) ? obj.commanderData.sheetFiles : [];
    var data = obj.fieldSheetFiles && typeof obj.fieldSheetFiles === "object" ? obj.fieldSheetFiles : {};
    var previous = H().state().academy.v4 || {};
    var oldFiles = Array.isArray(previous.sheetFiles) ? previous.sheetFiles.slice() : [];
    try {
      // Each uploaded or replaced file has a unique identifier, so existing files are not overwritten.
      for (var i = 0; i < list.length; i++) {
        var f = list[i];
        if (!f || !mimeFor(f.name)) throw new Error("Invalid sheet file");
        if (Object.prototype.hasOwnProperty.call(data, f.id) && typeof data[f.id] === "string") {
          var blob = decode(data[f.id], mimeFor(f.name));
          if (blob.size !== Number(f.size)) throw new Error("Invalid sheet file size");
          await put(f.id, blob);
        }
      }
    } catch (e) {
      toast("Could not store the sheet files from this update. The update was not applied.");
      return { ok: false, error: "Could not store sheet files." };
    }
    var result = window.AcademyUI.applyBundleObject(obj);
    if (result && result.ok) {
      var current = H().state().academy.v4 || {};
      var now = Array.isArray(current.sheetFiles) ? current.sheetFiles : [];
      oldFiles.forEach(function (f) { if (!now.some(function (x) { return x.id === f.id; })) del(f.id); });
    }
    return result;
  }
  window.FieldSheets = {
    init: function (c) { ctx = c; },
    tabs: tabs, panel: panel, hydrate: hydrate,
    hasFiles: function (sheet) { return files().some(function (f) { return f.sheetId === sheet; }); },
    customForm: customForm, submit: submit, action: action,
    enrichBundle: enrichBundle, importBundle: importBundle,
    cleanup: function (oldFiles) {
      var current = H().state().academy.v4 || {};
      var now = Array.isArray(current.sheetFiles) ? current.sheetFiles : [];
      oldFiles.forEach(function (f) { if (!now.some(function (x) { return x.id === f.id; })) del(f.id); });
    }
  };
})();
