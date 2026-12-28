/* Service Worker — עבודה אופליין מלאה. להעלאת גרסה חדשה: להעלות את VERSION. */
const VERSION = "v116";
const CACHE = "alum-measure-" + VERSION;
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png",
  "./leaflet/leaflet.js",
  "./leaflet/leaflet.css",
  "./i18n.js",
  "./fb/firebase-app.js",
  "./fb/firebase-auth.js",
  "./fb/firebase-firestore.js",
  "./profiles-catalog.pdf"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* network-first לדף עצמו (כדי לקבל עדכונים), cache fallback לאופליין */
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  /* בקשות לשרתים חיצוניים (הענן של הצוות, התחברות גוגל) — ישירות לרשת, בלי מטמון.
     ערוץ הסנכרון החי של Firestore הוא זרם שלא נגמר; שמירה שלו במטמון הייתה תוקעת אותו. */
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true })
        .then(m => m || caches.match("./index.html")))
  );
});
