// Shows the notification, even when the website is closed
self.addEventListener("push", e => {
  const d = e.data?.json().data || {};
  e.waitUntil(self.registration.showNotification(d.title || "CJPTV News", {
    body: d.body || "A new story is out.",
    icon: "/favicon.png",
    tag: d.id,
    data: { url: d.url || "/" }
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(clients.openWindow(e.notification.data.url));
});