/* Applied AI track — Foundations lessons: framing a use case, recommendations, fraud detection.
 * Every lesson follows one fictional business from data to a decision to measurable value.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below (with checks that throw if they drift),
 * and every step sets its end state explicitly so fast-forward lands on the same picture as playback.
 * CSS: core.css (every class and element id prefixed ap1-). */
(function () {
  'use strict';
  var AND_J = ' and ';   /* list joiner; translated via force.json */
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
    { h: 'Business problem', t: 'Shelves run empty, so shoppers leave without buying', tn: 'red' },
    { h: 'Decision to improve', t: 'How many units each store orders per product, every week', tn: 'blue' },
    { h: 'Prediction needed', t: 'Next week’s demand for each product in each store', tn: 'purple' },
    { h: 'Data available', t: '2 years of daily sales, promotions and holidays', tn: 'gray' },
    { h: 'Success metric', t: 'Stock-out rate and lost sales in $, not model accuracy', tn: 'green' },
    { h: 'Simple baseline first', t: 'Order the average of the last 4 weeks', tn: 'amber' }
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
    level: 'core', id: 'use-case-framing', title: 'Framing an AI Use Case', pillar: 'Strategy', file: 'use_case.py',
    tag: 'Before any model, write down the <b>problem</b>, the <b>decision</b>, the <b>prediction</b>, the <b>data</b>, the <b>metric</b> and a <b>baseline</b>.',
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
      I('ap1-uct', 30, 8, 'AI use case canvas · <b>CornerMart</b> grocery stores', { cls: 'label hidden' }) +
      UC.map(function (c, k) {
        return I('ap1-uc' + k, UC_X(k), UC_Y(k), '<div class="ap1-ch"><b>' + (k + 1) + '</b><span>' + c.h + '</span></div>' +
          '<div class="ap1-cb" id="ap1-ucb' + k + '">?</div>', { w: 236, h: 86, cls: 'ap1-cell ap1-empty gray hidden' });
      }).join('') +
      I('ap1-uv', 30, 236, '<div class="hd">value at stake · per year</div>' +
        '<div class="field"><i>lost: ' + UV.stores + ' × ' + usd(UV.lostWeek) + ' × ' + UV.weeks + ' wk</i><b>' + usd(UV.lost) + '</b></div>' +
        '<div class="field"><i>profit at stake (' + UV.margin + '% margin)</i><b>' + usd(UV.stake) + '</b></div>' +
        '<div class="field"><i>net gain over baseline</i><b id="ap1-uvn">–</b></div>', { w: 360, cls: 'card blue hidden' }) +
      I('ap1-ubl', 410, 238, 'share of the <b>' + usd(UV.stake) + '</b> each option wins back', { cls: 'label hidden' }) +
      barRow('ap1-ub0', 410, 264, 360, 'baseline · ' + UV.baseRec + '%', 'amber') +
      barRow('ap1-ub1', 410, 300, 360, 'ML forecast · ' + UV.modelRec + '%', 'green') +
      barRow('ap1-ub2', 410, 336, 360, 'model running cost', 'red') +
      moral('ap1-ucm', 398, 'Frame the decision and its value first, then build the model'),
    steps: [
      { line: [0, 1, 2], say: 'Start with the <b>business problem</b>, not the model. CornerMart’s shelves run empty, and shoppers leave without buying.', run: function (a) {
        a.show('ap1-uct'); a.show(ucCells);
        ucFill(a, 1);
      }, wait: 2600 },
      { line: 3, say: 'Name the <b>decision</b> AI will improve. Here: how many units each store orders, every week.', run: function (a) {
        ucFill(a, 2);
      }, wait: 2400 },
      { line: 4, say: 'The <b>prediction</b> that feeds this decision: next week’s demand for each product in each store.', run: function (a) {
        ucFill(a, 3);
      }, wait: 2400 },
      { line: 5, say: 'Check that the <b>data</b> exists: two years of daily sales, promotions and holidays.', run: function (a) {
        ucFill(a, 4);
      }, wait: 2400 },
      { line: 6, say: 'Agree a <b>success metric</b> the business cares about: stock-outs and lost sales in dollars, not model accuracy.', run: function (a) {
        ucFill(a, 5);
      }, wait: 2600 },
      { line: [7, 10, 11], say: 'Build a <b>simple baseline</b> first: order the average of the last 4 weeks. Any model must beat it.', run: function (a) {
        ucFill(a, 6);
      }, wait: 2600 },
      { line: [13, 14, 15, 16], say: 'Rough value: ' + UV.stores + ' stores × ' + usd(UV.lostWeek) + ' × ' + UV.weeks + ' weeks = <b>' + usd(UV.lost) +
        '</b> lost sales. At a ' + UV.margin + '% margin, <b>' + usd(UV.stake) + '</b> of profit is at stake.', run: function (a) {
        a.rm(ucCells, 'glow');
        a.show('ap1-uv');
        a.text('ap1-uvn', '–');
      }, wait: 3000 },
      { line: [17, 18], say: 'The baseline wins back ' + UV.baseRec + '% (<b>' + usd(UV.base) + '</b>). A good forecast might win back ' + UV.modelRec + '% (<b>' +
        usd(UV.model) + '</b>).', run: function (a) {
        a.show('ap1-ubl ap1-ub0 ap1-ub1');
        a.later(300, function () {
          bar(a, 'ap1-ub0', UV.base / UV.scale, usd(UV.base));
          bar(a, 'ap1-ub1', UV.model / UV.scale, usd(UV.model));
        });
      }, wait: 3000 },
      { line: [19, 20, 21], say: 'The model costs ' + usd(UV.cost) + ' a year to run. Net gain over the baseline: ' + usd(UV.model) + ' − ' + usd(UV.base) +
        ' − ' + usd(UV.cost) + ' = <b>' + usd(UV.net) + '</b>. Worth a pilot.', run: function (a) {
        a.show('ap1-ub2');
        a.later(300, function () {
          bar(a, 'ap1-ub2', UV.cost / UV.scale, usd(-UV.cost));
          a.set('ap1-uvn', usd(UV.net) + ' → pilot');
          tone(a, 'ap1-uv', 'green'); a.add('ap1-uv', 'glow');
        });
      }, wait: 3200 },
      { line: [1, 6, 7], say: 'A clear decision, a business metric and a baseline turn “let’s use AI” into a project you can measure.', run: function (a) {
        a.rm('ap1-uv', 'glow');
        a.show('ap1-ucm');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Recommendations ======================= */
  /* TrailShop, a fictional outdoor store. Rows = shoppers, columns = products, 1 = bought. */
  var RC_IT = ['tent', 'bag', 'lamp', 'mat', 'bottle'];
  var RC_FULL = ['Tent', 'Sleeping bag', 'Headlamp', 'Yoga mat', 'Water bottle'];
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
    level: 'core', id: 'recommendations', title: 'Recommendations', pillar: 'Personalisation', file: 'recommend.py',
    tag: '“People who bought X also bought Y”: compare products by <b>who bought them</b>, score what a shopper has not seen, and show the <b>top N</b>.',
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
      I('ap1-rlt', 30, 6, '<b>TrailShop</b> purchases · 1 = bought', { cls: 'label hidden' }) +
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
      I('ap1-rf', 390, 30, '<div class="hd">“bought a lamp, also bought a bag”</div>' +
        '<div class="field"><i>bought both (U' + RC_BOTH.map(function (u) { return u + 1; }).join(', U') + ')</i><b>' + RC_CO(2, 1) + '</b></div>' +
        '<div class="field"><i>cosine = ' + RC_CO(2, 1) + ' / (√' + RC_POP[2] + ' × √' + RC_POP[1] + ')</i><b id="ap1-rfv">–</b></div>', { w: 380, cls: 'card blue hidden' }) +
      I('ap1-rc', 390, 30, '<div class="hd">new shopper → cold start</div>' +
        '<div class="field"><i>no history, so S @ user</i><b>all 0</b></div>' +
        '<div class="field"><i>fall back to best sellers</i><b id="ap1-rcv">–</b></div>', { w: 380, cls: 'card purple hidden' }) +
      I('ap1-rtb', 390, 146, '<div class="ap1-tr ap1-th"><span>not yet bought</span><span>≈ lamp</span><span>≈ bottle</span><span>score</span></div>' +
        RC_CAND.map(function (j) {
          return '<div class="ap1-tr" id="' + rcTab(j) + '"><span>' + RC_FULL[j] + '</span><span id="' + rcTab(j) + 'a">–</span><span id="' + rcTab(j) + 'b">–</span>' +
            '<b id="' + rcTab(j) + 's">–</b></div>';
        }).join(''), { w: 380, cls: 'card amber ap1-tab hidden' }) +
      I('ap1-rtop', 390, 300, '<div class="hd">top ' + RC_K + ' for you</div><div class="ap1-top">' + RC_TOP.map(function (j, r) {
        return '<span class="chip green"><b>' + (r + 1) + '.</b> ' + RC_FULL[j] + ' <i>' + f2(RC_SC[j]) + '</i></span>';
      }).join('') + '</div>', { w: 380, cls: 'card green hidden' }) +
      moral('ap1-rmo', 398, 'Similar buyers → similar items → a short, personal list'),
    steps: [
      { line: [2, 3, 4, 5, 6, 7, 8, 9], say: 'TrailShop logs who bought what. Each <b>row</b> is a shopper, each <b>column</b> a product, and 1 means bought.', run: function (a) {
        a.show('ap1-rlt'); a.show(ids('ap1-rh', RC_NI)); a.show(rcRows); a.show(rcAll);
      }, wait: 2600 },
      { line: [11, 13], say: '“People who bought a lamp also bought a bag”: compare the two <b>columns</b>. Shoppers U1 and U5 bought both.', run: function (a) {
        rcClear(a);
        a.add(rcColIds(RC_PAIR[0]).concat(rcColIds(RC_PAIR[1])), 'ap1-hot');
        RC_BOTH.forEach(function (u) { a.add(['ap1-rl' + u, 'ap1-rm' + u + '-' + RC_PAIR[0], 'ap1-rm' + u + '-' + RC_PAIR[1]], 'glow'); });
        a.show('ap1-rf'); a.text('ap1-rfv', '–');
      }, wait: 2800 },
      { line: [12, 13, 14], say: 'Divide by how popular each item is: ' + RC_CO(2, 1) + ' / (√' + RC_POP[2] + ' × √' + RC_POP[1] + ') = <b>' + f2(RC_S[2][1]) +
        '</b>. This <b>cosine similarity</b> is computed for every pair of items.', run: function (a) {
        a.show('ap1-rf');
        a.later(300, function () { a.set('ap1-rfv', f2(RC_S[2][1])); });
      }, wait: 2800 },
      { line: [23], say: 'Now <b>you</b>: you bought a headlamp and a water bottle. Which of the other 3 products should we show?', run: function (a) {
        rcClear(a);
        a.show('ap1-ryl'); a.show(rcYou);
        a.add(RC_SEEN.map(function (j) { return 'ap1-ry' + j; }), 'glow');
      }, wait: 2600 },
      { line: [19], say: 'For each product you have not bought, look up its similarity to the <b>lamp</b> and to the <b>bottle</b>.', run: function (a) {
        a.rm(rcYou, 'glow');
        a.show('ap1-rtb');
        a.later(300, function () {
          RC_CAND.forEach(function (j) { a.set(rcTab(j) + 'a', f2(RC_S[j][2])); a.set(rcTab(j) + 'b', f2(RC_S[j][4])); });
        });
      }, wait: 2800 },
      { line: [19, 20], say: 'Add them up: Sleeping bag <b>' + f2(RC_SC[1]) + '</b>, Tent <b>' + f2(RC_SC[0]) + '</b>, Yoga mat <b>' + f2(RC_SC[3]) +
        '</b>. Products you already own are hidden.', run: function (a) {
        a.show('ap1-rtb');
        RC_CAND.forEach(function (j) { a.text(rcTab(j) + 'a', f2(RC_S[j][2])); a.text(rcTab(j) + 'b', f2(RC_S[j][4])); });
        a.later(300, function () { RC_CAND.forEach(function (j) { a.set(rcTab(j) + 's', f2(RC_SC[j])); }); });
      }, wait: 2800 },
      { line: [21, 24], say: 'Sort and keep the <b>top ' + RC_K + '</b>: ' + RC_TOP.map(function (j) { return RC_FULL[j]; }).join(AND_J) +
        '. Campers who own a lamp and a bottle tend to buy these next.', run: function (a) {
        RC_CAND.forEach(function (j) {
          var id = rcTab(j);
          a.rm(id, 'ap1-win ap1-lose');
          a.add(id, RC_TOP.indexOf(j) !== -1 ? 'ap1-win' : 'ap1-lose');
        });
        a.later(300, function () { a.show('ap1-rtop'); });
      }, wait: 3000 },
      { line: [16, 17], say: 'A <b>new shopper</b> has no history. Every similarity is multiplied by 0, so every score is 0: this is the <b>cold start</b> problem.', run: function (a) {
        a.hide('ap1-rf');
        a.show('ap1-rnl'); a.show(rcNew);
        a.show('ap1-rc'); a.text('ap1-rcv', '–');
      }, wait: 3000 },
      { line: [17, 18, 25], say: 'Fall back to what is <b>popular</b>: count buyers per product. Best sellers: ' + RC_PTOP.map(function (j) {
        return RC_FULL[j] + ' (' + RC_POP[j] + ')';
      }).join(AND_J) + '.', run: function (a) {
        a.show('ap1-rpl'); a.show(rcPop);
        a.rm(rcPop, 'glow');
        a.later(300, function () {
          a.add(RC_PTOP.map(function (j) { return 'ap1-rp' + j; }), 'glow');
          a.set('ap1-rcv', RC_PTOP.map(function (j) { return RC_IT[j]; }).join(', '));
        });
      }, wait: 3000 },
      { line: [19, 21], say: 'Learn from what similar shoppers bought, and have a sensible fallback for newcomers.', run: function (a) {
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
    a.set('ap1-fmh', 'threshold ' + e.t.toFixed(2));
    a.set('ap1-fm0', e.fl.length + ' = ' + e.hits + ' fraud + ' + e.alarms + ' false alarms');
    a.set('ap1-fm1', usd(e.saved) + ' / ' + usd(e.missed));
    a.set('ap1-fm2', e.alarms + ' × ' + usd(FR_ALARM) + ' = ' + usd(e.cost));
    a.set('ap1-fm3', pc(e.prec) + ' · ' + pc(e.rec));
    a.show('ap1-fnl ap1-fn' + k);
    bar(a, 'ap1-fn' + k, e.net / 1200, usd(e.saved) + ' − ' + usd(e.cost) + ' = ' + usd(e.net));
  };
  var FR_SAY = function (k, extra) {
    var e = FR_E[k];
    return 'Threshold <b>' + e.t.toFixed(2) + '</b>: catch ' + e.hits + ' of 3 frauds (<b>' + usd(e.saved) + '</b>) with <b>' + e.alarms +
      '</b> false alarm' + (e.alarms === 1 ? '' : 's') + '. ' + extra;
  };

  S.push({
    level: 'core', id: 'fraud-detection', title: 'Fraud Detection', pillar: 'Risk', file: 'fraud.py',
    tag: 'A model scores every payment; a <b>threshold</b> decides which ones to stop. Pick it by money caught versus the cost of <b>false alarms</b>.',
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
      I('ap1-fl', 30, 8, '<b>PayFlow</b> · 24 card payments', { cls: 'label hidden' }) +
      I('ap1-fax', 30, 36, '<span class="ap1-tk" style="left:' + (FR_X(0) - 30) + 'px">0</span><span class="ap1-tk" style="left:' + (FR_X(0.5) - 30) +
        'px">0.5</span><span class="ap1-tk" style="left:' + (FR_X(1) - 30) + 'px">1</span><span class="ap1-axl">fraud score from the model →</span>',
        { w: 740, h: 148, cls: 'region ap1-axis hidden' }) +
      FR_P.map(function (p, i) {
        return I('ap1-fd' + i, FR_X(p.s) - FR_DOT / 2, frDotY(i), '', { w: FR_DOT, h: FR_DOT, cls: 'ap1-dot gray hidden' });
      }).join('') +
      I('ap1-ft', FR_X(0.9) - 1, 40, '<span class="ap1-tl" id="ap1-ftl">t</span>', { w: 3, h: 118, cls: 'ap1-thr amber hidden' }) +
      I('ap1-fk', 30, 196, '<div class="hd">the accuracy trap</div>' +
        '<div class="field"><i>fraud in this sample</i><b>' + FR_FRAUD.length + ' of ' + FR_N + '</b></div>' +
        '<div class="field"><i>a “never fraud” model</i><b>' + (FR_ACC0 * 100).toFixed(1) + '% accurate</b></div>' +
        '<div class="field"><i>fraud it stops</i><b>$0 of ' + usd(FR_FTOT) + '</b></div>', { w: 360, cls: 'card red hidden' }) +
      I('ap1-fm', 30, 196, '<div class="hd" id="ap1-fmh">threshold</div>' +
        '<div class="field"><i>flagged</i><b id="ap1-fm0">–</b></div>' +
        '<div class="field"><i>fraud $ stopped / missed</i><b id="ap1-fm1">–</b></div>' +
        '<div class="field"><i>false alarm cost</i><b id="ap1-fm2">–</b></div>' +
        '<div class="field"><i>precision · recall</i><b id="ap1-fm3">–</b></div>', { w: 360, cls: 'card blue hidden' }) +
      I('ap1-fq', 30, 192, '<div class="hd">review queue · by score × amount</div>' +
        FR_Q.map(function (i, r) {
          var p = FR_P[i];
          return '<div class="ap1-qr ' + (p.f ? 'red' : 'gray') + '" id="ap1-fq' + r + '"><b>' + (r + 1) + '</b><span>' + usd(p.amt) + ' × ' + p.s.toFixed(2) +
            '</span><span>= ' + usd(p.s * p.amt) + '</span><i class="ap1-qa" id="ap1-fqa' + r + '">–</i></div>';
        }).join(''), { w: 360, cls: 'card purple hidden' }) +
      I('ap1-fnl', 410, 198, 'net value = fraud stopped − false alarm cost', { cls: 'label hidden' }) +
      FR_TS.map(function (t, k) { return barRow('ap1-fn' + k, 410, 224 + k * 38, 360, 't ' + t.toFixed(1), 'green'); }).join('') +
      I('ap1-fx', 410, 200, 'Real fraud rates are often below <b>1 in 1,000</b>, so accuracy hides it completely.', { w: 360, cls: 'ap1-note red hidden' }) +
      moral('ap1-fmo', 398, 'Choose the threshold by money, then let people review the riskiest'),
    steps: [
      { line: [1], say: 'PayFlow’s model gives every card payment a <b>fraud score</b> from 0 to 1. Here are 24 payments placed by their score.', run: function (a) {
        a.show('ap1-fl ap1-fax');
        a.show(frDots);
      }, wait: 2600 },
      { line: [4, 5], say: 'Later we learn the truth: only <b>' + FR_FRAUD.length + ' of ' + FR_N + '</b> were fraud (red). Fraud is <b>rare</b>, and that changes how we judge the model.', run: function (a) {
        a.later(200, function () { tone(a, FR_FRAUD.map(function (i) { return 'ap1-fd' + i; }), 'red'); });
      }, wait: 2800 },
      { line: [6], say: 'The <b>accuracy trap</b>: a model that never says “fraud” is ' + (FR_ACC0 * 100).toFixed(1) + '% accurate, and stops $0. Measure fraud caught instead.', run: function (a) {
        tone(a, FR_FRAUD.map(function (i) { return 'ap1-fd' + i; }), 'red');
        a.show('ap1-fk ap1-fx');
      }, wait: 3000 },
      { line: [8, 9, 10, 11, 14, 15], say: FR_SAY(0, 'Every flag is right (precision ' + pc(FR_E[0].prec) + '), but most fraud gets through.'), run: function (a) {
        a.hide('ap1-fk ap1-fx');
        frThresh(a, 0);
      }, wait: 3200 },
      { line: [12, 13], say: FR_SAY(1, 'Precision drops to ' + pc(FR_E[1].prec) + ', recall rises to ' + pc(FR_E[1].rec) + '.'), run: function (a) {
        a.hide('ap1-fk ap1-fx');
        frThresh(a, 1);
      }, wait: 3200 },
      { line: [12, 13], say: FR_SAY(2, 'All fraud is caught, but ' + FR_E[2].alarms + ' good customers get blocked.'), run: function (a) {
        a.hide('ap1-fk ap1-fx');
        frThresh(a, 2);
      }, wait: 3200 },
      { line: [17, 18, 20], say: 'Compare in money: net value is <b>' + FR_E.map(function (e) { return usd(e.net); }).join(', ') +
        '</b>. The middle threshold, <b>' + FR_TS[FR_BEST].toFixed(2) + '</b>, earns the most.', run: function (a) {
        frThresh(a, FR_BEST);
        FR_TS.forEach(function (t, k) { tone(a, 'ap1-fn' + k, k === FR_BEST ? 'green' : 'gray'); });
        a.add('ap1-fn' + FR_BEST, 'glow');
      }, wait: 3200 },
      { line: [21, 22], say: 'Flagged payments go to a <b>review queue</b>, sorted by score × amount, so the most money at risk is checked first.', run: function (a) {
        a.rm('ap1-fn' + FR_BEST, 'glow');
        a.hide('ap1-fm');
        a.show('ap1-fq');
        FR_Q.forEach(function (i, r) { a.text('ap1-fqa' + r, '–'); a.rm('ap1-fqa' + r, 'ap1-rev ap1-auto'); });
      }, wait: 3000 },
      { line: [23], say: 'Analysts can check <b>' + FR_QCAP + ' an hour</b>: the top ' + FR_QCAP + ' get a human review, the rest get an automatic text to the customer. Both frauds are in the top ' +
        FR_QCAP + '.', run: function (a) {
        a.show('ap1-fq');
        FR_Q.forEach(function (i, r) {
          a.later(150 * r, function () {
            a.set('ap1-fqa' + r, r < FR_QCAP ? 'review' : 'text');
            a.add('ap1-fqa' + r, r < FR_QCAP ? 'ap1-rev' : 'ap1-auto');
          });
        });
      }, wait: 3200 },
      { line: [15, 20], say: 'A score is not a decision: the threshold and the review process turn it into money saved.', run: function (a) {
        a.show('ap1-fmo');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'use-case-framing': {
      facts: [
        ['The chain', 'Business problem → decision → prediction → data → metric → baseline. If one link is missing, the model has nowhere to create value'],
        ['Decision first', 'A prediction is only useful if someone (or a system) will act on it differently'],
        ['Baseline', 'A simple rule (last-4-weeks average, “most popular”, a fixed threshold) sets the bar a model must clear'],
        ['Value estimate', '<code>value = money at stake × improvement over baseline − running cost</code>; rough numbers are fine at this stage']
      ],
      pitfalls: [
        'Starting from a technique (“let’s use deep learning”) instead of a decision that someone owns.',
        'Measuring model accuracy instead of the business metric, so a “better” model changes nothing for the business.',
        'Comparing the model with doing nothing instead of with a simple baseline, which overstates the value.',
        'Forgetting running costs: data pipelines, monitoring, retraining and people’s time.'
      ],
      uses: [
        'Choosing which AI ideas to fund first, by comparing their estimated value and effort.',
        'Writing a one-page project brief that business and data teams both sign off.',
        'Setting the success criteria for a pilot before any code is written.'
      ],
      interview: [
        { q: 'A manager asks you to “add AI” to their store. What do you ask first?', a: 'Which problem costs them money, which decision they would make differently with better information, how they measure success today, and what data they already have. Only then pick a prediction and a baseline.' },
        { q: 'Why build a baseline before a machine learning model?', a: 'It is fast, it may already be good enough, and it gives a fair bar: the model is only worth its extra cost if it clearly beats the baseline on the business metric.' },
        { q: 'How would you estimate the value of a forecasting model roughly?', a: 'Estimate the money at stake (for example lost sales × margin), estimate how much the baseline and the model would recover, take the difference and subtract the running cost.' }
      ]
    },

    'recommendations': {
      facts: [
        ['Interaction matrix', 'Rows are users, columns are items; cells hold purchases, clicks or ratings. Real matrices are over 99% empty'],
        ['Item–item similarity', '<code>cos(i, j) = co-buyers / √(buyers_i × buyers_j)</code>; dividing stops best sellers from matching everything'],
        ['Scoring', 'A user’s score for an unseen item = sum of its similarity to the items they already have'],
        ['Cold start', 'New users (and new items) have no history; fall back to popular, trending or content-based suggestions']
      ],
      pitfalls: [
        'Recommending items the user already bought, or only the same best sellers to everyone.',
        'Judging offline accuracy only; check real clicks and sales in an A/B test.',
        'Feedback loops: items that are shown more get bought more, then get shown even more.'
      ],
      uses: [
        '“Customers also bought” panels in online shops.',
        'Next video, song or article suggestions in media apps.',
        'Cross-selling in banking or telecom, such as suggesting the next product to offer.'
      ],
      interview: [
        { q: 'Item-based or user-based collaborative filtering: which scales better?', a: 'Item-based usually does: there are fewer items than users, item similarities change slowly, and they can be computed offline and reused for every user.' },
        { q: 'How do you handle a brand-new user?', a: 'Show popular or trending items, ask a few onboarding questions, or use context such as location and device, then switch to personal scores once they have a few interactions.' },
        { q: 'How would you measure whether a recommender works?', a: 'Offline with precision@k or recall@k on held-out purchases, then online with an A/B test on click-through, conversion and revenue per visitor.' }
      ]
    },

    'fraud-detection': {
      facts: [
        ['Class imbalance', 'Fraud is often less than 0.1% of payments, so accuracy is almost always high and almost always meaningless'],
        ['Precision', 'Of the payments we flag, how many are really fraud (cost: false alarms that annoy good customers)'],
        ['Recall', 'Of all fraud, how much we catch (cost: fraud that gets through)'],
        ['Threshold in money', '<code>net = fraud $ stopped − false alarms × cost per alarm</code>; pick the threshold with the highest net value']
      ],
      pitfalls: [
        'Reporting accuracy on imbalanced data instead of precision, recall and money caught.',
        'Fixing a threshold once: fraud patterns and costs change, so revisit it regularly.',
        'Sending more cases to review than analysts can handle, so the queue grows and real fraud waits.',
        'Training only on fraud that was caught before, which hides new kinds of fraud.'
      ],
      uses: [
        'Card and online payment screening in real time.',
        'Insurance claims and account sign-up checks.',
        'Spotting fake reviews, promo abuse or account takeovers.'
      ],
      interview: [
        { q: 'Why is accuracy a poor metric for fraud?', a: 'With 1 fraud in 1,000 payments, a model that never flags anything is 99.9% accurate and useless. Precision, recall and money caught show what matters.' },
        { q: 'How do you choose the decision threshold?', a: 'Put a cost on a missed fraud (its amount) and on a false alarm (review time, lost customer goodwill), evaluate several thresholds on held-out data, and pick the one with the best net value within the team’s review capacity.' },
        { q: 'Why sort the review queue by score × amount?', a: 'It estimates the money at risk, so a large likely fraud is checked before a small one. With limited analysts, this saves the most money per hour.' }
      ]
    }
  });
})();
