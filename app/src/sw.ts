import {
  cleanupOutdatedCaches,
  matchPrecache,
  precacheAndRoute,
  createHandlerBoundToURL,
} from "workbox-precaching";
import { cacheNames, clientsClaim } from "workbox-core";
import { registerRoute } from "workbox-routing";

declare let self: ServiceWorkerGlobalScope;

self.skipWaiting();
clientsClaim();

// Precache static assets (install-time caching, routing added separately)
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.delete(cacheNames.runtime));
});

registerRoute(
  ({ request }) =>
    request.destination === "document" &&
    request.mode === "navigate" &&
    ["/", "/settings"].includes(new URL(request.url).pathname),
  createHandlerBoundToURL("/index.html"),
);

// Worker scripts also need COEP headers for cross-origin isolation.
// Service worker intercepts worker script fetches, so we must add the header explicitly.
registerRoute(
  ({ request }) => request.destination === "worker",
  async ({ request }) => {
    const cached = await matchPrecache(request.url);
    const response = cached || (await fetch(request));

    const headers = new Headers(response.headers);
    headers.set("Cross-Origin-Embedder-Policy", "require-corp");

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
);
