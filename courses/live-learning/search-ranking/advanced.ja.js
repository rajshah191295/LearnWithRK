/* Search & Ranking track: Advanced lessons (level 'adv'): dense retrieval, hybrid fusion and learning to rank.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one draw(a, k) that paints the full end state of step k, so jumping lands on the same picture.
 * Every class and id starts with tsrk- (shared CSS in core.css, lesson bits in advanced.css).
 * Uses the helpers in window.TSRK from core.js. Vectors are tiny 2-D teaching examples; real embeddings have hundreds of dimensions.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TSRK;
  var S = [];

  /* ======================= 1. Embeddings and vector search ======================= */
  var DE_Q = [0.95, 0.2];
  var DE_D = [
    { t: 'running shoes', v: [0.9, 0.3] },
    { t: 'trail running shoes', v: [0.8, 0.45] },
    { t: 'sneaker cleaner', v: [0.6, -0.1] },
    { t: 'blue running jacket', v: [0.5, 0.8] },
    { t: 'rain jacket', v: [0.2, 0.95] }
  ];
  var deCos = function (a, b) { return (a[0] * b[0] + a[1] * b[1]) / Math.hypot(a[0], a[1]) / Math.hypot(b[0], b[1]); };
  var DE_S = DE_D.map(function (d) { return deCos(DE_Q, d.v); });
  var DE_RANK = K.range(DE_D.length).sort(function (x, y) { return DE_S[y] - DE_S[x]; });
  K.check(DE_S.map(function (s) { return K.f(s); }).join() === '0.993,0.954,0.931,0.693,0.403' && DE_RANK.join() === '0,1,2,3,4', 'dense-retrieval');

  var E = K.builder('tsrk-de-');
  var deX = function (v) { return 40 + v * 250; }, deY = function (v) { return 250 - v * 220; };
  var deChart = '<svg width="340" height="290" viewBox="0 0 340 290">' +
    '<path class="ax" d="M40 20 V250 H330"/>' +
    '<text x="330" y="242" text-anchor="end">次元 1</text><text x="46" y="16">次元 2</text>' +
    DE_D.map(function (d, i) {
      return '<line id="' + E.id('l' + i) + '" class="gl" x1="40" y1="250" x2="' + deX(d.v[0]) + '" y2="' + deY(d.v[1]) + '"/>' +
        '<circle id="' + E.id('p' + i) + '" class="dt b" r="6" cx="' + deX(d.v[0]) + '" cy="' + deY(d.v[1]) + '"/>' +
        '<text id="' + E.id('t' + i) + '" class="k b" x="' + (deX(d.v[0]) + (i === 2 ? 10 : -10)) + '" y="' + (deY(d.v[1]) + (i === 2 ? 4 : -9)) + '" text-anchor="' + (i === 2 ? 'start' : 'end') + '">' + d.t + '</text>';
    }).join('') +
    '<line id="' + E.id('lq') + '" class="ln c" x1="40" y1="250" x2="' + deX(DE_Q[0]) + '" y2="' + deY(DE_Q[1]) + '"/>' +
    '<circle id="' + E.id('pq') + '" class="dt c" r="7" cx="' + deX(DE_Q[0]) + '" cy="' + deY(DE_Q[1]) + '"/>' +
    '<text id="' + E.id('tq') + '" class="k c" x="' + (deX(DE_Q[0]) + 10) + '" y="' + (deY(DE_Q[1]) + 16) + '">sneakers</text>' +
    '</svg>';
  var deChartIds = E.ids(K.range(5).map(function (i) { return 'l' + i; }).concat(K.range(5).map(function (i) { return 'p' + i; }), K.range(5).map(function (i) { return 't' + i; }), ['lq', 'pq', 'tq']));
  var deRows = K.range(5).map(function (i) { return 'r' + i; });
  var deNotes = [
    ['red', '<b>sneakers</b> の BM25 検索: 0 件。この語を含む商品名はありません。'],
    ['blue', '各商品名がベクトルになります。意味が近い商品名は近い方向を向きます。'],
    ['amber', 'クエリも<b>同じモデル</b>で埋め込むので、同じ空間に置かれます。'],
    ['blue', 'cos = (a · b) ÷ (|a| × |b|)。1 は同じ方向、0 は無関係を意味します。'],
    ['blue', '上のベクトルから計算した、各商品名とクエリの類似度です。'],
    ['green', '上位 2 件は running shoes と trail running shoes。クエリと共通の語が一つもなくても見つかりました。'],
    ['red', 'ただし 3 位は<b>スニーカー用クリーナー</b>。意味は近くても商品が違います。A-1042 のような型番には、モデルが位置付けられる「意味」がありません。'],
    ['purple', '厳密な検索はクエリをすべてのベクトルと比べます。HNSW などの ANN インデックスは近傍の一部だけを調べ、わずかな再現率と引き換えに速さを得ます。'],
    ['purple', '厳密な検索はクエリをすべてのベクトルと比べます。HNSW などの ANN インデックスは近傍の一部だけを調べ、わずかな再現率と引き換えに速さを得ます。']
  ];
  var deDraw = function (a, k) {
    var keys = ['q', 'note'];
    if (k === 0) keys.push('bm');
    if (k >= 1) keys.push('ch');
    if (k >= 3) keys.push('fx');
    if (k >= 4) keys = keys.concat(['hd'], deRows);
    if (k === 8) keys.push('moral');
    E.paint(a, keys);
    var n = deNotes[k];
    E.say(a, 'note', n[0], n[1]);
    a.add(deChartIds, 'off');
    if (k >= 1) a.rm(E.ids(K.range(5).map(function (i) { return 'p' + i; }).concat(K.range(5).map(function (i) { return 't' + i; }))), 'off');
    if (k >= 2) a.rm(E.ids(['pq', 'tq', 'lq']), 'off');
    if (k >= 3) a.rm(E.ids(['l0', 'l3']), 'off');
    DE_D.forEach(function (d, i) {
      var id = E.id('r' + i);
      a.move(id, 400, 112 + 34 * (k >= 5 ? DE_RANK.indexOf(i) : i));
      a.text(E.id('r' + i + 's'), K.f(DE_S[i]));
      a.css(E.id('r' + i + 'b'), 'width', K.pct(Math.max(0, DE_S[i])));
      a.rm(id, 'glow');
      K.tone(a, id, k >= 5 && i < 2 ? 'green' : k >= 6 && i === 2 ? 'red' : 'blue');
      if (k === 6 && i === 2) a.add(id, 'glow');
    });
  };
  var deR = K.steps(deDraw);

  S.push({
    level: 'adv', id: 'dense-retrieval', title: '埋め込みとベクトル検索', pillar: '意味検索', file: 'dense.py',
    tag: '<b>埋め込みモデル</b>はテキストをベクトルに変え、意味が近いものを同じ方向に向けます。検索は「最も近いベクトルを探す」ことになり、<b>語彙のずれ</b>を解消しますが、別の間違いも生みます。',
    code: [
      'import math',
      '# 2-D toy vectors; real models output hundreds of dimensions',
      'VEC = {"running shoes":       (0.90, 0.30),',
      '       "trail running shoes": (0.80, 0.45),',
      '       "sneaker cleaner":     (0.60, -0.10),',
      '       "blue running jacket": (0.50, 0.80),',
      '       "rain jacket":         (0.20, 0.95)}',
      'q = (0.95, 0.20)            # embed("sneakers"), same model',
      '',
      'def cos(a, b):',
      '    dot = a[0] * b[0] + a[1] * b[1]',
      '    return dot / (math.hypot(*a) * math.hypot(*b))',
      '',
      'scores = {t: cos(q, v) for t, v in VEC.items()}',
      'for t in sorted(scores, key=scores.get, reverse=True)[:3]:',
      '    print(f"{scores[t]:.3f}  {t}")',
      '# 0.993  running shoes',
      '# 0.954  trail running shoes',
      '# 0.931  sneaker cleaner   <- near in meaning, wrong product',
      '',
      '# at scale: an ANN index (e.g. HNSW) instead of comparing all vectors'
    ].join('\n'),
    html:
      E.item('q', 20, 6, 'クエリ: <b>sneakers</b>', { cls: 'label' }) +
      E.item('bm', 20, 40, '<div class="hd">キーワード検索 (BM25)</div>0 件。カタログは「running shoes」「trainers」と書き、買い物客は「sneakers」と打ちます。', { w: 360, cls: 'tsrk-card red' }) +
      E.item('ch', 20, 28, deChart, { w: 340, h: 290, cls: 'tsrk-chart' }) +
      E.item('fx', 400, 34, 'cos(a, b) = a · b ÷ (|a| × |b|)', { w: 380, cls: 'tsrk-formula' }) +
      E.item('hd', 400, 84, K.cell(0, '商品名', 'g') + K.cell(120, 'クエリとの類似度', 'r'), { w: 380, h: 24, cls: 'tsrk-row tsrk-head' }) +
      DE_D.map(function (d, i) {
        return E.item('r' + i, 400, 112 + 34 * i, K.cell(150, d.t) + '<span class="tsrk-bar"><i id="' + E.id('r' + i + 'b') + '"></i></span><span class="tsrk-val" id="' + E.id('r' + i + 's') + '"></span>',
          { w: 380, h: 28, cls: 'tsrk-row blue' });
      }).join('') +
      E.note('note', 20, 330, 760) +
      E.moral('moral', 398, 'ベクトルは意味を、キーワードは正確な語を見つける'),
    steps: [
      { line: [7], say: '買い物客が <b>sneakers</b> と入力します。カタログでの呼び名は running shoes や trainers。キーワード検索では<b>何も</b>見つかりません。これが語彙のずれです。', run: deR(0), wait: 3600 },
      { line: [1, 2, 3, 4, 5, 6], say: '<b>埋め込みモデル</b>は各商品名を数値のベクトルに変えます。意味が近いテキストほど近い方向のベクトルになるように学習されています。', run: deR(1), wait: 3800 },
      { line: [7], say: 'クエリも<b>同じモデル</b>を通します。ここでは 2 次元で描きますが、実際のモデルは数百次元を使います。考え方は同じです。', run: deR(2), wait: 3400 },
      { line: [9, 10, 11], say: '近さは普通<b>コサイン類似度</b>、つまり 2 つのベクトルの間の角度で測ります。角度が小さいほど意味が近いということです。', run: deR(3), wait: 3400 },
      { line: [13], say: 'クエリとすべての商品名のコサインを計算します。靴の 2 件は 0.95 を超え、レインジャケットは 0.403 だけです。', run: deR(4), wait: 3400 },
      { line: [14, 15, 16, 17], say: '類似度で並べ替えると靴が先頭に来ます。ベクトル検索は、クエリと<b>共通の語がない</b>商品を見つけました。', run: deR(5), wait: 3400 },
      { line: [18], say: '弱点: <b>スニーカー用クリーナー</b>がすぐ近くにあります。モデルが分かるのは話題であって、商品の種類ではないからです。型番やサイズ、モデル番号はさらに苦手です。', run: deR(6), wait: 3800 },
      { line: [20], say: 'ベクトルが何百万もあると、全部と比べるのは遅すぎます。HNSW などの<b>近似最近傍</b> (ANN) インデックスは近傍のグラフをたどり、その代わりに本当の一致をいくつか取りこぼします。', run: deR(7), wait: 3800 },
      { line: [0], say: '密ベクトル検索と BM25 は、苦手なクエリが異なります。次のレッスンで両者を組み合わせます。', run: deR(8), wait: 3200 }
    ]
  });

  /* ======================= 2. Hybrid search with reciprocal rank fusion ======================= */
  var HY_NAME = { A: 'Light walking sneakers', B: 'Sneaker laces, 2 pairs', C: 'Cushioned walking shoes', D: 'Kids walking sneakers', E: 'Everyday comfort trainers', F: 'Slip-on canvas shoes' };
  var HY_BM = [['A', 12.4], ['B', 11.0], ['C', 7.9], ['D', 6.2]];
  var HY_VEC = [['C', 0.83], ['A', 0.81], ['E', 0.78], ['F', 0.74]];
  var HY_K = 60;
  var hyFuse = function (k) {
    var s = {};
    [HY_BM, HY_VEC].forEach(function (list) { list.forEach(function (p, i) { s[p[0]] = (s[p[0]] || 0) + 1 / (k + i + 1); }); });
    return s;
  };
  var HY_RRF = hyFuse(HY_K);
  var HY_ORDER = Object.keys(HY_RRF).sort(function (x, y) { return HY_RRF[y] - HY_RRF[x] || (x < y ? -1 : 1); });
  var hyNaive = {};
  [HY_BM, HY_VEC].forEach(function (list) { list.forEach(function (p) { hyNaive[p[0]] = (hyNaive[p[0]] || 0) + p[1]; }); });
  var HY_NAIVE = Object.keys(hyNaive).sort(function (x, y) { return hyNaive[y] - hyNaive[x]; });
  K.check(HY_ORDER.join('') === 'ACBEDF' && K.f(HY_RRF.A, 4) === '0.0325' && K.f(HY_RRF.C, 4) === '0.0323' && K.f(HY_RRF.B, 4) === '0.0161' &&
    HY_NAIVE.join('') === 'ABCDEF' && K.f(hyNaive.A, 2) === '13.21', 'hybrid-rrf');

  var H = K.builder('tsrk-hy-');
  var hyList = function (key, x, label, list, fmt) {
    return H.item(key + 'h', x, 34, label, { w: 230, cls: 'label' }) +
      list.map(function (p, i) {
        return H.item(key + i, x, 58 + i * 40, K.cell(22, String(i + 1), 'b') + '<span class="tsrk-id">' + p[0] + '</span>' + K.cell(0, HY_NAME[p[0]], 'g') + K.cell(46, fmt(p[1]), 'r m'),
          { w: 230, h: 34, cls: 'tsrk-row blue' });
      }).join('');
  };
  var hyAll = ['A', 'B', 'C', 'D', 'E', 'F'];
  var hyRows = hyAll.map(function (d) { return 'f' + d; });
  var hyNotes = [
    ['gray', 'BM25 はクエリの語を含む商品を 4 件見つけました。スコアに上限はありません。'],
    ['gray', 'ベクトル検索は意味で 4 件を見つけました。コサインのスコアは −1 から 1 の間です。'],
    ['red', '生のスコアを足すと A は 12.4 + 0.81。ベクトル側はほとんど何も動かさず、順位は BM25 のままです。'],
    ['blue', 'RRF はスコアを無視して<b>順位</b>だけを使います: score(d) = Σ 1 ÷ (k + rank)、k = 60。'],
    ['blue', 'A: BM25 で 1 位、ベクトルで 2 位 → 1/61 + 1/62 = <b>0.0325</b>'],
    ['green', '統合後の順位: A, C, B, E, D, F。<b>両方</b>の検索で見つかった商品が上位に来ます。'],
    ['green', 'C は BM25 では 3 位でもベクトルでは 1 位なので 2 位に上がります。靴ひもの B は語は一致しても意味は一致せず、下がります。'],
    ['purple', 'k を大きくすると 1 位と 10 位の差が小さくなります。k = 60 が一般的な既定値です。重み付きのスコア合成はサイトごとの調整が必要です。'],
    ['purple', 'k を大きくすると 1 位と 10 位の差が小さくなります。k = 60 が一般的な既定値です。重み付きのスコア合成はサイトごとの調整が必要です。']
  ];
  var hyDraw = function (a, k) {
    var keys = ['q', 'bmh', 'bm0', 'bm1', 'bm2', 'bm3', 'note'];
    if (k >= 1) keys = keys.concat(['vch', 'vc0', 'vc1', 'vc2', 'vc3']);
    if (k === 2 || k >= 4) keys = keys.concat(['fh'], hyRows);
    if (k >= 3) keys.push('fx');
    if (k === 8) keys.push('moral');
    H.paint(a, keys);
    var n = hyNotes[k];
    H.say(a, 'note', n[0], n[1]);
    a.text(H.id('fh'), k === 2 ? '生スコアの合計' : '相互順位融合 (RRF)');
    var order = k === 2 ? HY_NAIVE : HY_ORDER;
    hyAll.forEach(function (d) {
      var id = H.id('f' + d);
      a.move(id, 530, 58 + order.indexOf(d) * 40);
      a.text(H.id('f' + d + 's'), k === 2 ? K.f(hyNaive[d], 2) : k === 4 && d !== 'A' ? '' : K.f(HY_RRF[d], 4));
      a.rm(id, 'glow dim');
      K.tone(a, id, k === 2 ? 'red' : 'green');
      if (k === 4 && d !== 'A') a.add(id, 'dim');
      if (k === 6 && (d === 'C' || d === 'B')) { a.add(id, 'glow'); K.tone(a, id, d === 'C' ? 'green' : 'amber'); }
    });
    a.rm(H.ids(['bm0', 'bm1', 'bm2', 'bm3', 'vc0', 'vc1', 'vc2', 'vc3']), 'glow');
    if (k === 4) a.add(H.ids(['bm0', 'vc1']), 'glow');
    if (k === 6) a.add(H.ids(['bm2', 'vc0', 'bm1']), 'glow');
  };
  var hyR = K.steps(hyDraw);

  S.push({
    level: 'adv', id: 'hybrid-rrf', title: 'ハイブリッド検索と順位融合', pillar: 'ハイブリッド', file: 'hybrid.py',
    tag: '<b>キーワード</b>検索と<b>ベクトル</b>検索を並行して実行し、2 つのリストを統合します。<b>相互順位融合</b> (RRF) は順位だけで統合するので、BM25 のスコアとコサインを比べる必要がありません。',
    code: [
      'bm25 = [("A", 12.4), ("B", 11.0), ("C", 7.9), ("D", 6.2)]',
      'vec  = [("C", 0.83), ("A", 0.81), ("E", 0.78), ("F", 0.74)]',
      '',
      '# naive: add raw scores -> BM25 decides everything',
      'naive = {}',
      'for d, s in bm25 + vec:',
      '    naive[d] = naive.get(d, 0) + s',
      '',
      'def rrf(*lists, k=60):',
      '    score = {}',
      '    for lst in lists:',
      '        for rank, (d, _) in enumerate(lst, start=1):',
      '            score[d] = score.get(d, 0) + 1 / (k + rank)',
      '    return sorted(score, key=score.get, reverse=True)',
      '',
      'print(rrf(bm25, vec))   # [A, C, B, E, D, F]',
      '# A: 1/61 + 1/62 = 0.0325   C: 1/63 + 1/61 = 0.0323'
    ].join('\n'),
    html:
      H.item('q', 20, 6, 'クエリ: <b>light walking sneakers</b>', { cls: 'label' }) +
      hyList('bm', 20, 'キーワード検索 (BM25 スコア)', HY_BM, function (v) { return K.f(v, 1); }) +
      hyList('vc', 270, 'ベクトル検索 (コサイン)', HY_VEC, function (v) { return K.f(v, 2); }) +
      H.item('fh', 530, 34, '', { w: 250, cls: 'label' }) +
      hyAll.map(function (d) {
        return H.item('f' + d, 530, 58, '<span class="tsrk-id">' + d + '</span>' + K.cell(0, HY_NAME[d], 'g') + K.cell(56, '', 'r b', H.id('f' + d + 's')), { w: 250, h: 34, cls: 'tsrk-row green' });
      }).join('') +
      H.item('fx', 20, 230, 'RRF(d) = Σ<sub>lists</sub> 1 ÷ (k + rank<sub>d</sub>), k = 60', { w: 480, cls: 'tsrk-formula' }) +
      H.note('note', 20, 302, 760) +
      H.moral('moral', 398, '順位で統合すれば、2 つの検索が互いを補う'),
    steps: [
      { line: [0], say: 'キーワード検索は BM25 スコア付きで 4 件を返します。靴ひもの B は、商品名に「sneaker」を含むので上位です。', run: hyR(0), wait: 3400 },
      { line: [1], say: 'ベクトル検索は意味で独自の 4 件を返します。E の「comfort trainers」はクエリと共通の語がありませんが、良い答えです。', run: hyR(1), wait: 3400 },
      { line: [3, 4, 5, 6], say: 'スコアを足せばよいのでは? BM25 は 12 以上にもなり、コサインは 1 未満なので、合計は単なる <b>BM25 の順位</b>になります。', run: hyR(2), wait: 3600 },
      { line: [8, 9, 10, 11, 12], say: '<b>相互順位融合</b> (RRF) はスコアを捨てて<b>順位</b>を使います。各リストは文書に 1 ÷ (k + rank) を与えます。', run: hyR(3), wait: 3600 },
      { line: [12, 16], say: 'A は BM25 で 1 位、ベクトルで 2 位: 1/61 + 1/62 = <b>0.0325</b>。リストにない文書は、そのリストからは何も得ません。', run: hyR(4), wait: 3600 },
      { line: [13, 15], say: '各文書の値を合計して並べ替えると <b>A, C, B, E, D, F</b>。2 つの検索の一致が最も効きます。', run: hyR(5), wait: 3400 },
      { line: [16], say: 'C はベクトルで高く評価されたので 2 位に上がります。語が一致しただけの B は C の後ろに下がります。', run: hyR(6), wait: 3400 },
      { line: [8], say: 'k は上位の順位がどれだけ強く効くかを決めます。RRF はスコアの較正が不要なので、多くの検索エンジンが組み込みのハイブリッド方式として提供しています。', run: hyR(7), wait: 3800 },
      { line: [15], say: 'ハイブリッド検索は商品検索や文書検索、そして RAG の検索段階で強力な定番です。', run: hyR(8), wait: 3200 }
    ]
  });

  /* ======================= 3. Learning to rank ======================= */
  var LT_F = ['bm25', 'title hit', 'ctr', 'in stock'];
  var LT_D = [
    { id: 'd1', t: 'Rain jacket, navy', x: [0.90, 1, 0.10, 1], g: 2 },
    { id: 'd2', t: 'Rain jacket, red (sold out)', x: [0.85, 1, 0.02, 0], g: 0 },
    { id: 'd3', t: 'Waterproof jacket, light', x: [0.70, 1, 0.18, 1], g: 3 },
    { id: 'd4', t: 'Hooded shell', x: [0.60, 0, 0.12, 1], g: 1 }
  ];
  var LT_W0 = [1, 0, 0, 0], LT_W1 = [1.0, 0.2, 3.0, 0.5];
  var ltScore = function (d, w) { return K.sum(d.x.map(function (v, i) { return v * w[i]; })); };
  var ltOrder = function (w) { return LT_D.slice().sort(function (p, q) { return ltScore(q, w) - ltScore(p, w); }); };
  var ltWrong = function (w) {
    var o = ltOrder(w), bad = 0;
    for (var i = 0; i < o.length; i++) for (var j = i + 1; j < o.length; j++) if (o[i].g < o[j].g) bad++;
    return bad;
  };
  K.check(ltOrder(LT_W0).map(function (d) { return d.id; }).join() === 'd1,d2,d3,d4' && ltWrong(LT_W0) === 3 &&
    ltOrder(LT_W1).map(function (d) { return d.id; }).join() === 'd3,d1,d4,d2' && ltWrong(LT_W1) === 0 &&
    K.f(ltScore(LT_D[2], LT_W1), 2) === '1.94' && K.f(ltScore(LT_D[0], LT_W1), 2) === '1.90', 'learning-to-rank');

  var L = K.builder('tsrk-lt-');
  var ltRows = LT_D.map(function (d) { return d.id; });
  var LT_FUN = [['2,000,000', 'カタログ'], ['1,000', 'BM25 + ベクトル'], ['100', 'LTR モデル'], ['10', 'クロスエンコーダー']];
  var ltFun = K.range(4).map(function (i) { return 'k' + i; });
  var ltNotes = [
    ['gray', '第 1 段の検索が返した候補 4 件と、評価者が付けたグレードです。'],
    ['blue', '各候補は<b>特徴量</b>の行になります。テキストの一致、人気、在庫などです。'],
    ['red', 'BM25 だけで並べると、売り切れのジャケットが 2 位、最良の答えが 3 位になります。'],
    ['red', '順序が逆のペア (低いグレードが高いグレードより上): <b>6 組中 3 組</b>。'],
    ['blue', '学習で、これらのペアを直す重みを見つけます。学習した重み: 1.0 · 0.2 · 3.0 · 0.5'],
    ['green', '新しい順位 d3, d1, d4, d2: 逆順のペアは<b>6 組中 0 組</b>。売り切れの商品は最下位に沈みます。'],
    ['purple', '実際のシステムでは、数十から数百の特徴量に勾配ブースティング木 (例: LambdaMART) を使い、評価データやクリックで学習します。'],
    ['amber', 'レイテンシ予算の例: 検索 ~15 ms · LTR ~20 ms · クロスエンコーダー ~60 ms で、目標 150 ms 以内。'],
    ['amber', 'レイテンシ予算の例: 検索 ~15 ms · LTR ~20 ms · クロスエンコーダー ~60 ms で、目標 150 ms 以内。']
  ];
  var ltDraw = function (a, k) {
    var keys = ['q', 'note'];
    if (k <= 6) keys = keys.concat(['hd'], ltRows, ['w']);
    if (k >= 3 && k <= 6) keys.push('pairs');
    if (k >= 7) keys = keys.concat(ltFun);
    if (k === 8) keys.push('moral');
    L.paint(a, keys);
    var n = ltNotes[k];
    L.say(a, 'note', n[0], n[1]);
    var w = k >= 4 ? LT_W1 : LT_W0;
    var order = ltOrder(w);
    LT_D.forEach(function (d) {
      var id = L.id(d.id);
      d.x.forEach(function (v, i) { a.text(L.id(d.id + 'x' + i), k >= 1 ? (i === 0 || i === 2 ? K.f(v, 2) : String(v)) : ''); });
      a.text(L.id(d.id + 's'), k >= 2 ? K.f(ltScore(d, w), 2) : '');
      a.move(id, 20, 60 + 40 * (k >= 2 && k !== 4 ? order.indexOf(d) : LT_D.indexOf(d)));
      K.tone(a, id, ['gray', 'blue', 'purple', 'green'][d.g]);
      a.rm(id, 'glow');
      if (k === 2 && (d.id === 'd2' || d.id === 'd3')) { a.add(id, 'glow'); K.tone(a, id, 'red'); }
    });
    w.forEach(function (v, i) { a.text(L.id('w' + i), K.f(v, 1)); });
    K.tone(a, L.id('w'), k >= 4 ? 'green' : 'blue');
    a.text(L.id('pv'), (k >= 5 ? ltWrong(LT_W1) : ltWrong(LT_W0)) + ' / 6');
    K.tone(a, L.id('pairs'), k >= 5 ? 'green' : 'red');
    a.rm(L.ids(ltFun), 'glow');
    if (k === 7) a.add(L.id('k2'), 'glow');
  };
  var ltR = K.steps(ltDraw);

  S.push({
    level: 'adv', id: 'learning-to-rank', title: 'ランキング学習と再ランキング', pillar: 'ランキングモデル', file: 'ltr.py',
    tag: 'テキストのスコアは手がかりの一つにすぎません。<b>ランキング学習</b>は多くの<b>特徴量</b>を一つのスコアにまとめ、良い結果が先に来るように学習します。実行するのは、より安価な第 1 段の上位候補だけです。',
    code: [
      '#        bm25  title  ctr   stock   grade',
      'X = {"d1": [0.90, 1, 0.10, 1],    # 2',
      '     "d2": [0.85, 1, 0.02, 0],    # 0  sold out',
      '     "d3": [0.70, 1, 0.18, 1],    # 3',
      '     "d4": [0.60, 0, 0.12, 1]}    # 1',
      'GRADE = {"d1": 2, "d2": 0, "d3": 3, "d4": 1}',
      '',
      'def score(d, w):',
      '    return sum(x * wi for x, wi in zip(X[d], w))',
      '',
      'def wrong_pairs(order):',
      '    return sum(1 for i, a in enumerate(order) for b in order[i + 1:]',
      '               if GRADE[a] < GRADE[b])',
      '',
      'for w in ([1, 0, 0, 0], [1.0, 0.2, 3.0, 0.5]):   # BM25 only, learned',
      '    order = sorted(X, key=lambda d: score(d, w), reverse=True)',
      '    print(order, wrong_pairs(order))',
      '# [d1, d2, d3, d4] 3',
      '# [d3, d1, d4, d2] 0',
      '',
      '# production: retrieve 1,000 -> LTR top 100 -> cross-encoder top 10'
    ].join('\n'),
    html:
      L.item('q', 20, 6, 'クエリ: <b>waterproof jacket</b> · 第 1 段の候補', { cls: 'label' }) +
      L.item('hd', 20, 32, K.cell(40, '文書') + K.cell(0, '商品', 'g') + LT_F.map(function (f) { return K.cell(58, f, 'r'); }).join('') + K.cell(52, 'スコア', 'r') + K.cell(46, 'グレード', 'r'), { w: 600, h: 24, cls: 'tsrk-row tsrk-head' }) +
      LT_D.map(function (d, i) {
        return L.item(d.id, 20, 60 + 40 * i, K.cell(40, '<span class="tsrk-id">' + d.id + '</span>') + K.cell(0, d.t, 'g') +
          d.x.map(function (v, j) { return K.cell(58, '', 'r m', L.id(d.id + 'x' + j)); }).join('') + K.cell(52, '', 'r b', L.id(d.id + 's')) + K.cell(46, String(d.g), 'r b'),
        { w: 600, h: 34, cls: 'tsrk-row gray' });
      }).join('') +
      L.item('w', 640, 32, '<div class="hd">重み</div>' + LT_F.map(function (f, i) { return '<div class="tsrk-kv"><i>' + f + '</i><b id="' + L.id('w' + i) + '"></b></div>'; }).join(''), { w: 140, cls: 'tsrk-card blue' }) +
      L.item('pairs', 640, 196, '<div class="tsrk-kv"><i>逆順のペア</i><b id="' + L.id('pv') + '"></b></div>', { w: 140, cls: 'tsrk-card red' }) +
      LT_FUN.map(function (f, i) {
        return L.item('k' + i, 60 + i * 50, 40 + i * 58, '<b class="tsrk-lt-n">' + f[0] + '</b><span>' + f[1] + '</span>', { w: 680 - i * 100, h: 46, cls: 'tsrk-card tsrk-lt-fun ' + ['gray', 'blue', 'purple', 'green'][i] });
      }).join('') +
      L.note('note', 20, 290, 760) +
      L.moral('moral', 398, '最初は安く広く、最後は賢く絞る'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5], say: '第 1 段の検索 (BM25、ベクトル、またはその両方) が候補を返します。評価者のグレードでは d3 が最良の答えで、d2 は<b>売り切れ</b>です。', run: ltR(0), wait: 3600 },
      { line: [0, 1, 2, 3, 4], say: '各候補を<b>特徴量</b>で表します。BM25 スコア、商品名が一致するか、クリック率、在庫があるか。', run: ltR(1), wait: 3600 },
      { line: [7, 8, 14, 15, 16, 17], say: '重み 1, 0, 0, 0 は「BM25 のみ」という意味です。売り切れのジャケットが 2 位、最良の答えが 3 位です。', run: ltR(2), wait: 3400 },
      { line: [10, 11, 12, 17], say: '<b>順序が逆のペア</b>、つまり低いグレードが高いグレードより上にある組を数えます。6 組中 3 組が逆です。ペアワイズ学習はこれを 0 にしようとします。', run: ltR(3), wait: 3800 },
      { line: [14], say: '学習は何千ものクエリで逆順のペアを直すように重みを調整します。クリック率と在庫がとても重要だと分かります。', run: ltR(4), wait: 3600 },
      { line: [15, 16, 18], say: '再計算して並べ替えると d3, d1, d4, d2。<b>逆順のペアはありません</b>。モデルは BM25 に見えなかったものを学びました。', run: ltR(5), wait: 3400 },
      { line: [8], say: '重みの一次式は最も単純な学習器です。本番システムでは LambdaMART などの<b>勾配ブースティング木</b>が多く使われ、特徴量同士の組み合わせも捉えます。', run: ltR(6), wait: 3800 },
      { line: [20], say: '高度なモデルは遅いので、ランキングは<b>カスケード</b>で実行します。安価な検索が数百万件を 1,000 件に絞り、LTR モデルが 100 件を並べ替え、クロスエンコーダーが上位 10 件を並べます。', run: ltR(7), wait: 4000 },
      { line: [20], say: '各段は、自分が扱う長さのリストで良ければ十分です。カスケード全体を nDCG で測り、レイテンシを予算と比べます。', run: ltR(8), wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dense-retrieval': {
      facts: [['埋め込み', 'テキストの意味を表す数値のベクトル。学習済みモデルが出力する'],
        ['コサイン類似度', '2 つのベクトルの内積をそれぞれの長さで割った値。1 = 同じ方向'],
        ['バイエンコーダー', 'クエリと文書を別々に埋め込むので、文書は前もって埋め込んでおける'],
        ['ANN / HNSW', '近似最近傍探索。HNSW は階層化された近傍グラフをたどる']],
      pitfalls: ['文書とクエリを別のモデルやバージョンで埋め込むこと。ベクトルが噛み合わなくなります。',
        '正確な識別子 (SKU、エラーコード、部品番号) をベクトルに任せること。それらにはキーワードの経路を残しましょう。',
        '埋め込みモデルを変えたのに、コレクション全体を埋め込み直さないこと。',
        'ANN の設定を速さだけで調整し、失う再現率を一度も測らないこと。'],
      uses: ['意味による商品検索・文書検索、「似た商品」、重複の検出。',
        'RAG システムの検索段階。BM25 と組み合わせることが多い。'],
      interview: [{ q: 'なぜ検索にはバイエンコーダー、再ランキングにはクロスエンコーダーを使うのですか?', a: 'バイエンコーダーなら文書ベクトルを事前に計算できるので、検索は 1 回の最近傍探索で済みます。クロスエンコーダーはクエリと文書を一緒に読むので精度は高いものの、数百万件には遅すぎます。そのため短いリストの再ランキングだけに使います。' },
        { q: 'ANN インデックスは何を犠牲にしますか?', a: '再現率の一部です。調べるベクトルを大幅に減らす代わりに、本当の最近傍をいくつか取りこぼすことがあります。HNSW の探索幅などのパラメーターでこのトレードオフを調整します。' }]
    },
    'hybrid-rrf': {
      facts: [['ハイブリッド検索', '疎 (キーワード) と密 (ベクトル) の検索を実行し、結果を統合すること'],
        ['RRF', 'リスト全体で score(d) = Σ 1 ÷ (k + rank_d)。k = 60 が一般的な既定値'],
        ['スコア合成', '各リストのスコアを正規化 (例: min-max) し、重み α を付けて足す'],
        ['再現率と適合率', '融合で再現率を上げ、その後の再ランキングで適合率を取り戻す']],
      pitfalls: ['BM25 とコサインの生スコアを足すこと。片方の検索が気付かないうちに支配します。',
        'とても長いリストを融合すること。深い位置の質の低い結果が雑音になります。各リストの上位 50〜100 件を融合しましょう。',
        '合成の重み α を評価セットではなく感覚で決めること。'],
      uses: ['「sneakers」(意味) と「A-1042」(正確なコード) の両方に対応すべき商品検索。',
        '正しい箇所を取りこぼすとモデルが答えられない、RAG の検索。'],
      interview: [{ q: 'RRF はなぜスコアの正規化なしで機能するのですか?', a: '各リストでの文書の順位だけを使うので、元のスコアの尺度が出会うことがありません。複数の検索で上位に入った文書が最も多くの点を集めます。' }]
    },
    'learning-to-rank': {
      facts: [['特徴量', 'クエリと文書の組を表す数値: テキストスコア、人気、新しさ、価格、在庫'],
        ['ポイントワイズ / ペアワイズ / リストワイズ', '個々のグレード、順序付きのペア、順位付きリスト全体のどれで学習するか'],
        ['LambdaMART', 'nDCG 型の目的関数でランキングを学ぶ、広く使われる勾配ブースティング木の手法'],
        ['カスケード', '全件には安価な検索を、上位候補だけに高価なモデルを使う構成']],
      pitfalls: ['学習時と本番で特徴量の計算方法が違うこと (学習と推論のずれ)。',
        'ラベルの漏れ: クリックや購入の後でしか分からない特徴量を使うこと。',
        '人気の特徴量が昨日の勝者を固定し、新しい商品が一度も表示されないこと。'],
      uses: ['EC、求人、旅行、アプリストアの検索での再ランキング。',
        'Elasticsearch と OpenSearch にはランキング学習のプラグインがあり、Solr には LTR モジュールが組み込まれています。'],
      interview: [{ q: 'なぜすべての文書をモデルでスコア付けせず、上位 100 件だけを再ランキングするのですか?', a: 'モデルの特徴量と推論は高価です。安価な第 1 段が上位数百件の中に良い候補をほぼすべて見つけているので、モデルはユーザーに見えるものが変わる部分に時間を使います。' }]
    }
  });
})();
