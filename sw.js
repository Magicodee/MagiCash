// Shows a notification when the (empty) push arrives. The line is picked on the phone.
const LINES = [
  'صرفت إيه النهارده؟ اعترف 👀',
  'محفظتك بتسأل عليك. سجّل مصاريف اليوم.',
  'دقيقة واحدة: سجّل قبل ما تنسى الفلوس راحت فين.',
  'لو ما صرفتش حاجة النهارده، إحنا فخورين. لو صرفت، سجّل.',
  'القهوة مش هتسجل نفسها ☕',
  'التحقيق اليومي بدأ: فين فلوس النهارده؟'
];
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('push', e => e.waitUntil(self.registration.showNotification('MagiCash', {
  body: LINES[Math.floor(Math.random() * LINES.length)], icon: 'icon-192.png', tag: 'daily', dir: 'rtl'
})));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(w => {
    const open = w.find(c => c.url.startsWith(self.registration.scope));
    return open ? open.focus() : clients.openWindow(self.registration.scope);
  }));
});
