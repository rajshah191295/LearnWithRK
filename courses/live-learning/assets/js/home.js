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

  /* continue watching */
  var last = get('ll-last', null);
  var cont = document.getElementById('continue');
  if (last && last.t && last.id && cont) {
    cont.href = last.t + '/index.html#' + last.id;
    document.getElementById('continue-t').textContent = last.title + ' · ' + last.track;
    cont.hidden = false;
  }

  /* search: filters cards by title, description and topic chips */
  var q = document.getElementById('q');
  var none = document.getElementById('no-results');
  var heads = Array.prototype.slice.call(document.querySelectorAll('.sec-h'));
  function filter() {
    var term = q.value.trim().toLowerCase();
    var shown = 0;
    cards.forEach(function (c) {
      var hit = !term || c.textContent.toLowerCase().indexOf(term) !== -1;
      c.classList.toggle('hide', !hit);
      if (hit) shown++;
      c.querySelectorAll('.topics span').forEach(function (s) {
        s.classList.toggle('match', !!term && s.textContent.toLowerCase().indexOf(term) !== -1);
      });
    });
    heads.forEach(function (h) {
      var el = h.nextElementSibling, any = false;
      while (el && !el.classList.contains('sec-h')) {
        if (el.classList.contains('tracks') && el.querySelector('.track-card:not(.hide)')) any = true;
        el = el.nextElementSibling;
      }
      h.classList.toggle('hide', !any);
    });
    none.hidden = shown > 0;
  }
  if (q) {
    q.addEventListener('input', filter);
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); }
      if (e.key === 'Escape' && document.activeElement === q) { q.value = ''; filter(); q.blur(); }
    });
  }
})();
