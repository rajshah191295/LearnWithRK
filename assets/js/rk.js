/* RK Innovation · Learn With RK — shared runtime for every page.
 * Loaded first in <head>. It:
 *  - applies the saved language (English unless the visitor picked 日本語) and theme
 *  - loads each page script in its Japanese copy (.ja.js) when the language is Japanese
 *  - translates the page's marked text blocks and the shared header
 *  - wires the language menu, theme button and mobile menu
 */
(function () {
  'use strict';
  var me = document.currentScript;
  var cfg = me ? me.dataset : {};
  var root = document.documentElement;
  var LANG_KEY = 'rk-lang', THEME_KEY = 'rk-theme';
  // The courses keep their own theme keys: keep them in step so their scripts agree with us.
  var SITE_THEME_KEYS = ['ll-theme', 'ljwr-theme'];

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* storage off */ } }

  // ?lang=ja / ?lang=en in the address picks (and saves) the language, for shareable links.
  var asked = (location.search.match(/[?&]lang=(en|ja)\b/) || [])[1];
  if (asked) set(LANG_KEY, asked === 'ja' ? 'ja' : null);
  var lang = (asked || get(LANG_KEY)) === 'ja' ? 'ja' : 'en';
  root.lang = lang;
  root.classList.add('rk-' + lang);
  if (cfg.course) root.setAttribute('data-rk-course', cfg.course);

  var theme = get(THEME_KEY);
  var darkMQ = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  // With no saved choice the page follows the device (light / dark); a choice is saved and wins.
  function applyTheme(t) {
    var chosen = t === 'dark' || t === 'light';
    root.setAttribute('data-theme', chosen ? t : (darkMQ && darkMQ.matches ? 'dark' : 'light'));
    SITE_THEME_KEYS.forEach(function (k) { set(k, chosen ? t : null); });
  }
  applyTheme(theme);
  if (darkMQ && darkMQ.addEventListener) darkMQ.addEventListener('change', function () { if (!get(THEME_KEY)) applyTheme(null); });

  var SHELL = {
    ja: {
      home: 'ホーム', live: 'ライブラーニング', aws: 'AWS AI ストラテジスト', jlpt: '日本語 JLPT', about: 'RKについて',
      sub: 'RKと学ぶ', 'foot-about': 'RKについて',
      language: '言語', free: '無料で利用できます · 学習の進捗はお使いのブラウザに保存されます',
      'aria-theme': 'ライト / ダーク表示の切り替え', 'aria-menu': 'メニュー', 'aria-courses': 'コース'
    }
  };

  var PAGE = null;   // this page's Japanese text, from window.RK_JA

  var RK = window.RK = {
    lang: lang,
    /* Write a page script, in its Japanese copy when the language is Japanese. */
    load: function (src) {
      var s = lang === 'ja' ? src.replace(/\.js(\?.*)?$/, '.ja.js$1') : src;
      document.write('<script src="' + s + '"><\/script>');
    },
    /* Translate every marked block that is in the page so far. */
    tr: function () {
      shell();
      if (lang !== 'ja') return;
      PAGE = PAGE || window.RK_JA || null;
      if (!PAGE) return;
      var els = document.querySelectorAll('[data-i18n]:not([data-rk-done])');
      for (var i = 0; i < els.length; i++) {
        var el = els[i], ja = PAGE[el.getAttribute('data-i18n')];
        el.setAttribute('data-rk-done', '');
        if (ja == null) continue;
        if (el.tagName === 'TITLE') document.title = ja.replace(/<[^>]*>/g, '');
        else el.innerHTML = ja;
      }
      var at = document.querySelectorAll('[data-i18n-a]:not([data-rk-done-a])');
      for (var j = 0; j < at.length; j++) {
        var a = at[j];
        a.setAttribute('data-rk-done-a', '');
        a.getAttribute('data-i18n-a').split(',').forEach(function (pair) {
          var p = pair.split(':'), v = PAGE[p[1]];
          if (v != null) a.setAttribute(p[0], v.replace(/<[^>]*>/g, ''));
        });
      }
    },
    setLang: function (l) { set(LANG_KEY, l === 'ja' ? 'ja' : null); location.reload(); },
    toggleTheme: function () {
      theme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      set(THEME_KEY, theme);
      applyTheme(theme);
    }
  };

  if (lang === 'ja' && cfg.ja) document.write('<script src="' + cfg.ja + '"><\/script>');

  var shellDone = false;
  function shell() {
    var bar = document.getElementById('rk-bar');
    if (!bar || shellDone) return;
    shellDone = true;
    var words = SHELL[lang] || {};
    var tx = document.querySelectorAll('[data-rk]');
    for (var i = 0; i < tx.length; i++) {
      var w = words[tx[i].getAttribute('data-rk')];
      if (w) tx[i].textContent = w;
    }
    var course = cfg.course === 'site' ? (cfg.page === 'about' ? 'about' : 'home') : cfg.course;
    var links = bar.querySelectorAll('.rk-nav a');
    for (var k = 0; k < links.length; k++) {
      if (links[k].getAttribute('data-sec') === course) links[k].setAttribute('aria-current', 'page');
    }
    var sel = document.getElementById('rk-lang');
    if (sel) {
      sel.value = lang;
      sel.addEventListener('change', function () { RK.setLang(sel.value); });
    }
    var tb = document.getElementById('rk-theme');
    if (tb) {
      if (words['aria-theme']) { tb.setAttribute('aria-label', words['aria-theme']); tb.title = words['aria-theme']; }
      tb.addEventListener('click', RK.toggleTheme);
    }
    var mb = document.getElementById('rk-menu'), nav = document.getElementById('rk-nav');
    if (words['aria-courses'] && nav) nav.setAttribute('aria-label', words['aria-courses']);
    if (mb && nav) {
      if (words['aria-menu']) mb.setAttribute('aria-label', words['aria-menu']);
      mb.addEventListener('click', function () {
        var open = bar.classList.toggle('rk-open');
        mb.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
  }

  /* Remember the last page visited in each course (for "Continue where you left off" on Home). */
  function remember() {
    if (!cfg.course || cfg.course === 'site') return;
    try {
      var base = new URL(cfg.root || './', location.href).href;
      var here = location.href.split('?')[0];
      if (here.indexOf(base) !== 0) return;
      var all = JSON.parse(get('rk-last') || '{}');
      all[cfg.course] = { path: here.slice(base.length), title: document.title, at: Date.now() };
      set('rk-last', JSON.stringify(all));
    } catch (e) { /* ignore */ }
  }
  document.addEventListener('DOMContentLoaded', RK.tr);
  window.addEventListener('load', remember);
  window.addEventListener('hashchange', function () { setTimeout(remember, 0); });
})();
