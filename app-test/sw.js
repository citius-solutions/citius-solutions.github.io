// Переезд Аппа: /app-test/ → /app/. Снимает старый кэш и регистрацию, открывает новый адрес.
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map(k => caches.delete(k)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
    for (const c of clients) {
      try {
        const u = new URL(c.url);
        const rest = u.pathname.replace(/^\/app-test\/?/, '') || '';
        const dest = '/app/' + rest + u.search + u.hash;
        c.navigate(dest);
      } catch (err) {}
    }
  })());
});
