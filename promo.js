// promo.js — 独立活动弹窗（删除此文件或删除海报图，首页自动不弹出）
(function () {
  var CONFIG = {
    enabled: true,                    // 改成 false 也能一键关闭
    campaignId: 'outlet-subsidy-50',  // 每次换新活动改一下名称，老访客也能看到新海报
    delayMs: 1800,                    // 进页 1.8 秒后弹出，避免一打开就糊脸
    defaultImage: './promo-hy.jpg',      // 单图模式：根目录放 promo.jpg
    imagesByLang: {                   // 三语分图模式：做好图后取消注释即可
      // hy: './promo-hy.jpg',
      // ru: './promo-ru.jpg',
      // en: './promo-en.jpg'
    },
    clickUrl: './FAQ.html',           // 点海报跳转到 FAQ.html 或 ./intake.html（留空 '' 则不可点）
    altText: '10,000 AMD Outlet Subsidy'
  };

  if (!CONFIG.enabled) return;

  var storeKey = 'hbd_promo_closed_' + CONFIG.campaignId;
  try {
    if (sessionStorage.getItem(storeKey) === '1') return;
  } catch (e) {}

  function buildTargetUrl(base, lang) {
    if (!base) return '';
    try {
      var u = new URL(base, location.href);
      var src = new URLSearchParams(location.search);
      ['ref', 'shop', 'wa', 'group', 'tg'].forEach(function (k) {
        if (src.get(k)) u.searchParams.set(k, src.get(k));
      });
      if (lang) u.searchParams.set('lang', lang);
      return u.toString();
    } catch (e) {
      return base;
    }
  }

  function markClosed() {
    try { sessionStorage.setItem(storeKey, '1'); } catch (e) {}
  }

  var SUPPORTED_LANGS = { hy: true, ru: true, en: true };

  function detectBrowserLang() {
    var raw = (navigator.languages && navigator.languages.length
      ? navigator.languages[0]
      : (navigator.language || navigator.userLanguage || '')).toLowerCase().trim();
    var base = raw.split(/[-_]/)[0];
    return SUPPORTED_LANGS[base] ? base : 'en';
  }

  function resolveLang() {
    var docLang = (document.documentElement.lang || '').toLowerCase().trim().split(/[-_]/)[0];
    if (SUPPORTED_LANGS[docLang]) return docLang;
    try {
      var src = new URLSearchParams(location.search);
      var paramLang = (src.get('lang') || '').toLowerCase().trim().split(/[-_]/)[0];
      if (SUPPORTED_LANGS[paramLang]) return paramLang;
    } catch (e) {}
    return detectBrowserLang();
  }

  function show() {
    var lang = resolveLang();
    var imgPath = (CONFIG.imagesByLang && CONFIG.imagesByLang[lang]) || CONFIG.defaultImage;
    if (!imgPath) return;

    var img = new Image();
    img.onload = function () {
      if (document.getElementById('hbd-promo-overlay')) return;

      var overlay = document.createElement('div');
      overlay.id = 'hbd-promo-overlay';
      overlay.style.cssText =
        'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;' +
        'justify-content:center;padding:20px;background:rgba(46,32,34,0.58);' +
        'backdrop-filter:blur(3px);opacity:0;transition:opacity .25s ease;';

      var box = document.createElement('div');
      box.style.cssText =
        'position:relative;max-width:440px;width:100%;border-radius:18px;' +
        'overflow:visible;box-shadow:0 20px 50px rgba(0,0,0,0.32);';

      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.setAttribute('aria-label', 'Close');
      closeBtn.innerHTML = '&times;';
      closeBtn.style.cssText =
        'position:absolute;top:-12px;right:-12px;width:34px;height:34px;' +
        'border:none;border-radius:50%;background:#fff;color:#2e2022;' +
        'font-size:22px;line-height:1;font-weight:700;cursor:pointer;' +
        'box-shadow:0 4px 12px rgba(0,0,0,0.25);display:flex;' +
        'align-items:center;justify-content:center;z-index:2;';

      img.alt = CONFIG.altText;
      img.style.cssText =
        'display:block;width:100%;max-height:80vh;object-fit:contain;' +
        'border-radius:18px;background:#fff;';

      function close() {
        markClosed();
        overlay.style.opacity = '0';
        setTimeout(function () {
          if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        }, 250);
        document.removeEventListener('keydown', onKey);
      }
      function onKey(e) { if (e.key === 'Escape') close(); }

      closeBtn.addEventListener('click', close);
      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) close();
      });
      document.addEventListener('keydown', onKey);

      var targetUrl = buildTargetUrl(CONFIG.clickUrl, lang);
      if (targetUrl) {
        var link = document.createElement('a');
        link.href = targetUrl;
        link.style.cssText = 'display:block;border-radius:18px;overflow:hidden;';
        link.addEventListener('click', markClosed); // 点进去后同会话返回首页不再重复弹
        link.appendChild(img);
        box.appendChild(link);
      } else {
        box.appendChild(img);
      }

      box.appendChild(closeBtn);
      overlay.appendChild(box);
      document.body.appendChild(overlay);
      requestAnimationFrame(function () { overlay.style.opacity = '1'; });
    };

    img.onerror = function () {}; // 图片不存在时静默退出，不弹空白框
    img.src = imgPath + (imgPath.indexOf('?') === -1 ? '?' : '&') + 'v=' + Math.floor(Date.now() / 60000);
  }

  setTimeout(show, CONFIG.delayMs);
})();