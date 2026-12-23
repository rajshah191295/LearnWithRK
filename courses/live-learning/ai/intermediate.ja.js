/* AI & Machine Learning track — Intermediate lessons: logistic regression, naive Bayes,
 * support vector machines and PCA. Stage is 800 x 450 px. Step `line` numbers are 0-indexed
 * lines of `code`. Every number on stage is computed from the fixed data below (a check throws
 * if it drifts), and every step sets its end state explicitly so fast-forward (a.instant) lands
 * on the same picture as live playback. CSS: intermediate.css (every class and id prefixed dai-m-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var X = 'dai-m-';
  /* 'a b c' -> 'dai-m-a dai-m-b dai-m-c' */
  var q = function (s) { return String(s).trim().split(/\s+/).map(function (k) { return X + k; }).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return X + p + k; }).join(' '); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var moral = function (id, text) { return I(X + id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* number -> text with a real minus sign */
  var num = function (v, d) {
    var s = v.toFixed(d === undefined ? 2 : d);
    if (/^-0\.?0*$/.test(s)) s = s.slice(1);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  var seg = function (x1, y1, x2, y2) { return 'M ' + f1(x1) + ' ' + f1(y1) + ' L ' + f1(x2) + ' ' + f1(y2); };
  /* an SVG path whose geometry lives in CSS `d`, so it can transition between states */
  var pth = function (id, d, cls, arrow) {
    return '<path id="' + X + id + '" class="' + cls + '" d="' + d + '" style=\'d: path("' + d + '")\'' +
      (arrow ? ' marker-end="url(#m-arrow)"' : '') + '/>';
  };
  var setD = function (a, id, d) { a.css(X + id, 'd', 'path("' + d + '")'); };
  var on = function (a, s) { a.rm(q(s), 'dai-m-off'); };
  var off = function (a, s) { a.add(q(s), 'dai-m-off'); };
  /* a round dot item, positioned by its centre */
  var dot = function (id, x, y, s, cls, html) { return I(X + id, x - s / 2, y - s / 2, html || '', { w: s, h: s, cls: 'dai-m-dot ' + cls }); };
  var place = function (a, id, x, y, s) { a.move(X + id, x - s / 2, y - s / 2); };
  var field = function (label, id, val) { return '<div class="field"><i>' + label + '</i><b id="' + X + id + '">' + val + '</b></div>'; };

  var S = [];

  /* ======================= 1. Logistic regression ======================= */
  var LR_X = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
  var LR_Y = [0, 0, 0, 0, 1, 0, 1, 1, 1, 1];
  var LR_N = LR_X.length;
  var sig = function (z) { return 1 / (1 + Math.exp(-z)); };
  var LR_EP = [0, 1, 10, 100, 1000];
  /* real batch gradient descent (lr = 0.5), recording the epochs above */
  var LR = (function () {
    var w = 0, b = 0, out = [];
    var rec = function (e) {
      var L = 0;
      LR_X.forEach(function (x, i) { var p = sig(w * x + b); L -= LR_Y[i] * Math.log(p) + (1 - LR_Y[i]) * Math.log(1 - p); });
      out.push({ e: e, w: w, b: b, L: L / LR_N });
    };
    for (var e = 0; e <= 1000; e++) {
      if (LR_EP.indexOf(e) >= 0) rec(e);
      var gw = 0, gb = 0;
      LR_X.forEach(function (x, i) { var p = sig(w * x + b); gw += (p - LR_Y[i]) * x; gb += p - LR_Y[i]; });
      w -= 0.5 * gw / LR_N; b -= 0.5 * gb / LR_N;
    }
    return out;
  })();
  var LR_F = LR[LR.length - 1];
  var LR_BD = -LR_F.b / LR_F.w;
  var LR_NEW = 3.2, LR_PNEW = sig(LR_F.w * LR_NEW + LR_F.b);
  var LR_WRONG = range(LR_N).filter(function (i) { return (sig(LR_F.w * LR_X[i] + LR_F.b) >= 0.5 ? 1 : 0) !== LR_Y[i]; });
  if (num(LR_F.w) !== '2.48' || num(LR_F.b) !== '−6.80' || num(LR_F.L) !== '0.25' || num(LR[1].w) !== '0.29' ||
      num(LR[1].L) !== '0.62' || num(LR[3].L) !== '0.30' || num(LR[0].L) !== '0.69' || num(LR_BD) !== '2.74' ||
      num(LR_PNEW) !== '0.76' || LR_WRONG.join() !== '4,5') throw new Error('logistic-regression: data');
  var lx = function (h) { return 70 + h * 76; };
  var ly = function (p) { return 330 - p * 240; };
  var lrCurve = function (s) {
    var d = '';
    for (var k = 0; k <= 44; k++) { var h = k * 0.125; d += (d ? ' L ' : 'M ') + f1(lx(h)) + ' ' + f1(ly(sig(s.w * h + s.b))); }
    return d;
  };
  var lrErr = function (s, i) { return seg(lx(LR_X[i]), ly(LR_Y[i]), lx(LR_X[i]), ly(sig(s.w * LR_X[i] + s.b))); };
  var lrState = function (a, k, withLoss) {
    var s = LR[k];
    setD(a, 'lr-cv', lrCurve(s));
    range(LR_N).forEach(function (i) { setD(a, 'lr-e' + i, lrErr(s, i)); });
    a.set(q('lr-ep'), String(s.e)); a.set(q('lr-w'), num(s.w)); a.set(q('lr-b'), num(s.b));
    if (withLoss) a.set(q('lr-l'), num(s.L));
  };
  S.push({
    level: 'mid', id: 'logistic-regression', title: 'ロジスティック回帰', pillar: '分類', file: 'logistic.py',
    tag: '直線のスコアを <b>sigmoid</b> に通して確率にし、<b>対数損失（log loss）</b>を最小化して当てはめます。',
    code: [
      'import numpy as np',
      '',
      'hours = np.array([0.5, 1, 1.5, 2, 2.5,',
      '                  3, 3.5, 4, 4.5, 5])',
      'passed = np.array([0, 0, 0, 0, 1,',
      '                   0, 1, 1, 1, 1])',
      '',
      'def sigmoid(z):            # into (0, 1)',
      '    return 1 / (1 + np.exp(-z))',
      '',
      'w, b, lr = 0.0, 0.0, 0.5',
      'for epoch in range(1000):',
      '    p = sigmoid(w * hours + b)  # P(pass)',
      '    loss = -np.mean(',
      '        passed * np.log(p)',
      '        + (1 - passed) * np.log(1 - p))',
      '    err = p - passed',
      '    w -= lr * np.mean(err * hours)',
      '    b -= lr * np.mean(err)',
      '',
      'print(w, b)            # 2.48 -6.80',
      'boundary = -b / w      # 2.74 hours',
      'sigmoid(w * 3.2 + b)   # 0.76 -> pass'
    ].join('\n'),
    html: svg(
      '<path class="dai-m-axis" d="M 56 330 L 496 330 M 70 342 L 70 76"/>' +
      pth('lr-half', seg(70, ly(0.5), 488, ly(0.5)), 'dai-m-guide dai-m-off') +
      pth('lr-bd', seg(lx(LR_BD), 80, lx(LR_BD), 330), 'dai-m-bound dai-m-off') +
      range(LR_N).map(function (i) { return pth('lr-e' + i, lrErr(LR[0], i), 'dai-m-err dai-m-off'); }).join('') +
      pth('lr-cv', lrCurve(LR[0]), 'dai-m-curve purple dai-m-off')
    ) +
      I(X + 'lr-ax', 446, 354, '時間', { cls: 'label' }) +
      I(X + 'lr-ay', 30, 52, 'P(pass)', { cls: 'label' }) +
      [0, 1, 2, 3, 4, 5].map(function (h) { return I(X + 'lr-t' + h, lx(h) - 12, 338, String(h), { w: 24, cls: 'dai-m-tick' }); }).join('') +
      [[0, '0'], [0.5, '0.5'], [1, '1']].map(function (t, k) { return I(X + 'lr-p' + k, 30, ly(t[0]) - 7, t[1], { w: 32, cls: 'dai-m-tick dai-m-right' }); }).join('') +
      I(X + 'lr-leg', 96, 12, '<span class="chip green">合格 = 1</span> <span class="chip red">不合格 = 0</span>', { cls: 'hidden' }) +
      LR_X.map(function (h, i) { return dot('lr-d' + i, lx(h), ly(LR_Y[i]), 16, (LR_Y[i] ? 'green' : 'red') + ' hidden'); }).join('') +
      I(X + 'lr-bl', lx(LR_BD) - 70, 56, '境界 ' + num(LR_BD) + ' h', { w: 140, cls: 'dai-m-tag amber hidden' }) +
      dot('lr-new', lx(LR_NEW), ly(LR_PNEW), 20, 'dai-m-star purple hidden') +
      I(X + 'lr-panel', 520, 36, '<div class="hd">p = σ(w·x + b)</div>' +
        field('エポック', 'lr-ep', '0') + field('w', 'lr-w', '0.00') + field('b', 'lr-b', '0.00') + field('対数損失', 'lr-l', '?'),
        { w: 250, cls: 'card blue hidden' }) +
      I(X + 'lr-sig', 520, 230, '<div class="hd">σ(z) = 1 / (1 + e<sup>−z</sup>)</div>' +
        [-4, 0, 4].map(function (z) { return field('σ(' + num(z, 0) + ')', 'lr-s' + (z + 4), num(sig(z))); }).join(''),
        { w: 250, cls: 'card purple hidden' }) +
      I(X + 'lr-pred', 520, 230, '<div class="hd">新しい学生</div>' +
        field('時間', 'lr-nh', String(LR_NEW)) + field('P(pass)', 'lr-np', num(LR_PNEW)) + field('予測', 'lr-nv', '合格'),
        { w: 250, cls: 'card purple hidden' }) +
      moral('lr-moral', 'ロジスティック回帰：線形スコアを確率に押し込める'),
    steps: [
      { line: [2, 3, 4, 5], say: '10 人の学生：勉強時間と、それぞれが<b>合格</b>（1）したか不合格（0）だったか。', run: function (a) {
        a.show(ids('lr-d', LR_N) + ' ' + q('lr-leg'));
      }, wait: 2300 },
      { line: [7, 8], say: '直線は 0 を下回ったり 1 を超えたりします。<b>sigmoid</b> は任意のスコア z を 0 と 1 の間の確率に押し込めます。', run: function (a) {
        a.show(q('lr-sig'));
      }, wait: 2800 },
      { line: [10, 11, 12], say: 'w = 0、b = 0 から始めます。曲線は <b>0.5</b> で平らで、どの学生にとってもコイン投げと同じです。', run: function (a) {
        a.show(q('lr-panel')); on(a, 'lr-cv lr-half'); lrState(a, 0, false);
      }, wait: 2600 },
      { line: [13, 14, 15], say: '<b>対数損失</b>は自信満々の間違いを強く罰します。p = 0.5 では、どの学生も −log 0.5 = <b>' + num(LR[0].L) + '</b>.', run: function (a) {
        on(a, range(LR_N).map(function (i) { return 'lr-e' + i; }).join(' '));
        a.set(q('lr-l'), num(LR[0].L));
      }, wait: 2900 },
      { line: [16, 17, 18], say: '勾配は (p − y) × x の平均です。1 ステップで曲線が傾きます：w = ' + num(LR[1].w) + '、損失 ' + num(LR[1].L) + '.', run: function (a) {
        lrState(a, 1, true);
      }, wait: 2800 },
      { line: [11, 12, 16, 17, 18], say: '10 エポック、さらに 100 エポック後には、曲線が急になって右へずれます。損失は次の値まで下がります： ' + num(LR[3].L) + '.', run: function (a) {
        lrState(a, 2, true);
        a.later(1100, function () { lrState(a, 3, true); });
      }, wait: 3000 },
      { line: 20, say: '1000 エポック後：w = ' + num(LR_F.w) + ', b = ' + num(LR_F.b) + '、損失 ' + num(LR_F.L) + '。2 人の学生が重なっているため、損失は 0 まで下がりません。', run: function (a) {
        lrState(a, 4, true); tone(a, q('lr-panel'), 'green');
      }, wait: 3000 },
      { line: 21, say: '<b>決定境界</b>は p = 0.5 となる位置です：x = −b / w = <b>' + num(LR_BD) + ' 時間</b>。 ' + (LR_N - LR_WRONG.length) + ' / ' + LR_N + ' 人の学生が正しい側に入ります。', run: function (a) {
        off(a, range(LR_N).map(function (i) { return 'lr-e' + i; }).join(' '));
        on(a, 'lr-bd'); a.show(q('lr-bl'));
        LR_WRONG.forEach(function (i) { a.add(X + 'lr-d' + i, 'dai-m-wrong'); });
      }, wait: 3200 },
      { line: 22, say: '新しい学生の勉強時間は ' + LR_NEW + ' 時間：σ(' + num(LR_F.w) + ' × ' + LR_NEW + ' − ' + num(-LR_F.b) + ') = <b>' + num(LR_PNEW) + '</b> なので、<b>合格</b>と予測します。', run: function (a) {
        a.hide(q('lr-sig')); a.show(q('lr-pred lr-new')); a.flash(q('lr-new'));
      }, wait: 3000 },
      { say: '名前に「回帰」とあっても<b>分類器</b>です。確率を出力し、しきい値は自分で選びます。', run: function (a) {
        a.show(q('lr-moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Naive Bayes ======================= */
  var NB_W = ['free', 'win', 'money', 'meeting', 'report', 'lunch'];
  var NB_S = [8, 5, 6, 1, 0, 0];               /* word counts in 40 spam emails */
  var NB_H = [1, 0, 1, 7, 6, 5];               /* word counts in 60 ham emails */
  var NB_DOCS = [40, 60];
  var NB_MSG = [1, 2, 3];                      /* "win money meeting" as word indexes */
  var sum = function (v) { return v.reduce(function (s, x) { return s + x; }, 0); };
  var NB_V = NB_W.length, NB_TS = sum(NB_S), NB_TH = sum(NB_H);
  var NB_PS = NB_DOCS[0] / sum(NB_DOCS), NB_PH = NB_DOCS[1] / sum(NB_DOCS);
  var nbP = function (c, tot) { return (c + 1) / (tot + NB_V); };
  var NB_LS = NB_S.map(function (c) { return nbP(c, NB_TS); });
  var NB_LH = NB_H.map(function (c) { return nbP(c, NB_TH); });
  var NB_SS = NB_MSG.reduce(function (s, i) { return s * NB_LS[i]; }, NB_PS);
  var NB_SH = NB_MSG.reduce(function (s, i) { return s * NB_LH[i]; }, NB_PH);
  var NB_POST = NB_SS / (NB_SS + NB_SH);
  if (NB_TS !== 20 || NB_TH !== 20 || NB_SS.toFixed(5) !== '0.00191' || NB_SH.toFixed(5) !== '0.00055' ||
      num(NB_POST) !== '0.78' || num(Math.log(NB_SS)) !== '−6.26' || num(Math.log(NB_SH)) !== '−7.51' || NB_H[1] !== 0) throw new Error('naive-bayes: data');
  var nbRow = function (i) {
    return I(X + 'nb-r' + i, 30, 78 + i * 36,
      '<b class="dai-m-nw">' + NB_W[i] + '</b>' +
      '<span class="dai-m-nc">' + NB_S[i] + '</span><span class="dai-m-np" id="' + X + 'nb-ps' + i + '">–</span>' +
      '<span class="dai-m-nc">' + NB_H[i] + '</span><span class="dai-m-np" id="' + X + 'nb-ph' + i + '">–</span>',
      { w: 380, h: 30, cls: 'dai-m-nrow gray hidden' });
  };
  var nbEq = function (prior, L) { return num(prior) + ' × ' + NB_MSG.map(function (i) { return L[i].toFixed(3); }).join(' × '); };
  S.push({
    level: 'mid', id: 'naive-bayes', title: 'ナイーブベイズ', pillar: '分類', file: 'spam_filter.py',
    tag: 'クラスごとに単語を数え、<b>ベイズの定理</b>と「ナイーブな」独立性の仮定で新しいメッセージを採点します。',
    code: [
      'from collections import Counter',
      'import math',
      '',
      '# word counts in 40 spam, 60 ham emails',
      'spam = Counter(free=8, win=5, money=6,',
      '               meeting=1)',
      'ham = Counter(free=1, money=1, meeting=7,',
      '              report=6, lunch=5)',
      'vocab = set(spam) | set(ham)  # 6 words',
      'prior = {"spam": 0.4, "ham": 0.6}',
      '',
      'def p_word(w, counts):        # Laplace',
      '    total = sum(counts.values())',
      '    return ((counts[w] + 1)',
      '            / (total + len(vocab)))',
      '',
      'def score(msg, cls, counts):',
      '    s = math.log(prior[cls])',
      '    for w in msg.split():     # naive',
      '        s += math.log(p_word(w, counts))',
      '    return s',
      '',
      'msg = "win money meeting"',
      's = score(msg, "spam", spam)',
      'h = score(msg, "ham", ham)',
      'p_spam = 1 / (1 + math.exp(h - s))  # 0.78',
      'print("spam" if s > h else "ham")'
    ].join('\n'),
    html:
      I(X + 'nb-head', 30, 40, '<b class="dai-m-nw">単語</b><span class="dai-m-nc">spam</span><span class="dai-m-np">P(w|spam)</span>' +
        '<span class="dai-m-nc">ham</span><span class="dai-m-np">P(w|ham)</span>', { w: 380, h: 30, cls: 'dai-m-nrow dai-m-nhead hidden' }) +
      range(NB_V).map(nbRow).join('') +
      I(X + 'nb-tot', 30, 78 + NB_V * 36, '<b class="dai-m-nw">合計</b><span class="dai-m-nc">' + NB_TS + '</span><span class="dai-m-np"></span>' +
        '<span class="dai-m-nc">' + NB_TH + '</span><span class="dai-m-np"></span>', { w: 380, h: 30, cls: 'dai-m-nrow dai-m-nhead hidden' }) +
      I(X + 'nb-pri', 30, 338, '<span class="chip red">P(spam) = ' + num(NB_PS) + '</span> <span class="chip green">P(ham) = ' + num(NB_PH) + '</span>', { cls: 'hidden' }) +
      I(X + 'nb-msg', 440, 30, '<div class="hd">新しいメール</div><div class="row">' +
        NB_MSG.map(function (i) { return '<span class="chip amber">' + NB_W[i] + '</span>'; }).join('') + '</div>', { w: 330, cls: 'card amber hidden' }) +
      I(X + 'nb-cs', 440, 122, '<div class="hd">spam スコア</div><div class="dai-m-eq">' + nbEq(NB_PS, NB_LS) + '</div>' +
        '<div class="dai-m-eq">= <b>' + NB_SS.toFixed(5) + '</b></div>', { w: 330, cls: 'card red hidden' }) +
      I(X + 'nb-ch', 440, 212, '<div class="hd">ham スコア</div><div class="dai-m-eq">' + nbEq(NB_PH, NB_LH) + '</div>' +
        '<div class="dai-m-eq">= <b>' + NB_SH.toFixed(5) + '</b></div>', { w: 330, cls: 'card green hidden' }) +
      I(X + 'nb-zero', 440, 302, '+1 なしの場合：P(win | ham) = 0 / ' + NB_TH + ' = <b>0</b>。ham のスコアは 0 になり、1 つの単語がすべてを決めてしまいます。',
        { w: 330, cls: 'dai-m-note red hidden' }) +
      I(X + 'nb-post', 440, 302, '<div class="hd">P(class | email)</div>' +
        '<div class="dai-m-brow"><i>spam</i><span class="dai-m-bar red"><i id="' + X + 'nb-bs"></i></span><b>' + num(NB_POST) + '</b></div>' +
        '<div class="dai-m-brow"><i>ham</i><span class="dai-m-bar green"><i id="' + X + 'nb-bh"></i></span><b>' + num(1 - NB_POST) + '</b></div>',
        { w: 330, cls: 'card purple hidden' }) +
      I(X + 'nb-log', 30, 338, '実際には<b>対数</b>を足します： ' + num(Math.log(NB_SS)) + ' (spam) 対 ' + num(Math.log(NB_SH)) + ' (ham)。アンダーフローしません。',
        { w: 380, cls: 'dai-m-note blue hidden' }) +
      moral('nb-moral', 'ナイーブベイズ：数えて、尤度を掛け合わせ、事後確率が大きいほうを選ぶ'),
    steps: [
      { line: [3, 4, 5, 6, 7], say: '学習は<b>数える</b>だけです：spam 40 通と ham 60 通で、各単語が何回出たか。', run: function (a) {
        a.show(q('nb-head nb-tot') + ' ' + ids('nb-r', NB_V));
      }, wait: 2600 },
      { line: 9, say: '<b>事前確率</b>はメールの通数から求めます：P(spam) = ' + num(NB_PS) + '、P(ham) = ' + num(NB_PH) + '.', run: function (a) {
        a.show(q('nb-pri'));
      }, wait: 2400 },
      { line: [11, 12, 13, 14], say: '各単語の尤度は (出現数 + 1) / (' + NB_TS + ' + ' + NB_V + ') です。この +1、<b>ラプラススムージング</b>により、どの単語も確率 0 になりません。', run: function (a) {
        range(NB_V).forEach(function (i) { a.set(X + 'nb-ps' + i, NB_LS[i].toFixed(3)); a.set(X + 'nb-ph' + i, NB_LH[i].toFixed(3)); });
      }, wait: 3000 },
      { line: 22, say: '新しいメール「win money meeting」が届きました。関係するのはこの 3 単語だけです。', run: function (a) {
        a.show(q('nb-msg'));
        range(NB_V).forEach(function (i) {
          if (NB_MSG.indexOf(i) >= 0) { tone(a, X + 'nb-r' + i, 'amber'); a.rm(X + 'nb-r' + i, 'dim'); }
          else a.add(X + 'nb-r' + i, 'dim');
        });
      }, wait: 2600 },
      { line: [16, 17, 18, 19], say: '「ナイーブ」とは単語を互いに独立とみなすことなので、単に掛け合わせます：spam = <b>' + NB_SS.toFixed(5) + '</b>.', run: function (a) {
        a.show(q('nb-cs'));
      }, wait: 3000 },
      { line: [16, 17, 18, 19], say: 'ham も同様に：<b>' + NB_SH.toFixed(5) + '</b>。「win」と「money」は ham ではまれです。', run: function (a) {
        a.show(q('nb-ch'));
      }, wait: 2800 },
      { line: [13, 14], say: '「win」は ham に一度も出てきません。+1 がなければ尤度は 0 になり、未知の単語 1 つでクラス全体が否定されてしまいます。', run: function (a) {
        a.show(q('nb-zero')); a.add(X + 'nb-ph1', 'dai-m-hot');
      }, wait: 3200 },
      { line: [23, 24, 25], say: '各スコアを合計で割り、足して 1 になるようにします：P(spam | email) = <b>' + num(NB_POST) + '</b>。判定：spam。', run: function (a) {
        a.hide(q('nb-zero')); a.rm(X + 'nb-ph1', 'dai-m-hot'); a.show(q('nb-post'));
        a.later(300, function () {
          a.css(X + 'nb-bs', 'width', (NB_POST * 100).toFixed(1) + '%');
          a.css(X + 'nb-bh', 'width', ((1 - NB_POST) * 100).toFixed(1) + '%');
        });
      }, wait: 3000 },
      { line: [17, 19, 26], say: '実際のメールには何百もの単語があり、小さな数を掛け続けると 0 にアンダーフローします。そこでコードでは<b>対数</b>を足します。', run: function (a) {
        a.hide(q('nb-pri')); a.show(q('nb-log'));
      }, wait: 3200 },
      { say: '学習が速く、少ないデータでも機能し、テキスト分類の強力なベースラインです。', run: function (a) {
        a.show(q('nb-moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Support vector machine ======================= */
  var SV_A = [[2, 3], [3, 2], [1, 2], [2, 1], [0.8, 3.4], [3.4, 0.6]];          /* class −1 (blue) */
  var SV_B = [[4, 3], [3, 4], [5, 4], [4, 5], [6, 3], [3, 6], [5.5, 5.5]];       /* class +1 (amber) */
  var SV_P = SV_A.map(function (p) { return { p: p, y: -1 }; }).concat(SV_B.map(function (p) { return { p: p, y: 1 }; }));
  var SV_W = [1, 1], SV_BIAS = -6;                                                /* hard-margin solution */
  var svF = function (p) { return SV_W[0] * p[0] + SV_W[1] * p[1] + SV_BIAS; };
  var SV_NORM = Math.hypot(SV_W[0], SV_W[1]);
  var SV_MARGIN = 2 / SV_NORM;
  var SV_SV = range(SV_P.length).filter(function (i) { return Math.abs(SV_P[i].y * svF(SV_P[i].p) - 1) < 1e-9; });
  var SV_OK = SV_P.every(function (s) { return s.y * svF(s.p) >= 1 - 1e-9; });
  /* two hand-picked separating lines a·x + b·y = c, and their gap to the nearest point */
  var SV_CAND = [[1, 0.6, 5], [0.6, 1, 5]];
  var svGap = function (l) {
    var n = Math.hypot(l[0], l[1]), sep = true, g = Infinity;
    SV_P.forEach(function (s) {
      var v = (l[0] * s.p[0] + l[1] * s.p[1] - l[2]) / n;
      if (v * s.y <= 0) sep = false;
      g = Math.min(g, Math.abs(v));
    });
    return sep ? g : -1;
  };
  var SV_GAPS = SV_CAND.map(svGap);
  var SV_Q = [6, 5], SV_O = [4.5, 4];                                             /* query point, blue outlier */
  var SV_HROWS = [[5, 4], [4, 3], [1, 2]].map(function (p) {
    var s = SV_P.filter(function (t) { return t.p[0] === p[0] && t.p[1] === p[1]; })[0];
    return { p: p, y: s.y, yf: s.y * svF(p), h: Math.max(0, 1 - s.y * svF(p)) };
  });
  var SV_OH = Math.max(0, 1 + svF(SV_O));
  if (!SV_OK || SV_SV.join() !== '0,1,6,7' || num(SV_MARGIN) !== '1.41' || num(SV_MARGIN / 2) !== '0.71' ||
      SV_GAPS.map(function (g) { return num(g); }).join() !== '0.34,0.34' || svF(SV_Q) !== 5 || svF(SV_O) !== 2.5 ||
      SV_OH !== 3.5 || SV_HROWS.some(function (r) { return r.h !== 0; })) throw new Error('svm: data');
  var SV_BOX = 7.5;
  var sx = function (x) { return 60 + x * 52; };
  var sy = function (y) { return 372 - y * 42; };
  /* clip the line a·x + b·y = c to the plot box [0, SV_BOX] x [0, SV_BOX] */
  var svLine = function (l) {
    var pts = [];
    var B = SV_BOX, add = function (x, y) { if (x >= -1e-9 && x <= B + 1e-9 && y >= -1e-9 && y <= B + 1e-9) pts.push([x, y]); };
    if (l[1]) { add(0, l[2] / l[1]); add(B, (l[2] - B * l[0]) / l[1]); }
    if (l[0]) { add(l[2] / l[0], 0); add((l[2] - B * l[1]) / l[0], B); }
    pts.sort(function (p, r) { return p[0] - r[0] || p[1] - r[1]; });
    var P0 = pts[0], P1 = pts[pts.length - 1];
    return seg(sx(P0[0]), sy(P0[1]), sx(P1[0]), sy(P1[1]));
  };
  var svBand = 'M ' + sx(5) + ' ' + sy(0) + ' L ' + sx(7) + ' ' + sy(0) + ' L ' + sx(0) + ' ' + sy(7) + ' L ' + sx(0) + ' ' + sy(5) + ' Z';
  var svRow = function (k, p, yf, h, cls) {
    return '<div class="dai-m-hrow ' + cls + '" id="' + X + 'sv-h' + k + '"><i>(' + p[0] + ', ' + p[1] + ')</i><span>y·f = ' + num(yf, 1) +
      '</span><b>' + num(h, 1) + '</b></div>';
  };
  S.push({
    level: 'mid', id: 'svm', title: 'サポートベクターマシン', pillar: '分類', file: 'svm.py',
    tag: '2 つのクラスを分けるすべての直線のうち、<b>マージンが最も広い</b>ものを選びます。それを決めるのは<b>サポートベクター</b>だけです。',
    code: [
      'import numpy as np',
      'from sklearn.svm import SVC',
      '',
      'X = np.array([[2, 3], [3, 2], [1, 2],',
      '    [2, 1], [0.8, 3.4], [3.4, 0.6],',
      '    [4, 3], [3, 4], [5, 4], [4, 5],',
      '    [6, 3], [3, 6], [5.5, 5.5]])',
      'y = np.array([-1] * 6 + [1] * 7)',
      '',
      'svm = SVC(kernel="linear", C=1000)',
      'svm.fit(X, y)',
      'w = svm.coef_[0]           # [1, 1]',
      'b = svm.intercept_[0]      # -6',
      'svm.support_vectors_       # 4 points',
      'margin = 2 / np.linalg.norm(w)  # 1.41',
      '',
      'def f(x):                  # signed score',
      '    return w @ x + b',
      'np.sign(f([6, 5]))         # +1 amber',
      '',
      'hinge = np.maximum(0, 1 - y * f(X.T))',
      '',
      '# outlier: soft margin allows violations',
      'soft = SVC(kernel="linear", C=0.1)'
    ].join('\n'),
    html: svg(
      '<path class="dai-m-axis" d="M ' + sx(0) + ' ' + sy(0) + ' L ' + sx(7.8) + ' ' + sy(0) + ' M ' + sx(0) + ' ' + sy(0) + ' L ' + sx(0) + ' ' + sy(7.8) + '"/>' +
      pth('sv-band', svBand, 'dai-m-band dai-m-off') +
      SV_CAND.map(function (l, k) { return pth('sv-c' + k, svLine(l), 'dai-m-cand dai-m-off'); }).join('') +
      pth('sv-m0', svLine([1, 1, 5]), 'dai-m-edge dai-m-off') +
      pth('sv-m1', svLine([1, 1, 7]), 'dai-m-edge dai-m-off') +
      pth('sv-line', svLine([1, 1, 6]), 'dai-m-sline dai-m-off')
    ) +
      I(X + 'sv-ax', sx(7.8) - 14, sy(0) + 4, 'x₁', { cls: 'label' }) +
      I(X + 'sv-ay', sx(0) - 6, sy(7.8) - 22, 'x₂', { cls: 'label' }) +
      I(X + 'sv-leg', 160, 14, '<span class="chip blue">クラス −1</span> <span class="chip amber">クラス +1</span>', { cls: 'hidden' }) +
      SV_P.map(function (s, i) { return dot('sv-d' + i, sx(s.p[0]), sy(s.p[1]), 16, (s.y < 0 ? 'blue' : 'amber') + ' hidden'); }).join('') +
      I(X + 'sv-la', sx(0.56) + 8, sy(7.4) - 9, 'A', { cls: 'dai-m-tag gray hidden' }) +
      I(X + 'sv-lb', sx(7.4) - 6, sy(0.56) - 30, 'B', { cls: 'dai-m-tag gray hidden' }) +
      dot('sv-q', sx(SV_Q[0]), sy(SV_Q[1]), 22, 'dai-m-star gray hidden', '?') +
      I(X + 'sv-ql', sx(SV_Q[0]) + 16, sy(SV_Q[1]) - 12, 'f = ' + svF(SV_Q) + ' → +1', { cls: 'dai-m-tag amber hidden' }) +
      dot('sv-o', sx(SV_O[0]), sy(SV_O[1]), 16, 'blue hidden') +
      I(X + 'sv-cand', 470, 40, '<div class="hd">最も近い点までの距離</div>' +
        '<div class="field"><i>直線 A</i><b>' + num(SV_GAPS[0]) + '</b></div>' +
        '<div class="field"><i>直線 B</i><b>' + num(SV_GAPS[1]) + '</b></div>' +
        '<div class="field hidden" id="' + X + 'sv-cw"><i>SVM: x₁ + x₂ = 6</i><b>' + num(SV_MARGIN / 2) + '</b></div>', { w: 300, cls: 'card gray hidden' }) +
      I(X + 'sv-panel', 470, 40, '<div class="hd">線形 SVM</div>' +
        field('w', 'sv-w', '[' + SV_W.join(', ') + ']') + field('b', 'sv-b', num(SV_BIAS, 0)) +
        field('マージン 2 / |w|', 'sv-mg', num(SV_MARGIN)) + field('サポートベクター', 'sv-n', String(SV_SV.length)), { w: 300, cls: 'card purple hidden' }) +
      I(X + 'sv-soft', 470, 40, '<div class="hd">ソフトマージン</div>' +
        '<div class="dai-m-eq">½|w|² + C · Σ hinge を最小化</div>' +
        '<div class="dai-m-li"><b>小さい C</b> マージンは広く、外れ値を許容</div>' +
        '<div class="dai-m-li"><b>大きい C</b> マージンは狭く、外れ値を追う（過学習）</div>', { w: 300, cls: 'card amber hidden' }) +
      I(X + 'sv-hinge', 470, 226, '<div class="hd">hinge = max(0, 1 − y·f)</div>' +
        SV_HROWS.map(function (r, k) { return svRow(k, r.p, r.yf, r.h, ''); }).join('') +
        svRow(3, SV_O, -svF(SV_O), SV_OH, 'red hidden'), { w: 300, cls: 'card blue hidden' }) +
      moral('sv-moral', 'SVM：クラス間で最も広い「道」を、サポートベクターが決める'),
    steps: [
      { line: [3, 4, 5, 6, 7], say: '2 つのクラスの点：青（−1）と琥珀（+1）。これらを分ける直線を求めます。', run: function (a) {
        a.show(ids('sv-d', SV_P.length) + ' ' + q('sv-leg'));
      }, wait: 2400 },
      { line: 9, say: '分ける直線はたくさんあります。直線 A も B も分けられますが、どちらも点からわずか <b>' + num(SV_GAPS[0]) + '</b> の距離しかありません。', run: function (a) {
        on(a, 'sv-c0 sv-c1'); a.show(q('sv-la sv-lb sv-cand'));
      }, wait: 2900 },
      { line: [9, 10, 11, 12], say: '<b>SVM</b> は両側に最も広い空きの「道」がとれる直線を選びます：x₁ + x₂ = 6、距離 <b>' + num(SV_MARGIN / 2) + '</b>.', run: function (a) {
        a.add(q('sv-c0 sv-c1 sv-la sv-lb'), 'dim'); a.show(q('sv-cw'));
        on(a, 'sv-band sv-m0 sv-m1 sv-line');
      }, wait: 3000 },
      { line: 13, say: '道の端にある ' + SV_SV.length + ' 個の点だけが重要です。これが<b>サポートベクター</b>です。ほかの点を動かしても直線は変わりません。', run: function (a) {
        off(a, 'sv-c0 sv-c1'); a.hide(q('sv-la sv-lb'));
        SV_SV.forEach(function (i) { a.add(X + 'sv-d' + i, 'dai-m-sv'); });
        range(SV_P.length).forEach(function (i) { if (SV_SV.indexOf(i) < 0) a.add(X + 'sv-d' + i, 'dai-m-faint'); });
      }, wait: 3000 },
      { line: 14, say: 'w = [1, 1]、b = −6 です。道の幅は 2 / |w| = <b>' + num(SV_MARGIN) + '</b> なので、学習では |w| をできるだけ小さく保ちます。', run: function (a) {
        a.hide(q('sv-cand')); a.show(q('sv-panel'));
      }, wait: 2900 },
      { line: [16, 17, 18], say: '分類するには f(x) = w·x + b の符号を見ます。(6, 5) なら 6 + 5 − 6 = <b>5</b> &gt; 0 なので琥珀です。', run: function (a) {
        a.rm(ids('sv-d', SV_P.length), 'dai-m-faint');
        a.show(q('sv-q sv-ql')); tone(a, q('sv-q'), 'amber'); a.text(q('sv-q'), '');
      }, wait: 2900 },
      { line: 20, say: '<b>ヒンジ損失</b> = max(0, 1 − y·f)。自分の側で道の外にある点のコストは 0 なので、ここでの損失は 0 です。', run: function (a) {
        a.show(q('sv-hinge'));
      }, wait: 3000 },
      { line: 22, say: '今度は青の<b>外れ値</b>が (4.5, 4) に現れます。もうどの直線でもデータを分けられません。そのヒンジ損失は 1 − (−2.5) = <b>' + num(SV_OH, 1) + '</b>.', run: function (a) {
        a.hide(q('sv-q sv-ql'));
        a.show(q('sv-o sv-h3')); a.add(q('sv-o'), 'dai-m-wrong'); a.flash(q('sv-o'));
      }, wait: 3200 },
      { line: 23, say: '<b>ソフトマージン</b>では違反ごとに C × hinge を支払います。C は、広くゆったりしたマージンとすべての点への適合とを調整するつまみです。', run: function (a) {
        a.hide(q('sv-panel')); a.show(q('sv-soft'));
      }, wait: 3200 },
      { say: 'カーネルを使えば、同じ考え方で曲がった境界も引けます。', run: function (a) {
        a.show(q('sv-moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. PCA ======================= */
  var PC_X = [[1.0, 1.4], [1.8, 1.6], [2.4, 2.9], [3.0, 2.6], [3.6, 4.1], [4.4, 3.7], [5.0, 5.2], [5.8, 5.5]];
  var PC_N = PC_X.length;
  var PC_M = [0, 1].map(function (j) { return PC_X.reduce(function (s, p) { return s + p[j]; }, 0) / PC_N; });
  var PC_C = (function () {
    var a = 0, b = 0, c = 0;
    PC_X.forEach(function (p) { var x = p[0] - PC_M[0], y = p[1] - PC_M[1]; a += x * x; b += x * y; c += y * y; });
    return [a / (PC_N - 1), b / (PC_N - 1), c / (PC_N - 1)];
  })();
  /* eigen-decomposition of the symmetric 2 x 2 matrix [[a, b], [b, c]] */
  var PC_TR = PC_C[0] + PC_C[2], PC_DET = PC_C[0] * PC_C[2] - PC_C[1] * PC_C[1];
  var PC_L1 = PC_TR / 2 + Math.sqrt(PC_TR * PC_TR / 4 - PC_DET), PC_L2 = PC_TR / 2 - Math.sqrt(PC_TR * PC_TR / 4 - PC_DET);
  var PC_V = (function () { var v = [PC_C[1], PC_L1 - PC_C[0]], n = Math.hypot(v[0], v[1]); return [v[0] / n, v[1] / n]; })();
  var PC_V2 = [-PC_V[1], PC_V[0]];
  var PC_Z = PC_X.map(function (p) { return (p[0] - PC_M[0]) * PC_V[0] + (p[1] - PC_M[1]) * PC_V[1]; });
  var PC_BACK = PC_Z.map(function (z) { return [PC_M[0] + z * PC_V[0], PC_M[1] + z * PC_V[1]]; });
  var PC_ERR = PC_X.reduce(function (s, p, i) { return s + Math.pow(p[0] - PC_BACK[i][0], 2) + Math.pow(p[1] - PC_BACK[i][1], 2); }, 0) / PC_N;
  var PC_R1 = PC_L1 / (PC_L1 + PC_L2);
  var pcPct = function (v) { return (v * 100).toFixed(1) + '%'; };
  if (num(PC_M[0]) !== '3.38' || num(PC_C[0]) !== '2.69' || num(PC_C[1]) !== '2.41' || num(PC_C[2]) !== '2.34' ||
      num(PC_L1) !== '4.93' || num(PC_L2) !== '0.10' || pcPct(PC_R1) !== '98.0%' || num(PC_V[0]) !== '0.73' || num(PC_V[1]) !== '0.68' ||
      num(PC_ERR) !== '0.09' || Math.abs(PC_ERR - PC_L2 * (PC_N - 1) / PC_N) > 1e-9 ||
      PC_Z.map(function (z) { return num(z); }).join() !== '−3.08,−2.36,−1.04,−0.80,0.66,0.97,2.43,3.22') throw new Error('pca: data');
  var px = function (x) { return 70 + x * 55; };
  var py = function (y) { return 370 - y * 55; };
  var pcAt = function (m, v, t) { return [m[0] + v[0] * t, m[1] + v[1] * t]; };
  var pcSeg = function (p, r) { return seg(px(p[0]), py(p[1]), px(r[0]), py(r[1])); };
  var PC_A1 = pcAt(PC_M, PC_V, 1.5 * Math.sqrt(PC_L1)), PC_A2 = pcAt(PC_M, PC_V2, 1.5 * Math.sqrt(PC_L2));
  S.push({
    level: 'mid', id: 'pca', title: '主成分分析', pillar: '教師なし学習', file: 'pca.py',
    tag: 'データを<b>分散が最大</b>の方向へ回転し、最初のいくつかだけを残して次元を減らします。',
    code: [
      'import numpy as np',
      '',
      'X = np.array([[1.0, 1.4], [1.8, 1.6],',
      '    [2.4, 2.9], [3.0, 2.6], [3.6, 4.1],',
      '    [4.4, 3.7], [5.0, 5.2], [5.8, 5.5]])',
      '',
      'mean = X.mean(axis=0)  # [3.375 3.375]',
      'Xc = X - mean             # centre',
      'C = Xc.T @ Xc / (len(X) - 1)  # covariance',
      'vals, vecs = np.linalg.eigh(C)',
      'order = vals.argsort()[::-1]',
      'vals, vecs = vals[order], vecs[:, order]',
      'print(vals)               # [4.93 0.10]',
      'print(vals / vals.sum())  # [0.98 0.02]',
      '',
      'pc1 = vecs[:, 0]       # ±[0.73 0.68]',
      'z = Xc @ pc1              # 8 numbers',
      'X_back = mean + np.outer(z, pc1)',
      'err = ((X - X_back) ** 2).sum(1).mean()'
    ].join('\n'),
    html: svg(
      '<path id="' + X + 'pc-axes" class="dai-m-axis" d="M 56 370 L 420 370 M 70 382 L 70 40"/>' +
      pth('pc-ch', pcSeg([PC_M[0], 0.2], [PC_M[0], 6.2]) + ' ' + pcSeg([0.2, PC_M[1]], [6.2, PC_M[1]]), 'dai-m-guide dai-m-off') +
      pth('pc-l1', pcSeg(pcAt(PC_M, PC_V, -3.9), pcAt(PC_M, PC_V, 3.9)), 'dai-m-pline dai-m-off') +
      PC_X.map(function (p, i) { return pth('pc-pr' + i, pcSeg(p, PC_BACK[i]), 'dai-m-err dai-m-off'); }).join('') +
      pth('pc-v1', pcSeg(PC_M, PC_A1), 'dai-m-vec purple dai-m-off', true) +
      pth('pc-v2', pcSeg(PC_M, PC_A2), 'dai-m-vec amber dai-m-off', true)
    ) +
      I(X + 'pc-ax', 410, 378, 'x₁', { cls: 'label' }) +
      I(X + 'pc-ay', 54, 16, 'x₂', { cls: 'label' }) +
      PC_X.map(function (p, i) { return dot('pc-d' + i, px(p[0]), py(p[1]), 16, 'blue hidden'); }).join('') +
      dot('pc-mean', px(PC_M[0]), py(PC_M[1]), 12, 'dai-m-star gray hidden') +
      I(X + 'pc-ml', px(PC_M[0]) + 10, py(PC_M[1]) + 4, '平均', { cls: 'dai-m-tag gray hidden' }) +
      I(X + 'pc-t1', px(PC_A1[0]) - 52, py(PC_A1[1]) - 12, 'PC1', { cls: 'dai-m-tag purple hidden' }) +
      I(X + 'pc-t2', px(PC_A2[0]) - 46, py(PC_A2[1]) - 22, 'PC2', { cls: 'dai-m-tag amber hidden' }) +
      I(X + 'pc-cov', 460, 30, '<div class="hd">共分散行列 C</div>' +
        '<div class="dai-m-mat"><span>' + num(PC_C[0]) + '</span><span>' + num(PC_C[1]) + '</span><span>' + num(PC_C[1]) + '</span><span>' + num(PC_C[2]) + '</span></div>',
        { w: 310, cls: 'card blue hidden' }) +
      I(X + 'pc-eig', 460, 140, '<div class="hd">固有値 = 分散</div>' +
        '<div class="dai-m-brow"><i>PC1 ' + num(PC_L1) + '</i><span class="dai-m-bar purple"><i id="' + X + 'pc-b1"></i></span><b>' + pcPct(PC_R1) + '</b></div>' +
        '<div class="dai-m-brow"><i>PC2 ' + num(PC_L2) + '</i><span class="dai-m-bar amber"><i id="' + X + 'pc-b2"></i></span><b>' + pcPct(1 - PC_R1) + '</b></div>' +
        '<div class="dai-m-eq">pc1 = [' + num(PC_V[0]) + ', ' + num(PC_V[1]) + ']</div>', { w: 310, cls: 'card purple hidden' }) +
      I(X + 'pc-z', 460, 262, '<div class="hd">z = Xc · pc1 (8 × 2 → 8 × 1)</div><div class="dai-m-zs">' +
        PC_Z.map(function (z) { return '<span>' + num(z) + '</span>'; }).join('') + '</div>', { w: 310, cls: 'card green hidden' }) +
      I(X + 'pc-back', 272, 292, '復元：平均 + z × pc1。平均誤差 <b>' + num(PC_ERR) + '</b>、捨てた分散の大きさです。',
        { w: 172, cls: 'dai-m-note green hidden' }) +
      moral('pc-moral', 'PCA：分散が最大の方向へ回転し、上位いくつかを残す'),
    steps: [
      { line: [2, 3, 4], say: '一緒に増える 2 つの特徴量を持つ 8 個のサンプル。各点を 1 つの数で表せるでしょうか？', run: function (a) {
        a.show(ids('pc-d', PC_N));
      }, wait: 2500 },
      { line: [6, 7], say: 'まずデータを<b>中心化</b>します：平均（' + num(PC_M[0]) + ', ' + num(PC_M[1]) + '）を引きます。新しい軸は平均で交わります。', run: function (a) {
        on(a, 'pc-ch'); a.show(q('pc-mean pc-ml')); a.add(q('pc-axes'), 'dai-m-faint');
      }, wait: 2700 },
      { line: 8, say: '<b>共分散行列</b>は特徴量がどう一緒に変動するかを示します：どちらの分散も約 2.5 で、共分散も大きく ' + num(PC_C[1]) + '.', run: function (a) {
        a.show(q('pc-cov'));
      }, wait: 2900 },
      { line: [9, 10, 11, 15], say: 'その<b>固有ベクトル</b>が主方向です。PC1 は点群に沿って伸び、PC2 はそれと直交します。', run: function (a) {
        a.hide(q('pc-ml'));
        on(a, 'pc-v1 pc-v2'); a.show(q('pc-t1 pc-t2 pc-eig'));
      }, wait: 2900 },
      { line: [12, 13], say: '各固有値はその方向の分散です：PC1 が全体の <b>' + pcPct(PC_R1) + '</b> を占め、PC2 はわずか ' + pcPct(1 - PC_R1) + '.', run: function (a) {
        a.css(X + 'pc-b1', 'width', pcPct(PC_R1)); a.css(X + 'pc-b2', 'width', pcPct(1 - PC_R1));
      }, wait: 2900 },
      { line: [15, 16], say: 'すべての点を PC1 の直線に<b>射影</b>します：直線へ垂線を下ろします。', run: function (a) {
        off(a, 'pc-ch'); on(a, 'pc-l1');
        on(a, range(PC_N).map(function (i) { return 'pc-pr' + i; }).join(' '));
      }, wait: 2700 },
      { line: 16, say: '各点は PC1 上の位置を表す 1 つの数 z になりました。8 × 2 個の値が 8 × 1 個になります。', run: function (a) {
        PC_BACK.forEach(function (r, i) { place(a, 'pc-d' + i, px(r[0]), py(r[1]), 16); });
        tone(a, ids('pc-d', PC_N), 'green');
        a.show(q('pc-z'));
      }, wait: 2900 },
      { line: [17, 18], say: '元に戻すには、平均 + z × pc1 で復元します。平均誤差は <b>' + num(PC_ERR) + '</b>：捨てた PC2 の分散とちょうど同じです。', run: function (a) {
        off(a, range(PC_N).map(function (i) { return 'pc-pr' + i; }).join(' '));
        a.show(q('pc-back'));
      }, wait: 3000 },
      { say: '先に特徴量をスケーリングしましょう。さもないと、単位が最も大きい特徴量が PC1 を独占します。', run: function (a) {
        a.show(q('pc-moral'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'logistic-regression': {
      facts: [
        ['モデル', '<code>p = σ(w·x + b)</code>、ただし <code>σ(z) = 1 / (1 + e<sup>−z</sup>)</code>'],
        ['損失', '対数損失（2 値交差エントロピー） <code>−[y·log p + (1 − y)·log(1 − p)]</code>'],
        ['勾配', '<code>(p − y)·x</code>。線形回帰と同じ形'],
        ['境界', '<code>w·x + b = 0</code> となる直線（超平面）'],
        ['多クラス', 'softmax 回帰：クラスごとに 1 つのスコアを出し、softmax をかける']
      ],
      pitfalls: [
        '回帰モデルとして読むこと：予測するのは数値ではなく、クラスの確率です。',
        '誤検知と見逃しのコストが大きく異なるのに、しきい値に 0.5 を使うこと。',
        '完全に分離できるデータでは w が際限なく大きくなります。L2 正則化を加えましょう。',
        'スケーリングしていない特徴量は勾配降下法を遅くし、係数の比較も難しくします。'
      ],
      uses: [
        '校正された確率が重要になる、信用リスク、解約、クリック率の予測。',
        '木やニューラルネットワークを試す前の、高速で説明しやすいベースライン。',
        'ほとんどのニューラルネットワーク分類器の最終層も、同じ考え方です。'
      ],
      interview: [
        { q: 'ロジスティック回帰に平均二乗誤差を使わないのはなぜですか？', a: 'sigmoid と組み合わせると、MSE は平らな領域を持つ非凸な損失になります。対数損失は w と b について凸で、勾配も (p − y)·x と単純です。' },
        { q: '係数はどう読みますか？', a: 'その特徴量が 1 単位増えると、他の条件が同じなら、オッズ p / (1 − p) が e<sup>w</sup> 倍になります。' },
        { q: 'クラスの不均衡にはどう対処しますか？', a: 'クラスの重み付けやリサンプリングを使い、適合率 / 再現率や PR-AUC で評価し、各誤りのコストに合わせてしきい値を動かします。' }
      ]
    },
    'naive-bayes': {
      facts: [
        ['ベイズの定理', '<code>P(c | x) ∝ P(c) · P(x | c)</code>'],
        ['ナイーブな仮定', 'クラスが与えられたとき特徴量は独立：<code>P(x | c) = Π P(xᵢ | c)</code>'],
        ['ラプラススムージング', '<code>(count + α) / (total + α·V)</code>、通常は α = 1'],
        ['学習コスト', '数え上げを 1 回行うだけ：O(n · d)'],
        ['バリエーション', '多項（単語の出現回数）、ベルヌーイ（単語の有無）、ガウス（数値の特徴量）']
      ],
      pitfalls: [
        'スムージングを忘れること：未知の単語 1 つで確率が 0 になり、そのクラスが否定されます。',
        '小さな確率を多数掛けるとアンダーフローします。代わりに対数を足しましょう。',
        'その確率が校正済みだとみなすこと：独立性の仮定のせいで極端な値になりがちです。',
        '強く相関した特徴量は二重に数えられ、ほかの特徴量を圧倒します。'
      ],
      uses: [
        'スパムフィルタリングと簡単なテキスト分類。',
        '小さなデータセットでの高速なベースライン。',
        'ストリーミング環境：新しいデータはカウントを更新するだけで済みます。'
      ],
      interview: [
        { q: '独立性の仮定は誤りなのに、ナイーブベイズがうまく機能するのはなぜですか？', a: '分類では正しいクラスのスコアが最も高ければよいからです。確率そのものが大きくずれていても、順位は保たれることが多いのです。' },
        { q: '多項ナイーブベイズとベルヌーイナイーブベイズの違いは何ですか？', a: '多項は各単語が何回出現したかを使います。ベルヌーイは出現したかどうかだけを使い、単語が出現しないことも数に入れます。' },
        { q: 'ナイーブベイズは生成モデルですか、識別モデルですか？', a: '生成モデルです：P(x | c) と P(c) をモデル化します。対になる識別モデルはロジスティック回帰で、P(c | x) を直接モデル化します。' }
      ]
    },
    'svm': {
      facts: [
        ['決定ルール', '<code>sign(w·x + b)</code>'],
        ['マージン', '道の幅 <code>2 / |w|</code>。<code>½|w|²</code> を最小化して最大化する'],
        ['ヒンジ損失', '<code>max(0, 1 − y·f(x))</code>。正しい側で道の外にある点では 0'],
        ['ソフトマージン', '<code>½|w|² + C · Σ hinge</code>。C がマージンの幅と違反の数のバランスをとる'],
        ['カーネルトリック', '内積を <code>K(x, x′)</code>（例：RBF）に置き換えて、曲がった境界を得る']
      ],
      pitfalls: [
        '特徴量のスケーリングを忘れること：マージンは距離なので、単位の大きい特徴量が支配します。',
        'C と RBF の γ を別々に調整すること。グリッドで一緒に探索しましょう。',
        'カーネル SVM は約 10 万行を超えるとスケールしにくくなります（メモリと時間が n より速く増える）。',
        'SVM のスコアは確率ではありません。確率が必要なら校正しましょう。'
      ],
      uses: [
        '疎な特徴量が多いテキスト分類（線形 SVM）。',
        'マージンがはっきりした小〜中規模のデータセット。',
        '1 クラス SVM による異常検知。'
      ],
      interview: [
        { q: 'サポートベクターとは何ですか？', a: 'マージン上またはマージンの内側にある学習データの点です。解はこれらだけで決まり、ほかの点を削除しても境界は変わりません。' },
        { q: 'C は何を制御しますか？', a: 'マージン違反へのペナルティです。C が大きいと学習データに強く合わせ（マージンが狭く、過学習のおそれ）、C が小さいとマージンを広くとるために違反を許容します。' },
        { q: 'カーネルトリックが機能するのはなぜですか？', a: 'SVM の解は点どうしの内積しか使わないので、カーネルを使えば高次元空間をつくらずに、その空間での内積を計算できるからです。' }
      ]
    },
    'pca': {
      facts: [
        ['手順', '中心化（通常はスケーリングも）→ 共分散 → 固有ベクトル → 射影'],
        ['主成分', '共分散行列の固有ベクトルを、固有値の大きい順に並べたもの'],
        ['寄与率（説明される分散）', '<code>λᵢ / Σλ</code>。たとえば 95% に届くまで成分を残す'],
        ['実務では', '中心化したデータの SVD で計算する。こちらのほうが数値的に安定'],
        ['再構成誤差', '捨てた固有値の合計に等しい（サンプルあたり、n − 1 の係数を除いて）']
      ],
      pitfalls: [
        '特徴量をスケーリングしないこと：メートル単位の列は、単位だけの理由でキロメートル単位の列に勝ちます。',
        '学習 / テストの分割前に全データで PCA を当てはめると、テストの情報が漏れます。',
        '成分は特徴量の混合なので、人に説明しにくいことがあります。',
        'PCA が見つけるのは線形な構造だけです。曲がった構造には別の手法が必要です。',
        '成分の符号は任意です：ライブラリが −pc1 を返すことがあり、その場合はすべての z の符号が反転します。'
      ],
      uses: [
        'モデルの前に、相関の強い多数の特徴量をまとめて減らす。',
        '高次元データを 2 次元に描いて、グループを探す。',
        'ノイズの除去や、再構成誤差による異常の発見。'
      ],
      interview: [
        { q: 'PCA の前にデータを中心化するのはなぜですか？', a: '共分散は平均の周りで定義されるからです。中心化しないと、第 1 成分は広がりに沿う方向ではなく、平均の方向を向いてしまいます。' },
        { q: '成分はいくつ残すべきですか？', a: '累積寄与率（スクリープロット）を見て 90〜95% などの目標に届く数だけ残すか、後段の検証スコアで選びます。' },
        { q: 'PCA と SVD はどう関係していますか？', a: '中心化した X = UΣVᵀ について、V の列が主方向で、固有値は σᵢ² / (n − 1) です。' }
      ]
    }
  });
})();
