// Service worker minimal : rend l'administration installable. Aucune donnée n'est mise en cache
// (l'espace admin est privé et toujours chargé depuis le réseau).
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
