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
    level: 'pro', id: 'fraud-base-rates', title: '不正アラートと基準率の罠', pillar: '確率', file: 'alerts.py',
    tag: '「正解率 95%」の不正検知モデルでも、審査担当者に送るアラートは<b>ほとんどが誤検知</b>になり得ます。基準率から考え始め、しきい値はそれぞれの誤りの<b>コスト</b>で選びます。',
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
      fCard('tmathml-f-root', 150, 16, 140, '決済 / 日', 'blue') +
      fCard('tmathml-f-fr', 40, 120, 140, '不正（1%）', 'red') +
      fCard('tmathml-f-lg', 260, 120, 140, '正常（99%）', 'green') +
      fCard('tmathml-f-tp', 14, 236, 100, '検知', 'green') +
      fCard('tmathml-f-fn', 120, 236, 100, '見逃し', 'red') +
      fCard('tmathml-f-fp', 230, 236, 100, '誤検知', 'amber') +
      fCard('tmathml-f-tn', 340, 236, 100, '通過', 'gray') +
      I('tmathml-f-sum', 14, 330, '<span id="tmathml-f-sumt">–</span>', { w: 426, cls: 'tmathml-tr amber hidden' }) +
      T.row('tmathml-f-hd', 466, 24, 314, [[124, '1 日あたり'], [76, 'A（現行）', '', 'r'], [80, 'B（厳しめ）', '', 'r']], 'tmathml-th') +
      [['アラート', 'gray'], ['適合率', 'amber'], ['再現率', 'gray'], ['正解率', 'gray'], ['不正の見逃し', 'red'], ['コスト', 'blue']].map(function (r, k) {
        return T.row(fRows[k], 466, 54 + k * 34, 314, [[124, r[0]], [76, '', fRows[k] + 'a', 'r m b'], [80, '', fRows[k] + 'b', 'r m b']], r[1]);
      }).join('') +
      T.note('tmathml-f-n', 466, 262, 314, '–', 'gray') +
      T.moral('tmathml-f-moral', 398, '基準率から始め、しきい値は誤りごとのコストで選ぶ'),
    steps: [
      { line: [0], say: '<b>Kumo Pay</b> は「正解率 95%」の不正検知モデルを導入しました。1 週間後、3 人の審査担当者は、開くアラートのほとんどが<b>無実</b>の決済だと言っています。', run: function (a) {
        fPaint(a, fShow(0) + fMetrics(a, 1, false) + 'tmathml-f-n'); fTree(a, FA, 0);
        fNote(a, 'red', '1 日 585 件のアラート。モデルが壊れているのか、それとも数学的にこうなるのか？');
      }, wait: 3800 },
      { line: [0, 1, 2], say: 'まず<b>基準率</b>から。1 日 10,000 件の決済の 1% が不正：不正 <b>100</b> 件、正常 9,900 件。', run: function (a) {
        fPaint(a, fShow(1) + fMetrics(a, 0, false) + 'tmathml-f-n'); fTree(a, FA, 1);
        fNote(a, 'blue', '割合ではなく件数で考えましょう。そのほうがずっと間違えにくいのです。');
      }, wait: 3600 },
      { line: [3], say: 'モデルは不正の 90% を捕まえます（<b>再現率</b>）：<b>90</b> 件検知、10 件見逃し。', run: function (a) {
        fPaint(a, fShow(2) + fMetrics(a, 0, false) + 'tmathml-f-n'); fTree(a, FA, 2);
        fNote(a, 'green', '再現率 = 検知 ÷ 不正全体 = 90 ÷ 100。');
      }, wait: 3400 },
      { line: [4, 5], say: '正常な決済の 5% にもフラグを立てます。5% は小さく聞こえますが、9,900 件の 5% は<b>誤検知 495 件</b>：本物の 90 件よりはるかに多いのです。', run: function (a) {
        fPaint(a, fShow(3) + fMetrics(a, 0, false) + 'tmathml-f-n'); fTree(a, FA, 3);
        a.add('tmathml-f-fp', 'glow');
        fNote(a, 'amber', '小さな率 × <b>大きな</b>集団は、大きな率 × 小さな集団に勝つ。');
      }, wait: 3800 },
      { line: [7, 8], say: 'アラート = 90 + 495 = <b>585</b> 件で、不正はそのうち 90 件だけ：<b>適合率</b>は 15.4%。本物はアラート 6.5 件に 1 件ほどです。', run: function (a) {
        fPaint(a, fShow(3) + 'tmathml-f-sum ' + fMetrics(a, 2, false)); fTree(a, FA, 3);
        a.add('tmathml-f-tp tmathml-f-fp', 'glow');
        fSum(a, '適合率 = 90 ÷ (90 + 495) = <b>15.4%</b>');
      }, wait: 3800 },
      { line: [10, 11], say: '<b>ベイズの定理</b>なら 1 行で同じことが言えます：P(不正 | フラグ) = 0.90 × 0.01 ÷ 0.0585 = <b>0.154</b>。この木は件数で表したベイズの定理です。', run: function (a) {
        fPaint(a, fShow(3) + 'tmathml-f-sum ' + fMetrics(a, 2, false) + 'tmathml-f-n'); fTree(a, FA, 3);
        fSum(a, '適合率 = 90 ÷ (90 + 495) = <b>15.4%</b>');
        fNote(a, 'purple', 'P(フラグ) = 585 ÷ 10,000 = 0.0585。事前確率 P(不正) = 0.01 がほとんどの仕事をしています。');
      }, wait: 3800 },
      { line: [13, 14], say: '正解率は (90 + 9,405) ÷ 10,000 = <b>94.95%</b>。しかし<b>一切</b>フラグを立てないモデルでも 99% になります。まれな事象では、正解率が問題を隠してしまいます。', run: function (a) {
        fPaint(a, fShow(3) + fMetrics(a, 4, false) + 'tmathml-f-n'); fTree(a, FA, 3);
        a.add('tmathml-f-m3', 'glow');
        fNote(a, 'red', 'まれなクラスでは適合率と再現率（または全件数）を報告し、正解率だけを示さないこと。');
      }, wait: 3800 },
      { line: [16, 17, 18, 19], say: 'より厳しいしきい値の案 B：再現率 75%、偽陽性率 1%。アラートはわずか <b>174</b> 件で適合率 43.1% ですが、<b>25</b> 件の不正がすり抜けます。', run: function (a) {
        fPaint(a, fShow(3) + fMetrics(a, 5, true) + 'tmathml-f-n'); fTree(a, FB, 3);
        a.add('tmathml-f-fn', 'glow');
        fNote(a, 'amber', 'どのしきい値も、誤検知と不正の見逃しを交換しているだけ。ただで得られるものはありません。');
      }, wait: 3800 },
      { line: [21, 22, 23, 24, 25], say: '両方の誤りに値段を付けます：不正の見逃しは約 ¥30,000、審査は ¥500。案 A は 1 日 <b>¥592,500</b>、案 B は ¥837,000。ノイズの多い案のほうが安いのです。', run: function (a) {
        fPaint(a, fShow(3) + fMetrics(a, 6, true) + 'tmathml-f-n'); fTree(a, FA, 3);
        a.add('tmathml-f-m5', 'glow');
        fNote(a, 'green', '提案：A を維持し、アラートをスコア順に並べ、ピーク時間に審査担当者を 1 人追加する。不正率が動いたら見直す。');
      }, wait: 4200 },
      { line: [10, 21], say: '低い適合率はバグとは限りません。単にまれな事象であることが多いのです。', run: function (a) {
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
    level: 'pro', id: 'nan-loss-incident', title: 'インシデント：損失が NaN になった', pillar: '数値計算', file: 'nan_runbook.py',
    tag: '学習が <b>nan</b> を出力したら、最初に有限でなくなった数を探します。ほとんどのケースは 3 つの原因で説明できます：大きすぎる学習率、<b>log(0)</b>、そして 1 件の不正なレコードです。',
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
      I('tmathml-n-yl', 52, 12, '損失（対数目盛り）', { cls: 'tmathml-tick' }) +
      I('tmathml-n-l1', 340, nY(0) - 16, '損失 = 1', { cls: 'tmathml-tick' }) +
      I('tmathml-n-nan', nX(31) - 18, 22, 'nan', { cls: 'tmathml-tag red hidden' }) +
      [['tmathml-n-s0', 30, 238, '学習率', '損失が一定の倍率で増える'], ['tmathml-n-s1', 236, 238, 'log(0)', 'ちょうど 0 の確率'],
        ['tmathml-n-s2', 30, 312, '不正なレコード', '1 つの巨大な値で、勾配も巨大に'], ['tmathml-n-s3', 236, 312, 'オーバーフロー', '大きなロジットの exp。float16 は 65,504 超']].map(function (c) {
        return I(c[0], c[1], c[2], '<div class="hd">' + c[3] + '</div><div class="tmathml-small">' + c[4] + '</div>', { w: 196, cls: 'card gray tmathml-node hidden' });
      }).join('') +
      T.note('tmathml-n-n', 460, 24, 320, '–', 'gray') +
      I('tmathml-n-e', 460, 150, '<span id="tmathml-n-et">–</span>', { w: 320, cls: 'tmathml-err hidden' }) +
      T.note('tmathml-n-ok', 460, 150, 320, '<span id="tmathml-n-okt">–</span>', 'green') +
      I('tmathml-n-run', 460, 150, '<div class="hd">ランブック（学習ループに追加）</div>' +
        '<div class="field"><i>毎ステップ</i><b>損失が有限か assert</b></div><div class="field"><i>毎ステップ</i><b>勾配ノルムを記録</b></div>' +
        '<div class="field"><i>読み込み時</i><b>値の範囲をチェック</b></div><div class="field"><i>N ステップごと</i><b>チェックポイントを保存</b></div>', { w: 320, cls: 'card blue hidden' }) +
      T.moral('tmathml-n-moral', 398, '最初の非有限な数を探し、症状ではなく原因を直す'),
    steps: [
      { line: [0], say: '<b>Hoshi Logistics</b> の 6:00：夜間の需要予測が空です。再学習のログでは、損失が 30 ステップ上がり続け、ステップ 31 で <b>nan</b> になっています。', run: function (a) {
        nPaint(a, 'tmathml-n-chart tmathml-n-up tmathml-n-nan tmathml-n-n tmathml-n-e'); nTone(a, []);
        nNote(a, 'red', 'インシデント：予測ジョブが失敗。最後の正常なモデル：昨日のもの。影響：計画担当者が古い数字を使っている。');
        a.text('tmathml-n-et', 'ステップ 30  損失 = 56,348<br>ステップ 31  損失 = <b>nan</b>');
      }, wait: 3800 },
      { line: [0], say: 'よくある容疑者は 4 つ。ルール：ジョブをただ再起動しないこと。<b>最初</b>に有限でなくなった値と、その理由を探します。', run: function (a) {
        nPaint(a, nBase + 'tmathml-n-up tmathml-n-nan'); nTone(a, []);
        nNote(a, 'gray', '損失曲線、勾配ノルム、そして nan の直前のバッチを見ます。');
      }, wait: 3600 },
      { line: [2, 3, 4, 5, 6], say: '損失は毎ステップ<b>同じ倍率</b> ×1.44 で増えています：教科書どおりの行き過ぎです。お椀 L = w² では、lr = 1.1 だと毎ステップ w が 1 − 2 × 1.1 = <b>−1.2</b> 倍になります。', run: function (a) {
        nPaint(a, nBase + 'tmathml-n-up tmathml-n-nan tmathml-n-e'); nTone(a, ['red']);
        a.add('tmathml-n-s0', 'glow');
        nNote(a, 'red', '対数グラフ上の直線 = 一定の倍率での増加。');
        a.text('tmathml-n-et', '損失：1 → 1.44 → 2.074 → 2.986 …<br>1.44³⁰ ≈ <b>56,348</b>、その後オーバーフロー');
      }, wait: 4000 },
      { line: [7], say: '対策：<b>lr = 0.1</b>。これで w は ×0.8、損失は ×0.64 ずつ縮みます。対数グラフ上で<b>下向き</b>の直線です。', run: function (a) {
        nPaint(a, nBase + 'tmathml-n-down tmathml-n-ok'); nTone(a, ['green']);
        nNote(a, 'green', '容疑者 1 を確認し、修正しました。確認は続けます。インシデントの原因は 1 つとは限りません。');
        a.text('tmathml-n-okt', '1 − 2 × 0.1 = 0.8 → 損失は 1 ステップで × 0.8² = <b>× 0.64</b>');
      }, wait: 3600 },
      { line: [9, 10, 11, 12], say: '容疑者 2：ある行で正解クラスの確率がちょうど <b>0</b>。−log(0) は inf で、逆伝播では 0 × inf が <b>nan</b> になります。', run: function (a) {
        nPaint(a, nBase + 'tmathml-n-down tmathml-n-e'); nTone(a, ['green', 'red']);
        a.add('tmathml-n-s1', 'glow');
        nNote(a, 'red', 'どこか 1 か所の nan が、次の更新ですべての重みに広がります。');
        a.text('tmathml-n-et', '-np.log(0.0) → <b>inf</b>  (divide by zero)<br>0.0 * np.inf → <b>nan</b>');
      }, wait: 3800 },
      { line: [13, 14], say: '対策：安定した log-softmax で<b>ロジット</b>から損失を計算するか、確率を [10⁻⁷, 1] にクリップします。−log(10⁻⁷) ≈ 16.1：大きいが有限です。', run: function (a) {
        nPaint(a, nBase + 'tmathml-n-down tmathml-n-ok'); nTone(a, ['green', 'green']);
        nNote(a, 'green', '容疑者 2 は行を削除せず、損失関数で修正しました。');
        a.text('tmathml-n-okt', 'clip(p, 1e-7, 1) → 損失 = inf ではなく <b>16.118</b>');
      }, wait: 3800 },
      { line: [16, 17, 18], say: '容疑者 3：ある出荷の重量が<b>グラム</b>で入力され、1,250 ではなく 1,250,000 になっていました。そのバッチの勾配は約 1000 倍大きく、ノルムは <b>500</b> です。', run: function (a) {
        nPaint(a, nBase + 'tmathml-n-down tmathml-n-e'); nTone(a, ['green', 'green', 'red']);
        a.add('tmathml-n-s2', 'glow');
        nNote(a, 'red', '1 件の不正なレコードが、1 ステップですべての重みを遠くへ飛ばしてしまうことがあります。');
        a.text('tmathml-n-et', 'g = [300, 400] → ‖g‖ = √(300² + 400²) = <b>500</b>');
      }, wait: 3800 },
      { line: [19, 20, 21], say: '読み込み時の範囲チェックでデータを直し、<b>勾配クリッピング</b>も加えます：g を長さ 5 まで縮めます。[300, 400] は向きはそのままで [3, 4] になります。', run: function (a) {
        nPaint(a, nBase + 'tmathml-n-down tmathml-n-ok'); nTone(a, ['green', 'green', 'green']);
        nNote(a, 'green', 'クリッピングはシートベルトであって、データの修正ではありません。両方やりましょう。');
        a.text('tmathml-n-okt', 'g × (5 ÷ 500) = <b>[3, 4]</b>');
      }, wait: 3800 },
      { line: [23], say: 'オーバーフローは log-softmax の修正ですでに対処済みです。次は見逃しようがないようにします：損失が有限であることを <b>assert</b> し、勾配ノルムを記録し、範囲をチェックし、チェックポイントを残します。', run: function (a) {
        nPaint(a, nBase + 'tmathml-n-down tmathml-n-run'); nTone(a, ['green', 'green', 'green', 'green']);
        nNote(a, 'blue', '事後レビュー：原因 3 つ、修正 3 つ、ガード 4 つ。再学習は 9:40 に完了。');
      }, wait: 4000 },
      { line: [23], say: 'nan は症状です。原因はほぼ必ずこの 3 つのどれかです。', run: function (a) {
        nPaint(a, nBase + 'tmathml-n-down tmathml-n-run tmathml-n-moral'); nTone(a, ['green', 'green', 'green', 'green']);
        nNote(a, 'blue', '事後レビュー：原因 3 つ、修正 3 つ、ガード 4 つ。再学習は 9:40 に完了。');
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
  var AFV = ['+0.6 pt（+15%）', f(AZ, 2), f(APV, 2), f(ALO * 100, 2) + ' … +' + f(AHI * 100, 2) + ' pt', '≈ ' + comma(18000)];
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
    level: 'pro', id: 'ab-test-uplift', title: 'A/B テストの上昇は本物？', pillar: '統計', file: 'ab_test.py',
    tag: '1 群 5,000 人での +15% の上昇は<b>ノイズ</b>かもしれません。標準誤差、p 値、信頼区間、検出力の計算が、リリースするかテストを続けるかを教えてくれます。',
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
      I('tmathml-a-ba', 20, 50, '<span class="tmathml-blab">A · 現行</span><span class="tmathml-hbar" style="width:' + (APA * 100 * 50) + 'px"></span><span class="tmathml-bnum">4.0%</span>', { w: 420, cls: 'tmathml-hrow gray hidden' }) +
      I('tmathml-a-bb', 20, 100, '<span class="tmathml-blab">B · 新ウィジェット</span><span class="tmathml-hbar" style="width:' + (APB * 100 * 50) + 'px"></span><span class="tmathml-bnum">4.6%</span>', { w: 420, cls: 'tmathml-hrow amber hidden' }) +
      I('tmathml-a-zl', bzx(AZ) + 6, bzy(AZ) - 34, 'z = 1.48', { cls: 'tmathml-tag green hidden' }) +
      I('tmathml-a-cil', ciX(-0.2) - 30, 204, '−0.20 … +1.40 pt  （0 = 効果なし）', { cls: 'tmathml-tick hidden' }) +
      T.row('tmathml-a-hd', 460, 24, 320, [[110, ''], [90, 'A', '', 'r'], [90, 'B', '', 'r']], 'tmathml-th') +
      [['訪問者', '5,000', '5,000'], ['購入', '200', '230'], ['転換率', '4.0%', '4.6%'], ['標準誤差', '0.28 pt', '0.30 pt']].map(function (r, k) {
        return T.row(aRows[k], 460, 54 + k * 32, 320, [[110, r[0]], [90, r[1], '', 'r m'], [90, r[2], '', 'r m b']], k === 2 ? 'amber' : 'gray');
      }).join('') +
      I('tmathml-a-st', 460, 188, ['上昇幅', 'z スコア', 'p 値', '95% 区間', '必要人数 / 群'].map(function (h, k) {
        return '<div class="field"><i>' + h + '</i><b id="' + aF[k] + '">–</b></div>';
      }).join(''), { w: 320, cls: 'card blue tmathml-node hidden' }) +
      T.note('tmathml-a-n', 20, 236, 220, '–', 'gray') +
      T.moral('tmathml-a-moral', 398, '区間が 0 を越えるまで、上昇は勝ちではない'),
    steps: [
      { line: [2, 3], say: '<b>Sakura Mart</b> は新しいレコメンドウィジェットを 1 群 5,000 人でテストしました：ウィジェットなしで <b>200</b> 件、ありで <b>230</b> 件の購入。PM は今日リリースしたがっています。', run: function (a) {
        aPaint(a, aTable(2) + 'tmathml-a-n'); aStats(a, 0);
        aNote(a, 'amber', '「転換率 +15%！リリースしよう」。本当の効果か、それとも運か？');
      }, wait: 3800 },
      { line: [3, 4], say: '転換率：<b>4.0%</b> 対 <b>4.6%</b>。+0.6 パーセントポイント、相対的には +15% です。小さな率の相対値はいつも大きく見えます。', run: function (a) {
        aPaint(a, aBars + aTable(3) + aStats(a, 1) + 'tmathml-a-n');
        aNote(a, 'gray', '両方を報告：絶対値 +0.6 ポイント、相対値 +15%。');
      }, wait: 3600 },
      { line: [5, 6], say: 'どちらの率にも不確かさがあります。<b>標準誤差</b> √(p(1 − p) ÷ n) は A で約 0.28 ポイント、B で約 0.30 ポイント。ひげは ±1.96 SE を示し、<b>重なって</b>います。', run: function (a) {
        aPaint(a, aBars + 'tmathml-a-wa tmathml-a-wb ' + aTable(4) + aStats(a, 1) + 'tmathml-a-n');
        aNote(a, 'blue', '別の 5,000 人なら少し違う率になるでしょう。標準誤差はその揺れです。');
      }, wait: 3800 },
      { line: [8, 9, 10], say: '差にも独自の標準誤差があり、約 <b>0.41 ポイント</b>です。上昇幅は 0.6 ÷ 0.41 ≈ 標準誤差 <b>1.48</b> 個分。これが z スコアです。', run: function (a) {
        aPaint(a, aBars + 'tmathml-a-wa tmathml-a-wb ' + aTable(4) + aStats(a, 2) + 'tmathml-a-n');
        aNote(a, 'blue', 'プールした率 4.3%：SE = √(0.043 × 0.957 × 2 ÷ 5,000) ≈ 0.41 ポイント。');
      }, wait: 3800 },
      { line: [11, 12], say: 'ウィジェットに効果がなければ、z はこの釣鐘型の曲線に従います。±1.48 以上外れた結果は <b>14%</b> の確率で起こります：p ≈ 0.14 で、通常の 0.05 を上回ります。', run: function (a) {
        aPaint(a, aBars + 'tmathml-a-wa tmathml-a-wb ' + aBell + aTable(4) + aStats(a, 3));
      }, wait: 4000 },
      { line: [14, 15, 16], say: '上昇幅の <b>95% 区間</b>は −0.20〜+1.40 ポイント。0 も大きな改善も含むので、テストは<b>結論が出ていません</b>。これは「効果なし」とは違います。', run: function (a) {
        aPaint(a, aBars + 'tmathml-a-wa tmathml-a-wb ' + aCI + aBell + aTable(4) + aStats(a, 4));
      }, wait: 4200 },
      { line: [18, 19, 20, 21], say: '+0.6 ポイントを確実に検出するには何人必要でしょう？検出力 80%、有意水準 5% なら 1 群<b>約 17,940 人</b>。18,000 人で計画します。', run: function (a) {
        aPaint(a, aBars + aCI + aTable(4) + aStats(a, 5) + 'tmathml-a-n');
        aNote(a, 'purple', '検出力 = その大きさの本当の効果を検出できる確率。1 群 5,000 人では小さすぎました。');
      }, wait: 4000 },
      { line: [12], say: '毎日<b>のぞき見</b>して、最初に p &lt; 0.05 になった時点で止めてはいけません。偽陽性率が 5% をはるかに超えます。先にサンプルサイズを決めるか、逐次検定の方法を使います。', run: function (a) {
        aPaint(a, aBars + aCI + aTable(4) + aStats(a, 5) + 'tmathml-a-n');
        aNote(a, 'red', '見るたびに、ノイズが線を越えるチャンスがまた 1 回増えます。');
      }, wait: 4000 },
      { line: [22], say: '推奨：テストを続ける。1 群 1 日 1,500 人なら、18,000 人まで <b>12 日</b>。平日と週末の両方が入るよう、まる 2 週間実施します。', run: function (a) {
        aPaint(a, aBars + aCI + aTable(4) + aStats(a, 5) + 'tmathml-a-n');
        aNote(a, 'green', '判断メモ：「有望だが未証明。14 日目に再評価」');
      }, wait: 4000 },
      { line: [15, 16], say: '上昇幅、区間、検出力：リリース前に 3 つすべてを読む。', run: function (a) {
        aPaint(a, aBars + aCI + aTable(4) + aStats(a, 5) + 'tmathml-a-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fraud-base-rates': {
      facts: [
        ['基準率', '検査の前に、その事象がどれだけ多いか：ここでは P(不正) = 1%'],
        ['再現率（感度）', '検知 ÷ 本物のケース全体 = TP ÷ (TP + FN)'],
        ['適合率', '本物のケース ÷ アラート全体 = TP ÷ (TP + FP) = P(不正 | フラグ)'],
        ['偽陽性率', 'FP ÷ 陰性全体。大きな集団に小さな率がかかると誤検知が多くなる'],
        ['ベイズの定理', 'P(A | B) = P(B | A) × P(A) ÷ P(B)']
      ],
      pitfalls: [
        'まれな事象で正解率を示す：ここでは「常にいいえ」だけで 99% になる。',
        '誤りの種類ごとに値段を付けず、適合率か再現率だけでしきい値を選ぶ。',
        'バランスを取ったサンプル（不正 50%）でテストし、不正が 1% の本番でも同じ適合率を期待する。'
      ],
      uses: [
        '不正、スパム、侵入のアラート、医療のスクリーニングなど、事象がまれな場面。',
        '審査チームの規模を決める：1 日のアラート = 選んだしきい値での TP + FP。',
        '適合率–再現率曲線やコスト曲線で、ビジネス側と動作点を選ぶ。'
      ],
      interview: [
        { q: 'ある検査は、1,000 人に 1 人がかかる病気に対して感度 99%、特異度 99% です。陽性が本物である確率は？', a: '100,000 人のうち、100 人がかかっていて 99 人が陽性。99,900 人はかかっておらず 999 人が陽性。P(本物 | 陽性) = 99 ÷ (99 + 999) ≈ 9%。' },
        { q: '不正検知モデルのアラートのしきい値はどう選びますか？', a: '不正の見逃しと審査のコスト（と顧客への負担）を見積もり、現在の基準率でしきい値ごとの 1 日の期待コストを計算し、チームの処理能力に収まる最も安いものを選び、不正率が変わったら見直します。' }
      ]
    },
    'nan-loss-incident': {
      facts: [
        ['nan', '「数ではない」：0 × inf、inf − inf、0 ÷ 0 の結果。後のすべての演算に広がる'],
        ['inf', 'オーバーフロー（float64 は約 1.8 × 10³⁰⁸ 超、float16 は 65,504 超）や log(0) で浮動小数点数がなる値'],
        ['発散', '損失が毎ステップ一定の倍率で増える：曲率に対して学習率が大きすぎる'],
        ['勾配クリッピング', '‖g‖ &gt; c なら g × c ÷ ‖g‖ を使う：向きを保ち、長さを制限する'],
        ['np.isfinite', '普通の数なら True、nan、inf、−inf なら False']
      ],
      pitfalls: [
        '同じ設定でジョブを再起動して祈る：決定的な原因ならまた起きる。',
        '損失関数や背後の単位の誤りを直さず、nan を出す行を削除する。',
        '勾配クリッピングを加えたきり、なぜ勾配が巨大だったのかを調べない。'
      ],
      uses: [
        '学習ループの標準的なガード：損失が有限でなければ止め、問題のバッチを保存する。',
        'ステップごとの損失と勾配ノルムのダッシュボードがあれば、発散を早く見つけられる。',
        '混合精度学習では、float16 の範囲に収めるために損失スケーリングを使う。'
      ],
      interview: [
        { q: '数百ステップ後に損失が nan になりました。どうデバッグしますか？', a: '最初に非有限になったステップとテンソルを探し（異常検知、または損失と勾配の周りの assert）、そのバッチを調べ、よくある原因を確認します：学習率、損失の log(0) やゼロ除算、exp のオーバーフロー、不正な入力値。原因を直し、ガードを加えます。' },
        { q: '勾配クリッピングは何をし、いつ役立ちますか？', a: 'ノルムが上限を超えたとき勾配を縮めるので、1 つの異常なバッチが重みを遠くへ飛ばせなくなります。RNN や Transformer でよく使われますが、不正なデータの修正の代わりにはなりません。' }
      ]
    },
    'ab-test-uplift': {
      facts: [
        ['標準誤差（率）', '√(p(1 − p) ÷ n)：測定した率の典型的な揺れ'],
        ['z スコア', '差 ÷ その標準誤差：「効果なし」から標準誤差何個分離れているか'],
        ['p 値', '本当の効果がないとしたら、少なくともこれほど極端な結果が出る確率'],
        ['95% 区間', '推定値 ± 1.96 SE：データと矛盾しない効果の範囲'],
        ['検出力', 'ある大きさの効果を検出できる確率。80% がよく使われる目標']
      ],
      pitfalls: [
        'p が初めて 0.05 を下回った日にテストを止める（のぞき見）。',
        '区間にまだ大きな改善が含まれているのに、「有意でない」を「効果なし」と読む。',
        'まる 1 週間に満たない期間でテストし、平日と週末の訪問者が偏って混ざる。'
      ],
      uses: [
        'プロダクトや価格の実験、レコメンドやランキングの変更。',
        '同じテストセットで 2 つのモデルをオフラインで比べるときも、ノイズについて同じ考え方が必要。',
        'テスト開始前に、検出力の計算でトラフィックと期間を計画する。'
      ],
      interview: [
        { q: 'A/B テストで +15%、p = 0.14 が出ました。どう提案しますか？', a: 'この証拠ではリリースしないことです。95% 区間に 0 が含まれるので、効果はノイズかもしれません。意味のある最小の上昇幅を検出するのに必要なサンプルサイズを見積もり、のぞき見せずにその規模までテストしてから判断します。' },
        { q: 'のぞき見で偽陽性が増えるのはなぜですか？', a: '見るたびに、偶然のノイズが有意の線を越えるチャンスがまた生まれます。最初に越えた時点で止めると、1 回ごとに 5% の誤り率が、全体ではずっと高い率になります。' }
      ]
    }
  });
})();
