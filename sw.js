/* Fairfax County Criminal Justice Academy Prep offline service worker — 4th Edition */
const CACHE = "fccja-academy-prep-v35";
const VIDEO_CACHE = "fccja-academy-videos-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./academy-core.js",
  "./academy.js",
  "./field-sheets.js",
  "./msr.js",
  "./handbook/Fairfax_County_Medical_Status_Report.pdf",
  "./athletic-trainer-data.js",
  "./athletic-trainer.js",
  "./features.js",
  "./control-tactics.js",
  "./howto.js",
  "./staff-access.js",
  "./staff-info.js",
  "./agency-alerts.js",
  "./agency-alerts.css",
  "./recruits.js",
  "./recruits.css",
  "./equipment-checklist.js",
  "./equipment-checklist.css",
  "./staff-info.css",
  "./data/agency-alerts.json",
  "./features.css",
  "./videos.js",
  "./videos.css",
  "./manifest.webmanifest",
  "./fonts/SourceSans3.ttf",
  "./fonts/LibreBaskerville.ttf",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png",
  "./data/units.json",
  "./data/library.json",
  "./data/handbook-reference.json",
  "./data/schedule-template.json",
  "./data/practical-checklists.json",
  "./data/videos-manifest.json",
  "./handbook/Virginia_Law_Enforcement_and_Sheriffs_Office_Handbook.pdf",
  "./handbook/Fairfax_CJA_Control_Tactics_Handbook.pdf",
  "./images/control-tactics/sterile-mat-protocol.svg",
  "./images/control-tactics/use-of-force-spectrum.svg",
  "./images/control-tactics/handcuffing-recovery.svg",
  "./images/control-tactics/strike-zones-map.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE)
    .then((cache) => cache.addAll(ASSETS.map((asset) => new Request(asset, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== VIDEO_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const pendingVideos = new Map();
const recentVideos = new Map();

function isVideo(url) {
  const scope = new URL(self.registration.scope);
  return url.pathname.startsWith(scope.pathname + "videos/") && /\.mp4$/i.test(url.pathname);
}

async function notifyClients(key) {
  const clients = await self.clients.matchAll({ type: "window" });
  clients.forEach((client) => client.postMessage({ type: "VIDEO_CACHED", file: key }));
}

// Store complete videos only: Cache Storage cannot save partial (206) responses.
function fullVideo(key) {
  if (pendingVideos.has(key)) return pendingVideos.get(key);
  const recent = recentVideos.get(key);
  if (recent && Date.now() - recent.time < 15000) return Promise.resolve({ blob: recent.blob, type: recent.type });

  const task = (async () => {
    let cache = null;
    try { cache = await caches.open(VIDEO_CACHE); } catch (e) { /* storage unavailable */ }
    try {
      const res = await fetch(new Request(key, { cache: "no-cache" }));
      if (res.status === 200) {
        const type = res.headers.get("Content-Type") || "video/mp4";
        const blob = await res.blob();
        let stored = false;
        if (cache) {
          try {
            await cache.put(key, new Response(blob, {
              status: 200,
              headers: { "Content-Type": "video/mp4", "Content-Length": String(blob.size) }
            }));
            stored = true;
          } catch (e) { /* quota exceeded; still allow online playback */ }
        }
        recentVideos.clear();
        recentVideos.set(key, { blob, type: "video/mp4", time: Date.now() });
        setTimeout(() => {
          const item = recentVideos.get(key);
          if (item && item.blob === blob) recentVideos.delete(key);
        }, 15000);
        if (stored) notifyClients(key).catch(() => {});
        return { blob, type: "video/mp4", originalType: type };
      }
      if (cache) {
        const cached = await cache.match(key);
        if (cached && res.status >= 500) return { blob: await cached.blob(), type: "video/mp4" };
      }
      return { response: res };
    } catch (err) {
      if (cache) {
        const cached = await cache.match(key);
        if (cached) {
          // Briefly reuse the offline copy for subsequent seeks.
          const blob = await cached.blob();
          recentVideos.clear();
          recentVideos.set(key, { blob, type: "video/mp4", time: Date.now() });
          setTimeout(() => {
            const item = recentVideos.get(key);
            if (item && item.blob === blob) recentVideos.delete(key);
          }, 15000);
          return { blob, type: "video/mp4" };
        }
      }
      throw err;
    }
  })().finally(() => pendingVideos.delete(key));
  pendingVideos.set(key, task);
  return task;
}

function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec((header || "").trim());
  if (!m || (m[1] === "" && m[2] === "")) return null;
  let start, end;
  if (m[1] === "") {
    const suffix = Number(m[2]);
    if (suffix <= 0) return { invalid: true };
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (size === 0 || start >= size || start > end) return { invalid: true };
  return { start, end };
}

async function videoResponse(req, url) {
  const clean = new URL(url.href);
  clean.search = "";
  clean.hash = "";
  try {
    const result = await fullVideo(clean.href);
    if (!result.blob) return result.response || Response.error();
    const blob = result.blob;
    const size = blob.size;
    const headers = {
      "Content-Type": result.type || "video/mp4",
      "Accept-Ranges": "bytes",
      "Content-Length": String(size)
    };
    const rangeHeader = req.headers.get("range");
    const range = rangeHeader ? parseRange(rangeHeader, size) : null;
    if (!range) return new Response(req.method === "HEAD" ? null : blob, { status: 200, headers });
    if (range.invalid) {
      return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + size } });
    }
    headers["Content-Range"] = "bytes " + range.start + "-" + range.end + "/" + size;
    headers["Content-Length"] = String(range.end - range.start + 1);
    return new Response(req.method === "HEAD" ? null : blob.slice(range.start, range.end + 1, "video/mp4"), {
      status: 206,
      headers
    });
  } catch (e) {
    return Response.error();
  }
}

self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || data.type !== "CACHE_VIDEO" || typeof data.file !== "string") return;
  let url;
  try { url = new URL(data.file, self.registration.scope); } catch (e) { return; }
  if (url.origin !== self.location.origin || !isVideo(url)) return;
  url.search = "";
  url.hash = "";
  event.waitUntil((async () => {
    const cache = await caches.open(VIDEO_CACHE);
    if (await cache.match(url.href)) {
      await notifyClients(url.href);
      return;
    }
    await fullVideo(url.href);
  })().catch(() => {}));
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if ((req.method === "GET" || req.method === "HEAD") && isVideo(url)) {
    event.respondWith(videoResponse(req, url));
    return;
  }
  if (req.method !== "GET") return;
  if (url.pathname === new URL("./data/agency-alerts.json", self.registration.scope).pathname) {
    const task = (async () => {
      let response = null;
      try {
        response = await fetch(new Request(req.url, { cache: "no-store", credentials: "same-origin" }));
        if (response.ok) {
          try {
            const cache = await caches.open(CACHE);
            await cache.put("./data/agency-alerts.json", response.clone());
          } catch (e) { /* Offline storage unavailable; still return fresh alerts. */ }
          return response;
        }
      } catch (e) { /* Fall back to the saved feed when offline. */ }
      try {
        const cache = await caches.open(CACHE);
        const cached = await cache.match("./data/agency-alerts.json");
        if (cached) {
          const headers = new Headers(cached.headers);
          headers.set("X-Agency-Alerts-Cache", "offline");
          return new Response(await cached.blob(), { status: cached.status, statusText: cached.statusText, headers });
        }
      } catch (e) { /* No saved feed available. */ }
      return response || Response.error();
    })();
    event.respondWith(task);
    event.waitUntil(task.catch(() => {}));
    return;
  }
  // Large illustrated handbook: cache only after the user opens or downloads it.
  // Handle navigation here so the PDF is never stored as the app's offline index.
  const duiUrl = new URL("./handbook/Field_Sobriety_Testing_Illustrated_Handbook.pdf", self.registration.scope).href;
  if (url.origin + url.pathname === duiUrl) {
    const task = (async () => {
      let cache = null;
      let saved = null;
      try {
        cache = await caches.open(CACHE);
        saved = await cache.match(duiUrl);
      } catch (e) { /* Continue with the network. */ }
      if (!saved) {
        const response = await fetch(duiUrl);
        if (!response.ok || response.status !== 200) return response;
        saved = new Response(await response.blob(), {
          status: 200,
          headers: { "Content-Type": response.headers.get("Content-Type") || "application/pdf" }
        });
        if (cache) {
          try { await cache.put(duiUrl, saved.clone()); }
          catch (e) { /* Storage unavailable or full; still return the PDF. */ }
        }
      }
      const rangeHeader = req.headers.get("range");
      if (rangeHeader) {
        const blob = await saved.blob();
        const range = parseRange(rangeHeader, blob.size);
        if (range && range.invalid) {
          return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + blob.size } });
        }
        if (range) {
          return new Response(blob.slice(range.start, range.end + 1, "application/pdf"), {
            status: 206,
            headers: {
              "Content-Type": "application/pdf",
              "Content-Range": "bytes " + range.start + "-" + range.end + "/" + blob.size,
              "Content-Length": String(range.end - range.start + 1),
              "Accept-Ranges": "bytes"
            }
          });
        }
      }
      return saved;
    })();
    event.respondWith(task);
    event.waitUntil(task.catch(() => {}));
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith(fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put("./index.html", copy));
      return res;
    }).catch(() => caches.match("./index.html")));
    return;
  }
  if (url.pathname === new URL("./data/videos-manifest.json", self.registration.scope).pathname) {
    event.respondWith(fetch(req).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put("./data/videos-manifest.json", copy));
      }
      return res;
    }).catch(() => caches.match("./data/videos-manifest.json", { ignoreSearch: true })));
    return;
  }
  // App-shell files: network first so phones pick up updates while online; fall back to cache offline.
  const shell = /\.(?:html|js|css|webmanifest)$/i.test(url.pathname) || url.pathname.endsWith("/");
  if (shell) {
    event.respondWith(
      fetch(req, { cache: "no-cache" }).then((res) => {
        if (res && res.ok && res.status !== 206) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then((cached) => cached || caches.match("./index.html")))
    );
    return;
  }
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => cached || fetch(req).then((res) => {
      if (res && res.ok && res.status !== 206) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    }))
  );
});
