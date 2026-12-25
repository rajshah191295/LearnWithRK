/* Live Learning — home page: search, continue watching, progress, stats */
(function () {
  'use strict';
  var get = function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  var cards = Array.prototype.slice.call(document.querySelectorAll('.track-card'));
  var watched = get('ll-watched', {});
  var totals = get('ll-total', {});
  var keyOf = function (a) { return (a.getAttribute('href') || '').split('/')[0]; };

  /* "New" only while it is new: after data-new-until the pill becomes a plain count */
  var today = new Date().toISOString().slice(0, 10);
  Array.prototype.forEach.call(document.querySelectorAll('.pill[data-new-until]'), function (p) {
    if (today <= p.getAttribute('data-new-until')) return;
    p.className = 'pill ok';
    var dot = p.querySelector('i');
    if (dot) dot.parentNode.removeChild(dot);
    p.innerHTML = p.innerHTML.replace(/^\s*(New|新着)\s*·\s*/, '');
  });

  /* stats + per-card progress */
  var lessons = 0, done = 0;
  cards.forEach(function (c) {
    var key = keyOf(c);
    var pill = c.querySelector('.tc-top .pill');
    var n = pill ? +pill.getAttribute('data-n') || 0 : 0;   /* data-n: works on the Japanese page too */
    var total = totals[key] || n;
    if (pill && n && totals[key] && totals[key] !== n) pill.innerHTML = pill.innerHTML.replace(String(n), String(totals[key]));
    lessons += total;
    var w = (watched[key] || []).length;
    done += w;
    if (w && total) {
      var p = document.createElement('div');
      p.className = 'card-prog';
      p.innerHTML = '<div class="sp-bar"><i style="width:' + Math.min(100, w / total * 100) + '%"></i></div><span>' + w + ' / ' + total + ' watched</span>';
      var cta = c.querySelector('.cta');
      cta.parentNode.insertBefore(p, cta);
    }
  });
  var set = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = v; };
  set('st-tracks', cards.length);
  set('st-lessons', lessons);
  set('st-done', done);
  var doneBox = document.getElementById('st-done');
  if (doneBox && !done) doneBox.parentNode.classList.add('hub-off');   /* "0 watched" says nothing yet */

  /* continue watching */
  var last = get('ll-last', null);
  var cont = document.getElementById('continue');
  if (last && last.t && last.id && cont) {
    cont.href = last.t + '/index.html#' + last.id;
    document.getElementById('continue-t').textContent = last.title + ' · ' + last.track;
    cont.hidden = false;
  }

  /* categories: each section title (with its note and card grids up to the next title) is one group.
     Tabs are built from the titles on the page, so they are already in the visitor's language. */
  var q = document.getElementById('q');
  var none = document.getElementById('no-results');
  var startHere = document.querySelector('.start-here');
  var groups = Array.prototype.slice.call(document.querySelectorAll('.sec-h')).map(function (h, i) {
    var g = { head: h, els: [h], cards: [] }, el = h.nextElementSibling;
    while (el && !el.classList.contains('sec-h') && el.tagName !== 'FOOTER') {
      g.els.push(el);
      Array.prototype.forEach.call(el.querySelectorAll('.track-card'), function (c) { c.llCat = i; g.cards.push(c); });
      el = el.nextElementSibling;
    }
    var t = h.cloneNode(true), sm = t.querySelector('small');
    if (sm) t.removeChild(sm);
    g.label = t.textContent.trim();
    return g;
  });
  var CAT_KEY = 'll-hub-cat';
  var active = -1;   /* -1: every category */
  try { var sc = sessionStorage.getItem(CAT_KEY); if (sc !== null && groups[+sc]) active = +sc; } catch (e) {}
  var tabs = [];
  if (groups.length > 1) {
    var bar = document.createElement('div');
    bar.className = 'cat-tabs';
    bar.setAttribute('role', 'group');
    var barLabel = 'Track categories';
    bar.setAttribute('aria-label', barLabel);
    var mk = function (label, n, cat) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cat-tab';
      b.innerHTML = '<span></span><small>' + n + '</small>';
      b.firstChild.textContent = label;
      b.addEventListener('click', function () {
        active = cat;
        try { sessionStorage.setItem(CAT_KEY, String(cat)); } catch (e) {}
        if (q && q.value) q.value = '';
        filter();
      });
      tabs.push({ el: b, cat: cat });
      bar.appendChild(b);
    };
    mk('All', cards.length, -1);
    groups.forEach(function (g, i) { mk(g.label, g.cards.length, i); });
    groups[0].head.parentNode.insertBefore(bar, groups[0].head);
  }

  /* search (title, description and topic chips) and the category tab together:
     a search always looks in every category */
  function filter() {
    var term = q ? q.value.trim().toLowerCase() : '';
    var cat = term ? -1 : active;
    var shown = 0;
    cards.forEach(function (c) {
      var hit = (cat < 0 || c.llCat === cat) && (!term || c.textContent.toLowerCase().indexOf(term) !== -1);
      c.classList.toggle('hide', !hit);
      if (hit) shown++;
      c.querySelectorAll('.topics span').forEach(function (s) {
        s.classList.toggle('match', !!term && s.textContent.toLowerCase().indexOf(term) !== -1);
      });
    });
    groups.forEach(function (g) {
      var any = g.cards.some(function (c) { return !c.classList.contains('hide'); });
      g.els.forEach(function (el) { el.classList.toggle('hub-off', !any); });
    });
    tabs.forEach(function (t) {
      var on = t.cat === cat;
      t.el.classList.toggle('on', on);
      t.el.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (startHere) startHere.classList.toggle('hub-off', !!term);
    none.hidden = shown > 0;
  }
  filter();

  /* live previews: a card's animation runs only while the card is on screen (saves battery) */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('in-view', e.isIntersecting); });
    }, { rootMargin: '120px 0px' });
    cards.forEach(function (c) { io.observe(c); });
  } else {
    cards.forEach(function (c) { c.classList.add('in-view'); });
  }

  /* "Live now" stage in the hero: plays one track's preview after another, from the tracks the
     current tab or search shows. Pauses on hover, when the page is hidden, and for reduced motion. */
  var hero = document.querySelector('.hero');
  if (hero && cards.length) {
    var liveLabel = 'Live now';
    var watchLabel = 'Watch this track';
    var SPIN = 6000;
    var spot = document.createElement('a');
    spot.className = 'spotlight';
    spot.innerHTML = '<div class="sp-stage" aria-hidden="true"></div>' +
      '<div class="sp-cap"><span class="sp-live"><i></i><span></span></span><b class="sp-title"></b>' +
      '<span class="sp-go"><span></span> →</span></div><div class="sp-time"><i></i></div>';
    spot.querySelector('.sp-live span').textContent = liveLabel;
    spot.querySelector('.sp-go span').textContent = watchLabel;
    hero.appendChild(spot);
    var stage = spot.querySelector('.sp-stage'), title = spot.querySelector('.sp-title'), bar = spot.querySelector('.sp-time i');
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var cur = null, timer = null, held = false;
    var pool = function () {
      var v = cards.filter(function (c) { return !c.classList.contains('hide'); });
      return v.length ? v : cards;
    };
    var show = function (card) {
      cur = card;
      var pv = card.querySelector('.preview');
      var copy = pv ? pv.cloneNode(true) : document.createElement('div');
      Array.prototype.forEach.call(copy.querySelectorAll('[id]'), function (el) { el.removeAttribute('id'); });
      copy.className = 'preview';
      stage.innerHTML = '';
      stage.appendChild(copy);
      title.textContent = card.querySelector('.tc-top > h2, .tc-top > h3').textContent;
      spot.href = card.getAttribute('href');
      spot.classList.remove('sp-in');
      void spot.offsetWidth;            /* restart the fade-in and the timer bar */
      spot.classList.add('sp-in');
    };
    var next = function () {
      var p = pool(), i = p.indexOf(cur);
      show(p[(i + 1) % p.length]);
    };
    var run = function () {
      clearInterval(timer);
      if (still) return;
      timer = setInterval(function () { if (!held && !document.hidden) next(); }, SPIN);
    };
    spot.style.setProperty('--spin', SPIN + 'ms');
    spot.addEventListener('mouseenter', function () { held = true; spot.classList.add('held'); });
    spot.addEventListener('mouseleave', function () { held = false; spot.classList.remove('held'); });
    spot.addEventListener('focus', function () { held = true; spot.classList.add('held'); });
    spot.addEventListener('blur', function () { held = false; spot.classList.remove('held'); });
    var p0 = pool();
    show(p0[Math.floor(Math.random() * Math.min(p0.length, 6))]);
    run();
    /* a new tab or search: start again from the first track it shows */
    var refilter = filter;
    filter = function () { refilter(); var p = pool(); if (p.indexOf(cur) === -1 || !q || !q.value) { show(p[0]); run(); } };
  }
  if (q) {
    q.addEventListener('input', filter);
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); }
      if (e.key === 'Escape' && document.activeElement === q) { q.value = ''; filter(); q.blur(); }
    });
  }
})();
