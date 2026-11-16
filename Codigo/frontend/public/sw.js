self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (evento) => evento.waitUntil(self.clients.claim()));

self.addEventListener('push', (evento) => {
  const aviso = (() => {
    try {
      return evento.data ? evento.data.json() : {};
    } catch {
      return { titulo: 'Doapp', mensagem: evento.data ? evento.data.text() : '' };
    }
  })();
  const link = aviso.link || '/';

  evento.waitUntil((async () => {
    const janelas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const jaEstaVendo = janelas.some((janela) =>
      janela.visibilityState === 'visible' && new URL(janela.url).pathname === link);
    if (jaEstaVendo) return;
    await self.registration.showNotification(aviso.titulo || 'Doapp', {
      body: aviso.mensagem || '',
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: aviso.tag || link,
      renotify: true,
      lang: 'pt-BR',
      data: { link },
    });
  })());
});

self.addEventListener('notificationclick', (evento) => {
  evento.notification.close();
  const link = (evento.notification.data && evento.notification.data.link) || '/';
  evento.waitUntil((async () => {
    const janelas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const aberta = janelas.find((janela) => new URL(janela.url).origin === self.location.origin);
    if (aberta) {
      await aberta.focus();
      return aberta.navigate(link);
    }
    return self.clients.openWindow(link);
  })());
});
