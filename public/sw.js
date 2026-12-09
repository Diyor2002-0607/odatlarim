// Oddiy service worker: brauzerda (Telegram'dan tashqarida) bildirishnoma ko'rsatish uchun kerak.
// Hech narsani keshlamaydi, shuning uchun sayt har doim eng yangi versiyada ochiladi.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.length ? l[0].focus() : self.clients.openWindow('/')));
});
