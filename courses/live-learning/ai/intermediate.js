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
    level: 'mid', id: 'logistic-regression', title: 'Logistic Regression', pillar: 'Classification', file: 'logistic.py',
    tag: 'Squash a straight-line score through a <b>sigmoid</b> to get a probability, then fit it by minimising <b>log loss</b>.',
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
      I(X + 'lr-ax', 446, 354, 'hours', { cls: 'label' }) +
      I(X + 'lr-ay', 30, 52, 'P(pass)', { cls: 'label' }) +
      [0, 1, 2, 3, 4, 5].map(function (h) { return I(X + 'lr-t' + h, lx(h) - 12, 338, String(h), { w: 24, cls: 'dai-m-tick' }); }).join('') +
      [[0, '0'], [0.5, '0.5'], [1, '1']].map(function (t, k) { return I(X + 'lr-p' + k, 30, ly(t[0]) - 7, t[1], { w: 32, cls: 'dai-m-tick dai-m-right' }); }).join('') +
      I(X + 'lr-leg', 96, 12, '<span class="chip green">passed = 1</span> <span class="chip red">failed = 0</span>', { cls: 'hidden' }) +
      LR_X.map(function (h, i) { return dot('lr-d' + i, lx(h), ly(LR_Y[i]), 16, (LR_Y[i] ? 'green' : 'red') + ' hidden'); }).join('') +
      I(X + 'lr-bl', lx(LR_BD) - 70, 56, 'boundary ' + num(LR_BD) + ' h', { w: 140, cls: 'dai-m-tag amber hidden' }) +
      dot('lr-new', lx(LR_NEW), ly(LR_PNEW), 20, 'dai-m-star purple hidden') +
      I(X + 'lr-panel', 520, 36, '<div class="hd">p = σ(w·x + b)</div>' +
        field('epoch', 'lr-ep', '0') + field('w', 'lr-w', '0.00') + field('b', 'lr-b', '0.00') + field('log loss', 'lr-l', '?'),
        { w: 250, cls: 'card blue hidden' }) +
      I(X + 'lr-sig', 520, 230, '<div class="hd">σ(z) = 1 / (1 + e<sup>−z</sup>)</div>' +
        [-4, 0, 4].map(function (z) { return field('σ(' + num(z, 0) + ')', 'lr-s' + (z + 4), num(sig(z))); }).join(''),
        { w: 250, cls: 'card purple hidden' }) +
      I(X + 'lr-pred', 520, 230, '<div class="hd">new student</div>' +
        field('hours', 'lr-nh', String(LR_NEW)) + field('P(pass)', 'lr-np', num(LR_PNEW)) + field('prediction', 'lr-nv', 'pass'),
        { w: 250, cls: 'card purple hidden' }) +
      moral('lr-moral', 'Logistic regression: a linear score, squashed into a probability'),
    steps: [
      { line: [2, 3, 4, 5], say: 'Ten students: hours studied, and whether each one <b>passed</b> (1) or failed (0).', run: function (a) {
        a.show(ids('lr-d', LR_N) + ' ' + q('lr-leg'));
      }, wait: 2300 },
      { line: [7, 8], say: 'A straight line can go below 0 or above 1. The <b>sigmoid</b> squashes any score z into a probability between 0 and 1.', run: function (a) {
        a.show(q('lr-sig'));
      }, wait: 2800 },
      { line: [10, 11, 12], say: 'Start with w = 0 and b = 0: the curve is flat at <b>0.5</b>, a coin flip for every student.', run: function (a) {
        a.show(q('lr-panel')); on(a, 'lr-cv lr-half'); lrState(a, 0, false);
      }, wait: 2600 },
      { line: [13, 14, 15], say: '<b>Log loss</b> punishes confident mistakes. At p = 0.5 every student costs −log 0.5 = <b>' + num(LR[0].L) + '</b>.', run: function (a) {
        on(a, range(LR_N).map(function (i) { return 'lr-e' + i; }).join(' '));
        a.set(q('lr-l'), num(LR[0].L));
      }, wait: 2900 },
      { line: [16, 17, 18], say: 'The gradient is the mean of (p − y) × x. One step tilts the curve: w = ' + num(LR[1].w) + ', loss ' + num(LR[1].L) + '.', run: function (a) {
        lrState(a, 1, true);
      }, wait: 2800 },
      { line: [11, 12, 16, 17, 18], say: 'After 10 and then 100 epochs the curve gets steeper and slides right. Loss falls to ' + num(LR[3].L) + '.', run: function (a) {
        lrState(a, 2, true);
        a.later(1100, function () { lrState(a, 3, true); });
      }, wait: 3000 },
      { line: 20, say: 'After 1000 epochs: w = ' + num(LR_F.w) + ', b = ' + num(LR_F.b) + ', loss ' + num(LR_F.L) + '. Loss stays above 0 because two students overlap.', run: function (a) {
        lrState(a, 4, true); tone(a, q('lr-panel'), 'green');
      }, wait: 3000 },
      { line: 21, say: 'The <b>decision boundary</b> is where p = 0.5: x = −b / w = <b>' + num(LR_BD) + ' hours</b>. ' + (LR_N - LR_WRONG.length) + ' of ' + LR_N + ' students fall on the right side.', run: function (a) {
        off(a, range(LR_N).map(function (i) { return 'lr-e' + i; }).join(' '));
        on(a, 'lr-bd'); a.show(q('lr-bl'));
        LR_WRONG.forEach(function (i) { a.add(X + 'lr-d' + i, 'dai-m-wrong'); });
      }, wait: 3200 },
      { line: 22, say: 'A new student studied ' + LR_NEW + ' hours: σ(' + num(LR_F.w) + ' × ' + LR_NEW + ' − ' + num(-LR_F.b) + ') = <b>' + num(LR_PNEW) + '</b>, so predict <b>pass</b>.', run: function (a) {
        a.hide(q('lr-sig')); a.show(q('lr-pred lr-new')); a.flash(q('lr-new'));
      }, wait: 3000 },
      { say: 'Despite its name it is a <b>classifier</b>: it outputs a probability, and you choose the threshold.', run: function (a) {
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
    level: 'mid', id: 'naive-bayes', title: 'Naive Bayes', pillar: 'Classification', file: 'spam_filter.py',
    tag: 'Count words per class, then use <b>Bayes’ rule</b> and a “naive” independence guess to score a new message.',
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
      I(X + 'nb-head', 30, 40, '<b class="dai-m-nw">word</b><span class="dai-m-nc">spam</span><span class="dai-m-np">P(w|spam)</span>' +
        '<span class="dai-m-nc">ham</span><span class="dai-m-np">P(w|ham)</span>', { w: 380, h: 30, cls: 'dai-m-nrow dai-m-nhead hidden' }) +
      range(NB_V).map(nbRow).join('') +
      I(X + 'nb-tot', 30, 78 + NB_V * 36, '<b class="dai-m-nw">total</b><span class="dai-m-nc">' + NB_TS + '</span><span class="dai-m-np"></span>' +
        '<span class="dai-m-nc">' + NB_TH + '</span><span class="dai-m-np"></span>', { w: 380, h: 30, cls: 'dai-m-nrow dai-m-nhead hidden' }) +
      I(X + 'nb-pri', 30, 338, '<span class="chip red">P(spam) = ' + num(NB_PS) + '</span> <span class="chip green">P(ham) = ' + num(NB_PH) + '</span>', { cls: 'hidden' }) +
      I(X + 'nb-msg', 440, 30, '<div class="hd">new email</div><div class="row">' +
        NB_MSG.map(function (i) { return '<span class="chip amber">' + NB_W[i] + '</span>'; }).join('') + '</div>', { w: 330, cls: 'card amber hidden' }) +
      I(X + 'nb-cs', 440, 122, '<div class="hd">spam score</div><div class="dai-m-eq">' + nbEq(NB_PS, NB_LS) + '</div>' +
        '<div class="dai-m-eq">= <b>' + NB_SS.toFixed(5) + '</b></div>', { w: 330, cls: 'card red hidden' }) +
      I(X + 'nb-ch', 440, 212, '<div class="hd">ham score</div><div class="dai-m-eq">' + nbEq(NB_PH, NB_LH) + '</div>' +
        '<div class="dai-m-eq">= <b>' + NB_SH.toFixed(5) + '</b></div>', { w: 330, cls: 'card green hidden' }) +
      I(X + 'nb-zero', 440, 302, 'Without +1: P(win | ham) = 0 / ' + NB_TH + ' = <b>0</b>, so the ham score is 0 and one word decides everything.',
        { w: 330, cls: 'dai-m-note red hidden' }) +
      I(X + 'nb-post', 440, 302, '<div class="hd">P(class | email)</div>' +
        '<div class="dai-m-brow"><i>spam</i><span class="dai-m-bar red"><i id="' + X + 'nb-bs"></i></span><b>' + num(NB_POST) + '</b></div>' +
        '<div class="dai-m-brow"><i>ham</i><span class="dai-m-bar green"><i id="' + X + 'nb-bh"></i></span><b>' + num(1 - NB_POST) + '</b></div>',
        { w: 330, cls: 'card purple hidden' }) +
      I(X + 'nb-log', 30, 338, 'In practice add <b>logs</b>: ' + num(Math.log(NB_SS)) + ' (spam) vs ' + num(Math.log(NB_SH)) + ' (ham). No underflow.',
        { w: 380, cls: 'dai-m-note blue hidden' }) +
      moral('nb-moral', 'Naive Bayes: count, multiply the likelihoods, pick the larger posterior'),
    steps: [
      { line: [3, 4, 5, 6, 7], say: 'Training only <b>counts</b>: how often each word appeared in 40 spam and 60 ham emails.', run: function (a) {
        a.show(q('nb-head nb-tot') + ' ' + ids('nb-r', NB_V));
      }, wait: 2600 },
      { line: 9, say: 'The <b>priors</b> come from the email counts: P(spam) = ' + num(NB_PS) + ', P(ham) = ' + num(NB_PH) + '.', run: function (a) {
        a.show(q('nb-pri'));
      }, wait: 2400 },
      { line: [11, 12, 13, 14], say: 'Each word’s likelihood is (count + 1) / (' + NB_TS + ' + ' + NB_V + '). The +1, <b>Laplace smoothing</b>, keeps every word possible.', run: function (a) {
        range(NB_V).forEach(function (i) { a.set(X + 'nb-ps' + i, NB_LS[i].toFixed(3)); a.set(X + 'nb-ph' + i, NB_LH[i].toFixed(3)); });
      }, wait: 3000 },
      { line: 22, say: 'A new email arrives: “win money meeting”. Only its three words matter.', run: function (a) {
        a.show(q('nb-msg'));
        range(NB_V).forEach(function (i) {
          if (NB_MSG.indexOf(i) >= 0) { tone(a, X + 'nb-r' + i, 'amber'); a.rm(X + 'nb-r' + i, 'dim'); }
          else a.add(X + 'nb-r' + i, 'dim');
        });
      }, wait: 2600 },
      { line: [16, 17, 18, 19], say: '“Naive” means we treat the words as independent, so we just multiply: spam = <b>' + NB_SS.toFixed(5) + '</b>.', run: function (a) {
        a.show(q('nb-cs'));
      }, wait: 3000 },
      { line: [16, 17, 18, 19], say: 'The same for ham: <b>' + NB_SH.toFixed(5) + '</b>. “win” and “money” are rare in ham.', run: function (a) {
        a.show(q('nb-ch'));
      }, wait: 2800 },
      { line: [13, 14], say: '“win” never appeared in ham. Without the +1 its likelihood would be 0, and one unseen word would veto the whole class.', run: function (a) {
        a.show(q('nb-zero')); a.add(X + 'nb-ph1', 'dai-m-hot');
      }, wait: 3200 },
      { line: [23, 24, 25], say: 'Divide each score by their sum so they add up to 1: P(spam | email) = <b>' + num(NB_POST) + '</b>. Verdict: spam.', run: function (a) {
        a.hide(q('nb-zero')); a.rm(X + 'nb-ph1', 'dai-m-hot'); a.show(q('nb-post'));
        a.later(300, function () {
          a.css(X + 'nb-bs', 'width', (NB_POST * 100).toFixed(1) + '%');
          a.css(X + 'nb-bh', 'width', ((1 - NB_POST) * 100).toFixed(1) + '%');
        });
      }, wait: 3000 },
      { line: [17, 19, 26], say: 'Real emails have hundreds of words, and multiplying tiny numbers underflows to 0. So the code adds <b>logs</b> instead.', run: function (a) {
        a.hide(q('nb-pri')); a.show(q('nb-log'));
      }, wait: 3200 },
      { say: 'Fast to train, works with little data, and a strong baseline for text.', run: function (a) {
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
    level: 'mid', id: 'svm', title: 'Support Vector Machines', pillar: 'Classification', file: 'svm.py',
    tag: 'Of all the lines that separate two classes, pick the one with the <b>widest margin</b>, set only by the <b>support vectors</b>.',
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
      I(X + 'sv-leg', 160, 14, '<span class="chip blue">class −1</span> <span class="chip amber">class +1</span>', { cls: 'hidden' }) +
      SV_P.map(function (s, i) { return dot('sv-d' + i, sx(s.p[0]), sy(s.p[1]), 16, (s.y < 0 ? 'blue' : 'amber') + ' hidden'); }).join('') +
      I(X + 'sv-la', sx(0.56) + 8, sy(7.4) - 9, 'A', { cls: 'dai-m-tag gray hidden' }) +
      I(X + 'sv-lb', sx(7.4) - 6, sy(0.56) - 30, 'B', { cls: 'dai-m-tag gray hidden' }) +
      dot('sv-q', sx(SV_Q[0]), sy(SV_Q[1]), 22, 'dai-m-star gray hidden', '?') +
      I(X + 'sv-ql', sx(SV_Q[0]) + 16, sy(SV_Q[1]) - 12, 'f = ' + svF(SV_Q) + ' → +1', { cls: 'dai-m-tag amber hidden' }) +
      dot('sv-o', sx(SV_O[0]), sy(SV_O[1]), 16, 'blue hidden') +
      I(X + 'sv-cand', 470, 40, '<div class="hd">gap to the nearest point</div>' +
        '<div class="field"><i>line A</i><b>' + num(SV_GAPS[0]) + '</b></div>' +
        '<div class="field"><i>line B</i><b>' + num(SV_GAPS[1]) + '</b></div>' +
        '<div class="field hidden" id="' + X + 'sv-cw"><i>SVM: x₁ + x₂ = 6</i><b>' + num(SV_MARGIN / 2) + '</b></div>', { w: 300, cls: 'card gray hidden' }) +
      I(X + 'sv-panel', 470, 40, '<div class="hd">linear SVM</div>' +
        field('w', 'sv-w', '[' + SV_W.join(', ') + ']') + field('b', 'sv-b', num(SV_BIAS, 0)) +
        field('margin 2 / |w|', 'sv-mg', num(SV_MARGIN)) + field('support vectors', 'sv-n', String(SV_SV.length)), { w: 300, cls: 'card purple hidden' }) +
      I(X + 'sv-soft', 470, 40, '<div class="hd">soft margin</div>' +
        '<div class="dai-m-eq">minimise ½|w|² + C · Σ hinge</div>' +
        '<div class="dai-m-li"><b>small C</b> wide margin, accept the outlier</div>' +
        '<div class="dai-m-li"><b>large C</b> narrow margin, chase it (overfit)</div>', { w: 300, cls: 'card amber hidden' }) +
      I(X + 'sv-hinge', 470, 226, '<div class="hd">hinge = max(0, 1 − y·f)</div>' +
        SV_HROWS.map(function (r, k) { return svRow(k, r.p, r.yf, r.h, ''); }).join('') +
        svRow(3, SV_O, -svF(SV_O), SV_OH, 'red hidden'), { w: 300, cls: 'card blue hidden' }) +
      moral('sv-moral', 'SVM: the widest street between the classes, set by the support vectors'),
    steps: [
      { line: [3, 4, 5, 6, 7], say: 'Two classes of points: blue (−1) and amber (+1). We want a line that separates them.', run: function (a) {
        a.show(ids('sv-d', SV_P.length) + ' ' + q('sv-leg'));
      }, wait: 2400 },
      { line: 9, say: 'Many lines separate them. Lines A and B both work, but each passes only <b>' + num(SV_GAPS[0]) + '</b> from a point.', run: function (a) {
        on(a, 'sv-c0 sv-c1'); a.show(q('sv-la sv-lb sv-cand'));
      }, wait: 2900 },
      { line: [9, 10, 11, 12], say: 'An <b>SVM</b> picks the line with the widest empty street on both sides: x₁ + x₂ = 6, gap <b>' + num(SV_MARGIN / 2) + '</b>.', run: function (a) {
        a.add(q('sv-c0 sv-c1 sv-la sv-lb'), 'dim'); a.show(q('sv-cw'));
        on(a, 'sv-band sv-m0 sv-m1 sv-line');
      }, wait: 3000 },
      { line: 13, say: 'Only the ' + SV_SV.length + ' points on the street’s edges matter. They are the <b>support vectors</b>: move any other point and the line stays.', run: function (a) {
        off(a, 'sv-c0 sv-c1'); a.hide(q('sv-la sv-lb'));
        SV_SV.forEach(function (i) { a.add(X + 'sv-d' + i, 'dai-m-sv'); });
        range(SV_P.length).forEach(function (i) { if (SV_SV.indexOf(i) < 0) a.add(X + 'sv-d' + i, 'dai-m-faint'); });
      }, wait: 3000 },
      { line: 14, say: 'w = [1, 1] and b = −6. The street width is 2 / |w| = <b>' + num(SV_MARGIN) + '</b>, so training keeps |w| as small as it can.', run: function (a) {
        a.hide(q('sv-cand')); a.show(q('sv-panel'));
      }, wait: 2900 },
      { line: [16, 17, 18], say: 'To classify, take the sign of f(x) = w·x + b. For (6, 5): 6 + 5 − 6 = <b>5</b> &gt; 0, so amber.', run: function (a) {
        a.rm(ids('sv-d', SV_P.length), 'dai-m-faint');
        a.show(q('sv-q sv-ql')); tone(a, q('sv-q'), 'amber'); a.text(q('sv-q'), '');
      }, wait: 2900 },
      { line: 20, say: '<b>Hinge loss</b> = max(0, 1 − y·f). Points on their own side, outside the street, cost 0, so the loss here is 0.', run: function (a) {
        a.show(q('sv-hinge'));
      }, wait: 3000 },
      { line: 22, say: 'Now a blue <b>outlier</b> lands at (4.5, 4). No line separates the data any more. Its hinge loss is 1 − (−2.5) = <b>' + num(SV_OH, 1) + '</b>.', run: function (a) {
        a.hide(q('sv-q sv-ql'));
        a.show(q('sv-o sv-h3')); a.add(q('sv-o'), 'dai-m-wrong'); a.flash(q('sv-o'));
      }, wait: 3200 },
      { line: 23, say: 'A <b>soft margin</b> pays C × hinge for each violation. C is the knob between a wide, calm margin and fitting every point.', run: function (a) {
        a.hide(q('sv-panel')); a.show(q('sv-soft'));
      }, wait: 3200 },
      { say: 'With a kernel, the same idea draws curved boundaries.', run: function (a) {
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
    level: 'mid', id: 'pca', title: 'Principal Component Analysis', pillar: 'Unsupervised learning', file: 'pca.py',
    tag: 'Rotate the data onto the directions of <b>largest variance</b>, then keep only the first few to shrink it.',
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
      I(X + 'pc-ml', px(PC_M[0]) + 10, py(PC_M[1]) + 4, 'mean', { cls: 'dai-m-tag gray hidden' }) +
      I(X + 'pc-t1', px(PC_A1[0]) - 52, py(PC_A1[1]) - 12, 'PC1', { cls: 'dai-m-tag purple hidden' }) +
      I(X + 'pc-t2', px(PC_A2[0]) - 46, py(PC_A2[1]) - 22, 'PC2', { cls: 'dai-m-tag amber hidden' }) +
      I(X + 'pc-cov', 460, 30, '<div class="hd">covariance C</div>' +
        '<div class="dai-m-mat"><span>' + num(PC_C[0]) + '</span><span>' + num(PC_C[1]) + '</span><span>' + num(PC_C[1]) + '</span><span>' + num(PC_C[2]) + '</span></div>',
        { w: 310, cls: 'card blue hidden' }) +
      I(X + 'pc-eig', 460, 140, '<div class="hd">eigenvalues = variance</div>' +
        '<div class="dai-m-brow"><i>PC1 ' + num(PC_L1) + '</i><span class="dai-m-bar purple"><i id="' + X + 'pc-b1"></i></span><b>' + pcPct(PC_R1) + '</b></div>' +
        '<div class="dai-m-brow"><i>PC2 ' + num(PC_L2) + '</i><span class="dai-m-bar amber"><i id="' + X + 'pc-b2"></i></span><b>' + pcPct(1 - PC_R1) + '</b></div>' +
        '<div class="dai-m-eq">pc1 = [' + num(PC_V[0]) + ', ' + num(PC_V[1]) + ']</div>', { w: 310, cls: 'card purple hidden' }) +
      I(X + 'pc-z', 460, 262, '<div class="hd">z = Xc · pc1 (8 × 2 → 8 × 1)</div><div class="dai-m-zs">' +
        PC_Z.map(function (z) { return '<span>' + num(z) + '</span>'; }).join('') + '</div>', { w: 310, cls: 'card green hidden' }) +
      I(X + 'pc-back', 272, 292, 'Rebuild: mean + z × pc1. Mean error <b>' + num(PC_ERR) + '</b>, the variance we dropped.',
        { w: 172, cls: 'dai-m-note green hidden' }) +
      moral('pc-moral', 'PCA: rotate to the directions of most variance, keep the top few'),
    steps: [
      { line: [2, 3, 4], say: 'Eight samples with two features that rise together. Could one number describe each point?', run: function (a) {
        a.show(ids('pc-d', PC_N));
      }, wait: 2500 },
      { line: [6, 7], say: 'First <b>centre</b> the data: subtract the mean (' + num(PC_M[0]) + ', ' + num(PC_M[1]) + '). The new axes cross at the mean.', run: function (a) {
        on(a, 'pc-ch'); a.show(q('pc-mean pc-ml')); a.add(q('pc-axes'), 'dai-m-faint');
      }, wait: 2700 },
      { line: 8, say: 'The <b>covariance matrix</b> shows how features vary together: both variances ≈ 2.5, and a large covariance of ' + num(PC_C[1]) + '.', run: function (a) {
        a.show(q('pc-cov'));
      }, wait: 2900 },
      { line: [9, 10, 11, 15], say: 'Its <b>eigenvectors</b> are the principal directions. PC1 runs along the cloud; PC2 is at right angles to it.', run: function (a) {
        a.hide(q('pc-ml'));
        on(a, 'pc-v1 pc-v2'); a.show(q('pc-t1 pc-t2 pc-eig'));
      }, wait: 2900 },
      { line: [12, 13], say: 'Each eigenvalue is the variance along its direction: PC1 holds <b>' + pcPct(PC_R1) + '</b> of the total, PC2 only ' + pcPct(1 - PC_R1) + '.', run: function (a) {
        a.css(X + 'pc-b1', 'width', pcPct(PC_R1)); a.css(X + 'pc-b2', 'width', pcPct(1 - PC_R1));
      }, wait: 2900 },
      { line: [15, 16], say: '<b>Project</b> every point onto the PC1 line: drop a line at right angles to it.', run: function (a) {
        off(a, 'pc-ch'); on(a, 'pc-l1');
        on(a, range(PC_N).map(function (i) { return 'pc-pr' + i; }).join(' '));
      }, wait: 2700 },
      { line: 16, say: 'Each point is now one number z, its position along PC1. 8 × 2 values became 8 × 1.', run: function (a) {
        PC_BACK.forEach(function (r, i) { place(a, 'pc-d' + i, px(r[0]), py(r[1]), 16); });
        tone(a, ids('pc-d', PC_N), 'green');
        a.show(q('pc-z'));
      }, wait: 2900 },
      { line: [17, 18], say: 'To go back, rebuild mean + z × pc1. The mean error is <b>' + num(PC_ERR) + '</b>: exactly the PC2 variance we dropped.', run: function (a) {
        off(a, range(PC_N).map(function (i) { return 'pc-pr' + i; }).join(' '));
        a.show(q('pc-back'));
      }, wait: 3000 },
      { say: 'Scale features first, or the feature with the biggest units wins PC1.', run: function (a) {
        a.show(q('pc-moral'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'logistic-regression': {
      facts: [
        ['Model', '<code>p = σ(w·x + b)</code>, with <code>σ(z) = 1 / (1 + e<sup>−z</sup>)</code>'],
        ['Loss', 'log loss (binary cross-entropy) <code>−[y·log p + (1 − y)·log(1 − p)]</code>'],
        ['Gradient', '<code>(p − y)·x</code>, the same shape as linear regression'],
        ['Boundary', 'a straight line (hyperplane) where <code>w·x + b = 0</code>'],
        ['Many classes', 'softmax regression: one score per class, then softmax']
      ],
      pitfalls: [
        'Reading it as a regression model: it predicts a class probability, not a number.',
        'Using 0.5 as the threshold when false alarms and misses have very different costs.',
        'Perfectly separable data makes w grow without limit; add L2 regularisation.',
        'Unscaled features slow down gradient descent and make coefficients hard to compare.'
      ],
      uses: [
        'Credit risk, churn and click-through prediction where a calibrated probability matters.',
        'A fast, explainable baseline before trying trees or neural networks.',
        'The last layer of most neural-network classifiers is the same idea.'
      ],
      interview: [
        { q: 'Why not use mean squared error for logistic regression?', a: 'With a sigmoid, MSE gives a non-convex loss with flat regions. Log loss is convex in w and b and has a simple gradient (p − y)·x.' },
        { q: 'How do you read a coefficient?', a: 'One unit more of that feature multiplies the odds p / (1 − p) by e<sup>w</sup>, all else equal.' },
        { q: 'How do you handle class imbalance?', a: 'Use class weights or resampling, judge it with precision/recall or PR-AUC, and move the threshold to suit the cost of each error.' }
      ]
    },
    'naive-bayes': {
      facts: [
        ['Bayes’ rule', '<code>P(c | x) ∝ P(c) · P(x | c)</code>'],
        ['Naive assumption', 'features are independent given the class: <code>P(x | c) = Π P(xᵢ | c)</code>'],
        ['Laplace smoothing', '<code>(count + α) / (total + α·V)</code>, usually α = 1'],
        ['Training cost', 'one pass of counting: O(n · d)'],
        ['Variants', 'multinomial (word counts), Bernoulli (word present or not), Gaussian (numeric features)']
      ],
      pitfalls: [
        'Forgetting smoothing: one unseen word gives probability 0 and vetoes the class.',
        'Multiplying many small probabilities underflows; add logs instead.',
        'Treating its probabilities as calibrated: the independence guess makes them too extreme.',
        'Strongly correlated features get counted twice and overpower the rest.'
      ],
      uses: [
        'Spam filtering and simple text classification.',
        'Fast baselines on small data sets.',
        'Streaming settings: new data only updates counts.'
      ],
      interview: [
        { q: 'Why does Naive Bayes work well even though the independence assumption is false?', a: 'Classification only needs the right class to have the highest score. The ranking often survives even when the probabilities themselves are badly off.' },
        { q: 'What is the difference between multinomial and Bernoulli Naive Bayes?', a: 'Multinomial uses how many times each word appears; Bernoulli only uses whether it appears, and also counts the absence of words.' },
        { q: 'Is Naive Bayes generative or discriminative?', a: 'Generative: it models P(x | c) and P(c). Logistic regression is its discriminative partner, modelling P(c | x) directly.' }
      ]
    },
    'svm': {
      facts: [
        ['Decision rule', '<code>sign(w·x + b)</code>'],
        ['Margin', 'street width <code>2 / |w|</code>; maximise it by minimising <code>½|w|²</code>'],
        ['Hinge loss', '<code>max(0, 1 − y·f(x))</code>; zero for points outside the street on the right side'],
        ['Soft margin', '<code>½|w|² + C · Σ hinge</code>; C trades margin width against violations'],
        ['Kernel trick', 'replace dot products with <code>K(x, x′)</code>, for example RBF, to get curved boundaries']
      ],
      pitfalls: [
        'Forgetting to scale features: the margin is a distance, so large-unit features dominate.',
        'Tuning C and the RBF γ separately; search them together on a grid.',
        'Kernel SVMs scale badly past about 100k rows (memory and time grow faster than n).',
        'SVM scores are not probabilities; calibrate them if you need probabilities.'
      ],
      uses: [
        'Text classification with many sparse features (linear SVM).',
        'Small and medium data sets with clear margins.',
        'Anomaly detection with a one-class SVM.'
      ],
      interview: [
        { q: 'What are support vectors?', a: 'The training points on or inside the margin. The solution depends only on them; deleting any other point leaves the boundary unchanged.' },
        { q: 'What does C control?', a: 'The penalty for margin violations. Large C fits the training data hard (narrow margin, risk of overfitting); small C allows violations for a wider margin.' },
        { q: 'Why does the kernel trick work?', a: 'The SVM solution only uses dot products between points, so a kernel can compute them in a higher-dimensional space without building that space.' }
      ]
    },
    'pca': {
      facts: [
        ['Steps', 'centre (and usually scale) → covariance → eigenvectors → project'],
        ['Principal components', 'eigenvectors of the covariance matrix, ordered by eigenvalue'],
        ['Explained variance', '<code>λᵢ / Σλ</code>; keep enough components for, say, 95%'],
        ['In practice', 'computed with SVD of the centred data, which is more stable'],
        ['Reconstruction error', 'equals the sum of the dropped eigenvalues (per sample, up to the n − 1 factor)']
      ],
      pitfalls: [
        'Not scaling features: a column in metres beats one in kilometres just by its units.',
        'Fitting PCA on all data before the train/test split leaks test information.',
        'Components are mixes of features and can be hard to explain to people.',
        'PCA only finds linear structure; curved structure needs other methods.',
        'The sign of a component is arbitrary: libraries may return −pc1, which flips every z.'
      ],
      uses: [
        'Shrinking many correlated features before a model.',
        'Plotting high-dimensional data in 2-D to look for groups.',
        'Removing noise, and spotting anomalies by their reconstruction error.'
      ],
      interview: [
        { q: 'Why centre the data before PCA?', a: 'Covariance is defined around the mean. Without centring, the first component points towards the mean instead of along the spread.' },
        { q: 'How many components should you keep?', a: 'Look at the cumulative explained variance (a scree plot) and keep enough to reach a target such as 90–95%, or choose by validation score downstream.' },
        { q: 'How is PCA related to SVD?', a: 'For centred X = UΣVᵀ, the columns of V are the principal directions and the eigenvalues are σᵢ² / (n − 1).' }
      ]
    }
  });
})();
