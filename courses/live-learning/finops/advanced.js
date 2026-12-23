/* Cloud Cost & FinOps track — advanced lessons (level 'adv'): forecasting spend against a budget,
 * cost anomaly alerts, and the cost of AI workloads. Fictional company: Brightcart. All prices are
 * fictional "example prices". Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below and checked (throws if it drifts);
 * every step sets its end state, so fast-forward lands on the same picture as playback.
 * Every class and element id is prefixed fno-b- (CSS: advanced.css; shared by realworld.js too). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'fno-b-';
  /* 'a b c' -> ['fno-b-a', 'fno-b-b', 'fno-b-c'] (ids are always built from fixed keys) */
  var q = function (s) { return (Array.isArray(s) ? s : String(s).trim().split(/\s+/)).map(function (x) { return P + x; }); };
  var hid = function (k) { return ' id="' + P + k + '"'; };
  var must = function (ok, what) { if (!ok) throw new Error('finops advanced: ' + what); };
  var sum = function (xs) { return xs.reduce(function (t, v) { return t + v; }, 0); };
  var mean = function (xs) { return sum(xs) / xs.length; };
  var sd = function (xs) {
    var m = mean(xs);
    return Math.sqrt(sum(xs.map(function (v) { return (v - m) * (v - m); })) / (xs.length - 1));
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var money = function (v, d) {
    var s = Math.abs(v).toFixed(d || 0), parts = s.split('.');
    return (v < 0 ? '−' : '') + '$' + fmt(parts[0]) + (parts[1] ? '.' + parts[1] : '');
  };
  var sgn = function (v, d) { return (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(d === undefined ? 1 : d); };
  var pc = function (v, d) { return (100 * v).toFixed(d === undefined ? 1 : d) + '%'; };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, y, text) { return I(P + id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var kv = function (label, k, v) {
    return '<div class="fno-b-kv"><i>' + label + '</i><b' + hid(k) + '>' + (v === undefined ? '–' : v) + '</b></div>';
  };

  var S = [];

  /* ======================= 1. Forecasting spend & budgets ======================= */
  var FC_C = [905, 890, 930, 945, 920, 960, 955, 970, 985, 960,
    1005, 990, 1020, 1010, 1035, 1050, 1025, 1060, 1075, 1066];
  var FC_B = 30000, FC_D = 30, FC_N = FC_C.length, FC_LEFT = FC_D - FC_N;
  var FC_SP = sum(FC_C);
  var FC_NAIVE = mean(FC_C) * FC_D;
  var FC_A7 = mean(FC_C.slice(-7));
  var FC_MA = FC_SP + FC_A7 * FC_LEFT;
  var fcX = range(FC_N).map(function (k) { return k + 1; }), fcXm = mean(fcX), fcYm = mean(FC_C);
  var FC_SLOPE = sum(fcX.map(function (x, k) { return (x - fcXm) * (FC_C[k] - fcYm); })) /
    sum(fcX.map(function (x) { return (x - fcXm) * (x - fcXm); }));
  var FC_ICPT = fcYm - FC_SLOPE * fcXm;
  var fcTrendDay = function (d) { return FC_ICPT + FC_SLOPE * d; };
  var FC_TR = FC_SP + sum(range(FC_LEFT).map(function (k) { return fcTrendDay(FC_N + 1 + k); }));
  var FC_F = [FC_NAIVE, FC_MA, FC_TR];
  var FC_ALERT = 0;                              /* first day the 7-day-average forecast passes the budget */
  for (var fd = 7; fd <= FC_N && !FC_ALERT; fd++) {
    var fs = FC_C.slice(0, fd);
    if (sum(fs) + mean(fs.slice(-7)) * (FC_D - fd) > FC_B) FC_ALERT = fd;
  }
  must(FC_SP === 19756 && Math.round(FC_NAIVE) === 29634 && Math.round(FC_MA) === 30215 && Math.round(FC_TR) === 30987 &&
    FC_SLOPE.toFixed(2) === '9.02' && FC_A7.toFixed(1) === '1045.9' && FC_ALERT === 19, 'forecast data');
  var FC_TONE = ['green', 'amber', 'red'];
  var FC_NAME = ['naive', '7-day avg', 'trend'];
  /* chart geometry */
  var FC_BASE = 284, FC_K = 0.17;
  var fcBx = function (d) { return 40 + (d - 1) * 16; };
  var fcH = function (v) { return Math.round(v * FC_K); };
  var fcMid = function (d) { return fcBx(d) + 6; };
  var fcPath = function (pts) { return pts.map(function (p, k) { return (k ? 'L' : 'M') + p[0] + ',' + p[1]; }).join(' '); };
  var FC_MA_PATH = fcPath(range(FC_N - 6).map(function (k) {
    var d = k + 7; return [fcMid(d), FC_BASE - FC_C.slice(d - 7, d).reduce(function (t, v) { return t + v; }, 0) / 7 * FC_K];
  }).map(function (p) { return [p[0], Math.round(p[1] * 10) / 10]; }));
  var FC_TR_PATH = fcPath([[fcMid(1), Math.round(FC_BASE - fcTrendDay(1) * FC_K)], [fcMid(FC_D), Math.round(FC_BASE - fcTrendDay(FC_D) * FC_K)]]);
  var fcBars = range(FC_N).map(function (k) { return 'fa' + (k + 1); });
  var fcFut = range(FC_LEFT).map(function (k) { return 'ff' + (FC_N + 1 + k); });
  var fcFuture = function (a, m) {               /* forecast bars for method m (0 naive, 1 ma, 2 trend) */
    a.show(q(fcFut));
    range(FC_LEFT).forEach(function (k) {
      var d = FC_N + 1 + k, v = m === 0 ? mean(FC_C) : m === 1 ? FC_A7 : fcTrendDay(d), h = fcH(v);
      a.move(P + 'ff' + d, fcBx(d), FC_BASE - h); a.css(P + 'ff' + d, 'height', h + 'px');
    });
    tone(a, q(fcFut), FC_TONE[m]);
  };
  var FC_SCALE = 1.15 * FC_B;
  var fcBurn = function (a, f) {                 /* burn bar: spent + forecast rest */
    a.css(P + 'bs', 'width', pc(FC_SP / FC_SCALE, 2));
    a.css(P + 'bf', 'left', pc(FC_SP / FC_SCALE, 2));
    a.css(P + 'bf', 'width', f ? pc((f - FC_SP) / FC_SCALE, 2) : '0%');
  };

  S.push({
    level: 'adv', id: 'spend-forecast', title: 'Forecasting Spend & Budgets', pillar: 'Forecast', file: 'forecast.py',
    tag: 'Day 20 of June and two-thirds of the budget is gone. Forecast the <b>month-end</b> three ways and alert on the <b>forecast</b>, not just on what is spent.',
    code: [
      'from statistics import mean',
      'from statistics import linear_regression',
      '',
      'BUDGET, DAYS = 30_000, 30    # June',
      'cost = [905, 890, 930, 945, 920,',
      '        960, 955, 970, 985, 960,',
      '        1005, 990, 1020, 1010, 1035,',
      '        1050, 1025, 1060, 1075, 1066]',
      'spent = sum(cost)            # 19756',
      'left = DAYS - len(cost)      # 10 days',
      '',
      '# 1 naive: average day so far',
      'naive = mean(cost) * DAYS    # 29634',
      '# 2 recent rate: 7-day moving average',
      'avg7 = mean(cost[-7:])       # 1045.9',
      'f_ma = spent + avg7 * left   # 30215',
      '# 3 straight-line trend',
      'x = range(1, len(cost) + 1)',
      'b, a = linear_regression(x, cost)',
      'f_tr = spent + sum(a + b * d',
      '           for d in range(21, DAYS + 1))',
      'print(round(f_tr))           # 30987',
      '',
      'if f_ma > BUDGET:            # from day 19',
      '    alert("June forecast over budget")'
    ].join('\n'),
    html: svg(
      wire(P + 'gx', 'M34,' + FC_BASE + ' L524,' + FC_BASE, { cls: 'fno-b-axis', marker: 'none' }) +
      wire(P + 'gp', 'M34,' + (FC_BASE - fcH(FC_B / FC_D)) + ' L524,' + (FC_BASE - fcH(FC_B / FC_D)), { cls: 'fno-b-pace', marker: 'none' }) +
      wire(P + 'lma', FC_MA_PATH, { cls: 'fno-b-line amber', marker: 'none' }) +
      wire(P + 'ltr', FC_TR_PATH, { cls: 'fno-b-line red fno-b-dash', marker: 'none' })
    ) +
      I(P + 'fh', 20, 12, 'Brightcart · June · daily cloud spend · budget <b>' + money(FC_B) + '</b>', { cls: 'label hidden' }) +
      I(P + 'fpl', 40, FC_BASE - fcH(FC_B / FC_D) - 20, 'budget pace ' + money(FC_B / FC_D) + '/day', { cls: 'fno-b-tiny hidden' }) +
      FC_C.map(function (v, k) {
        var d = k + 1;
        return I(P + 'fa' + d, fcBx(d), FC_BASE - fcH(v), '', { w: 12, h: fcH(v), cls: 'fno-b-bar blue hidden' });
      }).join('') +
      range(FC_LEFT).map(function (k) {
        var d = FC_N + 1 + k, h = fcH(mean(FC_C));
        return I(P + 'ff' + d, fcBx(d), FC_BASE - h, '', { w: 12, h: h, cls: 'fno-b-bar fno-b-fut green hidden' });
      }).join('') +
      I(P + 'fx1', fcBx(1) - 4, FC_BASE + 6, 'day 1', { cls: 'fno-b-tiny hidden' }) +
      I(P + 'fx20', fcBx(20) - 12, FC_BASE + 6, 'day 20 · today', { cls: 'fno-b-tiny hidden' }) +
      I(P + 'fx30', fcBx(30) - 18, FC_BASE + 6, 'day 30', { cls: 'fno-b-tiny hidden' }) +
      I(P + 'fmal', 300, 72, '7-day average', { cls: 'fno-b-tiny amber hidden' }) +
      I(P + 'ftrl', 420, 54, 'trend +' + money(FC_SLOPE, 2) + '/day', { cls: 'fno-b-tiny red hidden' }) +
      I(P + 'so', 548, 36, '<div class="hd">day 20 of 30</div>' +
        kv('spent so far', 'so0', money(FC_SP)) +
        kv('share of budget', 'so1', pc(FC_SP / FC_B)) +
        kv('share of month', 'so2', pc(FC_N / FC_D)), { w: 232, cls: 'card blue hidden' }) +
      I(P + 'ft', 548, 158, '<div class="hd">month-end forecast</div>' +
        range(3).map(function (m) {
          return '<div class="fno-b-fr ' + FC_TONE[m] + ' hidden"' + hid('fr' + m) + '><i>' + FC_NAME[m] + '</i>' +
            '<b>' + money(FC_F[m]) + '</b><em>' + pc(FC_F[m] / FC_B) + '</em></div>';
        }).join(''), { w: 232, cls: 'card gray hidden' }) +
      I(P + 'burn', 20, 322, '<span class="fno-b-bl">June vs budget</span><span class="fno-b-track">' +
        '<i class="fno-b-fs"' + hid('bs') + '></i><i class="fno-b-ff"' + hid('bf') + '></i>' +
        '<s class="fno-b-mk" style="left:' + pc(FC_B / FC_SCALE, 2) + '"><u>budget</u></s></span>' +
        '<b class="fno-b-bv"' + hid('bv') + '>–</b>', { w: 760, h: 30, cls: 'fno-b-prow blue hidden' }) +
      I(P + 'fal', 20, 362, '–', { w: 760, cls: 'fno-b-note amber fno-b-center hidden' }) +
      moral('fm', 398, 'Alert on the forecast, while there is still time to act'),
    steps: [
      { line: [3, 4, 5, 6, 7], say: 'Brightcart has spent 20 days of June. The month’s cloud budget is <b>' + money(FC_B) + '</b>. Will it fit?', run: function (a) {
        a.show(q('fh fx1 fx20 fx30'));
        a.draw(q('gx'));
        a.show(q(fcBars));
      }, wait: 2600 },
      { line: [8, 9], say: 'Spent <b>' + money(FC_SP) + '</b> — ' + pc(FC_SP / FC_B) + ' of the budget with ' + pc(FC_N / FC_D) + ' of the month gone. It <b>looks</b> fine.', run: function (a) {
        a.show(q('so burn fpl'));
        a.draw(q('gp'));
        a.later(300, function () { fcBurn(a, 0); a.set(P + 'bv', money(FC_SP)); });
      }, wait: 2800 },
      { line: [11, 12], say: '<b>Naive</b> forecast: the average day so far × 30 = <b>' + money(FC_NAIVE) + '</b>. Under budget — but it ignores that spend is <b>rising</b>.', run: function (a) {
        a.show(q('ft fr0'));
        fcFuture(a, 0);
        fcBurn(a, FC_NAIVE); a.set(P + 'bv', money(FC_NAIVE));
      }, wait: 3000 },
      { line: [13, 14, 15], say: 'Use the <b>recent rate</b>: the last 7 days average <b>' + money(FC_A7, 0) + '/day</b>. Spent + 10 × that = <b>' + money(FC_MA) + '</b>, just over.', run: function (a) {
        a.draw(q('lma')); a.show(q('fmal fr1'));
        fcFuture(a, 1);
        fcBurn(a, FC_MA); a.set(P + 'bv', money(FC_MA));
      }, wait: 3000 },
      { line: [16, 17, 18, 19, 20, 21], say: 'A <b>straight-line trend</b> says spend grows about <b>' + money(FC_SLOPE, 2) + '</b> a day, so the last 10 days are bigger still: <b>' + money(FC_TR) + '</b>.', run: function (a) {
        a.draw(q('ltr')); a.show(q('ftrl fr2'));
        fcFuture(a, 2);
        fcBurn(a, FC_TR); a.set(P + 'bv', money(FC_TR));
      }, wait: 3200 },
      { line: [12, 15, 21], say: 'Three methods, three answers: <b>' + money(FC_NAIVE) + ' – ' + money(FC_TR) + '</b>. Report a <b>range</b> and say which method you trust.', run: function (a) {
        a.add(q('fr1'), 'glow');
        a.show(q('fal'));
        a.set(P + 'fal', 'Forecast range <b>' + money(FC_NAIVE) + ' – ' + money(FC_TR) + '</b> · ' + pc(FC_NAIVE / FC_B) + ' – ' + pc(FC_TR / FC_B) + ' of budget');
      }, wait: 3000 },
      { line: [23, 24], say: 'The 7-day forecast first passed the budget on <b>day ' + FC_ALERT + '</b>. An alert on the forecast gives <b>' + (FC_D - FC_ALERT) + ' days</b> to act; an alert on actual spend comes after the money is gone.', run: function (a) {
        a.rm(q('fr1'), 'glow');
        a.show(q('fal'));
        tone(a, q('fal'), 'red');
        a.set(P + 'fal', '⚑ forecast alert on <b>day ' + FC_ALERT + '</b> → ' + (FC_D - FC_ALERT) + ' days left to find the cause or agree a new budget');
      }, wait: 3200 },
      { line: [16, 17, 18], say: 'Simple methods are often good enough. Check them on <b>past months</b> and keep the one with the smallest error; re-forecast every week.', run: function (a) {
        tone(a, q('so'), 'green');
      }, wait: 3000 },
      { line: [23, 24], say: 'A budget is a plan; a forecast is an early warning.', run: function (a) {
        a.show(q('fm'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Cost anomaly alerts ======================= */
  var AN_SVC = ['total', 'compute', 'database', 'egress', 'logs'];
  var AN_H = {
    compute: [880, 1010, 940, 820, 1060, 900, 990, 870, 1040, 950, 830, 1000, 920, 1050],
    database: [400, 410, 395, 405, 415, 400, 390, 410, 405, 400, 395, 410, 405, 400],
    egress: [40, 44, 38, 42, 41, 39, 43, 40, 37, 42, 44, 39, 41, 40],
    logs: [6.0, 6.2, 5.8, 6.1, 5.9, 6.0, 6.3, 5.7, 6.0, 6.1, 5.9, 6.2, 6.0, 5.8]
  };
  var AN_T = { compute: 880, database: 410, egress: 186, logs: 9.5 };
  AN_H.total = range(14).map(function (k) { return AN_H.compute[k] + AN_H.database[k] + AN_H.egress[k] + AN_H.logs[k]; });
  AN_T.total = AN_T.compute + AN_T.database + AN_T.egress + AN_T.logs;
  var AN = AN_SVC.map(function (s) {
    var m = mean(AN_H[s]), d = sd(AN_H[s]);
    return { m: m, sd: d, z: (AN_T[s] - m) / d, extra: AN_T[s] - m };
  });
  var AN_ZMAX = 3, AN_USD = 50, AN_LATE = 20;
  var AN_FLAG = AN.map(function (r) { return r.z > AN_ZMAX && r.extra > AN_USD; });
  must(AN_T.total === 1485.5 && AN[0].z.toFixed(1) === '1.1' && AN[1].z.toFixed(1) === '-0.8' && AN[2].z.toFixed(1) === '1.0' &&
    AN[3].z.toFixed(1) === '68.3' && AN[4].z.toFixed(1) === '20.5' && Math.round(AN[3].extra) === 145 &&
    Math.round(AN[4].extra) === 4 && Math.round(AN[1].extra) === -67 && AN_FLAG.join() === 'false,false,false,true,false', 'anomaly data');
  var AN_LOSS = Math.round(AN[3].extra) * AN_LATE;
  var AN_Y = function (i) { return 64 + i * 46; };
  var anDec = function (v) { return v < 10 ? 1 : 0; };
  var anRow = function (s, i) {
    var h = AN_H[s].concat([AN_T[s]]), mx = Math.max.apply(null, h), mn = Math.min.apply(null, h);
    var spark = h.map(function (v, k) {
      return '<i class="' + (k === 14 ? 'fno-b-today hidden' : '') + '"' + (k === 14 ? hid('st' + i) : '') +
        ' style="height:' + Math.round(4 + 24 * (v - mn) / (mx - mn)) + 'px"></i>';
    }).join('');
    return I(P + 'ar' + i, 20, AN_Y(i),
      '<b class="fno-b-an">' + s + '</b><span class="fno-b-spark">' + spark + '</span>' +
      '<span class="fno-b-c"' + hid('am' + i) + '>' + money(AN[i].m, anDec(AN[i].m)) + '</span>' +
      '<span class="fno-b-c"' + hid('as' + i) + '>' + (AN[i].sd < 1 ? AN[i].sd.toFixed(2) : AN[i].sd.toFixed(1)) + '</span>' +
      '<span class="fno-b-c"' + hid('at' + i) + '>–</span>' +
      '<span class="fno-b-c fno-b-z"' + hid('az' + i) + '>–</span>' +
      '<span class="fno-b-c"' + hid('ae' + i) + '>–</span>' +
      '<span class="fno-b-v"' + hid('av' + i) + '>–</span>', { w: 760, h: 38, cls: 'fno-b-arow ' + (i ? 'blue' : 'purple') + ' hidden' });
  };
  var anRows = range(5).map(function (i) { return 'ar' + i; });
  var anToday = function (a, i) {
    a.show(q('st' + i));
    a.set(P + 'at' + i, money(AN_T[AN_SVC[i]], anDec(AN_T[AN_SVC[i]])));
  };
  var anZ = function (a, i) {
    a.set(P + 'az' + i, AN[i].z < 0 ? '−' + Math.abs(AN[i].z).toFixed(1) : AN[i].z.toFixed(1));
    a.set(P + 'ae' + i, (AN[i].extra < 0 ? '−$' : '+$') + Math.abs(Math.round(AN[i].extra)));
  };
  var anVerdict = function (a, i, text, t) { a.set(P + 'av' + i, text); tone(a, q('ar' + i), t); };

  S.push({
    level: 'adv', id: 'cost-anomalies', title: 'Cost Anomaly Alerts', pillar: 'Anomalies', file: 'cost_alerts.py',
    tag: 'Check each <b>service</b>, not just the total, with a <b>z-score</b> and a <b>dollar floor</b>, and send the alert to the team that owns it.',
    code: [
      'from statistics import mean, stdev',
      '# last 14 days of spend, $/day',
      'hist = daily_costs(days=14)  # stand-in',
      '# compute  mean 947  sd 80.3',
      '# database mean 403  sd 7.0',
      '# egress   mean 40.7 sd 2.1',
      '# logs     mean 6.0  sd 0.17',
      'today = {"compute": 880, "database": 410,',
      '         "egress": 186, "logs": 9.5}',
      '',
      'def zscore(h, x):',
      '    return (x - mean(h)) / stdev(h)',
      '',
      'total = [sum(v) for v in',
      '         zip(*hist.values())]',
      't = sum(today.values())      # 1485.5',
      'print(zscore(total, t))      # 1.1 calm',
      '',
      'Z_MAX, MIN_USD = 3, 50       # both rules',
      'for svc, h in hist.items():',
      '    x = today[svc]',
      '    z = zscore(h, x)',
      '    extra = x - mean(h)      # $/day',
      '    if z > Z_MAX and extra > MIN_USD:',
      '        alert(svc, owner(svc), extra)'
    ].join('\n'),
    html: svg() +
      I(P + 'ahd', 20, 34, '<b class="fno-b-an">service</b><span class="fno-b-spark fno-b-sl">last 14 days · today</span>' +
        '<span class="fno-b-c">mean</span><span class="fno-b-c">sd</span><span class="fno-b-c">today</span>' +
        '<span class="fno-b-c">z</span><span class="fno-b-c">extra/day</span><span class="fno-b-v">verdict</span>',
        { w: 760, h: 24, cls: 'fno-b-arow fno-b-head hidden' }) +
      I(P + 'atl', 20, 8, 'Brightcart · daily spend by service (example data)', { cls: 'label hidden' }) +
      AN_SVC.map(anRow).join('') +
      I(P + 'rule', 20, 296, '<div class="hd">alert rule</div>' +
        '<div class="fno-b-eq">z = (today − mean) / sd  &gt; ' + AN_ZMAX + '</div>' +
        '<div class="fno-b-eq"><b>and</b> extra &gt; $' + AN_USD + ' a day</div>', { w: 300, cls: 'card amber hidden' }) +
      I(P + 'own', 340, 296, '<div class="hd">⚑ alert → owner</div>' +
        kv('service', 'ow0', 'egress') + kv('owner (tags)', 'ow1', 'team data') +
        kv('extra spend', 'ow2', '+$' + Math.round(AN[3].extra) + '/day'), { w: 200, cls: 'card red hidden' }) +
      I(P + 'late', 560, 296, '<div class="hd">cost of a late catch</div>' +
        '<div class="fno-b-lr"><i>alert today</i><span class="fno-b-lb"><u' + hid('lb0') + '></u></span><b>' + money(Math.round(AN[3].extra)) + '</b></div>' +
        '<div class="fno-b-lr"><i>month-end bill</i><span class="fno-b-lb"><u' + hid('lb1') + '></u></span><b>' + money(AN_LOSS) + '</b></div>',
        { w: 220, cls: 'card purple hidden' }) +
      moral('am', 398, 'Per service, a z-score and a dollar floor, sent to an owner'),
    steps: [
      { line: [1, 2, 3, 4, 5, 6], say: 'Fourteen days of spend for each service, plus the <b>total</b>. (The Anomaly Detection track covers rolling bands in general; here we build the cost alert.)', run: function (a) {
        a.show(q(['atl', 'ahd'].concat(anRows)));
      }, wait: 2600 },
      { line: [7, 8], say: 'Today’s numbers arrive (amber bars). Egress jumped from about $40 to <b>$186</b>. Would anyone notice?', run: function (a) {
        range(5).forEach(function (i) { anToday(a, i); });
      }, wait: 2800 },
      { line: [10, 11, 13, 14, 15, 16], say: 'Check the total first: z = (' + money(AN_T.total, 1) + ' − ' + money(AN[0].m, 0) + ') / ' + AN[0].sd.toFixed(0) +
        ' = <b>' + AN[0].z.toFixed(1) + '</b>. Calm — compute was ' + money(-AN[1].extra, 0) + ' quieter today and hid the jump.', run: function (a) {
        anZ(a, 0); anVerdict(a, 0, 'calm', 'green');
      }, wait: 3200 },
      { line: [18, 19, 20, 21], say: 'Now each service against its <b>own</b> history. Egress: z = <b>' + AN[3].z.toFixed(1) + '</b>. Logs: z = <b>' + AN[4].z.toFixed(1) + '</b>.', run: function (a) {
        range(4).forEach(function (k) { anZ(a, k + 1); });
        anVerdict(a, 1, 'normal', 'green'); anVerdict(a, 2, 'normal', 'green');
        anVerdict(a, 3, 'z &gt; 3', 'red'); anVerdict(a, 4, 'z &gt; 3', 'red');
      }, wait: 3000 },
      { line: [18, 22, 23], say: 'Logs is a tiny service: its sd is $' + AN[4].sd.toFixed(2) + ', so a <b>+$' + Math.round(AN[4].extra) + '</b> wobble looks huge. A <b>$' + AN_USD + '/day floor</b> keeps it quiet.', run: function (a) {
        a.show(q('rule'));
        anVerdict(a, 4, 'too small', 'gray');
        a.add(q('ar4'), 'dim');
      }, wait: 3200 },
      { line: [23, 24], say: 'Egress passes both rules: <b>+$' + Math.round(AN[3].extra) + '/day</b>. The alert goes to the <b>owner</b> from the tags — team data — not to a shared inbox.', run: function (a) {
        anVerdict(a, 3, '⚑ alert', 'red');
        a.add(q('ar3'), 'glow');
        a.later(400, function () { a.show(q('own')); });
      }, wait: 3200 },
      { line: [22], say: 'Why hurry? Caught today the jump costs <b>' + money(Math.round(AN[3].extra)) + '</b>. Found on the bill ' + AN_LATE + ' days later: <b>' + money(AN_LOSS) + '</b>.', run: function (a) {
        a.show(q('late'));
        a.later(300, function () {
          a.css(P + 'lb0', 'width', pc(1 / AN_LATE, 0));
          a.css(P + 'lb1', 'width', '100%');
        });
      }, wait: 3200 },
      { line: [18], say: 'Tune the rules: if people get too many false alarms they mute the channel. Track how many alerts were <b>real</b>, and let teams mark planned changes.', run: function (a) {
        a.rm(q('ar3'), 'glow');
      }, wait: 3000 },
      { line: [21, 22, 23, 24], say: 'Watch every service, ignore pennies, wake the right owner.', run: function (a) {
        a.show(q('am'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. The cost of AI workloads ======================= */
  var AI = { inPM: 3.00, outPM: 15.00, gpuHr: 4.00, ops: 4000, req: 40000, tin: 1500, tout: 300, cap: 2000, gpus: 2, days: 30 };
  var aiPer = function (tout) { return (AI.tin * AI.inPM + tout * AI.outPM) / 1e6; };
  var aiApi = function (n, tout) { return n * AI.days * aiPer(tout === undefined ? AI.tout : tout); };
  var AI_GPU = AI.gpus * AI.gpuHr * 24 * AI.days;
  var AI_SELF = AI_GPU + AI.ops;
  var AI_UTIL = AI.req / (AI.gpus * AI.cap * 24);
  var AI_EVEN = AI_SELF / aiApi(1);
  var AI_SHORT = 200, AI_EVEN2 = AI_SELF / aiApi(1, AI_SHORT);
  var AI_HALF = AI.req / 2;
  must(aiPer(AI.tout).toFixed(4) === '0.0090' && Math.round(aiApi(AI.req)) === 10800 && AI_GPU === 5760 && AI_SELF === 9760 &&
    AI_UTIL.toFixed(2) === '0.42' && Math.round(AI_EVEN) === 36148 && Math.round(aiApi(AI.req, AI_SHORT)) === 9000 &&
    Math.round(AI_EVEN2) === 43378 && Math.round(aiApi(AI_HALF)) === 5400, 'ai cost data');
  var AI_CAPDAY = AI.gpus * AI.cap * 24;
  /* chart: x 0..80k req/day over 456..762, y $0..$22k over 262..52 */
  var aiX = function (n) { return Math.round(456 + n / 80000 * 306); };
  var aiY = function (v) { return Math.round(262 - v / 22000 * 210); };
  var aiMark = function (a, n) {
    a.show(q('mk mkl'));
    a.move(P + 'mk', aiX(n) - 1, 52); a.move(P + 'mkl', aiX(n) - 60, 268);
    a.text(P + 'mkl', fmt(n) + ' req/day');
  };

  S.push({
    level: 'adv', id: 'ai-workload-cost', title: 'The Cost of AI Workloads', pillar: 'AI cost', file: 'ai_cost.py',
    tag: 'Price an AI feature as a <b>unit cost</b>: a per-token API (variable) or GPUs rented by the hour (fixed). Then find the <b>break-even</b> volume.',
    code: [
      '# example prices, not real ones',
      'IN_PM, OUT_PM = 3.00, 15.00  # $ per 1M tok',
      'GPU_HR = 4.00                # $/GPU-hour',
      'OPS = 4_000                  # people $/mo',
      '',
      'req_day = 40_000',
      'tok_in, tok_out = 1_500, 300',
      'def per_request():',
      '    return (tok_in * IN_PM',
      '            + tok_out * OUT_PM) / 1e6',
      '',
      'def api_month(n):            # variable',
      '    return n * 30 * per_request()',
      '',
      'def gpu_month(gpus):         # fixed',
      '    return gpus * GPU_HR * 720 + OPS',
      '',
      'CAP, GPUS = 2_000, 2         # req/GPU-h',
      'util = req_day / (GPUS * CAP * 24)',
      'print(api_month(req_day))    # 10800.0',
      'print(gpu_month(GPUS))       # 9760.0',
      'even = gpu_month(GPUS) / api_month(1)',
      'print(round(even))           # 36148/day',
      'tok_out = 200                # tighter',
      'print(api_month(req_day))    # 9000.0'
    ].join('\n'),
    html: svg(
      wire(P + 'cx', 'M456,262 L766,262', { cls: 'fno-b-axis', marker: 'none' }) +
      wire(P + 'cy', 'M456,262 L456,46', { cls: 'fno-b-axis', marker: 'none' }) +
      wire(P + 'lapi', 'M' + aiX(0) + ',' + aiY(0) + ' L' + aiX(80000) + ',' + aiY(aiApi(80000)), { cls: 'fno-b-line blue', marker: 'none' }) +
      wire(P + 'lapi2', 'M' + aiX(0) + ',' + aiY(0) + ' L' + aiX(80000) + ',' + aiY(aiApi(80000, AI_SHORT)), { cls: 'fno-b-line blue fno-b-dash', marker: 'none' }) +
      wire(P + 'lgpu', 'M' + aiX(0) + ',' + aiY(AI_SELF) + ' L' + aiX(80000) + ',' + aiY(AI_SELF), { cls: 'fno-b-line purple', marker: 'none' })
    ) +
      I(P + 'rq', 20, 14, '<div class="hd">one support answer · example prices</div>' +
        kv('input ' + fmt(AI.tin) + ' tok × $' + AI.inPM.toFixed(2) + '/M', 'rq0', money(AI.tin * AI.inPM / 1e6, 4)) +
        kv('output ' + AI.tout + ' tok × $' + AI.outPM.toFixed(2) + '/M', 'rq1', money(AI.tout * AI.outPM / 1e6, 4)) +
        kv('cost per request', 'rq2', money(aiPer(AI.tout), 4)) +
        '<div class="fno-b-split"><i>tokens</i><span><u class="blue" style="width:' + pc(AI.tin / (AI.tin + AI.tout), 0) + '"></u>' +
        '<u class="amber" style="width:' + pc(AI.tout / (AI.tin + AI.tout), 0) + '"></u></span><b>' + pc(AI.tout / (AI.tin + AI.tout), 0) + ' output</b></div>' +
        '<div class="fno-b-split"><i>cost</i><span><u class="blue" style="width:50%"></u><u class="amber" style="width:50%"></u></span><b>50% output</b></div>',
        { w: 380, cls: 'card blue hidden' }) +
      I(P + 'api', 20, 186, '<div class="hd">API · pay per token</div>' +
        kv(fmt(AI.req) + ' req/day × 30 days', 'ap0', money(aiApi(AI.req))) +
        kv('cost per request', 'ap1', money(aiPer(AI.tout), 4)), { w: 380, cls: 'card blue hidden' }) +
      I(P + 'gpu', 20, 278, '<div class="hd">self-hosted · pay per GPU-hour</div>' +
        kv(AI.gpus + ' GPUs × $' + AI.gpuHr.toFixed(2) + ' × 720 h', 'gp0', money(AI_GPU)) +
        kv('+ people to run it', 'gp1', money(AI.ops)) +
        kv('= per month · per request', 'gp2', money(AI_SELF) + ' · ' + money(AI_SELF / (AI.req * AI.days), 4)), { w: 380, cls: 'card purple hidden' }) +
      I(P + 'ch', 420, 14, '<span class="region-l">$ per month vs requests per day</span>', { w: 360, h: 290, cls: 'region hidden' }) +
      I(P + 'cyl', 424, aiY(20000) - 8, '$20k', { cls: 'fno-b-tiny hidden' }) +
      I(P + 'cyl2', 424, aiY(10000) - 8, '$10k', { cls: 'fno-b-tiny hidden' }) +
      I(P + 'cx0', 450, 268, '0', { cls: 'fno-b-tiny hidden' }) +
      I(P + 'cx1', aiX(80000) - 20, 268, '80k', { cls: 'fno-b-tiny hidden' }) +
      I(P + 'lal', aiX(64000) - 30, aiY(aiApi(64000)) - 30, 'API', { cls: 'fno-b-tiny blue hidden' }) +
      I(P + 'lgl', aiX(62000), aiY(AI_SELF) + 6, 'self-hosted', { cls: 'fno-b-tiny purple hidden' }) +
      I(P + 'l2l', aiX(70000) - 34, aiY(aiApi(70000, AI_SHORT)) + 8, 'API · 200 tok', { cls: 'fno-b-tiny blue hidden' }) +
      I(P + 'mk', aiX(AI.req) - 1, 52, '', { w: 2, h: 210, cls: 'fno-b-vmark hidden' }) +
      I(P + 'mkl', aiX(AI.req) - 60, 268, fmt(AI.req) + ' req/day', { w: 120, cls: 'fno-b-tiny fno-b-center amber hidden' }) +
      I(P + 'ev', aiX(AI_EVEN) - 7, aiY(AI_SELF) - 7, '', { w: 14, h: 14, cls: 'fno-b-dot green hidden' }) +
      I(P + 'evl', aiX(AI_EVEN) - 150, aiY(AI_SELF) - 34, 'break-even ' + fmt(Math.round(AI_EVEN)) + '/day', { cls: 'fno-b-tiny green hidden' }) +
      I(P + 'ut', 420, 316, '–', { w: 360, cls: 'fno-b-note purple hidden' }) +
      moral('aim', 398, 'Know your unit cost and whether it is fixed or variable'),
    steps: [
      { line: [0, 1, 5, 6, 7, 8, 9], say: 'One support answer reads <b>' + fmt(AI.tin) + '</b> tokens and writes <b>' + AI.tout + '</b>. At these example prices it costs <b>' + money(aiPer(AI.tout), 4) +
        '</b>. Output is only ' + pc(AI.tout / (AI.tin + AI.tout), 0) + ' of the tokens but half the cost.', run: function (a) {
        a.show(q('rq'));
      }, wait: 3200 },
      { line: [11, 12, 19], say: 'With an API you pay per token: ' + fmt(AI.req) + ' answers a day × 30 = <b>' + money(aiApi(AI.req)) + '</b> a month. Cost grows in a straight line with traffic.', run: function (a) {
        a.show(q('api ch cyl cyl2 cx0 cx1 lal'));
        a.draw(q('cx cy'));
        a.later(300, function () { a.draw(q('lapi')); });
      }, wait: 3000 },
      { line: [2, 3, 14, 15, 20], say: 'Self-hosting rents <b>' + AI.gpus + ' GPUs</b> all month (' + money(AI_GPU) + ') plus people to run them (' + money(AI.ops) + '): <b>' + money(AI_SELF) +
        '</b> — the same at any traffic.', run: function (a) {
        a.show(q('gpu lgl'));
        a.draw(q('lgpu'));
      }, wait: 3200 },
      { line: [17, 18], say: 'Two GPUs could serve ' + fmt(AI_CAPDAY) + ' answers a day; we send ' + fmt(AI.req) + '. They are <b>' + pc(AI_UTIL, 0) + ' busy</b> — the idle hours are paid too.', run: function (a) {
        a.show(q('ut'));
        a.set(P + 'ut', 'GPU utilisation <b>' + pc(AI_UTIL, 0) + '</b>: ' + fmt(AI.req) + ' of ' + fmt(AI_CAPDAY) + ' possible answers a day. Idle GPU time still costs money.');
      }, wait: 3200 },
      { line: [21, 22], say: 'The lines cross at <b>' + fmt(Math.round(AI_EVEN)) + ' answers a day</b>. At ' + fmt(AI.req) + ' self-hosting saves only <b>' + money(aiApi(AI.req) - AI_SELF) + '</b> a month — a thin margin.', run: function (a) {
        a.show(q('ev evl'));
        aiMark(a, AI.req);
      }, wait: 3200 },
      { line: [11, 12, 14, 15], say: 'If traffic halves to ' + fmt(AI_HALF) + ', the API costs <b>' + money(aiApi(AI_HALF)) + '</b> but the GPUs still cost <b>' + money(AI_SELF) + '</b>. Fixed costs do not shrink.', run: function (a) {
        aiMark(a, AI_HALF);
        tone(a, q('mkl'), 'red');
      }, wait: 3200 },
      { line: [23, 24], say: 'Token levers move the break-even too: 200-token answers cost <b>' + money(aiApi(AI.req, AI_SHORT)) + '</b> on the API, and the break-even rises to <b>' + fmt(Math.round(AI_EVEN2)) + '/day</b>.', run: function (a) {
        aiMark(a, AI.req); tone(a, q('mkl'), 'amber');
        a.draw(q('lapi2')); a.show(q('l2l'));
        a.set(P + 'ap0', money(aiApi(AI.req, AI_SHORT)));
        a.set(P + 'ap1', money(aiPer(AI_SHORT), 4));
      }, wait: 3400 },
      { line: [7, 8, 9], say: 'Report a <b>unit cost</b> — dollars per answer — next to quality, and re-run the break-even when prices or traffic change. (Token tricks: LLM track; hardware choice: MLOps track.)', run: function (a) {
        a.add(q('rq'), 'glow');
        a.set(P + 'ut', 'unit cost per answer: API <b>' + money(aiPer(AI_SHORT), 4) + '</b> · self-hosted <b>' + money(AI_SELF / (AI.req * AI.days), 4) + '</b> at ' + pc(AI_UTIL, 0) + ' utilisation');
      }, wait: 3200 },
      { line: [21, 22], say: 'Variable or fixed — know which, and where the lines cross.', run: function (a) {
        a.rm(q('rq'), 'glow');
        a.show(q('aim'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'spend-forecast': {
      facts: [
        ['Run-rate', 'Spent so far + daily rate × days left. The whole question is which daily rate to use'],
        ['Moving average', 'The mean of the last <i>n</i> days (often 7, so every weekday is counted once). Reacts to recent change'],
        ['Linear trend', 'A least-squares line through the daily costs; it carries growth forward. Python 3.10+: <code>statistics.linear_regression</code>'],
        ['Budget alerts', 'Alert on <b>forecast</b> passing 100% as well as on actual spend passing 50%, 80% and 100%']
      ],
      pitfalls: [
        'Using the month’s average when spend is growing — the naive forecast is always late on a trend.',
        'Forgetting one-off charges: a yearly support fee or a commitment payment on day 1 is not a daily rate.',
        'Forecasting the total only. A forecast per team or service shows where the overrun will come from.'
      ],
      uses: [
        'Monthly budget checks for each team or account, re-run every week.',
        'Planning next quarter’s budget from the trend plus known launches.',
        'Spotting a growth trend early enough to buy commitments or rightsize before the bill lands.'
      ],
      interview: [
        { q: 'Why can a forecast alert be more useful than a budget alert on actual spend?', a: 'An alert on actual spend fires after the money is spent. A forecast alert fires when the run-rate says the budget will be passed, which may be days or weeks earlier, so the team can still change something.' },
        { q: 'Three forecasting methods give $29.6k, $30.2k and $31.0k. What do you report?', a: 'The range, with the method you trust most and why. Back-test each method on past months and prefer the one with the smallest error, and explain the main driver of the growth.' },
        { q: 'Why use a 7-day window for a moving average of daily cloud spend?', a: 'Many workloads follow a weekly cycle. A 7-day window contains each weekday once, so the average is not pulled up or down by weekends.' }
      ]
    },

    'cost-anomalies': {
      facts: [
        ['z-score', '<code>z = (today − mean) / sd</code> of recent days; |z| &gt; 3 is rare if the history is stable'],
        ['Dollar floor', 'Also require an absolute impact (e.g. &gt; $50/day) so tiny services with tiny sd do not alert'],
        ['Per service', 'Check each service, account or team. A spike can hide in the total if another line fell'],
        ['Cost of delay', 'Extra $/day × days until found. Daily checks turn a month of waste into one day of it']
      ],
      pitfalls: [
        'Alerting on the total only — a $145 jump vanishes into a $1,500 day with normal noise.',
        'A z-score alone on very stable services: any small change looks like a big anomaly.',
        'Sending alerts to a shared channel nobody owns. Route each alert to the owner from the tags.'
      ],
      uses: [
        'Daily checks on billing exports, per service and per team.',
        'Catching runaway jobs, data copied across regions, logging left on debug, or a forgotten test cluster.',
        'Feeding confirmed anomalies back as labels to tune the rules.'
      ],
      interview: [
        { q: 'Why add a dollar threshold to a z-score rule?', a: 'Services with very stable, small costs have a tiny standard deviation, so even a few cents gives a huge z. A minimum extra spend keeps alerts to changes that matter for the bill.' },
        { q: 'How could a big anomaly be invisible in the total?', a: 'The total has the noise of every service added together, and another service may be lower than usual on the same day. The anomaly is clear only when each service is compared with its own history.' },
        { q: 'How do you stop alert fatigue?', a: 'Combine statistical and dollar rules, compare with the same weekday when there is a weekly cycle, let owners mark planned changes, and measure what share of alerts were real problems.' }
      ]
    },

    'ai-workload-cost': {
      facts: [
        ['Per-token cost', '<code>(in_tokens × in_price + out_tokens × out_price) / 1M</code>; output tokens are usually priced higher'],
        ['GPU cost', 'GPUs × $/hour × hours in the month — paid whether busy or idle, plus the people to run them'],
        ['Utilisation', 'Work done ÷ work possible. Low utilisation raises the real cost per request on fixed capacity'],
        ['Break-even', 'Fixed monthly cost ÷ variable cost per unit = the volume where both options cost the same']
      ],
      pitfalls: [
        'Comparing GPU-hour prices only and forgetting people, monitoring, spare capacity for peaks and redundancy.',
        'Assuming the GPUs will be fully busy. Traffic follows the day; capacity is sized for the peak.',
        'Comparing cost without quality: a cheaper option that answers worse can cost more in support tickets.'
      ],
      uses: [
        'Deciding between an API and self-hosted models for a new AI feature.',
        'Reporting cost per answer or per document next to quality metrics each month.',
        'Budgeting GPU training runs: GPUs × hours × price, with a cap on retries.'
      ],
      interview: [
        { q: 'Why does an API often win at low volume even if its unit price is higher?', a: 'API cost is variable: you pay only for what you use. Self-hosting has a large fixed cost — GPUs and people — that must be paid even when traffic is low, so it only pays off above the break-even volume.' },
        { q: 'What changes the break-even point?', a: 'Anything that changes either side: token prices, prompt and answer length, caching, GPU price and count, utilisation, and the people cost of running the service.' },
        { q: 'How would you report the cost of an AI feature to leaders?', a: 'As a unit cost — dollars per answer or per user — with the trend, the split between fixed and variable cost, and the quality level it buys.' }
      ]
    }
  });
})();
