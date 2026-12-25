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
    ['へん', 'hen', '左側', [[0, 0, 40, 100]], '休', 'にんべん', '亻'],
    ['つくり', 'tsukuri', '右側', [[60, 0, 40, 100]], '別', 'りっとう', '刂'],
    ['かんむり', 'kanmuri', '上', [[0, 0, 100, 36]], '花', 'くさかんむり', '艹'],
    ['あし', 'ashi', '下', [[0, 64, 100, 36]], '思', 'こころ', '心'],
    ['たれ', 'tare', '上 + 左', [[0, 0, 100, 30], [0, 0, 30, 100]], '店', 'まだれ', '广'],
    ['にょう', 'nyō', '左 + 下', [[0, 0, 30, 100], [0, 70, 100, 30]], '近', 'しんにょう', '⻌'],
    ['かまえ', 'kamae', 'まわり', [[0, 0, 100, 18], [0, 82, 100, 18], [0, 0, 18, 100], [82, 0, 18, 100]], '国', 'くにがまえ', '囗']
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
  var KP_LBL = { 2: '部品2つ', 3: '部品3つ' };
  var KP_BUILT = [['森', ['木', '木', '木']], ['休', ['亻', '木']], ['明', ['日', '月']]];
  KP_BUILT.forEach(function (b) {
    var sum = b[1].reduce(function (n, p) { return n + KP_STROKES[p]; }, 0);
    if (sum !== KP_STROKES[b[0]]) fail('kb-parts', 'stroke data ' + b[0]);
  });
  S.push(lesson({
    level: 'core', key: 'c1', id: 'kb-parts', title: '漢字は部品でできている', pillar: '部品', file: 'kb-parts.md',
    tag: 'ほとんどの漢字は<b>2つか3つの小さな部品</b>の組み合わせです。部品を一度覚えれば、新しい漢字はどんどん楽になります。',
    moral: '画ではなく部品を見る：新しい漢字は、知っている部品2つのことが多い',
    code: [
      '# 漢字は部品でできている',
      'ほとんどの漢字 = 2つ以上の小さな部品',
      '部品を一度覚えれば、たくさんの漢字で出会える',
      '',
      '# 絵からできた漢字',
      '山 やま · 木 き · 日 ひ · 月 つき',
      '',
      '# 部品が合わさって意味になる',
      '木 + 木 = 林 (はやし)',
      '木 + 木 + 木 = 森 (もり)',
      '亻 + 木 = 休 (やすむ)',
      '日 + 月 = 明 (あかるい)',
      '',
      '# 横に来ると形が変わる部品',
      '人 → 亻 · 水 → 氵 · 手 → 扌 · 心 → 忄',
      '',
      '# 1つの部品、たくさんの漢字',
      '木 は 林 森 休 校 村 机 の中に',
      '',
      '# 画ではなく部品を数える',
      '森 = 12画、でも部品は3つだけ'
    ],
    steps: [
      { at: ['# 絵からできた漢字', '山 やま · 木 き · 日 ひ · 月 つき'], head: ['漢字の部品', 'かんじのぶひん', 'kanji no buhin', '漢字の部品'],
        say: 'いくつかの漢字は<b>簡単な絵</b>から始まりました：3つの峰の山、根のある木、太陽、月。これらがたくさんの漢字の部品になります。',
        v: 'cards', d: { cols: 4, items: [
          { h: '山', t: 'green', big: '山', kj: 1, s: ['やま', '', 'yama', '山'] },
          { h: '木', t: 'green', big: '木', kj: 1, s: ['き', '', 'ki', '木'] },
          { h: '太陽 · 日', t: 'amber', big: '日', kj: 1, s: ['ひ', '', 'hi', '太陽、日'] },
          { h: '月 · 月 (暦)', t: 'amber', big: '月', kj: 1, s: ['つき', '', 'tsuki', '月、ひと月'] }],
          note: '小さな絵が4つ。どれも大きな漢字の<b>中に</b>また出てきます。' } },
      { at: ['木 + 木 = 林 (はやし)'], head: ['林', 'はやし', 'hayashi', '林'],
        say: '木を2本並べると<b>林</b>。意味は部品を足しただけです。',
        v: 'build', d: { parts: [['木', '木'], ['木', '木']], result: ['林', 'はやし', 'hayashi', '林、木立'], t: 'green',
          hook: '木が2本：<b>小さな林</b>。' } },
      { at: ['木 + 木 + 木 = 森 (もり)'], head: ['森', 'もり', 'mori', '森'],
        say: '木3本で<b>森</b>。12画は難しそうですが、知っている部品1つが3回あるだけです。',
        v: 'build', d: { parts: [['木', '木'], ['木', '木'], ['木', '木']], result: ['森', 'もり', 'mori', '森'], t: 'green',
          hook: '上にまで木だらけ：<b>深い森</b>。' } },
      { at: ['亻 + 木 = 休 (やすむ)'], head: ['休', 'やすむ', 'yasumu', '休む'],
        say: '<b>亻</b> は 人 (ひと) が横に来た形。人が木のそばにいると<b>休</b>、休むです。',
        v: 'build', d: { parts: [['亻', '人'], ['木', '木']], result: ['休む', 'やすむ', 'yasumu', '休む、仕事を休む'], t: 'blue',
          hook: '私たちのフック：ハイカーが<b>木にもたれて</b>ひと休み。' } },
      { at: ['日 + 月 = 明 (あかるい)'], head: ['明', 'あかるい', 'akarui', '明るい'],
        say: '太陽と月で<b>明</b>、明るい。明るい (bright) や 説明 (explanation) で出会います。',
        v: 'build', d: { parts: [['日', '太陽'], ['月', '月']], result: ['明るい', 'あかるい', 'akarui', '明るい'], t: 'amber',
          hook: '私たちのフック：太陽と月が<b>同じ空に</b>。これ以上ないほど明るい。' } },
      { at: ['# 横に来ると形が変わる部品', '人 → 亻 · 水 → 氵 · 手 → 扌 · 心 → 忄'], head: ['形が変わる部品', 'かたちがかわるぶひん', 'katachi ga kawaru buhin', '形が変わる部品'],
        say: '<b>左側</b>に来ると細くなって形が変わる部品があります。両方の形を1つの部品として覚えましょう。',
        v: 'rows', d: { cols: ['元の形', '横の形', '使われる漢字'], ct: ['gray', 'purple', 'blue'], w: '1fr 1fr 2fr', rows: [
          [['人', '人'], ['亻', '人、横の形'], ['休・体・作', '休む · 体 · 作る']],
          [['水', '水'], ['氵', '水、横の形'], ['海・池・泳', '海 · 池 · 泳ぐ']],
          [['手', '手'], ['扌', '手、横の形'], ['持・打・投', '持つ · 打つ · 投げる']],
          [['心', '心'], ['忄', '心、横の形'], ['性・情', '性質 · 気持ち']]],
          note: '<b>氵</b> を見つければ、水に関係する漢字だともうわかります。' } },
      { at: ['# 1つの部品、たくさんの漢字', '木 は 林 森 休 校 村 机 の中に'], head: ['木のなかま', 'きのなかま', 'ki no nakama', '木のなかま'],
        say: '1つの部品、たくさんの漢字。<b>木</b> は林、森、休、校、村、机の中にあります。',
        v: 'family', d: { center: ['木', '木 · き'], t: 'green', items: [
          ['林', 'はやし', 'hayashi', '林'], ['森', 'もり', 'mori', '森'], ['休', 'やすむ', 'yasumu', '休む'],
          ['校', 'コウ', 'kō', '学校'], ['村', 'むら', 'mura', '村'], ['机', 'つくえ', 'tsukue', '机']],
          note: '<b>木</b> を一度覚えれば、6つすべてに有利なスタートが切れます。' } },
      { at: ['# 画ではなく部品を数える', '森 = 12画、でも部品は3つだけ'], head: ['画数より部品', 'かくすうよりぶひん', 'kakusū yori buhin', '画数より部品'],
        say: '画数はこわく見えます。<b>部品</b>の数は少ない：森は12画でも、覚えるのは部品3つだけ。',
        v: 'rows', d: { cols: ['漢字', '画数', '部品'], ct: ['blue', 'gray', 'green'], w: '1fr 1fr 2fr', on: 0,
          rows: KP_BUILT.map(function (b) { return [b[0], String(KP_STROKES[b[0]]), [b[1].join(' + '), KP_LBL[b[1].length]]]; }),
          note: '頭に入れるものが少ない：だから部品は効くのです。' } }
    ]
  }));

  /* ======================= 2. Radicals ======================= */
  S.push(lesson({
    level: 'core', key: 'c2', id: 'kb-radicals', title: '部首：意味がかくれている場所', pillar: '部首', file: 'kb-radicals.md',
    tag: '<b>部首</b> (部首) は、辞書が漢字を分類するときの部品です。<b>7つの位置</b>のどれかにあり、よく意味のヒントになります。',
    moral: 'まず部首を読む：その漢字が何についてか教えてくれることが多い',
    code: [
      '# 部首 · 部首 (ぶしゅ)',
      '辞書が漢字を分類するときの部品',
      'よく意味のヒントになる',
      '',
      '# 7つの位置',
      'へん 左 · つくり 右',
      'かんむり 上 · あし 下',
      'たれ 上 + 左 · にょう 左 + 下',
      'かまえ まわり',
      '',
      '# なかま',
      '氵 水：海 池 泳 洗 湯 酒',
      '言 ことば：話 語 読 記 説 計',
      '艹 植物：花 茶 草 薬 葉 菜',
      '',
      '# 注意',
      'ヒントであってルールではない：意味は移り変わる',
      '問 と 聞 には 門 があるが、部首は 口 と 耳'
    ],
    steps: [
      { at: ['# 部首 · 部首 (ぶしゅ)', '辞書が漢字を分類するときの部品', 'よく意味のヒントになる'], head: ['部首', 'ぶしゅ', 'bushu', '部首'],
        say: 'どの漢字にも<b>部首</b>が1つあります。辞書がその漢字を分類する部品で、よく意味のヒントになる部品です。',
        v: 'build', d: { parts: [['氵', '部首 · 水'], ['毎', '残りの部分']], result: ['海', 'うみ', 'umi', '海'], t: 'blue',
          hook: '<b>海</b> の部首は 氵 (水)：海は水なので、ヒントが合っています。' } },
      { at: ['# 7つの位置', 'へん 左 · つくり 右'], head: ['へん と つくり', '', 'hen to tsukuri', '左側と右側'],
        say: '部首が来る場所は7つ。いちばん多いのは<b>へん</b>、左側です。<b>つくり</b>は右側です。',
        v: 'pos', d: { on: [0, 1], note: '<b>休</b> は左に 亻、<b>別</b> は右に 刂 (かたな) があります。' } },
      { at: ['かんむり 上 · あし 下'], head: ['かんむり と あし', '', 'kanmuri to ashi', '冠と足'],
        say: '<b>かんむり</b> (冠) は上、花 の 艹 のように。<b>あし</b> (足) は下、思 の 心 のように。',
        v: 'pos', d: { on: [2, 3], note: '<b>花</b> はな：上に植物 · <b>思</b> おもう：下に心。' } },
      { at: ['たれ 上 + 左 · にょう 左 + 下', 'かまえ まわり'], head: ['たれ・にょう・かまえ', '', 'tare · nyō · kamae', 'たれる、つつむ、かこむ'],
        say: '3つは残りを包みます：<b>たれ</b>は上と左にかぶさり、<b>にょう</b>は左から下へのび、<b>かまえ</b>はまわりを囲みます。',
        v: 'pos', d: { on: [4, 5, 6], note: '<b>店</b> みせ：屋根 (广) · <b>近</b> ちかい：道 (⻌) · <b>国</b> くに：境 (囗)。' } },
      { at: ['氵 水：海 池 泳 洗 湯 酒'], head: ['さんずい', '', 'sanzui', '水の部首'],
        say: '<b>氵</b> (さんずい) は水の意味。海、池、泳ぐ、洗う、湯、酒：どれもぬれています。',
        v: 'family', d: { center: ['氵', '水 · さんずい'], t: 'blue', items: [
          ['海', 'うみ', 'umi', '海'], ['池', 'いけ', 'ike', '池'], ['泳ぐ', 'およぐ', 'oyogu', '泳ぐ'],
          ['洗う', 'あらう', 'arau', '洗う'], ['湯', 'ゆ', 'yu', 'お湯'], ['酒', 'さけ', '酒', '酒、アルコール']] } },
      { at: ['言 ことば：話 語 読 記 説 計'], head: ['ごんべん', '', 'gonben', 'ことばの部首'],
        say: '<b>言</b> (ごんべん) は言葉と話すことに関係します：話す、言語、読む、記す、説明、はかる。',
        v: 'family', d: { center: ['言', 'ことば · ごんべん'], t: 'purple', items: [
          ['話す', 'はなす', 'hanasu', '話す'], ['語', 'ゴ', 'go', '言語'], ['読む', 'よむ', 'yomu', '読む'],
          ['記', 'キ', 'ki', '書き記す'], ['説', 'セツ', 'setsu', '説明する'], ['計', 'ケイ', 'kei', 'はかる、計画']] } },
      { at: ['艹 植物：花 茶 草 薬 葉 菜'], head: ['くさかんむり', '', 'kusakanmuri', '草の冠'],
        say: '<b>艹</b> (くさかんむり) が上にあると植物：花、茶、草、薬 (昔は薬草から)、葉、菜。',
        v: 'family', d: { center: ['艹', '植物 · くさかんむり'], t: 'green', items: [
          ['花', 'はな', 'hana', '花'], ['茶', 'チャ', 'cha', '茶'], ['草', 'くさ', 'kusa', '草'],
          ['薬', 'くすり', 'kusuri', '薬'], ['葉', 'は', 'ha', '葉'], ['菜', 'サイ', 'sai', '野菜']] } },
      { at: ['# 注意', 'ヒントであってルールではない：意味は移り変わる', '問 と 聞 には 門 があるが、部首は 口 と 耳'], head: ['ヒントであってルールではない', '', '', 'ヒントであってルールではない'],
        say: '部首は<b>ヒント</b>であってルールではありません。意味は移り変わり、辞書が思いがけない部品で分類することもあります。',
        v: 'cards', d: { cols: 3, items: [
          { h: '洋 · 氵', t: 'amber', big: '洋', kj: 1, n: '大洋、そして<b>西洋</b> (西洋) の意味も：意味が広がりました。' },
          { h: '問 · 部首は 口', t: 'red', big: '問', kj: 1, n: '問い：門 (もん) があるのに、辞書は<b>口</b> (くち) を使います。' },
          { h: '聞 · 部首は 耳', t: 'red', big: '聞', kj: 1, n: '聞く：これも門があるのに、部首は<b>耳</b> (みみ) です。' }],
          note: '部首は<b>最初の推測</b>に使い、言葉で確かめましょう。' } }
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
    level: 'core', key: 'c3', id: 'kb-strokes', title: '5つのルールで書き順', pillar: '書く', file: 'kb-strokes.md',
    tag: '5つのルールで、ほとんどの漢字の<b>書き順</b>がわかります。1画ずつ番号つきで描かれる様子を見ましょう。',
    moral: '上から下、左から右、横から縦、外から中、つらぬく線は最後',
    code: [
      '# 書き順が大切な理由',
      '整ったバランスのよい形',
      '辞書で使う正しい画数',
      '手書き入力が読み取りやすい',
      '',
      '# ルール1 · 上から下へ：三',
      '# ルール2 · 左から右へ：川',
      '# ルール3 · 横から縦へ：十 木',
      '# ルール4 · 外、中、最後に閉じる：口 日',
      '# ルール5 · つらぬく長い線は最後：中',
      '',
      '# 注意',
      '右 は ノ から · 左 は 一 から',
      '',
      '# 練習',
      '画数を数えて、確かめる'
    ],
    steps: [
      { at: ['# 書き順が大切な理由', '整ったバランスのよい形', '辞書で使う正しい画数', '手書き入力が読み取りやすい'], head: ['書き順', 'かきじゅん', 'kakijun', '書き順'],
        say: '漢字には標準の<b>書き順</b>があります。ただの伝統ではなく、形がよくなり、画数も正しく数えられます。',
        v: 'cards', d: { items: [
          { h: '形', t: 'blue', big: '森', n: '正しい順番だと、それぞれの線が<b>正しい場所</b>に来て、漢字のバランスが整います。' },
          { h: '数える', t: 'green', big: '12', n: '辞書は<b>画数</b>で並んでいます。順番どおりに書くと正しく数えられます。' },
          { h: '手書き入力', t: 'purple', big: '入力', n: 'スマホやタブレットで漢字を手書きするとき、ふつうの順番のほうが<b>うまく</b>いきます。' }] } },
      { at: ['# ルール1 · 上から下へ：三'], head: ['上から下へ', 'うえからしたへ', 'ue kara shita e', '上から下へ'],
        say: 'ルール1：<b>上から下へ</b>書く。三 (さん) は3本の線、上が先。',
        v: 'skv', d: { items: [sk('三', 'さん', 'san', '三')], note: '上の線が先、下の線が最後：<b>3画</b>。' } },
      { at: ['# ルール2 · 左から右へ：川'], head: ['左から右へ', 'ひだりからみぎへ', 'hidari kara migi e', '左から右へ'],
        say: 'ルール2：<b>左から右へ</b>書く。川 (かわ) は左、真ん中、右の順。',
        v: 'skv', d: { items: [sk('川', 'かわ', 'kawa', '川', 'blue')], note: '左から右へ：<b>3画</b>。' } },
      { at: ['# ルール3 · 横から縦へ：十 木'], head: ['横から縦へ', 'よこからたてへ', 'yoko kara tate e', '横、そして縦'],
        say: 'ルール3：線が<b>交わる</b>ときは、ふつう横の線が先。十、そして 木 はそれを土台にします。',
        v: 'skv', d: { items: [sk('十', 'じゅう', 'jū', '十', 'green'), sk('木', 'き', 'ki', '木', 'green')],
          note: '木 = まず 十、次に左はらい、次に右はらい：<b>4画</b>。' } },
      { at: ['# ルール4 · 外、中、最後に閉じる：口 日'], head: ['外から中へ', 'そとからなかへ', 'soto kara naka e', '外、そして中'],
        say: 'ルール4：<b>外わく</b>を先に書き、中を埋め、<b>最後に下を閉じる</b>。荷物を詰めてから閉める箱のように。',
        v: 'skv', d: { items: [sk('口', 'くち', 'kuchi', '口', 'amber'), sk('日', 'ひ', 'hi', '太陽、日', 'amber')],
          note: '左の縦線と、上から右への折れが先。<b>下の線</b>で箱を閉じます。' } },
      { at: ['# ルール5 · つらぬく長い線は最後：中'], head: ['つらぬく線は最後', 'つらぬくせんはさいご', 'tsuranuku sen wa saigo', 'つらぬく線は最後'],
        say: 'ルール5：漢字全体を<b>つらぬく</b>線は最後。中 は箱が先、そして真ん中の長い線。',
        v: 'skv', d: { items: [sk('中', 'なか', 'naka', 'なか、内側', 'purple')], note: '箱が先 (3画)、そしてつらぬく<b>長い線</b>：4画。' } },
      { at: ['# 注意', '右 は ノ から · 左 は 一 から'], head: ['右と左', 'みぎとひだり', 'migi to hidari', '右と左'],
        say: '有名なわな：<b>右</b> (みぎ) は斜めの ノ から、でも<b>左</b> (ひだり) は横の線から始まります。',
        v: 'skv', d: { items: [sk('右', 'みぎ', 'migi', '右', 'red'), sk('左', 'ひだり', 'hidari', '左', 'red')],
          note: '<b>1画目</b>に色がついています。右 の ノ は短く、左 の ノ は長い。' } },
      { at: ['# 練習', '画数を数えて、確かめる'], head: ['画数を数えよう', 'かくすうをかぞえよう', 'kakusū o kazoeyō', '画数を数えよう'],
        say: '練習：5つのルールで各漢字の画数を数え、合計を確かめましょう。',
        v: 'rows', d: { cols: ['漢字', '画数', 'しくみ'], ct: ['blue', 'green', 'gray'], w: '110px 110px 1fr', rows: [
          ['中', String(SK_COUNT['中']), '箱3 + 真ん中の長い線'],
          ['日', String(SK_COUNT['日']), '外わく2 + 中1 + 下1'],
          ['右', String(SK_COUNT['右']), 'ノ + 横 + 口'],
          ['左', String(SK_COUNT['左']), '横 + ノ + 工'],
          ['木', String(SK_COUNT['木']), '十 + はらい2つ']],
          note: '毎回同じ5つのルール：順番<b>こそが</b>画数です。' } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kb-parts': {
      facts: [['象形文字 (しょうけいもじ)', '絵から始まった漢字：山、木、日、月'], ['会意文字 (かいいもじ)', '部品が合わさって意味になる漢字：林、森、休、明'],
        ['部品', '漢字の中のあらゆる部分。部首は特別な部品の1つ'], ['横の形', '人 → 亻, 水 → 氵, 手 → 扌, 心 → 忄']],
      pitfalls: ['漢字を部品の組み合わせではなく、毎回新しい線の絵として覚える。', '私たちのフックを字源として扱う。フックは覚えるための道具。本当の由来はよい辞書で確かめましょう。'],
      uses: ['新しい漢字を10画ではなく、2つか3つの部品で覚える。', '看板の漢字の意味を、知っている部品から推測する。'],
      interview: [{ q: '部品を学ぶと、なぜ漢字の勉強が速くなるのですか？', a: '各部品はたくさんの漢字で使い回されるので、新しい漢字は知っている部品2つのことが多いからです。10画以上ではなく2〜3個の部品を覚えればすみます。' }]
    },
    'kb-radicals': {
      facts: [['部首 (ぶしゅ)', '部首：辞書が漢字を分類するときの部品'], ['7つの位置', 'へん · つくり · かんむり · あし · たれ · にょう · かまえ'],
        ['氵 さんずい', '水：海、池、泳、洗'], ['言 ごんべん', '言葉と話すこと：話、語、読']],
      pitfalls: ['部首がいつも意味を教えてくれると思う：洋 には「西洋」の意味もある。', 'いちばん大きな部品を部首だと思う：問 の部首は 門 ではなく 口。'],
      uses: ['知らない漢字を、紙やアプリの辞書で部首から調べる。', '漢字をなかまに分けて、まとめて覚える。'],
      interview: [{ q: '部首とは何で、どう役立ちますか？', a: '辞書が漢字を分類するときの部品です。よく意味のヒントになる (氵 = 水) ので最初の推測ができ、それを言葉で確かめます。' }]
    },
    'kb-strokes': {
      facts: [['書き順 (かきじゅん)', '書き順'], ['画数 (かくすう)', '画数。辞書の並べ方に使う'],
        ['5つのルール', '上 → 下 · 左 → 右 · 横から縦 · 外、中、閉じる · つらぬく線は最後'], ['右 / 左', '右 は ノ から。左 は 一 から']],
      pitfalls: ['中を埋める前に箱 (口、日) を閉じる。', '中 の真ん中の長い線を早く書きすぎる。'],
      uses: ['書類やカードにきれいな漢字を書く。', '入力できない漢字を、スマホの手書き入力で描く。'],
      interview: [{ q: '中 の長い縦線はなぜ最後なのですか？', a: '漢字全体をつらぬく線は、それが横切る箱のあと、最後に書くからです。' }]
    }
  });
})();
