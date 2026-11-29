/**
 * 杭州九旭 — 全局 Layout（根 Layout 外层组件）
 * 所有页面共用这一套顶部导航：固定 12 项（10 菜单 + 立即咨询 + 中/EN 语言切换），
 * 菜单列表为固定数组，任何页面、任意路由跳转后菜单数量与项目完全不变。
 * 自包含样式（css/layout.css），不依赖 Tailwind，博客/产品页同样可用。
 */
(function () {
  'use strict';

  // ===== 固定菜单数组（10 项，双语对照见 i18n.js 词典 nav.*）=====
  // ⚠️ 顺序已定稿冻结（2026-11-11 用户拍板），无论何时都不得变动：
  // 产品 / 维修 / 运维 / 案例 / 知识库 / 以旧换新 / 机房托管 / 维修培训 / 关于 / 联系我们 / [立即咨询]
  var MENU = [
    { key: 'nav.products', zh: '产品交易',   hash: '#trade',  route: 'product'   }, // GPU Shop
    { key: 'nav.repair',   zh: '维修服务',   hash: '#repair'                    }, // Repair
    { key: 'nav.ops',      zh: '算力运维',   page: 'ops.html',       route: 'ops'      }, // O&M
    { key: 'nav.cases',    zh: '维修案例',   hash: '#cases',  route: 'cases'     }, // Cases
    { key: 'nav.kb',       zh: '技术知识库', page: 'blog/',          route: 'blog'     }, // Tech Knowledge Base
    { key: 'nav.tradeIn',  zh: '以旧换新',   page: 'trade-in.html',  route: 'trade-in' }, // Trade-In
    { key: 'nav.hosting',  zh: '机房托管',   page: 'hosting.html',   route: 'hosting'  }, // Hosting
    { key: 'nav.training', zh: '维修培训',   page: 'training/',      route: 'training' }, // GPU Repair Training
    { key: 'nav.about',    zh: '关于我们',   hash: '#about'                     }, // About
    { key: 'nav.contactUs',zh: '联系我们',   hash: '#contact'                    }  // Contact Us
  ];

  // ===== 站点根路径：从本脚本自身 src 推导，任意层级页面均可用 =====
  var scriptSrc = (document.currentScript && document.currentScript.src) || '';
  var ROOT = scriptSrc.replace(/js\/layout\.js([\?#].*)?$/, '');

  // ===== 首页判定：只认站点根 index（注意 /blog/index.html、/blog/ 这类路径不是首页，
  // 否则 hash 菜单项会退化成纯锚点，在子目录页面上点了没反应）=====
  var rootPath = ROOT.indexOf('//') !== -1 ? (ROOT.split('//')[1].replace(/^[^\/]*/, '')) : ROOT;
  rootPath = rootPath.replace(/\/+$/, '');
  var herePath = location.pathname.replace(/\/+$/, '');
  var isHome = herePath === rootPath || herePath === rootPath + '/index.html';

  function hrefFor(item) {
    if (item.hash) return isHome ? item.hash : ROOT + item.hash;
    return ROOT + item.page;
  }

  // ===== 当前页判定：rootPath 精确比较（路径段相等才算命中，禁止 includes/contains 子串判断，
  // 否则 /blog/ 之类路径会误判、/trade-in 无 .html 后缀时又匹配不上）=====
  function normPath(p) {
    p = (p || '/').replace(/\/+$/, '');
    p = p.replace(/\.html?$/i, '');
    return p || '/';
  }

  function relPath() {
    var root = normPath(rootPath === '' ? '/' : rootPath);
    var here = normPath(location.pathname);
    if (root !== '/' && here.indexOf(root + '/') === 0) here = here.slice(root.length);
    return here; // '/' | '/trade-in' | '/training' | '/blog/xxx' | '/product/a100'
  }

  function isActive(item) {
    if (!item.route) return false; // 纯锚点项由首页滚动监听负责高亮
    var rel = relPath();
    if (rel === '/') return false;
    return (rel.split('/')[1] || '') === item.route; // 路径段精确比较
  }

  function linkHTML(item, isMobile) {
    var cls = 'gnav-link' + (isMobile ? ' menu-link' : '') + (isActive(item) ? ' gnav-active' : '');
    return '<a href="' + hrefFor(item) + '" data-i18n="' + item.key + '" class="' + cls + '">' + item.zh + '</a>';
  }

  function switcherHTML() {
    return '<span class="lang-switcher">' +
      '<span class="lang-zh">中</span>' +
      '<span class="lang-en">EN</span>' +
      '</span>';
  }

  function navHTML() {
    var desktop = '';
    var mobile = '';
    for (var i = 0; i < MENU.length; i++) {
      desktop += linkHTML(MENU[i], false);
      mobile += linkHTML(MENU[i], true);
    }
    var ctaHref = isHome ? '#contact' : ROOT + '#contact';
    var cta = '<a href="' + ctaHref + '" data-i18n="nav.contact" class="gnav-cta">立即咨询</a>';
    var ctaMobile = '<a href="' + ctaHref + '" data-i18n="nav.contact" class="gnav-cta menu-link">立即咨询</a>';

    return '<nav id="navbar" class="gnav">' +
      '<div class="gnav-container"><div class="gnav-row">' +
        '<a href="' + ROOT + '" class="gnav-brand"><img src="' + ROOT + 'assets/images/logo.svg" alt="杭州九旭" class="gnav-logo"></a>' +
        '<div class="gnav-menu">' + desktop + switcherHTML() + cta + '</div>' +
        '<button id="menuToggle" class="gnav-toggle" aria-label="Menu"><span class="gnav-bar"></span><span class="gnav-bar"></span><span class="gnav-bar"></span></button>' +
      '</div></div>' +
      '<div id="mobileMenu"><div class="gnav-mobile-inner">' + mobile + switcherHTML() + ctaMobile + '</div></div>' +
    '</nav>';
  }

  // ===== 注入导航（同步执行，页面解析时即渲染，无闪烁）=====
  document.body.insertAdjacentHTML('afterbegin', navHTML());

  // ===== 导航行为：移动端菜单 / 滚动效果 =====
  var menuToggle = document.getElementById('menuToggle');
  var mobileMenu = document.getElementById('mobileMenu');

  function closeMenu() {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.classList.remove('show');
    menuToggle.classList.remove('open');
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      mobileMenu.classList.toggle('show');
      menuToggle.classList.toggle('open');
    });
    mobileMenu.querySelectorAll('.menu-link').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
  }

  var navbar = document.getElementById('navbar');
  window.addEventListener('scroll', function () {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  // ===== 导航选中态：在哪个状态，对应项高亮（深色字），离开即恢复原样 =====
  // 首页锚点区块 → 菜单 key（含立即咨询 → #contact）
  var SECTION_KEYS = [
    { key: 'nav.products', hash: 'trade' },
    { key: 'nav.repair',   hash: 'repair' },
    { key: 'nav.cases',    hash: 'cases' },
    { key: 'nav.about',    hash: 'about' },
    { key: 'nav.contactUs',hash: 'contact' }
  ];

  function setActive(key) {
    document.querySelectorAll('#navbar a[data-i18n]').forEach(function (a) {
      a.classList.toggle('gnav-active', a.getAttribute('data-i18n') === key);
    });
  }

  function updateSectionActive() {
    if (!isHome) return; // 其他页面由 isActive() 静态高亮，不被滚动覆盖
    var line = 120; // 阅读线：导航栏下方
    var current = null;
    for (var i = 0; i < SECTION_KEYS.length; i++) {
      var el = document.getElementById(SECTION_KEYS[i].hash);
      if (!el) continue;
      var r = el.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) { current = SECTION_KEYS[i].key; break; }
    }
    setActive(current);
  }

  window.addEventListener('scroll', updateSectionActive, { passive: true });
  window.addEventListener('hashchange', updateSectionActive);
  updateSectionActive();

  // ===== 复制按钮助手（微信号等联系方式一键复制，联系方式 UI 专用）=====
  window.jxCopy = function (btn) {
    if (!btn) return;
    var text = btn.getAttribute('data-copy') || '';
    var lang = (window.localStorage && localStorage.getItem('jiuxu_lang')) || 'zh';
    var done = btn.getAttribute(lang === 'en' ? 'data-done-en' : 'data-done-zh') || '已复制';
    var orig = btn.getAttribute('data-label') || btn.textContent;
    function ok() {
      btn.textContent = done;
      btn.classList.add('copied');
      setTimeout(function () { btn.textContent = orig; btn.classList.remove('copied'); }, 1500);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok, ok);
    } else {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      ta.remove();
      ok();
    }
  };

  // 导出固定菜单数组，供外部校验/扩展使用
  window.SITE_LAYOUT = { MENU: MENU, ROOT: ROOT };
})();
