/* Observability track: Intermediate lessons (level 'mid'): RED and USE, percentiles, the OpenTelemetry Collector,
 * jumping between signals. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls view(a, k), which paints the full end state of step k, so a jump lands on the same picture
 * as playback. Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with obv- (CSS: core.css + intermediate.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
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
  var cell = function (w, html, cls) { return '<span class="obv-c' + (cls ? ' ' + cls : '') + '" style="width:' + w + 'px">' + html + '</span>'; };
  var S = [];

  /* ======================= 5. RED and USE ======================= */
  var R_REQ = [7200, 7260, 7140, 7200, 7320, 7200];
  var R_ERR = [36, 29, 36, 43, 293, 432];
  var R_P95 = [210, 205, 215, 220, 880, 1350];
  var R_CPU = [55, 57, 54, 56, 97, 98];
  var R_WAIT = [0, 0, 0, 1, 12, 25];
  var R_DBE = [0, 0, 0, 0, 40, 95];
  var R_RATE = R_REQ.map(function (r) { return Math.round(r / 60); });
  var R_EPCT = R_REQ.map(function (r, m) { return (100 * R_ERR[m] / r).toFixed(1); });
  if (R_RATE.join() !== '120,121,119,120,122,120' || R_EPCT.join() !== '0.5,0.4,0.5,0.6,4.0,6.0') throw new Error('obv-red-use: data');
  /* row key, panel x, row y, label, unit, series, max, hot test, value text */
  var R_ROWS = [
    ['r', 20, 'R · Rate', R_RATE, 130, function () { return false; }, function (m) { return R_RATE[m] + ' req/s'; }],
    ['e', 20, 'E · Errors', R_EPCT.map(Number), 6, function (v) { return v >= 2; }, function (m) { return R_EPCT[m] + '%'; }],
    ['d', 20, 'D · Duration p95', R_P95, 1350, function (v) { return v > 500; }, function (m) { return comma(R_P95[m]) + ' ms'; }],
    ['u', 410, 'U · Utilization', R_CPU, 100, function (v) { return v >= 90; }, function (m) { return R_CPU[m] + '% CPU'; }],
    ['s', 410, 'S · Saturation', R_WAIT, 25, function (v) { return v >= 5; }, function (m) { return R_WAIT[m] + ' waiting'; }],
    ['x', 410, 'E · Errors', R_DBE, 95, function (v) { return v > 0; }, function (m) { return R_DBE[m] + ' timeouts'; }]];
  var rRow = function (r, i) {
    var id = 'obv-r-' + r[0];
    return I(id, r[1], 84 + (i % 3) * 70, '<span class="obv-rl">' + r[2] + '</span><span class="obv-bars obv-rb">' +
      range(6).map(function (m) { return '<i id="' + id + m + '"></i>'; }).join('') + '</span><b class="obv-rv" id="' + id + 'v"></b>', { w: 370, h: 62, cls: 'obv-row hidden' });
  };
  var rPaint = painter(['obv-r-svc', 'obv-r-a0', 'obv-r-a1', 'obv-r-db', 'obv-r-lr', 'obv-r-lu', 'obv-r-r', 'obv-r-e', 'obv-r-d', 'obv-r-u', 'obv-r-s', 'obv-r-x', 'obv-r-n', 'obv-r-moral']);
  var R_SHOW = [[], ['r'], ['r', 'e'], ['r', 'e', 'd'], ['r', 'e', 'd'], ['r', 'e', 'd', 'u'], ['r', 'e', 'd', 'u', 's'], ['r', 'e', 'd', 'u', 's', 'x'], ['r', 'e', 'd', 'u', 's', 'x']];
  var rView = function (a, k) {
    var on = ['obv-r-svc', 'obv-r-a0', 'obv-r-a1', 'obv-r-db'];
    if (k >= 1) on.push('obv-r-lr');
    if (k >= 5) on.push('obv-r-lu');
    R_SHOW[k].forEach(function (key) { on.push('obv-r-' + key); });
    if (k >= 1 && k <= 7) on.push('obv-r-n');
    if (k >= 8) on.push('obv-r-moral');
    rPaint(a, on);
    var mins = k >= 4 ? 6 : 4;
    R_ROWS.forEach(function (r) {
      var id = 'obv-r-' + r[0];
      r[3].forEach(function (v, m) {
        a.css(id + m, 'height', m < mins ? Math.max(4, Math.round(100 * v / r[4])) + '%' : '0%');
        a.rm(id + m, 'hot');
        if (m < mins && r[5](v)) a.add(id + m, 'hot');
      });
      a.text(id + 'v', r[6](mins - 1));
    });
    tone(a, 'obv-r-db', k >= 6 ? 'red' : 'amber');
    tone(a, 'obv-r-svc', k >= 4 ? 'red' : 'blue');
    if (k === 1) note(a, 'obv-r-n', 'blue', '<b>Rate</b>: how much traffic. 7,200 requests in a minute = <b>120 requests per second</b>.');
    if (k === 2) note(a, 'obv-r-n', 'blue', '<b>Errors</b>: failed requests as a share of all. 36 of 7,200 = <b>0.5%</b>.');
    if (k === 3) note(a, 'obv-r-n', 'blue', '<b>Duration</b>: a latency percentile, here p95 = 210–220 ms. Never the average.');
    if (k === 4) note(a, 'obv-r-n', 'red', 'Minute 5–6: errors <b>4.0% → 6.0%</b>, p95 <b>880 → 1,350 ms</b>, while traffic stays flat. Users are hurting. But why?');
    if (k === 5) note(a, 'obv-r-n', 'amber', 'Now USE on the database host. <b>Utilization</b>: CPU jumps from about 55% to <b>98%</b>.');
    if (k === 6) note(a, 'obv-r-n', 'red', '<b>Saturation</b>: work waiting in line. <b>25</b> requests are queued for a database connection.');
    if (k === 7) note(a, 'obv-r-n', 'red', '<b>Errors</b> on the resource: 95 connection timeouts. RED showed the symptom; USE found the resource that is full.');
  };
  S.push({
    level: 'mid', id: 'obv-red-use', title: 'RED and USE: What to Chart', pillar: 'Dashboards', file: 'red_use.py',
    tag: 'Two short checklists decide your first dashboards: <b>RED</b> for every service (what users feel) and <b>USE</b> for every resource (what is full).',
    code: [
      '# checkout service · one row per minute',
      'REQ = [7200, 7260, 7140, 7200, 7320, 7200]',
      'ERR = [36, 29, 36, 43, 293, 432]',
      'P95 = [210, 205, 215, 220, 880, 1350]  # ms',
      '# database host (USE)',
      'CPU = [55, 57, 54, 56, 97, 98]   # % busy',
      'WAIT = [0, 0, 0, 1, 12, 25]      # queued for a connection',
      'DBERR = [0, 0, 0, 0, 40, 95]     # connection timeouts',
      'for m in range(6):',
      '    rate = REQ[m] / 60                 # R: req/s',
      '    err = 100 * ERR[m] / REQ[m]        # E: % failed',
      '    print(m + 1, round(rate), round(err, 1), P95[m],  # D',
      '          CPU[m], WAIT[m], DBERR[m])  # U, S, E'
    ].join('\n'),
    html: svg(wire('obv-r-a0', 'M 118 30 L 196 30', { cls: 'drawn' }) + wire('obv-r-a1', 'M 336 30 L 414 30', { cls: 'drawn' })) +
      I('obv-r-us', 20, 14, 'users', { w: 96, cls: 'chip gray' }) +
      I('obv-r-svc', 200, 12, 'checkout', { w: 134, cls: 'chip blue hidden' }) +
      I('obv-r-db', 418, 12, 'orders-db', { w: 134, cls: 'chip amber hidden' }) +
      I('obv-r-lr', 20, 60, 'RED · per service (checkout)', { cls: 'obv-lane blue hidden' }) +
      I('obv-r-lu', 410, 60, 'USE · per resource (orders-db host)', { cls: 'obv-lane amber hidden' }) +
      R_ROWS.map(rRow).join('') +
      noteBox('obv-r-n', 20, 300, 760) +
      moral('obv-r-moral', 'RED finds the symptom, USE finds the full resource'),
    steps: build([
      [[0], 'Users call <b>checkout</b>, which reads <b>orders-db</b>. What should the first dashboard show?'],
      [[1, 8, 9], '<b>RED</b> for each service. R is Rate: requests per second.'],
      [[2, 10], 'E is Errors: the share of requests that failed.'],
      [[3, 11], 'D is Duration: how long requests take, as a percentile.'],
      [[1, 2, 3], 'At minute 5 errors and latency jump, but traffic does not. RED says users are affected; it does not say why.', 4000],
      [[4, 5], '<b>USE</b> for each resource. U is Utilization: how busy it is.'],
      [[6], 'S is Saturation: how much work is waiting because the resource is full.'],
      [[7, 12], 'E is Errors on the resource itself. Now the story is clear: the database ran out of capacity.', 4000],
      [[8, 9, 10, 11, 12], 'Chart RED on every service and USE on every resource, and most incidents explain themselves.']
    ], rView)
  });

  /* ======================= 6. Percentiles ======================= */
  var P_LAT = [92, 95, 98, 100, 101, 103, 104, 105, 107, 108, 110, 112, 115, 118, 120, 125, 130, 140, 1900, 3200];
  var P_MEAN = Math.round(sum(P_LAT) / P_LAT.length);
  var pAt = function (p) { return P_LAT[Math.ceil(p * P_LAT.length / 100) - 1]; };
  var P_Q = [[50, pAt(50)], [90, pAt(90)], [95, pAt(95)], [99, pAt(99)]];
  var P_FAN = Math.round(100 * (1 - Math.pow(0.95, 10)));
  if (P_MEAN !== 354 || P_Q.map(function (q) { return q[1]; }).join() !== '108,140,1900,3200' || P_FAN !== 40) throw new Error('obv-percentiles: data');
  var P_BASE = 330, P_H = 270, P_X = 40, P_W = 26;
  var pB = ids('obv-p-b', P_LAT.length), pT = ids('obv-p-t', 5);
  var pPaint = painter(pB.concat(pT, ['obv-p-cap', 'obv-p-mean', 'obv-p-n', 'obv-p-moral']));
  var pView = function (a, k) {
    var on = pB.concat(['obv-p-cap']);
    if (k >= 1) on.push('obv-p-mean', 'obv-p-t0');
    for (var q = 0; q < 4; q++) if (k >= q + 2) on.push('obv-p-t' + (q + 1));
    if (k >= 6 && k <= 7) on.push('obv-p-n');
    if (k >= 8) on.push('obv-p-moral');
    pPaint(a, on);
    P_LAT.forEach(function (v, i) {
      var t = 'blue';
      P_Q.forEach(function (qq, q) { if (k === q + 2 && i === Math.ceil(qq[0] * P_LAT.length / 100) - 1) t = 'amber'; });
      if (k >= 1 && v > P_MEAN && k < 2) t = 'red';
      tone(a, 'obv-p-b' + i, t);
    });
    pT.forEach(function (id, q) { a.rm(id, 'glow'); if (k === q + 1) a.add(id, 'glow'); });
    if (k === 6) note(a, 'obv-p-n', 'purple', 'A page calls <b>10</b> backends. Chance that at least one call is slower than its p95: 1 − 0.95¹⁰ ≈ <b>' + P_FAN + '%</b>. Users meet the tail far more often than “5%” suggests.');
    if (k === 7) note(a, 'obv-p-n', 'red', 'Never average percentiles: the mean of two servers’ p95 is not the p95 of both. Merge their histograms or raw data, then compute.');
  };
  var pY = function (v) { return P_BASE - Math.round(P_H * v / 3200); };
  S.push({
    level: 'mid', id: 'obv-percentiles', title: 'Percentiles, Not Averages', pillar: 'Latency', file: 'percentiles.py',
    tag: 'An average latency describes no real user. <b>Percentiles</b> (p50, p95, p99) show the typical case and the slow tail.',
    code: [
      'import math',
      'LAT = [92, 95, 98, 100, 101, 103, 104, 105, 107, 108,',
      '       110, 112, 115, 118, 120, 125, 130, 140, 1900, 3200]',
      'mean = sum(LAT) / len(LAT)   # LAT is sorted, in ms',
      'print(round(mean))  # 354',
      'def pct(p):  # nearest-rank method, p in percent',
      '    rank = math.ceil(p * len(LAT) / 100)',
      '    return LAT[rank - 1]',
      'for p in (50, 90, 95, 99):',
      '    print(p, pct(p))  # 108, 140, 1900, 3200',
      'calls = 10  # backend calls behind one page',
      'print(round(1 - 0.95 ** calls, 2))  # 0.4'
    ].join('\n'),
    html:
      I('obv-p-cap', P_X, 14, 'response time · 20 requests from one minute · sorted', { cls: 'obv-cap hidden' }) +
      P_LAT.map(function (v, i) {
        var h = Math.max(4, Math.round(P_H * v / 3200));
        return I('obv-p-b' + i, P_X + i * P_W, P_BASE - h, '', { w: P_W - 6, h: h, cls: 'obv-ball obv-pbar hidden' });
      }).join('') +
      I('obv-p-mean', P_X - 6, pY(P_MEAN), '<span>mean ' + P_MEAN + ' ms</span>', { w: P_LAT.length * P_W + 6, h: 2, cls: 'obv-hline obv-left amber hidden' }) +
      [['mean', P_MEAN, 'amber']].concat(P_Q.map(function (q) { return ['p' + q[0], q[1], 'blue']; })).map(function (r, i) {
        return I('obv-p-t' + i, 590, 50 + i * 50, '<span class="obv-pk">' + r[0] + '</span><b>' + comma(r[1]) + ' ms</b>', { w: 190, h: 40, cls: 'obv-row ' + r[2] + ' hidden' });
      }).join('') +
      noteBox('obv-p-n', 40, 342, 740) +
      moral('obv-p-moral', 'Report p50 for the typical user and p95/p99 for the tail'),
    steps: build([
      [[1, 2], 'Here are 20 response times from one minute of an API, sorted from fast to slow.'],
      [[3, 4], 'The <b>average</b> is ' + P_MEAN + ' ms. Yet no request took anywhere near ' + P_MEAN + ' ms: two slow ones pulled it up.'],
      [[5, 6, 7, 8, 9], '<b>p50</b> (the median): half the requests took ' + P_Q[0][1] + ' ms or less. This is the typical user.'],
      [[9], '<b>p90</b>: 18 of 20 took ' + P_Q[1][1] + ' ms or less.'],
      [[9], '<b>p95</b>: 19 of 20 took ' + comma(P_Q[2][1]) + ' ms or less. Here the slow tail begins.'],
      [[9], '<b>p99</b> with only 20 samples is simply the slowest request. You need many samples for a stable p99.'],
      [[10, 11], 'The tail matters more than it looks: one page often calls many backends, and any slow call makes the page slow.', 4000],
      [[5, 6, 7], 'And percentiles do not add up or average. Combine raw data or histograms instead.', 3800],
      [[9], 'Averages hide pain; percentiles show who feels it.']
    ], pView)
  });

  /* ======================= 7. OpenTelemetry Collector ======================= */
  var O_APP = [['checkout', 'Java · OTel SDK'], ['cart', 'Python · OTel SDK'], ['web', 'Node.js · OTel SDK']];
  var O_PROC = ['memory_limiter', 'attributes/mask', 'batch'];
  var O_EXP = ['traces', 'metrics', 'logs'];
  var O_BACK = [['Vendor A', 'trace store'], ['Metrics DB', 'Prometheus-compatible'], ['Log store', 'search + retention']];
  var O_PORTS = [4317, 4318];
  if (O_PORTS.join() !== '4317,4318' || O_PROC[0] !== 'memory_limiter' || O_PROC[O_PROC.length - 1] !== 'batch') throw new Error('obv-otel: data');
  var oA = ids('obv-o-a', 3), oP = ids('obv-o-p', 3), oE = ids('obv-o-e', 3), oB = ids('obv-o-b', 3);
  var oWin = ids('obv-o-wi', 3), oWout = ids('obv-o-wo', 3);
  var oPaint = painter(oA.concat(['obv-o-col', 'obv-o-rc'], oP, oE, oB, oWin, oWout, ['obv-o-mask', 'obv-o-n', 'obv-o-moral']));
  var oView = function (a, k) {
    var on = oA.slice();
    if (k >= 1) on = on.concat(['obv-o-col', 'obv-o-rc'], oWin);
    if (k >= 2) on.push('obv-o-p0');
    if (k >= 3) on.push('obv-o-p1');
    if (k === 3) on.push('obv-o-mask');
    if (k >= 4) on.push('obv-o-p2');
    if (k >= 5) on = on.concat(oE, oB, oWout);
    if (k >= 1 && k <= 7) on.push('obv-o-n');
    if (k >= 8) on.push('obv-o-moral');
    oPaint(a, on);
    a.draw(oWin.concat(oWout));
    tone(a, 'obv-o-rc', k === 1 ? 'green' : 'gray');
    oP.forEach(function (id, i) { tone(a, id, k === i + 2 ? 'green' : k === 6 && i === 1 ? 'red' : 'gray'); });
    a.rm(oE.concat(oB), 'dim');
    if (k === 6) a.add('obv-o-p1', 'obv-skipm');
    else a.rm('obv-o-p1', 'obv-skipm');
    a.text('obv-o-b0n', k >= 7 ? 'Vendor B' : O_BACK[0][0]);
    tone(a, 'obv-o-b0', k >= 7 ? 'green' : 'purple');
    tone(a, 'obv-o-e0', k >= 7 ? 'green' : 'purple');
    if (k === 1 && !a.instant) oA.forEach(function (id, i) { a.later(i * 200, function () { a.send(id, 'obv-o-rc', 'OTLP'); }); });
    if (k === 5 && !a.instant) oE.forEach(function (id, i) { a.later(i * 200, function () { a.send(id, 'obv-o-b' + i, O_EXP[i]); }); });
    if (k === 1) note(a, 'obv-o-n', 'green', 'Apps send everything over <b>OTLP</b> to one Collector: port <b>4317</b> for gRPC, <b>4318</b> for HTTP. The apps know only this address.');
    if (k === 2) note(a, 'obv-o-n', 'green', 'Processors run in order. <b>memory_limiter</b> goes first: when memory passes 80% it refuses data, so a spike cannot crash the Collector.');
    if (k === 3) note(a, 'obv-o-n', 'red', '<b>attributes/mask</b> deletes <code>user.email</code> before data leaves your network. Clean personal data in one place, not in 40 services.');
    if (k === 4) note(a, 'obv-o-n', 'green', '<b>batch</b> goes last: it groups data into bigger sends, so there are fewer, cheaper network calls.');
    if (k === 5) note(a, 'obv-o-n', 'purple', '<b>Exporters</b> send each signal to its backend. Each signal has its own pipeline.');
    if (k === 6) note(a, 'obv-o-n', 'amber', 'Pipelines can differ: metrics skip <b>attributes/mask</b> here, because they carry no user fields.');
    if (k === 7) note(a, 'obv-o-n', 'green', 'Switching trace vendors is one exporter change in the Collector. No app code changes, no redeploys of 40 services.');
  };
  S.push({
    level: 'mid', id: 'obv-otel', title: 'The OpenTelemetry Collector', pillar: 'Pipelines', file: 'otel-collector.yaml', lang: 'yaml',
    tag: '<b>OpenTelemetry</b> is the open standard for telemetry. Apps send to a <b>Collector</b>, which receives, cleans, batches and exports data to any backend.',
    code: [
      '# otel-collector.yaml · KumoMart (fictional)',
      'receivers:',
      '  otlp:',
      '    protocols:',
      '      grpc: { endpoint: 0.0.0.0:4317 }',
      '      http: { endpoint: 0.0.0.0:4318 }',
      'processors:',
      '  memory_limiter:',
      '    check_interval: 1s',
      '    limit_percentage: 80',
      '  attributes/mask:',
      '    actions:',
      '      - { key: user.email, action: delete }',
      '  batch:',
      '    timeout: 5s',
      'exporters:',
      '  otlphttp/traces: { endpoint: https://traces.example }',
      '  otlphttp/metrics: { endpoint: https://metrics.example }',
      '  otlphttp/logs: { endpoint: https://logs.example }',
      'service:',
      '  pipelines:',
      '    traces:',
      '      receivers: [otlp]',
      '      processors: [memory_limiter, attributes/mask, batch]',
      '      exporters: [otlphttp/traces]',
      '    metrics:',
      '      receivers: [otlp]',
      '      processors: [memory_limiter, batch]',
      '      exporters: [otlphttp/metrics]',
      '    logs:',
      '      receivers: [otlp]',
      '      processors: [memory_limiter, attributes/mask, batch]',
      '      exporters: [otlphttp/logs]'
    ].join('\n'),
    html: svg(
      oA.map(function (id, i) { return wire('obv-o-wi' + i, 'M 170 ' + (82 + i * 92) + ' L 244 ' + (180), {}); }).join('') +
      oB.map(function (id, i) { return wire('obv-o-wo' + i, 'M 568 ' + (92 + i * 80) + ' L 606 ' + (82 + i * 92), {}); }).join('')) +
      O_APP.map(function (p, i) {
        return I('obv-o-a' + i, 20, 50 + i * 92, '<div class="hd">' + p[0] + '</div><div class="obv-s">' + p[1] + '</div>', { w: 150, cls: 'card blue obv-tile hidden' });
      }).join('') +
      I('obv-o-col', 230, 44, '<span class="region-l">OpenTelemetry Collector</span>', { w: 346, h: 240, cls: 'region hidden' }) +
      I('obv-o-rc', 244, 140, '<div class="obv-lane">receiver</div><b class="obv-mono">otlp</b><div class="obv-s">4317 · 4318</div>', { w: 92, cls: 'card obv-tile hidden' }) +
      O_PROC.map(function (p, i) { return I('obv-o-p' + i, 350, 78 + i * 64, '<div class="obv-lane">processor ' + (i + 1) + '</div><b class="obv-mono">' + p + '</b>', { w: 128, cls: 'card obv-tile hidden' }); }).join('') +
      I('obv-o-mask', 352, 286, '<span class="obv-strike">user.email</span> deleted', { cls: 'chip red hidden' }) +
      O_EXP.map(function (e, i) { return I('obv-o-e' + i, 488, 76 + i * 80, '<div class="obv-lane">export</div><b class="obv-mono">' + e + '</b>', { w: 80, cls: 'card obv-tile obv-tight purple hidden' }); }).join('') +
      O_BACK.map(function (b, i) {
        return I('obv-o-b' + i, 606, 54 + i * 92, '<div class="hd" id="obv-o-b' + i + 'n">' + b[0] + '</div><div class="obv-s">' + b[1] + '</div>', { w: 174, cls: 'card obv-tile purple hidden' });
      }).join('') +
      noteBox('obv-o-n', 20, 330, 760) +
      moral('obv-o-moral', 'Instrument once with OpenTelemetry; choose backends in the Collector'),
    steps: build([
      [[0], 'Three services in three languages. Each uses the <b>OpenTelemetry SDK</b> to create traces, metrics and logs.'],
      [[1, 2, 3, 4, 5], 'They all send to one <b>Collector</b> using OTLP, the OpenTelemetry protocol. The receiver accepts it.'],
      [[6, 7, 8, 9], 'Inside the Collector, <b>processors</b> handle the data in order. First, protect the Collector itself.'],
      [[10, 11, 12], 'Next, remove personal data. Doing it centrally means no team can forget.'],
      [[13, 14], 'Last, <b>batch</b> the data for efficient sending.'],
      [[15, 16, 17, 18], '<b>Exporters</b> deliver each signal to the backend that stores it.'],
      [[19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32], 'The <b>service</b> section wires it all up: one pipeline per signal, each with its own list of processors.', 4200],
      [[16], 'Because apps only speak OTLP to the Collector, changing a backend is a config change, not a code change.'],
      [[0], 'One standard in the apps, all the choices in the Collector.']
    ], oView)
  });

  /* ======================= 8. Jumping between signals ======================= */
  var C_P99 = [180, 190, 185, 1600, 1700];
  var C_EX = { 3: 'a3f9c2' };
  var C_SPANS = [['checkout', 0, 1650], ['inventory.reserve', 40, 1580]];
  var C_LOGS = [
    ['a3f9c2', 'WARN', 'inventory: retry 1/3 for sku 8812'],
    ['77be01', 'INFO', 'cart: 3 items loaded'],
    ['a3f9c2', 'ERROR', 'inventory: lock wait timeout, sku 8812'],
    ['5c1d4e', 'INFO', 'payment: charged order 5530'],
    ['77be01', 'INFO', 'checkout: done in 210 ms'],
    ['90ab3f', 'INFO', 'search: 42 results']];
  var C_SPIKE = -1; C_P99.forEach(function (v, m) { if (C_SPIKE < 0 && v > 1000) C_SPIKE = m; });
  var C_TID = C_EX[C_SPIKE];
  var C_HIT = C_LOGS.map(function (l, i) { return l[0] === C_TID ? i : -1; }).filter(function (i) { return i >= 0; });
  if (C_SPIKE !== 3 || C_TID !== 'a3f9c2' || C_HIT.join() !== '0,2' || C_SPANS[1][1] + C_SPANS[1][2] > C_SPANS[0][2]) throw new Error('obv-correlate: data');
  var C_TIME = ['20:00', '20:01', '20:02', '20:03', '20:04'];
  var C_BX = function (m) { return 46 + m * 62; }, C_BASE = 160, C_H = 76;
  var C_TONE = { INFO: 'blue', WARN: 'amber', ERROR: 'red' };
  var C_SK = 140 / 1650;
  var cM = ids('obv-c-m', 5), cL = ids('obv-c-l', C_LOGS.length);
  var cPaint = painter(['obv-c-mk'].concat(cM, ['obv-c-ex', 'obv-c-w0', 'obv-c-tk', 'obv-c-s0', 'obv-c-s1', 'obv-c-sn0', 'obv-c-sn1', 'obv-c-w1', 'obv-c-lh'], cL, ['obv-c-n', 'obv-c-moral']));
  var cView = function (a, k) {
    var on = ['obv-c-mk'].concat(cM);
    if (k >= 1) on.push('obv-c-ex');
    if (k >= 2) on.push('obv-c-w0', 'obv-c-tk', 'obv-c-s0', 'obv-c-s1', 'obv-c-sn0', 'obv-c-sn1');
    if (k >= 4) on = on.concat(['obv-c-w1', 'obv-c-lh'], cL);
    if (k >= 6 && k <= 7) on.push('obv-c-n');
    if (k >= 8) on.push('obv-c-moral');
    cPaint(a, on);
    a.draw('obv-c-w0 obv-c-w1');
    C_P99.forEach(function (v, m) { tone(a, 'obv-c-m' + m, v > 1000 ? 'red' : 'blue'); });
    tone(a, ['obv-c-s1', 'obv-c-sn1'], k >= 3 ? 'red' : 'green');
    a.rm('obv-c-s1', 'glow'); if (k === 3) a.add('obv-c-s1', 'glow');
    C_LOGS.forEach(function (l, i) {
      var hit = l[0] === C_TID;
      a.rm('obv-c-l' + i, 'obv-dimrow');
      if (k >= 5 && !hit) a.add('obv-c-l' + i, 'obv-dimrow');
      tone(a, 'obv-c-l' + i, k >= 6 && i === 2 ? 'red' : k >= 5 && hit ? 'amber' : '');
    });
    a.text('obv-c-lh', k >= 5 ? 'logs · <b>trace_id = ' + C_TID + '</b> · 2 of 6 lines' : 'logs · checkout + inventory · 20:03');
    if (k === 6) note(a, 'obv-c-n', 'red', 'Cause: <b>lock wait timeout on sku 8812</b>. Many buyers are reserving the same popular item at once, so they queue for one database row lock.');
    if (k === 7) note(a, 'obv-c-n', 'green', 'It only works if every signal shares ids: the SDK writes <b>trace_id</b> into each log line, metrics keep <b>exemplars</b>, and all use the same <b>service.name</b>.');
  };
  S.push({
    level: 'mid', id: 'obv-correlate', title: 'Jumping Between Signals', pillar: 'Correlation', file: 'correlate.py',
    tag: 'Metrics say <b>something</b> is wrong, traces say <b>where</b>, logs say <b>why</b>. Shared ids let you jump from one to the next in seconds.',
    code: [
      '# One slow request, three signals, one id',
      'P99 = [180, 190, 185, 1600, 1700]  # ms, one per minute',
      'EXEMPLAR = {3: "a3f9c2"}  # minute -> sample trace id',
      'SPANS = {"a3f9c2": [("checkout", 1650),',
      '                    ("inventory.reserve", 1580)]}',
      'LOGS = [  # trace id, level, message',
      '  ("a3f9c2", "WARN", "inventory: retry 1/3 for sku 8812"),',
      '  ("77be01", "INFO", "cart: 3 items loaded"),',
      '  ("a3f9c2", "ERROR", "inventory: lock wait timeout, sku 8812"),',
      '  ("5c1d4e", "INFO", "payment: charged order 5530"),',
      '  ("77be01", "INFO", "checkout: done in 210 ms"),',
      '  ("90ab3f", "INFO", "search: 42 results")]',
      'spike = next(m for m, v in enumerate(P99) if v > 1000)  # 3',
      'tid = EXEMPLAR[spike]',
      'name, ms = max(SPANS[tid][1:], key=lambda s: s[1])',
      'print(tid, name, ms)  # a3f9c2 inventory.reserve 1580',
      'for t, level, msg in LOGS:',
      '    if t == tid:',
      '        print(level, msg)  # the WARN and the ERROR line'
    ].join('\n'),
    html: svg(wire('obv-c-w0', 'M ' + (C_BX(3) + 30) + ' ' + (C_BASE - Math.round(C_H * 1600 / 1700) - 14) + ' C 380 60, 390 80, 410 96', {}) +
      wire('obv-c-w1', 'M 700 166 C 700 182, 420 176, 420 190', {})) +
      I('obv-c-mk', 20, 44, '<div class="hd">checkout · p99 latency</div>', { w: 360, h: 140, cls: 'card blue hidden' }) +
      C_P99.map(function (v, m) {
        var h = Math.round(C_H * v / 1700);
        return I('obv-c-m' + m, C_BX(m), C_BASE - h, '<span class="obv-ml">' + C_TIME[m] + '</span>', { w: 40, h: h, cls: 'obv-ball obv-pbar hidden' });
      }).join('') +
      I('obv-c-ex', C_BX(3) + 12, C_BASE - Math.round(C_H * 1600 / 1700) - 24, '', { w: 16, h: 16, cls: 'obv-ball purple obv-pulse hidden' }) +
      I('obv-c-tk', 410, 44, '<div class="hd">trace ' + C_TID + '</div>', { w: 370, h: 120, cls: 'card purple hidden' }) +
      C_SPANS.map(function (s, i) {
        return I('obv-c-sn' + i, 424 + i * 12, 86 + i * 34, '<b>' + s[0] + '</b> <span class="obv-dur">' + comma(s[2]) + ' ms</span>', { cls: 'obv-sname hidden' }) +
          I('obv-c-s' + i, 630 + Math.round(s[1] * C_SK), 86 + i * 34, '', { w: Math.round(s[2] * C_SK), h: 18, cls: 'obv-span blue hidden' });
      }).join('') +
      I('obv-c-lh', 20, 192, '', { cls: 'obv-cap hidden' }) +
      C_LOGS.map(function (l, i) {
        return I('obv-c-l' + i, 20, 214 + i * 24, cell(80, l[0]) + cell(70, '<span class="obv-lv ' + C_TONE[l[1]] + '">' + l[1] + '</span>') + cell(560, l[2]), { w: 760, h: 21, cls: 'obv-row hidden' });
      }).join('') +
      noteBox('obv-c-n', 20, 364, 760) +
      moral('obv-c-moral', 'Metric → exemplar → trace → logs, all by one trace id'),
    steps: build([
      [[1], 'At 20:03 the checkout <b>p99</b> jumps to 1,600 ms. The metric tells you something is slow — not what.'],
      [[2, 12, 13], 'The metric point carries an <b>exemplar</b>: the trace id of one real request that was counted in it.'],
      [[3, 4], 'Open that trace. It shows the request as a waterfall of spans.'],
      [[14, 15], 'One span is nearly the whole request: <b>inventory.reserve</b>, 1,580 of 1,650 ms.'],
      [[5, 6, 7, 8, 9, 10, 11], 'Now the logs from the same minute. Many requests are mixed together.'],
      [[16, 17, 18], 'Filter by the <b>trace id</b>, and only this request’s two lines remain.'],
      [[8], 'The ERROR line names the cause. From alert to reason without guessing.', 4000],
      [[0], 'Plan this before the incident: shared ids are set up once, in the SDK and the Collector.', 4000],
      [[12, 13, 14, 15, 16, 17, 18], 'Each signal answers one question; a shared id connects the answers.']
    ], cView)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'obv-red-use': {
      facts: [['RED', 'Rate, Errors, Duration: a checklist for request-driven services'],
        ['USE', 'Utilization, Saturation, Errors: a checklist for resources such as CPU, disk, connection pools'],
        ['Golden signals', 'Latency, traffic, errors, saturation: a similar four-signal list from SRE practice'],
        ['Saturation', 'Work waiting because a resource is full: queues, waiting threads, pool waits']],
      pitfalls: ['Starting dashboards with dozens of host charts instead of the user-facing RED view.',
        'Measuring utilization only: a pool at 100% with a long queue looks the same as one at 100% with no queue.',
        'Counting 4xx client errors and 5xx server errors together without saying which.'],
      uses: ['A standard top row on every service dashboard: rate, error %, p95/p99.',
        'Capacity checks before a sale or campaign: USE on databases, caches and queues.'],
      interview: [{ q: 'You have one hour to build a dashboard for a new service. What goes on it?', a: 'RED for the service — request rate, error rate and latency percentiles, split by route — then USE for its key resources (CPU, memory, connection pool, queue). Add deploy markers so changes line up with the charts.' }]
    },
    'obv-percentiles': {
      facts: [['p50 (median)', 'Half of requests are at or below this value'],
        ['p95 / p99', '95% / 99% of requests are at or below this value; the tail'],
        ['Nearest-rank', 'A simple percentile method: sort, then take item ceil(p × n)'],
        ['Tail at scale', 'With many backend calls per page, most users meet at least one slow call']],
      pitfalls: ['Averaging percentiles across servers or time windows.',
        'Quoting p99 from a handful of samples.',
        'Watching only the average, so a slow tail affecting thousands of users goes unseen.'],
      uses: ['Latency SLOs such as “99% of requests under 400 ms”.',
        'Comparing releases: did p95 move, not just the mean?'],
      interview: [{ q: 'Why is the mean a poor latency metric?', a: 'Latency is usually skewed: most requests are fast and a few are very slow. The mean sits between the two groups and matches no real user. Percentiles show both the typical experience (p50) and the tail (p95/p99).' }]
    },
    'obv-otel': {
      facts: [['OpenTelemetry (OTel)', 'A vendor-neutral CNCF project: APIs, SDKs, the OTLP protocol and the Collector'],
        ['OTLP', 'OpenTelemetry Protocol; default ports 4317 (gRPC) and 4318 (HTTP)'],
        ['Collector', 'A service with receivers, processors and exporters, wired into pipelines per signal'],
        ['Semantic conventions', 'Standard attribute names such as service.name and http.route, so data from all teams lines up']],
      pitfalls: ['Putting batch before memory_limiter, so the limiter cannot protect the Collector.',
        'Running a single Collector with no redundancy for all production traffic.',
        'Each team inventing its own attribute names instead of following the semantic conventions.'],
      uses: ['Sending the same telemetry to two backends during a vendor migration.',
        'Central masking of personal data and dropping of noisy attributes.'],
      interview: [{ q: 'Why put a Collector between apps and the observability backend?', a: 'It decouples apps from vendors: apps speak OTLP to the Collector, and backends are chosen in its config. It also centralises batching, retries, sampling, enrichment and removal of sensitive data, so 40 services do not each reimplement them.' }]
    },
    'obv-correlate': {
      facts: [['Exemplar', 'A sample trace id stored with a metric data point'],
        ['Trace-log correlation', 'Writing trace_id and span_id into each log record'],
        ['service.name', 'The shared resource attribute that names the service in every signal'],
        ['Clock sync', 'Servers need synchronised clocks (NTP) so timestamps from all signals line up']],
      pitfalls: ['Logs without trace ids: you can only match by time, which fails under load.',
        'Different service names in metrics (“checkout-svc”) and traces (“checkout”).',
        'Sampling away the very traces your exemplars point to.'],
      uses: ['Going from a latency alert to the exact slow request and its error log in a few clicks.',
        'Support tickets: search logs by order id, then open the trace behind it.'],
      interview: [{ q: 'An alert shows p99 latency rising. Walk through how you find the cause.', a: 'Open the metric and pick an exemplar from the spike, open that trace and find the span with the most self time, then filter logs by the trace id to read the errors for that span. Confirm with a few more exemplars that it is a pattern, not one odd request.' }]
    }
  });
})();
