/* Recommender Systems track: Advanced lessons (level 'adv'): ranking metrics, two-tower retrieval and
 * re-ranking, cold start, diversity and MMR re-ranking.
 * People, shops and figures are fictional examples (Hanamori Market is a made-up Tokyo grocery shop; every
 * latency, traffic and score figure is an example figure, not a measurement).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data at the top of its lesson and checked (throws if it
 * drifts). Every step paints its full end state (render(a, k) sets every item), so a jump lands on the same
 * picture as playback. Every class and element id starts with trecsys-a- (CSS: advanced.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'trecsys-a-';
  /* 'a b c' -> ['trecsys-a-a', ...] (ids are always built from fixed keys, never from display text) */
  var q = function (s) { return (Array.isArray(s) ? s : String(s).trim().split(/\s+/)).map(function (x) { return P + x; }); };
  var hid = function (k) { return ' id="' + P + k + '"'; };
  var must = function (ok, what) { if (!ok) throw new Error('recsys advanced: ' + what); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (xs) { return xs.reduce(function (t, v) { return t + v; }, 0); };
  var mean = function (xs) { return sum(xs) / xs.length; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var f1 = function (v) { return v.toFixed(1); };
  var f2 = function (v) { return v.toFixed(2); };
  var f3 = function (v) { return v.toFixed(3); };
  var pc = function (v, d) { return (100 * v).toFixed(d === undefined ? 0 : d) + '%'; };
  var TONES = 'gray blue green red amber purple';
  /* F('… {0} … {1}', x, y): one translatable sentence with numbered slots */
  var F = function (t) { var v = arguments; return t.replace(/\{(\d+)\}/g, function (m, i) { return v[+i + 1]; }); };
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var on = function (a, ids, cls, yes) { if (yes) a.add(ids, cls); else a.rm(ids, cls); };
  var kv = function (label, k, v) {
    return '<div class="trecsys-a-kv"' + (k ? hid(k + 'r') : '') + '><i>' + label + '</i><b' + (k ? hid(k) : '') + '>' +
      (v === undefined ? '–' : v) + '</b></div>';
  };
  /* one registry per lesson: paint(a, 'k1 k2') shows exactly these top-level items and hides the rest */
  var stageOf = function () {
    var keys = [];
    return {
      it: function (k, x, y, html, o) {
        o = o || {}; keys.push(k);
        return I(P + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      moral: function (k, y, text) { keys.push(k); return I(P + k, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
      paint: function (a, shown) {
        var want = shown.trim().split(/\s+/);
        a.hide(q(keys.filter(function (k) { return want.indexOf(k) < 0; })));
        a.show(q(want));
      }
    };
  };

  var S = [];

  /* ======================= 1. Ranking metrics ======================= */
  var MT_TOP = ['matcha', 'yuzu jam', 'senbei', 'soba', 'miso'];               /* what Aiko was shown */
  var MT_HELD = [['matcha', 3], ['umeboshi', 3], ['soba', 2], ['senbei', 1]];  /* next week: 3 bought, 2 cart, 1 click */
  var MT_OTHER = [                                                             /* user, top 5, relevant */
    ['Ben', ['tofu', 'natto', 'nori', 'udon', 'dashi'], ['natto', 'dashi']],
    ['Chika', ['sake', 'mochi', 'kombu', 'ramen', 'wasabi'], ['sake', 'nori', 'yuzu jam']]
  ];
  var MT_K = 5, MT_CAT = 1200;
  var mtGrade = function (name) { var g = 0; MT_HELD.forEach(function (h) { if (h[0] === name) g = h[1]; }); return g; };
  var MT_G = MT_TOP.map(mtGrade);
  var MT_HIT = MT_G.map(function (g) { return g > 0; });
  var MT_NH = MT_HIT.filter(Boolean).length, MT_NR = MT_HELD.length;
  var MT_IN = MT_HELD.map(function (h) { return MT_TOP.indexOf(h[0]) >= 0; });
  var mtAP = function (hits, nrel) {
    var s = 0, n = 0;
    hits.forEach(function (h, r) { if (h) { n++; s += n / (r + 1); } });
    return s / Math.min(nrel, MT_K);
  };
  var MT_FRAC = [];
  (function () { var n = 0; MT_HIT.forEach(function (h, r) { if (h) n++; MT_FRAC.push(h ? n + '/' + (r + 1) : ''); }); })();
  var MT_PREC = MT_NH / MT_K, MT_REC = MT_NH / MT_NR;
  var MT_USERS = [['Aiko', MT_HIT, MT_NR]].concat(MT_OTHER.map(function (u) {
    return [u[0], u[1].map(function (x) { return u[2].indexOf(x) >= 0; }), u[2].length];
  }));
  var MT_AP = MT_USERS.map(function (u) { return mtAP(u[1], u[2]); });
  var MT_MAP = mean(MT_AP);
  var MT_LATE = mtAP([false, false, true, true, true], MT_NR);               /* same 3 hits at ranks 3-5 */
  var mtDisc = function (r) { return Math.log2(r + 2); };                    /* r is 0-based: log2(rank + 1) */
  var MT_PART = MT_G.map(function (g, r) { return g / mtDisc(r); });
  var MT_DCG = sum(MT_PART);
  var MT_IG = MT_HELD.map(function (h) { return h[1]; }).sort(function (x, y) { return y - x; }).slice(0, MT_K);
  var MT_IPART = MT_IG.map(function (g, r) { return g / mtDisc(r); });
  var MT_IDCG = sum(MT_IPART), MT_NDCG = MT_DCG / MT_IDCG;
  var MT_ACC = (MT_CAT - MT_NR) / MT_CAT;
  must(MT_G.join() === '3,0,1,2,0' && MT_NH === 3 && f2(MT_PREC) === '0.60' && f2(MT_REC) === '0.75' &&
    MT_AP.map(f3).join() === '0.604,0.450,0.333' && MT_MAP.toFixed(4) === '0.4625' && f2(MT_LATE) === '0.36' &&
    f2(MT_DCG) === '4.36' && f2(MT_IDCG) === '6.32' && f2(MT_NDCG) === '0.69' && MT_ACC.toFixed(4) === '0.9967' &&
    MT_HELD.map(function (h) { return h[1]; }).join() === MT_IG.join() && MT_FRAC.join() === '1/1,,2/3,3/4,', 'metrics data');
  var MT_VAL = [MT_PREC, MT_REC, MT_AP[0], MT_MAP, MT_DCG, MT_IDCG, MT_NDCG];
  var MT_LBL = ['適合率@5', '再現率@5', 'AP@5', 'MAP · 3人', 'DCG@5', 'IDCG@5', 'NDCG@5'];
  var MT_ROWS = [0, 0, 1, 2, 3, 4, 5, 7, 7, 7];                             /* metric rows visible per step */
  var MT_FX = {
    2: '適合率@5 = ヒット数 ÷ k = ' + MT_NH + ' ÷ ' + MT_K + ' = <b>' + f2(MT_PREC) + '</b>',
    3: '再現率@5 = ヒット数 ÷ 関連アイテム数 = ' + MT_NH + ' ÷ ' + MT_NR + ' = <b>' + f2(MT_REC) + '</b>',
    4: 'AP@5 = (' + MT_FRAC.filter(Boolean).join(' + ') + ') ÷ ' + Math.min(MT_NR, MT_K) + ' = <b>' + f2(MT_AP[0]) + '</b>',
    5: 'MAP = (' + MT_AP.map(f2).join(' + ') + ') ÷ ' + MT_AP.length + ' = <b>' + f2(MT_MAP) + '</b>',
    6: 'DCG@5 = ' + MT_PART.map(function (v, r) { return MT_G[r] ? f2(v) : ''; }).filter(Boolean).join(' + ') + ' = <b>' + f2(MT_DCG) + '</b>',
    7: 'NDCG@5 = DCG ÷ IDCG = ' + f2(MT_DCG) + ' ÷ ' + f2(MT_IDCG) + ' = <b>' + f2(MT_NDCG) + '</b>'
  };
  var MT_PX = 52;                                                           /* DCG bars: px per unit of gain */
  var mtBar = function (label, parts, j) {
    return '<div class="trecsys-a-db"><span class="trecsys-a-dbl">' + label + '</span><span class="trecsys-a-dbt">' +
      '<span class="trecsys-a-dbw"' + hid('mdw' + j) + '>' + parts.map(function (v, r) {
        return v ? '<i style="width:' + Math.round(v * MT_PX) + 'px">#' + (r + 1) + '</i>' : '';
      }).join('') + '</span></span><b>' + f2(sum(parts)) + '</b></div>';
  };
  var s1 = stageOf();
  var mtRow = function (name, r) {
    return '<div class="trecsys-a-mr"' + hid('mr' + r) + '><span class="trecsys-a-rk">#' + (r + 1) + '</span>' +
      '<span class="trecsys-a-nm">' + name + '</span><span class="trecsys-a-mk"' + hid('mk' + r) + '>·</span>' +
      '<span class="trecsys-a-gc">' + MT_G[r] + '</span><span class="trecsys-a-gc">÷ ' + f2(mtDisc(r)) + '</span>' +
      '<span class="trecsys-a-gc trecsys-a-gp">' + f2(MT_PART[r]) + '</span></div>';
  };
  var mtHeld = function (h, j) {
    return '<div class="trecsys-a-hr"' + hid('mh' + j) + '><span class="trecsys-a-nm">' + h[0] + '</span>' +
      '<em class="trecsys-a-miss">missed</em><span class="trecsys-a-gb">' + h[1] + '</span>' +
      '<span class="trecsys-a-ip">' + f2(MT_IPART[j]) + '</span></div>';
  };
  var mtUser = function (u, j) {
    return '<div class="trecsys-a-ur"><b class="trecsys-a-un">' + u[0] + '</b><span class="trecsys-a-dots">' +
      u[1].map(function (h) { return '<i class="' + (h ? 'trecsys-a-on' : '') + '"></i>'; }).join('') + '</span>' +
      '<span class="trecsys-a-nr">' + F('関連 {0} 件', u[2]) + '</span><span class="trecsys-a-bt"><u' + hid('mb' + j) + '></u></span>' +
      '<b class="trecsys-a-uv">' + f2(MT_AP[j]) + '</b></div>';
  };
  var mtRender = function (a, k) {
    var shown = 'mlb mls mhd';
    if (k >= 2) shown += ' mmt';
    if (k >= 2 && k <= 7) shown += ' mfx';
    if (k === 5) shown += ' mmp';
    if (k === 6 || k === 7) shown += ' mdb';
    if (k >= 8) shown += ' mac';
    if (k === 9) shown += ' mmo';
    s1.paint(a, shown);
    MT_TOP.forEach(function (n, r) {
      tone(a, P + 'mr' + r, k < 1 ? '' : MT_HIT[r] ? 'green' : 'gray');
      a.text(P + 'mk' + r, k < 1 ? '·' : !MT_HIT[r] ? '✗' : k >= 4 ? MT_FRAC[r] : '✓');
      on(a, P + 'mr' + r, 'trecsys-a-late', k >= 6 && !MT_HIT[r]);
    });
    MT_HELD.forEach(function (h, j) {
      tone(a, P + 'mh' + j, k < 1 ? '' : MT_IN[j] ? 'green' : 'red');
      on(a, P + 'mh' + j, 'trecsys-a-out', k >= 1 && !MT_IN[j]);
    });
    on(a, P + 'mls', 'trecsys-a-ndcg', k >= 6);
    on(a, P + 'mhd', 'trecsys-a-ideal', k >= 7);
    range(7).forEach(function (r) {
      var vis = r < MT_ROWS[k];
      if (vis) a.show(P + 'mq' + r + 'r'); else a.hide(P + 'mq' + r + 'r');
      a.text(P + 'mq' + r, vis ? f2(MT_VAL[r]) : '–');
      if (vis && r >= MT_ROWS[k - 1]) a.flash(P + 'mq' + r + 'r', 'changed');
    });
    a.add(P + 'mq6r', 'trecsys-a-key');
    if (MT_FX[k]) a.text(P + 'mfx', MT_FX[k]);
    if (k === 4) a.flash(q('mr0 mr2 mr3'));
    [MT_DCG, MT_IDCG].forEach(function (v, j) {
      var w = (k === 6 && j === 0) || k === 7 ? Math.round(v * MT_PX) : 0;
      if (w) a.later(200 + j * 300, function () { a.css(P + 'mdw' + j, 'width', w + 'px'); });
      else a.css(P + 'mdw' + j, 'width', '0px');
    });
    range(MT_USERS.length).forEach(function (j) {
      if (k === 5) a.later(250, function () { a.css(P + 'mb' + j, 'width', pc(MT_AP[j])); });
      else a.css(P + 'mb' + j, 'width', '0%');
    });
  };

  S.push({
    level: 'adv', id: 'rs-metrics', title: 'ランキング評価指標', pillar: '評価', file: 'ranking_metrics.py',
    tag: '<b>ユーザーが実際に見るリスト</b>を採点します。k 件での適合率と再現率、ユーザー全体の平均適合率（MAP）、そして上位の段階的な関連度を評価する <b>NDCG</b> です。',
    code: [
      'from math import log2',
      '',
      'top = ["matcha", "yuzu jam", "senbei",',
      '       "soba", "miso"]        # shown to Aiko',
      '# next week: 3 bought, 2 cart, 1 click',
      'held = {"matcha": 3, "umeboshi": 3,',
      '        "soba": 2, "senbei": 1}',
      'K = 5',
      'hits = [i for i in top[:K] if i in held]',
      'print(len(hits) / K)          # precision 0.6',
      'print(len(hits) / len(held))  # recall 0.75',
      '',
      'def ap(top, rel, k=K):',
      '    score, n = 0.0, 0',
      '    for r, item in enumerate(top[:k], 1):',
      '        if item in rel:',
      '            n += 1',
      '            score += n / r    # P at a hit',
      '    return score / min(len(rel), k)',
      '',
      'ben = ["tofu", "natto", "nori", "udon",',
      '       "dashi"]',
      'chika = ["sake", "mochi", "kombu", "ramen",',
      '         "wasabi"]',
      'aps = [ap(top, held),',
      '       ap(ben, {"natto", "dashi"}),',
      '       ap(chika, {"sake", "nori", "yuzu jam"})]',
      'print(round(sum(aps) / len(aps), 4))  # 0.4625',
      '',
      'def dcg(grades):',
      '    return sum(g / log2(r + 1) for r, g',
      '               in enumerate(grades, 1))',
      'd = dcg([held.get(i, 0) for i in top])  # 4.36',
      'best = sorted(held.values(), reverse=True)',
      'ideal = dcg(best[:K])                   # 6.32',
      'print(round(d / ideal, 2))              # 0.69',
      '# accuracy trap: 1,200 items, 4 relevant',
      'acc = (1200 - len(held)) / 1200',
      'print(round(acc, 4))          # 0.9967'
    ].join('\n'),
    html: svg() +
      s1.it('mlb', 20, 6, 'Hanamori Market · Aiko に表示したもの vs 翌週の行動', { cls: 'label' }) +
      s1.it('mls', 20, 34, '<div class="hd">Aiko へのおすすめ · 上位 5</div>' +
        '<div class="trecsys-a-mr trecsys-a-mhead"><span class="trecsys-a-rk">#</span><span class="trecsys-a-nm">商品</span>' +
        '<span class="trecsys-a-mk">ヒット</span><span class="trecsys-a-gc">利得</span><span class="trecsys-a-gc">log₂(r+1)</span>' +
        '<span class="trecsys-a-gc trecsys-a-gp">part</span></div>' +
        MT_TOP.map(mtRow).join(''), { w: 360, cls: 'card blue' }) +
      s1.it('mhd', 394, 34, '<div class="hd">評価用データ · 翌週</div>' + MT_HELD.map(mtHeld).join('') +
        '<div class="trecsys-a-leg trecsys-a-wrap">段階: 3 購入 · 2 カート · 1 クリック</div>', { w: 190, cls: 'card purple' }) +
      s1.it('mmt', 598, 34, '<div class="hd">metrics</div>' +
        MT_LBL.map(function (l, r) { return kv(l, 'mq' + r); }).join(''), { w: 182, cls: 'card amber' }) +
      s1.it('mfx', 20, 262, '–', { w: 560, cls: 'trecsys-a-note blue' }) +
      s1.it('mdb', 20, 302, mtBar('Aiko の並び · DCG', MT_PART, 0) + mtBar('理想の並び · IDCG', MT_IPART, 1), { w: 560, cls: 'trecsys-a-panel purple' }) +
      s1.it('mmp', 20, 302, MT_USERS.map(mtUser).join(''), { w: 560, cls: 'trecsys-a-panel amber' }) +
      s1.it('mac', 412, 250, '<div class="hd">正解率のわな</div>' +
        kv('カタログの商品数', 0, fmt(MT_CAT)) + kv('Aiko に関連する商品', 0, MT_NR) +
        kv('すべて「なし」と予測: 正解率', 0, pc(MT_ACC, 2)) + kv('…その再現率', 0, f2(0)), { w: 368, cls: 'card red' }) +
      s1.moral('mmo', 398, 'ユーザーが見るリストを採点: 上位 k・順序・関連度'),
    steps: [
      { line: [2, 3, 4, 5, 6], say: F('Hanamori Market は Aiko に<b>上位 5 件のリスト</b>を表示しました。翌週、彼女は {0} 件の商品を購入・カート追加・クリックしました。これが採点に使う<b>評価用（ホールドアウト）</b>データです。', MT_NR), run: function (a) { mtRender(a, 0); }, wait: 3200 },
      { line: [8], say: F('{1} 件中 {0} 件が<b>ヒット</b>です（{2} 位）。umeboshi は関連があったのに、リストに入りませんでした。', MT_NH, MT_K, MT_FRAC.map(function (f, r) { return f ? r + 1 : 0; }).filter(Boolean).join(', ')), run: function (a) { mtRender(a, 1); }, wait: 3000 },
      { line: [9], say: F('<b>適合率@5</b> = ヒット数 ÷ k = {0} ÷ {1} = <b>{2}</b>。リストのうち、表示する価値があった割合です。', MT_NH, MT_K, f2(MT_PREC)), run: function (a) { mtRender(a, 2); }, wait: 3000 },
      { line: [10], say: F('<b>再現率@5</b> = ヒット数 ÷ 関連数 = {0} ÷ {1} = <b>{2}</b>。彼女が欲しかったもののうち、見つけられた割合です。', MT_NH, MT_NR, f2(MT_REC)), run: function (a) { mtRender(a, 3); }, wait: 3000 },
      { line: [12, 13, 14, 15, 16, 17, 18], say: F('どちらも順序を見ません。<b>平均適合率（AP）</b>は各ヒット位置での適合率を使います: <b>{0}</b>。同じヒットが 3〜5 位なら、わずか {1} です。', f2(MT_AP[0]), f2(MT_LATE)), run: function (a) { mtRender(a, 4); }, wait: 3600 },
      { line: [20, 21, 22, 23, 24, 25, 26, 27], say: F('<b>MAP</b> はユーザーごとの AP の平均で、この {1} 人では <b>{0}</b> です。実際の評価では数千人を平均します。1 人だけでは何もわかりません。', f2(MT_MAP), MT_USERS.length), run: function (a) { mtRender(a, 5); }, wait: 3400 },
      { line: [29, 30, 31, 32], say: F('ヒットの価値は同じではありません。<b>段階的な</b>関連度では各ヒットが 段階 ÷ log₂(順位 + 1) を加え、下位ほど小さくなります: <b>DCG@5 = {0}</b>。', f2(MT_DCG)), run: function (a) { mtRender(a, 6); }, wait: 3600 },
      { line: [33, 34, 35], say: F('最良の並び（段階 {0}）では <b>IDCG = {1}</b> です。<b>NDCG@5</b> = {2} ÷ {1} = <b>{3}</b> で、常に 0 から 1 の間です。', MT_IG.join(', '), f2(MT_IDCG), f2(MT_DCG), f2(MT_NDCG)), run: function (a) { mtRender(a, 7); }, wait: 3600 },
      { line: [36, 37, 38], say: F('なぜ正解率ではだめなのでしょう？ 商品 {0} 件のうち関連が {1} 件なら、すべて「なし」と予測しても<b>正解率 {2}</b>で、役に立ちません。RMSE はすべての評価値を採点しますが、ユーザーが見るのはリストの上位だけです。', fmt(MT_CAT), MT_NR, pc(MT_ACC, 2)), run: function (a) { mtRender(a, 8); }, wait: 3800 },
      { line: [35], say: '画面に出る k 件で、ランキングされたリストを測りましょう。', run: function (a) { mtRender(a, 9); }, wait: 3400 }
    ]
  });

  /* ======================= 2. Two-tower retrieval and re-ranking ======================= */
  /* name, item-tower vector (x, y), CTR % last 7 days, bought this before, in stock, category, label dx, dy */
  var TT_ITEMS = [
    ['hojicha', 0.90, 0.50, 1.0, 0, false, 'tea', 8, -7],
    ['matcha', 0.70, 0.70, 4.0, 1, true, 'tea', 8, -9],
    ['sencha', 0.95, 0.20, 0.8, 0, true, 'tea', 8, -6],
    ['yuzu jam', 0.30, 0.90, 3.0, 1, true, 'pantry', -64, -9],
    ['senbei', -0.20, 0.80, 0.5, 0, true, 'snacks', -46, 6],
    ['soba', 0.50, -0.40, 2.0, 0, true, 'noodles', 8, -7],
    ['miso', -0.60, 0.30, 1.5, 0, true, 'pantry', -36, -7],
    ['natto', -0.50, -0.70, 1.2, 0, true, 'fridge', 8, -7]
  ];
  var TT_U = [0.80, 0.60], TT_RET = 4, TT_MAXCAT = 2;
  var ttDot = function (it) { return TT_U[0] * it[1] + TT_U[1] * it[2]; };
  var TT_DOT = TT_ITEMS.map(ttDot);
  var TT_BYDOT = range(TT_ITEMS.length).sort(function (x, y) { return TT_DOT[y] - TT_DOT[x]; });
  var TT_CAND = TT_BYDOT.slice(0, TT_RET);
  var ttRank = function (i) {
    var it = TT_ITEMS[i], z = -4 + 2 * TT_DOT[i] + 0.5 * it[3] + it[4];
    return 1 / (1 + Math.exp(-z));
  };
  var TT_P = TT_ITEMS.map(function (it, i) { return ttRank(i); });
  var TT_RANKED = TT_CAND.slice().sort(function (x, y) { return TT_P[y] - TT_P[x]; });
  var TT_SHOWN = TT_RANKED.filter(function (i) { return TT_ITEMS[i][5]; });
  var TT_CATOK = (function () {
    var c = {};
    TT_SHOWN.forEach(function (i) { c[TT_ITEMS[i][6]] = (c[TT_ITEMS[i][6]] || 0) + 1; });
    return Object.keys(c).every(function (x) { return c[x] <= TT_MAXCAT; });
  })();
  var TT_FUN = [['カタログ', 2000000], ['候補取得 · ANN', 500], ['ランキング後', 50], ['表示', 10]];
  var TT_VISIT = 0.01, TT_RMS = 0.08, TT_BUDGET = 100;                     /* ANN visits ~1%; ranker ms per item */
  var TT_LAT = [['ユーザータワー', 5], ['ANN 検索', 10], ['特徴量取得', 15], ['ランカー', TT_FUN[1][1] * TT_RMS], ['再ランキング', 5]];
  var TT_TOTAL = sum(TT_LAT.map(function (l) { return l[1]; }));
  var TT_BRUTE = TT_FUN[0][1] * TT_RMS;
  var nm = function (i) { return TT_ITEMS[i][0]; };
  must(TT_DOT.map(f2).join() === '1.02,0.98,0.88,0.78,0.32,0.16,-0.30,-0.82' && TT_CAND.join() === '0,1,2,3' &&
    TT_RANKED.join() === '1,3,0,2' && TT_SHOWN.join() === '1,3,2' && TT_CATOK &&
    TT_CAND.map(function (i) { return f2(TT_P[i]); }).join() === '0.19,0.72,0.14,0.51' &&
    TT_LAT[3][1] === 40 && TT_TOTAL === 75 && TT_BRUTE === 160000 && TT_FUN[0][1] * TT_VISIT === 20000, 'two-tower data');
  /* plot geometry: origin (360, 170), 100 px per unit */
  var TX = function (v) { return Math.round(360 + 100 * v); }, TY = function (v) { return Math.round(170 - 100 * v); };
  var ttFw = function (n) { return Math.round(50 + 190 * Math.log10(n) / Math.log10(TT_FUN[0][1])); };
  var TT_RY = function (pos) { return 88 + pos * 25; };                      /* ranker rows */
  var TT_LW = 700 / 120;                                                    /* latency px per ms (120 ms axis) */
  var TT_LTONE = ['blue', 'purple', 'gray', 'amber', 'green'];
  var s2 = stageOf();
  var ttBox = function (text, k) { return '<div class="trecsys-a-tb"' + (k ? hid(k) : '') + '>' + text + '</div>'; };

  var ttRender = function (a, k) {
    var shown = 'tlb';
    if (k <= 4) shown += ' tut titw';
    if (k >= 1 && k <= 4) shown += ' tpl ' + range(8).map(function (i) { return 'td' + i; }).join(' ');
    if (k >= 2 && k <= 4) shown += ' tul';
    if (k >= 3 && k <= 4) shown += ' ttb';
    if (k === 4) shown += ' tan';
    if (k >= 5) shown += ' tfn';
    if (k >= 6) shown += ' trk tk0 tk1 tk2 tk3';
    if (k >= 7) shown += ' trl';
    if (k >= 8) shown += ' tlt';
    if (k === 9) shown += ' tmo';
    s2.paint(a, shown);
    on(a, q('tax tay'), 'drawn', k >= 1 && k <= 4);
    on(a, q('tua'), 'drawn', k >= 2 && k <= 4);
    a.text(P + 'tuv', k >= 2 ? 'u = (' + f2(TT_U[0]) + ', ' + f2(TT_U[1]) + ')' : 'u = ?');
    on(a, P + 'tut', 'glow', k === 2);
    on(a, P + 'titw', 'glow', k === 1);
    TT_ITEMS.forEach(function (it, i) {
      var cand = TT_CAND.indexOf(i) >= 0;
      tone(a, P + 'td' + i, k >= 3 && k <= 4 ? (cand ? 'green' : 'gray') : 'purple');
      on(a, P + 'td' + i, 'dim', k >= 3 && !cand);
    });
    TT_BYDOT.forEach(function (i, pos) {
      tone(a, P + 'tr' + pos, pos < TT_RET ? 'green' : 'gray');
      if (k === 3) a.later(200 + pos * 60, function () { a.css(P + 'tw' + pos, 'width', pc(Math.max(0, TT_DOT[i]) / 1.1)); });
      else if (k === 4) a.css(P + 'tw' + pos, 'width', pc(Math.max(0, TT_DOT[i]) / 1.1));
      else a.css(P + 'tw' + pos, 'width', '0%');
    });
    range(4).forEach(function (r) { on(a, P + 'fb' + r, 'trecsys-a-hot', (k === 5 && r === 1) || (k === 6 && r === 2) || (k >= 7 && r === 3)); });
    TT_CAND.forEach(function (i, j) {
      var pos = k >= 6 ? TT_RANKED.indexOf(i) : j, out = k >= 7 && !TT_ITEMS[i][5];
      a.move(P + 'tk' + j, 432, TT_RY(pos));
      a.text(P + 'tp' + j, k >= 6 ? f2(TT_P[i]) : '–');
      tone(a, P + 'tk' + j, out ? 'red' : k >= 7 ? 'green' : 'blue');
      on(a, P + 'tk' + j, 'trecsys-a-strike', out);
    });
    range(TT_LAT.length).forEach(function (j) {
      if (k >= 8) a.later(150 + j * 120, function () { a.css(P + 'ls' + j, 'width', Math.round(TT_LAT[j][1] * TT_LW) + 'px'); });
      else a.css(P + 'ls' + j, 'width', '0px');
    });
  };

  S.push({
    level: 'adv', id: 'rs-two-tower', title: 'Two-Tower による候補取得と再ランキング', pillar: 'アーキテクチャ', file: 'two_tower.py',
    tag: '2 つのタワーがユーザーと商品を<b>同じ埋め込み空間</b>に置きます。高速な近傍探索が数百件の候補を選び、その後、重い<b>ランカー</b>とビジネスルールが最終リストを決めます。',
    code: [
      'from math import exp',
      '',
      '# item tower output, built offline',
      '# (2-D to draw it; real: 64-256 numbers)',
      'items = {',
      '    "hojicha":  (0.90, 0.50),',
      '    "matcha":   (0.70, 0.70),',
      '    "sencha":   (0.95, 0.20),',
      '    "yuzu jam": (0.30, 0.90),',
      '    "senbei":   (-0.20, 0.80),',
      '    "soba":     (0.50, -0.40),',
      '    "miso":     (-0.60, 0.30),',
      '    "natto":    (-0.50, -0.70)}',
      'u = (0.80, 0.60)          # user tower, online',
      '',
      'def dot(a, b):',
      '    return sum(x * y for x, y in zip(a, b))',
      '',
      'def score(i):',
      '    return dot(u, items[i])',
      '# exact top 4 here; an ANN index at scale',
      'cands = sorted(items, key=score)[::-1][:4]',
      '',
      'ctr = {"hojicha": 1.0, "matcha": 4.0,   # % 7d',
      '       "sencha": 0.8, "yuzu jam": 3.0}',
      'repeat = {"matcha": 1, "yuzu jam": 1}',
      'def rank(i):              # example weights',
      '    z = (-4 + 2 * score(i) + 0.5 * ctr[i]',
      '         + repeat.get(i, 0))',
      '    return 1 / (1 + exp(-z))',
      'ranked = sorted(cands, key=rank, reverse=True)',
      '',
      'oos = {"hojicha"}          # out of stock',
      'shown = [i for i in ranked if i not in oos]',
      'print(shown)  # matcha, yuzu jam, sencha',
      '# ms: 5 + 10 + 15 + 500 * 0.08 + 5 = 75'
    ].join('\n'),
    html: svg(
      wire(P + 'tax', 'M' + TX(-1.15) + ',' + TY(0) + ' L' + TX(1.3) + ',' + TY(0), { cls: 'trecsys-a-axis', marker: 'none' }) +
      wire(P + 'tay', 'M' + TX(0) + ',' + TY(-1.2) + ' L' + TX(0) + ',' + TY(1.22), { cls: 'trecsys-a-axis', marker: 'none' }) +
      wire(P + 'tua', 'M' + TX(0) + ',' + TY(0) + ' L' + TX(TT_U[0]) + ',' + TY(TT_U[1]), { cls: 'trecsys-a-vec' })
    ) +
      s2.it('tlb', 20, 6, 'Hanamori Market · 商品 2,000,000 件 · Aiko からの 1 リクエスト', { cls: 'label' }) +
      s2.it('tut', 20, 36, '<div class="hd">user tower</div>' + ttBox('履歴 · 時刻 · 端末') +
        '<div class="trecsys-a-ar">↓</div>' + ttBox('小さなニューラルネット') + '<div class="trecsys-a-ar">↓</div>' +
        ttBox('u = ?', 'tuv'), { w: 196, cls: 'card blue' }) +
      s2.it('titw', 20, 214, '<div class="hd">item tower</div>' + ttBox('商品名 · タグ · 価格') +
        '<div class="trecsys-a-ar">↓</div>' + ttBox('小さなニューラルネット') + '<div class="trecsys-a-ar">↓</div>' +
        ttBox('v: 商品ごとに保存'), { w: 196, cls: 'card purple' }) +
      s2.it('tpl', 232, 36, '<span class="region-l">1 つの埋め込み空間</span>', { w: 272, h: 262, cls: 'region' }) +
      TT_ITEMS.map(function (it, i) {
        return s2.it('td' + i, TX(it[1]) - 5, TY(it[2]) - 5, '<i class="trecsys-a-dot"></i>' +
          '<span class="trecsys-a-dl" style="left:' + (it[7] + 5) + 'px;top:' + (it[8] + 5) + 'px">' + it[0] + '</span>', { w: 10, h: 10 });
      }).join('') +
      s2.it('tul', TX(0.4) - 64, TY(0.3) - 18, 'Aiko · u', { cls: 'trecsys-a-tiny blue' }) +
      s2.it('ttb', 520, 36, '<div class="hd">スコア = u · v</div>' +
        TT_BYDOT.map(function (i, pos) {
          return '<div class="trecsys-a-sr"' + hid('tr' + pos) + '><span class="trecsys-a-nm">' + nm(i) + '</span>' +
            '<span class="trecsys-a-bt"><u' + hid('tw' + pos) + '></u></span><b>' + f2(TT_DOT[i]) + '</b></div>';
        }).join('') + '<div class="trecsys-a-leg">' + F('緑: 上位 {0} 件が候補', TT_RET) + '</div>', { w: 260, cls: 'card gray' }) +
      s2.it('tan', 232, 308, F('厳密な検索: 1 リクエストで内積 <b>{0}</b> 回 · ANN インデックス（例: HNSW）は約 <b>{1}</b> 件（{2}）だけを調べ、上位 <b>{3}</b> 件を返す',
        fmt(TT_FUN[0][1]), fmt(TT_FUN[0][1] * TT_VISIT), pc(TT_VISIT), TT_FUN[1][1]), { w: 548, cls: 'trecsys-a-note purple' }) +
      s2.it('tfn', 20, 36, '<div class="hd">ファネル · 1 リクエスト</div>' +
        TT_FUN.map(function (f, r) {
          return '<div class="trecsys-a-fr"><span class="trecsys-a-fl">' + f[0] + '</span><span class="trecsys-a-fz">' +
            '<b class="trecsys-a-fb"' + hid('fb' + r) + ' style="width:' + ttFw(f[1]) + 'px">' + fmt(f[1]) + '</b></span></div>';
        }).join('') + '<div class="trecsys-a-leg">段階ごとに件数は減り、1 件あたりの処理は増える</div>', { w: 384, cls: 'card blue' }) +
      s2.it('trk', 420, 36, '<div class="hd">ランカー · 豊富な特徴量</div>' +
        '<div class="trecsys-a-kr trecsys-a-khd"><span class="trecsys-a-nm">商品</span><span>u·v</span><span>CTR 7日</span><span>再購入</span><span>p(購入)</span></div>',
        { w: 360, h: 158, cls: 'card amber' }) +
      TT_CAND.map(function (i, j) {
        var it = TT_ITEMS[i];
        return s2.it('tk' + j, 432, TT_RY(j), '<div class="trecsys-a-kr"><span class="trecsys-a-nm">' + it[0] + '</span><span>' + f2(TT_DOT[i]) + '</span>' +
          '<span>' + f1(it[3]) + '%</span><span>' + (it[4] ? 'あり' : '–') + '</span><b' + hid('tp' + j) + '>–</b></div>', { w: 336, h: 24, cls: 'trecsys-a-krow' });
      }).join('') +
      s2.it('trl', 420, 204, '<div class="hd">ビジネスルール · 最後</div>' +
        '<div class="trecsys-a-rl"><i>在庫切れを除外</i><b class="trecsys-a-bad">− ' +
        TT_CAND.filter(function (i) { return !TT_ITEMS[i][5]; }).map(nm).join(', ') + '</b></div>' +
        '<div class="trecsys-a-rl"><i>' + F('1 カテゴリ最大 {0} 件', TT_MAXCAT) + '</i><b>✓ OK</b></div>' +
        '<div class="trecsys-a-rl trecsys-a-fin"><i>Aiko に表示</i><b>' + TT_SHOWN.map(nm).join(' · ') + '</b></div>', { w: 360, cls: 'card green' }) +
      s2.it('tlt', 20, 314, '<div class="trecsys-a-lh"><b>latency budget per request</b><span>' +
        F('全 {0} 件をランカーにかけると: <b class="trecsys-a-bad">{1} ms</b>', fmt(TT_FUN[0][1]), fmt(TT_BRUTE)) + '</span></div>' +
        '<div class="trecsys-a-lt">' + TT_LAT.map(function (l, j) {
          return '<i class="' + TT_LTONE[j] + '"' + hid('ls' + j) + '></i>';
        }).join('') + '<s style="left:' + Math.round(TT_BUDGET * TT_LW) + 'px"><u>予算 ' + TT_BUDGET + ' ms</u></s></div>' +
        '<div class="trecsys-a-lg">' + TT_LAT.map(function (l, j) {
          return '<span class="' + TT_LTONE[j] + '"><i></i>' + l[0] + ' ' + l[1] + '</span>';
        }).join('') + '<b>= ' + TT_TOTAL + ' ms</b></div>', { w: 760, cls: 'trecsys-a-panel gray' }) +
      s2.moral('tmo', 398, '数百万件から安く取り出し、数百件を丁寧にランキング'),
    steps: [
      { line: [2, 3, 13], say: '2 つのモデルで 1 つの空間です。<b>ユーザータワー</b>は Aiko の履歴と状況をベクトルに変え、<b>アイテムタワー</b>はすべての商品で同じことをします。', run: function (a) { ttRender(a, 0); }, wait: 3200 },
      { line: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], say: '商品ベクトルは<b>オフライン</b>で計算し、インデックスに保存します。ここでは描けるように 2 次元ですが、実際は 64〜256 次元です。', run: function (a) { ttRender(a, 1); }, wait: 3200 },
      { line: [13], say: F('リクエスト時に動くのはユーザータワーだけです: <b>u = ({0}, {1})</b>。u と同じ向きの商品ほど高いスコアになります。', f2(TT_U[0]), f2(TT_U[1])), run: function (a) { ttRender(a, 2); }, wait: 3000 },
      { line: [15, 16, 18, 19, 21], say: F('スコア = <b>内積 u · v</b>。{0}。上位 {1} 件が<b>候補</b>になります。', TT_CAND.map(function (i) { return nm(i) + ' ' + f2(TT_DOT[i]); }).join(', '), TT_RET), run: function (a) { ttRender(a, 3); }, wait: 3400 },
      { line: [20, 21], say: F('{0} 件すべてをリクエストごとに採点するのは遅すぎます。<b>近似最近傍</b>（ANN）インデックスは約 {1} だけを調べます。本当の一致をいくつか見逃すこともあります。', fmt(TT_FUN[0][1]), pc(TT_VISIT)), run: function (a) { ttRender(a, 4); }, wait: 3600 },
      { line: [20, 21, 30, 33], say: F('候補取得は<b>ファネル</b>の第 1 段階です: {0}。段階が進むほど件数は減り、1 件に時間をかけられます。', TT_FUN.map(function (f) { return fmt(f[1]); }).join(' → ')), run: function (a) { ttRender(a, 5); }, wait: 3400 },
      { line: [23, 24, 25, 26, 27, 28, 29, 30], say: F('<b>ランカー</b>は豊富な特徴量（最近のクリック率、再購入、価格、在庫）を使う重いモデルです。候補を採点し直し、matcha（{0}）がトップに上がります。', f2(TT_P[1])), run: function (a) { ttRender(a, 6); }, wait: 3600 },
      { line: [32, 33, 34], say: F('<b>ビジネスルール</b>は最後です。hojicha は在庫切れなので外されます。Aiko に表示されるのは <b>{0}</b> です。', TT_SHOWN.map(nm).join(', ')), run: function (a) { ttRender(a, 7); }, wait: 3200 },
      { line: [35], say: F('1 リクエストの予算: {0} = <b>{1} ms</b>（予算 {2} ms）。全商品をランカーにかけると <b>{3} ms</b> かかります。', TT_LAT.map(function (l) { return l[1]; }).join(' + '), TT_TOTAL, TT_BUDGET, fmt(TT_BRUTE)), run: function (a) { ttRender(a, 8); }, wait: 3600 },
      { line: [21, 30, 33], say: '最初は安く広く、最後は高く狭く。', run: function (a) { ttRender(a, 9); }, wait: 3400 }
    ]
  });

  /* ======================= 3. Cold start ======================= */
  var CS_K = 10;                                                             /* shrinkage: interactions until CF has half the weight */
  var CS_A = ['hojicha', 0.80, 0.30], CS_B = ['kinako warabi', 0.40, 0.90];  /* name, content score, CF score */
  var csW = function (n) { return n / (n + CS_K); };
  var csBlend = function (it, n) { var w = csW(n); return w * it[2] + (1 - w) * it[1]; };
  var CS_WX = (CS_A[1] - CS_B[1]) / ((CS_A[1] - CS_B[1]) - (CS_A[2] - CS_B[2]));
  var CS_NX = CS_K * CS_WX / (1 - CS_WX);
  var CS_NEW = ['sakura mochi', ['sweets', 'rice', 'wagashi', 'spring']];
  var CS_OLD = [['kashiwa mochi', ['sweets', 'rice', 'wagashi']], ['dorayaki', ['sweets', 'wagashi', 'bean']], ['senbei', ['rice', 'snack', 'savory']]];
  var jaccard = function (x, y) {
    var inter = x.filter(function (t) { return y.indexOf(t) >= 0; }).length;
    return inter / (x.length + y.length - inter);
  };
  var CS_J = CS_OLD.map(function (o) { return jaccard(CS_NEW[1], o[1]); });
  var CS_VISITS = 40000, CS_EXP = 0.05, CS_CTR = 0.03, CS_SLOTS = 10, CS_SLOT = 7;
  var CS_IMP = CS_VISITS * CS_EXP;
  var CS_HALF = 1.96 * Math.sqrt(CS_CTR * (1 - CS_CTR) / CS_IMP);
  var CS_PICKS = [['tea', true], ['sweets', true], ['noodles', true], ['sake', false], ['snacks', false], ['fish', false]];
  var CS_SEG = ['onigiri', 'matcha', 'dorayaki'], CS_ALL = ['米 5 kg', 'soy sauce', 'eggs'];
  var CS_NS = [0, 10, 40];
  must(f2(csBlend(CS_A, 0)) === '0.80' && f2(csBlend(CS_B, 0)) === '0.40' && f2(csBlend(CS_A, 10)) === '0.55' &&
    f2(csBlend(CS_B, 10)) === '0.65' && f2(csBlend(CS_A, 40)) === '0.40' && f2(csBlend(CS_B, 40)) === '0.80' &&
    f2(CS_WX) === '0.40' && f1(CS_NX) === '6.7' && CS_J.map(f2).join() === '0.75,0.40,0.17' && CS_IMP === 2000 &&
    f2(100 * CS_HALF) === '0.75' && f2(csW(40)) === '0.80', 'cold-start data');
  /* chart: n 0..40 -> x 70..490, score 0..1 -> y 360..170 */
  var CX = function (n) { return Math.round(70 + n * 10.5); }, CY = function (s) { return Math.round(360 - s * 190); };
  var csPath = function (it) {
    return range(41).map(function (n) { return (n ? 'L' : 'M') + CX(n) + ',' + CY(csBlend(it, n)); }).join(' ');
  };
  var s3 = stageOf();
  var csCase = function (k, x, title, text) {
    return s3.it(k, x, 34, '<div class="hd">' + title + '</div><div class="trecsys-a-cx">' + text + '</div>', { w: 240, cls: 'card gray' });
  };
  var csList = function (xs) {
    return xs.map(function (x, r) { return '<div class="trecsys-a-li"><span>' + (r + 1) + '</span>' + x + '</div>'; }).join('');
  };
  var CS_SY = [['0 日目', '人気商品、編集部のおすすめ、コンテンツのルール'], ['1 週目', 'すべての表示とクリックを記録'],
    ['3 週目', 'アイテム間: 「一緒に購入」'], ['2 か月目', '学習モデル、A/B テストで確認']];
  var CS_SYD = [0, 7, 21, 60], CS_EV = 2.5;                                  /* days since launch; logged events per visit */
  var CS_LOG = CS_SYD.map(function (d) { return d * CS_VISITS * CS_EV; });
  must(CS_LOG.join() === '0,700000,2100000,6000000', 'cold-start log data');
  var csRender = function (a, k) {
    var shown = 'clb cu ci cs';
    if (k === 1 || k === 2) shown += ' cob';
    if (k === 2) shown += ' csg cgl ccx';
    if (k === 3 || k === 4 || k === 8) shown += ' cch cwc cmk cml cxl cla clb2 ccr cy1 cy0 cx0 cx1 cx2';
    if (k === 5 || k === 6) shown += ' cni cnb cin';
    if (k === 6) shown += ' cex';
    if (k === 7) shown += ' cy0s cy1s cy2s cy3s csn';
    if (k === 9) shown += ' cmo';
    s3.paint(a, shown);
    var act = { 1: 'cu', 2: 'cu', 3: 'cu ci', 4: 'cu ci', 8: 'cu ci', 5: 'ci', 6: 'ci', 7: 'cs' }[k] || '';
    ['cu', 'ci', 'cs'].forEach(function (c) {
      on(a, P + c, 'glow', act.indexOf(c) >= 0);
      on(a, P + c, 'dim', act && act.indexOf(c) < 0);
      tone(a, P + c, act.indexOf(c) >= 0 ? 'blue' : 'gray');
    });
    var chart = k === 3 || k === 4 || k === 8;
    on(a, q('cxa cya cla2 clb3'), 'drawn', chart);
    if (chart) {
      var n = k === 3 ? CS_NS[0] : k === 4 ? CS_NS[1] : CS_NS[2];
      var sa = csBlend(CS_A, n), sb = csBlend(CS_B, n);
      a.move(P + 'cmk', CX(n) - 1, 176);
      a.move(P + 'cml', CX(n) + 5, 158);
      a.text(P + 'cml', 'n = ' + n);
      a.text(P + 'cwh', 'n = ' + n);
      a.text(P + 'cw0', f2(csW(n)));
      a.text(P + 'cw1', f2(sa));
      a.text(P + 'cw2', f2(sb));
      a.text(P + 'cw3', sa > sb ? CS_A[0] : CS_B[0]);
      a.flash(q('cw0r cw1r cw2r cw3r'), 'changed');
      on(a, P + 'ccr', 'trecsys-a-hot', k === 4);
      a.css(P + 'cwb', 'width', pc(csW(n)));
    }
    on(a, P + 'cex', 'trecsys-a-go', k === 6);
    CS_LOG.forEach(function (v, j) {
      if (k === 7) a.later(200 + j * 250, function () { a.css(P + 'cyb' + j, 'width', pc(v / CS_LOG[3])); });
      else a.css(P + 'cyb' + j, 'width', '0%');
    });
  };

  S.push({
    level: 'adv', id: 'rs-cold-start', title: 'コールドスタート', pillar: 'コールドスタート', file: 'cold_start.py',
    tag: '履歴がなければ協調フィルタリングは使えません。新規ユーザーや新商品は<b>コンテンツと状況</b>から始め、行動データが増えるにつれて<b>協調</b>スコアへ重みを移します。',
    code: [
      '# new user: onboarding picks + segment',
      'picks = {"tea", "sweets", "noodles"}',
      'seg = ("tokyo", "evening", "mobile")',
      'pop = {seg: ["onigiri", "matcha", "dorayaki"]}',
      'start = pop[seg]                # day-0 list',
      '',
      'K = 10          # shrinkage: trust CF slowly',
      'def blend(content, cf, n):',
      '    w = n / (n + K)    # CF weight grows',
      '    return w * cf + (1 - w) * content',
      '',
      'a = (0.80, 0.30)      # hojicha: content, CF',
      'b = (0.40, 0.90)      # kinako warabi',
      'for n in (0, 10, 40):',
      '    print(n, round(blend(*a, n), 2),',
      '          round(blend(*b, n), 2))',
      '# 0 0.8 0.4 | 10 0.55 0.65 | 40 0.4 0.8',
      '',
      '# new item: borrow neighbours by tags',
      'def jaccard(x, y):',
      '    return len(x & y) / len(x | y)',
      'new = {"sweets", "rice", "wagashi", "spring"}',
      'old = {"kashiwa mochi": {"sweets", "rice",',
      '                         "wagashi"},',
      '       "dorayaki": {"sweets", "wagashi",',
      '                    "bean"},',
      '       "senbei": {"rice", "snack", "savory"}}',
      'for name, tags in old.items():',
      '    print(name, round(jaccard(new, tags), 2))',
      '',
      '# exploration: 5% of 40,000 visits a day',
      'imps, ctr = 0.05 * 40_000, 0.03',
      'half = 1.96 * (ctr * (1 - ctr) / imps) ** 0.5',
      'print(imps, round(100 * half, 2))',
      '# 2000.0 0.75 -> CTR 3% +/- 0.75 points',
      '# new system: popular + rules; log it all'
    ].join('\n'),
    html: svg(
      wire(P + 'cxa', 'M' + CX(0) + ',' + CY(0) + ' L' + (CX(40) + 8) + ',' + CY(0), { cls: 'trecsys-a-axis', marker: 'none' }) +
      wire(P + 'cya', 'M' + CX(0) + ',' + CY(0) + ' L' + CX(0) + ',' + (CY(1) - 6), { cls: 'trecsys-a-axis', marker: 'none' }) +
      wire(P + 'cla2', csPath(CS_A), { cls: 'trecsys-a-line amber', marker: 'none' }) +
      wire(P + 'clb3', csPath(CS_B), { cls: 'trecsys-a-line green', marker: 'none' })
    ) +
      s3.it('clb', 20, 6, 'Hanamori Market · 3 種類のコールドスタート', { cls: 'label' }) +
      csCase('cu', 20, '新規ユーザー', 'Daichi は 1 分前に登録: クリックも購入もなし') +
      csCase('ci', 280, '新商品', 'sakura mochi は今日入荷: まだ誰も買っていない') +
      csCase('cs', 540, '新システム', '新しい店や新機能: データがまったくない') +
      s3.it('cob', 20, 124, '<div class="hd">オンボーディング · 3 つ選択</div><div class="trecsys-a-chips">' +
        CS_PICKS.map(function (p) { return '<span class="chip ' + (p[1] ? 'green' : 'gray') + '">' + (p[1] ? '✓ ' : '') + p[0] + '</span>'; }).join('') +
        '</div>', { w: 240, cls: 'card green' }) +
      s3.it('csg', 280, 124, '<div class="hd">人気 · 彼のセグメント</div><div class="trecsys-a-sub">東京 · 夜 · スマホ</div>' + csList(CS_SEG), { w: 240, cls: 'card blue' }) +
      s3.it('cgl', 540, 124, '<div class="hd">人気 · 全員</div><div class="trecsys-a-sub">全ユーザー、終日</div>' + csList(CS_ALL), { w: 240, cls: 'card gray' }) +
      s3.it('ccx', 20, 300, '状況（コンテキスト）に履歴はいりません: <b>19:40 · 平日 · スマホ · 東京</b>でセグメントのリストを選び、オンボーディングの選択で絞り込みます。', { w: 760, cls: 'trecsys-a-note blue' }) +
      s3.it('cch', 20, 124, '<span class="region-l">行動数とスコアの変化</span>', { w: 500, h: 262, cls: 'region' }) +
      s3.it('cy1', CX(0) - 34, CY(1) - 8, '1.0', { cls: 'trecsys-a-tiny' }) +
      s3.it('cy0', CX(0) - 34, CY(0.5) - 8, '0.5', { cls: 'trecsys-a-tiny' }) +
      s3.it('cx0', CX(0) - 4, CY(0) + 4, '0', { cls: 'trecsys-a-tiny' }) +
      s3.it('cx1', CX(20) - 8, CY(0) + 4, '20', { cls: 'trecsys-a-tiny' }) +
      s3.it('cx2', CX(40) - 70, CY(0) + 4, '40 回の行動', { cls: 'trecsys-a-tiny' }) +
      s3.it('cla', CX(26), CY(csBlend(CS_A, 26)) + 6, CS_A[0], { cls: 'trecsys-a-tiny amber' }) +
      s3.it('clb2', CX(24), CY(csBlend(CS_B, 24)) - 22, CS_B[0], { cls: 'trecsys-a-tiny green' }) +
      s3.it('ccr', CX(CS_NX) - 6, CY(csBlend(CS_A, CS_NX)) - 6, '', { w: 12, h: 12, cls: 'trecsys-a-cross' }) +
      s3.it('cxl', CX(CS_NX) + 4, CY(csBlend(CS_A, CS_NX)) + 12, '交点 n ≈ ' + f1(CS_NX), { cls: 'trecsys-a-tiny purple' }) +
      s3.it('cmk', CX(0) - 1, 176, '', { w: 2, h: 184, cls: 'trecsys-a-vmark' }) +
      s3.it('cml', CX(0) + 5, 158, 'n = 0', { cls: 'trecsys-a-tiny' }) +
      s3.it('cwc', 540, 124, '<div class="hd"' + hid('cwh') + '>ブレンド n = 0</div>' +
        '<div class="trecsys-a-eq">w · CF + (1 − w) · コンテンツ</div>' +
        '<div class="trecsys-a-eq">w = n ÷ (n + ' + CS_K + ')</div>' +
        kv('CF の重み w', 'cw0') +
        '<div class="trecsys-a-wb"><u' + hid('cwb') + '></u></div>' +
        kv(CS_A[0], 'cw1') + kv(CS_B[0], 'cw2') + kv('1 位の商品', 'cw3') +
        '<div class="trecsys-a-leg">コンテンツ / CF: ' + CS_A[0] + ' ' + f2(CS_A[1]) + ' / ' + f2(CS_A[2]) + '</div>' +
        '<div class="trecsys-a-leg">' + CS_B[0] + ' ' + f2(CS_B[1]) + ' / ' + f2(CS_B[2]) + '</div>', { w: 240, cls: 'card purple' }) +
      s3.it('cni', 20, 124, '<div class="hd">' + CS_NEW[0] + ' · 新商品</div><div class="trecsys-a-sub">クリック 0 · 購入 0</div>' +
        '<div class="trecsys-a-chips">' + CS_NEW[1].map(function (t) { return '<span class="chip blue">' + t + '</span>'; }).join('') + '</div>', { w: 240, cls: 'card blue' }) +
      s3.it('cnb', 280, 124, '<div class="hd">タグが近い商品</div><div class="trecsys-a-sub">Jaccard = 共通タグ ÷ 全タグ</div>' +
        CS_OLD.map(function (o, j) {
          return '<div class="trecsys-a-sr"><span class="trecsys-a-nm">' + o[0] + '</span><span class="trecsys-a-bt"><u style="width:' + pc(CS_J[j]) + '"></u></span><b>' + f2(CS_J[j]) + '</b></div>';
        }).join(''), { w: 240, cls: 'card green' }) +
      s3.it('cex', 540, 124, '<div class="hd">exploration slot</div><div class="trecsys-a-slots">' +
        range(CS_SLOTS).map(function (r) { return '<i class="' + (r === CS_SLOT ? 'trecsys-a-new' : '') + '">' + (r + 1) + '</i>'; }).join('') + '</div>' +
        kv('1 日の訪問', 0, fmt(CS_VISITS)) + kv('探索の割合', 0, pc(CS_EXP)) + kv('1 日の表示回数', 0, fmt(CS_IMP)) +
        kv('1 日後の CTR', 0, pc(CS_CTR, 1) + ' ± ' + f2(100 * CS_HALF)), { w: 240, cls: 'card amber' }) +
      s3.it('cin', 20, 300, F('{0} を <b>{1}</b> のファンに表示し（類似度 {2}）、自分のクリックで評価できるようになるまで、1 枠を公平に割り当てます。',
        CS_NEW[0], CS_OLD[0][0], f2(CS_J[0])), { w: 760, cls: 'trecsys-a-note green' }) +
      CS_SY.map(function (c, j) {
        return s3.it('cy' + j + 's', 20 + j * 194, 136, '<div class="hd">' + c[0] + '</div><div class="trecsys-a-cx trecsys-a-cxh">' + c[1] + '</div>' +
          kv('記録数', 0, fmt(CS_LOG[j])) + '<div class="trecsys-a-wb"><u' + hid('cyb' + j) + '></u></div>', { w: 176, h: 136, cls: 'card ' + ['gray', 'blue', 'purple', 'green'][j] });
      }).join('') +
      s3.it('csn', 20, 290, F('計画の例: 1 日 {0} 訪問 × 1 訪問あたり {1} イベントを記録。0 日目のログが、後のすべてのモデルの学習データになります。', fmt(CS_VISITS), CS_EV), { w: 760, cls: 'trecsys-a-note gray' }) +
      s3.moral('cmo', 398, 'コンテンツと状況から始め、協調フィルタリングへ引き継ぐ'),
    steps: [
      { line: [0], say: '協調フィルタリングは行動データから学びます。データがなければ何も言えません。これが<b>コールドスタート</b>問題で、3 つの形があります。', run: function (a) { csRender(a, 0); }, wait: 3200 },
      { line: [0, 1], say: '<b>新規ユーザー</b>には、いくつかの<b>オンボーディング選択</b>をしてもらいます。Daichi はお茶・お菓子・麺類を選びました。クリック前に 3 つのシグナルがあります。', run: function (a) { csRender(a, 1); }, wait: 3000 },
      { line: [2, 3, 4], say: '履歴がなくても使えるものを使います: <b>ユーザーのセグメントでの人気</b>と<b>状況</b>（時刻・端末・場所）。東京で夜にスマホで買う人は、全体とは買うものが違います。', run: function (a) { csRender(a, 2); }, wait: 3600 },
      { line: [6, 7, 8, 9, 11, 12], say: F('2 つのスコアを w = n ÷ (n + {0}) でブレンドします。n = 0 ではコンテンツが決めます: {1} <b>{2}</b> が {3} {4} に勝ちます。', CS_K, CS_A[0], f2(csBlend(CS_A, 0)), CS_B[0], f2(csBlend(CS_B, 0))), run: function (a) { csRender(a, 3); }, wait: 3400 },
      { line: [13, 14, 15, 16], say: F('{0} 回の行動の後は w = {1}: {2} <b>{3}</b> が {4} {5} に勝ちます。線は n ≈ {6} で交わり、証拠が増えると<b>協調スコアが主役</b>になります。', CS_NS[1], f2(csW(CS_NS[1])), CS_B[0], f2(csBlend(CS_B, CS_NS[1])), CS_A[0], f2(csBlend(CS_A, CS_NS[1])), f1(CS_NX)), run: function (a) { csRender(a, 4); }, wait: 3800 },
      { line: [18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28], say: F('<b>新商品</b>にクリックはありませんが、<b>コンテンツ</b>はあります。sakura mochi のタグは kashiwa mochi と一致するので（Jaccard {0}）、その商品のファンに先に表示します。', f2(CS_J[0])), run: function (a) { csRender(a, 5); }, wait: 3600 },
      { line: [30, 31, 32, 33, 34], say: F('<b>探索枠</b>を確保します: {1} 訪問の {0} = 1 日 {2} 回の表示。{3} の CTR を <b>±{4} ポイント</b>の精度で把握できます。', pc(CS_EXP), fmt(CS_VISITS), fmt(CS_IMP), pc(CS_CTR), f2(100 * CS_HALF)), run: function (a) { csRender(a, 6); }, wait: 3800 },
      { line: [35], say: '<b>新しいシステム</b>にはデータがまったくありません。人気商品、編集部のおすすめ、コンテンツのルールで始め、初日から<b>すべての表示とクリックを記録</b>します。', run: function (a) { csRender(a, 7); }, wait: 3600 },
      { line: [7, 8, 9], say: F('{0} 回の行動で CF の重みは <b>{1}</b> です。コンテンツはゼロにならないので、好みの変化も反映されます。', CS_NS[2], pc(csW(CS_NS[2]))), run: function (a) { csRender(a, 8); }, wait: 3400 },
      { line: [8], say: '最初はコンテンツ、データが増えたら協調フィルタリング。', run: function (a) { csRender(a, 9); }, wait: 3400 }
    ]
  });

  /* ======================= 4. Diversity and re-ranking (MMR) ======================= */
  /* name, relevance, embedding (tea, sweet, savoury, other), category, share of shoppers who bought it last month */
  var DV = [
    ['matcha latte', 0.95, [1.0, 0.3, 0.0, 0.1], 0, 0.30],
    ['matcha powder', 0.93, [1.0, 0.1, 0.0, 0.0], 0, 0.25],
    ['matcha cookies', 0.91, [0.9, 0.5, 0.0, 0.1], 1, 0.20],
    ['matcha pudding', 0.90, [0.9, 0.6, 0.0, 0.0], 1, 0.18],
    ['yuzu jam', 0.80, [0.1, 0.9, 0.0, 0.4], 2, 0.06],
    ['hojicha', 0.78, [0.9, 0.0, 0.1, 0.3], 0, 0.10],
    ['rice crackers', 0.72, [0.0, 0.1, 1.0, 0.2], 3, 0.15],
    ['soba', 0.65, [0.0, 0.0, 0.8, 0.6], 4, 0.05]
  ];
  var DV_CAT = ['drinks', 'sweets', 'pantry', 'snacks', 'noodles'];
  var DV_CTONE = ['blue', 'amber', 'green', 'purple', 'red'];
  var DV_K = 4, DV_LAM = 0.7, DV_SWEEP = [0.9, 0.84, 0.7];
  var norm = function (v) { return Math.sqrt(sum(v.map(function (x) { return x * x; }))); };
  var cos = function (i, j) {
    var a = DV[i][2], b = DV[j][2];
    return sum(a.map(function (x, d) { return x * b[d]; })) / (norm(a) * norm(b));
  };
  var dvIld = function (lst) {
    var t = [];
    lst.forEach(function (x, i) { lst.slice(i + 1).forEach(function (y) { t.push(1 - cos(x, y)); }); });
    return mean(t);
  };
  var dvRel = function (lst) { return sum(lst.map(function (i) { return DV[i][1]; })); };
  var dvCats = function (lst) { return lst.map(function (i) { return DV[i][3]; }).filter(function (c, j, xs) { return xs.indexOf(c) === j; }).length; };
  var dvNov = function (lst) { return mean(lst.map(function (i) { return -Math.log2(DV[i][4]); })); };
  var mmr = function (lam) {
    var picked = [], rounds = [];
    while (picked.length < DV_K) {
      var near = {}, gain = {}, best = -1;
      DV.forEach(function (d, i) {
        if (picked.indexOf(i) >= 0) return;
        near[i] = picked.length ? Math.max.apply(null, picked.map(function (j) { return cos(i, j); })) : 0;
        gain[i] = lam * d[1] - (1 - lam) * near[i];
        if (best < 0 || gain[i] > gain[best]) best = i;
      });
      rounds.push({ near: near, gain: gain, pick: best });
      picked.push(best);
    }
    return { list: picked, rounds: rounds };
  };
  var DV_TOP = range(DV_K);                                                   /* relevance only: DV is sorted by relevance */
  var DV_M = mmr(DV_LAM), DV_L = DV_M.list, DV_R = DV_M.rounds;
  var DV_SIM = 1 - dvIld(DV_TOP);
  var DV_SW = DV_SWEEP.map(function (l) { return mmr(l).list; });
  var DV_LSTAR = (function () { for (var l = 100; l >= 0; l--) if (mmr(l / 100).list.join() !== DV_TOP.join()) return l / 100; return 0; })();
  must(DV.every(function (d, i) { return !i || DV[i - 1][1] >= d[1]; }) && DV_L.join() === '0,6,4,1' &&
    DV_R.map(function (r) { return f3(r.gain[r.pick]); }).join() === '0.665,0.490,0.442,0.358' &&
    f2(cos(1, 0)) === '0.98' && f2(cos(6, 0)) === '0.05' && f2(DV_R[1].gain[1]) === '0.36' &&
    f2(dvIld(DV_TOP)) === '0.05' && f2(DV_SIM) === '0.95' && f2(dvIld(DV_L)) === '0.70' &&
    f2(dvRel(DV_TOP)) === '3.69' && f2(dvRel(DV_L)) === '3.40' && pc(1 - dvRel(DV_L) / dvRel(DV_TOP)) === '8%' &&
    dvCats(DV_TOP) === 2 && dvCats(DV_L) === 3 && f2(dvNov(DV_TOP)) === '2.13' && f2(dvNov(DV_L)) === '2.63' &&
    DV_SW[0].join() === '0,1,2,3' && DV_SW[1].join() === '0,1,4,2' && DV_SW[2].join() === DV_L.join() && DV_LSTAR === 0.84, 'diversity data');
  var DV_RY = function (i) { return 84 + i * 29; };
  var cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
  var s4 = stageOf();
  var dvSlot = function (lst, j, k) {
    return '<div class="trecsys-a-sl"' + hid(k + j) + '><span>' + (j + 1) + '</span><b>' + DV[lst[j]][0] + '</b>' +
      '<i class="' + DV_CTONE[DV[lst[j]][3]] + '">' + DV_CAT[DV[lst[j]][3]] + '</i></div>';
  };
  var dvSq = function (lst) { return lst.map(function (i) { return '<i class="' + DV_CTONE[DV[i][3]] + '"></i>'; }).join(''); };
  var DV_FX = {
    2: F('ILD = {0} ペアの (1 − 類似度) の平均 = 1 − {1} = <b>{2}</b>', DV_K * (DV_K - 1) / 2, f2(DV_SIM), f2(dvIld(DV_TOP)))
  };
  DV_R.forEach(function (r, j) {
    DV_FX[3 + j] = F('ラウンド {0}: {1} × {2} − {3} × {4} = <b>{5}</b> → <b>{6}</b> を選択', j + 1, DV_LAM, f2(DV[r.pick][1]), f1(1 - DV_LAM),
      f2(r.near[r.pick]), f3(r.gain[r.pick]), DV[r.pick][0]);
  });
  var dvRender = function (a, k) {
    var shown = 'dlb dct ' + range(DV.length).map(function (i) { return 'dr' + i; }).join(' ');
    if (k >= 1) shown += ' dl1';
    if (k >= 3) shown += ' dl2';
    if (k >= 2 && k <= 6) shown += ' dfx';
    if (k >= 3 && k <= 6) shown += ' dfm';
    if (k === 7) shown += ' dcm';
    if (k === 8) shown += ' dsw';
    if (k === 9) shown += ' dmo';
    s4.paint(a, shown);
    var round = k >= 3 && k <= 6 ? k - 3 : -1;
    var donePicks = k >= 7 ? DV_L : k >= 3 ? DV_L.slice(0, round + 1) : [];
    DV.forEach(function (d, i) {
      var pos = donePicks.indexOf(i), r = round >= 0 ? DV_R[round] : null;
      var live = r && r.gain[i] !== undefined;
      a.text(P + 'ds' + i, live ? f2(r.near[i]) : '–');
      a.text(P + 'dm' + i, live ? f3(r.gain[i]) : '–');
      a.text(P + 'dp' + i, pos >= 0 ? '#' + (pos + 1) : '');
      var t = '';
      if (k === 1 || k === 2) t = DV_TOP.indexOf(i) >= 0 ? 'amber' : '';
      if (k >= 3) t = r && r.pick === i ? 'green' : pos >= 0 ? 'blue' : '';
      if (k >= 7) t = pos >= 0 ? 'green' : '';
      tone(a, P + 'dr' + i, t);
      on(a, P + 'dr' + i, 'dim', k >= 3 && (k >= 7 ? pos < 0 : (pos >= 0 && !(r && r.pick === i))));
      on(a, P + 'dr' + i, 'glow', !!(r && r.pick === i));
    });
    range(DV_K).forEach(function (j) {
      if (j < donePicks.length) a.show(P + 'd2s' + j); else a.hide(P + 'd2s' + j);
    });
    if (k >= 1) a.show(q('d1s0 d1s1 d1s2 d1s3'));
    on(a, P + 'dl1', 'trecsys-a-dup', k >= 1 && k <= 2);
    if (k >= 2) a.show(P + 'd1f'); else a.hide(P + 'd1f');
    if (k >= 7) a.show(P + 'd2f'); else a.hide(P + 'd2f');
    if (DV_FX[k]) a.text(P + 'dfx', DV_FX[k]);
    if (round >= 0) a.flash(P + 'd2s' + round, 'changed');
  };

  S.push({
    level: 'adv', id: 'rs-diversity', title: '多様性と再ランキング', pillar: '再ランキング', file: 'mmr.py',
    tag: '関連度だけで並べると、リストが<b>ほぼ同じ商品</b>で埋まります。<b>Maximal Marginal Relevance</b>（MMR）は 1 件ずつ選び直し、関連度を少しだけ犠牲にして幅広いリストを作ります。',
    code: [
      'from math import log2, sqrt',
      'from statistics import mean',
      '',
      '# relevance, embedding (example data)',
      'items = {',
      '    "matcha latte":   (.95, (1, .3, 0, .1)),',
      '    "matcha powder":  (.93, (1, .1, 0, 0)),',
      '    "matcha cookies": (.91, (.9, .5, 0, .1)),',
      '    "matcha pudding": (.90, (.9, .6, 0, 0)),',
      '    "yuzu jam":       (.80, (.1, .9, 0, .4)),',
      '    "hojicha":        (.78, (.9, 0, .1, .3)),',
      '    "rice crackers":  (.72, (0, .1, 1, .2)),',
      '    "soba":           (.65, (0, 0, .8, .6))}',
      '',
      'def norm(v):',
      '    return sqrt(sum(x * x for x in v))',
      'def sim(a, b):              # cosine',
      '    va, vb = items[a][1], items[b][1]',
      '    d = sum(x * y for x, y in zip(va, vb))',
      '    return d / (norm(va) * norm(vb))',
      'def ild(lst):         # intra-list diversity',
      '    return mean(1 - sim(a, b)',
      '                for i, a in enumerate(lst)',
      '                for b in lst[i + 1:])',
      '',
      'def mmr(lam, k=4):',
      '    picked, left = [], list(items)',
      '    while len(picked) < k:',
      '        def gain(i):',
      '            sims = [sim(i, j) for j in picked]',
      '            near = max(sims, default=0)',
      '            rel = items[i][0]',
      '            return lam * rel - (1 - lam) * near',
      '        best = max(left, key=gain)',
      '        picked.append(best)',
      '        left.remove(best)',
      '    return picked',
      '',
      'top4 = list(items)[:4]      # relevance only',
      'lst = mmr(0.7)     # 4 picks, 3 categories',
      'print(round(ild(top4), 2), round(ild(lst), 2))',
      'pop = dict(zip(items, (.30, .25, .20, .18,',
      '                       .06, .10, .15, .05)))',
      'def novelty(lst):     # bits; rarer = higher',
      '    return mean(-log2(pop[i]) for i in lst)',
      'print(round(novelty(lst), 2))   # 2.63'
    ].join('\n'),
    html: svg() +
      s4.it('dlb', 20, 6, 'Hanamori Market · Aiko の「おすすめ」行の候補 8 件（表示は上位 4 件）', { cls: 'label' }) +
      s4.it('dct', 20, 30, '<div class="hd">関連度順の候補</div>' +
        '<div class="trecsys-a-dr trecsys-a-dhd"><span class="trecsys-a-nm">item</span><span class="trecsys-a-dc">category</span>' +
        '<span class="trecsys-a-dv">関連度</span><span class="trecsys-a-dn">最大類似</span><span class="trecsys-a-dn">MMR</span><span class="trecsys-a-dk"></span></div>',
        { w: 492, h: 292, cls: 'card gray' }) +
      DV.map(function (d, i) {
        return s4.it('dr' + i, 30, DV_RY(i), '<div class="trecsys-a-dr"><span class="trecsys-a-nm">' + d[0] + '</span>' +
          '<span class="trecsys-a-dc"><i class="' + DV_CTONE[d[3]] + '">' + DV_CAT[d[3]] + '</i></span>' +
          '<span class="trecsys-a-dv"><span class="trecsys-a-bt"><u style="width:' + pc(d[1]) + '"></u></span><b>' + f2(d[1]) + '</b></span>' +
          '<span class="trecsys-a-dn"' + hid('ds' + i) + '>–</span><span class="trecsys-a-dn trecsys-a-dg"' + hid('dm' + i) + '>–</span>' +
          '<span class="trecsys-a-dk"' + hid('dp' + i) + '></span></div>', { w: 472, h: 26, cls: 'trecsys-a-drow' });
      }).join('') +
      s4.it('dl1', 536, 30, '<div class="hd">関連度のみ · 上位 ' + DV_K + '</div>' +
        DV_TOP.map(function (i, j) { return dvSlot(DV_TOP, j, 'd1s'); }).join('') +
        '<div class="trecsys-a-ft hidden"' + hid('d1f') + '>' + F('平均類似度 <b>{0}</b> · ILD <b>{1}</b>', f2(DV_SIM), f2(dvIld(DV_TOP))) + '</div>', { w: 244, cls: 'card amber' }) +
      s4.it('dl2', 536, 192, '<div class="hd">MMR · λ = ' + DV_LAM + '</div>' +
        DV_L.map(function (i, j) { return dvSlot(DV_L, j, 'd2s'); }).join('') +
        '<div class="trecsys-a-ft hidden"' + hid('d2f') + '>' + F('ILD <b>{0}</b> · {1} カテゴリ', f2(dvIld(DV_L)), dvCats(DV_L)) + '</div>', { w: 244, cls: 'card green' }) +
      s4.it('dfm', 20, 330, 'MMR = <b>λ</b> · 関連度 − (1 − <b>λ</b>) · 選択済みとの最大類似度', { w: 502, cls: 'trecsys-a-note purple' }) +
      s4.it('dfx', 20, 368, '–', { w: 502, cls: 'trecsys-a-note blue' }) +
      s4.it('dcm', 20, 330, '<div class="trecsys-a-cg trecsys-a-chd"><span></span><span>関連度の合計</span><span>ILD</span><span>カテゴリ</span><span>新規性</span></div>' +
        [['関連度のみ', DV_TOP], ['MMR λ = ' + DV_LAM, DV_L]].map(function (r) {
          return '<div class="trecsys-a-cg"><b>' + r[0] + '</b><span>' + f2(dvRel(r[1])) + '</span><span>' + f2(dvIld(r[1])) + '</span><span>' +
            F('{1} 中 {0}', dvCats(r[1]), DV_CAT.length) + '</span><span>' + f2(dvNov(r[1])) + '</span></div>';
        }).join(''), { w: 502, cls: 'trecsys-a-panel green' }) +
      s4.it('dsw', 20, 330, '<div class="trecsys-a-cg trecsys-a-chd trecsys-a-sw"><span>λ</span><span>上位 4 件のカテゴリ</span><span>関連度の合計</span><span>ILD</span></div>' +
        DV_SWEEP.map(function (l, j) {
          return '<div class="trecsys-a-cg trecsys-a-sw"><b>' + l + '</b><span class="trecsys-a-sq">' + dvSq(DV_SW[j]) + '</span><span>' +
            f2(dvRel(DV_SW[j])) + '</span><span>' + f2(dvIld(DV_SW[j])) + '</span></div>';
        }).join(''), { w: 502, cls: 'trecsys-a-panel purple' }) +
      s4.moral('dmo', 398, '関連度は商品を並べ、再ランキングは良いリストを作る'),
    steps: [
      { line: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], say: 'Aiko 向けの候補 8 件を関連度順に並べました。モデルは間違っていません。彼女は本当に matcha が<b>好き</b>なのです。', run: function (a) { dvRender(a, 0); }, wait: 3000 },
      { line: [38], say: F('関連度の上位 {0} 件を取ると、行は<b>ほぼ同じ商品</b> 4 件になります。今日 Aiko が matcha の気分でなければ、行全体が外れます。', DV_K), run: function (a) { dvRender(a, 1); }, wait: 3200 },
      { line: [14, 15, 16, 17, 18, 19, 20, 21, 22, 23], say: F('<b>リスト内多様性</b>（ILD）は、リスト内のペア間の平均距離（1 − コサイン類似度）です。ここではわずか <b>{0}</b> です。', f2(dvIld(DV_TOP))), run: function (a) { dvRender(a, 2); }, wait: 3400 },
      { line: [25, 26, 27, 28, 29, 30, 31, 32, 33], say: F('<b>MMR</b> は 1 件ずつ選び、選択済みの商品との類似度を差し引きます。ラウンド 1 はまだ何もないので、{0} が <b>{1}</b> で勝ちます。', DV[DV_R[0].pick][0], f3(DV_R[0].gain[DV_R[0].pick])), run: function (a) { dvRender(a, 3); }, wait: 3600 },
      { line: [28, 29, 30, 31, 32, 33, 34], say: F('ラウンド 2: matcha powder は latte との類似度が {0} なので、スコアが {1} に下がります。{2}（類似度 {3}）が <b>{4}</b> で勝ちます。', f2(cos(1, 0)), f2(DV_R[1].gain[1]), cap(DV[DV_R[1].pick][0]), f2(DV_R[1].near[DV_R[1].pick]), f3(DV_R[1].gain[DV_R[1].pick])), run: function (a) { dvRender(a, 4); }, wait: 3800 },
      { line: [29, 30, 31, 32, 33], say: F('ラウンド 3: soba は crackers に近い（{0}）ので、{1} が <b>{2}</b> で勝ちます。', f2(DV_R[2].near[7]), DV[DV_R[2].pick][0], f3(DV_R[2].gain[DV_R[2].pick])), run: function (a) { dvRender(a, 5); }, wait: 3400 },
      { line: [33, 34, 35, 36, 39], say: F('ラウンド 4: {0} が <b>{1}</b> で戻ってきます。MMR は似た商品を禁止せず、実力で枠を勝ち取らせます。', DV[DV_R[3].pick][0], f3(DV_R[3].gain[DV_R[3].pick])), run: function (a) { dvRender(a, 6); }, wait: 3400 },
      { line: [38, 39, 40, 41, 42, 43, 44, 45], say: F('関連度は <b>{0}</b> 下がりますが、ILD は {1} から <b>{2}</b> に上がり、行は {3} カテゴリをカバーし、<b>新規性</b>（意外さ）も上がります。', pc(1 - dvRel(DV_L) / dvRel(DV_TOP)), f2(dvIld(DV_TOP)), f2(dvIld(DV_L)), dvCats(DV_L)), run: function (a) { dvRender(a, 7); }, wait: 4000 },
      { line: [25, 39], say: F('<b>λ</b> がトレードオフを決めます。λ = {0} より上では行はすべて matcha のまま、{0} で広がり始めます。λ は ILD だけでなく、オンラインテストで選びます。', DV_LSTAR), run: function (a) { dvRender(a, 8); }, wait: 3800 },
      { line: [39], say: '良い商品を 1 件ずつ選んでも、良いリストになるとは限りません。', run: function (a) { dvRender(a, 9); }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rs-metrics': {
      facts: [
        ['適合率@k', '上位 k 件のヒット数 ÷ k。リストのうち表示する価値があった割合'],
        ['再現率@k', '上位 k 件のヒット数 ÷ 関連アイテムの総数。欲しかったもののうち見つけた割合'],
        ['AP / MAP', '各ヒット位置での適合率の平均（÷ min(関連数, k)）。MAP はユーザー全体の平均。上位のヒットを高く評価'],
        ['NDCG@k', 'DCG = Σ 段階 ÷ log₂(順位 + 1)。理想の並びの DCG で割る。1.0 は完璧な順序'],
        ['オフラインとオンライン', '評価用データでのオフライン指標で候補モデルを選び、実ユーザーでの A/B テストで決める']
      ],
      pitfalls: [
        'k、評価データの分け方、AP の分母が違う数値を比べてしまう。数値の横に定義を書きましょう。',
        '時間ではなくランダムに分割する。するとモデルは未来から過去を「予測」してしまいます。',
        '旧システムが表示した商品だけをヒット候補に数える。ログはすでに推薦されたものに偏っています。',
        '評価値の RMSE を最適化して、上位 5 件が良くなると期待する。'
      ],
      uses: [
        'オンラインテストの前に候補モデルを選ぶ。',
        'ユーザーセグメント別（新規、ヘビーユーザー）に NDCG@10 を追い、一部の層にしか効かないモデルを見つける。',
        '再ランキングの変更を確認する。NDCG をほぼ保ちながら、多様性やビジネス目標を改善すべきです。'
      ],
      interview: [
        { q: 'なぜ precision@k より NDCG がよく使われるのですか？', a: '適合率はヒットを数えるだけで、位置や関連の強さを無視します。NDCG は上位のヒットと強く関連する商品を高く評価し、理想の DCG で正規化するのでユーザー間で比較できます。' },
        { q: 'RMSE は下がったのにオンラインのクリックが減りました。なぜ起こり得るのですか？', a: 'RMSE はユーザーが見ない多くの商品も含め、すべての評価値の誤差を測ります。ユーザーが見るのは上位数件だけなので、平均的に評価値をうまく予測しても、上位の並びは悪くなり得ます。' },
        { q: '推薦システムのオフライン評価データをどう作りますか？', a: '時間で分割します。ある日付までの行動で学習し、その後の期間を各ユーザーの評価用に取っておきます。上位 k 件のリストを recall@k や NDCG@k などで評価用アイテムと比べ、多くのユーザーで平均します。' }
      ]
    },

    'rs-two-tower': {
      facts: [
        ['Two-Tower モデル', 'ユーザーエンコーダーとアイテムエンコーダーを、ベクトルの内積が行動を予測するように学習したもの'],
        ['ANN インデックス', '近似最近傍探索（HNSW のようなグラフ型、IVF のようなクラスタ型、ベクトル量子化）は、再現率を少し犠牲にして大きく高速化する'],
        ['ランカー', 'ユーザー × 商品の豊富な特徴量を使う重いモデル（勾配ブースティング木やディープネットワーク）。数百件の候補に適用'],
        ['再ランキング', '最後のルールと目標: 在庫、多様性、新しさ、公平性、広告枠、法的な制限']
      ],
      pitfalls: [
        '商品ベクトルとユーザーベクトルを別のモデルバージョンで作る。もう同じ空間にありません。',
        'クリックされた商品だけでタワーを学習する。負例をサンプリングしないと、どの商品も関連して見えます。',
        '候補取得の段階が見ていない特徴量をランカーに与え、良い商品が届かない（候補取得の再現率が低い）のをランカーのせいにする。',
        '特徴量取得のレイテンシを忘れる。モデル本体より大きいこともよくあります。'
      ],
      uses: [
        'EC、動画、音楽アプリのトップページや「おすすめ」フィード。',
        '検索: テキスト埋め込みで候補を取得し、行動の特徴量でランキング。',
        '広告: 対象の広告を取得し、予測クリック × 入札額でランキングし、予算ルールを適用。'
      ],
      interview: [
        { q: 'なぜ推薦を候補取得とランキングに分けるのですか？', a: '重いランカーをリクエストごとに数百万件へ適用するのは遅すぎます。候補取得が数百万件を安く数百件に絞るので、ランカーは少数の各候補により多くの時間と特徴量を使えます。' },
        { q: 'なぜ商品の埋め込みはオフラインで計算できて、ユーザーの埋め込みはそうでないことが多いのですか？', a: '商品はゆっくり変わるので、ベクトルをバッチで更新してインデックス化できます。ユーザーベクトルは最新のセッションと状況に左右されるので、リクエスト時にユーザータワーで計算します。' },
        { q: '候補取得の段階だけをどう評価しますか？', a: '候補集合の Recall@N です。ユーザーが後で反応した商品のうち、取得した N 件に入っていた割合はどれだけか。これが低ければ、どんなランカーでも直せません。' }
      ]
    },

    'rs-cold-start': {
      facts: [
        ['ユーザーのコールドスタート', '新規ユーザーには履歴がない。オンボーディングの選択、セグメントの人気、状況（時刻・端末・場所）を使う'],
        ['商品のコールドスタート', '新商品には行動データがない。コンテンツ特徴量（テキスト、タグ、画像）で似た商品の近くに置き、探索用のトラフィックも使う'],
        ['システムのコールドスタート', 'データがまったくない。人気、編集部、ルールで始め、初日から表示とクリックを記録する'],
        ['縮小（シュリンケージ）ブレンド', 'w = n ÷ (n + K): 協調スコアの重みは行動回数 n とともに大きくなる']
      ],
      pitfalls: [
        'オンボーディングで聞きすぎる。長いフォームは最初の推薦の前にユーザーを失います。',
        '新商品を表示しないのでクリックが集まらず、いつまでも推薦されない（フィードバックループ）。',
        '全ユーザーの平均だけでモデルを判断する。コールドスタートのユーザーは少数で、悪い体験が平均に隠れます。'
      ],
      uses: [
        '未ログインや初めての買い物客向けの EC トップページ。',
        'EC、メディア、音楽アプリで毎日増える新商品、新記事、新曲。',
        'データのない新しい国や新店舗で推薦を始めるとき。'
      ],
      interview: [
        { q: '1 分前に登録したユーザーに何を推薦しますか？', a: '履歴がいらないものを使います。オンボーディングの選択、セグメントの人気商品、状況（時刻・端末・場所）です。セッションでクリックが生まれたら、すぐに協調シグナルへ切り替えます。' },
        { q: '新商品を推薦されるようにするには？', a: 'コンテンツ特徴量で表現し、コンテンツベースやハイブリッドのモデルが似た商品を好むユーザーと結び付けられるようにします。さらに探索用のトラフィックを少し割り当て、実際の反応を早く集めます。' },
        { q: 'w = n ÷ (n + K) の K は何を決めますか？', a: '協調シグナルへ信頼が移る速さです。n = K で両者は等しくなり、K が大きいほど協調スコアが主役になる前により多くの証拠を待ちます。' }
      ]
    },

    'rs-diversity': {
      facts: [
        ['リスト内多様性', '1 つのリスト内の商品ペア間の平均距離（1 − 類似度）'],
        ['MMR', '貪欲法: argmax λ·rel(i) − (1 − λ)·max sim(i, 選択済み) を選ぶ。λ = 1 は関連度のみ'],
        ['カバレッジ', '全ユーザーへの推薦が届くカタログ（またはカテゴリ）の割合'],
        ['新規性', '商品の意外さ。例: −log₂(人気度) の平均。珍しい商品ほどビット数が大きい'],
        ['ほかの再ランキング手法', 'カテゴリ枠、行列式点過程（DPP）、ユーザーの興味の割合に合わせたキャリブレーション']
      ],
      pitfalls: [
        'ユーザーの見え方と合わない類似度で多様化する（画面上は同じに見える 2 つの「別」カテゴリなど）。',
        'λ をオフラインだけで調整する。多様なリストは NDCG を下げても、クリックや再訪問を増やすことがあります。',
        '候補がすでに似たものばかりのファネルの最後で多様化する。候補取得の段階で幅を持たせる必要があります。'
      ],
      uses: [
        '1 つのテーマを繰り返すべきでないトップページの行やカルーセル。',
        'ほぼ同じ商品や記事が多い検索結果。',
        '人気バイアスを抑え、カタログのより多くを見てもらう。'
      ],
      interview: [
        { q: '最も関連する商品を並べたリストが、なぜ悪いリストになり得るのですか？', a: '関連度は商品ごとに採点されるので、似た商品は似たスコアになり、まとめてリストを埋めます。ユーザーがそのテーマの気分でなければ全枠が外れます。混ぜたリストはリスクを分散します。' },
        { q: 'MMR を一文で説明してください。', a: 'リストを貪欲に作り、毎回「関連度が高く、選択済みの商品との類似度が低い」バランスが最も良い商品を選びます。そのバランスを λ が決めます。' },
        { q: 'λ をどう選びますか？', a: 'オフライン指標（NDCG、ILD、カバレッジ）で妥当な範囲を見つけ、いくつかの値でオンラインテストを行い、クリック、購入、再訪問などのユーザーの結果で選びます。' }
      ]
    }
  });
})();
