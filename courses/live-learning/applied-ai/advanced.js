/* Applied AI track — advanced lessons: churn prediction & retention, predictive maintenance, dynamic pricing.
 * Each lesson follows one fictional business from data to a decision to measurable value.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below (with checks that throw if they drift),
 * and every step sets its end state explicitly so fast-forward lands on the same picture as playback.
 * CSS: advanced.css (every class and element id prefixed ap3-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var pct0 = function (v) { return Math.round(v * 100) + '%'; };
  /* number → "$1,234" with a real minus sign */
  var money = function (v) {
    var s = '$' + String(Math.abs(Math.round(v))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return v < 0 ? '−' + s : s;
  };
  var r2 = function (x) { return Math.round(x * 100) / 100; };
  var mean = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0) / arr.length; };
  var wire = function (id, pts, cls, mk) {
    return '<path id="' + id + '" class="wire ' + cls + '" d="' + pts.map(function (p, k) {
      return (k ? 'L' : 'M') + Math.round(p[0] * 10) / 10 + ',' + Math.round(p[1] * 10) / 10;
    }).join(' ') + '" pathLength="1"' + (mk ? ' marker-end="url(#m-arrow)"' : '') + '/>';
  };

  var S = [];

  /* ======================= 1. Churn prediction & retention ======================= */
  /* FitBox (fictional gym app): 6 members up for renewal. idle = days since last visit,
     v = yearly value ($), u = uplift: the chance a retention offer changes their mind. */
  var CP_COST = 20, CP_BUDGET = 3;
  var CP_M = [
    { k: 'A', idle: 40, v: 100, u: 0.10 },
    { k: 'B', idle: 30, v: 600, u: 0.40 },
    { k: 'C', idle: 25, v: 200, u: 0.30 },
    { k: 'D', idle: 15, v: 900, u: 0.35 },
    { k: 'E', idle: 5, v: 300, u: 0.50 },
    { k: 'F', idle: 35, v: 150, u: 0.20 }
  ];
  var CP_N = CP_M.length;
  var CP = CP_M.map(function (m) {
    var p = r2(0.10 + 0.02 * m.idle);              /* stand-in churn model */
    var saved = r2(p * m.v * m.u);
    return { p: p, saved: saved, ev: Math.round(saved - CP_COST) };
  });
  var cpDesc = function (f) { return range(CP_N).sort(function (i, j) { return f(j) - f(i) || i - j; }); };
  var CP_NAT = range(CP_N);
  var CP_RISK = cpDesc(function (i) { return CP[i].p; });
  var CP_EVO = cpDesc(function (i) { return CP[i].ev; });
  var CP_NAIVE = CP_RISK.slice(0, CP_BUDGET);
  var CP_PICK = CP_EVO.filter(function (i) { return CP[i].ev > 0; }).slice(0, CP_BUDGET);
  var cpSum = function (l) { return l.reduce(function (s, i) { return s + CP[i].ev; }, 0); };
  var CP_NV = cpSum(CP_NAIVE), CP_PV = cpSum(CP_PICK);
  var cpKeys = function (l) { return l.map(function (i) { return CP_M[i].k; }).join(','); };
  if (cpKeys(CP_NAIVE) !== 'A,F,B' || cpKeys(CP_PICK) !== 'B,D,C' || CP_NV !== 141 || CP_PV !== 270 ||
    CP[0].ev !== -11 || CP[1].ev !== 148 || CP[1].p !== 0.7) throw new Error('churn-prediction: data');
  var cpNames = function (l) { return l.map(function (i) { return CP_M[i].k; }).join(', '); };

  var CP_Y = function (r) { return 78 + r * 40; };
  var cpRows = ids('ap3-cp-r', CP_N);
  var cpTags = ids('ap3-cp-t', CP_N);
  var cpCols = function (cells) {
    return '<span class="ap3-c ap3-w28">' + cells[0] + '</span>' +
      '<span class="ap3-c ap3-w60 ap3-r">' + cells[1] + '</span>' +
      '<span class="ap3-c ap3-w190">' + cells[2] + '</span>' +
      '<span class="ap3-c ap3-w80 ap3-r">' + cells[3] + '</span>' +
      '<span class="ap3-c ap3-w90 ap3-r">' + cells[4] + '</span>' +
      '<span class="ap3-c ap3-w110 ap3-r">' + cells[5] + '</span>' +
      '<span class="ap3-c ap3-w80 ap3-ctr">' + cells[6] + '</span>';
  };
  var cpRow = function (i) {
    var m = CP_M[i], id = 'ap3-cp-r' + i;
    return I(id, 30, CP_Y(i), cpCols([
      '<b class="ap3-k">' + m.k + '</b>',
      String(m.idle),
      '<span class="ap3-bar red"><i id="' + id + 'b"></i></span><b class="ap3-n" id="' + id + 'p">–</b>',
      money(m.v),
      '<span id="' + id + 'u">–</span>',
      '<b class="ap3-g" id="' + id + 'g">–</b>',
      '<i class="ap3-tag amber hidden" id="ap3-cp-t' + i + '">offer</i>'
    ]), { w: 740, h: 34, cls: 'ap3-row gray hidden' });
  };
  var cpOrder = function (a, ord) { ord.forEach(function (i, r) { a.move('ap3-cp-r' + i, 30, CP_Y(r)); }); };
  var cpRisk = function (a) {
    range(CP_N).forEach(function (i) {
      a.css('ap3-cp-r' + i + 'b', 'width', pct(CP[i].p));
      a.text('ap3-cp-r' + i + 'p', CP[i].p.toFixed(2));
    });
  };
  var cpUplift = function (a) { range(CP_N).forEach(function (i) { a.text('ap3-cp-r' + i + 'u', pct0(CP_M[i].u)); }); };
  var cpGain = function (a, i) {
    a.set('ap3-cp-r' + i + 'g', money(CP[i].ev));
    if (CP[i].ev < 0) a.add('ap3-cp-r' + i + 'g', 'ap3-neg');
  };
  var cpPick = function (a, list, t) {          /* tag `list` with tone t, clear the rest */
    a.rm(cpRows, 'glow dim');
    tone(a, cpRows, 'gray');
    a.hide(cpTags);
    list.forEach(function (i) { tone(a, ['ap3-cp-r' + i, 'ap3-cp-t' + i], t); a.show('ap3-cp-t' + i); });
  };

  S.push({
    level: 'adv', id: 'churn-prediction', title: 'Churn Prediction & Retention', pillar: 'Retention', file: 'retention.py',
    tag: 'Score who might leave, then spend the offer budget where <b>risk × value × chance the offer works</b> is highest — not on risk alone.',
    code: [
      'COST, BUDGET = 20, 3     # $20 offer × 3',
      '# id, idle days, value/yr, uplift',
      'R = [("A", 40, 100, .10), ("B", 30, 600, .40),',
      '     ("C", 25, 200, .30), ("D", 15, 900, .35),',
      '     ("E", 5, 300, .50), ("F", 35, 150, .20)]',
      'subs = [dict(id=k, idle=d, value=v, uplift=u)',
      '        for k, d, v, u in R]      # members',
      '',
      'def churn_model(m):         # stand-in model',
      '    return 0.10 + 0.02 * m["idle"]',
      'def top(key):               # highest first',
      '    return sorted(subs, key=lambda m: -m[key])',
      'for m in subs: m["risk"] = churn_model(m)',
      'naive = top("risk")[:BUDGET]     # A, F, B',
      '',
      'def expected_gain(m):',
      '    saved = m["risk"]*m["value"]*m["uplift"]',
      '    return saved - COST           # B: 148',
      '',
      'for m in subs: m["gain"] = expected_gain(m)',
      'ranked = top("gain")           # A: -11 last',
      'picks = [m for m in ranked',
      '         if m["gain"] > 0][:BUDGET]  # B, D, C',
      'total = sum(m["gain"] for m in picks)  # ' + CP_PV,
      '# measure: random 10% control, no offer'
    ].join('\n'),
    html: svg() +
      I('ap3-cp-ttl', 30, 14, 'FitBox · <b>' + CP_N + ' members</b> up for renewal', { cls: 'label hidden' }) +
      I('ap3-cp-bud', 300, 10, 'budget: <b>' + CP_BUDGET + ' offers × ' + money(CP_COST) + '</b>', { cls: 'chip amber hidden' }) +
      I('ap3-cp-hd', 30, 48, cpCols(['', 'idle days', 'churn risk', 'value / yr', 'offer works', 'expected gain', 'action']),
        { w: 740, h: 24, cls: 'ap3-hdr hidden' }) +
      range(CP_N).map(cpRow).join('') +
      I('ap3-cp-f', 30, 322, '<div class="ap3-eq">expected gain = risk × value × offer works − cost</div>' +
        '<div class="ap3-eq">B: ' + CP[1].p.toFixed(2) + ' × ' + money(CP_M[1].v) + ' × ' + CP_M[1].u.toFixed(2) + ' − ' + money(CP_COST) +
        ' = <b>' + money(CP[1].ev) + '</b></div>', { w: 740, cls: 'ap3-note amber hidden' }) +
      I('ap3-cp-c0', 30, 322, '<span class="ap3-bl">by risk · ' + cpNames(CP_NAIVE) + '</span><span class="ap3-bar"><i id="ap3-cp-c0b"></i></span>' +
        '<b class="ap3-bv" id="ap3-cp-c0v">–</b>', { w: 362, h: 32, cls: 'ap3-prow red hidden' }) +
      I('ap3-cp-c1', 408, 322, '<span class="ap3-bl">by expected gain · ' + cpNames(CP_PICK) + '</span><span class="ap3-bar"><i id="ap3-cp-c1b"></i></span>' +
        '<b class="ap3-bv" id="ap3-cp-c1v">–</b>', { w: 362, h: 32, cls: 'ap3-prow green hidden' }) +
      I('ap3-cp-ms', 30, 362, 'Measure it: hold back a random <b>10%</b> as a control group. Real value = churn in control − churn in treated, × member value.',
        { w: 740, cls: 'ap3-note purple ap3-center hidden' }) +
      moral('ap3-cp-moral', 398, 'Target the customers you can still save, not just the riskiest'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6], say: 'FitBox has <b>' + CP_N + ' members</b> up for renewal and budget for <b>' + CP_BUDGET + ' offers</b> of ' + money(CP_COST) + '. Each member has a yearly value.', run: function (a) {
        a.show('ap3-cp-ttl ap3-cp-bud ap3-cp-hd');
        a.show(cpRows);
        cpOrder(a, CP_NAT);
      }, wait: 2600 },
      { line: [8, 9, 12], say: 'A stand-in model scores <b>churn risk</b>: the longer a member has been idle, the more likely they leave. A is at <b>' + CP[0].p.toFixed(2) + '</b>.', run: function (a) {
        a.later(300, function () { cpRisk(a); });
      }, wait: 2800 },
      { line: [10, 11, 13], say: 'The naive plan: send the ' + CP_BUDGET + ' offers to the <b>riskiest</b> members — ' + cpNames(CP_NAIVE) + '.', run: function (a) {
        cpRisk(a);
        cpOrder(a, CP_RISK);
        a.later(500, function () { cpPick(a, CP_NAIVE, 'amber'); });
      }, wait: 2800 },
      { line: [1, 16], say: 'But will the offer change their mind? A is <b>' + pct0(CP[0].p) + '</b> likely to leave, yet the offer works only <b>' + pct0(CP_M[0].u) + '</b> of the time.', run: function (a) {
        cpUplift(a);
        a.add('ap3-cp-r0', 'glow');
      }, wait: 3000 },
      { line: [15, 16, 17], say: '<b>Expected gain</b> = risk × value × chance the offer works − cost. For B: ' + CP[1].p.toFixed(2) + ' × ' + money(CP_M[1].v) +
        ' × ' + CP_M[1].u.toFixed(2) + ' − ' + money(CP_COST) + ' = <b>' + money(CP[1].ev) + '</b>.', run: function (a) {
        cpUplift(a);
        a.rm('ap3-cp-r0', 'glow');
        a.show('ap3-cp-f');
        a.add('ap3-cp-r1', 'glow');
        a.later(400, function () { cpGain(a, 1); });
      }, wait: 3200 },
      { line: [19], say: 'Score everyone. A comes out at <b>' + money(CP[0].ev) + '</b>: the offer costs more than it is likely to save.', run: function (a) {
        a.rm('ap3-cp-r1', 'glow');
        range(CP_N).forEach(function (i) { cpGain(a, i); });
      }, wait: 2800 },
      { line: [20, 21, 22], say: 'Rank by expected gain and fill the budget: <b>' + cpNames(CP_PICK) + '</b>. D was low risk, but valuable and easy to win back.', run: function (a) {
        range(CP_N).forEach(function (i) { cpGain(a, i); });
        a.hide('ap3-cp-f');
        cpOrder(a, CP_EVO);
        a.later(500, function () {
          cpPick(a, CP_PICK, 'green');
          a.add(CP_PICK.map(function (i) { return 'ap3-cp-r' + i; }), 'glow');
          a.add(CP_EVO.filter(function (i) { return CP_PICK.indexOf(i) < 0; }).map(function (i) { return 'ap3-cp-r' + i; }), 'dim');
        });
      }, wait: 3200 },
      { line: [23], say: 'Same budget, different targets: <b>' + money(CP_NV) + '</b> expected by risk alone versus <b>' + money(CP_PV) + '</b> by expected gain.', run: function (a) {
        a.show('ap3-cp-c0 ap3-cp-c1');
        a.later(300, function () {
          a.css('ap3-cp-c0b', 'width', pct(CP_NV / CP_PV)); a.set('ap3-cp-c0v', money(CP_NV));
          a.css('ap3-cp-c1b', 'width', '100%'); a.set('ap3-cp-c1v', money(CP_PV));
        });
      }, wait: 3000 },
      { line: [24], say: 'A forecast is not proof. Keep a random <b>control group</b> without offers, and measure the churn you actually prevented.', run: function (a) {
        a.css('ap3-cp-c0b', 'width', pct(CP_NV / CP_PV)); a.text('ap3-cp-c0v', money(CP_NV));
        a.css('ap3-cp-c1b', 'width', '100%'); a.text('ap3-cp-c1v', money(CP_PV));
        a.show('ap3-cp-ms');
      }, wait: 3200 },
      { line: [16, 17, 21, 22], say: 'Spend retention money where it changes the outcome.', run: function (a) {
        a.show('ap3-cp-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Predictive maintenance ======================= */
  /* PackRight (fictional packaging plant): motor M-7, one vibration reading per day (mm/s). */
  var PM_V = [2.1, 2.0, 2.2, 2.1, 2.0, 2.2, 2.1, 2.3, 2.5, 2.6, 2.9, 3.1, 3.4, 3.6];
  var PM_N = PM_V.length, PM_W = 7;
  var PM_ROLL = range(PM_N - PM_W + 1).map(function (k) { return mean(PM_V.slice(k, k + PM_W)); }); /* ends on day k+6 */
  var PM_BASE = mean(PM_V.slice(0, PM_W));
  var PM_LAST = PM_V.slice(-PM_W), PM_LM = mean(PM_LAST);
  var PM_SLOPE = PM_LAST.reduce(function (s, v, x) { return s + (x - 3) * (v - PM_LM); }, 0) / 28;
  /* stand-in survival model output: P(failed before day d), d = Mon..Sun, and P(fail within 7 days) */
  var PM_BEFORE = [0, 0.01, 0.02, 0.04, 0.06, 0.08, 0.12], PM_P7 = 0.17;
  var PM_PLAN = [3000, 3000, 3000, 3000, 3000, 800, 800], PM_BRK = 20000;
  var PM_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var PM_COST = PM_BEFORE.map(function (f, d) { return Math.round(f * PM_BRK + (1 - f) * PM_PLAN[d]); });
  var PM_BEST = 0; PM_COST.forEach(function (c, d) { if (c < PM_COST[PM_BEST]) PM_BEST = d; });
  var PM_TH = PM_PLAN[0] / PM_BRK, PM_RISK = Math.round(PM_P7 * PM_BRK);
  if (PM_ROLL[PM_ROLL.length - 1].toFixed(2) !== '2.91' || PM_BASE.toFixed(2) !== '2.10' || PM_SLOPE.toFixed(2) !== '0.22' ||
    PM_COST.join() !== '3000,3170,3340,3680,4020,2336,3104' || PM_BEST !== 5 || PM_RISK !== 3400 || PM_TH !== 0.15) throw new Error('predictive-maintenance: data');
  var PM_X = function (i) { return 62 + i * 26; };
  var PM_Yv = function (v) { return 176 - (v - 1.8) * 62; };
  var PM_SCALE = 4500;
  var pmDots = ids('ap3-pm-d', PM_N), pmDays = ids('ap3-pm-k', 7);
  var pmTrendPts = [PM_W, PM_N - 1].map(function (i) { return [PM_X(i), PM_Yv(PM_LM + PM_SLOPE * (i - PM_W - 3))]; });
  var pmField = function (k, label) {
    return '<div class="field" id="ap3-pm-f' + k + 'w"><i>' + label + '</i><b id="ap3-pm-f' + k + '">–</b></div>';
  };
  var pmF = {
    0: PM_ROLL[PM_ROLL.length - 1].toFixed(2) + ' mm/s',
    1: '+' + PM_SLOPE.toFixed(2) + ' / day',
    2: pct0(PM_P7),
    3: money(PM_PLAN[0]).slice(1) + ' / ' + money(PM_BRK).slice(1) + ' = ' + pct0(PM_TH)
  };
  var pmSetF = function (a, ks) { ks.forEach(function (k) { a.text('ap3-pm-f' + k, pmF[k]); }); };
  var pmDayInfo = function (a) {
    range(7).forEach(function (d) { a.text('ap3-pm-k' + d + 'f', pct0(PM_BEFORE[d])); });
  };
  var pmBars = function (a) {
    range(7).forEach(function (d) {
      a.css('ap3-pm-k' + d + 'b', 'height', pct(PM_COST[d] / PM_SCALE));
      a.text('ap3-pm-k' + d + 'v', money(PM_COST[d]));
    });
  };

  S.push({
    level: 'adv', id: 'predictive-maintenance', title: 'Predictive Maintenance', pillar: 'Operations', file: 'maintenance.py',
    tag: 'Turn sensor readings into a <b>failure probability</b>, then book the repair on the day with the lowest <b>expected cost</b>.',
    code: [
      'import numpy as np',
      '# motor M-7: vibration in mm/s, once a day',
      'vib = np.array([2.1, 2.0, 2.2, 2.1, 2.0, 2.2,',
      '                2.1, 2.3, 2.5, 2.6, 2.9, 3.1,',
      '                3.4, 3.6])',
      'k = np.ones(7) / 7',
      'mean7 = np.convolve(vib, k, "valid")  # 2.91',
      'trend = np.polyfit(range(7), vib[-7:], 1)[0]',
      '',
      'def fail_model(mean, trend):     # stand-in',
      '    # P(failed before day d), d = Mon..Sun',
      '    before = [0, .01, .02, .04, .06, .08, .12]',
      '    return before, 0.17       # P(within 7 d)',
      '',
      'before, p7 = fail_model(mean7[-1], trend)',
      'PLAN = [3000] * 5 + [800] * 2  # weekend idle',
      'BREAK = 20000                # unplanned stop',
      '',
      'if p7 * BREAK > PLAN[0]:     # 3,400 > 3,000',
      '    cost = [f * BREAK + (1 - f) * c',
      '            for f, c in zip(before, PLAN)]',
      '    day = int(np.argmin(cost))    # 5 = Sat',
      '    print("book repair on day", day)'
    ].join('\n'),
    html: svg(
      wire('ap3-pm-ax', [[44, 184], [424, 184]], 'ap3-axis') +
      wire('ap3-pm-ay', [[44, 184], [44, 36]], 'ap3-axis') +
      wire('ap3-pm-base', [[PM_X(0), PM_Yv(PM_BASE)], [PM_X(PM_N - 1), PM_Yv(PM_BASE)]], 'dashed ap3-base') +
      wire('ap3-pm-roll', PM_ROLL.map(function (v, k) { return [PM_X(k + PM_W - 1), PM_Yv(v)]; }), 'ap3-line blue') +
      wire('ap3-pm-tr', pmTrendPts, 'ap3-line ap3-thick amber', true)
    ) +
      I('ap3-pm-plot', 20, 8, '<span class="region-l">motor M-7 · vibration · 14 days</span>', { w: 414, h: 192, cls: 'region hidden' }) +
      I('ap3-pm-y2', 14, PM_Yv(2) - 8, '2.0', { w: 26, cls: 'ap3-tick ap3-r hidden' }) +
      I('ap3-pm-y3', 14, PM_Yv(3) - 8, '3.0', { w: 26, cls: 'ap3-tick ap3-r hidden' }) +
      I('ap3-pm-x0', PM_X(0) - 20, 186, 'day 1', { w: 40, cls: 'ap3-tick ap3-ctr hidden' }) +
      I('ap3-pm-x1', PM_X(PM_N - 1) - 20, 186, 'day 14', { w: 40, cls: 'ap3-tick ap3-ctr hidden' }) +
      I('ap3-pm-bl', PM_X(9) - 10, PM_Yv(PM_BASE) + 5, 'healthy ≈ ' + PM_BASE.toFixed(2), { cls: 'ap3-tick hidden' }) +
      PM_V.map(function (v, i) {
        return I('ap3-pm-d' + i, PM_X(i) - 5, PM_Yv(v) - 5, '', { w: 10, h: 10, cls: 'ap3-dot blue hidden' });
      }).join('') +
      I('ap3-pm-card', 452, 34, '<div class="hd">features → model</div>' +
        pmField(0, 'rolling mean (7 d)') + pmField(1, 'trend (last 7 d)') +
        pmField(2, 'P(fail within 7 d)') + pmField(3, 'act if p &gt;'), { w: 318, cls: 'card purple hidden' }) +
      I('ap3-pm-c0', 30, 216, 'planned repair · weekday <b>' + money(PM_PLAN[0]) + '</b>', { cls: 'chip blue hidden' }) +
      I('ap3-pm-c1', 318, 216, 'planned · weekend <b>' + money(PM_PLAN[5]) + '</b>', { cls: 'chip green hidden' }) +
      I('ap3-pm-c2', 544, 216, 'breakdown <b>' + money(PM_BRK) + '</b>', { cls: 'chip red hidden' }) +
      range(7).map(function (d) {
        var id = 'ap3-pm-k' + d;
        return I(id, 30 + d * 106, 252, '<b class="ap3-dh">' + PM_DAYS[d] + '</b>' +
          '<span class="ap3-ds">plan ' + money(PM_PLAN[d]) + '</span>' +
          '<span class="ap3-ds">fails first <b id="' + id + 'f">–</b></span>' +
          '<span class="ap3-vbar"><i id="' + id + 'b"></i></span>' +
          '<b class="ap3-dv" id="' + id + 'v">–</b>', { w: 98, h: 138, cls: 'ap3-day ' + (PM_PLAN[d] < PM_PLAN[0] ? 'green' : 'blue') + ' hidden' });
      }).join('') +
      moral('ap3-pm-moral', 398, 'Fix it just before it breaks, on the cheapest day'),
    steps: [
      { line: [1, 2, 3, 4], say: 'PackRight logs the vibration of motor M-7 once a day. For the first week it sits near a healthy <b>' + PM_BASE.toFixed(2) + ' mm/s</b>.', run: function (a) {
        a.show('ap3-pm-plot ap3-pm-y2 ap3-pm-y3 ap3-pm-x0 ap3-pm-x1');
        a.draw('ap3-pm-ax ap3-pm-ay');
        pmDots.forEach(function (id, i) { a.later(60 * i, function () { a.show(id); }); });
      }, wait: 2800 },
      { line: [5, 6], say: 'Feature 1: a <b>7-day rolling mean</b> smooths out daily noise. It has climbed from ' + PM_BASE.toFixed(2) + ' to <b>' + pmF[0] + '</b>.', run: function (a) {
        a.show(pmDots);
        a.draw('ap3-pm-base ap3-pm-roll'); a.show('ap3-pm-bl ap3-pm-card');
        a.later(500, function () { a.set('ap3-pm-f0', pmF[0]); });
      }, wait: 3000 },
      { line: [7], say: 'Feature 2: the <b>trend</b> — a straight-line fit over the last 7 days rises <b>' + pmF[1] + '</b>. Wear is speeding up.', run: function (a) {
        pmSetF(a, [0]);
        a.draw('ap3-pm-tr');
        tone(a, pmDots.slice(PM_W), 'amber');
        a.later(500, function () { a.set('ap3-pm-f1', pmF[1]); });
      }, wait: 3000 },
      { line: [9, 10, 11, 12, 14], say: 'A model trained on past failures turns the features into risk: <b>' + pct0(PM_P7) + '</b> chance M-7 fails within 7 days.', run: function (a) {
        pmSetF(a, [0, 1]);
        a.add('ap3-pm-f2w', 'ap3-hot');
        a.later(400, function () { a.set('ap3-pm-f2', pmF[2]); });
      }, wait: 3000 },
      { line: [15, 16], say: 'Now the costs. A planned repair costs <b>' + money(PM_PLAN[0]) + '</b> on a weekday, only <b>' + money(PM_PLAN[5]) + '</b> at the weekend when the line is idle. A breakdown costs <b>' + money(PM_BRK) + '</b>.', run: function (a) {
        pmSetF(a, [0, 1, 2]);
        a.rm('ap3-pm-f2w', 'ap3-hot');
        a.show('ap3-pm-c0 ap3-pm-c1 ap3-pm-c2');
      }, wait: 3200 },
      { line: [18], say: 'Act? ' + pct0(PM_P7) + ' × ' + money(PM_BRK) + ' = <b>' + money(PM_RISK) + '</b> of expected loss, more than a ' + money(PM_PLAN[0]) +
        ' repair. The break-even risk is <b>' + pct0(PM_TH) + '</b>.', run: function (a) {
        pmSetF(a, [0, 1, 2]);
        a.add('ap3-pm-f3w', 'ap3-hot');
        a.later(400, function () { a.set('ap3-pm-f3', pmF[3]); });
      }, wait: 3200 },
      { line: [10, 11, 15], say: 'But when? Each day we wait, the chance it <b>fails first</b> grows, while the weekend makes the repair cheaper.', run: function (a) {
        pmSetF(a, [0, 1, 2, 3]);
        a.rm('ap3-pm-f3w', 'ap3-hot');
        pmDays.forEach(function (id, d) { a.later(80 * d, function () { a.show(id); }); });
        a.later(400, function () { pmDayInfo(a); });
      }, wait: 3000 },
      { line: [19, 20], say: 'Expected cost of each day = P(fails first) × ' + money(PM_BRK) + ' + the rest × planned cost. Friday: ' + pct0(PM_BEFORE[4]) + ' × ' +
        money(PM_BRK) + ' + ' + pct0(1 - PM_BEFORE[4]) + ' × ' + money(PM_PLAN[4]) + ' = <b>' + money(PM_COST[4]) + '</b>.', run: function (a) {
        a.show(pmDays); pmDayInfo(a);
        a.later(300, function () { pmBars(a); });
      }, wait: 3400 },
      { line: [21, 22], say: 'Lowest: <b>' + PM_DAYS[PM_BEST] + ' at ' + money(PM_COST[PM_BEST]) + '</b> — cheaper than fixing it today (' + money(PM_COST[0]) +
        ') and far below a ' + money(PM_BRK) + ' breakdown.', run: function (a) {
        pmBars(a);
        pmDays.forEach(function (id, d) { if (d === PM_BEST) { tone(a, id, 'green'); a.add(id, 'glow'); } else a.add(id, 'dim'); });
      }, wait: 3200 },
      { line: [18, 19, 20, 21], say: 'Predict the failure, price the risk, then choose the cheapest moment to act.', run: function (a) {
        a.show('ap3-pm-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Dynamic pricing ======================= */
  /* StayCo (fictional city hotel): past price tests, nightly price → rooms booked. */
  var DP_P = [70, 90, 110, 130, 150], DP_U = [137, 104, 73, 44, 17];
  var DP_PM = mean(DP_P), DP_UM = mean(DP_U);
  var DP_B = DP_P.reduce(function (s, p, k) { return s + (p - DP_PM) * (DP_U[k] - DP_UM); }, 0) /
    DP_P.reduce(function (s, p) { return s + (p - DP_PM) * (p - DP_PM); }, 0);
  var DP_A = DP_UM - DP_B * DP_PM;
  var DP_AE = 300;                                  /* event weekend: demand shifts up */
  var DP_COST = 40, DP_LO = 70, DP_HI = 140, DP_STEP = 0.10, DP_OLD = 100;
  var DP_G = range((DP_HI - DP_LO) / 10 + 1).map(function (k) { return DP_LO + 10 * k; });
  var dpDem = function (p, A) { return Math.round(A + DP_B * p); };
  var dpRev = function (p) { return p * dpDem(p, DP_A); };
  var dpPro = function (p, A) { return (p - DP_COST) * dpDem(p, A); };
  var dpArg = function (f) { var b = 0; DP_G.forEach(function (p, k) { if (f(p) > f(DP_G[b])) b = k; }); return b; };
  var DP_BR = dpArg(dpRev), DP_BP = dpArg(function (p) { return dpPro(p, DP_A); }), DP_BE = dpArg(function (p) { return dpPro(p, DP_AE); });
  var DP_EL = DP_B * DP_G[DP_BP] / dpDem(DP_G[DP_BP], DP_A);
  var dpGuard = function (nw, old) { nw = Math.min(Math.max(nw, DP_LO), DP_HI); return Math.min(Math.max(nw, old * (1 - DP_STEP)), old * (1 + DP_STEP)); };
  var DP_T1 = Math.round(dpGuard(DP_G[DP_BE], DP_OLD)), DP_T2 = Math.round(dpGuard(DP_G[DP_BE], DP_T1));
  var DP_GAIN1 = dpPro(DP_T1, DP_AE) - dpPro(DP_OLD, DP_AE), DP_GAIN2 = dpPro(DP_T2, DP_AE) - dpPro(DP_OLD, DP_AE);
  if (DP_B !== -1.5 || DP_A !== 240 || DP_G[DP_BR] !== 80 || dpRev(80) !== 9600 || DP_G[DP_BP] !== 100 || dpPro(100, DP_A) !== 5400 ||
    DP_EL.toFixed(2) !== '-1.67' || DP_G[DP_BE] !== 120 || DP_T1 !== 110 || DP_T2 !== 120 || DP_GAIN1 !== 450 || DP_GAIN2 !== 600) throw new Error('dynamic-pricing: data');
  var elTxt = '−' + Math.abs(DP_EL).toFixed(2);
  var DP_PX = function (p) { return 60 + (p - 60) * 3.6; };
  var DP_PY = function (u) { return 272 - u * 1.15; };
  var DP_SCALE = 10000;
  var dpRows = ids('ap3-dp-r', DP_G.length);
  var dpIdx = function (p) { return DP_G.indexOf(p); };
  var dpLine = function (A) { return [[DP_PX(60), DP_PY(A + DP_B * 60)], [DP_PX(160), DP_PY(A + DP_B * 160)]]; };
  /* price ladder: mode 'rev' | 'pro' | 'evt' */
  var dpLadder = function (a, mode) {
    var A = mode === 'evt' ? DP_AE : DP_A;
    var best = mode === 'rev' ? DP_BR : mode === 'pro' ? DP_BP : DP_BE;
    a.text('ap3-dp-lh', mode === 'rev' ? 'revenue' : mode === 'pro' ? 'profit' : 'event profit');
    a.rm(dpRows, 'glow');
    DP_G.forEach(function (p, k) {
      var v = mode === 'rev' ? dpRev(p) : dpPro(p, A);
      a.text('ap3-dp-r' + k + 'u', String(dpDem(p, A)));
      a.css('ap3-dp-r' + k + 'b', 'width', pct(v / DP_SCALE));
      a.text('ap3-dp-r' + k + 'v', money(v));
      tone(a, 'ap3-dp-r' + k, k === best ? (mode === 'rev' ? 'blue' : 'green') : 'gray');
    });
    tone(a, dpRows.map(function (id) { return id + 'b'; }), mode === 'rev' ? 'blue' : mode === 'pro' ? 'green' : 'amber');
    a.add('ap3-dp-r' + best, 'glow');
  };

  S.push({
    level: 'adv', id: 'dynamic-pricing', title: 'Dynamic Pricing', pillar: 'Pricing', file: 'pricing.py',
    tag: 'Learn how demand reacts to price, pick the price that maximises <b>profit</b>, and keep it inside <b>guardrails</b> customers can trust.',
    code: [
      'import numpy as np',
      '# price tests: nightly price -> rooms booked',
      'price = np.array([70, 90, 110, 130, 150])',
      'rooms = np.array([137, 104, 73, 44, 17])',
      'b, a = np.polyfit(price, rooms, 1) # -1.5, 240',
      'demand = lambda p, a=a: a + b * p',
      '',
      'COST = 40                     # per room night',
      'grid = np.arange(70, 141, 10)  # $70 ... $140',
      'revenue = grid * demand(grid)       # $80 best',
      'profit = (grid - COST) * demand(grid)  # $100',
      'best = grid[np.argmax(profit)]',
      'elastic = b * best / demand(best)    # -1.67',
      '',
      'def guard(new, old, lo=70, hi=140, s=0.10):',
      '    """One price for all guests at a time."""',
      '    new = min(max(new, lo), hi)  # floor, cap',
      '    new = max(new, old * (1 - s))  # max -10%',
      '    return min(new, old * (1 + s))  # max +10%',
      '',
      '# event: demand shifts up (a=300), best $120',
      'event = (grid - COST) * demand(grid, 300)',
      'today = guard(120, old=100)        # $110',
      'tomorrow = guard(120, old=today)   # $120'
    ].join('\n'),
    html: svg(
      wire('ap3-dp-ax', [[52, 276], [428, 276]], 'ap3-axis') +
      wire('ap3-dp-ay', [[52, 276], [52, 26]], 'ap3-axis') +
      wire('ap3-dp-fit', dpLine(DP_A), 'ap3-line blue') +
      wire('ap3-dp-evt', dpLine(DP_AE), 'ap3-line ap3-thick amber')
    ) +
      I('ap3-dp-plot', 20, 8, '<span class="region-l">rooms booked vs nightly price</span>', { w: 420, h: 296, cls: 'region hidden' }) +
      [70, 100, 130, 160].map(function (p, k) {
        return I('ap3-dp-x' + k, DP_PX(p) - 22, 280, money(p), { w: 44, cls: 'ap3-tick ap3-ctr hidden' });
      }).join('') +
      DP_P.map(function (p, k) {
        return I('ap3-dp-o' + k, DP_PX(p) - 6, DP_PY(DP_U[k]) - 6, '', { w: 12, h: 12, cls: 'ap3-dot blue hidden' });
      }).join('') +
      I('ap3-dp-mk', DP_PX(DP_G[DP_BP]) - 8, DP_PY(dpDem(DP_G[DP_BP], DP_A)) - 8, '', { w: 16, h: 16, cls: 'ap3-dot ap3-ring green hidden' }) +
      I('ap3-dp-mkl', DP_PX(DP_G[DP_BP]) + 12, DP_PY(dpDem(DP_G[DP_BP], DP_A)) - 2, money(DP_G[DP_BP]) + ' · ' + dpDem(DP_G[DP_BP], DP_A) + ' rooms',
        { cls: 'ap3-tick ap3-strong hidden' }) +
      I('ap3-dp-me', DP_PX(DP_G[DP_BE]) - 8, DP_PY(dpDem(DP_G[DP_BE], DP_AE)) - 8, '', { w: 16, h: 16, cls: 'ap3-dot ap3-ring amber hidden' }) +
      I('ap3-dp-eq0', 64, 206, 'rooms = ' + DP_A + ' − ' + Math.abs(DP_B) + ' × price', { cls: 'chip blue ap3-sm hidden' }) +
      I('ap3-dp-eq1', 64, 240, 'event: rooms = ' + DP_AE + ' − ' + Math.abs(DP_B) + ' × price', { cls: 'chip amber ap3-sm hidden' }) +
      I('ap3-dp-lh0', 460, 18, 'price · rooms · <b id="ap3-dp-lh">–</b>', { w: 200, cls: 'label hidden' }) +
      DP_G.map(function (p, k) {
        var id = 'ap3-dp-r' + k;
        return I(id, 460, 44 + k * 31, '<b class="ap3-k2">' + money(p) + '</b><span class="ap3-u" id="' + id + 'u">–</span>' +
          '<span class="ap3-bar"><i id="' + id + 'b"></i></span><b class="ap3-n2" id="' + id + 'v">–</b>', { w: 310, h: 28, cls: 'ap3-row gray hidden' });
      }).join('') +
      I('ap3-dp-el', 30, 316, 'Elasticity at ' + money(DP_G[DP_BP]) + ': −' + Math.abs(DP_B) + ' × ' + DP_G[DP_BP] + ' / ' + dpDem(DP_G[DP_BP], DP_A) + ' = <b>' + elTxt +
        '</b> → a 1% price rise loses about ' + Math.abs(DP_EL).toFixed(2) + '% of bookings.', { w: 740, cls: 'ap3-note purple ap3-center hidden' }) +
      I('ap3-dp-g0', 30, 316, 'price floor <b>' + money(DP_LO) + '</b> · cap <b>' + money(DP_HI) + '</b>', { cls: 'chip purple hidden' }) +
      I('ap3-dp-g1', 284, 316, 'change ≤ <b>' + pct0(DP_STEP) + '</b> per day', { cls: 'chip purple hidden' }) +
      I('ap3-dp-g2', 486, 316, 'same price for <b>every guest</b>', { cls: 'chip purple hidden' }) +
      I('ap3-dp-gr', 30, 354, 'Best event price ' + money(DP_G[DP_BE]) + ', but the guardrail allows +' + pct0(DP_STEP) + ': today <b>' + money(DP_T1) +
        '</b> → tomorrow <b>' + money(DP_T2) + '</b>.', { w: 740, cls: 'ap3-note amber ap3-center hidden' }) +
      I('ap3-dp-val', 30, 316, 'Value vs. a fixed ' + money(DP_OLD) + ': <b>+' + money(DP_GAIN1) + '</b> today, <b>+' + money(DP_GAIN2) +
        '</b> tomorrow (expected profit). Check real bookings against it.', { w: 740, cls: 'ap3-note green ap3-center hidden' }) +
      moral('ap3-dp-moral', 398, 'Price for profit, inside rules your customers can trust'),
    steps: [
      { line: [1, 2, 3], say: 'StayCo tested <b>' + DP_P.length + ' nightly prices</b> for its city hotel and recorded how many rooms were booked at each.', run: function (a) {
        a.show('ap3-dp-plot ap3-dp-x0 ap3-dp-x1 ap3-dp-x2 ap3-dp-x3');
        a.draw('ap3-dp-ax ap3-dp-ay');
        DP_P.forEach(function (p, k) { a.later(150 * k, function () { a.show('ap3-dp-o' + k); }); });
      }, wait: 2800 },
      { line: [4, 5], say: 'Fit a <b>demand curve</b> through the tests: rooms = <b>' + DP_A + ' − ' + Math.abs(DP_B) + ' × price</b>. Every $1 more loses 1.5 bookings.', run: function (a) {
        a.show(ids('ap3-dp-o', DP_P.length));
        a.draw('ap3-dp-fit');
        a.later(500, function () { a.show('ap3-dp-eq0'); });
      }, wait: 3000 },
      { line: [8, 9], say: '<b>Revenue</b> = price × rooms. Try every allowed price: revenue peaks at <b>' + money(DP_G[DP_BR]) + '</b> with ' + money(dpRev(DP_G[DP_BR])) + '.', run: function (a) {
        a.show('ap3-dp-eq0 ap3-dp-lh0');
        dpRows.forEach(function (id, k) { a.later(60 * k, function () { a.show(id); }); });
        a.later(300, function () { dpLadder(a, 'rev'); });
      }, wait: 3000 },
      { line: [7, 10, 11], say: 'But each room night costs ' + money(DP_COST) + '. <b>Profit</b> = (price − ' + money(DP_COST) + ') × rooms peaks higher, at <b>' + money(DP_G[DP_BP]) +
        '</b>: ' + money(dpPro(DP_G[DP_BP], DP_A)) + '.', run: function (a) {
        a.show(dpRows);
        dpLadder(a, 'pro');
        a.show('ap3-dp-mk ap3-dp-mkl');
      }, wait: 3200 },
      { line: [12], say: '<b>Price elasticity</b> at ' + money(DP_G[DP_BP]) + ' is <b>' + elTxt + '</b>: demand reacts strongly, so big price jumps would cost bookings.', run: function (a) {
        a.show('ap3-dp-el');
      }, wait: 3200 },
      { line: [14, 15, 16, 17, 18], say: '<b>Guardrails</b>: a floor and a cap, at most ' + pct0(DP_STEP) + ' change per day, and the same price for every guest at the same time.', run: function (a) {
        a.hide('ap3-dp-el');
        a.show('ap3-dp-g0 ap3-dp-g1 ap3-dp-g2');
      }, wait: 3200 },
      { line: [20, 21], say: 'A big event is in town: demand shifts up to <b>' + DP_AE + ' − ' + Math.abs(DP_B) + ' × price</b>. The best price is now <b>' + money(DP_G[DP_BE]) + '</b>.', run: function (a) {
        a.draw('ap3-dp-evt');
        a.hide('ap3-dp-mkl');
        a.show('ap3-dp-eq1 ap3-dp-me');
        a.later(500, function () { dpLadder(a, 'evt'); });
      }, wait: 3200 },
      { line: [22, 23], say: 'Jumping from ' + money(DP_OLD) + ' to ' + money(DP_G[DP_BE]) + ' is +' + pct0(DP_G[DP_BE] / DP_OLD - 1) + '. The guardrail caps it: <b>' + money(DP_T1) + ' today</b>, ' +
        money(DP_T2) + ' tomorrow.', run: function (a) {
        dpLadder(a, 'evt');
        a.show('ap3-dp-gr');
        tone(a, 'ap3-dp-r' + dpIdx(DP_T1), 'amber'); a.add('ap3-dp-r' + dpIdx(DP_T1), 'glow');
      }, wait: 3200 },
      { line: [21, 22, 23], say: 'Measure the value: against keeping ' + money(DP_OLD) + ', the new prices add <b>+' + money(DP_GAIN1) + '</b> and <b>+' + money(DP_GAIN2) + '</b> of expected profit.', run: function (a) {
        a.hide('ap3-dp-g0 ap3-dp-g1 ap3-dp-g2');
        a.show('ap3-dp-val');
      }, wait: 3200 },
      { line: [10, 11, 18], say: 'Maximise profit, not bookings or revenue — and never break the customer’s trust.', run: function (a) {
        a.show('ap3-dp-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'churn-prediction': {
      facts: [
        ['Churn model', 'A classifier (often gradient-boosted trees) predicts P(leave in the next period) from usage, billing and support features'],
        ['Expected gain', '<code>risk × value × uplift − offer cost</code>; target the largest gains until the budget runs out'],
        ['Uplift', 'The extra chance of staying <b>because of</b> the offer. It is estimated with uplift models or past A/B tests, not with the churn model'],
        ['Control group', 'A random slice that gets no offer; the gap in churn between treated and control is the real effect']
      ],
      pitfalls: [
        'Targeting by risk alone: the riskiest customers are often already gone, and offers to them are wasted.',
        'Giving offers to “sure things” who would have stayed anyway — that is pure discount cost.',
        'Data leakage: features such as “cancellation page visited” make the model look great in testing but arrive too late to act.'
      ],
      uses: [
        'Telecom and streaming subscriptions choosing who gets a discount or a call.',
        'Banks and insurers flagging customers likely to move to a competitor.',
        'SaaS customer-success teams prioritising which accounts to contact this week.'
      ],
      interview: [
        { q: 'Why not just target the customers with the highest churn probability?', a: 'Because value and persuadability differ. A high-risk, low-value customer who will leave whatever you do gives a negative return. Expected gain = risk × value × uplift − cost ranks who is worth the money.' },
        { q: 'How do you measure whether a retention campaign worked?', a: 'Hold out a random control group. Compare churn rates between treated and control customers, multiply the difference by customer value, and subtract the offer cost. Without a control you cannot separate the effect from customers who would have stayed anyway.' },
        { q: 'What is an uplift model?', a: 'A model that predicts the change in outcome caused by a treatment, for example P(stay | offer) − P(stay | no offer), usually trained on data from past randomised campaigns.' }
      ]
    },

    'predictive-maintenance': {
      facts: [
        ['Features', 'Rolling means, trends (slopes), variance and frequency peaks of sensor signals over recent windows'],
        ['Target', 'P(failure within N days), or remaining useful life (RUL) from a survival or regression model'],
        ['Act threshold', 'Repair when <code>p × breakdown cost &gt; planned cost</code>; here 3,000 / 20,000 = 15%'],
        ['Scheduling', 'Expected cost of day d = P(fails first) × breakdown + (1 − P) × planned cost; choose the minimum']
      ],
      pitfalls: [
        'Too few failures to learn from: failures are rare, so models need careful labels, class weighting or physics-based rules.',
        'Ignoring the cost of false alarms: every unnecessary repair also stops the line and wears out trust in the alerts.',
        'Sensor drift or a replaced sensor can look like wear — check data quality before trusting a trend.'
      ],
      uses: [
        'Factories monitoring motors, pumps and conveyors with vibration and temperature sensors.',
        'Airlines and rail operators planning part replacements around scheduled downtime.',
        'Wind farms and utilities scheduling turbine and transformer maintenance.'
      ],
      interview: [
        { q: 'Why use a rolling mean and a trend instead of the raw daily reading?', a: 'Single readings are noisy. A rolling mean shows the level and the trend shows how fast it is changing; together they separate normal noise from steady wear.' },
        { q: 'How would you decide when to schedule maintenance?', a: 'For each possible day, compute expected cost = probability the machine fails before that day × breakdown cost + the rest × planned repair cost for that day. Pick the day with the lowest expected cost, subject to crew and parts availability.' },
        { q: 'How do you show the system creates value?', a: 'Track unplanned downtime, repair costs and false alarms before and after rollout, ideally comparing similar machines with and without the system over the same period.' }
      ]
    },

    'dynamic-pricing': {
      facts: [
        ['Demand curve', 'Units sold as a function of price, fitted from price tests or historical data; here rooms = 240 − 1.5 × price'],
        ['Profit peak', 'For linear demand <code>a − b·p</code> and unit cost c, profit peaks at <code>(a/b + c) / 2</code>: (160 + 40) / 2 = $100'],
        ['Elasticity', '<code>(dQ/dP) × P / Q</code>; |e| &gt; 1 is elastic. Revenue peaks where e = −1 ($80 here)'],
        ['Guardrails', 'Price floors and caps, limits on change per day, and the same price for everyone at the same time']
      ],
      pitfalls: [
        'Fitting demand on prices that were never tested: the curve is only trustworthy inside the range you have data for.',
        'Confusing correlation with cause — prices are often raised when demand is already high, which makes high prices look popular.',
        'Personalised prices based on sensitive traits, or wild swings, damage trust and can break consumer-protection rules.'
      ],
      uses: [
        'Hotels and airlines adjusting fares by date, demand and remaining capacity.',
        'Ride-hailing and event ticketing reacting to surges, with caps during emergencies.',
        'Online retailers testing price points and markdowns for slow-moving stock.'
      ],
      interview: [
        { q: 'Why can the revenue-maximising price differ from the profit-maximising price?', a: 'Revenue ignores the cost of each unit. Once every unit costs money, selling slightly fewer units at a higher price can earn more profit, so the profit peak sits at a higher price than the revenue peak.' },
        { q: 'How would you estimate a demand curve safely?', a: 'Run controlled price tests (randomised by time slot, region or product), fit a model of units vs price plus controls such as season and day of week, and only trust it inside the tested price range.' },
        { q: 'What guardrails would you put on an automated pricing system?', a: 'Minimum and maximum prices, a cap on how much the price can move per day, the same price for all customers at a given time, no use of sensitive attributes, human review for large changes, and monitoring with an off switch.' }
      ]
    }
  });
})();
