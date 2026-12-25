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
  var MT_LBL = ['precision@5', 'recall@5', 'AP@5', 'MAP · 3 users', 'DCG@5', 'IDCG@5', 'NDCG@5'];
  var MT_ROWS = [0, 0, 1, 2, 3, 4, 5, 7, 7, 7];                             /* metric rows visible per step */
  var MT_FX = {
    2: 'precision@5 = hits ÷ k = ' + MT_NH + ' ÷ ' + MT_K + ' = <b>' + f2(MT_PREC) + '</b>',
    3: 'recall@5 = hits ÷ relevant = ' + MT_NH + ' ÷ ' + MT_NR + ' = <b>' + f2(MT_REC) + '</b>',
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
      '<span class="trecsys-a-nr">' + F('{0} relevant', u[2]) + '</span><span class="trecsys-a-bt"><u' + hid('mb' + j) + '></u></span>' +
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
    level: 'adv', id: 'rs-metrics', title: 'Ranking Metrics', pillar: 'Evaluation', file: 'ranking_metrics.py',
    tag: 'Score the <b>list the user sees</b>: precision and recall at k, average precision over users (MAP) and <b>NDCG</b> for graded hits near the top.',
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
      s1.it('mlb', 20, 6, 'Hanamori Market · what Aiko was shown vs what she did next week', { cls: 'label' }) +
      s1.it('mls', 20, 34, '<div class="hd">recommended to Aiko · top 5</div>' +
        '<div class="trecsys-a-mr trecsys-a-mhead"><span class="trecsys-a-rk">#</span><span class="trecsys-a-nm">item</span>' +
        '<span class="trecsys-a-mk">hit</span><span class="trecsys-a-gc">gain</span><span class="trecsys-a-gc">log₂(r+1)</span>' +
        '<span class="trecsys-a-gc trecsys-a-gp">part</span></div>' +
        MT_TOP.map(mtRow).join(''), { w: 360, cls: 'card blue' }) +
      s1.it('mhd', 394, 34, '<div class="hd">held out · next week</div>' + MT_HELD.map(mtHeld).join('') +
        '<div class="trecsys-a-leg trecsys-a-wrap">grade: 3 bought · 2 cart · 1 click</div>', { w: 190, cls: 'card purple' }) +
      s1.it('mmt', 598, 34, '<div class="hd">metrics</div>' +
        MT_LBL.map(function (l, r) { return kv(l, 'mq' + r); }).join(''), { w: 182, cls: 'card amber' }) +
      s1.it('mfx', 20, 262, '–', { w: 560, cls: 'trecsys-a-note blue' }) +
      s1.it('mdb', 20, 302, mtBar('Aiko’s order · DCG', MT_PART, 0) + mtBar('ideal order · IDCG', MT_IPART, 1), { w: 560, cls: 'trecsys-a-panel purple' }) +
      s1.it('mmp', 20, 302, MT_USERS.map(mtUser).join(''), { w: 560, cls: 'trecsys-a-panel amber' }) +
      s1.it('mac', 412, 250, '<div class="hd">the accuracy trap</div>' +
        kv('items in the catalogue', 0, fmt(MT_CAT)) + kv('relevant for Aiko', 0, MT_NR) +
        kv('predict “none”: accuracy', 0, pc(MT_ACC, 2)) + kv('…and its recall', 0, f2(0)), { w: 368, cls: 'card red' }) +
      s1.moral('mmo', 398, 'Score the list the user sees: top k, order and grades'),
    steps: [
      { line: [2, 3, 4, 5, 6], say: F('Hanamori Market showed Aiko a <b>top-5 list</b>. The next week she bought, carted or clicked {0} items: the <b>held-out</b> set we score against.', MT_NR), run: function (a) { mtRender(a, 0); }, wait: 3200 },
      { line: [8], say: F('{0} of the {1} are <b>hits</b> (ranks {2}). Umeboshi was relevant but never made the list.', MT_NH, MT_K, MT_FRAC.map(function (f, r) { return f ? r + 1 : 0; }).filter(Boolean).join(', ')), run: function (a) { mtRender(a, 1); }, wait: 3000 },
      { line: [9], say: F('<b>Precision@5</b> = hits ÷ k = {0} ÷ {1} = <b>{2}</b>: how much of the list was worth showing.', MT_NH, MT_K, f2(MT_PREC)), run: function (a) { mtRender(a, 2); }, wait: 3000 },
      { line: [10], say: F('<b>Recall@5</b> = hits ÷ relevant = {0} ÷ {1} = <b>{2}</b>: how much of what she wanted we found.', MT_NH, MT_NR, f2(MT_REC)), run: function (a) { mtRender(a, 3); }, wait: 3000 },
      { line: [12, 13, 14, 15, 16, 17, 18], say: F('Neither cares about order. <b>Average precision</b> takes the precision at each hit: <b>{0}</b>. The same hits at ranks 3–5 would score only {1}.', f2(MT_AP[0]), f2(MT_LATE)), run: function (a) { mtRender(a, 4); }, wait: 3600 },
      { line: [20, 21, 22, 23, 24, 25, 26, 27], say: F('<b>MAP</b> is the mean AP over users: <b>{0}</b> for these {1}. Real tests average thousands of users; one user proves nothing.', f2(MT_MAP), MT_USERS.length), run: function (a) { mtRender(a, 5); }, wait: 3400 },
      { line: [29, 30, 31, 32], say: F('Hits are not all equal. With <b>graded</b> relevance each hit adds grade ÷ log₂(rank + 1), so lower ranks count less: <b>DCG@5 = {0}</b>.', f2(MT_DCG)), run: function (a) { mtRender(a, 6); }, wait: 3600 },
      { line: [33, 34, 35], say: F('The best possible order (grades {0}) gives <b>IDCG = {1}</b>. <b>NDCG@5</b> = {2} ÷ {1} = <b>{3}</b>, always between 0 and 1.', MT_IG.join(', '), f2(MT_IDCG), f2(MT_DCG), f2(MT_NDCG)), run: function (a) { mtRender(a, 7); }, wait: 3600 },
      { line: [36, 37, 38], say: F('Why not accuracy? With {0} items and {1} relevant, predicting “none” is <b>{2} accurate</b> and useless. RMSE scores every rating, but users only see the top of the list.', fmt(MT_CAT), MT_NR, pc(MT_ACC, 2)), run: function (a) { mtRender(a, 8); }, wait: 3800 },
      { line: [35], say: 'Measure the ranked list, at the k the screen shows.', run: function (a) { mtRender(a, 9); }, wait: 3400 }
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
  var TT_FUN = [['catalogue', 2000000], ['retrieved · ANN', 500], ['ranked, kept', 50], ['shown', 10]];
  var TT_VISIT = 0.01, TT_RMS = 0.08, TT_BUDGET = 100;                     /* ANN visits ~1%; ranker ms per item */
  var TT_LAT = [['user tower', 5], ['ANN search', 10], ['fetch features', 15], ['ranker', TT_FUN[1][1] * TT_RMS], ['re-rank', 5]];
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
    level: 'adv', id: 'rs-two-tower', title: 'Two-Tower Retrieval and Re-Ranking', pillar: 'Architecture', file: 'two_tower.py',
    tag: 'Two towers put users and items in <b>one embedding space</b>; a fast nearest-neighbour search picks a few hundred candidates, then a heavier <b>ranker</b> and business rules decide the final list.',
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
      s2.it('tlb', 20, 6, 'Hanamori Market · 2,000,000 products · one request from Aiko', { cls: 'label' }) +
      s2.it('tut', 20, 36, '<div class="hd">user tower</div>' + ttBox('history · time · device') +
        '<div class="trecsys-a-ar">↓</div>' + ttBox('small neural net') + '<div class="trecsys-a-ar">↓</div>' +
        ttBox('u = ?', 'tuv'), { w: 196, cls: 'card blue' }) +
      s2.it('titw', 20, 214, '<div class="hd">item tower</div>' + ttBox('title · tags · price') +
        '<div class="trecsys-a-ar">↓</div>' + ttBox('small neural net') + '<div class="trecsys-a-ar">↓</div>' +
        ttBox('v: one per item, stored'), { w: 196, cls: 'card purple' }) +
      s2.it('tpl', 232, 36, '<span class="region-l">one embedding space</span>', { w: 272, h: 262, cls: 'region' }) +
      TT_ITEMS.map(function (it, i) {
        return s2.it('td' + i, TX(it[1]) - 5, TY(it[2]) - 5, '<i class="trecsys-a-dot"></i>' +
          '<span class="trecsys-a-dl" style="left:' + (it[7] + 5) + 'px;top:' + (it[8] + 5) + 'px">' + it[0] + '</span>', { w: 10, h: 10 });
      }).join('') +
      s2.it('tul', TX(0.4) - 64, TY(0.3) - 18, 'Aiko · u', { cls: 'trecsys-a-tiny blue' }) +
      s2.it('ttb', 520, 36, '<div class="hd">score = u · v</div>' +
        TT_BYDOT.map(function (i, pos) {
          return '<div class="trecsys-a-sr"' + hid('tr' + pos) + '><span class="trecsys-a-nm">' + nm(i) + '</span>' +
            '<span class="trecsys-a-bt"><u' + hid('tw' + pos) + '></u></span><b>' + f2(TT_DOT[i]) + '</b></div>';
        }).join('') + '<div class="trecsys-a-leg">' + F('green: top {0} become candidates', TT_RET) + '</div>', { w: 260, cls: 'card gray' }) +
      s2.it('tan', 232, 308, F('exact search: <b>{0}</b> dot products per request · ANN index (for example HNSW) visits about <b>{1}</b> ({2}) and returns the top <b>{3}</b>',
        fmt(TT_FUN[0][1]), fmt(TT_FUN[0][1] * TT_VISIT), pc(TT_VISIT), TT_FUN[1][1]), { w: 548, cls: 'trecsys-a-note purple' }) +
      s2.it('tfn', 20, 36, '<div class="hd">the funnel · one request</div>' +
        TT_FUN.map(function (f, r) {
          return '<div class="trecsys-a-fr"><span class="trecsys-a-fl">' + f[0] + '</span><span class="trecsys-a-fz">' +
            '<b class="trecsys-a-fb"' + hid('fb' + r) + ' style="width:' + ttFw(f[1]) + 'px">' + fmt(f[1]) + '</b></span></div>';
        }).join('') + '<div class="trecsys-a-leg">each stage: fewer items, more work per item</div>', { w: 384, cls: 'card blue' }) +
      s2.it('trk', 420, 36, '<div class="hd">ranker · rich features</div>' +
        '<div class="trecsys-a-kr trecsys-a-khd"><span class="trecsys-a-nm">item</span><span>u·v</span><span>CTR 7d</span><span>repeat</span><span>p(buy)</span></div>',
        { w: 360, h: 158, cls: 'card amber' }) +
      TT_CAND.map(function (i, j) {
        var it = TT_ITEMS[i];
        return s2.it('tk' + j, 432, TT_RY(j), '<div class="trecsys-a-kr"><span class="trecsys-a-nm">' + it[0] + '</span><span>' + f2(TT_DOT[i]) + '</span>' +
          '<span>' + f1(it[3]) + '%</span><span>' + (it[4] ? 'yes' : '–') + '</span><b' + hid('tp' + j) + '>–</b></div>', { w: 336, h: 24, cls: 'trecsys-a-krow' });
      }).join('') +
      s2.it('trl', 420, 204, '<div class="hd">business rules · last</div>' +
        '<div class="trecsys-a-rl"><i>drop out-of-stock items</i><b class="trecsys-a-bad">− ' +
        TT_CAND.filter(function (i) { return !TT_ITEMS[i][5]; }).map(nm).join(', ') + '</b></div>' +
        '<div class="trecsys-a-rl"><i>' + F('at most {0} per category', TT_MAXCAT) + '</i><b>✓ ok</b></div>' +
        '<div class="trecsys-a-rl trecsys-a-fin"><i>Aiko sees</i><b>' + TT_SHOWN.map(nm).join(' · ') + '</b></div>', { w: 360, cls: 'card green' }) +
      s2.it('tlt', 20, 314, '<div class="trecsys-a-lh"><b>latency budget per request</b><span>' +
        F('ranker on all {0} items: <b class="trecsys-a-bad">{1} ms</b>', fmt(TT_FUN[0][1]), fmt(TT_BRUTE)) + '</span></div>' +
        '<div class="trecsys-a-lt">' + TT_LAT.map(function (l, j) {
          return '<i class="' + TT_LTONE[j] + '"' + hid('ls' + j) + '></i>';
        }).join('') + '<s style="left:' + Math.round(TT_BUDGET * TT_LW) + 'px"><u>budget ' + TT_BUDGET + ' ms</u></s></div>' +
        '<div class="trecsys-a-lg">' + TT_LAT.map(function (l, j) {
          return '<span class="' + TT_LTONE[j] + '"><i></i>' + l[0] + ' ' + l[1] + '</span>';
        }).join('') + '<b>= ' + TT_TOTAL + ' ms</b></div>', { w: 760, cls: 'trecsys-a-panel gray' }) +
      s2.moral('tmo', 398, 'Retrieve cheaply from millions, rank carefully on hundreds'),
    steps: [
      { line: [2, 3, 13], say: 'Two models, one space. The <b>user tower</b> turns Aiko’s history and context into a vector; the <b>item tower</b> does the same for every product.', run: function (a) { ttRender(a, 0); }, wait: 3200 },
      { line: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], say: 'Item vectors are computed <b>offline</b> and stored in an index. Here they have 2 numbers so we can draw them; real ones have 64–256.', run: function (a) { ttRender(a, 1); }, wait: 3200 },
      { line: [13], say: F('At request time only the user tower runs: <b>u = ({0}, {1})</b>. Items that point the same way as u will score high.', f2(TT_U[0]), f2(TT_U[1])), run: function (a) { ttRender(a, 2); }, wait: 3000 },
      { line: [15, 16, 18, 19, 21], say: F('Score = <b>dot product u · v</b>. {0}: the top {1} become <b>candidates</b>.', TT_CAND.map(function (i) { return nm(i) + ' ' + f2(TT_DOT[i]); }).join(', '), TT_RET), run: function (a) { ttRender(a, 3); }, wait: 3400 },
      { line: [20, 21], say: F('With {0} items, scoring every one per request is too slow. An <b>approximate nearest-neighbour</b> (ANN) index checks about {1} of them; it may miss a few true matches.', fmt(TT_FUN[0][1]), pc(TT_VISIT)), run: function (a) { ttRender(a, 4); }, wait: 3600 },
      { line: [20, 21, 30, 33], say: F('Retrieval is stage one of a <b>funnel</b>: {0}. Each stage sees fewer items and can spend more time on each.', TT_FUN.map(function (f) { return fmt(f[1]); }).join(' → ')), run: function (a) { ttRender(a, 5); }, wait: 3400 },
      { line: [23, 24, 25, 26, 27, 28, 29, 30], say: F('The <b>ranker</b> is a heavier model with rich features: recent click rate, repeat buying, price, stock. It re-scores the candidates, and matcha ({0}) moves to the top.', f2(TT_P[1])), run: function (a) { ttRender(a, 6); }, wait: 3600 },
      { line: [32, 33, 34], say: F('<b>Business rules</b> come last. Hojicha is out of stock, so it is dropped. Aiko sees <b>{0}</b>.', TT_SHOWN.map(nm).join(', ')), run: function (a) { ttRender(a, 7); }, wait: 3200 },
      { line: [35], say: F('Budget per request: {0} = <b>{1} ms</b> of {2}. Running the ranker on all items would take <b>{3} ms</b>.', TT_LAT.map(function (l) { return l[1]; }).join(' + '), TT_TOTAL, TT_BUDGET, fmt(TT_BRUTE)), run: function (a) { ttRender(a, 8); }, wait: 3600 },
      { line: [21, 30, 33], say: 'Cheap and wide first, expensive and narrow last.', run: function (a) { ttRender(a, 9); }, wait: 3400 }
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
  var CS_SEG = ['onigiri', 'matcha', 'dorayaki'], CS_ALL = ['rice 5 kg', 'soy sauce', 'eggs'];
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
  var CS_SY = [['day 0', 'popular items, editors’ picks, content rules'], ['week 1', 'log every impression and click'],
    ['week 3', 'item-to-item: “bought together”'], ['month 2', 'learned model, checked by an A/B test']];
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
      a.text(P + 'cwh', 'blend at n = ' + n);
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
    level: 'adv', id: 'rs-cold-start', title: 'Cold Start', pillar: 'Cold start', file: 'cold_start.py',
    tag: 'No history, no collaborative filtering. Start a new user or a new item from <b>content and context</b>, then shift the weight to <b>collaborative</b> scores as interactions arrive.',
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
      s3.it('clb', 20, 6, 'Hanamori Market · three kinds of cold start', { cls: 'label' }) +
      csCase('cu', 20, 'new user', 'Daichi signed up a minute ago: no clicks, no purchases') +
      csCase('ci', 280, 'new item', 'sakura mochi arrived today: nobody has bought it yet') +
      csCase('cs', 540, 'new system', 'a new shop or a new feature: no data at all') +
      s3.it('cob', 20, 124, '<div class="hd">onboarding · pick 3</div><div class="trecsys-a-chips">' +
        CS_PICKS.map(function (p) { return '<span class="chip ' + (p[1] ? 'green' : 'gray') + '">' + (p[1] ? '✓ ' : '') + p[0] + '</span>'; }).join('') +
        '</div>', { w: 240, cls: 'card green' }) +
      s3.it('csg', 280, 124, '<div class="hd">popular · his segment</div><div class="trecsys-a-sub">Tokyo · evening · mobile</div>' + csList(CS_SEG), { w: 240, cls: 'card blue' }) +
      s3.it('cgl', 540, 124, '<div class="hd">popular · everyone</div><div class="trecsys-a-sub">all shoppers, all day</div>' + csList(CS_ALL), { w: 240, cls: 'card gray' }) +
      s3.it('ccx', 20, 300, 'Context needs no history: <b>19:40 · weekday · phone · Tokyo</b> picks the segment list, then the onboarding picks filter it.', { w: 760, cls: 'trecsys-a-note blue' }) +
      s3.it('cch', 20, 124, '<span class="region-l">score as interactions grow</span>', { w: 500, h: 262, cls: 'region' }) +
      s3.it('cy1', CX(0) - 34, CY(1) - 8, '1.0', { cls: 'trecsys-a-tiny' }) +
      s3.it('cy0', CX(0) - 34, CY(0.5) - 8, '0.5', { cls: 'trecsys-a-tiny' }) +
      s3.it('cx0', CX(0) - 4, CY(0) + 4, '0', { cls: 'trecsys-a-tiny' }) +
      s3.it('cx1', CX(20) - 8, CY(0) + 4, '20', { cls: 'trecsys-a-tiny' }) +
      s3.it('cx2', CX(40) - 70, CY(0) + 4, '40 interactions', { cls: 'trecsys-a-tiny' }) +
      s3.it('cla', CX(26), CY(csBlend(CS_A, 26)) + 6, CS_A[0], { cls: 'trecsys-a-tiny amber' }) +
      s3.it('clb2', CX(24), CY(csBlend(CS_B, 24)) - 22, CS_B[0], { cls: 'trecsys-a-tiny green' }) +
      s3.it('ccr', CX(CS_NX) - 6, CY(csBlend(CS_A, CS_NX)) - 6, '', { w: 12, h: 12, cls: 'trecsys-a-cross' }) +
      s3.it('cxl', CX(CS_NX) + 4, CY(csBlend(CS_A, CS_NX)) + 12, 'cross at n ≈ ' + f1(CS_NX), { cls: 'trecsys-a-tiny purple' }) +
      s3.it('cmk', CX(0) - 1, 176, '', { w: 2, h: 184, cls: 'trecsys-a-vmark' }) +
      s3.it('cml', CX(0) + 5, 158, 'n = 0', { cls: 'trecsys-a-tiny' }) +
      s3.it('cwc', 540, 124, '<div class="hd"' + hid('cwh') + '>blend at n = 0</div>' +
        '<div class="trecsys-a-eq">w · CF + (1 − w) · content</div>' +
        '<div class="trecsys-a-eq">w = n ÷ (n + ' + CS_K + ')</div>' +
        kv('CF weight w', 'cw0') +
        '<div class="trecsys-a-wb"><u' + hid('cwb') + '></u></div>' +
        kv(CS_A[0], 'cw1') + kv(CS_B[0], 'cw2') + kv('top pick', 'cw3') +
        '<div class="trecsys-a-leg">content / CF: ' + CS_A[0] + ' ' + f2(CS_A[1]) + ' / ' + f2(CS_A[2]) + '</div>' +
        '<div class="trecsys-a-leg">' + CS_B[0] + ' ' + f2(CS_B[1]) + ' / ' + f2(CS_B[2]) + '</div>', { w: 240, cls: 'card purple' }) +
      s3.it('cni', 20, 124, '<div class="hd">' + CS_NEW[0] + ' · new</div><div class="trecsys-a-sub">0 clicks · 0 purchases</div>' +
        '<div class="trecsys-a-chips">' + CS_NEW[1].map(function (t) { return '<span class="chip blue">' + t + '</span>'; }).join('') + '</div>', { w: 240, cls: 'card blue' }) +
      s3.it('cnb', 280, 124, '<div class="hd">nearest by tags</div><div class="trecsys-a-sub">Jaccard = shared ÷ all tags</div>' +
        CS_OLD.map(function (o, j) {
          return '<div class="trecsys-a-sr"><span class="trecsys-a-nm">' + o[0] + '</span><span class="trecsys-a-bt"><u style="width:' + pc(CS_J[j]) + '"></u></span><b>' + f2(CS_J[j]) + '</b></div>';
        }).join(''), { w: 240, cls: 'card green' }) +
      s3.it('cex', 540, 124, '<div class="hd">exploration slot</div><div class="trecsys-a-slots">' +
        range(CS_SLOTS).map(function (r) { return '<i class="' + (r === CS_SLOT ? 'trecsys-a-new' : '') + '">' + (r + 1) + '</i>'; }).join('') + '</div>' +
        kv('visits a day', 0, fmt(CS_VISITS)) + kv('share explored', 0, pc(CS_EXP)) + kv('impressions a day', 0, fmt(CS_IMP)) +
        kv('CTR after 1 day', 0, pc(CS_CTR, 1) + ' ± ' + f2(100 * CS_HALF)), { w: 240, cls: 'card amber' }) +
      s3.it('cin', 20, 300, F('Show {0} to fans of <b>{1}</b> (similarity {2}), and give it a fair share of one slot, until its own clicks can speak for it.',
        CS_NEW[0], CS_OLD[0][0], f2(CS_J[0])), { w: 760, cls: 'trecsys-a-note green' }) +
      CS_SY.map(function (c, j) {
        return s3.it('cy' + j + 's', 20 + j * 194, 136, '<div class="hd">' + c[0] + '</div><div class="trecsys-a-cx trecsys-a-cxh">' + c[1] + '</div>' +
          kv('logged', 0, fmt(CS_LOG[j])) + '<div class="trecsys-a-wb"><u' + hid('cyb' + j) + '></u></div>', { w: 176, h: 136, cls: 'card ' + ['gray', 'blue', 'purple', 'green'][j] });
      }).join('') +
      s3.it('csn', 20, 290, F('Example plan: {0} visits a day × {1} logged events each. The day-0 logs are what every later model learns from.', fmt(CS_VISITS), CS_EV), { w: 760, cls: 'trecsys-a-note gray' }) +
      s3.moral('cmo', 398, 'Start from content and context, then hand over to collaborative'),
    steps: [
      { line: [0], say: 'Collaborative filtering learns from interactions. With none it has nothing to say: the <b>cold-start</b> problem, in three forms.', run: function (a) { csRender(a, 0); }, wait: 3200 },
      { line: [0, 1], say: 'A <b>new user</b>: ask for a few <b>onboarding picks</b>. Daichi chose tea, sweets and noodles: three signals before a single click.', run: function (a) { csRender(a, 1); }, wait: 3000 },
      { line: [2, 3, 4], say: 'Use what needs no history: <b>popular in the user’s segment</b> and the <b>context</b> (time, device, place). Tokyo evening phone shoppers buy differently from everyone.', run: function (a) { csRender(a, 2); }, wait: 3600 },
      { line: [6, 7, 8, 9, 11, 12], say: F('Blend two scores with w = n ÷ (n + {0}). At n = 0 content decides: {1} <b>{2}</b> beats {3} {4}.', CS_K, CS_A[0], f2(csBlend(CS_A, 0)), CS_B[0], f2(csBlend(CS_B, 0))), run: function (a) { csRender(a, 3); }, wait: 3400 },
      { line: [13, 14, 15, 16], say: F('After {0} interactions w = {1}: {2} <b>{3}</b> beats {4} {5}. The lines cross at n ≈ {6}: <b>collaborative takes over</b> as evidence grows.', CS_NS[1], f2(csW(CS_NS[1])), CS_B[0], f2(csBlend(CS_B, CS_NS[1])), CS_A[0], f2(csBlend(CS_A, CS_NS[1])), f1(CS_NX)), run: function (a) { csRender(a, 4); }, wait: 3800 },
      { line: [18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28], say: F('A <b>new item</b> has no clicks but it has <b>content</b>. Sakura mochi’s tags match kashiwa mochi (Jaccard {0}), so fans of that item see it first.', f2(CS_J[0])), run: function (a) { csRender(a, 5); }, wait: 3600 },
      { line: [30, 31, 32, 33, 34], say: F('Reserve an <b>exploration slot</b>: {0} of {1} visits = {2} impressions a day, enough to know a {3} CTR within <b>±{4} points</b>.', pc(CS_EXP), fmt(CS_VISITS), fmt(CS_IMP), pc(CS_CTR), f2(100 * CS_HALF)), run: function (a) { csRender(a, 6); }, wait: 3800 },
      { line: [35], say: 'A <b>new system</b> has no data at all. Start with popular items, editors’ picks and content rules, and <b>log every impression and click</b> from day one.', run: function (a) { csRender(a, 7); }, wait: 3600 },
      { line: [7, 8, 9], say: F('At {0} interactions CF has <b>{1}</b> of the weight. Content never drops to zero, so a change of taste still has a voice.', CS_NS[2], pc(csW(CS_NS[2]))), run: function (a) { csRender(a, 8); }, wait: 3400 },
      { line: [8], say: 'Content first, collaborative as the data grows.', run: function (a) { csRender(a, 9); }, wait: 3400 }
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
    2: F('ILD = mean of (1 − similarity) over the {0} pairs = 1 − {1} = <b>{2}</b>', DV_K * (DV_K - 1) / 2, f2(DV_SIM), f2(dvIld(DV_TOP)))
  };
  DV_R.forEach(function (r, j) {
    DV_FX[3 + j] = F('round {0}: {1} × {2} − {3} × {4} = <b>{5}</b> → pick <b>{6}</b>', j + 1, DV_LAM, f2(DV[r.pick][1]), f1(1 - DV_LAM),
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
    level: 'adv', id: 'rs-diversity', title: 'Diversity and Re-Ranking', pillar: 'Re-ranking', file: 'mmr.py',
    tag: 'Ranking by relevance alone fills the list with <b>near-duplicates</b>. <b>Maximal Marginal Relevance</b> (MMR) re-ranks one pick at a time, trading a little relevance for a list that covers more.',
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
      s4.it('dlb', 20, 6, 'Hanamori Market · 8 candidates for Aiko’s “for you” row (top 4 shown)', { cls: 'label' }) +
      s4.it('dct', 20, 30, '<div class="hd">candidates by relevance</div>' +
        '<div class="trecsys-a-dr trecsys-a-dhd"><span class="trecsys-a-nm">item</span><span class="trecsys-a-dc">category</span>' +
        '<span class="trecsys-a-dv">relevance</span><span class="trecsys-a-dn">max sim</span><span class="trecsys-a-dn">MMR</span><span class="trecsys-a-dk"></span></div>',
        { w: 492, h: 292, cls: 'card gray' }) +
      DV.map(function (d, i) {
        return s4.it('dr' + i, 30, DV_RY(i), '<div class="trecsys-a-dr"><span class="trecsys-a-nm">' + d[0] + '</span>' +
          '<span class="trecsys-a-dc"><i class="' + DV_CTONE[d[3]] + '">' + DV_CAT[d[3]] + '</i></span>' +
          '<span class="trecsys-a-dv"><span class="trecsys-a-bt"><u style="width:' + pc(d[1]) + '"></u></span><b>' + f2(d[1]) + '</b></span>' +
          '<span class="trecsys-a-dn"' + hid('ds' + i) + '>–</span><span class="trecsys-a-dn trecsys-a-dg"' + hid('dm' + i) + '>–</span>' +
          '<span class="trecsys-a-dk"' + hid('dp' + i) + '></span></div>', { w: 472, h: 26, cls: 'trecsys-a-drow' });
      }).join('') +
      s4.it('dl1', 536, 30, '<div class="hd">relevance only · top ' + DV_K + '</div>' +
        DV_TOP.map(function (i, j) { return dvSlot(DV_TOP, j, 'd1s'); }).join('') +
        '<div class="trecsys-a-ft hidden"' + hid('d1f') + '>' + F('avg similarity <b>{0}</b> · ILD <b>{1}</b>', f2(DV_SIM), f2(dvIld(DV_TOP))) + '</div>', { w: 244, cls: 'card amber' }) +
      s4.it('dl2', 536, 192, '<div class="hd">MMR · λ = ' + DV_LAM + '</div>' +
        DV_L.map(function (i, j) { return dvSlot(DV_L, j, 'd2s'); }).join('') +
        '<div class="trecsys-a-ft hidden"' + hid('d2f') + '>' + F('ILD <b>{0}</b> · {1} categories', f2(dvIld(DV_L)), dvCats(DV_L)) + '</div>', { w: 244, cls: 'card green' }) +
      s4.it('dfm', 20, 330, 'MMR = <b>λ</b> · relevance − (1 − <b>λ</b>) · max similarity to picked items', { w: 502, cls: 'trecsys-a-note purple' }) +
      s4.it('dfx', 20, 368, '–', { w: 502, cls: 'trecsys-a-note blue' }) +
      s4.it('dcm', 20, 330, '<div class="trecsys-a-cg trecsys-a-chd"><span></span><span>relevance sum</span><span>ILD</span><span>categories</span><span>novelty</span></div>' +
        [['relevance only', DV_TOP], ['MMR λ = ' + DV_LAM, DV_L]].map(function (r) {
          return '<div class="trecsys-a-cg"><b>' + r[0] + '</b><span>' + f2(dvRel(r[1])) + '</span><span>' + f2(dvIld(r[1])) + '</span><span>' +
            F('{0} of {1}', dvCats(r[1]), DV_CAT.length) + '</span><span>' + f2(dvNov(r[1])) + '</span></div>';
        }).join(''), { w: 502, cls: 'trecsys-a-panel green' }) +
      s4.it('dsw', 20, 330, '<div class="trecsys-a-cg trecsys-a-chd trecsys-a-sw"><span>λ</span><span>top 4 by category</span><span>relevance sum</span><span>ILD</span></div>' +
        DV_SWEEP.map(function (l, j) {
          return '<div class="trecsys-a-cg trecsys-a-sw"><b>' + l + '</b><span class="trecsys-a-sq">' + dvSq(DV_SW[j]) + '</span><span>' +
            f2(dvRel(DV_SW[j])) + '</span><span>' + f2(dvIld(DV_SW[j])) + '</span></div>';
        }).join(''), { w: 502, cls: 'trecsys-a-panel purple' }) +
      s4.moral('dmo', 398, 'Relevance ranks items; re-ranking builds a good list'),
    steps: [
      { line: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], say: 'Eight candidates for Aiko, sorted by relevance. The model is not wrong: she <b>does</b> like matcha.', run: function (a) { dvRender(a, 0); }, wait: 3000 },
      { line: [38], say: F('Take the top {0} by relevance and the row is four <b>near-duplicates</b>. If Aiko does not want matcha today, the whole row misses.', DV_K), run: function (a) { dvRender(a, 1); }, wait: 3200 },
      { line: [14, 15, 16, 17, 18, 19, 20, 21, 22, 23], say: F('<b>Intra-list diversity</b> (ILD) is the average distance (1 − cosine similarity) between pairs in the list. Here it is only <b>{0}</b>.', f2(dvIld(DV_TOP))), run: function (a) { dvRender(a, 2); }, wait: 3400 },
      { line: [25, 26, 27, 28, 29, 30, 31, 32, 33], say: F('<b>MMR</b> picks one item at a time and subtracts its similarity to what is already picked. Round 1 has nothing picked, so {0} wins with <b>{1}</b>.', DV[DV_R[0].pick][0], f3(DV_R[0].gain[DV_R[0].pick])), run: function (a) { dvRender(a, 3); }, wait: 3600 },
      { line: [28, 29, 30, 31, 32, 33, 34], say: F('Round 2: matcha powder is {0} similar to the latte, so its score falls to {1}. {2} (similarity {3}) win with <b>{4}</b>.', f2(cos(1, 0)), f2(DV_R[1].gain[1]), cap(DV[DV_R[1].pick][0]), f2(DV_R[1].near[DV_R[1].pick]), f3(DV_R[1].gain[DV_R[1].pick])), run: function (a) { dvRender(a, 4); }, wait: 3800 },
      { line: [29, 30, 31, 32, 33], say: F('Round 3: soba is now close to the crackers ({0}), so {1} wins with <b>{2}</b>.', f2(DV_R[2].near[7]), DV[DV_R[2].pick][0], f3(DV_R[2].gain[DV_R[2].pick])), run: function (a) { dvRender(a, 5); }, wait: 3400 },
      { line: [33, 34, 35, 36, 39], say: F('Round 4: {0} comes back with <b>{1}</b>. MMR does not ban similar items; it makes them earn their place.', DV[DV_R[3].pick][0], f3(DV_R[3].gain[DV_R[3].pick])), run: function (a) { dvRender(a, 6); }, wait: 3400 },
      { line: [38, 39, 40, 41, 42, 43, 44, 45], say: F('Relevance drops <b>{0}</b>, but ILD rises from {1} to <b>{2}</b>, the row covers {3} categories, and <b>novelty</b> (how unexpected the items are) goes up.', pc(1 - dvRel(DV_L) / dvRel(DV_TOP)), f2(dvIld(DV_TOP)), f2(dvIld(DV_L)), dvCats(DV_L)), run: function (a) { dvRender(a, 7); }, wait: 4000 },
      { line: [25, 39], say: F('<b>λ</b> sets the trade-off. Above λ = {0} the row stays all matcha; at {0} it starts to open up. Pick λ with an online test, not by ILD alone.', DV_LSTAR), run: function (a) { dvRender(a, 8); }, wait: 3800 },
      { line: [39], say: 'Good items one by one do not always make a good list.', run: function (a) { dvRender(a, 9); }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rs-metrics': {
      facts: [
        ['Precision@k', 'Hits in the top k ÷ k. What share of the list was worth showing'],
        ['Recall@k', 'Hits in the top k ÷ all relevant items. What share of the wanted items we found'],
        ['AP / MAP', 'Average of the precision at each hit (÷ min(relevant, k)); MAP is the mean over users. Rewards hits near the top'],
        ['NDCG@k', 'DCG = Σ grade ÷ log₂(rank + 1); divide by the DCG of the ideal order. 1.0 means a perfect order'],
        ['Offline vs online', 'Offline metrics on held-out data choose candidates; an A/B test on real users decides']
      ],
      pitfalls: [
        'Comparing numbers that use different k, different held-out splits or different AP denominators: write the definition next to the number.',
        'Splitting at random instead of by time: the model then "predicts" the past from the future.',
        'Counting only items the old system showed as possible hits; the logs are biased toward what was already recommended.',
        'Optimising RMSE on ratings and expecting a better top 5.'
      ],
      uses: [
        'Choosing between candidate models before an online test.',
        'Tracking NDCG@10 per user segment (new users, heavy users) to catch a model that only serves one group.',
        'Checking a re-ranking change: it should keep NDCG close while improving diversity or business goals.'
      ],
      interview: [
        { q: 'Why is NDCG often preferred over precision@k?', a: 'Precision counts hits but ignores where they are and how relevant they are. NDCG gives more credit to hits near the top and to strongly relevant items, and normalising by the ideal DCG makes users comparable.' },
        { q: 'A model lowers RMSE but online clicks drop. How can that happen?', a: 'RMSE measures rating errors over all items, including many the user never sees. The user sees only the top few, so a model can predict ratings better on average and still order the top of the list worse.' },
        { q: 'How would you build an offline test set for a recommender?', a: 'Split by time: train on interactions up to a date and hold out the following period for each user. Score the top-k list against the held-out items with metrics like recall@k and NDCG@k, and average over many users.' }
      ]
    },

    'rs-two-tower': {
      facts: [
        ['Two-tower model', 'A user encoder and an item encoder trained so that the dot product of their vectors predicts interaction'],
        ['ANN index', 'Approximate nearest-neighbour search (graph indexes like HNSW, cluster indexes like IVF, vector quantisation) trades a little recall for big speed'],
        ['Ranker', 'A heavier model (gradient-boosted trees or a deep network) with rich user × item features, run on hundreds of candidates'],
        ['Re-ranking', 'Final rules and goals: stock, diversity, freshness, fairness, sponsored slots, legal limits']
      ],
      pitfalls: [
        'Item vectors built with one model version and user vectors with another: they no longer share a space.',
        'Training the towers only on clicked items: without sampled negatives every item looks relevant.',
        'Giving the ranker features the retrieval stage never saw and then blaming the ranker when good items never reach it (low retrieval recall).',
        'Forgetting the latency of feature fetches, which is often bigger than the model itself.'
      ],
      uses: [
        'Home-page and "for you" feeds in shops, video and music apps.',
        'Search: retrieve by text embedding, rank with behaviour features.',
        'Ads: retrieve eligible ads, rank by predicted click × bid, then apply budget rules.'
      ],
      interview: [
        { q: 'Why split recommendation into retrieval and ranking?', a: 'A heavy ranker is too slow to run on millions of items per request. Retrieval narrows millions to hundreds cheaply, so the ranker can spend more time and more features on each of those few.' },
        { q: 'Why can item embeddings be computed offline but user embeddings often not?', a: 'Items change slowly, so their vectors can be refreshed in batch and indexed. The user vector depends on the latest session and context, so it is computed at request time by the user tower.' },
        { q: 'How do you measure the retrieval stage on its own?', a: 'Recall@N of the candidate set: of the items the user later engaged with, what share were in the N retrieved? If it is low, no ranker can fix it.' }
      ]
    },

    'rs-cold-start': {
      facts: [
        ['User cold start', 'No history for a new user: use onboarding picks, segment popularity and context (time, device, place)'],
        ['Item cold start', 'No interactions for a new item: use content features (text, tags, images) to place it near similar items, plus exploration traffic'],
        ['System cold start', 'No data at all: start with popularity, editors and rules, and log impressions and clicks from day one'],
        ['Shrinkage blend', 'w = n ÷ (n + K): the collaborative weight grows with the number of interactions n']
      ],
      pitfalls: [
        'Asking for too much at onboarding: long forms lose users before the first recommendation.',
        'Never showing new items, so they never get clicks, so they are never recommended (a feedback loop).',
        'Judging the model on all users only: cold-start users are a small share and their bad experience is hidden in the average.'
      ],
      uses: [
        'E-commerce home pages for logged-out or first-time shoppers.',
        'New products, new articles and new songs every day in shops, media and music apps.',
        'Launching recommendations in a new country or a new shop with no data.'
      ],
      interview: [
        { q: 'How would you recommend to a user who signed up a minute ago?', a: 'Use what needs no history: their onboarding choices, popular items in their segment and the context (time, device, location). Then switch to collaborative signals quickly as the session produces clicks.' },
        { q: 'How do you get a new item recommended?', a: 'Represent it by its content features so content-based or hybrid models can match it to users who like similar items, and give it a small share of exploration traffic to collect real feedback fast.' },
        { q: 'What does the K in w = n ÷ (n + K) control?', a: 'How fast trust moves to collaborative signals. With n = K the two parts are equal; a bigger K waits for more evidence before collaborative scores dominate.' }
      ]
    },

    'rs-diversity': {
      facts: [
        ['Intra-list diversity', 'Mean pairwise distance (1 − similarity) between items in one list'],
        ['MMR', 'Greedy: pick argmax λ·rel(i) − (1 − λ)·max sim(i, picked). λ = 1 is relevance only'],
        ['Coverage', 'Share of the catalogue (or of categories) that recommendations reach across all users'],
        ['Novelty', 'How unexpected items are, e.g. mean −log₂(popularity). Rare items carry more bits'],
        ['Other re-rankers', 'Category quotas, determinantal point processes (DPP), calibrated lists matching the user’s mix of interests']
      ],
      pitfalls: [
        'Diversifying with a similarity that does not match how users see items (two "different" categories that look the same on screen).',
        'Tuning λ offline only: a more diverse list can lower NDCG and still raise clicks and return visits.',
        'Adding diversity at the end of a funnel whose candidates are already all alike: retrieval must bring variety in.'
      ],
      uses: [
        'Home-page rows and carousels that should not repeat one theme.',
        'Search results with many near-identical products or articles.',
        'Fighting popularity bias so that more of the catalogue gets seen.'
      ],
      interview: [
        { q: 'Why can a list of the most relevant items be a bad list?', a: 'Relevance is scored per item, so similar items get similar scores and fill the list together. If the user is not in the mood for that one theme, every slot misses; a mixed list hedges.' },
        { q: 'Explain MMR in one sentence.', a: 'Build the list greedily, each time picking the item with the best mix of high relevance and low similarity to the items already chosen, with λ setting the mix.' },
        { q: 'How would you choose λ?', a: 'Use offline metrics (NDCG, ILD, coverage) to find a sensible range, then run an online test on a few values and choose by user outcomes such as clicks, purchases and return visits.' }
      ]
    }
  });
})();
