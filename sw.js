/* Service worker ของระบบ Payslip: รับ Web Push แล้วแสดงการแจ้งเตือน (ไม่แคชหน้าเว็บ ไม่ทำงานออฟไลน์) */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) {}
  e.waitUntil(self.registration.showNotification(String(d.title || 'Payslip').slice(0, 80), {
    body: String(d.body || '').slice(0, 200),
    tag: String(d.tag || 'payslip'),
    renotify: true,
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    data: { url: String(d.url || '') }
  }));
});

// แตะการแจ้งเตือน: เปิดได้เฉพาะลิงก์ภายใต้หน้าเว็บของระบบนี้เท่านั้น
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const scope = self.registration.scope;
  let url = scope;
  try { const u = new URL((e.notification.data && e.notification.data.url) || scope, scope); if (u.href.indexOf(scope) === 0) url = u.href; } catch (_) {}
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if (c.url.indexOf(scope) === 0 && 'navigate' in c) { try { await c.navigate(url); return await c.focus(); } catch (_) {} }
    }
    return self.clients.openWindow(url);
  })());
});
