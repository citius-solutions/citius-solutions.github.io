/* Окно о cookie и Яндекс Метрика (счётчик 113852512) — запускается только после «Принять». Вебвизор выключен. */
(function () {
  var MID = 113852512, KEY = 'cs-cookie-consent';
  var APP = /^\/app-test\//.test(location.pathname); // страницы Аппа: тот же счётчик и то же согласие (общий localStorage домена)
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function loadMetrika() {
    if (window.__csYm) return; window.__csYm = 1;
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      k = e.createElement(t); a = e.getElementsByTagName(t)[0]; k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
    window.ym(MID, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: false });
  }
  function dropCookies() {
    var host = location.hostname, parts = host.split('.'), doms = ['', host, '.' + host];
    if (parts.length > 2) doms.push('.' + parts.slice(-2).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (/^_ym/.test(n)) doms.forEach(function (d) {
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }
  var css = '.cs-ck{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483000;width:min(640px,calc(100% - 24px));box-sizing:border-box;background:#fbf8f1;color:#243248;border:1px solid rgba(168,132,74,.55);border-radius:16px;box-shadow:0 18px 50px rgba(30,47,74,.22);padding:16px 18px;font:14px/1.5 var(--font-sans,Montserrat,system-ui,-apple-system,"Segoe UI",sans-serif)}' +
    '.cs-ck__t{margin:0 0 4px;font:600 16px/1.3 var(--font-serif,"Playfair Display",Georgia,serif);color:#1e2f4a}' +
    '.cs-ck p{margin:0 0 10px;color:#3d5578}' +
    '.cs-ck a{color:#8a6a35}.cs-ck details{margin:0 0 12px;font-size:12.5px;color:#5c6b7e}.cs-ck summary{cursor:pointer;color:#a8844a;font-weight:600}' +
    '.cs-ck details p{margin:6px 0 0;color:#5c6b7e}' +
    '.cs-ck__b{display:flex;gap:10px;flex-wrap:wrap}' +
    '.cs-ck button{font:600 14px/1 inherit;font-family:inherit;border-radius:999px;padding:11px 22px;cursor:pointer;border:1px solid #a8844a;min-height:42px}' +
    '.cs-ck__y{background:linear-gradient(180deg,#d4b57e,#c9a46a);color:#1e2f4a}.cs-ck__n{background:transparent;color:#2a3f5f}' +
    '.cs-ck button:focus-visible,.cs-ck summary:focus-visible,.cs-set:focus-visible{outline:2px solid #2a3f5f;outline-offset:2px}' +
    '.cs-set{background:none;border:0;padding:0;margin:8px 0 0;font:inherit;font-size:12.5px;color:inherit;opacity:.8;text-decoration:underline;cursor:pointer;display:block}';
  function style() { if (document.getElementById('cs-ck-css')) return; var s = document.createElement('style'); s.id = 'cs-ck-css'; s.textContent = css; document.head.appendChild(s); }
  function close() { var b = document.getElementById('cs-ck'); if (b) b.parentNode.removeChild(b); }
  function show() {
    if (document.getElementById('cs-ck')) return; style();
    var b = document.createElement('div'); b.id = 'cs-ck'; b.className = 'cs-ck'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Cookie и Яндекс Метрика');
    b.innerHTML = '<p class="cs-ck__t">Файлы cookie и статистика</p>' +
      '<p>' + (APP ? 'Сайт и Приложение используют' : 'Сайт использует') + ' Яндекс Метрику, чтобы считать посещения и улучшать ' + (APP ? 'страницы и Приложение' : 'страницы') + '. Пока вы не нажмёте «Принять», счётчик не запускается. ' + (APP ? 'Приложение работает' : 'Сайт работает') + ' одинаково в любом случае. <a href="/app-test/privacy.html" target="_blank" rel="noopener">Политика обработки данных</a></p>' +
      '<details><summary>Полный текст согласия</summary><p>Нажимая «Принять», я даю Жарову Иннокентию Сергеевичу (Ситиус Недвижимость, citius.solutions.inn@yandex.ru) согласие на обработку сведений, собираемых сервисом Яндекс Метрика (ООО «ЯНДЕКС», по поручению оператора): IP-адреса, файлов cookie и идентификаторов, сведений о браузере и устройстве, адресов страниц, переходов, кликов и времени посещения. Цель — статистика посещений и улучшение Сайта и Приложения. Действия: сбор, запись, накопление, хранение, использование, передача ООО «ЯНДЕКС», удаление. Данные хранятся в Российской Федерации. Согласие действует до его отзыва. Отозвать его можно кнопкой «Настройки cookie» ' + (APP ? 'в разделе «Документы» настроек Приложения' : 'внизу страницы') + ', удалением cookie в браузере или письмом на citius.solutions.inn@yandex.ru. Если не принять, Сайт и Приложение работают без Метрики.</p></details>' +
      '<div class="cs-ck__b"><button type="button" class="cs-ck__y">Принять</button><button type="button" class="cs-ck__n">Отказаться</button></div>';
    document.body.appendChild(b);
    b.querySelector('.cs-ck__y').onclick = function () { set('yes'); close(); loadMetrika(); };
    b.querySelector('.cs-ck__n').onclick = function () { var was = get() === 'yes'; set('no'); close(); if (was) { dropCookies(); location.reload(); } };
  }
  function link() {
    var f = document.querySelector('footer'); if (!f || document.getElementById('cs-set')) return; style();
    var a = document.createElement('button'); a.type = 'button'; a.id = 'cs-set'; a.className = 'cs-set'; a.textContent = 'Настройки cookie'; a.onclick = show;
    (f.querySelector('.footer-links') || f).appendChild(a);
  }
  window.csCookieOpen = show;
  function init() { var v = get(); if (v === 'yes') loadMetrika(); else if (v !== 'no') show(); link(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
