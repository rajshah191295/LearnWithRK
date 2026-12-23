/* Statistics track — REAL-WORLD lessons (level 'pro'): an A/B test with many metrics, weighting a
 * survey, a forecast with uncertainty and misleading statistics, all at the fictional shop Kitebird.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed below from the fixed data the code shows, and a check throws
 * if one drifts. Each step sets its end state, so fast-forward (a.instant) lands on the same picture
 * as live playback. Reuses the track's st-* vocabulary (track.css); new CSS is in realworld.css,
 * where every class is prefixed `dst-p-` (element ids too). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var P = 'dst-p-';

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  var num = function (v, dp) { return v.toFixed(dp).replace('-', '−'); };
  var pct = function (v, dp) { return (v * 100).toFixed(dp || 0) + '%'; };
  var pth = function (id, d, cls, extra) {
    return '<path id="' + id + '" class="' + cls + '" d="' + d + '" style=\'d: path("' + d + '")\'' + (extra || '') + '/>';
  };
  var setD = function (a, id, d) { a.css(id, 'd', 'path("' + d + '")'); };
  var seg = function (x1, y1, x2, y2) { return 'M ' + f1(x1) + ' ' + f1(y1) + ' L ' + f1(x2) + ' ' + f1(y2); };
  var rect = function (x0, x1, base, top) {
    return 'M ' + f1(x0) + ' ' + base + ' L ' + f1(x0) + ' ' + f1(top) + ' L ' + f1(x1) + ' ' + f1(top) + ' L ' + f1(x1) + ' ' + base + ' Z';
  };
  var on = function (a, list) { a.rm(list, 'st-off'); };
  var off = function (a, list) { a.add(list, 'st-off'); };
  var field = function (label, id, val) { return '<div class="field"><i>' + label + '</i><b id="' + id + '">' + (val || '—') + '</b></div>'; };
  var dot = function (id, x, y, s, cls) { return I(id, x - s / 2, y - s / 2, '', { w: s, h: s, cls: 'st-dot ' + cls }); };
  /* standard normal: cdf (Abramowitz–Stegun 7.1.26, error < 1e-7) and pdf */
  var erf = function (x) {
    var sg = x < 0 ? -1 : 1; x = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return sg * y;
  };
  var Phi = function (x) { return 0.5 * (1 + erf(x / Math.SQRT2)); };
  var npdf = function (x, mu, s) { return Math.exp(-0.5 * Math.pow((x - mu) / s, 2)) / (s * Math.sqrt(2 * Math.PI)); };
  var check = function (ok, name) { if (!ok) throw new Error('stats realworld: ' + name + ' data drifted'); };

  var S = [];

  /* ======================= 1. A/B test with many metrics ======================= */
  var AB_N = 20000, AB_CA = 1000, AB_CB = 1130;                  /* buyers per arm */
  var abPool = (AB_CA + AB_CB) / (2 * AB_N);
  var abSE = Math.sqrt(abPool * (1 - abPool) * 2 / AB_N);
  var abZ = (AB_CB - AB_CA) / AB_N / abSE;
  var abP = 2 * (1 - Phi(abZ));
  /* the dashboard: the pre-registered primary metric plus 7 others, sorted by p-value */
  var AB_M = [
    { name: 'conversion', p: abP },
    { name: 'add-on sales', p: 0.012 },
    { name: 'avg basket', p: 0.041 },
    { name: 'time to pay', p: 0.090 },
    { name: 'return visits', p: 0.220 },
    { name: 'support chats', p: 0.380 },
    { name: 'promo use', p: 0.510 },
    { name: 'reviews left', p: 0.740 }
  ];
  var AB_K = AB_M.length;
  var abNaive = AB_M.map(function (m) { return m.p < 0.05; });
  var abNaiveN = abNaive.filter(Boolean).length;
  var abFWER = 1 - Math.pow(0.95, AB_K);
  var abLim = AB_M.map(function (m, i) { return 0.05 / (AB_K - i); });   /* Holm step-down limits */
  var abWin = [], abStop = false;
  AB_M.forEach(function (m, i) { if (!abStop && m.p <= abLim[i]) abWin.push(true); else { abStop = true; abWin.push(false); } });
  var AB_RA = 400, AB_RB = 420;                                   /* refunds per arm (guardrail) */
  var abRa = AB_RA / AB_N, abRb = AB_RB / AB_N, abD = abRb - abRa;
  var abUp = abD + 1.96 * Math.sqrt(abRa * (1 - abRa) / AB_N + abRb * (1 - abRb) / AB_N);
  var AB_MARGIN = 0.005;
  var fmtP = function (p) { return p < 0.01 ? p.toFixed(4) : p.toFixed(3); };
  var pp = function (v) { return (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(2) + ' pp'; };
  check(AB_M.every(function (m, i) { return !i || m.p >= AB_M[i - 1].p; }), 'ab sort');
  check(num(abZ, 2) === '2.89' && fmtP(abP) === '0.0038' && abNaiveN === 3 && pct(abFWER) === '34%', 'ab test');
  check(abWin.join() === 'true,false,false,false,false,false,false,false' && abLim[1].toFixed(4) === '0.0071', 'ab holm');
  check(pp(abD) === '+0.10 pp' && pp(abUp) === '+0.38 pp' && abUp < AB_MARGIN, 'ab guardrail');

  var abRow = function (m, k) {
    return I(P + 'ab-r' + k, 20, 70 + k * 36,
      '<span class="dst-p-nm">' + m.name + '</span>' +
      '<span class="dst-p-c" id="' + P + 'ab-p' + k + '">–</span>' +
      '<span class="dst-p-c" id="' + P + 'ab-n' + k + '">–</span>' +
      '<span class="dst-p-c" id="' + P + 'ab-l' + k + '">–</span>' +
      '<span class="dst-p-c" id="' + P + 'ab-v' + k + '">–</span>',
      { w: 470, h: 30, cls: 'dst-p-row gray hidden' });
  };
  var AB_ROWS = ids(P + 'ab-r', AB_K);
  var abFillP = function (a, k) {
    a.set(P + 'ab-p' + k, fmtP(AB_M[k].p));
    a.set(P + 'ab-n' + k, abNaive[k] ? '✓' : '·');
    tone(a, P + 'ab-n' + k, abNaive[k] ? 'green' : null);
  };
  var abFillV = function (a, k) {
    a.set(P + 'ab-v' + k, abWin[k] ? '✓' : '✗');
    tone(a, P + 'ab-v' + k, abWin[k] ? 'green' : 'red');
    tone(a, P + 'ab-r' + k, abWin[k] ? 'green' : abNaive[k] ? 'red' : 'gray');
  };

  S.push({
    level: 'pro', id: 'st-ab-test-case', title: 'A/B Test with Many Metrics', pillar: 'Experiments', file: 'checkout_test.py',
    tag: 'One test, eight metrics: decide on the <b>primary</b> metric, correct for the rest, and check a <b>guardrail</b> before you ship.',
    code: [
      'from scipy.stats import norm',
      'n = 20_000              # users per arm',
      'buy_a, buy_b = 1000, 1130',
      'p = (buy_a + buy_b) / (2 * n)',
      'se = (p * (1 - p) * 2 / n) ** 0.5',
      'z = (buy_b - buy_a) / n / se   # 2.89',
      'p_conv = 2 * norm.sf(z)        # 0.0038',
      'pv = {"conversion": p_conv,',
      '      "add-on sales": 0.012,',
      '      "avg basket": 0.041}  # + 5 more',
      'm = 8                          # metrics',
      '1 - 0.95 ** m       # 0.34 false win',
      '# Holm: k-th smallest vs 0.05/(m-k)',
      'wins = []',
      'for k, name in enumerate(',
      '        sorted(pv, key=pv.get)):',
      '    if pv[name] > 0.05 / (m - k):',
      '        break',
      '    wins.append(name)  # [conversion]',
      'ra, rb = 400 / n, 420 / n  # refunds',
      'd = rb - ra                # +0.10 pp',
      'v = ra*(1-ra)/n + rb*(1-rb)/n',
      'upper = d + 1.96 * v ** 0.5  # +0.38 pp',
      'ok = upper < 0.005   # guardrail 0.5 pp',
      'ship = wins == ["conversion"] and ok'
    ].join('\n'),
    html: svg() +
      I(P + 'ab-hdr', 20, 44, '<span class="dst-p-nm">metric</span><span class="dst-p-c">p</span><span class="dst-p-c">p &lt; .05</span>' +
        '<span class="dst-p-c">Holm</span><span class="dst-p-c">win?</span>', { w: 470, h: 22, cls: 'dst-p-row dst-p-head hidden' }) +
      AB_M.map(abRow).join('') +
      I(P + 'ab-card', 512, 44, '<div class="hd">Kitebird · new checkout</div>' +
        field('users per arm', P + 'ab-fn', '20,000') +
        field('conversion A', P + 'ab-fa', pct(AB_CA / AB_N, 2)) +
        field('conversion B', P + 'ab-fb', pct(AB_CB / AB_N, 2)) +
        field('z', P + 'ab-fz') + field('p (primary)', P + 'ab-fp'), { w: 268, cls: 'card blue hidden' }) +
      I(P + 'ab-guard', 512, 44, '<div class="hd">guardrail · refund rate</div>' +
        field('refunds A', P + 'ab-ga', pct(abRa, 2)) +
        field('refunds B', P + 'ab-gb', pct(abRb, 2)) +
        field('change', P + 'ab-gd', pp(abD)) +
        field('95% CI upper end', P + 'ab-gu', pp(abUp)) +
        field('allowed rise', P + 'ab-gm', '≤ +0.50 pp') +
        '<div class="dst-p-verdict green">guardrail OK</div>', { w: 268, cls: 'card amber hidden' }) +
      I(P + 'ab-fw', 512, 304, '<b>' + AB_K + ' tests at α = 0.05</b><br>If nothing changed: P(≥ 1 false win) = 1 − 0.95<sup>' + AB_K + '</sup> = ' + pct(abFWER),
        { w: 268, cls: 'st-note amber hidden' }) +
      I(P + 'ab-dec', 512, 304, '<b>Ship the new checkout.</b><br>Report conversion only. Test add-on sales next.',
        { w: 268, cls: 'st-note green hidden' }) +
      moral(P + 'ab-moral', 398, 'Pick one primary metric up front; treat the other “wins” as ideas to test'),
    steps: [
      { line: [1, 2], say: 'Kitebird tests a new checkout on <b>20,000 users per arm</b>. Before the test, the team chose <b>conversion</b> as the primary metric. The dashboard tracks 8 metrics.', run: function (a) {
        a.show(P + 'ab-card ' + P + 'ab-hdr');
        range(AB_K).forEach(function (k) { a.later(k * 110, function () { a.show(P + 'ab-r' + k); }); });
      }, wait: 2800 },
      { line: [3, 4, 5, 6], say: 'Primary metric: ' + pct(AB_CA / AB_N, 2) + ' → ' + pct(AB_CB / AB_N, 2) + '. A two-proportion z-test gives <b>z = ' + num(abZ, 2) + ', p = ' + fmtP(abP) + '</b>.', run: function (a) {
        a.set(P + 'ab-fz', num(abZ, 2)); a.set(P + 'ab-fp', fmtP(abP));
        abFillP(a, 0); tone(a, P + 'ab-r0', 'blue'); a.add(P + 'ab-r0', 'glow');
      }, wait: 2800 },
      { line: [7, 8, 9], say: 'The other 7 metrics get p-values too. <b>' + abNaiveN + ' of ' + AB_K + '</b> are below 0.05. The team is excited: add-on sales and basket size “won” as well!', run: function (a) {
        a.rm(AB_ROWS, 'glow');
        range(AB_K).forEach(function (k) { a.later(k * 120, function () { abFillP(a, k); }); });
        a.later(AB_K * 120, function () { tone(a, P + 'ab-r1 ' + P + 'ab-r2', 'green'); a.add(P + 'ab-r1 ' + P + 'ab-r2', 'glow'); });
      }, wait: 3000 },
      { line: [10, 11], say: 'But each test has a 5% false-alarm rate. Over 8 tests, the chance of <b>at least one</b> false win is ' + pct(abFWER) + ', even if nothing changed.', run: function (a) {
        a.rm(AB_ROWS, 'glow');
        a.show(P + 'ab-fw'); a.flash(P + 'ab-fw', 'pulse');
      }, wait: 3200 },
      { line: [12, 13, 14, 15, 16], say: 'The <b>Holm</b> correction compares the smallest p with 0.05/8, the next with 0.05/7, and so on, and stops at the first failure.', run: function (a) {
        range(AB_K).forEach(function (k) { a.later(k * 110, function () { a.set(P + 'ab-l' + k, abLim[k].toFixed(4)); }); });
      }, wait: 3000 },
      { line: [16, 17, 18], say: 'Conversion passes (' + fmtP(abP) + ' ≤ ' + abLim[0].toFixed(4) + '). Add-on sales fails (' + fmtP(AB_M[1].p) + ' > ' + abLim[1].toFixed(4) + '), so Holm stops there. Only <b>conversion</b> is a real win.', run: function (a) {
        range(AB_K).forEach(function (k) { a.set(P + 'ab-l' + k, abLim[k].toFixed(4)); });
        range(AB_K).forEach(function (k) { a.later(k * 120, function () { abFillV(a, k); }); });
        a.later(300, function () { a.flash(P + 'ab-r1 ' + P + 'ab-r2', 'shake'); });
      }, wait: 3400 },
      { line: [19, 20, 21, 22, 23], say: '<b>Guardrail</b>: refunds must not rise by more than 0.5 pp. They went ' + pct(abRa, 2) + ' → ' + pct(abRb, 2) + '. The 95% CI upper end is ' + pp(abUp) + ', inside the limit.', run: function (a) {
        a.hide(P + 'ab-card'); a.show(P + 'ab-guard');
      }, wait: 3400 },
      { line: [24], say: 'Decision: <b>ship</b>, and report only conversion. The add-on “win” becomes a hypothesis for its own test.', run: function (a) {
        a.hide(P + 'ab-card ' + P + 'ab-fw'); a.show(P + 'ab-guard ' + P + 'ab-dec');
        tone(a, P + 'ab-r0', 'green'); a.add(P + 'ab-r0', 'glow');
      }, wait: 3400 },
      { line: [24], say: 'More metrics means more chances for luck. Decide what counts as a win <b>before</b> you look at the data.', run: function (a) {
        a.rm(AB_ROWS, 'glow');
        a.show(P + 'ab-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Survey weighting ======================= */
  var SV = [
    { k: 'new', pop: 0.50, n: 100, sat: 40, t: 'blue' },
    { k: 'regular', pop: 0.30, n: 150, sat: 90, t: 'amber' },
    { k: 'loyal', pop: 0.20, n: 250, sat: 200, t: 'purple' }
  ];
  var SV_N = SV.reduce(function (s, g) { return s + g.n; }, 0);
  var svRaw = SV.reduce(function (s, g) { return s + g.sat; }, 0) / SV_N;
  SV.forEach(function (g) { g.share = g.n / SV_N; g.rate = g.sat / g.n; g.w = g.pop / g.share; });
  var svSW = SV.reduce(function (s, g) { return s + g.w * g.n; }, 0);
  var svSW2 = SV.reduce(function (s, g) { return s + g.w * g.w * g.n; }, 0);
  var svEst = SV.reduce(function (s, g) { return s + g.w * g.sat; }, 0) / svSW;
  var svNeff = svSW * svSW / svSW2;
  var svMoeRaw = 1.96 * Math.sqrt(svRaw * (1 - svRaw) / SV_N);
  var svMoe = 1.96 * Math.sqrt(svEst * (1 - svEst) / svNeff);
  var SV_TARGET = 0.60;
  var ppx = function (v) { return (v * 100).toFixed(1) + ' pp'; };
  check(SV_N === 500 && pct(svRaw) === '66%' && pct(svEst) === '54%' && Math.round(svNeff) === 307, 'survey');
  check(SV.map(function (g) { return g.w.toFixed(1); }).join() === '2.5,1.0,0.4', 'survey weights');
  check(ppx(svMoeRaw) === '4.2 pp' && ppx(svMoe) === '5.6 pp' && svEst + svMoe < SV_TARGET, 'survey moe');

  var svX = function (v) { return 70 + (v * 100 - 40) * 9; };       /* 40%..80% → x 70..430 */
  var SV_AX = 350;
  var svBar = function (id, y, key) {
    return I(id, 140, y, SV.map(function (g, i) {
      var sh = key === 'pop' ? g.pop : g.share;
      return '<i class="' + g.t + '" id="' + id + i + '" style="width:' + (sh * 100) + '%">' + g.k + ' ' + pct(sh) + '</i>';
    }).join(''), { w: 340, h: 28, cls: 'dst-p-seg hidden' });
  };
  var svRow = function (g, i) {
    return I(P + 'sv-r' + i, 20, 158 + i * 32,
      '<span class="dst-p-nm">' + g.k + '</span>' +
      '<span class="dst-p-c">' + g.n + '</span>' +
      '<span class="dst-p-c">' + g.sat + '</span>' +
      '<span class="dst-p-c" id="' + P + 'sv-q' + i + '">–</span>' +
      '<span class="dst-p-c" id="' + P + 'sv-w' + i + '">–</span>',
      { w: 460, h: 28, cls: 'dst-p-row ' + g.t + ' hidden' });
  };
  var svIv = function (id, y, est, moe, t) {
    return I(id, svX(est - moe), y, '', { w: svX(est + moe) - svX(est - moe), h: 12, cls: 'dst-p-iv ' + t + ' hidden' }) +
      dot(id + 'd', svX(est), y + 6, 14, t + ' hidden');
  };

  S.push({
    level: 'pro', id: 'st-survey-analysis', title: 'Weighting a Survey', pillar: 'Surveys', file: 'survey.py',
    tag: 'Who answers a survey is not who your customers are. <b>Weight</b> the replies back to the real mix, then report an honest margin of error.',
    code: [
      'import numpy as np',
      'import pandas as pd',
      '',
      'df = pd.read_csv("survey.csv")  # 500',
      'df.satisfied.mean()             # 0.66',
      '# real customer mix, from the CRM',
      'pop = pd.Series({"new": .50,',
      '    "regular": .30, "loyal": .20})',
      'g = df.groupby("segment").satisfied',
      'g.mean()  # loyal .8  new .4  regular .6',
      'share = g.size() / len(df) # .5 .2 .3',
      'w = pop / share          # .4  2.5  1.0',
      'df["w"] = df.segment.map(w)',
      '',
      'est = np.average(df.satisfied,',
      '                 weights=df.w)  # 0.54',
      'n_eff = (df.w.sum() ** 2',
      '         / (df.w ** 2).sum())   # 307',
      'moe = 1.96 * np.sqrt(',
      '    est * (1 - est) / n_eff)    # 0.056',
      'print(f"{est:.0%} ± {moe:.1%}")'
    ].join('\n'),
    html: svg(
      '<path class="st-axis" d="M 60 ' + SV_AX + ' L 450 ' + SV_AX + '"/>' +
      '<path class="st-tickm" d="' + range(5).map(function (k) { var x = svX(0.4 + 0.1 * k); return 'M ' + x + ' ' + SV_AX + ' L ' + x + ' ' + (SV_AX + 5); }).join(' ') + '"/>' +
      pth(P + 'sv-tg', seg(svX(SV_TARGET), 286, svX(SV_TARGET), SV_AX), 'st-crit amber st-off')
    ) +
      range(5).map(function (k) { return I(P + 'sv-tk' + k, svX(0.4 + 0.1 * k) - 18, SV_AX + 8, (40 + 10 * k) + '%', { w: 36, cls: 'st-tick' }); }).join('') +
      I(P + 'sv-lp', 20, 58, 'customers', { w: 112, cls: 'dst-p-lbl hidden' }) +
      I(P + 'sv-lr', 20, 96, 'replies', { w: 112, cls: 'dst-p-lbl hidden' }) +
      svBar(P + 'sv-bp', 52, 'pop') + svBar(P + 'sv-br', 90, 'share') +
      I(P + 'sv-hdr', 20, 134, '<span class="dst-p-nm">segment</span><span class="dst-p-c">replies</span><span class="dst-p-c">satisfied</span>' +
        '<span class="dst-p-c">rate</span><span class="dst-p-c">weight</span>', { w: 460, h: 22, cls: 'dst-p-row dst-p-head hidden' }) +
      SV.map(svRow).join('') +
      I(P + 'sv-tgl', svX(SV_TARGET) - 50, 262, 'target ' + pct(SV_TARGET), { w: 100, cls: 'st-pill amber hidden' }) +
      svIv(P + 'sv-ir', 294, svRaw, svMoeRaw, 'gray') +
      svIv(P + 'sv-iw', 322, svEst, svMoe, 'green') +
      I(P + 'sv-irl', svX(svRaw + svMoeRaw) + 10, 290, 'raw ' + pct(svRaw) + ' ± ' + ppx(svMoeRaw), { cls: 'dst-p-lbl hidden' }) +
      I(P + 'sv-iwl', svX(svEst + svMoe) + 10, 318, 'weighted ' + pct(svEst) + ' ± ' + ppx(svMoe), { cls: 'dst-p-lbl hidden' }) +
      I(P + 'sv-card', 512, 44, '<div class="hd">Kitebird customer survey</div>' +
        field('replies', P + 'sv-fn', String(SV_N)) + field('raw satisfied', P + 'sv-fr') + field('weighted', P + 'sv-fw') +
        field('effective n', P + 'sv-fe') + field('margin (95%)', P + 'sv-fm') + field('target', P + 'sv-ft', pct(SV_TARGET)),
        { w: 268, cls: 'card blue hidden' }) +
      I(P + 'sv-dec', 512, 300, '<b>Report ' + pct(svEst) + ' ± ' + ppx(svMoe) + ': below target.</b><br>The ' + pct(svRaw) + ' came from loyal customers, who reply most.',
        { w: 268, cls: 'st-note red hidden' }) +
      moral(P + 'sv-moral', 398, 'Weight replies to the real population before you report a survey'),
    steps: [
      { line: [3, 4], say: 'Kitebird’s customer survey got <b>500 replies</b>, and ' + pct(svRaw) + ' say they are satisfied. The draft headline: “Two in three customers are happy.”', run: function (a) {
        a.show(P + 'sv-card'); a.set(P + 'sv-fr', pct(svRaw));
      }, wait: 2800 },
      { line: [5, 6, 7], say: 'The CRM knows the <b>real mix</b>: half of all customers are new, 30% regular, 20% loyal.', run: function (a) {
        a.show(P + 'sv-lp ' + P + 'sv-bp');
      }, wait: 2600 },
      { line: [10], say: 'The replies have a very different mix: <b>loyal customers are 50%</b> of the replies but only 20% of customers.', run: function (a) {
        a.show(P + 'sv-lr ' + P + 'sv-br');
        a.add(P + 'sv-bp2 ' + P + 'sv-br2', 'glow');
      }, wait: 3000 },
      { line: [8, 9], say: 'And satisfaction depends on the segment: <b>40%</b> of new customers, 60% of regulars, 80% of loyal ones.', run: function (a) {
        a.rm(P + 'sv-bp2 ' + P + 'sv-br2', 'glow');
        a.show(P + 'sv-hdr');
        SV.forEach(function (g, i) { a.later(i * 200, function () { a.show(P + 'sv-r' + i); a.set(P + 'sv-q' + i, pct(g.rate)); }); });
      }, wait: 3000 },
      { line: [10, 11, 12], say: 'Each reply gets a <b>weight</b> = real share ÷ reply share: new 0.50 / 0.20 = 2.5, regular 1.0, loyal 0.20 / 0.50 = 0.4.', run: function (a) {
        SV.forEach(function (g, i) { a.later(i * 200, function () { a.set(P + 'sv-w' + i, num(g.w, 1)); }); });
      }, wait: 3000 },
      { line: [14, 15], say: 'The weighted average is <b>' + pct(svEst) + '</b>, not ' + pct(svRaw) + '. The happy loyal customers had been counted too often.', run: function (a) {
        a.set(P + 'sv-fw', pct(svEst)); tone(a, P + 'sv-card', 'purple');
      }, wait: 3000 },
      { line: [16, 17], say: 'Weights cost precision. The <b>effective sample size</b> is (Σw)² / Σw² ≈ ' + Math.round(svNeff) + ', not 500.', run: function (a) {
        a.set(P + 'sv-fe', String(Math.round(svNeff)));
      }, wait: 2800 },
      { line: [18, 19, 20], say: 'So the margin grows from ±' + ppx(svMoeRaw) + ' to <b>±' + ppx(svMoe) + '</b>. The two intervals do not even overlap, and the weighted one ends below the 60% target.', run: function (a) {
        a.set(P + 'sv-fm', '± ' + ppx(svMoe));
        on(a, P + 'sv-tg'); a.show(P + 'sv-tgl');
        a.show(P + 'sv-ir ' + P + 'sv-ird ' + P + 'sv-irl');
        a.later(500, function () { a.show(P + 'sv-iw ' + P + 'sv-iwd ' + P + 'sv-iwl'); });
      }, wait: 3400 },
      { line: [20], say: 'Decision: report <b>' + pct(svEst) + ' ± ' + ppx(svMoe) + '</b> and plan work for new customers, who are the least satisfied and the largest group.', run: function (a) {
        a.show(P + 'sv-dec'); tone(a, P + 'sv-r0', 'red'); a.add(P + 'sv-r0', 'glow');
      }, wait: 3400 },
      { line: [20], say: 'A survey measures the people who answered. Weighting brings it back to the people you care about.', run: function (a) {
        a.rm(P + 'sv-r0', 'glow'); tone(a, P + 'sv-r0', 'blue');
        a.show(P + 'sv-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Forecast with uncertainty ======================= */
  var FC = [118, 125, 109, 131, 122, 114, 128, 135, 117, 126, 121, 130];   /* weekly sales */
  var FC_N = FC.length;
  var fcMu = FC.reduce(function (s, v) { return s + v; }, 0) / FC_N;
  var fcS = Math.sqrt(FC.reduce(function (s, v) { return s + (v - fcMu) * (v - fcMu); }, 0) / (FC_N - 1));
  var FC_T = 2.201;                          /* scipy: t.ppf(0.975, 11) = 2.2010 */
  var fcHalf = FC_T * fcS * Math.sqrt(1 + 1 / FC_N);
  var FC_L = 4, FC_UNDER = 12, FC_OVER = 4;  /* lead time (weeks), cost per lost sale / leftover unit */
  var fcMuL = FC_L * fcMu, fcSdL = fcS * Math.sqrt(FC_L);
  var fcCR = FC_UNDER / (FC_UNDER + FC_OVER);
  var FC_Z = 0.6745, FC_Z95 = 1.6449;        /* norm.ppf(0.75), norm.ppf(0.95) */
  var fcOrder = Math.ceil(fcMuL + FC_Z * fcSdL), fcOrder95 = Math.ceil(fcMuL + FC_Z95 * fcSdL);
  check(fcMu === 123 && num(fcS, 2) === '7.62' && num(fcMu - fcHalf, 1) === '105.6' && num(fcMu + fcHalf, 1) === '140.4', 'forecast week');
  check(fcMuL === 492 && num(fcSdL, 1) === '15.2' && fcCR === 0.75, 'forecast lead');
  check(Math.abs(Phi(FC_Z) - 0.75) < 1e-4 && Math.abs(Phi(FC_Z95) - 0.95) < 1e-4 && fcOrder === 503 && fcOrder95 === 518, 'forecast order');

  var fwx = function (w) { return 70 + (w - 1) * 32; };              /* week 1..13 → x */
  var fuy = function (u) { return 340 - (u - 100) * 5; };            /* units 100..145 → y */
  var FB = 340;
  var fdx = function (v) { return 60 + (v - 440) * 4; };             /* 4-week demand 440..545 → x */
  var FPK = npdf(fcMuL, fcMuL, fcSdL);
  var fdy = function (v) { return FB - npdf(v, fcMuL, fcSdL) / FPK * 200; };
  var fcCurve = function () {
    var d = '';
    for (var v = 440; v <= 545; v += 1.5) d += (d ? ' L ' : 'M ') + f1(fdx(v)) + ' ' + f1(fdy(v));
    return d;
  };
  var fcArea = function (hi) {                                         /* fixed 60 points so `d` can transition */
    var d = 'M ' + f1(fdx(440)) + ' ' + FB;
    for (var k = 0; k <= 60; k++) { var v = 440 + (hi - 440) * k / 60; d += ' L ' + f1(fdx(v)) + ' ' + f1(fdy(v)); }
    return d + ' L ' + f1(fdx(hi)) + ' ' + FB + ' Z';
  };
  var FC_P1 = P + 'fc-ax1 ' + P + 'fc-tm1 ' + P + 'fc-mu ' + P + 'fc-band ' + P + 'fc-pi';
  var FC_P1I = ids(P + 'fc-d', FC_N) + ' ' + ids(P + 'fc-yt', 5) + ' ' + ids(P + 'fc-xt', 3) + ' ' + P + 'fc-mul ' + P + 'fc-pil ' + P + 'fc-q';
  var FC_P2 = P + 'fc-ax2 ' + P + 'fc-tm2 ' + P + 'fc-cv ' + P + 'fc-sh ' + P + 'fc-m50 ' + P + 'fc-m75 ' + P + 'fc-m95';
  var fcPhase2 = function (a) {
    off(a, FC_P1); a.hide(FC_P1I);
    on(a, P + 'fc-ax2 ' + P + 'fc-tm2 ' + P + 'fc-cv'); a.show(ids(P + 'fc-dt', 4) + ' ' + P + 'fc-dtl');
  };

  S.push({
    level: 'pro', id: 'st-forecast-uncertainty', title: 'Forecast with Uncertainty', pillar: 'Forecasting', file: 'reorder.py',
    tag: 'A forecast is a range, not a number. Use the <b>prediction interval</b> and the cost of being wrong to decide how much stock to order.',
    code: [
      'import numpy as np',
      'from scipy import stats',
      '',
      'sales = np.array([118, 125, 109, 131,',
      '    122, 114, 128, 135, 117, 126, 121,',
      '    130])                # last 12 weeks',
      'n = len(sales)',
      'mu = sales.mean()               # 123.0',
      's = sales.std(ddof=1)           # 7.62',
      '',
      '# next week: 95% prediction interval',
      't = stats.t.ppf(0.975, n - 1)   # 2.201',
      'half = t * s * np.sqrt(1 + 1/n) # 17.4',
      'mu - half, mu + half   # 105.6, 140.4',
      '',
      'L = 4                 # lead time, weeks',
      'mu_L = L * mu                   # 492',
      'sd_L = s * np.sqrt(L)           # 15.2',
      '',
      '# lost sale costs 12, leftover costs 4',
      'cr = 12 / (12 + 4)              # 0.75',
      'z = stats.norm.ppf(cr)          # 0.674',
      'order = np.ceil(mu_L + z * sd_L)  # 503'
    ].join('\n'),
    html: svg(
      /* phase 1: weekly history */
      pth(P + 'fc-band', rect(fwx(1) - 10, fwx(12) + 10, fuy(fcMu - fcS), fuy(fcMu + fcS)), 'st-shade s3 blue st-off') +
      '<path id="' + P + 'fc-ax1" class="st-axis st-off" d="M 52 ' + FB + ' L 490 ' + FB + ' M 52 ' + FB + ' L 52 104"/>' +
      '<path id="' + P + 'fc-tm1" class="st-tickm st-off" d="' + range(5).map(function (k) { var y = fuy(100 + 10 * k); return 'M 46 ' + y + ' L 52 ' + y; }).join(' ') + '"/>' +
      pth(P + 'fc-mu', seg(fwx(1) - 10, fuy(fcMu), fwx(13) + 14, fuy(fcMu)), 'st-vline gray st-off') +
      pth(P + 'fc-pi', rect(fwx(13) - 8, fwx(13) + 8, f1(fuy(fcMu - fcHalf)), fuy(fcMu + fcHalf)), 'st-bar purple st-off') +
      /* phase 2: 4-week demand */
      pth(P + 'fc-sh', fcArea(fcMuL), 'st-shade s2 green st-off') +
      '<path id="' + P + 'fc-ax2" class="st-axis st-off" d="M 50 ' + FB + ' L 490 ' + FB + '"/>' +
      '<path id="' + P + 'fc-tm2" class="st-tickm st-off" d="' + range(4).map(function (k) { var x = fdx(450 + 25 * k); return 'M ' + x + ' ' + FB + ' L ' + x + ' ' + (FB + 5); }).join(' ') + '"/>' +
      pth(P + 'fc-cv', fcCurve(), 'st-curve blue st-off') +
      pth(P + 'fc-m50', seg(fdx(fcMuL), FB, fdx(fcMuL), 128), 'st-vline gray st-off') +
      pth(P + 'fc-m75', seg(fdx(fcOrder), FB, fdx(fcOrder), 128), 'st-vline green st-off') +
      pth(P + 'fc-m95', seg(fdx(fcOrder95), FB, fdx(fcOrder95), 128), 'st-vline amber st-dash st-off')
    ) +
      FC.map(function (v, i) { return dot(P + 'fc-d' + i, fwx(i + 1), fuy(v), 12, 'blue hidden'); }).join('') +
      range(5).map(function (k) { return I(P + 'fc-yt' + k, 14, fuy(100 + 10 * k) - 6, String(100 + 10 * k), { w: 28, cls: 'st-tick hidden' }); }).join('') +
      [1, 4, 8].map(function (w, k) { return I(P + 'fc-xt' + k, fwx(w) - 15, FB + 8, 'wk ' + w, { w: 30, cls: 'st-tick hidden' }); }).join('') +
      I(P + 'fc-q', fwx(13) - 14, FB + 8, 'wk 13', { w: 40, cls: 'st-tick hidden' }) +
      I(P + 'fc-mul', 60, 104, 'mean ' + num(fcMu, 0) + ' · s = ' + num(fcS, 2), { cls: 'st-pill gray hidden' }) +
      I(P + 'fc-pil', fwx(13) - 150, fuy(fcMu + fcHalf) - 30, '95%: ' + num(fcMu - fcHalf, 1) + ' – ' + num(fcMu + fcHalf, 1), { w: 164, cls: 'st-pill purple hidden' }) +
      range(4).map(function (k) { return I(P + 'fc-dt' + k, fdx(450 + 25 * k) - 18, FB + 8, String(450 + 25 * k), { w: 36, cls: 'st-tick hidden' }); }).join('') +
      I(P + 'fc-dtl', 330, FB + 26, 'units sold in 4 weeks', { w: 160, cls: 'st-tick hidden' }) +
      I(P + 'fc-l50', fdx(fcMuL) - 128, 100, 'forecast ' + fcMuL, { w: 120, cls: 'st-pill gray hidden' }) +
      I(P + 'fc-l75', fdx(fcOrder) + 6, 100, 'order ' + fcOrder, { w: 92, cls: 'st-pill green hidden' }) +
      I(P + 'fc-l95', fdx(fcOrder95) + 6, 136, '95%: ' + fcOrder95, { w: 84, cls: 'st-pill amber hidden' }) +
      I(P + 'fc-pct', fdx(482) - 30, 290, '50%', { w: 60, cls: 'st-pct green hidden' }) +
      I(P + 'fc-card', 512, 44, '<div class="hd">Kitebird · coffee grinder</div>' +
        field('mean per week', P + 'fc-fm') + field('s per week', P + 'fc-fs') + field('next week, 95%', P + 'fc-fp') +
        field('4-week demand', P + 'fc-fl') + field('critical ratio', P + 'fc-fc') + field('order', P + 'fc-fo'),
        { w: 268, cls: 'card blue hidden' }) +
      I(P + 'fc-note', 512, 300, '<b>Order the forecast (' + fcMuL + ')</b><br>and you run out in half of all 4-week periods.',
        { w: 268, cls: 'st-note red hidden' }) +
      I(P + 'fc-note2', 512, 300, '<b>Safety gets expensive.</b><br>75% → 95% cover needs ' + (fcOrder95 - fcOrder) + ' more units, mostly left over.',
        { w: 268, cls: 'st-note amber hidden' }) +
      moral(P + 'fc-moral', 398, 'Plan with the range and the costs, not with the single best guess'),
    steps: [
      { line: [3, 4, 5], say: 'Kitebird sells a coffee grinder. Here are the last <b>12 weeks</b> of sales: they bounce between 109 and 135.', run: function (a) {
        on(a, P + 'fc-ax1 ' + P + 'fc-tm1'); a.show(ids(P + 'fc-yt', 5) + ' ' + ids(P + 'fc-xt', 3) + ' ' + P + 'fc-card');
        range(FC_N).forEach(function (i) { a.later(i * 90, function () { a.show(P + 'fc-d' + i); }); });
      }, wait: 2800 },
      { line: [6, 7, 8], say: 'Sales have no trend, so the forecast is the mean, <b>' + num(fcMu, 0) + '</b> a week. A typical week is about ±' + num(fcS, 1) + ' away from it (s).', run: function (a) {
        on(a, P + 'fc-mu ' + P + 'fc-band'); a.show(P + 'fc-mul');
        a.set(P + 'fc-fm', num(fcMu, 1)); a.set(P + 'fc-fs', num(fcS, 2));
      }, wait: 3000 },
      { line: [10, 11, 12, 13], say: 'A 95% <b>prediction interval</b> for next week: ' + num(fcMu, 0) + ' ± ' + num(fcHalf, 1) + ' → <b>' + num(fcMu - fcHalf, 1) + ' to ' + num(fcMu + fcHalf, 1) + '</b>. It is wider than a CI for the mean, because one week is noisier than an average.', run: function (a) {
        on(a, P + 'fc-pi'); a.show(P + 'fc-pil ' + P + 'fc-q');
        a.set(P + 'fc-fp', num(fcMu - fcHalf, 1) + '–' + num(fcMu + fcHalf, 1));
      }, wait: 3600 },
      { line: [15, 16, 17], say: 'The supplier needs <b>4 weeks</b>, so the order must cover 4 weeks of demand: mean ' + fcMuL + ', sd ' + num(fcSdL, 1) + '. The spread grows like √4 = 2, not 4.', run: function (a) {
        fcPhase2(a);
        a.set(P + 'fc-fl', fcMuL + ' ± ' + num(fcSdL, 1));
      }, wait: 3400 },
      { line: [16], say: 'If we order exactly the forecast, ' + fcMuL + ', demand is higher in <b>half</b> of all cases: we run out 50% of the time.', run: function (a) {
        fcPhase2(a);
        on(a, P + 'fc-sh ' + P + 'fc-m50'); setD(a, P + 'fc-sh', fcArea(fcMuL));
        a.show(P + 'fc-l50 ' + P + 'fc-pct ' + P + 'fc-note'); a.text(P + 'fc-pct', '50%');
      }, wait: 3200 },
      { line: [19, 20], say: 'Costs decide the cover. A lost sale costs 12 in margin, a leftover grinder 4 in storage. Critical ratio = 12 / (12 + 4) = <b>' + fcCR + '</b>.', run: function (a) {
        a.set(P + 'fc-fc', String(fcCR));
      }, wait: 3000 },
      { line: [21, 22], say: 'The 75th percentile of demand is ' + fcMuL + ' + ' + FC_Z.toFixed(3) + ' × ' + num(fcSdL, 1) + ' → order <b>' + fcOrder + '</b>. Now we have enough stock in 75% of cases.', run: function (a) {
        a.hide(P + 'fc-note');
        on(a, P + 'fc-m75'); setD(a, P + 'fc-sh', fcArea(fcOrder));
        a.show(P + 'fc-l75'); a.text(P + 'fc-pct', '75%');
        a.set(P + 'fc-fo', String(fcOrder)); tone(a, P + 'fc-card', 'green');
      }, wait: 3200 },
      { line: [21, 22], say: 'Why not 95%? That needs <b>' + fcOrder95 + '</b>, ' + (fcOrder95 - fcOrder) + ' more units, and most of them would be left over. With these costs, that is more than the lost sales it saves.', run: function (a) {
        a.hide(P + 'fc-note'); on(a, P + 'fc-m95'); a.show(P + 'fc-l95 ' + P + 'fc-note2');
      }, wait: 3400 },
      { line: [22], say: 'Same data, better decision: the interval and the costs set the order, not the single number.', run: function (a) {
        a.show(P + 'fc-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Misleading statistics ======================= */
  var MS = [   /* on-time deliveries in Q3: [on time, total] per route type */
    { k: 'Larkline', city: [720, 800], rural: [110, 200], t: 'blue' },
    { k: 'Mosswell', city: [190, 200], rural: [590, 800], t: 'purple' }
  ];
  MS.forEach(function (m) {
    m.all = (m.city[0] + m.rural[0]) / (m.city[1] + m.rural[1]);
    m.rc = m.city[0] / m.city[1]; m.rr = m.rural[0] / m.rural[1];
    m.std = 0.5 * m.rc + 0.5 * m.rr;                       /* same 50/50 route mix */
  });
  var msRatio = (MS[0].all * 100 - 75) / (MS[1].all * 100 - 75);  /* bar heights on a 75% axis */
  var p1 = function (v) { var s = (v * 100).toFixed(1); return (s.slice(-2) === '.0' ? s.slice(0, -2) : s) + '%'; };
  check(p1(MS[0].all) === '83%' && p1(MS[1].all) === '78%' && msRatio.toFixed(1) === '2.7', 'misleading overall');
  check(p1(MS[0].rc) === '90%' && p1(MS[1].rc) === '95%' && p1(MS[0].rr) === '55%' && p1(MS[1].rr) === '73.8%', 'misleading split');
  check(p1(MS[0].std) === '72.5%' && p1(MS[1].std) === '84.4%' && MS[1].rc > MS[0].rc && MS[1].rr > MS[0].rr && MS[0].all > MS[1].all, 'misleading simpson');

  var MB = 340;
  var myT = function (v) { return MB - (v * 100 - 75) / 10 * 240; };  /* truncated axis 75..85% */
  var myF = function (v) { return MB - v * 240; };                    /* honest axis 0..100% */
  var MX1 = [[130, 210], [270, 350]];                                  /* one bar per partner */
  var MX2 = { city: [[100, 160], [166, 226]], rural: [[290, 350], [356, 416]] };
  var msPill = function (id, x0, x1, y, txt, t) { return I(id, (x0 + x1) / 2 - 28, y - 28, txt, { w: 56, cls: 'st-pill ' + t + ' hidden' }); };
  var msMovePill = function (a, id, x0, x1, y) { a.move(id, (x0 + x1) / 2 - 28, y - 28); };
  var MS_TT = [0.75, 0.80, 0.85], MS_TF = [0, 0.25, 0.5, 0.75, 1];
  var msHonest = function (a) {
    a.hide(ids(P + 'ms-tt', 3) + ' ' + P + 'ms-cut ' + P + 'ms-x'); a.show(ids(P + 'ms-tf', 5));
    MS.forEach(function (m, i) {
      setD(a, P + 'ms-b' + i, rect(MX1[i][0], MX1[i][1], MB, myF(m.all)));
      msMovePill(a, P + 'ms-v' + i, MX1[i][0], MX1[i][1], myF(m.all));
    });
  };
  var msSplit = function (a) {
    a.hide(ids(P + 'ms-tt', 3) + ' ' + P + 'ms-cut ' + P + 'ms-x'); a.show(ids(P + 'ms-tf', 5) + ' ' + P + 'ms-gc ' + P + 'ms-gr');
    MS.forEach(function (m, i) {
      setD(a, P + 'ms-b' + i, rect(MX2.city[i][0], MX2.city[i][1], MB, myF(m.rc)));
      setD(a, P + 'ms-c' + i, rect(MX2.rural[i][0], MX2.rural[i][1], MB, myF(m.rr)));
      on(a, P + 'ms-c' + i);
      msMovePill(a, P + 'ms-v' + i, MX2.city[i][0], MX2.city[i][1], myF(m.rc));
      a.text(P + 'ms-v' + i, p1(m.rc));
      a.show(P + 'ms-w' + i);
    });
  };

  S.push({
    level: 'pro', id: 'st-misleading-stats', title: 'Misleading Statistics', pillar: 'Communication', file: 'delivery_report.py',
    tag: 'A cut-off axis and a hidden mix can make the worse option look better. Check the <b>axis</b>, then <b>split</b> the data before you decide.',
    code: [
      'import pandas as pd',
      '',
      'df = pd.read_csv("deliveries_q3.csv")',
      '# partner, route (city/rural), on_time',
      'rate = df.groupby("partner").on_time.mean()',
      '# Larkline 0.83   Mosswell 0.78',
      'ax = (rate * 100).plot.bar()',
      '# slide 7 used ax.set_ylim(75, 85)',
      'ax.set_ylim(0, 100)  # honest bars',
      '',
      't = df.pivot_table(index="partner",',
      '    columns="route", values="on_time",',
      '    aggfunc=["mean", "size"])',
      '#           city  rural | city rural',
      '# Larkline  0.90  0.55  |  800   200',
      '# Mosswell  0.95  0.74  |  200   800',
      '',
      '# compare on the same route mix',
      'mix = pd.Series({"city": .5,',
      '                 "rural": .5})',
      'adj = (t["mean"] * mix).sum(axis=1)',
      '# Larkline 0.725   Mosswell 0.844'
    ].join('\n'),
    html: svg(
      '<path class="st-axis" d="M 60 ' + MB + ' L 450 ' + MB + ' M 60 ' + MB + ' L 60 96"/>' +
      MS.map(function (m, i) { return pth(P + 'ms-b' + i, rect(MX1[i][0], MX1[i][1], MB, MB), 'st-bar ' + m.t); }).join('') +
      MS.map(function (m, i) { return pth(P + 'ms-c' + i, rect(MX2.rural[i][0], MX2.rural[i][1], MB, MB), 'st-bar ' + m.t + ' st-off'); }).join('')
    ) +
      I(P + 'ms-title', 60, 40, 'slide 7 · “Larkline is far more reliable”', { w: 390, cls: 'dst-p-title hidden' }) +
      I(P + 'ms-leg', 60, 66, MS.map(function (m) { return '<span class="st-lg"><i class="st-sw ' + m.t + '"></i>' + m.k + '</span>'; }).join(''), { cls: 'st-legend hidden' }) +
      MS_TT.map(function (v, k) { return I(P + 'ms-tt' + k, 14, myT(v) - 6, Math.round(v * 100) + '%', { w: 40, cls: 'st-tick dst-p-tka hidden' }); }).join('') +
      MS_TF.map(function (v, k) { return I(P + 'ms-tf' + k, 14, myF(v) - 6, Math.round(v * 100) + '%', { w: 40, cls: 'st-tick hidden' }); }).join('') +
      MS.map(function (m, i) { return msPill(P + 'ms-v' + i, MX1[i][0], MX1[i][1], myT(m.all), p1(m.all), m.t); }).join('') +
      MS.map(function (m, i) { return msPill(P + 'ms-w' + i, MX2.rural[i][0], MX2.rural[i][1], myF(m.rr), p1(m.rr), m.t); }).join('') +
      I(P + 'ms-gc', 100, MB + 8, 'city routes', { w: 126, cls: 'st-tick hidden' }) +
      I(P + 'ms-gr', 290, MB + 8, 'rural routes', { w: 126, cls: 'st-tick hidden' }) +
      I(P + 'ms-cut', 70, 86, 'axis starts at 75%', { w: 150, cls: 'st-pill amber hidden' }) +
      I(P + 'ms-x', 236, 86, msRatio.toFixed(1) + '× taller for 5 points', { w: 196, cls: 'st-pill red hidden' }) +
      I(P + 'ms-card', 512, 44, '<div class="hd">on time in Q3</div>' +
        '<div class="dst-p-tb"><span></span><span>city</span><span>rural</span><span>all</span>' +
        MS.map(function (m, i) {
          return '<b class="' + m.t + '">' + m.k + '</b>' +
            '<span id="' + P + 'ms-tc' + i + '">–</span><span id="' + P + 'ms-tr' + i + '">–</span><span>' + p1(m.all) + '</span>';
        }).join('') + '</div>' +
        '<div class="dst-p-tb dst-p-mix" id="' + P + 'ms-mix"><span>routes</span><span>city</span><span>rural</span><span></span>' +
        MS.map(function (m, i) { return '<b class="' + m.t + '">' + m.k + '</b><span>' + m.city[1] + '</span><span>' + m.rural[1] + '</span><span></span>'; }).join('') + '</div>' +
        field('Larkline, 50/50 mix', P + 'ms-s0') + field('Mosswell, 50/50 mix', P + 'ms-s1'),
        { w: 268, cls: 'card blue hidden' }) +
      I(P + 'ms-dec', 512, 290, '<b>Give the new rural routes to Mosswell.</b><br>It is on time more often on both route types.',
        { w: 268, cls: 'st-note green hidden' }) +
      moral(P + 'ms-moral', 398, 'Start bars at zero, and compare like with like before you trust a total'),
    steps: [
      { line: [2, 3, 4, 5], say: 'Slide 7 of the delivery report: Larkline is on time <b>' + p1(MS[0].all) + '</b>, Mosswell ' + p1(MS[1].all) + '. The chart makes Larkline look far better.', run: function (a) {
        a.show(P + 'ms-title ' + P + 'ms-leg ' + ids(P + 'ms-tt', 3) + ' ' + P + 'ms-card');
        MS.forEach(function (m, i) {
          setD(a, P + 'ms-b' + i, rect(MX1[i][0], MX1[i][1], MB, myT(m.all)));
          a.later(500, function () { a.show(P + 'ms-v' + i); });
        });
      }, wait: 3000 },
      { line: [6, 7], say: 'Look at the axis: it starts at <b>75%</b>. A 5-point gap becomes a bar ' + msRatio.toFixed(1) + '× taller.', run: function (a) {
        a.show(P + 'ms-cut ' + P + 'ms-x'); a.flash(ids(P + 'ms-tt', 3), 'pulse');
      }, wait: 3000 },
      { line: [8], say: 'Start the axis at <b>0</b> and the bars are almost the same height: ' + p1(MS[0].all) + ' vs ' + p1(MS[1].all) + '.', run: function (a) {
        msHonest(a);
      }, wait: 3000 },
      { line: [10, 11, 12], say: 'Now split the deliveries by <b>route type</b>. City routes are easy; rural routes are long and hard.', run: function (a) {
        msHonest(a); a.add(P + 'ms-card', 'glow');
        MS.forEach(function (m, i) { a.set(P + 'ms-tc' + i, p1(m.rc)); a.set(P + 'ms-tr' + i, p1(m.rr)); });
      }, wait: 3000 },
      { line: [13, 14, 15], say: 'Surprise: <b>Mosswell wins on both</b>. City ' + p1(MS[1].rc) + ' vs ' + p1(MS[0].rc) + ', rural ' + p1(MS[1].rr) + ' vs ' + p1(MS[0].rr) + '. Yet it loses overall.', run: function (a) {
        a.rm(P + 'ms-card', 'glow');
        MS.forEach(function (m, i) { a.set(P + 'ms-tc' + i, p1(m.rc)); a.set(P + 'ms-tr' + i, p1(m.rr)); });
        msSplit(a);
      }, wait: 3400 },
      { line: [13, 14, 15], say: 'This is <b>Simpson’s paradox</b>. Larkline does 800 easy city routes; Mosswell does 800 hard rural ones. The totals compare the route mix, not the partners.', run: function (a) {
        msSplit(a);
        a.add(P + 'ms-mix', 'dst-p-on');
      }, wait: 3600 },
      { line: [17, 18, 19, 20, 21], say: 'Compare on the <b>same mix</b> (half city, half rural): Larkline ' + p1(MS[0].std) + ', Mosswell <b>' + p1(MS[1].std) + '</b>.', run: function (a) {
        a.add(P + 'ms-mix', 'dst-p-on');
        a.set(P + 'ms-s0', p1(MS[0].std)); a.set(P + 'ms-s1', p1(MS[1].std));
        tone(a, P + 'ms-card', 'purple');
      }, wait: 3200 },
      { line: [20, 21], say: 'Decision: the new rural contract goes to <b>Mosswell</b>, and the report now shows on-time rates per route type.', run: function (a) {
        a.show(P + 'ms-dec');
      }, wait: 3200 },
      { line: [21], say: 'Before you trust a chart, check where the axis starts. Before you trust a total, ask what mix is inside it.', run: function (a) {
        a.show(P + 'ms-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'st-ab-test-case': {
      facts: [
        ['Primary metric', 'Choose one decision metric before the test starts; everything else is secondary'],
        ['Family-wise error', 'With m independent tests at α, P(≥ 1 false positive) = 1 − (1 − α)<sup>m</sup>: 8 tests → 34%'],
        ['Bonferroni', 'Test each metric at α / m. Simple, but strict when m is large'],
        ['Holm', 'Sort p-values; compare the k-th smallest (k = 0, 1, …) with α / (m − k); stop at the first failure. Never weaker than Bonferroni'],
        ['Guardrail', 'A metric that must not get worse (refunds, errors, latency). Check that the CI’s worst end stays inside an agreed margin']
      ],
      pitfalls: [
        'Adding metrics to the dashboard after the test and reporting whichever one “won”.',
        'Treating a guardrail as fine because its p-value is above 0.05: “no significant harm” is not “no harm”. Look at the CI’s worst end.',
        'Checking the p-value every day and stopping as soon as it dips below 0.05 (peeking). That also inflates false wins; fix the sample size first, or use a sequential test.'
      ],
      uses: [
        'Experiment platforms that mark one primary metric and show secondary metrics with corrected p-values.',
        'Release checks where a feature ships only if error rate and latency guardrails stay inside their margins.',
        'Research papers that pre-register one outcome and correct for the others.'
      ],
      interview: [
        { q: 'Your test shows 3 of 20 metrics significant at 0.05. What do you say?', a: 'With 20 tests we expect about one false positive by chance alone. I would look at the pre-registered primary metric first, apply a correction such as Holm or Benjamini–Hochberg to the rest, and treat surprising secondary wins as hypotheses for a new test.' },
        { q: 'What is the difference between controlling FWER and FDR?', a: 'FWER methods (Bonferroni, Holm) keep the chance of even one false positive below α. FDR methods (Benjamini–Hochberg) keep the expected share of false positives among the wins below α. FDR is less strict and suits screening many metrics.' }
      ]
    },
    'st-survey-analysis': {
      facts: [
        ['Non-response bias', 'People who answer differ from people who do not; the raw mean describes the answerers'],
        ['Post-stratification', 'Weight each group by population share ÷ sample share, so the weighted mix matches the population'],
        ['Weighted mean', '<code>Σ wᵢ yᵢ / Σ wᵢ</code>; with group weights it equals Σ (population share × group mean)'],
        ['Kish effective n', '<code>n_eff = (Σw)² / Σw²</code>; unequal weights shrink it below n'],
        ['Margin of error', '<code>1.96 · √(p(1 − p) / n_eff)</code> for a 95% interval on a proportion']
      ],
      pitfalls: [
        'Reporting the raw share from an opt-in survey as if it described all customers.',
        'Using the weighted estimate with the unweighted n: the margin of error looks smaller than it is.',
        'Weighting by a variable that does not explain the answers. It adds noise and removes no bias.',
        'Tiny groups with huge weights: a few people then decide the result. Merge groups or cap (trim) the weights.'
      ],
      uses: [
        'Customer satisfaction and NPS reports, weighted to the real customer mix.',
        'Election and opinion polls, weighted by age, region and past vote.',
        'Employee surveys, where some departments answer far more than others.'
      ],
      interview: [
        { q: 'Why can a weighted survey estimate have a wider margin of error than the raw one?', a: 'Weighting gives some replies more influence than others, so fewer people effectively carry the result. The Kish effective sample size (Σw)² / Σw² captures this; the margin of error uses n_eff, not n.' },
        { q: 'Can weighting fix every kind of bias?', a: 'No. It only corrects for the variables you weight on. If people within a segment who answer differ from those who do not (for example only the angriest new customers reply), weighting by segment cannot see that.' }
      ]
    },
    'st-forecast-uncertainty': {
      facts: [
        ['Prediction interval', 'Range for one new value: <code>x̄ ± t · s · √(1 + 1/n)</code>. Wider than the CI for the mean, <code>x̄ ± t · s / √n</code>'],
        ['Adding periods', 'For independent weeks, the mean of the total scales with L and the sd with √L'],
        ['Point forecast', 'Usually the mean or median: about half of the outcomes land above it'],
        ['Newsvendor rule', 'Order the demand quantile at the critical ratio <code>c_under / (c_under + c_over)</code>'],
        ['Service level', 'The chance that stock covers demand; each extra point near 100% costs more safety stock']
      ],
      pitfalls: [
        'Planning on the point forecast: if demand is symmetric you run short about half the time.',
        'Using the CI for the mean as if it were the range for next week’s value; it is far too narrow.',
        'Assuming weeks are independent when sales trend or come in waves; the real spread of a total is then larger than s · √L.',
        'Ignoring that μ and s are themselves estimates from only 12 weeks.'
      ],
      uses: [
        'Reorder points and safety stock in retail and spare-parts planning.',
        'Capacity planning: servers or call-centre staff sized to a high percentile of demand.',
        'Fan charts in central-bank and weather forecasts that show the range, not just one line.'
      ],
      interview: [
        { q: 'What is the difference between a confidence interval and a prediction interval?', a: 'A CI describes uncertainty about a parameter such as the mean and shrinks as n grows. A prediction interval covers a single future observation, so it also includes that observation’s own noise and never shrinks below about ±1.96·s.' },
        { q: 'A lost sale costs 30 and a leftover unit 10. Which demand percentile do you stock to?', a: 'The critical ratio 30 / (30 + 10) = 0.75, so stock to the 75th percentile of demand over the lead time.' }
      ]
    },
    'st-misleading-stats': {
      facts: [
        ['Truncated axis', 'Bars encode values by length, so a bar chart must start at 0; line charts may zoom, but say so'],
        ['Simpson’s paradox', 'A trend inside every group reverses when the groups are pooled, because the group sizes differ'],
        ['Lurking variable', 'Here the route type: it affects the outcome and is spread unevenly between the options'],
        ['Standardisation', 'Apply each option’s group rates to one common mix, so the totals become comparable'],
        ['Relative vs absolute', '“Late deliveries halved” may mean 2% → 1%: always give the base rate']
      ],
      pitfalls: [
        'Comparing totals of groups with different case mixes: hospitals, sales teams, schools, delivery partners.',
        'Splitting the data by every column until something reverses: choose the split from how the process works.',
        'Showing only percentages without the counts behind them.',
        'Using area or 3-D charts where the eye compares areas or volumes instead of lengths.'
      ],
      uses: [
        'Hospital and surgeon league tables, which adjust for how sick the patients were.',
        'University admissions data, where a famous case looked biased overall but not within departments.',
        'Sales team comparisons that adjust for region or customer size.'
      ],
      interview: [
        { q: 'Explain Simpson’s paradox with an example.', a: 'Partner A is on time more often overall, but partner B is better on both city and rural routes. A just does mostly easy city routes. The overall rate mixes partner quality with route mix; comparing within route type, or on a standard mix, removes the mix effect.' },
        { q: 'When is it fine not to start an axis at zero?', a: 'For line charts showing change over time, where the position of points matters, not their length. For bar charts it is misleading, because readers compare bar lengths.' }
      ]
    }
  });
})();
