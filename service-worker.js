
/* =====================================
   GIDY STUDIO
   V13 - Complete Offline App Shell
===================================== */

const CACHE_NAME = "gidy-studio-v13-cache-1";

const APP_FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",

  // App icons
  "./icons/icon-192.png",
  "./icons/icon-512.png",

  // CSS files
  "./css/style.css",
  "./css/home.css",
  "./css/premium.css?v=12",
  "./css/sheets.css",
  "./css/docs.css",
  "./css/pdf.css",
  "./css/resume.css",
  "./css/txt.css",

  // JavaScript files
  "./js/app.js",
  "./js/pwa.js",
  "./js/editor-tabs.js",
  "./js/navigation.js",
  "./js/home.js",
  "./js/docs.js",
  "./js/sheets.js",
  "./js/pdf.js",
  "./js/resume.js",
  "./js/txt.js",
  "./js/scan.js",
  "./js/gidy-studio-ai-v5.js"
];

// Install and cache available app files individually.
// One missing file will not prevent the other files from caching.
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      await Promise.all(
        APP_FILES.map(async (file) => {
          try {
            const url = new URL(file, self.registration.scope);
            const request = new Request(url.href, {
              cache: "reload"
            });

            const response = await fetch(request);

            if (response.ok) {
              await cache.put(request, response);
            }
          } catch (error) {
            console.warn("Could not cache:", file, error);
          }
        })
      );

      await self.skipWaiting();
    })()
  );
});

// Activate the new version and remove old Gidy Studio caches.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();

      await Promise.all(
        keys
          .filter(
            (key) =>
              key.startsWith("gidy-studio-") &&
              key !== CACHE_NAME
          )
          .map((key) => caches.delete(key))
      );

      await self.clients.claim();
    })()
  );
});

// Network first, then cached resources when offline.
self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Only handle resources belonging to Gidy Studio.
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      try {
        const response = await fetch(request);

        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);

          await cache.put(request, response.clone());
        }

        return response;
      } catch (error) {
        const cachedResponse = await caches.match(request, {
          ignoreSearch: true
        });

        if (cachedResponse) {
          return cachedResponse;
        }

        // If an offline page is requested, open the cached home page.
        if (request.mode === "navigate") {
          const homeURL = new URL(
            "./index.html",
            self.registration.scope
          );

          const homePage = await caches.match(homeURL.href);

          if (homePage) {
            return homePage;
          }
        }

        return new Response(
          "This resource is not available offline yet. Please reconnect to the internet.",
          {
            status: 503,
            headers: {
              "Content-Type": "text/plain; charset=utf-8"
            }
          }
        );
      }
    })()
  );
});
