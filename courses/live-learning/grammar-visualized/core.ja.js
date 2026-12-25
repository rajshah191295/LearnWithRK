/* Japanese Grammar Visualized track: the shared stage engine (window.TGV, used by every level file) + the
 * Foundations lessons (level 'core'): sentence blocks and particle tags, は vs が, place particles on a map.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step finds its note lines by their full
 * text (the `at` list holds whole note lines, so the Japanese copy translates both the same way) and throws
 * if a line is missing.
 * Every step paints its full end state: the title strip and the main view are rebuilt from fixed data and
 * everything else is hidden, so a deep link or a jump lands on the same picture as playback.
 * Japanese is shown with a kana reading, Hepburn romaji and an English meaning where learners need them.
 * Every example sentence is original, written for this track (not from any textbook or exam).
 * People, companies and figures are fictional examples.
 * CSS: core.css (every class and id starts with tgrammarvis-). */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var P = 'tgrammarvis-';

  /* ---------- data checks ---------- */
  var fail = function (where, what) { throw new Error('grammar-visualized ' + where + ': ' + what); };
  /* s = [japanese, kana, romaji, english]; kana may be '' (shown only when it differs) */
  var checkS = function (s, where) {
    if (!Array.isArray(s) || s.length < 2 || s.length > 4) fail(where, 'bad sentence ' + JSON.stringify(s));
    s.forEach(function (v, k) { if (typeof v !== 'string' || (!v && k !== 1)) fail(where, 'bad sentence ' + JSON.stringify(s)); });
    return s;
  };
  var J = function (s) {
    var ka = s[1] && s[1] !== s[0] ? '<span class="tgrammarvis-ka">' + s[1] + '</span>' : '';
    var ro = s[2] ? '<span class="tgrammarvis-ro">' + s[2] + '</span>' : '';
    return '<span class="tgrammarvis-jp">' + s[0] + '</span>' + (ka || ro ? '<span class="tgrammarvis-rd">' + ka + ro + '</span>' : '') +
      (s[3] ? '<span class="tgrammarvis-en">' + s[3] + '</span>' : '');
  };
  /* finder: at('line a', 'line b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) fail(name, 'note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    a.show(on.trim());
  };
  var D = function (ms) { return ' style="--d:' + ms + 'ms"'; };
  var note = function (n, ms) { return n ? '<div class="tgrammarvis-note tgrammarvis-pop"' + D(ms || 900) + '>' + n + '</div>' : ''; };
  var cell = function (c) { return Array.isArray(c) ? '<b>' + c[0] + '</b>' + (c[1] ? '<small>' + c[1] + '</small>' : '') : '<b>' + c + '</b>'; };
  var sCard = function (s, t, ms, w) { return s ? '<div class="card ' + (t || 'blue') + ' tgrammarvis-sc tgrammarvis-pop"' + D(ms) + '>' + J(checkS(s, w)) + '</div>' : ''; };
  /* rough width in px of a string at 24 px (CJK full width, Latin about half) */
  var CW = function (s) {
    var w = 0;
    for (var i = 0; i < s.length; i++) w += s.charCodeAt(i) > 0x2e80 ? 24 : 13;
    return w;
  };

  /* a person: head, body, eyes, three mouths (ok / happy / sad) */
  var FIG = '<svg class="tgrammarvis-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="tgrammarvis-bd" d="M12 64 C12 46 20 39 32 39 C44 39 52 46 52 64 Z"/>' +
    '<circle class="tgrammarvis-hd" cx="32" cy="21" r="13"/>' +
    '<circle class="tgrammarvis-eye" cx="27.5" cy="19.5" r="1.7"/><circle class="tgrammarvis-eye" cx="36.5" cy="19.5" r="1.7"/>' +
    '<path class="tgrammarvis-mo tgrammarvis-mo-ok" d="M28 27 L36 27"/>' +
    '<path class="tgrammarvis-mo tgrammarvis-mo-hap" d="M27 25.5 Q32 31 37 25.5"/>' +
    '<path class="tgrammarvis-mo tgrammarvis-mo-sad" d="M27 29.5 Q32 24.5 37 29.5"/></svg>';
  var person = function (c, mood) {
    return '<div class="tgrammarvis-who ' + c[2] + (mood ? ' tgrammarvis-' + mood : '') + '">' + FIG +
      '<b>' + c[0] + '</b>' + (c[1] ? '<small>' + c[1] + '</small>' : '') + '</div>';
  };

  /* ---------- views: each returns the HTML of the main area for one step ---------- */
  var V = {};

  /* blocks: a sentence as noun / verb blocks with particle tags.
     { rows: [{ ch: [[word, particle, role, tone]], from: [old position of each chunk], on: [i], dim: [i], en }] }
     or the same keys directly for one row. A chunk slides from its old position when `from` is given. */
  V.blocks = function (d, w) {
    var rows = d.rows || [{ ch: d.ch, from: d.from, on: d.on, dim: d.dim, en: d.en, ghost: d.ghost }];
    if (rows.length > 2) fail(w, 'blocks: at most 2 rows');
    var GAP = 14, t0 = 0;
    var out = rows.map(function (r, ri) {
      if (!r.ch || !r.ch.length || r.ch.length > 6) fail(w, 'blocks: 1-6 chunks');
      var wid = r.ch.map(function (c) { return Math.max(92, CW(c[0]) + 26 + (c[1] ? Math.round(CW(c[1]) * 0.9) + 24 : 0)); });
      var layout = function (order) {
        var tot = order.reduce(function (s, k) { return s + wid[k]; }, 0) + GAP * (order.length - 1), x = (760 - tot) / 2, X = [];
        if (x < 0) fail(w, 'blocks: row too wide');
        order.forEach(function (k) { X[k] = Math.round(x); x += wid[k] + GAP; });
        return X;
      };
      var idx = r.ch.map(function (c, k) { return k; });
      var X = layout(idx), X0 = null;
      if (r.from) {
        if (r.from.length !== r.ch.length) fail(w, 'blocks: from length');
        X0 = layout(idx.slice().sort(function (a, b) { return r.from[a] - r.from[b]; }));
      }
      var on = r.on || [], dim = r.dim || [], ghost = r.ghost || [];
      var html = '<div class="tgrammarvis-brow">' + r.ch.map(function (c, k) {
        var tone = c[3] || (k === r.ch.length - 1 ? 'green' : 'blue');
        var dl = t0 + k * 260;
        var cls = (X0 ? ' tgrammarvis-slide' : ' tgrammarvis-pop') + (on.indexOf(k) >= 0 ? ' tgrammarvis-on' : '') +
          (dim.indexOf(k) >= 0 ? ' tgrammarvis-dim' : '') + (ghost.indexOf(k) >= 0 ? ' tgrammarvis-ghost' : '');
        return '<div class="tgrammarvis-ck' + cls + '" style="left:' + X[k] + 'px;width:' + wid[k] + 'px;--d:' + (X0 ? 200 : dl) + 'ms;--dx:' +
          (X0 ? X0[k] - X[k] : 0) + 'px"><span class="card ' + tone + ' tgrammarvis-w">' + c[0] +
          (c[1] ? '<b class="tgrammarvis-pt tgrammarvis-drop" style="--d:' + (X0 ? 0 : dl + 450) + 'ms">' + c[1] + '</b>' : '') + '</span>' +
          (c[2] ? '<small class="tgrammarvis-role">' + c[2] + '</small>' : '') + '</div>';
      }).join('') + '</div>' + (r.en ? '<div class="tgrammarvis-gl tgrammarvis-pop"' + D(t0 + r.ch.length * 260 + 300) + '>' + r.en + '</div>' : '');
      t0 += r.ch.length * 260 + 500;
      return html;
    }).join('');
    return out + note(d.note, t0 + 200);
  };

  /* map: places on a street and a walker.  { pl: [[x, jp, en]], on: [i], mode: to | dir | at | thru | out | range,
     a: start x, b: end x, who, p: particle, act: chip text, still: no bobbing, s: S, note } */
  V.map = function (d, w) {
    var modes = ['to', 'dir', 'at', 'thru', 'out', 'range'];
    if (modes.indexOf(d.mode) < 0) fail(w, 'map: mode');
    var on = d.on || [], a = d.a, b = d.b;
    if (typeof a !== 'number' || typeof b !== 'number' || a < 20 || b > 740) fail(w, 'map: a / b');
    var places = d.pl.map(function (p, k) {
      var wd = p[3] || 124;
      return '<div class="card ' + (on.indexOf(k) >= 0 ? 'amber tgrammarvis-on' : 'gray') + ' tgrammarvis-place tgrammarvis-pop" style="left:' + (p[0] - wd / 2) +
        'px;width:' + wd + 'px;--d:' + (k * 150) + 'ms"><b>' + p[1] + '</b><small>' + p[2] + '</small></div>';
    }).join('');
    var dir = b >= a ? 1 : -1, y = 168, svg = '';
    if (d.mode === 'range') {
      svg = '<path class="tgrammarvis-mline" d="M' + a + ' ' + y + ' L' + b + ' ' + y + '"/>' +
        '<path class="tgrammarvis-flag" d="M' + a + ' ' + (y + 12) + ' L' + a + ' ' + (y - 26) + ' M' + b + ' ' + (y + 12) + ' L' + b + ' ' + (y - 26) + '"/>';
    } else if (d.mode !== 'at') {
      var x2 = d.mode === 'dir' ? b + dir * 40 : b;
      svg = '<path class="tgrammarvis-mline' + (d.mode === 'dir' ? ' tgrammarvis-dash' : '') + '" d="M' + a + ' ' + y + ' L' + (x2 - dir * 8) + ' ' + y + '"/>' +
        '<polygon class="tgrammarvis-mhead' + (d.mode === 'dir' ? ' tgrammarvis-open' : '') + '" points="' + x2 + ',' + y + ' ' + (x2 - dir * 14) + ',' + (y - 8) + ' ' + (x2 - dir * 14) + ',' + (y + 8) + '"/>';
    }
    var end = d.mode === 'at' ? b : b, walk = d.mode === 'at' ? 0 : a - b;
    var walker = d.mode === 'range' ? '' :
      '<div class="tgrammarvis-walker' + (d.mode === 'at' && !d.still ? ' tgrammarvis-bob' : '') + '" style="left:' + (end - 19) + 'px;--dx:' + walk + 'px"><span class="tgrammarvis-walk">' + (d.who || '') + '</span></div>';
    var mid = d.mode === 'at' ? b : (a + b) / 2;
    var pill = d.p ? '<div class="tgrammarvis-mp tgrammarvis-pop" style="left:' + mid + 'px;--d:900ms">' + d.p + '</div>' : '';
    var act = d.act ? '<div class="chip amber tgrammarvis-act tgrammarvis-pop" style="left:' + mid + 'px;--d:1300ms">' + d.act + '</div>' : '';
    var flags = d.mode === 'range' && d.fl ? '<div class="tgrammarvis-fl tgrammarvis-pop" style="left:' + a + 'px;--d:300ms">' + d.fl[0] + '</div>' +
      '<div class="tgrammarvis-fl tgrammarvis-pop" style="left:' + b + 'px;--d:900ms">' + d.fl[1] + '</div>' +
      '<div class="tgrammarvis-rbar tgrammarvis-grow" style="left:' + a + 'px;width:' + (b - a) + 'px;--d:500ms"></div>' : '';
    return '<div class="tgrammarvis-map">' + places + '<div class="tgrammarvis-ground"></div>' +
      '<svg class="tgrammarvis-msvg tgrammarvis-pop" style="--d:300ms" viewBox="0 0 760 200" aria-hidden="true">' + svg + '</svg>' +
      flags + walker + pill + act + '</div>' + sCard(d.s, d.t || 'blue', 1500, w) + note(d.note, 1900);
  };

  /* frame: は sets a stage.  { frames: [{ topic: [jp, label], body: S, t }], note } (1-2 frames) */
  V.frame = function (d, w) {
    if (!d.frames.length || d.frames.length > 2) fail(w, 'frame: 1-2 frames');
    return '<div class="tgrammarvis-frames" style="--n:' + d.frames.length + '">' + d.frames.map(function (f, k) {
      checkS(f.body, w);
      return '<div class="tgrammarvis-frame ' + (f.t || 'purple') + ' tgrammarvis-pop"' + D(k * 700) + '>' +
        '<div class="tgrammarvis-ftag tgrammarvis-drop"' + D(k * 700 + 300) + '><b>' + f.topic[0] + '</b><small>' + f.topic[1] + '</small></div>' +
        '<div class="tgrammarvis-fbody tgrammarvis-pop"' + D(k * 700 + 800) + '>' + J(f.body) + '</div>' +
        (f.inner ? '<div class="tgrammarvis-fin chip ' + (f.it || 'amber') + ' tgrammarvis-pop"' + D(k * 700 + 1300) + '>' + f.inner + '</div>' : '') + '</div>';
    }).join('') + '</div>' + note(d.note, d.frames.length * 700 + 1200);
  };

  /* spot: が points a spotlight at one of several candidates.  { ppl: [cast], pick, q: question S, s: answer S, note } */
  V.spot = function (d, w) {
    var n = d.ppl.length;
    if (n < 2 || n > 4) fail(w, 'spot: 2-4 people');
    if (!d.ppl[d.pick]) fail(w, 'spot: pick');
    var step = 760 / n, cx = step * d.pick + step / 2;
    return '<div class="tgrammarvis-spotw">' +
      '<div class="tgrammarvis-beam tgrammarvis-pop" style="left:' + (cx - 70) + 'px;--d:900ms"></div>' +
      d.ppl.map(function (c, k) {
        return '<div class="tgrammarvis-sp' + (k === d.pick ? ' tgrammarvis-on' : ' tgrammarvis-dim2') + '" style="left:' + (step * k + step / 2 - 60) + 'px">' + person(c, k === d.pick ? 'hap' : null) + '</div>';
      }).join('') + '</div>' +
      '<div class="tgrammarvis-qa">' + sCard(d.q, 'gray', 200, w) + sCard(d.s, 'amber', 1300, w) + '</div>' + note(d.note, 1700);
  };

  /* cards: { items: [{ h, t, big, s, n }], on, note } */
  V.cards = function (d, w) {
    if (!d.items || !d.items.length || d.items.length > 4) fail(w, 'cards: 1-4 items');
    return '<div class="tgrammarvis-cards" style="--n:' + (d.cols || d.items.length) + '">' + d.items.map(function (c, k) {
      if (c.s) checkS(c.s, w);
      var st = d.on === undefined || d.on < 0 ? '' : d.on === k ? ' tgrammarvis-on' : ' tgrammarvis-dim';
      return '<div class="card ' + (c.t || 'gray') + ' tgrammarvis-cd tgrammarvis-pop' + st + '"' + D(k * 400) + '>' +
        (c.h ? '<div class="tgrammarvis-h">' + c.h + '</div>' : '') + (c.big ? '<b class="tgrammarvis-big">' + c.big + '</b>' : '') +
        (c.s ? J(c.s) : '') + (c.n ? '<div class="tgrammarvis-nt">' + c.n + '</div>' : '') + '</div>' +
        (d.arrow && k < d.items.length - 1 ? '<div class="tgrammarvis-carr tgrammarvis-pop"' + D(k * 400 + 250) + '>→</div>' : '');
    }).join('') + '</div>' + note(d.note, d.items.length * 400 + 300);
  };

  /* rows: { cols: [head], ct: [column tone], w: grid template, rows: [[cell]], on: row index, note } */
  V.rows = function (d, w) {
    var n = d.cols.length;
    if (d.rows.some(function (r) { return r.length !== n; })) fail(w, 'rows: cell count');
    if (d.rows.length > 6) fail(w, 'rows: at most 6 rows');
    var ct = d.ct || [];
    return '<div class="tgrammarvis-grid' + (d.rows.length > 4 ? ' tgrammarvis-tight' : '') + '" style="grid-template-columns:' + (d.w || 'repeat(' + n + ', 1fr)') + '">' +
      d.cols.map(function (h, j) { return '<div class="tgrammarvis-th ' + (ct[j] || 'gray') + '">' + h + '</div>'; }).join('') +
      d.rows.map(function (r, k) {
        return r.map(function (c, j) {
          return '<div class="tgrammarvis-c ' + (ct[j] || 'gray') + ' tgrammarvis-pop' + (d.on === k ? ' tgrammarvis-on' : '') + '"' + D(200 + k * 300 + j * 100) + '>' + cell(c) + '</div>';
        }).join('');
      }).join('') + '</div>' + note(d.note, 500 + d.rows.length * 300);
  };

  /* machine: a verb goes in, a rule turns, the new ending drops in.
     { a: [stem, ending, romaji, english], rule: [big, small], b: [stem, ending, romaji, english], t, chips, note } */
  V.machine = function (d, w) {
    [d.a, d.b].forEach(function (x) { if (!Array.isArray(x) || x.length !== 4 || !x[0] && !x[1]) fail(w, 'machine: word'); });
    var t = d.t || 'green';
    var word = function (x, cls) {
      return '<span class="tgrammarvis-mw"><span>' + x[0] + '</span><i class="' + cls + '">' + x[1] + '</i></span>' +
        '<span class="tgrammarvis-ro">' + x[2] + '</span><span class="tgrammarvis-en">' + x[3] + '</span>';
    };
    return '<div class="tgrammarvis-mach">' +
      '<div class="card gray tgrammarvis-mi tgrammarvis-pop">' + word(d.a, 'tgrammarvis-old') + '</div>' +
      '<div class="tgrammarvis-gear ' + t + ' tgrammarvis-pop"' + D(300) + '><svg viewBox="0 0 40 40" aria-hidden="true"><path class="tgrammarvis-cog" d="M20 6 L23 6 L24 10 L28 12 L32 9 L34 11 L31 15 L33 19 L37 20 L37 23 L33 24 L31 28 L34 32 L32 34 L28 31 L24 33 L23 37 L20 37 L19 33 L15 31 L11 34 L9 32 L12 28 L10 24 L6 23 L6 20 L10 19 L12 15 L9 11 L11 9 L15 12 L19 10 Z"/><circle cx="21.5" cy="21.5" r="4.5" class="tgrammarvis-hole"/></svg>' +
      '<b>' + d.rule[0] + '</b>' + (d.rule[1] ? '<small>' + d.rule[1] + '</small>' : '') + '</div>' +
      '<div class="card ' + t + ' tgrammarvis-mo2 tgrammarvis-pop"' + D(900) + '>' + word(d.b, 'tgrammarvis-new tgrammarvis-drop" style="--d:1300ms') + '</div></div>' +
      (d.chips ? '<div class="tgrammarvis-chips">' + d.chips.map(function (c, k) {
        return '<span class="chip ' + t + ' tgrammarvis-pop"' + D(1700 + k * 220) + '>' + c + '</span>';
      }).join('') + '</div>' : '') + note(d.note, 1900 + (d.chips ? d.chips.length * 220 : 0));
  };

  /* vowel: a Group 1 verb walks the a-i-u-e-o rows.  { stem, row: [5 kana], ro: [5 romaji], add: [5 suffix labels],
     on, prev, s: S of the result, note } */
  V.vowel = function (d, w) {
    if (d.row.length !== 5 || d.add.length !== 5 || d.ro.length !== 5) fail(w, 'vowel: 5 rows');
    var V5 = ['a', 'i', 'u', 'e', 'o'], H = 50;
    var prev = d.prev === undefined ? d.on : d.prev;
    return '<div class="tgrammarvis-vw"><div class="tgrammarvis-vcol">' + d.row.map(function (k, j) {
      return '<div class="tgrammarvis-vr' + (j === d.on ? ' tgrammarvis-on' : '') + '" style="top:' + (j * H) + 'px"><i>' + V5[j] + '</i>' +
        '<b>' + k + '</b><span>' + d.ro[j] + '</span><em>' + d.add[j] + '</em></div>';
    }).join('') +
      '<div class="tgrammarvis-stem tgrammarvis-vslide" style="top:' + (d.on * H) + 'px;--dy:' + ((prev - d.on) * H) + 'px">' + d.stem + '</div></div>' +
      '<div class="tgrammarvis-vres">' + sCard(d.s, 'green', 900, w) + note(d.note, 1300) + '</div></div>';
  };

  /* time: { ticks: [[pct, label]], now: pct, bars: [[from, to, tone, label]], dots: [[pct, tone, label]], s: S, note } */
  V.time = function (d, w) {
    var nowL = d.nowLabel || '今';
    return '<div class="tgrammarvis-time"><div class="tgrammarvis-rail"></div>' +
      (d.ticks || []).map(function (t) { return '<div class="tgrammarvis-tick" style="left:' + t[0] + '%">' + t[1] + '</div>'; }).join('') +
      (d.now === undefined ? '' : '<div class="tgrammarvis-now" style="left:' + d.now + '%"><span>' + nowL + '</span></div>') +
      (d.bars || []).map(function (b, k) {
        if (b[1] <= b[0]) fail(w, 'time: bar');
        return '<div class="tgrammarvis-bar ' + b[2] + (b[4] ? ' tgrammarvis-hatch' : '') + ' tgrammarvis-grow" style="left:' + b[0] + '%;width:' + (b[1] - b[0]) + '%;--d:' + (400 + k * 600) + 'ms">' + b[3] + '</div>';
      }).join('') +
      (d.dots || []).map(function (p, k) {
        var dl = (d.dotDelay || 300) + k * 300;
        return '<div class="tgrammarvis-dot ' + p[1] + (p[3] ? ' tgrammarvis-ring' : '') + ' tgrammarvis-pop" style="left:' + p[0] + '%;--d:' + dl + 'ms"></div>' +
          (p[2] ? '<div class="tgrammarvis-dl ' + p[1] + ' tgrammarvis-pop" style="left:' + p[0] + '%;--d:' + dl + 'ms">' + p[2] + '</div>' : '');
      }).join('') +
      '</div>' + sCard(d.s, d.t || 'blue', 1300, w) + note(d.note, 1800);
  };

  /* cond: condition A → result B.  { a: [jp, en], b: [jp, en], p, mode: auto | gate | after | given | even, lab, s: S, note } */
  V.cond = function (d, w) {
    var modes = ['auto', 'gate', 'after', 'given', 'even'];
    if (modes.indexOf(d.mode) < 0) fail(w, 'cond: mode');
    var t = d.t || 'blue', link = '';
    if (d.mode === 'given') {
      link = '<path class="tgrammarvis-cl" d="M515 66 Q260 -14 12 62"/><polygon class="tgrammarvis-ch" points="4,66 22,50 26,68"/>';
    } else {
      link = '<path class="tgrammarvis-cl' + (d.mode === 'even' ? ' tgrammarvis-dash' : '') + '" d="M5 70 L505 70"/>' +
        (d.mode === 'even' ? '' : '<polygon class="tgrammarvis-ch" points="512,70 498,62 498,78"/>');
    }
    var extra = '';
    if (d.mode === 'auto') extra = [0, 1, 2].map(function (k) { return '<i class="tgrammarvis-pulse" style="--k:' + k + '"></i>'; }).join('');
    if (d.mode === 'gate') extra = '<div class="tgrammarvis-gate"><i></i><i></i><b class="tgrammarvis-bar2"></b></div>';
    if (d.mode === 'even') extra = '<div class="tgrammarvis-x tgrammarvis-pop"' + D(900) + '>✕</div>';
    var tl = '';
    if (d.mode === 'after' || d.mode === 'given') {
      var first = d.mode === 'after' ? ['A', d.tl ? d.tl[0] : ''] : ['B', d.tl ? d.tl[1] : ''];
      var second = d.mode === 'after' ? ['B', d.tl ? d.tl[1] : ''] : ['A', d.tl ? d.tl[0] : ''];
      tl = '<div class="tgrammarvis-ctl"><div class="tgrammarvis-ctr"></div>' +
        '<div class="tgrammarvis-cb ' + (first[0] === 'A' ? 'gray' : t) + ' tgrammarvis-grow" style="left:4%;width:40%;--d:1100ms"><b>' + first[0] + '</b> ' + first[1] + '</div>' +
        (d.mode === 'after' ? '<div class="tgrammarvis-ok tgrammarvis-pop" style="left:47%;--d:1800ms">✓</div>' : '') +
        '<div class="tgrammarvis-cb ' + (second[0] === 'A' ? 'gray' : t) + ' tgrammarvis-grow" style="left:54%;width:40%;--d:2100ms"><b>' + second[0] + '</b> ' + second[1] + '</div></div>';
    }
    return '<div class="tgrammarvis-cond">' +
      '<div class="card gray tgrammarvis-ca tgrammarvis-pop"><div class="tgrammarvis-h">A · ' + (d.ah || '条件') + '</div><b>' + d.a[0] + '</b><small>' + d.a[1] + '</small></div>' +
      '<svg class="tgrammarvis-csvg tgrammarvis-pop" style="--d:400ms" viewBox="0 0 520 140" aria-hidden="true">' + link + '</svg>' +
      '<div class="tgrammarvis-cmid">' + extra + '</div>' +
      '<div class="tgrammarvis-cp ' + t + ' tgrammarvis-pop"' + D(500) + '><b>' + d.p + '</b>' + (d.lab ? '<small>' + d.lab + '</small>' : '') + '</div>' +
      '<div class="card ' + t + ' tgrammarvis-cbx tgrammarvis-pop"' + D(1000) + '><div class="tgrammarvis-h">B · ' + (d.bh || '結果') + '</div><b>' + d.b[0] + '</b><small>' + d.b[1] + '</small></div>' +
      tl + '</div>' + sCard(d.s, t, 2300, w) + note(d.note, 2700);
  };

  /* arrows: people and who-does-what-to-whom arrows.
     { ppl: [[name, role, tone]], zone: [i], zl: zone label, ar: [[from, to, label, tone, low]], act: [[i, chip text, tone]], obj, sad: [i], hap: [i], dim: [i], s: S, note } */
  V.arrows = function (d, w) {
    var n = d.ppl.length;
    if (n < 2 || n > 3) fail(w, 'arrows: 2-3 people');
    var X = n === 3 ? [120, 380, 640] : [190, 570];
    var sad = d.sad || [], hap = d.hap || [], dim = d.dim || [];
    var zone = '';
    if (d.zone && d.zone.length) {
      var lo = Math.min.apply(null, d.zone.map(function (i) { return X[i]; })) - 96;
      var hi = Math.max.apply(null, d.zone.map(function (i) { return X[i]; })) + 96;
      zone = '<div class="tgrammarvis-zone tgrammarvis-pop" style="left:' + lo + 'px;width:' + (hi - lo) + 'px"><span>' + (d.zl || '自分側') + '</span></div>';
    }
    var arrows = (d.ar || []).map(function (r, k) {
      if (!d.ppl[r[0]] || !d.ppl[r[1]] || r[0] === r[1]) fail(w, 'arrows: from / to');
      var xf = X[r[0]], xt = X[r[1]], dir = xt > xf ? 1 : -1, x1 = xf + dir * 48, x2 = xt - dir * 48, mid = (xf + xt) / 2;
      var low = !!r[4], y = low ? 158 : 58, q = low ? 200 : 8;
      var tone = r[3] || 'amber';
      return '<svg class="tgrammarvis-asvg ' + tone + ' tgrammarvis-pop" style="--d:' + (400 + k * 900) + 'ms" viewBox="0 0 760 240" aria-hidden="true">' +
        '<path d="M' + x1 + ' ' + y + ' Q' + mid + ' ' + q + ' ' + x2 + ' ' + y + '"/>' +
        '<polygon points="' + x2 + ',' + y + ' ' + (x2 - dir * 14) + ',' + (y + (low ? 4 : -11)) + ' ' + (x2 - dir * 4) + ',' + (y + (low ? -11 : 4)) + '"/></svg>' +
        '<div class="tgrammarvis-al ' + tone + ' tgrammarvis-pop" style="left:' + mid + 'px;top:' + (low ? 178 : 12) + 'px;--d:' + (600 + k * 900) + 'ms">' + r[2] + '</div>';
    }).join('');
    var obj = '';
    if (d.obj && d.ar && d.ar.length) {
      var f = X[d.ar[0][0]], to = X[d.ar[0][1]];
      obj = '<div class="tgrammarvis-obj tgrammarvis-fly" style="left:' + (to - 22) + 'px;--dx:' + (f - to) + 'px;--d:900ms">' + d.obj + '</div>';
    }
    var acts = (d.act || []).map(function (r, k) {
      if (!d.ppl[r[0]]) fail(w, 'arrows: act');
      return '<div class="chip ' + (r[2] || 'blue') + ' tgrammarvis-pact tgrammarvis-pop" style="left:' + X[r[0]] + 'px;--d:' + (1400 + k * 400) + 'ms">' + r[1] + '</div>';
    }).join('');
    return '<div class="tgrammarvis-arw">' + zone + arrows + acts + d.ppl.map(function (c, k) {
      var m = sad.indexOf(k) >= 0 ? 'sad' : hap.indexOf(k) >= 0 ? 'hap' : null;
      return '<div class="tgrammarvis-ap' + (dim.indexOf(k) >= 0 ? ' tgrammarvis-dim' : '') + '" style="left:' + (X[k] - 60) + 'px">' + person(c, m) + '</div>';
    }).join('') + obj + '</div>' + sCard(d.s, d.t || 'amber', 2000, w) + note(d.note, 2400);
  };

  /* scale: a ladder of stops on one axis.  { stops: [[jp, label, tone]], on, prev, axis: [left, right], s: S, note } */
  V.scale = function (d, w) {
    var n = d.stops.length, step = 760 / n;
    if (n < 3 || n > 6) fail(w, 'scale: 3-6 stops');
    var prev = d.prev === undefined ? d.on : d.prev, cx = function (k) { return step * k + step / 2; };
    return '<div class="tgrammarvis-scale">' +
      '<div class="tgrammarvis-strk"></div><div class="tgrammarvis-sfill tgrammarvis-grow" style="width:' + cx(d.on) + 'px;--d:200ms"></div>' +
      d.stops.map(function (s, k) {
        var st = k === d.on ? ' tgrammarvis-on' : k > d.on ? ' tgrammarvis-dim' : '';
        return '<div class="tgrammarvis-stop ' + (s[2] || 'blue') + st + '" style="left:' + (cx(k) - step / 2) + 'px;width:' + step + 'px">' +
          '<b>' + s[0] + '</b><i></i><small>' + s[1] + '</small></div>';
      }).join('') +
      '<div class="tgrammarvis-mark tgrammarvis-vslidex" style="left:' + (cx(d.on) - 11) + 'px;--dx:' + (cx(prev) - cx(d.on)) + 'px"></div>' +
      (d.axis ? '<div class="tgrammarvis-ax">' + d.axis[0] + '</div><div class="tgrammarvis-ax tgrammarvis-axr">' + d.axis[1] + '</div>' : '') +
      '</div>' + sCard(d.s, d.t || 'purple', 900, w) + note(d.note, 1300);
  };

  /* doc: an email / chat / spec with marked phrases and callouts.
     { title, lines: [[[text, key]...]], keys: { key: [label, tone, text] }, on: [keys], note } */
  V.doc = function (d, w) {
    var on = d.on || [];
    on.forEach(function (k) { if (!d.keys[k]) fail(w, 'doc: no key ' + k); });
    return '<div class="tgrammarvis-dwrap"><div class="tgrammarvis-doc"><div class="tgrammarvis-dt">' + d.title + '</div>' +
      d.lines.map(function (ln) {
        return '<div class="tgrammarvis-dln">' + ln.map(function (sg) {
          if (!sg[1]) return sg[0];
          if (!d.keys[sg[1]]) fail(w, 'doc: no key ' + sg[1]);
          return '<span class="tgrammarvis-mk ' + d.keys[sg[1]][1] + (on.indexOf(sg[1]) >= 0 ? ' tgrammarvis-on' : '') + '">' + sg[0] + '</span>';
        }).join('') + '</div>';
      }).join('') + '</div><div class="tgrammarvis-calls">' +
      on.map(function (k, j) {
        var c = d.keys[k];
        return '<div class="tgrammarvis-call ' + c[1] + ' tgrammarvis-pop"' + D(300 + j * 450) + '><b>' + c[0] + '</b>' + c[2] + '</div>';
      }).join('') + '</div></div>' + note(d.note, 600 + on.length * 450);
  };

  /* pairs: { items: [[wrong S, right S, why]] } */
  V.pairs = function (d, w) {
    if (d.items.length > 2) fail(w, 'pairs: at most 2');
    return d.items.map(function (p, k) {
      checkS(p[0], w); checkS(p[1], w);
      return '<div class="tgrammarvis-pair"><div class="tgrammarvis-li tgrammarvis-no tgrammarvis-pop"' + D(k * 1400) + '>✗ ' + J(p[0]) + '</div>' +
        '<div class="tgrammarvis-li tgrammarvis-yes tgrammarvis-pop"' + D(k * 1400 + 700) + '>✓ ' + J(p[1]) + '</div>' +
        '<div class="tgrammarvis-why tgrammarvis-pop"' + D(k * 1400 + 1000) + '>' + p[2] + '</div></div>';
    }).join('') + note(d.note, d.items.length * 1400 + 300);
  };

  /* gap: { items: [[before, answer, after, kana with ＿＿, romaji with ___, english]], t } */
  V.gap = function (d, w) {
    var t = d.t || 'green';
    if (d.items.length > 3) fail(w, 'gap: at most 3');
    return d.items.map(function (q, k) {
      if (q.length !== 6 || q.some(function (v, j) { return typeof v !== 'string' || (!v && j !== 0 && j !== 2); })) fail(w, 'gap item');
      return '<div class="tgrammarvis-li tgrammarvis-q tgrammarvis-pop"' + D(k * 150) + '><span class="tgrammarvis-jp">' + q[0] +
        '<i class="tgrammarvis-gap ' + t + '"><span class="tgrammarvis-fill"' + D(1200 + k * 900) + '>' + q[1] + '</span></i>' + q[2] + '</span>' +
        '<span class="tgrammarvis-rd"><span class="tgrammarvis-ka">' + q[3] + '</span><span class="tgrammarvis-ro">' + q[4] + '</span></span>' +
        '<span class="tgrammarvis-en">' + q[5] + '</span></div>';
    }).join('') + note(d.note, 1200 + d.items.length * 900);
  };

  /* ---------- lesson builder ----------
     cfg: { level, key (short, unique: c1, m2 ...), id, title, pillar, file, tag, code: [lines], moral, t,
            steps: [{ at: [full note lines], say, head: S, v: view, d: data, wait, t }] } */
  var lesson = function (cfg) {
    var K = P + cfg.key, w = cfg.id;
    var at = finder(cfg.code, w);
    var ALL = [K + '-hd', K + '-mn', K + '-mo'];
    if (cfg.steps.length < 8 || cfg.steps.length > 10) fail(w, '8-10 steps');
    var steps = cfg.steps.map(function (st, k) {
      if (!V[st.v]) fail(w, 'no view ' + st.v);
      checkS(st.head, w);
      var html = V[st.v](st.d, w), last = k === cfg.steps.length - 1, head = J(st.head);
      return {
        line: at.apply(null, st.at), say: st.say, wait: st.wait || 4400,
        run: function (a) {
          a.text(K + '-hd', head);
          a.text(K + '-mn', html);
          a.rm(K + '-hd', TONES); a.add(K + '-hd', st.t || cfg.t || 'purple');
          paint(a, ALL, K + '-hd ' + K + '-mn' + (last ? ' ' + K + '-mo' : ''));
        }
      };
    });
    return {
      level: cfg.level, id: cfg.id, title: cfg.title, pillar: cfg.pillar, file: cfg.file, tag: cfg.tag,
      code: cfg.code.join('\n'),
      html: I(K + '-hd', 70, 10, '', { w: 660, cls: 'tgrammarvis-strip purple hidden' }) +
        I(K + '-mn', 20, 66, '', { w: 760, cls: 'tgrammarvis-main hidden' }) +
        I(K + '-mo', 0, 400, '<span>' + cfg.moral + '</span>', { w: 800, cls: 'moral hidden' }),
      steps: steps
    };
  };
  window.TGV = { lesson: lesson, J: J, checkS: checkS, fail: fail };

  /* ================================================================= */
  var S = [];

  /* ======================= 1. Sentence blocks ======================= */
  /* the reorder step must keep the same four chunks (only the order changes) */
  var SB_BASE = [['毎朝', '', '時', 'purple'], ['私', 'は', '主題'], ['駅', 'で', '場所'], ['コーヒー', 'を', '目的語'], ['買います', '', '動詞', 'green']];
  var SB_SWAP = [2, 0, 1, 3, 4]; /* new position -> base index */
  if (SB_SWAP.slice().sort().join() !== '0,1,2,3,4' || SB_SWAP[4] !== 4) fail('gv-sentence-blocks', 'the verb must stay last');
  S.push(lesson({
    level: 'core', key: 'c1', id: 'gv-sentence-blocks', title: '文のブロック：助詞が役割のタグになる', pillar: '助詞', file: 'sentence-blocks.md',
    tag: '日本語の文は<b>ブロック</b>の列です。名詞はそれぞれ役割を示す<b>助詞のタグ</b>を付け、<b>動詞は最後</b>に来ます。',
    moral: '位置ではなくタグを読む：役割は助詞が教えてくれる',
    code: [
      '# 日本語の文 ＝ ブロック',
      '名詞は助詞のタグを付ける：私は・パンを',
      '動詞（または です）は最後に来る',
      '',
      '# 助詞が役割を表す',
      'は ＝ 主題・が ＝ 主語・を ＝ 目的語',
      'に ＝ 目標や時間・で ＝ 動作の場所',
      '',
      '# 順番は自由、タグは固定',
      '名詞のブロックを入れ替えても意味は同じ',
      'タグを動かすと意味が変わる',
      '',
      '# わかることは言わない',
      'わかっている主題や主語はよく省略される',
      '',
      '# 文の終わり',
      '最後の か で質問になる',
      '',
      '# まとめ',
      '位置ではなくタグを読む'
    ],
    steps: [
      { at: ['# 日本語の文 ＝ ブロック', '動詞（または です）は最後に来る'], head: ['文のブロック', 'ぶんのブロック', 'bun no burokku', '文のブロック'],
        say: '英語は<b>I · eat · bread</b>（私・食べる・パン）。日本語は<b>私・パン・食べる</b>：動詞は最後まで待ちます。',
        v: 'blocks', d: { ch: [['私', '', 'I'], ['パン', '', 'パン'], ['食べます', '', '食べる']], en: '英語の順番：I eat bread・日本語の順番：私 パン 食べる',
          note: 'ブロックは三つ、そして<b>動詞が最後</b>。' } },
      { at: ['名詞は助詞のタグを付ける：私は・パンを'], head: ['助詞はタグ', 'じょしはタグ', 'joshi wa tagu', '助詞はタグ'],
        say: '次に、名詞ごとに<b>タグ</b>を付けます。は は主題、を は目的語を表します。タグがあって初めて文になります。',
        v: 'blocks', d: { ch: [['私', 'は', '主題'], ['パン', 'を', '目的語'], ['食べます', '', '動詞']], on: [0, 1], en: '私はパンを食べます。 watashi wa pan o tabemasu.',
          note: '助詞は名詞の<b>後ろ</b>に付きます。背中に貼ったラベルのようなものです。' } },
      { at: ['は ＝ 主題・が ＝ 主語・を ＝ 目的語', 'に ＝ 目標や時間・で ＝ 動作の場所'], head: ['長い文', 'ながいぶん', 'nagai bun', '長い文'],
        say: '長い文も、タグ付きのブロックを足すだけです。時間、主題、<b>場所 で</b>、目的語<b>を</b>、そして最後はやはり動詞です。',
        v: 'blocks', d: { ch: SB_BASE, en: '毎朝、私は駅でコーヒーを買います。 maiasa, watashi wa eki de kōhī o kaimasu.',
          note: '毎朝のような時間の言葉にはタグがいりません。' } },
      { at: ['# 順番は自由、タグは固定', '名詞のブロックを入れ替えても意味は同じ'], head: ['順番を変える', 'じゅんばんをかえる', 'junban o kaeru', '順番を変える'],
        say: 'ブロックを動かしてみましょう。<b>駅で</b>が前に来ます。タグは同じ役割を指したままなので、意味は変わりません。',
        v: 'blocks', d: { ch: SB_SWAP.map(function (k) { return SB_BASE[k]; }), from: SB_SWAP, on: [0], en: '駅で、毎朝、私はコーヒーを買います。 意味は同じで、駅が前に来ています。',
          note: 'ブロックを前に出すと、少し<b>強調</b>されます。動詞は動きません。' } },
      { at: ['タグを動かすと意味が変わる'], head: ['タグを動かす', 'タグをうごかす', 'tagu o ugokasu', 'タグを動かす'],
        say: '言葉はそのままで<b>タグ</b>を入れ替えると、今度は猫が犬を追いかけます。だれが何をするかを決めるのは位置ではなく助詞です。',
        v: 'blocks', d: { rows: [
          { ch: [['犬', 'が', '主語'], ['猫', 'を', '目的語'], ['追いかけた', '', '動詞']], en: '犬が猫を追いかけた。 犬が追いかけた側です。' },
          { ch: [['犬', 'を', '目的語', 'red'], ['猫', 'が', '主語', 'red'], ['追いかけた', '', '動詞']], on: [0, 1], en: '犬を猫が追いかけた。 追いかけたのは<b>猫</b>です。' }] } },
      { at: ['# わかることは言わない', 'わかっている主題や主語はよく省略される'], head: ['言わなくていい', 'いわなくていい', 'iwanakute ii', '言わなくていい'],
        say: 'だれのことかみんながわかっていれば、そのブロックはただ<b>省略</b>されます。「朝ご飯は？」「パンを食べました。」 だれも「私は」とは言いません。',
        v: 'blocks', d: { ch: [['私', 'は', '言わなくてもわかる', 'gray'], ['パン', 'を', '目的語'], ['食べました', '', '動詞']], ghost: [0], en: '（私は）パンを食べました。 「私」は言わなくてもわかります。',
          note: '<b>動詞</b>は、ほとんど省略しない唯一のブロックです。' } },
      { at: ['# 文の終わり', '最後の か で質問になる'], head: ['質問の か', 'しつもんの か', 'shitsumon no ka', '質問の か'],
        say: 'タグは文の<b>最後</b>にも付きます。動詞のあとに か を付けると、文が<b>質問</b>になります。語順は変わりません。',
        v: 'blocks', d: { rows: [
          { ch: [['パン', 'を', '目的語'], ['食べます', '', '動詞']], en: 'パンを食べます。 （平叙文）' },
          { ch: [['パン', 'を', '目的語'], ['食べます', 'か', '質問', 'amber']], on: [1], en: 'パンを食べますか。 （質問）' }] } },
      { at: ['は ＝ 主題・が ＝ 主語・を ＝ 目的語', 'に ＝ 目標や時間・で ＝ 動作の場所'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'やってみよう'], wait: 5600,
        say: 'やってみよう：それぞれの空欄にタグを選んでから、答えが落ちてくるのを見ましょう。',
        v: 'gap', d: { items: [
          ['私は毎日図書館', 'で', '勉強します。', 'わたしはまいにちとしょかん＿＿べんきょうします。', 'watashi wa mainichi toshokan ___ benkyō shimasu.', '毎日図書館で勉強します。（動作の場所）'],
          ['ミナさんは紅茶', 'を', '飲みます。', 'ミナさんはこうちゃ＿＿のみます。', 'Mina-san wa kōcha ___ nomimasu.', 'ミナさんは紅茶を飲みます。（目的語）'],
          ['明日は休みです', 'か', '。', 'あしたはやすみです＿＿。', 'ashita wa yasumi desu ___.', '明日は休みですか。（質問）']] } },
      { at: ['# まとめ', '位置ではなくタグを読む'], head: ['まとめ', 'まとめ', 'matome', 'まとめ'],
        say: 'ほとんどの文は五つのタグで成り立ちます。それぞれが何を<b>表す</b>かを覚えれば、どんな語順でも読めるようになります。',
        v: 'rows', d: { cols: ['タグ', '表すもの', '例'], ct: ['amber', 'gray', 'blue'], w: '90px 1fr 1.4fr', rows: [
          [['は', 'wa'], '主題：「〜について言えば」', ['私は学生です', '私は学生です']],
          [['が', 'ga'], '主語。新しい情報が多い', ['雨が降る', '雨が降る']],
          [['を', 'o'], '動作の目的語', ['本を読む', '本を読む']],
          [['に', 'ni'], '目標、時点', ['七時に起きる', '七時に起きる']],
          [['で', 'de'], '動作が行われる場所', ['家で寝る', '家で寝る']]] } }
    ]
  }));

  /* ======================= 2. は vs が ======================= */
  S.push(lesson({
    level: 'core', key: 'c2', id: 'gv-wa-ga', title: 'は と が：舞台とスポットライト', pillar: '助詞', file: 'wa-and-ga.md',
    tag: '<b>は</b>は舞台を作り（「Xについて言えば…」）、文の残りはその上で演じられます。<b>が</b>は一人を照らし出すスポットライトです。',
    moral: 'は は舞台を作り、が はスポットライトを当てる',
    code: [
      '# は ＝ 舞台（主題）',
      '私は学生です：私について言えば、学生です',
      'は のあとはすべて、それについてのコメント',
      '',
      '# が ＝ スポットライト（主語）',
      '「だれ／何？」に答える：田中さんが来ました',
      '疑問詞には が：だれが・何が',
      '',
      '# 一つの文に両方',
      '象は鼻が長い：象について言えば、鼻が長い',
      '',
      '# 新しい → 知っている',
      '初めて出る時は が・そのあとは は',
      '',
      '# 対比の は',
      '肉は食べますが、魚は食べません',
      '',
      '# 名詞を説明する節の中では が',
      '私が作ったケーキ ＝ 作ったのは私'
    ],
    steps: [
      { at: ['# は ＝ 舞台（主題）', '私は学生です：私について言えば、学生です', 'は のあとはすべて、それについてのコメント'], head: ['は ＝ 舞台', 'は ＝ ぶたい', 'wa = butai', 'は ＝ 舞台'],
        say: '<b>は</b>は舞台を立てます：「私について言えば」。そのあとはすべて、その主題についての<b>コメント</b>です。',
        v: 'frame', d: { frames: [{ topic: ['私は', '主題・私について言えば'], body: ['学生です。', 'がくせいです。', 'gakusei desu.', '（私は）学生です。'] }],
          note: '主題は<b>知っている</b>情報です。聞き手は「私」がだれかをもう知っています。' } },
      { at: ['# が ＝ スポットライト（主語）', '「だれ／何？」に答える：田中さんが来ました'], head: ['が ＝ スポットライト', 'が ＝ スポットライト', 'ga = supottoraito', 'が ＝ スポットライト'],
        say: '「だれが来ましたか。」答えには<b>が</b>を使います。来た可能性のある人の中から、スポットライトが田中さんを照らし出します。',
        v: 'spot', d: { ppl: [['ケン', '同僚', 'blue'], ['田中さん', '同僚', 'amber'], ['ルイ', '同僚', 'green']], pick: 1,
          q: ['だれが来ましたか。', 'だれがきましたか。', 'dare ga kimashita ka.', 'だれが来ましたか。'],
          s: ['田中さんが来ました。', 'たなかさんがきました。', 'Tanaka-san ga kimashita.', '田中さんが来ました。'],
          note: 'が ＝ <b>ほかでもなくこの人</b>。ほかの人ではありません。' } },
      { at: ['疑問詞には が：だれが・何が'], head: ['疑問詞 ＋ が', 'ぎもんし ＋ が', 'gimonshi + ga', '疑問詞 ＋ が'],
        say: '疑問詞はまったくの<b>新しい情報</b>なので、主題にはなれません：だれ<b>が</b>、何<b>が</b>。だれは とは言いません。',
        v: 'pairs', d: { items: [
          [['だれは窓を開けましたか。', 'だれはまどをあけましたか。', 'dare wa mado o akemashita ka.', 'だれを主題にしている（誤り）'], ['だれが窓を開けましたか。', 'だれがまどをあけましたか。', 'dare ga mado o akemashita ka.', 'だれが窓を開けましたか。'], 'まだだれかわからない人のために舞台は作れません。'],
          [['何は一番おいしいですか。', 'なにはいちばんおいしいですか。', 'nani wa ichiban oishii desu ka.', '何を主題にしている（誤り）'], ['何が一番おいしいですか。', 'なにがいちばんおいしいですか。', 'nani ga ichiban oishii desu ka.', '何が一番おいしいですか。'], '答えも が のままです：ラーメンが一番おいしいです。']] } },
      { at: ['# 一つの文に両方', '象は鼻が長い：象について言えば、鼻が長い'], head: ['は の中に が', 'は のなかに が', 'wa no naka ni ga', 'は の中に が'],
        say: '二つは一緒に働きます。<b>象は</b>が舞台を作り、その中で<b>鼻が</b>がスポットライトです。象について言えば、<b>鼻</b>が長い。',
        v: 'frame', d: { frames: [{ topic: ['象は', '主題・象'], body: ['鼻が長い。', 'はながながい。', 'hana ga nagai.', '鼻が長い。'], inner: '鼻が ＝ 長い の主語' }],
          note: 'とてもよくある形：<b>X は Y が［形容詞］</b>。東京は人が多い：東京には人がたくさんいる。' } },
      { at: ['# 新しい → 知っている', '初めて出る時は が・そのあとは は'], head: ['新しい → 知っている', 'あたらしい → しっている', 'atarashii → shitte iru', '新しい → 知っている'],
        say: '物語では、新しいものは<b>が</b>で登場します。一度舞台に上がると、そのあとは<b>は</b>で続きます。',
        v: 'cards', d: { arrow: 1, items: [
          { h: '初めて出る・新しい', t: 'amber', s: ['ある日、白い猫が来ました。', 'あるひ、しろいねこがきました。', 'aru hi, shiroi neko ga kimashita.', 'ある日、白い猫が来ました。'] },
          { h: 'そのあと・知っている', t: 'purple', s: ['その猫は毎日来るようになりました。', 'そのねこはまいにちくるようになりました。', 'sono neko wa mainichi kuru yō ni narimashita.', 'その猫は毎日来るようになりました。'] }],
          note: 'が で登場し、は で続ける。' } },
      { at: ['# 対比の は', '肉は食べますが、魚は食べません'], head: ['対比の は', 'たいひの は', 'taihi no wa', '対比の は'],
        say: '舞台を二つ並べると<b>対比</b>になります。肉はOK、魚はダメ。それぞれの は が自分の枠を照らします。',
        v: 'frame', d: { frames: [
          { topic: ['肉は', '肉について言えば'], body: ['食べますが、', 'たべますが、', 'tabemasu ga,', '食べますが、'], t: 'green' },
          { topic: ['魚は', '魚について言えば'], body: ['食べません。', 'たべません。', 'tabemasen.', '食べません。'], t: 'red' }],
          note: '目的語に は を一つ付けるだけでも対比を表せます：今日<b>は</b>行きません ＝ <b>今日</b>は行かない（別の日なら行くかも）。' } },
      { at: ['# 名詞を説明する節の中では が', '私が作ったケーキ ＝ 作ったのは私'], head: ['名詞を説明する', 'めいしをせつめいする', 'meishi o setsumei suru', '名詞を説明する'],
        say: '名詞を説明する節の中では、する人に は ではなく<b>が</b>を使います：私<b>が</b>作ったケーキ。',
        v: 'blocks', d: { ch: [['私', 'が', 'する人', 'amber'], ['作った', '', '作った', 'amber'], ['ケーキ', 'は', '主題'], ['おいしい', '', 'おいしい']], on: [0, 1],
          en: '私が作ったケーキはおいしい。 作ったのは私です。', note: 'オレンジのブロックが<b>ケーキ</b>を説明し、全体が主題になっています。' } },
      { at: ['「だれ／何？」に答える：田中さんが来ました', '初めて出る時は が・そのあとは は'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'やってみよう'], wait: 5600,
        say: 'やってみよう：舞台（は）かスポットライト（が）か、決めてから確かめましょう。',
        v: 'gap', d: { items: [
          ['A: だれが行きますか。B: 私', 'が', '行きます。', 'A：だれがいきますか。B：わたし＿＿いきます。', 'B: watashi ___ ikimasu.', 'だれが行きますか。——私が（行く人です）。'],
          ['大阪', 'は', '食べ物がおいしいです。', 'おおさか＿＿たべものがおいしいです。', 'Ōsaka ___ tabemono ga oishii desu.', '大阪について言えば、食べ物がおいしい。'],
          ['あ、雨', 'が', '降ってきた。', 'あ、あめ＿＿ふってきた。', 'a, ame ___ futte kita.', 'あ、雨が降ってきた。（新しく、今見たこと）']] } },
      { at: ['# は ＝ 舞台（主題）', '# が ＝ スポットライト（主語）'], head: ['まとめ', 'まとめ', 'matome', 'まとめ'],
        say: 'こう問いかけて選びましょう：話す<b>主題を設定している</b>のか、だれか・何かを<b>指し示している</b>のか。',
        v: 'rows', d: { cols: ['', 'は（舞台）', 'が（スポットライト）'], ct: ['gray', 'purple', 'amber'], w: '170px 1fr 1fr', rows: [
          ['役割', '主題を設定する', '主語を表す'],
          ['情報', '知っている、共有している', '新しい、答え'],
          ['疑問詞', ['使えない', 'だれは ✗'], ['いつも', 'だれが ✓']],
          ['名詞を説明する節の中', ['使わない', ''], ['使う', '私が作った…']],
          ['もう一つの意味', '対比', 'ほかでもなくこれ']] } }
    ]
  }));

  /* ======================= 3. Place particles on a map ======================= */
  /* street layout (x of each place): home, park, station, school */
  var MAP = [[110, '家', 'いえ'], [300, '公園', 'こうえん', 170], [500, '駅', 'えき'], [670, '学校', 'がっこう']];
  if (MAP.some(function (p, k) { return k && p[0] <= MAP[k - 1][0]; })) fail('gv-place-particles', 'places must go left to right');
  S.push(lesson({
    level: 'core', key: 'c3', id: 'gv-place-particles', title: 'に・へ・で・を：地図で見る助詞', pillar: '助詞', file: 'place-particles.md',
    tag: '動きを描けば助詞は自然に決まります：<b>に</b>は点に着く、<b>へ</b>は方向に向かう、<b>で</b>は動作の場所、<b>を</b>は通り抜ける・出る。',
    moral: '道を思い描く：点 に・方向 へ・舞台 で・通り道 を',
    code: [
      '# に ＝ 着く点',
      '駅に行く · 学校に着く',
      '# へ ＝ 向かう方向',
      '駅へ向かう（駅の方へ）',
      '# で ＝ 動作が行われる場所',
      '公園で走る · 図書館で勉強する',
      '# に ＝ ものがある場所',
      '公園に犬がいる（いる／ある には に）',
      '# を ＝ 通る道',
      '公園を散歩する · 橋を渡る',
      '# を ＝ 出る場所',
      '家を出る · 電車を降りる',
      '# から … まで ＝ 〜から〜まで',
      '家から学校まで歩く',
      '# まとめ',
      '着く に・向かう へ・動作 で・通る・出る を'
    ],
    steps: [
      { at: ['# に ＝ 着く点', '駅に行く · 学校に着く'], head: ['に ＝ 着く点', 'に ＝ つくてん', 'ni = tsuku ten', 'に ＝ 着く点'],
        say: '<b>に</b>は動きが着く<b>点</b>を表します。矢印は駅でぴたりと止まります。',
        v: 'map', d: { pl: MAP, on: [2], mode: 'to', a: MAP[0][0], b: MAP[2][0], who: 'ケン', p: 'に', s: ['ケンは駅に行きます。', 'ケンはえきにいきます。', 'Ken wa eki ni ikimasu.', 'ケンは駅に行きます。'] } },
      { at: ['# へ ＝ 向かう方向', '駅へ向かう（駅の方へ）'], head: ['へ ＝ 方向', 'へ ＝ ほうこう', 'e = hōkō', 'へ ＝ 方向'],
        say: '<b>へ</b>（読みは<b>え</b>）は<b>方向</b>を強調します。点線の矢印がその方を指します。行く なら に も へ も使えます。',
        v: 'map', d: { pl: MAP, on: [2], mode: 'dir', a: MAP[0][0], b: MAP[2][0], who: 'ケン', p: 'へ', s: ['ケンは駅へ向かいました。', 'ケンはえきへむかいました。', 'Ken wa eki e mukaimashita.', 'ケンは駅へ向かいました。'],
          note: '助詞の へ は「へ」と書いて<b>え</b>と読みます。' } },
      { at: ['# で ＝ 動作が行われる場所', '公園で走る · 図書館で勉強する'], head: ['で ＝ 動作の場所', 'で ＝ どうさのばしょ', 'de = dōsa no basho', 'で ＝ 動作の場所'],
        say: '<b>で</b>は<b>動作の周りに舞台</b>を作ります。ケンはどこへも行きません。公園<b>で</b>走っています。',
        v: 'map', d: { pl: MAP, on: [1], mode: 'at', a: MAP[1][0], b: MAP[1][0], who: 'ケン', p: 'で', act: '走る', s: ['ケンは公園で走ります。', 'ケンはこうえんではしります。', 'Ken wa kōen de hashirimasu.', 'ケンは公園で走ります。'] } },
      { at: ['# に ＝ ものがある場所', '公園に犬がいる（いる／ある には に）'], head: ['いる・ある ＋ に', 'いる・ある ＋ に', 'iru / aru + ni', '存在には に'],
        say: 'どこかに<b>いる</b>だけなら、それは動作ではなく点です：<b>いる</b>と<b>ある</b>には に を使います。犬は公園にいて、特に何もしていません。',
        v: 'map', d: { pl: MAP, on: [1], mode: 'at', still: 1, a: MAP[1][0], b: MAP[1][0], who: '犬', p: 'に', act: 'いる', s: ['公園に犬がいます。', 'こうえんにいぬがいます。', 'kōen ni inu ga imasu.', '公園に犬がいます。'],
          note: 'する → <b>で</b>（公園で遊ぶ）。いる → <b>に</b>（公園にいる）。' } },
      { at: ['# を ＝ 通る道', '公園を散歩する · 橋を渡る'], head: ['を ＝ 通る道', 'を ＝ とおるみち', 'o = tōru michi', 'を ＝ 通る道'],
        say: '移動の動詞では、<b>を</b>は<b>通り道</b>を表します。矢印は公園を通り抜けて反対側へ出ます。',
        v: 'map', d: { pl: MAP, on: [1], mode: 'thru', a: 190, b: 420, who: 'ケン', p: 'を', s: ['ケンは公園を通って駅に行きます。', 'ケンはこうえんをとおってえきにいきます。', 'Ken wa kōen o tōtte eki ni ikimasu.', 'ケンは公園を通って駅に行きます。'] } },
      { at: ['# を ＝ 出る場所', '家を出る · 電車を降りる'], head: ['を ＝ 出る場所', 'を ＝ でるばしょ', 'o = deru basho', 'を ＝ 出る場所'],
        say: '出る や 降りる では、<b>を</b>は<b>出る</b>場所を表します。矢印は家から始まります。',
        v: 'map', d: { pl: MAP, on: [0], mode: 'out', a: MAP[0][0], b: 230, who: 'ケン', p: 'を', s: ['ケンは八時に家を出ます。', 'ケンははちじにいえをでます。', 'Ken wa hachi-ji ni ie o demasu.', 'ケンは八時に家を出ます。'] } },
      { at: ['# から … まで ＝ 〜から〜まで', '家から学校まで歩く'], head: ['から … まで', 'から … まで', 'kara … made', '〜から〜まで'],
        say: '<b>から</b>がスタートの旗を立て、<b>まで</b>がゴールの旗を立てます。その間はすべて含まれます。',
        v: 'map', d: { pl: MAP, on: [0, 3], mode: 'range', a: MAP[0][0], b: MAP[3][0], fl: ['から', 'まで'], s: ['家から学校まで歩きます。', 'いえからがっこうまであるきます。', 'ie kara gakkō made arukimasu.', '家から学校まで歩きます。'],
          note: '時間にも使えます：九時から五時まで。' } },
      { at: ['# まとめ', '着く に・向かう へ・動作 で・通る・出る を'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'やってみよう'], wait: 5600,
        say: 'やってみよう：まず道を思い描いてから、助詞を選びましょう。',
        v: 'gap', d: { items: [
          ['毎朝、家', 'を', '七時に出ます。', 'まいあさ、いえ＿＿しちじにでます。', 'maiasa, ie ___ shichi-ji ni demasu.', '毎朝、七時に家を出ます。（出る場所）'],
          ['カフェ', 'で', '友だちと話しました。', 'カフェ＿＿ともだちとはなしました。', 'kafe ___ tomodachi to hanashimashita.', 'カフェで友だちと話しました。（動作の場所）'],
          ['机の上に本', 'が', 'あります。', 'つくえのうえにほん＿＿あります。', 'tsukue no ue ni hon ___ arimasu.', '机の上に本があります。（存在するもの）']] } },
      { at: ['# まとめ', '着く に・向かう へ・動作 で・通る・出る を'], head: ['まとめ', 'まとめ', 'matome', 'まとめ'],
        say: '一本の道に、四つの絵。矢印が何をするかを考えれば、助詞が決まります。',
        v: 'rows', d: { cols: ['イメージ', '助詞', '例'], ct: ['gray', 'amber', 'blue'], w: '1.2fr 90px 1.4fr', rows: [
          ['矢印が点に着く', ['に', 'ni'], ['駅に行く', '駅に行く']],
          ['矢印がある方向を指す', ['へ', 'e'], ['北へ向かう', '北へ向かう']],
          ['動作の周りの舞台', ['で', 'de'], ['公園で走る', '公園で走る']],
          ['矢印が通り抜ける', ['を', 'o'], ['橋を渡る', '橋を渡る']],
          ['矢印が中から始まる', ['を', 'o'], ['家を出る', '家を出る']]] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gv-sentence-blocks': {
      facts: [['助詞（じょし）', '助詞：名詞の後ろ（または文末）に付いて、その役割を表す小さな言葉'],
        ['SOV', '主語・目的語・動詞：日本語の基本の順番で、動詞が最後'],
        ['省略', '聞き手が推測できる言葉、たいてい「私」や主題は省略される'],
        ['時間の言葉', '毎朝、今日、来週 は助詞なしで使える。時刻には に（七時に）']],
      pitfalls: ['英語の順番で一語ずつ訳して、動詞を真ん中に置いてしまう。',
        '毎回「私は」と言う：堅苦しくてくどく聞こえる。',
        'だれが何をするかを変えるのは、言葉ではなく助詞の移動だということを忘れる。'],
      uses: ['看板やメッセージを速く読む：最後の動詞を見つけてから、タグを前へ読み戻す。',
        'ネイティブのように、「私は」なしで短い仕事のチャットを書く。'],
      interview: [{ q: '日本語の語順を変えても意味が変わらないのはなぜ？', a: '助詞がそれぞれの名詞の役割を表すからです。タグ付きのブロックを動かしても強調が変わるだけで、動詞は最後のままです。' },
        { q: '日本語の文でよく省略されるのは？', a: '文脈からわかるもの。多いのは話し手（私）や、すでに話している主題です。' }]
    },
    'gv-wa-ga': {
      facts: [['は（wa）', '主題を表す：「Xについて言えば」。知っている情報。対比も表せる'],
        ['が（ga）', '主語を表す：する人を照らし出す。新しい情報。「だれ／何？」への答え'],
        ['X は Y が …', '主題 ＋ 主語：象は鼻が長い、私は日本語が好きだ'],
        ['名詞を説明する節', '中のする人には が：母が作った料理']],
      pitfalls: ['疑問詞のあとに は を使う（だれは、何は）。',
        '「だれ？」という質問に は で答える：私は行きます は「私について言えば行きます（ほかの人は知らない）」のように聞こえる。',
        'は を主語だと思う：は が表すのは主題で、目的語や時間のこともある（今日は）。'],
      uses: ['自己紹介：私は … です（主題）。', '見たことを伝える：電車が来た！（新しい出来事、が）。',
        '対比で丁寧に断る：今日はちょっと…（今日は都合が悪い）。'],
      interview: [{ q: '「象は鼻が長い」で、それぞれの助詞は何をしている？', a: '象は は主題を設定し（象について言えば）、鼻が は 長い の主語を表します（鼻が長い）。' },
        { q: 'だれ に は ではなく が が付くのはなぜ？', a: '疑問詞はわからない、新しい情報です。は は知っている主題を必要とするので、だれ には付けられません。' }]
    },
    'gv-place-particles': {
      facts: [['に', '着く点、存在する点（いる・ある）、時刻'],
        ['へ', '方向。読みは「え」。行く時は に と入れ替えられることが多い'],
        ['で', '動作の場所。手段も表す：バスで'],
        ['を', '移動の動詞の通り道（渡る、通る、歩く）、または出る場所（出る、降りる）'],
        ['から・まで', '始まりと終わり。場所にも時間にも']],
      pitfalls: ['「公園でいる」と言う：存在は に（公園にいる）。',
        '単に家を出る意味で「家から出る」と言う：普通は「家を出る」。',
        '助詞の へ を え と書く。'],
      uses: ['道案内：この道をまっすぐ行って、二つ目の角を右に曲がってください。',
        '駅の表示やアナウンスを読む：次の駅で降ります、三番線に到着します。'],
      interview: [{ q: '公園に と 公園で の違いは？', a: 'に はものがある場所や着く場所（公園にいる）、で は動作の場所（公園で遊ぶ）を表します。' },
        { q: '橋を渡る で を を使うのはなぜ？', a: '移動の動詞では、を は通り抜ける道を表すからです。橋の上を越えて渡ります。' }]
    }
  });
})();
