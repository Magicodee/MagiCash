// Notifications through OneSignal. Paste your App ID here:
const ONESIGNAL_APP_ID = '833e8a8d-5b49-4b36-9acb-8ef09900e653';
(() => {
  const t = (en, ar) => S.lang === 'ar' ? ar : en;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const folder = location.pathname.replace(/[^/]*$/, '');   // e.g. /MagiCash/
  let os = null, failed = '';
  if (ONESIGNAL_APP_ID) {
    const sdk = document.createElement('script');
    sdk.src = 'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';
    sdk.defer = true;
    sdk.onerror = () => { failed = 'OneSignal did not load'; refresh(); };
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push(async OneSignal => {
      try {
        await OneSignal.init({ appId: ONESIGNAL_APP_ID, serviceWorkerPath: folder.slice(1) + 'OneSignalSDKWorker.js', serviceWorkerParam: { scope: folder + 'push/' } });
        os = OneSignal; tag();
      } catch (e) { failed = e.message; }
      refresh();
    });
    document.head.append(sdk);
  }
  // Only the top category name is sent, never amounts.
  let lastTag = '';
  function tag() {
    if (!os || !os.User.PushSubscription.optedIn) return;
    const total = {};
    S.tx.filter(x => !x.inc && x.date >= today(29)).forEach(x => total[x.cat] = (total[x.cat] || 0) + x.amt);
    const top = Object.keys(total).sort((a, b) => total[b] - total[a])[0];
    if (top && top !== lastTag) { lastTag = top; os.User.addTag('top', top); }
  }
  function draw(card) {
    const on = os && os.User.PushSubscription.optedIn;
    card.innerHTML = '<h3></h3><p class="m"></p>';
    card.querySelector('h3').textContent = '🔔 ' + t('Notifications', 'الإشعارات');
    const p = card.querySelector('p');
    if (ios && !installed) return void (p.textContent = t('Add MagiCash to your Home Screen and open it from the icon.', 'ضيف MagiCash للشاشة الرئيسية وافتحه من الأيقونة.'));
    if (!ONESIGNAL_APP_ID) return void (p.textContent = t('Notifications are not set up yet.', 'الإشعارات لسه ما اتجهزتش.'));
    if (failed) return void (p.textContent = failed);
    if (!os) return void (p.textContent = t('Loading…', 'بيحمّل…'));
    p.textContent = on ? t('Notifications are on ✅', 'الإشعارات شغالة ✅') : t('Get fun, useful reminders.', 'تنبيهات خفيفة ومفيدة.');
    const b = document.createElement('button');
    b.className = on ? '' : 'go';
    b.textContent = on ? t('Turn off', 'إيقاف') : t('Turn on', 'فعّل الإشعارات');
    b.onclick = async () => {
      b.disabled = true;
      try {
        if (on) await os.User.PushSubscription.optOut();
        else { await os.Notifications.requestPermission(); await os.User.PushSubscription.optIn(); tag(); }
        setTimeout(() => draw(card), 1500);
      } catch (e) { p.textContent = e.message; b.disabled = false; }
    };
    card.append(b);
  }
  const refresh = () => { const c = document.getElementById('notifyCard'); if (c) draw(c); };
  const add = () => {
    const main = document.querySelector('#app main');
    if (page !== 'prefs' || !main || document.getElementById('notifyCard')) return;
    const card = document.createElement('section');
    card.className = 'card'; card.id = 'notifyCard';
    main.append(card); draw(card);
  };
  new MutationObserver(() => { add(); tag(); }).observe(document.getElementById('app'), { childList: true, subtree: true });
  add();
})();
