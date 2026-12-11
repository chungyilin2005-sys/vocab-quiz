/* 離線用的 Service Worker（說明見 AGENTS.md「PWA 與離線」）。
   - 頁面、pwa.js、題庫 data/*.json：安裝時預先快取。平常先連網拿最新（成功就更新快取），
     連網失敗或超過 3 秒才讀快取。所以從 GitHub 網頁直接上傳新檔，學生也馬上拿到新版。
   - 圖示、manifest：先讀快取。
   - 發音 audio/*.mp3：點過才下載並存起來，下次離線也能播；沒存過又沒網路時，
     頁面會自動改用裝置語音。
   改完檔案要跑 `node tools/build-sw.mjs`，VERSION、AUDIO_VERSION 才會更新。 */

// ==== 以下由 tools/build-sw.mjs 產生，請勿手改 ====
const VERSION = 'b5584984ae';
const AUDIO_VERSION = 'cb08313be8';
const ASSETS = [
  'index.html',
  'vocab-quiz.html',
  'grammar-practice.html',
  'grammar-exam.html',
  'pwa.js',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'data/A.json',
  'data/B.json',
  'data/C.json',
  'data/G.json',
  'data/P.json',
];
// ==== 產生區結束 ====

const PREFIX = 'vocab-quiz-';
const CACHE = `${PREFIX}${VERSION}`;
const AUDIO_CACHE = `${PREFIX}audio-${AUDIO_VERSION}`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS.map((a) => new Request(a, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  // 刪掉舊版的頁面快取；音檔有重做（AUDIO_VERSION 變了）才刪舊的音檔快取
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE && k !== AUDIO_CACHE)
          .map((k) => caches.delete(k)),
      ))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // 外部網站（GIPHY 動圖、?src= 的題庫）不經過快取
  if (url.origin !== self.location.origin) return;
  const path = url.pathname.slice(new URL(self.registration.scope).pathname.length);

  if (path.startsWith('audio/') && path.endsWith('.mp3')) {
    event.respondWith(audio(url));
    return;
  }
  // 首頁的網址可能是資料夾（…/vocab-quiz/），對應到 index.html
  const name = path === '' ? 'index.html' : path;
  if (/\.(png|webmanifest)$/.test(name)) {
    event.respondWith(cacheFirst(req, name));
    return;
  }
  if (ASSETS.includes(name)) {
    event.respondWith(networkFirst(event, name));
  }
  // 其他檔案（tools/ 的開發工具頁等）照一般方式連網，不存快取
});

const scoped = (name) => new URL(name, self.registration.scope).href;

// 圖示、manifest：先讀快取，沒有才連網
async function cacheFirst(req, name) {
  const hit = await caches.match(scoped(name), { cacheName: CACHE });
  return hit || fetch(req);
}

// 頁面、題庫：先連網，成功就更新快取；連網失敗或超過 3 秒才讀快取（忽略 ?set=A 之類的參數）
const NETWORK_TIMEOUT = 3000;
async function networkFirst(event, name) {
  const cache = await caches.open(CACHE);
  const key = scoped(name);
  const net = fetch(event.request).then(async (res) => {
    if (res.ok) await cache.put(key, res.clone());
    return res;
  });
  event.waitUntil(net.catch(() => {}));   // 就算先回了快取，也讓背景下載完成並更新快取
  const timer = new Promise((resolve) => setTimeout(resolve, NETWORK_TIMEOUT, 'timeout'));
  try {
    const first = await Promise.race([net, timer]);
    if (first !== 'timeout') return first;
    const hit = await cache.match(key);
    return hit || net;                     // 沒快取就繼續等網路
  } catch (err) {
    const hit = await cache.match(key);
    if (hit) return hit;
    throw err;
  }
}

// 音檔：有存過就直接給；沒有就下載完整檔案（不帶 Range），成功才存
async function audio(url) {
  const cache = await caches.open(AUDIO_CACHE);
  const key = url.origin + url.pathname;
  const hit = await cache.match(key);
  if (hit) return hit;
  const res = await fetch(key);
  if (res.status === 200) await cache.put(key, res.clone());
  return res;
}
