// Empty push arrives, the message is built on the phone from the user's own summary.
self.addEventListener('install', () => self.skipWaiting());
const any = a => a[Math.random() * a.length | 0];

async function message() {
  let s = {};
  try { s = await (await (await caches.open('magicash-notify')).match('./summary')).json(); } catch (e) {}
  const ar = s.lang !== 'en', L = (e, a) => ar ? a : e;
  const idle = s.last ? Math.floor((Date.now() - new Date(s.last + 'T12:00')) / 864e5) : null;
  const list = [
    any([L('Your wallet misses you. Log your spending.', 'محفظتك بتسأل عليك. سجّل مصاريفك.'), L('Coffee will not log itself ☕', 'القهوة مش هتسجل نفسها ☕')]),
    any([L('Think before you buy today. The court is watching ⚖️', 'فكّر قبل ما تشتري النهارده. المحكمة شايفاك ⚖️'), L('A no-spend day. Can you do it?', 'تحدي: يوم من غير ولا جنيه. تقدر؟')])
  ];
  const smart = [];
  if (idle >= 2) smart.push(L(`${idle} days without logging. Where did the money go?`, `بقالك ${idle} أيام ما سجلتش. الفلوس راحت فين من ورانا؟`));
  if (s.budgetPct >= 80) smart.push(L(`You used ${s.budgetPct}% of your budget. Easy!`, `خلصت ${s.budgetPct}% من الميزانية. اهدى شوية!`));
  if (s.top) smart.push(L(`${s.top} is winning this week${s.topAmt ? ': ' + s.topAmt : ''}. Again?`, `${s.top} كسبان الأسبوع ده${s.topAmt ? ': ' + s.topAmt : ''}. تاني؟`));
  if (s.week) smart.push(L(`This week: ${s.week}. The investigation is open 🔍`, `صرفت الأسبوع ده ${s.week}. التحقيق اتفتح 🔍`));
  // Mostly personal lines when we have data, sometimes a general one.
  return { body: any(smart.length && Math.random() < 0.7 ? smart : list), dir: ar ? 'rtl' : 'ltr' };
}

self.addEventListener('push', e => e.waitUntil(message().then(m =>
  self.registration.showNotification('MagiCash', { body: m.body, dir: m.dir, icon: 'icon-192.png', tag: 'magicash' }))));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(w => {
    const open = w.find(c => c.url.startsWith(self.registration.scope));
    return open ? open.focus() : clients.openWindow(self.registration.scope);
  }));
});
