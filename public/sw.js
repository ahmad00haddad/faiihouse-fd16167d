// Admin phone notifications only. No fetch handler and no cache on purpose:
// the site must always load fresh after a publish.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let message = {};
  try {
    message = event.data ? event.data.json() : {};
  } catch {
    // Show the generic text below.
  }
  event.waitUntil(
    self.registration.showNotification(message.title || "فَيّ هاوس", {
      body: message.body || "وصلكم شيء جديد.",
      icon: "/icons/icon-192.png",
      lang: "ar",
      dir: "rtl",
      data: { url: message.url || "/admin?tab=leads" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "/admin", self.location.origin).href;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      // An open admin page may hold unsaved edits: switch its tab, do not reload it.
      const admin = windows.find((w) => new URL(w.url).pathname.replace(/\/$/, "") === "/admin");
      if (admin) {
        admin.postMessage({ type: "open-leads", url });
        return admin.focus();
      }
      return self.clients.openWindow(url);
    })(),
  );
});
