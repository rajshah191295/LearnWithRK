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
    var nowL = d.nowLabel || 'now';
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
      '<div class="card gray tgrammarvis-ca tgrammarvis-pop"><div class="tgrammarvis-h">A · ' + (d.ah || 'condition') + '</div><b>' + d.a[0] + '</b><small>' + d.a[1] + '</small></div>' +
      '<svg class="tgrammarvis-csvg tgrammarvis-pop" style="--d:400ms" viewBox="0 0 520 140" aria-hidden="true">' + link + '</svg>' +
      '<div class="tgrammarvis-cmid">' + extra + '</div>' +
      '<div class="tgrammarvis-cp ' + t + ' tgrammarvis-pop"' + D(500) + '><b>' + d.p + '</b>' + (d.lab ? '<small>' + d.lab + '</small>' : '') + '</div>' +
      '<div class="card ' + t + ' tgrammarvis-cbx tgrammarvis-pop"' + D(1000) + '><div class="tgrammarvis-h">B · ' + (d.bh || 'result') + '</div><b>' + d.b[0] + '</b><small>' + d.b[1] + '</small></div>' +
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
      zone = '<div class="tgrammarvis-zone tgrammarvis-pop" style="left:' + lo + 'px;width:' + (hi - lo) + 'px"><span>' + (d.zl || 'my side') + '</span></div>';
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
  var SB_BASE = [['毎朝', '', 'time', 'purple'], ['私', 'は', 'topic'], ['駅', 'で', 'place'], ['コーヒー', 'を', 'object'], ['買います', '', 'verb', 'green']];
  var SB_SWAP = [2, 0, 1, 3, 4]; /* new position -> base index */
  if (SB_SWAP.slice().sort().join() !== '0,1,2,3,4' || SB_SWAP[4] !== 4) fail('gv-sentence-blocks', 'the verb must stay last');
  S.push(lesson({
    level: 'core', key: 'c1', id: 'gv-sentence-blocks', title: 'Sentence Blocks: Particles Tag the Role', pillar: 'Particles', file: 'sentence-blocks.md',
    tag: 'A Japanese sentence is a row of <b>blocks</b>: each noun wears a <b>particle tag</b> that says its role, and the <b>verb comes last</b>.',
    moral: 'Read the tag, not the position: the particle tells you the role',
    code: [
      '# A Japanese sentence = blocks',
      'Each noun wears a particle tag: 私は · パンを',
      'The verb (or です) comes last',
      '',
      '# Particles mark the role',
      'は = topic · が = subject · を = object',
      'に = target or time · で = place of an action',
      '',
      '# Order is flexible, tags are not',
      'Swap two noun blocks: the meaning stays',
      'Move a tag: the meaning changes',
      '',
      '# Drop what is clear',
      'A known topic or subject is often left out',
      '',
      '# Ends of sentences',
      'か at the end makes a question',
      '',
      '# Takeaway',
      'Read the tag, not the position'
    ],
    steps: [
      { at: ['# A Japanese sentence = blocks', 'The verb (or です) comes last'], head: ['文のブロック', 'ぶんのブロック', 'bun no burokku', 'sentence blocks'],
        say: 'English says <b>I · eat · bread</b>. Japanese says <b>I · bread · eat</b>: the verb waits until the end.',
        v: 'blocks', d: { ch: [['私', '', 'I'], ['パン', '', 'bread'], ['食べます', '', 'eat']], en: 'English order: I eat bread · Japanese order: I bread eat',
          note: 'Three blocks, and the <b>verb is last</b>.' } },
      { at: ['Each noun wears a particle tag: 私は · パンを'], head: ['助詞はタグ', 'じょしはタグ', 'joshi wa tagu', 'particles are tags'],
        say: 'Now each noun gets a <b>tag</b>: は marks the topic, を marks the object. The tags are what make it a sentence.',
        v: 'blocks', d: { ch: [['私', 'は', 'topic'], ['パン', 'を', 'object'], ['食べます', '', 'verb']], on: [0, 1], en: '私はパンを食べます。 watashi wa pan o tabemasu. I eat bread.',
          note: 'A particle sits <b>after</b> its noun, like a label stuck on the back.' } },
      { at: ['は = topic · が = subject · を = object', 'に = target or time · で = place of an action'], head: ['長い文', 'ながいぶん', 'nagai bun', 'a longer sentence'],
        say: 'Longer sentences just add more tagged blocks: time, topic, <b>place で</b>, object <b>を</b>, and the verb still closes the row.',
        v: 'blocks', d: { ch: SB_BASE, en: '毎朝、私は駅でコーヒーを買います。 Every morning I buy coffee at the station.',
          note: 'Time words like 毎朝 (every morning) need no tag.' } },
      { at: ['# Order is flexible, tags are not', 'Swap two noun blocks: the meaning stays'], head: ['順番を変える', 'じゅんばんをかえる', 'junban o kaeru', 'changing the order'],
        say: 'Slide the blocks around: <b>駅で</b> moves to the front. Every tag still points to the same role, so the meaning stays.',
        v: 'blocks', d: { ch: SB_SWAP.map(function (k) { return SB_BASE[k]; }), from: SB_SWAP, on: [0], en: '駅で、毎朝、私はコーヒーを買います。 Same meaning, with the station in front.',
          note: 'Putting a block first gives it a little <b>emphasis</b>. The verb never moves.' } },
      { at: ['Move a tag: the meaning changes'], head: ['タグを動かす', 'タグをうごかす', 'tagu o ugokasu', 'moving a tag'],
        say: 'Keep the words, swap the <b>tags</b>: now the cat chases the dog. The particle, not the position, decides who does what.',
        v: 'blocks', d: { rows: [
          { ch: [['犬', 'が', 'subject'], ['猫', 'を', 'object'], ['追いかけた', '', 'verb']], en: '犬が猫を追いかけた。 The dog chased the cat.' },
          { ch: [['犬', 'を', 'object', 'red'], ['猫', 'が', 'subject', 'red'], ['追いかけた', '', 'verb']], on: [0, 1], en: '犬を猫が追いかけた。 The <b>cat</b> chased the dog.' }] } },
      { at: ['# Drop what is clear', 'A known topic or subject is often left out'], head: ['言わなくていい', 'いわなくていい', 'iwanakute ii', 'no need to say it'],
        say: 'If everyone knows who you mean, the block is simply <b>left out</b>. 「朝ご飯は？」「パンを食べました。」 Nobody says 私は.',
        v: 'blocks', d: { ch: [['私', 'は', 'understood', 'gray'], ['パン', 'を', 'object'], ['食べました', '', 'verb']], ghost: [0], en: '（私は）パンを食べました。 I had bread. (the “I” is understood)',
          note: 'The <b>verb</b> is the one block you almost never drop.' } },
      { at: ['# Ends of sentences', 'か at the end makes a question'], head: ['質問の か', 'しつもんの か', 'shitsumon no ka', 'the question か'],
        say: 'Tags also hang on the <b>end</b> of the sentence. Add か after the verb and the statement becomes a <b>question</b>; no word order change.',
        v: 'blocks', d: { rows: [
          { ch: [['パン', 'を', 'object'], ['食べます', '', 'verb']], en: 'パンを食べます。 I eat bread.' },
          { ch: [['パン', 'を', 'object'], ['食べます', 'か', 'question', 'amber']], on: [1], en: 'パンを食べますか。 Do you eat bread?' }] } },
      { at: ['は = topic · が = subject · を = object', 'に = target or time · で = place of an action'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Your turn: choose the tag for each gap, then watch the answer drop in.',
        v: 'gap', d: { items: [
          ['私は毎日図書館', 'で', '勉強します。', 'わたしはまいにちとしょかん＿＿べんきょうします。', 'watashi wa mainichi toshokan ___ benkyō shimasu.', 'I study at the library every day. (place of an action)'],
          ['ミナさんは紅茶', 'を', '飲みます。', 'ミナさんはこうちゃ＿＿のみます。', 'Mina-san wa kōcha ___ nomimasu.', 'Mina drinks tea. (object)'],
          ['明日は休みです', 'か', '。', 'あしたはやすみです＿＿。', 'ashita wa yasumi desu ___.', 'Is tomorrow a day off? (question)']] } },
      { at: ['# Takeaway', 'Read the tag, not the position'], head: ['まとめ', 'まとめ', 'matome', 'summary'],
        say: 'Five tags carry most sentences. Learn what each one <b>marks</b>, and any word order becomes readable.',
        v: 'rows', d: { cols: ['tag', 'marks', 'example'], ct: ['amber', 'gray', 'blue'], w: '90px 1fr 1.4fr', rows: [
          [['は', 'wa'], 'the topic: “as for …”', ['私は学生です', 'I am a student']],
          [['が', 'ga'], 'the subject, often new information', ['雨が降る', 'rain falls']],
          [['を', 'o'], 'the object of the action', ['本を読む', 'read a book']],
          [['に', 'ni'], 'a target, a point in time', ['七時に起きる', 'get up at seven']],
          [['で', 'de'], 'where an action happens', ['家で寝る', 'sleep at home']]] } }
    ]
  }));

  /* ======================= 2. は vs が ======================= */
  S.push(lesson({
    level: 'core', key: 'c2', id: 'gv-wa-ga', title: 'は and が: Stage and Spotlight', pillar: 'Particles', file: 'wa-and-ga.md',
    tag: '<b>は</b> builds a stage (“as for X …”) and the rest of the sentence plays on it; <b>が</b> is a spotlight that picks out one doer.',
    moral: 'は sets the stage, が points the spotlight',
    code: [
      '# は = the stage (topic)',
      '私は学生です: as for me, (I am) a student',
      'Everything after は is a comment on it',
      '',
      '# が = the spotlight (subject)',
      'Answers “who / what?”: 田中さんが来ました',
      'Question words take が: だれが · 何が',
      '',
      '# Both in one sentence',
      '象は鼻が長い: as for elephants, the nose is long',
      '',
      '# New → known',
      'First mention: が · after that: は',
      '',
      '# Contrast は',
      '肉は食べますが、魚は食べません',
      '',
      '# Inside a describing clause: が',
      '私が作ったケーキ = the cake I made'
    ],
    steps: [
      { at: ['# は = the stage (topic)', '私は学生です: as for me, (I am) a student', 'Everything after は is a comment on it'], head: ['は ＝ 舞台', 'は ＝ ぶたい', 'wa = butai', 'は = the stage'],
        say: '<b>は</b> puts up a stage: “as for me”. Everything after it is a <b>comment</b> about that topic.',
        v: 'frame', d: { frames: [{ topic: ['私は', 'topic · as for me'], body: ['学生です。', 'がくせいです。', 'gakusei desu.', '(I) am a student.'] }],
          note: 'The topic is <b>known</b> ground: the listener already knows who “I” is.' } },
      { at: ['# が = the spotlight (subject)', 'Answers “who / what?”: 田中さんが来ました'], head: ['が ＝ スポットライト', 'が ＝ スポットライト', 'ga = supottoraito', 'が = the spotlight'],
        say: '“Who came?” The answer uses <b>が</b>: a spotlight picks Ms Tanaka out of everyone who could have come.',
        v: 'spot', d: { ppl: [['Ken', 'colleague', 'blue'], ['Ms Tanaka', 'colleague', 'amber'], ['Rui', 'colleague', 'green']], pick: 1,
          q: ['だれが来ましたか。', 'だれがきましたか。', 'dare ga kimashita ka.', 'Who came?'],
          s: ['田中さんが来ました。', 'たなかさんがきました。', 'Tanaka-san ga kimashita.', 'Ms Tanaka came.'],
          note: 'が = <b>this one</b>, not the others.' } },
      { at: ['Question words take が: だれが · 何が'], head: ['疑問詞 ＋ が', 'ぎもんし ＋ が', 'gimonshi + ga', 'question word + が'],
        say: 'A question word is pure <b>new information</b>, so it can never be the topic: だれ<b>が</b>, 何<b>が</b>, never だれは.',
        v: 'pairs', d: { items: [
          [['だれは窓を開けましたか。', 'だれはまどをあけましたか。', 'dare wa mado o akemashita ka.', 'who-as-topic …? (wrong)'], ['だれが窓を開けましたか。', 'だれがまどをあけましたか。', 'dare ga mado o akemashita ka.', 'Who opened the window?'], 'You cannot set up a stage for someone you do not know yet.'],
          [['何は一番おいしいですか。', 'なにはいちばんおいしいですか。', 'nani wa ichiban oishii desu ka.', 'what-as-topic …? (wrong)'], ['何が一番おいしいですか。', 'なにがいちばんおいしいですか。', 'nani ga ichiban oishii desu ka.', 'What is the most delicious?'], 'The answer keeps が too: ラーメンが一番おいしいです。']] } },
      { at: ['# Both in one sentence', '象は鼻が長い: as for elephants, the nose is long'], head: ['は の中に が', 'は のなかに が', 'wa no naka ni ga', 'が inside は'],
        say: 'The two work together: <b>象は</b> builds the stage, and inside it <b>鼻が</b> is the spotlight. As for elephants, the <b>nose</b> is long.',
        v: 'frame', d: { frames: [{ topic: ['象は', 'topic · elephants'], body: ['鼻が長い。', 'はながながい。', 'hana ga nagai.', 'the nose is long.'], inner: '鼻が = the subject of 長い' }],
          note: 'Very common shape: <b>X は Y が [adjective]</b>. 東京は人が多い: Tokyo has a lot of people.' } },
      { at: ['# New → known', 'First mention: が · after that: は'], head: ['新しい → 知っている', 'あたらしい → しっている', 'atarashii → shitte iru', 'new → known'],
        say: 'In a story, something new enters with <b>が</b>. Once it is on stage, it continues with <b>は</b>.',
        v: 'cards', d: { arrow: 1, items: [
          { h: 'first mention · new', t: 'amber', s: ['ある日、白い猫が来ました。', 'あるひ、しろいねこがきました。', 'aru hi, shiroi neko ga kimashita.', 'One day, a white cat came.'] },
          { h: 'after that · known', t: 'purple', s: ['その猫は毎日来るようになりました。', 'そのねこはまいにちくるようになりました。', 'sono neko wa mainichi kuru yō ni narimashita.', 'That cat started coming every day.'] }],
          note: 'が introduces, は continues.' } },
      { at: ['# Contrast は', '肉は食べますが、魚は食べません'], head: ['対比の は', 'たいひの は', 'taihi no wa', 'contrast は'],
        say: 'Two stages side by side make a <b>contrast</b>: meat, yes; fish, no. Each は lights its own frame.',
        v: 'frame', d: { frames: [
          { topic: ['肉は', 'as for meat'], body: ['食べますが、', 'たべますが、', 'tabemasu ga,', '(I) eat it, but'], t: 'green' },
          { topic: ['魚は', 'as for fish'], body: ['食べません。', 'たべません。', 'tabemasen.', '(I) do not eat it.'], t: 'red' }],
          note: 'A single は on an object can hint at contrast too: 今日<b>は</b>行きません = not <b>today</b> (maybe another day).' } },
      { at: ['# Inside a describing clause: が', '私が作ったケーキ = the cake I made'], head: ['名詞を説明する', 'めいしをせつめいする', 'meishi o setsumei suru', 'describing a noun'],
        say: 'Inside a clause that describes a noun, the doer takes <b>が</b>, not は: 私<b>が</b>作ったケーキ, the cake I made.',
        v: 'blocks', d: { ch: [['私', 'が', 'doer', 'amber'], ['作った', '', 'made', 'amber'], ['ケーキ', 'は', 'topic'], ['おいしい', '', 'delicious']], on: [0, 1],
          en: '私が作ったケーキはおいしい。 The cake I made is delicious.', note: 'The amber blocks describe <b>ケーキ</b>; the whole group is the topic.' } },
      { at: ['Answers “who / what?”: 田中さんが来ました', 'First mention: が · after that: は'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Your turn: stage (は) or spotlight (が)? Decide, then check.',
        v: 'gap', d: { items: [
          ['A: だれが行きますか。B: 私', 'が', '行きます。', 'A：だれがいきますか。B：わたし＿＿いきます。', 'B: watashi ___ ikimasu.', 'Who is going? — I am (the one going).'],
          ['大阪', 'は', '食べ物がおいしいです。', 'おおさか＿＿たべものがおいしいです。', 'Ōsaka ___ tabemono ga oishii desu.', 'As for Osaka, the food is good.'],
          ['あ、雨', 'が', '降ってきた。', 'あ、あめ＿＿ふってきた。', 'a, ame ___ futte kita.', 'Oh, it has started to rain. (new, just seen)']] } },
      { at: ['# は = the stage (topic)', '# が = the spotlight (subject)'], head: ['まとめ', 'まとめ', 'matome', 'summary'],
        say: 'Choose by asking: am I <b>setting a topic</b> to talk about, or <b>pointing out</b> who or what?',
        v: 'rows', d: { cols: ['', 'は (stage)', 'が (spotlight)'], ct: ['gray', 'purple', 'amber'], w: '170px 1fr 1fr', rows: [
          ['job', 'sets the topic', 'marks the subject'],
          ['information', 'known, shared', 'new, the answer'],
          ['question words', ['never', 'だれは ✗'], ['always', 'だれが ✓']],
          ['in a describing clause', ['no', ''], ['yes', '私が作った…']],
          ['extra meaning', 'contrast', 'exactly this one']] } }
    ]
  }));

  /* ======================= 3. Place particles on a map ======================= */
  /* street layout (x of each place): home, park, station, school */
  var MAP = [[110, '家', 'home'], [300, '公園', 'park', 170], [500, '駅', 'station'], [670, '学校', 'school']];
  if (MAP.some(function (p, k) { return k && p[0] <= MAP[k - 1][0]; })) fail('gv-place-particles', 'places must go left to right');
  S.push(lesson({
    level: 'core', key: 'c3', id: 'gv-place-particles', title: 'に, へ, で, を: Particles on a Map', pillar: 'Particles', file: 'place-particles.md',
    tag: 'Draw the movement and the particle picks itself: <b>に</b> lands on a point, <b>へ</b> heads somewhere, <b>で</b> is where it happens, <b>を</b> goes through or out.',
    moral: 'Picture the path: point に, direction へ, stage で, route を',
    code: [
      '# に = the point you arrive at',
      '駅に行く · 学校に着く',
      '# へ = the direction you head in',
      '駅へ向かう (towards the station)',
      '# で = the place where an action happens',
      '公園で走る · 図書館で勉強する',
      '# に = where something exists',
      '公園に犬がいる (いる / ある take に)',
      '# を = a route you pass through',
      '公園を散歩する · 橋を渡る',
      '# を = the place you leave',
      '家を出る · 電車を降りる',
      '# から … まで = from … to',
      '家から学校まで歩く',
      '# Summary',
      'Arrive に · head へ · act で · pass or leave を'
    ],
    steps: [
      { at: ['# に = the point you arrive at', '駅に行く · 学校に着く'], head: ['に ＝ 着く点', 'に ＝ つくてん', 'ni = tsuku ten', 'に = the arrival point'],
        say: '<b>に</b> marks the <b>point</b> the movement lands on. The arrow ends right at the station.',
        v: 'map', d: { pl: MAP, on: [2], mode: 'to', a: MAP[0][0], b: MAP[2][0], who: 'ケン', p: 'に', s: ['ケンは駅に行きます。', 'ケンはえきにいきます。', 'Ken wa eki ni ikimasu.', 'Ken goes to the station.'] } },
      { at: ['# へ = the direction you head in', '駅へ向かう (towards the station)'], head: ['へ ＝ 方向', 'へ ＝ ほうこう', 'e = hōkō', 'へ = the direction'],
        say: '<b>へ</b> (read <b>e</b>) stresses the <b>direction</b>: the dashed arrow points that way. With 行く, に and へ both work.',
        v: 'map', d: { pl: MAP, on: [2], mode: 'dir', a: MAP[0][0], b: MAP[2][0], who: 'ケン', p: 'へ', s: ['ケンは駅へ向かいました。', 'ケンはえきへむかいました。', 'Ken wa eki e mukaimashita.', 'Ken headed towards the station.'],
          note: 'The particle へ is written へ but said <b>e</b>.' } },
      { at: ['# で = the place where an action happens', '公園で走る · 図書館で勉強する'], head: ['で ＝ 動作の場所', 'で ＝ どうさのばしょ', 'de = dōsa no basho', 'で = where the action is'],
        say: '<b>で</b> draws a <b>stage around the action</b>. Ken is not going anywhere: he is running <b>in</b> the park.',
        v: 'map', d: { pl: MAP, on: [1], mode: 'at', a: MAP[1][0], b: MAP[1][0], who: 'ケン', p: 'で', act: '走る · run', s: ['ケンは公園で走ります。', 'ケンはこうえんではしります。', 'Ken wa kōen de hashirimasu.', 'Ken runs in the park.'] } },
      { at: ['# に = where something exists', '公園に犬がいる (いる / ある take に)'], head: ['いる・ある ＋ に', 'いる・ある ＋ に', 'iru / aru + ni', 'existence takes に'],
        say: 'Just <b>being</b> somewhere is a point, not an action: <b>いる</b> and <b>ある</b> take に. The dog is in the park, doing nothing special.',
        v: 'map', d: { pl: MAP, on: [1], mode: 'at', still: 1, a: MAP[1][0], b: MAP[1][0], who: '犬', p: 'に', act: 'いる · is there', s: ['公園に犬がいます。', 'こうえんにいぬがいます。', 'kōen ni inu ga imasu.', 'There is a dog in the park.'],
          note: 'Doing → <b>で</b> (公園で遊ぶ). Being → <b>に</b> (公園にいる).' } },
      { at: ['# を = a route you pass through', '公園を散歩する · 橋を渡る'], head: ['を ＝ 通る道', 'を ＝ とおるみち', 'o = tōru michi', 'を = the route'],
        say: 'With movement verbs, <b>を</b> marks the <b>route</b>: the arrow passes through the park and out the other side.',
        v: 'map', d: { pl: MAP, on: [1], mode: 'thru', a: 190, b: 420, who: 'ケン', p: 'を', s: ['ケンは公園を通って駅に行きます。', 'ケンはこうえんをとおってえきにいきます。', 'Ken wa kōen o tōtte eki ni ikimasu.', 'Ken goes through the park to the station.'] } },
      { at: ['# を = the place you leave', '家を出る · 電車を降りる'], head: ['を ＝ 出る場所', 'を ＝ でるばしょ', 'o = deru basho', 'を = the place you leave'],
        say: 'With 出る (leave) and 降りる (get off), <b>を</b> marks the place you <b>leave</b>: the arrow starts at home.',
        v: 'map', d: { pl: MAP, on: [0], mode: 'out', a: MAP[0][0], b: 230, who: 'ケン', p: 'を', s: ['ケンは八時に家を出ます。', 'ケンははちじにいえをでます。', 'Ken wa hachi-ji ni ie o demasu.', 'Ken leaves home at eight.'] } },
      { at: ['# から … まで = from … to', '家から学校まで歩く'], head: ['から … まで', 'から … まで', 'kara … made', 'from … to'],
        say: '<b>から</b> plants the start flag and <b>まで</b> the end flag. The whole stretch in between is covered.',
        v: 'map', d: { pl: MAP, on: [0, 3], mode: 'range', a: MAP[0][0], b: MAP[3][0], fl: ['から', 'まで'], s: ['家から学校まで歩きます。', 'いえからがっこうまであるきます。', 'ie kara gakkō made arukimasu.', 'I walk from home to school.'],
          note: 'They work for time too: 九時から五時まで, from nine to five.' } },
      { at: ['# Summary', 'Arrive に · head へ · act で · pass or leave を'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Your turn: picture the path first, then pick the particle.',
        v: 'gap', d: { items: [
          ['毎朝、家', 'を', '七時に出ます。', 'まいあさ、いえ＿＿しちじにでます。', 'maiasa, ie ___ shichi-ji ni demasu.', 'Every morning I leave home at seven. (the place you leave)'],
          ['カフェ', 'で', '友だちと話しました。', 'カフェ＿＿ともだちとはなしました。', 'kafe ___ tomodachi to hanashimashita.', 'I talked with a friend at a café. (where it happens)'],
          ['机の上に本', 'が', 'あります。', 'つくえのうえにほん＿＿あります。', 'tsukue no ue ni hon ___ arimasu.', 'There is a book on the desk. (the thing that exists)']] } },
      { at: ['# Summary', 'Arrive に · head へ · act で · pass or leave を'], head: ['まとめ', 'まとめ', 'matome', 'summary'],
        say: 'One street, four pictures. Ask what the arrow does, and the particle follows.',
        v: 'rows', d: { cols: ['picture', 'particle', 'example'], ct: ['gray', 'amber', 'blue'], w: '1.2fr 90px 1.4fr', rows: [
          ['arrow lands on a point', ['に', 'ni'], ['駅に行く', 'go to the station']],
          ['arrow points a way', ['へ', 'e'], ['北へ向かう', 'head north']],
          ['a stage around the action', ['で', 'de'], ['公園で走る', 'run in the park']],
          ['the arrow passes through', ['を', 'o'], ['橋を渡る', 'cross the bridge']],
          ['the arrow starts inside', ['を', 'o'], ['家を出る', 'leave home']]] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gv-sentence-blocks': {
      facts: [['助詞 (joshi)', 'Particle: a small word after a noun (or at the end) that marks its role'],
        ['SOV', 'Subject, object, verb: the usual Japanese order, with the verb last'],
        ['Dropping (省略)', 'Words the listener can guess, usually 私 or the topic, are left out'],
        ['Time words', '毎朝, 今日, 来週 work without a particle; clock times take に (七時に)']],
      pitfalls: ['Translating word by word in English order and putting the verb in the middle.',
        'Saying 私は in every sentence: it sounds stiff and repetitive.',
        'Forgetting that moving a particle, not a word, changes who does what.'],
      uses: ['Reading signs and messages fast: find the verb at the end, then read the tags back to the start.',
        'Writing short work chat messages without 私は, as native speakers do.'],
      interview: [{ q: 'Why can Japanese word order change without changing the meaning?', a: 'Because particles mark the role of each noun. Moving a tagged block only shifts emphasis; the verb stays last.' },
        { q: 'What is usually left out in a Japanese sentence?', a: 'Anything clear from context, most often the speaker (私) or the topic already being discussed.' }]
    },
    'gv-wa-ga': {
      facts: [['は (wa)', 'Topic marker: “as for X”; known information; can show contrast'],
        ['が (ga)', 'Subject marker: picks out the doer; new information; the answer to “who / what?”'],
        ['X は Y が …', 'Topic plus subject: 象は鼻が長い, 私は日本語が好きだ'],
        ['Describing clauses', 'The doer inside takes が: 母が作った料理']],
      pitfalls: ['Using は after question words (だれは, 何は).',
        'Answering a “who?” question with は: 私は行きます sounds like “as for me, I’ll go (others, maybe not)”.',
        'Thinking は is the subject: it marks the topic, which may be an object or a time (今日は).'],
      uses: ['Self-introductions: 私は … です (topic).', 'Reporting what you see: 電車が来た！ (new event, が).',
        'Politely declining with contrast: 今日はちょっと… (today, not great).'],
      interview: [{ q: 'In 象は鼻が長い, what does each particle do?', a: '象は sets the topic (as for elephants); 鼻が marks the subject of 長い (the nose is long).' },
        { q: 'Why does だれ take が and not は?', a: 'A question word is unknown, new information; は needs a known topic, so it cannot attach to だれ.' }]
    },
    'gv-place-particles': {
      facts: [['に', 'Arrival point, existence point (いる・ある), clock time'],
        ['へ', 'Direction; read “e”; often swappable with に for going'],
        ['で', 'Place of an action; also the means: バスで (by bus)'],
        ['を', 'Route with movement verbs (渡る, 通る, 歩く) or the place left (出る, 降りる)'],
        ['から・まで', 'Start and end, for places and times']],
      pitfalls: ['Saying 公園でいる: existence takes に (公園にいる).',
        'Saying 家から出る when you mean simply leaving home: 家を出る is the usual form.',
        'Writing the particle へ as え.'],
      uses: ['Giving directions: この道をまっすぐ行って、二つ目の角を右に曲がってください.',
        'Reading station signs and announcements: 次の駅で降ります, 三番線に到着します.'],
      interview: [{ q: 'What is the difference between 公園に and 公園で?', a: 'に marks where something exists or arrives (公園にいる); で marks where an action happens (公園で遊ぶ).' },
        { q: 'Why does 橋を渡る use を?', a: 'With movement verbs, を marks the route passed through: you cross over the bridge.' }]
    }
  });
})();
