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
  var DB_CHK = ['最初の損失 ≈ 0.69', '入力をスケーリング', 'ReLU が発火', '8 行に適合'];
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
    level: 'pro', id: 'nn-debug-training', title: '学習しないネットワークのデバッグ', pillar: 'デバッグ', file: 'debug.py',
    tag: '損失が下がりません。モデルを変える前に、<b>最初の損失</b>、<b>入力のスケール</b>、<b>小さなバッチでの過学習</b>の 3 つをチェックしましょう。',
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
      I('db-ct', 40, 34, '学習損失 · lr ' + DB_LR, { cls: 'label' }) +
      [[0, '0'], [0.5, '0.5'], [1, '1.0']].map(function (t, k) {
        return I('db-ty' + k, 0, dbY(t[0]) - 8, t[1], { w: 34, cls: PX + 'tick ' + PX + 'r' });
      }).join('') +
      [0, 50, 100].map(function (t) { return I('db-tx' + t, dbX(t) - 16, 286, String(t), { w: 32, cls: PX + 'tick' }); }).join('') +
      I('db-xl', 150, 300, '学習ステップ', { w: 120, cls: PX + 'tick' }) +
      I('db-l2', 268, dbY(DB_LN2) - 22, 'ln 2 = ' + DB_LN2.toFixed(3), { cls: PX + 'flab amber hidden' }) +
      I('db-st', 50, 84, '↑ ' + DB_RAW.L[0].toFixed(2), { cls: PX + 'flab red hidden' }) +
      I('db-kr', 192, 64, '生の入力', { cls: PX + 'key red hidden' }) +
      I('db-kg', 300, 64, 'スケーリング後', { cls: PX + 'key green hidden' }) +
      I('db-uh', 40, 318, 'どれかの行で発火する隠れ層の ReLU', { cls: 'label hidden' }) +
      range(DB_H).map(function (j) {
        return I('db-u' + j, 40 + j * 44, 340, ['h₁', 'h₂', 'h₃', 'h₄'][j], { w: 34, h: 34, cls: PX + 'unit gray hidden' });
      }).join('') +
      I('db-uc', 222, 346, '–', { cls: 'chip hidden' }) +
      I('db-tb', 410, 30, '<div class="hd">deliveries.csv · 8 行</div>' +
        '<div class="' + PX + 'tr ' + PX + 'th"><span' + iid('db-hd') + '>distance_m</span><span' + iid('db-hs') + '>stops</span><span>late</span>' +
        '<span' + iid('db-hp') + '>p(late)</span></div>' + DB_D.map(dbRow).join('') +
        '<div class="' + PX + 'tr ' + PX + 'ft hidden"' + iid('db-fm') + '><span>平均</span><b' + iid('db-md') + '>' + big(DB_MU[0]) + '</b><b' + iid('db-ms') + '>' +
        DB_MU[1].toFixed(2) + '</b><span></span></div>' +
        '<div class="' + PX + 'tr ' + PX + 'ft hidden"' + iid('db-fs') + '><span>std</span><b' + iid('db-sd') + '>' + big(DB_SD[0]) + '</b><b' + iid('db-ss') + '>' +
        DB_SD[1].toFixed(2) + '</b><span></span></div>', { w: 376, cls: 'card blue ' + PX + 'tbl hidden' }) +
      I('db-ck', 410, 318, DB_CHK.map(function (t, k) {
        return '<span class="' + PX + 'chk gray"' + iid('db-c' + k) + '><b' + iid('db-cv' + k) + '>?</b>' + t + '</span>';
      }).join(''), { w: 376, cls: PX + 'chks hidden' }) +
      moral('db-m', 'モデルを疑う前に、最初の損失、入力のスケール、小さなバッチでの過学習をチェックする'),
    steps: [
      { line: [1, 2, 12], say: 'Larkspur Logistics は、配送遅延を検知する小さなネットワークを学習させています。損失は <b>' + DB_RAW.L[0].toFixed(2) +
        '</b> から始まり、その後 <b>' + DB_RAW.L[DB_N].toFixed(3) + '</b> で横ばいのまま ' + DB_N + ' ステップ。', run: function (a) {
        var b = api(a);
        b.show('db-tb db-ck db-kr'); b.draw('db-cr'); b.later(500, function () { b.show('db-st'); });
      }, wait: 3000 },
      { line: [13], say: '0.693 で横ばいなのは手がかりです。これは <b>ln 2</b>、つまりモデルがすべての行に p = 0.5 と答えたときの損失です。何も学習していません。', run: function (a) {
        var b = api(a);
        b.draw('db-ln'); b.show('db-l2');
        dbP(b, DB_RAW.P, function (v) { return v.toFixed(3); }, function () { return 'amber'; });
      }, wait: 3000 },
      { line: [9, 14], say: '中を見てみましょう。開始時は ' + nAlive(DB_RAW.alive[0]) + ' / 4 個の隠れ層の ReLU が発火しています。最初の更新の後は <b>' +
        nAlive(DB_RAW.alive[1]) + ' / 4</b> です。死んだ ReLU は勾配を通さないので、学習は完全に止まってしまいます。', run: function (a) {
        var b = api(a);
        b.show('db-uh db-uc ' + DB_UNITS);
        dbUnits(b, DB_RAW.alive[0], nAlive(DB_RAW.alive[0]) + ' / 4（開始時）');
        b.later(900, function () { dbUnits(b, DB_RAW.alive[1], nAlive(DB_RAW.alive[1]) + ' / 4（ステップ 1 後）'); b.flash(DB_UNITS, 'shake'); });
        b.later(900, function () { dbChk(b, 2, false); });
      }, wait: 3200 },
      { line: [3, 4, 12], say: 'なぜでしょうか？開始時の出力が巨大だからです。ロジットは <b>' + big(DB_OMIN) + '</b> から <b>' + big(DB_OMAX) +
        '</b> まであります。すべての行で p ≈ 1 となり、最初の損失は約 0.69 ではなく ' + DB_RAW.L[0].toFixed(2) + ' になります。', run: function (a) {
        var b = api(a);
        b.set('db-hp', 'logit');
        dbP(b, DB_RAW.o0, big, function (v, i) { return DB_Y[i] ? 'green' : 'red'; });
        dbChk(b, 0, false);
      }, wait: 3200 },
      { line: [15, 16], say: '根本原因は入力にあります。distance_m の std は <b>' + big(DB_SD[0]) + '</b>、stops はわずか <b>' + DB_SD[1].toFixed(2) +
        '</b> です。勾配は入力に比例して大きくなるため、最初のステップが巨大になり、すべての ReLU をゼロより下に押しやりました。', run: function (a) {
        var b = api(a);
        b.show('db-fm db-fs');
        b.add(keys('db-d', 8) + ' db-md db-sd', PX + 'hot');
        dbChk(b, 1, false);
      }, wait: 3400 },
      { line: [18, 19], say: '修正：学習データの平均と std で各列を<b>標準化</b>します。これで両方の列が平均 0、std 1 になります。mu と sd は保存しておきましょう。推論時にも同じ値を使う必要があります。', run: function (a) {
        var b = api(a);
        b.rm(keys('db-d', 8) + ' db-md db-sd', PX + 'hot');
        DB_XS.forEach(function (x, i) { b.text('db-d' + i, num(x[0], 2)); b.text('db-s' + i, num(x[1], 2)); });
        b.text('db-md db-ms', '0.00'); b.text('db-sd db-ss', '1.00');
        b.set('db-hd', 'distance (z)'); b.set('db-hs', 'stops (z)'); b.set('db-hp', 'p(late)');
        b.flash(keys('db-d', 8) + ' ' + keys('db-s', 8), 'changed');
        b.text(DB_PC, '–'); b.tone(DB_PC, null);
        dbChk(b, 1, true);
      }, wait: 3400 },
      { line: [20, 21], say: '同じネットワーク、同じ初期重みで、最初の損失は <b>' + DB_FIX.L[0].toFixed(3) + '</b> になり、ln 2 に近づきました。そして ' +
        nAlive(DB_FIX.alive[0]) + ' 個の ReLU がすべて発火しています。健全なスタートです。', run: function (a) {
        var b = api(a);
        dbP(b, DB_FIX.p0, function (v) { return v.toFixed(3); }, function () { return 'gray'; });
        dbUnits(b, DB_FIX.alive[0], nAlive(DB_FIX.alive[0]) + ' / 4 が発火');
        dbChk(b, 0, true); dbChk(b, 2, true);
      }, wait: 3000 },
      { line: [5, 22], say: '最後のチェック：この 8 行に過学習できるでしょうか？ ' + DB_N + ' ステップで損失は ' + DB_FIX.L[0].toFixed(3) + ' から <b>' +
        DB_FIX.L[DB_N].toFixed(3) + '</b> まで下がり、 ' + DB_RIGHT + ' 行すべてが正解になります。パイプラインは正常です。では全データで学習しましょう。', run: function (a) {
        var b = api(a);
        b.show('db-kg'); b.draw('db-cg');
        b.later(900, function () {
          dbP(b, DB_FIX.P, function (v) { return v.toFixed(3); }, function (v, i) { return (v > 0.5 ? 1 : 0) === DB_Y[i] ? 'green' : 'red'; });
          dbChk(b, 3, true);
        });
      }, wait: 3400 },
      { say: '損失が下がらない原因は、たいていモデルが小さすぎることではなく、データや設定のバグです。', run: function (a) {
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
    { name: 'ロジスティック回帰', short: 'logreg', tone: 'blue', auc: [0.861, 0.858, 0.866, 0.855, 0.864], fit: 0.4, runs: 10, p95: 0.2, hw: 'CPU', prep: 'scale' },
    { name: 'ブースティング木', short: '木', tone: 'green', auc: [0.914, 0.909, 0.917, 0.906, 0.912], fit: 3.1, runs: 30, p95: 1.4, hw: 'CPU', prep: 'none' },
    { name: 'MLP 2 × 128', short: 'MLP', tone: 'purple', auc: [0.903, 0.889, 0.911, 0.893, 0.902], fit: 27, runs: 40, p95: 0.9, hw: 'GPU', prep: 'スケーリング + 埋め込み' }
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
    level: 'pro', id: 'nn-tabular-choice', title: '表データ：ネットワークかブースティング木か？', pillar: 'モデル選択', file: 'bakeoff.py',
    tag: 'ニューラルネットワークが常に最適な道具とは限りません。素の表データでは<b>公平な比較テスト</b>を行い、コストも含めた数字で決めましょう。',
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
      I('tb-ct', 40, 32, '5 つのホールドアウト・フォールドでの AUC', { cls: 'label' }) +
      [0.85, 0.87, 0.89, 0.91, 0.93].map(function (v, k) {
        return I('tb-ty' + k, 0, f1(tbY(v) - 8), v.toFixed(2), { w: 34, cls: PX + 'tick ' + PX + 'r' });
      }).join('') +
      TB.map(tbCol).join('') +
      I('tb-gap', 40, 340, '<b' + iid('tb-gv') + '>差 ' + TB_GAP.toFixed(3) + ' &gt; MLP の std ' + TB[2].sd.toFixed(3) + '</b>' +
        '<span>木の勝ち ' + TB_WINS + ' / 5 フォールド</span>', { w: 360, cls: PX + 'note green hidden' }) +
      I('tb-ctx', 420, 34, '<div class="hd">Fernhill Insurance · 保険金請求の不正</div>' +
        '<div class="field"><i>行数</i><b>48,000</b></div>' +
        '<div class="field"><i>列</i><b>数値 24 + カテゴリ 7</b></div>' +
        '<div class="field"><i>不正率</i><b>3.1%</b></div>' +
        '<div class="field"><i>指標</i><b>AUC · 同じ 5 フォールド</b></div>', { w: 366, cls: 'card blue hidden' }) +
      I('tb-cost', 420, 228, '<div class="hd">そこに至るまでのコスト</div>' +
        '<div class="' + PX + 'cr ' + PX + 'chd"><b>モデル</b><span>チューニング</span><span>p95</span><span>前処理</span></div>' +
        TB.map(tbCostRow).join(''), { w: 366, cls: 'card amber hidden' }) +
      I('tb-dec', 420, 34, '<div class="hd">決定</div>' +
        '<div class="' + PX + 'verdict green">採用： ' + TB[TB_SHIP].name + '</div>' +
        '<div class="field"><i>AUC</i><b>' + TB[TB_SHIP].mean.toFixed(3) + ' · 最良</b></div>' +
        '<div class="field"><i>チューニング</i><b>' + f1(TB[1].hours) + ' h CPU 対 ' + TB[2].hours + ' h GPU</b></div>' +
        '<p class="' + PX + 'p">データにテキストや画像が加わったり、行数が数百万に達したりしたら、ネットワークを再検討しましょう。</p>', { w: 366, cls: 'card green hidden' }) +
      moral('tb-mo', '素の表データでは、ブースティング木がネットワークの越えるべき基準になる'),
    steps: [
      { line: [1], say: 'Fernhill Insurance は不正な保険金請求を検知したいと考えています。データは 48,000 行、31 列です。チームの疑問は「ニューラルネットワークを使うべきか？」です。', run: function (a) {
        api(a).show('tb-ctx');
      }, wait: 2800 },
      { line: [2, 10, 11, 12, 13], say: '<b>公平な比較テスト</b>を行います。どのモデルも同じ 5 つのフォールドで学習し、学習に使わなかったフォールドの AUC で評価します。各点が 1 つのフォールドです。', run: function (a) {
        var b = api(a);
        b.add('tb-ctx', 'glow');
        TB.forEach(function (m, j) { b.show('tb-n' + j); });
      }, wait: 2800 },
      { line: [5, 15, 16, 17], say: '単純なベースラインのロジスティック回帰：平均 AUC <b>' + TB[0].mean.toFixed(3) + '</b>.', run: function (a) {
        var b = api(a);
        b.rm('tb-ctx', 'glow'); tbShow(b, 0);
      }, wait: 2600 },
      { line: [6, 17], say: '勾配ブースティング木：<b>' + TB[1].mean.toFixed(3) + '</b>。木は「契約から 30 日未満」のようなしきい値で分割するので、表の列に向いています。', run: function (a) {
        tbShow(api(a), 1);
      }, wait: 3000 },
      { line: [7, 17], say: 'MLP には、スケーリングした入力、7 つのカテゴリ列の埋め込み、そして ' + TB[2].runs + ' 回のチューニング実行が必要です。到達するのは <b>' + TB[2].mean.toFixed(3) + '</b> で、ばらつきも大きくなります。', run: function (a) {
        tbShow(api(a), 2);
      }, wait: 3200 },
      { line: [18, 19, 20], say: 'この差は本物でしょうか？木は ' + TB_GAP.toFixed(3) + 'の差でリードしています。これは MLP のフォールド間の std である ' + TB[2].sd.toFixed(3) + 'を上回り、さらに <b>全 ' + TB_WINS + ' フォールド</b>で勝っています。', run: function (a) {
        var b = api(a);
        b.show('tb-gap');
        b.add('tb-m1', 'glow');
      }, wait: 3200 },
      { line: [10, 11, 12], say: '次はコストです。チューニング 1 回につき 5 回の学習を行います。MLP は <b>' + TB[2].hours + ' GPU 時間</b>、木は ' + f1(TB[1].hours) + ' CPU 時間でした。', run: function (a) {
        var b = api(a);
        b.rm('tb-m1', 'glow');
        b.show('tb-cost'); b.add('tb-cr2', 'glow');
      }, wait: 3200 },
      { line: [21, 22], say: '結論：ブースティング木を採用します。AUC が高く、チューニングが安く、スケーリングも不要です。ネットワークの案は、データの形が変わるときのために取っておきます。', run: function (a) {
        var b = api(a);
        b.rm('tb-cr2', 'glow');
        b.hide('tb-ctx'); b.show('tb-dec'); b.flash('tb-dec', 'pulse');
      }, wait: 3400 },
      { say: '流行りではなく、公平なテストと総コストで選びましょう。', run: function (a) {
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
    { key: 'A', name: 'ゼロから', val: 64, train: 100, tone: 'red', trainable: SD_BASE + SD_HEAD },
    { key: 'B', name: '+ データ拡張', val: 74, train: 91, tone: 'amber', trainable: SD_BASE + SD_HEAD },
    { key: 'C', name: '凍結 + 新しいヘッド', val: 89, train: 94, tone: 'blue', trainable: SD_HEAD },
    { key: 'D', name: 'ブロック 4 を微調整', val: 93, train: 97, tone: 'green', trainable: SD_HEAD + SD_BLK[3] }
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
    ['反転', 'transform:scaleX(-1)'], ['15° 回転', 'transform:rotate(15deg)'],
    ['90% クロップ', 'transform:scale(1.25) translate(6%,6%)'], ['明るさ', 'filter:brightness(1.35)']
  ];
  var SD_BX = [24, 104, 184, 264], SD_HX = 354;
  var sdBlock = function (p, k) {
    return I('sd-k' + k, SD_BX[k], 196, '<b>ブロック ' + (k + 1) + '</b><small>' + sdShort(p) + '</small><i class="' + PX + 'lock">🔒</i>',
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
    level: 'pro', id: 'nn-small-data', title: '少ないデータ：データ拡張と転移学習', pillar: '少ないデータ', file: 'tiles.py',
    tag: 'ラベル付きの写真が 300 枚しかない？ 1,100 万個の重みをゼロから学習させてはいけません。写真を<b>データ拡張</b>し、<b>事前学習済みのネットワークから始め</b>ましょう。',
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
      I('sd-phl', 24, 156, 'ラベル：ひび', { w: 104, cls: PX + 'tick hidden' }) +
      SD_AUG.map(function (g, k) {
        return tile('sd-a' + k, 150 + k * 74, 62, 66, g[1], 'hidden') + I('sd-al' + k, 144 + k * 74, 134, g[0], { w: 78, cls: PX + 'tick hidden' });
      }).join('') +
      SD_BLK.map(sdBlock).join('') +
      I('sd-hd', SD_HX, 196, '<b>ヘッド</b><small>' + big(SD_HEAD) + '</small>', { w: 70, h: 54, cls: PX + 'blk green hidden' }) +
      I('sd-bl', 24, 258, 'バックボーン · ' + mil(SD_BASE) + ' 個の重み', { w: 316, cls: PX + 'tick hidden' }) +
      I('sd-pc', 24, 290, '<div class="field"><i>学習可能な重み</i><b' + iid('sd-pt') + '>–</b></div>' +
        '<div class="field"><i>写真 1 枚あたりの重み</i><b' + iid('sd-pp') + '>–</b></div>', { w: 400, cls: 'card red hidden' }) +
      I('sd-res', 460, 34, '<div class="hd">ホールドアウト精度 · 目標 ' + SD_GOAL + '%</div>' +
        SD_OPT.map(function (o, k) {
          return '<div class="' + PX + 'rr ' + o.tone + ' hidden"' + iid('sd-r' + k) + '><span class="' + PX + 'rl"><b>' + o.key + '</b> ' + o.name + '</span>' +
            '<span class="' + PX + 'rbar"><i' + iid('sd-rb' + k) + '></i><u style="left:' + SD_GOAL + '%"></u></span><b' + iid('sd-rv' + k) + '>–</b></div>';
        }).join(''), { w: 326, cls: 'card blue hidden' }) +
      I('sd-ctx', 460, 240, '<div class="hd">Tidewater Ceramics · ひび検査</div>' +
        '<div class="field"><i>ラベル付き写真</i><b>' + SD_TRAIN + ' + ' + SD_VAL + ' 枚（ホールドアウト）</b></div>' +
        '<div class="field"><i>クラス</i><b>ひび / 正常</b></div>' +
        '<div class="field"><i>目標</i><b>≥ ' + SD_GOAL + '%（ホールドアウト）</b></div>', { w: 326, cls: 'card gray hidden' }) +
      I('sd-dec', 460, 240, '<div class="hd">決定</div>' +
        '<div class="' + PX + 'verdict green">採用：選択肢 ' + SD_OPT[SD_PICK].key + ': ' + SD_OPT[SD_PICK].val + '%</div>' +
        '<div class="field"><i>ゼロからの学習との差</i><b>+' + (SD_OPT[SD_PICK].val - SD_OPT[0].val) + ' ポイント</b></div>' +
        '<div class="field"><i>追加データ</i><b>次は 200 枚にラベル付け</b></div>', { w: 326, cls: 'card green hidden' }) +
      moral('sd-mo', 'データが少ない？ 知識を借りよう：データ拡張し、事前学習済みから始め、穏やかにファインチューニングする'),
    steps: [
      { line: [0], say: 'Tidewater Ceramics は、ひびの入ったタイルを見つけたいと考えています。ラベル付きの写真は <b>' + SD_TRAIN + '</b> 枚しかなく、ほかに ' + SD_VAL + ' 枚を検証用に取り分けています。', run: function (a) {
        api(a).show('sd-ph sd-phl sd-ctx');
      }, wait: 2800 },
      { line: [4, 5, 6, 15], say: '選択肢 A は、すべてをランダムな重みから学習します。<b>' + mil(SD_OPT[0].trainable) + '</b> 個の重みに対して写真は ' + SD_TRAIN + ' 枚、写真 1 枚あたり約 ' +
        big(SD_OPT[0].per) + ' 個です。', run: function (a) {
        var b = api(a);
        b.show(SD_LOCKS + ' sd-hd sd-bl sd-pc'); b.draw(keys('sd-w', 4));
        b.tone(SD_LOCKS, 'purple'); b.rm(SD_LOCKS, PX + 'locked');
        sdTrain(b, 0);
      }, wait: 3000 },
      { line: [15], say: '学習用の写真では <b>' + SD_OPT[0].train + '%</b> ですが、新しい写真ではわずか <b>' + SD_OPT[0].val + '%</b> です。300 枚の写真を丸暗記してしまいました。', run: function (a) {
        var b = api(a);
        b.show('sd-res'); sdBar(b, 0);
      }, wait: 3000 },
      { line: [1, 2, 16], say: '<b>データ拡張</b>：各エポックで、ランダムに反転・回転・クロップ・明るさ変更をしたコピーを見せます。 ' + SD_TRAIN + ' 枚 × ' + SD_EPOCHS +
        ' エポック = ' + big(SD_VIEWS) + ' 通りの異なる見え方になります。検証精度は <b>' + SD_OPT[1].val + '%</b>.', run: function (a) {
        var b = api(a);
        range(4).forEach(function (k) { b.later(k * 220, function () { b.show('sd-a' + k + ' sd-al' + k); }); });
        b.later(900, function () { sdBar(b, 1); sdTrain(b, 1); });
      }, wait: 3400 },
      { line: [5, 7, 8, 17], say: '<b>転移学習</b>：何百万枚もの一般的な写真ですでに学習済みのバックボーンから始め、それを<b>凍結</b>します。学習するのは新しいヘッドだけで、 ' +
        SD_FEAT + ' × ' + SD_CLS + ' + ' + SD_CLS + ' = ' + big(SD_HEAD) + ' 個の重みです。', run: function (a) {
        var b = api(a);
        b.tone(SD_LOCKS, 'gray'); b.add(SD_LOCKS, PX + 'locked');
        b.flash('sd-hd', 'pulse');
        sdTrain(b, 2);
      }, wait: 3400 },
      { line: [17], say: '写真 1 枚あたりの学習可能な重みは約 ' + SD_OPT[2].per.toFixed(1) + ' 個なので、ヘッドは丸暗記できません。検証精度：<b>' + SD_OPT[2].val + '%</b>.', run: function (a) {
        sdBar(api(a), 2);
      }, wait: 2800 },
      { line: [9, 10, 18], say: '次に、最後のブロックだけを 10 分の 1 の学習率で<b>ファインチューニング</b>し、事前学習済みの特徴量を穏やかに調整します。検証精度：<b>' +
        SD_OPT[3].val + '%</b>.', run: function (a) {
        var b = api(a);
        b.tone('sd-k3', 'amber'); b.rm('sd-k3', PX + 'locked'); b.flash('sd-k3', 'pulse');
        sdTrain(b, 3);
        b.later(700, function () { sdBar(b, 3); });
      }, wait: 3200 },
      { line: [18], say: '選択肢 ' + SD_OPT[SD_PICK].key + ' だけが目標の ' + SD_GOAL + '% を上回ります。同じ 300 枚の写真で、ゼロからの学習より <b>+' + (SD_OPT[SD_PICK].val - SD_OPT[0].val) +
        ' ポイント</b>の改善です。', run: function (a) {
        var b = api(a);
        b.hide('sd-ctx'); b.show('sd-dec'); b.add('sd-r' + SD_PICK, PX + 'win');
      }, wait: 3200 },
      { say: '検証用の写真は学習にもチューニングにも一度も使っていないので、93% は正直な推定値です。', run: function (a) {
        api(a).show('sd-mo');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Shipping a small, fast model ======================= */
  var DP_REQ = { mb: 2, ms: 20, acc: 92.5 };
  var DP_M = [
    { name: '教師', bar: '教師 · fp32', params: 24.6e6, bytes: 4, ms: 85, acc: 95.2 },
    { name: '生徒', bar: '生徒 · fp32', params: 1.18e6, bytes: 4, ms: 9, acc: 90.1 },
    { name: '蒸留', bar: '蒸留 · fp32', params: 1.18e6, bytes: 4, ms: 9, acc: 93.4 },
    { name: '蒸留 int8', bar: '蒸留 · int8', params: 1.18e6, bytes: 1, ms: 4, acc: 93.1 }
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
  var DP_GN = ['正解ラベル', '教師、T = 1', '教師、T = ' + DP_T];
  /* three rows of the int8 card: float32 weights (qf), int8 values (qi), multiplied back (qb) */
  var DP_QROWS = [['f', 'float32', DP_W.map(function (w) { return num(w, 3); })], ['i', 'int8', null], ['b', '復元', null]];
  var dpQ = function (r) {
    return '<div class="' + PX + 'qrow"><i>' + r[1] + '</i>' + range(DP_W.length).map(function (k) {
      return '<b' + iid('dp-q' + r[0] + k) + '>' + (r[2] ? r[2][k] : '–') + '</b>';
    }).join('') + '</div>';
  };

  S.push({
    level: 'pro', id: 'nn-deploy-small', title: '小さく速いモデルを出荷する', pillar: 'Deployment', file: 'shrink.py',
    tag: '最良のモデルはスマートフォンには大きすぎます。小さな生徒モデルに<b>蒸留</b>し、その生徒を 8 ビットに<b>量子化</b>して、すべての上限を確認します。',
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
      I('dp-bt', 24, 34, 'モデルのファイルサイズ（バイト = 重みの数 × 重み 1 個あたりのバイト数）', { cls: 'label' }) +
      I('dp-bl', DP_X0 + DP_PX * DP_REQ.mb + 6, 180, '上限 ' + DP_REQ.mb + ' MB', { cls: PX + 'flab red' }) +
      DP_BARS.map(dpBar).join('') +
      DP_GN.map(dpGroup).join('') +
      I('dp-lg', 40, 356, DP_CLS.map(function (c, k) {
        return '<span class="' + PX + 'key ' + ['amber', 'blue', 'purple'][k] + '">' + c + '</span>';
      }).join(''), { w: 400, cls: PX + 'lg hidden' }) +
      I('dp-gt', 40, 378, 'fuel のレシート 1 枚：ソフトラベルは fuel が grocery に少し似ていることを示す', { w: 400, cls: PX + 'tick hidden' }) +
      I('dp-qz', 24, 210, '<div class="hd">int8: scale = max|w| / 127 = ' + DP_SCALE.toFixed(2) + '</div>' +
        DP_QROWS.map(dpQ).join('') +
        '<div class="field"><i>最大誤差</i><b' + iid('dp-qe') + '>–</b></div>', { w: 420, cls: 'card purple hidden' }) +
      I('dp-req', 460, 34, '<div class="hd">Kittiwake Receipts · スマートフォン上</div>' +
        '<div class="' + PX + 'cr ' + PX + 'chd"><b>モデル</b><span>MB</span><span>ms</span><span>精度 %</span></div>' +
        '<div class="' + PX + 'cr ' + PX + 'lim"><b>上限</b><span>&lt; ' + DP_REQ.mb + '</span><span>&lt; ' + DP_REQ.ms + '</span><span>≥ ' + DP_REQ.acc + '</span></div>' +
        DP_M.map(dpRow).join(''), { w: 326, cls: 'card blue hidden' }) +
      I('dp-dec', 460, 258, '<div class="hd">決定</div>' +
        '<div class="' + PX + 'verdict green">採用： ' + DP_M[DP_PICK].name + '</div>' +
        '<div class="field"><i>教師と比べて</i><b>' + Math.round(DP_SMALL) + '× 小型 · ' + Math.round(DP_FAST) + '× 高速</b></div>' +
        '<div class="field"><i>精度の低下</i><b>−' + (DP_M[0].acc - DP_M[DP_PICK].acc).toFixed(1) + ' ポイント</b></div>', { w: 326, cls: 'card green hidden' }) +
      moral('dp-mo', 'サイズは蒸留で、速度は量子化で。その後、すべての上限を実機で再確認する'),
    steps: [
      { line: [0, 2], say: 'Kittiwake のレシート分類器はスマートフォン上で動く必要があります：<b>' + DP_REQ.mb + ' MB</b> 未満、<b>' + DP_REQ.ms + ' ms</b> 未満、精度 <b>' + DP_REQ.acc +
        '%</b> 以上です。大きなモデルの精度は ' + DP_M[0].acc + '% ですが、所要時間は ' + DP_M[0].ms + ' ms。', run: function (a) {
        var b = api(a);
        b.show('dp-req dp-r0 dp-b0'); b.css('dp-bf0', 'width', '100%');
      }, wait: 3000 },
      { line: [0, 19], say: 'ファイルサイズ = 重みの数 × 重み 1 個あたりのバイト数： ' + dpMil(DP_M[0].params) + ' × 4 バイト = <b>' + DP_M[0].mb.toFixed(1) + ' MB</b>。上限を大きく超えています。', run: function (a) {
        api(a).flash('dp-b0 dp-c0-0', 'shake');
      }, wait: 2800 },
      { line: [1], say: '重みが ' + dpMil(DP_M[1].params) + ' 個の小さな生徒ネットワークは ' + DP_M[1].mb.toFixed(2) + ' MB で高速です（' + DP_M[1].ms +
        ' ms）。しかしラベルだけで学習すると、精度はわずか <b>' + DP_M[1].acc + '%</b>.', run: function (a) {
        var b = api(a);
        b.show('dp-r1 dp-b1'); b.css('dp-bf1', 'width', dpPct(DP_M[1].mb));
      }, wait: 3000 },
      { line: [4, 5, 6, 9], say: '<b>蒸留</b>：教師の確率を T = ' + DP_T + 'で和らげ、それを学習します。正解ラベルは「fuel」だけですが、ソフトラベルは grocery のほうが dining より近いことも示します (grocery：' +
        DP_P4[0].toFixed(2) + '、dining：' + DP_P4[2].toFixed(2) + ').', run: function (a) {
        var b = api(a);
        range(3).forEach(function (j) { b.later(j * 300, function () { b.show('dp-g' + j); }); });
        b.later(900, function () { b.show('dp-gt dp-lg'); });
      }, wait: 3600 },
      { line: [8, 9, 10, 11, 12], say: '損失は「教師に合わせる」70% と「ラベルに合わせる」30% を混ぜたものです。同じ生徒が今度は <b>' + DP_M[2].acc +
        '%</b> に達しますが、サイズはまだ ' + DP_M[2].mb.toFixed(2) + ' MB です。', run: function (a) {
        var b = api(a);
        b.show('dp-r2'); b.flash('dp-c2-2', 'changed'); b.flash('dp-c2-0', 'shake');
      }, wait: 3200 },
      { line: [14, 15, 16], say: '8 ビット整数に<b>量子化</b>します。各重みをスケール ' + DP_SCALE.toFixed(2) + ' で割って丸めます。各重みは 4 バイトではなく 1 バイトになります。', run: function (a) {
        var b = api(a);
        b.hide(keys('dp-g', 3) + ' dp-gt dp-lg'); b.show('dp-qz');
        DP_Q.forEach(function (v, k) { b.later(k * 120, function () { b.set('dp-qi' + k, num(v)); }); });
      }, wait: 3200 },
      { line: [17], say: '掛け戻して確認します。最大誤差は <b>' + DP_ERR.toFixed(3) + '</b> で、スケール幅の半分を超えることはありません (' + (DP_SCALE / 2).toFixed(3) + ').', run: function (a) {
        var b = api(a);
        DP_DQ.forEach(function (v, k) { b.text('dp-qb' + k, num(v, 2)); });
        b.flash(keys('dp-qb', DP_W.length), 'changed');
        b.set('dp-qe', DP_ERR.toFixed(3) + ' ≤ ' + (DP_SCALE / 2).toFixed(3));
      }, wait: 3000 },
      { line: [19, 20, 21], say: 'int8 の生徒：<b>' + DP_M[3].mb.toFixed(2) + ' MB</b>、 ' + DP_M[3].ms + ' ms、 ' + DP_M[3].acc + '%。3 つの上限をすべて満たし、量子化による低下はわずか ' +
        (DP_M[2].acc - DP_M[3].acc).toFixed(1) + ' ポイントです。', run: function (a) {
        var b = api(a);
        b.show('dp-r3 dp-b3'); b.css('dp-bf3', 'width', dpPct(DP_M[3].mb));
        b.add('dp-r3', 'glow');
      }, wait: 3200 },
      { line: [20, 21], say: '蒸留した int8 モデルを採用します。教師より ' + Math.round(DP_SMALL) + '× 小さく、 ' + Math.round(DP_FAST) + '× 高速で、精度の低下は ' +
        (DP_M[0].acc - DP_M[3].acc).toFixed(1) + ' ポイントです。その後、実際のスマートフォンでもう一度測定しましょう。', run: function (a) {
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
        ['最初の損失のチェック', '均衡した C クラスなら、学習前のネットワークの損失は ln C 付近になるはず（2 クラスなら 0.693）。大きく上回るなら、出力の飽和かバグ'],
        ['小さなバッチで過学習させる', '正しいパイプラインなら、8〜32 個の例で損失をほぼ 0 まで下げられる。できなければ、何かを調整する前にバグを探す'],
        ['入力のスケール', '数値列はすべて (x − 平均) / std で標準化する。統計量は学習データだけから求める'],
        ['死んだ ReLU', 'すべての例で入力が負になるユニットは 0 を出力し、勾配も 0 になるため、二度と回復しない']
      ],
      pitfalls: [
        '検証データやテストデータを含む全データで平均と std を計算すること：情報が学習に漏れます。',
        'スケーラーの保存を忘れ、スケーリング済みのデータで学習したモデルに、推論コードが生の値を渡してしまうこと。',
        'スケーリングのバグを隠すために学習率を下げること：損失は動きますが、モデルの学習は遅く、質も悪くなります。'
      ],
      uses: [
        '新しい学習ジョブの前に毎回実行する短いチェックリスト：データの統計、最初の損失、1 バッチでの過学習、それから本番の学習。',
        '層ごとにアクティブなユニットの割合と勾配ノルムを記録し、死んだ層や爆発する層を早期に発見する。',
        '対照実験としてラベルをシャッフルする：それでもモデルが「学習」するなら、評価に情報漏れがある。'
      ],
      interview: [
        { q: '学習損失が最初のエポックから横ばいです。まず何を確認しますか？', a: '最初の損失を ln C と比べ、入力の統計を見て、ラベルが入力と正しく対応しているか確認し、死んだユニットや NaN を探し、小さなバッチで過学習できるか試します。学習率やモデルサイズを調整するのはその後です。' },
        { q: 'ニューラルネットワークにとって、入力のスケールはなぜそれほど重要なのですか？', a: '第 1 層の重みの勾配は、その入力に比例します。数千単位の列は巨大な更新を受けて支配的になります。標準化すればすべての列が同程度のスケールになり、1 つの学習率ですべてに対応できます。' },
        { q: 'モデルが 10 個の例に過学習できないとしたら、何を意味しますか？', a: 'パイプラインのどこかが壊れています。損失やラベルのバグ、凍結されたパラメータや死んだパラメータ、大きく外れた学習率、あるいはタスクに対して小さすぎるモデルです。全データで学習する前にそれを直しましょう。' }
      ]
    },
    'nn-tabular-choice': {
      facts: [
        ['ブースティング木', '多数の小さな木が、それぞれ前の木の誤りを修正する。表データでは既定値のままでも強く、スケーリング不要'],
        ['公平な比較', '同じフォールド、同じ指標、各モデルに同じだけのチューニング労力、そして単純なベースライン'],
        ['差は本物か？', '差をフォールド間のばらつきと比べ、各モデルが何フォールドで勝つかを数える'],
        ['総コスト', 'チューニング時間、ハードウェア、推論レイテンシ、データ準備、そしてモデルの説明しやすさ']
      ],
      pitfalls: [
        'お気に入りのモデルは何日もチューニングし、ベースラインは数分だけ：これでは比較に意味がありません。',
        '1 つの検証分割だけで選ぶこと：0.01 の差はノイズかもしれません。',
        '推論を無視すること：GPU や複雑な前処理が必要なモデルは、稼働する毎日コストがかさみます。'
      ],
      uses: [
        '数値やカテゴリの行からなる、不正検知、信用リスク、解約、価格設定のモデル。',
        'ネットワークが勝つのは、表データにテキスト、画像、系列が加わるときや、ID の埋め込みを学習する必要があるときです。',
        '組み合わせのアプローチ：表には木モデルを使い、自由記述テキストを読むネットワークの特徴量を加える。'
      ],
      interview: [
        { q: '表形式データで、ブースティング木がニューラルネットワークにしばしば勝つのはなぜですか？', a: '表の列はそれぞれ意味もスケールも異なり、シグナルは鋭いしきい値や交互作用にあることが多いからです。木はしきい値で直接分割し、前処理がほとんど不要で、チューニングも簡単です。ネットワークが同等になるには、スケーリング、エンコーディング、より多くのチューニングが必要です。' },
        { q: 'あるモデルが別のモデルより本当に優れているかどうかを、どう判断しますか？', a: '同じ交差検証のフォールドを使い、平均の差をフォールド間のばらつきと比べ、フォールドごとの勝敗や対応のある検定を確認し、レイテンシや保守などのコストも含めます。' },
        { q: 'それでも表データにニューラルネットワークを選ぶのはどんなときですか？', a: '表がテキスト、画像、系列と結合されているとき、行数が多く、埋め込みが役立つ高カーディナリティの ID があるとき、または 1 つのモデルで複数のタスク間で学習した特徴量を共有する必要があるときです。' }
      ]
    },
    'nn-small-data': {
      facts: [
        ['転移学習', '大規模な汎用データセットで学習したネットワークを再利用する。その前半の層は、すでにエッジ、テクスチャ、形を検出できる'],
        ['凍結してからファインチューニング', 'まず新しいヘッドだけを学習し、次に最後のブロックの凍結を解除して、約 10 分の 1 の学習率で学習する'],
        ['データ拡張', 'ラベルが正しいままのランダムな反転、回転、クロップ、色の変更。エポックごとに新しいバージョンを作る'],
        ['例 1 つあたりの重み', '数百の例に対して数百万の学習可能な重みがあると、丸暗記を招く']
      ],
      pitfalls: [
        'ラベルを変えてしまうデータ拡張：数字の 6 を反転したり、X 線画像を回転させて左右が入れ替わったりすること。',
        '検証用の写真を使って、良く見えるまで多くの選択肢から選び続けること：スコアが楽観的になります。',
        '大きな学習率でネットワーク全体をファインチューニングし、事前学習済みの特徴量を消してしまうこと。'
      ],
      uses: [
        '工場の検査、医用画像、植物の病気：ラベルは少ないが、借りられる視覚的な知識は豊富。',
        '事前学習済みの言語モデルを使い、数百件のラベル付き例でテキストを分類する。',
        '事前学習済みの音声モデルを、小さな録音セットでファインチューニングして音響イベントを検出する。'
      ],
      interview: [
        { q: 'ラベル付きの画像が 300 枚あります。分類器をどう学習させますか？', a: '事前学習済みのバックボーンから始め、それを凍結して小さなヘッドを学習し、ラベルが変わらないデータ拡張を使い、その後、最後のブロックを低い学習率でファインチューニングします。ホールドアウトセットには手を付けず、モデルが自信を持てないところに追加のラベル付けを検討します。' },
        { q: '最初にバックボーンを凍結するのはなぜですか？', a: '新しいヘッドはランダムな状態から始まるため、初期の勾配は大きくノイズが多いからです。バックボーンが学習可能だと、その勾配が有用な特徴量を壊してしまいます。ヘッドがある程度まともになったら、穏やかに凍結を解除します。' },
        { q: '良いデータ拡張とは何ですか？', a: 'モデルが実際に目にしうる画像を作り、ラベルが正しいままのものです。たとえば小さな回転、クロップ、照明の変化、そして向きが関係ない場合の反転です。' }
      ]
    },
    'nn-deploy-small': {
      facts: [
        ['モデルサイズ', '重みの数 × 重み 1 個あたりのバイト数：float32 = 4 バイト、float16 = 2、int8 = 1'],
        ['蒸留', '小さな生徒が、教師の和らげた確率（温度 T）と正解ラベルから学習する'],
        ['int8 量子化', 'q = round(w / scale)、scale = max|w| / 127。重み 1 個あたりの誤差は最大で scale / 2'],
        ['レイテンシ予算', 'ノート PC での平均ではなく、対象デバイスでの p95 を測る']
      ],
      pitfalls: [
        '量子化の前だけ精度を確認すること：量子化の後も、実データと実機で必ず測り直しましょう。',
        '少数の巨大な重みを含む層全体に 1 つのスケールを使うこと：小さな重みがすべて 0 に丸められてしまいます。チャネルごとのスケールが有効です。',
        '平均レイテンシを報告すること：ユーザーが感じるのは遅い裾の部分なので、予算は p95 か p99 で設定しましょう。'
      ],
      uses: [
        'スマートフォンのアプリ、カメラ、車などのオンデバイスモデル。サイズ、バッテリー、プライバシーが重要な場面。',
        'より安価なサーバー：int8 モデルは CPU コアあたりでより多くのリクエストを処理できる。',
        '蒸留モデルを高速な一次判定に使い、難しいケースだけを大きなモデルに送る。'
      ],
      interview: [
        { q: '蒸留で 1 より大きい温度を使うのはなぜですか？', a: 'ロジットを T で割ると確率が平らになり、小さなクラスが見えるようになるからです。そこには、どの誤りのクラスが似ているかという教師の知識が含まれていますが、通常の one-hot ラベルではそれが隠れてしまいます。' },
        { q: 'int8 量子化は、どのようにモデルを小さく速くしますか？', a: '各重みが 4 バイトではなく 1 バイトで保存されるため、ファイルは約 4 分の 1 になり、メモリ上の移動も速くなります。また、ほとんどの CPU やモバイルチップでは整数演算のほうが安価です。代償は、重みごとの小さな丸め誤差です。' },
        { q: '複数の圧縮モデルからどう選びますか？', a: '厳格な上限（サイズ、デバイス上の p95 レイテンシ、最低精度）を書き出し、すべての候補をそのすべてに照らして測定し、すべての上限を余裕を持って満たす中で最も安価なものを選びます。' }
      ]
    }
  });
})();
