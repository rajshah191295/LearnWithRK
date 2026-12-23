/* AI & Machine Learning track — REAL-WORLD lessons (level 'pro'): a churn threshold decision,
 * a bookshop recommender, debugging a leaky model, and choosing a model to ship.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (the same values the Python
 * would print), with a check that throws if they drift. Every step sets its end state, so a
 * fast-forward (a.instant) lands on the same picture as playback.
 * CSS lives in realworld.css; every class and id is prefixed `dai-p-`. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var pct = function (v) { return Math.round(v * 100) + '%'; };
  var f2 = function (v) { return v.toFixed(2); };
  var f3 = function (v) { return v.toFixed(3); };
  var usd = function (v) { return (v < 0 ? '−$' : '$') + Math.abs(v).toLocaleString('en-US'); };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var td = function (id, w, html, cls) {
    return '<span class="dai-p-td' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + html + '</span>';
  };
  /* a horizontal bar row: label | track | value; the fill width is set with a.css */
  var barRow = function (id, x, y, w, label, tn) {
    return I(id, x, y, '<span class="dai-p-bl">' + label + '</span><span class="dai-p-track"><i id="' + id + 'f"></i></span>' +
      '<b class="dai-p-bv" id="' + id + 'v">–</b>', { w: w, h: 22, cls: 'dai-p-brow ' + tn + ' hidden' });
  };
  var setBar = function (a, id, frac, val) {
    a.show(id);
    a.css(id + 'f', 'width', (Math.max(0, Math.min(1, frac)) * 100).toFixed(1) + '%');
    a.set(id + 'v', val);
  };

  var S = [];

  /* ======================= 1. Churn model: choosing the threshold ======================= */
  var CH_P = [0.92, 0.85, 0.78, 0.71, 0.64, 0.55, 0.48, 0.41, 0.33, 0.26, 0.18, 0.09];
  var CH_Y = [1, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0];
  var CH_OFFER = 10, CH_SAVED = 120, CH_WORKS = 0.5, CH_GAIN = CH_SAVED * CH_WORKS;
  var CH_T = [0.7, 0.5, 0.3, 0];          /* bar order on stage (high to low) */
  var CH_VISIT = [1, 0, 2, 3];            /* the order the lesson tries them in: 0.5, 0.7, 0.3, all */
  var chEval = function (t) {
    var call = CH_P.map(function (p) { return p >= t; });
    var n = call.filter(Boolean).length, tp = 0, tn = 0;
    call.forEach(function (c, i) { if (c && CH_Y[i]) tp++; if (!c && !CH_Y[i]) tn++; });
    return { t: t, call: call, n: n, tp: tp, prec: tp / n, rec: tp / 5, acc: (tp + tn) / CH_P.length, profit: CH_GAIN * tp - CH_OFFER * n };
  };
  var CH_M = CH_T.map(chEval);
  var CH_LEFT = CH_Y.filter(Boolean).length;
  var CH_BASE = (CH_P.length - CH_LEFT) / CH_P.length;
  var CH_BEST = CH_M.reduce(function (b, m, k) { return m.profit > CH_M[b].profit ? k : b; }, 0);
  var CH_MAXP = Math.max.apply(null, CH_M.map(function (m) { return m.profit; }));
  if (CH_LEFT !== 5 || CH_GAIN !== 60 || pct(CH_BASE) !== '58%' ||
      CH_M.map(function (m) { return m.profit; }).join() !== '140,180,210,180' ||
      CH_M.map(function (m) { return m.n + '/' + m.tp; }).join() !== '4/3,6/4,9/5,12/5' ||
      CH_M.map(function (m) { return pct(m.acc); }).join() !== '75%,75%,67%,42%' || CH_BEST !== 2) throw new Error('ai-churn-case: data');

  var CH_ROW0 = 46, CH_PITCH = 27;
  var chLineY = function (m) { return CH_ROW0 + m.n * CH_PITCH - 3; };
  var chTLabel = function (t) { return t ? 'p ≥ ' + t : 'all'; };
  var chRow = function (p, i) {
    return I('dai-p-ch-r' + i, 16, CH_ROW0 + i * CH_PITCH,
      td(null, 40, 'M' + String(i + 1).padStart(2, '0'), 'dai-p-id') +
      '<span class="dai-p-sbar"><i style="width:' + Math.round(p * 100) + '%"></i></span>' +
      td(null, 36, f2(p), 'dai-p-num') +
      td('dai-p-ch-y' + i, 62, CH_Y[i] ? 'left' : 'stayed', 'dai-p-out hidden') +
      td('dai-p-ch-o' + i, 96, '–', 'dai-p-tag hidden'),
      { w: 384, h: 23, cls: 'dai-p-tr gray hidden' });
  };
  var CH_ROWS = range(CH_P.length).map(function (i) { return 'dai-p-ch-r' + i; });
  var CH_TAG = [['', null], ['leaver caught', 'green'], ['wasted offer', 'amber'], ['leaver missed', 'red']];
  var chSet = function (a, k) {
    var m = CH_M[k];
    a.show('dai-p-ch-thr dai-p-ch-met');
    a.move('dai-p-ch-thr', 10, chLineY(m));
    a.set('dai-p-ch-tl', chTLabel(m.t));
    CH_P.forEach(function (p, i) {
      var c = m.call[i], y = CH_Y[i];
      var tg = c && y ? 1 : c ? 2 : y ? 3 : 0;
      var id = 'dai-p-ch-o' + i;
      if (tg) { a.show(id); a.text(id, CH_TAG[tg][0]); tone(a, id, CH_TAG[tg][1]); } else a.hide(id);
      if (c) a.add('dai-p-ch-r' + i, 'dai-p-on'); else a.rm('dai-p-ch-r' + i, 'dai-p-on');
    });
    a.set('dai-p-ch-mt', chTLabel(m.t));
    a.set('dai-p-ch-mn', String(m.n));
    a.set('dai-p-ch-mc', m.tp + ' of ' + CH_LEFT);
    a.set('dai-p-ch-mp', pct(m.prec));
    a.set('dai-p-ch-mr', pct(m.rec));
    a.set('dai-p-ch-ma', pct(m.acc));
    a.set('dai-p-ch-mm', usd(m.profit));
    setBar(a, 'dai-p-ch-b' + k, m.profit / CH_MAXP, usd(m.profit));
  };

  S.push({
    level: 'pro', id: 'ai-churn-case', title: 'Churn Model: Choosing the Threshold', pillar: 'Case study', file: 'churn_offer.py',
    tag: 'A churn model gives probabilities; the business decides <b>who gets an offer</b>. Pick the threshold that earns the most, not the one with the best accuracy.',
    code: [
      'import numpy as np',
      '# Lumora Fitness: 12 members scored by the model',
      'p = np.array([.92, .85, .78, .71, .64, .55,',
      '              .48, .41, .33, .26, .18, .09])',
      'y = np.array([1,1,0,1,0,1,0,1,0,0,0,0])  # 1 = left',
      'T = [0.7, 0.5, 0.3, 0.0]        # thresholds to try',
      'OFFER = 10      # $ per member contacted',
      'SAVED = 120     # $ kept if a leaver stays',
      'WORKS = 0.5     # the offer works half the time',
      'gain = SAVED * WORKS    # $60 per leaver caught',
      '',
      'def evaluate(t):',
      '    call = p >= t',
      '    n = call.sum()',
      '    tp = (call & (y == 1)).sum()',
      '    tn = (~call & (y == 0)).sum()',
      '    return dict(contacted=n, caught=tp,',
      '                precision=tp / n, recall=tp / y.sum(),',
      '                accuracy=(tp + tn) / len(y),',
      '                profit=gain * tp - OFFER * n)',
      'for t in T:',
      '    print(t, evaluate(t))',
      'best = max(T, key=lambda t: evaluate(t)["profit"])',
      'print("offer if p >=", best)    # 0.3 -> $210'
    ].join('\n'),
    html: svg() +
      I('dai-p-ch-hdr', 16, 22, td(null, 40, 'id', 'dai-p-id') + '<span class="dai-p-sbar dai-p-ghost">churn probability</span>' +
        td(null, 36, '') + td(null, 62, 'actual') + td(null, 96, 'result'), { w: 384, h: 20, cls: 'dai-p-tr dai-p-head hidden' }) +
      CH_P.map(chRow).join('') +
      I('dai-p-ch-thr', 10, chLineY(CH_M[1]), '<b class="dai-p-tlab" id="dai-p-ch-tl">p ≥ 0.5</b>', { w: 432, h: 2, cls: 'dai-p-thr hidden' }) +
      I('dai-p-ch-econ', 456, 20, '<div class="hd">retention offer · the numbers</div>' +
        '<div class="field"><i>offer cost</i><b>' + usd(CH_OFFER) + ' per member</b></div>' +
        '<div class="field"><i>value of a kept leaver</i><b>' + usd(CH_SAVED) + '</b></div>' +
        '<div class="field"><i>offer works</i><b>' + pct(CH_WORKS) + ' of the time</b></div>' +
        '<div class="field"><i>each leaver caught</i><b>' + usd(CH_GAIN) + '</b></div>', { w: 328, cls: 'card amber hidden' }) +
      I('dai-p-ch-form', 456, 20, 'profit = ' + usd(CH_GAIN) + ' × caught − ' + usd(CH_OFFER) + ' × contacted', { w: 328, cls: 'dai-p-formula amber hidden' }) +
      I('dai-p-ch-ver', 456, 20, 'Send offers when p ≥ ' + CH_T[CH_BEST] + ': ' + usd(CH_M[CH_BEST].profit), { w: 328, cls: 'dai-p-verdict green hidden' }) +
      I('dai-p-ch-met', 456, 62, '<div class="hd">evaluate(<span id="dai-p-ch-mt">p ≥ 0.5</span>)</div>' +
        '<div class="field"><i>contacted</i><b id="dai-p-ch-mn">–</b></div>' +
        '<div class="field"><i>leavers caught</i><b id="dai-p-ch-mc">–</b></div>' +
        '<div class="field"><i>precision</i><b id="dai-p-ch-mp">–</b></div>' +
        '<div class="field"><i>recall</i><b id="dai-p-ch-mr">–</b></div>' +
        '<div class="field"><i>accuracy</i><b id="dai-p-ch-ma">–</b></div>' +
        '<div class="field dai-p-key"><i>profit</i><b id="dai-p-ch-mm">–</b></div>', { w: 328, cls: 'card blue dai-p-tight hidden' }) +
      CH_T.map(function (t, k) { return barRow('dai-p-ch-b' + k, 456, 296 + k * 24, 328, chTLabel(t), 'blue'); }).join('') +
      moral('dai-p-ch-moral', 398, 'Choose the threshold with business numbers, not accuracy'),
    steps: [
      { line: [1, 2, 3, 5], say: 'Lumora Fitness scored 12 members with its churn model. Highest risk first.', run: function (a) {
        a.show('dai-p-ch-hdr');
        CH_ROWS.forEach(function (id, i) { a.later(i * 90, function () { a.show(id); }); });
      }, wait: 2600 },
      { line: [4], say: 'A month later we know the truth: <b>' + CH_LEFT + ' of 12 left</b>. A model that says “nobody leaves” would already be ' + pct(CH_BASE) + ' accurate.', run: function (a) {
        CH_P.forEach(function (p, i) { a.show('dai-p-ch-y' + i); tone(a, 'dai-p-ch-r' + i, CH_Y[i] ? 'red' : 'gray'); });
      }, wait: 3000 },
      { line: [6, 7, 8, 9], say: 'An offer costs ' + usd(CH_OFFER) + '. Keeping a leaver is worth ' + usd(CH_SAVED) + ', and the offer works half the time, so each leaver caught is worth <b>' + usd(CH_GAIN) + '</b>.', run: function (a) {
        a.show('dai-p-ch-econ');
      }, wait: 3000 },
      { line: [11, 12, 13, 14, 15, 16, 17, 18, 19], say: 'Start with the default threshold 0.5: contact ' + CH_M[1].n + ', catch ' + CH_M[1].tp + ' of 5 leavers. Profit <b>' + usd(CH_M[1].profit) + '</b>.', run: function (a) {
        a.hide('dai-p-ch-econ'); a.show('dai-p-ch-form');
        chSet(a, 1);
      }, wait: 3200 },
      { line: [20, 21], say: 'Raise it to 0.7: only ' + CH_M[0].n + ' offers, but a leaver slips through. Profit falls to <b>' + usd(CH_M[0].profit) + '</b>: a missed leaver costs more than a wasted offer.', run: function (a) {
        chSet(a, 0);
      }, wait: 3200 },
      { line: [20, 21], say: 'Lower it to 0.3: ' + CH_M[2].n + ' offers catch <b>all 5</b> leavers. Profit rises to <b>' + usd(CH_M[2].profit) + '</b>, even though accuracy drops to ' + pct(CH_M[2].acc) + '.', run: function (a) {
        chSet(a, 2);
      }, wait: 3200 },
      { line: [20, 21], say: 'Contact everyone: still 5 caught, but 7 offers are wasted. Profit falls back to <b>' + usd(CH_M[3].profit) + '</b>.', run: function (a) {
        chSet(a, 3);
      }, wait: 3000 },
      { line: [22], say: 'Compare: profit peaks at <b>p ≥ 0.3</b>. Accuracy would have picked 0.5 or 0.7 (both ' + pct(CH_M[1].acc) + ') and left money on the table.', run: function (a) {
        chSet(a, CH_BEST);
        a.add('dai-p-ch-b' + CH_BEST, 'glow');
      }, wait: 3200 },
      { line: [22, 23], say: 'Decision: send offers to members with p ≥ 0.3. Re-check the threshold each month, because offer costs and member value change.', run: function (a) {
        a.hide('dai-p-ch-form'); a.show('dai-p-ch-ver');
        tone(a, 'dai-p-ch-met', 'green');
      }, wait: 3200 },
      { line: [23], say: 'The model ranks people; the costs and gains decide where to draw the line.', run: function (a) {
        a.rm('dai-p-ch-b' + CH_BEST, 'glow');
        a.show('dai-p-ch-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Recommender for a bookshop ======================= */
  var RC_BOOKS = ['Python', 'Viz', 'Stats', 'DL', 'Cook', 'Garden'];
  var RC_USERS = ['Ana', 'Ben', 'Chen', 'Dana', 'Eli', 'Fay', 'Gia'];
  var RC_R = [[1, 1, 1, 0, 0, 0], [1, 1, 0, 1, 0, 0], [0, 1, 1, 1, 0, 0], [0, 0, 0, 0, 1, 1],
    [0, 0, 0, 0, 1, 1], [1, 0, 0, 0, 1, 0], [0, 0, 1, 0, 1, 0]];
  var RC_N = RC_BOOKS.length;
  var rcCol = function (j) { return RC_R.map(function (r) { return r[j]; }); };
  var rcCos = function (x, y) {
    var d = 0, nx = 0, ny = 0;
    x.forEach(function (v, i) { d += v * y[i]; nx += v * v; ny += y[i] * y[i]; });
    return d / Math.sqrt(nx * ny);
  };
  var RC_S = range(RC_N).map(function (i) { return range(RC_N).map(function (j) { return i === j ? 0 : rcCos(rcCol(i), rcCol(j)); }); });
  var RC_POP = range(RC_N).map(function (j) { return rcCol(j).reduce(function (s, v) { return s + v; }, 0); });
  var rcTop = function (sc, k) {
    return range(RC_N).sort(function (x, y) { return sc[y] - sc[x] || x - y; }).slice(0, k);
  };
  var rcScore = function (own) {
    return range(RC_N).map(function (j) { return own[j] ? -1 : own.reduce(function (s, v, i) { return s + v * RC_S[i][j]; }, 0); });
  };
  var rcPopular = function (own, k) { return rcTop(RC_POP.map(function (v, j) { return own[j] ? -1 : v; }), k); };
  var rcRecommend = function (own, k) {
    if (!own.some(Boolean)) return rcPopular(own, k);
    return rcTop(rcScore(own), k);
  };
  var RC_GUS = [1, 1, 0, 0, 0, 0];
  var RC_GSC = rcScore(RC_GUS);
  var RC_GREC = rcRecommend(RC_GUS, 2), RC_GPOP = rcPopular(RC_GUS, 2);
  var RC_TEST = [ /* customer, books owned, the next book they bought */
    { who: 'Gus', own: [1, 1, 0, 0, 0, 0], next: 3 }, { who: 'Hal', own: [1, 0, 1, 0, 0, 0], next: 1 },
    { who: 'Ivy', own: [0, 0, 0, 0, 0, 1], next: 4 }, { who: 'Jo', own: [0, 0, 1, 1, 0, 0], next: 1 },
    { who: 'Kim', own: [1, 0, 0, 1, 0, 0], next: 4 }
  ];
  var RC_HITS = RC_TEST.map(function (t) {
    return [rcRecommend(t.own, 2).indexOf(t.next) >= 0, rcPopular(t.own, 2).indexOf(t.next) >= 0];
  });
  var rcRate = function (c) { return RC_HITS.filter(function (h) { return h[c]; }).length / RC_TEST.length; };
  var RC_RATE = [rcRate(0), rcRate(1)];
  var RC_COLD = rcRecommend([0, 0, 0, 0, 0, 0], 2);
  var rcScoreTxt0 = function (j) {
    return RC_GUS.map(function (v, i) { return v ? f3(RC_S[i][j]) : null; }).filter(function (v) { return v !== null; }).join(' + ');
  };
  var RC_CAND = [2, 3, 4, 5];               /* the books Gus does not own */
  var RC_MAXS = Math.max.apply(null, RC_CAND.map(function (j) { return RC_GSC[j]; }));
  if (f2(RC_S[1][3]) !== '0.82' || f2(RC_S[0][3]) !== '0.41' || f3(RC_GSC[3]) !== '1.225' || f3(RC_GSC[2]) !== '1.000' || rcScoreTxt0(3) !== '0.408 + 0.816' ||
      RC_GREC.join() !== '3,2' || RC_GPOP.join() !== '4,2' || RC_POP.join() !== '3,3,3,2,4,2' ||
      RC_RATE.join() !== '0.8,0.6' || RC_COLD.join() !== '4,0' ||
      RC_CAND.some(function (j) { return RC_GUS[j]; })) throw new Error('ai-recommender: data');

  var RC_X = 20, RC_Y = 20, RC_NW = 52, RC_CW = 46, RC_RH = 26;
  var rcCellId = function (u, j) { return 'dai-p-rc-c' + u + j; };
  var rcMatrix = function () {
    var h = '<div class="dai-p-mx-row dai-p-mx-head"><span class="dai-p-mx-name"></span>' +
      RC_BOOKS.map(function (b, j) { return '<span class="dai-p-mx-cell" id="dai-p-rc-h' + j + '">' + b + '</span>'; }).join('') + '</div>';
    RC_R.forEach(function (r, u) {
      h += '<div class="dai-p-mx-row"><span class="dai-p-mx-name">' + RC_USERS[u] + '</span>' + r.map(function (v, j) {
        return '<span class="dai-p-mx-cell' + (v ? ' dai-p-mx-on' : '') + '" id="' + rcCellId(u, j) + '">' + (v ? '1' : '·') + '</span>';
      }).join('') + '</div>';
    });
    h += '<div class="dai-p-mx-row dai-p-mx-pop hidden" id="dai-p-rc-pop"><span class="dai-p-mx-name">buyers</span>' +
      RC_POP.map(function (v, j) { return '<span class="dai-p-mx-cell" id="dai-p-rc-p' + j + '">' + v + '</span>'; }).join('') + '</div>';
    return h;
  };
  var rcColIds = function (j) { return range(RC_R.length).map(function (u) { return rcCellId(u, j); }).concat(['dai-p-rc-h' + j]); };
  var RC_CELLS = [].concat.apply([], range(RC_N).map(rcColIds));
  var rcScoreTxt = rcScoreTxt0;
  var RC_TROWS = RC_TEST.map(function (t, k) { return 'dai-p-rc-t' + k; });

  S.push({
    level: 'pro', id: 'ai-recommender', title: 'Recommender for a Bookshop', pillar: 'Case study', file: 'recommend.py',
    tag: 'Pagewise Books suggests the next book from <b>what similar buyers bought</b>, checks it against a popularity baseline, and falls back to best-sellers for new customers.',
    code: [
      'import numpy as np',
      'BOOKS = ["Python", "Viz", "Stats", "DL", "Cook", "Garden"]',
      'R = np.array(load("buys.csv"))   # 7 people x 6 books',
      'def cosine(a, b):',
      '    return a @ b / np.sqrt((a @ a) * (b @ b))',
      'S = np.array([[cosine(R[:, i], R[:, j]) * (i != j)',
      '               for j in range(6)] for i in range(6)])',
      '',
      'def recommend(owned, k=2):',
      '    if owned.sum() == 0:      # cold start',
      '        return popular(owned, k)',
      '    score = owned @ S         # sum of similarities',
      '    score[owned == 1] = -1    # skip owned books',
      '    return list(np.argsort(-score, kind="stable")[:k])',
      'def popular(owned, k=2):',
      '    pop = R.sum(axis=0) * 1.0     # buyers per book',
      '    pop[owned == 1] = -1',
      '    return list(np.argsort(-pop, kind="stable")[:k])',
      '',
      'gus = np.array([1, 1, 0, 0, 0, 0])   # Python, Viz',
      'print(recommend(gus))     # [3, 2] = DL, Stats',
      'TEST = load("next_buys.csv")    # 5 held-out people',
      'hit = lambda f: np.mean([nxt in f(o) for o, nxt in TEST])',
      'print(hit(recommend), hit(popular))   # 0.8 0.6'
    ].join('\n'),
    html: svg() +
      I('dai-p-rc-mx', RC_X, RC_Y, rcMatrix(), { w: RC_NW + RC_N * RC_CW + 16, cls: 'dai-p-mx hidden' }) +
      I('dai-p-rc-sim', 20, 284, '<div class="hd">cosine(Viz, DL)</div>' +
        '<div class="field"><i>bought both</i><b>2 customers</b></div>' +
        '<div class="field"><i>2 / √(3 × 2)</i><b>' + f2(RC_S[1][3]) + '</b></div>', { w: 360, cls: 'card purple hidden' }) +
      I('dai-p-rc-gus', 410, 40, '<div class="hd">Gus owns Python, Viz</div>' +
        RC_CAND.map(function (j) {
          return '<div class="dai-p-sc" id="dai-p-rc-s' + j + '"><span class="dai-p-sn">' + RC_BOOKS[j] + '</span>' +
            '<span class="dai-p-st"><i id="dai-p-rc-s' + j + 'f"></i></span>' +
            '<small id="dai-p-rc-s' + j + 'x">–</small><b id="dai-p-rc-s' + j + 'v">–</b></div>';
        }).join('') +
        '<div class="dai-p-pick hidden" id="dai-p-rc-pick">recommend: ' + RC_GREC.map(function (j) { return RC_BOOKS[j]; }).join(', ') + '</div>',
        { w: 374, cls: 'card blue hidden' }) +
      I('dai-p-rc-popc', 410, 262, '<div class="hd">baseline · popular()</div>' +
        '<div class="field"><i>best-sellers Gus lacks</i><b>' + RC_GPOP.map(function (j) { return RC_BOOKS[j]; }).join(', ') + '</b></div>' +
        '<div class="field"><i>why</i><b>Cook has ' + RC_POP[4] + ' buyers</b></div>', { w: 374, cls: 'card amber hidden' }) +
      I('dai-p-rc-tbl', 410, 40, '<div class="hd">held-out test · was the next book in the top 2?</div>' +
        '<div class="dai-p-tr dai-p-head">' + td(null, 44, 'who') + td(null, 96, 'owns') + td(null, 56, 'next') +
        td(null, 50, 'similar') + td(null, 52, 'popular') + '</div>' +
        RC_TEST.map(function (t, k) {
          return '<div class="dai-p-tr gray hidden" id="dai-p-rc-t' + k + '">' + td(null, 44, t.who, 'dai-p-id') +
            td(null, 96, t.own.map(function (v, j) { return v ? RC_BOOKS[j] : null; }).filter(Boolean).join(', ')) +
            td(null, 56, RC_BOOKS[t.next]) +
            td(null, 50, RC_HITS[k][0] ? '✓' : '✗', 'dai-p-mark ' + (RC_HITS[k][0] ? 'green' : 'red')) +
            td(null, 52, RC_HITS[k][1] ? '✓' : '✗', 'dai-p-mark ' + (RC_HITS[k][1] ? 'green' : 'red')) + '</div>';
        }).join(''), { w: 374, cls: 'card gray hidden' }) +
      barRow('dai-p-rc-b0', 410, 262, 374, 'similar', 'blue') +
      barRow('dai-p-rc-b1', 410, 290, 374, 'popular', 'amber') +
      I('dai-p-rc-cold', 410, 40, '<div class="hd">cold start · Lea, no purchases yet</div>' +
        '<div class="field"><i>similarity scores</i><b>all 0</b></div>' +
        '<div class="field"><i>fall back to popular()</i><b>' + RC_COLD.map(function (j) { return RC_BOOKS[j]; }).join(', ') + '</b></div>', { w: 374, cls: 'card purple hidden' }) +
      moral('dai-p-rc-moral', 398, 'Recommend from similar buyers, test against a baseline, plan for new users'),
    steps: [
      { line: [1, 2], say: 'Pagewise Books has a purchase matrix: <b>7 customers × 6 books</b>, where 1 means “bought”.', run: function (a) {
        a.show('dai-p-rc-mx');
      }, wait: 2600 },
      { line: [3, 4, 5, 6], say: 'Two books are similar when the <b>same people</b> buy them. Viz and DL share 2 buyers: cosine = <b>' + f2(RC_S[1][3]) + '</b>.', run: function (a) {
        a.add(rcColIds(1).concat(rcColIds(3)), 'dai-p-hl');
        a.show('dai-p-rc-sim');
      }, wait: 3000 },
      { line: [19], say: 'A new customer, <b>Gus</b>, has bought Python and Viz. Which of the other four books should we show him?', run: function (a) {
        a.rm(RC_CELLS, 'dai-p-hl');
        a.add(rcColIds(0).concat(rcColIds(1)), 'dai-p-hl');
        a.show('dai-p-rc-gus');
      }, wait: 2800 },
      { line: [8, 11, 12], say: 'Each book’s score is the sum of its similarity to Gus’s books. DL = ' + rcScoreTxt(3) + ' = <b>' + f3(RC_GSC[3]) + '</b>.', run: function (a) {
        RC_CAND.forEach(function (j) {
          a.set('dai-p-rc-s' + j + 'x', rcScoreTxt(j));
          a.set('dai-p-rc-s' + j + 'v', f3(RC_GSC[j]));
          a.css('dai-p-rc-s' + j + 'f', 'width', (RC_GSC[j] / RC_MAXS * 100).toFixed(1) + '%');
        });
      }, wait: 3200 },
      { line: [13, 20], say: 'The top two are <b>DL and Stats</b>: books bought by people with Gus’s taste.', run: function (a) {
        a.show('dai-p-rc-pick');
        RC_GREC.forEach(function (j) { a.add('dai-p-rc-s' + j, 'dai-p-win'); });
      }, wait: 2800 },
      { line: [14, 15, 16, 17], say: 'Always compare with a simple <b>baseline</b>. Best-sellers would show Gus <b>Cook</b> first, because it has the most buyers.', run: function (a) {
        a.show('dai-p-rc-pop dai-p-rc-popc');
        a.add('dai-p-rc-p4', 'dai-p-hl');
      }, wait: 3000 },
      { line: [21, 22], say: 'Offline test: for 5 held-out customers we know the <b>next book they bought</b>. Was it in each method’s top 2?', run: function (a) {
        a.hide('dai-p-rc-gus dai-p-rc-popc');
        a.rm(RC_CELLS.concat(['dai-p-rc-p4']), 'dai-p-hl');
        a.show('dai-p-rc-tbl');
        RC_TROWS.forEach(function (id, k) { a.later(k * 160, function () { a.show(id); }); });
      }, wait: 3200 },
      { line: [23], say: 'Hit rate: similar buyers <b>' + pct(RC_RATE[0]) + '</b>, best-sellers <b>' + pct(RC_RATE[1]) + '</b>. The model earns its place, but only by a margin worth A/B testing live.', run: function (a) {
        RC_TROWS.forEach(function (id) { a.show(id); });
        setBar(a, 'dai-p-rc-b0', RC_RATE[0], pct(RC_RATE[0]));
        setBar(a, 'dai-p-rc-b1', RC_RATE[1], pct(RC_RATE[1]));
      }, wait: 3200 },
      { line: [8, 9, 10], say: '<b>Cold start</b>: Lea has bought nothing, so every similarity score is 0. The code falls back to best-sellers.', run: function (a) {
        a.hide('dai-p-rc-tbl'); a.show('dai-p-rc-cold');
      }, wait: 3000 },
      { line: [23], say: 'A recommender is a product: similar-item scores, a baseline to beat, and a plan for new users.', run: function (a) {
        a.show('dai-p-rc-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Debugging a too-good model (target leakage) ======================= */
  /* [late payments before applying, collection calls, defaulted?] */
  var LK = {
    train: [[0, 0, 0], [1, 0, 0], [3, 2, 1], [0, 0, 0], [2, 1, 1], [1, 0, 0], [2, 1, 1], [1, 3, 1]],
    test: [[3, 1, 1], [0, 0, 0], [2, 2, 1], [1, 0, 0], [2, 0, 0], [1, 0, 0]],
    live: [[3, 0, 1], [0, 0, 0], [2, 0, 1], [1, 0, 0], [1, 0, 1], [0, 0, 0]]
  };
  var LK_FEAT = ['late', 'calls'];
  var lkPred = function (rule, r) { return r[rule.f] >= rule.t ? 1 : 0; };
  var lkScore = function (rule, rows) { return rows.filter(function (r) { return lkPred(rule, r) === r[2]; }).length / rows.length; };
  var lkCaught = function (rule, rows) { return rows.filter(function (r) { return r[2] && lkPred(rule, r); }).length; };
  var lkFit = function (rows, feats) {
    var best = null;
    feats.forEach(function (f) {
      for (var t = 1; t < 5; t++) {
        var rule = { f: f, t: t }, acc = lkScore(rule, rows);
        if (!best || acc > best.acc) best = { f: f, t: t, acc: acc };
      }
    });
    return best;
  };
  var LK_LEAKY = lkFit(LK.train, [0, 1]), LK_FIXED = lkFit(LK.train, [0]);
  var LK_RES = [LK_LEAKY, LK_FIXED].map(function (r) { return [lkScore(r, LK.test), lkScore(r, LK.live)]; });
  var LK_DEF = LK.live.filter(function (r) { return r[2]; }).length;
  var LK_C = [lkCaught(LK_LEAKY, LK.live), lkCaught(LK_FIXED, LK.live)];
  if (LK_LEAKY.f !== 1 || LK_LEAKY.t !== 1 || LK_LEAKY.acc !== 1 || LK_FIXED.f !== 0 || LK_FIXED.t !== 2 || LK_FIXED.acc !== 0.875 ||
      LK_RES.map(function (r) { return r.map(pct).join('/'); }).join() !== '100%/50%,83%/83%' || LK_DEF !== 3 || LK_C.join() !== '0,2' ||
      LK.live.some(function (r) { return r[1] !== 0; })) throw new Error('ai-leakage-debug: data');

  var LK_SET = { train: 'train · 8 loans', test: 'test · 6 loans', live: 'live · 6 new applications' };
  var LK_PFX = { train: 'L', test: 'T', live: 'A' };
  var lkRule = function (r) { return LK_FEAT[r.f] + ' ≥ ' + r.t; };
  var LK_ROW0 = 74, LK_PITCH = 29;
  var LK_COLS = [['i', 50], ['l', 52], ['c', 52], ['a', 70], ['p', 80], ['o', 30]];
  var lkCell = function (k, c) { return 'dai-p-lk-r' + k + c; };
  var LK_SLOTS = range(8).map(function (k) { return 'dai-p-lk-r' + k; });
  var LK_CALLS = range(8).map(function (k) { return lkCell(k, 'c'); }).concat(['dai-p-lk-hc']);
  var yn = function (v) { return v ? 'yes' : 'no'; };
  var lkTable = function (a, set, rule) {
    var rows = LK[set];
    a.show('dai-p-lk-title dai-p-lk-head');
    a.set('dai-p-lk-title', LK_SET[set]);
    LK_SLOTS.forEach(function (id, k) {
      var r = rows[k];
      if (!r) { a.hide(id); return; }
      a.show(id);
      a.text(lkCell(k, 'i'), LK_PFX[set] + (k + 1));
      a.text(lkCell(k, 'l'), String(r[0]));
      a.text(lkCell(k, 'c'), String(r[1]));
      a.text(lkCell(k, 'a'), yn(r[2]));
      if (rule) {
        var p = lkPred(rule, r), ok = p === r[2];
        a.text(lkCell(k, 'p'), yn(p));
        a.text(lkCell(k, 'o'), ok ? '✓' : '✗');
        tone(a, id, ok ? 'green' : 'red');
      } else {
        a.text(lkCell(k, 'p'), '–'); a.text(lkCell(k, 'o'), '');
        tone(a, id, 'gray');
      }
    });
  };
  var lkModel = function (a, rule, feats) {
    a.show('dai-p-lk-model');
    a.set('dai-p-lk-mf', feats);
    a.set('dai-p-lk-mr', lkRule(rule));
    a.set('dai-p-lk-ma', pct(rule.acc));
  };

  S.push({
    level: 'pro', id: 'ai-leakage-debug', title: 'Debugging a Too-Good Model', pillar: 'Debugging', file: 'leak_check.py',
    tag: 'A loan model scores 100% in testing and fails in production. The cause is <b>target leakage</b>: a feature that is only known <b>after</b> the outcome.',
    code: [
      '# Kestrel Loans: predict default when someone applies',
      'train = load("loans_train.csv")     # 8 loans',
      'test = load("loans_test.csv")       # 6 loans',
      'FEATURES = ["late", "calls"]   # calls = collection calls',
      'def score(rule, rows):',
      '    f, t = rule[:2]',
      '    hits = [(r[f] >= t) == r["default"] for r in rows]',
      '    return sum(hits) / len(rows)',
      '',
      'def fit_stump(rows, features):',
      '    best = None',
      '    for f in features:',
      '        for t in range(1, 5):',
      '            acc = score((f, t), rows)',
      '            if best is None or acc > best[2]:',
      '                best = (f, t, acc)',
      '    return best',
      '',
      'rule = fit_stump(train, FEATURES)   # (\'calls\', 1, 1.0)',
      'print(score(rule, test))            # 1.0  too good?',
      '# calls come AFTER a loan goes bad',
      'live = load("applications_q3.csv")  # calls == 0 for all',
      'print(score(rule, live))            # 0.5, catches 0 of 3',
      'rule = fit_stump(train, ["late"])   # (\'late\', 2, 0.875)',
      'print(score(rule, test), score(rule, live))  # .83 .83'
    ].join('\n'),
    html: svg() +
      I('dai-p-lk-title', 20, 22, LK_SET.train, { cls: 'dai-p-ttl hidden' }) +
      I('dai-p-lk-head', 20, 48, LK_COLS.map(function (c, j) {
        return td(c[0] === 'c' ? 'dai-p-lk-hc' : null, c[1], ['loan', 'late', 'calls', 'default', 'predicted', ''][j]);
      }).join(''), { w: 400, h: 20, cls: 'dai-p-tr dai-p-head hidden' }) +
      LK_SLOTS.map(function (id, k) {
        return I(id, 20, LK_ROW0 + k * LK_PITCH, LK_COLS.map(function (c) {
          return td(lkCell(k, c[0]), c[1], '–', c[0] === 'i' ? 'dai-p-id' : c[0] === 'o' ? 'dai-p-mark' : 'dai-p-num');
        }).join(''), { w: 400, h: 25, cls: 'dai-p-tr gray hidden' });
      }).join('') +
      I('dai-p-lk-time', 20, 316, '<div class="dai-p-steps">' +
        '<span class="dai-p-now">apply: predict here</span><span>loan paid out</span><span>missed payments</span>' +
        '<span class="dai-p-late">collection calls</span><span>default</span></div>', { w: 400, cls: 'dai-p-time hidden' }) +
      I('dai-p-lk-model', 440, 20, '<div class="hd">fit_stump(train)</div>' +
        '<div class="field"><i>features</i><b id="dai-p-lk-mf">–</b></div>' +
        '<div class="field"><i>best rule</i><b id="dai-p-lk-mr">–</b></div>' +
        '<div class="field"><i>train accuracy</i><b id="dai-p-lk-ma">–</b></div>', { w: 344, cls: 'card purple dai-p-tight hidden' }) +
      I('dai-p-lk-check', 440, 20, '<div class="hd">leakage checklist</div>' +
        '<p class="dai-p-li">Is every feature known at decision time?</p>' +
        '<p class="dai-p-li">Split by time or customer, not at random</p>' +
        '<p class="dai-p-li">Fit scalers and encoders on train only</p>' +
        '<p class="dai-p-li">Treat near-perfect scores as a bug report</p>', { w: 344, cls: 'card green dai-p-list hidden' }) +
      I('dai-p-lk-acc', 440, 168, '<div class="hd">accuracy</div>', { w: 344, h: 150, cls: 'card gray hidden' }) +
      barRow('dai-p-lk-b0', 452, 198, 320, 'leaky · test', 'red') +
      barRow('dai-p-lk-b1', 452, 226, 320, 'leaky · live', 'red') +
      barRow('dai-p-lk-b2', 452, 254, 320, 'fixed · test', 'green') +
      barRow('dai-p-lk-b3', 452, 282, 320, 'fixed · live', 'green') +
      I('dai-p-lk-caught', 440, 328, '<div class="field"><i>live defaulters caught</i><b id="dai-p-lk-cv">–</b></div>', { w: 344, cls: 'card red hidden' }) +
      moral('dai-p-lk-moral', 398, 'Too good to be true? Ask when each feature is known'),
    steps: [
      { line: [0, 19, 22], say: 'Kestrel Loans’ default model scored <b>100%</b> on its test set. Three months live, it has caught <b>0 of ' + LK_DEF + '</b> defaulters.', run: function (a) {
        a.show('dai-p-lk-acc dai-p-lk-caught');
        setBar(a, 'dai-p-lk-b0', LK_RES[0][0], pct(LK_RES[0][0]));
        setBar(a, 'dai-p-lk-b1', LK_RES[0][1], pct(LK_RES[0][1]));
        a.set('dai-p-lk-cv', LK_C[0] + ' of ' + LK_DEF);
      }, wait: 3200 },
      { line: [1, 3], say: 'Start from the training data: past late payments, <b>collection calls</b>, and whether the loan defaulted.', run: function (a) {
        lkTable(a, 'train', null);
      }, wait: 2800 },
      { line: [9, 10, 11, 12, 13, 14, 15, 16, 18], say: '<code>fit_stump</code> tries every feature and threshold. “late ≥ 2” gets ' + pct(LK_FIXED.acc) + ', but “calls ≥ 1” is <b>perfect</b>, so it wins.', run: function (a) {
        lkModel(a, LK_LEAKY, 'late, calls');
        lkTable(a, 'train', LK_LEAKY);
      }, wait: 3200 },
      { line: [4, 5, 6, 7, 19], say: 'On the 6 test loans it is perfect again: <b>' + pct(LK_RES[0][0]) + '</b>. A random split cannot catch this bug.', run: function (a) {
        lkTable(a, 'test', LK_LEAKY);
      }, wait: 2800 },
      { line: [20], say: 'Ask when each column is <b>known</b>. Collection calls start only after payments stop: at application time they do not exist yet.', run: function (a) {
        a.show('dai-p-lk-time');
        tone(a, LK_CALLS, 'red'); a.add(LK_CALLS, 'dai-p-leak');
      }, wait: 3200 },
      { line: [21, 22], say: 'Live, every applicant has calls = 0, so the model predicts “no default” for all. Accuracy <b>' + pct(LK_RES[0][1]) + '</b>, defaulters caught <b>0 of ' + LK_DEF + '</b>.', run: function (a) {
        lkTable(a, 'live', LK_LEAKY);
        tone(a, LK_CALLS, 'red'); a.add(LK_CALLS, 'dai-p-leak');
      }, wait: 3200 },
      { line: [23], say: 'Fix: train only on what is known when someone applies. The best rule is now <b>late ≥ 2</b>, with ' + pct(LK_FIXED.acc) + ' on train.', run: function (a) {
        a.hide('dai-p-lk-time');
        a.rm(LK_CALLS, 'dai-p-leak'); tone(a, ['dai-p-lk-hc'], null);
        lkModel(a, LK_FIXED, 'late');
        lkTable(a, 'train', LK_FIXED);
      }, wait: 3000 },
      { line: [24], say: 'The honest model scores <b>' + pct(LK_RES[1][0]) + '</b> on test and <b>' + pct(LK_RES[1][1]) + '</b> live, catching ' + LK_C[1] + ' of ' + LK_DEF + '. Lower, but true.', run: function (a) {
        lkTable(a, 'live', LK_FIXED);
        setBar(a, 'dai-p-lk-b2', LK_RES[1][0], pct(LK_RES[1][0]));
        setBar(a, 'dai-p-lk-b3', LK_RES[1][1], pct(LK_RES[1][1]));
        a.set('dai-p-lk-cv', LK_C[1] + ' of ' + LK_DEF);
        tone(a, 'dai-p-lk-caught', 'green');
      }, wait: 3200 },
      { line: [20], say: 'Keep a <b>leakage checklist</b> for every model review, so this is caught before launch next time.', run: function (a) {
        a.hide('dai-p-lk-model'); a.show('dai-p-lk-check');
      }, wait: 3000 },
      { line: [24], say: 'A score that matches production beats a perfect score that does not.', run: function (a) {
        a.show('dai-p-lk-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Choosing a model to ship ======================= */
  var CM = [
    { name: 'logreg', auc: 0.81, ms: 2, cost: 40, explain: true },
    { name: 'boosted', auc: 0.88, ms: 9, cost: 120, explain: true },
    { name: 'neural', auc: 0.89, ms: 65, cost: 900, explain: false }
  ];
  var CM_MAXMS = 50, CM_MUST = true, CM_VPP = 150, CM_BASE = CM[0];
  var cmPass = function (m) { return [m.ms <= CM_MAXMS, m.explain || !CM_MUST]; };
  var cmOk = function (m) { var p = cmPass(m); return p[0] && p[1]; };
  var cmGain = function (m) { return Math.round((m.auc - CM_BASE.auc) * 100 * CM_VPP); };
  var cmNet = function (m) { return Math.round((m.auc - CM_BASE.auc) * 100 * CM_VPP - (m.cost - CM_BASE.cost)); };
  var CM_NET = CM.map(cmNet);
  var CM_PICK = CM.reduce(function (b, m, k) { return cmOk(m) && (b < 0 || CM_NET[k] > CM_NET[b]) ? k : b; }, -1);
  var CM_AUCTOP = CM.reduce(function (b, m, k) { return m.auc > CM[b].auc ? k : b; }, 0);
  var CM_MAXNET = Math.max.apply(null, CM_NET);
  if (CM_NET.join() !== '0,970,340' || CM.map(cmOk).join() !== 'true,true,false' || CM_PICK !== 1 || CM_AUCTOP !== 2 ||
      cmGain(CM[1]) !== 1050 || cmGain(CM[2]) !== 1200) throw new Error('ai-choose-model: data');

  var CM_W = [['n', 110], ['a', 70], ['m', 82], ['c', 96], ['e', 96], ['g', 160], ['v', 90]];
  var cmCells = function (m, k) {
    var v = [m.name, f2(m.auc), m.ms + ' ms', usd(m.cost), m.explain ? 'yes' : 'no', '–', '–'];
    return CM_W.map(function (c, j) { return td('dai-p-cm-' + k + c[0], c[1], v[j], j ? 'dai-p-num' : 'dai-p-id'); }).join('');
  };
  var CM_ROWS = CM.map(function (m, k) { return 'dai-p-cm-r' + k; });
  var cmGate = function (a, k, upto) {
    var p = cmPass(CM[k]);
    var fail = !p[0] ? 'too slow' : upto > 1 && !p[1] ? 'no reasons' : '';
    if (!p[0] && upto > 1 && !p[1]) fail = 'slow, no reasons';
    a.set('dai-p-cm-' + k + 'g', fail ? '✗ ' + fail : '✓ passes');
    tone(a, 'dai-p-cm-' + k + 'g', fail ? 'red' : 'green');
    tone(a, CM_ROWS[k], fail ? 'red' : 'gray');
    if (fail) a.add(CM_ROWS[k], 'dai-p-out-row'); else a.rm(CM_ROWS[k], 'dai-p-out-row');
  };
  var cmValue = function (a, k) {
    a.set('dai-p-cm-' + k + 'v', (CM_NET[k] > 0 ? '+' : '') + usd(CM_NET[k]));
    setBar(a, 'dai-p-cm-b' + k, CM_NET[k] / CM_MAXNET, (CM_NET[k] > 0 ? '+' : '') + usd(CM_NET[k]) + ' / month');
  };

  S.push({
    level: 'pro', id: 'ai-choose-model', title: 'Choosing a Model to Ship', pillar: 'Decision', file: 'choose_model.py',
    tag: 'The most accurate model is not always the right one. Apply the <b>hard limits</b> first, then compare the <b>money</b> each remaining model is worth.',
    code: [
      '# Harbor Insurance: flag risky claims for review',
      '#   name        AUC  p95 ms  $/month  explainable',
      'MODELS = [("logreg",  0.81,  2,   40, True),',
      '          ("boosted", 0.88,  9,  120, True),',
      '          ("neural",  0.89, 65,  900, False)]',
      '# all three measured on the same held-out month',
      'MAX_MS = 50            # the claim screen must stay fast',
      'MUST_EXPLAIN = True    # reviewers must see the reasons',
      'VALUE_PER_POINT = 150  # $ a month per +0.01 AUC',
      'base = MODELS[0]       # simplest model = baseline',
      '',
      'def passes(m):',
      '    _, auc, ms, cost, explain = m',
      '    return ms <= MAX_MS and (explain or not MUST_EXPLAIN)',
      '',
      'def net_value(m):      # $ a month vs the baseline',
      '    gain = (m[1] - base[1]) * 100 * VALUE_PER_POINT',
      '    return round(gain - (m[3] - base[3]))',
      '',
      'for m in MODELS:',
      '    print(m[0], passes(m), net_value(m))',
      '# logreg True 0 | boosted True 970 | neural False 340',
      'ok = [m for m in MODELS if passes(m)]',
      'pick = max(ok, key=net_value)[0]     # "boosted"'
    ].join('\n'),
    html: svg() +
      I('dai-p-cm-req', 20, 20, '<div class="hd">requirements · claims triage</div>' +
        '<div class="field"><i>p95 latency</i><b>≤ ' + CM_MAXMS + ' ms</b></div>' +
        '<div class="field"><i>reasons for each flag</i><b>required</b></div>' +
        '<div class="field"><i>+0.01 AUC is worth</i><b>' + usd(CM_VPP) + ' / month</b></div>', { w: 360, cls: 'card amber dai-p-tight hidden' }) +
      I('dai-p-cm-auc', 404, 20, '<div class="hd">if you only look at AUC</div>' +
        '<p class="dai-p-li">neural ' + f2(CM[2].auc) + ' &gt; boosted ' + f2(CM[1].auc) + ' &gt; logreg ' + f2(CM[0].auc) + '</p>' +
        '<p class="dai-p-li">The leader wins by just 0.01</p>', { w: 376, cls: 'card gray hidden' }) +
      I('dai-p-cm-dec', 404, 20, '<div class="hd">decision</div>' +
        '<p class="dai-p-li">Ship <b>boosted</b>: +' + usd(CM_NET[1]) + ' / month</p>' +
        '<p class="dai-p-li">Keep logreg as the fallback</p>' +
        '<p class="dai-p-li">Review again when costs or data change</p>', { w: 376, cls: 'card green hidden' }) +
      I('dai-p-cm-head', 20, 172, CM_W.map(function (c, j) {
        return td('dai-p-cm-h' + c[0], c[1], ['model', 'AUC', 'p95', 'cost / month', 'explainable', 'gates', 'net value'][j]);
      }).join(''), { w: 760, h: 20, cls: 'dai-p-tr dai-p-head hidden' }) +
      CM.map(function (m, k) { return I(CM_ROWS[k], 20, 196 + k * 32, cmCells(m, k), { w: 760, h: 27, cls: 'dai-p-tr gray hidden' }); }).join('') +
      CM.map(function (m, k) { return barRow('dai-p-cm-b' + k, 20, 300 + k * 26, 520, m.name, k === 2 ? 'gray' : k === 1 ? 'green' : 'blue'); }).join('') +
      I('dai-p-cm-ghost', 552, 352, 'ignores the gates', { cls: 'dai-p-note hidden' }) +
      moral('dai-p-cm-moral', 398, 'Gates first, then value per month: pick the model that pays'),
    steps: [
      { line: [0, 6, 7, 8], say: 'Harbor Insurance wants a model that flags risky claims. First write down the <b>requirements</b>, including what better accuracy is worth.', run: function (a) {
        a.show('dai-p-cm-req');
      }, wait: 3000 },
      { line: [1, 2, 9], say: 'Start with the simplest candidate, <b>logistic regression</b>. It is fast and cheap, and it becomes the baseline.', run: function (a) {
        a.show('dai-p-cm-head ' + CM_ROWS[0]);
      }, wait: 2800 },
      { line: [3, 4, 5], say: 'Two stronger candidates were measured on the <b>same held-out month</b>: boosted trees and a neural network.', run: function (a) {
        a.show(CM_ROWS[1]);
        a.later(300, function () { a.show(CM_ROWS[2]); });
      }, wait: 2800 },
      { line: [1, 2, 3, 4], say: 'Ranked by AUC alone, the <b>neural network</b> wins, by just 0.01.', run: function (a) {
        a.show('dai-p-cm-auc');
        a.add(['dai-p-cm-ha'].concat(CM.map(function (m, k) { return 'dai-p-cm-' + k + 'a'; })), 'dai-p-hl');
        a.add(CM_ROWS[CM_AUCTOP], 'glow');
      }, wait: 2800 },
      { line: [6, 11, 12, 13], say: 'Gate 1: p95 latency must be ≤ ' + CM_MAXMS + ' ms. The neural network needs <b>' + CM[2].ms + ' ms</b>, so it fails.', run: function (a) {
        a.rm(CM_ROWS, 'glow');
        a.rm(['dai-p-cm-ha'].concat(CM.map(function (m, k) { return 'dai-p-cm-' + k + 'a'; })), 'dai-p-hl');
        a.add(['dai-p-cm-hm', 'dai-p-cm-hg'].concat(CM.map(function (m, k) { return 'dai-p-cm-' + k + 'm'; })), 'dai-p-hl');
        CM.forEach(function (m, k) { cmGate(a, k, 1); });
      }, wait: 3000 },
      { line: [7, 13], say: 'Gate 2: reviewers must see <b>why</b> a claim was flagged. Logistic regression and boosted trees can show reasons; this neural network cannot.', run: function (a) {
        a.rm(['dai-p-cm-hm'].concat(CM.map(function (m, k) { return 'dai-p-cm-' + k + 'm'; })), 'dai-p-hl');
        a.add(['dai-p-cm-he', 'dai-p-cm-hg'].concat(CM.map(function (m, k) { return 'dai-p-cm-' + k + 'e'; })), 'dai-p-hl');
        CM.forEach(function (m, k) { cmGate(a, k, 2); });
      }, wait: 3200 },
      { line: [15, 16, 17, 19, 20], say: 'Now the money. Boosted gains 7 points × ' + usd(CM_VPP) + ' = ' + usd(cmGain(CM[1])) + ', minus ' + usd(CM[1].cost - CM_BASE.cost) + ' extra running cost: <b>+' + usd(CM_NET[1]) + ' a month</b>.', run: function (a) {
        a.rm(['dai-p-cm-he'].concat(CM.map(function (m, k) { return 'dai-p-cm-' + k + 'e'; })), 'dai-p-hl');
        a.add(['dai-p-cm-hv', 'dai-p-cm-hg'], 'dai-p-hl');
        cmValue(a, 0); cmValue(a, 1);
      }, wait: 3400 },
      { line: [21], say: 'Even if we ignored the gates, the neural network’s GPU bill eats most of its gain: ' + usd(cmGain(CM[2])) + ' − ' + usd(CM[2].cost - CM_BASE.cost) + ' = only <b>+' + usd(CM_NET[2]) + '</b>.', run: function (a) {
        cmValue(a, 2);
        a.show('dai-p-cm-ghost');
      }, wait: 3200 },
      { line: [22, 23], say: 'Decision: ship <b>boosted trees</b>. Keep logistic regression ready as a fallback, and write down when to review the choice.', run: function (a) {
        a.hide('dai-p-cm-auc'); a.show('dai-p-cm-dec');
        a.rm(['dai-p-cm-hv', 'dai-p-cm-hg'], 'dai-p-hl');
        tone(a, CM_ROWS[CM_PICK], 'green'); a.add(CM_ROWS[CM_PICK], 'glow');
      }, wait: 3200 },
      { line: [23], say: 'A model choice is a business decision: hard limits first, then value minus cost.', run: function (a) {
        a.rm(CM_ROWS[CM_PICK], 'glow');
        a.show('dai-p-cm-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ai-churn-case': {
      facts: [
        ['Threshold', 'A model outputs a probability; the threshold turns it into an action. 0.5 is only a default'],
        ['Expected profit', '<code>gain × caught − cost × contacted</code>, computed on held-out data for each threshold'],
        ['Break-even', 'With well-calibrated scores, act when <code>p × gain &gt; cost</code>, here p &gt; 10 / 60 ≈ 0.17'],
        ['Precision vs recall', 'A higher threshold gives fewer, surer contacts (precision); a lower one misses fewer leavers (recall)']
      ],
      pitfalls: [
        'Choosing the threshold that maximises accuracy when the two kinds of error cost very different amounts.',
        'Tuning the threshold on the same tiny sample you report it on: use a separate validation set or many months of data.',
        'Forgetting that an offer can change behaviour: measure the real uplift with a control group that gets no offer.'
      ],
      uses: [
        'Retention offers, fraud reviews, sales leads: anywhere a score decides who gets costly attention.',
        'Capacity limits: when the team can only call 100 people a day, take the top 100 scores instead of a fixed threshold.',
        'Monthly review: re-run the profit curve when prices, offer costs or the model change.'
      ],
      interview: [
        { q: 'How would you choose a classification threshold for a churn campaign?', a: 'Put a value on each outcome (cost of an offer, value of a saved customer, chance the offer works), compute expected profit for a range of thresholds on held-out data, and pick the peak. Then confirm it with a controlled experiment.' },
        { q: 'Why can a lower-accuracy threshold be better?', a: 'Accuracy counts every mistake the same. When missing a leaver costs much more than a wasted offer, accepting more false positives to catch more leavers raises profit even though accuracy falls.' },
        { q: 'What does calibration have to do with thresholds?', a: 'If a score of 0.3 really means a 30% chance, you can set the threshold from the cost ratio directly. If scores are not calibrated, calibrate them (Platt scaling, isotonic regression) or pick the threshold empirically.' }
      ]
    },
    'ai-recommender': {
      facts: [
        ['Item-based filtering', 'Score an item by how similar it is to items the user already has; similarity comes from shared buyers'],
        ['Cosine similarity', '<code>a·b / (‖a‖ ‖b‖)</code> between item columns; 1 = always bought together, 0 = never'],
        ['Baseline', 'Most-popular items: easy to build and often hard to beat, so every model must be compared with it'],
        ['Hit rate @ k', 'Share of test users whose next purchase is in the top k suggestions']
      ],
      pitfalls: [
        'Testing on purchases the model already saw: hold out each user’s later purchases instead.',
        'Only recommending best-sellers: popular items crowd out the long tail and every user sees the same list.',
        'Ignoring cold start: new users and new items have no history, so plan a fallback (popular, content-based, or asking).'
      ],
      uses: [
        'Shops, streaming services and news sites: “people who bought this also bought …”.',
        'Internal tools: suggesting related documents, tickets or courses.',
        'Large catalogues: approximate nearest-neighbour search over item vectors instead of a full similarity matrix.'
      ],
      interview: [
        { q: 'Item-based or user-based collaborative filtering?', a: 'Item-based is usually more stable, because items change less than users and there are often fewer of them, so the similarity table can be precomputed. User-based adapts faster to one person’s new taste but is costlier at scale.' },
        { q: 'How would you evaluate a recommender offline and online?', a: 'Offline: hold out later interactions and measure hit rate, precision or NDCG at k against a popularity baseline. Online: an A/B test on clicks, purchases or revenue, because offline gains do not always carry over.' },
        { q: 'How do you handle cold start?', a: 'For new users, show popular or trending items, or ask for a few preferences. For new items, use content features (category, text, embeddings) until enough interactions exist.' }
      ]
    },
    'ai-leakage-debug': {
      facts: [
        ['Target leakage', 'A feature that contains information only available after the outcome, or derived from it'],
        ['Train–test contamination', 'The same customer, duplicate rows or future data on both sides of the split'],
        ['Symptom', 'Offline scores far better than expected, then a large drop in production'],
        ['Point-in-time data', 'Build every training row only from values that existed at the decision moment']
      ],
      pitfalls: [
        'Splitting time-ordered data at random, so the model trains on the future.',
        'Fitting scalers, encoders or feature selection on the full data set before the split.',
        'Using fields filled in by staff after the event, such as “collections status” or “refund reason”.'
      ],
      uses: [
        'Credit, fraud and churn models, where many fields are updated after the outcome.',
        'Medical models: a test that is only ordered when the doctor already suspects the disease.',
        'Any model review: ask “when is this value known?” for each feature.'
      ],
      interview: [
        { q: 'Your model gets 99% AUC offline. What do you check first?', a: 'Leakage: rank features by importance and ask when each one is known, look for IDs or post-outcome fields, check for duplicates across the split, and re-split by time or by customer.' },
        { q: 'What is the difference between target leakage and train–test contamination?', a: 'Target leakage is a feature that encodes the answer. Contamination is when test examples, or close copies, are seen during training. Both make offline scores look better than reality.' },
        { q: 'How do you prevent leakage in a pipeline?', a: 'Use point-in-time feature snapshots, split before any fitting, put preprocessing inside the model pipeline so it is fit on train only, and validate on a later time period.' }
      ]
    },
    'ai-choose-model': {
      facts: [
        ['Hard gates', 'Latency, memory, explainability, privacy and budget limits that rule a model out whatever its score'],
        ['Baseline first', 'Measure a simple model first; every extra bit of complexity must beat it by enough to pay for itself'],
        ['Value per point', 'Translate metric gains into money or time with the business owner, then subtract running cost'],
        ['Same test set', 'Compare candidates on identical held-out data, ideally a later time period']
      ],
      pitfalls: [
        'Choosing by leaderboard rank when the top models differ by less than the noise in the test set.',
        'Measuring latency on a laptop instead of at p95 under production load.',
        'Forgetting maintenance cost: retraining time, GPU bills and the skills the team needs to keep it running.'
      ],
      uses: [
        'Model review meetings: a one-page table of candidates, gates and net value.',
        'Re-evaluating when traffic, hardware prices or regulations change.',
        'Keeping the simple model as a fallback for outages or drift.'
      ],
      interview: [
        { q: 'Model A is 1 point more accurate but 10× more expensive. How do you decide?', a: 'Check the hard requirements first (latency, explainability, budget). Then convert the accuracy gain into business value and compare it with the extra cost, including maintenance. Pick the one with the highest net value that passes every gate.' },
        { q: 'Why keep a simple baseline in production?', a: 'It shows whether the complex model is really adding value, it is easy to explain, and it is a safe fallback when the main model fails or drifts.' },
        { q: 'Why look at p95 latency rather than the average?', a: 'Users feel the slow requests. The average hides a long tail, while p95 says 95% of requests are faster than this value.' }
      ]
    }
  });
})();
