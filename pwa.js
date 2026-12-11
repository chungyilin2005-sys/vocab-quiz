/* PWA：註冊離線快取（sw.js），並在首頁顯示「安裝到手機」提示。四個頁面共用。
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

/* 安裝提示：只在有 <div id="install"> 的頁面（首頁）顯示。
   - Android Chrome 等支援的瀏覽器：等瀏覽器送出 beforeinstallprompt（代表網站可以安裝）才出現按鈕，
     按下去跳出瀏覽器的安裝視窗。
   - iPhone／iPad：沒有安裝視窗可叫，改顯示「分享 → 加入主畫面」的說明。
   - 已經是安裝好的 App 開啟、或按過「不用了」，就不顯示。「不用了」記在 localStorage 的 pwa:installDismissed，
     不在備份範圍內。 */
(function () {
  var KEY = 'pwa:installDismissed';
  var deferred = null;
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  function dismissed() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function box() { return document.getElementById('install'); }

  function hide() { var b = box(); if (b) { b.hidden = true; b.innerHTML = ''; } }

  function show(html, onInstall) {
    var b = box();
    if (!b || standalone || dismissed()) return;
    b.innerHTML = html + '<div class="btns">' +
      (onInstall ? '<button class="primary" data-act="install">安裝到手機</button>' : '') +
      '<button class="link" data-act="no">不用了</button></div>';
    b.hidden = false;
    b.onclick = function (e) {
      var act = e.target && e.target.getAttribute('data-act');
      if (act === 'install' && onInstall) onInstall();
      if (act === 'no') { try { localStorage.setItem(KEY, '1'); } catch (err) { /* 略過 */ } hide(); }
    };
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();          // 不用瀏覽器自己的小提示，改用首頁的按鈕
    deferred = e;
    var render = function () {
      show('<p><b>把練習裝到手機主畫面</b>：像 App 一樣一點就開，沒網路也能練習。</p>', function () {
        if (!deferred) return;
        deferred.prompt();
        deferred.userChoice.then(function (r) { if (r.outcome === 'accepted') hide(); });
        deferred = null;
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
    else render();
  });

  window.addEventListener('appinstalled', hide);

  if (ios && !standalone) {
    var renderIOS = function () {
      show('<p><b>把練習裝到主畫面</b>：在 Safari 按下方的分享按鈕（方框加向上箭頭），選「加入主畫面」。' +
        '注意：主畫面的 App 和 Safari 的練習紀錄是分開的，可以用下方的「備份／還原紀錄」搬過去。</p>');
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderIOS);
    else renderIOS();
  }
})();
