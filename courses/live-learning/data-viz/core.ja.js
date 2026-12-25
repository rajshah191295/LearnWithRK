/* Data Visualization track: Foundations lessons (level 'core'): choosing the chart from the question,
 * why position beats angle and area, and honest axes.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (paint() shows exactly the listed items), so jumping lands on the
 * same picture as playback. Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with tdataviz- (CSS: core.css, which also holds the chart pieces shared by all levels).
 * This file also defines window.TDV, small chart helpers reused by intermediate.js, advanced.js and realworld.js.
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;

  /* ======================= shared helpers (window.TDV) ======================= */
  var T = window.TDV = window.TDV || {};
  T.TONES = 'gray blue green red amber purple tdataviz-or tdataviz-sky tdataviz-teal tdataviz-pink tdataviz-ver tdataviz-ok tdataviz-mute';
  T.range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  T.sum = function (xs) { return xs.reduce(function (t, v) { return t + v; }, 0); };
  T.comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  T.must = function (ok, what) { if (!ok) throw new Error('data-viz: data drifted (' + what + ')'); };
  T.lin = function (d0, d1, r0, r1) { return function (v) { return r0 + (v - d0) * (r1 - r0) / (d1 - d0); }; };
  T.pts = function (p) { return 'M' + p.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' L'); };
  /* paint(a, 'id id ...'): show exactly these ids of the lesson, hide every other one */
  T.paint = function (all) {
    return function (a, shown) {
      var on = (shown || '').split(' ').filter(Boolean);
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
    };
  };
  T.tone = function (a, ids, t) { a.rm(ids, T.TONES); if (t) a.add(ids, t); };
  var attrs = function (o) {
    var s = '';
    Object.keys(o).forEach(function (k) { if (o[k] !== undefined && o[k] !== null && o[k] !== '') s += ' ' + k + '="' + o[k] + '"'; });
    return s;
  };
  T.svg = function (w, h, inner) { return '<svg class="tdataviz-svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' + inner + '</svg>'; };
  T.g = function (id, c, inner) { return '<g' + attrs({ id: id, 'class': c }) + '>' + inner + '</g>'; };
  T.rect = function (id, x, y, w, h, c, rx) { return '<rect' + attrs({ id: id, x: x, y: y, width: w, height: h, 'class': c, rx: rx }) + '/>'; };
  T.txt = function (id, x, y, s, c, anchor) { return '<text' + attrs({ id: id, x: x, y: y, 'class': c, 'text-anchor': anchor }) + '>' + s + '</text>'; };
  T.ln = function (id, x1, y1, x2, y2, c) { return '<line' + attrs({ id: id, x1: x1, y1: y1, x2: x2, y2: y2, 'class': c }) + '/>'; };
  T.path = function (id, d, c) { return '<path' + attrs({ id: id, d: d, 'class': c, pathLength: 1 }) + '/>'; };
  T.dot = function (id, x, y, r, c) { return '<circle' + attrs({ id: id, cx: x, cy: y, r: r, 'class': c }) + '/>'; };
  T.note = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'tdataviz-note hidden' }); };
  T.say = function (a, id, t, html) { a.show(id); T.tone(a, id, t); a.text(id + 't', html); };
  T.moral = function (id, y, s) { return I(id, 0, y, '<span>' + s + '</span>', { w: 800, cls: 'moral hidden' }); };

  var S = [];

  /* ======================= 1. Start from the question ======================= */
  (function () {
    var P = 'tdataviz-c1-';
    var STORES = ['渋谷', '上野', '吉祥寺', '池袋', '中野'];
    var CUPS = [420, 360, 310, 280, 190];                       /* cups per day, November */
    var WEEKS = [300, 320, 340, 330, 370, 390, 400, 420];      /* Shibuya, 8 weeks */
    var WAIT = [14, 38, 27, 12, 6, 3];                          /* orders per 2-minute wait bin */
    var HEAT = [[8, 10], [12, 14], [15, 20], [18, 26], [21, 31], [24, 38], [27, 44], [30, 52]];  /* °C, iced % */
    var MIX = [['ラテ', 40], ['ドリップ', 25], ['紅茶', 20], ['その他', 15]];
    var ALPHA = [3, 2, 4, 0, 1];                                /* stores in A–Z order (indexes into STORES) */
    T.must(T.sum(CUPS) === 1560 && T.sum(WAIT) === 100 && T.sum(MIX.map(function (m) { return m[1]; })) === 100 &&
      WEEKS[7] - WEEKS[0] === 120 && WAIT[1] + WAIT[2] === 65 &&
      ALPHA.join() === '3,2,4,0,1', 'chart-from-question');   /* Ikebukuro, Kichijoji, Nakano, Shibuya, Ueno */

    var QS = [
      ['blue', '<div class="tdataviz-qk">比較</div>いちばん売れている店は？', '棒グラフ'],
      ['purple', '<div class="tdataviz-qk">推移</div>渋谷は週ごとに伸びている？', '折れ線グラフ'],
      ['amber', '<div class="tdataviz-qk">分布</div>お客様の待ち時間は？', 'ヒストグラム'],
      ['green', '<div class="tdataviz-qk">関係</div>暑い日はアイスが売れる？', '散布図'],
      ['red', '<div class="tdataviz-qk">構成</div>ドリンクの構成比は？', '100%積み上げ棒']
    ];
    var qIds = QS.map(function (q, i) { return P + 'q' + i; });
    var aIds = QS.map(function (q, i) { return P + 'a' + i; });
    var G = ['cmp', 'trd', 'dst', 'rel', 'ptw', 'bad', 'tbl'].map(function (k) { return P + k; });
    var ALL = qIds.concat(G, [P + 'chart', P + 'n', P + 'moral']);
    var paint = T.paint(ALL);
    var BASE = 280, yv = T.lin(0, 450, BASE, 40);

    var axisY = function (pre, ticks, f) {
      return ticks.map(function (v, k) {
        return T.ln('', 50, f(v), 470, f(v), 'tdataviz-gr') + T.txt('', 44, f(v) + 4, String(v), 'tdataviz-tx', 'end');
      }).join('');
    };
    /* compare: sorted horizontal bars */
    var cmp = T.txt('', 0, 16, '店舗別の1日あたり杯数 · 11月', 'tdataviz-tt') +
      CUPS.map(function (v, i) {
        var y = 44 + i * 48;
        return T.txt('', 96, y + 20, STORES[i], 'tdataviz-tl', 'end') +
          T.rect('', 104, y, (v / 420 * 300).toFixed(1), 30, 'tdataviz-bar tdataviz-gx blue', 3) +
          T.txt('', 104 + v / 420 * 300 + 6, y + 20, String(v), 'tdataviz-tv');
      }).join('');
    /* trend: line over 8 weeks */
    var wx = function (k) { return 70 + k * 56; };
    var trd = T.txt('', 0, 16, '渋谷 · 1日あたり杯数、直近8週', 'tdataviz-tt') + axisY('t', [0, 150, 300, 450], yv) +
      WEEKS.map(function (v, k) { return T.txt('', wx(k), BASE + 18, 'W' + (k + 1), 'tdataviz-tx', 'middle'); }).join('') +
      T.path('', T.pts(WEEKS.map(function (v, k) { return [wx(k), yv(v)]; })), 'tdataviz-ln tdataviz-draw purple') +
      WEEKS.map(function (v, k) { return T.dot('', wx(k), yv(v), 4, 'tdataviz-dot tdataviz-pop purple'); }).join('') +
      T.txt('', wx(7), yv(420) - 12, '+' + (WEEKS[7] - WEEKS[0]) + ' 杯', 'tdataviz-tc purple', 'end');
    /* distribution: histogram of wait times */
    var hy = T.lin(0, 40, BASE, 60);
    var dst = T.txt('', 0, 16, '注文100件の待ち時間', 'tdataviz-tt') + axisY('d', [0, 20, 40], hy) +
      WAIT.map(function (c, i) {
        return T.rect('', 60 + i * 66, hy(c).toFixed(1), 65, (BASE - hy(c)).toFixed(1), 'tdataviz-bar tdataviz-gy amber') +
          T.txt('', 92 + i * 66, hy(c) - 6, String(c), 'tdataviz-tv', 'middle');
      }).join('') +
      T.range(7).map(function (k) { return T.txt('', 60 + k * 66, BASE + 18, String(2 * k), 'tdataviz-tx', 'middle'); }).join('') +
      T.txt('', 456, BASE + 36, '待ち時間（分）', 'tdataviz-tx', 'end');
    /* relationship: scatter */
    var sx = T.lin(5, 32, 60, 460), sy = T.lin(0, 60, BASE, 40);
    var rel = T.txt('', 0, 16, '最高気温（°C）とアイスドリンクの割合', 'tdataviz-tt') +
      [0, 20, 40, 60].map(function (v) { return T.ln('', 50, sy(v), 470, sy(v), 'tdataviz-gr') + T.txt('', 44, sy(v) + 4, v + '%', 'tdataviz-tx', 'end'); }).join('') +
      [10, 15, 20, 25, 30].map(function (t) { return T.txt('', sx(t), BASE + 18, t + '°', 'tdataviz-tx', 'middle'); }).join('') +
      HEAT.map(function (p) { return T.dot('', sx(p[0]).toFixed(1), sy(p[1]).toFixed(1), 6, 'tdataviz-dot tdataviz-pop green'); }).join('') +
      T.txt('', 456, BASE + 36, '1点 = 1日', 'tdataviz-tx', 'end');
    /* part-to-whole: one 100% bar */
    var MT = ['blue', 'tdataviz-or', 'tdataviz-teal', 'tdataviz-mute'], acc = 0;
    var ptw = T.txt('', 0, 16, 'ドリンク構成 · 販売杯数の割合', 'tdataviz-tt') +
      MIX.map(function (m, i) {
        var x = 30 + acc * 4.3, w = m[1] * 4.3; acc += m[1];
        return T.rect('', x.toFixed(1), 110, (w - 2).toFixed(1), 60, 'tdataviz-bar tdataviz-gx ' + MT[i], 3) +
          T.txt('', (x + w / 2).toFixed(1), 146, m[1] + '%', 'tdataviz-tv', 'middle') +
          T.txt('', (x + w / 2).toFixed(1), 196, m[0], 'tdataviz-tl', 'middle');
      }).join('') +
      T.txt('', 30, 240, '部分が少なく、合計に意味があるときに使えます。', 'tdataviz-ts');
    /* wrong chart: a line through categories */
    var bx = function (k) { return 80 + k * 92; };
    var bad = T.txt('', 0, 16, '店舗別の1日あたり杯数（折れ線）', 'tdataviz-tt') + axisY('b', [0, 150, 300, 450], yv) +
      ALPHA.map(function (i, k) { return T.txt('', bx(k), BASE + 18, STORES[i], 'tdataviz-tx', 'middle'); }).join('') +
      T.path('', T.pts(ALPHA.map(function (i, k) { return [bx(k), yv(CUPS[i])]; })), 'tdataviz-ln tdataviz-draw red') +
      ALPHA.map(function (i, k) { return T.dot('', bx(k), yv(CUPS[i]), 4, 'tdataviz-dot red'); }).join('') +
      T.txt('', 260, 60, '店舗の間に「推移」？', 'tdataviz-bad', 'middle');
    var tbl = '<table class="tdataviz-c-tbl"><tr><th>店舗</th><th class="r">杯数 / 日</th><th class="r">割合</th></tr>' +
      CUPS.map(function (v, i) { return '<tr><td>' + STORES[i] + '</td><td class="r">' + v + '</td><td class="r">' + (100 * v / 1560).toFixed(1) + '%</td></tr>'; }).join('') +
      '<tr><td><b>合計</b></td><td class="r"><b>1,560</b></td><td class="r">100%</td></tr></table>';

    var chart = function (k, aShown, hot) {
      return function (a) {
        var g = k < 0 ? '' : G[k];
        paint(a, qIds.join(' ') + ' ' + P + 'chart ' + g);
        a.rm(qIds, 'on dim');
        qIds.forEach(function (id, i) { if (hot !== undefined && i !== hot) a.add(id, 'dim'); });
        if (hot !== undefined) a.add(qIds[hot], 'on');
        aIds.forEach(function (id, i) { if (aShown.indexOf(i) >= 0) a.show(id); else a.hide(id); });
        T.tone(a, qIds[0], hot === 0 && k === 5 ? 'red' : 'blue');
      };
    };

    S.push({
      level: 'core', id: 'chart-from-question', title: '問いから始める', pillar: '選び方', file: 'pick_chart.py',
      tag: 'データではなく<b>問い</b>がグラフを決めます：比較 → 棒、推移 → 折れ線、分布 → ヒストグラム、関係 → 散布図、構成 → 積み上げ棒。',
      code: [
        '# Hanami Coffee · pick the chart from the question',
        'CHART = {',
        '    "compare":       "bar",          # which store sells most?',
        '    "trend":         "line",         # is Shibuya growing?',
        '    "distribution":  "histogram",    # how long do people wait?',
        '    "relationship":  "scatter",      # does heat sell iced drinks?',
        '    "part_to_whole": "stacked bar",  # what is the drink mix?',
        '}',
        'def pick_chart(question_type):',
        '    return CHART.get(question_type, "table")  # no single question',
        '',
        'cups = {"Shibuya": 420, "Ueno": 360, "Kichijoji": 310,',
        '        "Ikebukuro": 280, "Nakano": 190}',
        'ranked = sorted(cups.items(), key=lambda kv: -kv[1])',
        'print(pick_chart("compare"), ranked[0])  # bar (\'Shibuya\', 420)'
      ].join('\n'),
      html:
        QS.map(function (q, i) {
          return I(qIds[i], 16, 26 + i * 60, q[1] + ' <span class="tdataviz-ans hidden" id="' + aIds[i] + '">' + q[2] + '</span>',
            { cls: 'tdataviz-q tdataviz-c-q ' + q[0] + ' hidden', style: 'height:auto;min-height:50px' });
        }).join('') +
        I(P + 'chart', 290, 22, '', { w: 494, h: 316, cls: 'tdataviz-panel hidden' }) +
        I(P + 'svgbox', 306, 34, T.svg(470, 300,
          T.g(G[0], 'hidden', cmp) + T.g(G[1], 'hidden', trd) + T.g(G[2], 'hidden', dst) + T.g(G[3], 'hidden', rel) +
          T.g(G[4], 'hidden', ptw) + T.g(G[5], 'hidden', bad)), { w: 470, h: 300 }) +
        I(G[6], 350, 60, tbl, { cls: 'hidden' }) +
        T.note(P + 'n', 16, 346, 768) +
        T.moral(P + 'moral', 398, 'まず問いに名前を付ける。グラフはその後'),
      steps: [
        { line: [0, 1, 7], say: '何かを描く前に、読み手の<b>問い</b>を1文で書きます。ビジネスのグラフのほとんどは5種類の問いでカバーできます。', run: function (a) {
          paint(a, qIds.join(' ') + ' ' + P + 'chart');
          a.rm(qIds, 'on dim'); a.hide(aIds); T.tone(a, qIds[0], 'blue');
        }, wait: 3400 },
        { line: [2, 11, 12, 13], say: '項目の<b>比較</b>：共通の基線にそろえた棒を<b>並べ替え</b>て、順位が上から下へ読めるようにします。渋谷がいちばん売れています。', run: chart(0, [0], 0), wait: 3400 },
        { line: [3], say: '時間の<b>推移</b>：時間は左から右へ流れ、各週は前の週に続くので<b>線</b>で点を結びます。', run: chart(1, [0, 1], 1), wait: 3400 },
        { line: [4], say: '<b>分布</b>：値の散らばり方です。<b>ヒストグラム</b>は待ち時間のビンごとに注文を数えます。多くは2〜6分（100件中65件）、10分を超える人も少しいます。', run: chart(2, [0, 1, 2], 2), wait: 3800 },
        { line: [5], say: '2つの指標の<b>関係</b>：<b>散布図</b>で1日を1点にします。暑い日ほどアイスドリンクが増えます。', run: chart(3, [0, 1, 2, 3], 3), wait: 3400 },
        { line: [6], say: '<b>構成</b>：1本の<b>100%積み上げ棒</b>で構成比を示します。ラテが杯数の40%です。部分は数個にとどめます。', run: chart(4, [0, 1, 2, 3, 4], 4), wait: 3400 },
        { line: [2, 13], say: '間違ったグラフは誤った話をします。ABC順に並べた店舗を<b>線</b>で結ぶと、店舗の間に推移があるように見えます。店舗に順序はないので、棒を使います。', run: function (a) {
          chart(5, [0, 1, 2, 3, 4], 0)(a);
          T.say(a, P + 'n', 'red', '線は「1つのものが順に変化する」（多くは時間）ことを意味します。別々のカテゴリーの間の傾きには意味がありません。');
        }, wait: 3800 },
        { line: [8, 9], say: '1つの問いに絞れない、または正確な数字が必要？ それなら小さな<b>表</b>がグラフに勝ります。', run: function (a) {
          chart(-1, [0, 1, 2, 3, 4])(a);
          a.show(G[6]);
        }, wait: 3400 },
        { line: [8, 9, 14], say: 'つまり、まず問いに名前を付け、それからグラフを選びます。同じコーヒーのデータが、5つの問いに5つの違うグラフになりました。', run: function (a) {
          chart(-1, [0, 1, 2, 3, 4])(a);
          a.show(G[6] + ' ' + P + 'moral');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Position beats angle and area ======================= */
  (function () {
    var P = 'tdataviz-c2-';
    var NAMES = ['唐揚げ', '鮭', 'カレー', '豆腐', 'そば'];
    var SHARE = [23, 21, 20, 19, 17];                 /* % of bento revenue, Kumo Bento (fictional) */
    var MIXED = [2, 0, 4, 1, 3];                       /* unsorted order shown first */
    var ANG = SHARE.map(function (v) { return v * 3.6; });
    var RAD = SHARE.map(function (v) { return Math.sqrt(v); });
    T.must(T.sum(SHARE) === 100 && ANG.map(function (v) { return v.toFixed(1); }).join() === '82.8,75.6,72.0,68.4,61.2' &&
      (RAD[0] / RAD[4]).toFixed(2) === '1.16' && (SHARE[0] / SHARE[4]).toFixed(2) === '1.35', 'position-beats-angle');
    var TN = ['blue', 'tdataviz-or', 'tdataviz-teal', 'tdataviz-pink', 'tdataviz-sky'];

    /* pie, centre (120,130) r 95 */
    var cx = 120, cy = 128, R = 92, a0 = -90;
    var pie = SHARE.map(function (v, i) {
      var s = a0 * Math.PI / 180, e = (a0 + ANG[i]) * Math.PI / 180;
      var mid = (s + e) / 2; a0 += ANG[i];
      var d = 'M' + cx + ' ' + cy + ' L' + (cx + R * Math.cos(s)).toFixed(1) + ' ' + (cy + R * Math.sin(s)).toFixed(1) +
        ' A' + R + ' ' + R + ' 0 0 1 ' + (cx + R * Math.cos(e)).toFixed(1) + ' ' + (cy + R * Math.sin(e)).toFixed(1) + ' Z';
      return '<path class="tdataviz-bar ' + TN[i] + '" d="' + d + '" stroke="var(--card)" stroke-width="2"/>' +
        T.txt(P + 'pl' + i, (cx + (R + 16) * Math.cos(mid)).toFixed(1), (cy + (R + 16) * Math.sin(mid) + 4).toFixed(1), '?', 'tdataviz-tv', 'middle');
    }).join('');
    /* bubbles: area ∝ share */
    var bub = SHARE.map(function (v, i) {
      var r = RAD[i] * 9.5;
      var x = [60, 150, 60, 150, 105][i], y = [62, 62, 160, 160, 228][i];
      return T.dot('', x, y, r.toFixed(1), 'tdataviz-dot tdataviz-pop ' + TN[i]) + T.txt(P + 'bl' + i, x, y + 4, '?', 'tdataviz-tv', 'middle');
    }).join('');
    /* bars: rows positioned by transform so they can be sorted */
    var bars = SHARE.map(function (v, i) {
      return T.g(P + 'r' + i, '',
        T.txt('', 62, 19, NAMES[i], 'tdataviz-tl', 'end') +
        T.rect('', 68, 4, (v * 7).toFixed(1), 22, 'tdataviz-bar tdataviz-gx ' + TN[i], 3) +
        T.txt(P + 'bv' + i, 74 + v * 7, 20, v + '%', 'tdataviz-tv'));
    }).join('');
    var rowY = function (k) { return 'translate(0px,' + (24 + k * 42) + 'px)'; };
    var order = function (a, list) { list.forEach(function (i, k) { a.css(P + 'r' + i, 'transform', rowY(k)); }); };

    var ALL = [P + 'pie', P + 'bub', P + 'bar', P + 'pl', P + 'bl', P + 'barl', P + 'lad', P + 'two', P + 'n', P + 'moral'].concat(
      SHARE.map(function (v, i) { return P + 'bv' + i; }));
    var paint = T.paint(ALL);
    var pieQ = function (a, label) { SHARE.forEach(function (v, i) { a.text(P + 'pl' + i, label ? NAMES[i].charAt(0) : '?'); }); };

    S.push({
      level: 'core', id: 'position-beats-angle', title: '角度や面積より位置', pillar: '知覚', file: 'perception.py',
      tag: '目は角度や面積よりも<b>共通の目盛り上の位置</b>をずっと正確に判断します。比べるべき数字は、そろえた棒に載せましょう。',
      code: [
        '# Kumo Bento · share of revenue by bento (%)',
        'share = {"Karaage": 23, "Salmon": 21, "Curry": 20, "Tofu": 19, "Soba": 17}',
        'assert sum(share.values()) == 100',
        'angle = {k: round(v * 3.6, 1) for k, v in share.items()}  # pie',
        'print(angle)   # 82.8 75.6 72.0 68.4 61.2 degrees: hard to rank',
        'import math',
        'radius = {k: math.sqrt(v) for k, v in share.items()}  # area ∝ value',
        'print(round(radius["Karaage"] / radius["Soba"], 2))  # 1.16',
        'print(round(share["Karaage"] / share["Soba"], 2))    # 1.35',
        'ranked = sorted(share, key=share.get, reverse=True)',
        'print(ranked)  # bars on one baseline: easy to rank',
        '# accuracy, best to worst (Cleveland & McGill, 1984)',
        'LADDER = ["position, common scale", "position, non-aligned scales",',
        '          "length, direction, angle", "area",',
        '          "volume, curvature", "shading, colour saturation"]'
      ].join('\n'),
      html:
        I(P + 'pl', 20, 14, '円グラフ · 角度', { w: 240, cls: 'tdataviz-c-pl hidden' }) +
        I(P + 'bl', 280, 14, 'バブル · 面積', { w: 210, cls: 'tdataviz-c-pl hidden' }) +
        I(P + 'barl', 510, 14, '棒 · 位置', { w: 270, cls: 'tdataviz-c-pl hidden' }) +
        I(P + 'pie', 20, 40, T.svg(240, 250, pie), { w: 240, h: 250, cls: 'hidden' }) +
        I(P + 'bub', 280, 40, T.svg(210, 270, bub), { w: 210, h: 270, cls: 'hidden' }) +
        I(P + 'bar', 510, 40, T.svg(270, 250, T.ln('', 68, 14, 68, 236, 'tdataviz-ax') + bars), { w: 270, h: 250, cls: 'hidden' }) +
        I(P + 'lad', 20, 40, '<div class="hd">視覚チャネルの正確さ</div><ol>' +
          '<li class="on">共通の目盛り上の位置</li><li>そろっていない目盛り上の位置</li><li>長さ、方向、角度</li>' +
          '<li>面積</li><li>体積、曲率</li><li>濃淡、色の彩度</li></ol>', { w: 470, cls: 'card blue tdataviz-list hidden' }) +
        I(P + 'two', 30, 210, T.svg(120, 120,
          '<path class="tdataviz-bar blue" d="M60 60 L60 6 A54 54 0 1 1 9.6 79.5 Z" stroke="var(--card)" stroke-width="2"/>' +
          '<path class="tdataviz-bar tdataviz-mute" d="M60 60 L9.6 79.5 A54 54 0 0 1 60 6 Z" stroke="var(--card)" stroke-width="2"/>' +
          T.txt('', 76, 72, '70%', 'tdataviz-tv', 'middle') + T.txt('', 34, 50, '30%', 'tdataviz-tv', 'middle')), { w: 120, h: 120, cls: 'hidden' }) +
        T.note(P + 'n', 20, 340, 760) +
        T.moral(P + 'moral', 398, '比べるものは1つの目盛り上の位置で表す'),
      steps: [
        { line: [0, 1, 2], say: '5種類の弁当で売上を分けています。どの扇形がいちばん大きい？ 4番目は？ 円グラフから<b>順位を付けて</b>みてください。', run: function (a) {
          paint(a, P + 'pie ' + P + 'pl'); pieQ(a, false);
        }, wait: 3600 },
        { line: [3, 4], say: '難しいですね。角度は82.8°、75.6°、72.0°、68.4°、61.2°です。目は<b>角度</b>の判断が苦手なので、小さな差は消えてしまいます。', run: function (a) {
          paint(a, P + 'pie ' + P + 'pl ' + P + 'n'); pieQ(a, false);
          T.say(a, P + 'n', 'amber', '隣り合う扇形の差は1〜2ポイントだけです。円グラフだけでは、カレー、豆腐、鮭の順位はほとんどの人には付けられません。');
        }, wait: 3800 },
        { line: [5, 6, 7, 8], say: '<b>面積</b>はさらに悪いです。唐揚げはそばより35%大きいのに、バブルの半径は16%しか大きくないので、差が実際より小さく見えます。', run: function (a) {
          paint(a, P + 'pie ' + P + 'pl ' + P + 'bub ' + P + 'bl ' + P + 'n'); pieQ(a, false);
          T.say(a, P + 'n', 'amber', '値の比 23 ÷ 17 = <b>1.35</b>、半径の比 √23 ÷ √17 = <b>1.16</b>。人は円の大きさを面積ではなく直径で判断しがちです。');
        }, wait: 4000 },
        { line: [9], say: '次に、同じ数字を<b>1つの基線にそろえた棒</b>にします。並べ替える前でも、どれが長いか分かります。共通の目盛りで端点を比べているからです。', run: function (a) {
          paint(a, P + 'pie ' + P + 'pl ' + P + 'bub ' + P + 'bl ' + P + 'bar ' + P + 'barl'); pieQ(a, false); order(a, MIXED);
        }, wait: 3600 },
        { line: [9, 10], say: '棒を<b>並べ替える</b>と、順位がそのまま読めます：唐揚げ、鮭、カレー、豆腐、そば。', run: function (a) {
          paint(a, P + 'pie ' + P + 'pl ' + P + 'bub ' + P + 'bl ' + P + 'bar ' + P + 'barl'); pieQ(a, false); order(a, [0, 1, 2, 3, 4]);
        }, wait: 3200 },
        { line: [10], say: '棒の端に値を添えます。2ポイントの差（23%対21%）が、見えて<b>しかも</b>読めるようになります。', run: function (a) {
          paint(a, P + 'pie ' + P + 'pl ' + P + 'bub ' + P + 'bl ' + P + 'bar ' + P + 'barl ' + SHARE.map(function (v, i) { return P + 'bv' + i; }).join(' '));
          pieQ(a, false); order(a, [0, 1, 2, 3, 4]);
        }, wait: 3200 },
        { line: [11, 12, 13, 14], say: 'これは古典的な実験（Cleveland & McGill、1984年）と一致します。<b>共通の目盛り上の位置</b>が最も正確に判断され、面積や色の濃淡は最も不正確です。', run: function (a) {
          paint(a, P + 'lad ' + P + 'bar ' + P + 'barl ' + SHARE.map(function (v, i) { return P + 'bv' + i; }).join(' '));
          order(a, [0, 1, 2, 3, 4]);
        }, wait: 4000 },
        { line: [11], say: '円グラフが向くことは？ あります。<b>2〜3個の部分</b>で勝者がはっきりしていて、「全体の一部」こそがメッセージのときです。', run: function (a) {
          paint(a, P + 'lad ' + P + 'two ' + P + 'bar ' + P + 'barl ' + SHARE.map(function (v, i) { return P + 'bv' + i; }).join(' '));
          order(a, [0, 1, 2, 3, 4]); a.move(P + 'two', 30, 216);
          T.say(a, P + 'n', 'green', '70 / 30の分割なら円グラフで十分読めます。似た大きさの5つの扇形は読めません。'); a.move(P + 'n', 170, 270); a.css(P + 'n', 'width', '320px');
        }, wait: 3600 },
        { line: [9, 10], say: 'ルール：読み手が比べるものは<b>そろえた位置</b>に、並べ替えて、ラベル付きで置きます。', run: function (a) {
          paint(a, P + 'lad ' + P + 'bar ' + P + 'barl ' + P + 'moral ' + SHARE.map(function (v, i) { return P + 'bv' + i; }).join(' '));
          order(a, [0, 1, 2, 3, 4]);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Honest axes ======================= */
  (function () {
    var P = 'tdataviz-c3-';
    var SALES = [102, 108];                            /* ¥ million, Osaka vs Nagoya, November */
    var px = function (v, lo, hi) { return (v - lo) / (hi - lo) * 200; };
    var CUT = SALES.map(function (v) { return px(v, 100, 110); });
    var HON = SALES.map(function (v) { return px(v, 0, 120); });
    var SHOWN = CUT[1] / CUT[0] - 1, REAL = SALES[1] / SALES[0] - 1, LIE = SHOWN / REAL;
    var MON = [96, 98, 97, 100, 101, 103, 102, 104, 106, 105, 107, 108];   /* Nagoya, 12 months */
    T.must(CUT.join() === '40,160' && HON.map(Math.round).join() === '170,180' && SHOWN === 3 &&
      (100 * REAL).toFixed(1) === '5.9' && LIE.toFixed(1) === '51.0' && MON[11] === SALES[1], 'honest-axes');
    var NM = ['大阪', '名古屋'];
    var BASE = 250, BX = [90, 190];

    /* bar chart; heights set per step through CSS (y, height) */
    var tickTxt = function (k) { return P + 'tk' + k; };
    var barSvg = T.txt('', 0, 16, '月間売上（百万円）', 'tdataviz-tt') +
      T.range(3).map(function (k) { return T.ln(P + 'tg' + k, 40, BASE - k * 100, 300, BASE - k * 100, 'tdataviz-gr') + T.txt(tickTxt(k), 34, BASE - k * 100 + 4, '', 'tdataviz-tx', 'end'); }).join('') +
      T.ln('', 40, BASE, 300, BASE, 'tdataviz-ax') +
      SALES.map(function (v, i) {
        return T.rect(P + 'b' + i, BX[i], BASE - 40, 70, 40, 'tdataviz-bar ' + (i ? 'tdataviz-or' : 'blue'), 2) +
          T.txt(P + 'v' + i, BX[i] + 35, BASE - 48, String(v), 'tdataviz-tv', 'middle') +
          T.txt('', BX[i] + 35, BASE + 18, NM[i], 'tdataviz-tl', 'middle');
      }).join('') +
      T.txt(P + 'zero', 44, BASE - 210, '軸が100から始まっている！', 'tdataviz-bad');
    var setBars = function (a, lo, hi) {
      SALES.forEach(function (v, i) {
        var h = px(v, lo, hi);
        a.css(P + 'b' + i, 'y', (BASE - h) + 'px'); a.css(P + 'b' + i, 'height', h + 'px');
        a.css(P + 'v' + i, 'transform', 'translate(0px,' + (40 - h) + 'px)');
      });
      [0, 1, 2].forEach(function (k) { a.text(tickTxt(k), String(Math.round(lo + (hi - lo) * k / 2))); });
    };
    /* line chart (zoomed axis is fine) */
    var lx = function (k) { return 44 + k * 21; }, ly = T.lin(95, 110, 200, 40);
    var lineSvg = T.txt('', 0, 16, '名古屋 · 直近12か月', 'tdataviz-tt') +
      [95, 100, 105, 110].map(function (v) { return T.ln('', 36, ly(v), 290, ly(v), 'tdataviz-gr') + T.txt('', 30, ly(v) + 4, String(v), 'tdataviz-tx', 'end'); }).join('') +
      T.path(P + 'lp', T.pts(MON.map(function (v, k) { return [lx(k), ly(v)]; })), 'tdataviz-ln tdataviz-draw tdataviz-or') +
      T.txt('', 36, 226, 'y軸：95〜110、ラベルあり', 'tdataviz-ts');
    /* aspect ratio: same line, flat vs tall */
    var shape = function (w, h) {
      var f = T.lin(95, 110, h, 0);
      return T.pts(MON.map(function (v, k) { return [k * w / 11, f(v)]; }));
    };
    var aspSvg = T.g('', '', '<g transform="translate(10,30)">' + T.rect('', -6, -6, 232, 42, 'tdataviz-frame') + T.path('', shape(220, 30), 'tdataviz-ln tdataviz-or') + '</g>' +
      T.txt('', 10, 98, '平ら：「ほとんど動かない」', 'tdataviz-ts')) +
      '<g transform="translate(60,120)">' + T.rect('', -6, -6, 92, 132, 'tdataviz-frame') + T.path('', shape(80, 120), 'tdataviz-ln tdataviz-or') + '</g>' +
      T.txt('', 170, 200, '縦長：「急上昇」', 'tdataviz-ts');
    /* dual axis */
    var VIS = [30, 29, 31, 30, 32, 31, 33, 32, 33, 34, 33, 34];   /* visitors (thousand) */
    var dy = T.lin(95, 110, 200, 40);
    var dual = function (lo, hi) { var f = T.lin(lo, hi, 200, 40); return T.pts(VIS.map(function (v, k) { return [lx(k), f(v)]; })); };
    var dualSvg = T.txt('', 0, 16, '売上と来店者数 · 2つのy軸', 'tdataviz-tt') +
      T.ln('', 36, 40, 36, 200, 'tdataviz-ax') + T.ln('', 290, 40, 290, 200, 'tdataviz-ax') +
      T.txt('', 30, 44, '110', 'tdataviz-tx', 'end') + T.txt('', 30, 204, '95', 'tdataviz-tx', 'end') +
      T.txt(P + 'dhi', 296, 44, '', 'tdataviz-tx') + T.txt(P + 'dlo', 296, 204, '', 'tdataviz-tx') +
      T.path('', T.pts(MON.map(function (v, k) { return [lx(k), dy(v)]; })), 'tdataviz-ln tdataviz-or') +
      T.path(P + 'dp', dual(20, 40), 'tdataviz-ln tdataviz-teal') +
      T.txt('', 40, 226, '売上（左）· 来店者数（右）', 'tdataviz-ts');
    var setDual = function (a, lo, hi) {
      a.text(P + 'dhi', String(hi)); a.text(P + 'dlo', String(lo));
      a.css(P + 'dp', 'd', 'path("' + dual(lo, hi) + '")');
    };

    var ALL = [P + 'bars', P + 'zero', P + 'line', P + 'asp', P + 'dual', P + 'n', P + 'gap', P + 'moral'];
    var paint = T.paint(ALL);

    S.push({
      level: 'core', id: 'honest-axes', title: '正直な軸', pillar: '誠実さ', file: 'axes.py',
      tag: '棒の<b>長さ</b>が値なので、棒は<b>ゼロ</b>から始めます。線は拡大してもかまいませんが、軸には必ずラベルを付け、印象づけるための目盛りは選びません。',
      code: [
        '# Osaka vs Nagoya · monthly sales (¥ million)',
        'sales = {"Osaka": 102, "Nagoya": 108}',
        'def bar_height(v, axis_min, axis_max, px=200):',
        '    return (v - axis_min) / (axis_max - axis_min) * px',
        'cut = {k: bar_height(v, 100, 110) for k, v in sales.items()}',
        'print(cut)  # Osaka 40 px, Nagoya 160 px: looks 4x bigger',
        'shown = cut["Nagoya"] / cut["Osaka"] - 1     # 3.0 (300%)',
        'real = sales["Nagoya"] / sales["Osaka"] - 1  # 0.059 (5.9%)',
        'print(round(shown / real, 1))                # lie factor 51.0',
        'honest = {k: bar_height(v, 0, 120) for k, v in sales.items()}',
        'print(honest)  # Osaka 170 px, Nagoya 180 px',
        'gap = sales["Nagoya"] - sales["Osaka"]',
        'print(f"+¥{gap}M (+{real:.1%})")             # +¥6M (+5.9%)',
        '# lines may zoom: position, not length, carries the value',
        '# two y-axes: the designer picks where lines cross'
      ].join('\n'),
      html:
        I(P + 'bars', 20, 20, T.svg(330, 280, barSvg), { w: 330, h: 280, cls: 'hidden' }) +
        I(P + 'gap', 380, 40, '<div class="hd">差そのものを示す</div><div class="field"><i>名古屋 − 大阪</i><b>+¥6M</b></div>' +
          '<div class="field"><i>比率</i><b>+5.9%</b></div>', { w: 250, cls: 'card green hidden' }) +
        I(P + 'line', 400, 20, T.svg(340, 240, lineSvg), { w: 340, h: 240, cls: 'hidden' }) +
        I(P + 'asp', 400, 20, T.svg(340, 270, aspSvg), { w: 340, h: 270, cls: 'hidden' }) +
        I(P + 'dual', 400, 20, T.svg(340, 240, dualSvg), { w: 340, h: 240, cls: 'hidden' }) +
        T.note(P + 'n', 20, 320, 760) +
        T.moral(P + 'moral', 398, '棒はゼロから、軸にはラベル、目盛りは伝えるために'),
      steps: [
        { line: [0, 1], say: 'あるスライドが2つの支店を比べています。名古屋の棒は大阪の<b>4倍</b>です。名古屋の圧勝でしょうか？', run: function (a) {
          paint(a, P + 'bars'); setBars(a, 100, 110);
        }, wait: 3400 },
        { line: [2, 3, 4, 5], say: '軸を読みましょう。0ではなく<b>100</b>から始まっています。棒は100より上の部分だけを示しています：40 px対160 px。', run: function (a) {
          paint(a, P + 'bars ' + P + 'zero'); setBars(a, 100, 110); a.flash(P + 'zero');
        }, wait: 3400 },
        { line: [6, 7, 8], say: '絵は300%の差を示していますが、データの差は5.9%です。この比が<b>嘘の係数</b>で、51です。正直なグラフでは1に近くなります。', run: function (a) {
          paint(a, P + 'bars ' + P + 'zero ' + P + 'n'); setBars(a, 100, 110);
          T.say(a, P + 'n', 'red', '嘘の係数 = 図で示した効果 ÷ データの効果 = 3.0 ÷ 0.059 = <b>' + LIE.toFixed(1) + '</b>。この用語は、グラフの誠実さに関するエドワード・タフトの仕事から来ています。');
        }, wait: 4000 },
        { line: [9, 10], say: '修正：棒を<b>ゼロ</b>から始めます。これで170 px対180 px。絵がデータと一致し、差は小さいと分かります。', run: function (a) {
          paint(a, P + 'bars'); setBars(a, 0, 120);
        }, wait: 3400 },
        { line: [11, 12], say: '<b>差</b>がメッセージなら、差そのものを示します：+¥6M、+5.9%。棒を引き伸ばしてごまかしてはいけません。', run: function (a) {
          paint(a, P + 'bars ' + P + 'gap'); setBars(a, 0, 120);
        }, wait: 3400 },
        { line: [13], say: '線は違います。長さではなく<b>位置</b>が値を表すので、拡大した軸（95〜110）も、はっきりラベルがあれば問題ありません。', run: function (a) {
          paint(a, P + 'bars ' + P + 'line'); setBars(a, 0, 120);
        }, wait: 3600 },
        { line: [13], say: '枠の<b>形</b>も話を変えます。同じ12か月が、横長だと平らに、縦長だと劇的に見えます。傾きは45°近くを目安にします。', run: function (a) {
          paint(a, P + 'bars ' + P + 'asp'); setBars(a, 0, 120);
        }, wait: 3800 },
        { line: [14], say: '2つのy軸はいちばん巧妙な手口です。それぞれの目盛りを選ぶことで、作り手が<b>線の交わる場所</b>を決められます。同じデータで違う話になります。', run: function (a) {
          paint(a, P + 'bars ' + P + 'dual ' + P + 'n'); setBars(a, 0, 120); setDual(a, 26, 36);
          T.say(a, P + 'n', 'amber', '右軸を26〜36にすると、来店者数が売上の真上に重なります。変えれば交差したり離れたりします。2つのパネルにするか、両方を100で指数化しましょう。');
        }, wait: 4200 },
        { line: [9, 10, 13], say: '棒はゼロから、すべての軸にラベル、目盛りは印象づけるためではなく<b>伝える</b>ために選びます。', run: function (a) {
          paint(a, P + 'bars ' + P + 'line ' + P + 'moral'); setBars(a, 0, 120);
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'chart-from-question': {
      facts: [
        ['比較', '共通の基線にそろえた棒（または点）を並べ替える。ラベルが長いときは横棒'],
        ['推移', 'x軸に時間。連続した系列は折れ線、少数の区切られた期間は縦棒'],
        ['分布', 'ヒストグラム、箱ひげ図、ドットストリップ：中心、ばらつき、歪み、外れ値が分かる'],
        ['関係', '散布図で1件を1点に。トレンド線は問いの助けになるときだけ加える'],
        ['構成', '100%積み上げ棒か、2〜3個なら単純な円グラフ。部分どうしを比べるなら並べ替えた棒グラフ']
      ],
      pitfalls: [
        '問いではなく、グラフのギャラリーから始める（「ドーナツにしよう」）。',
        '店舗や製品のように順序のないカテゴリーを線で結ぶ。',
        '1つのグラフに複数の問いを詰め込む。代わりに単純なグラフ2つに分ける。'
      ],
      uses: [
        'ツールを開く前に、すべての分析依頼の冒頭に1文の問いを書く。',
        '週次の業績レビュー：同じ種類の問いには常に同じグラフを使い、読み手が一度で覚えられるようにする。',
        '表かグラフかの選択：正確な値を引くなら表、パターンを見るならグラフ。'
      ],
      interview: [
        { q: 'マネージャーに「売上のグラフ」を頼まれました。まず何をしますか？', a: 'どんな意思決定に使うかを聞き、1つの問いにします：店舗の比較、推移、構成など。問いの種類がグラフを決めます。' },
        { q: 'グラフではなく表を見せるのはどんなときですか？', a: '読み手が正確な値を引く必要があるとき、または数字が少なく見るべきパターンがないときです。' }
      ]
    },
    'position-beats-angle': {
      facts: [
        ['視覚チャネル', '数値を表す手段：位置、長さ、角度、面積、色の濃淡など'],
        ['共通の目盛り', '同じ基線から測った印。端点を直接比べられる'],
        ['Cleveland & McGill（1984年）', '各チャネルをどれだけ正確に読み取れるかを順位付けした実験。位置が1位だった'],
        ['面積の判断', '人は面積の差を小さく見積もりがちなので、バブルは実際の差を縮めてしまう'],
        ['並べ替え', '棒を値の順に並べると、探す作業が一目で済む作業になる']
      ],
      pitfalls: [
        '似た扇形が多い円グラフやドーナツ：順位が見えない。',
        '3D効果：遠近法で手前の扇形や棒が実際より大きく見える。',
        'バブルを面積ではなく半径で大きさ付けする：2倍の値が4倍に見える。'
      ],
      uses: [
        '取締役会資料のシェアの円グラフを、並べ替えてラベルを付けた棒に置き換える。',
        'アンケート結果のドットプロット：共通の目盛りに回答ごとに1点。',
        '「売上の62%がリピーターから」のような、はっきりした2分割のときだけ小さな円グラフを残す。'
      ],
      interview: [
        { q: '棒グラフが円グラフより普通は優れているのはなぜですか？', a: '棒は値を共通の基線に置き、人は角度や面積よりも位置や長さをずっと正確に判断できるからです。' },
        { q: 'どうしてもバブルを使うなら、大きさはどう決めますか？', a: '面積を値に比例させ（半径 ∝ √値）、ラベルを付けます。そもそも面積は正確に判断されにくいからです。' }
      ]
    },
    'honest-axes': {
      facts: [
        ['ゼロの基線', '棒や面は値を長さや面積で表すので、軸は0から始める'],
        ['嘘の係数', '図で示した効果 ÷ データの効果。1に近ければ正直（エドワード・タフトによる）'],
        ['拡大した軸', '位置が値を表す線や点では可。はっきりラベルを付ける'],
        ['縦横比', 'プロットの幅 ÷ 高さ。傾きの急さの見え方が変わる。約45°に合わせるのがよくある目安'],
        ['2軸', '1つのプロットに2つのy目盛り。作り手が線の交わる場所を操れるので、2つのパネルか指数を使う']
      ],
      pitfalls: [
        '軸が100から始まる棒グラフ：小さな差が巨大に見える。',
        'ラベルのない軸や単位の欠落：読み手が目盛りを確かめられない。',
        'y目盛りの違う2つのグラフを、断りなく並べて比べる。'
      ],
      uses: [
        '取締役会前のスライド確認：すべての棒グラフがゼロから始まっているかを見る。',
        '小さな変化を正直に示す：変化そのもの（+¥6M）を描くか、ラベル付きの拡大軸の折れ線にする。',
        '2つのy軸の代わりに、2つの系列を開始月で100に指数化する。'
      ],
      interview: [
        { q: 'ゼロから始めなくてもよいことはありますか？', a: '折れ線やドットプロットでは、位置が値を表すので、軸にラベルがあればかまいません。棒や面では決してだめです。' },
        { q: '2軸グラフの代わりに何を使いますか？', a: 'それぞれラベル付きの軸を持つ2つのそろえたパネルか、共通の起点で100に指数化した2つの系列です。' }
      ]
    }
  });
})();
