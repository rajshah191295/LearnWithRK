/* Projects and Research pages (written by scripts/library.py).
 * - projects/index.html: filters (text, level, school, time, skill); ✓ on finished projects
 * - projects/<id>.html: "Your project": mark it finished, link to your repo or demo  → rk-projects
 * - projects/<id>.html: "Self-review": a 0–3 rubric (the project's done checks + fixed criteria), total and level,
 *   copy / print a Markdown summary  → rk-project-review = { id: { s: {d0: 2, code: 3, …}, n, m, d } }
 *   (labels come from the page itself, written and translated by library.py; read after RK.tr)
 * - research/index.html: family filter on the timeline; ✓ on papers you have read
 * - research/<id>.html: "Mark as read" → rk-papers; the Check yourself quiz
 * Saved only in this browser; included in the progress export (rk- prefix).
 */
(function () {
  'use strict';
  var JA = (window.RK && RK.lang) === 'ja';
  var W = {
    en: {
      done: 'I finished this project', undone: 'Mark as not finished', doneOn: 'Finished on {d}',
      repo: 'Link to your repo or demo', repoPh: 'https://github.com/…', save: 'Save link', saved: 'Saved',
      bad: 'Enter a link that starts with https://', mine: 'Shown in the portfolio on My progress.',
      read: 'Mark as read', unread: 'Mark as not read', readOn: 'Read on {d}', readH: 'Your reading',
      right: 'Right.', wrong: 'Not quite.', score: '{n} of {t} right', again: 'Try again',
      finished: 'finished', readMark: 'read', shown: '{n} shown'
    },
    ja: {
      done: 'このプロジェクトを完成した', undone: '未完成に戻す', doneOn: '{d} に完成',
      repo: 'リポジトリまたはデモへのリンク', repoPh: 'https://github.com/…', save: 'リンクを保存', saved: '保存しました',
      bad: 'https:// で始まるリンクを入力してください', mine: '「学習の進捗」のポートフォリオに表示されます。',
      read: '読んだ', unread: '未読に戻す', readOn: '{d} に読了', readH: 'あなたの読書記録',
      right: '正解です。', wrong: '惜しい。', score: '{t} 問中 {n} 問正解', again: 'もう一度',
      finished: '完成', readMark: '読了', shown: '{n} 件を表示'
    }
  };
  function t(k, v) {
    var s = (W[JA ? 'ja' : 'en'][k]) || W.en[k] || k;
    return s.replace(/\{(\w+)\}/g, function (_, x) { return v && v[x] != null ? v[x] : ''; });
  }
  function get(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* full or blocked */ } }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function day(ts) {
    var d = new Date(ts);
    return JA ? d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日'
      : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function $(id) { return document.getElementById(id); }

  /* options written in English carry their Japanese in data-ja (select text is not translated by RK.tr) */
  if (JA) {
    var opts = document.querySelectorAll('option[data-ja]');
    for (var i = 0; i < opts.length; i++) opts[i].textContent = opts[i].getAttribute('data-ja');
  }

  /* ---------------------------------------------------------------- projects catalogue */
  function projectsIndex() {
    var form = $('lb-filters');
    if (!form) return;
    var cards = [].slice.call(document.querySelectorAll('.lb-card[data-level]'));
    var done = get('rk-projects', {});
    cards.forEach(function (c) {
      var id = (c.querySelector('a').getAttribute('href') || '').replace(/\.html$/, '');
      if (done[id] && done[id].d) {
        c.classList.add('lb-is-done');
        var h = c.querySelector('h3');
        h.insertAdjacentHTML('beforeend', ' <span class="lb-tick" title="' + esc(t('finished')) + '">✓<span class="rk-sr">' + esc(t('finished')) + '</span></span>');
      }
    });
    var q = $('lb-q'), lv = $('lb-level'), sc = $('lb-school'), tm = $('lb-time'), sk = $('lb-skill');
    var saved = get('rk-projects-f', null);
    if (saved) { lv.value = saved.lv || ''; sc.value = saved.sc || ''; tm.value = saved.tm || ''; sk.value = saved.sk || ''; }
    function apply() {
      var text = q.value.trim().toLowerCase(), n = 0;
      cards.forEach(function (c) {
        var h = +c.getAttribute('data-hours');
        var ok = (!lv.value || c.getAttribute('data-level') === lv.value)
          && (!sc.value || c.getAttribute('data-school') === sc.value)
          && (!tm.value || (tm.value === 's' ? h <= 12 : tm.value === 'm' ? h > 12 && h <= 40 : h > 40))
          && (!sk.value || ('|' + c.getAttribute('data-skills') + '|').indexOf('|' + sk.value + '|') >= 0)
          && (!text || c.textContent.toLowerCase().indexOf(text) >= 0);
        c.hidden = !ok;
        if (ok) n++;
      });
      [].forEach.call(document.querySelectorAll('.lb-group'), function (g) {
        g.hidden = !g.querySelector('.lb-card:not([hidden])');
      });
      $('lb-none').hidden = n > 0;
      set('rk-projects-f', { lv: lv.value, sc: sc.value, tm: tm.value, sk: sk.value });
    }
    form.addEventListener('input', apply);
    form.addEventListener('change', apply);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    apply();
  }

  /* ---------------------------------------------------------------- one project */
  function projectMine() {
    var box = $('lb-mine');
    if (!box) return;
    var id = box.getAttribute('data-project');
    function draw() {
      var all = get('rk-projects', {}), me = all[id] || {};
      var h = box.querySelector('h2').outerHTML;
      box.innerHTML = h +
        (me.d ? '<p class="lb-ok">✓ ' + esc(t('doneOn', { d: day(me.d) })) + '</p>' : '') +
        '<button type="button" class="' + (me.d ? 'rk-btn-g' : 'rk-btn-p') + '" id="lb-done">' + esc(t(me.d ? 'undone' : 'done')) + '</button>' +
        '<label class="lb-repo" for="lb-url">' + esc(t('repo')) + '</label>' +
        '<input type="url" id="lb-url" inputmode="url" placeholder="' + esc(t('repoPh')) + '" value="' + esc(me.u || '') + '">' +
        '<button type="button" class="rk-btn-g" id="lb-save">' + esc(t('save')) + '</button> <span class="lb-msg" id="lb-msg" role="status"></span>' +
        '<p class="lb-hint">' + esc(t('mine')) + '</p>';
      box.hidden = false;
      $('lb-done').onclick = function () {
        var a = get('rk-projects', {}), m = a[id] || {};
        if (m.d) delete m.d; else { m.d = Date.now(); if (window.RK && RK.log) RK.log('p'); }
        if (!m.d && !m.u) delete a[id]; else a[id] = m;
        set('rk-projects', a);
        draw();
        $('lb-done').focus();
      };
      $('lb-save').onclick = function () {
        var u = $('lb-url').value.trim(), msg = $('lb-msg');
        if (u && !/^https:\/\/[^\s]+\.[^\s]+/.test(u)) { msg.textContent = t('bad'); return; }
        var a = get('rk-projects', {}), m = a[id] || {};
        if (u) m.u = u; else delete m.u;
        if (!m.d && !m.u) delete a[id]; else a[id] = m;
        set('rk-projects', a);
        msg.textContent = t('saved');
      };
    }
    draw();
  }

  /* ---------------------------------------------------------------- one project: self-review */
  function projectReview() {
    var box = $('lb-review');
    if (!box) return;
    var id = box.getAttribute('data-project'), KEY = 'rk-project-review';
    var rows = [].slice.call(box.querySelectorAll('.lb-rv'));
    var total = $('lb-rv-total'), fill = $('lb-rv-fill'), msg = $('lb-rv-msg'), out = $('lb-rv-md');
    /* page strings (already Japanese when RK.tr has run) */
    function s(k, v) {
      var el = box.querySelector('#lb-rv-str [data-k="' + k + '"]');
      var x = el ? el.textContent.replace(/\s+/g, ' ').trim() : k;
      return x.replace(/\{(\w+)\}/g, function (_, y) { return v && v[y] != null ? v[y] : ''; });
    }
    function read() {
      var sc = {};
      rows.forEach(function (r) {
        var c = r.querySelector('input:checked');
        if (c) sc[r.getAttribute('data-k')] = +c.value;
      });
      return sc;
    }
    function sum(sc) {
      var n = 0, k = 0;
      for (var x in sc) { n += sc[x]; k++; }
      var m = rows.length * 3, p = m ? Math.round(n * 100 / m) : 0;
      return { n: n, m: m, p: p, k: k, lv: p >= 90 ? 3 : p >= 70 ? 2 : p >= 40 ? 1 : 0 };
    }
    function show() {
      var sc = read(), r = sum(sc);
      if (!r.k) { total.textContent = s('rv-none'); fill.style.width = '0'; return r; }
      total.innerHTML = '<b>' + esc(s('rv-total', { n: r.n, t: r.m, p: r.p })) + '</b> · ' + esc(s('rv-lv' + r.lv)) +
        (r.k < rows.length ? ' <span class="lb-rv-left">' + esc(s('rv-left', { n: rows.length - r.k })) + '</span>' : '');
      fill.style.width = r.p + '%';
      box.setAttribute('data-lv', r.lv);
      return r;
    }
    function save() {
      var sc = read(), r = sum(sc), a = get(KEY, {});
      if (r.k) a[id] = { s: sc, n: r.n, m: r.m, d: Date.now() }; else delete a[id];
      set(KEY, a);
    }
    /* text of a block with `code` and **bold** written back as Markdown */
    function mdText(el) {
      var c = el.cloneNode(true);
      [].forEach.call(c.querySelectorAll('code'), function (x) { x.textContent = '`' + x.textContent + '`'; });
      [].forEach.call(c.querySelectorAll('b, strong'), function (x) { x.textContent = '**' + x.textContent + '**'; });
      return c.textContent.replace(/\s+/g, ' ').trim();
    }
    function markdown() {
      var sc = read(), r = sum(sc), me = get('rk-projects', {})[id] || {}, saved = get(KEY, {})[id];
      var h1 = document.querySelector('.ft-head h1'), can = document.querySelector('link[rel="canonical"]');
      var url = can ? can.href : location.href.replace(/[?#].*$/, '');
      var L = ['## ' + (h1 ? mdText(h1) : id) + ' · ' + s('review'), ''];
      L.push('- ' + s('rv-md-page') + ': ' + url);
      if (me.u) L.push('- ' + s('rv-md-repo') + ': ' + me.u);
      L.push('- ' + s('rv-md-date', { d: day(saved ? saved.d : Date.now()) }), '');
      L.push('| ' + s('rv-md-crit') + ' | ' + s('rv-md-score') + ' |', '| --- | :---: |');
      rows.forEach(function (row) {
        var k = row.getAttribute('data-k'), t = mdText(row.querySelector('.lb-rv-t')).replace(/\|/g, '\\|');
        L.push('| ' + t + ' | ' + (sc[k] != null ? sc[k] + ' / 3' : '–') + ' |');
      });
      L.push('', '**' + s('rv-total', { n: r.n, t: r.m, p: r.p }) + '** · ' + s('rv-lv' + r.lv));
      return L.join('\n') + '\n';
    }
    function fallback(text) {
      out.value = text;
      out.hidden = false;
      out.focus();
      out.select();
      msg.textContent = s('rv-copyfail');
    }
    function init() {
      var mine = (get(KEY, {})[id] || {}).s || {};
      rows.forEach(function (r) {
        var v = mine[r.getAttribute('data-k')];
        if (v != null) { var i = r.querySelector('input[value="' + v + '"]'); if (i) i.checked = true; }
      });
      show();
      box.addEventListener('change', function (e) {
        if (!e.target.matches('input[type="radio"]')) return;
        save();
        show();
        msg.textContent = '';
        if (!out.hidden) out.value = markdown();
      });
      $('lb-rv-copy').onclick = function () {
        var text = markdown();
        out.value = text;
        out.hidden = false;
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(text).then(function () { msg.textContent = s('rv-copied'); }, function () { fallback(text); });
        } else {
          out.select();
          var ok = false;
          try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
          if (ok) msg.textContent = s('rv-copied'); else fallback(text);
        }
      };
      $('lb-rv-print').onclick = function () {
        out.value = markdown();
        document.body.classList.add('lb-printing');
        window.print();
      };
      window.addEventListener('afterprint', function () { document.body.classList.remove('lb-printing'); });
      $('lb-rv-reset').onclick = function () {
        rows.forEach(function (r) { [].forEach.call(r.querySelectorAll('input'), function (i) { i.checked = false; }); });
        save();
        show();
        box.removeAttribute('data-lv');
        out.hidden = true;
        msg.textContent = s('rv-cleared');
      };
    }
    /* the labels are translated by RK.tr on DOMContentLoaded (registered first in rk.js) */
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  }

  /* ---------------------------------------------------------------- research timeline */
  function researchIndex() {
    var read = get('rk-papers', {});
    [].forEach.call(document.querySelectorAll('.lb-tp, .lb-card, .lb-psteps li'), function (el) {
      var a = el.querySelector('a[href$=".html"]');
      var id = a && a.getAttribute('href').replace(/\.html$/, '');
      if (id && read[id]) {
        el.classList.add('lb-is-read');
        a.insertAdjacentHTML('afterend', ' <span class="lb-tick" title="' + esc(t('readMark')) + '">✓<span class="rk-sr">' + esc(t('readMark')) + '</span></span>');
      }
    });
    var bar = $('lb-fams');
    if (!bar) return;
    var btns = [].slice.call(bar.querySelectorAll('button'));
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var f = b.getAttribute('data-f');
      btns.forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      [].forEach.call(document.querySelectorAll('.lb-tp'), function (p) { p.hidden = !!f && p.getAttribute('data-f') !== f; });
      [].forEach.call(document.querySelectorAll('.lb-year'), function (y) { y.hidden = !y.querySelector('.lb-tp:not([hidden])'); });
    });
  }

  /* ---------------------------------------------------------------- one paper */
  function paperRead() {
    var box = $('lb-read');
    if (!box) return;
    var id = box.getAttribute('data-paper');
    function draw() {
      var r = get('rk-papers', {})[id];
      box.innerHTML = '<h2>' + esc(t('readH')) + '</h2>' +
        (r ? '<p class="lb-ok">✓ ' + esc(t('readOn', { d: day(r) })) + '</p>' : '') +
        '<button type="button" class="' + (r ? 'rk-btn-g' : 'rk-btn-p') + '" id="lb-rd">' + esc(t(r ? 'unread' : 'read')) + '</button>';
      box.hidden = false;
      $('lb-rd').onclick = function () {
        var a = get('rk-papers', {});
        if (a[id]) delete a[id]; else { a[id] = Date.now(); if (window.RK && RK.log) RK.log('a'); }
        set('rk-papers', a);
        draw();
        $('lb-rd').focus();
      };
    }
    draw();
  }

  function quiz() {
    var qs = [].slice.call(document.querySelectorAll('.lb-q'));
    if (!qs.length) return;
    var box = qs[0].parentNode, out = document.createElement('p');
    out.className = 'lb-score';
    out.setAttribute('role', 'status');
    box.appendChild(out);
    function score() {
      var ans = qs.filter(function (q) { return q.classList.contains('lb-answered'); });
      if (ans.length < qs.length) { out.textContent = ''; return; }
      var n = qs.filter(function (q) { return q.classList.contains('lb-right'); }).length;
      out.innerHTML = esc(t('score', { n: n, t: qs.length })) + ' <button type="button" class="rk-btn-g" id="lb-again">' + esc(t('again')) + '</button>';
      $('lb-again').onclick = function () {
        qs.forEach(function (q) {
          q.classList.remove('lb-answered', 'lb-right');
          q.querySelector('.lb-exp').hidden = true;
          var v = q.querySelector('.lb-verdict'); if (v) v.remove();
          [].forEach.call(q.querySelectorAll('.lb-opt'), function (b) { b.disabled = false; b.classList.remove('is-ok', 'is-bad'); });
        });
        out.textContent = '';
        qs[0].querySelector('.lb-opt').focus();
      };
    }
    qs.forEach(function (q) {
      q.addEventListener('click', function (e) {
        var b = e.target.closest('.lb-opt');
        if (!b || q.classList.contains('lb-answered')) return;
        var ok = b.getAttribute('data-ok') === '1';
        q.classList.add('lb-answered');
        if (ok) q.classList.add('lb-right');
        [].forEach.call(q.querySelectorAll('.lb-opt'), function (x) {
          x.disabled = true;
          if (x.getAttribute('data-ok') === '1') x.classList.add('is-ok');
        });
        if (!ok) b.classList.add('is-bad');
        var exp = q.querySelector('.lb-exp');
        exp.insertAdjacentHTML('beforebegin', '<p class="lb-verdict ' + (ok ? 'ok' : 'no') + '" role="status">' + esc(t(ok ? 'right' : 'wrong')) + '</p>');
        exp.hidden = false;
        score();
      });
    });
  }

  projectsIndex();
  projectMine();
  projectReview();
  researchIndex();
  paperRead();
  quiz();
})();
