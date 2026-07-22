// ══════════════════════════════════════════════════════
//  Service Worker — 売上管理システム
//  オフライン対応 / PWA キャッシュ戦略
// ══════════════════════════════════════════════════════

const CACHE_NAME = 'sales-app-v5';

// キャッシュするファイル一覧
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
];

// ── インストール: 初回キャッシュ ──
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

// ── アクティベート: 古いキャッシュを削除 ──
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// ── フェッチ: ネットワーク優先（オンライン時は常に最新版を取得し、
//    オフライン時のみキャッシュにフォールバック）──
// ※以前は「キャッシュ優先」だったため、アプリを更新してもホーム画面に
//   追加済みの端末では古いバージョンが表示され続ける不具合があった
self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (!response || response.status !== 200) return response;
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        return response;
      })
      .catch(() => {
        // オフライン時はキャッシュから返す（なければメインページにフォールバック）
        return caches.match(event.request).then(cached => cached || caches.match('./index.html'));
      })
  );
});
