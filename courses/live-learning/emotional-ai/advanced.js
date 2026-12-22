/* Emotional AI track — advanced lessons: tracking mood over a conversation, bias & cultural differences,
 * measuring emotion models (annotator agreement, Cohen's kappa, soft labels).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below (with checks that throw if they drift),
 * and every step sets its end state explicitly so fast-forward lands on the same picture as playback.
 * CSS: advanced.css (every class and id prefixed em3-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* number → text with a real minus sign */
  var num = function (v, d) {
    var s = v.toFixed(d === undefined ? 2 : d);
    if (/^-0\.?0*$/.test(s)) s = s.slice(1);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  var pct = function (v, d) { return (100 * Math.max(0, Math.min(1, v))).toFixed(d === undefined ? 0 : d) + '%'; };
  var wire = function (id, x1, y1, x2, y2, cls) {
    return '<path id="' + id + '" class="wire ' + cls + '" d="M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2 + '" pathLength="1"/>';
  };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };

  var S = [];

  /* ======================= 1. Tracking mood over a conversation ======================= */
  /* valence of each message in a support chat, from −1 (negative) to +1 (positive) */
  var MT_X = [0.6, 0.5, 0.7, -0.6, 0.6, 0.5, 0.1, -0.2, -0.4, -0.5, -0.4, -0.5];
  var MT_MSG = [
    'Hi! I’d like to check on my order.',
    'It’s order 1042, placed on Monday.',
    'Great, thanks for the quick reply!',
    'Argh, typo! I meant order 1043.',
    'Yes, that’s the right one.',
    'Oh nice, it has shipped already.',
    'Hmm, the tracking hasn’t moved.',
    'It still says “in transit”.',
    'This is the third time I’ve asked.',
    'I really needed it by Friday.',
    'Nobody seems to care.',
    'I’m about ready to give up on this.'
  ];
  var MT_A = 0.4, MT_LOW = -0.1, MT_RUN = 3, MT_SPIKE = 3, MT_N = MT_X.length;
  var MT_EMA = [MT_X[0]];
  for (var mk = 1; mk < MT_N; mk++) MT_EMA.push(MT_A * MT_X[mk] + (1 - MT_A) * MT_EMA[mk - 1]);
  var MT_MA = range(MT_N).map(function (i) { var w = MT_X.slice(Math.max(0, i - 2), i + 1); return sum(w) / w.length; });
  var MT_NAIVE = range(MT_N).filter(function (i) { return MT_X[i] < MT_LOW; });
  var MT_ALERT = -1;
  (function () {
    var streak = 0;
    for (var i = 0; i < MT_N && MT_ALERT < 0; i++) { streak = MT_EMA[i] < MT_LOW ? streak + 1 : 0; if (streak === MT_RUN) MT_ALERT = i; }
  })();
  var MT_Z0 = MT_ALERT - MT_RUN + 1;
  if (MT_NAIVE.join() !== '3,7,8,9,10,11' || MT_ALERT !== 10 || num(MT_EMA[2]) !== '0.62' || num(MT_EMA[3]) !== '0.13' ||
    num(MT_EMA[4]) !== '0.32' || num(MT_MA[3]) !== '0.20' || MT_EMA.slice(0, MT_Z0).some(function (v) { return v < MT_LOW; }))
    throw new Error('mood-tracking: data');

  /* chart geometry */
  var MT_PX = function (i) { return 88 + i * 36; };
  var MT_PY = function (v) { return Math.round(172 - 118 * v); };
  var mtSegs = function (p, vals, cls) {
    return range(MT_N - 1).map(function (i) {
      return wire(p + i, MT_PX(i), MT_PY(vals[i]), MT_PX(i + 1), MT_PY(vals[i + 1]), cls);
    }).join('');
  };
  var mtRawSeg = ids('em3-mt-r', MT_N - 1), mtMaSeg = ids('em3-mt-m', MT_N - 1), mtEmaSeg = ids('em3-mt-e', MT_N - 1);
  var mtDots = ids('em3-mt-d', MT_N), mtEDots = ids('em3-mt-ed', MT_N);
  var mtMsg = function (a, i, withTrend) {
    a.show('em3-mt-msg');
    a.text('em3-mt-mh', 'message ' + (i + 1) + ' of ' + MT_N);
    a.text('em3-mt-mq', '“' + MT_MSG[i] + '”');
    a.set('em3-mt-mv', num(MT_X[i]));
    a.set('em3-mt-mt', withTrend ? num(MT_EMA[i]) : '–');
    tone(a, 'em3-mt-msg', MT_X[i] < MT_LOW ? 'red' : 'gray');
  };

  S.push({
    level: 'adv', id: 'mood-tracking', title: 'Tracking Mood Over a Conversation', pillar: 'Time series', file: 'mood.py',
    tag: 'Per-message emotion scores are <b>noisy</b>. Smooth them into a <b>trend</b>, and act on a <b>sustained drop</b>, not on one bad message.',
    code: [
      'scores = [0.6, 0.5, 0.7, -0.6, 0.6, 0.5,      # valence of each',
      '          0.1, -0.2, -0.4, -0.5, -0.4, -0.5]  # message, -1..+1',
      'ALPHA, LOW, RUN = 0.4, -0.1, 3',
      'naive = [i for i, x in enumerate(scores) if x < LOW]  # [3, 7, ...]',
      '',
      'def moving_avg(xs, k=3):',
      '    wins = [xs[max(0, i - k + 1):i + 1] for i in range(len(xs))]',
      '    return [sum(w) / len(w) for w in wins]',
      '',
      'def ema(xs, alpha=ALPHA):             # exponential smoothing',
      '    s = [xs[0]]',
      '    for x in xs[1:]:',
      '        s.append(alpha * x + (1 - alpha) * s[-1])',
      '    return s',
      '',
      'def sustained_drop(sm, low=LOW, run=RUN):',
      '    streak = 0',
      '    for i, v in enumerate(sm):',
      '        streak = streak + 1 if v < low else 0',
      '        if streak == run:',
      '            return i                  # alert index',
      'trend = ema(scores)                   # msg 4: 0.13, above LOW',
      'alert = sustained_drop(trend)         # 10 -> message 11',
      'if alert is not None:',
      '    reply("Sorry this is taking a while. Want a person to help?")'
    ].join('\n'),
    html: svg(
      wire('em3-mt-g1', 70, MT_PY(1), 504, MT_PY(1), 'em3-grid') +
      wire('em3-mt-g2', 70, MT_PY(-1), 504, MT_PY(-1), 'em3-grid') +
      wire('em3-mt-ax', 70, MT_PY(0), 504, MT_PY(0), 'em3-axis') +
      wire('em3-mt-ay', 70, MT_PY(1) - 8, 70, MT_PY(-1) + 8, 'em3-axis') +
      wire('em3-mt-th', 70, MT_PY(MT_LOW), 504, MT_PY(MT_LOW), 'em3-thr dashed') +
      mtSegs('em3-mt-r', MT_X, 'em3-raw') +
      mtSegs('em3-mt-m', MT_MA, 'em3-ma') +
      mtSegs('em3-mt-e', MT_EMA, 'em3-ema')
    ) +
      I('em3-mt-ch', 30, 14, '<span class="region-l">valence per message (−1 … +1)</span>', { w: 484, h: 314, cls: 'region hidden' }) +
      I('em3-mt-y0', 34, MT_PY(1) - 6, '+1', { w: 30, cls: 'em3-ax hidden' }) +
      I('em3-mt-y1', 34, MT_PY(0) - 6, '0', { w: 30, cls: 'em3-ax hidden' }) +
      I('em3-mt-y2', 34, MT_PY(-1) - 6, '−1', { w: 30, cls: 'em3-ax hidden' }) +
      range(MT_N).map(function (i) {
        return I('em3-mt-x' + i, MT_PX(i) - 12, MT_PY(-1) + 14, String(i + 1), { w: 24, cls: 'em3-xl hidden' });
      }).join('') +
      I('em3-mt-z', MT_PX(MT_Z0) - 16, MT_PY(1) - 4, '<span class="em3-zl">' + MT_RUN + ' in a row</span>',
        { w: MT_PX(MT_ALERT) - MT_PX(MT_Z0) + 32, h: MT_PY(-1) - MT_PY(1) + 8, cls: 'em3-zone red hidden' }) +
      range(MT_N).map(function (i) {
        return I('em3-mt-d' + i, MT_PX(i) - 6, MT_PY(MT_X[i]) - 6, '', { w: 12, h: 12, cls: 'em3-dot gray hidden' }) +
          I('em3-mt-ed' + i, MT_PX(i) - 5, MT_PY(MT_EMA[i]) - 5, '', { w: 10, h: 10, cls: 'em3-edot blue hidden' });
      }).join('') +
      I('em3-mt-fa', MT_PX(MT_SPIKE) - 50, MT_PY(MT_X[MT_SPIKE]) + 14, '<span id="em3-mt-fat">✗ false alarm</span>', { cls: 'chip red hidden' }) +
      I('em3-mt-lg', 30, 340, '<div class="em3-legend">' +
        '<span class="chip gray hidden" id="em3-mt-l0"><i class="em3-sw"></i>raw score</span>' +
        '<span class="chip red hidden" id="em3-mt-l1"><i class="em3-sw em3-dash"></i>alert line ' + num(MT_LOW, 1) + '</span>' +
        '<span class="chip purple hidden" id="em3-mt-l2"><i class="em3-sw"></i>moving avg (3)</span>' +
        '<span class="chip blue hidden" id="em3-mt-l3"><i class="em3-sw"></i>EMA α ' + MT_A + '</span></div>', { w: 484 }) +
      I('em3-mt-msg', 530, 40, '<div class="hd" id="em3-mt-mh">message</div>' +
        '<div class="em3-quote" id="em3-mt-mq">–</div>' +
        '<div class="field"><i>valence (raw)</i><b id="em3-mt-mv">–</b></div>' +
        '<div class="field"><i>trend (EMA)</i><b id="em3-mt-mt">–</b></div>', { w: 240, cls: 'card gray hidden' }) +
      I('em3-mt-f', 530, 186, '<div class="hd">smoothing at message ' + (MT_SPIKE + 1) + '</div>' +
        '<div class="field"><i>moving avg (3)</i><b id="em3-mt-fm">–</b></div>' +
        '<div class="em3-eq" id="em3-mt-fmq">(' + num(MT_X[1], 1) + ' + ' + num(MT_X[2], 1) + ' ' + num(MT_X[3], 1).replace('−', '− ') + ') / 3</div>' +
        '<div class="field"><i>EMA α ' + MT_A + '</i><b id="em3-mt-fe">–</b></div>' +
        '<div class="em3-eq" id="em3-mt-feq">0.4×(' + num(MT_X[3]) + ') + 0.6×' + num(MT_EMA[2]) + '</div>', { w: 240, cls: 'card purple hidden' }) +
      I('em3-mt-al', 530, 186, '<div class="hd">sustained drop → act</div>' +
        '<div class="em3-txt">Trend below <b>' + num(MT_LOW, 1) + '</b> for messages <b>' + (MT_Z0 + 1) + '–' + (MT_ALERT + 1) + '</b>, ' +
        MT_RUN + ' in a row: alert at message <b>' + (MT_ALERT + 1) + '</b>.</div>' +
        '<div class="em3-reply hidden" id="em3-mt-rp">Bot: “Sorry this is taking a while. Want a person to help?”</div>', { w: 240, cls: 'card red hidden' }) +
      moral('em3-mt-moral', 398, 'Act on the trend, not on one message'),
    steps: [
      { line: [0, 1], say: 'A customer chats with ShopCo’s support bot. A model gives each message a <b>valence</b> score from −1 (negative) to +1 (positive).', run: function (a) {
        a.show('em3-mt-ch em3-mt-y0 em3-mt-y1 em3-mt-y2 em3-mt-l0');
        a.draw('em3-mt-g1 em3-mt-g2 em3-mt-ax em3-mt-ay');
        a.show(ids('em3-mt-x', MT_N));
        a.later(300, function () { a.show(mtDots); a.draw(mtRawSeg); });
      }, wait: 2600 },
      { line: [0, 1], say: 'Raw scores are <b>noisy</b>. Message ' + (MT_SPIKE + 1) + ' scores <b>' + num(MT_X[MT_SPIKE]) + '</b>, but it is one annoyed moment about a typo.', run: function (a) {
        mtMsg(a, MT_SPIKE, false);
        a.add('em3-mt-d' + MT_SPIKE, 'glow');
      }, wait: 3000 },
      { line: [2, 3], say: 'A naive rule alerts on any score below <b>' + num(MT_LOW, 1) + '</b>. It fires first at message ' + (MT_NAIVE[0] + 1) +
        ' — a <b>false alarm</b> — and keeps firing on every bad message.', run: function (a) {
        a.rm('em3-mt-d' + MT_SPIKE, 'glow');
        a.draw('em3-mt-th'); a.show('em3-mt-l1');
        tone(a, MT_NAIVE.map(function (i) { return 'em3-mt-d' + i; }), 'red');
        a.later(400, function () { a.show('em3-mt-fa'); });
      }, wait: 3000 },
      { line: [5, 6, 7], say: 'Smoothing, idea 1: a <b>moving average</b> of the last 3 scores. At message ' + (MT_SPIKE + 1) + ' it gives <b>' +
        num(MT_MA[MT_SPIKE]) + '</b> instead of ' + num(MT_X[MT_SPIKE]) + '.', run: function (a) {
        a.show('em3-mt-f em3-mt-l2');
        a.draw(mtMaSeg);
        a.later(500, function () { a.set('em3-mt-fm', num(MT_MA[MT_SPIKE])); });
      }, wait: 3000 },
      { line: [9, 10, 11, 12, 13], say: 'Idea 2: an <b>exponential moving average</b> (EMA). Each step keeps 60% of the old trend and adds 40% of the new score: <b>' +
        num(MT_EMA[MT_SPIKE - 1]) + ' → ' + num(MT_EMA[MT_SPIKE]) + '</b>.', run: function (a) {
        a.show('em3-mt-l3');
        a.draw(mtEmaSeg); a.show(mtEDots);
        a.later(500, function () { a.set('em3-mt-fe', num(MT_EMA[MT_SPIKE])); mtMsg(a, MT_SPIKE, true); });
      }, wait: 3200 },
      { line: [21], say: 'The spike only dents the trend, which stays above the line and is back at <b>' + num(MT_EMA[MT_SPIKE + 1]) +
        '</b> one message later. No alert.', run: function (a) {
        a.set('em3-mt-fe', num(MT_EMA[MT_SPIKE]));
        tone(a, 'em3-mt-fa', 'gray'); a.text('em3-mt-fat', '✓ spike ignored');
        tone(a, 'em3-mt-d' + MT_SPIKE, 'gray');
        mtMsg(a, MT_SPIKE + 1, true);
      }, wait: 3000 },
      { line: [15, 16, 17, 18, 19, 20, 22], say: 'From message ' + (MT_Z0 + 1) + ' the trend stays below the line. After <b>' + MT_RUN +
        ' in a row</b> the rule fires at message <b>' + (MT_ALERT + 1) + '</b>: a sustained drop, not a blip.', run: function (a) {
        a.hide('em3-mt-f');
        a.show('em3-mt-z em3-mt-al');
        tone(a, range(MT_RUN).map(function (k) { return 'em3-mt-ed' + (MT_Z0 + k); }), 'red');
        a.add('em3-mt-ed' + MT_ALERT, 'glow');
        mtMsg(a, MT_ALERT, true);
      }, wait: 3400 },
      { line: [23, 24], say: 'Respond to the <b>situation</b>: apologise and offer a human. The score reflects the words, not a reading of the person’s mind — never label or diagnose them.', run: function (a) {
        a.show('em3-mt-rp');
      }, wait: 3600 },
      { line: [21, 22], say: 'Smooth the noise, then act only on a sustained change.', run: function (a) {
        a.show('em3-mt-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Bias & cultural differences ======================= */
  /* illustrative held-out test results of one emotion model, split by group */
  var EB_G = [
    { k: 'A', c: 344, n: 400, tr: 0.75, ann: 9 },
    { k: 'B', c: 108, n: 150, tr: 0.20, ann: 1 },
    { k: 'C', c: 31, n: 50, tr: 0.05, ann: 0 }
  ];
  var EB_AFTER = [0.84, 0.81, 0.80];
  var EB_MAX = 0.05;
  var EB_ACC = EB_G.map(function (g) { return g.c / g.n; });
  var EB_C = sum(EB_G.map(function (g) { return g.c; })), EB_N = sum(EB_G.map(function (g) { return g.n; }));
  var EB_ALL = EB_C / EB_N;
  var ebGap = function (xs) { return Math.max.apply(null, xs) - Math.min.apply(null, xs); };
  var EB_GAP = ebGap(EB_ACC), EB_GAP2 = ebGap(EB_AFTER);
  var EB_PTS = function (g) { return Math.round(g * 100); };
  if (pct(EB_ALL, 1) !== '80.5%' || EB_PTS(EB_GAP) !== 24 || EB_PTS(EB_GAP2) !== 4 || EB_GAP <= EB_MAX || EB_GAP2 > EB_MAX ||
    Math.abs(sum(EB_G.map(function (g) { return g.tr; })) - 1) > 1e-9 || EB_G[0].n / EB_N < 0.66) throw new Error('emotion-bias: data');
  var ebRow = function (id, y, label, small) {
    return I(id, 44, y, '<span class="em3-bl">' + label + ' <small>' + small + '</small></span><span class="em3-bar"><i id="' + id + 'b"></i></span>' +
      '<b class="em3-bv" id="' + id + 'v">–</b>', { w: 372, h: 32, cls: 'em3-prow gray hidden' });
  };
  var ebRows = ids('em3-eb-g', EB_G.length);
  var ebFill = function (a, accs) {
    accs.forEach(function (v, k) { a.css('em3-eb-g' + k + 'b', 'width', pct(v)); a.set('em3-eb-g' + k + 'v', pct(v)); });
  };
  var ebMinI = EB_ACC.indexOf(Math.min.apply(null, EB_ACC)), ebMaxI = EB_ACC.indexOf(Math.max.apply(null, EB_ACC));

  S.push({
    level: 'adv', id: 'emotion-bias', title: 'Bias & Cultural Differences', pillar: 'Fairness', file: 'bias_check.py',
    tag: 'One overall accuracy can hide a group the model fails. <b>Split the score by group</b>, find the cause, and do not deploy while the gap is large.',
    code: [
      'results = {                  # (correct, total) per group',
      '    "A": (344, 400),',
      '    "B": (108, 150),',
      '    "C": (31, 50),',
      '}',
      'train_share = {"A": 0.75, "B": 0.20, "C": 0.05}',
      '',
      'correct = sum(c for c, n in results.values())',
      'total = sum(n for c, n in results.values())',
      'print(f"overall {correct / total:.1%}")     # 80.5%',
      '',
      'acc = {g: c / n for g, (c, n) in results.items()}',
      'gap = max(acc.values()) - min(acc.values())  # 0.24',
      '',
      '# why: skewed data, labels from one culture,',
      '# and different display rules across cultures',
      'MAX_GAP = 0.05',
      'def deploy_ok(acc):',
      '    return max(acc.values()) - min(acc.values()) <= MAX_GAP',
      '',
      'print(deploy_ok(acc))                       # False: do not ship',
      '# fix: balance data, diverse annotators, retest per group',
      'after = {"A": 0.84, "B": 0.81, "C": 0.80}',
      'print(deploy_ok(after))                     # True: gap 0.04'
    ].join('\n'),
    html: svg() +
      I('em3-eb-res', 30, 14, '<span class="region-l">emotion model · test accuracy (illustrative)</span>', { w: 400, h: 256, cls: 'region hidden' }) +
      ebRow('em3-eb-o', 46, 'overall', 'n=' + EB_N) +
      EB_G.map(function (g, k) { return ebRow('em3-eb-g' + k, 104 + k * 42, 'group ' + g.k, 'n=' + g.n); }).join('') +
      I('em3-eb-gap', 44, 234, 'gap: ' + pct(EB_ACC[ebMaxI]) + ' − ' + pct(EB_ACC[ebMinI]) + ' = <b>' + EB_PTS(EB_GAP) + ' points</b>',
        { cls: 'chip red hidden' }) +
      I('em3-eb-gt', 30, 284, '<div class="hd">deploy gate · max gap ' + EB_PTS(EB_MAX) + ' points</div>' +
        '<div class="field"><i>largest gap between groups</i><b id="em3-eb-gv">–</b></div>' +
        '<div class="field"><i>decision</i><b id="em3-eb-gd">–</b></div>', { w: 400, cls: 'card gray hidden' }) +
      I('em3-eb-c0', 450, 40, '<div class="hd">1 · skewed training data</div>' +
        '<div class="em3-minis">' + EB_G.map(function (g, k) {
          return '<div class="em3-mini"><span>' + g.k + '</span><span class="em3-bar"><i id="em3-eb-t' + k + '"></i></span>' +
            '<b class="em3-bv">' + pct(g.tr) + '</b></div>';
        }).join('') + '</div>', { w: 320, cls: 'card amber hidden' }) +
      I('em3-eb-c1', 450, 118, '<div class="hd">2 · labels from one culture</div>' +
        '<div class="em3-txt"><b>' + EB_G[0].ann + ' of 10</b> annotators share group A’s culture: their reading becomes the “truth”.</div>',
        { w: 320, cls: 'card amber hidden' }) +
      I('em3-eb-c2', 450, 210, '<div class="hd">3 · different display rules</div>' +
        '<div class="em3-txt">Norms for showing feelings differ. A polite smile can hide discomfort.</div>',
        { w: 320, cls: 'card amber hidden' }) +
      I('em3-eb-fx', 450, 302, '<div class="hd">mitigate</div>' +
        '<div class="em3-txt">Balance data · diverse annotators · test <b>every group</b> · no deploy while the gap is large.</div>',
        { w: 320, cls: 'card green hidden' }) +
      moral('em3-eb-moral', 398, 'Report accuracy per group, not one average'),
    steps: [
      { line: [0, 1, 2, 3, 4, 7, 8, 9], say: 'An emotion model scores <b>' + pct(EB_ALL, 1) + '</b> on a test set of ' + EB_N + ' faces. One number — it looks ready to ship.', run: function (a) {
        a.show('em3-eb-res em3-eb-o');
        a.later(300, function () { a.css('em3-eb-ob', 'width', pct(EB_ALL, 1)); a.set('em3-eb-ov', pct(EB_ALL, 1)); });
      }, wait: 2800 },
      { line: [11], say: 'Now split the same results by group: <b>' + EB_G.map(function (g, k) { return g.k + ' ' + pct(EB_ACC[k]); }).join(', ') + '</b>.', run: function (a) {
        a.show(ebRows);
        a.later(300, function () { ebFill(a, EB_ACC); });
      }, wait: 2800 },
      { line: [12], say: 'A gap of <b>' + EB_PTS(EB_GAP) + ' points</b>. The average hid it because group A is ' + pct(EB_G[0].n / EB_N) +
        ' of the test set, so the total mostly measures group A.', run: function (a) {
        tone(a, 'em3-eb-g' + ebMinI, 'red'); a.add('em3-eb-g' + ebMinI, 'glow');
        tone(a, 'em3-eb-g' + ebMaxI, 'blue');
        a.show('em3-eb-gap');
      }, wait: 3200 },
      { line: [5], say: 'Cause 1: <b>skewed training data</b>. Group C is only ' + pct(EB_G[2].tr) + ' of the training faces, so the model learned little about it.', run: function (a) {
        a.rm('em3-eb-g' + ebMinI, 'glow');
        a.show('em3-eb-c0');
        a.later(300, function () { EB_G.forEach(function (g, k) { a.css('em3-eb-t' + k, 'width', pct(g.tr)); }); });
      }, wait: 3000 },
      { line: [14], say: 'Cause 2: <b>labels from one culture</b>. If most annotators share one culture, the “correct” answer is their interpretation.', run: function (a) {
        a.show('em3-eb-c1');
      }, wait: 3000 },
      { line: [15], say: 'Cause 3: <b>display rules</b> — the social norms about showing feelings — differ between cultures. The same feeling can look different, and the same face can mean different things.', run: function (a) {
        a.show('em3-eb-c2');
      }, wait: 3600 },
      { line: [16, 17, 18, 20], say: 'A deploy gate allows at most a ' + EB_PTS(EB_MAX) + '-point gap. ' + EB_PTS(EB_GAP) + ' points fails: <b>do not deploy</b>.', run: function (a) {
        a.show('em3-eb-gt');
        a.set('em3-eb-gv', EB_PTS(EB_GAP) + ' points');
        a.later(400, function () { tone(a, 'em3-eb-gt', 'red'); a.set('em3-eb-gd', '✗ do not deploy'); });
      }, wait: 3000 },
      { line: [21, 22, 23], say: 'After balancing the data, using diverse annotators and retesting each group, the gap is <b>' + EB_PTS(EB_GAP2) +
        ' points</b>. It passes the gate — but keep checking it after launch.', run: function (a) {
        a.show('em3-eb-fx');
        a.hide('em3-eb-gap');
        tone(a, ebRows, 'green');
        ebFill(a, EB_AFTER);
        tone(a, 'em3-eb-gt', 'green');
        a.set('em3-eb-gv', EB_PTS(EB_GAP2) + ' points');
        a.set('em3-eb-gd', '✓ ok to pilot');
      }, wait: 3600 },
      { line: [11, 12], say: 'An average can hide the people a model fails. Measure each group.', run: function (a) {
        a.show('em3-eb-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Measuring emotion models ======================= */
  /* 10 short voice clips, labelled by 3 annotators: H happy, N neutral, A angry */
  var ME_CAT = ['H', 'N', 'A'];
  var ME_TONE = { H: 'amber', N: 'gray', A: 'purple' };
  var ME_R = ['HHNANHANHN', 'HNNAHHANNN', 'HNNAHHANHA'].map(function (s) { return s.split(''); });
  var ME_M = 'HNNAHHNNHA'.split('');
  var ME_K = ME_R[0].length;
  var meAgree = function (a, b) { return range(a.length).filter(function (i) { return a[i] === b[i]; }).length / a.length; };
  var meCount = function (xs, c) { return xs.filter(function (x) { return x === c; }).length; };
  var ME_PO = meAgree(ME_R[0], ME_R[1]);
  var ME_PE = sum(ME_CAT.map(function (c) { return meCount(ME_R[0], c) * meCount(ME_R[1], c); })) / (ME_K * ME_K);
  var ME_KAPPA = (ME_PO - ME_PE) / (1 - ME_PE);
  var ME_SOFT = range(ME_K).map(function (i) {
    var v = ME_R.map(function (r) { return r[i]; });
    return ME_CAT.map(function (c) { return meCount(v, c) / ME_R.length; });
  });
  var ME_AMB = range(ME_K).filter(function (i) { return ME_SOFT[i].indexOf(1) < 0; });
  var ME_HARD = meAgree(ME_M, ME_R[0]);
  var ME_CRED = ME_M.map(function (m, i) { return ME_SOFT[i][ME_CAT.indexOf(m)]; });
  var ME_SSC = sum(ME_CRED) / ME_K;
  var ME_MISS = range(ME_K).filter(function (i) { return ME_M[i] !== ME_R[0][i]; });
  var ME_CLEAR = ME_MISS.filter(function (i) { return ME_AMB.indexOf(i) < 0; });
  var meShare = function (r, c) { return num(meCount(ME_R[r], c) / ME_K, 1).replace(/^0/, ''); };
  var ME_PEQ = ME_CAT.map(function (c) { return c + ' ' + meShare(0, c) + '×' + meShare(1, c); }).join(' + ');
  if (num(ME_PO) !== '0.70' || num(ME_PE) !== '0.36' || num(ME_KAPPA) !== '0.53' || ME_AMB.join() !== '1,4,8,9' ||
    num(ME_HARD) !== '0.60' || num(ME_SSC) !== '0.73' || ME_MISS.join() !== '1,4,6,9' || ME_CLEAR.join() !== '6' ||
    ME_PEQ !== 'H .4×.3 + N .4×.5 + A .2×.2') throw new Error('measuring-emotion-models: data');

  var ME_RY = function (k) { return 44 + k * 30; };
  var meLb = function (id, c, extra) { return '<b class="em3-lb ' + ME_TONE[c] + (extra || '') + '" id="' + id + '">' + c + '</b>'; };
  var meFrac = function (v) { return v === 1 ? '1' : v === 0 ? '0' : num(v).replace(/^0/, ''); };
  var meRows = ids('em3-me-row', ME_K);
  var meRow = function (k) {
    return I('em3-me-row' + k, 30, ME_RY(k),
      '<span class="em3-c0">clip&nbsp;' + k + '</span>' +
      range(3).map(function (r) { return '<span class="em3-c1">' + meLb('em3-me-l' + r + '-' + k, ME_R[r][k], ' hidden') + '</span>'; }).join('') +
      '<span class="em3-c2 hidden" id="em3-me-a' + k + '">' + (ME_R[0][k] === ME_R[1][k] ? '<i class="em3-ok">✓</i>' : '<i class="em3-no">✗</i>') + '</span>' +
      '<span class="em3-c3"><span class="em3-soft hidden" id="em3-me-s' + k + '">' +
        ME_CAT.map(function (c, j) {
          var v = ME_SOFT[k][j];
          return '<i class="' + ME_TONE[c] + '" id="em3-me-s' + k + '-' + j + '">' + (v ? c + ' ' + meFrac(v) : '') + '</i>';
        }).join('') + '</span></span>' +
      '<span class="em3-c1">' + meLb('em3-me-p' + k, ME_M[k], ' hidden') + '</span>' +
      '<span class="em3-c4 hidden" id="em3-me-c' + k + '">+' + meFrac(ME_CRED[k]) + '</span>',
      { w: 486, h: 26, cls: 'em3-trow hidden' });
  };
  var meLabels = function (r) { return range(ME_K).map(function (k) { return 'em3-me-l' + r + '-' + k; }); };
  var meSoftFill = function (a) {
    range(ME_K).forEach(function (k) { ME_CAT.forEach(function (c, j) { a.css('em3-me-s' + k + '-' + j, 'width', pct(ME_SOFT[k][j], 2)); }); });
  };

  S.push({
    level: 'adv', id: 'measuring-emotion-models', title: 'Measuring Emotion Models', pillar: 'Evaluation', file: 'agreement.py',
    tag: 'People disagree about emotions. Measure that with <b>agreement</b> and <b>Cohen’s kappa</b>, keep it as <b>soft labels</b>, and expect no model to beat it.',
    code: [
      'from collections import Counter',
      '# 10 short voice clips, labelled by 3 people',
      'r1 = list("HHNANHANHN")    # H happy, N neutral, A angry',
      'r2 = list("HNNAHHANNN")',
      'r3 = list("HNNAHHANHA")',
      '',
      'def agree(a, b):',
      '    return sum(x == y for x, y in zip(a, b)) / len(a)',
      '',
      'def kappa(a, b):',
      '    po = agree(a, b)                            # 0.70 observed',
      '    ca, cb, n = Counter(a), Counter(b), len(a)',
      '    pe = sum(ca[k] * cb[k] for k in ca) / n**2  # 0.36 chance',
      '    return (po - pe) / (1 - pe)                 # 0.53 moderate',
      '',
      'def soft(i):                                    # label distribution',
      '    votes = Counter([r1[i], r2[i], r3[i]])',
      '    return {k: v / 3 for k, v in votes.items()}',
      '',
      'model = list("HNNAHHNNHA")',
      'hard = agree(model, r1)                         # 0.60',
      'credit = [soft(i).get(m, 0) for i, m in enumerate(model)]',
      'soft_score = sum(credit) / len(model)           # 0.73',
      '# ceiling: against one person, a model cannot honestly',
      '# beat how often people agree with each other (0.70)'
    ].join('\n'),
    html: svg() +
      I('em3-me-th', 38, 20, '<span class="em3-c0">clip</span><span class="em3-c1">R1</span><span class="em3-c1">R2</span><span class="em3-c1">R3</span>' +
        '<span class="em3-c2" id="em3-me-ha">R1=R2</span><span class="em3-c3" id="em3-me-hs">soft label (3 votes)</span>' +
        '<span class="em3-c1" id="em3-me-hm">model</span><span class="em3-c4" id="em3-me-hc">credit</span>', { w: 480, cls: 'em3-th hidden' }) +
      range(ME_K).map(meRow).join('') +
      I('em3-me-key', 30, 350, '<div class="em3-key">' + meLb('em3-me-k0', 'H') + 'happy ' + meLb('em3-me-k1', 'N') + 'neutral ' +
        meLb('em3-me-k2', 'A') + 'angry · R1–R3 = three annotators</div>', { w: 486, cls: 'hidden' }) +
      I('em3-me-kp', 530, 40, '<div class="hd">Cohen’s kappa · R1 vs R2</div>' +
        '<div class="field"><i>observed p<sub>o</sub></i><b id="em3-me-po">–</b></div>' +
        '<div class="field"><i>by chance p<sub>e</sub></i><b id="em3-me-pe">–</b></div>' +
        '<div class="em3-eq hidden" id="em3-me-peq">' + ME_PEQ + '</div>' +
        '<div class="field"><i>kappa κ</i><b id="em3-me-k">–</b></div>' +
        '<div class="em3-eq hidden" id="em3-me-kq">(p<sub>o</sub> − p<sub>e</sub>) / (1 − p<sub>e</sub>)</div>', { w: 240, cls: 'card blue hidden' }) +
      I('em3-me-sc', 530, 232, '<div class="hd">scoring the model</div>' +
        '<div class="field"><i>vs R1 only (hard)</i><b id="em3-me-sh">–</b></div>' +
        '<div class="field"><i>soft-label score</i><b id="em3-me-ss">–</b></div>' +
        '<div class="field" id="em3-me-sf"><i>people: R1 vs R2</i><b id="em3-me-sa">–</b></div>', { w: 240, cls: 'card purple hidden' }) +
      I('em3-me-cl', 30, 346, 'Human agreement is the <b>ceiling</b>: scoring far higher against one person means copying that person.',
        { w: 486, cls: 'em3-note amber hidden' }) +
      moral('em3-me-moral', 398, 'A model can only be as sure as the people who labelled it'),
    steps: [
      { line: [1, 2], say: 'Ten short voice clips. Annotator R1 listens and labels each one <b>happy</b>, <b>neutral</b> or <b>angry</b>.', run: function (a) {
        a.show('em3-me-th em3-me-key');
        a.show(meRows);
        a.later(300, function () { a.show(meLabels(0)); });
      }, wait: 2600 },
      { line: [3, 4], say: 'Two more people label the <b>same</b> clips. On <b>' + ME_AMB.length + ' of ' + ME_K + '</b> clips they do not all agree.', run: function (a) {
        a.show(meLabels(1));
        a.later(400, function () { a.show(meLabels(2)); });
        a.later(800, function () { a.add(ME_AMB.map(function (k) { return 'em3-me-row' + k; }), 'em3-amb'); });
      }, wait: 3000 },
      { line: [6, 7], say: 'Simple <b>agreement</b>: R1 and R2 match on ' + Math.round(ME_PO * ME_K) + ' of ' + ME_K + ' clips, so p<sub>o</sub> = <b>' + num(ME_PO) + '</b>.', run: function (a) {
        a.show('em3-me-kp');
        a.show(ids('em3-me-a', ME_K));
        a.later(400, function () { a.set('em3-me-po', num(ME_PO)); });
      }, wait: 2800 },
      { line: [11, 12], say: 'But some matches happen <b>by chance</b>. From how often each person uses each label: p<sub>e</sub> = ' + ME_PEQ + ' = <b>' + num(ME_PE) + '</b>.', run: function (a) {
        a.show('em3-me-peq');
        a.set('em3-me-pe', num(ME_PE));
      }, wait: 3400 },
      { line: [9, 13], say: '<b>Cohen’s kappa</b> keeps only agreement beyond chance: (' + num(ME_PO) + ' − ' + num(ME_PE) + ') / (1 − ' + num(ME_PE) + ') = <b>' +
        num(ME_KAPPA) + '</b> — only “moderate”.', run: function (a) {
        a.show('em3-me-kq');
        a.set('em3-me-k', num(ME_KAPPA) + ' · moderate');
        tone(a, 'em3-me-kp', 'amber');
      }, wait: 3200 },
      { line: [15, 16, 17], say: 'So do not force one “true” emotion. A <b>soft label</b> keeps the votes: clip 1 is <b>N ' + meFrac(ME_SOFT[1][1]) + '</b>, <b>H ' +
        meFrac(ME_SOFT[1][0]) + '</b>.', run: function (a) {
        a.show(ids('em3-me-s', ME_K));
        a.later(300, function () { meSoftFill(a); });
      }, wait: 3200 },
      { line: [19, 20], say: 'Score a model against R1 alone: it misses ' + ME_MISS.length + ' clips, so hard accuracy is only <b>' + num(ME_HARD) + '</b>.', run: function (a) {
        a.show('em3-me-sc');
        a.show(ids('em3-me-p', ME_K));
        tone(a, 'em3-me-sc', 'purple');
        ME_MISS.forEach(function (k) { a.add('em3-me-p' + k, 'em3-hi'); tone(a, 'em3-me-p' + k, 'red'); });
        a.later(400, function () { a.set('em3-me-sh', num(ME_HARD)); });
      }, wait: 3000 },
      { line: [21, 22], say: 'With soft labels, each answer earns the share of people who chose it. Score: <b>' + num(ME_SSC) + '</b>. Only clip ' +
        ME_CLEAR.join(', ') + ' — where all three said angry — is a clear mistake.', run: function (a) {
        a.show(ids('em3-me-c', ME_K));
        ME_MISS.forEach(function (k) { if (ME_CLEAR.indexOf(k) < 0) tone(a, 'em3-me-p' + k, 'blue'); });
        a.add('em3-me-row' + ME_CLEAR[0], 'glow');
        a.set('em3-me-ss', num(ME_SSC));
      }, wait: 3600 },
      { line: [23, 24], say: 'Two careful people agree only <b>' + pct(ME_PO) + '</b> of the time. A model that claims far more against one person’s labels has learned that person, not emotion.', run: function (a) {
        a.rm('em3-me-row' + ME_CLEAR[0], 'glow');
        a.set('em3-me-sa', num(ME_PO));
        a.add('em3-me-sf', 'em3-hi');
        a.hide('em3-me-key'); a.show('em3-me-cl');
      }, wait: 3600 },
      { line: [12, 13], say: 'Measure how much people agree before you measure the model.', run: function (a) {
        a.show('em3-me-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mood-tracking': {
      facts: [
        ['Valence', 'How negative or positive something sounds, often scored from −1 to +1. With arousal (calm ↔ excited) it forms the common two-axis “circumplex” model of affect'],
        ['EMA', '<code>s = α·x + (1 − α)·s_prev</code>. A score k messages back has weight <code>α(1 − α)^k</code>, so old messages fade smoothly'],
        ['Choosing α', 'Large α (0.6–0.8) reacts fast but stays noisy; small α (0.1–0.3) is smooth but slow to notice real change'],
        ['Moving average', 'Equal weight on the last k scores; it lags a real change by about (k − 1) / 2 messages and drops old scores abruptly'],
        ['Run length', 'Requiring N points in a row (or separate “on” and “off” thresholds, called hysteresis) stops an alert from flickering on and off']
      ],
      pitfalls: [
        'Acting on one message: sarcasm, typos, quotes and jokes all produce single negative spikes.',
        'Reading the score as the person’s feelings. It measures the <b>words</b>; it is not a diagnosis and must never be presented as one.',
        'Mixing who the emotion is about: “I’m so angry at myself” and “I’m angry at you” score alike but need different responses.',
        'Storing mood histories without consent. Emotion data is sensitive personal data in many laws and needs a clear purpose and retention limit.'
      ],
      uses: [
        'Support chats: hand a frustrated customer to a human before they give up.',
        'Aggregate dashboards: how the mood of conversations about a product changes over weeks.',
        'Voice assistants and tutoring apps that adapt tone or pacing — with the user’s knowledge and an easy opt-out.'
      ],
      interview: [
        { q: 'EMA or simple moving average — which would you use for live chat?', a: 'Usually an EMA: it needs only the last trend value (one number of memory), reacts to recent messages most, and has no hard window edge. A moving average is easier to explain and treats the last k messages equally.' },
        { q: 'How would you choose α and the alert rule?', a: 'Label past conversations with the outcome you care about (for example escalations), then try several α, thresholds and run lengths. Pick the setting that catches real drops early with few false alarms, and check it separately for different user groups.' },
        { q: 'What should the system do when the alert fires?', a: 'Something low-risk and helpful: apologise, simplify, or offer a human. It should not tell the user how they feel, make a high-stakes decision, or store a mood label about them without consent.' }
      ]
    },

    'emotion-bias': {
      facts: [
        ['Disaggregated evaluation', 'Report accuracy (and error types) separately for each group, not just one average'],
        ['Display rules', 'Social norms about when and how strongly to show an emotion; they differ between cultures, settings and people'],
        ['Faces are ambiguous', 'A large review (Barrett et al., 2019) found that facial movements signal emotions less reliably and less universally than often assumed'],
        ['Small groups, wide error bars', 'Group C’s 62% on n = 50 has a 95% confidence interval of roughly ±13 points, so collect enough test data per group'],
        ['Regulation', 'The EU AI Act bans AI that infers emotions in workplaces and schools, except for medical or safety reasons']
      ],
      pitfalls: [
        'Shipping on the overall number: the largest group dominates it.',
        'Testing groups with only a handful of examples, then treating the result as exact.',
        'Balancing the data but keeping labels from one culture — the label bias stays.',
        'Assuming a passed gate means the use is acceptable. Hiring, policing or grading people from their faces is risky even with equal accuracy.'
      ],
      uses: [
        'Model cards that list accuracy per group, the data used, and uses the model is not suitable for.',
        'Fairness audits and deploy gates in the release checklist.',
        'Procurement reviews: asking a vendor for per-group test results before buying an emotion API.'
      ],
      interview: [
        { q: 'Overall accuracy is 80.5%. Why is that not enough?', a: 'The average is weighted by group size. If one group makes up two-thirds of the test set, the average mostly reflects that group and can hide a much worse result for a smaller group.' },
        { q: 'Name three causes of an accuracy gap between cultural groups.', a: 'Training data dominated by one group; labels given by annotators from one culture, so their interpretation becomes the truth; and different display rules, so the same expression does not mean the same thing everywhere.' },
        { q: 'The gap cannot be closed. What now?', a: 'Do not deploy for that use. Narrow the scope, keep a human in the loop, or choose a method that does not rely on inferring emotion — and document the limitation.' }
      ]
    },

    'measuring-emotion-models': {
      facts: [
        ['Cohen’s kappa', '<code>κ = (p_o − p_e) / (1 − p_e)</code>: 1 is perfect agreement, 0 is no better than chance'],
        ['Rough scale', 'Landis & Koch (1977): 0.41–0.60 moderate, 0.61–0.80 substantial, above 0.80 almost perfect'],
        ['More than two raters', 'Use Fleiss’ kappa or Krippendorff’s alpha, which also handles missing labels'],
        ['Soft labels', 'Keep the vote shares (for example N 0.67, H 0.33) and train with cross-entropy against that distribution'],
        ['Ceiling', 'Agreement between people on emotion labels is often only moderate, especially for subtle or mixed feelings']
      ],
      pitfalls: [
        'Reporting raw agreement only: with one very common label, two careless raters can agree a lot by chance.',
        'Majority voting and then throwing the votes away — the model learns false certainty on ambiguous clips.',
        'Using the same annotator’s labels for training and testing, then celebrating accuracy above human agreement.',
        'Treating labels as the speaker’s true feeling; they are what listeners <b>perceived</b>.'
      ],
      uses: [
        'Annotation projects: measure kappa on a pilot batch and fix the guidelines before labelling everything.',
        'Benchmarks: report human agreement next to model scores so readers know the ceiling.',
        'Training: soft labels and label smoothing give better-calibrated emotion classifiers.'
      ],
      interview: [
        { q: 'Why use kappa instead of percent agreement?', a: 'Percent agreement counts matches that would happen by chance. Kappa subtracts the agreement expected from each rater’s label frequencies, so it shows how much real agreement there is.' },
        { q: 'What is a soft label and when is it useful?', a: 'A distribution over classes, such as the share of annotators who chose each one. It is useful when the task is genuinely ambiguous, because it keeps the disagreement instead of hiding it.' },
        { q: 'A vendor claims 97% emotion recognition accuracy. What do you ask?', a: 'Accuracy against whose labels, how much the annotators agreed with each other, on what data and which groups, and whether the clips were posed by actors or natural. A score far above human agreement usually means easy, posed data or a leaky test set.' }
      ]
    }
  });
})();
