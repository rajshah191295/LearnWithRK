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
    level: 'core', key: 'c1', id: 'tjr-katakana', title: 'カタカナのIT用語', pillar: '語彙', file: 'katakana-tech.md',
    tag: '新しいIT用語の多くは<b>カタカナ</b>で日本語に入ってきます。音のルールを覚えれば、サーバー、デプロイ、キャッシュがひと目で読めます。',
    moral: '声に出して読み、ーで伸ばし、ッで詰めて、英語の単語に結びつけましょう',
    code: [
      '# カタカナ語 · 外来語',
      '新しいIT用語の多くはカタカナで入ってくる',
      '音を読んでから、元の英語を推測する',
      '',
      '# 音のルール',
      'ー = 長音：サーバー saabaa → server',
      'ッ = 次の子音を重ねる：アップ appu → up',
      '子音のあとに母音を足す：ト to、ド do、ク ku',
      '新しい音：ティ ti · ディ di · ファ fa · ウェ we',
      'L も R も ラ行：ログ log、リリース release',
      '',
      '# よく使うIT用語',
      'サーバー server · データベース database',
      'ログイン log in · ログアウト log out',
      'デプロイ deploy · リポジトリ repository',
      'キャッシュ cache · セキュリティ security',
      '',
      '# 省略語',
      'アプリ app · インフラ infra',
      'パソコン PC · スマホ smartphone',
      '',
      '# 意味がずれた言葉',
      'クレーム = 苦情（claim の意味ではない）',
      'フリーズ = 画面が固まる（寒さとは無関係）',
      '',
      '# Git の言葉',
      'コミット · ブランチ · マージ · プルリクエスト'
    ],
    steps: [
      { at: ['# カタカナ語 · 外来語', '新しいIT用語の多くはカタカナで入ってくる', '音を読んでから、元の英語を推測する'],
        head: ['カタカナ語', 'かたかなご', 'katakanago', 'loanwords in katakana'],
        say: '日本語の管理画面を開くと、名詞の半分は<b>カタカナの英語</b>です。音を声に出して読めば、たいてい元の単語が見えてきます。',
        v: 'cards', d: { items: [
          { h: 'ダッシュボードで', t: 'blue', s: ['サーバー', '', 'sābā', 'server'] },
          { h: 'README で', t: 'purple', s: ['データベース', '', 'dētabēsu', 'database'] },
          { h: 'ボタンで', t: 'green', s: ['ログイン', '', 'roguin', 'log in'] }],
          note: 'まず音、次に意味：<b>dētabēsu</b> は「database」を日本語の音で言っただけです。' } },
      { at: ['ー = 長音：サーバー saabaa → server'], head: ['長音 ー', 'ちょうおん', 'chōon', 'the long-vowel mark'],
        say: '棒 <b>ー</b> は直前の母音を伸ばします。英語の「-er」の語尾はたいてい <b>ー</b> になります：サーバー、ユーザー、フォルダー。',
        v: 'kana', d: { tiles: KT_SERVER, read: 'sa · aa · ba · aa → <b>sābā</b>', word: ['サーバー', '', 'sābā', 'server'],
          note: 'ほかに ユーザー (user)、コンピューター (computer) も。' } },
      { at: ['ッ = 次の子音を重ねる：アップ appu → up'], head: ['促音 ッ', 'そくおん', 'sokuon', 'the small tsu'],
        say: '小さい <b>ッ</b> は短い間で、次の子音を重ねます。アップ は「appu」なので、アップデート は <b>update</b> です。',
        v: 'kana', d: { tiles: KT_UPDATE, read: 'a · (p) · pu · de · e · to → <b>appudēto</b>', word: ['アップデート', '', 'appudēto', 'update'],
          note: 'チェック (check)、キャッシュ (cache)、バックアップ (backup) も同じ詰まる音です。' } },
      { at: ['子音のあとに母音を足す：ト to、ド do、ク ku', '新しい音：ティ ti · ディ di · ファ fa · ウェ we'], head: ['母音を足す', 'ぼいんをたす', 'boin o tasu', 'adding vowels'],
        say: '日本語には子音だけの音がないので母音を足します：deploy → <b>de-pu-ro-i</b>。小さいカナで <b>ティ</b> (ti) や <b>ファ</b> (fa) のような新しい音を作ります。',
        v: 'rows', d: { cols: ['カタカナ', '音', '英語'], ct: ['purple', 'blue', 'green'], w: '1fr 1fr 1fr', rows: [
          [['デプロイ', ''], ['de-pu-ro-i', ''], ['deploy', '']],
          [['セキュリティ', ''], ['se-kyu-ri-ti', 'ティ = ti'], ['security', '']],
          [['ファイル', ''], ['fa-i-ru', 'ファ = fa'], ['file', '']],
          [['ウェブ', ''], ['we-bu', 'ウェ = we'], ['web', '']],
          [['ドキュメント', ''], ['do-kyu-me-n-to', ''], ['ドキュメント', '']]] } },
      { at: ['L も R も ラ行：ログ log、リリース release'], head: ['ラ行 = L と R', 'らぎょう', 'ra-gyō', 'one row for L and R'],
        say: 'L と R は同じ <b>ラ行</b> です。ログ は「log」、リリース は「release」。どちらとも取れる語は文脈で決まります。',
        v: 'flow', d: { from: ['リリース', '', 'rirīsu', 'ri + rī + su'], via: ['L? R?', '文脈で決まる'], to: ['リリース', '', 'release', 'a new version goes out'], t: 'amber',
          chips: ['ログ = log', 'ルール = rule', 'クラウド = cloud', 'ロール = role'] } },
      { at: ['# 省略語', 'アプリ app · インフラ infra', 'パソコン PC · スマホ smartphone'], head: ['省略語', 'しょうりゃくご', 'shōryakugo', 'shortened words'],
        say: '長い外来語は、よく4音ほどに<b>短縮</b>されます。実際に目にするのは短い形なので、そちらを覚えましょう。',
        v: 'rows', d: { cols: ['省略形', '元の語', '意味'], ct: ['purple', 'gray', 'green'], w: '1fr 1.3fr 1fr', rows: [
          [['アプリ', 'apuri'], ['アプリケーション', 'application'], ['app', '']],
          [['インフラ', 'infura'], ['インフラストラクチャー', 'infrastructure'], ['infra', '']],
          [['パソコン', 'pasokon'], ['パーソナルコンピューター', 'personal computer'], ['PC', '']],
          [['スマホ', 'sumaho'], ['スマートフォン', 'smartphone'], ['smartphone', '']]] } },
      { at: ['# 意味がずれた言葉', 'クレーム = 苦情（claim の意味ではない）', 'フリーズ = 画面が固まる（寒さとは無関係）'], head: ['和製英語に注意', 'わせいえいごにちゅうい', 'wasei eigo ni chūi', 'watch for false friends'],
        say: '途中で意味が変わった外来語もあります。<b>クレーム</b> は顧客の苦情、アプリが <b>フリーズ</b> したら固まって動かない状態です。',
        v: 'cards', d: { items: [
          { h: '「claim」に見える', t: 'red', s: ['クレーム', '', 'kurēmu', 'a complaint from a customer'] },
          { h: '「freeze」に見える', t: 'red', s: ['フリーズする', '', 'furīzu suru', 'the screen hangs, stops responding'] },
          { h: '「smart」に見える', t: 'amber', s: ['スマート', '', 'sumāto', 'slim, stylish (as well as clever)'] }] } },
      { at: ['# よく使うIT用語', 'サーバー server · データベース database'], head: ['文で読む', 'ぶんでよむ', 'bun de yomu', 'reading it in a sentence'],
        say: '実際のメッセージでは、カタカナの名詞の間に文法を担うひらがなが入ります。まずカタカナを見つけましょう。それが話題を表します。',
        v: 'split', d: { src: 'アプリのステータスバー', segs: [
          ['アップデートを', '', 'the update', 'purple', 'katakana noun'], ['ダウンロード', '', 'download', 'purple', 'katakana noun'],
          ['しています', '', 'is doing', 'blue', 'grammar']], en: 'Downloading the update…',
          note: 'カタカナの名詞 + <b>する</b> で動詞になります：ダウンロードする = to download。' } },
      { at: ['# Git の言葉', 'コミット · ブランチ · マージ · プルリクエスト'], head: ['Gitの言葉', 'ぎっとのことば', 'gitto no kotoba', 'Git words'],
        say: 'やってみよう：日本のチームが Git で毎日使う言葉を声に出して読みましょう。どれも知っている英単語です。',
        v: 'rows', d: { cols: ['カタカナ', '音', '英語'], ct: ['purple', 'blue', 'green'], w: '1fr 1fr 1fr', on: 3, rows: [
          [['コミット', ''], ['ko-mi-(t)-to', 'ッ で t を重ねる'], ['commit', '']],
          [['ブランチ', ''], ['bu-ra-n-chi', 'ラ = L/R'], ['branch', '']],
          [['マージ', ''], ['mā-ji', 'ー で a を伸ばす'], ['merge', '']],
          [['プルリクエスト', ''], ['pu-ru-ri-ku-e-su-to', 'よく プルリク と略す'], ['pull request', '']]] } }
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
    level: 'core', key: 'c2', id: 'tjr-ui-kanji', title: 'ボタンとメニューの漢字', pillar: '画面', file: 'ui-kanji.md',
    tag: '日本語の画面の大部分は、約20の<b>二字熟語</b>で動いています。保存、削除、編集、検索、設定。これを覚えれば画面が読めるようになります。',
    moral: '二字熟語を覚え、削除 と 元に戻せません では必ず手を止めましょう',
    code: [
      '# 画面の漢字',
      '二字の言葉（熟語）が画面の意味の大半を担う',
      '',
      '# 操作 · ボタン',
      '保存 ほぞん save · 削除 さくじょ delete',
      '編集 へんしゅう edit · 検索 けんさく search',
      '送信 そうしん send · 更新 こうしん update',
      '登録 とうろく register · 確認 かくにん confirm',
      '取消 とりけし cancel (also キャンセル)',
      '',
      '# 場所 · メニュー',
      '設定 せってい settings · 一覧 いちらん list',
      '詳細 しょうさい details · 管理 かんり admin',
      '',
      '# 長い言葉を組み立てる',
      '新規作成 = 新規 new + 作成 create',
      '一括削除 = 一括 all at once + 削除 delete',
      '',
      '# 危険な言葉',
      '本当に削除しますか？ = Really delete?',
      'この操作は元に戻せません = cannot be undone'
    ],
    steps: [
      { at: ['# 画面の漢字', '二字の言葉（熟語）が画面の意味の大半を担う'], head: ['画面の漢字', 'がめんのかんじ', '', 'kanji on screens'],
        say: '架空の SaaS のユーザー管理画面です。ラベルのほとんどが<b>二字熟語</b>で、この熟語が意味を担っています。',
        v: 'screen', d: { title: 'ユーザー管理 · Sorano Cloud', fields: [['一覧', '128 件'], ['詳細', '佐藤 花子'], ['設定', '通知: オン']],
          btns: [['新規作成', 'blue'], ['編集', 'gray'], ['削除', 'red']],
          calls: [['熟語 jukugo', 'purple', '漢字二字で一語。ふつうは音読みで読む'], ['件 ken', 'gray', 'レコードの数え方：128 件 = 128 records']] } },
      { at: ['# 操作 · ボタン', '保存 ほぞん save · 削除 さくじょ delete', '編集 へんしゅう edit · 検索 けんさく search'], head: ['操作ボタン ①', 'そうさぼたん', '', 'action buttons, part 1'],
        say: '最初に出会う四つ：<b>保存</b> save、<b>削除</b> delete、<b>編集</b> edit、<b>検索</b> search。',
        v: 'rows', d: { cols: ['ボタン', '読み', '意味'], ct: ['purple', 'blue', 'green'], w: '1fr 1fr 1fr', on: 1, rows: UK_ACT1.map(ukRow),
          note: '手を止めるべきは 削除 です。たいてい<b>赤い</b>ボタンです。' } },
      { at: ['送信 そうしん send · 更新 こうしん update', '登録 とうろく register · 確認 かくにん confirm', '取消 とりけし cancel (also キャンセル)'], head: ['操作ボタン ②', 'そうさぼたん', '', 'action buttons, part 2'],
        say: 'さらに五つ：<b>送信</b> send、<b>更新</b> update / refresh、<b>登録</b> register、<b>確認</b> confirm、<b>取消</b> cancel（よく キャンセル と書く）。',
        v: 'rows', d: { cols: ['ボタン', '読み', '意味'], ct: ['purple', 'blue', 'green'], w: '1fr 1fr 1fr', rows: UK_ACT2.map(ukRow) } },
      { at: ['# 場所 · メニュー', '設定 せってい settings · 一覧 いちらん list', '詳細 しょうさい details · 管理 かんり admin'], head: ['メニュー', '', 'menyū', 'menus and pages'],
        say: 'メニューは<b>場所</b>の名前です：設定 settings、一覧 list view、詳細 details page、管理 admin / management。',
        v: 'cards', d: { items: [
          { h: '設定', t: 'blue', s: ['設定', 'せってい', '', '設定'] },
          { h: '一覧表示', t: 'purple', s: ['一覧', 'いちらん', '', 'list · overview'] },
          { h: '1件のレコード', t: 'green', s: ['詳細', 'しょうさい', '', 'details'] },
          { h: '管理エリア', t: 'amber', s: ['管理', 'かんり', '', 'management · admin'] }],
          note: '<b>管理者</b>（かんりしゃ）= administrator：エラーメッセージが「問い合わせて」と言う相手です。' } },
      { at: ['# 長い言葉を組み立てる', '新規作成 = 新規 new + 作成 create'], head: ['四字の言葉', 'よじのことば', '', 'four-kanji labels'],
        say: '長いラベルは短い二語をつなげたものです。<b>新規作成</b> は真ん中で分けます：新規 (new) + 作成 (create)。',
        v: 'split', d: { src: 'ボタン', segs: [['新規', 'しんき', 'new', 'blue', 'word 1'], ['作成', 'さくせい', 'create', 'green', 'word 2']], en: 'Create new',
          note: '四字はまず <b>2 + 2</b> に分けましょう。ほとんどの画面ラベルで使えます。' } },
      { at: ['一括削除 = 一括 all at once + 削除 delete'], head: ['一括削除', 'いっかつさくじょ', '', 'bulk delete'],
        say: '同じ方法で：<b>一括</b> (all at once) + <b>削除</b> (delete) = 選んだものを一度に全部削除。一括 は 一括登録、一括更新、一括ダウンロード にも出てきます。',
        v: 'split', d: { src: '表の上のボタン', segs: [['一括', 'いっかつ', 'all at once', 'amber', 'how'], ['削除', 'さくじょ', 'delete', 'red', 'action']], en: 'Bulk delete (all selected rows)',
          note: '一括操作のボタンは、押す前にもう一度確認しましょう。' } },
      { at: ['# 危険な言葉', '本当に削除しますか？ = Really delete?', 'この操作は元に戻せません = cannot be undone'], head: ['確認ダイアログ', 'かくにんだいあろぐ', '', 'confirm dialog'],
        say: '削除の前に、アプリは <b>本当に削除しますか？</b> と聞き、<b>元に戻せない</b>ことを警告します。',
        v: 'screen', d: { title: '確認', icon: 'warn', msg: ['本当に削除しますか？', 'この操作は元に戻せません。'], btns: [['キャンセル', 'gray'], ['削除する', 'red', 1]],
          calls: [['本当に hontō ni', 'amber', 'really, truly：アプリが念を押している'], ['元に戻せません', 'red', 'moto ni modosemasen：元に戻せない'], ['削除する', 'red', '赤いボタンが取り返しのつかない操作']] } },
      { at: ['この操作は元に戻せません = cannot be undone'], head: ['元に戻せません', 'もとにもどせません', '', 'cannot be undone（元に戻せない）'],
        say: '警告を分解しましょう：この (this) 操作 (operation) は (topic) 元に戻せ (can restore) ません (not)。',
        v: 'split', d: { segs: [['この', '', 'this', 'gray'], ['操作は', 'そうさは', 'operation (topic)', 'blue'], ['元に', 'もとに', 'to the original', 'amber'],
          ['戻せ', 'もどせ', 'can put back', 'amber'], ['ません', '', 'not', 'red']], en: 'This action cannot be undone.' } },
      { at: ['保存 ほぞん save · 削除 さくじょ delete', '送信 そうしん send · 更新 こうしん update', '編集 へんしゅう edit · 検索 けんさく search'], head: ['やってみよう', '', '', 'your turn'], wait: 5400,
        say: 'やってみよう：それぞれのメッセージに合うボタンの言葉は？ 言ってから、答えが入るのを見ましょう。',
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
    level: 'core', key: 'c3', id: 'tjr-error-messages', title: 'エラーメッセージを読む', pillar: 'エラー', file: 'error-messages.md',
    tag: '日本語のエラーメッセージはいくつかの決まった型に従います。<b>何が</b>、<b>どうなったか</b>、<b>どうすればいいか</b>を見つければ、どんなエラーも読めます。',
    moral: '名詞、「どうなったか」の文末、そして ください の依頼を見つけましょう',
    code: [
      '# エラーメッセージの型',
      '三つの部分を探す：WHAT · WHAT HAPPENED · WHAT TO DO',
      '',
      '# どうなったか',
      '〜に失敗しました = failed to ~',
      '〜できません = cannot ~',
      '〜が見つかりません = ~ not found',
      '〜が無効です = ~ is invalid',
      '〜が正しくありません = ~ is not correct',
      '',
      '# どうすればいいか',
      '〜してください = please ~',
      'しばらくしてから = after a while',
      'もう一度お試しください = please try again',
      '管理者にお問い合わせください = contact your admin',
      '',
      '# 重要な名詞',
      '接続 せつぞく connection · 認証 にんしょう authentication',
      '権限 けんげん permission · 入力 にゅうりょく input',
      '',
      '# ログのように読む',
      'まずエラーコード：E1023、404',
      '次に が / に / を の前の名詞'
    ],
    steps: [
      { at: ['# エラーメッセージの型', '三つの部分を探す：WHAT · WHAT HAPPENED · WHAT TO DO'], head: ['エラーメッセージ', '', 'erā messēji', 'error message'],
        say: 'よくあるエラーダイアログです。一語ずつ読まずに、<b>何が</b>、<b>どうなったか</b>、<b>どうすればいいか</b>の三つを探しましょう。',
        v: 'screen', d: { title: 'エラー', icon: 'err', msg: ['ファイルの保存に失敗しました。', 'しばらくしてから、もう一度お試しください。'], btns: [['OK', 'blue', 1]],
          calls: [['WHAT', 'blue', 'ファイルの保存：saving the file'], ['WHAT HAPPENED', 'red', '失敗しました：failed'], ['WHAT TO DO', 'green', 'もう一度お試しください：please try again']] } },
      { at: ['〜に失敗しました = failed to ~'], head: ['〜に失敗しました', 'にしっぱいしました', '', 'failed to ~'],
        say: '1行目はきれいに分かれます。<b>に</b> の前の名詞が失敗したもの、<b>失敗しました</b> は「failed」です。',
        v: 'split', d: { src: '1行目', segs: [['ファイルの', '', 'of the file', 'blue', 'WHAT'], ['保存に', 'ほぞんに', 'in saving', 'blue', 'WHAT'], ['失敗しました', 'しっぱいしました', 'failed', 'red', 'HAPPENED']],
          en: 'Failed to save the file.' } },
      { at: ['# どうなったか', '〜に失敗しました = failed to ~', '〜できません = cannot ~', '〜が見つかりません = ~ not found', '〜が無効です = ~ is invalid', '〜が正しくありません = ~ is not correct'],
        head: ['何が起きた？', 'なにがおきた', '', 'what happened?'],
        say: 'ほとんどのエラーは五つの文末で表せます：<b>失敗</b>、<b>できない</b>、<b>見つからない</b>、<b>無効</b>、<b>正しくない</b>。',
        v: 'rows', d: { cols: ['文末', '意味', '例'], ct: ['red', 'green', 'blue'], w: '1.25fr 0.8fr 1.4fr',
          rows: EM_PAT.map(function (p) { return [[p[0], p[1]], [p[2], ''], [p[3], p[4]]]; }) } },
      { at: ['# 重要な名詞', '接続 せつぞく connection · 認証 にんしょう authentication', '権限 けんげん permission · 入力 にゅうりょく input'], head: ['よく出る名詞', 'よくでるめいし', '', 'nouns you will see often'],
        say: '四つの名詞が<b>どこを</b>見ればいいかを教えてくれます：接続 connection、認証 authentication、権限 permission、入力 input。',
        v: 'cards', d: { items: [
          { h: 'ネットワーク', t: 'blue', s: ['接続', 'せつぞく', '', 'connection'] },
          { h: 'ログイン', t: 'purple', s: ['認証', 'にんしょう', '', 'authentication'] },
          { h: 'アクセス', t: 'amber', s: ['権限', 'けんげん', '', 'permission · rights'] },
          { h: 'フォーム', t: 'green', s: ['入力', 'にゅうりょく', '', 'input · entry'] }],
          note: '名詞が直す場所を示します：ネットワーク、ログイン、アクセス権、フォーム。' } },
      { at: ['〜できません = cannot ~', '接続 せつぞく connection · 認証 にんしょう authentication'], head: ['〜できません', '', '', 'cannot ~'],
        say: '名詞 + <b>できません</b> は「できない」。ここでは対象が <b>に</b> の前にあります：サーバー。',
        v: 'split', d: { src: 'トースト通知', segs: [['サーバーに', '', 'to the server', 'blue', 'WHAT'], ['接続', 'せつぞく', 'connect', 'blue', 'WHAT'], ['できません', '', 'cannot', 'red', 'HAPPENED']],
          en: 'Cannot connect to the server.' } },
      { at: ['# どうすればいいか', '〜してください = please ~', 'しばらくしてから = after a while', 'もう一度お試しください = please try again'], head: ['どうすればいい？', '', '', 'what should I do?'],
        say: '2行目は依頼です。<b>ください</b> で終わるものはすべて「すること」。しばらくしてから は「after a while」です。',
        v: 'split', d: { src: '2行目', segs: [['しばらくしてから', '', 'after a while', 'amber', 'WHEN'], ['もう一度', 'もういちど', 'once more', 'amber', 'HOW'], ['お試しください', 'おためしください', 'please try', 'green', 'DO']],
          en: 'Please wait a moment and try again.' } },
      { at: ['〜が正しくありません = ~ is not correct'], head: ['ログインエラー', '', 'roguin erā', 'login error'],
        say: 'ログインエラーは <b>または</b>（or）と言います。メールアドレスかパスワードが違う、という意味です。攻撃者にどのアカウントが存在するか知られないよう、わざとあいまいにしています。',
        v: 'screen', d: { title: 'ログイン', icon: 'err', msg: ['メールアドレスまたはパスワードが', '正しくありません。'],
          fields: [['メールアドレス', 'aoki@example.jp'], ['パスワード', '••••••••']], btns: [['ログイン', 'blue']],
          calls: [['または mata wa', 'amber', 'or：どちらが違うかは教えてくれない'], ['正しくありません', 'red', 'tadashiku arimasen：正しくない']] } },
      { at: ['管理者にお問い合わせください = contact your admin', '権限 けんげん permission · 入力 にゅうりょく input'], head: ['次の一手', 'つぎのいって', '', 'the next move'],
        say: '実際のメッセージを、必要な対応ごとに分けましょう。名詞と文末を合わせると次の一手がわかります。',
        v: 'check', d: { items: [
          ['この操作を行う<b>権限</b>がありません。', 'amber', '権限なし', '管理者にアクセス権を頼む'],
          ['<b>入力</b>内容に誤りがあります。', 'green', '入力ミス', '強調された入力欄を直す'],
          ['セッションの有効期限が切れました。', 'purple', 'セッション切れ', 'もう一度ログインする'],
          ['<b>接続</b>がタイムアウトしました。', 'blue', 'タイムアウト', '待ってから再試行する']] } },
      { at: ['# ログのように読む', 'まずエラーコード：E1023、404', '次に が / に / を の前の名詞'], head: ['コード付きのエラー', 'こーどつきのえらー', '', 'an error with a code'],
        say: 'コマンドラインツールは<b>コード</b>を付けます。まずコード（検索できます）、次に名詞、最後に文末を読みましょう。',
        v: 'doc', d: { kind: 'terminal', term: 1, title: '$ kumo deploy', on: ['cd', 'nn', 'ed'],
          lines: [[['エラー '], ['E1023', 'cd'], [': ']], [['設定ファイル', 'nn'], ['が'], ['見つかりません', 'ed']], [['(config.yml)']]],
          keys: { cd: ['コード', 'gray', 'E1023：ドキュメントで検索する'], nn: ['設定ファイル settei fairu', 'blue', '設定ファイル'], ed: ['見つかりません', 'red', 'mitsukarimasen：見つからない'] } } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tjr-katakana': {
      facts: [['ー (長音)', '長音：サーバー = sābā (server)'], ['ッ (促音)', '小さい「つ」は次の子音を重ねる：アップ = appu (up)'],
        ['ティ · ディ · ファ', '小さいカナで日本語にない音を作る：セキュリティ、ディスク、ファイル'], ['ラ行', 'L と R は同じ行：ログ (log)、リリース (release)'],
        ['省略形', 'アプリ (app)、インフラ (infra)、スマホ (smartphone)、プルリク (pull request)']],
      pitfalls: ['カタカナ語をすべて英語どおりに読むこと。クレーム は claim ではなく苦情です。', 'ー を気にしすぎること：ユーザ と ユーザー は同じ言葉です（ドキュメントには両方の表記があります）。',
        '表記が一つだと思い込むこと：サーバ / サーバー、フォルダ / フォルダー はどちらもあり、チームが表記ルールを決めます。'],
      uses: ['日本語のダッシュボード、管理画面、クラウドコンソールのメニューを読む。', '名詞の多くがカタカナの、日本語の README を読み進める。', '日本のチームと話す：口に出すのはカタカナの形です。'],
      interview: [{ q: '日本人の同僚が「バッチがフリーズしている」と言いました。どういう意味ですか？', a: 'バッチ処理が固まって応答しなくなっています。フリーズ はプロセスや画面が止まったことで、寒さとは関係ありません。' }]
    },
    'tjr-ui-kanji': {
      facts: [['熟語 jukugo', '二字以上の漢字で書く一語。例：保存 (save)'], ['保存 · 削除 · 編集', 'save · delete · edit'],
        ['送信 · 更新 · 登録', 'send · update · register'], ['設定 · 一覧 · 詳細', 'settings · list · details'], ['元に戻せません', 'cannot be undone（元に戻せない）']],
      pitfalls: ['更新 (update, refresh) と 変更 (change) を混同すること。どちらも出てきますが、ボタンでよく使うのは 更新 です。', '一括 (bulk) が選択したすべての行に適用されることを見落とすこと。',
        '色付きのボタンを習慣で押すこと。日本語のダイアログでは取り返しのつかない 削除 ボタンが赤いことが多いですが、ボタンの並び順はまちまちです。'],
      uses: ['翻訳プラグインなしで日本語の SaaS や管理画面を使う。', '日本語 UI のテスト：ボタンのラベルを仕様と照らし合わせる。', '日本向けリリースの UI ラベルを書く。'],
      interview: [{ q: '表の横に 一括削除 があります。何をするボタンで、まず何を確認しますか？', a: '選択したすべての行を一度に削除します（一括 = all at once、削除 = delete）。どの行が選ばれているか、元に戻せるかを確認します。' }]
    },
    'tjr-error-messages': {
      facts: [['〜に失敗しました', 'failed to ~'], ['〜できません', 'cannot ~'], ['〜が見つかりません', '~ not found'], ['〜が無効です', '~ is invalid'],
        ['お試しください · お問い合わせください', 'please try · please contact (polite requests)']],
      pitfalls: ['の を否定と読むこと：ファイルの保存 は「ファイルを保存すること」です。', '無効 をいつも「壊れている」と思うこと。「オフにした」という意味もあります（無効にする = turn off）。',
        'ログインエラーがどの欄が違うかを教えてくれると期待すること。または (or) はわざとあいまいです。'],
      uses: ['切り分け：エラーがネットワーク、ログイン、権限、入力のどれかを数秒で見分ける。', '日本語のメッセージをそのまま引用し、その意味も書いたバグチケットを書く。', '日本語 UI のエラー文がわかりやすいかレビューする。'],
      interview: [{ q: 'ユーザーから「この操作を行う権限がありません」と届きました。何が問題ですか？', a: 'その操作の権限がありません。ロールを確認するか、管理者に権限付与を頼みます。機能そのもののバグではありません。' }]
    }
  });
})();
