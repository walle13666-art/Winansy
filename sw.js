// Версию кэша меняем при каждом обновлении приложения: v2, v3, ...
const CACHE = 'winansy-v10';
// Имена файлов — ровно как в репозитории (GitHub различает регистр букв)
const FILES = ['./', './index.html', './manifest.webmanifest', './Icon-192.PNG', './Icon-512.PNG'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});

// Удаляем старые кэши, чтобы телефон не держался за прошлую версию
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const isPage = e.request.mode === 'navigate';
  if (isPage) {
    // Страница: сначала сеть (чтобы правки доходили), без сети — сохранённая копия
    e.respondWith(
      fetch(e.request)
        .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return r; })
        .catch(() => caches.match('./index.html'))
    );
  } else {
    // Иконки и прочее: сначала из кэша
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
  }
});
