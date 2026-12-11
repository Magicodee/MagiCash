// Adds the notifications card to the Settings page.
const PUSH_URL = 'https://magicash-push.ma9834673.workers.dev';
const VAPID_PUBLIC = 'BAYMke2quDG5SVxKzsozHcHegm47cz67wef-z7aZ4fO4ENefGMi4cI5O-xnA4iTYeXNONoBWIRDnN8tZiamY7c8';
const SHOW_TEST = false; // set to false before publishing
(() => {
  const t = (en, ar) => S.lang === 'ar' ? ar : en;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const current = async () => (await (await navigator.serviceWorker.ready).pushManager.getSubscription());
  const api = async (path, body) => { const r = await fetch(PUSH_URL + path, { method: 'POST', body: JSON.stringify(body) }); if (!r.ok) throw new Error(r.status); };
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  async function draw(card, msg = '') {
    const sub = supported ? await current() : null;
    card.innerHTML = '<h3></h3><p class="m"></p>';
    card.querySelector('h3').textContent = '🔔 ' + t('Daily reminder', 'تذكير يومي');
    const p = card.querySelector('p');
    if (ios && !installed) return void (p.textContent = t('On iPhone: tap Share, then Add to Home Screen, and open MagiCash from the new icon.', 'على الآيفون: دوس مشاركة، وبعدين "إضافة إلى الشاشة الرئيسية"، وافتح MagiCash من الأيقونة.'));
    if (!supported) return void (p.textContent = t('This browser does not support notifications.', 'المتصفح ده مش بيدعم الإشعارات.'));
    if (!PUSH_URL || !VAPID_PUBLIC) return void (p.textContent = t('Reminders are not set up yet.', 'التذكيرات لسه ما اتجهزتش.'));
    p.textContent = msg || t('Smart reminders twice a week.', 'تنبيهات ذكية مرتين في الأسبوع.');
    const b = document.createElement('button');
    b.className = sub ? '' : 'go';
    b.textContent = sub ? t('Turn off', 'إيقاف') : t('Turn on', 'فعّل الإشعارات');
    b.onclick = async () => {
      b.disabled = true;
      try {
        if (sub) { await api('/unsubscribe', { endpoint: sub.endpoint }); await sub.unsubscribe(); return draw(card); }
        if (await Notification.requestPermission() !== 'granted') return draw(card, t('Notifications are blocked. Allow them in your settings.', 'الإشعارات مقفولة. اسمح بيها من الإعدادات.'));
        const reg = await navigator.serviceWorker.ready;
        const s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(VAPID_PUBLIC) });
        try { await api('/subscribe', { endpoint: s.endpoint }); } catch (e) { await s.unsubscribe(); throw e; }
        draw(card, t('Done ✅', 'تمام، اتفعّلت ✅'));
      } catch (e) { draw(card, t('Something went wrong. Try again.', 'حصلت مشكلة. جرّب تاني.') + ' [' + e.name + ': ' + e.message + ']'); }
    };
    card.append(b);
    if (sub && SHOW_TEST) {
      const test = document.createElement('button');
      test.textContent = t('Test notification', 'جرّب إشعار');
      test.onclick = async () => {
        try { await api('/test', { endpoint: sub.endpoint }); p.textContent = t('Lock the screen. It arrives in 20 seconds.', 'اقفل الشاشة. هيوصلك بعد 20 ثانية.'); }
        catch (e) { p.textContent = e.name + ': ' + e.message; }
      };
      card.append(' ', test);
    }
  }
  // Saves a small summary on the phone only, so sw.js can personalise messages.
  async function remember() {
    if (!('caches' in window)) return;
    const from = today(6), week = S.tx.filter(x => !x.inc && x.date >= from && x.date <= today());
    const by = {}; week.forEach(x => by[x.cat] = (by[x.cat] || 0) + x.amt);
    const top = Object.keys(by).sort((a, b) => by[b] - by[a])[0];
    const month = sum(S.tx.filter(x => !x.inc && x.date.startsWith(today().slice(0, 7))));
    const data = { lang: S.lang, last: S.tx.map(x => x.date).sort().pop(), budgetPct: S.budget ? Math.round(month / S.budget * 100) : 0,
      top: top ? cn(top) : '', topAmt: top && !S.hide ? money(by[top]) : '', week: week.length && !S.hide ? money(sum(week)) : '' };
    try { await (await caches.open('magicash-notify')).put('./summary', new Response(JSON.stringify(data))); } catch (e) {}
  }
  const add = () => {
    const main = document.querySelector('#app main');
    if (page !== 'prefs' || !main || document.getElementById('notifyCard')) return;
    const card = document.createElement('section');
    card.className = 'card'; card.id = 'notifyCard';
    main.append(card); draw(card);
  };
  new MutationObserver(() => { add(); remember(); }).observe(document.getElementById('app'), { childList: true, subtree: true });
  add();
  remember();
})();
