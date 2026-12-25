/* Kanji Builder track: the shared stage engine (window.TKB, used by every level file) + the Foundations
 * lessons (level 'core'): kanji are built from parts, radicals and their positions, stroke order.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step finds its note lines by their text
 * (the `at` list of a step holds full note lines, so the Japanese copy translates both the same way) and
 * throws if a line is missing.
 * Every step paints its full end state: the title strip and the main view are rebuilt from fixed data and
 * everything else is hidden, so a deep link or a jump lands on the same picture as playback.
 * Japanese is shown with a kana reading, Hepburn romaji and an English meaning.
 * Memory hooks and example sentences are our own, written for this track. They are memory aids, not
 * word history. People and companies are fictional examples.
 * CSS: core.css (every class and id starts with tkanjibuild-). */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var P = 'tkanjibuild-';

  /* ---------- data checks ---------- */
  var fail = function (where, what) { throw new Error('kanji-builder ' + where + ': ' + what); };
  /* s = [japanese, kana, romaji, english]; kana may be '' (shown only when it differs) */
  var checkS = function (s, where) {
    if (!Array.isArray(s) || s.length < 2 || s.length > 4) fail(where, 'bad sentence ' + JSON.stringify(s));
    s.forEach(function (v, k) { if (typeof v !== 'string' || (!v && k === 0)) fail(where, 'bad sentence ' + JSON.stringify(s)); });
    return s;
  };
  var J = function (s) {
    var ka = s[1] && s[1] !== s[0] ? '<span class="' + P + 'ka">' + s[1] + '</span>' : '';
    var ro = s[2] ? '<span class="' + P + 'ro">' + s[2] + '</span>' : '';
    return '<span class="' + P + 'jp">' + s[0] + '</span>' + (ka || ro ? '<span class="' + P + 'rd">' + ka + ro + '</span>' : '') +
      (s[3] ? '<span class="' + P + 'en">' + s[3] + '</span>' : '');
  };
  /* finder: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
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
  var note = function (n, ms) { return n ? '<div class="' + P + 'note ' + P + 'pop"' + D(ms || 900) + '>' + n + '</div>' : ''; };
  var cell = function (c) { return Array.isArray(c) ? '<b>' + c[0] + '</b>' + (c[1] ? '<small>' + c[1] + '</small>' : '') : '<b>' + c + '</b>'; };
  var txt = function (x) { return Array.isArray(x) ? J(x) : x; };

  /* ---------- views: each returns the HTML of the main area for one step ---------- */
  var V = {};

  /* cards: { items: [{ h, t, big, kj (big is a kanji), s, n }], on, cols, note } */
  V.cards = function (d, w) {
    if (!d.items || !d.items.length || d.items.length > 4) fail(w, 'cards: 1-4 items');
    return '<div class="' + P + 'cards" style="--n:' + (d.cols || d.items.length) + '">' + d.items.map(function (c, k) {
      if (c.s) checkS(c.s, w);
      var st = d.on === undefined || d.on < 0 ? '' : d.on === k ? ' ' + P + 'on' : ' ' + P + 'dim';
      return '<div class="card ' + (c.t || 'gray') + ' ' + P + 'cd ' + P + 'pop' + st + '"' + D(k * 220) + '>' +
        (c.h ? '<div class="' + P + 'h">' + c.h + '</div>' : '') +
        (c.big ? '<b class="' + P + 'big' + (c.kj ? ' ' + P + 'kj' : '') + '">' + c.big + '</b>' : '') +
        (c.s ? J(c.s) : '') + (c.n ? '<div class="' + P + 'nt">' + c.n + '</div>' : '') + '</div>';
    }).join('') + '</div>' + note(d.note, d.items.length * 220 + 300);
  };

  /* build: { parts: [[part, label]], op: '+', result: S, t, hook } — the parts arrive, then the kanji */
  V.build = function (d, w) {
    if (!d.parts || d.parts.length < 2 || d.parts.length > 3) fail(w, 'build: 2-3 parts');
    checkS(d.result, w);
    var t = d.t || 'blue', n = d.parts.length;
    var html = '<div class="' + P + 'bd">' + d.parts.map(function (p, k) {
      return (k ? '<span class="' + P + 'op ' + P + 'pop"' + D(k * 450 - 150) + '>' + (d.op || '+') + '</span>' : '') +
        '<div class="card gray ' + P + 'pt ' + P + 'fly" style="--dx:' + (-60 - k * 30) + 'px;--d:' + (k * 450) + 'ms"><b>' + p[0] + '</b><small>' + p[1] + '</small></div>';
    }).join('') +
      '<span class="' + P + 'op ' + P + 'pop"' + D(n * 450) + '>=</span>' +
      '<div class="card ' + t + ' ' + P + 'res ' + P + 'pop"' + D(n * 450 + 300) + '>' + J(d.result) + '</div></div>';
    if (d.hook) html += '<div class="' + P + 'hook ' + t + ' ' + P + 'pop"' + D(n * 450 + 900) + '>' + d.hook + '</div>';
    return html + note(d.note, n * 450 + 1300);
  };

  /* family: { center: [part, label], items: [S], tt: [tone per item], t, note } — kanji placed round the part */
  V.family = function (d, w) {
    var n = d.items.length;
    if (n < 3 || n > 6) fail(w, 'family: 3-6 items');
    var cx = 380, cy = 128, rx = 285, ry = 100, t = d.t || 'blue';
    var pts = d.items.map(function (s, k) {
      checkS(s, w);
      var ang = -Math.PI / 2 + (Math.PI / n) + k * 2 * Math.PI / n;
      return [Math.round(cx + rx * Math.cos(ang)), Math.round(cy + ry * Math.sin(ang))];
    });
    return '<div class="' + P + 'fam ' + t + '"><svg viewBox="0 0 760 290" aria-hidden="true">' +
      pts.map(function (p, k) {
        return '<line class="' + P + 'draw" pathLength="1" x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '"' + D(300 + k * 250) + '/>';
      }).join('') + '</svg>' +
      '<div class="' + P + 'ctr ' + P + 'pop" style="left:' + cx + 'px;bottom:' + (290 - cy - 46) + 'px"><b>' + d.center[0] + '</b><small>' + d.center[1] + '</small></div>' +
      d.items.map(function (s, k) {
        var tone = (d.tt && d.tt[k]) || t;
        return '<div class="card ' + tone + ' ' + P + 'fi ' + P + 'pop" style="left:' + pts[k][0] + 'px;top:' + (pts[k][1] - 36) + 'px;--d:' + (500 + k * 250) + 'ms">' + J(s) + '</div>';
      }).join('') + '</div>' + note(d.note, 600 + n * 250);
  };

  /* pos: the seven radical positions; { on: [indexes], note } — regions are [x, y, w, h] in % of the square */
  var POS = [
    ['へん', 'hen', 'left side', [[0, 0, 40, 100]], '休', 'にんべん', '亻'],
    ['つくり', 'tsukuri', 'right side', [[60, 0, 40, 100]], '別', 'りっとう', '刂'],
    ['かんむり', 'kanmuri', 'top', [[0, 0, 100, 36]], '花', 'くさかんむり', '艹'],
    ['あし', 'ashi', 'bottom', [[0, 64, 100, 36]], '思', 'こころ', '心'],
    ['たれ', 'tare', 'top + left', [[0, 0, 100, 30], [0, 0, 30, 100]], '店', 'まだれ', '广'],
    ['にょう', 'nyō', 'left + bottom', [[0, 0, 30, 100], [0, 70, 100, 30]], '近', 'しんにょう', '⻌'],
    ['かまえ', 'kamae', 'around', [[0, 0, 100, 18], [0, 82, 100, 18], [0, 0, 18, 100], [82, 0, 18, 100]], '国', 'くにがまえ', '囗']
  ];
  V.pos = function (d, w) {
    var on = d.on || [];
    on.forEach(function (k) { if (!POS[k]) fail(w, 'pos: no position ' + k); });
    return '<div class="' + P + 'pos">' + POS.map(function (p, k) {
      var st = !on.length ? '' : on.indexOf(k) >= 0 ? ' ' + P + 'on' : ' ' + P + 'dim';
      var tone = on.indexOf(k) >= 0 ? 'purple' : 'gray';
      return '<div class="card ' + tone + ' ' + P + 'pc ' + P + 'pop' + st + '"' + D(k * 120) + '>' +
        '<div class="' + P + 'sq">' + p[3].map(function (r) {
          return '<i style="left:' + r[0] + '%;top:' + r[1] + '%;width:' + r[2] + '%;height:' + r[3] + '%"></i>';
        }).join('') + '<u>' + p[6] + '</u></div>' +
        '<span class="' + P + 'jp">' + p[0] + '</span><span class="' + P + 'ro">' + p[1] + '</span><span class="' + P + 'en">' + p[2] + '</span>' +
        '<span class="' + P + 'ex">' + p[4] + '</span><span class="' + P + 'exr">' + p[5] + '</span></div>';
    }).join('') + '</div>' + note(d.note, 7 * 120 + 300);
  };

  /* strokes: { items: [{ k: S, s: ['M x y L x y', ...] }], note } — 100 x 100 box, strokes drawn in order */
  V.skv = function (d, w) {
    if (!d.items.length || d.items.length > 3) fail(w, 'strokes: 1-3 kanji');
    var delay = 0;
    return '<div class="' + P + 'sks">' + d.items.map(function (it) {
      checkS(it.k, w);
      var used = [];
      var html = '<div class="' + P + 'skb ' + (it.t || 'blue') + '"><svg viewBox="-4 -4 108 108" aria-hidden="true">' +
        '<path class="' + P + 'gd" d="M50 -4 L50 104 M-4 50 L104 50"/>' +
        it.s.map(function (p, j) {
          var m = /^M\s*([\d.]+)\s+([\d.]+)/.exec(p);
          if (!m) fail(w, 'stroke path ' + p);
          var dl = delay + j * 650, lx = +m[1], ly = +m[2];
          while (used.some(function (u) { return Math.abs(u[0] - lx) < 9 && Math.abs(u[1] - ly) < 9; })) lx += 10;
          used.push([lx, ly]);
          return '<path class="' + P + 'sk ' + P + 'draw' + (j === 0 ? ' ' + P + 'k0' : '') + '" pathLength="1" d="' + p + '"' + D(dl) + '/>' +
            '<g class="' + P + 'pop"' + D(dl) + '><circle cx="' + lx + '" cy="' + ly + '" r="5"/><text x="' + lx + '" y="' + ly + '">' + (j + 1) + '</text></g>';
        }).join('') + '</svg>' + J(it.k) + '</div>';
      delay += it.s.length * 650 + 300;
      return html;
    }).join('') + '</div>' + note(d.note, delay + 200);
  };

  /* rows: { cols: [head], ct: [column tone], w: grid template, rows: [[cell]], on: row index, note } */
  V.rows = function (d, w) {
    var n = d.cols.length;
    if (d.rows.some(function (r) { return r.length !== n; })) fail(w, 'rows: cell count');
    var ct = d.ct || [];
    return '<div class="' + P + 'grid' + (d.rows.length > 5 ? ' ' + P + 'tight' : '') + '" style="grid-template-columns:' + (d.w || 'repeat(' + n + ', 1fr)') + '">' +
      d.cols.map(function (h, j) { return '<div class="' + P + 'th ' + (ct[j] || 'gray') + '">' + h + '</div>'; }).join('') +
      d.rows.map(function (r, k) {
        return r.map(function (c, j) {
          return '<div class="' + P + 'c ' + (ct[j] || 'gray') + ' ' + P + 'pop' + (d.on === k ? ' ' + P + 'on' : '') + '"' + D(200 + k * 260 + j * 90) + '>' + cell(c) + '</div>';
        }).join('');
      }).join('') + '</div>' + note(d.note, 400 + d.rows.length * 260);
  };

  /* pairs: { items: [[wrong (S or html), right (S or html), why]], labels: [wrong label, right label] } */
  V.pairs = function (d, w) {
    if (!d.items.length || d.items.length > 3) fail(w, 'pairs: 1-3 items');
    var lb = d.labels || ['✗', '✓'];
    return d.items.map(function (p, k) {
      return '<div class="' + P + 'pair"><div class="' + P + 'li ' + P + 'no ' + P + 'pop"' + D(k * 1300) + '><b>' + lb[0] + '</b>' + txt(p[0]) + '</div>' +
        '<div class="' + P + 'li ' + P + 'yes ' + P + 'pop"' + D(k * 1300 + 700) + '><b>' + lb[1] + '</b>' + txt(p[1]) + '</div>' +
        '<div class="' + P + 'why ' + P + 'pop"' + D(k * 1300 + 900) + '>' + p[2] + '</div></div>';
    }).join('') + note(d.note, d.items.length * 1300 + 300);
  };

  /* guess: { items: [[kanji, hint html, answer, meaning]], t, note } — the answer drops in after a pause */
  V.guess = function (d, w) {
    var t = d.t || 'green';
    return '<div class="' + P + 'gs">' + d.items.map(function (g, k) {
      if (g.length !== 4 || g.some(function (v) { return typeof v !== 'string' || !v; })) fail(w, 'guess item');
      var dl = k * 1100;
      return '<div class="' + P + 'gk ' + P + 'pop"' + D(dl) + '>' + g[0] + '</div>' +
        '<div class="' + P + 'gh ' + P + 'pop"' + D(dl + 150) + '>' + g[1] + '</div>' +
        '<div class="' + P + 'ga ' + t + '"><span class="' + P + 'fill"' + D(dl + 800) + '>' + g[2] + '</span></div>' +
        '<div class="' + P + 'gm ' + P + 'pop"' + D(dl + 900) + '>' + g[3] + '</div>';
    }).join('') + '</div>' + note(d.note, d.items.length * 1100 + 300);
  };

  /* ---------- lesson builder ----------
     cfg: { level, key (short, unique: c1, m2 ...), id, title, pillar, file, tag, code: [lines], moral, t,
            steps: [{ at: [full note lines], say, head: S, v: view, d: data, wait, t }] }
     Later level files may add views to TKB.V before they build their lessons. */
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
        line: at.apply(null, st.at), say: st.say, wait: st.wait || 4200,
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
      html: I(K + '-hd', 70, 12, '', { w: 660, cls: P + 'strip purple hidden' }) +
        I(K + '-mn', 20, 70, '', { w: 760, cls: 'hidden' }) +
        I(K + '-mo', 0, 398, '<span>' + cfg.moral + '</span>', { w: 800, cls: 'moral hidden' }),
      steps: steps
    };
  };
  window.TKB = { lesson: lesson, V: V, J: J, D: D, P: P, note: note, checkS: checkS, fail: fail };

  /* ================================================================= */
  var S = [];

  /* ======================= 1. Kanji are built from parts ======================= */
  /* stroke counts of the parts and of the kanji they build: checked below */
  var KP_STROKES = { '木': 4, '亻': 2, '日': 4, '月': 4, '森': 12, '休': 6, '明': 8 };
  var KP_LBL = { 2: 'two parts', 3: 'three parts' };
  var KP_BUILT = [['森', ['木', '木', '木']], ['休', ['亻', '木']], ['明', ['日', '月']]];
  KP_BUILT.forEach(function (b) {
    var sum = b[1].reduce(function (n, p) { return n + KP_STROKES[p]; }, 0);
    if (sum !== KP_STROKES[b[0]]) fail('kb-parts', 'stroke data ' + b[0]);
  });
  S.push(lesson({
    level: 'core', key: 'c1', id: 'kb-parts', title: 'Kanji Are Built From Parts', pillar: 'Components', file: 'kb-parts.md',
    tag: 'Most kanji are <b>two or three smaller parts</b> put together. Learn the parts once and every new kanji gets easier.',
    moral: 'See parts, not strokes: a new kanji is often two parts you already know',
    code: [
      '# Kanji are built from parts',
      'Most kanji = two or more smaller parts',
      'Learn a part once, meet it in many kanji',
      '',
      '# Picture kanji',
      '山 mountain · 木 tree · 日 sun · 月 moon',
      '',
      '# Parts that join into a meaning',
      '木 + 木 = 林 (woods)',
      '木 + 木 + 木 = 森 (forest)',
      '亻 + 木 = 休 (rest)',
      '日 + 月 = 明 (bright)',
      '',
      '# Parts change shape on the side',
      '人 → 亻 · 水 → 氵 · 手 → 扌 · 心 → 忄',
      '',
      '# One part, many kanji',
      '木 in 林 森 休 校 村 机',
      '',
      '# Count parts, not strokes',
      '森 = 12 strokes, but only 3 parts'
    ],
    steps: [
      { at: ['# Picture kanji', '山 mountain · 木 tree · 日 sun · 月 moon'], head: ['漢字の部品', 'かんじのぶひん', 'kanji no buhin', 'the parts of kanji'],
        say: 'A few kanji began as <b>simple pictures</b>: a mountain with three peaks, a tree with roots, the sun, the moon. These become the parts of many others.',
        v: 'cards', d: { cols: 4, items: [
          { h: 'mountain', t: 'green', big: '山', kj: 1, s: ['やま', '', 'yama', 'mountain'] },
          { h: 'tree', t: 'green', big: '木', kj: 1, s: ['き', '', 'ki', 'tree'] },
          { h: 'sun · day', t: 'amber', big: '日', kj: 1, s: ['ひ', '', 'hi', 'sun, day'] },
          { h: 'moon · month', t: 'amber', big: '月', kj: 1, s: ['つき', '', 'tsuki', 'moon, month'] }],
          note: 'Four small pictures. Each one turns up again <b>inside</b> bigger kanji.' } },
      { at: ['木 + 木 = 林 (woods)'], head: ['林', 'はやし', 'hayashi', 'woods'],
        say: 'Put two trees side by side and you get <b>林</b>, woods. The meaning is simply the parts added up.',
        v: 'build', d: { parts: [['木', 'tree'], ['木', 'tree']], result: ['林', 'はやし', 'hayashi', 'woods, a grove'], t: 'green',
          hook: 'Two trees: a <b>small wood</b>.' } },
      { at: ['木 + 木 + 木 = 森 (forest)'], head: ['森', 'もり', 'mori', 'forest'],
        say: 'Three trees make <b>森</b>, a forest. Twelve strokes sound hard, but it is only one part you know, three times.',
        v: 'build', d: { parts: [['木', 'tree'], ['木', 'tree'], ['木', 'tree']], result: ['森', 'もり', 'mori', 'forest'], t: 'green',
          hook: 'Trees everywhere, even on top: a <b>deep forest</b>.' } },
      { at: ['亻 + 木 = 休 (rest)'], head: ['休', 'やすむ', 'yasumu', 'to rest'],
        say: '<b>亻</b> is the side form of 人, person. A person next to a tree gives <b>休</b>, rest.',
        v: 'build', d: { parts: [['亻', 'person'], ['木', 'tree']], result: ['休む', 'やすむ', 'yasumu', 'to rest, take a day off'], t: 'blue',
          hook: 'Our hook: a hiker <b>leans on a tree</b> and takes a break.' } },
      { at: ['日 + 月 = 明 (bright)'], head: ['明', 'あかるい', 'akarui', 'bright'],
        say: 'Sun plus moon gives <b>明</b>, bright. You meet it in 明るい (bright) and 説明 (explanation).',
        v: 'build', d: { parts: [['日', 'sun'], ['月', 'moon']], result: ['明るい', 'あかるい', 'akarui', 'bright'], t: 'amber',
          hook: 'Our hook: the sun and the moon <b>in one sky</b>, as bright as it gets.' } },
      { at: ['# Parts change shape on the side', '人 → 亻 · 水 → 氵 · 手 → 扌 · 心 → 忄'], head: ['形が変わる部品', 'かたちがかわるぶひん', 'katachi ga kawaru buhin', 'parts that change shape'],
        say: 'On the <b>left side</b> some parts get thinner and change shape. Learn both forms as one part.',
        v: 'rows', d: { cols: ['full form', 'side form', 'found in'], ct: ['gray', 'purple', 'blue'], w: '1fr 1fr 2fr', rows: [
          [['人', 'person'], ['亻', 'person, side'], ['休・体・作', 'rest · body · make']],
          [['水', 'water'], ['氵', 'water, side'], ['海・池・泳', 'sea · pond · swim']],
          [['手', 'hand'], ['扌', 'hand, side'], ['持・打・投', 'hold · hit · throw']],
          [['心', 'heart'], ['忄', 'heart, side'], ['性・情', 'nature · feeling']]],
          note: 'Spot <b>氵</b> and you already know the kanji has to do with water.' } },
      { at: ['# One part, many kanji', '木 in 林 森 休 校 村 机'], head: ['木のなかま', 'きのなかま', 'ki no nakama', 'the tree family'],
        say: 'One part, many kanji. <b>木</b> sits inside woods, forest, rest, school, village and desk.',
        v: 'family', d: { center: ['木', 'tree · き'], t: 'green', items: [
          ['林', 'はやし', 'hayashi', 'woods'], ['森', 'もり', 'mori', 'forest'], ['休', 'やすむ', 'yasumu', 'rest'],
          ['校', 'コウ', 'kō', 'school'], ['村', 'むら', 'mura', 'village'], ['机', 'つくえ', 'tsukue', 'desk']],
          note: 'Learn <b>木</b> once and you have a head start on all six.' } },
      { at: ['# Count parts, not strokes', '森 = 12 strokes, but only 3 parts'], head: ['画数より部品', 'かくすうよりぶひん', 'kakusū yori buhin', 'parts before strokes'],
        say: 'Stroke counts look scary. <b>Part</b> counts are small: 森 has 12 strokes, but you only need to remember 3 parts.',
        v: 'rows', d: { cols: ['kanji', 'strokes', 'parts'], ct: ['blue', 'gray', 'green'], w: '1fr 1fr 2fr', on: 0,
          rows: KP_BUILT.map(function (b) { return [b[0], String(KP_STROKES[b[0]]), [b[1].join(' + '), KP_LBL[b[1].length]]]; }),
          note: 'Fewer things to hold in your head: that is why parts work.' } }
    ]
  }));

  /* ======================= 2. Radicals ======================= */
  S.push(lesson({
    level: 'core', key: 'c2', id: 'kb-radicals', title: 'Radicals: Where the Meaning Hides', pillar: 'Radicals', file: 'kb-radicals.md',
    tag: 'The <b>radical</b> (部首) is the part a dictionary files a kanji under. It sits in one of <b>seven positions</b> and often hints at the meaning.',
    moral: 'Read the radical first: it often tells you what the kanji is about',
    code: [
      '# Radical · 部首 (ぶしゅ)',
      'The part a dictionary files a kanji under',
      'It often hints at the meaning',
      '',
      '# Seven positions',
      'へん left · つくり right',
      'かんむり top · あし bottom',
      'たれ top + left · にょう left + bottom',
      'かまえ around',
      '',
      '# Families',
      '氵 water: 海 池 泳 洗 湯 酒',
      '言 words: 話 語 読 記 説 計',
      '艹 plants: 花 茶 草 薬 葉 菜',
      '',
      '# Careful',
      'A hint, not a rule: meanings drift',
      '問 and 聞 contain 門, but are filed under 口 and 耳'
    ],
    steps: [
      { at: ['# Radical · 部首 (ぶしゅ)', 'The part a dictionary files a kanji under', 'It often hints at the meaning'], head: ['部首', 'ぶしゅ', 'bushu', 'radical'],
        say: 'Every kanji has one <b>radical</b>: the part a dictionary files it under. It is often the part that hints at the meaning.',
        v: 'build', d: { parts: [['氵', 'radical · water'], ['毎', 'the rest']], result: ['海', 'うみ', 'umi', 'sea'], t: 'blue',
          hook: '<b>海</b> is filed under 氵 (water): a sea is water, so the hint fits.' } },
      { at: ['# Seven positions', 'へん left · つくり right'], head: ['へん と つくり', '', 'hen to tsukuri', 'left side and right side'],
        say: 'The radical can sit in seven places. The most common is <b>へん</b>, the left side. <b>つくり</b> is the right side.',
        v: 'pos', d: { on: [0, 1], note: '<b>休</b> has 亻 on the left; <b>別</b> has 刂 (knife) on the right.' } },
      { at: ['かんむり top · あし bottom'], head: ['かんむり と あし', '', 'kanmuri to ashi', 'crown and legs'],
        say: '<b>かんむり</b> (crown) sits on top, like 艹 on 花. <b>あし</b> (legs) sits at the bottom, like 心 under 思.',
        v: 'pos', d: { on: [2, 3], note: '<b>花</b> flower: plants on top · <b>思</b> think: the heart at the bottom.' } },
      { at: ['たれ top + left · にょう left + bottom', 'かまえ around'], head: ['たれ・にょう・かまえ', '', 'tare · nyō · kamae', 'hanging, wrapping, enclosing'],
        say: 'Three wrap round the rest: <b>たれ</b> hangs over top and left, <b>にょう</b> runs left and under, <b>かまえ</b> surrounds it.',
        v: 'pos', d: { on: [4, 5, 6], note: '<b>店</b> shop: a roof (广) · <b>近</b> near: a road (⻌) · <b>国</b> country: a border (囗).' } },
      { at: ['氵 water: 海 池 泳 洗 湯 酒'], head: ['さんずい', '', 'sanzui', 'the water radical'],
        say: '<b>氵</b> (さんずい) means water. Sea, pond, swim, wash, hot water, sake: all wet.',
        v: 'family', d: { center: ['氵', 'water · さんずい'], t: 'blue', items: [
          ['海', 'うみ', 'umi', 'sea'], ['池', 'いけ', 'ike', 'pond'], ['泳ぐ', 'およぐ', 'oyogu', 'swim'],
          ['洗う', 'あらう', 'arau', 'wash'], ['湯', 'ゆ', 'yu', 'hot water'], ['酒', 'さけ', 'sake', 'sake, alcohol']] } },
      { at: ['言 words: 話 語 読 記 説 計'], head: ['ごんべん', '', 'gonben', 'the words radical'],
        say: '<b>言</b> (ごんべん) is about words and speech: speak, language, read, record, explain, measure.',
        v: 'family', d: { center: ['言', 'words · ごんべん'], t: 'purple', items: [
          ['話す', 'はなす', 'hanasu', 'speak'], ['語', 'ゴ', 'go', 'language'], ['読む', 'よむ', 'yomu', 'read'],
          ['記', 'キ', 'ki', 'write down'], ['説', 'セツ', 'setsu', 'explain'], ['計', 'ケイ', 'kei', 'measure, plan']] } },
      { at: ['艹 plants: 花 茶 草 薬 葉 菜'], head: ['くさかんむり', '', 'kusakanmuri', 'the grass crown'],
        say: '<b>艹</b> (くさかんむり) on top means plants: flower, tea, grass, medicine (once made from herbs), leaf, greens.',
        v: 'family', d: { center: ['艹', 'plants · くさかんむり'], t: 'green', items: [
          ['花', 'はな', 'hana', 'flower'], ['茶', 'チャ', 'cha', 'tea'], ['草', 'くさ', 'kusa', 'grass'],
          ['薬', 'くすり', 'kusuri', 'medicine'], ['葉', 'は', 'ha', 'leaf'], ['菜', 'サイ', 'sai', 'greens']] } },
      { at: ['# Careful', 'A hint, not a rule: meanings drift', '問 and 聞 contain 門, but are filed under 口 and 耳'], head: ['ヒントであってルールではない', '', '', 'a hint, not a rule'],
        say: 'The radical is a <b>hint</b>, not a rule. Meanings drift, and dictionaries sometimes file a kanji under a part you would not guess.',
        v: 'cards', d: { cols: 3, items: [
          { h: '洋 · 氵', t: 'amber', big: '洋', kj: 1, n: 'ocean, and also <b>Western</b> (西洋): the meaning moved on.' },
          { h: '問 · filed under 口', t: 'red', big: '問', kj: 1, n: 'question: has 門 (gate), but the dictionary uses <b>口</b> (mouth).' },
          { h: '聞 · filed under 耳', t: 'red', big: '聞', kj: 1, n: 'hear: also has 門, but is filed under <b>耳</b> (ear).' }],
          note: 'Use the radical as a <b>first guess</b>, then check the word.' } }
    ]
  }));

  /* ======================= 3. Stroke order ======================= */
  /* strokes as paths in a 100 x 100 box, in writing order; counts checked below */
  var SK = {
    '三': ['M24 22 L76 22', 'M30 50 L70 50', 'M14 82 L86 82'],
    '川': ['M26 14 Q26 56 14 86', 'M50 22 L50 76', 'M76 12 L76 90'],
    '十': ['M14 48 L86 48', 'M50 10 L50 92'],
    '木': ['M14 34 L86 34', 'M50 8 L50 94', 'M48 38 Q36 62 12 80', 'M52 38 Q64 62 88 80'],
    '口': ['M24 24 L24 80', 'M24 24 L76 24 L76 80', 'M24 78 L76 78'],
    '日': ['M28 12 L28 90', 'M28 12 L72 12 L72 90', 'M28 50 L72 50', 'M28 88 L72 88'],
    '中': ['M22 30 L22 70', 'M22 30 L78 30 L78 70', 'M22 68 L78 68', 'M50 6 L50 96'],
    '右': ['M52 8 Q44 46 12 78', 'M14 32 L86 32', 'M40 56 L40 92', 'M40 56 L80 56 L80 92', 'M40 90 L80 90'],
    '左': ['M16 30 L84 30', 'M52 8 Q44 48 12 86', 'M40 56 L80 56', 'M60 56 L60 88', 'M34 88 L86 88']
  };
  var SK_COUNT = { '三': 3, '川': 3, '十': 2, '木': 4, '口': 3, '日': 4, '中': 4, '右': 5, '左': 5 };
  Object.keys(SK_COUNT).forEach(function (k) { if (!SK[k] || SK[k].length !== SK_COUNT[k]) fail('kb-strokes', 'stroke data ' + k); });
  var sk = function (k, kana, ro, en, t) { return { k: [k, kana, ro, en], s: SK[k], t: t }; };
  S.push(lesson({
    level: 'core', key: 'c3', id: 'kb-strokes', title: 'Stroke Order in Five Rules', pillar: 'Writing', file: 'kb-strokes.md',
    tag: 'Five rules give the <b>stroke order</b> of most kanji. Watch each stroke draw in order, with its number.',
    moral: 'Top to bottom, left to right, across before down, outside first, long middle last',
    code: [
      '# Why stroke order matters',
      'Neater, balanced shapes',
      'Correct stroke counts for dictionaries',
      'Handwriting input reads you better',
      '',
      '# Rule 1 · top to bottom: 三',
      '# Rule 2 · left to right: 川',
      '# Rule 3 · across before down: 十 木',
      '# Rule 4 · outside, inside, then close: 口 日',
      '# Rule 5 · a long middle line goes last: 中',
      '',
      '# Watch out',
      '右 starts with ノ · 左 starts with 一',
      '',
      '# Practice',
      'Count the strokes, then check'
    ],
    steps: [
      { at: ['# Why stroke order matters', 'Neater, balanced shapes', 'Correct stroke counts for dictionaries', 'Handwriting input reads you better'], head: ['書き順', 'かきじゅん', 'kakijun', 'stroke order'],
        say: 'Kanji have a standard <b>stroke order</b>. It is not just tradition: it gives better shapes and correct stroke counts.',
        v: 'cards', d: { items: [
          { h: 'shape', t: 'blue', big: '森', n: 'The right order puts each line in the <b>right place</b>, so the kanji looks balanced.' },
          { h: 'counting', t: 'green', big: '12', n: 'Dictionaries sort by <b>stroke count</b>. Writing in order helps you count right.' },
          { h: 'handwriting input', t: 'purple', big: '入力', n: 'Drawing kanji on a phone or tablet works <b>better</b> in the usual order.' }] } },
      { at: ['# Rule 1 · top to bottom: 三'], head: ['上から下へ', 'うえからしたへ', 'ue kara shita e', 'top to bottom'],
        say: 'Rule 1: write from <b>top to bottom</b>. 三 (three) is three lines, top first.',
        v: 'skv', d: { items: [sk('三', 'さん', 'san', 'three')], note: 'Top line first, bottom line last: <b>3 strokes</b>.' } },
      { at: ['# Rule 2 · left to right: 川'], head: ['左から右へ', 'ひだりからみぎへ', 'hidari kara migi e', 'left to right'],
        say: 'Rule 2: write from <b>left to right</b>. 川 (river) goes left line, middle line, right line.',
        v: 'skv', d: { items: [sk('川', 'かわ', 'kawa', 'river', 'blue')], note: 'Left to right: <b>3 strokes</b>.' } },
      { at: ['# Rule 3 · across before down: 十 木'], head: ['横から縦へ', 'よこからたてへ', 'yoko kara tate e', 'across, then down'],
        say: 'Rule 3: when lines <b>cross</b>, the across line usually comes first. 十, then 木 builds on it.',
        v: 'skv', d: { items: [sk('十', 'じゅう', 'jū', 'ten', 'green'), sk('木', 'き', 'ki', 'tree', 'green')],
          note: '木 = 十 first, then the left sweep, then the right sweep: <b>4 strokes</b>.' } },
      { at: ['# Rule 4 · outside, inside, then close: 口 日'], head: ['外から中へ', 'そとからなかへ', 'soto kara naka e', 'outside, then inside'],
        say: 'Rule 4: draw the <b>frame</b> first, fill the inside, and <b>close the bottom last</b>. Like a box you pack, then shut.',
        v: 'skv', d: { items: [sk('口', 'くち', 'kuchi', 'mouth', 'amber'), sk('日', 'ひ', 'hi', 'sun, day', 'amber')],
          note: 'The left side and the top-right turn come first; the <b>bottom line closes</b> the box.' } },
      { at: ['# Rule 5 · a long middle line goes last: 中'], head: ['つらぬく線は最後', 'つらぬくせんはさいご', 'tsuranuku sen wa saigo', 'a piercing line goes last'],
        say: 'Rule 5: a line that <b>runs through</b> the whole kanji goes last. In 中 the box comes first, then the long middle line.',
        v: 'skv', d: { items: [sk('中', 'なか', 'naka', 'middle, inside', 'purple')], note: 'Box first (3 strokes), then the <b>long line</b> through it: 4 strokes.' } },
      { at: ['# Watch out', '右 starts with ノ · 左 starts with 一'], head: ['右と左', 'みぎとひだり', 'migi to hidari', 'right and left'],
        say: 'A famous trap: <b>右</b> (right) starts with the slanting ノ, but <b>左</b> (left) starts with the across line.',
        v: 'skv', d: { items: [sk('右', 'みぎ', 'migi', 'right', 'red'), sk('左', 'ひだり', 'hidari', 'left', 'red')],
          note: 'The <b>first stroke</b> is in colour. In 右 the ノ is short; in 左 it is long.' } },
      { at: ['# Practice', 'Count the strokes, then check'], head: ['画数を数えよう', 'かくすうをかぞえよう', 'kakusū o kazoeyō', 'count the strokes'],
        say: 'Practice: count the strokes of each kanji using the five rules, then check the totals.',
        v: 'rows', d: { cols: ['kanji', 'strokes', 'how'], ct: ['blue', 'green', 'gray'], w: '110px 110px 1fr', rows: [
          ['中', String(SK_COUNT['中']), 'box 3 + long middle line'],
          ['日', String(SK_COUNT['日']), 'frame 2 + inside 1 + bottom 1'],
          ['右', String(SK_COUNT['右']), 'ノ + across + 口'],
          ['左', String(SK_COUNT['左']), 'across + ノ + 工'],
          ['木', String(SK_COUNT['木']), '十 + two sweeps']],
          note: 'Same five rules, every time: the order <b>is</b> the count.' } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kb-parts': {
      facts: [['象形文字 (しょうけいもじ)', 'Kanji that began as pictures: 山, 木, 日, 月'], ['会意文字 (かいいもじ)', 'Kanji whose parts join into a meaning: 林, 森, 休, 明'],
        ['Component', 'Any part inside a kanji; the radical is one special component'], ['Side forms', '人 → 亻, 水 → 氵, 手 → 扌, 心 → 忄']],
      pitfalls: ['Learning each kanji as a fresh picture of strokes instead of a set of parts.', 'Treating our memory hooks as word history. They help you remember; for the real origin, check a good dictionary.'],
      uses: ['Remembering new kanji in two or three parts instead of ten strokes.', 'Guessing the meaning of a kanji on a sign from the parts you know.'],
      interview: [{ q: 'Why does learning parts speed up kanji study?', a: 'Each part is reused in many kanji, so a new kanji is often two parts you already know. You remember 2–3 parts instead of 10+ strokes.' }]
    },
    'kb-radicals': {
      facts: [['部首 (ぶしゅ)', 'Radical: the part a dictionary files a kanji under'], ['Seven positions', 'へん · つくり · かんむり · あし · たれ · にょう · かまえ'],
        ['氵 さんずい', 'Water: 海, 池, 泳, 洗'], ['言 ごんべん', 'Words and speech: 話, 語, 読']],
      pitfalls: ['Expecting the radical to always give the meaning: 洋 also means Western.', 'Guessing the radical from the biggest part: 問 is filed under 口, not 門.'],
      uses: ['Looking up an unknown kanji by its radical in a paper or app dictionary.', 'Grouping kanji into families to learn them together.'],
      interview: [{ q: 'What is a radical and how does it help?', a: 'It is the part a dictionary files a kanji under. It often hints at the meaning (氵 = water), so it gives a first guess, which you then confirm with the word.' }]
    },
    'kb-strokes': {
      facts: [['書き順 (かきじゅん)', 'Stroke order'], ['画数 (かくすう)', 'Stroke count, used to sort dictionaries'],
        ['Five rules', 'Top → bottom · left → right · across before down · outside, inside, close · piercing line last'], ['右 / 左', '右 starts with ノ; 左 starts with 一']],
      pitfalls: ['Closing a box (口, 日) before filling the inside.', 'Writing the long middle line of 中 too early.'],
      uses: ['Writing neat kanji on forms and cards.', 'Drawing a kanji you cannot type into a phone’s handwriting input.'],
      interview: [{ q: 'Why does 中 have its long vertical line last?', a: 'A line that pierces through the whole kanji is written last, after the box it crosses.' }]
    }
  });
})();
