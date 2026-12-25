/* RK Innovation · Learn With RK — shared runtime for every page.
 * Loaded first in <head>. It:
 *  - applies the saved language (English unless the visitor picked 日本語) and theme
 *  - loads each page script in its Japanese copy (.ja.js) when the language is Japanese
 *  - translates the page's marked text blocks and the shared header
 *  - wires the language menu, theme button and mobile menu
 *  - adds site search to the header ("/" focuses it; assets/data/catalog.json loads on first use),
 *    links to Learning paths / My progress / What's new in the footer, and the offline service worker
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
      home: 'ホーム', live: 'ライブラーニング', aws: 'AWS AI ストラテジスト', jlpt: 'JLPT 書籍学習', about: 'RKについて',
      schools: 'スクール', 's-all': 'すべてのスクール', 'live-all': 'ライブラーニングの全トラック', 'nav-paths': '学習パス', 'nav-practice': '練習', 'nav-exams': '試験', 'nav-projects': 'プロジェクト', 'nav-research': '研究',
      sub: 'RKと学ぶ', 'foot-about': 'RKについて',
      language: '言語', free: '無料で利用できます · 学習の進捗はお使いのブラウザに保存されます',
      'aria-theme': 'ライト / ダーク表示の切り替え', 'aria-menu': 'メニュー', 'aria-courses': 'コース',
      search: '検索', 'search-ph': 'レッスンや用語を検索…', 'search-label': 'レッスン・早見表・コースページを検索', 'search-all': '「{q}」の結果をすべて見る',
      'search-none': '「{q}」に一致する項目はありません', 'search-load': '読み込み中…', 'search-fail': '検索データを読み込めませんでした',
      paths: '学習パス', progress: '学習の進捗', 'whats-new': '新着レッスン', practice: '練習', exams: '試験と修了証', projects: 'プロジェクト', research: '研究論文',
      lesson: 'レッスン', track: 'トラック', cheat: '早見表', page: 'ページ', lessons: '{n} レッスン',
      core: '基礎', mid: '中級', adv: '上級', pro: '実践', site: 'サイト', skip: '本文へスキップ'
    },
    en: {
      search: 'Search', 'search-ph': 'Search lessons…', 'search-label': 'Search lessons, cheat sheets and course pages', 'search-all': 'See all results for “{q}”',
      'search-none': 'Nothing matches “{q}”', 'search-load': 'Loading…', 'search-fail': 'Could not load the search data',
      paths: 'Learning paths', progress: 'My progress', 'whats-new': "What's new", practice: 'Practice', exams: 'Exams & certificates', projects: 'Projects', research: 'Research papers',
      lesson: 'Lesson', track: 'Track', cheat: 'Cheat sheet', page: 'Page', lessons: '{n} lessons',
      core: 'Foundations', mid: 'Intermediate', adv: 'Advanced', pro: 'Real world', site: 'Site',
      skip: 'Skip to content'
    }
  };
  /* shell word in the page language (English fallback), with {name} filled in */
  function T(k, vars) {
    var w = (SHELL[lang] && SHELL[lang][k]) || SHELL.en[k] || k;
    return vars ? w.replace(/\{(\w+)\}/g, function (m, n) { return vars[n] != null ? vars[n] : m; }) : w;
  }
  var ROOT = cfg.root || '';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var PAGE = null;   // this page's Japanese text, from window.RK_JA
  var catP = null, IDX = null;

  /* ---------- search index ---------- */
  function norm(s) { return String(s || '').normalize('NFKC').toLowerCase(); }
  function pick(en, ja) { return lang === 'ja' && ja ? ja : en; }
  function index(c) {
    if (IDX) return IDX;
    var items = [], tracks = {}, secs = c.sections || [];
    (c.tracks || []).forEach(function (t) {
      tracks[t.f] = t;
      var sec = secs[t.s] || {};
      items.push({ kind: 'track', w: 30, title: pick(t.t, t.tj), url: 'courses/live-learning/' + t.f + '/index.html',
        sub: [pick(sec.en, sec.ja), T('lessons', { n: t.n })].filter(Boolean).join(' · '),
        key: norm(t.t + ' ' + (t.tj || '')), hay: norm([t.t, t.tj, t.d, t.dj, t.f].join(' ')) });
    });
    var tt = function (k) { var t = tracks[k]; return t ? pick(t.t, t.tj) : k; };
    (c.lessons || []).forEach(function (l) {
      items.push({ kind: 'lesson', w: 20, title: pick(l.t, l.tj), url: 'courses/live-learning/' + l.k + '/index.html#' + l.id,
        sub: tt(l.k) + ' · ' + T(l.l || 'core'), desc: pick(l.g, l.gj),
        key: norm(l.t + ' ' + (l.tj || '')), hay: norm([l.t, l.tj, l.g, l.gj, l.p, l.id.replace(/-/g, ' '), tt(l.k)].join(' ')) });
    });
    (c.cheats || []).forEach(function (r) {
      items.push({ kind: 'cheat', w: 10, title: pick(r.t, r.tj), url: 'courses/live-learning/' + r.k + '/index.html#cheatsheet',
        sub: tt(r.k) + ' · ' + T('cheat'), desc: pick(r.d, r.dj),
        key: norm(r.t + ' ' + (r.tj || '')), hay: norm([r.t, r.tj, r.d, r.dj, r.h, r.hj].join(' ')) });
    });
    (c.pages || []).forEach(function (p) {
      items.push({ kind: 'page', w: 15, title: pick(p.t, p.tj), url: p.u, sub: pick(p.s, p.sj) || '', desc: p.d ? pick(p.d, p.dj) : undefined,
        key: norm(p.t + ' ' + (p.tj || '')), hay: norm([p.t, p.tj, p.s, p.sj, p.d, p.dj].join(' ')) });
    });
    return (IDX = items);
  }
  function find(items, q, limit) {
    var terms = norm(q).split(/[\s　]+/).filter(Boolean);
    if (!terms.length) return [];
    var whole = terms.join(' '), out = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i], ok = true;
      for (var j = 0; j < terms.length; j++) if (it.hay.indexOf(terms[j]) < 0) { ok = false; break; }
      if (!ok) continue;
      var t = norm(it.title), sc = it.w;
      if (t === whole) sc += 100;
      else if (t.indexOf(whole) === 0) sc += 60;
      else if (it.key.indexOf(whole) >= 0) sc += 40;
      else if (terms.every(function (x) { return it.key.indexOf(x) >= 0; })) sc += 25;
      out.push({ it: it, sc: sc });
    }
    out.sort(function (a, b) { return b.sc - a.sc || a.it.title.length - b.it.title.length; });
    return out.slice(0, limit).map(function (x) { return x.it; });
  }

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
    root: ROOT,
    T: T,
    esc: esc,
    /* Learning activity per day, for the daily goal, streaks and the weekly summary:
       localStorage 'rk-activity' = { "YYYY-MM-DD": { l: lessons, q: quizzes, e: exams, c: flashcards } }
       (local dates; the last 400 days are kept). RK.log(kind, n) adds to today; kinds: l lesson watched,
       q quiz finished, r review answer, e exam or placement test, c flashcard, a paper read, p project finished. */
    log: function (kind, n) {
      try {
        var a = JSON.parse(localStorage.getItem('rk-activity') || '{}') || {}, d = RK.day(0);
        var t = a[d] = a[d] || {};
        t[kind] = (t[kind] || 0) + (n || 1);
        var keys = Object.keys(a).sort();
        while (keys.length > 400) delete a[keys.shift()];
        localStorage.setItem('rk-activity', JSON.stringify(a));
      } catch (e) { /* storage full or blocked */ }
    },
    /* local date string, back = days before today */
    day: function (back) {
      var d = new Date(); d.setDate(d.getDate() - (back || 0));
      return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    },
    /* Site catalog (tracks, lessons, cheat sheets, course pages), fetched once. */
    catalog: function () {
      if (!catP) {
        catP = fetch(ROOT + 'assets/data/catalog.json').then(function (r) {
          if (!r.ok) throw new Error(r.status);
          return r.json();
        });
        catP.catch(function () { catP = null; });
      }
      return catP;
    },
    /* Search the catalog: resolves to [{ kind, title, sub, url }] (url relative to the site root). */
    search: function (q, limit) {
      return RK.catalog().then(function (c) { return find(index(c), q, limit || 30); });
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
    /* Which menu item is "here": site pages by their address; Live Learning and AWS live under Schools;
       the book-based JLPT course has its own item (JLPT Books). */
    var path = location.pathname;
    var course = cfg.course === 'site'
      ? (cfg.page === 'about' ? 'about' : /\/schools\//.test(path) ? 'schools' : /\/projects\//.test(path) ? 'projects' : /\/research\//.test(path) ? 'research' : /paths\.html$/.test(path) ? 'paths'
        : /progress\.html$/.test(path) ? 'progress' : /(practice|conversation)\.html$/.test(path) ? 'practice'
        : /(exams?|certificate)\.html$/.test(path) ? 'exams' : /(^|\/)(index\.html)?$/.test(path) ? 'home' : '')
      : cfg.course === 'japanese-jlpt' ? 'japanese-jlpt' : 'schools';
    var links = bar.querySelectorAll('.rk-nav > a');
    for (var k = 0; k < links.length; k++) {
      if (links[k].getAttribute('data-sec') === course) links[k].setAttribute('aria-current', 'page');
    }
    if (lang === 'ja') {
      var jas = bar.querySelectorAll('[data-ja]');
      for (var q = 0; q < jas.length; q++) { var sp = jas[q].querySelector('span') || jas[q]; sp.textContent = jas[q].getAttribute('data-ja'); }
    }
    dropdown(bar, course === 'schools');
    searchBox(bar);
    var sel = document.getElementById('rk-lang');
    if (sel) {
      sel.value = lang;
      if (words.language) sel.setAttribute('aria-label', words.language);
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
      /* Escape or a click outside closes the phone menu */
      var shut = function (refocus) {
        if (!bar.classList.contains('rk-open')) return;
        bar.classList.remove('rk-open');
        mb.setAttribute('aria-expanded', 'false');
        if (refocus) mb.focus();
      };
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(nav.contains(document.activeElement) || document.activeElement === mb); });
      document.addEventListener('mousedown', function (e) { if (!bar.contains(e.target)) shut(false); });
    }
  }

  /* The Schools menu: a button that opens a panel (a list under the button on phones).
     Escape, a click outside or tabbing away closes it. The current school page is marked. */
  function dropdown(bar, here) {
    var dd = bar.querySelector('.rk-dd');
    if (!dd) return;
    var btn = dd.querySelector('.rk-dd-btn');
    if (here) dd.classList.add('rk-on');
    var cur = location.href.split(/[?#]/)[0];
    Array.prototype.forEach.call(dd.querySelectorAll('.rk-dd-panel a'), function (a) {
      if (a.href.split(/[?#]/)[0] === cur) a.setAttribute('aria-current', 'page');
    });
    var set = function (o) { dd.classList.toggle('rk-dd-open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); };
    btn.addEventListener('click', function () { set(!dd.classList.contains('rk-dd-open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && dd.classList.contains('rk-dd-open')) { set(false); btn.focus(); e.stopImmediatePropagation(); }
    }, true);
    document.addEventListener('mousedown', function (e) { if (!dd.contains(e.target)) set(false); });
    dd.addEventListener('focusout', function (e) { if (e.relatedTarget && !dd.contains(e.relatedTarget)) set(false); });
  }

  /* "Skip to content" link before the title bar, unless the page has its own. It moves focus to <main>
     without touching the address (several pages route on location.hash). */
  function skipLink() {
    var main = document.querySelector('main, [role="main"]');
    if (!main || !document.body || document.querySelector('.skip-link, .rk-skip')) return;
    var a = document.createElement('a');
    a.className = 'rk-skip';
    a.href = '#' + (main.id || '');
    a.textContent = T('skip');
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
      main.focus();
    });
    document.body.insertBefore(a, document.body.firstChild);
  }

  /* ---------- header search ---------- */
  var ICON_SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2a8 8 0 0 1 6.32 12.9l5.39 5.4-1.42 1.4-5.39-5.38A8 8 0 1 1 10 2zm0 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12z"/></svg>';
  function searchBox(bar) {
    var tools = bar.querySelector('.rk-tools');
    if (!tools || document.getElementById('rk-q')) return;
    var box = document.createElement('div');
    box.className = 'rk-search';
    box.setAttribute('role', 'search');
    box.innerHTML = '<button class="rk-btn rk-s-open" type="button" aria-expanded="false" aria-controls="rk-s-box" aria-label="' + esc(T('search')) + '" title="' + esc(T('search')) + ' (/)">' + ICON_SEARCH + '</button>' +
      '<div class="rk-s-box" id="rk-s-box">' + ICON_SEARCH.replace('<svg', '<svg class="rk-s-ic"') +
      '<input id="rk-q" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="rk-s-list"' +
      ' placeholder="' + esc(T('search-ph')) + '" aria-label="' + esc(T('search-label')) + '">' +
      '<kbd class="rk-s-kbd" aria-hidden="true">/</kbd>' +
      '<div class="rk-s-pop" hidden><ul id="rk-s-list" role="listbox" aria-label="' + esc(T('search')) + '"></ul><a class="rk-s-all" href="#"></a></div></div>';
    tools.insertBefore(box, tools.firstChild);
    var open = box.querySelector('.rk-s-open'), input = box.querySelector('input'), pop = box.querySelector('.rk-s-pop'),
      list = box.querySelector('ul'), all = box.querySelector('.rk-s-all'), active = -1, results = [], seq = 0;
    var go = function (u) { location.href = ROOT + u; };
    var allUrl = function () { return ROOT + 'search.html?q=' + encodeURIComponent(input.value.trim()); };
    function show(on) {
      pop.hidden = !on;
      input.setAttribute('aria-expanded', on ? 'true' : 'false');
    }
    function mark(i) {
      var lis = list.children;
      if (active >= 0 && lis[active]) lis[active].removeAttribute('aria-selected');
      active = i;
      if (i >= 0 && lis[i]) {
        lis[i].setAttribute('aria-selected', 'true');
        input.setAttribute('aria-activedescendant', lis[i].id);
        lis[i].scrollIntoView({ block: 'nearest' });
      } else input.removeAttribute('aria-activedescendant');
    }
    function render() {
      var q = input.value.trim(), my = ++seq;
      if (!q) { show(false); return; }
      if (!IDX) { list.innerHTML = '<li class="rk-s-msg">' + esc(T('search-load')) + '</li>'; all.hidden = true; show(true); }
      RK.search(q, 8).then(function (r) {
        if (my !== seq) return;
        results = r; active = -1;
        list.innerHTML = r.length ? r.map(function (it, i) {
          return '<li id="rk-s-o' + i + '" role="option" data-i="' + i + '"><span class="rk-s-k rk-s-' + it.kind + '">' + esc(T(it.kind)) + '</span>' +
            '<span class="rk-s-t"><b>' + esc(it.title) + '</b><small>' + esc(it.sub) + '</small></span></li>';
        }).join('') : '<li class="rk-s-msg">' + esc(T('search-none', { q: q })) + '</li>';
        all.textContent = T('search-all', { q: q });
        all.href = allUrl();
        all.hidden = !r.length;
        input.removeAttribute('aria-activedescendant');
        show(true);
      }, function () {
        if (my !== seq) return;
        list.innerHTML = '<li class="rk-s-msg">' + esc(T('search-fail')) + '</li>';
        all.hidden = true; show(true);
      });
    }
    input.addEventListener('focus', function () { RK.catalog().catch(function () {}); if (input.value.trim()) render(); });
    input.addEventListener('input', render);
    input.addEventListener('keydown', function (e) {
      var n = results.length;
      if (e.key === 'ArrowDown' && n) { e.preventDefault(); mark((active + 1) % n); }
      else if (e.key === 'ArrowUp' && n) { e.preventDefault(); mark(active <= 0 ? n - 1 : active - 1); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        if (active >= 0 && results[active]) go(results[active].url);
        else if (input.value.trim()) location.href = allUrl();
      } else if (e.key === 'Escape') {
        if (!pop.hidden) show(false);
        else { input.value = ''; close(); }
      }
    });
    list.addEventListener('mousedown', function (e) { e.preventDefault(); });   // keep focus in the box
    list.addEventListener('click', function (e) {
      var li = e.target.closest('li[data-i]');
      if (li && results[+li.dataset.i]) go(results[+li.dataset.i].url);
    });
    function close() {
      show(false);
      if (bar.classList.contains('rk-s-on')) {
        bar.classList.remove('rk-s-on');
        open.setAttribute('aria-expanded', 'false');
        open.focus();
      } else input.blur();
    }
    function focusBox() {
      bar.classList.add('rk-s-on');
      open.setAttribute('aria-expanded', 'true');
      input.focus();
      input.select();
    }
    open.addEventListener('click', function () {
      if (bar.classList.contains('rk-s-on')) close(); else focusBox();
    });
    document.addEventListener('mousedown', function (e) {
      if (!box.contains(e.target)) { show(false); if (!input.value) { bar.classList.remove('rk-s-on'); open.setAttribute('aria-expanded', 'false'); } }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      var t = e.target, tag = t && t.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
      if (document.getElementById('q')) return;   // the page has its own search box ("/" is its shortcut)
      e.preventDefault();
      focusBox();
    });
  }

  /* footer: links to the site-wide pages, and the footer's own words (it is parsed after the early RK.tr()) */
  function foot() {
    var words = SHELL[lang] || {};
    var tx = document.querySelectorAll('.rk-foot [data-rk]');
    for (var i = 0; i < tx.length; i++) { var w = words[tx[i].getAttribute('data-rk')]; if (w && lang !== 'en') tx[i].textContent = w; }
    var f = document.querySelector('.rk-foot');
    if (!f || f.querySelector('.rk-foot-links')) return;
    var nav = document.createElement('nav');
    nav.className = 'rk-foot-links';
    nav.setAttribute('aria-label', T('site'));
    nav.innerHTML = [['paths.html', 'paths'], ['projects/index.html', 'projects'], ['research/index.html', 'research'], ['practice.html', 'practice'], ['exams.html', 'exams'], ['progress.html', 'progress'], ['whats-new.html', 'whats-new'], ['search.html', 'search']]
      .map(function (x) { return '<a href="' + ROOT + x[0] + '">' + esc(T(x[1])) + '</a>'; }).join('');
    f.insertBefore(nav, f.children[1] || null);
  }

  /* installable + offline: manifest link and service worker (http/https only) */
  (function () {
    var head = document.head || document.getElementsByTagName('head')[0];
    if (head && !document.querySelector('link[rel="manifest"]')) {
      var l = document.createElement('link');
      l.rel = 'manifest';
      l.href = ROOT + 'manifest.webmanifest';
      head.appendChild(l);
    }
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      window.addEventListener('load', function () { navigator.serviceWorker.register(ROOT + 'sw.js').catch(function () { /* offline is optional */ }); });
    }
  })();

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
  document.addEventListener('DOMContentLoaded', function () { RK.tr(); foot(); skipLink(); });
  window.addEventListener('load', remember);
  window.addEventListener('hashchange', function () { setTimeout(remember, 0); });
})();
