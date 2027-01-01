/* Fairfax County Criminal Justice Academy Prep — Videos library */
(function () {
  "use strict";
  var H = null;
  var KEY = "fccja-academy-prep.videos.watched.v1";
  var manifest = { videos: [], totalCount: 0, totalBytes: 0 };
  var category = "all", query = "", selected = "";
  var memoryWatched = {};

  function esc(s) { return H.esc(s); }
  function list() { return manifest.videos || []; }
  function byId(id) { return list().filter(function (v) { return v.id === id; })[0] || null; }
  function commander() { return !!(window.AcademyUI && window.AcademyUI.isCommander()); }
  function lockSet() {
    var a = H && H.state().academy;
    return !!(a && a.locks && a.locks.videos);
  }
  function locked() { return lockSet() && !commander(); }
  function watched() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw === null) return memoryWatched;
      var p = JSON.parse(raw);
      return p && typeof p === "object" && !Array.isArray(p) ? p : {};
    } catch (e) { return memoryWatched; }
  }
  function setWatched(id, value) {
    var w = watched();
    if (value) w[id] = true; else delete w[id];
    memoryWatched = w;
    try { localStorage.setItem(KEY, JSON.stringify(w)); }
    catch (e) { H.toast("Could not save watched videos on this device."); }
    refreshProgress();
  }
  function watchedCount() {
    var w = watched();
    return list().filter(function (v) { return w[v.id]; }).length;
  }
  function count(cat) {
    return cat === "all" ? list().length : list().filter(function (v) { return v.category === cat; }).length;
  }
  function label(v) {
    if (v.category === "legal") return "Legal Unit " + v.number;
    if (v.category === "class") return "Class " + v.number;
    return v.categoryLabel || "Exam & Practical";
  }
  function filtered() {
    var terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return list().filter(function (v) {
      if (category !== "all" && v.category !== category) return false;
      var text = (v.title + " " + (v.subtitle || "") + " " + label(v) + " " + v.categoryLabel + " " + v.id + (v.number < 10 ? " 0" + v.number : "")).toLowerCase();
      return terms.every(function (t) { return text.indexOf(t) >= 0; });
    });
  }
  function sequence() {
    var f = filtered();
    return f.some(function (v) { return v.id === selected; }) ? f : list();
  }
  function stop() {
    document.querySelectorAll("#main video").forEach(function (v) {
      try { v.pause(); v.removeAttribute("src"); v.load(); } catch (e) { /* already stopped */ }
    });
  }
  function homeCard() {
    var n = list().length;
    return '<a class="card feature video-home-card" id="homeVideosCard" href="#/videos">' +
      '<div class="video-home-count"><b>' + n + '</b><span>Videos</span></div>' +
      '<div class="video-home-copy"><div class="eyebrow">Videos Library</div><h3>Academy study videos</h3>' +
      '<p>' + count("legal") + " legal units · " + count("class") + " class courses · " + count("extra") + " exams &amp; practicals</p>" +
      '<div class="video-home-meta">' + (locked() ? '<span class="chip">🔒 Locked by Admin</span>' : '<span class="chip ok">✓ ' + watchedCount() + " of " + n + " watched</span>") + "</div></div>" +
      '<span class="go">Open Videos →</span></a>';
  }

  // Video numbers follow the original lesson order, which differs from the study unit order.
  // Match by stable study unit ID and video topic, never by the numeric position alone.
  var unitVideoMap = {
    "civil-criminal": [["unit-01", "Civil vs Criminal; Using the Code"]],
    "court-documents": [["unit-02", "Court Documents Officers Must Recognize"]],
    "arrest-warrants": [["unit-03", "Arrest Warrants"]],
    "warrantless-arrest": [["unit-04", "Warrantless Arrest"]],
    "terry-stops": [["unit-05", "Fourth Amendment Foundations; Terry Stops"]],
    "search-warrants": [["unit-06", "Search Warrants & Exceptions"]],
    "vehicle-searches": [["unit-07", "Vehicle Searches"]],
    "miranda": [["unit-08", "Miranda, Custody, Voluntariness"]],
    "use-of-force": [["unit-10", "Use of Force: Graham & Garner + Virginia Chapter 7.1"]],
    "robbery-carjacking": [["unit-11", "Robbery & Carjacking"]],
    "assault-domestic": [["unit-13", "Assault, Wounding, Domestic Assault"]],
    "larceny": [["unit-16", "Larceny, Stolen Property, Embezzlement"]],
    "dwi": [["unit-20", "DUI / DWI Core Statutes"], ["unit-21", "SFST Clues & DUI Process Map"], ["extra-dui-sfst-first-person", "DUI SFST: First-Person Walkthrough"], ["extra-dui-sfst-pov", "DUI SFST: Point of View"]],
    "burglary": [["unit-12", "Burglary Spectrum"]],
    "juvenile": [["unit-18", "Juvenile Law Essentials"]],
    "courts-testimony": [["unit-27", "Court Structure & Testimony Law Basics"], ["class-10", "Perjury"]],
    "evidence": [["unit-19", "Evidence & Chain of Custody"]],
    "homicide": [["unit-15", "Homicide Ladder & Death-Related Crimes"]],
    "firearms": [["unit-23", "Weapons Offenses Snapshot"]],
    "abduction": [["unit-26", "Abduction & Disorderly / Ancillary Street Crimes"]],
    "trespass-disorderly": [["unit-26", "Abduction & Disorderly / Ancillary Street Crimes"]],
    "traffic-essentials": [["unit-22", "Motor Vehicle Law Essentials (Title 46.2)"]],
    "edwards-invocation": [["unit-09", "Edwards Rule & Invocation"]],
    "domestic-procedure": [["unit-14", "Domestic Procedure: Arrest & EPO"]],
    "search-of-persons": [["unit-28", "Search of Persons; Seizure; Asset Forfeiture Intro"]],
    "constitutional-amendments": [["unit-24", "Constitutional Amendments Map (4th/5th/6th/14th)"]],
    "ethics-professionalism": [["class-04", "Ethics and Professionalism"], ["class-06", "Biased-Based Policing"]],
    "liability-civil-rights": [["unit-25", "Liability, False Arrest, Civil Rights"]],
    "records-privacy": [["class-11", "Records Privacy and Security"]]
  };
  function forUnit(u) {
    if (!u || !H) return [];
    var out = [], seen = {};
    function add(v) { if (v && !seen[v.id]) { seen[v.id] = true; out.push(v); } }
    if (Object.prototype.hasOwnProperty.call(unitVideoMap, u.id)) {
      unitVideoMap[u.id].forEach(function (pair) {
        var v = byId(pair[0]);
        if (v && v.title === pair[1]) add(v);
      });
    }
    list().forEach(function (v) {
      var explicit = v.unitId === u.id ||
        (Array.isArray(v.studyUnitIds) && v.studyUnitIds.indexOf(u.id) >= 0);
      if (explicit) add(v);
    });
    return out;
  }
  function unitLinks(u, detail) {
    var vs = forUnit(u);
    if (!vs.length) return "";
    if (!detail && window.AcademyUI && window.AcademyUI.unitLocked && window.AcademyUI.unitLocked(u.id)) return "";
    var links = vs.map(function (v) {
      var duration = v.durationLabel || "";
      if (!duration && Number(v.durationSec) > 0) {
        var sec = Math.round(Number(v.durationSec));
        duration = Math.floor(sec / 60) + ":" + (sec % 60 < 10 ? "0" : "") + (sec % 60);
      }
      var text = detail || vs.length > 1 ? "Watch Video: " + v.title : "Watch Video";
      return '<a class="' + (detail ? "btn unit-video-button" : "unit-video-link") + '" href="#/videos/' + esc(encodeURIComponent(v.id)) +
        '" data-unit-video="' + esc(v.id) + '" aria-label="' + esc("Watch Video: " + v.title + (duration ? " (" + duration + ")" : "")) + '">' +
        '<span aria-hidden="true">▶</span><span>' + esc(text) + (locked() ? " (Locked by Admin)" : "") + "</span>" +
        (duration ? '<span class="unit-video-duration">' + esc(duration) + "</span>" : "") + "</a>";
    }).join("");
    if (!detail) return '<div class="unit-card-videos" role="group" aria-label="' + esc("Videos for " + u.title) + '">' + links + "</div>";
    return '<section class="unit-video-bar" aria-label="Corresponding Video"><div class="unit-video-heading">' +
      (vs.length > 1 ? "Corresponding Videos" : "Corresponding Video") + '</div><div class="unit-video-actions">' + links + "</div></section>";
  }
  document.addEventListener("click", function (e) {
    var link = e.target.closest && e.target.closest("[data-unit-video]");
    if (link) e.stopPropagation();
  });

  function render(routeId) {
    var main = H.main();
    if (locked()) {
      main.innerHTML = H.pageHead("Academy Prep", "Videos", "") +
        '<div class="card locked-card" role="status"><div class="lock-ico" aria-hidden="true">🔒</div><h2>Locked by Admin</h2><p class="muted">The Videos Library is currently locked by the Academy Admin. It will open when the Admin unlocks it.</p><p><a class="btn secondary" href="#/home">Back to home</a></p></div>';
      return;
    }
    if (!list().length) {
      main.innerHTML = H.pageHead("Academy Prep", "Videos", "") + '<div class="card empty">The video library could not be loaded. Connect to the internet and reload the app.<div class="btn-row" style="margin-top:12px"><button type="button" class="btn secondary" data-video-action="retry">Try again</button></div></div>';
      return;
    }
    var requested = routeId || requestedVideo();
    var deep = !!(requested && byId(requested));
    if (deep) {
      selected = requested;
      category = "all";
      query = "";
    }
    if (!byId(selected)) selected = list()[0].id;
    var cats = [["all", "All"], ["legal", "Legal Units"], ["class", "Class Courses"], ["extra", "Exams & Practicals"]];
    main.innerHTML = H.pageHead("Academy Prep", "Videos Library", "Watch legal unit reviews, class courses, exam reviews, and practical demonstrations. Videos you watch are saved on this device for offline replay when offline storage is available.") +
      (lockSet() ? '<div class="alert warn" style="margin:0 0 16px">🔒 The Videos Library is locked for recruits. <a href="#/commander/locks">Manage locks</a></div>' : "") +
      '<div class="card video-toolbar"><div class="video-filters" role="group" aria-label="Video categories">' +
      cats.map(function (c) {
        return '<button type="button" class="video-filter' + (category === c[0] ? " active" : "") + '" data-video-action="filter" data-value="' + c[0] + '" aria-pressed="' + (category === c[0]) + '">' + c[1] + " (" + count(c[0]) + ")</button>";
      }).join("") + '</div><label class="video-search"><span>Search videos</span><input type="search" id="videoSearch" placeholder="Search by title, legal unit, or class…" value="' + esc(query) + '" autocomplete="off"></label></div>' +
      '<section class="video-layout" aria-label="Video library"><div class="card video-featured" id="videoFeatured" tabindex="-1"></div>' +
      '<div class="card video-playlist"><div class="video-list-head"><div><h2>Playlist</h2><div class="muted small" id="videoResults" aria-live="polite"></div></div><span class="chip gold" id="videoProgress"></span></div><div class="video-list" id="videoList"></div></div></section>';
    renderPlayer();
    renderList();
    if (deep) openDeepLink(selected);
  }

  function requestedVideo() {
    var h = (location.hash || "").replace(/^#\/?/, "");
    var split = h.indexOf("?");
    var path = split < 0 ? h : h.slice(0, split);
    var parts = path.split("/").filter(Boolean);
    if (parts[0] !== "videos") return "";
    if (parts[1]) {
      try { return decodeURIComponent(parts[1]); } catch (e) { return ""; }
    }
    return split < 0 ? "" : (new URLSearchParams(h.slice(split + 1)).get("v") || "");
  }

  var linkedVideoId = "";
  var deepLinkTimer = null;
  function openDeepLink(id) {
    linkedVideoId = id;
    var box = document.getElementById("videoFeatured");
    var player = document.getElementById("academyVideo");
    if (!box || !player) return;
    box.classList.add("video-deep-link");
    box.setAttribute("data-linked-video", id);
    var playlist = document.getElementById("videoList");
    var active = playlist && playlist.querySelector(".video-card.active");
    if (active && playlist.scrollHeight > playlist.clientHeight) {
      playlist.scrollTop += active.getBoundingClientRect().top - playlist.getBoundingClientRect().top;
    }
    if (deepLinkTimer) clearTimeout(deepLinkTimer);
    deepLinkTimer = setTimeout(function () {
      deepLinkTimer = null;
      if (!box.isConnected || requestedVideo() !== id) return;
      var rect = box.getBoundingClientRect();
      var header = document.querySelector(".topbar");
      var hh = header ? header.getBoundingClientRect().height : 0;
      window.scrollTo({ top: Math.max(0, window.scrollY + rect.top - hh - 12), behavior: "auto" });
      box.focus({ preventScroll: true });
    }, 0);
    try {
      var playing = player.play();
      if (playing && typeof playing.catch === "function") {
        playing.catch(function (err) {
          if (!player.isConnected || !err || err.name !== "NotAllowedError") return;
          var notice = document.createElement("p");
          notice.className = "muted small video-play-notice";
          notice.setAttribute("role", "status");
          notice.textContent = "Press play to watch this video.";
          var controls = box.querySelector(".video-controls");
          if (controls) controls.parentNode.insertBefore(notice, controls);
          player.addEventListener("play", function () { notice.remove(); }, { once: true });
        });
      }
    } catch (e) { /* Native video controls remain available. */ }
  }

  function renderPlayer() {
    var box = document.getElementById("videoFeatured");
    if (!box) return;
    if (locked()) { stop(); render(); return; }
    stop();
    var v = byId(selected);
    if (!v) return;
    var portrait = v.height > v.width;
    var ratio = (v.width || 16) + " / " + (v.height || 9);
    box.innerHTML =
      '<div class="video-stage' + (portrait ? " portrait" : " landscape") + '" style="--video-ratio:' + esc(ratio) + ';--video-ratio-num:' + (v.width / v.height || 1.777) + '">' +
      '<video id="academyVideo" controls playsinline preload="metadata" aria-label="' + esc(v.title) + '" width="' + v.width + '" height="' + v.height + '" src="' + esc(v.file) + '">Your browser does not support embedded video.</video></div>' +
      '<div id="videoError" role="alert" hidden></div>' +
      '<div class="video-details"><div class="video-badges"><span class="chip navy">' + esc(label(v)) + '</span><span class="chip">Duration ' + esc(v.durationLabel) + '</span><span class="chip">' + esc(v.sizeLabel) + '</span><span class="chip" id="videoOffline" hidden></span></div>' +
      '<h2 id="videoTitle">' + esc(v.category === "class" ? label(v) + ": " + v.title : v.title) + '</h2>' +
      (v.subtitle ? '<p class="muted small video-subtitle">' + esc(v.subtitle) + '</p>' : "") +
      '<div class="video-controls"><div class="btn-row"><button type="button" class="btn secondary" id="videoPrev" data-video-action="prev">← Previous Video</button><button type="button" class="btn secondary" id="videoNext" data-video-action="next">Next Video →</button></div>' +
      '<button type="button" class="btn gold" id="videoWatchedToggle" data-video-action="watched" data-value="' + esc(v.id) + '"></button></div></div>';
    var player = document.getElementById("academyVideo");
    player.addEventListener("play", function () { saveForOffline(v); });
    player.addEventListener("ended", function () { setWatched(v.id, true); });
    player.addEventListener("error", function () {
      if (!player.isConnected() || !player.getAttribute("src")) return;
      var err = document.getElementById("videoError");
      if (err) {
        err.className = "alert bad";
        err.hidden = false;
        err.innerHTML = "This video could not be played. Check your connection and try again. A video that has already been saved can be watched offline. " +
          '<button type="button" class="btn secondary small" data-video-action="reload">Retry video</button>';
      }
    });
    updatePlayerState();
    updateOffline(v);
  }

  function saveForOffline(v) {
    if (!navigator.serviceWorker || locked()) return;
    navigator.serviceWorker.getRegistration().then(function (reg) {
      var sw = navigator.serviceWorker.controller || (reg && reg.active);
      if (sw) sw.postMessage({ type: "CACHE_VIDEO", file: v.file });
    }).catch(function () {});
  }
  function updateOffline(v) {
    if (!window.caches) return;
    caches.open("fccja-academy-videos-v1").then(function (c) {
      return c.match(new URL(v.file, document.baseURI).href);
    }).then(function (hit) {
      var el = document.getElementById("videoOffline");
      if (!el || selected !== v.id) return;
      el.hidden = !hit;
      el.className = "chip ok";
      el.textContent = "Available offline";
    }).catch(function () {});
  }
  function updatePlayerState() {
    var seq = sequence();
    var i = seq.map(function (v) { return v.id; }).indexOf(selected);
    var prev = document.getElementById("videoPrev"), next = document.getElementById("videoNext");
    if (prev) prev.disabled = i <= 0;
    if (next) next.disabled = i < 0 || i >= seq.length - 1;
    var toggle = document.getElementById("videoWatchedToggle");
    if (toggle) {
      var done = !!watched()[selected];
      toggle.textContent = done ? "✓ Watched — mark unwatched" : "Mark as watched";
      toggle.setAttribute("aria-pressed", String(done));
    }
  }
  function renderList() {
    var box = document.getElementById("videoList");
    if (!box) return;
    var f = filtered(), w = watched();
    var top = box.scrollTop;
    box.innerHTML = f.length ? f.map(function (v) {
      var active = v.id === selected;
      return '<div class="video-card' + (active ? " active" : "") + (w[v.id] ? " watched" : "") + '" data-video-card="' + esc(v.id) + '">' +
        '<button type="button" class="video-card-main" data-video-action="select" data-value="' + esc(v.id) + '"' + (active ? ' aria-current="true"' : "") + ">" +
        '<span class="video-thumb" aria-hidden="true"><span>' + (v.category === "extra" ? "▶" : (v.number < 10 ? "0" : "") + v.number) + "</span></span>" +
        '<span class="video-card-copy"><span class="video-card-category">' + esc(label(v)) + '</span><span class="video-card-title">' + esc(v.category === "class" ? label(v) + ": " + v.title : v.title) + '</span>' +
        (v.subtitle ? '<span class="muted small video-subtitle">' + esc(v.subtitle) + '</span>' : "") +
        '<span class="video-badges"><span class="chip">' + esc(v.durationLabel) + '</span><span class="chip">' + esc(v.sizeLabel) + "</span>" +
        (active ? '<span class="chip gold">Selected</span>' : "") + "</span></span></button>" +
        '<button type="button" class="video-check' + (w[v.id] ? " checked" : "") + '" data-video-action="watched" data-value="' + esc(v.id) + '" aria-pressed="' + !!w[v.id] + '" aria-label="' + esc((w[v.id] ? "Mark as unwatched: " : "Mark as watched: ") + v.title) + '" title="' + (w[v.id] ? "Watched" : "Mark as watched") + '">✓</button></div>';
    }).join("") : '<div class="empty video-empty"><h3>No videos found</h3><p class="muted">Try another search or category.</p><button type="button" class="btn secondary small" data-video-action="clear">Clear filters</button></div>';
    box.scrollTop = top;
    document.getElementById("videoResults").textContent = "Showing " + f.length + " of " + list().length + " videos";
    document.getElementById("videoProgress").textContent = watchedCount() + " / " + list().length + " watched";
    document.querySelectorAll("[data-video-action='filter']").forEach(function (b) {
      var on = b.getAttribute("data-value") === category;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    updatePlayerState();
  }
  function refreshProgress() {
    renderList();
    var card = document.getElementById("homeVideosCard");
    if (card) card.outerHTML = homeCard();
  }
  function syncDeepLink() {
    if (!linkedVideoId) return;
    if (requestedVideo()) {
      try {
        history.replaceState(history.state, "", location.pathname + location.search + "#/videos/" + encodeURIComponent(selected));
      } catch (e) { /* The selected video still opens without updating the address. */ }
    }
    linkedVideoId = "";
    if (deepLinkTimer) { clearTimeout(deepLinkTimer); deepLinkTimer = null; }
    var box = document.getElementById("videoFeatured");
    if (box) {
      box.classList.remove("video-deep-link");
      box.removeAttribute("data-linked-video");
    }
  }

  function select(id, scroll) {
    if (locked()) { stop(); render(); return; }
    if (!byId(id)) return;
    selected = id;
    syncDeepLink();
    renderPlayer();
    renderList();
    if (scroll) {
      var box = document.getElementById("videoFeatured");
      if (box) {
        var rect = box.getBoundingClientRect();
        var header = document.querySelector(".topbar");
        var hh = header ? header.getBoundingClientRect().height : 0;
        if (rect.top < hh || rect.top > window.innerHeight * 0.6) {
          window.scrollTo({ top: window.scrollY + rect.top - hh - 12, behavior: "smooth" });
        }
      }
    }
  }
  function changeFilters(changeCategory) {
    var f = filtered();
    if (changeCategory && f.length && !f.some(function (v) { return v.id === selected; })) {
      selected = f[0].id;
      renderPlayer();
    }
    renderList();
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-video-action]");
    if (!t || !H) return;
    var action = t.getAttribute("data-video-action"), value = t.getAttribute("data-value");
    if (locked()) { stop(); render(); return; }
    if (action === "select") { select(value, true); return; }
    if (action === "prev" || action === "next") {
      var seq = sequence(), i = seq.map(function (v) { return v.id; }).indexOf(selected);
      var target = seq[i + (action === "next" ? 1 : -1)];
      if (target) select(target.id, false);
      return;
    }
    if (action === "watched") {
      setWatched(value, !watched()[value]);
      var replacement = Array.prototype.filter.call(document.querySelectorAll("[data-video-action='watched']"), function (b) {
        return b.getAttribute("data-value") === value && b.className.indexOf("video-check") >= 0;
      })[0];
      if (t.id === "videoWatchedToggle") document.getElementById("videoWatchedToggle").focus({ preventScroll: true });
      else if (replacement) replacement.focus({ preventScroll: true });
      return;
    }
    if (action === "filter") { category = value; changeFilters(true); return; }
    if (action === "clear") {
      category = "all"; query = "";
      var input = document.getElementById("videoSearch");
      if (input) input.value = "";
      renderList(); return;
    }
    if (action === "reload") { renderPlayer(); return; }
    if (action === "retry") {
      fetch("data/videos-manifest.json").then(function (r) { if (!r.ok) throw new Error("load failed"); return r.json(); })
        .then(function (m) { setManifest(m); render(); })
        .catch(function () { H.toast("The video library is still unavailable."); });
    }
  });
  document.addEventListener("input", function (e) {
    if (e.target && e.target.id === "videoSearch") {
      query = e.target.value;
      var box = document.getElementById("videoList");
      if (box) box.scrollTop = 0;
      renderList();
    }
  });
  if (navigator.serviceWorker) {
    navigator.serviceWorker.addEventListener("message", function (e) {
      if (e.data && e.data.type === "VIDEO_CACHED") {
        var v = byId(selected);
        if (v) updateOffline(v);
      }
    });
  }
  window.addEventListener("storage", function (e) {
    if (H && e.key === KEY) {
      if (e.newValue === null) memoryWatched = {};
      refreshProgress();
    }
  });

  function setManifest(m) {
    if (m && Array.isArray(m.videos)) {
      manifest = m;
      manifest.videos = m.videos.filter(function (v) {
        return v && typeof v.id === "string" && /^videos\/[A-Za-z0-9_-]+\.mp4$/.test(v.file || "");
      });
    }
  }
  window.AcademyVideos = {
    init: function (host, m) { H = host; setManifest(m); },
    unitLinks: unitLinks,
    render: render, stop: stop, homeCard: homeCard, locked: locked,
    reset: function () { memoryWatched = {}; try { localStorage.removeItem(KEY); } catch (e) {} }
  };
})();
