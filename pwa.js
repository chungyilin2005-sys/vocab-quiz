/* PWA：註冊離線快取（sw.js）。四個頁面共用。
   本機開發（localhost／127.0.0.1）預設不註冊，免得改了檔案還看到舊版；
   要在本機測離線，網址加 ?sw（例如 http://127.0.0.1:8000/?sw）。
   直接開本機檔案（file://）時瀏覽器不支援，自動略過。 */
(function () {
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  var isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (isLocal && !/[?&]sw(=|&|$)/.test(location.search)) return;
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function (err) {
      console.error('Service Worker 註冊失敗', err);
    });
  });
})();
