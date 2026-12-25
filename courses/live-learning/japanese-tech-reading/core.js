/* Japanese Through Tech track: the shared stage engine (window.TJR, used by every level file) + the
 * Foundations lessons (level 'core'): katakana tech words, kanji on buttons and menus, error messages.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step finds its note lines by their text
 * (the `at` list of a step holds full note lines, so the Japanese copy translates both the same way) and
 * throws if a line is missing.
 * Every step paints its full end state: the title strip and the main view are rebuilt from fixed data and
 * everything else is hidden, so a deep link or a jump lands on the same picture as playback.
 * Japanese is shown with a kana reading and an English meaning. Every screen, message, log, ticket and
 * document is original, written for this track. Companies, products, people and figures are fictional.
 * CSS: core.css (every class and id starts with tjr-). */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';

  /* ---------- data checks ---------- */
  var fail = function (where, what) { throw new Error('japanese-tech-reading ' + where + ': ' + what); };
  /* S = [japanese, kana, romaji, english]; kana / romaji may be '' */
  var checkS = function (s, where) {
    if (!Array.isArray(s) || s.length < 2 || s.length > 4) fail(where, 'bad sentence ' + JSON.stringify(s));
    s.forEach(function (v, k) { if (typeof v !== 'string' || (!v && k === 0)) fail(where, 'bad sentence ' + JSON.stringify(s)); });
    return s;
  };
  var J = function (s) {
    var ka = s[1] && s[1] !== s[0] ? '<span class="tjr-ka">' + s[1] + '</span>' : '';
    var ro = s[2] ? '<span class="tjr-ro">' + s[2] + '</span>' : '';
    return '<span class="tjr-jp">' + s[0] + '</span>' + (ka || ro ? '<span class="tjr-rd">' + ka + ro + '</span>' : '') +
      (s[3] ? '<span class="tjr-en">' + s[3] + '</span>' : '');
  };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j] === arguments[k]) { hit = j; break; }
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
  var note = function (n, ms) { return n ? '<div class="tjr-note tjr-pop"' + D(ms || 900) + '>' + n + '</div>' : ''; };
  var cell = function (c) { return Array.isArray(c) ? '<b>' + c[0] + '</b>' + (c[1] ? '<small>' + c[1] + '</small>' : '') : '<b>' + c + '</b>'; };
  var calls = function (list, start) {
    return '<div class="tjr-calls">' + (list || []).map(function (c, j) {
      return '<div class="tjr-call ' + c[1] + ' tjr-pop"' + D(start + j * 400) + '><b>' + c[0] + '</b>' + c[2] + '</div>';
    }).join('') + '</div>';
  };

  /* ---------- views: each returns the HTML of the main area for one step ---------- */
  var V = {};
  /* cards: { items: [{ h, t, big, s, n }], on, cols, note } */
  V.cards = function (d, w) {
    if (!d.items || !d.items.length || d.items.length > 4) fail(w, 'cards: 1-4 items');
    return '<div class="tjr-cards" style="--n:' + (d.cols || d.items.length) + '">' + d.items.map(function (c, k) {
      if (c.s) checkS(c.s, w);
      var st = d.on === undefined || d.on < 0 ? '' : d.on === k ? ' tjr-on' : ' tjr-dim';
      return '<div class="card ' + (c.t || 'gray') + ' tjr-cd tjr-pop' + st + '"' + D(k * 220) + '>' +
        (c.h ? '<div class="tjr-h">' + c.h + '</div>' : '') + (c.big ? '<b class="tjr-big">' + c.big + '</b>' : '') +
        (c.s ? J(c.s) : '') + (c.n ? '<div class="tjr-nt">' + c.n + '</div>' : '') + '</div>';
    }).join('') + '</div>' + note(d.note, d.items.length * 220 + 300);
  };
  /* rows: { cols: [head], ct: [column tone], w: grid template, rows: [[cell]], on: row index, note } */
  V.rows = function (d, w) {
    var n = d.cols.length;
    if (d.rows.some(function (r) { return r.length !== n; })) fail(w, 'rows: cell count');
    if (d.rows.length > 7) fail(w, 'rows: at most 7 rows');
    var ct = d.ct || [];
    return '<div class="tjr-grid' + (d.rows.length > 5 ? ' tjr-tight' : '') + '" style="grid-template-columns:' + (d.w || 'repeat(' + n + ', 1fr)') + '">' +
      d.cols.map(function (h, j) { return '<div class="tjr-th ' + (ct[j] || 'gray') + '">' + h + '</div>'; }).join('') +
      d.rows.map(function (r, k) {
        return r.map(function (c, j) {
          var on = d.on === k || (Array.isArray(d.on) && d.on.indexOf(k) >= 0);
          return '<div class="tjr-c ' + (ct[j] || 'gray') + ' tjr-pop' + (on ? ' tjr-on' : '') + '"' + D(200 + k * 220 + j * 80) + '>' + cell(c) + '</div>';
        }).join('');
      }).join('') + '</div>' + note(d.note, 400 + d.rows.length * 220);
  };
  /* flow: { from: S, fh, via: [big, small], to: S, th, t, chips: [text], note } */
  V.flow = function (d, w) {
    checkS(d.from, w); checkS(d.to, w);
    var t = d.t || 'blue';
    return '<div class="tjr-flow">' +
      '<div class="card gray tjr-fb">' + (d.fh ? '<div class="tjr-h">' + d.fh + '</div>' : '') + J(d.from) + '</div>' +
      '<div class="tjr-via ' + t + ' tjr-pop"' + D(350) + '><b>' + d.via[0] + '</b>' + (d.via[1] ? '<small>' + d.via[1] + '</small>' : '') + '</div>' +
      '<div class="card ' + t + ' tjr-fb tjr-to tjr-pop"' + D(900) + '>' + (d.th ? '<div class="tjr-h">' + d.th + '</div>' : '') + J(d.to) + '</div></div>' +
      (d.chips ? '<div class="tjr-chips">' + d.chips.map(function (c, k) {
        return '<span class="chip ' + t + ' tjr-pop"' + D(1400 + k * 200) + '>' + c + '</span>';
      }).join('') + '</div>' : '') + note(d.note, 1500 + (d.chips ? d.chips.length * 200 : 0));
  };
  /* split: { src, segs: [[japanese, kana, gloss, tone, role]], en, note } — a sentence taken apart, piece by piece */
  V.split = function (d, w) {
    if (!d.segs || d.segs.length < 2 || d.segs.length > 6) fail(w, 'split: 2-6 pieces');
    d.segs.forEach(function (g) { if (g.length < 4 || !g[0] || !g[3]) fail(w, 'split piece ' + JSON.stringify(g)); });
    var n = d.segs.length;
    return (d.src ? '<div class="tjr-src tjr-pop">' + d.src + '</div>' : '') +
      '<div class="tjr-whole tjr-pop">' + d.segs.map(function (g) { return '<span class="tjr-wp ' + g[3] + '">' + g[0] + '</span>'; }).join('') + '</div>' +
      '<div class="tjr-segs">' + d.segs.map(function (g, k) {
        return '<div class="tjr-seg ' + g[3] + ' tjr-pop"' + D(500 + k * 380) + '>' + (g[4] ? '<i>' + g[4] + '</i>' : '<i>&nbsp;</i>') +
          '<span class="tjr-sk">' + (g[1] || '&nbsp;') + '</span><b>' + g[0] + '</b><small>' + g[2] + '</small></div>';
      }).join('') + '</div>' +
      '<div class="tjr-tr tjr-pop"' + D(700 + n * 380) + '><span>→</span> ' + d.en + '</div>' + note(d.note, 1100 + n * 380);
  };
  /* screen: { title, icon: err|warn|info|ok|q, msg: [line], fields: [[label, value]], btns: [[label, tone, on]],
     calls: [[head, tone, text]], note } — a mock app window on the left, callouts on the right */
  var ICON = { err: ['×', 'red'], warn: ['!', 'amber'], info: ['i', 'blue'], ok: ['✓', 'green'], q: ['?', 'purple'] };
  V.screen = function (d, w) {
    if (d.icon && !ICON[d.icon]) fail(w, 'screen: icon ' + d.icon);
    var ic = d.icon ? ICON[d.icon] : null;
    return '<div class="tjr-swrap"><div class="tjr-win tjr-pop"><div class="tjr-wt"><i></i><i></i><i></i><span>' + d.title + '</span></div><div class="tjr-wb">' +
      (d.msg ? '<div class="tjr-msg">' + (ic ? '<span class="tjr-ic ' + ic[1] + '">' + ic[0] + '</span>' : '') + '<div>' +
        d.msg.map(function (m) { return '<p>' + m + '</p>'; }).join('') + '</div></div>' : '') +
      (d.fields || []).map(function (f) { return '<div class="tjr-fld"><span>' + f[0] + '</span><b>' + f[1] + '</b></div>'; }).join('') +
      (d.btns ? '<div class="tjr-btns">' + d.btns.map(function (b) {
        return '<span class="tjr-btn ' + b[1] + (b[2] ? ' tjr-on' : '') + '">' + b[0] + '</span>';
      }).join('') + '</div>' : '') +
      '</div></div>' + calls(d.calls, 500) + '</div>' + note(d.note, 700 + (d.calls ? d.calls.length * 400 : 0));
  };
  /* log: { title, lines: [[time, level, text, mark]], calls, note } — a terminal with levelled lines */
  var LVL = { INFO: 'blue', WARN: 'amber', ERROR: 'red', DEBUG: 'gray' };
  V.log = function (d, w) {
    if (d.lines.length > 8) fail(w, 'log: at most 8 lines');
    return '<div class="tjr-lwrap' + (d.calls ? '' : ' tjr-wide') + '"><div class="tjr-term"><div class="tjr-tt">' + d.title + '</div>' +
      d.lines.map(function (l, k) {
        if (!LVL[l[1]]) fail(w, 'log: level ' + l[1]);
        return '<div class="tjr-ll tjr-pop' + (l[3] ? ' tjr-on ' + LVL[l[1]] : '') + '"' + D(k * 260) + '><span class="tjr-lt">' + l[0] + '</span>' +
          '<span class="tjr-lv ' + LVL[l[1]] + '">' + l[1] + '</span><span class="tjr-lm">' + l[2] + '</span></div>';
      }).join('') + '</div>' + (d.calls ? calls(d.calls, d.lines.length * 260 + 200) : '') + '</div>' + note(d.note, d.lines.length * 260 + 600);
  };
  /* doc: { title, kind, lines: [[[text, key]...]], keys: { key: [label, tone, text] }, on: [keys] } — a page with marks + callouts */
  V.doc = function (d, w) {
    var on = d.on || [];
    on.forEach(function (k) { if (!d.keys[k]) fail(w, 'doc: no key ' + k); });
    return '<div class="tjr-dwrap"><div class="tjr-doc' + (d.term ? ' tjr-dterm' : '') + ' tjr-pop">' + (d.kind ? '<div class="tjr-dk">' + d.kind + '</div>' : '') + '<div class="tjr-dt">' + d.title + '</div>' +
      d.lines.map(function (ln) {
        return '<div class="tjr-dl">' + ln.map(function (sg) {
          if (!sg[1]) return sg[0];
          if (!d.keys[sg[1]]) fail(w, 'doc: no key ' + sg[1]);
          return '<span class="tjr-mk ' + d.keys[sg[1]][1] + (on.indexOf(sg[1]) >= 0 ? ' tjr-on' : '') + '">' + sg[0] + '</span>';
        }).join('') + '</div>';
      }).join('') + '</div>' + calls(on.map(function (k) { return d.keys[k]; }), 300) + '</div>' + note(d.note, 600 + on.length * 400);
  };
  /* line: { min, max, ticks: [values], ranges: [[from, to, fromIn, toIn, tone, label]] (fromIn / toIn null = open end, no marker), marks: [[value, tone, label]], note }
     a number line; ● includes the edge, ○ leaves it out */
  V.line = function (d, w) {
    var W = 700, X = function (v) { return 30 + (v - d.min) / (d.max - d.min) * W; };
    if (!(d.max > d.min)) fail(w, 'line: range');
    var rs = d.ranges || [];
    return '<div class="tjr-nl">' + '<div class="tjr-rail"></div>' +
      (d.ticks || []).map(function (v) { return '<div class="tjr-tick" style="left:' + X(v) + 'px">' + v + '</div>'; }).join('') +
      rs.map(function (r, k) {
        var x1 = X(r[0]), x2 = X(r[1]), top = 18 + k * 44;
        return '<div class="tjr-rng ' + r[4] + ' tjr-grow" style="left:' + x1 + 'px;width:' + (x2 - x1) + 'px;top:' + top + 'px;--d:' + (300 + k * 700) + 'ms">' +
          '<span class="tjr-rl">' + r[5] + '</span>' + (r[2] === null ? '' : '<i class="tjr-e tjr-e0' + (r[2] ? ' tjr-in' : '') + '"></i>') +
          (r[3] === null ? '' : '<i class="tjr-e tjr-e1' + (r[3] ? ' tjr-in' : '') + '"></i>') + '</div>';
      }).join('') +
      (d.marks || []).map(function (m, k) {
        return '<div class="tjr-pin ' + m[1] + ' tjr-pop" style="left:' + X(m[0]) + 'px;--d:' + (500 + rs.length * 700 + k * 300) + 'ms"><i></i><span>' + m[2] + '</span></div>';
      }).join('') + '</div>' + note(d.note, 800 + rs.length * 700 + (d.marks || []).length * 300);
  };
  /* time: { ticks: [[pct, label]], bars: [[from, to, tone, label]], dots: [[pct, tone, label]], s: S, note } */
  V.time = function (d, w) {
    if (d.s) checkS(d.s, w);
    return '<div class="tjr-time"><div class="tjr-trail"></div>' +
      (d.ticks || []).map(function (t) { return '<div class="tjr-ttk" style="left:' + t[0] + '%">' + t[1] + '</div>'; }).join('') +
      (d.bars || []).map(function (b, k) {
        return '<div class="tjr-bar ' + b[2] + ' tjr-grow" style="left:' + b[0] + '%;width:' + (b[1] - b[0]) + '%;--d:' + (500 + k * 400) + 'ms">' + b[3] + '</div>';
      }).join('') +
      (d.dots || []).map(function (p, k) {
        return '<div class="tjr-dot ' + p[1] + ' tjr-pop" style="left:' + p[0] + '%;--d:' + (300 + k * 300) + 'ms"></div>' +
          '<div class="tjr-dlb tjr-r' + (k % 2) + ' ' + p[1] + ' tjr-pop" style="left:' + p[0] + '%;--d:' + (300 + k * 300) + 'ms">' + p[2] + '</div>';
      }).join('') +
      '</div>' + (d.s ? '<div class="card ' + (d.t || 'blue') + ' tjr-ts tjr-pop"' + D(1500) + '>' + J(d.s) + '</div>' : '') + note(d.note, 1900);
  };
  /* ladder: { items: [[S, label, tone]], on } — weakest first, drawn bottom-up */
  V.ladder = function (d, w) {
    var n = d.items.length;
    if (n > 5) fail(w, 'ladder: at most 5 steps');
    return '<div class="tjr-lad">' + d.items.map(function (it, k) {
      checkS(it[0], w);
      var st = d.on === undefined || d.on < 0 ? '' : d.on === k ? ' tjr-on' : ' tjr-dim';
      return '<div class="tjr-st ' + it[2] + st + ' tjr-pop" style="margin-left:' + (k * 40) + 'px;--d:' + (k * 260) + 'ms"><i>' + it[1] + '</i>' + J(it[0]) + '</div>';
    }).reverse().join('') + '</div>' + note(d.note, n * 260 + 300);
  };
  /* gap: { items: [[before, answer, after, kana with ＿＿, english]], t } */
  V.gap = function (d, w) {
    var t = d.t || 'green';
    return d.items.map(function (q, k) {
      if (q.length !== 5 || !q[1] || !q[4]) fail(w, 'gap item');
      return '<div class="tjr-q tjr-pop"' + D(k * 150) + '><span class="tjr-jp">' + q[0] +
        '<i class="tjr-gap ' + t + '"><span class="tjr-fill"' + D(1000 + k * 800) + '>' + q[1] + '</span></i>' + q[2] + '</span>' +
        (q[3] ? '<span class="tjr-rd"><span class="tjr-ka">' + q[3] + '</span></span>' : '') + '<span class="tjr-en">' + q[4] + '</span></div>';
    }).join('') + note(d.note, 1200 + d.items.length * 800);
  };
  /* kana: { tiles: [[kana, sound, kind]], read, word: S, note } — sound out a katakana word tile by tile */
  V.kana = function (d, w) {
    checkS(d.word, w);
    var n = d.tiles.length;
    return '<div class="tjr-kt">' + d.tiles.map(function (t, k) {
      return '<div class="tjr-kc' + (t[2] ? ' tjr-' + t[2] : '') + ' tjr-pop"' + D(k * 300) + '><b>' + t[0] + '</b><span>' + t[1] + '</span></div>';
    }).join('') + '</div>' +
      '<div class="tjr-kr tjr-pop"' + D(n * 300 + 200) + '>' + d.read + '</div>' +
      '<div class="card green tjr-kw tjr-pop"' + D(n * 300 + 800) + '>' + J(d.word) + '</div>' + note(d.note, n * 300 + 1300);
  };
  /* check: { h, items: [[text, tone, verdict, why]] } — a list of items, each judged */
  V.check = function (d, w) {
    if (d.items.length > 5) fail(w, 'check: at most 5 items');
    return (d.h ? '<div class="tjr-ch tjr-pop">' + d.h + '</div>' : '') + d.items.map(function (it, k) {
      if (it.length !== 4) fail(w, 'check item');
      return '<div class="tjr-ck ' + it[1] + ' tjr-pop"' + D(200 + k * 600) + '><span class="tjr-ct">' + it[0] + '</span>' +
        '<span class="tjr-cv tjr-pop"' + D(500 + k * 600) + '>' + it[2] + '</span><span class="tjr-cw">' + it[3] + '</span></div>';
    }).join('') + note(d.note, 600 + d.items.length * 600);
  };
  /* chain: { items: [[japanese, kana, english, tone]], on, note } — boxes joined by arrows (a status flow or phases) */
  V.chain = function (d, w) {
    var n = d.items.length;
    if (n < 2 || n > 6) fail(w, 'chain: 2-6 items');
    return '<div class="tjr-chain" style="--n:' + n + '">' + d.items.map(function (it, k) {
      var st = d.on === undefined || d.on < 0 ? '' : k === d.on ? ' tjr-on' : k < d.on ? ' tjr-past' : ' tjr-dim';
      return '<div class="tjr-cb ' + it[3] + st + ' tjr-pop"' + D(k * 330) + '><b>' + it[0] + '</b><span>' + it[1] + '</span><small>' + it[2] + '</small></div>';
    }).join('') + '</div>' + (d.sub ? '<div class="tjr-csub tjr-pop"' + D(n * 330 + 200) + '>' + d.sub + '</div>' : '') + note(d.note, n * 330 + 500);
  };
  /* thread: { items: [[name, role, tone, japanese, english, tag]], fresh } — a review thread */
  V.thread = function (d, w) {
    var n = d.items.length, f = d.fresh === undefined ? 1 : d.fresh;
    if (n > 4) fail(w, 'thread: at most 4 comments');
    return '<div class="tjr-thr">' + d.items.map(function (c, k) {
      var isNew = k >= n - f;
      return '<div class="tjr-cm ' + c[2] + (isNew ? ' tjr-pop' : '') + '"' + D(isNew ? (k - (n - f)) * 800 + 150 : 0) + '>' +
        '<div class="tjr-av">' + c[0].charAt(0) + '</div><div class="tjr-cmb"><div class="tjr-cmh"><b>' + c[0] + '</b><small>' + c[1] + '</small>' +
        (c[5] ? '<span class="tjr-tag">' + c[5] + '</span>' : '') + '</div><span class="tjr-jp">' + c[3] + '</span><span class="tjr-en">' + c[4] + '</span></div></div>';
    }).join('') + '</div>' + note(d.note, f * 800 + 400);
  };

  /* ---------- lesson builder ----------
     cfg: { level, key (short, unique: c1, m2 ...), id, title, pillar, file, tag, code: [lines], moral, t,
            steps: [{ at: [full note lines], say, head: S, v: view, d: data, wait, t }] } */
  var lesson = function (cfg) {
    var P = 'tjr-' + cfg.key, w = cfg.id;
    var at = finder(cfg.code, w);
    var ALL = [P + '-hd', P + '-mn', P + '-mo'];
    if (cfg.steps.length < 8 || cfg.steps.length > 10) fail(w, '8-10 steps');
    var steps = cfg.steps.map(function (st, k) {
      if (!V[st.v]) fail(w, 'no view ' + st.v);
      checkS(st.head, w);
      var html = V[st.v](st.d, w), last = k === cfg.steps.length - 1, head = J(st.head);
      return {
        line: at.apply(null, st.at), say: st.say, wait: st.wait || 4400,
        run: function (a) {
          a.text(P + '-hd', head);
          a.text(P + '-mn', html);
          a.rm(P + '-hd', TONES); a.add(P + '-hd', st.t || cfg.t || 'purple');
          paint(a, ALL, P + '-hd ' + P + '-mn' + (last ? ' ' + P + '-mo' : ''));
        }
      };
    });
    return {
      level: cfg.level, id: cfg.id, title: cfg.title, pillar: cfg.pillar, file: cfg.file, tag: cfg.tag,
      code: cfg.code.join('\n'),
      html: I(P + '-hd', 70, 12, '', { w: 660, cls: 'tjr-strip purple hidden' }) +
        I(P + '-mn', 20, 66, '', { w: 760, cls: 'hidden' }) +
        I(P + '-mo', 0, 400, '<span>' + cfg.moral + '</span>', { w: 800, cls: 'moral hidden' }),
      steps: steps
    };
  };
  window.TJR = { lesson: lesson, J: J, checkS: checkS, fail: fail };

  /* ================================================================= */
  var S = [];

  /* ======================= 1. Katakana tech words ======================= */
  /* sound tiles: [kana, sound, kind] — kind 'long' (ー) or 'dbl' (ッ) */
  var KT_SERVER = [['サ', 'sa'], ['ー', 'a', 'long'], ['バ', 'ba'], ['ー', 'a', 'long']];
  var KT_UPDATE = [['ア', 'a'], ['ッ', 'p', 'dbl'], ['プ', 'pu'], ['デ', 'de'], ['ー', 'e', 'long'], ['ト', 'to']];
  if (KT_SERVER.map(function (t) { return t[0]; }).join('') !== 'サーバー' || KT_UPDATE.map(function (t) { return t[0]; }).join('') !== 'アップデート') fail('tjr-katakana', 'tile data');
  S.push(lesson({
    level: 'core', key: 'c1', id: 'tjr-katakana', title: 'Katakana Tech Words', pillar: 'Vocabulary', file: 'katakana-tech.md',
    tag: 'Most new tech words reach Japanese as <b>katakana</b>: learn the sound rules and you can read サーバー, デプロイ or キャッシュ on sight.',
    moral: 'Sound it out, stretch ー, double ッ, then match it to the English word',
    code: [
      '# カタカナ語 · katakana loanwords',
      'Most new tech words arrive as katakana',
      'Read the sounds, then guess the English',
      '',
      '# Sound rules',
      'ー = long vowel: サーバー saabaa → server',
      'ッ = double the next consonant: アップ appu → up',
      'Extra vowels after consonants: ト to, ド do, ク ku',
      'New sounds: ティ ti · ディ di · ファ fa · ウェ we',
      'L and R are both ラ行: ログ log, リリース release',
      '',
      '# Everyday tech words',
      'サーバー server · データベース database',
      'ログイン log in · ログアウト log out',
      'デプロイ deploy · リポジトリ repository',
      'キャッシュ cache · セキュリティ security',
      '',
      '# Short forms',
      'アプリ app · インフラ infra',
      'パソコン PC · スマホ smartphone',
      '',
      '# False friends',
      'クレーム = complaint, not a claim',
      'フリーズ = the screen hangs (not cold)',
      '',
      '# Git words',
      'コミット · ブランチ · マージ · プルリクエスト'
    ],
    steps: [
      { at: ['# カタカナ語 · katakana loanwords', 'Most new tech words arrive as katakana', 'Read the sounds, then guess the English'],
        head: ['カタカナ語', 'かたかなご', 'katakanago', 'loanwords in katakana'],
        say: 'Open any Japanese admin screen and half the nouns are <b>English in katakana</b>. Read the sounds aloud and the word usually appears.',
        v: 'cards', d: { items: [
          { h: 'on a dashboard', t: 'blue', s: ['サーバー', '', 'sābā', 'server'] },
          { h: 'in a README', t: 'purple', s: ['データベース', '', 'dētabēsu', 'database'] },
          { h: 'on a button', t: 'green', s: ['ログイン', '', 'roguin', 'log in'] }],
          note: 'Sound first, meaning second: <b>dētabēsu</b> is just “database” said with Japanese sounds.' } },
      { at: ['ー = long vowel: サーバー saabaa → server'], head: ['長音 ー', 'ちょうおん', 'chōon', 'the long-vowel mark'],
        say: 'The bar <b>ー</b> stretches the vowel before it. English “-er” endings usually become <b>ー</b>: サーバー, ユーザー, フォルダー.',
        v: 'kana', d: { tiles: KT_SERVER, read: 'sa · aa · ba · aa → <b>sābā</b>', word: ['サーバー', '', 'sābā', 'server'],
          note: 'Also ユーザー (user) and コンピューター (computer).' } },
      { at: ['ッ = double the next consonant: アップ appu → up'], head: ['促音 ッ', 'そくおん', 'sokuon', 'the small tsu'],
        say: 'A small <b>ッ</b> is a short pause that doubles the next consonant. アップ is “appu”, so アップデート is <b>update</b>.',
        v: 'kana', d: { tiles: KT_UPDATE, read: 'a · (p) · pu · de · e · to → <b>appudēto</b>', word: ['アップデート', '', 'appudēto', 'update'],
          note: 'Same pause in チェック (check), キャッシュ (cache) and バックアップ (backup).' } },
      { at: ['Extra vowels after consonants: ト to, ド do, ク ku', 'New sounds: ティ ti · ディ di · ファ fa · ウェ we'], head: ['母音を足す', 'ぼいんをたす', 'boin o tasu', 'adding vowels'],
        say: 'Japanese has no bare consonants, so a vowel is added: deploy → <b>de-pu-ro-i</b>. Small kana make new sounds such as <b>ティ</b> (ti) and <b>ファ</b> (fa).',
        v: 'rows', d: { cols: ['katakana', 'sounds', 'English'], ct: ['purple', 'blue', 'green'], w: '1fr 1fr 1fr', rows: [
          [['デプロイ', ''], ['de-pu-ro-i', ''], ['deploy', '']],
          [['セキュリティ', ''], ['se-kyu-ri-ti', 'ティ = ti'], ['security', '']],
          [['ファイル', ''], ['fa-i-ru', 'ファ = fa'], ['file', '']],
          [['ウェブ', ''], ['we-bu', 'ウェ = we'], ['web', '']],
          [['ドキュメント', ''], ['do-kyu-me-n-to', ''], ['document', '']]] } },
      { at: ['L and R are both ラ行: ログ log, リリース release'], head: ['ラ行 = L と R', 'らぎょう', 'ra-gyō', 'one row for L and R'],
        say: 'L and R share one row, <b>ラ行</b>. ログ is “log”, リリース is “release”. When a word could be either, the context decides.',
        v: 'flow', d: { from: ['リリース', '', 'rirīsu', 'ri + rī + su'], via: ['L? R?', 'context decides'], to: ['リリース', '', 'release', 'a new version goes out'], t: 'amber',
          chips: ['ログ = log', 'ルール = rule', 'クラウド = cloud', 'ロール = role'] } },
      { at: ['# Short forms', 'アプリ app · インフラ infra', 'パソコン PC · スマホ smartphone'], head: ['省略語', 'しょうりゃくご', 'shōryakugo', 'shortened words'],
        say: 'Long loanwords get <b>cut short</b>, often to four sounds. Learn the short form: it is the one you will actually see.',
        v: 'rows', d: { cols: ['short form', 'from', 'meaning'], ct: ['purple', 'gray', 'green'], w: '1fr 1.3fr 1fr', rows: [
          [['アプリ', 'apuri'], ['アプリケーション', 'application'], ['app', '']],
          [['インフラ', 'infura'], ['インフラストラクチャー', 'infrastructure'], ['infra', '']],
          [['パソコン', 'pasokon'], ['パーソナルコンピューター', 'personal computer'], ['PC', '']],
          [['スマホ', 'sumaho'], ['スマートフォン', 'smartphone'], ['smartphone', '']]] } },
      { at: ['# False friends', 'クレーム = complaint, not a claim', 'フリーズ = the screen hangs (not cold)'], head: ['和製英語に注意', 'わせいえいごにちゅうい', 'wasei eigo ni chūi', 'watch for false friends'],
        say: 'Some loanwords changed meaning on the way. A <b>クレーム</b> is a customer complaint, and when an app <b>フリーズ</b>s it has hung.',
        v: 'cards', d: { items: [
          { h: 'looks like “claim”', t: 'red', s: ['クレーム', '', 'kurēmu', 'a complaint from a customer'] },
          { h: 'looks like “freeze”', t: 'red', s: ['フリーズする', '', 'furīzu suru', 'the screen hangs, stops responding'] },
          { h: 'looks like “smart”', t: 'amber', s: ['スマート', '', 'sumāto', 'slim, stylish (as well as clever)'] }] } },
      { at: ['# Everyday tech words', 'サーバー server · データベース database'], head: ['文で読む', 'ぶんでよむ', 'bun de yomu', 'reading it in a sentence'],
        say: 'In a real message, katakana nouns sit between small kana that do the grammar. Find the katakana first: they carry the topic.',
        v: 'split', d: { src: 'status bar of an app', segs: [
          ['アップデートを', '', 'the update', 'purple', 'katakana noun'], ['ダウンロード', '', 'download', 'purple', 'katakana noun'],
          ['しています', '', 'is doing', 'blue', 'grammar']], en: 'Downloading the update…',
          note: 'Katakana noun + <b>する</b> makes a verb: ダウンロードする = to download.' } },
      { at: ['# Git words', 'コミット · ブランチ · マージ · プルリクエスト'], head: ['Gitの言葉', 'ぎっとのことば', 'gitto no kotoba', 'Git words'],
        say: 'Try it: sound out the words a Japanese team uses every day in Git. Each one is the English word you already know.',
        v: 'rows', d: { cols: ['katakana', 'sounds', 'English'], ct: ['purple', 'blue', 'green'], w: '1fr 1fr 1fr', on: 3, rows: [
          [['コミット', ''], ['ko-mi-(t)-to', 'ッ doubles t'], ['commit', '']],
          [['ブランチ', ''], ['bu-ra-n-chi', 'ラ = L/R'], ['branch', '']],
          [['マージ', ''], ['mā-ji', 'ー long a'], ['merge', '']],
          [['プルリクエスト', ''], ['pu-ru-ri-ku-e-su-to', 'often プルリク'], ['pull request', '']]] } }
    ]
  }));

  /* ======================= 2. Kanji on buttons and menus ======================= */
  /* actions: [kanji, kana, English] */
  var UK_ACT1 = [['保存', 'ほぞん', 'save'], ['削除', 'さくじょ', 'delete'], ['編集', 'へんしゅう', 'edit'], ['検索', 'けんさく', 'search']];
  var UK_ACT2 = [['送信', 'そうしん', 'send · submit'], ['更新', 'こうしん', 'update · refresh'], ['登録', 'とうろく', 'register · sign up'],
    ['確認', 'かくにん', 'confirm · check'], ['取消', 'とりけし', 'cancel']];
  if (UK_ACT1.concat(UK_ACT2).some(function (r) { return r[0].length !== 2; })) fail('tjr-ui-kanji', 'every action word is two kanji');
  var ukRow = function (r) { return [[r[0], ''], [r[1], ''], [r[2], '']]; };
  S.push(lesson({
    level: 'core', key: 'c2', id: 'tjr-ui-kanji', title: 'Kanji on Buttons and Menus', pillar: 'Interface', file: 'ui-kanji.md',
    tag: 'About twenty <b>two-kanji words</b> run most Japanese screens: save, delete, edit, search, settings. Learn them and the UI opens up.',
    moral: 'Learn the two-kanji words, and always slow down for 削除 and 元に戻せません',
    code: [
      '# Kanji on screens · 画面の漢字',
      'Two-kanji words (熟語) carry most UI meaning',
      '',
      '# Actions · buttons',
      '保存 ほぞん save · 削除 さくじょ delete',
      '編集 へんしゅう edit · 検索 けんさく search',
      '送信 そうしん send · 更新 こうしん update',
      '登録 とうろく register · 確認 かくにん confirm',
      '取消 とりけし cancel (also キャンセル)',
      '',
      '# Places · menus',
      '設定 せってい settings · 一覧 いちらん list',
      '詳細 しょうさい details · 管理 かんり admin',
      '',
      '# Build longer words',
      '新規作成 = 新規 new + 作成 create',
      '一括削除 = 一括 all at once + 削除 delete',
      '',
      '# Danger words',
      '本当に削除しますか？ = Really delete?',
      'この操作は元に戻せません = cannot be undone'
    ],
    steps: [
      { at: ['# Kanji on screens · 画面の漢字', 'Two-kanji words (熟語) carry most UI meaning'], head: ['画面の漢字', 'がめんのかんじ', '', 'kanji on screens'],
        say: 'Here is a user admin screen from a fictional SaaS. Almost every label is a <b>two-kanji word</b>: these compounds (熟語) carry the meaning.',
        v: 'screen', d: { title: 'ユーザー管理 · Sorano Cloud', fields: [['一覧', '128 件'], ['詳細', '佐藤 花子'], ['設定', '通知: オン']],
          btns: [['新規作成', 'blue'], ['編集', 'gray'], ['削除', 'red']],
          calls: [['熟語 jukugo', 'purple', 'two kanji = one word, usually read with Chinese-style (on) readings'], ['件 ken', 'gray', 'counter for records: 128 件 = 128 records']] } },
      { at: ['# Actions · buttons', '保存 ほぞん save · 削除 さくじょ delete', '編集 へんしゅう edit · 検索 けんさく search'], head: ['操作ボタン ①', 'そうさぼたん', '', 'action buttons, part 1'],
        say: 'The four you meet first: <b>保存</b> save, <b>削除</b> delete, <b>編集</b> edit, <b>検索</b> search.',
        v: 'rows', d: { cols: ['button', 'reading', 'meaning'], ct: ['purple', 'blue', 'green'], w: '1fr 1fr 1fr', on: 1, rows: UK_ACT1.map(ukRow),
          note: '削除 is the one to stop for: it is usually the <b>red</b> button.' } },
      { at: ['送信 そうしん send · 更新 こうしん update', '登録 とうろく register · 確認 かくにん confirm', '取消 とりけし cancel (also キャンセル)'], head: ['操作ボタン ②', 'そうさぼたん', '', 'action buttons, part 2'],
        say: 'Five more: <b>送信</b> send, <b>更新</b> update or refresh, <b>登録</b> register, <b>確認</b> confirm, and <b>取消</b> cancel, often written キャンセル.',
        v: 'rows', d: { cols: ['button', 'reading', 'meaning'], ct: ['purple', 'blue', 'green'], w: '1fr 1fr 1fr', rows: UK_ACT2.map(ukRow) } },
      { at: ['# Places · menus', '設定 せってい settings · 一覧 いちらん list', '詳細 しょうさい details · 管理 かんり admin'], head: ['メニュー', '', 'menyū', 'menus and pages'],
        say: 'Menus name <b>places</b>: 設定 settings, 一覧 the list view, 詳細 the details page, 管理 admin or management.',
        v: 'cards', d: { items: [
          { h: 'settings', t: 'blue', s: ['設定', 'せってい', '', 'settings'] },
          { h: 'list view', t: 'purple', s: ['一覧', 'いちらん', '', 'list · overview'] },
          { h: 'one record', t: 'green', s: ['詳細', 'しょうさい', '', 'details'] },
          { h: 'admin area', t: 'amber', s: ['管理', 'かんり', '', 'management · admin'] }],
          note: '<b>管理者</b> (かんりしゃ) = administrator: the person error messages tell you to contact.' } },
      { at: ['# Build longer words', '新規作成 = 新規 new + 作成 create'], head: ['四字の言葉', 'よじのことば', '', 'four-kanji labels'],
        say: 'Long labels are two short words glued together. Split <b>新規作成</b> in the middle: 新規 (new) + 作成 (create).',
        v: 'split', d: { src: 'button', segs: [['新規', 'しんき', 'new', 'blue', 'word 1'], ['作成', 'さくせい', 'create', 'green', 'word 2']], en: 'Create new',
          note: 'Split four kanji <b>2 + 2</b> first: it works for most UI labels.' } },
      { at: ['一括削除 = 一括 all at once + 削除 delete'], head: ['一括削除', 'いっかつさくじょ', '', 'bulk delete'],
        say: 'Same trick: <b>一括</b> (all at once) + <b>削除</b> (delete) = delete everything you selected in one go. 一括 appears in 一括登録, 一括更新, 一括ダウンロード.',
        v: 'split', d: { src: 'button above a table', segs: [['一括', 'いっかつ', 'all at once', 'amber', 'how'], ['削除', 'さくじょ', 'delete', 'red', 'action']], en: 'Bulk delete (all selected rows)',
          note: 'A bulk action button deserves a second look before you press it.' } },
      { at: ['# Danger words', '本当に削除しますか？ = Really delete?', 'この操作は元に戻せません = cannot be undone'], head: ['確認ダイアログ', 'かくにんだいあろぐ', '', 'confirm dialog'],
        say: 'Before deleting, the app asks <b>本当に削除しますか？</b> “Do you really want to delete?” and warns that it <b>cannot be undone</b>.',
        v: 'screen', d: { title: '確認', icon: 'warn', msg: ['本当に削除しますか？', 'この操作は元に戻せません。'], btns: [['キャンセル', 'gray'], ['削除する', 'red', 1]],
          calls: [['本当に hontō ni', 'amber', 'really, truly: the app is double-checking'], ['元に戻せません', 'red', 'moto ni modosemasen: cannot be put back'], ['削除する', 'red', 'the red button is the destructive one']] } },
      { at: ['この操作は元に戻せません = cannot be undone'], head: ['元に戻せません', 'もとにもどせません', '', 'cannot be undone'],
        say: 'Take the warning apart: この (this) 操作 (operation) は (topic) 元に戻せ (can restore) ません (not).',
        v: 'split', d: { segs: [['この', '', 'this', 'gray'], ['操作は', 'そうさは', 'operation (topic)', 'blue'], ['元に', 'もとに', 'to the original', 'amber'],
          ['戻せ', 'もどせ', 'can put back', 'amber'], ['ません', '', 'not', 'red']], en: 'This action cannot be undone.' } },
      { at: ['保存 ほぞん save · 削除 さくじょ delete', '送信 そうしん send · 更新 こうしん update', '編集 へんしゅう edit · 検索 けんさく search'], head: ['やってみよう', '', '', 'your turn'], wait: 5400,
        say: 'Try it: which button word fits each message? Say it, then watch the answer drop in.',
        v: 'gap', d: { items: [
          ['変更を', '保存', 'しました。', 'へんこうを＿＿しました。', 'Your changes have been saved.'],
          ['メールを', '送信', 'しました。', 'めーるを＿＿しました。', 'The email has been sent.'],
          ['', '検索', '結果：0件', '＿＿けっか：ぜろけん', 'Search results: 0 records']] } }
    ]
  }));

  /* ======================= 3. Error messages ======================= */
  /* what happened: [pattern, kana, meaning, example, example meaning] */
  var EM_PAT = [
    ['〜に失敗しました', 'にしっぱいしました', 'failed to ~', '保存に失敗しました', 'saving failed'],
    ['〜できません', '', 'cannot ~', '接続できません', 'cannot connect'],
    ['〜が見つかりません', 'がみつかりません', '~ not found', 'ファイルが見つかりません', 'file not found'],
    ['〜が無効です', 'がむこうです', '~ is invalid', 'トークンが無効です', 'the token is invalid'],
    ['〜が正しくありません', 'がただしくありません', '~ is not correct', '形式が正しくありません', 'wrong format']
  ];
  if (EM_PAT.length !== 5) fail('tjr-error-messages', 'pattern data');
  S.push(lesson({
    level: 'core', key: 'c3', id: 'tjr-error-messages', title: 'Reading Error Messages', pillar: 'Errors', file: 'error-messages.md',
    tag: 'Japanese error messages follow a few fixed patterns. Find <b>what</b>, <b>what happened</b> and <b>what to do</b>, and any error becomes readable.',
    moral: 'Find the noun, the “what happened” ending, and the ください request',
    code: [
      '# Error message patterns · エラーメッセージ',
      'Find three parts: WHAT · WHAT HAPPENED · WHAT TO DO',
      '',
      '# What happened',
      '〜に失敗しました = failed to ~',
      '〜できません = cannot ~',
      '〜が見つかりません = ~ not found',
      '〜が無効です = ~ is invalid',
      '〜が正しくありません = ~ is not correct',
      '',
      '# What to do',
      '〜してください = please ~',
      'しばらくしてから = after a while',
      'もう一度お試しください = please try again',
      '管理者にお問い合わせください = contact your admin',
      '',
      '# Key nouns',
      '接続 せつぞく connection · 認証 にんしょう authentication',
      '権限 けんげん permission · 入力 にゅうりょく input',
      '',
      '# Read it like a log line',
      'Error code first: E1023, 404',
      'Then the noun before が / に / を'
    ],
    steps: [
      { at: ['# Error message patterns · エラーメッセージ', 'Find three parts: WHAT · WHAT HAPPENED · WHAT TO DO'], head: ['エラーメッセージ', '', 'erā messēji', 'error message'],
        say: 'A typical error dialog. Do not read it word by word: look for three parts, <b>what</b>, <b>what happened</b>, and <b>what to do</b>.',
        v: 'screen', d: { title: 'エラー', icon: 'err', msg: ['ファイルの保存に失敗しました。', 'しばらくしてから、もう一度お試しください。'], btns: [['OK', 'blue', 1]],
          calls: [['WHAT', 'blue', 'ファイルの保存: saving the file'], ['WHAT HAPPENED', 'red', '失敗しました: failed'], ['WHAT TO DO', 'green', 'もう一度お試しください: please try again']] } },
      { at: ['〜に失敗しました = failed to ~'], head: ['〜に失敗しました', 'にしっぱいしました', '', 'failed to ~'],
        say: 'The first line splits cleanly. The noun before <b>に</b> is the thing that failed; <b>失敗しました</b> is “failed”.',
        v: 'split', d: { src: 'line 1', segs: [['ファイルの', '', 'of the file', 'blue', 'WHAT'], ['保存に', 'ほぞんに', 'in saving', 'blue', 'WHAT'], ['失敗しました', 'しっぱいしました', 'failed', 'red', 'HAPPENED']],
          en: 'Failed to save the file.' } },
      { at: ['# What happened', '〜に失敗しました = failed to ~', '〜できません = cannot ~', '〜が見つかりません = ~ not found', '〜が無効です = ~ is invalid', '〜が正しくありません = ~ is not correct'],
        head: ['何が起きた？', 'なにがおきた', '', 'what happened?'],
        say: 'Five endings cover most errors: <b>failed</b>, <b>cannot</b>, <b>not found</b>, <b>invalid</b> and <b>not correct</b>.',
        v: 'rows', d: { cols: ['ending', 'meaning', 'example'], ct: ['red', 'green', 'blue'], w: '1.25fr 0.8fr 1.4fr',
          rows: EM_PAT.map(function (p) { return [[p[0], p[1]], [p[2], ''], [p[3], p[4]]]; }) } },
      { at: ['# Key nouns', '接続 せつぞく connection · 認証 にんしょう authentication', '権限 けんげん permission · 入力 にゅうりょく input'], head: ['よく出る名詞', 'よくでるめいし', '', 'nouns you will see often'],
        say: 'Four nouns tell you <b>where</b> to look: 接続 connection, 認証 authentication, 権限 permission, 入力 input.',
        v: 'cards', d: { items: [
          { h: 'network', t: 'blue', s: ['接続', 'せつぞく', '', 'connection'] },
          { h: 'login', t: 'purple', s: ['認証', 'にんしょう', '', 'authentication'] },
          { h: 'access', t: 'amber', s: ['権限', 'けんげん', '', 'permission · rights'] },
          { h: 'form', t: 'green', s: ['入力', 'にゅうりょく', '', 'input · entry'] }],
          note: 'The noun points to the fix: network, login, access rights or the form.' } },
      { at: ['〜できません = cannot ~', '接続 せつぞく connection · 認証 にんしょう authentication'], head: ['〜できません', '', '', 'cannot ~'],
        say: 'Noun + <b>できません</b> means “cannot do”. Here the target sits before <b>に</b>: the server.',
        v: 'split', d: { src: 'toast message', segs: [['サーバーに', '', 'to the server', 'blue', 'WHAT'], ['接続', 'せつぞく', 'connect', 'blue', 'WHAT'], ['できません', '', 'cannot', 'red', 'HAPPENED']],
          en: 'Cannot connect to the server.' } },
      { at: ['# What to do', '〜してください = please ~', 'しばらくしてから = after a while', 'もう一度お試しください = please try again'], head: ['どうすればいい？', '', '', 'what should I do?'],
        say: 'The second line is the request. Everything ending in <b>ください</b> is something to do; しばらくしてから means “after a while”.',
        v: 'split', d: { src: 'line 2', segs: [['しばらくしてから', '', 'after a while', 'amber', 'WHEN'], ['もう一度', 'もういちど', 'once more', 'amber', 'HOW'], ['お試しください', 'おためしください', 'please try', 'green', 'DO']],
          en: 'Please wait a moment and try again.' } },
      { at: ['〜が正しくありません = ~ is not correct'], head: ['ログインエラー', '', 'roguin erā', 'login error'],
        say: 'A login error says <b>または</b>, “or”: email or password is wrong. It is vague on purpose, so attackers cannot learn which accounts exist.',
        v: 'screen', d: { title: 'ログイン', icon: 'err', msg: ['メールアドレスまたはパスワードが', '正しくありません。'],
          fields: [['メールアドレス', 'aoki@example.jp'], ['パスワード', '••••••••']], btns: [['ログイン', 'blue']],
          calls: [['または mata wa', 'amber', 'or: it will not tell you which one is wrong'], ['正しくありません', 'red', 'tadashiku arimasen: is not correct']] } },
      { at: ['管理者にお問い合わせください = contact your admin', '権限 けんげん permission · 入力 にゅうりょく input'], head: ['次の一手', 'つぎのいって', '', 'the next move'],
        say: 'Now sort real messages by the fix they need. The noun and the ending together tell you what to do next.',
        v: 'check', d: { items: [
          ['この操作を行う<b>権限</b>がありません。', 'amber', 'no permission', 'ask the admin for access rights'],
          ['<b>入力</b>内容に誤りがあります。', 'green', 'bad input', 'fix the highlighted form fields'],
          ['セッションの有効期限が切れました。', 'purple', 'session expired', 'log in again'],
          ['<b>接続</b>がタイムアウトしました。', 'blue', 'timed out', 'wait, then retry']] } },
      { at: ['# Read it like a log line', 'Error code first: E1023, 404', 'Then the noun before が / に / を'], head: ['コード付きのエラー', 'こーどつきのえらー', '', 'an error with a code'],
        say: 'Command-line tools add a <b>code</b>. Read the code first (you can search it), then the noun, then the ending.',
        v: 'doc', d: { kind: 'terminal', term: 1, title: '$ kumo deploy', on: ['cd', 'nn', 'ed'],
          lines: [[['エラー '], ['E1023', 'cd'], [': ']], [['設定ファイル', 'nn'], ['が'], ['見つかりません', 'ed']], [['(config.yml)']]],
          keys: { cd: ['code', 'gray', 'E1023: search the docs for it'], nn: ['設定ファイル settei fairu', 'blue', 'the config file'], ed: ['見つかりません', 'red', 'mitsukarimasen: not found'] } } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tjr-katakana': {
      facts: [['ー (長音)', 'Long vowel: サーバー = sābā (server)'], ['ッ (促音)', 'Small tsu doubles the next consonant: アップ = appu (up)'],
        ['ティ · ディ · ファ', 'Small kana build sounds Japanese lacks: セキュリティ, ディスク, ファイル'], ['ラ行', 'One row for L and R: ログ (log), リリース (release)'],
        ['Short forms', 'アプリ (app), インフラ (infra), スマホ (smartphone), プルリク (pull request)']],
      pitfalls: ['Reading every katakana word as English: クレーム is a complaint, not a claim.', 'Ignoring ー: ユーザ and ユーザー are the same word (both spellings appear in docs).',
        'Expecting one fixed spelling: サーバ / サーバー and フォルダ / フォルダー both exist; teams pick a style guide.'],
      uses: ['Reading dashboards, admin consoles and cloud console menus in Japanese.', 'Following Japanese README files, where most nouns are katakana.', 'Talking with a Japanese team: the katakana form is what people say aloud.'],
      interview: [{ q: 'A Japanese colleague says the バッチ is フリーズ-ing. What do they mean?', a: 'The batch job (バッチ) has hung and stopped responding; フリーズ means the process or screen froze, not anything to do with cold.' }]
    },
    'tjr-ui-kanji': {
      facts: [['熟語 jukugo', 'A word written with two or more kanji, e.g. 保存 (save)'], ['保存 · 削除 · 編集', 'save · delete · edit'],
        ['送信 · 更新 · 登録', 'send · update · register'], ['設定 · 一覧 · 詳細', 'settings · list · details'], ['元に戻せません', 'cannot be undone']],
      pitfalls: ['Confusing 更新 (update, refresh) with 変更 (change): both appear, 更新 is the usual button word.', 'Missing that 一括 (bulk) applies the action to every selected row.',
        'Pressing the coloured button by habit: in Japanese dialogs the destructive 削除 button is often red, but the order of buttons varies.'],
      uses: ['Using a Japanese SaaS or admin console without a translation plug-in.', 'Testing a Japanese UI: checking button labels against the spec.', 'Writing UI labels for a Japanese release.'],
      interview: [{ q: 'You see 一括削除 next to a table. What does it do and what do you check first?', a: 'It deletes every selected row in one go (一括 = all at once, 削除 = delete). Check which rows are selected and whether the action can be undone.' }]
    },
    'tjr-error-messages': {
      facts: [['〜に失敗しました', 'failed to ~'], ['〜できません', 'cannot ~'], ['〜が見つかりません', '~ not found'], ['〜が無効です', '~ is invalid'],
        ['お試しください · お問い合わせください', 'please try · please contact (polite requests)']],
      pitfalls: ['Reading の as “not”: ファイルの保存 is “saving of the file”.', 'Assuming 無効 always means broken: it also means “disabled” (無効にする = turn off).',
        'Expecting a login error to say which field is wrong: または (or) is vague on purpose.'],
      uses: ['Triage: knowing within seconds whether an error is network, login, permission or input.', 'Writing a bug ticket that quotes the exact Japanese message and its meaning.', 'Reviewing error text in a Japanese UI for clarity.'],
      interview: [{ q: 'A user sends you 「この操作を行う権限がありません」. What is wrong?', a: 'They do not have permission (権限) for that action. Check their role or ask an admin to grant access; it is not a bug in the feature itself.' }]
    }
  });
})();
