/* Fairfax County Criminal Justice Academy Prep — Full Admin agency update alerts. */
(function () {
  "use strict";
  var STORE = "fccja-agency-alerts-v1";
  var panel = null;
  var isAdmin = function () { return false; };
  var feed = null;
  var loading = false;
  var message = "";
  var requestId = 0;
  var controller = null;
  var pending = null;
  var fallbackState = { read: [], dismissed: [] };
  var storageFailed = false;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function allowed() {
    if (!isAdmin()) return false;
    return !window.StaffAccess || window.StaffAccess.canAdminTab("full");
  }
  function safeUrl(value) {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      var u = new URL(value);
      return u.protocol === "https:" || u.protocol === "http:" ? u.href : "";
    } catch (e) { return ""; }
  }
  function list(v) {
    return Array.isArray(v) ? v.filter(function (x) { return typeof x === "string"; }) : [];
  }
  function readState() {
    if (storageFailed) return fallbackState;
    try {
      var raw = localStorage.getItem(STORE);
      var s = raw ? JSON.parse(raw) : {};
      fallbackState = { read: list(s && s.read), dismissed: list(s && s.dismissed) };
    } catch (e) {
      try { localStorage.getItem(STORE); } catch (err) { storageFailed = true; }
    }
    return { read: fallbackState.read.slice(), dismissed: fallbackState.dismissed.slice() };
  }
  function saveState(s) {
    fallbackState = s;
    try { localStorage.setItem(STORE, JSON.stringify(s)); storageFailed = false; }
    catch (e) { storageFailed = true; }
  }
  function add(arr, id) { if (arr.indexOf(id) < 0) arr.push(id); }
  function remove(arr, id) { return arr.filter(function (x) { return x !== id; }); }

  function dateLabel(value, withTime) {
    if (!value) return "Not available";
    var str = String(value);
    var d = /^\d{4}-\d{2}-\d{2}$/.test(str) ? new Date(str + "T12:00:00") : new Date(str);
    if (isNaN(d.getTime())) return str;
    var opts = { year: "numeric", month: "short", day: "numeric" };
    if (withTime && !/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      opts.timeZone = "America/New_York";
      opts.hour = "numeric";
      opts.minute = "2-digit";
      opts.timeZoneName = "short";
    }
    return new Intl.DateTimeFormat("en-US", opts).format(d);
  }
  function shortAgency(name) {
    var aliases = {
      "Virginia DCJS": "DCJS",
      "Virginia LIS (Code of Virginia)": "Virginia LIS",
      "Fairfax County Criminal Justice Academy": "Fairfax CJA",
      "Fairfax County Sheriff's Office": "FCSO"
    };
    return Object.prototype.hasOwnProperty.call(aliases, name) ? aliases[name] : name;
  }
  function normalize(data) {
    if (!data || !Array.isArray(data.alerts) || !Array.isArray(data.monitoredAgencies)) {
      throw new Error("Invalid alerts feed");
    }
    var seen = Object.create(null);
    return {
      lastChecked: data.lastChecked || "",
      monitoredAgencies: data.monitoredAgencies.filter(function (a) { return typeof a === "string"; }),
      alerts: data.alerts.filter(function (a) {
        return a && typeof a === "object";
      }).map(function (a, i) {
        var id = a.id != null && String(a.id) !== "" ? String(a.id) : [a.agency, a.date, a.title, i].join("|");
        if (seen[id]) id = id + "-" + i;
        seen[id] = true;
        var sources = [];
        function source(url, label) {
          var safe = safeUrl(url);
          if (safe && !sources.some(function (s) { return s.url === safe; })) {
            sources.push({ url: safe, label: label ? String(label) : "View source" });
          }
        }
        var single = typeof a.source === "object" && a.source ? a.source : null;
        source(a.sourceUrl || a.url || a.link || (single && single.url) || (typeof a.source === "string" ? a.source : ""), a.sourceLabel || (single && single.label));
        if (Array.isArray(a.sources)) a.sources.forEach(function (s) {
          if (typeof s === "string") source(s, "");
          else if (s) source(s.url || s.sourceUrl, s.label || s.title);
        });
        return {
          id: id,
          severity: ["urgent", "update", "info"].indexOf(a.severity) >= 0 ? a.severity : "info",
          agency: String(a.agency || "Academy Prep"),
          date: String(a.date || ""),
          title: String(a.title || "Agency update"),
          summary: String(a.summary || a.description || ""),
          sources: sources
        };
      })
    };
  }

  function clear() {
    requestId++;
    if (controller) controller.abort();
    controller = null;
    pending = null;
    loading = false;
    feed = null;
    message = "";
    if (panel) panel.remove();
    panel = null;
  }

  function button(action, label, id, extra, disabled) {
    return '<button type="button" class="agency-btn ' + (extra || "") + '" data-agency-action="' + action + '"' +
      (id == null ? "" : ' data-agency-id="' + esc(id) + '"') + (disabled ? " disabled" : "") + ">" + esc(label) + "</button>";
  }

  function render() {
    if (!panel) return;
    if (!allowed()) { clear(); return; }
    if (!panel.isConnected) { clear(); return; }
    var active = document.activeElement;
    var focusAction = active && panel.contains(active) ? active.getAttribute("data-agency-action") : null;
    var focusId = active && panel.contains(active) ? active.getAttribute("data-agency-id") : null;
    var s = readState();
    var all = feed ? feed.alerts : [];
    var visible = all.filter(function (a) { return s.dismissed.indexOf(a.id) < 0; });
    var unread = visible.filter(function (a) { return s.read.indexOf(a.id) < 0; });
    var dismissedCount = all.length - visible.length;
    var badge = feed ? (unread.length ? unread.length + " New" : "All Caught Up") : (loading ? "Loading…" : "Unavailable");

    var html = '<div class="agency-header"><div class="agency-heading-row"><div><div class="agency-eyebrow">Full Admin only</div><div class="agency-title-row"><h2 id="agencyAlertsTitle">Agency Update Alerts</h2><span class="agency-count' +
      (unread.length ? " has-new" : "") + '" role="status" aria-live="polite">' + esc(badge) + '</span></div></div>' +
      '<div class="agency-toolbar">' + button("read-all", "Mark All Read", null, "agency-btn-dark", !unread.length) +
      button("refresh", loading ? "Refreshing…" : "Refresh Alerts", null, "agency-btn-gold", loading) + "</div></div>";
    if (feed) {
      html += '<div class="agency-monitor"><p><span class="agency-monitor-label">Last checked:</span> ' +
        '<time datetime="' + esc(feed.lastChecked) + '">' + esc(dateLabel(feed.lastChecked, true)) + "</time></p>" +
        '<ul class="agency-pills" aria-label="Monitored agencies">' + feed.monitoredAgencies.map(function (a) {
          return '<li title="' + esc(a) + '" aria-label="' + esc(a) + '">' + esc(shortAgency(a)) + "</li>";
        }).join("") + "</ul></div>";
    }
    html += '</div><div class="agency-content"><p class="agency-feedback" role="status" aria-live="polite"' +
      (message ? "" : " hidden") + ">" + esc(message) + "</p>";
    if (!feed) {
      html += '<p class="agency-empty">' + (loading ? "Loading agency alerts…" : "Agency alerts could not be loaded. Select Refresh Alerts to try again.") + "</p>";
    } else if (!visible.length) {
      html += '<p class="agency-empty">' + (dismissedCount ? "All alerts have been dismissed." : "No agency alerts at this time.") + "</p>";
    } else {
      html += '<div class="agency-list">' + visible.map(function (a) {
        var isRead = s.read.indexOf(a.id) >= 0;
        return '<article class="agency-item ' + (isRead ? "is-read" : "is-unread") + '" data-severity="' + a.severity + '">' +
          '<div class="agency-meta"><span class="agency-severity severity-' + a.severity + '">' + esc(a.severity) + "</span>" +
          '<span class="agency-name">' + esc(a.agency) + '</span><time datetime="' + esc(a.date) + '">' + esc(dateLabel(a.date, false)) + "</time>" +
          (isRead ? '<span class="agency-read-label">Read</span>' : "") + "</div>" +
          "<h3>" + esc(a.title) + '</h3><p class="agency-summary">' + esc(a.summary) + "</p>" +
          '<div class="agency-item-footer"><div class="agency-sources">' + a.sources.map(function (src) {
            return '<a href="' + esc(src.url) + '" target="_blank" rel="noopener noreferrer">' + esc(src.label) + ' <span aria-hidden="true">↗</span><span class="agency-sr">(opens in a new tab)</span></a>';
          }).join("") + '</div><div class="agency-item-actions">' +
          button("toggle", isRead ? "Mark Unread" : "Mark Read", a.id, "", false) +
          button("dismiss", "Dismiss", a.id, "", false) + "</div></div></article>";
      }).join("") + "</div>";
    }
    if (dismissedCount) {
      html += '<div class="agency-dismissed"><span>' + dismissedCount + " dismissed " + (dismissedCount === 1 ? "alert" : "alerts") + "</span>" +
        button("restore", "Restore Dismissed", null, "agency-btn-link", false) + "</div>";
    }
    html += "</div>";
    panel.innerHTML = html;
    panel.setAttribute("aria-busy", loading ? "true" : "false");
    if (focusAction) {
      var buttons = Array.prototype.slice.call(panel.querySelectorAll("[data-agency-action]"));
      var target = buttons.filter(function (b) {
        return !b.disabled && b.getAttribute("data-agency-action") === focusAction && b.getAttribute("data-agency-id") === focusId;
      })[0];
      if (!target) target = buttons.filter(function (b) { return !b.disabled && b.getAttribute("data-agency-action") === "refresh"; })[0];
      if (target) target.focus({ preventScroll: true });
    }
  }

  function load(manual) {
    if (!panel || !allowed()) return;
    if (pending) return pending;
    var id = ++requestId;
    loading = true;
    message = "";
    controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    render();
    var url = new URL("data/agency-alerts.json", document.baseURI);
    url.searchParams.set("_", String(Date.now()));
    var opts = { cache: "no-store", credentials: "same-origin" };
    if (controller) opts.signal = controller.signal;
    pending = fetch(url.href, opts).then(function (res) {
      if (!res.ok) throw new Error("Alerts request failed");
      var offline = res.headers.get("X-Agency-Alerts-Cache") === "offline";
      return res.json().then(function (data) { return { data: normalize(data), offline: offline }; });
    }).then(function (result) {
      if (id !== requestId) return;
      feed = result.data;
      loading = false;
      pending = null;
      controller = null;
      message = result.offline ? "You are offline or the alerts feed is unavailable. Showing the saved alerts." : (manual ? "Alerts refreshed." : "");
      render();
    }).catch(function () {
      if (id !== requestId) return;
      loading = false;
      pending = null;
      controller = null;
      message = feed ? "Could not refresh alerts. Showing the previously loaded alerts." : "";
      render();
    });
    return pending;
  }

  function mount(adminCheck) {
    clear();
    isAdmin = adminCheck;
    if (!allowed()) return;
    var main = document.getElementById("main");
    var head = main && main.querySelector(".page-head");
    if (!head || !main.querySelector(".cmd-tabs")) return;
    panel = document.createElement("section");
    panel.id = "agencyAlerts";
    panel.className = "agency-alerts";
    panel.setAttribute("aria-labelledby", "agencyAlertsTitle");
    head.insertAdjacentElement("afterend", panel);
    panel.addEventListener("click", function (e) {
      var b = e.target.closest("[data-agency-action]");
      if (!b || !panel || !panel.contains(b)) return;
      if (!allowed()) { clear(); return; }
      var action = b.getAttribute("data-agency-action");
      var id = b.getAttribute("data-agency-id");
      var s = readState();
      message = "";
      if (action === "refresh") { load(true); return; }
      if (action === "toggle") {
        s.read = s.read.indexOf(id) >= 0 ? remove(s.read, id) : s.read.concat([id]);
      } else if (action === "dismiss") {
        add(s.dismissed, id);
        add(s.read, id);
      } else if (action === "read-all" && feed) {
        feed.alerts.forEach(function (a) { add(s.read, a.id); });
      } else if (action === "restore" && feed) {
        feed.alerts.forEach(function (a) { s.dismissed = remove(s.dismissed, a.id); });
      } else return;
      saveState(s);
      render();
    });
    load(false);
  }

  function syncAccess() {
    if (panel && (!allowed() || !panel.isConnected)) clear();
  }
  // Remove the panel before navigating, including when an Admin session stays unlocked.
  window.addEventListener("hashchange", function () {
    var route = (location.hash || "").replace(/^#\/?/, "").split(/[\/?]/)[0];
    if (panel && (route !== "commander" || !allowed())) clear();
  });
  window.addEventListener("storage", function (e) {
    if (panel && (e.key === STORE || e.key === null)) render();
  });
  window.AgencyAlerts = { mount: mount, clear: clear, syncAccess: syncAccess };
})();
