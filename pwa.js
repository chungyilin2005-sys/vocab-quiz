/* PWA：註冊離線快取（sw.js），並處理首頁最下方的「安裝到主畫面」按鈕。四個頁面共用。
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

/* 安裝按鈕：不主動跳出卡片或提示，只在首頁最下方「加到手機主畫面」說明裡放一顆按鈕。
   - Android Chrome 等支援的瀏覽器：收到 beforeinstallprompt（代表網站可以安裝）才顯示 #installBtn，
     按下去叫出瀏覽器的安裝視窗。preventDefault() 讓瀏覽器不要自己跳小提示。
   - iPhone／iPad 沒有安裝視窗可叫，靠頁尾的文字說明（分享 → 加入主畫面）。
   - 沒有 #installBtn 的頁面（測驗頁）什麼都不做。 */
(function () {
  var deferred = null;
  function btn() { return document.getElementById('installBtn'); }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    var b = btn();
    if (b) b.hidden = false;
  });
  document.addEventListener('click', function (e) {
    var b = btn();
    if (!b || e.target !== b || !deferred) return;
    deferred.prompt();
    deferred.userChoice.then(function () { deferred = null; b.hidden = true; });
  });
  window.addEventListener('appinstalled', function () { var b = btn(); if (b) b.hidden = true; });
})();
