/* Data Science track — ADVANCED lessons: hyperparameter tuning, imbalanced data, SHAP.
 * Appended by the engine after the core lessons. Stage is 800 x 450 px.
 * Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from fixed data below (a fixed score surface, pre-chosen
 * trial points, a seeded point cloud), so a fast-forward (a.instant) lands on exactly the same
 * picture as live playback. All classes are prefixed `xds-` (see advanced.css). */
(function () {
  'use strict';
  var I = LL.item;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  var f2 = function (v) { return v.toFixed(2); };
  var neg = function (s) { return String(s).replace('-', '−'); };
  /* a child element positioned inside a container item (own coordinate system) */
  var ch = function (id, x, y, html, cls, st) {
    return '<div ' + (id ? 'id="' + id + '" ' : '') + 'class="item ' + (cls || '') + '" style="left:' + x + 'px;top:' + y + 'px;' + (st || '') + '">' + (html || '') + '</div>';
  };
  var lsvg = function (w, h, inner) {
    return '<svg class="xds-svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + inner + '</svg>';
  };
  var poly = function (pts) { return pts.map(function (p, k) { return (k ? 'L ' : 'M ') + f1(p[0]) + ' ' + f1(p[1]); }).join(' '); };
  var ids = function (list, p, s) { return list.map(function (k) { return p + k + (s || ''); }).join(' '); };

  var S = [];

  /* ======================= 1. Hyperparameter Tuning ======================= */
  /* Search space: max_depth 1..10 (rows) x learning_rate 0.001..1 on a log scale (10 columns).
   * Column coordinate u in [0, 9]: learning_rate = 10^(-3 + u/3), so u = 0, 3, 6, 9 -> 0.001, 0.01, 0.1, 1.
   * A fixed, smooth "true" CV-score surface with its peak at depth 4, u = 7.2 (lr ~ 0.25). */
  var score = function (d, u) {
    return 0.60 + 0.32 * Math.exp(-((d - 4) * (d - 4) / 5 + (u - 7.2) * (u - 7.2) / 4));
  };
  var r2 = function (v) { return Math.round(v * 100) / 100; };
  var lrOf = function (u) { return Math.pow(10, -3 + u / 3); };
  var CELL = 22, MX = [50, 305, 560], MY = 80;
  var cellX = function (u) { return Math.round(u) * CELL; };
  var rowY = function (d) { return (10 - d) * CELL; };
  /* trial points [depth, u] in evaluation order */
  var GRID = [];
  [0, 3, 6, 9].forEach(function (u) { [2, 5, 8].forEach(function (d) { GRID.push([d, u]); }); }); /* ParameterGrid order: lr outer, depth inner */
  var RAND = [[7, 1.3], [2, 5.4], [9, 8.1], [4, 6.6], [6, 2.7], [1, 8.8], [5, 4.2], [3, 0.4], [8, 5.9], [10, 3.5], [3, 7.7], [6, 9.3]];
  var BAYES = [[8, 2.0], [2, 6.0], [6, 8.5], [3, 7.0], [4, 7.9], [5, 6.6], [4, 7.3], [4, 6.9], [7, 4.0], [3, 7.6], [5, 7.4], [4, 7.1]];
  var RUNS = [GRID, RAND, BAYES].map(function (P) {
    var best = 0, at = 0;
    P.forEach(function (p, t) { var s = r2(score(p[0], p[1])); if (s > best) { best = s; at = t; } });
    return { P: P, best: best, at: at };
  });
  var bestP = function (j) { return RUNS[j].P[RUNS[j].at]; };
  var TITLES = ['グリッドサーチ', 'ランダムサーチ', 'ベイズ最適化（TPE）'];
  var heat = function (s) { return Math.max(12, Math.min(92, Math.round(14 + (s - 0.60) / 0.32 * 78))) + '%'; };
  var hmap = function (j) {
    var P = RUNS[j].P, b = bestP(j), html = '';
    for (var d = 1; d <= 10; d++) {
      for (var c = 0; c < 10; c++) {
        html += ch('m' + j + '-' + d + '-' + c, c * CELL, rowY(d), '', 'xds-cell', 'width:' + CELL + 'px;height:' + CELL + 'px;--k:' + heat(score(d, c)) + ';');
      }
    }
    if (j === 0) {
      html += lsvg(220, 220, [2, 5, 8].map(function (d) { var y = rowY(d) + CELL / 2; return '<path d="M 0 ' + y + ' L 220 ' + y + '"/>'; }).join('') +
        [0, 3, 6, 9].map(function (u) { var x = (u + 0.5) * CELL; return '<path d="M ' + x + ' 0 L ' + x + ' 220"/>'; }).join('')).replace('class="xds-svg"', 'id="lat" class="xds-svg xds-lat xds-off"');
    }
    html += P.map(function (p, t) {
      var x = (p[1] + 0.5) * CELL, y = rowY(p[0]) + CELL / 2;
      return ch('m' + j + 'p' + t, x - 6, y - 6, '', 'xds-pt hidden');
    }).join('');
    html += ch('ring' + j, (b[1] + 0.5) * CELL - 12, rowY(b[0]) + CELL / 2 - 12, '', 'xds-ring hidden');
    if (j === 2) html += ch('peak', 7.2 * CELL + CELL / 2 - 15, rowY(4) + CELL / 2 - 15, '', 'xds-peak hidden');
    [1, 4, 7, 10].forEach(function (d) { html += ch('', -30, rowY(d) + 4, String(d), 'xds-tick', 'width:24px;text-align:right;'); });
    [[0, '0.001'], [3, '0.01'], [6, '0.1'], [9, '1']].forEach(function (t) { html += ch('', (t[0] + 0.5) * CELL - 22, 226, t[1], 'xds-tick', 'width:44px;'); });
    html += ch('', -36, -20, 'depth', 'xds-axl');
    html += ch('', 0, 244, 'learning_rate（対数）→', 'xds-axl', 'width:220px;text-align:center;');
    html += ch('', 0, -26, TITLES[j], 'xds-ttl', 'width:220px;');
    html += ch('r' + j, 0, 266, '', 'xds-res hidden', 'width:220px;');
    return I('m' + j, MX[j], MY, html, { w: 220, h: 220, cls: 'xds-map hidden' });
  };
  /* reveal trials t0..t1-1 of run j one after another */
  var reveal = function (a, j, t0, t1, gap) {
    range(t1 - t0).forEach(function (k) {
      var t = t0 + k, p = RUNS[j].P[t];
      a.later(150 + k * gap, function () {
        a.show('m' + j + 'p' + t);
        a.add('m' + j + '-' + p[0] + '-' + Math.round(p[1]), 'on');
        a.flash('m' + j + 'p' + t, 'pulse');
      });
    });
  };
  var resTxt = function (j, extra) { return 'best <b>' + f2(RUNS[j].best) + '</b> · ' + extra; };
  var bG = bestP(0), bR = bestP(1), bB = bestP(2);

  S.push({
    id: 'hyperparameter-tuning', title: 'ハイパーパラメータチューニング', pillar: 'モデル', file: 'tune.py',
    tag: 'モデルが自ら学習できない設定値です。<b>交差検証</b>で、賢く探索しましょう。',
    code: [
      'from sklearn.ensemble import (',
      '    GradientBoostingClassifier as GBC)',
      'from sklearn.model_selection import (',
      '    GridSearchCV, RandomizedSearchCV,',
      '    cross_val_score)',
      'from scipy.stats import (',
      '    loguniform, randint)',
      '',
      'grid = GridSearchCV(GBC(), {',
      '    "max_depth": [2, 5, 8],',
      '    "learning_rate": [0.001, 0.01,',
      '                      0.1, 1]},',
      '    cv=5, scoring="roc_auc")',
      'grid.fit(X_tr, y_tr)       # 12 combos',
      'grid.best_score_           # ' + f2(RUNS[0].best),
      '',
      'rnd = RandomizedSearchCV(GBC(), {',
      '    "max_depth": randint(1, 11),',
      '    "learning_rate": loguniform(1e-3, 1)},',
      '    n_iter=12, cv=5, scoring="roc_auc",',
      '    random_state=0)',
      'rnd.fit(X_tr, y_tr)        # 12 samples',
      'rnd.best_score_            # ' + f2(RUNS[1].best),
      '',
      'import optuna  # TPE = Bayesian-style',
      'def objective(trial):',
      '    d = trial.suggest_int(',
      '        "max_depth", 1, 10)',
      '    lr = trial.suggest_float(',
      '        "learning_rate", 1e-3, 1,',
      '        log=True)',
      '    m = GBC(max_depth=d, learning_rate=lr)',
      '    return cross_val_score(m, X_tr, y_tr,',
      '        cv=5, scoring="roc_auc").mean()',
      'study = optuna.create_study(',
      '    direction="maximize",',
      '    sampler=optuna.samplers.TPESampler(',
      '        n_startup_trials=3, seed=0))',
      'study.optimize(objective, n_trials=12)',
      'study.best_value           # ' + f2(RUNS[2].best),
      'study.best_params  # depth ' + bB[0] + ', lr ~' + f2(lrOf(bB[1]))
    ].join('\n'),
    html: hmap(0) + hmap(1) + hmap(2) + moral(394, '対数スケールで探索し、ランダムまたは適応的にサンプリングする。テストセットでは決してチューニングしない'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: '2 つのつまみと 1 つのスコア：各セルは <code>max_depth</code> × <code>learning_rate</code> の組の 5 分割 CV ROC-AUC です。学習してみるまでわかりません。', run: function (a) {
        a.show('m0 m1 m2');
      }, wait: 2800 },
      { line: [8, 9, 10, 11, 12, 13], say: '<b>グリッドサーチ</b>は、列挙した値のすべての組み合わせを学習します：3 つの深さ × 4 つの学習率 = 12 回（× 5 分割）。', run: function (a) {
        a.add('m1 m2', 'dim');
        reveal(a, 0, 0, 12, 170);
      }, wait: 3200 },
      { line: 14, say: 'グリッド上の最良値：<b>' + f2(RUNS[0].best) + '</b>（深さ ' + bG[0] + '、lr ' + f2(lrOf(bG[1])).replace(/0+$/, '').replace(/\.$/, '') + '）。試したのは 3 つの深さと 4 つの学習率だけで、ピークは格子線の間にあります。', run: function (a) {
        a.rm('lat', 'xds-off'); a.show('ring0 r0'); a.text('r0', resTxt(0, '12 回の学習'));
      }, wait: 3000 },
      { line: [16, 17, 18, 19, 20, 21, 22], say: '<b>ランダムサーチ</b>は 12 点をサンプリングします（深さは 10 通り、学習率は 12 通り）。スコア <b>' + f2(RUNS[1].best) + '</b> に到達したのは学習番号 ' + (RUNS[1].at + 1) + '.', run: function (a) {
        a.add('lat', 'xds-off'); a.add('m0', 'dim'); a.rm('m1', 'dim');
        reveal(a, 1, 0, 12, 170);
        a.later(150 + 11 * 170 + 200, function () { a.show('ring1 r1'); a.text('r1', resTxt(1, 'fit ' + (RUNS[1].at + 1) + ' / 12')); });
      }, wait: 3400 },
      { line: [24, 25, 26, 27, 28, 29, 30, 31, 32, 33], say: '<b>ベイズ最適化</b>は 3 回のランダムな試行から始め、それまでの結果からスコア曲面の安価なモデルを当てはめます。', run: function (a) {
        a.add('m1', 'dim'); a.rm('m2', 'dim');
        reveal(a, 2, 0, 3, 300);
      }, wait: 2600 },
      { line: [34, 35, 36, 37, 38], say: '次の試行は、そのモデルが改善を見込む場所で行われます。試行はピーク付近に集まり、到達するのは <b>' + f2(RUNS[2].best) + '</b>.', run: function (a) {
        reveal(a, 2, 3, 12, 220);
        a.later(150 + 8 * 220 + 200, function () { a.show('ring2 r2'); a.text('r2', resTxt(2, 'fit ' + (RUNS[2].at + 1) + ' / 12')); });
      }, wait: 3600 },
      { line: [39, 40], say: '完全な曲面（このデモ用にのみ計算）を見ると理由がわかります：グリッドはピークを飛び越え、ランダムは近づき、ベイズはピークに収束しました。', run: function (a) {
        a.rm('m0 m1', 'dim'); a.add('m0 m1 m2', 'xds-ghost'); a.show('peak');
      }, wait: 3400 },
      { say: '同じ 12 回の予算でも結果は大きく異なります。CV で勝者を選び、テストセットで 1 回だけ評価しましょう。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Imbalanced Data ======================= */
  /* 400 rows, 95 / 5. A stratified 75 / 25 split -> train 285 / 15, test 95 / 5.
   * The scatter shows the 300 training rows; positions come from a seeded generator (fixed). */
  var seed = 20240611;
  var rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  var gauss = function () { var u = rnd() || 1e-9, v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  var clampP = function (x, y) { return [Math.max(10, Math.min(410, x)), Math.max(10, Math.min(286, y))]; };
  var NA = 285, NB = 15, PW = 420, PH = 296;
  var MAJ = range(NA).map(function () { return clampP(170 + 78 * gauss(), 172 + 56 * gauss()); });
  var MCX = 318, MCY = 98;
  var MIN = range(NB).map(function () { return clampP(MCX + 40 * gauss(), MCY + 30 * gauss()); });
  /* k = 5 nearest positive neighbours of every positive (as SMOTE does) */
  var dist2 = function (p, q) { return (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]); };
  var NN = MIN.map(function (p, i) {
    return range(NB).filter(function (j) { return j !== i; }).sort(function (x, y) { return dist2(p, MIN[x]) - dist2(p, MIN[y]); }).slice(0, 5);
  });
  /* demo: the (positive, k-nearest positive neighbour) pair that is farthest apart, so the
   * interpolation line is easy to see; lambda = 0.4 */
  var I0 = 0, J0 = NN[0][0], LAM = 0.4;
  MIN.forEach(function (p, i) { NN[i].forEach(function (j) { if (dist2(p, MIN[j]) > dist2(MIN[I0], MIN[J0])) { I0 = i; J0 = j; } }); });
  var NSYN = 42; /* SMOTE(sampling_strategy=0.2): int(0.2 * 285) - 15 = 42 new positives */
  var SYN = range(NSYN).map(function (s) {
    if (s === 0) return { i: I0, j: J0, l: LAM };
    var i = s % NB, j = NN[i][Math.floor(rnd() * 5)];
    return { i: i, j: j, l: rnd() };
  }).map(function (o) {
    var p = MIN[o.i], q = MIN[o.j];
    return { i: o.i, j: o.j, l: o.l, x: p[0] + o.l * (q[0] - p[0]), y: p[1] + o.l * (q[1] - p[1]) };
  });
  var KEEP = range(15).map(function (k) { return k * 19; }); /* RandomUnderSampler keeps 15 of 285 negatives */
  var GONE = range(NA).filter(function (k) { return KEEP.indexOf(k) === -1; });
  var dotH = function (id, p, s, cls) { return ch(id, p[0] - s / 2, p[1] - s / 2, '', 'xds-dot ' + cls, 'width:' + s + 'px;height:' + s + 'px;'); };
  var S0 = SYN[0];

  /* test set ranking: positions (1-based) of the 5 positives when the 100 test rows are sorted by
   * predicted probability. Average precision = mean of precision at each positive. */
  var POSR = [1, 2, 4, 7, 15], NPOS = 5, NTE = 100;
  var AP = POSR.reduce(function (t, r, k) { return t + (k + 1) / r; }, 0) / NPOS; /* 0.731 */
  var PRPTS = [[0, 1]];
  for (var kk = 1; kk <= 15; kk++) {
    var tp = POSR.filter(function (r) { return r <= kk; }).length;
    PRPTS.push([tp / NPOS, tp / kk]);
  }
  var THR_K = 9; /* rows with proba >= 0.5 */
  var TP9 = POSR.filter(function (r) { return r <= THR_K; }).length; /* 4 */
  var PREC9 = TP9 / THR_K, REC9 = TP9 / NPOS, ACC9 = (NTE - (THR_K - TP9) - (NPOS - TP9)) / NTE; /* 0.44, 0.8, 0.94 */
  var PX0 = 56, PY0 = 250, PWW = 330, PHH = 210;
  var prx = function (r) { return PX0 + r * PWW; }, pry = function (p) { return PY0 - p * PHH; };
  var apRects = POSR.map(function (r, k) {
    var x0 = prx(k / NPOS), x1 = prx((k + 1) / NPOS), y = pry((k + 1) / r);
    return 'M ' + f1(x0) + ' ' + PY0 + ' L ' + f1(x0) + ' ' + f1(y) + ' L ' + f1(x1) + ' ' + f1(y) + ' L ' + f1(x1) + ' ' + PY0 + ' Z';
  }).join(' ');
  var prChart = lsvg(PW, 300,
    '<path class="xds-area" d="' + apRects + '"/>' +
    '<path class="xds-axis" d="M ' + (PX0 - 4) + ' ' + PY0 + ' L ' + (PX0 + PWW + 6) + ' ' + PY0 + ' M ' + PX0 + ' ' + (PY0 + 4) + ' L ' + PX0 + ' ' + (PY0 - PHH - 8) + '"/>' +
    '<path class="xds-base" d="M ' + PX0 + ' ' + f1(pry(0.05)) + ' L ' + (PX0 + PWW) + ' ' + f1(pry(0.05)) + '"/>' +
    '<path class="xds-curve" d="' + poly(PRPTS.map(function (p) { return [prx(p[0]), pry(p[1])]; })) + '"/>' +
    '<circle class="xds-thr" cx="' + f1(prx(REC9)) + '" cy="' + f1(pry(PREC9)) + '" r="6"/>') +
    [[0, '0'], [0.5, '0.5'], [1, '1']].map(function (t) { return ch('', prx(t[0]) - 20, PY0 + 8, t[1], 'xds-tick', 'width:40px;'); }).join('') +
    [[0, '0'], [0.5, '0.5'], [1, '1']].map(function (t) { return ch('', PX0 - 40, pry(t[0]) - 7, t[1], 'xds-tick', 'width:32px;text-align:right;'); }).join('') +
    ch('', PX0 - 4, 14, 'precision', 'xds-axl') + ch('', PX0, PY0 + 26, '再現率（捕捉できた陽性の割合）', 'xds-axl', 'width:' + PWW + 'px;text-align:center;') +
    ch('', 236, 50, 'PR-AUC (AP) = <b>' + f2(AP) + '</b>', 'xds-big-l green') +
    ch('', PX0 + 150, pry(0.05) - 22, '単純モデル / スキルなし = 0.05', 'xds-axl amber') +
    ch('', prx(REC9) - 132, pry(PREC9) - 8, 'しきい値 0.5 →', 'xds-axl', 'width:120px;text-align:right;');

  var mrow = function (k, m, n, s) { return '<i>' + m + '</i><b class="xds-n">' + n + '</b><b class="xds-s">' + s + '</b>'; };
  S.push({
    id: 'imbalanced-data', title: '不均衡データ', pillar: 'モデル', file: 'imbalance.py',
    tag: '行の 95% が 1 つのクラスだと、<b>正解率は当てになりません</b>。学習データの重み付けやリサンプリングを行い、適合率–再現率で評価しましょう。',
    code: [
      'from collections import Counter',
      'from sklearn.model_selection import (',
      '    train_test_split)',
      'from sklearn.dummy import DummyClassifier',
      'from sklearn.linear_model import (',
      '    LogisticRegression)',
      'from sklearn.metrics import (',
      '    recall_score, average_precision_score)',
      'from imblearn.under_sampling import (',
      '    RandomUnderSampler)',
      'from imblearn.over_sampling import SMOTE',
      'from imblearn.pipeline import (',
      '    make_pipeline)',
      '',
      'X_tr, X_te, y_tr, y_te = train_test_split(',
      '    X, y, test_size=0.25, stratify=y,',
      '    random_state=0)',
      'Counter(y_tr)            # {0: 285, 1: 15}',
      '',
      'naive = DummyClassifier(',
      '    strategy="most_frequent")',
      'naive.fit(X_tr, y_tr)',
      'naive.score(X_te, y_te)  # 0.95 accuracy',
      'recall_score(y_te,',
      '    naive.predict(X_te)) # 0.0',
      '',
      'w = LogisticRegression(',
      '    class_weight="balanced")  # w1 = 10',
      'w.fit(X_tr, y_tr)',
      '',
      'rus = RandomUnderSampler(random_state=0)',
      'X_u, y_u = rus.fit_resample(X_tr, y_tr)',
      'Counter(y_u)             # {0: 15, 1: 15}',
      '',
      'sm = SMOTE(sampling_strategy=0.2,',
      '           k_neighbors=5, random_state=0)',
      'X_s, y_s = sm.fit_resample(X_tr, y_tr)',
      'Counter(y_s)             # {0: 285, 1: 57}',
      '',
      '# in a pipeline SMOTE runs in fit() only:',
      '# the test split is never resampled',
      'model = make_pipeline(',
      '    SMOTE(sampling_strategy=0.2,',
      '          random_state=0),',
      '    LogisticRegression())',
      'model.fit(X_tr, y_tr)',
      'proba = model.predict_proba(X_te)[:, 1]',
      'average_precision_score(y_te, proba)',
      '# PR-AUC ' + f2(AP) + '  (naive: 0.05)',
      'recall_score(y_te, model.predict(X_te))',
      '# recall ' + f2(REC9) + ', accuracy ' + f2(ACC9)
    ].join('\n'),
    html:
      I('sc', 30, 50, lsvg(PW, PH,
          '<ellipse id="rg" class="xds-rg xds-off" cx="' + MCX + '" cy="' + MCY + '" rx="78" ry="58"/>' +
          NN[I0].map(function (j, k) {
            var q = MIN[j];
            return '<path id="nn' + k + '" class="xds-nn' + (j === J0 ? ' xds-pick' : '') + ' xds-off" d="M ' + f1(MIN[I0][0]) + ' ' + f1(MIN[I0][1]) + ' L ' + f1(q[0]) + ' ' + f1(q[1]) + '"/>';
          }).join('')) +
        MAJ.map(function (p, k) { return dotH('a' + k, p, 8, 'blue'); }).join('') +
        SYN.map(function (s, k) { return dotH('s' + k, [s.x, s.y], 9, 'red xds-syn hidden'); }).join('') +
        MIN.map(function (p, k) { return dotH('b' + k, p, 10, 'red'); }).join('') +
        ch('rgl', MCX - 50, MCY + 62, '1 と予測', 'xds-axl red xds-hide', 'width:100px;text-align:center;') +
        ch('lam', S0.x - 70, S0.y + 2, 'λ = 0.4', 'xds-lam hidden') +
        ch('', 0, PH + 8, '<span class="xds-key blue"></span>クラス 0 · <span class="xds-key red"></span>クラス 1 · 学習用分割', 'xds-axl', 'width:' + PW + 'px;text-align:center;'),
        { w: PW, h: PH, cls: 'xds-plot hidden' }) +
      I('pr', 30, 50, prChart, { w: PW, h: 300, cls: 'hidden' }) +
      I('cnt', 470, 50, '<div class="hd">training split</div>' +
        '<div class="field"><i>クラス 0</i><b id="c0">285</b></div>' +
        '<div class="field"><i>クラス 1</i><b id="c1">15</b></div>', { w: 310, cls: 'card blue hidden' }) +
      I('tq', 470, 178, '<div class="hd" id="tq-h"></div><div class="xds-tq" id="tq-b"></div>', { w: 310, cls: 'card amber hidden' }) +
      I('cmp', 470, 178, '<div class="hd">テスト用分割 · 100 行</div><div class="xds-cmp">' +
        '<i></i><b class="xds-n">単純</b><b class="xds-s">SMOTE</b>' +
        mrow(0, 'accuracy', '0.95', f2(ACC9)) + mrow(1, '再現率（1）', '0.00', f2(REC9)) +
        mrow(2, '適合率（1）', 'n/a', f2(PREC9)) + mrow(3, 'PR-AUC', '0.05', f2(AP)) + '</div>', { w: 310, cls: 'card green hidden' }) +
      I('te', 470, 300, '<div class="field"><i>テスト 95 / 5</i><b>リサンプリングしない</b></div>', { w: 310, cls: 'card gray hidden xds-te' }) +
      moral(394, '不均衡なら、学習用分割を重み付けまたはリサンプリングし、PR-AUC で評価する'),
    steps: [
      { line: [14, 15, 16, 17], say: '層化分割により、学習用には陰性 <b>285</b> 件と陽性 <b>15</b> 件が残ります。95 / 5 の不均衡です。', run: function (a) {
        a.show('sc cnt te');
      }, wait: 2800 },
      { line: [19, 20, 21, 22, 23, 24], say: '少数派を無視するモデル（ここでは文字どおり「常に 0 と予測」）は<b>正解率 95%</b> ですが、陽性を <b>0</b> 件しか捕捉できません。', run: function (a) {
        a.show('tq'); a.text('tq-h', '単純モデル：常に 0');
        a.text('tq-b', '<div class="field"><i>正解率</i><b>0.95</b></div><div class="field"><i>再現率（クラス 1）</i><b class="xds-bad">0.00</b></div>');
        a.add(ids(range(NB), 'b'), 'xds-miss'); a.flash('sc', 'shake');
      }, wait: 3000 },
      { line: [26, 27, 28], say: '<code>class_weight="balanced"</code> により、損失における各陽性の重みは 300 / (2 · 15) = <b>10</b> になります（陰性は 0.53）。陽性の領域が現れます。', run: function (a) {
        a.rm(ids(range(NB), 'b'), 'xds-miss'); a.add(ids(range(NB), 'b'), 'xds-big');
        a.text('tq-h', 'class weights');
        a.text('tq-b', '<div class="field"><i>クラス 0 の重み</i><b>0.53</b></div><div class="field"><i>クラス 1 の重み</i><b>10.0</b></div>');
        a.rm('rg', 'xds-off'); a.rm('rgl', 'xds-hide');
      }, wait: 3000 },
      { line: [30, 31, 32], say: 'ランダムアンダーサンプリングでは、陰性 <b>285 件中 15 件</b>だけを残します。均衡はとれますが、多数派データの 95% を捨てることになります。', run: function (a) {
        a.rm(ids(range(NB), 'b'), 'xds-big');
        a.add(ids(GONE, 'a'), 'xds-gone'); a.set('c0', '15');
        a.add('rg', 'xds-wide');
        a.text('tq-h', 'random undersampling');
        a.text('tq-b', '<div class="field"><i>残したクラス 0</i><b>15 / 285</b></div><div class="field"><i>副作用</i><b class="xds-bad">誤警報の増加</b></div>');
      }, wait: 3000 },
      { line: [34, 35, 36], say: '<b>SMOTE</b> は陽性を 1 つ選び、その陽性の近傍 5 件から 1 つを選んで、両者を結ぶ線上に合成点を追加します。', run: function (a) {
        a.rm(ids(GONE, 'a'), 'xds-gone'); a.set('c0', '285');
        a.add('rg', 'xds-off'); a.rm('rg', 'xds-wide'); a.add('rgl', 'xds-hide');
        a.add(ids(range(NA), 'a'), 'xds-fade');
        a.add('b' + I0, 'xds-src'); a.add('b' + J0, 'xds-src2');
        a.rm(ids(range(5), 'nn'), 'xds-off');
        a.text('tq-h', 'SMOTE：補間');
        a.text('tq-b', '<div class="field"><i>x_new</i><b>x + λ · (x_nn − x)</b></div><div class="field"><i>λ（0〜1 の乱数）</i><b>0.4</b></div>');
        a.later(1100, function () { a.add(ids(range(5), 'nn'), 'xds-thin'); a.show('s0 lam'); a.flash('s0', 'pulse'); });
      }, wait: 3200 },
      { line: 37, say: '42 回繰り返すと、陽性は 15 件から <b>57</b> 件（比率 0.2）に増えます。新しい点はすべて陽性クラスターの内側にあります。', run: function (a) {
        a.add(ids(range(5), 'nn'), 'xds-off'); a.hide('lam');
        a.rm('b' + I0, 'xds-src'); a.rm('b' + J0, 'xds-src2');
        range(NSYN - 1).forEach(function (k) { a.later(60 + k * 40, function () { a.show('s' + (k + 1)); }); });
        a.later(60 + NSYN * 40, function () { a.set('c1', '57'); });
        a.text('tq-h', 'SMOTE：結果');
        a.text('tq-b', '<div class="field"><i>合成された陽性</i><b>+42</b></div><div class="field"><i>クラス 1 : クラス 0</i><b>57 : 285</b></div>');
      }, wait: 3200 },
      { line: [39, 40, 41, 42, 43, 44, 45], say: 'リサンプリングは<b>学習用分割だけ</b>に行います。imblearn のパイプラインでは SMOTE は <code>fit</code> 時に実行されるため、テスト行は本来の 95 / 5 の比率を保ちます。', run: function (a) {
        a.rm(ids(range(NA), 'a'), 'xds-fade');
        a.rm('rg', 'xds-off'); a.rm('rgl', 'xds-hide');
        a.add('te', 'glow'); a.flash('te', 'pulse');
        a.text('tq-h', 'pipeline'); a.text('tq-b', '<div class="field"><i>fit()</i><b>SMOTE → 学習</b></div><div class="field"><i>predict()</i><b>リサンプリングなし</b></div>');
      }, wait: 3200 },
      { line: [46, 47, 48, 49, 50], say: '手を加えていないテストセットで適合率–再現率により評価します：PR-AUC <b>' + f2(AP) + '</b>、単純モデルは <b>0.05</b>。ただし正解率は次の値に下がりました： ' + f2(ACC9) + '.', run: function (a) {
        a.rm('te', 'glow'); a.hide('sc tq te'); a.show('pr cmp');
      }, wait: 3600 },
      { say: '正解率は少数派を無視することを評価し、PR-AUC は少数派を実際に見つけることを評価します。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Explainability with SHAP ======================= */
  /* One house, a regression model predicting price in $k. base value 300, SHAP values sum to +81 -> 381. */
  var BASE = 300;
  var FEAT = [ /* display order top -> bottom (largest |SHAP| on top, as shap.plots.waterfall does) */
    { k: 'sqft', v: '2100', s: 62, g: 48.0 },
    { k: 'dist_km', v: '3.0', s: 41, g: 35.2 },
    { k: 'age', v: '45', s: -28, g: 21.6 },
    { k: 'garage', v: '1', s: 12, g: 9.4 },
    { k: 'beds', v: '3', s: -6, g: 5.1 }
  ];
  var TOTAL = FEAT.reduce(function (t, f) { return t + f.s; }, 0); /* 81 */
  var PRED = BASE + TOTAL; /* 381 */
  var POS = FEAT.filter(function (f) { return f.s > 0; }).reduce(function (t, f) { return t + f.s; }, 0); /* 115 */
  var NEGS = TOTAL - POS; /* -34 */
  /* cumulative path, applied bottom-up (smallest |SHAP| first) */
  var cum = BASE;
  var BARS = FEAT.slice().reverse().map(function (f) { var o = { f: f, from: cum, to: cum + f.s }; cum += f.s; return o; }).reverse();
  var SX = function (v) { return 150 + (v - 260) * 3; };
  var ROWY = function (k) { return 100 + k * 44; }; /* row centres */
  var AXY = 316;
  var wfHtml =
    lsvg(560, 340,
      '<path class="xds-axis" d="M ' + SX(260) + ' ' + AXY + ' L ' + SX(390) + ' ' + AXY + '"/>' +
      [260, 300, 340, 380].map(function (v) { return '<path class="xds-axis" d="M ' + SX(v) + ' ' + AXY + ' L ' + SX(v) + ' ' + (AXY + 5) + '"/>'; }).join('') +
      '<path id="bl" class="xds-vl xds-off" d="M ' + SX(BASE) + ' 76 L ' + SX(BASE) + ' ' + AXY + '"/>' +
      '<path id="fl" class="xds-vl xds-fx xds-off" d="M ' + SX(PRED) + ' 70 L ' + SX(PRED) + ' ' + AXY + '"/>' +
      BARS.map(function (b, k) {
        if (k === 0) return '';
        var y0 = ROWY(k) - 13, y1 = ROWY(k - 1) + 13;
        return '<path id="cn' + k + '" class="xds-cn xds-off" d="M ' + f1(SX(b.to)) + ' ' + y0 + ' L ' + f1(SX(b.to)) + ' ' + y1 + '"/>';
      }).join('')) +
    [260, 300, 340, 380].map(function (v) { return ch('', SX(v) - 20, AXY + 9, String(v), 'xds-tick', 'width:40px;'); }).join('') +
    ch('', SX(390) - 80, AXY + 26, '価格（$k）', 'xds-axl', 'width:80px;text-align:right;') +
    ch('blt', SX(BASE) - 90, AXY + 26, 'ベース E[f(X)] = ' + BASE, 'xds-axl xds-hide', 'width:180px;text-align:center;') +
    ch('flt', SX(PRED) - 60, 50, 'f(x) = ' + PRED, 'xds-fxl xds-hide', 'width:120px;text-align:center;') +
    BARS.map(function (b, k) {
      var f = b.f, lo = Math.min(b.from, b.to), w = Math.abs(f.s) * 3, up = f.s > 0;
      var lab = up ? ch('wv' + k, SX(lo) + w + 6, ROWY(k) - 8, '+' + f.s, 'xds-wv red xds-hide')
        : ch('wv' + k, SX(lo) - 46, ROWY(k) - 8, neg(String(f.s)), 'xds-wv blue xds-hide', 'width:40px;text-align:right;');
      return ch('wl' + k, 10, ROWY(k) - 8, f.k + ' = ' + f.v, 'xds-rl xds-hide', 'width:130px;') +
        ch('wb' + k, SX(lo), ROWY(k) - 13, '', 'xds-wb ' + (up ? 'red xds-up' : 'blue xds-dn'), 'width:' + w + 'px;height:26px;') + lab;
    }).join('');
  var GMAX = FEAT[0].g;
  var gbHtml = ch('', 20, 52, '全テスト行での平均 |SHAP|（$k）', 'xds-axl', 'width:520px;') +
    FEAT.map(function (f, k) {
      var w = Math.round(f.g / GMAX * 300);
      return ch('', 20, ROWY(k) - 8, f.k, 'xds-rl', 'width:140px;') +
        ch('gb' + k, 170, ROWY(k) - 13, '', 'xds-gb', 'width:' + w + 'px;height:26px;') +
        ch('', 170 + w + 8, ROWY(k) - 8, f.g.toFixed(1), 'xds-wv');
    }).join('');

  S.push({
    id: 'shap', title: 'SHAP による説明可能性', pillar: 'モデル', file: 'explain.py',
    tag: 'モデルはなぜ<b>そう</b>答えたのでしょうか？SHAP は 1 つの予測を、公平で加法的な特徴量ごとの寄与に分解します。',
    code: [
      'import shap',
      'from sklearn.ensemble import (',
      '    RandomForestRegressor)',
      '',
      'model = RandomForestRegressor(',
      '    n_estimators=300, random_state=0)',
      'model.fit(X_tr, y_tr)        # price, $k',
      'model.predict(X_te.iloc[:1]) # [' + PRED + '.]',
      '',
      'explainer = shap.TreeExplainer(model)',
      'sv = explainer(X_te)         # Explanation',
      'x = sv[0]                    # one house',
      'x.base_values                # ' + BASE + '.0',
      'x.values  # sqft +62, dist_km +41,',
      '          # age -28, garage +12, beds -6',
      'x.base_values + x.values.sum()  # ' + PRED + '.0',
      'shap.plots.waterfall(x)',
      '',
      '# global view: mean |SHAP| per feature',
      'shap.plots.bar(sv)',
      'abs(sv.values).mean(axis=0)',
      '# [' + FEAT.map(function (f) { return f1(f.g).indexOf('.') < 0 ? f1(f.g) + '.0' : f1(f.g); }).join(', ') + ']'
    ].join('\n'),
    html:
      I('wf', 0, 0, wfHtml, { w: 560, h: 340, cls: '' }) +
      I('gl', 0, 0, gbHtml, { w: 560, h: 340, cls: 'hidden' }) +
      I('hs', 570, 56, '<div class="hd">住宅 · X_te の 0 行目</div>' +
        FEAT.map(function (f) { return '<div class="field"><i>' + f.k + '</i><b>' + f.v + '</b></div>'; }).join(''), { w: 210, cls: 'card blue hidden' }) +
      I('pd', 570, 270, '予測 → <b>' + PRED + '</b>', { cls: 'chip big purple hidden' }) +
      I('sum', 570, 56, '<div class="hd">additivity check</div>' +
        '<div class="field"><i>base value</i><b>' + BASE + '</b></div>' +
        '<div class="field"><i>赤は押し上げ</i><b class="xds-r">+' + POS + '</b></div>' +
        '<div class="field"><i>blue pulls</i><b class="xds-b">' + neg(String(NEGS)) + '</b></div>' +
        '<div class="field"><i>sum</i><b>' + PRED + ' ✓</b></div>', { w: 210, cls: 'card green hidden' }) +
      I('gn', 570, 56, '<div class="hd">sqft：ローカルとグローバル</div>' +
        '<div class="field"><i>この住宅</i><b class="xds-r">+62</b></div>' +
        '<div class="field"><i>平均 |SHAP|（全行）</i><b>48.0</b></div>' +
        '<div class="xds-note">ウォーターフォールは 1 行を説明し、棒グラフは全行にわたって特徴量を順位付けします</div>', { w: 210, cls: 'card purple hidden' }) +
      moral(394, 'ベース値 + 符号付き SHAP 値 = 予測。平均 |SHAP| = グローバルな重要度'),
    steps: [
      { line: [4, 5, 6, 7], say: 'ランダムフォレストはこの住宅を <b>$' + PRED + 'k</b> と予測します。どの特徴量がそこへ押し上げたのでしょうか？', run: function (a) {
        a.show('hs pd');
      }, wait: 2600 },
      { line: [9, 10, 11, 12], say: '<b>ベース値</b> E[f(X)] = ' + BASE + '（学習データに対するモデルの平均予測）から始めます。', run: function (a) {
        a.rm('bl', 'xds-off'); a.rm('blt', 'xds-hide');
      }, wait: 2600 },
      { line: [13, 14], say: '各特徴量が SHAP 値を加えます：beds = 3 は <b>−6</b>（青）引き下げ、ガレージは <b>+12</b>（赤）押し上げ → 306。', run: function (a) {
        [4, 3].forEach(function (k, n) {
          a.later(n * 700, function () { a.rm('wl' + k + ' wv' + k, 'xds-hide'); a.add('wb' + k, 'on'); if (k) a.rm('cn' + k, 'xds-off'); });
        });
      }, wait: 2800 },
      { line: [13, 14], say: '古い住宅（age = 45）は価格を <b>28</b> 引き下げます：累計 278。', run: function (a) {
        a.rm('wl2 wv2', 'xds-hide'); a.add('wb2', 'on'); a.rm('cn2', 'xds-off');
      }, wait: 2400 },
      { line: [13, 14, 16], say: '中心部に近いこと（<b>+41</b>）と 2100 sqft（<b>+62</b>）が押し上げ、ちょうど <b>' + PRED + '</b> = f(x).', run: function (a) {
        [1, 0].forEach(function (k, n) {
          a.later(n * 700, function () { a.rm('wl' + k + ' wv' + k, 'xds-hide'); a.add('wb' + k, 'on'); if (k) a.rm('cn' + k, 'xds-off'); });
        });
        a.later(1500, function () { a.rm('fl', 'xds-off'); a.rm('flt', 'xds-hide'); });
      }, wait: 3000 },
      { line: 15, say: 'SHAP 値は加法的です： ' + BASE + ' + 62 + 41 − 28 + 12 − 6 = <b>' + PRED + '</b> になります。これはモデルの予測とぴったり一致します。', run: function (a) {
        a.hide('hs'); a.show('sum'); a.add('pd', 'glow');
      }, wait: 3000 },
      { line: [18, 19, 20, 21], say: 'グローバルには、全テスト行での<b>平均 |SHAP|</b> が特徴量を順位付けします：sqft が最も重要で、beds が最も重要度が低くなります。', run: function (a) {
        a.rm('pd', 'glow'); a.hide('wf sum pd'); a.show('gl gn');
        a.later(300, function () { a.add(ids(range(5), 'gb'), 'on'); });
      }, wait: 3200 },
      { say: 'ローカル：なぜこの予測なのか。グローバル：モデルが全体として何に頼っているのか。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.LL_ADVANCED = S;
})();
