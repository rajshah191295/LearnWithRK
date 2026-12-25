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
  var KIND = { lv: '長音', q: '小さい「っ」', n: 'ん' };
  var NAME = ['平板型 · 平ら', '頭高型 · 頭が高い', '中高型 · 中で下がる', '尾高型 · 後で下がる'];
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
            (kd ? '<i>' + KIND[kd] + '</i>' : dv.indexOf(i) >= 0 ? '<i>' + '無声' + '</i>' : '') + '</div>';
        }).join('') + '</div>' +
        '<div class="' + P + 'bn ' + P + 'pop"' + D(base + m.length * 170) + '><b>' + m.length + '</b><small>' + '拍' + '</small></div></div>';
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
  var MO_CITY = [['Tokyo（東京）', 'とうきょう', 2, 4], ['Osaka（大阪）', 'おおさか', 3, 4], ['Kyoto（京都）', 'きょうと', 2, 3], ['Nagoya（名古屋）', 'なごや', 3, 3]];
  MO_CITY.forEach(function (r) { if (count(r[1]) !== r[3]) fail('pa-mora', 'city data ' + r[0]); });
  var MO_COUNT = [['日本', 'にほん', 'ni-ho-n', 3], ['学校', 'がっこう', 'ga-k-ko-u', 4], ['東京', 'とうきょう', 'to-u-kyo-u', 4], ['新聞', 'しんぶん', 'shi-n-bu-n', 4]];
  MO_COUNT.forEach(function (r) { if (count(r[1]) !== r[3]) fail('pa-mora', 'count data ' + r[0]); });
  S.push(lesson({
    level: 'core', key: 'c1', id: 'pa-mora', title: '拍（モーラ）：日本語のビート', pillar: 'リズム', file: 'pa-mora.md',
    tag: '日本語は<b>拍</b>で時間を刻みます。かな一つに一拍、どれも同じ長さです。拍を数えることが自然な発音への第一歩です。',
    moral: '一拍に一回手をたたき、どの拍も同じ長さに',
    code: [
      '# 拍（はく）· モーラ',
      '一拍＝同じ長さのビート一つ',
      'かな一つで一拍：か = ka · 1拍',
      '小さい「ゃ ゅ ょ」は前のかなと合わさる：きょ = 1拍',
      '',
      '# 音節は拍ではない',
      '英語は音節を数える：To-kyo = 2',
      '日本語は拍を数える：と・う・きょ・う = 4',
      '',
      '# 三つの特殊拍',
      'ん = n · まるまる一拍',
      'っ = 小さい「つ」· 無音の一拍',
      'ー や重なった母音 = もう一拍',
      '',
      '# 数えてみる',
      'にほん = ni-ho-n = 3拍',
      'がっこう = ga-k-ko-u = 4拍',
      '俳句は音節ではなく拍で5-7-5を数える',
      '',
      '# まとめ',
      '一拍に一回手をたたき、どの拍も同じ長さに'
    ],
    steps: [
      { at: ['# 拍（はく）· モーラ', '一拍＝同じ長さのビート一つ', 'かな一つで一拍：か = ka · 1拍'], head: ['拍', 'はく', 'haku', '拍（ビート）'],
        say: '日本語には<b>拍</b>（モーラ）という一定のビートがあります。かな一つが一拍で、どの拍もほぼ同じ時間がかかります。',
        v: 'beats', d: { rows: [
          { k: 'か', ro: 'ka', en: '蚊', t: 'blue' },
          { k: 'かさ', jp: '傘', ro: 'ka-sa', en: '傘', t: 'blue' },
          { k: 'さくら', jp: '桜', ro: 'sa-ku-ra', en: '桜', t: 'green' }],
          note: 'かな一つに箱一つ：<b>どの箱も同じ幅</b>です。' } },
      { at: ['小さい「ゃ ゅ ょ」は前のかなと合わさる：きょ = 1拍'], head: ['小さい「ゃ・ゅ・ょ」', 'ちいさい ゃ・ゅ・ょ', 'chiisai ya · yu · yo', '小さい「や・ゆ・よ」'],
        say: '小さい<b>ゃ ゅ ょ</b>は独立した拍ではなく、前のかなと合わさります。きようは3拍、きょうは2拍です。',
        v: 'beats', d: { rows: [
          { k: 'きよう', jp: '器用', ro: 'ki-yo-u', en: '器用', t: 'purple' },
          { k: 'きょう', jp: '今日', ro: 'kyo-u', en: '今日', t: 'blue' }],
          note: '大きい「よ」＝一拍。小さい「ょ」＝前の拍の一部。' } },
      { at: ['# 音節は拍ではない', '英語は音節を数える：To-kyo = 2', '日本語は拍を数える：と・う・きょ・う = 4'], head: ['音節と拍', 'おんせつとはく', 'onsetsu to haku', '音節と拍'],
        say: '英語話者は<b>音節</b>を聞きます：To-kyo は2つ。日本語の耳には<b>4拍</b>に聞こえます。長音がそれぞれ一拍になるからです。',
        v: 'rows', d: { cols: ['都市', 'かな', '英語の音節', '日本語の拍'], ct: ['gray', 'blue', 'gray', 'green'], w: '1fr 1.2fr 1fr 1fr', on: 0,
          rows: MO_CITY.map(function (r) { return [r[0], r[1], String(r[2]), String(r[3])]; }),
          note: '長音を二つ入れて<b>Tō-kyō</b>と言いましょう：均等な4拍です。' } },
      { at: ['# 三つの特殊拍', 'ん = n · まるまる一拍'], head: ['撥音「ん」', 'はつおん', 'hatsuon', '撥音「ん」'],
        say: '子音＋母音でなくても、まるまる一拍になる音が三つあります。一つ目は<b>ん</b>：一拍分のばします。',
        v: 'beats', d: { rows: [
          { k: 'ほん', jp: '本', ro: 'ho-n', en: '本', t: 'blue' },
          { k: 'にほん', jp: '日本', ro: 'ni-ho-n', en: '日本', t: 'blue' },
          { k: 'しんぶん', jp: '新聞', ro: 'shi-n-bu-n', en: '新聞', t: 'green' }],
          note: 'に・ほ・ん：3拍。速い「ニン」ではありません。' } },
      { at: ['っ = 小さい「つ」· 無音の一拍'], head: ['促音「っ」', 'そくおん', 'sokuon', '小さい「っ」'],
        say: '小さい<b>っ</b>は無音の一拍です。止めて一拍待ち、次の子音を出します。',
        v: 'beats', d: { rows: [
          { k: 'きて', jp: '来て', ro: 'ki-te', en: '来て（ください）', t: 'blue' },
          { k: 'きって', jp: '切手', ro: 'ki-t-te', en: '切手', t: 'amber' },
          { k: 'がっこう', jp: '学校', ro: 'ga-k-ko-u', en: '学校', t: 'green' }],
          note: 'オレンジの箱は<b>音はないが時間はある</b>拍：ちゃんと数えます。' } },
      { at: ['ー や重なった母音 = もう一拍'], head: ['長音', 'ちょうおん', 'chōon', '長音'],
        say: '長音はもう一拍です。カタカナでは<b>ー</b>で書き、ひらがなでは母音を足します：おばあさん。',
        v: 'beats', d: { rows: [
          { k: 'おばさん', ro: 'o-ba-sa-n', en: 'おば', t: 'blue' },
          { k: 'おばあさん', ro: 'o-ba-a-sa-n', en: '祖母', t: 'amber' },
          { k: 'ビル', ro: 'bi-ru', en: 'ビル（建物）', t: 'blue' },
          { k: 'ビール', ro: 'bi-i-ru', en: 'ビール（飲み物）', t: 'amber' }],
          note: '一拍多いだけで別の語。' } },
      { at: ['# 数えてみる', 'にほん = ni-ho-n = 3拍', 'がっこう = ga-k-ko-u = 4拍'], head: ['数えてみよう', 'かぞえてみよう', 'kazoete miyō', '数えてみよう'],
        say: '数えましょう。普通のかなに、<b>ん</b>・<b>っ</b>・長音をそれぞれ足します。小さい「ゃ ゅ ょ」は足しません。',
        v: 'rows', d: { cols: ['語', '拍に分けると', 'morae'], ct: ['blue', 'gray', 'green'], w: '1.1fr 1.6fr 0.8fr', on: 1,
          rows: MO_COUNT.map(function (r) { return [[r[0], r[1]], r[2], String(count(r[1]))]; }) } },
      { at: ['俳句は音節ではなく拍で5-7-5を数える', '一拍に一回手をたたき、どの拍も同じ長さに'], head: ['俳句のリズム', 'はいくのリズム', '俳句のリズム', '俳句のリズム'],
        say: '俳句は拍で数えます：<b>5-7-5</b>。このオリジナルの二行で確かめましょう。箱ごとに一回手をたたけば、日本語のリズムです。',
        v: 'beats', d: { rows: [
          { k: 'あさのそら', jp: '朝の空', ro: 'a-sa-no-so-ra', en: '朝の空', t: 'blue', lbl: '5' },
          { k: 'がっこうのかね', jp: '学校の鐘', ro: 'ga-k-ko-u-no-ka-ne', en: '学校の鐘', t: 'green', lbl: '7' }],
          note: '「the school bell」は英語で3音節ですが、<b>7拍</b>です。' } }
    ]
  }));

  /* ======================= 2. Long vowels, っ and ん ======================= */
  var SP_PAIRS = [
    ['おばさん', 'おばあさん', 'おば', '祖母'],
    ['きて', 'きって', '来て（ください）', '切手'],
    ['さか', 'さっか', '坂', '作家'],
    ['きねん', 'きんえん', '記念', '禁煙'],
    ['びょういん', 'びよういん', '病院', '美容院']
  ];
  SP_PAIRS.forEach(function (r) { if (Math.abs(count(r[0]) - count(r[1])) !== 1) fail('pa-special-morae', 'pair ' + r[0]); });
  S.push(lesson({
    level: 'core', key: 'c2', id: 'pa-special-morae', title: '長音・小さい「っ」・「ん」', pillar: 'リズム', file: 'pa-special-morae.md',
    tag: '一拍多いか少ないかで<b>別の語</b>になります。長音、小さい「っ」、「ん」はどれもまるまる一拍です。',
    moral: '長音・「っ」・「ん」にそれぞれまるまる一拍を',
    code: [
      '# 長さで意味が変わる',
      '短いか長いかで別の語になる。アクセントの違いではない',
      '',
      '# 長音（ちょうおん）',
      'ああ いい うう ええ おお：一拍分のばす',
      'えいはふつう「ee」と発音：せんせい = se-n-se-e',
      'おうは「oo」と発音：とうきょう = to-o-kyo-o',
      'カタカナはーを使う：ビール = bi-i-ru',
      '',
      '# 促音（そくおん）· 小さい「っ」',
      '次の子音の前で、止めて待つ無音',
      'きて（来て）≠ きって（切手）',
      'さか（坂）≠ さっか（作家）',
      '',
      '# ん · 撥音',
      'まるまる一拍。速い n ではない',
      'きねん（記念）≠ きんえん（禁煙）',
      '',
      '# ミニマルペア',
      'びょういん（病院）≠ びよういん（美容院）',
      '',
      '# まとめ',
      '特殊拍にはそれぞれまるまる一拍を'
    ],
    steps: [
      { at: ['# 長さで意味が変わる', '短いか長いかで別の語になる。アクセントの違いではない'], head: ['長さで意味が変わる', 'ながさでいみがかわる', 'nagasa de imi ga kawaru', '長さで意味が変わる'],
        say: '英語では母音を長くのばしても強調になるだけです。日本語では<b>別の語</b>になることがあります：おばさんがおばあさんになります。',
        v: 'beats', d: { rows: [
          { k: 'おばさん', ro: 'o-ba-sa-n', en: 'おば', t: 'blue' },
          { k: 'おばあさん', ro: 'o-ba-a-sa-n', en: '祖母', t: 'amber' }],
          note: '同じ音で一拍違い：<b>4拍と5拍</b>。' } },
      { at: ['# 長音（ちょうおん）', 'ああ いい うう ええ おお：一拍分のばす', 'えいはふつう「ee」と発音：せんせい = se-n-se-e', 'おうは「oo」と発音：とうきょう = to-o-kyo-o'], head: ['書き方と発音', 'かきかたとはつおん', 'kakikata to hatsuon', '書き方と発音'],
        say: 'つづりでは見えない長音があります。<b>えい</b>はふつう「ee」、<b>おう</b>は「oo」と発音します。どちらも2拍です。',
        v: 'beats', d: { rows: [
          { k: 'せんせい', jp: '先生', ro: 'se-n-se-e', en: '先生', t: 'blue' },
          { k: 'えいが', jp: '映画', ro: 'e-e-ga', en: '映画', t: 'green' },
          { k: 'とうきょう', jp: '東京', ro: 'to-o-kyo-o', en: 'Tokyo（東京）', t: 'purple' }],
          note: '箱の下のローマ字は、つづりではなく<b>発音</b>を示しています。' } },
      { at: ['カタカナはーを使う：ビール = bi-i-ru'], head: ['カタカナの「ー」', 'カタカナのちょうおんぷ', 'katakana no chōonpu', 'カタカナの長音符'],
        say: 'カタカナは長音を棒<b>ー</b>で書きます。コピー、ビール、コーヒー：棒一本でもう一拍です。',
        v: 'beats', d: { rows: [
          { k: 'ビル', ro: 'bi-ru', en: 'ビル（建物）', t: 'blue' },
          { k: 'ビール', ro: 'bi-i-ru', en: 'ビール（飲み物）', t: 'amber' },
          { k: 'コピー', ro: 'ko-pi-i', en: 'コピー', t: 'green' },
          { k: 'コーヒー', ro: 'ko-o-hi-i', en: 'コーヒー', t: 'purple' }] } },
      { at: ['# 促音（そくおん）· 小さい「っ」', '次の子音の前で、止めて待つ無音', 'きて（来て）≠ きって（切手）'], head: ['「っ」は無音の一拍', 'っはむおんのいっぱく', 'tsu wa muon no ippaku', '「っ」は無音の一拍'],
        say: '<b>っ</b>では、次の子音の口の形をつくって、一拍分<b>止めて</b>待ちます：ki …（待つ）… te。',
        v: 'beats', d: { rows: [
          { k: 'きて', jp: '来て', ro: 'ki-te', en: '来て（ください）', t: 'blue' },
          { k: 'きって', jp: '切手', ro: 'ki-t-te', en: '切手', t: 'amber' }],
          note: '英語話者はよくこの「待ち」を飛ばします。すると切手が来てに聞こえます。' } },
      { at: ['さか（坂）≠ さっか（作家）'], head: ['もう一つのペア', 'もうひとつのペア', 'mō hitotsu no pea', 'もう一つのペア'],
        say: '同じ考え方です：さかは坂、<b>さっか</b>は作家。違いは無音の一拍だけです。',
        v: 'beats', d: { rows: [
          { k: 'さか', jp: '坂', ro: 'sa-ka', en: '坂', t: 'blue' },
          { k: 'さっか', jp: '作家', ro: 'sa-k-ka', en: '作家', t: 'amber' }] } },
      { at: ['# ん · 撥音', 'まるまる一拍。速い n ではない', 'きねん（記念）≠ きんえん（禁煙）'], head: ['「ん」も一拍', 'んもいっぱく', 'n mo ippaku', '「ん」も一拍'],
        say: '母音の前でも、んは自分の拍を保ちます：<b>きん・え・ん</b>で、き・ね・んではありません。禁煙の表示は「タバコを吸わないで」の意味です。',
        v: 'beats', d: { rows: [
          { k: 'きねん', jp: '記念', ro: 'ki-ne-n', en: '記念', t: 'blue' },
          { k: 'きんえん', jp: '禁煙', ro: 'ki-n-e-n', en: '禁煙', t: 'amber' }],
          note: 'ローマ字では<b>kin’en</b>と書きます。アポストロフィで「ん」と母音を分けます。' } },
      { at: ['# ミニマルペア', 'びょういん（病院）≠ びよういん（美容院）'], head: ['病院と美容院', 'びょういんとびよういん', 'byōin to biyōin', '病院と美容院'],
        say: '定番のわな：<b>びょういん</b>（病院、4拍）と<b>びよういん</b>（美容院、5拍）。小さい「ょ」か大きい「よ」かの違いです。',
        v: 'beats', d: { rows: [
          { k: 'びょういん', jp: '病院', ro: 'byo-o-i-n', en: '病院', t: 'red' },
          { k: 'びよういん', jp: '美容院', ro: 'bi-yo-o-i-n', en: '美容院', t: 'green' }],
          note: '同僚に間違った方へ行くと伝えると、本気で心配されます。' } },
      { at: ['特殊拍にはそれぞれまるまる一拍を'], head: ['まとめ', 'まとめ', 'matome', 'まとめ'],
        say: '五つのペアは、どれも<b>一拍違い</b>です。手をたたくと、長い方がいつも一回多くなります。',
        v: 'rows', d: { cols: ['短い', '拍', '長音', '拍'], ct: ['blue', 'gray', 'amber', 'gray'], w: '1.5fr 0.5fr 1.5fr 0.5fr',
          rows: SP_PAIRS.map(function (r) { return [[r[0], r[2]], String(count(r[0])), [r[1], r[3]], String(count(r[1]))]; }) } }
    ]
  }));

  /* ======================= 3. High and low ======================= */
  /* the はし trio: [kanji, kana, romaji, meaning, accent, particle, romaji] */
  var HASHI = [['箸', 'はし', 'ha-shi', '箸', 1, 'が', 'ga'], ['橋', 'はし', 'ha-shi', '橋', 2, 'が', 'ga'], ['端', 'はし', 'ha-shi', '端', 0, 'が', 'ga']];
  var AME = [['雨', 'あめ', 'a-me', '雨', 1, 'が', 'ga'], ['飴', 'あめ', 'a-me', '飴', 0, 'が', 'ga']];
  var hlS = function (W) { var p = hl(count(W[1]), W[4]); return p.word.join('') + (W[5] ? p.p : ''); };
  if (HASHI.map(hlS).join(' ') !== 'HLL LHL LHH' || AME.map(hlS).join(' ') !== 'HLL LHH') fail('pa-pitch-basics', 'pitch data');
  S.push(lesson({
    level: 'core', key: 'c3', id: 'pa-pitch-basics', title: 'ピッチアクセント：高と低', pillar: 'ピッチ', file: 'pa-pitch-basics.md',
    tag: '日本語の語には<b>ピッチの形</b>があります。各拍は高か低で、アクセントはピッチが<b>下がる</b>ところです。',
    moral: '大きな音の音節ではなく、ピッチが下がる位置を聞く',
    code: [
      '# 強勢ではなくピッチ',
      '各拍は高（H）か低（L）で発音する',
      '大きさや長さは変えない：動くのはピッチだけ',
      '',
      '# 下がり目（さがりめ）',
      'アクセントはピッチが下がるところ：H → L',
      '一つの語に下がり目は一つまで',
      '',
      '# 最初の二拍',
      '1拍目と2拍目は違う：L-H か H-L',
      '',
      '# 同じ音で三つの語',
      '箸（chopsticks）：HA-shi-ga (H L L)',
      '橋（bridge）：ha-SHI-ga (L H L)',
      '端（edge）：ha-SHI-GA (L H H)',
      '',
      '# 文脈が助ける',
      'ピッチの誤りが文脈で意味を妨げることはまれ',
      'ただし不自然に聞こえる',
      '',
      '# まとめ',
      '大きな音の音節ではなく、ピッチが下がる位置を聞く'
    ],
    steps: [
      { at: ['# 強勢ではなくピッチ', '各拍は高（H）か低（L）で発音する'], head: ['高低アクセント', 'こうていアクセント', 'kōtei akusento', 'ピッチアクセント'],
        say: '各拍は<b>高</b>か<b>低</b>の二つの高さのどちらかにあります。雨は高低、飴は低高です。',
        v: 'pitch', d: { words: [AME[0].slice(0, 5), AME[1].slice(0, 5)],
          note: '点は各拍のピッチを示します。同じ音で、反対の形。' } },
      { at: ['大きさや長さは変えない：動くのはピッチだけ'], head: ['強弱ではなく高低', 'きょうじゃくではなくこうてい', 'kyōjaku de wa naku kōtei', '大きさではなくピッチ'],
        say: '英語は<b>強勢</b>で語を際立たせます：大きく長く。日本語はどの拍も同じ長さで、<b>ピッチ</b>だけを動かします。',
        v: 'cards', d: { cols: 2, items: [
          { h: '英語の強勢', t: 'gray', big: '<span class="' + P + 'stress">RE</span>cord · re<span class="' + P + 'stress">CORD</span>', n: '強勢のある音節は<b>大きく長く</b>なります。' },
          { h: '日本語のピッチ', t: 'blue', big: mini(2, 1) + mini(2, 0), n: '拍は均等なまま、声が<b>上がるか下がるか</b>だけです。' }],
          note: '拍を大きく押し出すと外国人らしく聞こえます。ピッチに任せましょう。' } },
      { at: ['# 下がり目（さがりめ）', 'アクセントはピッチが下がるところ：H → L'], head: ['下がり目', 'さがりめ', 'sagarime', '下がり目'],
        say: '<b>アクセント</b>は、ピッチが高から低に下がる位置で、赤で描いています。雨がでは「あ」のすぐ後で下がります。',
        v: 'pitch', d: { words: [AME[0]], note: '赤い線が下がり目です。辞書では数字で示します：雨 = <b>[1]</b>。' } },
      { at: ['一つの語に下がり目は一つまで'], head: ['下がり目は一つまで', 'さがりめはひとつまで', 'sagarime wa hitotsu made', '下がり目は一つまで'],
        say: '語が下がるのは<b>一回まで</b>です。下がらない語（桜）、早く下がる語（命）、遅く下がる語（男）があります。',
        v: 'pitch', d: { words: [['桜', 'さくら', 'sa-ku-ra', '桜', 0, 'が', 'ga'], ['命', 'いのち', 'i-no-chi', '命', 1, 'が', 'ga'], ['男', 'おとこ', 'o-to-ko', '男', 3, 'が', 'ga']],
          note: '一度下がったピッチは、語の中で<b>二度と上がりません</b>。' } },
      { at: ['# 最初の二拍', '1拍目と2拍目は違う：L-H か H-L'], head: ['一拍目と二拍目', 'いっぱくめとにはくめ', 'ippakume to nihakume', '1拍目と2拍目'],
        say: '東京の話し方では最初の二拍は<b>違います</b>。多くの語は低高、1拍目にアクセントがあれば高低です。',
        v: 'rows', d: { cols: ['始まり', 'いつ', '例'], ct: ['green', 'gray', 'blue'], w: '0.9fr 1.6fr 1.4fr', rows: [
          [['L → H', '上がる'], ['ほとんどの語', 'アクセント 0, 2, 3 …'], ['さくら · おとこ', 'sa-KU-RA · o-TO-KO']],
          [['H → L', '下がる'], ['1拍目にアクセント', 'アクセント 1'], ['いのち · あめ', 'I-no-chi · A-me']],
          [['H → H', '✗'], ['丁寧な発音では起こらない', 'この形で始まる語はない'], ['—', '']]],
          note: '2拍目が<b>ー</b>や<b>ん</b>のときは、上昇が小さく聞き逃しやすいです。' } },
      { at: ['# 同じ音で三つの語', '箸（chopsticks）：HA-shi-ga (H L L)', '橋（bridge）：ha-SHI-ga (L H L)', '端（edge）：ha-SHI-GA (L H H)'], head: ['はしが三つ', 'はしがみっつ', 'hashi ga mittsu', '三種類の「はし」'], wait: 5600,
        say: '有名な三つ組：<b>箸</b>は「は」の後で、<b>橋</b>は「し」の後で下がり、<b>端</b>は下がりません。がを付けると三つとも聞き分けられます。',
        v: 'pitch', d: { words: HASHI, note: '点線の箱は助詞の「が」：語の後がどうなるかを示します。' } },
      { at: ['端（edge）：ha-SHI-GA (L H H)', '橋（bridge）：ha-SHI-ga (L H L)'], head: ['助詞で分かる', 'じょしでわかる', 'joshi de wakaru', '助詞で分かる'],
        say: '橋と端は単独では同じ低高に聞こえます。下がり目を示すのは助詞だけです：<b>橋が</b>は下がり、<b>端が</b>は高いままです。',
        v: 'pitch', d: { words: [HASHI[1], HASHI[2]], on: 0, note: '練習するときは、語を助詞と<b>一緒に</b>言いましょう。' } },
      { at: ['# 文脈が助ける', 'ピッチの誤りが文脈で意味を妨げることはまれ', 'ただし不自然に聞こえる', '大きな音の音節ではなく、ピッチが下がる位置を聞く'], head: ['文脈が助ける', 'ぶんみゃくがたすける', 'bunmyaku ga tasukeru', '文脈が助ける'],
        say: '文の中では、たいてい文脈が語を決めてくれます。ピッチが一番効くのは、<b>自然に</b>、聞きやすく話すためです。',
        v: 'cards', d: { cols: 2, items: [
          { h: '文脈は「橋」', t: 'green', s: ['橋を渡ります。', 'はしをわたります。', 'hashi o watarimasu.', '橋を渡ります。'] },
          { h: '文脈は「箸」', t: 'blue', s: ['箸で食べます。', 'はしでたべます。', 'hashi de tabemasu.', '箸で食べます。'] }],
          note: 'ピッチを間違えても意味が通じないことはまれですが、聞き手の負担が増えます。' } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pa-mora': {
      facts: [['拍（モーラ）', '日本語の時間の単位：かな、ん、っ、長音それぞれ一拍'], ['音節', '英語の単位：Tokyo = 2音節、とうきょう = 4拍'],
        ['特殊拍', 'ん（撥音）、っ（無音の拍）、長音。どれもまるまる一拍'], ['拗音（ようおん）', 'かな＋小さい「ゃ ゅ ょ」：一拍。例：きょ']],
      pitfalls: ['長音を一拍につめる：とうきょうを2拍の「Tokyo」と言う。', '小さい「ゃ ゅ ょ」を余分な拍に数える：きょうは2拍で、3拍ではない。', '語末の「ん」を半分の音のように急ぐ。'],
      uses: ['自己紹介：カタカナの名前は拍で数える。', '電話で数字・日付・部屋番号を均等なリズムで読む。', '拍を数える俳句や歌詞を書いたり評価したりする。'],
      interview: [{ q: 'がっこうは何拍ですか？ それはなぜですか？', a: '4拍です：が、っ（無音の拍）、こ、う（長音）。どれも同じ長さの一拍です。' }]
    },
    'pa-special-morae': {
      facts: [['長音（ちょうおん）', '長い母音、もう一拍。カタカナではー'], ['促音（そくおん）', '小さい「っ」：次の子音の前で止めて待つ無音'],
        ['撥音（はつおん）', 'ん：自分の拍を保つ鼻音'], ['えい / おう', 'ふつうの話し方ではたいてい「ee」「oo」と発音']],
      pitfalls: ['「っ」の待ちを飛ばし、切手が来てに聞こえる。', '先生のような語のえいを長い「ee」ではなく「ay」と言う。', '「ん」を次の母音とつなげる：きんえんがきねんに聞こえる。'],
      uses: ['予約：病院か美容院か。', '注文：ビルとビールは店やバーで実際に起こる誤解。', '家族の話：おばさんかおばあさんか。'],
      interview: [{ q: '切手と言ったつもりが、来てと聞こえたのはなぜでしょう？', a: '「っ」の無音の拍を飛ばしたからです。t の前で口を閉じたまま、まるまる一拍待ちましょう。' }]
    },
    'pa-pitch-basics': {
      facts: [['ピッチアクセント', '各拍は高か低。アクセントは高から低への下がり目'], ['アクセント番号', '[0] 下がらない · [n] n拍目の後で下がる'],
        ['標準', 'レッスンは東京式の標準語に従う。関西などほかの地域は異なる'], ['助詞', '語の後のピッチを示す：[0] と最後の下がりを区別するのに必要']],
      pitfalls: ['ピッチを英語の強勢のように扱い、拍を大きく長くする。', '語を単独で練習し、橋と端が同じに聞こえる。', 'ピッチを間違えるといつも意味が変わると思い込む：たいてい文脈が助けてくれる。'],
      uses: ['会議や電話で自然に聞こえる。', '速い話を聞き取る：ピッチは語の切れ目を見つける手がかりになる。', '辞書や学習アプリのアクセント記号を読む。'],
      interview: [{ q: '橋と端はピッチがどう違いますか？', a: '語の部分はどちらも低高です。橋は最後の拍の後で下がるので後のがが低く、端は下がらないのでがも高いままです。' }]
    }
  });
})();
