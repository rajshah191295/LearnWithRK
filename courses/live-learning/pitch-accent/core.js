/* Japanese Pronunciation & Pitch Accent track: the shared stage engine (window.TPA, used by every level
 * file) + the Foundations lessons (level 'core'): mora, special morae, high and low pitch.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step finds its note lines by their
 * full text (the `at` list), so the Japanese copy translates both the same way, and throws if one is missing.
 * Every step paints its full end state: the title strip and the main view are rebuilt from fixed data and
 * everything else is hidden, so a deep link or a jump lands on the same picture as playback.
 * Pitch data: Tokyo-based standard Japanese, accent written as a number (0 = flat, n = the pitch falls
 * after mora n), as in common accent dictionaries. Mora counts and H/L patterns are computed from the
 * kana and checked in code. Every example sentence is original; people and companies are fictional.
 * CSS: core.css (every class and id starts with tpitchaccen-). */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var P = 'tpitchaccen-';

  /* ---------- data checks ---------- */
  var fail = function (where, what) { throw new Error('pitch-accent ' + where + ': ' + what); };
  var SMALL = 'ゃゅょぁぃぅぇぉャュョァィゥェォ';
  /* split kana into morae: small ゃ ゅ ょ (and small vowels) join the kana before; っ ん ー are morae */
  var morae = function (k) {
    var out = [];
    for (var i = 0; i < k.length; i++) {
      var ch = k.charAt(i);
      if (SMALL.indexOf(ch) >= 0 && out.length) out[out.length - 1] += ch; else out.push(ch);
    }
    return out;
  };
  /* romaji is written one mora per part, joined by '-'; it must match the kana */
  var parts = function (k, ro, w) {
    var m = morae(k), r = ro.split('-');
    if (m.length !== r.length) fail(w, 'mora count of ' + k + ' (' + m.length + ') vs ' + ro + ' (' + r.length + ')');
    return r;
  };
  /* H / L pattern of an n-mora word with accent a (0 flat, 1 head-high, n tail-high); p = level of a following particle */
  var hl = function (n, a, w) {
    if (!(a >= 0 && a <= n)) fail(w || 'hl', 'accent ' + a + ' out of range for ' + n + ' morae');
    var out = [];
    for (var i = 1; i <= n; i++) {
      if (a === 0) out.push(i === 1 ? 'L' : 'H');
      else if (a === 1) out.push(i === 1 ? 'H' : 'L');
      else out.push(i === 1 ? 'L' : i <= a ? 'H' : 'L');
    }
    return { word: out, p: a === 0 ? 'H' : 'L' };
  };
  /* kind of mora: long vowel, small tsu, moraic n, or plain */
  var VOW = { a: 'a', i: 'i', u: 'u', e: 'e', o: 'o' };
  var kind = function (m, r, prevR) {
    if (m === 'っ' || m === 'ッ') return 'q';
    if (m === 'ん' || m === 'ン') return 'n';
    if (m === 'ー') return 'lv';
    if (prevR && VOW[r] && r.length === 1) {
      var pv = prevR.slice(-1);
      if (pv === r || (pv === 'o' && r === 'u') || (pv === 'e' && r === 'i')) return 'lv';
    }
    return '';
  };
  var KIND = { lv: 'long', q: 'small っ', n: 'ん' };
  var NAME = ['heiban · flat', 'atamadaka · head-high', 'nakadaka · falls inside', 'odaka · falls after'];
  var pname = function (n, a) { return a === 0 ? NAME[0] : a === 1 ? NAME[1] : a === n ? NAME[3] : NAME[2]; };

  var checkS = function (s, where) {
    if (!Array.isArray(s) || s.length < 2 || s.length > 4) fail(where, 'bad sentence ' + JSON.stringify(s));
    s.forEach(function (v, k) { if (typeof v !== 'string' || (!v && k !== 1)) fail(where, 'bad sentence ' + JSON.stringify(s)); });
    return s;
  };
  /* s = [japanese, kana, romaji, english] */
  var J = function (s) {
    var ka = s[1] && s[1] !== s[0] ? '<span class="' + P + 'ka">' + s[1] + '</span>' : '';
    var ro = s[2] ? '<span class="' + P + 'ro">' + s[2] + '</span>' : '';
    return '<span class="' + P + 'jp">' + s[0] + '</span>' + (ka || ro ? '<span class="' + P + 'rd">' + ka + ro + '</span>' : '') +
      (s[3] ? '<span class="' + P + 'en">' + s[3] + '</span>' : '');
  };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) fail(name, 'note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out;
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
  var note = function (n, ms) { return n ? '<div class="' + P + 'note ' + P + 'pop"' + D(ms || 900) + '>' + n + '</div>' : ''; };
  var cell = function (c) { return Array.isArray(c) ? '<b>' + c[0] + '</b>' + (c[1] ? '<small>' + c[1] + '</small>' : '') : '<b>' + c + '</b>'; };

  /* a small pitch contour (for cards): n morae, accent a, with a particle dot */
  var mini = function (n, a) {
    var p = hl(n, a), cw = 30, h = 44, pts = [];
    var lv = p.word.concat([p.p]);
    var out = '<svg class="' + P + 'mini" viewBox="0 0 ' + (lv.length * cw) + ' ' + h + '" width="' + (lv.length * cw) + '" height="' + h + '" aria-hidden="true">';
    lv.forEach(function (v, i) { pts.push((i * cw + cw / 2) + ',' + (v === 'H' ? 9 : 35)); });
    out += '<polyline class="' + P + 'mln" points="' + pts.join(' ') + '"/>';
    lv.forEach(function (v, i) {
      out += '<circle class="' + P + 'mdot' + (i === lv.length - 1 ? ' ' + P + 'mpt' : '') + '" cx="' + (i * cw + cw / 2) + '" cy="' + (v === 'H' ? 9 : 35) + '" r="6"/>';
    });
    return out + '</svg>';
  };

  /* ---------- views: each returns the HTML of the main area for one step ---------- */
  var V = {};
  /* cards: { items: [{ h, t, big, s, n }], on, cols, note } */
  V.cards = function (d, w) {
    if (!d.items || !d.items.length || d.items.length > 4) fail(w, 'cards: 1-4 items');
    return '<div class="' + P + 'cards" style="--n:' + (d.cols || d.items.length) + '">' + d.items.map(function (c, k) {
      if (c.s) checkS(c.s, w);
      var st = d.on === undefined || d.on < 0 ? '' : d.on === k ? ' ' + P + 'on' : ' ' + P + 'dim';
      return '<div class="card ' + (c.t || 'gray') + ' ' + P + 'cd ' + P + 'pop' + st + '"' + D(k * 220) + '>' +
        (c.h ? '<div class="' + P + 'h">' + c.h + '</div>' : '') + (c.big ? '<div class="' + P + 'big">' + c.big + '</div>' : '') +
        (c.s ? J(c.s) : '') + (c.n ? '<div class="' + P + 'nt">' + c.n + '</div>' : '') + '</div>';
    }).join('') + '</div>' + note(d.note, d.items.length * 220 + 300);
  };
  /* rows: { cols: [head], ct: [column tone], w: grid template, rows: [[cell]], on: row index, note } */
  V.rows = function (d, w) {
    var n = d.cols.length;
    if (d.rows.some(function (r) { return r.length !== n; })) fail(w, 'rows: cell count');
    var ct = d.ct || [];
    return '<div class="' + P + 'grid' + (d.rows.length > 4 ? ' ' + P + 'tight' : '') + '" style="grid-template-columns:' + (d.w || 'repeat(' + n + ', 1fr)') + '">' +
      d.cols.map(function (h, j) { return '<div class="' + P + 'th ' + (ct[j] || 'gray') + '">' + h + '</div>'; }).join('') +
      d.rows.map(function (r, k) {
        return r.map(function (c, j) {
          return '<div class="' + P + 'c ' + (ct[j] || 'gray') + ' ' + P + 'pop' + (d.on === k ? ' ' + P + 'on' : '') + '"' + D(200 + k * 240 + j * 80) + '>' + cell(c) + '</div>';
        }).join('');
      }).join('') + '</div>' + note(d.note, 400 + d.rows.length * 240);
  };
  /* beats: { rows: [{ k: kana, ro: 'ro-ma-ji', en, t, dv: [devoiced mora indexes], lbl }], note }
     One box per mora, every box the same width; special morae are amber, devoiced ones dashed. */
  V.beats = function (d, w) {
    if (!d.rows.length || d.rows.length > 4) fail(w, 'beats: 1-4 rows');
    var tight = d.rows.length > 3;
    return '<div class="' + P + 'beats' + (tight ? ' ' + P + 'tight' : '') + '">' + d.rows.map(function (r, j) {
      var m = morae(r.k), ro = parts(r.k, r.ro, w), dv = r.dv || [];
      if (m.length > 8) fail(w, 'beats: at most 8 morae');
      var base = j * 500;
      return '<div class="' + P + 'brow ' + (r.t || 'blue') + '">' +
        '<div class="' + P + 'bl">' + (r.lbl ? '<i>' + r.lbl + '</i>' : '') + '<b>' + (r.jp || r.k) + '</b>' + (r.en ? '<span>' + r.en + '</span>' : '') + '</div>' +
        '<div class="' + P + 'btrack">' + m.map(function (x, i) {
          var kd = kind(x, ro[i], i ? ro[i - 1] : '');
          var cls = (kd ? ' ' + P + 'sp' : '') + (dv.indexOf(i) >= 0 ? ' ' + P + 'dv' : '');
          return '<div class="' + P + 'bx' + cls + ' ' + P + 'pop"' + D(base + i * 170) + '><b>' + x + '</b><small>' + ro[i] + '</small>' +
            (kd ? '<i>' + KIND[kd] + '</i>' : dv.indexOf(i) >= 0 ? '<i>' + 'whisper' + '</i>' : '') + '</div>';
        }).join('') + '</div>' +
        '<div class="' + P + 'bn ' + P + 'pop"' + D(base + m.length * 170) + '><b>' + m.length + '</b><small>' + 'Beats' + '</small></div></div>';
    }).join('') + '</div>' + note(d.note, d.rows.length * 500 + 900);
  };
  /* pitch: { words: [[jp, kana, ro, en, accent, particle kana, particle romaji]], dots (default true), on, note }
     Mora boxes with a high / low dot over each, a line through them, and the fall drawn in red. */
  var CW = 62;
  var pitchSvg = function (W, dots, w, sc) {
    var m = morae(W[1]), ro = parts(W[1], W[2], w), a = W[4], n = m.length;
    var p = hl(n, a, w), lv = p.word.slice(), hasP = !!W[5];
    var cells = m.map(function (x, i) { return [x, ro[i], kind(x, ro[i], i ? ro[i - 1] : '')]; });
    if (hasP) { lv.push(p.p); cells.push([W[5], W[6] || '', 'pt']); }
    var wd = cells.length * CW, yH = 14, yL = 44;
    var X = function (i) { return i * CW + CW / 2; }, Y = function (v) { return v === 'H' ? yH : yL; };
    var s = '<svg class="' + P + 'psvg" viewBox="0 0 ' + wd + ' 100" width="' + Math.round(wd * sc) + '" height="' + Math.round(100 * sc) + '" aria-hidden="true">';
    cells.forEach(function (c, i) {
      s += '<rect class="' + P + 'mb' + (c[2] === 'pt' ? ' ' + P + 'mbp' : c[2] ? ' ' + P + 'mbs' : '') + '" x="' + (i * CW + 3) + '" y="56" width="' + (CW - 6) + '" height="42" rx="7"/>' +
        '<text class="' + P + 'mk" x="' + X(i) + '" y="78">' + c[0] + '</text>' +
        '<text class="' + P + 'mr" x="' + X(i) + '" y="93">' + c[1] + '</text>';
    });
    if (dots) {
      for (var i = 1; i < lv.length; i++) {
        var fall = lv[i - 1] === 'H' && lv[i] === 'L';
        var toP = hasP && i === lv.length - 1;
        s += '<line class="' + P + 'seg' + (fall ? ' ' + P + 'fall' : '') + (toP ? ' ' + P + 'segp' : '') + '" pathLength="1" x1="' + X(i - 1) + '" y1="' + Y(lv[i - 1]) +
          '" x2="' + X(i) + '" y2="' + Y(lv[i]) + '" style="--d:' + (300 + i * 260) + 'ms"/>';
      }
      lv.forEach(function (v, i) {
        s += '<circle class="' + P + 'dot ' + P + (v === 'H' ? 'hi' : 'lo') + (hasP && i === lv.length - 1 ? ' ' + P + 'dotp' : '') + ' ' + P + 'pop" cx="' + X(i) + '" cy="' + Y(v) + '" r="7" style="--d:' + (200 + i * 260) + 'ms"/>';
      });
    }
    return s + '</svg>';
  };
  V.pitch = function (d, w) {
    if (!d.words.length || d.words.length > 3) fail(w, 'pitch: 1-3 words');
    var dots = d.dots !== false;
    return '<div class="' + P + 'pitch' + (d.words.length > 2 ? ' ' + P + 'tight' : '') + '">' + d.words.map(function (W, k) {
      if (W.length < 5) fail(w, 'pitch word ' + W[0]);
      var n = morae(W[1]).length;
      var st = d.on === undefined || d.on < 0 ? '' : d.on === k ? ' ' + P + 'on' : ' ' + P + 'dim';
      return '<div class="' + P + 'prow ' + (W[7] || ['blue', 'green', 'purple'][k]) + st + ' ' + P + 'pop"' + D(k * 250) + '>' +
        '<div class="' + P + 'pl"><b>' + W[0] + '</b>' + (W[3] ? '<span>' + W[3] + '</span>' : '') +
        (dots ? '<i>[' + W[4] + '] ' + pname(n, W[4]) + '</i>' : '') + '</div>' + pitchSvg(W, dots, w, d.words.length > 2 ? 0.86 : d.words.length > 1 ? 1.2 : 1.4) + '</div>';
    }).join('') + '</div>' + note(d.note, 600 + d.words.length * 600);
  };
  /* line: a sentence of accent phrases: { ph: [{ k, ro, n (word morae), a, f (focus) }], end: 'rise'|'fall', s: S, note }
     H = the current ceiling, L = the floor; after a phrase with a fall the next ceiling is lower; focus resets it. */
  var phraseLevels = function (ph, w) {
    var top = 3, out = [];
    ph.forEach(function (q) {
      var m = morae(q.k), ro = parts(q.k, q.ro, w);
      if (!(q.n >= 1 && q.n <= m.length)) fail(w, 'phrase ' + q.k + ': bad word length');
      var p = hl(q.n, q.a, w), lv = p.word.slice();
      while (lv.length < m.length) lv.push(p.p);
      if (q.f) top = 3.4;
      var lows = 0.4;
      var lvs = lv.map(function (v) { return v === 'H' ? top : lows; });
      if (q.c && out.length) lvs[0] = top;   /* c: joins the phrase before (no new low start) */
      out.push({ m: m, ro: ro, lv: lvs, f: q.f });
      if (q.a > 0) top = Math.max(1.6, top - 0.6);
    });
    return out;
  };
  V.line = function (d, w) {
    var ph = phraseLevels(d.ph, w), tot = 0;
    ph.forEach(function (q) { tot += q.m.length; });
    var gap = 18, cw = Math.min(50, Math.floor((720 - gap * (ph.length - 1) - (d.end ? 40 : 0)) / tot));
    var Y = function (v) { return 118 - v * 30; };
    var pts = [], x = 0, s = '', marks = '', boxes = '';
    ph.forEach(function (q, j) {
      var x0 = x;
      q.m.forEach(function (mm, i) {
        var cx = x + cw / 2;
        pts.push([cx, Y(q.lv[i]), j]);
        marks += '<text class="' + P + 'mk" x="' + cx + '" y="150">' + mm + '</text><text class="' + P + 'mr" x="' + cx + '" y="166">' + q.ro[i] + '</text>';
        x += cw;
      });
      boxes += '<rect class="' + P + 'phb' + (q.f ? ' ' + P + 'phf' : '') + '" x="' + (x0 + 2) + '" y="132" width="' + (x - x0 - 4) + '" height="42" rx="8"/>';
      x += gap;
    });
    var wd = x - gap + (d.end ? 40 : 0);
    pts.forEach(function (p, i) {
      if (i && (pts[i - 1][2] === p[2] || d.ph[p[2]].c)) {
        var fall = pts[i - 1][1] < p[1] - 20;
        s += '<line class="' + P + 'seg' + (fall ? ' ' + P + 'fall' : '') + '" pathLength="1" x1="' + pts[i - 1][0] + '" y1="' + pts[i - 1][1] + '" x2="' + p[0] + '" y2="' + p[1] + '" style="--d:' + (200 + i * 140) + 'ms"/>';
      }
    });
    var last = pts[pts.length - 1];
    if (d.end) {
      var up = d.end === 'rise', ex = last[0] + 34, ey = up ? last[1] - 34 : last[1] + 14;
      s += '<line class="' + P + 'seg ' + P + 'end ' + (up ? P + 'up' : P + 'down') + '" pathLength="1" x1="' + last[0] + '" y1="' + last[1] + '" x2="' + ex + '" y2="' + ey + '" style="--d:' + (300 + pts.length * 140) + 'ms"/>' +
        '<polygon class="' + P + 'tip ' + (up ? P + 'up' : P + 'down') + ' ' + P + 'pop" points="' + (up ? (ex - 6) + ',' + (ey + 6) + ' ' + (ex + 5) + ',' + (ey - 5) + ' ' + (ex + 3) + ',' + (ey + 9) : (ex - 7) + ',' + (ey - 3) + ' ' + (ex + 5) + ',' + (ey + 2) + ' ' + (ex - 4) + ',' + (ey + 7)) + '" style="--d:' + (500 + pts.length * 140) + 'ms"/>';
    }
    pts.forEach(function (p, i) {
      s += '<circle class="' + P + 'dot ' + P + 'pop" cx="' + p[0] + '" cy="' + p[1] + '" r="6" style="--d:' + (100 + i * 140) + 'ms"/>';
    });
    if (d.s) checkS(d.s, w);
    return '<div class="' + P + 'line"><svg class="' + P + 'lsvg" viewBox="0 0 ' + wd + ' 178" width="' + wd + '" height="178" aria-hidden="true">' +
      '<line class="' + P + 'ceil" x1="0" y1="' + Y(3) + '" x2="' + wd + '" y2="' + Y(3) + '"/><line class="' + P + 'ceil" x1="0" y1="' + Y(0.4) + '" x2="' + wd + '" y2="' + Y(0.4) + '"/>' +
      boxes + marks + s + '</svg></div>' +
      (d.s ? '<div class="card ' + (d.t || 'blue') + ' ' + P + 'ls ' + P + 'pop"' + D(400 + pts.length * 140) + '>' + J(d.s) + '</div>' : '') + note(d.note, 900 + pts.length * 140);
  };
  V.html = function (d) { return d.html; };

  /* ---------- lesson builder ----------
     cfg: { level, key, id, title, pillar, file, tag, code: [lines], moral, t,
            steps: [{ at: [full note lines], say, head: S, v: view, d: data, wait, t }] } */
  var lesson = function (cfg) {
    var K = P + cfg.key, w = cfg.id;
    var at = finder(cfg.code, w);
    var ALL = [K + '-hd', K + '-mn', K + '-mo'];
    if (cfg.steps.length < 8 || cfg.steps.length > 10) fail(w, '8-10 steps');
    var steps = cfg.steps.map(function (st, k) {
      if (!V[st.v]) fail(w, 'no view ' + st.v);
      checkS(st.head, w);
      var hs = st.head.join('').length > 46 ? [st.head[0], '', st.head[2], st.head[3]] : st.head;
      var html = V[st.v](st.d, w), last = k === cfg.steps.length - 1, head = J(hs);
      return {
        line: at.apply(null, st.at), say: st.say, wait: st.wait || 4600,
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
      html: I(K + '-hd', 40, 12, '', { w: 610, cls: P + 'strip purple hidden' }) +
        I(K + '-mn', 20, 68, '', { w: 760, cls: 'hidden' }) +
        I(K + '-mo', 0, 400, '<span>' + cfg.moral + '</span>', { w: 800, cls: 'moral hidden' }),
      steps: steps
    };
  };
  var count = function (k) { return morae(k).length; };
  window.TPA = { lesson: lesson, J: J, fail: fail, morae: morae, count: count, hl: hl, mini: mini };

  /* engine self-test: the classic はし trio and mora counts */
  if (hl(2, 1).word.join('') + hl(2, 1).p !== 'HLL' || hl(2, 2).word.join('') + hl(2, 2).p !== 'LHL' || hl(2, 0).word.join('') + hl(2, 0).p !== 'LHH') fail('engine', 'hl');
  if (count('とうきょう') !== 4 || count('きょう') !== 2 || count('がっこう') !== 4 || count('ビール') !== 3) fail('engine', 'morae');

  /* ================================================================= */
  var S = [];

  /* ======================= 1. Mora ======================= */
  /* [word, kana, English syllables, morae] — the morae are counted from the kana below */
  var MO_CITY = [['Tokyo', 'とうきょう', 2, 4], ['Osaka', 'おおさか', 3, 4], ['Kyoto', 'きょうと', 2, 3], ['Nagoya', 'なごや', 3, 3]];
  MO_CITY.forEach(function (r) { if (count(r[1]) !== r[3]) fail('pa-mora', 'city data ' + r[0]); });
  var MO_COUNT = [['日本', 'にほん', 'ni-ho-n', 3], ['学校', 'がっこう', 'ga-k-ko-u', 4], ['東京', 'とうきょう', 'to-u-kyo-u', 4], ['新聞', 'しんぶん', 'shi-n-bu-n', 4]];
  MO_COUNT.forEach(function (r) { if (count(r[1]) !== r[3]) fail('pa-mora', 'count data ' + r[0]); });
  S.push(lesson({
    level: 'core', key: 'c1', id: 'pa-mora', title: 'Mora: The Beat of Japanese', pillar: 'Rhythm', file: 'pa-mora.md',
    tag: 'Japanese is timed in <b>morae</b>: equal beats, one per kana. Counting them is the first step to sounding natural.',
    moral: 'Clap one beat per mora, and keep every beat the same length',
    code: [
      '# Mora · 拍 (haku)',
      'One mora = one beat of equal length',
      'Each kana is one mora: か = ka · 1 beat',
      'Small ゃ ゅ ょ join the kana before: きょ = 1 beat',
      '',
      '# Syllables are not morae',
      'English counts syllables: To-kyo = 2',
      'Japanese counts morae: と・う・きょ・う = 4',
      '',
      '# Three special morae',
      'ん = n · one full beat',
      'っ = small tsu · a silent beat',
      'ー or a doubled vowel = one more beat',
      '',
      '# Count it',
      'にほん = ni-ho-n = 3 beats',
      'がっこう = ga-k-ko-u = 4 beats',
      'Haiku count 5-7-5 morae, not syllables',
      '',
      '# Takeaway',
      'Clap one beat per mora, every beat the same length'
    ],
    steps: [
      { at: ['# Mora · 拍 (haku)', 'One mora = one beat of equal length', 'Each kana is one mora: か = ka · 1 beat'], head: ['拍', 'はく', 'haku', 'mora, the beat'],
        say: 'Japanese has a steady beat called the <b>mora</b>. Each kana is one mora, and every mora takes about the same time.',
        v: 'beats', d: { rows: [
          { k: 'か', ro: 'ka', en: 'mosquito', t: 'blue' },
          { k: 'かさ', jp: '傘', ro: 'ka-sa', en: 'umbrella', t: 'blue' },
          { k: 'さくら', jp: '桜', ro: 'sa-ku-ra', en: 'cherry blossom', t: 'green' }],
          note: 'One kana, one box: <b>every box is the same width</b>.' } },
      { at: ['Small ゃ ゅ ょ join the kana before: きょ = 1 beat'], head: ['小さい「ゃ・ゅ・ょ」', 'ちいさい ゃ・ゅ・ょ', 'chiisai ya · yu · yo', 'small ya, yu, yo'],
        say: 'A small <b>ゃ ゅ ょ</b> is not a beat of its own: it joins the kana before it. きよう has three beats, きょう only two.',
        v: 'beats', d: { rows: [
          { k: 'きよう', jp: '器用', ro: 'ki-yo-u', en: 'skilful', t: 'purple' },
          { k: 'きょう', jp: '今日', ro: 'kyo-u', en: 'today', t: 'blue' }],
          note: 'Big よ = a beat. Small ょ = part of the beat before it.' } },
      { at: ['# Syllables are not morae', 'English counts syllables: To-kyo = 2', 'Japanese counts morae: と・う・きょ・う = 4'], head: ['音節と拍', 'おんせつとはく', 'onsetsu to haku', 'syllables and morae'],
        say: 'English speakers hear <b>syllables</b>: To-kyo has two. A Japanese ear hears <b>four morae</b>, because each long vowel is an extra beat.',
        v: 'rows', d: { cols: ['city', 'kana', 'English syllables', 'Japanese morae'], ct: ['gray', 'blue', 'gray', 'green'], w: '1fr 1.2fr 1fr 1fr', on: 0,
          rows: MO_CITY.map(function (r) { return [r[0], r[1], String(r[2]), String(r[3])]; }),
          note: 'Say <b>Tō-kyō</b> with two long vowels: four even beats.' } },
      { at: ['# Three special morae', 'ん = n · one full beat'], head: ['撥音「ん」', 'はつおん', 'hatsuon', 'the moraic n'],
        say: 'Three sounds are full beats although they are not a consonant + vowel. The first is <b>ん</b>: hold it for a whole beat.',
        v: 'beats', d: { rows: [
          { k: 'ほん', jp: '本', ro: 'ho-n', en: 'book', t: 'blue' },
          { k: 'にほん', jp: '日本', ro: 'ni-ho-n', en: 'Japan', t: 'blue' },
          { k: 'しんぶん', jp: '新聞', ro: 'shi-n-bu-n', en: 'newspaper', t: 'green' }],
          note: 'に・ほ・ん: three beats, not a quick “Nihn”.' } },
      { at: ['っ = small tsu · a silent beat'], head: ['促音「っ」', 'そくおん', 'sokuon', 'the small tsu'],
        say: 'The small <b>っ</b> is a beat of silence: you stop, hold for one beat, then release the next consonant.',
        v: 'beats', d: { rows: [
          { k: 'きて', jp: '来て', ro: 'ki-te', en: 'come (please)', t: 'blue' },
          { k: 'きって', jp: '切手', ro: 'ki-t-te', en: 'postage stamp', t: 'amber' },
          { k: 'がっこう', jp: '学校', ro: 'ga-k-ko-u', en: 'school', t: 'green' }],
          note: 'The amber box is <b>silent but timed</b>: it still counts.' } },
      { at: ['ー or a doubled vowel = one more beat'], head: ['長音', 'ちょうおん', 'chōon', 'long vowels'],
        say: 'A long vowel is one more beat. In katakana the bar <b>ー</b> marks it; in hiragana a vowel is added: おばあさん.',
        v: 'beats', d: { rows: [
          { k: 'おばさん', ro: 'o-ba-sa-n', en: 'aunt', t: 'blue' },
          { k: 'おばあさん', ro: 'o-ba-a-sa-n', en: 'grandmother', t: 'amber' },
          { k: 'ビル', ro: 'bi-ru', en: 'building', t: 'blue' },
          { k: 'ビール', ro: 'bi-i-ru', en: 'beer', t: 'amber' }],
          note: 'One extra beat, a different word.' } },
      { at: ['# Count it', 'にほん = ni-ho-n = 3 beats', 'がっこう = ga-k-ko-u = 4 beats'], head: ['数えてみよう', 'かぞえてみよう', 'kazoete miyō', 'let’s count'],
        say: 'Now count: ordinary kana, plus every <b>ん</b>, <b>っ</b> and long vowel. Small ゃ ゅ ょ add nothing.',
        v: 'rows', d: { cols: ['word', 'beats spelled out', 'morae'], ct: ['blue', 'gray', 'green'], w: '1.1fr 1.6fr 0.8fr', on: 1,
          rows: MO_COUNT.map(function (r) { return [[r[0], r[1]], r[2], String(count(r[1]))]; }) } },
      { at: ['Haiku count 5-7-5 morae, not syllables', 'Clap one beat per mora, every beat the same length'], head: ['俳句のリズム', 'はいくのリズム', 'haiku no rizumu', 'haiku rhythm'],
        say: 'Haiku lines are counted in morae: <b>5-7-5</b>. Our own two lines show it. Clap once per box and you have the rhythm of Japanese.',
        v: 'beats', d: { rows: [
          { k: 'あさのそら', jp: '朝の空', ro: 'a-sa-no-so-ra', en: 'the morning sky', t: 'blue', lbl: '5' },
          { k: 'がっこうのかね', jp: '学校の鐘', ro: 'ga-k-ko-u-no-ka-ne', en: 'the school bell', t: 'green', lbl: '7' }],
          note: '“the school bell” has 3 English syllables but <b>7 morae</b>.' } }
    ]
  }));

  /* ======================= 2. Long vowels, っ and ん ======================= */
  var SP_PAIRS = [
    ['おばさん', 'おばあさん', 'aunt', 'grandmother'],
    ['きて', 'きって', 'come (please)', 'postage stamp'],
    ['さか', 'さっか', 'slope', 'writer'],
    ['きねん', 'きんえん', 'commemoration', 'no smoking'],
    ['びょういん', 'びよういん', 'hospital', 'hair salon']
  ];
  SP_PAIRS.forEach(function (r) { if (Math.abs(count(r[0]) - count(r[1])) !== 1) fail('pa-special-morae', 'pair ' + r[0]); });
  S.push(lesson({
    level: 'core', key: 'c2', id: 'pa-special-morae', title: 'Long Vowels, Small っ and ん', pillar: 'Rhythm', file: 'pa-special-morae.md',
    tag: 'One beat more or less makes <b>a different word</b>. Long vowels, the small っ and ん each need a full beat.',
    moral: 'Give every long vowel, っ and ん its own full beat',
    code: [
      '# Length changes meaning',
      'Short vs long is a different word, not an accent',
      '',
      '# Long vowels · 長音',
      'ああ いい うう ええ おお: hold one extra beat',
      'えい is usually said ee: せんせい = se-n-se-e',
      'おう is said oo: とうきょう = to-o-kyo-o',
      'Katakana uses ー: ビール = bi-i-ru',
      '',
      '# Small っ · 促音',
      'A held silence before the next consonant',
      'きて (come) ≠ きって (stamp)',
      'さか (slope) ≠ さっか (writer)',
      '',
      '# ん · 撥音',
      'A full beat, never a quick n',
      'きねん (commemoration) ≠ きんえん (no smoking)',
      '',
      '# Minimal pairs',
      'びょういん (hospital) ≠ びよういん (hair salon)',
      '',
      '# Takeaway',
      'Give every special mora its own full beat'
    ],
    steps: [
      { at: ['# Length changes meaning', 'Short vs long is a different word, not an accent'], head: ['長さで意味が変わる', 'ながさでいみがかわる', 'nagasa de imi ga kawaru', 'length changes the meaning'],
        say: 'In English, holding a vowel longer is just emphasis. In Japanese it can make <b>another word</b>: aunt becomes grandmother.',
        v: 'beats', d: { rows: [
          { k: 'おばさん', ro: 'o-ba-sa-n', en: 'aunt', t: 'blue' },
          { k: 'おばあさん', ro: 'o-ba-a-sa-n', en: 'grandmother', t: 'amber' }],
          note: 'Same sounds, one beat apart: <b>4 vs 5</b>.' } },
      { at: ['# Long vowels · 長音', 'ああ いい うう ええ おお: hold one extra beat', 'えい is usually said ee: せんせい = se-n-se-e', 'おう is said oo: とうきょう = to-o-kyo-o'], head: ['書き方と発音', 'かきかたとはつおん', 'kakikata to hatsuon', 'spelling and sound'],
        say: 'Spelling hides some long vowels: <b>えい</b> is usually said “ee” and <b>おう</b> is said “oo”. Each is still two beats.',
        v: 'beats', d: { rows: [
          { k: 'せんせい', jp: '先生', ro: 'se-n-se-e', en: 'teacher', t: 'blue' },
          { k: 'えいが', jp: '映画', ro: 'e-e-ga', en: 'film', t: 'green' },
          { k: 'とうきょう', jp: '東京', ro: 'to-o-kyo-o', en: 'Tokyo', t: 'purple' }],
          note: 'Romaji under each box shows how it is <b>said</b>, not how it is spelled.' } },
      { at: ['Katakana uses ー: ビール = bi-i-ru'], head: ['カタカナの「ー」', 'カタカナのちょうおんぷ', 'katakana no chōonpu', 'the katakana long mark'],
        say: 'Katakana marks long vowels with a bar, <b>ー</b>. Copy, beer, coffee: every bar is one more beat.',
        v: 'beats', d: { rows: [
          { k: 'ビル', ro: 'bi-ru', en: 'building', t: 'blue' },
          { k: 'ビール', ro: 'bi-i-ru', en: 'beer', t: 'amber' },
          { k: 'コピー', ro: 'ko-pi-i', en: 'copy', t: 'green' },
          { k: 'コーヒー', ro: 'ko-o-hi-i', en: 'coffee', t: 'purple' }] } },
      { at: ['# Small っ · 促音', 'A held silence before the next consonant', 'きて (come) ≠ きって (stamp)'], head: ['「っ」は無音の一拍', 'っはむおんのいっぱく', 'tsu wa muon no ippaku', 'っ is a silent beat'],
        say: 'For <b>っ</b>, close the mouth for the next consonant and <b>hold</b> it silent for a beat: ki … (hold) … te.',
        v: 'beats', d: { rows: [
          { k: 'きて', jp: '来て', ro: 'ki-te', en: 'come (please)', t: 'blue' },
          { k: 'きって', jp: '切手', ro: 'ki-t-te', en: 'postage stamp', t: 'amber' }],
          note: 'English speakers often skip the hold: then 切手 is heard as 来て.' } },
      { at: ['さか (slope) ≠ さっか (writer)'], head: ['もう一つのペア', 'もうひとつのペア', 'mō hitotsu no pea', 'one more pair'],
        say: 'Same idea: さか is a slope, <b>さっか</b> is a writer. The silent beat is the only difference.',
        v: 'beats', d: { rows: [
          { k: 'さか', jp: '坂', ro: 'sa-ka', en: 'slope', t: 'blue' },
          { k: 'さっか', jp: '作家', ro: 'sa-k-ka', en: 'writer', t: 'amber' }] } },
      { at: ['# ん · 撥音', 'A full beat, never a quick n', 'きねん (commemoration) ≠ きんえん (no smoking)'], head: ['「ん」も一拍', 'んもいっぱく', 'n mo ippaku', 'ん is a beat too'],
        say: 'Before a vowel, ん still keeps its own beat: <b>きん・え・ん</b>, not き・ね・ん. A sign that says 禁煙 means no smoking.',
        v: 'beats', d: { rows: [
          { k: 'きねん', jp: '記念', ro: 'ki-ne-n', en: 'commemoration', t: 'blue' },
          { k: 'きんえん', jp: '禁煙', ro: 'ki-n-e-n', en: 'no smoking', t: 'amber' }],
          note: 'Romaji writes it <b>kin’en</b>: the apostrophe keeps ん apart from the vowel.' } },
      { at: ['# Minimal pairs', 'びょういん (hospital) ≠ びよういん (hair salon)'], head: ['病院と美容院', 'びょういんとびよういん', 'byōin to biyōin', 'hospital and hair salon'],
        say: 'The classic trap: <b>びょういん</b> (hospital, 4 beats) and <b>びよういん</b> (hair salon, 5 beats). A small ょ versus a big よ.',
        v: 'beats', d: { rows: [
          { k: 'びょういん', jp: '病院', ro: 'byo-o-i-n', en: 'hospital', t: 'red' },
          { k: 'びよういん', jp: '美容院', ro: 'bi-yo-o-i-n', en: 'hair salon', t: 'green' }],
          note: 'Telling a colleague you are going to the wrong one causes real worry.' } },
      { at: ['Give every special mora its own full beat'], head: ['まとめ', 'まとめ', 'matome', 'summary'],
        say: 'Five pairs, each <b>one beat apart</b>. Clap them: the longer word always has one more clap.',
        v: 'rows', d: { cols: ['short', 'Beats', 'long', 'Beats'], ct: ['blue', 'gray', 'amber', 'gray'], w: '1.5fr 0.5fr 1.5fr 0.5fr',
          rows: SP_PAIRS.map(function (r) { return [[r[0], r[2]], String(count(r[0])), [r[1], r[3]], String(count(r[1]))]; }) } }
    ]
  }));

  /* ======================= 3. High and low ======================= */
  /* the はし trio: [kanji, kana, romaji, meaning, accent, particle, romaji] */
  var HASHI = [['箸', 'はし', 'ha-shi', 'chopsticks', 1, 'が', 'ga'], ['橋', 'はし', 'ha-shi', 'bridge', 2, 'が', 'ga'], ['端', 'はし', 'ha-shi', 'edge', 0, 'が', 'ga']];
  var AME = [['雨', 'あめ', 'a-me', 'rain', 1, 'が', 'ga'], ['飴', 'あめ', 'a-me', 'candy', 0, 'が', 'ga']];
  var hlS = function (W) { var p = hl(count(W[1]), W[4]); return p.word.join('') + (W[5] ? p.p : ''); };
  if (HASHI.map(hlS).join(' ') !== 'HLL LHL LHH' || AME.map(hlS).join(' ') !== 'HLL LHH') fail('pa-pitch-basics', 'pitch data');
  S.push(lesson({
    level: 'core', key: 'c3', id: 'pa-pitch-basics', title: 'Pitch Accent: High and Low', pillar: 'Pitch', file: 'pa-pitch-basics.md',
    tag: 'Japanese words have a <b>pitch shape</b>: each mora is high or low, and the accent is where the pitch <b>falls</b>.',
    moral: 'Listen for where the pitch falls, not for a loud syllable',
    code: [
      '# Pitch, not stress',
      'Each mora is said high (H) or low (L)',
      'No extra loudness or length: only the pitch moves',
      '',
      '# The fall · 下がり目',
      'The accent is where pitch falls: H → L',
      'A word has at most one fall',
      '',
      '# The first two morae',
      'Mora 1 and mora 2 differ: L-H or H-L',
      '',
      '# Same sounds, three words',
      '箸 chopsticks: HA-shi-ga (H L L)',
      '橋 bridge: ha-SHI-ga (L H L)',
      '端 edge: ha-SHI-GA (L H H)',
      '',
      '# Context helps',
      'Pitch errors rarely block meaning in context',
      'They do make you sound less natural',
      '',
      '# Takeaway',
      'Listen for where the pitch falls, not for loud syllables'
    ],
    steps: [
      { at: ['# Pitch, not stress', 'Each mora is said high (H) or low (L)'], head: ['高低アクセント', 'こうていアクセント', 'kōtei akusento', 'pitch accent'],
        say: 'Each mora sits on one of two levels, <b>high</b> or <b>low</b>. 雨 (rain) goes high-low; 飴 (candy) goes low-high.',
        v: 'pitch', d: { words: [AME[0].slice(0, 5), AME[1].slice(0, 5)],
          note: 'Dots show the pitch of each mora. Same sounds, opposite shapes.' } },
      { at: ['No extra loudness or length: only the pitch moves'], head: ['強弱ではなく高低', 'きょうじゃくではなくこうてい', 'kyōjaku de wa naku kōtei', 'pitch, not loudness'],
        say: 'English marks a word with <b>stress</b>: louder and longer. Japanese keeps every mora the same length and only moves the <b>pitch</b>.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'English stress', t: 'gray', big: '<span class="' + P + 'stress">RE</span>cord · re<span class="' + P + 'stress">CORD</span>', n: 'The stressed syllable is <b>louder and longer</b>.' },
          { h: 'Japanese pitch', t: 'blue', big: mini(2, 1) + mini(2, 0), n: 'Beats stay even; the voice just goes <b>up or down</b>.' }],
          note: 'Pushing a mora louder sounds foreign. Let the pitch do the work.' } },
      { at: ['# The fall · 下がり目', 'The accent is where pitch falls: H → L'], head: ['下がり目', 'さがりめ', 'sagarime', 'the fall'],
        say: 'The <b>accent</b> is the spot where the pitch falls from high to low, drawn in red. In 雨が it falls right after あ.',
        v: 'pitch', d: { words: [AME[0]], note: 'The red line is the fall. Dictionaries mark it with a number: 雨 = <b>[1]</b>.' } },
      { at: ['A word has at most one fall'], head: ['下がり目は一つまで', 'さがりめはひとつまで', 'sagarime wa hitotsu made', 'one fall at most'],
        say: 'A word falls <b>once at most</b>. Some words never fall (桜), some fall early (命), some fall late (男).',
        v: 'pitch', d: { words: [['桜', 'さくら', 'sa-ku-ra', 'cherry blossom', 0, 'が', 'ga'], ['命', 'いのち', 'i-no-chi', 'life', 1, 'が', 'ga'], ['男', 'おとこ', 'o-to-ko', 'man', 3, 'が', 'ga']],
          note: 'Once the pitch is down, it <b>never climbs back up</b> inside the word.' } },
      { at: ['# The first two morae', 'Mora 1 and mora 2 differ: L-H or H-L'], head: ['一拍目と二拍目', 'いっぱくめとにはくめ', 'ippakume to nihakume', 'first and second mora'],
        say: 'In Tokyo speech the first two morae <b>differ</b>: low-high for most words, high-low when the accent is on mora 1.',
        v: 'rows', d: { cols: ['start', 'when', 'example'], ct: ['green', 'gray', 'blue'], w: '0.9fr 1.6fr 1.4fr', rows: [
          [['L → H', 'rises'], ['most words', 'accent 0, 2, 3 …'], ['さくら · おとこ', 'sa-KU-RA · o-TO-KO']],
          [['H → L', 'falls'], ['accent on mora 1', 'accent 1'], ['いのち · あめ', 'I-no-chi · A-me']],
          [['H → H', '✗'], ['not in careful speech', 'no word starts this way'], ['—', '']]],
          note: 'When mora 2 is <b>ー</b> or <b>ん</b>, the rise is small and easy to miss.' } },
      { at: ['# Same sounds, three words', '箸 chopsticks: HA-shi-ga (H L L)', '橋 bridge: ha-SHI-ga (L H L)', '端 edge: ha-SHI-GA (L H H)'], head: ['はしが三つ', 'はしがみっつ', 'hashi ga mittsu', 'three kinds of hashi'], wait: 5600,
        say: 'The famous trio: <b>箸</b> falls after は, <b>橋</b> falls after し, <b>端</b> never falls. Add が to hear all three.',
        v: 'pitch', d: { words: HASHI, note: 'A dashed box is the particle が: it shows what the word does next.' } },
      { at: ['端 edge: ha-SHI-GA (L H H)', '橋 bridge: ha-SHI-ga (L H L)'], head: ['助詞で分かる', 'じょしでわかる', 'joshi de wakaru', 'the particle tells'],
        say: '橋 and 端 sound the same alone: low-high. Only the particle shows the fall: <b>橋が</b> drops, <b>端が</b> stays high.',
        v: 'pitch', d: { words: [HASHI[1], HASHI[2]], on: 0, note: 'Say the word <b>with</b> its particle when you practise.' } },
      { at: ['# Context helps', 'Pitch errors rarely block meaning in context', 'They do make you sound less natural', 'Listen for where the pitch falls, not for loud syllables'], head: ['文脈が助ける', 'ぶんみゃくがたすける', 'bunmyaku ga tasukeru', 'context helps'],
        say: 'In a sentence, context usually picks the word for you. Pitch matters most for sounding <b>natural</b> and easy to follow.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'context says “bridge”', t: 'green', s: ['橋を渡ります。', 'はしをわたります。', 'hashi o watarimasu.', 'I cross the bridge.'] },
          { h: 'context says “chopsticks”', t: 'blue', s: ['箸で食べます。', 'はしでたべます。', 'hashi de tabemasu.', 'I eat with chopsticks.'] }],
          note: 'Wrong pitch rarely blocks meaning, but it adds effort for the listener.' } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pa-mora': {
      facts: [['Mora (拍)', 'The timing unit of Japanese: one kana, ん, っ or long-vowel beat'], ['Syllable', 'The English unit: Tokyo = 2 syllables, とうきょう = 4 morae'],
        ['Special morae', 'ん (moraic n), っ (silent beat), long vowel; each one full beat'], ['Yōon', 'A kana + small ゃ ゅ ょ: one mora, like きょ']],
      pitfalls: ['Squeezing long vowels into one beat: とうきょう said as “Tokyo” in two beats.', 'Counting small ゃ ゅ ょ as extra beats: きょう is 2 morae, not 3.', 'Rushing ん at the end of a word as if it were half a sound.'],
      uses: ['Self-introductions: your name in katakana is counted in morae.', 'Reading numbers, dates and room numbers with an even rhythm on the phone.', 'Writing or judging haiku and song lyrics, which count morae.'],
      interview: [{ q: 'How many morae are in がっこう, and why?', a: 'Four: が, っ (a silent beat), こ and う (the long vowel). Each is one equal beat.' }]
    },
    'pa-special-morae': {
      facts: [['長音 (chōon)', 'A long vowel, one extra beat; ー in katakana'], ['促音 (sokuon)', 'The small っ: a held silence before the next consonant'],
        ['撥音 (hatsuon)', 'ん: a nasal that keeps its own beat'], ['えい / おう', 'Usually said ee / oo in normal speech']],
      pitfalls: ['Skipping the hold for っ, so 切手 (stamp) sounds like 来て (come).', 'Saying えい as “ay” in a word like 先生 instead of a long “ee”.', 'Joining ん to the next vowel: きんえん heard as きねん.'],
      uses: ['Booking appointments: 病院 vs 美容院.', 'Ordering: ビル vs ビール is a real misunderstanding in shops and bars.', 'Talking about family: おばさん vs おばあさん.'],
      interview: [{ q: 'Why might a listener hear 来て when you meant 切手?', a: 'You skipped the silent beat of っ. Hold the closure for a full beat before the t.' }]
    },
    'pa-pitch-basics': {
      facts: [['Pitch accent', 'Each mora is high or low; the accent is the fall from high to low'], ['Accent number', '[0] no fall · [n] falls after mora n'],
        ['Standard', 'Lessons follow Tokyo-based standard Japanese; Kansai and other regions differ'], ['Particle', 'Shows the pitch after the word: needed to tell [0] from a final fall']],
      pitfalls: ['Treating pitch like English stress and making a mora louder or longer.', 'Practising words alone, so 橋 and 端 sound identical.', 'Thinking a wrong pitch always changes the meaning: context usually saves you.'],
      uses: ['Sounding natural in meetings and on the phone.', 'Understanding fast speech: pitch helps the listener find word edges.', 'Reading accent marks in dictionaries and learner apps.'],
      interview: [{ q: 'How do 橋 and 端 differ in pitch?', a: 'Both are low-high on the word. 橋 falls after the last mora, so a following が is low; 端 never falls, so が stays high.' }]
    }
  });
})();
