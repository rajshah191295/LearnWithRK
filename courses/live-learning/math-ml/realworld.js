/* Math for ML track: Real world lessons (level 'pro').
 * A fraud model drowning a review team (base rates, Bayes, costed thresholds), a NaN-loss incident runbook,
 * and an A/B test that looks like a win but is not yet one (standard error, p-value, interval, power).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (paint() shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with tmathml- (CSS: core.css + realworld.css).
 * Uses the prose-free helpers window.TMML from core.js (loaded first).
 * Numbers on stage come from the fixed data in each lesson; a check throws if they drift.
 * Kumo Pay, Hoshi Logistics, Sakura Mart and every figure are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, T = window.TMML, f = T.f;
  var S = [];
  var comma = function (v) { return Math.round(v).toLocaleString('en-US'); };

  /* ======================= 1. Fraud alerts and base rates ======================= */
  var FN_ = 10000, FBASE = 0.01, FMISS = 30000, FREV = 500;
  var fPlan = function (recall, fpr) {
    var fraud = FN_ * FBASE, legit = FN_ - fraud, tp = Math.round(recall * fraud), fp = Math.round(fpr * legit);
    var r = { tp: tp, fn: fraud - tp, fp: fp, tn: legit - fp, flags: tp + fp };
    r.prec = tp / r.flags; r.acc = (tp + r.tn) / FN_; r.cost = r.fn * FMISS + r.flags * FREV;
    return r;
  };
  var FA = fPlan(0.90, 0.05), FB = fPlan(0.75, 0.01);
  var fBayes = 0.90 * FBASE / (FA.flags / FN_);
  if (FA.tp !== 90 || FA.fp !== 495 || FA.tn !== 9405 || FA.flags !== 585 || FA.prec.toFixed(3) !== '0.154' || !T.near(fBayes, FA.prec) ||
    FA.acc !== 0.9495 || FB.tp !== 75 || FB.fp !== 99 || FB.flags !== 174 || FB.prec.toFixed(3) !== '0.431' || FA.cost !== 592500 ||
    FB.cost !== 837000 || FB.fn !== 25) throw new Error('fraud-base-rates: data');
  var fCard = function (id, x, y, w, hd, tone) {
    return I(id, x, y, '<div class="hd">' + hd + '</div><div class="tmathml-big" id="' + id + 'v">–</div>', { w: w, cls: 'card ' + tone + ' hidden' });
  };
  var FW = [['w0', 220, 92, 110, 118], ['w1', 220, 92, 330, 118], ['w2', 110, 196, 64, 234], ['w3', 110, 196, 170, 234], ['w4', 330, 196, 280, 234], ['w5', 330, 196, 390, 234]];
  var fW = function (ks) { return ks.map(function (k) { return 'tmathml-f-' + FW[k][0]; }).join(' '); };
  var fRows = ['tmathml-f-m0', 'tmathml-f-m1', 'tmathml-f-m2', 'tmathml-f-m3', 'tmathml-f-m4', 'tmathml-f-m5'];
  var fAll = 'tmathml-f-root tmathml-f-fr tmathml-f-lg tmathml-f-tp tmathml-f-fn tmathml-f-fp tmathml-f-tn ' + fW([0, 1, 2, 3, 4, 5]) +
    ' tmathml-f-sum tmathml-f-hd ' + fRows.join(' ') + ' tmathml-f-n tmathml-f-moral';
  var fPaint = T.paint(fAll);
  var fTree = function (a, p, level) {
    a.text('tmathml-f-rootv', '10,000');
    a.text('tmathml-f-frv', level > 0 ? '100' : '–'); a.text('tmathml-f-lgv', level > 0 ? '9,900' : '–');
    a.text('tmathml-f-tpv', level > 1 ? comma(p.tp) : '–'); a.text('tmathml-f-fnv', level > 1 ? comma(p.fn) : '–');
    a.text('tmathml-f-fpv', level > 2 ? comma(p.fp) : '–'); a.text('tmathml-f-tnv', level > 2 ? comma(p.tn) : '–');
    a.rm('tmathml-f-tp tmathml-f-fn tmathml-f-fp tmathml-f-tn', 'glow dim');
  };
  var fShow = function (level) {
    var s = 'tmathml-f-root';
    if (level > 0) s += ' tmathml-f-fr tmathml-f-lg ' + fW([0, 1]);
    if (level > 1) s += ' tmathml-f-tp tmathml-f-fn ' + fW([2, 3]);
    if (level > 2) s += ' tmathml-f-fp tmathml-f-tn ' + fW([4, 5]);
    return s + ' ';
  };
  var pc = function (v) { return (v * 100).toFixed(1) + '%'; };
  var FCOLS = {
    a: [comma(FA.flags), pc(FA.prec), '90%', pc(FA.acc), comma(FA.fn), '¥' + comma(FA.cost)],
    b: [comma(FB.flags), pc(FB.prec), '75%', pc(FB.acc), comma(FB.fn), '¥' + comma(FB.cost)]
  };
  /* metrics table: n rows filled, with or without the B column */
  var fMetrics = function (a, n, withB) {
    fRows.forEach(function (id, k) { a.text(id + 'a', k < n ? FCOLS.a[k] : ''); a.text(id + 'b', withB && k < n ? FCOLS.b[k] : ''); });
    a.rm(fRows, 'glow');
    return 'tmathml-f-hd ' + fRows.slice(0, n).join(' ') + ' ';
  };
  var fNote = function (a, tone, html) { T.tone(a, 'tmathml-f-n', tone); a.text('tmathml-f-n', html); };
  var fSum = function (a, html) { a.text('tmathml-f-sumt', html); };

  S.push({
    level: 'pro', id: 'fraud-base-rates', title: 'Fraud Alerts & the Base-Rate Trap', pillar: 'Probability', file: 'alerts.py',
    tag: 'A “95% accurate” fraud model can still send reviewers <b>mostly false alarms</b>. Start from the base rate, then pick the threshold by the <b>cost</b> of each kind of error.',
    code: [
      'n, base = 10_000, 0.01                # payments a day, fraud rate',
      'fraud = n * base                      # 100',
      'legit = n - fraud                     # 9,900',
      'tp = 0.90 * fraud                     # recall 90%  -> 90 caught',
      'fp = 0.05 * legit                     # false-positive rate 5% -> 495',
      'fn, tn = fraud - tp, legit - fp       # 10 missed, 9,405 passed',
      '',
      'flags = tp + fp                       # 585 alerts a day',
      'print(round(tp / flags, 3))           # precision 0.154',
      '',
      '# Bayes: P(fraud | flag) = P(flag | fraud) P(fraud) / P(flag)',
      'print(round(0.90 * base / (flags / n), 3))   # 0.154',
      '',
      'print((tp + tn) / n)                  # accuracy 0.9495',
      'print(legit / n)                      # "never fraud" scores 0.99',
      '',
      'def plan(recall, fpr):                # a stricter threshold: B',
      '    tp, fp = recall * fraud, fpr * legit',
      '    return tp, fp, fraud - tp',
      'print(plan(0.75, 0.01))               # (75, 99, 25) -> precision 0.431',
      '',
      'MISS, REVIEW = 30_000, 500            # yen per missed fraud, per review',
      'def cost(recall, fpr):',
      '    tp, fp, fn = plan(recall, fpr)',
      '    return fn * MISS + (tp + fp) * REVIEW',
      'print(cost(0.90, 0.05), cost(0.75, 0.01))   # ≈ 592500 837000'
    ].join('\n'),
    html: T.svg(FW.map(function (r) { return T.vec('tmathml-f-' + r[0], r[1], r[2], r[3], r[4], 'gray'); }).join('')) +
      fCard('tmathml-f-root', 150, 16, 140, 'Payments / day', 'blue') +
      fCard('tmathml-f-fr', 40, 120, 140, 'Fraud (1%)', 'red') +
      fCard('tmathml-f-lg', 260, 120, 140, 'Legit (99%)', 'green') +
      fCard('tmathml-f-tp', 14, 236, 100, 'Caught', 'green') +
      fCard('tmathml-f-fn', 120, 236, 100, 'Missed', 'red') +
      fCard('tmathml-f-fp', 230, 236, 100, 'False alarm', 'amber') +
      fCard('tmathml-f-tn', 340, 236, 100, 'Passed', 'gray') +
      I('tmathml-f-sum', 14, 330, '<span id="tmathml-f-sumt">–</span>', { w: 426, cls: 'tmathml-tr amber hidden' }) +
      T.row('tmathml-f-hd', 466, 24, 314, [[124, 'per day'], [76, 'A (now)', '', 'r'], [80, 'B (strict)', '', 'r']], 'tmathml-th') +
      [['Alerts', 'gray'], ['Precision', 'amber'], ['Recall', 'gray'], ['Accuracy', 'gray'], ['Missed fraud', 'red'], ['Cost', 'blue']].map(function (r, k) {
        return T.row(fRows[k], 466, 54 + k * 34, 314, [[124, r[0]], [76, '', fRows[k] + 'a', 'r m b'], [80, '', fRows[k] + 'b', 'r m b']], r[1]);
      }).join('') +
      T.note('tmathml-f-n', 466, 262, 314, '–', 'gray') +
      T.moral('tmathml-f-moral', 398, 'Start from the base rate; choose the threshold by what each error costs'),
    steps: [
      { line: [0], say: '<b>Kumo Pay</b> launched a fraud model that is “95% accurate”. A week later its three reviewers say almost every alert they open is an <b>innocent</b> payment.', run: function (a) {
        fPaint(a, fShow(0) + fMetrics(a, 1, false) + 'tmathml-f-n'); fTree(a, FA, 0);
        fNote(a, 'red', '585 alerts a day. Is the model broken, or is this what the maths says?');
      }, wait: 3800 },
      { line: [0, 1, 2], say: 'Start with the <b>base rate</b>. 1% of the 10,000 daily payments are fraud: <b>100</b> fraud, 9,900 legit.', run: function (a) {
        fPaint(a, fShow(1) + fMetrics(a, 0, false) + 'tmathml-f-n'); fTree(a, FA, 1);
        fNote(a, 'blue', 'Think in counts, not percentages: they are much harder to get wrong.');
      }, wait: 3600 },
      { line: [3], say: 'The model catches 90% of fraud (its <b>recall</b>): <b>90</b> caught, 10 missed.', run: function (a) {
        fPaint(a, fShow(2) + fMetrics(a, 0, false) + 'tmathml-f-n'); fTree(a, FA, 2);
        fNote(a, 'green', 'Recall = caught ÷ all fraud = 90 ÷ 100.');
      }, wait: 3400 },
      { line: [4, 5], say: 'It also flags 5% of legit payments. 5% sounds small, but 5% of 9,900 is <b>495 false alarms</b>: far more than the 90 real cases.', run: function (a) {
        fPaint(a, fShow(3) + fMetrics(a, 0, false) + 'tmathml-f-n'); fTree(a, FA, 3);
        a.add('tmathml-f-fp', 'glow');
        fNote(a, 'amber', 'A small rate times a <b>big</b> group beats a big rate times a small group.');
      }, wait: 3800 },
      { line: [7, 8], say: 'Alerts = 90 + 495 = <b>585</b>, and only 90 of them are fraud: a <b>precision</b> of 15.4%. About 1 alert in 6.5 is real.', run: function (a) {
        fPaint(a, fShow(3) + 'tmathml-f-sum ' + fMetrics(a, 2, false)); fTree(a, FA, 3);
        a.add('tmathml-f-tp tmathml-f-fp', 'glow');
        fSum(a, 'precision = 90 ÷ (90 + 495) = <b>15.4%</b>');
      }, wait: 3800 },
      { line: [10, 11], say: '<b>Bayes’ rule</b> says the same in one line: P(fraud | flag) = 0.90 × 0.01 ÷ 0.0585 = <b>0.154</b>. The tree is Bayes with counts.', run: function (a) {
        fPaint(a, fShow(3) + 'tmathml-f-sum ' + fMetrics(a, 2, false) + 'tmathml-f-n'); fTree(a, FA, 3);
        fSum(a, 'precision = 90 ÷ (90 + 495) = <b>15.4%</b>');
        fNote(a, 'purple', 'P(flag) = 585 ÷ 10,000 = 0.0585. The prior P(fraud) = 0.01 does most of the work.');
      }, wait: 3800 },
      { line: [13, 14], say: 'Accuracy is (90 + 9,405) ÷ 10,000 = <b>94.95%</b>. But a model that <b>never</b> flags anything scores 99%. With rare events, accuracy hides the problem.', run: function (a) {
        fPaint(a, fShow(3) + fMetrics(a, 4, false) + 'tmathml-f-n'); fTree(a, FA, 3);
        a.add('tmathml-f-m3', 'glow');
        fNote(a, 'red', 'Report precision and recall (or the full counts) for rare classes, never accuracy alone.');
      }, wait: 3800 },
      { line: [16, 17, 18, 19], say: 'A stricter threshold, plan B: recall 75%, false-positive rate 1%. Only <b>174</b> alerts and precision 43.1%, but <b>25</b> frauds slip through.', run: function (a) {
        fPaint(a, fShow(3) + fMetrics(a, 5, true) + 'tmathml-f-n'); fTree(a, FB, 3);
        a.add('tmathml-f-fn', 'glow');
        fNote(a, 'amber', 'Every threshold trades false alarms for missed fraud. There is no free lunch.');
      }, wait: 3800 },
      { line: [21, 22, 23, 24, 25], say: 'Price both errors: a missed fraud costs about ¥30,000, a review ¥500. Plan A costs <b>¥592,500</b> a day, plan B ¥837,000. The noisy plan is cheaper.', run: function (a) {
        fPaint(a, fShow(3) + fMetrics(a, 6, true) + 'tmathml-f-n'); fTree(a, FA, 3);
        a.add('tmathml-f-m5', 'glow');
        fNote(a, 'green', 'Advice: keep A, but sort alerts by score and add a reviewer at peak hours. Re-check when the fraud rate moves.');
      }, wait: 4200 },
      { line: [10, 21], say: 'Low precision is not always a bug; it is often just a rare event.', run: function (a) {
        fPaint(a, fShow(3) + fMetrics(a, 6, true) + 'tmathml-f-moral'); fTree(a, FA, 3);
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. NaN loss incident ======================= */
  var NG = 1.44, NF = 0.64;
  var nW = [1]; for (var q = 0; q < 3; q++) nW.push(nW[q] - 1.1 * 2 * nW[q]);
  var NGRAD = [300, 400], NNORM = Math.sqrt(NGRAD[0] * NGRAD[0] + NGRAD[1] * NGRAD[1]), NCLIP = NGRAD.map(function (g) { return g * 5 / NNORM; });
  if (nW.slice(1).map(function (w) { return (w * w).toFixed(3); }).join() !== '1.440,2.074,2.986' || !T.near((1 - 2 * 0.1) * (1 - 2 * 0.1), NF) ||
    !T.near((1 - 2 * 1.1) * (1 - 2 * 1.1), NG) || NNORM !== 500 || NCLIP.join() !== '3,4' || (-Math.log(1e-7)).toFixed(3) !== '16.118' ||
    Math.pow(NG, 30).toFixed(0) !== '56348') throw new Error('nan-loss-incident: data');
  var nX = function (k) { return 44 + k * 12; }, nY = function (lg) { return 118 - lg * 16; };
  var nUp = [], nDown = [];
  for (var k2 = 0; k2 <= 30; k2++) { nUp.push([nX(k2), nY(k2 * Math.log10(NG))]); nDown.push([nX(k2), nY(k2 * Math.log10(NF))]); }
  var nCards = ['tmathml-n-s0', 'tmathml-n-s1', 'tmathml-n-s2', 'tmathml-n-s3'];
  var nAll = 'tmathml-n-chart tmathml-n-up tmathml-n-nan tmathml-n-down ' + nCards.join(' ') + ' tmathml-n-n tmathml-n-e tmathml-n-ok tmathml-n-run tmathml-n-moral';
  var nPaint = T.paint(nAll);
  /* suspect cards: tones per card ('' = gray) */
  var nTone = function (a, tones) { nCards.forEach(function (id, k) { T.tone(a, id, tones[k] || 'gray'); }); a.rm(nCards, 'glow'); };
  var nNote = function (a, tone, html) { T.tone(a, 'tmathml-n-n', tone); a.text('tmathml-n-n', html); };
  var nBase = 'tmathml-n-chart ' + nCards.join(' ') + ' tmathml-n-n ';

  S.push({
    level: 'pro', id: 'nan-loss-incident', title: 'Incident: the Loss Became NaN', pillar: 'Numerics', file: 'nan_runbook.py',
    tag: 'When training prints <b>nan</b>, find the first number that stopped being finite. Three causes cover most cases: a learning rate that is too big, <b>log(0)</b>, and one bad record.',
    code: [
      'import numpy as np',
      '',
      '# 1) learning rate too big: bowl L = w**2',
      'w, lr = 1.0, 1.1',
      'for k in range(3):',
      '    w = w - lr * 2 * w                 # w x (1 - 2*lr) = x -1.2',
      '    print(round(w**2, 3))              # 1.44 2.074 2.986  (x 1.44)',
      '# fix: lr = 0.1 -> w x 0.8, loss x 0.64',
      '',
      '# 2) log(0)',
      'p = np.array([0.0, 0.7, 0.3])          # true class 0 got p = 0',
      'print(-np.log(p[0]))                   # inf  (RuntimeWarning)',
      'print(0.0 * np.inf)                    # nan',
      'p = np.clip(p, 1e-7, 1.0)              # or: loss from logits',
      'loss = -np.log(p[0])                   # 16.118, finite',
      '',
      '# 3) one bad record: a gradient 1000x too big',
      'g = np.array([300.0, 400.0])',
      'norm = np.linalg.norm(g)               # 500.0',
      'if norm > 5.0:',
      '    g = g * (5.0 / norm)               # clip by norm',
      'print(g)                               # [3. 4.]',
      '',
      'assert np.isfinite(loss), "stop: non-finite loss"'
    ].join('\n'),
    html: T.svg(
      '<g id="tmathml-n-chart" class="hidden"><path class="tmathml-axis" d="' + T.seg(44, 28, 44, 222) + '"/>' +
        '<path class="tmathml-dash" d="' + T.seg(44, nY(0), 424, nY(0)) + '"/></g>' +
      T.path('tmathml-n-up', T.poly(nUp), 'tmathml-curve red hidden') +
      T.path('tmathml-n-down', T.poly(nDown), 'tmathml-curve green hidden')) +
      I('tmathml-n-yl', 52, 12, 'loss (log scale)', { cls: 'tmathml-tick' }) +
      I('tmathml-n-l1', 340, nY(0) - 16, 'loss = 1', { cls: 'tmathml-tick' }) +
      I('tmathml-n-nan', nX(31) - 18, 22, 'nan', { cls: 'tmathml-tag red hidden' }) +
      [['tmathml-n-s0', 30, 238, 'Learning rate', 'loss grows by a steady factor'], ['tmathml-n-s1', 236, 238, 'log(0)', 'a probability of exactly 0'],
        ['tmathml-n-s2', 30, 312, 'Bad record', 'one huge value, huge gradient'], ['tmathml-n-s3', 236, 312, 'Overflow', 'exp of a big logit; float16 above 65,504']].map(function (c) {
        return I(c[0], c[1], c[2], '<div class="hd">' + c[3] + '</div><div class="tmathml-small">' + c[4] + '</div>', { w: 196, cls: 'card gray tmathml-node hidden' });
      }).join('') +
      T.note('tmathml-n-n', 460, 24, 320, '–', 'gray') +
      I('tmathml-n-e', 460, 150, '<span id="tmathml-n-et">–</span>', { w: 320, cls: 'tmathml-err hidden' }) +
      T.note('tmathml-n-ok', 460, 150, 320, '<span id="tmathml-n-okt">–</span>', 'green') +
      I('tmathml-n-run', 460, 150, '<div class="hd">Runbook (add to the training loop)</div>' +
        '<div class="field"><i>every step</i><b>assert the loss is finite</b></div><div class="field"><i>every step</i><b>log the gradient norm</b></div>' +
        '<div class="field"><i>on load</i><b>check value ranges</b></div><div class="field"><i>every N steps</i><b>save a checkpoint</b></div>', { w: 320, cls: 'card blue hidden' }) +
      T.moral('tmathml-n-moral', 398, 'Find the first non-finite number; fix the cause, not the symptom'),
    steps: [
      { line: [0], say: '06:00 at <b>Hoshi Logistics</b>: the nightly demand forecast is blank. The retrain log shows the loss climbing for 30 steps, then <b>nan</b> at step 31.', run: function (a) {
        nPaint(a, 'tmathml-n-chart tmathml-n-up tmathml-n-nan tmathml-n-n tmathml-n-e'); nTone(a, []);
        nNote(a, 'red', 'Incident: forecast job failed. Last good model: yesterday’s. Impact: planners use stale numbers.');
        a.text('tmathml-n-et', 'step 30  loss = 56,348<br>step 31  loss = <b>nan</b>');
      }, wait: 3800 },
      { line: [0], say: 'Four usual suspects. The rule: do not just restart the job. Find the <b>first</b> value that stopped being finite, and why.', run: function (a) {
        nPaint(a, nBase + 'tmathml-n-up tmathml-n-nan'); nTone(a, []);
        nNote(a, 'gray', 'Look at the loss curve, the gradient norms and the batch that came just before the nan.');
      }, wait: 3600 },
      { line: [2, 3, 4, 5, 6], say: 'The loss grows by the <b>same factor</b>, ×1.44, every step: textbook overshooting. On a bowl L = w², lr = 1.1 multiplies w by 1 − 2 × 1.1 = <b>−1.2</b> each step.', run: function (a) {
        nPaint(a, nBase + 'tmathml-n-up tmathml-n-nan tmathml-n-e'); nTone(a, ['red']);
        a.add('tmathml-n-s0', 'glow');
        nNote(a, 'red', 'A straight line on a log chart = growth by a constant factor.');
        a.text('tmathml-n-et', 'loss: 1 → 1.44 → 2.074 → 2.986 …<br>1.44³⁰ ≈ <b>56,348</b>, then overflow');
      }, wait: 4000 },
      { line: [7], say: 'Fix: <b>lr = 0.1</b>. Now w shrinks ×0.8 and the loss ×0.64 per step: a straight line <b>down</b> on the log chart.', run: function (a) {
        nPaint(a, nBase + 'tmathml-n-down tmathml-n-ok'); nTone(a, ['green']);
        nNote(a, 'green', 'Suspect 1 confirmed and fixed. Keep checking: an incident can have more than one cause.');
        a.text('tmathml-n-okt', '1 − 2 × 0.1 = 0.8 → loss × 0.8² = <b>× 0.64</b> per step');
      }, wait: 3600 },
      { line: [9, 10, 11, 12], say: 'Suspect 2: one row gives its true class a probability of exactly <b>0</b>. −log(0) is inf, and in the backward pass 0 × inf is <b>nan</b>.', run: function (a) {
        nPaint(a, nBase + 'tmathml-n-down tmathml-n-e'); nTone(a, ['green', 'red']);
        a.add('tmathml-n-s1', 'glow');
        nNote(a, 'red', 'One nan anywhere spreads to every weight after the next update.');
        a.text('tmathml-n-et', '-np.log(0.0) → <b>inf</b>  (divide by zero)<br>0.0 * np.inf → <b>nan</b>');
      }, wait: 3800 },
      { line: [13, 14], say: 'Fix: compute the loss from <b>logits</b> with a stable log-softmax, or clip probabilities to [10⁻⁷, 1]. −log(10⁻⁷) ≈ 16.1: big but finite.', run: function (a) {
        nPaint(a, nBase + 'tmathml-n-down tmathml-n-ok'); nTone(a, ['green', 'green']);
        nNote(a, 'green', 'Suspect 2 fixed in the loss function, not by deleting the row.');
        a.text('tmathml-n-okt', 'clip(p, 1e-7, 1) → loss = <b>16.118</b> instead of inf');
      }, wait: 3800 },
      { line: [16, 17, 18], say: 'Suspect 3: one shipment’s weight was entered in <b>grams</b>, 1,250,000 instead of 1,250. That batch’s gradient is about 1000× too big: norm <b>500</b>.', run: function (a) {
        nPaint(a, nBase + 'tmathml-n-down tmathml-n-e'); nTone(a, ['green', 'green', 'red']);
        a.add('tmathml-n-s2', 'glow');
        nNote(a, 'red', 'One bad record can throw every weight far away in a single step.');
        a.text('tmathml-n-et', 'g = [300, 400] → ‖g‖ = √(300² + 400²) = <b>500</b>');
      }, wait: 3800 },
      { line: [19, 20, 21], say: 'Fix the data with a range check at load time, and add <b>gradient clipping</b>: scale g down to length 5. [300, 400] becomes [3, 4], same direction.', run: function (a) {
        nPaint(a, nBase + 'tmathml-n-down tmathml-n-ok'); nTone(a, ['green', 'green', 'green']);
        nNote(a, 'green', 'Clipping is a seat belt, not a data fix. Do both.');
        a.text('tmathml-n-okt', 'g × (5 ÷ 500) = <b>[3, 4]</b>');
      }, wait: 3800 },
      { line: [23], say: 'Overflow is already covered by the log-softmax fix. Then make it impossible to miss next time: <b>assert</b> a finite loss, log gradient norms, check ranges, keep checkpoints.', run: function (a) {
        nPaint(a, nBase + 'tmathml-n-down tmathml-n-run'); nTone(a, ['green', 'green', 'green', 'green']);
        nNote(a, 'blue', 'Post-mortem: three causes, three fixes, four guards. Retrain finished at 09:40.');
      }, wait: 4000 },
      { line: [23], say: 'nan is a symptom. The cause is almost always one of these three.', run: function (a) {
        nPaint(a, nBase + 'tmathml-n-down tmathml-n-run tmathml-n-moral'); nTone(a, ['green', 'green', 'green', 'green']);
        nNote(a, 'blue', 'Post-mortem: three causes, three fixes, four guards. Retrain finished at 09:40.');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. A/B test uplift ======================= */
  var AN = 5000, ACA = 200, ACB = 230, ADAY = 1500;
  var APA = ACA / AN, APB = ACB / AN, APP = (ACA + ACB) / (2 * AN);
  var ASEA = Math.sqrt(APA * (1 - APA) / AN), ASEB = Math.sqrt(APB * (1 - APB) / AN);
  var ASE = Math.sqrt(APP * (1 - APP) * 2 / AN), AZ = (APB - APA) / ASE;
  /* standard normal CDF via a series for erf (accurate to ~1e-12 here) */
  var aErf = function (x) { var s = 0, t = x, n = 0; while (Math.abs(t) > 1e-15 && n < 200) { s += t / (2 * n + 1); n++; t = -t * x * x / n; } return 2 / Math.sqrt(Math.PI) * s; };
  var aPhi = function (x) { return 0.5 * (1 + aErf(x / Math.SQRT2)); };
  var APV = 2 * (1 - aPhi(AZ));
  var ASED = Math.sqrt(ASEA * ASEA + ASEB * ASEB), ALO = (APB - APA) - 1.96 * ASED, AHI = (APB - APA) + 1.96 * ASED;
  var ANEED = Math.pow(1.96 + 0.8416, 2) * (APA * (1 - APA) + APB * (1 - APB)) / Math.pow(APB - APA, 2);
  if (APA !== 0.04 || APB !== 0.046 || (APB / APA - 1).toFixed(2) !== '0.15' || (ASEA * 100).toFixed(2) !== '0.28' || (ASEB * 100).toFixed(2) !== '0.30' ||
    (ASE * 100).toFixed(2) !== '0.41' || AZ.toFixed(2) !== '1.48' || APV.toFixed(3) !== '0.139' || (ALO * 100).toFixed(2) !== '-0.20' ||
    (AHI * 100).toFixed(2) !== '1.40' || Math.round(ANEED) !== 17940 || 18000 / ADAY !== 12 || aPhi(1.96).toFixed(4) !== '0.9750') throw new Error('ab-test-uplift: data');
  var abx = function (pct) { return 130 + pct * 50; };
  var bzx = function (z) { return 230 + z * 50; }, bzy = function (z) { return 340 - Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) * 300; };
  var ciX = function (pts) { return 130 + pts * 150; };
  var bell = []; for (var z0 = -3.8; z0 <= 3.81; z0 += 0.1) bell.push([bzx(z0), bzy(z0)]);
  var tail = function (z1, z2) { var p = [[bzx(z1), 340]]; for (var z = z1; z <= z2 + 1e-9; z += 0.05) p.push([bzx(z), bzy(z)]); p.push([bzx(z2), 340]); return T.poly(p) + ' Z'; };
  var aRows = ['tmathml-a-r0', 'tmathml-a-r1', 'tmathml-a-r2', 'tmathml-a-r3'];
  var aF = ['tmathml-a-f0', 'tmathml-a-f1', 'tmathml-a-f2', 'tmathml-a-f3', 'tmathml-a-f4'];
  var AFV = ['+0.6 pt (+15%)', f(AZ, 2), f(APV, 2), f(ALO * 100, 2) + ' … +' + f(AHI * 100, 2) + ' pt', '≈ ' + comma(18000)];
  var aAll = 'tmathml-a-ba tmathml-a-bb tmathml-a-wa tmathml-a-wb tmathml-a-ax tmathml-a-bell tmathml-a-tl tmathml-a-tr tmathml-a-zm tmathml-a-c1 tmathml-a-c2 tmathml-a-zl ' +
    'tmathml-a-ci tmathml-a-ci0 tmathml-a-cil tmathml-a-hd ' + aRows.join(' ') + ' tmathml-a-st tmathml-a-n tmathml-a-moral';
  var aPaint = T.paint(aAll);
  var aBars = 'tmathml-a-ba tmathml-a-bb tmathml-a-ax ';
  var aTable = function (n) { return 'tmathml-a-hd ' + aRows.slice(0, n).join(' ') + ' '; };
  var aStats = function (a, n) { aF.forEach(function (id, k) { a.text(id, k < n ? AFV[k] : '–'); }); return 'tmathml-a-st '; };
  var aBell = 'tmathml-a-bell tmathml-a-tl tmathml-a-tr tmathml-a-zm tmathml-a-c1 tmathml-a-c2 tmathml-a-zl ';
  var aCI = 'tmathml-a-ci tmathml-a-ci0 tmathml-a-cil ';
  var aNote = function (a, tone, html) { T.tone(a, 'tmathml-a-n', tone); a.text('tmathml-a-n', html); };

  S.push({
    level: 'pro', id: 'ab-test-uplift', title: 'Is the A/B Uplift Real?', pillar: 'Statistics', file: 'ab_test.py',
    tag: 'A +15% uplift on 5,000 visitors per arm can be <b>noise</b>. The standard error, a p-value, a confidence interval and a power calculation tell you whether to ship or keep testing.',
    code: [
      'from math import sqrt, erf',
      '',
      'n = 5000                               # visitors per arm',
      'pa, pb = 200 / n, 230 / n              # 0.040 vs 0.046',
      'print(round(pb / pa - 1, 2))           # 0.15  "+15%"',
      'se_a = sqrt(pa * (1 - pa) / n)         # 0.00277',
      'se_b = sqrt(pb * (1 - pb) / n)         # 0.00296',
      '',
      'p = (200 + 230) / (2 * n)              # pooled rate 0.043',
      'se = sqrt(p * (1 - p) * 2 / n)         # 0.00406',
      'z = (pb - pa) / se                     # 1.48',
      'phi = lambda x: 0.5 * (1 + erf(x / sqrt(2)))',
      'print(round(2 * (1 - phi(z)), 3))      # p-value 0.139',
      '',
      'se_d = sqrt(se_a**2 + se_b**2)',
      'lo, hi = (pb - pa) - 1.96 * se_d, (pb - pa) + 1.96 * se_d',
      'print(round(lo * 100, 2), round(hi * 100, 2))   # -0.2 1.4 (points)',
      '',
      '# visitors per arm for 80% power at the 5% level',
      'za, zb = 1.96, 0.8416',
      'need = (za + zb)**2 * (pa*(1-pa) + pb*(1-pb)) / (pb - pa)**2',
      'print(round(need))                     # 17940',
      'print(18000 / 1500)                    # 12.0 days at 1,500 per arm a day'
    ].join('\n'),
    html: T.svg(
      '<g id="tmathml-a-ax" class="hidden"><path class="tmathml-axis" d="' + T.seg(abx(0), 146, abx(5), 146) + '"/>' +
        [0, 1, 2, 3, 4, 5].map(function (v) { return '<path class="tmathml-axis" d="' + T.seg(abx(v), 142, abx(v), 150) + '"/>'; }).join('') + '</g>' +
      T.line('tmathml-a-wa', abx((APA - 1.96 * ASEA) * 100), 63, abx((APA + 1.96 * ASEA) * 100), 63, 'tmathml-whisk hidden') +
      T.line('tmathml-a-wb', abx((APB - 1.96 * ASEB) * 100), 113, abx((APB + 1.96 * ASEB) * 100), 113, 'tmathml-whisk hidden') +
      T.path('tmathml-a-tl', tail(-3.8, -AZ), 'tmathml-area red hidden') +
      T.path('tmathml-a-tr', tail(AZ, 3.8), 'tmathml-area red hidden') +
      T.path('tmathml-a-bell', T.poly(bell), 'tmathml-curve blue hidden') +
      T.line('tmathml-a-c1', bzx(-1.96), 340, bzx(-1.96), 236, 'tmathml-dash hidden') +
      T.line('tmathml-a-c2', bzx(1.96), 340, bzx(1.96), 236, 'tmathml-dash hidden') +
      T.line('tmathml-a-zm', bzx(AZ), 344, bzx(AZ), bzy(AZ) - 12, 'tmathml-tan hidden') +
      T.line('tmathml-a-ci0', ciX(0), 168, ciX(0), 204, 'tmathml-dash hidden') +
      '<g id="tmathml-a-ci" class="hidden"><path class="tmathml-whisk" d="' + T.seg(ciX(ALO * 100), 186, ciX(AHI * 100), 186) + '"/>' +
        T.dot('tmathml-a-cid', ciX(0.6), 186, 6, 'tmathml-pt') + '</g>') +
      I('tmathml-a-ba', 20, 50, '<span class="tmathml-blab">A · control</span><span class="tmathml-hbar" style="width:' + (APA * 100 * 50) + 'px"></span><span class="tmathml-bnum">4.0%</span>', { w: 420, cls: 'tmathml-hrow gray hidden' }) +
      I('tmathml-a-bb', 20, 100, '<span class="tmathml-blab">B · new widget</span><span class="tmathml-hbar" style="width:' + (APB * 100 * 50) + 'px"></span><span class="tmathml-bnum">4.6%</span>', { w: 420, cls: 'tmathml-hrow amber hidden' }) +
      I('tmathml-a-zl', bzx(AZ) + 6, bzy(AZ) - 34, 'z = 1.48', { cls: 'tmathml-tag green hidden' }) +
      I('tmathml-a-cil', ciX(-0.2) - 30, 204, '−0.20 … +1.40 pt  (0 = no effect)', { cls: 'tmathml-tick hidden' }) +
      T.row('tmathml-a-hd', 460, 24, 320, [[110, ''], [90, 'A', '', 'r'], [90, 'B', '', 'r']], 'tmathml-th') +
      [['Visitors', '5,000', '5,000'], ['Purchases', '200', '230'], ['Rate', '4.0%', '4.6%'], ['Std. error', '0.28 pt', '0.30 pt']].map(function (r, k) {
        return T.row(aRows[k], 460, 54 + k * 32, 320, [[110, r[0]], [90, r[1], '', 'r m'], [90, r[2], '', 'r m b']], k === 2 ? 'amber' : 'gray');
      }).join('') +
      I('tmathml-a-st', 460, 188, ['Uplift', 'z-score', 'p-value', '95% CI', 'Need / arm'].map(function (h, k) {
        return '<div class="field"><i>' + h + '</i><b id="' + aF[k] + '">–</b></div>';
      }).join(''), { w: 320, cls: 'card blue tmathml-node hidden' }) +
      T.note('tmathml-a-n', 20, 236, 220, '–', 'gray') +
      T.moral('tmathml-a-moral', 398, 'An uplift is not a win until its interval clears zero'),
    steps: [
      { line: [2, 3], say: '<b>Sakura Mart</b> tested a new recommendation widget on 5,000 visitors per arm: <b>200</b> purchases without it, <b>230</b> with it. The PM wants to ship today.', run: function (a) {
        aPaint(a, aTable(2) + 'tmathml-a-n'); aStats(a, 0);
        aNote(a, 'amber', '“+15% conversion! Ship it.” Is that a real effect or luck?');
      }, wait: 3800 },
      { line: [3, 4], say: 'Rates: <b>4.0%</b> vs <b>4.6%</b>. That is +0.6 percentage points, or +15% relative. Relative numbers on small rates always look big.', run: function (a) {
        aPaint(a, aBars + aTable(3) + aStats(a, 1) + 'tmathml-a-n');
        aNote(a, 'gray', 'Report both: +0.6 pt absolute and +15% relative.');
      }, wait: 3600 },
      { line: [5, 6], say: 'Each rate is uncertain. Its <b>standard error</b> √(p(1 − p) ÷ n) is about 0.28 pt for A and 0.30 pt for B. The whiskers show ±1.96 SE: they <b>overlap</b>.', run: function (a) {
        aPaint(a, aBars + 'tmathml-a-wa tmathml-a-wb ' + aTable(4) + aStats(a, 1) + 'tmathml-a-n');
        aNote(a, 'blue', 'Another 5,000 visitors would give a slightly different rate. SE is that wobble.');
      }, wait: 3800 },
      { line: [8, 9, 10], say: 'The difference has its own standard error, about <b>0.41 pt</b>. The uplift is 0.6 ÷ 0.41 ≈ <b>1.48</b> standard errors: the z-score.', run: function (a) {
        aPaint(a, aBars + 'tmathml-a-wa tmathml-a-wb ' + aTable(4) + aStats(a, 2) + 'tmathml-a-n');
        aNote(a, 'blue', 'Pooled rate 4.3%: SE = √(0.043 × 0.957 × 2 ÷ 5,000) ≈ 0.41 pt.');
      }, wait: 3800 },
      { line: [11, 12], say: 'If the widget did nothing, z would follow this bell curve. A result at least as far out as ±1.48 happens <b>14%</b> of the time: p ≈ 0.14, above the usual 0.05.', run: function (a) {
        aPaint(a, aBars + 'tmathml-a-wa tmathml-a-wb ' + aBell + aTable(4) + aStats(a, 3));
      }, wait: 4000 },
      { line: [14, 15, 16], say: 'The <b>95% interval</b> for the uplift runs from −0.20 to +1.40 pt. It includes zero and also big wins: the test is <b>inconclusive</b>, which is not the same as “no effect”.', run: function (a) {
        aPaint(a, aBars + 'tmathml-a-wa tmathml-a-wb ' + aCI + aBell + aTable(4) + aStats(a, 4));
      }, wait: 4200 },
      { line: [18, 19, 20, 21], say: 'How many visitors would reliably detect +0.6 pt? With 80% power at the 5% level: about <b>17,940 per arm</b>, so plan for 18,000.', run: function (a) {
        aPaint(a, aBars + aCI + aTable(4) + aStats(a, 5) + 'tmathml-a-n');
        aNote(a, 'purple', 'Power = the chance of detecting a real effect of that size. 5,000 per arm was too small.');
      }, wait: 4000 },
      { line: [12], say: 'Do not <b>peek</b> every day and stop at the first p &lt; 0.05: that raises the false-positive rate well above 5%. Fix the sample size first, or use a sequential method.', run: function (a) {
        aPaint(a, aBars + aCI + aTable(4) + aStats(a, 5) + 'tmathml-a-n');
        aNote(a, 'red', 'Every extra look is another chance for noise to cross the line.');
      }, wait: 4000 },
      { line: [22], say: 'The recommendation: keep the test running. At 1,500 visitors per arm a day, 18,000 takes <b>12 days</b>; run two full weeks so weekdays and weekends both count.', run: function (a) {
        aPaint(a, aBars + aCI + aTable(4) + aStats(a, 5) + 'tmathml-a-n');
        aNote(a, 'green', 'Decision memo: “Promising, not proven. Re-read on day 14.”');
      }, wait: 4000 },
      { line: [15, 16], say: 'Uplift, interval, power: read all three before you ship.', run: function (a) {
        aPaint(a, aBars + aCI + aTable(4) + aStats(a, 5) + 'tmathml-a-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fraud-base-rates': {
      facts: [
        ['Base rate', 'How common the event is before any test: P(fraud) = 1% here'],
        ['Recall (sensitivity)', 'Caught ÷ all real cases = TP ÷ (TP + FN)'],
        ['Precision', 'Real cases ÷ all alerts = TP ÷ (TP + FP) = P(fraud | flag)'],
        ['False-positive rate', 'FP ÷ all negatives; small rates on big groups make many false alarms'],
        ['Bayes’ rule', 'P(A | B) = P(B | A) × P(A) ÷ P(B)']
      ],
      pitfalls: [
        'Quoting accuracy for a rare event: “always no” is already 99% accurate here.',
        'Picking a threshold by precision or recall alone, without pricing each kind of error.',
        'Testing on a balanced sample (50% fraud) and expecting the same precision in production, where fraud is 1%.'
      ],
      uses: [
        'Fraud, spam and intrusion alerts, and medical screening, where the event is rare.',
        'Sizing a review team: alerts per day = TP + FP at the chosen threshold.',
        'Precision–recall curves and cost curves to pick an operating point with the business.'
      ],
      interview: [
        { q: 'A test is 99% sensitive and 99% specific for a condition 1 in 1,000 people have. What is the chance a positive is real?', a: 'Out of 100,000 people: 100 have it and 99 test positive; 99,900 do not and 999 test positive. P(real | positive) = 99 ÷ (99 + 999) ≈ 9%.' },
        { q: 'How would you choose the alert threshold for a fraud model?', a: 'Estimate the cost of a missed fraud and of a review (and any customer friction), compute expected cost per day across thresholds with current base rates, pick the cheapest that fits team capacity, and re-check as fraud rates change.' }
      ]
    },
    'nan-loss-incident': {
      facts: [
        ['nan', '“Not a number”: the result of 0 × inf, inf − inf, 0 ÷ 0; it spreads through every later operation'],
        ['inf', 'What a float becomes on overflow (float64 above about 1.8 × 10³⁰⁸, float16 above 65,504) or log(0)'],
        ['Divergence', 'Loss growing by a steady factor each step: the learning rate is too big for the curvature'],
        ['Gradient clipping', 'If ‖g‖ &gt; c, use g × c ÷ ‖g‖: keeps the direction, caps the length'],
        ['np.isfinite', 'True for normal numbers, False for nan, inf and −inf']
      ],
      pitfalls: [
        'Restarting the job with the same settings and hoping: a deterministic cause will come back.',
        'Deleting rows that produce nan instead of fixing the loss function or the unit error behind them.',
        'Adding gradient clipping and never looking at why the gradients were huge.'
      ],
      uses: [
        'A standard training-loop guard: stop on non-finite loss and save the offending batch.',
        'Dashboards of loss and gradient norm per step make divergence easy to spot early.',
        'Mixed-precision training uses loss scaling to stay inside float16’s range.'
      ],
      interview: [
        { q: 'Your loss becomes nan after a few hundred steps. How do you debug it?', a: 'Find the first step and the first tensor that is non-finite (anomaly detection, or asserts around the loss and gradients), inspect that batch, then check the usual causes: learning rate, log(0) or division by zero in the loss, exp overflow, bad input values. Fix the cause and add guards.' },
        { q: 'What does gradient clipping do and when is it useful?', a: 'It rescales the gradient when its norm exceeds a limit, so one unusual batch cannot throw the weights far away. It is common in RNNs and transformers, but it does not replace fixing bad data.' }
      ]
    },
    'ab-test-uplift': {
      facts: [
        ['Standard error (rate)', '√(p(1 − p) ÷ n): the typical wobble of a measured rate'],
        ['z-score', 'Difference ÷ its standard error: how many SEs away from “no effect”'],
        ['p-value', 'If there were no real effect, the chance of a result at least this extreme'],
        ['95% interval', 'Estimate ± 1.96 SE: the range of effects consistent with the data'],
        ['Power', 'The chance to detect an effect of a given size; 80% is a common target']
      ],
      pitfalls: [
        'Stopping the test the first day p dips below 0.05 (peeking).',
        'Reading “not significant” as “no effect” when the interval still includes large wins.',
        'Running a test for less than a full weekly cycle, so weekday and weekend visitors are mixed unevenly.'
      ],
      uses: [
        'Product and pricing experiments, recommendation and ranking changes.',
        'Comparing two models offline on the same test set needs the same thinking about noise.',
        'Planning traffic and duration before a test starts with a power calculation.'
      ],
      interview: [
        { q: 'An A/B test shows +15% with p = 0.14. What do you recommend?', a: 'Not to ship on this evidence. The 95% interval includes zero, so the effect may be noise. Estimate the sample size needed for the smallest uplift worth having, run the test to that size without peeking, then decide.' },
        { q: 'Why does peeking inflate false positives?', a: 'Each look is another chance for random noise to cross the significance line. Stopping at the first crossing turns a 5% error rate per look into a much higher overall rate.' }
      ]
    }
  });
})();
