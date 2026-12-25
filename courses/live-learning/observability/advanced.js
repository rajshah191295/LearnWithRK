/* Observability track: Advanced lessons (level 'adv'): SLO burn-rate alerts, cardinality and cost, trace sampling.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls view(a, k), which paints the full end state of step k, so a jump lands on the same picture
 * as playback. Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with obv- (CSS: core.css + advanced.css).
 * People, companies and figures are fictional examples; prices are example prices, not a real price list. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var usd = function (v) { var p = v.toFixed(2).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return '$' + (p[1] === '00' && v >= 100 ? p[0] : p.join('.')); };
  var moral = function (id, text) { return I(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'obv-note hidden' }); };
  var note = function (a, id, t, html) { tone(a, id, t); a.text(id + 't', html); };
  var painter = function (all) {
    return function (a, on) {
      var show = [], hide = [];
      all.forEach(function (id) { (on.indexOf(id) >= 0 ? show : hide).push(id); });
      if (hide.length) a.hide(hide);
      if (show.length) a.show(show);
    };
  };
  var build = function (SAY, view) {
    return SAY.map(function (s, k) {
      return { line: s[0], say: s[1], wait: s[2] || 3600, run: function (a) { view(a, k); } };
    });
  };
  var cell = function (w, html, cls, id) { return '<span class="obv-c' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + html + '</span>'; };
  var S = [];

  /* ======================= 9. SLO burn-rate alerts ======================= */
  var B_SLO = 0.999, B_BUDGET = 1 - B_SLO;
  var B_MIN = Math.round(30 * 24 * 60 * B_BUDGET * 10) / 10;
  var bBurn = function (er) { return er / B_BUDGET; };
  var bHours = function (er) { return 30 * 24 / bBurn(er); };
  /* burn, long window, short window, action, share of budget used when the rule fires */
  var B_RULES = [[14.4, '1h', '5m', 'page', 0.02, 1], [6, '6h', '30m', 'page', 0.05, 6], [1, '3d', '6h', 'ticket', 0.10, 72]];
  var bAct = function (er) { var b = bBurn(er); for (var i = 0; i < B_RULES.length; i++) if (b >= B_RULES[i][0]) return B_RULES[i][3]; return 'none'; };
  var B_CASES = [[0.018, 'red'], [0.002, 'amber']];
  if (B_MIN !== 43.2 || Math.round(bBurn(0.018) * 10) / 10 !== 18 || Math.round(bHours(0.018)) !== 40 || Math.round(bHours(0.002)) !== 360 ||
    bAct(0.018) !== 'page' || bAct(0.002) !== 'ticket' ||
    B_RULES.some(function (r) { return Math.abs(r[0] * r[5] / 720 - r[4]) > 1e-9; })) throw new Error('obv-burn-rate: data');
  var B_X0 = 380, B_X1 = 760, B_Y0 = 76, B_Y1 = 226;
  var bEnd = function (b) { return Math.round(B_X0 + (B_X1 - B_X0) * Math.min(30 / b, 30) / 30); };
  var B_LINES = [[1, 'gray'], [2, 'amber'], [18, 'red']];
  var bL = ids('obv-b-l', 3), bG = ids('obv-b-g', 3), bR = ids('obv-b-r', 3), bE = ids('obv-b-e', 2);
  var bPaint = painter(['obv-b-slo', 'obv-b-bud', 'obv-b-ch', 'obv-b-ax', 'obv-b-ay', 'obv-b-x0', 'obv-b-x1', 'obv-b-x2'].concat(bL, bG, ['obv-b-th'], bR, bE, ['obv-b-n', 'obv-b-moral']));
  var bView = function (a, k) {
    var on = ['obv-b-slo'];
    if (k >= 1) on.push('obv-b-bud');
    if (k >= 2) on.push('obv-b-ch', 'obv-b-ax', 'obv-b-ay', 'obv-b-x0', 'obv-b-x1', 'obv-b-x2');
    B_LINES.forEach(function (l, i) { if (k >= i + 2) on.push('obv-b-l' + i, 'obv-b-g' + i); });
    if (k >= 5) on = on.concat(['obv-b-th'], bR);
    if (k >= 6) on = on.concat(bE);
    if (k >= 1 && k <= 4) on.push('obv-b-n');
    if (k >= 8) on.push('obv-b-moral');
    bPaint(a, on);
    a.draw(['obv-b-ax', 'obv-b-ay'].concat(bL));
    a.css('obv-b-budb', 'width', '100%');
    B_RULES.forEach(function (r, i) { tone(a, 'obv-b-r' + i, k === 6 && i === 0 ? 'red' : k === 6 && i === 2 ? 'amber' : ''); });
    a.rm(ids('obv-b-r', 3).map(function (id) { return id + 's'; }), 'obv-hl');
    if (k >= 7) a.add(ids('obv-b-r', 3).map(function (id) { return id + 's'; }), 'obv-hl');
    if (k === 1) note(a, 'obv-b-n', 'blue', 'Error budget = 1 − 0.999 = <b>0.1%</b>: 1 in 1,000 requests may fail. As time, that is <b>' + B_MIN + ' minutes</b> of full outage in 30 days.');
    if (k === 2) note(a, 'obv-b-n', 'gray', '<b>Burn rate</b> = error rate ÷ budget. At burn rate <b>1</b> the budget lasts exactly the 30 days.');
    if (k === 3) note(a, 'obv-b-n', 'amber', 'Errors at <b>0.2%</b> → burn rate <b>2</b>: the budget is gone in 15 days (' + Math.round(bHours(0.002)) + ' h). A problem, but not one to wake someone at 3 a.m.');
    if (k === 4) note(a, 'obv-b-n', 'red', 'Errors at <b>1.8%</b> → burn rate <b>18</b>: the budget is gone in <b>' + Math.round(bHours(0.018)) + ' hours</b>. Someone must act now.');
  };
  S.push({
    level: 'adv', id: 'obv-burn-rate', title: 'SLOs and Burn-Rate Alerts', pillar: 'Alerting', file: 'burn_rate.py',
    tag: 'Alert on how fast you spend the <b>error budget</b>, not on every blip. <b>Burn-rate</b> alerts page for real danger and stay quiet otherwise.',
    code: [
      'SLO = 0.999                      # checkout, 30-day window',
      'budget = 1 - SLO                 # 1 in 1,000 requests may fail',
      'print(round(30 * 24 * 60 * budget, 1))  # 43.2 minutes',
      'def burn(error_rate):            # 1.0 = budget lasts 30 days',
      '    return error_rate / budget',
      'def hours_left(error_rate):',
      '    return 30 * 24 / burn(error_rate)',
      'RULES = [  # burn rate, long window, action, budget used',
      '  (14.4, "1h", "page", 0.02),',
      '  (6, "6h", "page", 0.05),',
      '  (1, "3d", "ticket", 0.10)]',
      'for rate in (0.018, 0.002):',
      '    b = burn(rate)',
      '    act = next((r[2] for r in RULES if b >= r[0]), "none")',
      '    print(rate, round(b, 1), round(hours_left(rate)), act)',
      '# 0.018 18.0 40 page  |  0.002 2.0 360 ticket'
    ].join('\n'),
    html: svg(
      wire('obv-b-ay', 'M ' + B_X0 + ' ' + (B_Y0 - 6) + ' L ' + B_X0 + ' ' + B_Y1, { cls: 'obv-axisl', marker: 'none' }) +
      wire('obv-b-ax', 'M ' + B_X0 + ' ' + B_Y1 + ' L ' + (B_X1 + 6) + ' ' + B_Y1, { cls: 'obv-axisl', marker: 'none' }) +
      B_LINES.map(function (l, i) { return wire('obv-b-l' + i, 'M ' + B_X0 + ' ' + B_Y0 + ' L ' + bEnd(l[0]) + ' ' + B_Y1, { cls: 'obv-ln ' + l[1], marker: 'none' }); }).join('')) +
      I('obv-b-slo', 20, 50, '<div class="hd">SLO · checkout</div><div class="obv-s"><b>99.9%</b> of requests succeed, measured over a rolling 30 days.</div>', { w: 310, cls: 'card blue obv-tile hidden' }) +
      I('obv-b-bud', 20, 132, '<div class="hd">error budget · 0.1%</div><div class="obv-track"><i id="obv-b-budb"></i></div><div class="obv-s">' + B_MIN + ' min of full outage, or 1 failed request in 1,000</div>', { w: 310, cls: 'card green obv-tile hidden' }) +
      I('obv-b-ch', 360, 46, '<span class="region-l">budget left · 30 days</span>', { w: 420, h: 196, cls: 'region hidden' }) +
      I('obv-b-x0', B_X0 - 14, B_Y1 + 4, 'day 0', { cls: 'obv-cap hidden' }) +
      I('obv-b-x1', (B_X0 + B_X1) / 2 - 18, B_Y1 + 4, 'day 15', { cls: 'obv-cap hidden' }) +
      I('obv-b-x2', B_X1 - 30, B_Y1 + 4, 'day 30', { cls: 'obv-cap hidden' }) +
      B_LINES.map(function (l, i) { return I('obv-b-g' + i, 540 + i * 80, 52, 'burn ' + l[0], { cls: 'obv-lv ' + l[1] + ' hidden' }); }).join('') +
      I('obv-b-th', 20, 252, cell(70, 'burn ≥') + cell(66, 'long') + cell(66, 'short') + cell(70, 'action') + cell(96, 'budget used', 'r'), { w: 470, h: 22, cls: 'obv-row obv-head hidden' }) +
      B_RULES.map(function (r, i) {
        return I('obv-b-r' + i, 20, 276 + i * 30, cell(70, String(r[0])) + cell(66, r[1]) + cell(66, r[2], '', 'obv-b-r' + i + 's') + cell(70, r[3]) + cell(96, Math.round(r[4] * 100) + '%', 'r'), { w: 470, h: 26, cls: 'obv-row hidden' });
      }).join('') +
      B_CASES.map(function (c, i) {
        var er = c[0];
        return I('obv-b-e' + i, 510, 252 + i * 68, '<div class="obv-f"><i>errors ' + (er * 100).toFixed(1) + '%</i><b>burn ' + Math.round(bBurn(er)) + '</b></div><div class="obv-f"><i>' + comma(bHours(er)) + ' h of budget left</i><b>' + bAct(er) + '</b></div>', { w: 270, cls: 'card obv-tight ' + c[1] + ' hidden' });
      }).join('') +
      noteBox('obv-b-n', 20, 252, 330) +
      moral('obv-b-moral', 'Page on fast burn, ticket on slow burn, ignore the blips'),
    steps: build([
      [[0], 'Start with an <b>SLO</b>: a target for what users care about. Here, 99.9% of checkout requests succeed over 30 days.'],
      [[1, 2], 'The remaining 0.1% is the <b>error budget</b>: failures you can afford. Spend it on releases and experiments, not on surprises.'],
      [[3, 4], 'The question for alerting is how <b>fast</b> you are spending it. That speed is the <b>burn rate</b>.'],
      [[5, 6], 'A small rise in errors burns the budget slowly. Worth a ticket, not a phone call at night.'],
      [[5, 6], 'A big rise burns it in hours. This is what should wake someone up.'],
      [[7, 8, 9, 10], 'So use a few rules. Each one says: if the burn rate stays above X for a window, act. These are common starting values.', 4200],
      [[11, 12, 13, 14, 15], 'Check our two cases: 1.8% errors pages the on-call; 0.2% opens a ticket for working hours.'],
      [[7, 8], 'Each rule also checks a <b>short window</b>, about 1/12 of the long one. The alert then stops soon after the fix instead of firing for another hour.', 4400],
      [[0, 11], 'Alerts tied to the budget are rare, urgent and always about users.']
    ], bView)
  });

  /* ======================= 10. Cardinality and cost ======================= */
  var K_LAB = [['route', 12, 'blue'], ['status', 5, 'blue'], ['region', 3, 'blue'], ['pod', 40, 'amber'], ['user_id', 50000, 'red']];
  var K_PRICE = 3.00;   /* example $ per 1,000 active series per month */
  var kSeries = function (n) { var p = 1; for (var i = 0; i < n; i++) p *= K_LAB[i][1]; return p; };
  var kCost = function (s) { return s * K_PRICE / 1000; };
  if (kSeries(3) !== 180 || kSeries(4) !== 7200 || kSeries(5) !== 360000000 || kCost(180) !== 0.54 || kCost(7200) !== 21.6 || kCost(360000000) !== 1080000) throw new Error('obv-cardinality: data');
  var K_N = [0, 1, 2, 3, 4, 5, 3, 3, 3];   /* labels used at each step */
  var kGr = ids('obv-k-g', 3), kL = ids('obv-k-c', 5);
  var kPaint = painter(['obv-k-name'].concat(kGr, ['obv-k-f', 'obv-k-cost', 'obv-k-fix', 'obv-k-n', 'obv-k-moral']));
  var kFormula = function (n) {
    if (!n) return 'series = <b>1</b>';
    return 'series = ' + range(n).map(function (i) { return comma(K_LAB[i][1]); }).join(' × ') + ' = <b>' + comma(kSeries(n)) + '</b>';
  };
  var kView = function (a, k) {
    var n = K_N[k];
    var on = ['obv-k-name', 'obv-k-f'];
    if (k >= 1) on.push('obv-k-g0');
    if (n >= 3) on.push('obv-k-g1', 'obv-k-g2');
    if (n >= 3) on.push('obv-k-cost');
    if (k >= 6 && k <= 7) on.push('obv-k-fix');
    if (k === 7) on.push('obv-k-n');
    if (k >= 8) on.push('obv-k-moral');
    kPaint(a, on);
    K_LAB.forEach(function (l, i) {
      if (i < n) a.show('obv-k-c' + i); else a.hide('obv-k-c' + i);
      a.rm('obv-k-c' + i, 'obv-strike');
    });
    a.rm(kGr, 'r1 all obv-stack');
    if (n >= 1) a.add('obv-k-g0', n === 1 ? 'r1' : 'all');
    if (n >= 3) a.add(['obv-k-g1', 'obv-k-g2'], 'all');
    if (n >= 4) a.add(kGr, 'obv-stack');
    tone(a, kGr, n >= 5 ? 'red' : n >= 4 ? 'amber' : 'green');
    a.text('obv-k-f', kFormula(n));
    tone(a, 'obv-k-f', n >= 5 ? 'red' : n >= 4 ? 'amber' : 'green');
    a.text('obv-k-costt', 'example cost: <b>' + usd(kCost(kSeries(Math.max(n, 3)))) + '</b> per month');
    tone(a, 'obv-k-cost', n >= 5 ? 'red' : n >= 4 ? 'amber' : 'green');
    if (k === 7) note(a, 'obv-k-n', 'amber', '<b>Churn</b>: labels such as pod name change on every deploy. Old series stop, new ones start, and for a while you pay for both. Ten deploys a day can multiply series even with few pods.');
  };
  S.push({
    level: 'adv', id: 'obv-cardinality', title: 'Labels, Cardinality and Cost', pillar: 'Scale', file: 'cardinality.py',
    tag: 'Every unique label combination is a separate time series. Labels <b>multiply</b>, so one careless label like <b>user_id</b> can explode cost.',
    code: [
      'from math import prod',
      'LABELS = {"route": 12, "status": 5, "region": 3}  # distinct values',
      'PRICE = 3.00  # example $ per 1,000 series per month',
      'def series(labels):',
      '    return prod(labels.values())',
      'def cost(labels):',
      '    return series(labels) * PRICE / 1000',
      'print(series(LABELS), cost(LABELS))  # 180 0.54',
      'LABELS["pod"] = 40',
      'print(series(LABELS), cost(LABELS))  # 7200 21.6',
      'LABELS["user_id"] = 50_000',
      'print(series(LABELS), cost(LABELS))  # 360000000 1080000.0',
      'for bad in ("user_id", "pod"):',
      '    del LABELS[bad]  # keep these ids in traces and logs',
      'print(series(LABELS))  # 180'
    ].join('\n'),
    html:
      I('obv-k-name', 20, 50, '<span class="obv-lbls">http_requests_total{' + K_LAB.map(function (l, i) {
        return '<span id="obv-k-c' + i + '" class="chip ' + l[2] + ' hidden">' + l[0] + ' <small>×' + comma(l[1]) + '</small></span>';
      }).join('') + '}</span>', { w: 760, cls: 'card obv-tight hidden' }) +
      kGr.map(function (id, g) {
        return I(id, 20 + g * 230, 112, range(60).map(function () { return '<i></i>'; }).join(''), { cls: 'obv-grid green hidden' });
      }).join('') +
      I('obv-k-f', 20, 218, '', { cls: 'obv-big green hidden' }) +
      I('obv-k-cost', 20, 256, '<span id="obv-k-costt"></span>', { w: 420, cls: 'obv-note green hidden' }) +
      I('obv-k-fix', 470, 252, '<div class="hd">removed from metrics</div><div class="obv-s"><b>user_id</b> and <b>pod</b> now live as attributes on traces and logs, where each record is stored once.</div>', { w: 310, cls: 'card green obv-tile hidden' }) +
      noteBox('obv-k-n', 20, 312, 440) +
      moral('obv-k-moral', 'Bounded labels on metrics; unbounded ids on traces and logs'),
    steps: build([
      [[0, 3, 4], 'A metric with no labels is one <b>time series</b>: one line on a chart, one row of numbers.'],
      [[1], 'Add a <b>route</b> label with 12 values: 12 series, one per route.'],
      [[1], 'Add <b>status</b> with 5 values: 12 × 5 = 60 series. Labels multiply; they do not add.'],
      [[1, 2, 5, 6, 7], 'Add <b>region</b>: 180 series. At an example price of $3 per 1,000 series a month, that is 54 cents. Fine.', 4000],
      [[8, 9], 'Add <b>pod</b> with 40 pods: 7,200 series and $21.60. Getting heavy, and pods change on every deploy.'],
      [[10, 11], 'Add <b>user_id</b> with 50,000 users: 360 million series, over a million dollars a month — if the system does not fall over first.', 4400],
      [[12, 13, 14], 'The fix: drop the unbounded labels from the metric. Keep user ids on traces and logs, where each event is stored once.', 4000],
      [[8], 'Watch <b>churn</b> as well: short-lived label values keep creating new series.', 4200],
      [[1, 14], 'Before adding a label, multiply. If the answer scares you, put it in a trace.']
    ], kView)
  });

  /* ======================= 11. Trace sampling ======================= */
  var D_TOTAL = 10000, D_ERR = 100, D_SLOW = 200, D_HEAD = 0.10, D_REST_P = 0.05;
  var D_REST = D_TOTAL - D_ERR - D_SLOW;
  var D_TAIL = D_ERR + D_SLOW + D_REST * D_REST_P;
  var D_DOT = 50;
  var D_E = [37, 141], D_S = [14, 66, 120, 173];
  var D_HKEEP = range(20).map(function (i) { return (i * 53 + 17) % 200; });   /* 20 of 200 dots = 10%, spread out */
  var dKind = function (i) { return D_E.indexOf(i) >= 0 ? 'e' : D_S.indexOf(i) >= 0 ? 's' : ''; };
  var D_REST_IDX = range(200).filter(function (i) { return !dKind(i); });
  var D_TKEEP = [3, 28, 45, 79, 96, 104, 131, 158, 167, 190];   /* 5% of the normal dots */
  if (D_REST !== 9700 || Math.round(D_TAIL) !== 785 || (100 * D_TAIL / D_TOTAL).toFixed(2) !== '7.85' || D_E.length * D_DOT !== D_ERR || D_S.length * D_DOT !== D_SLOW ||
    D_E.concat(D_S).some(function (i) { return D_HKEEP.indexOf(i) >= 0 || D_TKEEP.indexOf(i) >= 0; }) || D_TKEEP.length !== Math.round(D_REST_IDX.length * D_REST_P) ||
    D_HKEEP.length !== 200 * D_HEAD) throw new Error('obv-sampling: data');
  var dPaint = painter(['obv-d-lab', 'obv-d-grid', 'obv-d-leg', 'obv-d-col', 'obv-d-pl0', 'obv-d-pl1', 'obv-d-pl2', 'obv-d-th', 'obv-d-t0', 'obv-d-t1', 'obv-d-n', 'obv-d-moral']);
  var dView = function (a, k) {
    var on = ['obv-d-lab', 'obv-d-grid'];
    if (k >= 1) on.push('obv-d-leg');
    if (k >= 4) on.push('obv-d-col');
    if (k >= 5) on.push('obv-d-pl0', 'obv-d-pl1', 'obv-d-pl2');
    if (k >= 6) on.push('obv-d-th', 'obv-d-t0', 'obv-d-t1');
    if (k >= 2 && k <= 7 && k !== 6) on.push('obv-d-n');
    if (k >= 8) on.push('obv-d-moral');
    dPaint(a, on);
    a.rm('obv-d-grid', 'mark head tail');
    if (k >= 1) a.add('obv-d-grid', 'mark');
    if (k === 2 || k === 3) a.add('obv-d-grid', 'head');
    if (k >= 5) a.add('obv-d-grid', 'tail');
    a.text('obv-d-lab', k === 2 || k === 3 ? '<b>head</b> sampling · keep 10%, chosen at the first span' : k >= 5 ? '<b>tail</b> sampling · decided after the trace ends' : comma(D_TOTAL) + ' traces in one minute · 1 dot = ' + D_DOT + ' traces');
    if (k === 2) note(a, 'obv-d-n', 'amber', 'Head sampling decides at the first span, before anyone knows how the request ends. It keeps <b>' + comma(D_TOTAL * D_HEAD) + '</b> traces, but only about <b>' + Math.round(D_ERR * D_HEAD) + ' errors</b> and <b>' + Math.round(D_SLOW * D_HEAD) + ' slow</b> ones.');
    if (k === 3) note(a, 'obv-d-n', 'blue', 'Head sampling is cheap and simple. The decision travels in the <b>sampled</b> flag of traceparent, so every service keeps or drops the same trace.');
    if (k === 4) note(a, 'obv-d-n', 'purple', 'Tail sampling buffers all spans in the Collector and waits until the trace is complete (here <b>decision_wait: 10s</b>), then decides.');
    if (k === 5) note(a, 'obv-d-n', 'green', 'Policies: keep <b>every</b> error, <b>every</b> trace slower than 2 s, and 5% of the rest.');
    if (k === 7) note(a, 'obv-d-n', 'red', 'The price: the Collector holds every span in memory while it waits, and all spans of one trace must reach the <b>same</b> Collector — route them by trace id.');
  };
  S.push({
    level: 'adv', id: 'obv-sampling', title: 'Sampling Traces', pillar: 'Scale', file: 'sampling.py',
    tag: 'Storing every trace is costly. <b>Head sampling</b> is cheap but blind; <b>tail sampling</b> decides after the trace ends and keeps the ones that matter.',
    code: [
      '# 10,000 traces in one minute · decide what to keep',
      'TOTAL, ERRORS, SLOW = 10_000, 100, 200',
      'rest = TOTAL - ERRORS - SLOW    # 9,700 normal traces',
      'head = 0.10                     # keep 10%, chosen at the start',
      'print(TOTAL * head, ERRORS * head, SLOW * head)  # 1000.0 10.0 20.0',
      'POLICIES = [("status_code", "ERROR", 1.0),   # every error',
      '            ("latency", "> 2000 ms", 1.0),   # every slow trace',
      '            ("probabilistic", "rest", 0.05)]  # 5% of the others',
      'kept = ERRORS * 1.0 + SLOW * 1.0 + rest * 0.05',
      'print(round(kept), round(100 * kept / TOTAL, 2))  # 785 7.85'
    ].join('\n'),
    html:
      I('obv-d-lab', 20, 50, '', { cls: 'obv-cap hidden' }) +
      I('obv-d-grid', 20, 76, range(200).map(function (i) {
        var c = dKind(i);
        if (D_HKEEP.indexOf(i) >= 0) c += ' h';
        if (c.indexOf('e') >= 0 || c.indexOf('s') >= 0 || D_TKEEP.indexOf(i) >= 0) c += ' t';
        return '<i class="' + c.trim() + '"></i>';
      }).join(''), { cls: 'obv-smp hidden' }) +
      I('obv-d-leg', 20, 244, '<span class="obv-lv red">error</span> <span class="obv-lv amber">slow &gt; 2 s</span> <span class="obv-lv gray">normal</span>', { cls: 'obv-cap hidden' }) +
      I('obv-d-col', 380, 50, '<div class="hd">Collector · tail_sampling</div><div class="obv-s">decision_wait: 10s · buffers each trace until it ends</div>', { w: 400, h: 150, cls: 'card purple hidden' }) +
      [['status_code = ERROR', 'keep all'], ['latency > 2000 ms', 'keep all'], ['everything else', 'keep 5%']].map(function (p, i) {
        return I('obv-d-pl' + i, 394, 104 + i * 30, cell(220, p[0]) + cell(130, p[1], 'r'), { w: 372, h: 26, cls: 'obv-row green hidden' });
      }).join('') +
      I('obv-d-th', 380, 212, cell(80, '') + cell(90, 'kept', 'r') + cell(90, 'errors', 'r') + cell(90, 'slow', 'r'), { w: 400, h: 22, cls: 'obv-row obv-head hidden' }) +
      I('obv-d-t0', 380, 236, cell(80, '<b>head</b>') + cell(90, comma(D_TOTAL * D_HEAD), 'r') + cell(90, '~' + Math.round(D_ERR * D_HEAD), 'r') + cell(90, '~' + Math.round(D_SLOW * D_HEAD), 'r'), { w: 400, h: 26, cls: 'obv-row amber hidden' }) +
      I('obv-d-t1', 380, 266, cell(80, '<b>tail</b>') + cell(90, comma(D_TAIL), 'r') + cell(90, String(D_ERR), 'r') + cell(90, String(D_SLOW), 'r'), { w: 400, h: 26, cls: 'obv-row green hidden' }) +
      noteBox('obv-d-n', 20, 306, 760) +
      moral('obv-d-moral', 'Keep every interesting trace and a sample of the boring ones'),
    steps: build([
      [[0, 1], 'A busy service produces <b>10,000 traces a minute</b>. Most are fast and fine. Storing all of them costs a lot.'],
      [[1, 2], '<b>100</b> of them had errors and <b>200</b> were slow. Those are the traces you will want during an incident.'],
      [[3, 4], '<b>Head sampling</b> keeps a fixed share, decided when the request starts. It keeps plenty of boring traces and few interesting ones.', 4000],
      [[3], 'Its strengths: almost no overhead, and every service agrees on the decision.'],
      [[5], '<b>Tail sampling</b> waits until the whole trace has arrived, so it knows whether it failed or was slow.'],
      [[5, 6, 7], 'Rules decide what to keep: all errors, all slow traces, and a small share of normal ones for a baseline.'],
      [[8, 9], 'Result: fewer traces kept (' + comma(D_TAIL) + ' instead of 1,000), yet <b>every</b> error and slow trace is there.', 4000],
      [[5], 'Tail sampling needs memory and careful routing. Many teams use both: light head sampling, then tail sampling.', 4200],
      [[8, 9], 'Sample by what the trace shows, not by luck.']
    ], dView)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'obv-burn-rate': {
      facts: [['SLI', 'Service level indicator: the measured ratio, e.g. good requests ÷ all requests'],
        ['SLO', 'Service level objective: the target for an SLI over a window, e.g. 99.9% in 30 days'],
        ['Error budget', '1 − SLO: the failures you are allowed; 0.1% of 30 days ≈ 43.2 minutes'],
        ['Burn rate', 'Error rate ÷ error budget; 1 means the budget lasts exactly the window'],
        ['Multiwindow alert', 'Fire only when both a long and a short window exceed the burn rate']],
      pitfalls: ['Paging on single thresholds such as “error rate > 1% for 5 minutes”: noisy for short spikes, slow for slow leaks.',
        'Choosing an SLO of 100%: no budget, so every change becomes a risk and every blip a page.',
        'Measuring the SLI on servers only, missing failures that never reach them (DNS, CDN, client).'],
      uses: ['Paging the on-call only when users are really affected.',
        'Release decisions: if the budget is spent, slow down launches and fix reliability.'],
      interview: [{ q: 'Why alert on burn rate instead of error rate?', a: 'Burn rate ties the alert to the SLO and to time: a short blip uses a tiny share of the budget and is ignored, while a sustained or large rise that threatens the SLO pages quickly. Using a long and a short window together gives both precision and fast reset.' }]
    },
    'obv-cardinality': {
      facts: [['Cardinality', 'The number of unique label-value combinations, i.e. distinct time series'],
        ['Active series', 'Series that received data recently; most metric backends price or limit by them'],
        ['Unbounded label', 'A label whose values grow without limit: user id, request id, email, full URL'],
        ['Churn', 'Series that appear and disappear quickly, e.g. pod names after each deploy']],
      pitfalls: ['Putting user ids, request ids or raw URLs (with ids inside) into metric labels.',
        'Forgetting that histograms multiply series again by the number of buckets.',
        'Discovering the cardinality problem only when the bill or the backend breaks.'],
      uses: ['Setting per-team series limits and reviewing new labels in code review.',
        'Using the route template (/orders/{id}) instead of the raw path.'],
      interview: [{ q: 'A teammate wants to add customer_id as a metric label. What do you say?', a: 'Multiply first: tens of thousands of customers times the existing labels can create millions of series and a large bill. Put customer_id on traces and structured logs instead; if you need per-customer metrics, aggregate only the top customers or a tier label with a few values.' }]
    },
    'obv-sampling': {
      facts: [['Head sampling', 'Keep or drop a trace at its start; the decision is passed downstream'],
        ['Tail sampling', 'Decide after the trace is complete, based on errors, latency or attributes'],
        ['Sampled flag', 'The last field of traceparent (01 = sampled) carries the head decision'],
        ['decision_wait', 'How long the OTel tail_sampling processor buffers spans before deciding']],
      pitfalls: ['Head sampling at 1% and then wondering why no error traces exist for an incident.',
        'Running tail sampling on several Collectors without routing by trace id, so traces arrive in pieces.',
        'Forgetting that sampled data needs weighting when you count requests from traces.'],
      uses: ['Keeping 100% of failed checkouts while storing only a few percent of healthy ones.',
        'Dropping health-check and readiness-probe traces entirely.'],
      interview: [{ q: 'Compare head and tail sampling.', a: 'Head sampling decides at the start: cheap, simple, consistent, but blind to the outcome. Tail sampling decides after the trace ends, so it can keep all errors and slow traces, but it needs memory to buffer spans and routing so all spans of a trace reach the same Collector.' }]
    }
  });
})();
