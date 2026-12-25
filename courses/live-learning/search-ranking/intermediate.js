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
    ['gray', 'Ten results, in the order the engine returned them. Nobody has judged them yet.'],
    ['blue', 'A judge marks each result for this query: relevant (green) or not (gray). 4 of the 10 are relevant.'],
    ['blue', 'Precision@5 = relevant in the top 5 ÷ 5 = 3 ÷ 5 = <b>0.60</b>'],
    ['blue', 'Recall@5 = relevant in the top 5 ÷ all relevant = 3 ÷ 5 = <b>0.60</b>'],
    ['amber', 'k = 10: precision falls to 0.40, recall rises to 0.80. Looking deeper finds more, with more noise.'],
    ['green', 'The first relevant result is at rank 1, so the reciprocal rank (RR) is 1 ÷ 1 = <b>1.0</b>.'],
    ['blue', 'MRR = the mean of RR over many queries: (1.0 + 0.333 + 0.5) ÷ 3 = <b>0.611</b>'],
    ['purple', 'Choose k from the screen: if a phone shows 4 results above the fold, P@4 matters more than P@10.'],
    ['purple', 'Choose k from the screen: if a phone shows 4 results above the fold, P@4 matters more than P@10.']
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
      a.text(P.id('r' + i + 'v'), k >= 1 ? (j ? 'relevant' : '—') : '');
      if (k >= 2 && i >= kk) a.add(id, 'dim');
      if (k === 5 && i === 0) a.add(id, 'glow');
    });
    a.move(P.id('cut'), 20, PR_Y(kk) - 4);
    a.text(P.id('cutl'), 'cut-off k = ' + kk);
    a.text(P.id('k1'), k >= 2 ? prAt(kk) + ' ÷ ' + kk + ' = ' + K.f(prAt(kk) / kk, 2) : '');
    a.text(P.id('k2'), k >= 3 ? prAt(kk) + ' ÷ ' + PR_R + ' = ' + K.f(prAt(kk) / PR_R, 2) : '');
    a.text(P.id('k3'), k >= 5 ? '1 ÷ 1 = 1.0' : '');
    a.rm(P.ids(['k1', 'k2', 'k3']), 'on');
    K.tone(a, P.id('m'), k === 4 ? 'amber' : 'blue');
    a.text(P.id('mm'), k >= 6 ? K.f(PR_MRR) : '');
  };
  var prR = K.steps(prDraw);

  S.push({
    level: 'mid', id: 'precision-recall', title: 'Precision, Recall and MRR', pillar: 'Evaluation', file: 'metrics.py',
    tag: 'To improve search you must measure it. With <b>judged results</b> you can count how much of the top is relevant (<b>precision</b>), how much of the relevant set you found (<b>recall</b>) and how soon the first good hit appears (<b>MRR</b>).',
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
      P.item('q', 20, 6, 'Query: <b>trail shoes</b> · top 10 results', { cls: 'label' }) +
      PR_T.map(function (t, i) {
        return P.item('r' + i, 20, PR_Y(i), K.cell(28, String(i + 1), 'b') + K.cell(0, t, 'g') + K.cell(74, '', 'r', P.id('r' + i + 'v')), { w: 340, h: 25, cls: 'tsrk-row gray' });
      }).join('') +
      P.item('cut', 20, PR_Y(5) - 4, '<span class="tsrk-pr-cutl" id="' + P.id('cutl') + '"></span>', { w: 340, h: 2, cls: 'tsrk-pr-cut' }) +
      P.item('m', 390, 34, '<div class="hd">Metrics for this query</div>' + prKv('k1', 'Precision@k') + prKv('k2', 'Recall@k') + prKv('k3', 'Reciprocal rank'), { w: 390, cls: 'tsrk-card blue' }) +
      P.item('miss', 390, 176, 'Relevant but not in the top 10: <b>winter trail shoes</b> at rank 14. Recall counts it; precision cannot see it.', { w: 390, cls: 'tsrk-card amber' }) +
      P.item('mrr', 390, 176, '<div class="hd">MRR over three queries</div>' +
        '<div class="tsrk-kv"><i>trail shoes: first hit at rank 1</i><b>1.000</b></div>' +
        '<div class="tsrk-kv"><i>rain jacket: first hit at rank 3</i><b>0.333</b></div>' +
        '<div class="tsrk-kv"><i>wool socks: first hit at rank 2</i><b>0.500</b></div>' +
        '<div class="tsrk-kv"><i>Mean reciprocal rank</i><b id="' + P.id('mm') + '"></b></div>', { w: 390, cls: 'tsrk-card purple' }) +
      P.note('note', 20, 338, 760) +
      P.moral('moral', 398, 'Judge results, then count: precision, recall, MRR'),
    steps: [
      { line: [0], say: 'The query <b>trail shoes</b> returns ten products. Is this a good result page? A feeling is not enough; we need a number we can track.', run: prR(0), wait: 3200 },
      { line: [0, 1], say: 'A person <b>judges</b> each result for this query: relevant or not. A list of queries with judged results is a <b>judgment set</b>, the ruler for everything that follows.', run: prR(1), wait: 3800 },
      { line: [3, 4, 9], say: '<b>Precision@k</b>: of the top k results, how many are relevant? In the top 5 there are 3, so P@5 = <b>0.60</b>.', run: prR(2), wait: 3400 },
      { line: [1, 6, 7, 9], say: '<b>Recall@k</b>: of all relevant items, how many made the top k? The catalogue has 5; one sits at rank 14. R@5 = 3 ÷ 5 = <b>0.60</b>.', run: prR(3), wait: 3800 },
      { line: [10], say: 'Move the cut-off to 10: P@10 = <b>0.40</b> but R@10 = <b>0.80</b>. The two pull in opposite directions, so always say which k you report.', run: prR(4), wait: 3800 },
      { line: [12, 13, 14, 15, 16], say: '<b>Reciprocal rank</b> only cares about the first relevant result: 1 ÷ its rank. Here it is rank 1, so RR = <b>1.0</b>. Good for “find the one right answer” searches.', run: prR(5), wait: 3800 },
      { line: [18, 19, 20], say: 'Average RR over many queries to get <b>MRR</b>. First hits at ranks 1, 3 and 2 give (1 + 0.333 + 0.5) ÷ 3 = <b>0.611</b>.', run: prR(6), wait: 3600 },
      { line: [3, 4], say: 'Pick k from how people see the page. On a phone that shows four products, a relevant item at rank 9 is almost invisible.', run: prR(7), wait: 3600 },
      { line: [0], say: 'These metrics treat a result as simply relevant or not. The next lesson adds <b>grades</b>, because a perfect match beats a merely related one.', run: prR(8), wait: 3400 }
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
    ['gray', 'Grades: 3 perfect · 2 good · 1 related · 0 not relevant'],
    ['blue', 'Gain = 2<sup>grade</sup> − 1, so a grade 3 is worth 7 and a grade 1 only 1. Great results count much more.'],
    ['blue', 'Discount = 1 ÷ log₂(rank + 1): rank 1 counts in full, rank 2 counts 0.631, rank 5 counts 0.387.'],
    ['blue', 'DCG@5 = 3.000 + 4.417 + 0 + 0.431 + 1.161 = <b>9.008</b>'],
    ['amber', 'The ideal order of these grades is 3, 2, 2, 1, 0, which gives IDCG@5 = <b>10.823</b>.'],
    ['green', 'nDCG@5 = 9.008 ÷ 10.823 = <b>0.832</b>. 1.0 would mean the best possible order.'],
    ['green', 'Ranker B: grades 3, 2, 1, 2, 0 → nDCG@5 = <b>0.987</b>. B puts the perfect match first.'],
    ['purple', 'Average nDCG over hundreds of queries before you call a ranker better. One query proves nothing.'],
    ['purple', 'Average nDCG over hundreds of queries before you call a ranker better. One query proves nothing.']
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
    a.text(N.id('rk'), k >= 6 ? 'Ranker B' : 'Ranker A');
    K.tone(a, N.id('sum'), k >= 5 ? 'green' : 'blue');
  };
  var ndR = K.steps(ndDraw);

  S.push({
    level: 'mid', id: 'ndcg', title: 'Graded Relevance and nDCG', pillar: 'Evaluation', file: 'ndcg.py',
    tag: '<b>nDCG</b> rewards putting the <b>best</b> results at the <b>top</b>: each result’s grade becomes a gain, lower ranks are discounted, and the total is divided by the best possible order.',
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
      N.item('q', 20, 6, 'Query: <b>waterproof trail shoes</b> · <b id="' + N.id('rk') + '">Ranker A</b>', { cls: 'label' }) +
      N.item('hd', 20, 32, K.cell(36, 'Rank') + K.cell(0, 'Result', 'g') + K.cell(52, 'Grade', 'r') + K.cell(52, 'Gain', 'r') + K.cell(76, 'Discount', 'r') + K.cell(76, 'Gain × disc', 'r'), { w: 560, h: 24, cls: 'tsrk-row tsrk-head' }) +
      K.range(5).map(function (i) {
        return N.item('r' + i, 20, 60 + i * 42, K.cell(36, String(i + 1), 'b') + K.cell(0, '<span id="' + N.id('r' + i + 'n') + '"></span>', 'g') +
          K.cell(52, '', 'r b', N.id('r' + i + 'g')) + K.cell(52, '', 'r m', N.id('r' + i + 'a')) + K.cell(76, '', 'r m', N.id('r' + i + 'd')) + K.cell(76, '', 'r b', N.id('r' + i + 'c')),
        { w: 560, h: 36, cls: 'tsrk-row gray' });
      }).join('') +
      N.item('sum', 600, 60, '<div class="hd">Score</div>' +
        '<div class="tsrk-kv"><i>DCG@5</i><b id="' + N.id('s1') + '"></b></div>' +
        '<div class="tsrk-kv"><i>IDCG@5</i><b id="' + N.id('s2') + '"></b></div>' +
        '<div class="tsrk-kv"><i>nDCG@5</i><b id="' + N.id('s3') + '"></b></div>', { w: 180, cls: 'tsrk-card blue' }) +
      N.note('note', 20, 290, 760) +
      N.moral('moral', 398, 'Best results at the top, measured on many queries'),
    steps: [
      { line: [1], say: 'Now the judge gives <b>grades</b> from 0 to 3 instead of yes or no. Ranker A’s top 5 has a perfect match, but at rank 2.', run: ndR(0), wait: 3400 },
      { line: [3, 4], say: 'Turn each grade into a <b>gain</b> of 2<sup>grade</sup> − 1. A perfect result (7) is worth far more than a loosely related one (1).', run: ndR(1), wait: 3400 },
      { line: [6, 7], say: 'People read from the top, so lower ranks are <b>discounted</b> by 1 ÷ log₂(rank + 1). Rank 1 keeps it all; rank 5 keeps only 0.387.', run: ndR(2), wait: 3600 },
      { line: [9, 10, 14], say: 'Add up gain × discount for every rank: <b>DCG@5 = 9.008</b>. On its own this number is hard to read, because it depends on the query.', run: ndR(3), wait: 3600 },
      { line: [12, 14], say: 'So compute the best possible DCG for the same grades: sort them 3, 2, 2, 1, 0. That <b>ideal DCG</b> is 10.823.', run: ndR(4), wait: 3400 },
      { line: [13, 15], say: '<b>nDCG = DCG ÷ IDCG = 0.832</b>. It is always between 0 and 1, so you can average it across queries.', run: ndR(5), wait: 3400 },
      { line: [17, 18], say: 'Ranker B puts the perfect match first and gets <b>0.987</b>. Same items, better order, higher score: exactly what we want a metric to show.', run: ndR(6), wait: 3600 },
      { line: [13], say: 'In practice you average nDCG@10 over a few hundred judged queries and compare rankers on the same set. A single query can mislead.', run: ndR(7), wait: 3600 },
      { line: [15, 18], say: 'nDCG is the standard offline metric for ranking. Next we use it to tune a real knob: field boosts.', run: ndR(8), wait: 3200 }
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
    ['gray', 'Query <b>waterproof jacket</b>. Each product has a title field and a description field.'],
    ['blue', 'The engine scores each field with BM25 on its own. Title scores (left) and description scores (right).'],
    ['amber', 'Equal weights: d2 wins on a long description that repeats “waterproof”.'],
    ['blue', 'The judges disagree: d1 is the perfect match (grade 3). nDCG@4 with equal weights = <b>0.858</b>.'],
    ['green', 'Title weight 3: d1 moves to the top. nDCG@4 = <b>1.000</b>.'],
    ['green', 'Title weight 3: d1 moves to the top. nDCG@4 = <b>1.000</b>.'],
    ['red', 'Title weight 10: the <b>Jacket hanger</b> jumps to rank 2. nDCG@4 falls to 0.942.'],
    ['red', 'Too much weight on one field lets any short title that shares one word win.'],
    ['purple', 'Sweep the weight on the judgment set and keep the best plateau, here 2 to 3.'],
    ['purple', 'Sweep the weight on the judgment set and keep the best plateau, here 2 to 3.']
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
    level: 'mid', id: 'field-boosts', title: 'Fields, Boosts and Tuning', pillar: 'Tuning', file: 'boosts.py',
    tag: 'A match in the <b>title</b> usually means more than one in a long description. <b>Field boosts</b> say how much more, and the judgment set tells you when you have pushed too far.',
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
      B.item('q', 20, 6, 'Query: <b>waterproof jacket</b>', { cls: 'label' }) +
      B.item('hd', 20, 32, K.cell(40, 'Doc') + K.cell(0, 'Title', 'g') + K.cell(62, 'title', 'r') + K.cell(62, 'desc', 'r') + K.cell(66, 'score', 'r') + K.cell(56, 'grade', 'r'), { w: 500, h: 24, cls: 'tsrk-row tsrk-head' }) +
      FB_D.map(function (d, i) {
        return B.item(d.id, 20, 60 + 42 * i, K.cell(40, '<span class="tsrk-id">' + d.id + '</span>') + K.cell(0, d.t, 'g') +
          K.cell(62, '', 'r m', B.id(d.id + 't')) + K.cell(62, '', 'r m', B.id(d.id + 'd')) + K.cell(66, '', 'r b', B.id(d.id + 's')) + K.cell(56, '', 'r b', B.id(d.id + 'g')),
        { w: 500, h: 36, cls: 'tsrk-row blue' });
      }).join('') +
      B.item('fx', 540, 60, 'score = <b id="' + B.id('wv') + '">1</b> × title + desc', { w: 240, cls: 'tsrk-formula tsrk-fb-fx' }) +
      B.item('nd', 540, 120, '<div class="tsrk-kv"><i>nDCG@4</i><b id="' + B.id('nv') + '"></b></div>', { w: 240, cls: 'tsrk-card blue' }) +
      B.item('sw', 540, 120, '<div class="hd">nDCG@4 by title weight</div>', { w: 240, h: 170, cls: 'tsrk-card purple' }) +
      FB_W.map(function (ww, i) {
        return B.item('w' + i, 552, 156 + i * 26, K.cell(42, '× ' + ww, 'b') + '<span class="tsrk-bar"><i id="' + B.id('w' + i + 'b') + '"></i></span><span class="tsrk-val">' + K.f(FB_N[i]) + '</span>',
          { w: 216, h: 22, cls: 'tsrk-row gray tsrk-fb-bar' });
      }).join('') +
      B.note('note', 20, 300, 760) +
      B.moral('moral', 398, 'Boost the fields that matter, then let the metric decide'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'Products have <b>fields</b>: a short title and a long description. The query <b>waterproof jacket</b> matches them in different places.', run: fbR(0), wait: 3200 },
      { line: [0, 1, 2, 3, 4], say: 'The engine scores <b>each field separately</b> with BM25. d1 matches strongly in its title; d2 mostly in its description.', run: fbR(1), wait: 3400 },
      { line: [8, 9, 10, 15], say: 'Add the fields with equal weight: d2, a trail shell whose description says “waterproof” again and again, comes first.', run: fbR(2), wait: 3400 },
      { line: [6], say: 'The judges rate d1, the waterproof rain jacket, as the perfect answer. With equal weights nDCG@4 is <b>0.858</b>.', run: fbR(3), wait: 3400 },
      { line: [10, 16], say: 'Give the title a <b>boost</b> of 3 (written <code>title^3</code> in Lucene-style queries). d1 rises to the top.', run: fbR(4), wait: 3400 },
      { line: [16], say: 'nDCG@4 is now <b>1.000</b>: the order matches the judges exactly. A title match is strong evidence of what a product is.', run: fbR(5), wait: 3400 },
      { line: [17], say: 'More is not better. At <b>title^10</b> the Jacket hanger, a short title with the single word “jacket”, jumps to rank 2.', run: fbR(6), wait: 3600 },
      { line: [17], say: 'The boost now drowns the description, the only field that knows d3 and d2 are actually waterproof.', run: fbR(7), wait: 3400 },
      { line: [19, 20, 21], say: '<b>Sweep</b> the weight over the judgment set and read nDCG for each value. Weights 2 and 3 are best; pick a value on that plateau.', run: fbR(8), wait: 3800 },
      { line: [19, 20], say: 'Every ranking knob (boosts, k1, b, synonyms) gets the same treatment: change it, measure it on judged queries, keep it only if the metric agrees.', run: fbR(9), wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'precision-recall': {
      facts: [['Judgment set', 'Queries with results labelled by people (or carefully checked models); the ruler for offline evaluation'],
        ['Precision@k', 'Relevant results in the top k ÷ k'],
        ['Recall@k', 'Relevant results in the top k ÷ all relevant items for the query'],
        ['MRR', 'Mean of 1 ÷ rank of the first relevant result; suits navigational and question-answer searches']],
      pitfalls: ['Reporting precision without saying k, so two teams compare different numbers.',
        'Judging only the top results of the current ranker: a new ranker that finds unjudged good items looks worse. Pool results from several rankers before judging.',
        'Using MRR for shopping queries where people compare many results; it ignores everything after the first hit.'],
      uses: ['Release checks for search changes: the new ranker must not lower P@k or MRR on the judgment set.',
        'Retrieval quality checks in RAG systems: recall@k of the retriever limits what the model can answer.'],
      interview: [{ q: 'Why can recall be hard to measure in web-scale search?', a: 'You would need to know every relevant document in the collection. In practice teams estimate it by pooling the top results of several systems and judging the pool.' },
        { q: 'When would you prefer MRR over precision@10?', a: 'When the user needs one right answer, such as a known product page or a help article. MRR rewards putting that answer first and ignores the rest of the page.' }]
    },
    'ndcg': {
      facts: [['Graded relevance', 'Labels such as 0–3 instead of yes/no, so better matches count more'],
        ['Gain', 'Often 2^grade − 1 (exponential) or simply the grade (linear); say which you use'],
        ['Discount', '1 ÷ log₂(rank + 1): results lower down count less'],
        ['nDCG@k', 'DCG@k ÷ ideal DCG@k, between 0 and 1, comparable across queries']],
      pitfalls: ['Computing the ideal order only from the results you returned, not from all judged items, which can hide missed relevant items.',
        'Mixing the linear and exponential gain formulas between two reports.',
        'Declaring a winner from a small set of queries; small differences are often noise.'],
      uses: ['The standard offline metric for comparing rankers and learning-to-rank models.',
        'Many learning-to-rank methods (LambdaMART, for example) optimise an nDCG-style objective.'],
      interview: [{ q: 'Why normalise DCG?', a: 'Raw DCG depends on how many relevant items a query has, so it cannot be averaged across queries. Dividing by the ideal DCG puts every query on a 0–1 scale.' }]
    },
    'field-boosts': {
      facts: [['Field', 'A separately indexed part of a document: title, brand, description, tags'],
        ['Boost', 'A weight on a field or clause, e.g. title^3'],
        ['best_fields / most_fields', 'Elasticsearch multi_match modes: take the best field’s score, or add the fields’ scores'],
        ['Parameter sweep', 'Trying several values of a knob on the judgment set and choosing the best stable range']],
      pitfalls: ['Raising a boost until one complaint goes away, without checking the other queries.',
        'Huge boosts that let one field decide everything, so short titles win on a single word.',
        'Tuning on the same small set you report on; keep a held-out set of queries.'],
      uses: ['Product search: title, brand and category usually outweigh description and reviews.',
        'Site search: page titles and headings outweigh body text.'],
      interview: [{ q: 'How would you choose the title boost?', a: 'Build or reuse a judgment set, sweep the boost over a range, compute nDCG for each value, and pick a value in the middle of the best plateau. Then confirm with an online test.' }]
    }
  });
})();
