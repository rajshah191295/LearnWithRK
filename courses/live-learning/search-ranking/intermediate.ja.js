/* Search & Ranking track: Intermediate lessons (level 'mid'): measuring relevance and tuning with evidence.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one draw(a, k) that paints the full end state of step k, so jumping lands on the same picture.
 * Every class and id starts with tsrk- (shared CSS in core.css, lesson bits in intermediate.css).
 * Uses the helpers in window.TSRK from core.js. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TSRK;
  var S = [];

  /* ======================= 1. Precision, recall and MRR ======================= */
  var PR_T = ['trail running shoes', 'trail map poster', 'waterproof trail shoes', 'lightweight trail runner', 'shoe cleaning kit',
    'trail socks, 3 pack', 'kids trail shoes', 'running shorts', 'hiking poles', 'trail backpack'];
  var PR_J = [1, 0, 1, 1, 0, 0, 1, 0, 0, 0];
  var PR_R = 5; /* relevant products in the whole catalogue: 4 in the top 10, plus one at rank 14 */
  var prAt = function (k) { return K.sum(PR_J.slice(0, k)); };
  var PR_P5 = prAt(5) / 5, PR_P10 = prAt(10) / 10, PR_R5 = prAt(5) / PR_R, PR_R10 = prAt(10) / PR_R;
  var PR_FIRST = [1, 3, 2]; /* rank of the first relevant result for three queries */
  var PR_RR = PR_FIRST.map(function (r) { return 1 / r; });
  var PR_MRR = K.sum(PR_RR) / PR_RR.length;
  K.check(PR_P5 === 0.6 && PR_P10 === 0.4 && PR_R5 === 0.6 && PR_R10 === 0.8 && PR_J.indexOf(1) === 0 && K.f(PR_MRR) === '0.611', 'precision-recall');

  var P = K.builder('tsrk-pr-');
  var prRows = K.range(10).map(function (i) { return 'r' + i; });
  var PR_Y = function (i) { return 34 + i * 29; };
  var prKv = function (k, label) { return '<div class="tsrk-kv"><i>' + label + '</i><b id="' + P.id(k) + '"></b></div>'; };
  var prNotes = [
    ['gray', 'エンジンが返した順の 10 件の結果です。まだ誰も評価していません。'],
    ['blue', '評価者がこのクエリについて各結果に印を付けます: 関連あり (緑) かなし (灰色)。10 件中 4 件が関連ありです。'],
    ['blue', 'Precision@5 = 上位 5 件中の関連あり ÷ 5 = 3 ÷ 5 = <b>0.60</b>'],
    ['blue', 'Recall@5 = 上位 5 件中の関連あり ÷ 関連ありの総数 = 3 ÷ 5 = <b>0.60</b>'],
    ['amber', 'k = 10: 適合率は 0.40 に下がり、再現率は 0.80 に上がります。深く見るほど多く見つかり、雑音も増えます。'],
    ['green', '最初の関連ありの結果は 1 位なので、逆順位 (RR) は 1 ÷ 1 = <b>1.0</b>。'],
    ['blue', 'MRR = 多くのクエリでの RR の平均: (1.0 + 0.333 + 0.5) ÷ 3 = <b>0.611</b>'],
    ['purple', 'k は画面から決めます。スマホでスクロールせずに見えるのが 4 件なら、P@10 より P@4 が重要です。'],
    ['purple', 'k は画面から決めます。スマホでスクロールせずに見えるのが 4 件なら、P@10 より P@4 が重要です。']
  ];
  var prDraw = function (a, k) {
    var keys = ['q'].concat(prRows, ['note']);
    if (k >= 2) keys = keys.concat(['cut', 'm']);
    if (k >= 3 && k <= 5) keys.push('miss');
    if (k >= 6) keys.push('mrr');
    if (k === 8) keys.push('moral');
    P.paint(a, keys);
    var n = prNotes[k];
    P.say(a, 'note', n[0], n[1]);
    var kk = k >= 4 ? 10 : 5;
    PR_J.forEach(function (j, i) {
      var id = P.id('r' + i);
      a.rm(id, 'dim glow');
      K.tone(a, id, k >= 1 ? (j ? 'green' : 'gray') : 'gray');
      a.text(P.id('r' + i + 'v'), k >= 1 ? (j ? '関連あり' : '—') : '');
      if (k >= 2 && i >= kk) a.add(id, 'dim');
      if (k === 5 && i === 0) a.add(id, 'glow');
    });
    a.move(P.id('cut'), 20, PR_Y(kk) - 4);
    a.text(P.id('cutl'), 'カットオフ k = ' + kk);
    a.text(P.id('k1'), k >= 2 ? prAt(kk) + ' ÷ ' + kk + ' = ' + K.f(prAt(kk) / kk, 2) : '');
    a.text(P.id('k2'), k >= 3 ? prAt(kk) + ' ÷ ' + PR_R + ' = ' + K.f(prAt(kk) / PR_R, 2) : '');
    a.text(P.id('k3'), k >= 5 ? '1 ÷ 1 = 1.0' : '');
    a.rm(P.ids(['k1', 'k2', 'k3']), 'on');
    K.tone(a, P.id('m'), k === 4 ? 'amber' : 'blue');
    a.text(P.id('mm'), k >= 6 ? K.f(PR_MRR) : '');
  };
  var prR = K.steps(prDraw);

  S.push({
    level: 'mid', id: 'precision-recall', title: '適合率、再現率と MRR', pillar: '評価', file: 'metrics.py',
    tag: '検索を良くするには測る必要があります。<b>評価済みの結果</b>があれば、上位のどれだけが関連ありか (<b>適合率</b>)、関連ありの集合のどれだけを見つけたか (<b>再現率</b>)、最初の良い結果がどれだけ早く出るか (<b>MRR</b>) を数えられます。',
    code: [
      'judged = [1, 0, 1, 1, 0, 0, 1, 0, 0, 0]  # top 10 for "trail shoes"',
      'R = 5                                   # relevant items in the catalogue',
      '',
      'def precision_at(k):',
      '    return sum(judged[:k]) / k',
      '',
      'def recall_at(k):',
      '    return sum(judged[:k]) / R',
      '',
      'print(precision_at(5), recall_at(5))     # 0.6 0.6',
      'print(precision_at(10), recall_at(10))   # 0.4 0.8',
      '',
      'def reciprocal_rank(j):',
      '    for i, rel in enumerate(j, start=1):',
      '        if rel:',
      '            return 1 / i',
      '    return 0.0',
      '',
      'first_hit = [1, 3, 2]                   # three queries',
      'mrr = sum(1 / r for r in first_hit) / len(first_hit)',
      'print(round(mrr, 3))                    # 0.611'
    ].join('\n'),
    html:
      P.item('q', 20, 6, 'クエリ: <b>trail shoes</b> · 上位 10 件', { cls: 'label' }) +
      PR_T.map(function (t, i) {
        return P.item('r' + i, 20, PR_Y(i), K.cell(28, String(i + 1), 'b') + K.cell(0, t, 'g') + K.cell(74, '', 'r', P.id('r' + i + 'v')), { w: 340, h: 25, cls: 'tsrk-row gray' });
      }).join('') +
      P.item('cut', 20, PR_Y(5) - 4, '<span class="tsrk-pr-cutl" id="' + P.id('cutl') + '"></span>', { w: 340, h: 2, cls: 'tsrk-pr-cut' }) +
      P.item('m', 390, 34, '<div class="hd">このクエリの指標</div>' + prKv('k1', 'Precision@k') + prKv('k2', 'Recall@k') + prKv('k3', '逆順位'), { w: 390, cls: 'tsrk-card blue' }) +
      P.item('miss', 390, 176, '関連ありだが上位 10 件にない: 14 位の <b>winter trail shoes</b>。再現率は数えますが、適合率には見えません。', { w: 390, cls: 'tsrk-card amber' }) +
      P.item('mrr', 390, 176, '<div class="hd">3 つのクエリでの MRR</div>' +
        '<div class="tsrk-kv"><i>trail shoes: 最初の一致は 1 位</i><b>1.000</b></div>' +
        '<div class="tsrk-kv"><i>rain jacket: 最初の一致は 3 位</i><b>0.333</b></div>' +
        '<div class="tsrk-kv"><i>wool socks: 最初の一致は 2 位</i><b>0.500</b></div>' +
        '<div class="tsrk-kv"><i>平均逆順位 (MRR)</i><b id="' + P.id('mm') + '"></b></div>', { w: 390, cls: 'tsrk-card purple' }) +
      P.note('note', 20, 338, 760) +
      P.moral('moral', 398, '結果を評価してから数える: 適合率、再現率、MRR'),
    steps: [
      { line: [0], say: 'クエリ <b>trail shoes</b> は 10 件の商品を返します。これは良い結果ページでしょうか? 感覚では足りません。追跡できる数値が必要です。', run: prR(0), wait: 3200 },
      { line: [0, 1], say: '人がこのクエリについて各結果を<b>評価</b>します: 関連ありかなしか。評価済みの結果を持つクエリの一覧が<b>評価セット</b>で、この後のすべての物差しになります。', run: prR(1), wait: 3800 },
      { line: [3, 4, 9], say: '<b>Precision@k</b>: 上位 k 件のうち、関連ありはいくつか? 上位 5 件に 3 件あるので P@5 = <b>0.60</b>。', run: prR(2), wait: 3400 },
      { line: [1, 6, 7, 9], say: '<b>Recall@k</b>: 関連ありのアイテムのうち、上位 k 件に入ったのはいくつか? カタログには 5 件あり、1 件は 14 位です。R@5 = 3 ÷ 5 = <b>0.60</b>。', run: prR(3), wait: 3800 },
      { line: [10], say: 'カットオフを 10 にすると P@10 = <b>0.40</b>、R@10 = <b>0.80</b>。2 つは逆方向に動くので、報告する k を必ず明示しましょう。', run: prR(4), wait: 3800 },
      { line: [12, 13, 14, 15, 16], say: '<b>逆順位</b>が気にするのは最初の関連ありの結果だけ: 1 ÷ その順位。ここでは 1 位なので RR = <b>1.0</b>。「正解を 1 つ見つける」検索に向いています。', run: prR(5), wait: 3800 },
      { line: [18, 19, 20], say: '多くのクエリで RR を平均すると <b>MRR</b> になります。最初の一致が 1 位、3 位、2 位なら (1 + 0.333 + 0.5) ÷ 3 = <b>0.611</b>。', run: prR(6), wait: 3600 },
      { line: [3, 4], say: 'k は人がページをどう見るかで選びます。4 件しか表示されないスマホでは、9 位の関連ありのアイテムはほとんど見えません。', run: prR(7), wait: 3600 },
      { line: [0], say: 'これらの指標は、結果を関連ありかなしかだけで扱います。次のレッスンでは<b>グレード</b>を加えます。完全な一致は、少し関連があるだけのものより価値があるからです。', run: prR(8), wait: 3400 }
    ]
  });

  /* ======================= 2. Graded relevance and nDCG ======================= */
  var ND_T = ['trail running shoes', 'waterproof trail shoes', 'running shorts', 'trail socks', 'kids trail shoes'];
  var ND_G = [2, 3, 0, 1, 2]; /* grades 0-3 of ranker A's top 5 for "waterproof trail shoes" */
  var ndGain = function (g) { return Math.pow(2, g) - 1; };
  var ndDisc = function (i) { return 1 / Math.log2(i + 2); };
  var ndDcg = function (gs) { return K.sum(gs.map(function (g, i) { return ndGain(g) * ndDisc(i); })); };
  var ND_IDEAL = ND_G.slice().sort(function (x, y) { return y - x; });
  var ND_DCG = ndDcg(ND_G), ND_IDCG = ndDcg(ND_IDEAL), ND_N = ND_DCG / ND_IDCG;
  var ND_B = [3, 2, 1, 2, 0]; /* ranker B on the same judged items */
  var ND_NB = ndDcg(ND_B) / ND_IDCG;
  K.check(K.f(ND_DCG) === '9.008' && K.f(ND_IDCG) === '10.823' && K.f(ND_N) === '0.832' && ND_IDEAL.join() === '3,2,2,1,0' &&
    K.f(ND_NB) === '0.987' && K.f(ndDisc(1)) === '0.631', 'ndcg');

  var N = K.builder('tsrk-nd-');
  var ndRows = K.range(5).map(function (i) { return 'r' + i; });
  var ndTone = ['gray', 'blue', 'purple', 'green'];
  var ndNotes = [
    ['gray', 'グレード: 3 完全 · 2 良い · 1 関連 · 0 関連なし'],
    ['blue', 'ゲイン = 2<sup>grade</sup> − 1。グレード 3 は 7、グレード 1 は 1 だけ。優れた結果ほどずっと大きく効きます。'],
    ['blue', '割引 = 1 ÷ log₂(rank + 1): 1 位は全部、2 位は 0.631、5 位は 0.387 だけ数えます。'],
    ['blue', 'DCG@5 = 3.000 + 4.417 + 0 + 0.431 + 1.161 = <b>9.008</b>'],
    ['amber', 'これらのグレードの理想の順は 3, 2, 2, 1, 0 で、IDCG@5 = <b>10.823</b>。'],
    ['green', 'nDCG@5 = 9.008 ÷ 10.823 = <b>0.832</b>。1.0 なら最良の順という意味です。'],
    ['green', 'ランカー B: グレード 3, 2, 1, 2, 0 → nDCG@5 = <b>0.987</b>。B は完全な一致を先頭に置きます。'],
    ['purple', 'ランカーが優れていると言う前に、数百のクエリで nDCG を平均しましょう。1 つのクエリでは何も証明できません。'],
    ['purple', 'ランカーが優れていると言う前に、数百のクエリで nDCG を平均しましょう。1 つのクエリでは何も証明できません。']
  ];
  var ndDraw = function (a, k) {
    var keys = ['q', 'hd'].concat(ndRows, ['note']);
    if (k >= 3) keys.push('sum');
    if (k === 8) keys.push('moral');
    N.paint(a, keys);
    var n = ndNotes[k];
    N.say(a, 'note', n[0], n[1]);
    var grades = k >= 6 ? ND_B : ND_G;
    K.range(5).forEach(function (i) {
      var g = grades[i];
      a.text(N.id('r' + i + 'g'), String(g));
      a.text(N.id('r' + i + 'n'), k >= 6 ? ND_T[[1, 0, 3, 4, 2][i]] : ND_T[i]);
      a.text(N.id('r' + i + 'a'), k >= 1 ? String(ndGain(g)) : '');
      a.text(N.id('r' + i + 'd'), k >= 2 ? K.f(ndDisc(i)) : '');
      a.text(N.id('r' + i + 'c'), k >= 3 ? K.f(ndGain(g) * ndDisc(i)) : '');
      K.tone(a, N.id('r' + i), ndTone[g]);
    });
    a.text(N.id('s1'), k >= 3 ? K.f(k >= 6 ? ndDcg(ND_B) : ND_DCG) : '');
    a.text(N.id('s2'), k >= 4 ? K.f(ND_IDCG) : '');
    a.text(N.id('s3'), k >= 5 ? K.f(k >= 6 ? ND_NB : ND_N) : '');
    a.text(N.id('rk'), k >= 6 ? 'ランカー B' : 'ランカー A');
    K.tone(a, N.id('sum'), k >= 5 ? 'green' : 'blue');
  };
  var ndR = K.steps(ndDraw);

  S.push({
    level: 'mid', id: 'ndcg', title: '段階的な関連度と nDCG', pillar: '評価', file: 'ndcg.py',
    tag: '<b>nDCG</b> は<b>最良</b>の結果を<b>上位</b>に置くことを評価します。各結果のグレードをゲインに変え、下の順位ほど割り引き、合計を最良の順での値で割ります。',
    code: [
      'import math',
      'grades = [2, 3, 0, 1, 2]   # ranker A, top 5, judged 0-3',
      '',
      'def gain(g):',
      '    return 2 ** g - 1',
      '',
      'def discount(rank):        # rank starts at 1',
      '    return 1 / math.log2(rank + 1)',
      '',
      'def dcg(gs):',
      '    return sum(gain(g) * discount(r) for r, g in enumerate(gs, 1))',
      '',
      'ideal = sorted(grades, reverse=True)     # [3, 2, 2, 1, 0]',
      'ndcg = dcg(grades) / dcg(ideal)',
      'print(round(dcg(grades), 3), round(dcg(ideal), 3))  # 9.008 10.823',
      'print(round(ndcg, 3))                               # 0.832',
      '',
      'ranker_b = [3, 2, 1, 2, 0]',
      'print(round(dcg(ranker_b) / dcg(ideal), 3))         # 0.987'
    ].join('\n'),
    html:
      N.item('q', 20, 6, 'クエリ: <b>waterproof trail shoes</b> · <b id="' + N.id('rk') + '">ランカー A</b>', { cls: 'label' }) +
      N.item('hd', 20, 32, K.cell(36, '順位') + K.cell(0, '結果', 'g') + K.cell(52, 'グレード', 'r') + K.cell(52, 'ゲイン', 'r') + K.cell(76, '割引', 'r') + K.cell(76, 'ゲイン × 割引', 'r'), { w: 560, h: 24, cls: 'tsrk-row tsrk-head' }) +
      K.range(5).map(function (i) {
        return N.item('r' + i, 20, 60 + i * 42, K.cell(36, String(i + 1), 'b') + K.cell(0, '<span id="' + N.id('r' + i + 'n') + '"></span>', 'g') +
          K.cell(52, '', 'r b', N.id('r' + i + 'g')) + K.cell(52, '', 'r m', N.id('r' + i + 'a')) + K.cell(76, '', 'r m', N.id('r' + i + 'd')) + K.cell(76, '', 'r b', N.id('r' + i + 'c')),
        { w: 560, h: 36, cls: 'tsrk-row gray' });
      }).join('') +
      N.item('sum', 600, 60, '<div class="hd">スコア</div>' +
        '<div class="tsrk-kv"><i>DCG@5</i><b id="' + N.id('s1') + '"></b></div>' +
        '<div class="tsrk-kv"><i>IDCG@5</i><b id="' + N.id('s2') + '"></b></div>' +
        '<div class="tsrk-kv"><i>nDCG@5</i><b id="' + N.id('s3') + '"></b></div>', { w: 180, cls: 'tsrk-card blue' }) +
      N.note('note', 20, 290, 760) +
      N.moral('moral', 398, '最良の結果を上位に。多くのクエリで測る'),
    steps: [
      { line: [1], say: '今度は評価者が、はい・いいえではなく 0 から 3 の<b>グレード</b>を付けます。ランカー A の上位 5 件には完全な一致がありますが、2 位です。', run: ndR(0), wait: 3400 },
      { line: [3, 4], say: '各グレードを 2<sup>grade</sup> − 1 の<b>ゲイン</b>に変えます。完全な結果 (7) は、ゆるく関連するもの (1) よりはるかに価値があります。', run: ndR(1), wait: 3400 },
      { line: [6, 7], say: '人は上から読むので、下の順位は 1 ÷ log₂(rank + 1) で<b>割り引き</b>ます。1 位はすべてを保ち、5 位は 0.387 だけです。', run: ndR(2), wait: 3600 },
      { line: [9, 10, 14], say: '全順位のゲイン × 割引を合計します: <b>DCG@5 = 9.008</b>。この数値だけでは読み取りにくく、クエリに左右されます。', run: ndR(3), wait: 3600 },
      { line: [12, 14], say: 'そこで、同じグレードで可能な最良の DCG を計算します。3, 2, 2, 1, 0 と並べ替えます。この<b>理想 DCG</b> は 10.823 です。', run: ndR(4), wait: 3400 },
      { line: [13, 15], say: '<b>nDCG = DCG ÷ IDCG = 0.832</b>。常に 0 から 1 の間なので、クエリ間で平均できます。', run: ndR(5), wait: 3400 },
      { line: [17, 18], say: 'ランカー B は完全な一致を先頭に置き、<b>0.987</b> を得ます。同じアイテムで順が良ければスコアが高い。指標に示してほしいのはまさにこれです。', run: ndR(6), wait: 3600 },
      { line: [13], say: '実務では数百の評価済みクエリで nDCG@10 を平均し、同じセットでランカーを比べます。1 つのクエリでは判断を誤ります。', run: ndR(7), wait: 3600 },
      { line: [15, 18], say: 'nDCG はランキングの標準的なオフライン指標です。次はこれを使って、実際のつまみであるフィールドブーストを調整します。', run: ndR(8), wait: 3200 }
    ]
  });

  /* ======================= 3. Fields and boosts ======================= */
  var FB_D = [
    { id: 'd1', t: 'Waterproof rain jacket', title: 2.4, desc: 0.6, g: 3 },
    { id: 'd2', t: 'Trail shell', title: 0.9, desc: 2.8, g: 2 },
    { id: 'd3', t: 'Packable jacket', title: 1.6, desc: 0.9, g: 2 },
    { id: 'd4', t: 'Jacket hanger', title: 1.8, desc: 0, g: 0 }
  ];
  var FB_W = [1, 2, 3, 5, 10];
  var fbScore = function (d, w) { return w * d.title + d.desc; };
  var fbRank = function (w) { return FB_D.slice().sort(function (x, y) { return fbScore(y, w) - fbScore(x, w); }); };
  var FB_IDEAL = ndDcg(FB_D.map(function (d) { return d.g; }).sort(function (x, y) { return y - x; }));
  var fbNdcg = function (w) { return ndDcg(fbRank(w).map(function (d) { return d.g; })) / FB_IDEAL; };
  var FB_N = FB_W.map(fbNdcg);
  K.check(fbRank(1).map(function (d) { return d.id; }).join() === 'd2,d1,d3,d4' && fbRank(3).map(function (d) { return d.id; }).join() === 'd1,d3,d2,d4' &&
    fbRank(10).map(function (d) { return d.id; }).join() === 'd1,d4,d3,d2' && FB_N.map(function (v) { return K.f(v); }).join() === '0.858,1.000,1.000,0.942,0.942', 'field-boosts');

  var B = K.builder('tsrk-fb-');
  var fbRows = FB_D.map(function (d) { return d.id; });
  var fbBarIds = FB_W.map(function (w, i) { return 'w' + i; });
  var FB_STEP_W = [1, 1, 1, 1, 3, 3, 10, 10, 3, 3];
  var fbNotes = [
    ['gray', 'クエリ <b>waterproof jacket</b>。各商品には商品名のフィールドと説明のフィールドがあります。'],
    ['blue', 'エンジンは各フィールドを BM25 で個別にスコア付けします。商品名のスコア (左) と説明のスコア (右)。'],
    ['amber', '重みが等しいと、「waterproof」を繰り返す長い説明文で d2 が勝ちます。'],
    ['blue', '評価者の判断は違います: 完全な一致は d1 (グレード 3)。等しい重みでの nDCG@4 = <b>0.858</b>。'],
    ['green', '商品名の重み 3: d1 が先頭に移ります。nDCG@4 = <b>1.000</b>。'],
    ['green', '商品名の重み 3: d1 が先頭に移ります。nDCG@4 = <b>1.000</b>。'],
    ['red', '商品名の重み 10: <b>Jacket hanger</b> が 2 位に跳ね上がります。nDCG@4 は 0.942 に下がります。'],
    ['red', '1 つのフィールドに重みをかけすぎると、語が 1 つ一致しただけの短い商品名が勝ってしまいます。'],
    ['purple', '評価セットで重みを掃引し、最良の平坦な範囲 (ここでは 2〜3) を選びます。'],
    ['purple', '評価セットで重みを掃引し、最良の平坦な範囲 (ここでは 2〜3) を選びます。']
  ];
  var fbDraw = function (a, k) {
    var w = FB_STEP_W[k];
    var keys = ['q', 'hd'].concat(fbRows, ['note']);
    if (k >= 2) keys.push('fx');
    if (k >= 3 && k !== 8 && k !== 9) keys.push('nd');
    if (k >= 8) keys = keys.concat(['sw'], fbBarIds);
    if (k === 9) keys.push('moral');
    B.paint(a, keys);
    var n = fbNotes[k];
    B.say(a, 'note', n[0], n[1]);
    var order = fbRank(w);
    FB_D.forEach(function (d) {
      var id = B.id(d.id);
      a.text(B.id(d.id + 't'), k >= 1 ? K.f(d.title, 1) : '');
      a.text(B.id(d.id + 'd'), k >= 1 ? K.f(d.desc, 1) : '');
      a.text(B.id(d.id + 's'), k >= 2 ? K.f(fbScore(d, w), 1) : '');
      a.text(B.id(d.id + 'g'), k >= 3 ? String(d.g) : '');
      a.move(id, 20, 60 + 42 * (k >= 2 ? order.indexOf(d) : FB_D.indexOf(d)));
      a.rm(id, 'glow');
      K.tone(a, id, k >= 3 ? ndTone[d.g] : 'blue');
      if ((k === 6 || k === 7) && d.id === 'd4') { K.tone(a, id, 'red'); a.add(id, 'glow'); }
      if ((k === 4 || k === 5) && d.id === 'd1') a.add(id, 'glow');
    });
    a.text(B.id('wv'), String(w));
    a.text(B.id('nv'), K.f(fbNdcg(w)));
    K.tone(a, B.id('nd'), fbNdcg(w) === 1 ? 'green' : fbNdcg(w) < 0.9 ? 'amber' : 'red');
    FB_W.forEach(function (ww, i) {
      a.css(B.id('w' + i + 'b'), 'width', k >= 8 ? K.pct((FB_N[i] - 0.8) / 0.2) : '0%');
      K.tone(a, B.id('w' + i), FB_N[i] === 1 ? 'green' : 'gray');
    });
  };
  var fbR = K.steps(fbDraw);

  S.push({
    level: 'mid', id: 'field-boosts', title: 'フィールド、ブーストと調整', pillar: '調整', file: 'boosts.py',
    tag: '<b>商品名</b>での一致は、長い説明文での一致より普通は重要です。<b>フィールドブースト</b>はそれがどれだけかを決め、評価セットはやりすぎたときに教えてくれます。',
    code: [
      'DOCS = {   # per-field BM25 scores for "waterproof jacket"',
      '    "d1": {"title": 2.4, "desc": 0.6},  # Waterproof rain jacket',
      '    "d2": {"title": 0.9, "desc": 2.8},  # Trail shell',
      '    "d3": {"title": 1.6, "desc": 0.9},  # Packable jacket',
      '    "d4": {"title": 1.8, "desc": 0.0},  # Jacket hanger',
      '}',
      'GRADES = {"d1": 3, "d2": 2, "d3": 2, "d4": 0}',
      '',
      'def score(d, w_title):',
      '    f = DOCS[d]',
      '    return w_title * f["title"] + f["desc"]',
      '',
      'def ranking(w):',
      '    return sorted(DOCS, key=lambda d: score(d, w), reverse=True)',
      '',
      'print(ranking(1))    # d2 d1 d3 d4',
      'print(ranking(3))    # d1 d3 d2 d4',
      'print(ranking(10))   # d1 d4 d3 d2  <- the hanger climbs',
      'from ndcg import ndcg_at          # nDCG from the last lesson',
      'for w in (1, 2, 3, 5, 10):',
      '    print(w, round(ndcg_at(ranking(w), GRADES, 4), 3))',
      '# 1 0.858  2 1.0  3 1.0  5 0.942  10 0.942'
    ].join('\n'),
    html:
      B.item('q', 20, 6, 'クエリ: <b>waterproof jacket</b>', { cls: 'label' }) +
      B.item('hd', 20, 32, K.cell(40, '文書') + K.cell(0, '商品名', 'g') + K.cell(62, 'title', 'r') + K.cell(62, 'desc', 'r') + K.cell(66, 'スコア', 'r') + K.cell(56, 'グレード', 'r'), { w: 500, h: 24, cls: 'tsrk-row tsrk-head' }) +
      FB_D.map(function (d, i) {
        return B.item(d.id, 20, 60 + 42 * i, K.cell(40, '<span class="tsrk-id">' + d.id + '</span>') + K.cell(0, d.t, 'g') +
          K.cell(62, '', 'r m', B.id(d.id + 't')) + K.cell(62, '', 'r m', B.id(d.id + 'd')) + K.cell(66, '', 'r b', B.id(d.id + 's')) + K.cell(56, '', 'r b', B.id(d.id + 'g')),
        { w: 500, h: 36, cls: 'tsrk-row blue' });
      }).join('') +
      B.item('fx', 540, 60, 'score = <b id="' + B.id('wv') + '">1</b> × title + desc', { w: 240, cls: 'tsrk-formula tsrk-fb-fx' }) +
      B.item('nd', 540, 120, '<div class="tsrk-kv"><i>nDCG@4</i><b id="' + B.id('nv') + '"></b></div>', { w: 240, cls: 'tsrk-card blue' }) +
      B.item('sw', 540, 120, '<div class="hd">商品名の重みごとの nDCG@4</div>', { w: 240, h: 170, cls: 'tsrk-card purple' }) +
      FB_W.map(function (ww, i) {
        return B.item('w' + i, 552, 156 + i * 26, K.cell(42, '× ' + ww, 'b') + '<span class="tsrk-bar"><i id="' + B.id('w' + i + 'b') + '"></i></span><span class="tsrk-val">' + K.f(FB_N[i]) + '</span>',
          { w: 216, h: 22, cls: 'tsrk-row gray tsrk-fb-bar' });
      }).join('') +
      B.note('note', 20, 300, 760) +
      B.moral('moral', 398, '大事なフィールドをブーストし、判断は指標に任せる'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: '商品には<b>フィールド</b>があります: 短い商品名と長い説明。クエリ <b>waterproof jacket</b> は、それぞれ違う場所で一致します。', run: fbR(0), wait: 3200 },
      { line: [0, 1, 2, 3, 4], say: 'エンジンは<b>フィールドごとに別々に</b> BM25 でスコア付けします。d1 は商品名で強く一致し、d2 は主に説明で一致します。', run: fbR(1), wait: 3400 },
      { line: [8, 9, 10, 15], say: 'フィールドを同じ重みで足すと、説明に「waterproof」を何度も書いたトレイル用シェル d2 が先頭になります。', run: fbR(2), wait: 3400 },
      { line: [6], say: '評価者は防水レインジャケット d1 を完全な答えと評価します。等しい重みでは nDCG@4 は <b>0.858</b> です。', run: fbR(3), wait: 3400 },
      { line: [10, 16], say: '商品名に 3 の<b>ブースト</b>を付けます (Lucene 形式のクエリでは <code>title^3</code> と書きます)。d1 が先頭に上がります。', run: fbR(4), wait: 3400 },
      { line: [16], say: 'nDCG@4 は <b>1.000</b> になりました: 順位が評価者と完全に一致します。商品名での一致は、商品が何かを示す強い証拠です。', run: fbR(5), wait: 3400 },
      { line: [17], say: '多ければ良いわけではありません。<b>title^10</b> では、「jacket」という 1 語だけの短い商品名 Jacket hanger が 2 位に跳ね上がります。', run: fbR(6), wait: 3600 },
      { line: [17], say: 'ブーストが説明文をかき消しています。d3 と d2 が実際に防水だと知っている、唯一のフィールドなのに。', run: fbR(7), wait: 3400 },
      { line: [19, 20, 21], say: '評価セットで重みを<b>掃引</b>し、値ごとの nDCG を読みます。重み 2 と 3 が最良なので、その平坦な範囲から値を選びます。', run: fbR(8), wait: 3800 },
      { line: [19, 20], say: 'ランキングのつまみ (ブースト、k1、b、同義語) はすべて同じ扱いです: 変えて、評価済みクエリで測り、指標が支持するときだけ残します。', run: fbR(9), wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'precision-recall': {
      facts: [['評価セット', '人 (または入念に確認したモデル) が結果にラベルを付けたクエリ群。オフライン評価の物差し'],
        ['Precision@k', '上位 k 件中の関連ありの結果 ÷ k'],
        ['Recall@k', '上位 k 件中の関連ありの結果 ÷ そのクエリの関連ありアイテムの総数'],
        ['MRR', '最初の関連ありの結果の 1 ÷ 順位の平均。ナビゲーション型や質問応答型の検索に向く']],
      pitfalls: ['k を言わずに適合率を報告すること。2 つのチームが別の数値を比べることになります。',
        '今のランカーの上位結果だけを評価すること。未評価の良いアイテムを見つける新しいランカーが悪く見えます。評価の前に複数のランカーの結果をプールしましょう。',
        '多くの結果を比べる買い物のクエリに MRR を使うこと。最初の一致より後をすべて無視します。'],
      uses: ['検索の変更のリリース前チェック: 新しいランカーは評価セットで P@k や MRR を下げてはいけません。',
        'RAG システムの検索品質チェック: 検索の recall@k が、モデルが答えられる範囲を決めます。'],
      interview: [{ q: 'Web 規模の検索で再現率を測るのが難しいのはなぜですか?', a: 'コレクション内の関連ありの文書をすべて知る必要があるからです。実務では、複数のシステムの上位結果をプールし、そのプールを評価して推定します。' },
        { q: 'precision@10 より MRR を選ぶのはどんなときですか?', a: 'ユーザーに必要な正解が 1 つのとき。たとえば特定の商品ページやヘルプ記事です。MRR はその答えを先頭に置くことを評価し、ページの残りは無視します。' }]
    },
    'ndcg': {
      facts: [['段階的な関連度', 'はい・いいえではなく 0〜3 のようなラベル。良い一致ほど大きく数える'],
        ['ゲイン', '多くは 2^grade − 1 (指数) か、単にグレードそのもの (線形)。どちらを使うか明示する'],
        ['割引', '1 ÷ log₂(rank + 1): 下の結果ほど小さく数える'],
        ['nDCG@k', 'DCG@k ÷ 理想 DCG@k。0 から 1 の間で、クエリ間で比較できる']],
      pitfalls: ['理想の順を、評価済みのすべてのアイテムではなく返した結果だけから計算すること。取りこぼした関連ありのアイテムが隠れます。',
        '2 つのレポートで線形と指数のゲインの式を混ぜること。',
        '少ないクエリで勝者を決めること。小さな差は多くの場合雑音です。'],
      uses: ['ランカーやランキング学習モデルを比べる標準的なオフライン指標。',
        '多くのランキング学習の手法 (たとえば LambdaMART) は nDCG 型の目的関数を最適化します。'],
      interview: [{ q: 'なぜ DCG を正規化するのですか?', a: '生の DCG はクエリの関連ありアイテムの数に左右されるので、クエリ間で平均できません。理想 DCG で割ると、すべてのクエリが 0〜1 の尺度になります。' }]
    },
    'field-boosts': {
      facts: [['フィールド', '文書の中で別々にインデックスされる部分: 商品名、ブランド、説明、タグ'],
        ['ブースト', 'フィールドや条件に付ける重み。例: title^3'],
        ['best_fields / most_fields', 'Elasticsearch の multi_match のモード: 最良のフィールドのスコアを取るか、フィールドのスコアを足すか'],
        ['パラメーター掃引', '評価セットでつまみのいくつかの値を試し、最良で安定した範囲を選ぶこと']],
      pitfalls: ['他のクエリを確かめずに、1 件の苦情が消えるまでブーストを上げること。',
        '1 つのフィールドがすべてを決めてしまう巨大なブースト。短い商品名が 1 語だけで勝ちます。',
        '報告に使うのと同じ小さなセットで調整すること。クエリの検証用セットを別に取っておきましょう。'],
      uses: ['商品検索: 普通は商品名、ブランド、カテゴリーが説明やレビューより重い。',
        'サイト内検索: ページのタイトルと見出しが本文より重い。'],
      interview: [{ q: '商品名のブーストをどう決めますか?', a: '評価セットを作るか再利用し、ブーストをある範囲で掃引し、値ごとに nDCG を計算して、最良の平坦な範囲の中ほどの値を選びます。その後オンラインテストで確かめます。' }]
    }
  });
})();
