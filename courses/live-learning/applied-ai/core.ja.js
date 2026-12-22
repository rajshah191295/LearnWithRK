/* Applied AI track — Foundations lessons: framing a use case, recommendations, fraud detection.
 * Every lesson follows one fictional business from data to a decision to measurable value.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below (with checks that throw if they drift),
 * and every step sets its end state explicitly so fast-forward lands on the same picture as playback.
 * CSS: core.css (every class and element id prefixed ap1-). */
(function () {
  'use strict';
  var AND_J = ' と ';   /* list joiner; translated via force.json */
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var commas = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var usd = function (n) { return (n < 0 ? '−$' : '$') + commas(Math.abs(n)); };
  var pc = function (v) { return Math.round(v * 100) + '%'; };
  /* a labelled bar row: label · bar · value */
  var barRow = function (id, x, y, w, label, tn) {
    return I(id, x, y, '<span class="ap1-bl">' + label + '</span><span class="ap1-bar"><i id="' + id + 'b"></i></span>' +
      '<b class="ap1-bv" id="' + id + 'v">–</b>', { w: w, h: 28, cls: 'ap1-prow ' + tn + ' hidden' });
  };
  var bar = function (a, id, frac, text) { a.css(id + 'b', 'width', pct(frac)); a.set(id + 'v', text); };

  var S = [];

  /* ======================= 1. Framing an AI use case ======================= */
  /* CornerMart, a fictional grocery chain, loses sales when shelves run empty. */
  var UC = [
    { h: 'ビジネス課題', t: '棚が空になり、買い物客が何も買わずに帰ってしまう', tn: 'red' },
    { h: '改善する意思決定', t: '各店舗が毎週、商品ごとに何個発注するか', tn: 'blue' },
    { h: '必要な予測', t: '各店舗・各商品の来週の需要', tn: 'purple' },
    { h: '利用できるデータ', t: '2 年分の日次売上、販促、祝日', tn: 'gray' },
    { h: '成功指標', t: 'モデルの精度ではなく、欠品率と販売機会損失額（$）', tn: 'green' },
    { h: 'まずシンプルなベースライン', t: '直近 4 週間の平均を発注する', tn: 'amber' }
  ];
  var UV = { stores: 40, lostWeek: 1500, weeks: 52, margin: 25, baseRec: 10, modelRec: 30, cost: 90000 };
  UV.lost = UV.stores * UV.lostWeek * UV.weeks;
  UV.stake = UV.lost * UV.margin / 100;
  UV.base = UV.stake * UV.baseRec / 100;
  UV.model = UV.stake * UV.modelRec / 100;
  UV.net = UV.model - UV.base - UV.cost;
  UV.scale = 250000;
  if (UV.lost !== 3120000 || UV.stake !== 780000 || UV.base !== 78000 || UV.model !== 234000 || UV.net !== 66000) throw new Error('use-case-framing: data');
  var ucCells = ids('ap1-uc', UC.length);
  var UC_X = function (k) { return 30 + (k % 3) * 252; }, UC_Y = function (k) { return 36 + Math.floor(k / 3) * 96; };
  /* the first n canvas cells are filled in; the newest one glows */
  var ucFill = function (a, n) {
    UC.forEach(function (c, k) {
      var id = 'ap1-uc' + k;
      if (k < n) { tone(a, id, c.tn); a.rm(id, 'ap1-empty'); a.text('ap1-ucb' + k, c.t); }
      else { tone(a, id, 'gray'); a.add(id, 'ap1-empty'); a.text('ap1-ucb' + k, '?'); }
    });
    a.rm(ucCells, 'glow');
    if (n > 0) { a.add('ap1-uc' + (n - 1), 'glow'); a.flash('ap1-ucb' + (n - 1), 'changed'); }
  };

  S.push({
    level: 'core', id: 'use-case-framing', title: 'AI ユースケースのフレーミング', pillar: '戦略', file: 'use_case.py',
    tag: 'モデルを作る前に、<b>課題</b>、<b>意思決定</b>、<b>予測</b>、<b>データ</b>、<b>指標</b>、<b>ベースライン</b>を書き出します。',
    code: [
      '# CornerMart: framing an AI use case',
      'canvas = {',
      '    "problem":    "shelves run empty -> lost sales",',
      '    "decision":   "units to order per store, per week",',
      '    "prediction": "next week\'s demand per product",',
      '    "data":       "2 years of daily sales, promos, holidays",',
      '    "metric":     "stock-out rate and lost sales ($)",',
      '    "baseline":   "order = average of last 4 weeks",',
      '}',
      '',
      'def baseline_order(last_4_weeks):',
      '    return sum(last_4_weeks) / 4',
      '',
      '# rough value estimate (fixed, illustrative numbers)',
      'stores, lost_per_week, margin = 40, 1500, 0.25',
      'lost_sales = stores * lost_per_week * 52   # 3,120,000',
      'at_stake = lost_sales * margin             # 780,000',
      'gain_base = at_stake * 0.10                # 78,000',
      'gain_model = at_stake * 0.30               # 234,000',
      'run_cost = 90000                           # per year',
      'net = gain_model - gain_base - run_cost    # 66,000',
      'print("pilot" if net > 0 else "keep baseline")'
    ].join('\n'),
    html: svg() +
      I('ap1-uct', 30, 8, 'AI ユースケースキャンバス · <b>CornerMart</b> 食料品店', { cls: 'label hidden' }) +
      UC.map(function (c, k) {
        return I('ap1-uc' + k, UC_X(k), UC_Y(k), '<div class="ap1-ch"><b>' + (k + 1) + '</b><span>' + c.h + '</span></div>' +
          '<div class="ap1-cb" id="ap1-ucb' + k + '">?</div>', { w: 236, h: 86, cls: 'ap1-cell ap1-empty gray hidden' });
      }).join('') +
      I('ap1-uv', 30, 236, '<div class="hd">懸かっている価値 · 年間</div>' +
        '<div class="field"><i>損失： ' + UV.stores + ' × ' + usd(UV.lostWeek) + ' × ' + UV.weeks + ' 週</i><b>' + usd(UV.lost) + '</b></div>' +
        '<div class="field"><i>懸かっている利益（' + UV.margin + '% 利益率）</i><b>' + usd(UV.stake) + '</b></div>' +
        '<div class="field"><i>ベースラインに対する純利益</i><b id="ap1-uvn">–</b></div>', { w: 360, cls: 'card blue hidden' }) +
      I('ap1-ubl', 410, 238, '取り戻せる割合 · <b>' + usd(UV.stake) + '</b> のうち', { cls: 'label hidden' }) +
      barRow('ap1-ub0', 410, 264, 360, 'ベースライン · ' + UV.baseRec + '%', 'amber') +
      barRow('ap1-ub1', 410, 300, 360, 'ML 予測 · ' + UV.modelRec + '%', 'green') +
      barRow('ap1-ub2', 410, 336, 360, 'モデルの運用コスト', 'red') +
      moral('ap1-ucm', 398, 'まず意思決定とその価値を定め、それからモデルを作る'),
    steps: [
      { line: [0, 1, 2], say: 'モデルではなく<b>ビジネス課題</b>から始めます。CornerMart では棚が空になり、買い物客が何も買わずに帰ってしまいます。', run: function (a) {
        a.show('ap1-uct'); a.show(ucCells);
        ucFill(a, 1);
      }, wait: 2600 },
      { line: 3, say: 'AI で改善する<b>意思決定</b>を明確にします。ここでは、各店舗が毎週何個発注するかです。', run: function (a) {
        ucFill(a, 2);
      }, wait: 2400 },
      { line: 4, say: 'この意思決定に使う<b>予測</b>：各店舗・各商品の来週の需要。', run: function (a) {
        ucFill(a, 3);
      }, wait: 2400 },
      { line: 5, say: '<b>データ</b>が存在するか確認します：2 年分の日次売上、販促、祝日。', run: function (a) {
        ucFill(a, 4);
      }, wait: 2400 },
      { line: 6, say: 'ビジネスが重視する<b>成功指標</b>を合意します：モデルの精度ではなく、欠品と販売機会損失額（ドル）。', run: function (a) {
        ucFill(a, 5);
      }, wait: 2600 },
      { line: [7, 10, 11], say: 'まず<b>シンプルなベースライン</b>を作ります：直近 4 週間の平均を発注する。どんなモデルもこれに勝たなければなりません。', run: function (a) {
        ucFill(a, 6);
      }, wait: 2600 },
      { line: [13, 14, 15, 16], say: 'おおよその価値： ' + UV.stores + ' 店舗 × ' + usd(UV.lostWeek) + ' × ' + UV.weeks + ' 週 = <b>' + usd(UV.lost) +
        '</b> の販売機会損失。利益率 ' + UV.margin + '% なら、<b>' + usd(UV.stake) + '</b> の利益が懸かっています。', run: function (a) {
        a.rm(ucCells, 'glow');
        a.show('ap1-uv');
        a.text('ap1-uvn', '–');
      }, wait: 3000 },
      { line: [17, 18], say: 'ベースラインで取り戻せるのは ' + UV.baseRec + '%（<b>' + usd(UV.base) + '</b>)。良い予測なら取り戻せるのは ' + UV.modelRec + '%（<b>' +
        usd(UV.model) + '</b>）。', run: function (a) {
        a.show('ap1-ubl ap1-ub0 ap1-ub1');
        a.later(300, function () {
          bar(a, 'ap1-ub0', UV.base / UV.scale, usd(UV.base));
          bar(a, 'ap1-ub1', UV.model / UV.scale, usd(UV.model));
        });
      }, wait: 3000 },
      { line: [19, 20, 21], say: 'モデルの運用費は年間 ' + usd(UV.cost) + ' です。ベースラインに対する純利益： ' + usd(UV.model) + ' − ' + usd(UV.base) +
        ' − ' + usd(UV.cost) + ' = <b>' + usd(UV.net) + '</b>。パイロットを行う価値があります。', run: function (a) {
        a.show('ap1-ub2');
        a.later(300, function () {
          bar(a, 'ap1-ub2', UV.cost / UV.scale, usd(-UV.cost));
          a.set('ap1-uvn', usd(UV.net) + ' → パイロット');
          tone(a, 'ap1-uv', 'green'); a.add('ap1-uv', 'glow');
        });
      }, wait: 3200 },
      { line: [1, 6, 7], say: '明確な意思決定、ビジネス指標、ベースラインがあれば、「AI を使おう」が測定可能なプロジェクトに変わります。', run: function (a) {
        a.rm('ap1-uv', 'glow');
        a.show('ap1-ucm');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Recommendations ======================= */
  /* TrailShop, a fictional outdoor store. Rows = shoppers, columns = products, 1 = bought. */
  var RC_IT = ['tent', 'bag', 'lamp', 'mat', 'bottle'];
  var RC_FULL = ['テント', '寝袋', 'ヘッドランプ', 'ヨガマット', '水筒'];
  var RC_R = [
    [1, 1, 1, 0, 1],
    [1, 1, 0, 0, 0],
    [0, 1, 0, 0, 1],
    [0, 0, 0, 1, 1],
    [0, 1, 1, 0, 0]
  ];
  var RC_YOU = [0, 0, 1, 0, 1];                  /* headlamp + water bottle */
  var RC_K = 2;
  var RC_NI = RC_IT.length, RC_NU = RC_R.length;
  var rcCol = function (j) { return RC_R.map(function (r) { return r[j]; }); };
  var RC_POP = range(RC_NI).map(function (j) { return rcCol(j).reduce(function (s, v) { return s + v; }, 0); });
  var RC_CO = function (i, j) { return RC_R.reduce(function (s, r) { return s + r[i] * r[j]; }, 0); };
  var RC_S = range(RC_NI).map(function (i) {
    return range(RC_NI).map(function (j) { return i === j ? 0 : RC_CO(i, j) / Math.sqrt(RC_POP[i] * RC_POP[j]); });
  });
  var RC_SEEN = range(RC_NI).filter(function (j) { return RC_YOU[j]; });           /* 2, 4 */
  var RC_CAND = range(RC_NI).filter(function (j) { return !RC_YOU[j]; });          /* 0, 1, 3 */
  /* scores add the similarities as shown on stage (2 decimals), so the sums on screen add up */
  var r2 = function (v) { return Math.round(v * 100) / 100; };
  var RC_SC = range(RC_NI).map(function (j) { return r2(RC_SEEN.reduce(function (s, i) { return s + r2(RC_S[j][i]); }, 0)); });
  var RC_ORD = RC_CAND.slice().sort(function (x, y) { return RC_SC[y] - RC_SC[x]; });
  var RC_TOP = RC_ORD.slice(0, RC_K);
  var RC_POPORD = range(RC_NI).sort(function (x, y) { return RC_POP[y] - RC_POP[x]; });
  var RC_PTOP = RC_POPORD.slice(0, RC_K);
  var RC_PAIR = [2, 1];                          /* lamp ↔ bag, the "also bought" example */
  var RC_BOTH = range(RC_NU).filter(function (u) { return RC_R[u][RC_PAIR[0]] && RC_R[u][RC_PAIR[1]]; });
  var f2 = function (v) { return v.toFixed(2); };
  if (RC_SEEN.join() !== '2,4' || RC_CAND.join() !== '0,1,3' || f2(RC_SC[0]) !== '0.91' || f2(RC_SC[1]) !== '1.29' || f2(RC_SC[3]) !== '0.58' ||
    RC_TOP.join() !== '1,0' || RC_POP.join() !== '2,4,2,1,3' || RC_PTOP.join() !== '1,4' || RC_BOTH.join() !== '0,4' ||
    f2(RC_S[2][1]) !== '0.71') throw new Error('recommendations: data');

  var RC_CX = function (j) { return 88 + j * 54; };
  var RC_RY = function (u) { return 62 + u * 36; };
  var RC_YY = 252, RC_NY = 292, RC_PY = 340;
  var rcCell = function (id, j, y, v, tn) {
    return I(id, RC_CX(j), y, String(v), { w: 48, h: 30, cls: 'ap1-mc ' + (v ? 'ap1-on ' : '') + tn + ' hidden' });
  };
  var rcAll = [];
  range(RC_NU).forEach(function (u) { range(RC_NI).forEach(function (j) { rcAll.push('ap1-rm' + u + '-' + j); }); });
  var rcColIds = function (j) { return range(RC_NU).map(function (u) { return 'ap1-rm' + u + '-' + j; }); };
  var rcYou = ids('ap1-ry', RC_NI), rcNew = ids('ap1-rn', RC_NI), rcPop = ids('ap1-rp', RC_NI);
  var rcRows = ids('ap1-rl', RC_NU);
  var rcTab = function (j) { return 'ap1-rt' + j; };
  var rcClear = function (a) { a.rm(rcAll.concat(rcRows), 'glow ap1-hot'); };

  S.push({
    level: 'core', id: 'recommendations', title: 'レコメンデーション', pillar: 'パーソナライゼーション', file: 'recommend.py',
    tag: '「X を買った人は Y も買っています」：<b>誰が買ったか</b>で商品同士を比較し、買い物客がまだ見ていない商品をスコア化して、<b>上位 N 件</b>を表示します。',
    code: [
      'import numpy as np',
      '',
      'items = ["tent", "bag", "lamp", "mat", "bottle"]',
      'R = np.array([             # rows = shoppers, 1 = bought',
      '    [1, 1, 1, 0, 1],       # U1',
      '    [1, 1, 0, 0, 0],       # U2',
      '    [0, 1, 0, 0, 1],       # U3',
      '    [0, 0, 0, 1, 1],       # U4',
      '    [0, 1, 1, 0, 0],       # U5',
      '])',
      '',
      '# item-item cosine: "bought X also bought Y"',
      'n = np.sqrt(R.sum(axis=0))         # sqrt(buyers per item)',
      'S = (R.T @ R) / np.outer(n, n)     # S[lamp, bag] = 0.71',
      'np.fill_diagonal(S, 0)',
      '',
      'def recommend(user, k=2):',
      '    if user.sum() == 0:            # cold start',
      '        return np.argsort(-R.sum(axis=0))[:k]',
      '    scores = S @ user              # add up similarities',
      '    scores[user == 1] = -1         # hide what they own',
      '    return np.argsort(-scores)[:k]',
      '',
      'you = np.array([0, 0, 1, 0, 1])    # lamp + bottle',
      'print(recommend(you))              # bag, tent',
      'print(recommend(np.zeros(5)))      # bag, bottle'
    ].join('\n'),
    html: svg() +
      I('ap1-rlt', 30, 6, '<b>TrailShop</b> の購入履歴 · 1 = 購入', { cls: 'label hidden' }) +
      RC_IT.map(function (t, j) { return I('ap1-rh' + j, RC_CX(j), 34, t, { w: 48, cls: 'ap1-mh hidden' }); }).join('') +
      range(RC_NU).map(function (u) {
        return I('ap1-rl' + u, 30, RC_RY(u), 'U' + (u + 1), { w: 50, h: 30, cls: 'ap1-ml blue hidden' }) +
          range(RC_NI).map(function (j) { return rcCell('ap1-rm' + u + '-' + j, j, RC_RY(u), RC_R[u][j], 'blue'); }).join('');
      }).join('') +
      I('ap1-ryl', 30, RC_YY, 'you', { w: 50, h: 30, cls: 'ap1-ml amber hidden' }) +
      range(RC_NI).map(function (j) { return rcCell('ap1-ry' + j, j, RC_YY, RC_YOU[j], 'amber'); }).join('') +
      I('ap1-rnl', 30, RC_NY, 'new', { w: 50, h: 30, cls: 'ap1-ml purple hidden' }) +
      range(RC_NI).map(function (j) { return rcCell('ap1-rn' + j, j, RC_NY, 0, 'purple'); }).join('') +
      I('ap1-rpl', 30, RC_PY, 'buyers', { w: 50, h: 30, cls: 'ap1-ml green hidden' }) +
      range(RC_NI).map(function (j) { return I('ap1-rp' + j, RC_CX(j), RC_PY, String(RC_POP[j]), { w: 48, h: 30, cls: 'ap1-mc ap1-pop green hidden' }); }).join('') +
      I('ap1-rf', 390, 30, '<div class="hd">「ランプを買った人は寝袋も買った」</div>' +
        '<div class="field"><i>両方購入 (U' + RC_BOTH.map(function (u) { return u + 1; }).join(', U') + ')</i><b>' + RC_CO(2, 1) + '</b></div>' +
        '<div class="field"><i>コサイン = ' + RC_CO(2, 1) + ' / (√' + RC_POP[2] + ' × √' + RC_POP[1] + ')</i><b id="ap1-rfv">–</b></div>', { w: 380, cls: 'card blue hidden' }) +
      I('ap1-rc', 390, 30, '<div class="hd">新しい買い物客 → コールドスタート</div>' +
        '<div class="field"><i>履歴がないため S @ user は</i><b>すべて 0</b></div>' +
        '<div class="field"><i>売れ筋商品にフォールバック</i><b id="ap1-rcv">–</b></div>', { w: 380, cls: 'card purple hidden' }) +
      I('ap1-rtb', 390, 146, '<div class="ap1-tr ap1-th"><span>未購入</span><span>≈ ランプ</span><span>≈ 水筒</span><span>スコア</span></div>' +
        RC_CAND.map(function (j) {
          return '<div class="ap1-tr" id="' + rcTab(j) + '"><span>' + RC_FULL[j] + '</span><span id="' + rcTab(j) + 'a">–</span><span id="' + rcTab(j) + 'b">–</span>' +
            '<b id="' + rcTab(j) + 's">–</b></div>';
        }).join(''), { w: 380, cls: 'card amber ap1-tab hidden' }) +
      I('ap1-rtop', 390, 300, '<div class="hd">上位 ' + RC_K + ' · あなたへのおすすめ</div><div class="ap1-top">' + RC_TOP.map(function (j, r) {
        return '<span class="chip green"><b>' + (r + 1) + '.</b> ' + RC_FULL[j] + ' <i>' + f2(RC_SC[j]) + '</i></span>';
      }).join('') + '</div>', { w: 380, cls: 'card green hidden' }) +
      moral('ap1-rmo', 398, '似た購入者 → 似た商品 → 短くパーソナルなリスト'),
    steps: [
      { line: [2, 3, 4, 5, 6, 7, 8, 9], say: 'TrailShop は誰が何を買ったかを記録しています。各<b>行</b>が買い物客、各<b>列</b>が商品で、1 は購入済みを表します。', run: function (a) {
        a.show('ap1-rlt'); a.show(ids('ap1-rh', RC_NI)); a.show(rcRows); a.show(rcAll);
      }, wait: 2600 },
      { line: [11, 13], say: '「ランプを買った人は寝袋も買っています」：2 つの<b>列</b>を比較します。買い物客 U1 と U5 が両方を買っています。', run: function (a) {
        rcClear(a);
        a.add(rcColIds(RC_PAIR[0]).concat(rcColIds(RC_PAIR[1])), 'ap1-hot');
        RC_BOTH.forEach(function (u) { a.add(['ap1-rl' + u, 'ap1-rm' + u + '-' + RC_PAIR[0], 'ap1-rm' + u + '-' + RC_PAIR[1]], 'glow'); });
        a.show('ap1-rf'); a.text('ap1-rfv', '–');
      }, wait: 2800 },
      { line: [12, 13, 14], say: '各商品の人気度で割ります： ' + RC_CO(2, 1) + ' / (√' + RC_POP[2] + ' × √' + RC_POP[1] + ') = <b>' + f2(RC_S[2][1]) +
        '</b>。この<b>コサイン類似度</b>を、すべての商品ペアについて計算します。', run: function (a) {
        a.show('ap1-rf');
        a.later(300, function () { a.set('ap1-rfv', f2(RC_S[2][1])); });
      }, wait: 2800 },
      { line: [23], say: '次は<b>あなた</b>です：あなたはヘッドランプと水筒を買いました。残り 3 つの商品のうち、どれを表示すべきでしょうか？', run: function (a) {
        rcClear(a);
        a.show('ap1-ryl'); a.show(rcYou);
        a.add(RC_SEEN.map(function (j) { return 'ap1-ry' + j; }), 'glow');
      }, wait: 2600 },
      { line: [19], say: 'まだ買っていない各商品について、<b>ランプ</b>との類似度と<b>水筒</b>との類似度を調べます。', run: function (a) {
        a.rm(rcYou, 'glow');
        a.show('ap1-rtb');
        a.later(300, function () {
          RC_CAND.forEach(function (j) { a.set(rcTab(j) + 'a', f2(RC_S[j][2])); a.set(rcTab(j) + 'b', f2(RC_S[j][4])); });
        });
      }, wait: 2800 },
      { line: [19, 20], say: '合計します：寝袋 <b>' + f2(RC_SC[1]) + '</b>、テント <b>' + f2(RC_SC[0]) + '</b>、ヨガマット <b>' + f2(RC_SC[3]) +
        '</b>。すでに持っている商品は非表示にします。', run: function (a) {
        a.show('ap1-rtb');
        RC_CAND.forEach(function (j) { a.text(rcTab(j) + 'a', f2(RC_S[j][2])); a.text(rcTab(j) + 'b', f2(RC_S[j][4])); });
        a.later(300, function () { RC_CAND.forEach(function (j) { a.set(rcTab(j) + 's', f2(RC_SC[j])); }); });
      }, wait: 2800 },
      { line: [21, 24], say: '並べ替えて<b>上位 ' + RC_K + '</b>: ' + RC_TOP.map(function (j) { return RC_FULL[j]; }).join(AND_J) +
        '。ランプと水筒を持っているキャンパーは、次にこれらを買う傾向があります。', run: function (a) {
        RC_CAND.forEach(function (j) {
          var id = rcTab(j);
          a.rm(id, 'ap1-win ap1-lose');
          a.add(id, RC_TOP.indexOf(j) !== -1 ? 'ap1-win' : 'ap1-lose');
        });
        a.later(300, function () { a.show('ap1-rtop'); });
      }, wait: 3000 },
      { line: [16, 17], say: '<b>新しい買い物客</b>には履歴がありません。すべての類似度に 0 が掛けられるため、スコアはすべて 0 になります：これが<b>コールドスタート</b>問題です。', run: function (a) {
        a.hide('ap1-rf');
        a.show('ap1-rnl'); a.show(rcNew);
        a.show('ap1-rc'); a.text('ap1-rcv', '–');
      }, wait: 3000 },
      { line: [17, 18, 25], say: '<b>人気</b>のあるものにフォールバックします：商品ごとの購入者数を数えます。売れ筋： ' + RC_PTOP.map(function (j) {
        return RC_FULL[j] + '（' + RC_POP[j] + '）';
      }).join(AND_J) + '。', run: function (a) {
        a.show('ap1-rpl'); a.show(rcPop);
        a.rm(rcPop, 'glow');
        a.later(300, function () {
          a.add(RC_PTOP.map(function (j) { return 'ap1-rp' + j; }), 'glow');
          a.set('ap1-rcv', RC_PTOP.map(function (j) { return RC_IT[j]; }).join(', '));
        });
      }, wait: 3000 },
      { line: [19, 21], say: '似た買い物客が買ったものから学び、新規客には妥当なフォールバックを用意しましょう。', run: function (a) {
        a.show('ap1-rmo');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Fraud detection ======================= */
  /* PayFlow, a fictional card processor. Each payment: model score, amount ($), true label. */
  var FR_P = [
    [0.03, 18], [0.05, 42], [0.07, 9], [0.09, 64], [0.11, 23], [0.13, 75], [0.15, 31], [0.17, 12],
    [0.19, 88], [0.21, 40], [0.23, 26], [0.25, 54], [0.27, 15], [0.33, 70], [0.36, 95], [0.38, 150, 1],
    [0.42, 38], [0.45, 61], [0.55, 120], [0.60, 45], [0.66, 900], [0.72, 460, 1], [0.81, 210], [0.95, 820, 1]
  ].map(function (p) { return { s: p[0], amt: p[1], f: !!p[2] }; });
  var FR_N = FR_P.length;
  var FR_ALARM = 60;                             /* $ per false alarm: review time + annoyed customer */
  var FR_TS = [0.9, 0.5, 0.3];
  var FR_BEST = 1;                               /* index into FR_TS */
  var FR_QCAP = 4;                               /* analysts can check 4 per hour */
  var FR_FRAUD = range(FR_N).filter(function (i) { return FR_P[i].f; });
  var FR_FTOT = FR_FRAUD.reduce(function (s, i) { return s + FR_P[i].amt; }, 0);
  var FR_ACC0 = (FR_N - FR_FRAUD.length) / FR_N;  /* "never fraud" accuracy */
  var frEval = function (t) {
    var fl = range(FR_N).filter(function (i) { return FR_P[i].s >= t; });
    var hits = fl.filter(function (i) { return FR_P[i].f; });
    var saved = hits.reduce(function (s, i) { return s + FR_P[i].amt; }, 0);
    var alarms = fl.length - hits.length;
    return { t: t, fl: fl, hits: hits.length, alarms: alarms, saved: saved, missed: FR_FTOT - saved,
      cost: alarms * FR_ALARM, net: saved - alarms * FR_ALARM,
      prec: fl.length ? hits.length / fl.length : 0, rec: hits.length / FR_FRAUD.length };
  };
  var FR_E = FR_TS.map(frEval);
  var FR_Q = FR_E[FR_BEST].fl.slice().sort(function (x, y) { return FR_P[y].s * FR_P[y].amt - FR_P[x].s * FR_P[x].amt; });
  var FR_NETMAX = Math.max.apply(null, FR_E.map(function (e) { return e.net; }));
  if (FR_FRAUD.length !== 3 || FR_FTOT !== 1430 || FR_ACC0 !== 0.875 ||
    FR_E.map(function (e) { return e.net; }).join() !== '820,1040,950' || FR_E[FR_BEST].net !== FR_NETMAX ||
    FR_E.map(function (e) { return e.fl.length; }).join() !== '1,6,11' || pc(FR_E[1].prec) !== '33%' || pc(FR_E[1].rec) !== '67%' ||
    FR_Q.join() !== '23,20,21,22,18,19') throw new Error('fraud-detection: data');

  /* axis geometry: score 0 → x 50, score 1 → x 750 */
  var FR_X = function (s) { return Math.round(50 + s * 700); };
  var FR_DOT = 20;
  var frDots = ids('ap1-fd', FR_N);
  var frLane = function (i) { return i % 4; };
  var frDotY = function (i) { return 52 + frLane(i) * 27; };
  /* show threshold k: line position, flagged rings, metrics card */
  var frThresh = function (a, k) {
    var e = FR_E[k];
    a.show('ap1-ft ap1-fm');
    a.move('ap1-ft', FR_X(e.t) - 1, 40);
    a.text('ap1-ftl', 't = ' + e.t.toFixed(2));
    a.rm('ap1-ft', 'ap1-left'); if (e.t > 0.8) a.add('ap1-ft', 'ap1-left');   /* keep the label clear of the player badge */
    a.rm(frDots, 'ap1-flag');
    a.add(e.fl.map(function (i) { return 'ap1-fd' + i; }), 'ap1-flag');
    a.set('ap1-fmh', 'しきい値 ' + e.t.toFixed(2));
    a.set('ap1-fm0', e.fl.length + ' = ' + e.hits + ' 件の不正 + ' + e.alarms + ' 件の誤検知');
    a.set('ap1-fm1', usd(e.saved) + ' / ' + usd(e.missed));
    a.set('ap1-fm2', e.alarms + ' × ' + usd(FR_ALARM) + ' = ' + usd(e.cost));
    a.set('ap1-fm3', pc(e.prec) + ' · ' + pc(e.rec));
    a.show('ap1-fnl ap1-fn' + k);
    bar(a, 'ap1-fn' + k, e.net / 1200, usd(e.saved) + ' − ' + usd(e.cost) + ' = ' + usd(e.net));
  };
  var FR_SAY = function (k, extra) {
    var e = FR_E[k];
    return 'しきい値 <b>' + e.t.toFixed(2) + '</b>：不正 3 件中 ' + e.hits + ' 件を検知（<b>' + usd(e.saved) + '</b>）、誤検知 <b>' + e.alarms +
      '</b> 件（false alarm' + (e.alarms === 1 ? '' : 's') + '）。' + extra;
  };

  S.push({
    level: 'core', id: 'fraud-detection', title: '不正検知', pillar: 'リスク', file: 'fraud.py',
    tag: 'モデルがすべての決済をスコア化し、<b>しきい値</b>でどれを止めるかを決めます。検知できた金額と<b>誤検知</b>のコストを比べて選びます。',
    code: [
      '# PayFlow: score -> threshold -> review queue',
      'payments = load_payments()     # 24 x (score, amount, is_fraud)',
      'ALARM_COST = 60                # review time + annoyed customer',
      '',
      'frauds = [p for p in payments if p.is_fraud]',
      'print(len(frauds), len(payments))    # 3 of 24: fraud is rare',
      '# "never fraud" is 87.5% accurate and catches $0',
      '',
      'def evaluate(t):',
      '    flagged = [p for p in payments if p.score >= t]',
      '    hits = [p for p in flagged if p.is_fraud]',
      '    alarms = len(flagged) - len(hits)',
      '    precision = len(hits) / len(flagged)',
      '    recall = len(hits) / len(frauds)',
      '    saved = sum(p.amount for p in hits)',
      '    return saved - alarms * ALARM_COST, precision, recall',
      '',
      'for t in (0.9, 0.5, 0.3):',
      '    print(t, evaluate(t))      # net: 820, 1040, 950',
      '',
      't = 0.5                        # best net value',
      'queue = sorted((p for p in payments if p.score >= t),',
      '               key=lambda p: p.score * p.amount, reverse=True)',
      'review, auto_check = queue[:4], queue[4:]   # 4 per hour'
    ].join('\n'),
    html: svg() +
      I('ap1-fl', 30, 8, '<b>PayFlow</b> · カード決済 24 件', { cls: 'label hidden' }) +
      I('ap1-fax', 30, 36, '<span class="ap1-tk" style="left:' + (FR_X(0) - 30) + 'px">0</span><span class="ap1-tk" style="left:' + (FR_X(0.5) - 30) +
        'px">0.5</span><span class="ap1-tk" style="left:' + (FR_X(1) - 30) + 'px">1</span><span class="ap1-axl">モデルによる不正スコア →</span>',
        { w: 740, h: 148, cls: 'region ap1-axis hidden' }) +
      FR_P.map(function (p, i) {
        return I('ap1-fd' + i, FR_X(p.s) - FR_DOT / 2, frDotY(i), '', { w: FR_DOT, h: FR_DOT, cls: 'ap1-dot gray hidden' });
      }).join('') +
      I('ap1-ft', FR_X(0.9) - 1, 40, '<span class="ap1-tl" id="ap1-ftl">t</span>', { w: 3, h: 118, cls: 'ap1-thr amber hidden' }) +
      I('ap1-fk', 30, 196, '<div class="hd">正解率の罠</div>' +
        '<div class="field"><i>このサンプル中の不正</i><b>' + FR_FRAUD.length + ' / ' + FR_N + '</b></div>' +
        '<div class="field"><i>「不正なし」としか言わないモデル</i><b>' + (FR_ACC0 * 100).toFixed(1) + '% の正解率</b></div>' +
        '<div class="field"><i>防げる不正</i><b>$0 / ' + usd(FR_FTOT) + '</b></div>', { w: 360, cls: 'card red hidden' }) +
      I('ap1-fm', 30, 196, '<div class="hd" id="ap1-fmh">しきい値</div>' +
        '<div class="field"><i>フラグ付き</i><b id="ap1-fm0">–</b></div>' +
        '<div class="field"><i>阻止 / 見逃した不正額</i><b id="ap1-fm1">–</b></div>' +
        '<div class="field"><i>誤検知のコスト</i><b id="ap1-fm2">–</b></div>' +
        '<div class="field"><i>適合率 · 再現率</i><b id="ap1-fm3">–</b></div>', { w: 360, cls: 'card blue hidden' }) +
      I('ap1-fq', 30, 192, '<div class="hd">レビューキュー · スコア × 金額順</div>' +
        FR_Q.map(function (i, r) {
          var p = FR_P[i];
          return '<div class="ap1-qr ' + (p.f ? 'red' : 'gray') + '" id="ap1-fq' + r + '"><b>' + (r + 1) + '</b><span>' + usd(p.amt) + ' × ' + p.s.toFixed(2) +
            '</span><span>= ' + usd(p.s * p.amt) + '</span><i class="ap1-qa" id="ap1-fqa' + r + '">–</i></div>';
        }).join(''), { w: 360, cls: 'card purple hidden' }) +
      I('ap1-fnl', 410, 198, '純価値 = 阻止した不正額 − 誤検知のコスト', { cls: 'label hidden' }) +
      FR_TS.map(function (t, k) { return barRow('ap1-fn' + k, 410, 224 + k * 38, 360, 't ' + t.toFixed(1), 'green'); }).join('') +
      I('ap1-fx', 410, 200, '実際の不正率は <b>1,000 件に 1 件</b>未満であることも多く、正解率では完全に見えなくなります。', { w: 360, cls: 'ap1-note red hidden' }) +
      moral('ap1-fmo', 398, 'しきい値は金額で選び、最もリスクの高いものを人が確認する'),
    steps: [
      { line: [1], say: 'PayFlow のモデルは、すべてのカード決済に 0〜1 の<b>不正スコア</b>を付けます。ここでは 24 件の決済をスコアの位置に並べています。', run: function (a) {
        a.show('ap1-fl ap1-fax');
        a.show(frDots);
      }, wait: 2600 },
      { line: [4, 5], say: '後から正解がわかります。不正だったのは <b>' + FR_FRAUD.length + ' / ' + FR_N + '</b> 件だけでした（赤）。不正は<b>まれ</b>であり、それがモデルの評価方法を変えます。', run: function (a) {
        a.later(200, function () { tone(a, FR_FRAUD.map(function (i) { return 'ap1-fd' + i; }), 'red'); });
      }, wait: 2800 },
      { line: [6], say: '<b>正解率の罠</b>：「不正」と一度も言わないモデルでも正解率は ' + (FR_ACC0 * 100).toFixed(1) + '% ですが、阻止額は $0 です。代わりに、捕捉した不正を測りましょう。', run: function (a) {
        tone(a, FR_FRAUD.map(function (i) { return 'ap1-fd' + i; }), 'red');
        a.show('ap1-fk ap1-fx');
      }, wait: 3000 },
      { line: [8, 9, 10, 11, 14, 15], say: FR_SAY(0, 'フラグはすべて正解です（適合率 ' + pc(FR_E[0].prec) + '）が、ほとんどの不正は通り抜けてしまいます。'), run: function (a) {
        a.hide('ap1-fk ap1-fx');
        frThresh(a, 0);
      }, wait: 3200 },
      { line: [12, 13], say: FR_SAY(1, '適合率は低下して ' + pc(FR_E[1].prec) + '、再現率は上昇して ' + pc(FR_E[1].rec) + '。'), run: function (a) {
        a.hide('ap1-fk ap1-fx');
        frThresh(a, 1);
      }, wait: 3200 },
      { line: [12, 13], say: FR_SAY(2, '不正はすべて捕捉できますが、 ' + FR_E[2].alarms + ' 人の善良な顧客がブロックされます。'), run: function (a) {
        a.hide('ap1-fk ap1-fx');
        frThresh(a, 2);
      }, wait: 3200 },
      { line: [17, 18, 20], say: '金額で比べます。純価値は <b>' + FR_E.map(function (e) { return usd(e.net); }).join(', ') +
        '</b> です。中間のしきい値 <b>' + FR_TS[FR_BEST].toFixed(2) + '</b> が最も多く稼ぎます。', run: function (a) {
        frThresh(a, FR_BEST);
        FR_TS.forEach(function (t, k) { tone(a, 'ap1-fn' + k, k === FR_BEST ? 'green' : 'gray'); });
        a.add('ap1-fn' + FR_BEST, 'glow');
      }, wait: 3200 },
      { line: [21, 22], say: 'フラグが付いた決済は<b>レビューキュー</b>に送られ、スコア × 金額の順に並べられるため、リスクにさらされた金額が最も大きいものから確認されます。', run: function (a) {
        a.rm('ap1-fn' + FR_BEST, 'glow');
        a.hide('ap1-fm');
        a.show('ap1-fq');
        FR_Q.forEach(function (i, r) { a.text('ap1-fqa' + r, '–'); a.rm('ap1-fqa' + r, 'ap1-rev ap1-auto'); });
      }, wait: 3000 },
      { line: [23], say: 'アナリストが 1 時間に確認できるのは <b>' + FR_QCAP + ' 件</b>です。上位 ' + FR_QCAP + ' 件は人がレビューし、残りは顧客に自動でメッセージを送ります。2 件の不正はどちらも上位 ' +
        FR_QCAP + '。', run: function (a) {
        a.show('ap1-fq');
        FR_Q.forEach(function (i, r) {
          a.later(150 * r, function () {
            a.set('ap1-fqa' + r, r < FR_QCAP ? 'review' : 'text');
            a.add('ap1-fqa' + r, r < FR_QCAP ? 'ap1-rev' : 'ap1-auto');
          });
        });
      }, wait: 3200 },
      { line: [15, 20], say: 'スコアは判断ではありません。しきい値とレビューのプロセスによって、初めて節約できる金額に変わります。', run: function (a) {
        a.show('ap1-fmo');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'use-case-framing': {
      facts: [
        ['チェーン', 'ビジネス課題 → 意思決定 → 予測 → データ → 指標 → ベースライン。どこか 1 つでも欠けると、モデルが価値を生む場所がなくなります'],
        ['まず意思決定', '予測が役立つのは、誰か（またはシステム）がそれを受けて行動を変える場合だけです'],
        ['ベースライン', 'シンプルなルール（直近 4 週間の平均、「一番人気」、固定しきい値）が、モデルが超えるべき基準になります'],
        ['価値の見積もり', '<code>value = money at stake × improvement over baseline − running cost</code>。この段階では大まかな数字で構いません']
      ],
      pitfalls: [
        '誰かが責任を持つ意思決定からではなく、技術（「深層学習を使おう」）から始めること。',
        'ビジネス指標ではなくモデルの精度を測り、「より良い」モデルがビジネスに何の変化ももたらさないこと。',
        'シンプルなベースラインではなく「何もしない」場合とモデルを比較し、価値を過大評価すること。',
        '運用コストを忘れること：データパイプライン、監視、再学習、人の作業時間。'
      ],
      uses: [
        '推定価値と工数を比較して、どの AI アイデアに最初に投資するかを決める。',
        'ビジネスチームとデータチームの双方が承認する 1 ページのプロジェクト概要を書く。',
        'コードを書く前に、パイロットの成功基準を決める。'
      ],
      interview: [
        { q: 'マネージャーから店舗に「AI を追加して」と頼まれました。最初に何を聞きますか？', a: 'どの課題が損失を生んでいるか、より良い情報があればどの意思決定を変えるか、現在どのように成功を測っているか、どんなデータをすでに持っているかを聞きます。そのうえで初めて、予測対象とベースラインを選びます。' },
        { q: '機械学習モデルの前にベースラインを作るのはなぜですか？', a: 'すぐに作れて、それだけで十分な場合もあり、公平な基準になるからです。モデルは、ビジネス指標でベースラインを明確に上回る場合にのみ、その追加コストに見合います。' },
        { q: '予測モデルの価値を大まかに見積もるにはどうしますか？', a: '影響する金額（例：販売機会損失 × 利益率）を見積もり、ベースラインとモデルがそれぞれどれだけ取り戻せるかを見積もって、その差から運用コストを引きます。' }
      ]
    },

    'recommendations': {
      facts: [
        ['インタラクション行列', '行はユーザー、列はアイテムで、セルには購入、クリック、評価が入ります。実際の行列は 99% 以上が空です'],
        ['アイテム間類似度', '<code>cos(i, j) = co-buyers / √(buyers_i × buyers_j)</code>。割ることで、売れ筋商品があらゆる商品と一致してしまうのを防ぎます'],
        ['採点', '未購入アイテムに対するユーザーのスコア = そのアイテムと、ユーザーがすでに持っている各アイテムとの類似度の合計'],
        ['コールドスタート', '新規ユーザー（と新規アイテム）には履歴がありません。人気、トレンド、コンテンツベースの提案にフォールバックします']
      ],
      pitfalls: [
        'ユーザーがすでに購入したアイテムや、誰にでも同じ売れ筋商品だけを推薦すること。',
        'オフラインの精度だけで判断すること。A/B テストで実際のクリックと売上を確認します。',
        'フィードバックループ：多く表示されるアイテムほど多く買われ、さらに多く表示される。'
      ],
      uses: [
        'オンラインショップの「この商品を買った人はこんな商品も買っています」パネル。',
        'メディアアプリでの次の動画、曲、記事の提案。',
        '銀行や通信でのクロスセル（次に提案する商品の提示など）。'
      ],
      interview: [
        { q: 'アイテムベースとユーザーベースの協調フィルタリング、どちらがスケールしやすいですか？', a: '通常はアイテムベースです。アイテム数はユーザー数より少なく、アイテム間の類似度はゆっくりとしか変わらず、オフラインで計算してすべてのユーザーに再利用できるからです。' },
        { q: 'まったく新しいユーザーにはどう対応しますか？', a: '人気やトレンドのアイテムを表示する、オンボーディングでいくつか質問する、位置情報やデバイスなどのコンテキストを使う、といった方法をとり、インタラクションがいくつか溜まったら個人向けスコアに切り替えます。' },
        { q: 'レコメンダーが機能しているかをどう測りますか？', a: 'まずオフラインで、取り分けておいた購入データに対する precision@k や recall@k を測り、次にオンラインで、クリック率、コンバージョン率、訪問者あたりの売上を A/B テストで測ります。' }
      ]
    },

    'fraud-detection': {
      facts: [
        ['クラス不均衡', '不正は決済の 0.1% 未満であることが多いため、正解率はほぼ常に高く、ほぼ常に無意味です'],
        ['適合率（Precision）', 'フラグを付けた決済のうち、本当に不正だったものの割合（コスト：善良な顧客を困らせる誤検知）'],
        ['再現率（Recall）', 'すべての不正のうち、捕捉できた割合（コスト：通り抜けた不正）'],
        ['金額で決めるしきい値', '<code>net = fraud $ stopped − false alarms × cost per alarm</code>。純価値が最も高いしきい値を選びます']
      ],
      pitfalls: [
        '不均衡データで、適合率、再現率、捕捉した金額ではなく正解率を報告すること。',
        'しきい値を一度決めたら固定すること：不正のパターンやコストは変わるので、定期的に見直します。',
        'アナリストが処理できる以上の件数をレビューに回し、キューが膨らんで本当の不正が待たされること。',
        '過去に捕捉された不正だけで学習し、新しい種類の不正が見えなくなること。'
      ],
      uses: [
        'カード決済やオンライン決済のリアルタイム審査。',
        '保険金請求やアカウント登録時のチェック。',
        '偽レビュー、プロモーションの悪用、アカウント乗っ取りの検出。'
      ],
      interview: [
        { q: '不正検知で正解率が不適切な指標なのはなぜですか？', a: '決済 1,000 件中 1 件が不正の場合、何もフラグを付けないモデルは正解率 99.9% ですが役に立ちません。重要なことを示すのは、適合率、再現率、捕捉した金額です。' },
        { q: '判断のしきい値はどう選びますか？', a: '見逃した不正（その金額）と誤検知（レビュー時間、顧客の信頼の損失）にそれぞれコストを付け、取り分けたデータで複数のしきい値を評価し、チームのレビュー能力の範囲内で純価値が最も高いものを選びます。' },
        { q: 'レビューキューをスコア × 金額で並べるのはなぜですか？', a: 'リスクにさらされた金額の見積もりになるので、可能性の高い高額の不正を少額のものより先に確認できます。アナリストが限られている中で、1 時間あたりに守れる金額が最大になります。' }
      ]
    }
  });
})();
