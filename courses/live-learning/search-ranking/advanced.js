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
    '<text x="330" y="242" text-anchor="end">dimension 1</text><text x="46" y="16">dimension 2</text>' +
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
    ['red', 'BM25 for <b>sneakers</b>: 0 results. No product title contains that word.'],
    ['blue', 'Each title becomes a vector. Titles with similar meaning land in similar directions.'],
    ['amber', 'The query is embedded by the <b>same model</b>, so it lands in the same space.'],
    ['blue', 'cos = (a · b) ÷ (|a| × |b|). 1 means the same direction; 0 means unrelated.'],
    ['blue', 'Similarity to the query for every title, computed from the vectors above.'],
    ['green', 'Top 2: running shoes and trail running shoes, found without sharing a single word with the query.'],
    ['red', 'But rank 3 is a <b>sneaker cleaner</b>: close in meaning, wrong product. And a part code such as A-1042 has no “meaning” for the model to place.'],
    ['purple', 'Exact search compares the query with every vector. ANN indexes such as HNSW visit only a small neighbourhood, trading a little recall for speed.'],
    ['purple', 'Exact search compares the query with every vector. ANN indexes such as HNSW visit only a small neighbourhood, trading a little recall for speed.']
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
    level: 'adv', id: 'dense-retrieval', title: 'Embeddings and Vector Search', pillar: 'Semantic search', file: 'dense.py',
    tag: 'An <b>embedding model</b> turns text into a vector so that similar meanings point the same way. Search becomes “find the nearest vectors”, which fixes <b>vocabulary mismatch</b> and brings new mistakes of its own.',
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
      E.item('q', 20, 6, 'Query: <b>sneakers</b>', { cls: 'label' }) +
      E.item('bm', 20, 40, '<div class="hd">Keyword search (BM25)</div>0 results. The catalogue says “running shoes” and “trainers”; the shopper says “sneakers”.', { w: 360, cls: 'tsrk-card red' }) +
      E.item('ch', 20, 28, deChart, { w: 340, h: 290, cls: 'tsrk-chart' }) +
      E.item('fx', 400, 34, 'cos(a, b) = a · b ÷ (|a| × |b|)', { w: 380, cls: 'tsrk-formula' }) +
      E.item('hd', 400, 84, K.cell(0, 'Title', 'g') + K.cell(120, 'Similarity to query', 'r'), { w: 380, h: 24, cls: 'tsrk-row tsrk-head' }) +
      DE_D.map(function (d, i) {
        return E.item('r' + i, 400, 112 + 34 * i, K.cell(150, d.t) + '<span class="tsrk-bar"><i id="' + E.id('r' + i + 'b') + '"></i></span><span class="tsrk-val" id="' + E.id('r' + i + 's') + '"></span>',
          { w: 380, h: 28, cls: 'tsrk-row blue' });
      }).join('') +
      E.note('note', 20, 330, 760) +
      E.moral('moral', 398, 'Vectors find meaning; keywords find exact words'),
    steps: [
      { line: [7], say: 'A shopper types <b>sneakers</b>. The catalogue calls them running shoes and trainers. Keyword search finds <b>nothing</b>: this is vocabulary mismatch.', run: deR(0), wait: 3600 },
      { line: [1, 2, 3, 4, 5, 6], say: 'An <b>embedding model</b> turns each title into a vector of numbers. It was trained so that texts with similar meaning get vectors that point in similar directions.', run: deR(1), wait: 3800 },
      { line: [7], say: 'The query goes through the <b>same model</b>. Here we draw two dimensions; real models use hundreds, but the idea is the same.', run: deR(2), wait: 3400 },
      { line: [9, 10, 11], say: 'Closeness is usually measured by <b>cosine similarity</b>: the angle between two vectors. A small angle means a similar meaning.', run: deR(3), wait: 3400 },
      { line: [13], say: 'Compute the cosine between the query and every title. The two shoe titles score above 0.95; the rain jacket only 0.403.', run: deR(4), wait: 3400 },
      { line: [14, 15, 16, 17], say: 'Sort by similarity: the shoes come first. Vector search found them with <b>no word in common</b> with the query.', run: deR(5), wait: 3400 },
      { line: [18], say: 'The weak spot: a <b>sneaker cleaner</b> sits close by, because the model knows the topic, not the product type. Exact codes, sizes and model numbers are worse still.', run: deR(6), wait: 3800 },
      { line: [20], say: 'With millions of vectors, comparing every one is too slow. <b>Approximate nearest neighbour</b> (ANN) indexes such as HNSW search a graph of neighbours and miss a few true matches in return.', run: deR(7), wait: 3800 },
      { line: [0], say: 'Dense retrieval and BM25 fail on different queries. The next lesson combines them.', run: deR(8), wait: 3200 }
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
    ['gray', 'BM25 found four products that contain the query words. Its scores have no upper limit.'],
    ['gray', 'Vector search found four products by meaning. Cosine scores sit between −1 and 1.'],
    ['red', 'Adding raw scores: 12.4 + 0.81 for A, and the vector side barely moves anything. The order is just BM25’s.'],
    ['blue', 'RRF ignores the scores and uses only the <b>ranks</b>: score(d) = Σ 1 ÷ (k + rank), with k = 60.'],
    ['blue', 'A: rank 1 in BM25 and rank 2 in vectors → 1/61 + 1/62 = <b>0.0325</b>'],
    ['green', 'Fused order: A, C, B, E, D, F. Products found by <b>both</b> retrievers rise to the top.'],
    ['green', 'C was only third for BM25 but first for vectors, so it moves up to 2. B, the laces, matched words but not meaning, and drops.'],
    ['purple', 'A bigger k flattens the gap between rank 1 and rank 10. k = 60 is the usual default; weighted score blends need per-site tuning.'],
    ['purple', 'A bigger k flattens the gap between rank 1 and rank 10. k = 60 is the usual default; weighted score blends need per-site tuning.']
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
    a.text(H.id('fh'), k === 2 ? 'Raw score sum' : 'Reciprocal rank fusion');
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
    level: 'adv', id: 'hybrid-rrf', title: 'Hybrid Search and Rank Fusion', pillar: 'Hybrid', file: 'hybrid.py',
    tag: 'Run <b>keyword</b> and <b>vector</b> search side by side, then merge the two lists. <b>Reciprocal rank fusion</b> merges by rank alone, so it never has to compare BM25 scores with cosines.',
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
      H.item('q', 20, 6, 'Query: <b>light walking sneakers</b>', { cls: 'label' }) +
      hyList('bm', 20, 'Keyword search (BM25 score)', HY_BM, function (v) { return K.f(v, 1); }) +
      hyList('vc', 270, 'Vector search (cosine)', HY_VEC, function (v) { return K.f(v, 2); }) +
      H.item('fh', 530, 34, '', { w: 250, cls: 'label' }) +
      hyAll.map(function (d) {
        return H.item('f' + d, 530, 58, '<span class="tsrk-id">' + d + '</span>' + K.cell(0, HY_NAME[d], 'g') + K.cell(56, '', 'r b', H.id('f' + d + 's')), { w: 250, h: 34, cls: 'tsrk-row green' });
      }).join('') +
      H.item('fx', 20, 230, 'RRF(d) = Σ<sub>lists</sub> 1 ÷ (k + rank<sub>d</sub>), k = 60', { w: 480, cls: 'tsrk-formula' }) +
      H.note('note', 20, 302, 760) +
      H.moral('moral', 398, 'Merge by rank, and the two retrievers cover each other'),
    steps: [
      { line: [0], say: 'Keyword search returns four products with BM25 scores. B, a pack of laces, ranks high because its title contains “sneaker”.', run: hyR(0), wait: 3400 },
      { line: [1], say: 'Vector search returns its own four by meaning. E, “comfort trainers”, shares no word with the query but is a good answer.', run: hyR(1), wait: 3400 },
      { line: [3, 4, 5, 6], say: 'Why not add the scores? BM25 runs to 12 or more while cosines stay below 1, so the sum is simply the <b>BM25 order</b>.', run: hyR(2), wait: 3600 },
      { line: [8, 9, 10, 11, 12], say: '<b>Reciprocal rank fusion</b> (RRF) throws the scores away and uses <b>ranks</b>: each list gives a document 1 ÷ (k + rank).', run: hyR(3), wait: 3600 },
      { line: [12, 16], say: 'A is first for BM25 and second for vectors: 1/61 + 1/62 = <b>0.0325</b>. A document missing from a list simply gets nothing from it.', run: hyR(4), wait: 3600 },
      { line: [13, 15], say: 'Add up every document’s parts and sort: <b>A, C, B, E, D, F</b>. Agreement between the two retrievers counts most.', run: hyR(5), wait: 3400 },
      { line: [16], say: 'C jumps to second because vectors loved it. B, which only matched a word, drops behind it.', run: hyR(6), wait: 3400 },
      { line: [8], say: 'k controls how much the top ranks dominate. RRF needs no score calibration, which is why many search engines offer it as the built-in hybrid option.', run: hyR(7), wait: 3800 },
      { line: [15], say: 'Hybrid search is a strong default for product and document search, and for the retrieval step of RAG.', run: hyR(8), wait: 3200 }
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
  var LT_FUN = [['2,000,000', 'catalogue'], ['1,000', 'BM25 + vectors'], ['100', 'LTR model'], ['10', 'cross-encoder']];
  var ltFun = K.range(4).map(function (i) { return 'k' + i; });
  var ltNotes = [
    ['gray', 'Four candidates from the first-stage retriever, with the judges’ grades.'],
    ['blue', 'Each candidate becomes a row of <b>features</b>: text match, popularity, availability and more.'],
    ['red', 'Ranking by BM25 alone puts a sold-out jacket second and the best answer third.'],
    ['red', 'Pairs in the wrong order (a lower grade above a higher one): <b>3 of 6</b>.'],
    ['blue', 'Training finds weights that fix those pairs. Learned weights: 1.0 · 0.2 · 3.0 · 0.5'],
    ['green', 'New order d3, d1, d4, d2: <b>0 of 6</b> pairs wrong. The sold-out item sinks to the bottom.'],
    ['purple', 'Real systems use gradient-boosted trees (e.g. LambdaMART) over dozens to hundreds of features, trained on judgments or clicks.'],
    ['amber', 'Example latency budget: retrieve ~15 ms · LTR ~20 ms · cross-encoder ~60 ms, inside a 150 ms target.'],
    ['amber', 'Example latency budget: retrieve ~15 ms · LTR ~20 ms · cross-encoder ~60 ms, inside a 150 ms target.']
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
    a.text(L.id('pv'), (k >= 5 ? ltWrong(LT_W1) : ltWrong(LT_W0)) + ' of 6');
    K.tone(a, L.id('pairs'), k >= 5 ? 'green' : 'red');
    a.rm(L.ids(ltFun), 'glow');
    if (k === 7) a.add(L.id('k2'), 'glow');
  };
  var ltR = K.steps(ltDraw);

  S.push({
    level: 'adv', id: 'learning-to-rank', title: 'Learning to Rank and Re-ranking', pillar: 'Ranking models', file: 'ltr.py',
    tag: 'A text score is only one clue. <b>Learning to rank</b> combines many <b>features</b> into one score, trained so that better results come first, and runs only on the top candidates of a cheaper first stage.',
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
      L.item('q', 20, 6, 'Query: <b>waterproof jacket</b> · first-stage candidates', { cls: 'label' }) +
      L.item('hd', 20, 32, K.cell(40, 'Doc') + K.cell(0, 'Product', 'g') + LT_F.map(function (f) { return K.cell(58, f, 'r'); }).join('') + K.cell(52, 'score', 'r') + K.cell(46, 'grade', 'r'), { w: 600, h: 24, cls: 'tsrk-row tsrk-head' }) +
      LT_D.map(function (d, i) {
        return L.item(d.id, 20, 60 + 40 * i, K.cell(40, '<span class="tsrk-id">' + d.id + '</span>') + K.cell(0, d.t, 'g') +
          d.x.map(function (v, j) { return K.cell(58, '', 'r m', L.id(d.id + 'x' + j)); }).join('') + K.cell(52, '', 'r b', L.id(d.id + 's')) + K.cell(46, String(d.g), 'r b'),
        { w: 600, h: 34, cls: 'tsrk-row gray' });
      }).join('') +
      L.item('w', 640, 32, '<div class="hd">Weights</div>' + LT_F.map(function (f, i) { return '<div class="tsrk-kv"><i>' + f + '</i><b id="' + L.id('w' + i) + '"></b></div>'; }).join(''), { w: 140, cls: 'tsrk-card blue' }) +
      L.item('pairs', 640, 196, '<div class="tsrk-kv"><i>Wrong pairs</i><b id="' + L.id('pv') + '"></b></div>', { w: 140, cls: 'tsrk-card red' }) +
      LT_FUN.map(function (f, i) {
        return L.item('k' + i, 60 + i * 50, 40 + i * 58, '<b class="tsrk-lt-n">' + f[0] + '</b><span>' + f[1] + '</span>', { w: 680 - i * 100, h: 46, cls: 'tsrk-card tsrk-lt-fun ' + ['gray', 'blue', 'purple', 'green'][i] });
      }).join('') +
      L.note('note', 20, 290, 760) +
      L.moral('moral', 398, 'Cheap and wide first, smart and narrow last'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5], say: 'A first-stage retriever (BM25, vectors or both) returns candidates. The judges graded them: d3 is the best answer, d2 is <b>sold out</b>.', run: ltR(0), wait: 3600 },
      { line: [0, 1, 2, 3, 4], say: 'Describe each candidate with <b>features</b>: the BM25 score, whether the title matches, its click-through rate, whether it is in stock.', run: ltR(1), wait: 3600 },
      { line: [7, 8, 14, 15, 16, 17], say: 'Weights 1, 0, 0, 0 mean “BM25 only”. The sold-out jacket ranks second, the best answer third.', run: ltR(2), wait: 3400 },
      { line: [10, 11, 12, 17], say: 'Count <b>pairs in the wrong order</b>, where a lower grade sits above a higher one. Three of the six pairs are wrong. Pairwise training tries to drive this to zero.', run: ltR(3), wait: 3800 },
      { line: [14], say: 'Training adjusts the weights to fix wrong pairs across thousands of queries. Click-through rate and stock turn out to matter a lot.', run: ltR(4), wait: 3600 },
      { line: [15, 16, 18], say: 'Re-score and sort: d3, d1, d4, d2. <b>No pair is wrong</b>. The model learned what BM25 could not see.', run: ltR(5), wait: 3400 },
      { line: [8], say: 'A straight line of weights is the simplest learner. Production systems usually use <b>gradient-boosted trees</b> such as LambdaMART, which also capture feature interactions.', run: ltR(6), wait: 3800 },
      { line: [20], say: 'Rich models are slow, so ranking runs as a <b>cascade</b>: a cheap retriever narrows millions to a thousand, the LTR model re-ranks a hundred, a cross-encoder orders the top ten.', run: ltR(7), wait: 4000 },
      { line: [20], say: 'Each stage only has to be good at its own size of list. Measure the whole cascade with nDCG and its latency against a budget.', run: ltR(8), wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dense-retrieval': {
      facts: [['Embedding', 'A vector of numbers that represents a text’s meaning, produced by a trained model'],
        ['Cosine similarity', 'Dot product of two vectors divided by their lengths; 1 = same direction'],
        ['Bi-encoder', 'Embeds query and documents separately, so documents can be embedded ahead of time'],
        ['ANN / HNSW', 'Approximate nearest-neighbour search; HNSW walks a layered graph of neighbours']],
      pitfalls: ['Embedding documents and queries with different models or model versions: the vectors no longer line up.',
        'Expecting vectors to handle exact identifiers (SKUs, error codes, part numbers); keep a keyword path for those.',
        'Changing the embedding model without re-embedding the whole collection.',
        'Tuning ANN settings for speed alone and never measuring the recall you lose.'],
      uses: ['Semantic product and document search, “more like this” and duplicate detection.',
        'The retrieval step of RAG systems, often combined with BM25.'],
      interview: [{ q: 'Why is a bi-encoder used for retrieval and a cross-encoder for re-ranking?', a: 'A bi-encoder lets you pre-compute document vectors, so retrieval is one nearest-neighbour search. A cross-encoder reads query and document together, which is more accurate but too slow for millions of documents, so it only re-ranks a short list.' },
        { q: 'What does an ANN index trade away?', a: 'Some recall: it may miss a few true nearest neighbours in exchange for searching far fewer vectors. Parameters such as HNSW’s search breadth control the trade-off.' }]
    },
    'hybrid-rrf': {
      facts: [['Hybrid search', 'Running sparse (keyword) and dense (vector) retrieval and merging the results'],
        ['RRF', 'score(d) = Σ 1 ÷ (k + rank_d) over the lists; k = 60 is a common default'],
        ['Score blend', 'Normalise each list’s scores (e.g. min-max) and add them with a weight α'],
        ['Recall vs precision', 'Fusion raises recall; a re-ranker afterwards restores precision']],
      pitfalls: ['Adding raw BM25 and cosine scores, so one retriever silently dominates.',
        'Fusing very long lists: deep, low-quality results add noise; fuse the top 50–100 of each.',
        'Choosing a blend weight α by feel instead of on a judgment set.'],
      uses: ['Product search that must handle both “sneakers” (meaning) and “A-1042” (exact code).',
        'RAG retrieval, where missing the right passage means the model cannot answer.'],
      interview: [{ q: 'Why does RRF work without score normalisation?', a: 'It only uses each document’s rank in each list, so the scales of the underlying scores never meet. Documents ranked well by several retrievers collect the most points.' }]
    },
    'learning-to-rank': {
      facts: [['Features', 'Numbers describing a query–document pair: text scores, popularity, freshness, price, stock'],
        ['Pointwise / pairwise / listwise', 'Train on single grades, on ordered pairs, or on whole ranked lists'],
        ['LambdaMART', 'A widely used gradient-boosted tree method for ranking with an nDCG-style objective'],
        ['Cascade', 'Cheap retrieval over everything, expensive models only on the top candidates']],
      pitfalls: ['Features computed differently in training and in production (training–serving skew).',
        'Leaking the label: using a feature that is only known after the click or purchase.',
        'Letting popularity features lock in yesterday’s winners so new items never get seen.'],
      uses: ['Re-ranking in e-commerce, job, travel and app-store search.',
        'Elasticsearch and OpenSearch have learning-to-rank plugins; Solr has a built-in LTR module.'],
      interview: [{ q: 'Why re-rank only the top 100 instead of scoring every document with the model?', a: 'The model’s features and inference are expensive. A cheap first stage already finds nearly all good candidates in its top few hundred, so the model spends its time where it changes what users see.' }]
    }
  });
})();
