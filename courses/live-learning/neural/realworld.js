/* Neural Networks track — REAL-WORLD lessons (level 'pro'): debugging a run that will not learn,
 * network vs boosted trees on tabular data, small data (augmentation + transfer learning), and
 * shipping a small fast model (distillation + int8 quantization).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below at load time (lesson 1 runs the
 * actual training loop), and a check throws if a value drifts from what the code panel says.
 * Jumping replays every step instantly, so each step's end state is fully determined.
 * Every element id and class is prefixed `dnn-p-`; CSS lives in realworld.css. */
(function () {
  'use strict';
  var PX = 'dnn-p-';
  var q = function (s) { return String(s).trim().split(/\s+/).map(function (k) { return PX + k; }).join(' '); };
  var I = function (k, x, y, html, o) { return LL.item(PX + k, x, y, html, o); };
  var iid = function (k) { return ' id="' + PX + k + '"'; };
  var wire = function (k, d, o) { return LL.wire(PX + k, d, o); };
  var TONES = 'gray blue green red amber purple';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  var num = function (v, d) {
    var s = d === undefined ? String(v) : v.toFixed(d);
    if (/^-0(\.0*)?$/.test(s)) s = s.slice(1);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  var big = function (v) { return Math.round(v).toLocaleString('en-US'); };
  var poly = function (pts) { return pts.map(function (p, k) { return (k ? 'L ' : 'M ') + f1(p[0]) + ' ' + f1(p[1]); }).join(' '); };
  var moral = function (k, text) { return I(k, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var near = function (v, want, tol) { return Math.abs(v - want) <= (tol || 5e-4); };
  /* the player API with our id prefix applied */
  var api = function (a) {
    return {
      show: function (s) { a.show(q(s)); },
      hide: function (s) { a.hide(q(s)); },
      add: function (s, c) { a.add(q(s), c); },
      rm: function (s, c) { a.rm(q(s), c); },
      css: function (s, p, v) { a.css(q(s), p, v); },
      text: function (s, h) { a.text(q(s), h); },
      set: function (s, h) { a.set(q(s), h); },
      draw: function (s) { a.draw(q(s)); },
      flash: function (s, c) { a.flash(q(s), c); },
      later: function (ms, fn) { a.later(ms, fn); },
      send: function (f, t, l, c) { a.send(q(f), q(t), l, c); },
      tone: function (s, t) { a.rm(q(s), TONES); if (t) a.add(q(s), t); }
    };
  };

  var S = [];

  /* ======================= 1. Debugging a network that will not learn ======================= */
  /* 8 deliveries: distance in metres, number of stops, late (1) or not (0). A 2-4-1 net
   * (ReLU hidden, sigmoid out) is trained with full-batch gradient descent, lr 0.5, 100 steps,
   * from the same fixed starting weights, once on raw inputs and once on standardized ones. */
  var DB_D = [[2400, 3, 0], [5200, 9, 0], [8800, 4, 0], [12500, 6, 0],
    [21000, 14, 1], [26500, 7, 1], [31800, 12, 1], [38200, 16, 1]];
  var DB_W1 = [[0.3, -0.2, 0.4, 0.1], [-0.1, 0.5, 0.2, -0.3]], DB_W2 = [0.4, -0.3, 0.5, 0.2];
  var DB_LR = 0.5, DB_N = 100, DB_EPS = 1e-7, DB_H = 4;
  var DB_X = DB_D.map(function (r) { return [r[0], r[1]]; }), DB_Y = DB_D.map(function (r) { return r[2]; });
  var dbRun = function (X) {
    var W1 = DB_W1.map(function (r) { return r.slice(); }), b1 = [0, 0, 0, 0], W2 = DB_W2.slice(), b2 = 0;
    var out = { L: [], alive: [], o0: null, p0: null, P: null };
    for (var t = 0; t <= DB_N; t++) {
      var g1 = [[0, 0, 0, 0], [0, 0, 0, 0]], gb1 = [0, 0, 0, 0], g2 = [0, 0, 0, 0], gb2 = 0, loss = 0;
      var fire = [0, 0, 0, 0], O = [], P = [];
      X.forEach(function (x, i) {
        var z = range(DB_H).map(function (j) { return x[0] * W1[0][j] + x[1] * W1[1][j] + b1[j]; });
        var h = z.map(function (v) { return Math.max(0, v); });
        z.forEach(function (v, j) { if (v > 0) fire[j] = 1; });
        var o = h.reduce(function (s, v, j) { return s + v * W2[j]; }, b2);
        var p = Math.min(1 - DB_EPS, Math.max(DB_EPS, 1 / (1 + Math.exp(-o))));
        O.push(o); P.push(p);
        loss -= DB_Y[i] * Math.log(p) + (1 - DB_Y[i]) * Math.log(1 - p);
        var d = (p - DB_Y[i]) / X.length;
        gb2 += d;
        for (var j = 0; j < DB_H; j++) {
          g2[j] += d * h[j];
          var dh = z[j] > 0 ? d * W2[j] : 0;
          gb1[j] += dh; g1[0][j] += dh * x[0]; g1[1][j] += dh * x[1];
        }
      });
      out.L.push(loss / X.length); out.alive.push(fire);
      if (t === 0) { out.o0 = O; out.p0 = P; }
      out.P = P;
      if (t === DB_N) break;
      for (var k = 0; k < DB_H; k++) {
        W2[k] -= DB_LR * g2[k]; b1[k] -= DB_LR * gb1[k];
        W1[0][k] -= DB_LR * g1[0][k]; W1[1][k] -= DB_LR * g1[1][k];
      }
      b2 -= DB_LR * gb2;
    }
    return out;
  };
  var DB_MU = [0, 1].map(function (c) { return DB_X.reduce(function (s, x) { return s + x[c]; }, 0) / DB_X.length; });
  var DB_SD = [0, 1].map(function (c) {
    return Math.sqrt(DB_X.reduce(function (s, x) { return s + Math.pow(x[c] - DB_MU[c], 2); }, 0) / DB_X.length);
  });
  var DB_XS = DB_X.map(function (x) { return [0, 1].map(function (c) { return (x[c] - DB_MU[c]) / DB_SD[c]; }); });
  var DB_RAW = dbRun(DB_X), DB_FIX = dbRun(DB_XS);
  var nAlive = function (f) { return f.reduce(function (s, v) { return s + v; }, 0); };
  var DB_LN2 = Math.log(2);
  var DB_OMIN = Math.min.apply(null, DB_RAW.o0), DB_OMAX = Math.max.apply(null, DB_RAW.o0);
  var DB_RIGHT = DB_FIX.P.filter(function (p, i) { return (p > 0.5 ? 1 : 0) === DB_Y[i]; }).length;
  if (!near(DB_RAW.L[0], 8.059) || DB_RAW.L[DB_N].toFixed(3) !== '0.693' || nAlive(DB_RAW.alive[0]) !== 3 ||
      nAlive(DB_RAW.alive[1]) !== 0 || DB_RAW.P.some(function (p) { return p.toFixed(3) !== '0.500'; }) ||
      Math.round(DB_OMIN) !== 816 || Math.round(DB_OMAX) !== 12988 || Math.round(DB_SD[0]) !== 12253 ||
      DB_SD[1].toFixed(2) !== '4.43' || DB_MU[0] !== 18300 || DB_FIX.L[0].toFixed(3) !== '0.638' ||
      DB_FIX.L[DB_N].toFixed(3) !== '0.008' || nAlive(DB_FIX.alive[0]) !== 4 || DB_RIGHT !== 8) throw new Error('nn-debug-training: data');

  /* loss chart: steps 0..100 -> x 40..380, loss 0..1 -> y 280..80 (clamped at the top) */
  var dbX = function (t) { return 40 + 3.4 * t; };
  var dbY = function (v) { return 280 - 200 * Math.min(v, 1); };
  var dbCurve = function (L) { return poly(L.map(function (v, t) { return [dbX(t), dbY(v)]; })); };
  var DB_ROWS = keys('db-r', 8), DB_PC = keys('db-p', 8), DB_UNITS = keys('db-u', DB_H);
  var DB_CHK = ['first loss ≈ 0.69', 'inputs scaled', 'ReLUs fire', 'fits 8 rows'];
  var dbChk = function (b, k, ok) { b.tone('db-c' + k, ok ? 'green' : 'red'); b.text('db-cv' + k, ok ? '✓' : '✗'); };
  var dbUnits = function (b, fire, label) {
    fire.forEach(function (f, j) { b.tone('db-u' + j, f ? 'green' : 'gray'); b[f ? 'rm' : 'add']('db-u' + j, PX + 'dead'); });
    b.set('db-uc', label);
  };
  var dbP = function (b, vals, fmt, toneOf) {
    vals.forEach(function (v, i) { b.text('db-p' + i, fmt(v)); b.tone('db-p' + i, toneOf(v, i)); });
    b.flash(DB_PC, 'changed');
  };
  var dbRow = function (r, i) {
    return '<div class="' + PX + 'tr"' + iid('db-r' + i) + '><b' + iid('db-d' + i) + '>' + big(r[0]) + '</b><b' + iid('db-s' + i) + '>' + r[1] +
      '</b><b>' + r[2] + '</b><b class="' + PX + 'pc"' + iid('db-p' + i) + '>–</b></div>';
  };

  S.push({
    level: 'pro', id: 'nn-debug-training', title: 'Debugging a Network That Won’t Learn', pillar: 'Debugging', file: 'debug.py',
    tag: 'The loss is stuck. Before you change the model, run three checks: the <b>first loss</b>, the <b>input scale</b> and a <b>tiny-batch overfit</b>.',
    code: [
      'import numpy as np',
      'X, y = load("deliveries.csv")  # 8 rows',
      '# X columns: distance_m, stops',
      'net = MLP(2, 4, 1, seed=0)',
      '# healthy start: loss near ln 2',
      'def train(X, lr=0.5, steps=100):',
      '    for _ in range(steps):',
      '        p = net.forward(X)',
      '        log.append(bce(p, y))',
      '        net.backward(y)',
      '        net.step(lr)',
      '',
      'train(X)              # 8.06, then flat',
      'print(np.log(2))      # 0.693: p = 0.5',
      'print((net.h > 0).any(0))  # all False',
      'print(X.mean(0))      # [18300  8.88]',
      'print(X.std(0))       # [12253  4.43]',
      '',
      'mu, sd = X.mean(0), X.std(0)',
      'Xs = (X - mu) / sd    # keep mu, sd!',
      'net = MLP(2, 4, 1, seed=0)',
      'print(bce(net.forward(Xs), y))  # 0.638',
      'train(Xs)             # -> 0.008'
    ].join('\n'),
    html: svg1() +
      I('db-ct', 40, 34, 'training loss · lr ' + DB_LR, { cls: 'label' }) +
      [[0, '0'], [0.5, '0.5'], [1, '1.0']].map(function (t, k) {
        return I('db-ty' + k, 0, dbY(t[0]) - 8, t[1], { w: 34, cls: PX + 'tick ' + PX + 'r' });
      }).join('') +
      [0, 50, 100].map(function (t) { return I('db-tx' + t, dbX(t) - 16, 286, String(t), { w: 32, cls: PX + 'tick' }); }).join('') +
      I('db-xl', 150, 300, 'training step', { w: 120, cls: PX + 'tick' }) +
      I('db-l2', 268, dbY(DB_LN2) - 22, 'ln 2 = ' + DB_LN2.toFixed(3), { cls: PX + 'flab amber hidden' }) +
      I('db-st', 50, 84, '↑ ' + DB_RAW.L[0].toFixed(2), { cls: PX + 'flab red hidden' }) +
      I('db-kr', 192, 64, 'raw inputs', { cls: PX + 'key red hidden' }) +
      I('db-kg', 300, 64, 'scaled', { cls: PX + 'key green hidden' }) +
      I('db-uh', 40, 318, 'hidden ReLUs that fire on any row', { cls: 'label hidden' }) +
      range(DB_H).map(function (j) {
        return I('db-u' + j, 40 + j * 44, 340, ['h₁', 'h₂', 'h₃', 'h₄'][j], { w: 34, h: 34, cls: PX + 'unit gray hidden' });
      }).join('') +
      I('db-uc', 222, 346, '–', { cls: 'chip hidden' }) +
      I('db-tb', 410, 30, '<div class="hd">deliveries.csv · 8 rows</div>' +
        '<div class="' + PX + 'tr ' + PX + 'th"><span' + iid('db-hd') + '>distance_m</span><span' + iid('db-hs') + '>stops</span><span>late</span>' +
        '<span' + iid('db-hp') + '>p(late)</span></div>' + DB_D.map(dbRow).join('') +
        '<div class="' + PX + 'tr ' + PX + 'ft hidden"' + iid('db-fm') + '><span>mean</span><b' + iid('db-md') + '>' + big(DB_MU[0]) + '</b><b' + iid('db-ms') + '>' +
        DB_MU[1].toFixed(2) + '</b><span></span></div>' +
        '<div class="' + PX + 'tr ' + PX + 'ft hidden"' + iid('db-fs') + '><span>std</span><b' + iid('db-sd') + '>' + big(DB_SD[0]) + '</b><b' + iid('db-ss') + '>' +
        DB_SD[1].toFixed(2) + '</b><span></span></div>', { w: 376, cls: 'card blue ' + PX + 'tbl hidden' }) +
      I('db-ck', 410, 318, DB_CHK.map(function (t, k) {
        return '<span class="' + PX + 'chk gray"' + iid('db-c' + k) + '><b' + iid('db-cv' + k) + '>?</b>' + t + '</span>';
      }).join(''), { w: 376, cls: PX + 'chks hidden' }) +
      moral('db-m', 'Check the first loss, the input scale and a tiny overfit before blaming the model'),
    steps: [
      { line: [1, 2, 12], say: 'Larkspur Logistics trains a small net to flag late deliveries. The loss starts at <b>' + DB_RAW.L[0].toFixed(2) +
        '</b>, then sits flat at <b>' + DB_RAW.L[DB_N].toFixed(3) + '</b> for ' + DB_N + ' steps.', run: function (a) {
        var b = api(a);
        b.show('db-tb db-ck db-kr'); b.draw('db-cr'); b.later(500, function () { b.show('db-st'); });
      }, wait: 3000 },
      { line: [13], say: 'Flat at 0.693 is a clue: it is <b>ln 2</b>, the loss you get when the model says p = 0.5 for every row. It has learned nothing.', run: function (a) {
        var b = api(a);
        b.draw('db-ln'); b.show('db-l2');
        dbP(b, DB_RAW.P, function (v) { return v.toFixed(3); }, function () { return 'amber'; });
      }, wait: 3000 },
      { line: [9, 14], say: 'Look inside. At the start ' + nAlive(DB_RAW.alive[0]) + ' of 4 hidden ReLUs fire. After the first update <b>' +
        nAlive(DB_RAW.alive[1]) + ' of 4</b> do: dead ReLUs pass no gradient, so training is stuck for good.', run: function (a) {
        var b = api(a);
        b.show('db-uh db-uc ' + DB_UNITS);
        dbUnits(b, DB_RAW.alive[0], nAlive(DB_RAW.alive[0]) + ' / 4 at the start');
        b.later(900, function () { dbUnits(b, DB_RAW.alive[1], nAlive(DB_RAW.alive[1]) + ' / 4 after step 1'); b.flash(DB_UNITS, 'shake'); });
        b.later(900, function () { dbChk(b, 2, false); });
      }, wait: 3200 },
      { line: [3, 4, 12], say: 'Why? At the start the outputs are huge: logits from <b>' + big(DB_OMIN) + '</b> to <b>' + big(DB_OMAX) +
        '</b>. Every row gets p ≈ 1, so the first loss is ' + DB_RAW.L[0].toFixed(2) + ' instead of about 0.69.', run: function (a) {
        var b = api(a);
        b.set('db-hp', 'logit');
        dbP(b, DB_RAW.o0, big, function (v, i) { return DB_Y[i] ? 'green' : 'red'; });
        dbChk(b, 0, false);
      }, wait: 3200 },
      { line: [15, 16], say: 'The root cause is in the inputs: distance_m has a std of <b>' + big(DB_SD[0]) + '</b>, stops only <b>' + DB_SD[1].toFixed(2) +
        '</b>. Gradients grow with the input, so the first step was enormous and pushed every ReLU below zero.', run: function (a) {
        var b = api(a);
        b.show('db-fm db-fs');
        b.add(keys('db-d', 8) + ' db-md db-sd', PX + 'hot');
        dbChk(b, 1, false);
      }, wait: 3400 },
      { line: [18, 19], say: 'Fix: <b>standardize</b> each column with the training mean and std. Now both columns have mean 0 and std 1. Keep mu and sd: serving must use the same ones.', run: function (a) {
        var b = api(a);
        b.rm(keys('db-d', 8) + ' db-md db-sd', PX + 'hot');
        DB_XS.forEach(function (x, i) { b.text('db-d' + i, num(x[0], 2)); b.text('db-s' + i, num(x[1], 2)); });
        b.text('db-md db-ms', '0.00'); b.text('db-sd db-ss', '1.00');
        b.set('db-hd', 'distance (z)'); b.set('db-hs', 'stops (z)'); b.set('db-hp', 'p(late)');
        b.flash(keys('db-d', 8) + ' ' + keys('db-s', 8), 'changed');
        b.text(DB_PC, '–'); b.tone(DB_PC, null);
        dbChk(b, 1, true);
      }, wait: 3400 },
      { line: [20, 21], say: 'Same net, same starting weights: the first loss is now <b>' + DB_FIX.L[0].toFixed(3) + '</b>, close to ln 2, and all ' +
        nAlive(DB_FIX.alive[0]) + ' ReLUs fire. A healthy start.', run: function (a) {
        var b = api(a);
        dbP(b, DB_FIX.p0, function (v) { return v.toFixed(3); }, function () { return 'gray'; });
        dbUnits(b, DB_FIX.alive[0], nAlive(DB_FIX.alive[0]) + ' / 4 fire');
        dbChk(b, 0, true); dbChk(b, 2, true);
      }, wait: 3000 },
      { line: [5, 22], say: 'Last check: can it overfit these 8 rows? ' + DB_N + ' steps take the loss from ' + DB_FIX.L[0].toFixed(3) + ' to <b>' +
        DB_FIX.L[DB_N].toFixed(3) + '</b> and all ' + DB_RIGHT + ' rows are right. The pipeline works; now train on the full data.', run: function (a) {
        var b = api(a);
        b.show('db-kg'); b.draw('db-cg');
        b.later(900, function () {
          dbP(b, DB_FIX.P, function (v) { return v.toFixed(3); }, function (v, i) { return (v > 0.5 ? 1 : 0) === DB_Y[i] ? 'green' : 'red'; });
          dbChk(b, 3, true);
        });
      }, wait: 3400 },
      { say: 'A stuck loss is usually a data or setup bug, not a model that is too small.', run: function (a) {
        api(a).show('db-m');
      }, wait: 3600 }
    ]
  });
  function svg1() {
    return LL.svg(
      '<rect class="' + PX + 'frame" x="40" y="60" width="340" height="220" rx="8"/>' +
      '<path class="' + PX + 'grid" d="M 40 180 L 380 180 M 40 80 L 380 80"/>' +
      wire('db-ln', 'M 40 ' + f1(dbY(DB_LN2)) + ' L 380 ' + f1(dbY(DB_LN2)), { cls: PX + 'curve ' + PX + 'dash amber', marker: 'none' }) +
      wire('db-cr', dbCurve(DB_RAW.L), { cls: PX + 'curve red', marker: 'none' }) +
      wire('db-cg', dbCurve(DB_FIX.L), { cls: PX + 'curve green', marker: 'none' })
    );
  }

  /* ======================= 2. Tabular data: network or boosted trees? ======================= */
  /* AUC on the same 5 held-out folds; fit time per fold (min); tuning runs (each = 5 fits);
   * p95 scoring latency (ms). The decision is computed from these numbers. */
  var TB = [
    { name: 'logistic regression', short: 'logreg', tone: 'blue', auc: [0.861, 0.858, 0.866, 0.855, 0.864], fit: 0.4, runs: 10, p95: 0.2, hw: 'CPU', prep: 'scale' },
    { name: 'boosted trees', short: 'trees', tone: 'green', auc: [0.914, 0.909, 0.917, 0.906, 0.912], fit: 3.1, runs: 30, p95: 1.4, hw: 'CPU', prep: 'none' },
    { name: 'MLP 2 × 128', short: 'MLP', tone: 'purple', auc: [0.903, 0.889, 0.911, 0.893, 0.902], fit: 27, runs: 40, p95: 0.9, hw: 'GPU', prep: 'scale + embed' }
  ];
  var mean = function (v) { return v.reduce(function (s, x) { return s + x; }, 0) / v.length; };
  var std = function (v) { var m = mean(v); return Math.sqrt(mean(v.map(function (x) { return (x - m) * (x - m); }))); };
  TB.forEach(function (m) { m.mean = mean(m.auc); m.sd = std(m.auc); m.hours = m.runs * 5 * m.fit / 60; });
  var TB_BEST = TB.reduce(function (b, m, k) { return m.mean > TB[b].mean ? k : b; }, 0);
  var TB_GAP = TB[1].mean - TB[2].mean;
  var TB_WINS = TB[1].auc.filter(function (v, k) { return v > TB[2].auc[k]; }).length;
  var TB_SHIP = TB_GAP > TB[2].sd && TB_WINS === 5 ? 1 : 2;
  if (TB_BEST !== 1 || TB.map(function (m) { return m.mean.toFixed(3); }).join() !== '0.861,0.912,0.900' ||
      TB_GAP.toFixed(3) !== '0.012' || TB[2].sd.toFixed(3) !== '0.008' || TB_WINS !== 5 || TB_SHIP !== 1 ||
      TB[2].hours !== 90 || TB[1].hours.toFixed(1) !== '7.8') throw new Error('nn-tabular-choice: data');

  var tbY = function (v) { return 296 - (v - 0.84) / 0.09 * 230; };
  var TB_CX = [100, 220, 340], TB_DX = [-28, -14, 0, 14, 28];
  var tbCol = function (m, j) {
    var cx = TB_CX[j];
    return I('tb-b' + j, cx - 42, f1(tbY(m.mean + m.sd)), '', { w: 84, h: +f1(tbY(m.mean - m.sd) - tbY(m.mean + m.sd)), cls: PX + 'band ' + m.tone + ' hidden' }) +
      I('tb-m' + j, cx - 42, f1(tbY(m.mean) - 1.5), '', { w: 84, h: 3, cls: PX + 'mean ' + m.tone + ' hidden' }) +
      m.auc.map(function (v, k) {
        return I('tb-f' + j + '-' + k, cx + TB_DX[k] - 5, f1(tbY(v) - 5), '', { w: 10, h: 10, cls: PX + 'dot ' + m.tone + ' hidden' });
      }).join('') +
      I('tb-v' + j, cx - 30, f1(tbY(m.auc.reduce(function (a, b) { return Math.max(a, b); }) + 0.004) - 22), m.mean.toFixed(3), { w: 60, cls: PX + 'val ' + m.tone + ' hidden' }) +
      I('tb-n' + j, cx - 58, 304, m.name, { w: 116, cls: PX + 'tick ' + PX + 'name hidden' });
  };
  var tbShow = function (b, j) {
    b.show('tb-n' + j);
    range(5).forEach(function (k) { b.later(k * 180, function () { b.show('tb-f' + j + '-' + k); }); });
    b.later(1000, function () { b.show('tb-b' + j + ' tb-m' + j + ' tb-v' + j); });
  };
  var tbCostRow = function (m, j) {
    return '<div class="' + PX + 'cr ' + m.tone + '"' + iid('tb-cr' + j) + '><b>' + m.short + '</b><span>' + f1(m.hours) + ' h ' + m.hw +
      '</span><span>' + m.p95 + ' ms</span><span>' + m.prep + '</span></div>';
  };

  S.push({
    level: 'pro', id: 'nn-tabular-choice', title: 'Tables: Network or Boosted Trees?', pillar: 'Model choice', file: 'bakeoff.py',
    tag: 'A neural network is not always the best tool. On plain tables, run a <b>fair bake-off</b> and let the numbers, costs included, decide.',
    code: [
      'import numpy as np',
      'X, y = load("claims.csv")  # 48,000 x 31',
      'folds = kfold(len(y), k=5, seed=7)',
      '',
      'MODELS = {',
      '    "logreg": LogReg(),',
      '    "trees": BoostedTrees(),',
      '    "mlp": MLP([128, 128]),  # + embeds',
      '}',
      'auc = {n: [] for n in MODELS}',
      'for tr, va in folds:',
      '    for n, m in MODELS.items():',
      '        m.fit(X[tr], y[tr])',
      '        auc[n].append(m.auc(X[va], y[va]))',
      '',
      'mean = {n: np.mean(s)',
      '        for n, s in auc.items()}',
      '# logreg .861  trees .912  mlp .900',
      'gap = mean["trees"] - mean["mlp"]  # .012',
      'wins = sum(t > m for t, m in',
      '           zip(auc["trees"], auc["mlp"]))',
      'if gap > np.std(auc["mlp"]) and wins == 5:',
      '    ship(MODELS["trees"])'
    ].join('\n'),
    html: LL.svg(
      '<rect class="' + PX + 'frame" x="40" y="56" width="360" height="244" rx="8"/>' +
      [0.85, 0.87, 0.89, 0.91, 0.93].map(function (v) { return '<path class="' + PX + 'grid" d="M 40 ' + f1(tbY(v)) + ' L 400 ' + f1(tbY(v)) + '"/>'; }).join('')
    ) +
      I('tb-ct', 40, 32, 'AUC on 5 held-out folds', { cls: 'label' }) +
      [0.85, 0.87, 0.89, 0.91, 0.93].map(function (v, k) {
        return I('tb-ty' + k, 0, f1(tbY(v) - 8), v.toFixed(2), { w: 34, cls: PX + 'tick ' + PX + 'r' });
      }).join('') +
      TB.map(tbCol).join('') +
      I('tb-gap', 40, 340, '<b' + iid('tb-gv') + '>gap ' + TB_GAP.toFixed(3) + ' &gt; MLP std ' + TB[2].sd.toFixed(3) + '</b>' +
        '<span>trees win ' + TB_WINS + ' of 5 folds</span>', { w: 360, cls: PX + 'note green hidden' }) +
      I('tb-ctx', 420, 34, '<div class="hd">Fernhill Insurance · claim fraud</div>' +
        '<div class="field"><i>rows</i><b>48,000</b></div>' +
        '<div class="field"><i>columns</i><b>24 numeric + 7 categories</b></div>' +
        '<div class="field"><i>fraud rate</i><b>3.1%</b></div>' +
        '<div class="field"><i>metric</i><b>AUC · same 5 folds</b></div>', { w: 366, cls: 'card blue hidden' }) +
      I('tb-cost', 420, 228, '<div class="hd">cost to get there</div>' +
        '<div class="' + PX + 'cr ' + PX + 'chd"><b>model</b><span>tuning</span><span>p95</span><span>prep</span></div>' +
        TB.map(tbCostRow).join(''), { w: 366, cls: 'card amber hidden' }) +
      I('tb-dec', 420, 34, '<div class="hd">decision</div>' +
        '<div class="' + PX + 'verdict green">Ship ' + TB[TB_SHIP].name + '</div>' +
        '<div class="field"><i>AUC</i><b>' + TB[TB_SHIP].mean.toFixed(3) + ' · best</b></div>' +
        '<div class="field"><i>tuning</i><b>' + f1(TB[1].hours) + ' h CPU vs ' + TB[2].hours + ' h GPU</b></div>' +
        '<p class="' + PX + 'p">Try a network again if text or images join the data, or rows reach the millions.</p>', { w: 366, cls: 'card green hidden' }) +
      moral('tb-mo', 'On plain tables, boosted trees are the bar a network must beat'),
    steps: [
      { line: [1], say: 'Fernhill Insurance wants to flag fraudulent claims: 48,000 rows and 31 columns. The team asks: should we use a neural network?', run: function (a) {
        api(a).show('tb-ctx');
      }, wait: 2800 },
      { line: [2, 10, 11, 12, 13], say: 'Run a <b>fair bake-off</b>. Every model trains on the same 5 folds and is scored by AUC on the fold it did not see. Each dot is one fold.', run: function (a) {
        var b = api(a);
        b.add('tb-ctx', 'glow');
        TB.forEach(function (m, j) { b.show('tb-n' + j); });
      }, wait: 2800 },
      { line: [5, 15, 16, 17], say: 'Logistic regression, the simple baseline: mean AUC <b>' + TB[0].mean.toFixed(3) + '</b>.', run: function (a) {
        var b = api(a);
        b.rm('tb-ctx', 'glow'); tbShow(b, 0);
      }, wait: 2600 },
      { line: [6, 17], say: 'Gradient-boosted trees: <b>' + TB[1].mean.toFixed(3) + '</b>. Trees split on thresholds such as “policy younger than 30 days”, which suits table columns.', run: function (a) {
        tbShow(api(a), 1);
      }, wait: 3000 },
      { line: [7, 17], say: 'The MLP needs scaled inputs, embeddings for the 7 category columns and ' + TB[2].runs + ' tuning runs. It reaches <b>' + TB[2].mean.toFixed(3) + '</b>, with a wider spread.', run: function (a) {
        tbShow(api(a), 2);
      }, wait: 3200 },
      { line: [18, 19, 20], say: 'Is the gap real? Trees lead by ' + TB_GAP.toFixed(3) + ', more than the MLP’s fold-to-fold std of ' + TB[2].sd.toFixed(3) + ', and win on <b>all ' + TB_WINS + ' folds</b>.', run: function (a) {
        var b = api(a);
        b.show('tb-gap');
        b.add('tb-m1', 'glow');
      }, wait: 3200 },
      { line: [10, 11, 12], say: 'Now the cost. Each tuning run is 5 fits: the MLP took <b>' + TB[2].hours + ' GPU hours</b>, the trees ' + f1(TB[1].hours) + ' CPU hours.', run: function (a) {
        var b = api(a);
        b.rm('tb-m1', 'glow');
        b.show('tb-cost'); b.add('tb-cr2', 'glow');
      }, wait: 3200 },
      { line: [21, 22], say: 'Decision: ship the boosted trees. Higher AUC, cheaper to tune, no scaling step. Keep the network idea for when the data changes shape.', run: function (a) {
        var b = api(a);
        b.rm('tb-cr2', 'glow');
        b.hide('tb-ctx'); b.show('tb-dec'); b.flash('tb-dec', 'pulse');
      }, wait: 3400 },
      { say: 'Choose with a fair test and the full cost, not with what is fashionable.', run: function (a) {
        api(a).show('tb-mo');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Small data: augmentation and transfer learning ======================= */
  var SD_BLK = [157504, 525568, 2099712, 8393728];          /* backbone blocks, parameters */
  var SD_FEAT = 512, SD_CLS = 2, SD_TRAIN = 300, SD_VAL = 100, SD_EPOCHS = 20, SD_GOAL = 90;
  var SD_HEAD = SD_FEAT * SD_CLS + SD_CLS;
  var SD_BASE = SD_BLK.reduce(function (s, v) { return s + v; }, 0);
  var SD_OPT = [
    { key: 'A', name: 'from scratch', val: 64, train: 100, tone: 'red', trainable: SD_BASE + SD_HEAD },
    { key: 'B', name: '+ augmentation', val: 74, train: 91, tone: 'amber', trainable: SD_BASE + SD_HEAD },
    { key: 'C', name: 'frozen + new head', val: 89, train: 94, tone: 'blue', trainable: SD_HEAD },
    { key: 'D', name: 'fine-tune block 4', val: 93, train: 97, tone: 'green', trainable: SD_HEAD + SD_BLK[3] }
  ];
  SD_OPT.forEach(function (o) { o.per = o.trainable / SD_TRAIN; o.ok = o.val >= SD_GOAL; });
  var SD_PICK = SD_OPT.reduce(function (b, o, k) { return o.val > SD_OPT[b].val ? k : b; }, 0);
  var SD_VIEWS = SD_TRAIN * SD_EPOCHS;
  if (SD_BASE !== 11176512 || SD_HEAD !== 1026 || Math.round(SD_OPT[0].per) !== 37258 || SD_OPT[2].per.toFixed(1) !== '3.4' ||
      SD_PICK !== 3 || SD_VIEWS !== 6000 || SD_OPT.filter(function (o) { return o.ok; }).length !== 1) throw new Error('nn-small-data: data');
  var mil = function (v) { return (v / 1e6).toFixed(1) + 'M'; };
  var sdShort = function (v) { return v >= 1e6 ? mil(v) : big(v); };

  /* a tile photo: a square glazed tile with a crack, drawn in SVG */
  var tile = function (k, x, y, s, extra, cls) {
    return I(k, x, y, '<div class="' + PX + 'tile"' + (extra ? ' style="' + extra + '"' : '') + '>' +
      '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="5" y="5" width="54" height="54" rx="6" class="' + PX + 'glaze"/>' +
      '<circle cx="32" cy="32" r="13" class="' + PX + 'motif"/>' +
      '<path d="M 14 12 L 24 25 L 21 34 L 33 44 L 31 55" class="' + PX + 'crack"/></svg></div>', { w: s, h: s, cls: PX + 'tbox ' + (cls || '') });
  };
  var SD_AUG = [
    ['flip', 'transform:scaleX(-1)'], ['rotate 15°', 'transform:rotate(15deg)'],
    ['crop 90%', 'transform:scale(1.25) translate(6%,6%)'], ['brightness', 'filter:brightness(1.35)']
  ];
  var SD_BX = [24, 104, 184, 264], SD_HX = 354;
  var sdBlock = function (p, k) {
    return I('sd-k' + k, SD_BX[k], 196, '<b>block ' + (k + 1) + '</b><small>' + sdShort(p) + '</small><i class="' + PX + 'lock">🔒</i>',
      { w: 68, h: 54, cls: PX + 'blk purple hidden' });
  };
  var SD_LOCKS = keys('sd-k', 4);
  var sdTrain = function (b, opt) {
    var o = SD_OPT[opt];
    b.set('sd-pt', big(o.trainable));
    b.set('sd-pp', o.per >= 100 ? big(o.per) : o.per.toFixed(1));
    b.tone('sd-pc', o.tone);
  };
  var sdBar = function (b, k) {
    var o = SD_OPT[k];
    b.show('sd-r' + k);
    b.css('sd-rb' + k, 'width', o.val + '%');
    b.set('sd-rv' + k, o.val + '%');
  };

  S.push({
    level: 'pro', id: 'nn-small-data', title: 'Small Data: Augment and Transfer', pillar: 'Small data', file: 'tiles.py',
    tag: 'Only 300 labelled photos? Do not train 11 million weights from zero. <b>Augment</b> the photos and <b>start from a pretrained network</b>.',
    code: [
      'train, val = load_tiles()  # 300 / 100',
      'aug = [flip_h, rotate(15), crop(0.9),',
      '       brightness(0.2)]',
      '',
      'def run(pretrained, aug=None, tune=0):',
      '    base = Backbone(pretrained)  # 11.2M',
      '    head = Linear(512, 2)        # 1,026',
      '    if pretrained:',
      '        base.freeze()       # no updates',
      '        base.unfreeze_last(tune)',
      '    lr = 1e-4 if tune else 1e-3',
      '    fit(base, head, train, aug, lr,',
      '        epochs=20)',
      '    return accuracy(base, head, val)',
      '',
      'run(False)            # A scratch   0.64',
      'run(False, aug)       # B + augment 0.74',
      'run(True, aug)        # C frozen    0.89',
      'run(True, aug, 1)     # D fine-tune 0.93'
    ].join('\n'),
    html: LL.svg(
      range(4).map(function (k) {
        var x0 = (k < 3 ? SD_BX[k + 1] : SD_HX);
        return wire('sd-w' + k, 'M ' + (SD_BX[k] + 70) + ' 223 L ' + (x0 - 3) + ' 223', {});
      }).join('')
    ) +
      tile('sd-ph', 24, 48, 104, '', 'hidden') +
      I('sd-phl', 24, 156, 'labelled: crack', { w: 104, cls: PX + 'tick hidden' }) +
      SD_AUG.map(function (g, k) {
        return tile('sd-a' + k, 150 + k * 74, 62, 66, g[1], 'hidden') + I('sd-al' + k, 144 + k * 74, 134, g[0], { w: 78, cls: PX + 'tick hidden' });
      }).join('') +
      SD_BLK.map(sdBlock).join('') +
      I('sd-hd', SD_HX, 196, '<b>head</b><small>' + big(SD_HEAD) + '</small>', { w: 70, h: 54, cls: PX + 'blk green hidden' }) +
      I('sd-bl', 24, 258, 'backbone · ' + mil(SD_BASE) + ' weights', { w: 316, cls: PX + 'tick hidden' }) +
      I('sd-pc', 24, 290, '<div class="field"><i>trainable weights</i><b' + iid('sd-pt') + '>–</b></div>' +
        '<div class="field"><i>weights per photo</i><b' + iid('sd-pp') + '>–</b></div>', { w: 400, cls: 'card red hidden' }) +
      I('sd-res', 460, 34, '<div class="hd">held-out accuracy · goal ' + SD_GOAL + '%</div>' +
        SD_OPT.map(function (o, k) {
          return '<div class="' + PX + 'rr ' + o.tone + ' hidden"' + iid('sd-r' + k) + '><span class="' + PX + 'rl"><b>' + o.key + '</b> ' + o.name + '</span>' +
            '<span class="' + PX + 'rbar"><i' + iid('sd-rb' + k) + '></i><u style="left:' + SD_GOAL + '%"></u></span><b' + iid('sd-rv' + k) + '>–</b></div>';
        }).join(''), { w: 326, cls: 'card blue hidden' }) +
      I('sd-ctx', 460, 240, '<div class="hd">Tidewater Ceramics · crack check</div>' +
        '<div class="field"><i>labelled photos</i><b>' + SD_TRAIN + ' + ' + SD_VAL + ' held out</b></div>' +
        '<div class="field"><i>classes</i><b>crack / ok</b></div>' +
        '<div class="field"><i>goal</i><b>≥ ' + SD_GOAL + '% on held-out</b></div>', { w: 326, cls: 'card gray hidden' }) +
      I('sd-dec', 460, 240, '<div class="hd">decision</div>' +
        '<div class="' + PX + 'verdict green">Ship option ' + SD_OPT[SD_PICK].key + ': ' + SD_OPT[SD_PICK].val + '%</div>' +
        '<div class="field"><i>vs from scratch</i><b>+' + (SD_OPT[SD_PICK].val - SD_OPT[0].val) + ' points</b></div>' +
        '<div class="field"><i>more data</i><b>label 200 photos next</b></div>', { w: 326, cls: 'card green hidden' }) +
      moral('sd-mo', 'Little data? Borrow knowledge: augment, start pretrained, fine-tune gently'),
    steps: [
      { line: [0], say: 'Tidewater Ceramics wants to spot cracked tiles. It has only <b>' + SD_TRAIN + '</b> labelled photos, plus ' + SD_VAL + ' kept aside for validation.', run: function (a) {
        api(a).show('sd-ph sd-phl sd-ctx');
      }, wait: 2800 },
      { line: [4, 5, 6, 15], say: 'Option A trains everything from random weights: <b>' + mil(SD_OPT[0].trainable) + '</b> weights for ' + SD_TRAIN + ' photos, about ' +
        big(SD_OPT[0].per) + ' per photo.', run: function (a) {
        var b = api(a);
        b.show(SD_LOCKS + ' sd-hd sd-bl sd-pc'); b.draw(keys('sd-w', 4));
        b.tone(SD_LOCKS, 'purple'); b.rm(SD_LOCKS, PX + 'locked');
        sdTrain(b, 0);
      }, wait: 3000 },
      { line: [15], say: 'It scores <b>' + SD_OPT[0].train + '%</b> on its own training photos but only <b>' + SD_OPT[0].val + '%</b> on new ones. It memorised the 300 photos.', run: function (a) {
        var b = api(a);
        b.show('sd-res'); sdBar(b, 0);
      }, wait: 3000 },
      { line: [1, 2, 16], say: '<b>Augmentation</b>: each epoch sees a randomly flipped, rotated, cropped or brightened copy. ' + SD_TRAIN + ' photos × ' + SD_EPOCHS +
        ' epochs = ' + big(SD_VIEWS) + ' different views. Validation rises to <b>' + SD_OPT[1].val + '%</b>.', run: function (a) {
        var b = api(a);
        range(4).forEach(function (k) { b.later(k * 220, function () { b.show('sd-a' + k + ' sd-al' + k); }); });
        b.later(900, function () { sdBar(b, 1); sdTrain(b, 1); });
      }, wait: 3400 },
      { line: [5, 7, 8, 17], say: '<b>Transfer learning</b>: start from a backbone already trained on millions of general photos, and <b>freeze</b> it. Only the new head learns: ' +
        SD_FEAT + ' × ' + SD_CLS + ' + ' + SD_CLS + ' = ' + big(SD_HEAD) + ' weights.', run: function (a) {
        var b = api(a);
        b.tone(SD_LOCKS, 'gray'); b.add(SD_LOCKS, PX + 'locked');
        b.flash('sd-hd', 'pulse');
        sdTrain(b, 2);
      }, wait: 3400 },
      { line: [17], say: 'With about ' + SD_OPT[2].per.toFixed(1) + ' trainable weights per photo, the head cannot memorise. Validation: <b>' + SD_OPT[2].val + '%</b>.', run: function (a) {
        sdBar(api(a), 2);
      }, wait: 2800 },
      { line: [9, 10, 18], say: 'Then <b>fine-tune</b> only the last block with a 10× smaller learning rate, so the pretrained features shift gently. Validation: <b>' +
        SD_OPT[3].val + '%</b>.', run: function (a) {
        var b = api(a);
        b.tone('sd-k3', 'amber'); b.rm('sd-k3', PX + 'locked'); b.flash('sd-k3', 'pulse');
        sdTrain(b, 3);
        b.later(700, function () { sdBar(b, 3); });
      }, wait: 3200 },
      { line: [18], say: 'Option ' + SD_OPT[SD_PICK].key + ' is the only one above the ' + SD_GOAL + '% goal: <b>+' + (SD_OPT[SD_PICK].val - SD_OPT[0].val) +
        ' points</b> over training from scratch, with the same 300 photos.', run: function (a) {
        var b = api(a);
        b.hide('sd-ctx'); b.show('sd-dec'); b.add('sd-r' + SD_PICK, PX + 'win');
      }, wait: 3200 },
      { say: 'The validation photos were never used for training or tuning, so 93% is an honest estimate.', run: function (a) {
        api(a).show('sd-mo');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Shipping a small, fast model ======================= */
  var DP_REQ = { mb: 2, ms: 20, acc: 92.5 };
  var DP_M = [
    { name: 'teacher', bar: 'teacher · fp32', params: 24.6e6, bytes: 4, ms: 85, acc: 95.2 },
    { name: 'student', bar: 'student · fp32', params: 1.18e6, bytes: 4, ms: 9, acc: 90.1 },
    { name: 'distilled', bar: 'distilled · fp32', params: 1.18e6, bytes: 4, ms: 9, acc: 93.4 },
    { name: 'distilled int8', bar: 'distilled · int8', params: 1.18e6, bytes: 1, ms: 4, acc: 93.1 }
  ];
  DP_M.forEach(function (m) {
    m.mb = m.params * m.bytes / 1e6;
    m.ok = [m.mb < DP_REQ.mb, m.ms < DP_REQ.ms, m.acc >= DP_REQ.acc];
    m.pass = m.ok.every(Boolean);
  });
  var dpMil = function (v) { return (v / 1e6).toFixed(v < 1e7 ? 2 : 1) + 'M'; };
  var DP_PICK = DP_M.map(function (m) { return m.pass; }).indexOf(true);
  /* distillation: teacher logits for one receipt (grocery, fuel, dining) */
  var DP_CLS = ['grocery', 'fuel', 'dining'], DP_Z = [1.2, 3.0, 0.4], DP_T = 4;
  var soft = function (z, T) {
    var m = Math.max.apply(null, z.map(function (v) { return v / T; }));
    var e = z.map(function (v) { return Math.exp(v / T - m); }), s = e.reduce(function (a, b) { return a + b; }, 0);
    return e.map(function (v) { return v / s; });
  };
  var DP_P1 = soft(DP_Z, 1), DP_P4 = soft(DP_Z, DP_T), DP_HARD = [0, 1, 0];
  /* int8 quantization of one weight row */
  var DP_W = [0.418, -1.27, 0.083, 0.907, -0.334, 0.596];
  var DP_SCALE = Math.max.apply(null, DP_W.map(Math.abs)) / 127;
  var DP_Q = DP_W.map(function (w) { return Math.round(w / DP_SCALE); });
  var DP_DQ = DP_Q.map(function (v) { return v * DP_SCALE; });
  var DP_ERR = Math.max.apply(null, DP_W.map(function (w, k) { return Math.abs(w - DP_DQ[k]); }));
  var DP_SMALL = DP_M[0].mb / DP_M[3].mb, DP_FAST = DP_M[0].ms / DP_M[3].ms;
  if (DP_PICK !== 3 || DP_M[0].mb.toFixed(1) !== '98.4' || DP_M[1].mb.toFixed(2) !== '4.72' || DP_M[3].mb.toFixed(2) !== '1.18' ||
      DP_M[2].pass || !DP_M[2].ok[2] || DP_M[1].ok[2] || DP_P1.map(function (p) { return p.toFixed(2); }).join() !== '0.13,0.81,0.06' ||
      DP_P4.map(function (p) { return p.toFixed(2); }).join() !== '0.30,0.46,0.24' || DP_SCALE.toFixed(4) !== '0.0100' ||
      DP_Q.join() !== '42,-127,8,91,-33,60' || DP_ERR.toFixed(3) !== '0.004' || Math.round(DP_SMALL) !== 83 ||
      Math.round(DP_FAST) !== 21) throw new Error('nn-deploy-small: data');

  /* size bars: 0..5 MB -> x 160..380 (44 px per MB); the teacher bar is cut off */
  var DP_X0 = 160, DP_PX = 44, DP_TW = 5 * DP_PX;
  var dpW = function (mb) { return Math.min(DP_TW, DP_PX * mb); };
  var dpPct = function (mb) { return (dpW(mb) / DP_TW * 100).toFixed(1) + '%'; };
  var DP_BARS = [0, 1, 3];
  var dpBar = function (k, n) {
    var m = DP_M[k];
    return I('dp-b' + k, 24, 64 + n * 40, '<span class="' + PX + 'bl">' + m.bar + '</span>' +
      '<span class="' + PX + 'bt"><i' + iid('dp-bf' + k) + '></i></span><b>' + m.mb.toFixed(m.mb > 10 ? 1 : 2) + ' MB' + (m.mb > 5 ? ' →' : '') + '</b>',
    { w: 436, h: 30, cls: PX + 'sbar ' + (m.mb < DP_REQ.mb ? 'green' : 'red') + ' hidden' });
  };
  var dpCell = function (m, k, c, txt) {
    return '<span class="' + (m.ok[c] ? 'green' : 'red') + '"' + iid('dp-c' + k + '-' + c) + '>' + txt + '</span>';
  };
  var dpRow = function (m, k) {
    return '<div class="' + PX + 'cr hidden"' + iid('dp-r' + k) + '><b>' + m.name + '</b>' +
      dpCell(m, k, 0, m.mb.toFixed(m.mb > 10 ? 1 : 2)) + dpCell(m, k, 1, String(m.ms)) + dpCell(m, k, 2, m.acc.toFixed(1)) + '</div>';
  };
  var DP_GX = [40, 175, 310];
  var dpGroup = function (g, j) {
    var P = [DP_HARD, DP_P1, DP_P4][j];
    return I('dp-g' + j, DP_GX[j], 200, '<div class="' + PX + 'gh">' + g + '</div><div class="' + PX + 'gb">' +
      P.map(function (p, c) {
        return '<span class="' + PX + 'pb ' + ['amber', 'blue', 'purple'][c] + '"><b>' + p.toFixed(2) + '</b><i style="height:' + Math.round(p * 92) + 'px"></i></span>';
      }).join('') + '</div>', { w: 120, h: 150, cls: PX + 'grp hidden' });
  };
  var DP_GN = ['true label', 'teacher, T = 1', 'teacher, T = ' + DP_T];
  /* three rows of the int8 card: float32 weights (qf), int8 values (qi), multiplied back (qb) */
  var DP_QROWS = [['f', 'float32', DP_W.map(function (w) { return num(w, 3); })], ['i', 'int8', null], ['b', 'back', null]];
  var dpQ = function (r) {
    return '<div class="' + PX + 'qrow"><i>' + r[1] + '</i>' + range(DP_W.length).map(function (k) {
      return '<b' + iid('dp-q' + r[0] + k) + '>' + (r[2] ? r[2][k] : '–') + '</b>';
    }).join('') + '</div>';
  };

  S.push({
    level: 'pro', id: 'nn-deploy-small', title: 'Shipping a Small, Fast Model', pillar: 'Deployment', file: 'shrink.py',
    tag: 'The best model is too big for a phone. <b>Distil</b> it into a small student, then <b>quantize</b> the student to 8-bit, and check every limit.',
    code: [
      'teacher = load("receipts_big")  # 24.6M',
      'student = SmallNet()            # 1.18M',
      'MAX_MB, MAX_MS, MIN_ACC = 2, 20, 92.5',
      '',
      'def soft(z, T):',
      '    e = np.exp(z / T - (z / T).max())',
      '    return e / e.sum()',
      '',
      'def distill_loss(x, y, T=4, a=0.7):',
      '    t = soft(teacher(x), T)',
      '    s = student(x)',
      '    kd = kl(t, soft(s, T)) * T * T',
      '    return a * kd + (1 - a) * ce(s, y)',
      '',
      'def quantize(w):         # float32 -> int8',
      '    scale = np.abs(w).max() / 127',
      '    q = np.round(w / scale).astype(np.int8)',
      '    return q, scale      # w ≈ q * scale',
      '',
      'mb = n_params * 1 / 1e6     # int8: 1 byte',
      'ok = (mb < MAX_MB and ms < MAX_MS',
      '      and acc >= MIN_ACC)'
    ].join('\n'),
    html: LL.svg('<path class="' + PX + 'budget" d="M ' + (DP_X0 + DP_PX * DP_REQ.mb) + ' 58 L ' + (DP_X0 + DP_PX * DP_REQ.mb) + ' 196"/>') +
      I('dp-bt', 24, 34, 'model file size (bytes = weights × bytes per weight)', { cls: 'label' }) +
      I('dp-bl', DP_X0 + DP_PX * DP_REQ.mb + 6, 180, 'limit ' + DP_REQ.mb + ' MB', { cls: PX + 'flab red' }) +
      DP_BARS.map(dpBar).join('') +
      DP_GN.map(dpGroup).join('') +
      I('dp-lg', 40, 356, DP_CLS.map(function (c, k) {
        return '<span class="' + PX + 'key ' + ['amber', 'blue', 'purple'][k] + '">' + c + '</span>';
      }).join(''), { w: 400, cls: PX + 'lg hidden' }) +
      I('dp-gt', 40, 378, 'one fuel receipt: the soft label shows fuel looks a bit like grocery', { w: 400, cls: PX + 'tick hidden' }) +
      I('dp-qz', 24, 210, '<div class="hd">int8: scale = max|w| / 127 = ' + DP_SCALE.toFixed(2) + '</div>' +
        DP_QROWS.map(dpQ).join('') +
        '<div class="field"><i>largest error</i><b' + iid('dp-qe') + '>–</b></div>', { w: 420, cls: 'card purple hidden' }) +
      I('dp-req', 460, 34, '<div class="hd">Kittiwake Receipts · on the phone</div>' +
        '<div class="' + PX + 'cr ' + PX + 'chd"><b>model</b><span>MB</span><span>ms</span><span>acc %</span></div>' +
        '<div class="' + PX + 'cr ' + PX + 'lim"><b>limit</b><span>&lt; ' + DP_REQ.mb + '</span><span>&lt; ' + DP_REQ.ms + '</span><span>≥ ' + DP_REQ.acc + '</span></div>' +
        DP_M.map(dpRow).join(''), { w: 326, cls: 'card blue hidden' }) +
      I('dp-dec', 460, 258, '<div class="hd">decision</div>' +
        '<div class="' + PX + 'verdict green">Ship ' + DP_M[DP_PICK].name + '</div>' +
        '<div class="field"><i>vs teacher</i><b>' + Math.round(DP_SMALL) + '× smaller · ' + Math.round(DP_FAST) + '× faster</b></div>' +
        '<div class="field"><i>accuracy cost</i><b>−' + (DP_M[0].acc - DP_M[DP_PICK].acc).toFixed(1) + ' points</b></div>', { w: 326, cls: 'card green hidden' }) +
      moral('dp-mo', 'Distil for size, quantize for speed, then re-check every limit on the device'),
    steps: [
      { line: [0, 2], say: 'Kittiwake’s receipt sorter must run on the phone: under <b>' + DP_REQ.mb + ' MB</b>, under <b>' + DP_REQ.ms + ' ms</b>, at least <b>' + DP_REQ.acc +
        '%</b> accurate. The big model is ' + DP_M[0].acc + '% accurate but needs ' + DP_M[0].ms + ' ms.', run: function (a) {
        var b = api(a);
        b.show('dp-req dp-r0 dp-b0'); b.css('dp-bf0', 'width', '100%');
      }, wait: 3000 },
      { line: [0, 19], say: 'File size is weights × bytes per weight: ' + dpMil(DP_M[0].params) + ' × 4 bytes = <b>' + DP_M[0].mb.toFixed(1) + ' MB</b>. Far over the limit.', run: function (a) {
        api(a).flash('dp-b0 dp-c0-0', 'shake');
      }, wait: 2800 },
      { line: [1], say: 'A small student net with ' + dpMil(DP_M[1].params) + ' weights is ' + DP_M[1].mb.toFixed(2) + ' MB and fast (' + DP_M[1].ms +
        ' ms). Trained on the labels alone, it reaches only <b>' + DP_M[1].acc + '%</b>.', run: function (a) {
        var b = api(a);
        b.show('dp-r1 dp-b1'); b.css('dp-bf1', 'width', dpPct(DP_M[1].mb));
      }, wait: 3000 },
      { line: [4, 5, 6, 9], say: '<b>Distillation</b>: learn from the teacher’s probabilities, softened with T = ' + DP_T + '. The true label says only “fuel”; the soft label also says grocery (' +
        DP_P4[0].toFixed(2) + ') is closer than dining (' + DP_P4[2].toFixed(2) + ').', run: function (a) {
        var b = api(a);
        range(3).forEach(function (j) { b.later(j * 300, function () { b.show('dp-g' + j); }); });
        b.later(900, function () { b.show('dp-gt dp-lg'); });
      }, wait: 3600 },
      { line: [8, 9, 10, 11, 12], say: 'The loss mixes 70% “match the teacher” and 30% “match the label”. The same student now reaches <b>' + DP_M[2].acc +
        '%</b>, but it is still ' + DP_M[2].mb.toFixed(2) + ' MB.', run: function (a) {
        var b = api(a);
        b.show('dp-r2'); b.flash('dp-c2-2', 'changed'); b.flash('dp-c2-0', 'shake');
      }, wait: 3200 },
      { line: [14, 15, 16], say: '<b>Quantize</b> to 8-bit integers: divide each weight by a scale of ' + DP_SCALE.toFixed(2) + ' and round. Each weight now takes 1 byte instead of 4.', run: function (a) {
        var b = api(a);
        b.hide(keys('dp-g', 3) + ' dp-gt dp-lg'); b.show('dp-qz');
        DP_Q.forEach(function (v, k) { b.later(k * 120, function () { b.set('dp-qi' + k, num(v)); }); });
      }, wait: 3200 },
      { line: [17], say: 'Multiply back to check: the largest error is <b>' + DP_ERR.toFixed(3) + '</b>, never more than half a scale step (' + (DP_SCALE / 2).toFixed(3) + ').', run: function (a) {
        var b = api(a);
        DP_DQ.forEach(function (v, k) { b.text('dp-qb' + k, num(v, 2)); });
        b.flash(keys('dp-qb', DP_W.length), 'changed');
        b.set('dp-qe', DP_ERR.toFixed(3) + ' ≤ ' + (DP_SCALE / 2).toFixed(3));
      }, wait: 3000 },
      { line: [19, 20, 21], say: 'The int8 student: <b>' + DP_M[3].mb.toFixed(2) + ' MB</b>, ' + DP_M[3].ms + ' ms, ' + DP_M[3].acc + '%. All three limits pass, for a loss of only ' +
        (DP_M[2].acc - DP_M[3].acc).toFixed(1) + ' points from quantizing.', run: function (a) {
        var b = api(a);
        b.show('dp-r3 dp-b3'); b.css('dp-bf3', 'width', dpPct(DP_M[3].mb));
        b.add('dp-r3', 'glow');
      }, wait: 3200 },
      { line: [20, 21], say: 'Ship the distilled int8 model: ' + Math.round(DP_SMALL) + '× smaller and ' + Math.round(DP_FAST) + '× faster than the teacher, for ' +
        (DP_M[0].acc - DP_M[3].acc).toFixed(1) + ' points of accuracy. Then measure it again on real phones.', run: function (a) {
        var b = api(a);
        b.rm('dp-r3', 'glow');
        b.show('dp-dec dp-mo');
      }, wait: 3800 }
    ]
  });
  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'nn-debug-training': {
      facts: [
        ['First-loss check', 'For C balanced classes a fresh net should give a loss near ln C (0.693 for 2 classes). Far above it means saturated outputs or a bug'],
        ['Overfit a tiny batch', 'A correct pipeline drives the loss on 8–32 examples close to zero. If it cannot, look for a bug before tuning anything'],
        ['Input scale', 'Standardize every numeric column: (x − mean) / std, with statistics from the training set only'],
        ['Dead ReLU', 'A unit whose input is negative for every example outputs 0 and gets zero gradient, so it never recovers']
      ],
      pitfalls: [
        'Computing the mean and std on all data, including validation and test: information leaks into training.',
        'Forgetting to save the scaler, so the serving code feeds raw values to a model trained on scaled ones.',
        'Lowering the learning rate to hide a scaling bug: the loss moves, but the model learns slowly and badly.'
      ],
      uses: [
        'A short checklist to run before every new training job: data stats, first loss, one-batch overfit, then full training.',
        'Logging the fraction of active units and the gradient norm per layer to catch dead or exploding layers early.',
        'Shuffling the labels as a control: if the model still “learns”, the evaluation is leaking.'
      ],
      interview: [
        { q: 'Your training loss is flat from the first epoch. What do you check first?', a: 'Compare the first loss with ln C, look at input statistics, check that labels line up with inputs, look for dead units or NaNs, and try to overfit a tiny batch. Only then tune the learning rate or model size.' },
        { q: 'Why does input scale matter so much for a neural network?', a: 'The gradient for a first-layer weight is proportional to its input. A column in the thousands gets huge updates and dominates; standardizing gives every column a similar scale, so one learning rate works for all.' },
        { q: 'What does it mean if a model cannot overfit 10 examples?', a: 'Something in the pipeline is broken: a bug in the loss or the labels, frozen or dead parameters, a learning rate far off, or a model too small for the task. Fix that before training on full data.' }
      ]
    },
    'nn-tabular-choice': {
      facts: [
        ['Boosted trees', 'Many small trees, each fixing the errors of the ones before. Strong defaults for tables, no scaling needed'],
        ['Fair comparison', 'Same folds, same metric, the same tuning effort for each model, and a simple baseline'],
        ['Is a gap real?', 'Compare the gap with the fold-to-fold spread, and count how many folds each model wins'],
        ['Full cost', 'Tuning time, hardware, scoring latency, data preparation and how easy the model is to explain']
      ],
      pitfalls: [
        'Tuning the favourite model for days and the baseline for minutes: the comparison is then meaningless.',
        'Choosing on one validation split: a 0.01 difference can be noise.',
        'Ignoring serving: a model that needs a GPU or a complex preprocessing step costs more every day it runs.'
      ],
      uses: [
        'Fraud, credit risk, churn and pricing models on rows of numbers and categories.',
        'Networks win when tables meet text, images or sequences, or when learned embeddings for IDs are needed.',
        'A combined approach: tree model for the table, plus features from a network that reads free text.'
      ],
      interview: [
        { q: 'Why do boosted trees often beat neural networks on tabular data?', a: 'Table columns have different meanings and scales, and the signal often sits in sharp thresholds and interactions. Trees split on thresholds directly, need little preprocessing and tune easily; networks need scaling, encoding and more tuning to match them.' },
        { q: 'How do you decide whether one model is really better than another?', a: 'Use the same cross-validation folds, compare the mean gap with the spread across folds, check per-fold wins or a paired test, and include costs such as latency and maintenance.' },
        { q: 'When would you still pick a neural network for a table?', a: 'When the table is joined with text, images or sequences; when there are many rows and high-cardinality IDs that benefit from embeddings; or when one model must share learned features across several tasks.' }
      ]
    },
    'nn-small-data': {
      facts: [
        ['Transfer learning', 'Reuse a network trained on a big general dataset; its early layers already detect edges, textures and shapes'],
        ['Freeze, then fine-tune', 'Train only the new head first, then unfreeze the last block with a learning rate about 10× smaller'],
        ['Augmentation', 'Random flips, rotations, crops and colour changes that keep the label true; a new version every epoch'],
        ['Weights per example', 'Millions of trainable weights for hundreds of examples invite memorisation']
      ],
      pitfalls: [
        'Augmentations that change the label: flipping a digit 6, or rotating an X-ray so left and right swap.',
        'Using the validation photos to choose among many options until one looks good: the score becomes optimistic.',
        'Fine-tuning the whole network with a large learning rate, which wipes out the pretrained features.'
      ],
      uses: [
        'Factory inspection, medical images, plant disease: few labels, lots of visual knowledge to borrow.',
        'Text classification from a pretrained language model with a few hundred labelled examples.',
        'Audio events from a pretrained sound model, fine-tuned on a small recorded set.'
      ],
      interview: [
        { q: 'You have 300 labelled images. How do you train a classifier?', a: 'Start from a pretrained backbone, freeze it and train a small head, use label-safe augmentation, then fine-tune the last block with a low learning rate. Keep a held-out set untouched and consider labelling more data where the model is unsure.' },
        { q: 'Why freeze the backbone first?', a: 'The new head starts random, so its early gradients are large and noisy. If the backbone were trainable, those gradients would damage its useful features. Once the head is reasonable, unfreeze gently.' },
        { q: 'What makes a good augmentation?', a: 'One that produces images the model could really see and that keep the label true, such as small rotations, crops, lighting changes and flips when orientation does not matter.' }
      ]
    },
    'nn-deploy-small': {
      facts: [
        ['Model size', 'Weights × bytes per weight: float32 = 4 bytes, float16 = 2, int8 = 1'],
        ['Distillation', 'A small student learns from the teacher’s softened probabilities (temperature T) plus the true labels'],
        ['int8 quantization', 'q = round(w / scale), scale = max|w| / 127; error per weight is at most scale / 2'],
        ['Latency budget', 'Measure p95 on the target device, not the mean on a laptop']
      ],
      pitfalls: [
        'Checking accuracy before quantizing only: always re-measure after, on the real data and device.',
        'One scale for a whole layer with a few huge weights: the small weights all round to 0. Per-channel scales help.',
        'Reporting average latency: users feel the slow tail, so set the budget on p95 or p99.'
      ],
      uses: [
        'On-device models in phone apps, cameras and cars, where size, battery and privacy matter.',
        'Cheaper servers: an int8 model serves more requests per CPU core.',
        'A distilled model as a fast first pass, sending only hard cases to the big model.'
      ],
      interview: [
        { q: 'Why does distillation use a temperature above 1?', a: 'Dividing logits by T flattens the probabilities, so the small classes become visible. They carry the teacher’s knowledge of which wrong classes are similar, which plain one-hot labels hide.' },
        { q: 'How does int8 quantization make a model smaller and faster?', a: 'Each weight is stored in 1 byte instead of 4, so the file is about 4× smaller and moves through memory faster, and integer maths is cheaper on most CPUs and mobile chips. The price is a small rounding error per weight.' },
        { q: 'How would you decide between several compressed models?', a: 'Write down hard limits (size, p95 latency on the device, minimum accuracy), measure every candidate against all of them, and pick the cheapest one that passes all limits, with a margin.' }
      ]
    }
  });
})();
