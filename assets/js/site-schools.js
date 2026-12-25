/* RK Innovation · Learn With RK — Schools: school tiles (home page, schools/index.html) and the school pages.
 * The pages are written by scripts/schools.py from assets/data/schools.json and already work without this script.
 * It adds, from this browser's progress (localStorage "ll-watched": { track: [lesson ids] }):
 *   - on each tile: how many lessons you watched in that school
 *   - on a school page: progress on every track card, the filter box and the All / No prerequisites /
 *     Started / New buttons, and hides "New" tags after their date.
 * Words it writes are below in English and Japanese. */
(function () {
  'use strict';
  var RK = window.RK, ja = RK && RK.lang === 'ja';
  var W = {
    en: { watched: '{a} / {b} watched', mine: 'You watched {n} lessons here', mine1: 'You watched 1 lesson here' },
    ja: { watched: '{b} 本中 {a} 本を視聴', mine: 'このスクールで {n} 本を視聴済み', mine1: 'このスクールで 1 本を視聴済み' }
  };
  function t(k, v) {
    var s = W[ja ? 'ja' : 'en'][k] || W.en[k];
    return s.replace(/\{(\w+)\}/g, function (m, n) { return v && v[n] != null ? v[n] : m; });
  }
  function get(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  var watched = get('ll-watched', {});
  function seen(f) { return (watched[f] || []).length; }
  var today = new Date().toISOString().slice(0, 10);

  /* Home: "Start here if you're new to…" — the buttons become tabs (arrow keys, Home, End); the chosen
     topic is remembered; tracks you already started get a tick. Without this script every panel shows. */
  (function startPicker() {
    var box = document.querySelector('.sc-start');
    if (!box) return;
    var tabs = [].slice.call(box.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;
    box.classList.add('js');
    [].forEach.call(box.querySelectorAll('.sc-start-steps li[data-track]'), function (li) {
      if (seen(li.getAttribute('data-track'))) li.firstElementChild.classList.add('sc-started');
    });
    function pick(tab, focus) {
      tabs.forEach(function (b) {
        var on = b === tab;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
        var p = document.getElementById(b.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
      if (focus) tab.focus();
      try { localStorage.setItem('rk-start', tab.id); } catch (e) { /* private mode */ }
    }
    var saved = null;
    try { saved = document.getElementById(localStorage.getItem('rk-start') || ''); } catch (e) { /* ignore */ }
    pick(tabs.indexOf(saved) >= 0 ? saved : tabs[0], false);
    tabs.forEach(function (b, k) {
      b.addEventListener('click', function () { pick(b, false); });
      b.addEventListener('keydown', function (ev) {
        var n = { ArrowRight: k + 1, ArrowDown: k + 1, ArrowLeft: k - 1, ArrowUp: k - 1, Home: 0, End: tabs.length - 1 }[ev.key];
        if (n === undefined) return;
        ev.preventDefault();
        pick(tabs[(n + tabs.length) % tabs.length], true);
      });
    });
  })();

  /* ---- tiles: lessons watched per school (needs the school's track list, from schools.json) ---- */
  var tiles = document.querySelectorAll('.sc-tile[data-school]');
  if (tiles.length && Object.keys(watched).length) {
    fetch(((RK && RK.root) || '') + 'assets/data/schools.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d) return;
      var by = {};
      d.schools.forEach(function (s) {
        by[s.id] = s.groups.reduce(function (n, g) { return n + g.tracks.reduce(function (m, f) { return m + seen(f); }, 0); }, 0);
      });
      Array.prototype.forEach.call(tiles, function (el) {
        var n = by[el.getAttribute('data-school')];
        if (!n) return;
        var p = document.createElement('p');
        p.className = 'sc-mine';
        p.textContent = n === 1 ? t('mine1') : t('mine', { n: n });
        el.insertBefore(p, el.querySelector('.sc-top'));
      });
    }).catch(function () { /* the tiles work without it */ });
  }

  /* ---- school page ---- */
  if (document.body.getAttribute('data-feature') !== 'school') return;
  var cards = Array.prototype.slice.call(document.querySelectorAll('.sc-track'));
  cards.forEach(function (c) {
    var tag = c.querySelector('.sc-new');
    if (tag && tag.getAttribute('data-new-until') < today) { tag.parentNode.removeChild(tag); c.removeAttribute('data-new'); }
    var a = seen(c.getAttribute('data-f')), b = +c.getAttribute('data-n') || 0;
    if (!a) return;
    c.setAttribute('data-started', '');
    var p = document.createElement('div');
    p.className = 'sc-prog';
    p.innerHTML = '<div class="ft-bar" role="presentation"><i style="width:' + Math.min(100, a / (b || 1) * 100).toFixed(1) + '%"></i></div><span></span>';
    p.lastChild.textContent = (a >= b ? '✓ ' : '') + t('watched', { a: Math.min(a, b), b: b });
    c.appendChild(p);
  });

  var q = document.getElementById('sc-q'), none = document.getElementById('sc-none');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.sc-chips [data-show]'));
  var show = 'all';
  /* hide the buttons that would always show nothing */
  chips.forEach(function (b) {
    var k = b.getAttribute('data-show');
    if ((k === 'started' && !cards.some(function (c) { return c.hasAttribute('data-started'); })) ||
        (k === 'new' && !cards.some(function (c) { return c.hasAttribute('data-new'); }))) b.hidden = true;
  });
  function apply() {
    var term = q ? q.value.trim().toLowerCase() : '', shown = 0;
    cards.forEach(function (c) {
      var ok = (show === 'all' || (show === 'beg' && c.hasAttribute('data-beg')) ||
        (show === 'started' && c.hasAttribute('data-started')) || (show === 'new' && c.hasAttribute('data-new'))) &&
        (!term || c.textContent.toLowerCase().indexOf(term) !== -1);
      c.hidden = !ok;
      if (ok) shown++;
    });
    Array.prototype.forEach.call(document.querySelectorAll('.sc-group'), function (g) {
      g.hidden = !g.querySelector('.sc-track:not([hidden])');
    });
    if (none) none.hidden = shown > 0;
  }
  chips.forEach(function (b) {
    b.addEventListener('click', function () {
      show = b.getAttribute('data-show');
      chips.forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      apply();
    });
  });
  if (q) q.addEventListener('input', apply);   /* "/" stays the site-wide search shortcut */
})();
