/* Observability track: Foundations lessons (level 'core'): why observability, structured logs, metric types, traces.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls view(a, k), which paints the full end state of step k, so a jump lands on the same picture
 * as playback. Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with obv- (CSS: core.css holds the pieces shared by all levels).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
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

  /* ======================= 1. Monitoring vs observability ======================= */
  var W_EV = [['v2.2', 'tokyo', 170], ['v2.2', 'osaka', 190], ['v2.3', 'tokyo', 2300], ['v2.2', 'tokyo', 160],
    ['v2.3', 'osaka', 2560], ['v2.2', 'osaka', 200], ['v2.3', 'tokyo', 2400], ['v2.2', 'tokyo', 180]];
  var wBy = function (f) {
    var g = {}, order = [];
    W_EV.forEach(function (e) { if (!g[e[f]]) { g[e[f]] = []; order.push(e[f]); } g[e[f]].push(e[2]); });
    return order.map(function (key) { return [key, Math.round(sum(g[key]) / g[key].length)]; });
  };
  var W_AVG = Math.round(sum(W_EV.map(function (e) { return e[2]; })) / W_EV.length);
  var W_REG = wBy(1), W_VER = wBy(0);
  var W_SLOW = W_EV.filter(function (e) { return e[2] > 1000; }).length;
  if (W_AVG !== 1020 || W_REG.join() !== 'tokyo,1042,osaka,983' || W_VER.join() !== 'v2.2,180,v2.3,2420' || W_SLOW !== 3) throw new Error('obv-why: data');
  var wT = ids('obv-w-t', 3), wC = ids('obv-w-c', 3), wR = ids('obv-w-r', W_EV.length), wG = ids('obv-w-g', 2), wS = ids('obv-w-s', 3);
  var W_TILES = [['CPU', '41%', 'all hosts'], ['Memory', '62%', 'all hosts'], ['Uptime', '100%', 'last 24 h']];
  var W_COMPLAIN = ['“The pay button keeps spinning”', '“Checkout took ages tonight”', '“Order failed, then worked”'];
  var W_SIG = [['Logs', 'One record per event: what happened, with named fields.', 'blue'],
    ['Metrics', 'Numbers over time: how many, how often, how slow.', 'green'],
    ['Traces', 'One request across services: where the time went.', 'purple']];
  var wPaint = painter(wT.concat(wC, ['obv-w-h'], wR, ['obv-w-gl'], wG, ['obv-w-n'], wS, ['obv-w-moral']));
  var wGroup = function (a, rows, label) {
    a.text('obv-w-gl', label);
    rows.forEach(function (r, i) {
      a.text('obv-w-g' + i + 'n', r[0]);
      a.text('obv-w-g' + i + 'v', comma(r[1]) + ' ms');
      a.css('obv-w-g' + i + 'b', 'width', (100 * r[1] / 2420).toFixed(1) + '%');
      tone(a, 'obv-w-g' + i, r[1] > 1000 ? 'red' : 'green');
    });
  };
  var wView = function (a, k) {
    var on = wT.slice();
    if (k >= 1) on = on.concat(wC);
    if (k >= 2) on = on.concat(['obv-w-h'], wR);
    if (k >= 3 && k <= 6) on.push('obv-w-n');
    if (k >= 4 && k <= 6) on = on.concat(['obv-w-gl'], wG);
    if (k >= 7) on = on.concat(wS);
    if (k >= 8) on.push('obv-w-moral');
    wPaint(a, on);
    W_EV.forEach(function (e, i) { tone(a, 'obv-w-r' + i, k >= 3 && e[2] > 1000 ? 'red' : ''); });
    if (k === 4) wGroup(a, W_REG, 'average ms by <b>region</b>');
    if (k >= 5) wGroup(a, W_VER, 'average ms by <b>app version</b>');
    if (k === 3) note(a, 'obv-w-n', 'amber', 'Average of all ' + W_EV.length + ' requests: <b>' + comma(W_AVG) + ' ms</b>. ' + W_SLOW + ' requests took over 2 s and the rest about 0.2 s, so the average describes nobody.');
    if (k === 4) note(a, 'obv-w-n', 'gray', 'Tokyo ' + comma(W_REG[0][1]) + ' ms vs Osaka ' + comma(W_REG[1][1]) + ' ms: both regions have slow requests, so region is not the cause.');
    if (k === 5) note(a, 'obv-w-n', 'red', 'v2.2: <b>' + W_VER[0][1] + ' ms</b> · v2.3: <b>' + comma(W_VER[1][1]) + ' ms</b>. Every slow request ran the new version.');
    if (k === 6) note(a, 'obv-w-n', 'blue', '<b>Monitoring</b> watches for problems you predicted. <b>Observability</b> means your data is rich enough to ask a <b>new</b> question, like “group by app version”, without shipping new code.');
  };
  S.push({
    level: 'core', id: 'obv-why', title: 'Monitoring vs Observability', pillar: 'Basics', file: 'why.py',
    tag: 'Green dashboards can hide unhappy users. <b>Observability</b> means you can ask new questions of your data — and find the cause fast.',
    code: [
      '# KumoMart checkout · one request = one event',
      'EVENTS = [  # version, region, ms',
      '  ("v2.2", "tokyo", 170), ("v2.2", "osaka", 190),',
      '  ("v2.3", "tokyo", 2300), ("v2.2", "tokyo", 160),',
      '  ("v2.3", "osaka", 2560), ("v2.2", "osaka", 200),',
      '  ("v2.3", "tokyo", 2400), ("v2.2", "tokyo", 180)]',
      'avg = sum(e[2] for e in EVENTS) / len(EVENTS)',
      'print(round(avg))  # 1020',
      'def by(field):  # 0 = version, 1 = region',
      '    groups = {}',
      '    for e in EVENTS:',
      '        groups.setdefault(e[field], []).append(e[2])',
      '    return {k: round(sum(v) / len(v)) for k, v in groups.items()}',
      'print(by(1))  # {"tokyo": 1042, "osaka": 983}',
      'print(by(0))  # {"v2.2": 180, "v2.3": 2420}',
      '# logs, metrics and traces are three views of these events'
    ].join('\n'),
    html:
      W_TILES.map(function (t, k) {
        return I('obv-w-t' + k, 20 + k * 150, 14, '<div class="obv-k">' + t[0] + '</div><div class="obv-v">' + t[1] + '</div><div class="obv-s">' + t[2] + '</div>', { w: 140, cls: 'card green obv-tile hidden' });
      }).join('') +
      W_COMPLAIN.map(function (c, k) { return I('obv-w-c' + k, 480, 46 + k * 28, c, { cls: 'chip red hidden' }); }).join('') +
      I('obv-w-h', 20, 112, cell(80, 'version') + cell(100, 'region') + cell(110, 'duration', 'r'), { w: 330, h: 24, cls: 'obv-row obv-head hidden' }) +
      W_EV.map(function (e, i) {
        return I('obv-w-r' + i, 20, 140 + i * 30, cell(80, e[0]) + cell(100, e[1]) + cell(110, comma(e[2]) + ' ms', 'r'), { w: 330, h: 26, cls: 'obv-row hidden' });
      }).join('') +
      I('obv-w-gl', 380, 134, '', { cls: 'obv-cap hidden' }) +
      wG.map(function (id, i) {
        return I(id, 380, 158 + i * 44, '<b class="obv-sname" id="' + id + 'n" style="width:60px"></b><span class="obv-track" style="flex:1"><i id="' + id + 'b"></i></span><b id="' + id + 'v" style="width:80px;text-align:right"></b>', { w: 400, h: 36, cls: 'obv-row hidden' });
      }).join('') +
      noteBox('obv-w-n', 380, 254, 400) +
      W_SIG.map(function (s, i) {
        return I('obv-w-s' + i, 380, 136 + i * 78, '<div class="hd">' + s[0] + '</div><div class="obv-s">' + s[1] + '</div>', { w: 400, cls: 'card obv-tile ' + s[2] + ' hidden' });
      }).join('') +
      moral('obv-w-moral', 'Collect rich events, then ask any question of them'),
    steps: build([
      [[0], 'The ops dashboard says all is well: CPU <b>41%</b>, memory <b>62%</b>, uptime <b>100%</b>. Every tile is green.'],
      [[0], 'Yet customers tell support that checkout is slow. The dashboard only answers questions someone thought of in advance.'],
      [[1, 2, 3, 4, 5], 'Observability starts with <b>rich events</b>: every request records fields such as app version, region and duration.'],
      [[6, 7], 'Some requests take over 2 seconds. The <b>average</b> of ' + comma(W_AVG) + ' ms hides who is affected.'],
      [[8, 9, 10, 11, 12, 13], 'Ask a new question: is it one <b>region</b>? Tokyo and Osaka look much the same. Not that.'],
      [[14], 'Ask another: is it one <b>app version</b>? v2.2 averages 180 ms, v2.3 averages ' + comma(W_VER[1][1]) + ' ms. Found it.'],
      [[8, 14], 'That is the difference: <b>monitoring</b> checks known failure signs; <b>observability</b> lets you explore questions you did not plan for.', 4200],
      [[15], 'Three kinds of data make this possible: <b>logs</b>, <b>metrics</b> and <b>traces</b>. The next lessons look at each one.'],
      [[15], 'Rich events plus the freedom to slice them: that is observability.']
    ], wView)
  });

  /* ======================= 2. Structured logs ======================= */
  var L_LOG = [
    ['09:00:01', 'INFO', '/cart', 200, 35], ['09:00:02', 'INFO', '/pay', 200, 120],
    ['09:00:02', 'ERROR', '/pay', 502, 3010], ['09:00:03', 'INFO', '/search', 200, 48],
    ['09:00:04', 'WARN', '/pay', 200, 1800], ['09:00:05', 'ERROR', '/pay', 502, 3005],
    ['09:00:06', 'INFO', '/cart', 200, 40], ['09:00:07', 'ERROR', '/search', 500, 22]];
  var L_RAW = [
    '09:00:01 INFO cart ok /cart 35ms',
    '09:00:02 INFO paid order 5521 in 120ms',
    '09:00:02 ERROR payment failed for user 4411 (3010ms)',
    '09:00:03 INFO search done, 48ms',
    '09:00:04 WARN /pay slow: 1800 ms',
    '09:00:05 ERROR upstream 502 from gateway after 3005ms',
    '09:00:06 INFO cart ok /cart 40ms',
    '09:00:07 ERROR search crashed: NoneType'];
  var L_ERR = L_LOG.filter(function (r) { return r[1] === 'ERROR'; });
  var L_BY = [['/pay', 0], ['/search', 0]];
  L_ERR.forEach(function (r) { L_BY.forEach(function (b) { if (b[0] === r[2]) b[1]++; }); });
  var L_GREP = L_RAW.filter(function (s) { return s.indexOf('fail') >= 0; }).length;
  if (L_ERR.length !== 3 || L_BY.join() !== '/pay,2,/search,1' || L_GREP !== 1 || L_RAW.length !== L_LOG.length ||
    L_RAW.some(function (s, i) { return s.indexOf(L_LOG[i][0] + ' ' + L_LOG[i][1]) !== 0; })) throw new Error('obv-logs: data');
  var L_TONE = { INFO: 'blue', WARN: 'amber', ERROR: 'red' };
  var lX = ids('obv-l-x', L_RAW.length), lR = ids('obv-l-r', L_LOG.length), lB = ids('obv-l-b', 2);
  var lPaint = painter(lX.concat(['obv-l-h'], lR, ['obv-l-j', 'obv-l-jx', 'obv-l-bl'], lB, ['obv-l-n', 'obv-l-moral']));
  var lView = function (a, k) {
    var on = [];
    if (k <= 1) on = on.concat(lX);
    if (k >= 2) on = on.concat(['obv-l-h'], lR);
    if (k >= 3) on.push('obv-l-j');
    if (k >= 7) on.push('obv-l-jx');
    if (k >= 5 && k <= 6) on = on.concat(['obv-l-bl'], lB);
    if (k >= 1 && k <= 7) on.push('obv-l-n');
    if (k >= 8) on.push('obv-l-moral');
    lPaint(a, on);
    L_RAW.forEach(function (s, i) { tone(a, 'obv-l-x' + i, k === 1 && s.indexOf('fail') >= 0 ? 'green' : ''); a.rm('obv-l-x' + i, 'obv-dimrow'); if (k === 1 && s.indexOf('fail') < 0) a.add('obv-l-x' + i, 'obv-dimrow'); });
    L_LOG.forEach(function (r, i) {
      var dim = (k === 4 || k === 5) && r[1] !== 'ERROR';
      if (k === 6) dim = r[1] !== 'WARN';
      a.rm('obv-l-r' + i, 'obv-dimrow');
      if (dim) a.add('obv-l-r' + i, 'obv-dimrow');
      tone(a, 'obv-l-r' + i, (k === 4 || k === 5) && r[1] === 'ERROR' ? 'red' : k === 6 && r[1] === 'WARN' ? 'amber' : '');
    });
    L_BY.forEach(function (b, i) { a.css('obv-l-b' + i + 'b', 'width', k >= 5 ? (100 * b[1] / 2) + '%' : '0%'); });
    if (k === 1) note(a, 'obv-l-n', 'amber', '<code>grep "fail"</code> finds <b>' + L_GREP + '</b> line, but <b>' + L_ERR.length + '</b> requests failed: one says “failed”, one says “502”, one says “crashed”.');
    if (k === 2) note(a, 'obv-l-n', 'blue', 'Same eight events, now with the <b>same named fields</b> on every line: time, level, route, status, duration.');
    if (k === 3) note(a, 'obv-l-n', 'blue', 'Each line is one JSON object. Tools index the fields, so you can filter and count without regex.');
    if (k === 4) note(a, 'obv-l-n', 'red', 'Filter <code>level = ERROR</code>: exactly <b>' + L_ERR.length + '</b> events, whatever the message says.');
    if (k === 5) note(a, 'obv-l-n', 'red', 'Count errors by route: <b>/pay ' + L_BY[0][1] + '</b>, /search ' + L_BY[1][1] + '. Two of three failures are payments.');
    if (k === 6) note(a, 'obv-l-n', 'amber', 'Levels: <b>DEBUG</b> detail for developers · <b>INFO</b> normal events · <b>WARN</b> odd but handled (a 1.8 s payment) · <b>ERROR</b> the request failed.');
    if (k === 7) note(a, 'obv-l-n', 'green', 'Add a <b>trace_id</b> to follow one request across services. Never log passwords or card numbers; mask personal data such as user ids.');
  };
  S.push({
    level: 'core', id: 'obv-logs', title: 'Structured Logs', pillar: 'Logs', file: 'logs.py',
    tag: 'Free-text logs are hard to search. <b>Structured logs</b> write the same named fields on every line, so you can filter and count in seconds.',
    code: [
      'import json',
      'LOGS = [  # ts, level, route, status, ms',
      '  ("09:00:01", "INFO", "/cart", 200, 35),',
      '  ("09:00:02", "INFO", "/pay", 200, 120),',
      '  ("09:00:02", "ERROR", "/pay", 502, 3010),',
      '  ("09:00:03", "INFO", "/search", 200, 48),',
      '  ("09:00:04", "WARN", "/pay", 200, 1800),',
      '  ("09:00:05", "ERROR", "/pay", 502, 3005),',
      '  ("09:00:06", "INFO", "/cart", 200, 40),',
      '  ("09:00:07", "ERROR", "/search", 500, 22)]',
      'def log(ts, level, route, status, ms, **extra):',
      '    return json.dumps({"ts": ts, "level": level, "route": route,',
      '                       "status": status, "ms": ms, **extra})',
      'events = [json.loads(log(*row)) for row in LOGS]',
      'errors = [e for e in events if e["level"] == "ERROR"]',
      'print(len(errors))  # 3',
      'by_route = {}',
      'for e in errors:',
      '    by_route[e["route"]] = by_route.get(e["route"], 0) + 1',
      'print(by_route)  # {"/pay": 2, "/search": 1}',
      'print(log("09:00:02", "ERROR", "/pay", 502, 3010,',
      '          trace_id="4bf92f3577b34da6", user="u-***11"))'
    ].join('\n'),
    html:
      I('obv-l-cap', 20, 12, 'checkout logs · 09:00:01 – 09:00:07', { cls: 'obv-cap' }) +
      L_RAW.map(function (s, i) { return I('obv-l-x' + i, 20, 40 + i * 26, s, { w: 460, cls: 'obv-raw hidden' }); }).join('') +
      I('obv-l-h', 20, 36, cell(80, 'ts') + cell(80, 'level') + cell(90, 'route') + cell(70, 'status', 'r') + cell(80, 'ms', 'r'), { w: 460, h: 22, cls: 'obv-row obv-head hidden' }) +
      L_LOG.map(function (r, i) {
        return I('obv-l-r' + i, 20, 62 + i * 26, cell(80, r[0]) + cell(80, '<span class="obv-lv ' + L_TONE[r[1]] + '">' + r[1] + '</span>') + cell(90, r[2]) +
          cell(70, String(r[3]), 'r') + cell(80, comma(r[4]), 'r'), { w: 460, h: 23, cls: 'obv-row hidden' });
      }).join('') +
      I('obv-l-j', 500, 50, '<div class="hd">one event as JSON</div><div class="obv-mono">{ "ts": "09:00:02",<br>&nbsp;&nbsp;"level": "ERROR",<br>&nbsp;&nbsp;"route": "/pay",<br>&nbsp;&nbsp;"status": 502,<br>&nbsp;&nbsp;"ms": 3010 }</div>', { w: 280, cls: 'card blue hidden' }) +
      I('obv-l-jx', 500, 210, '<div class="obv-mono">+ "trace_id": "4bf92f3577b34da6",<br>+ "user": "u-***11"</div>', { w: 280, cls: 'card green hidden' }) +
      I('obv-l-bl', 500, 212, 'errors by <b>route</b>', { cls: 'obv-cap hidden' }) +
      L_BY.map(function (b, i) {
        return I('obv-l-b' + i, 500, 236 + i * 36, '<b class="obv-sname" style="width:64px">' + b[0] + '</b><span class="obv-track" style="flex:1"><i id="obv-l-b' + i + 'b"></i></span><b style="width:20px;text-align:right">' + b[1] + '</b>', { w: 280, h: 30, cls: 'obv-row red hidden' });
      }).join('') +
      noteBox('obv-l-n', 20, 282, 460) +
      moral('obv-l-moral', 'Log events with named fields, not sentences'),
    steps: build([
      [[0], 'Plain-text logs are easy to write and hard to use: every developer words the same event differently.'],
      [[0], 'Search for “fail” and you miss most failures. The words change; the meaning does not.'],
      [[1, 2, 3, 4, 5, 6, 7, 8, 9], '<b>Structured logs</b> write the same named fields on every line. Now the level, route and status are data, not prose.'],
      [[10, 11, 12, 13], 'Usually each line is one <b>JSON object</b>. A log tool can index every field.'],
      [[14, 15], 'Filter on a field — <code>level = ERROR</code> — and you get exactly the ' + L_ERR.length + ' failed requests.'],
      [[16, 17, 18, 19], 'Count by another field and a pattern appears: most failures are on <b>/pay</b>.'],
      [[2, 3, 4, 5, 6, 7, 8, 9], 'Use <b>levels</b> with care. WARN means odd but handled; ERROR means a request really failed.'],
      [[20, 21], 'Add context fields: a <b>trace_id</b> links the line to its request. Mask or drop personal data before you log it.'],
      [[13], 'Named fields turn logs from text you read into data you can query.']
    ], lView)
  });

  /* ======================= 3. Counters, gauges, histograms ======================= */
  var M_CNT = [1000, 1090, 1180, 1300, 1420];
  var M_RATE = M_CNT.slice(1).map(function (b, i) { return (b - M_CNT[i]) / 15; });
  var M_GAUGE = [12, 18, 9, 15, 11];
  var M_LE = ['≤100', '≤250', '≤500', '≤1000', '+Inf'], M_LEV = [100, 250, 500, 1000, 'inf'];
  var M_H = [620, 240, 90, 40, 10];
  var M_CUM = []; M_H.reduce(function (t, c) { M_CUM.push(t + c); return t + c; }, 0);
  var mPct = function (p) { var rank = p * M_CUM[M_CUM.length - 1] / 100; for (var i = 0; i < M_CUM.length; i++) if (M_CUM[i] >= rank) return i; return -1; };
  var M_P95 = mPct(95), M_P99 = mPct(99);
  if (M_RATE.join() !== '6,6,8,8' || M_CUM.join() !== '620,860,950,990,1000' || M_LEV[M_P95] !== 500 || M_LEV[M_P99] !== 1000 ||
    Math.max.apply(null, M_GAUGE) !== 18 || M_GAUGE[4] !== 11) throw new Error('obv-metrics: data');
  var mBars = function (pre, vals) {
    return '<div class="obv-bars" style="height:110px">' + vals.map(function (v, i) { return '<i id="' + pre + i + '"></i>'; }).join('') + '</div>' +
      '<div class="obv-mlab">' + vals.map(function (v, i) { return '<span id="' + pre + 'l' + i + '">' + v + '</span>'; }).join('') + '</div>';
  };
  var M_CARDS = [['counter', 'requests_total', 'obv-m-c', M_CNT, 'blue'], ['gauge', 'requests_in_flight', 'obv-m-g', M_GAUGE, 'green'],
    ['histogram', 'request_duration_ms', 'obv-m-h', M_LE, 'purple']];
  var mPaint = painter(['obv-m-k0', 'obv-m-k1', 'obv-m-k2', 'obv-m-n', 'obv-m-lab', 'obv-m-moral']);
  var mFill = function (a, pre, vals, max, on) {
    vals.forEach(function (v, i) { a.css(pre + i, 'height', on ? (100 * v / max).toFixed(1) + '%' : '0%'); });
  };
  var mView = function (a, k) {
    var on = ['obv-m-k0'];
    if (k >= 3) on.push('obv-m-k1');
    if (k >= 4) on.push('obv-m-k2');
    if (k >= 1 && k <= 6) on.push('obv-m-n');
    if (k >= 7) on.push('obv-m-lab');
    if (k >= 8) on.push('obv-m-moral');
    mPaint(a, on);
    mFill(a, 'obv-m-c', M_CNT, 1420, true);
    mFill(a, 'obv-m-g', M_GAUGE, 18, k >= 3);
    mFill(a, 'obv-m-h', M_H, 620, k >= 4);
    a.text('obv-m-cd', k >= 1 ? 'rate: ' + M_RATE.join(' · ') + ' req/s' : 'total since start');
    a.text('obv-m-gd', 'now <b>' + M_GAUGE[4] + '</b> · max <b>18</b>');
    a.text('obv-m-hd', k >= 5 ? 'cumulative: ' + M_CUM.join(' · ') : 'requests per bucket');
    M_H.forEach(function (c, i) {
      a.rm('obv-m-h' + i, 'hot ok');
      if (k >= 5 && i === M_P95) a.add('obv-m-h' + i, 'hot');
      if (k >= 6 && i === M_P99) a.add('obv-m-h' + i, 'hot');
    });
    a.text('obv-m-hp', k >= 6 ? 'p95 ≤ <b>500 ms</b> · p99 ≤ <b>1,000 ms</b>' : k >= 5 ? 'p95 ≤ <b>500 ms</b>' : '');
    if (k === 1) note(a, 'obv-m-n', 'blue', 'A counter only goes up. Its value is not interesting; its <b>rate</b> is: (1,090 − 1,000) ÷ 15 s = <b>6 requests per second</b>.');
    if (k === 2) note(a, 'obv-m-n', 'amber', 'If the process restarts, the counter drops back to 0. Rate functions treat that drop as a <b>reset</b>, not as negative traffic.');
    if (k === 3) note(a, 'obv-m-n', 'green', 'A gauge goes up and down: requests in flight, queue length, memory in use. You read its <b>current</b> value, or its max over a window.');
    if (k === 4) note(a, 'obv-m-n', 'purple', 'A histogram sorts each request into a <b>bucket</b> by duration: 620 took 100 ms or less, 240 took up to 250 ms, and so on.');
    if (k === 5) note(a, 'obv-m-n', 'red', 'Buckets are stored <b>cumulative</b> (“le” = less than or equal). Request number 950 of 1,000 falls in le=500, so <b>p95 ≤ 500 ms</b>.');
    if (k === 6) note(a, 'obv-m-n', 'red', 'Request 990 falls in le=1000, so <b>p99 ≤ 1 s</b>. The answer is a bucket edge: choose bucket edges near your targets.');
  };
  S.push({
    level: 'core', id: 'obv-metrics', title: 'Counters, Gauges and Histograms', pillar: 'Metrics', file: 'metrics.py',
    tag: 'Metrics are cheap numbers over time. Know the three kinds: a <b>counter</b> becomes a rate, a <b>gauge</b> is a level, a <b>histogram</b> gives percentiles.',
    code: [
      '# Three kinds of metric · one sample every 15 s',
      'requests_total = [1000, 1090, 1180, 1300, 1420]  # counter',
      'pairs = zip(requests_total, requests_total[1:])',
      'rate = [(b - a) / 15 for a, b in pairs]',
      'print(rate)  # [6.0, 6.0, 8.0, 8.0] requests per second',
      'in_flight = [12, 18, 9, 15, 11]  # gauge',
      'print(in_flight[-1], max(in_flight))  # 11 18',
      'BUCKETS = [100, 250, 500, 1000, "+Inf"]  # le, ms',
      'counts = [620, 240, 90, 40, 10]  # per bucket',
      'cum, total = [], 0',
      'for c in counts:',
      '    total += c',
      '    cum.append(total)  # 620 860 950 990 1000',
      'def pct(p):  # p in percent',
      '    rank = p * cum[-1] / 100',
      '    return next(b for b, c in zip(BUCKETS, cum) if c >= rank)',
      'print(pct(95), pct(99))  # 500 1000',
      '# one series per label set:',
      '# http_requests_total{route="/pay", status="502"}'
    ].join('\n'),
    html:
      M_CARDS.map(function (c, k) {
        return I('obv-m-k' + k, 15 + k * 263, 46, '<div class="hd">' + c[0] + '</div><div class="obv-k">' + c[1] + '</div>' + mBars(c[2], c[3]) +
          '<div class="obv-s obv-md" id="' + c[2] + 'd"></div>' + (k === 2 ? '<div class="obv-s obv-md" id="obv-m-hp"></div>' : ''), { w: 244, h: 250, cls: 'card obv-tile ' + c[4] + ' hidden' });
      }).join('') +
      noteBox('obv-m-n', 15, 308, 770) +
      I('obv-m-lab', 15, 308, '<div class="obv-mono">http_requests_total{route="/pay", status="502"}</div><div class="obv-s">Labels split one metric into many <b>time series</b>: each unique set of label values is stored as its own line.</div>', { w: 770, cls: 'card amber hidden' }) +
      moral('obv-m-moral', 'Counter → rate · gauge → level · histogram → percentiles'),
    steps: build([
      [[1], 'A <b>counter</b> counts things that only go up: total requests served since the process started.'],
      [[2, 3, 4], 'You almost always chart its <b>rate</b>: the change divided by the time between samples.'],
      [[2, 3], 'Counters reset to zero when a process restarts. Good tools detect the drop and keep the rate correct.'],
      [[5, 6], 'A <b>gauge</b> is a value that goes up and down, like requests in flight right now.'],
      [[7, 8], 'A <b>histogram</b> counts requests into duration buckets, so you can see the spread, not just one number.'],
      [[9, 10, 11, 12, 13, 14, 15, 16], 'Add the buckets up to get cumulative counts, then find the bucket that holds the 95th percentile.', 4000],
      [[16], 'p99 works the same way. Percentiles from histograms are only as precise as the bucket edges.'],
      [[17, 18], '<b>Labels</b> such as route and status split a metric into separate series you can filter and group.'],
      [[0], 'Pick the right kind of metric, and each question becomes a simple query.']
    ], mView)
  });

  /* ======================= 4. Traces and spans ======================= */
  /* name, parent index, start ms, duration ms, depth, tone */
  var T_SP = [
    ['checkout', -1, 0, 1240, 0, 'blue'], ['auth.verify', 0, 10, 40, 1, 'purple'], ['cart.load', 0, 60, 90, 1, 'green'],
    ['db.select_cart', 2, 70, 70, 2, 'amber'], ['payment.charge', 0, 160, 1020, 1, 'blue'], ['gateway.post', 4, 180, 960, 2, 'gray'],
    ['email.queue', 0, 1190, 30, 1, 'purple']];
  var tSelf = function (i) { return T_SP[i][3] - sum(T_SP.filter(function (c) { return c[1] === i; }).map(function (c) { return c[3]; })); };
  var T_SLOW = range(T_SP.length).reduce(function (b, i) { return tSelf(i) > tSelf(b) ? i : b; }, 0);
  var T_SHARE = Math.round(100 * T_SP[T_SLOW][3] / T_SP[0][3]);
  if (T_SLOW !== 5 || tSelf(5) !== 960 || T_SHARE !== 77 || tSelf(4) !== 60 ||
    T_SP.some(function (s) { return s[1] >= 0 && s[2] + s[3] > T_SP[s[1]][2] + T_SP[s[1]][3]; })) throw new Error('obv-traces: data');
  var T_X = 210, T_K = 550 / 1240;
  var tS = ids('obv-t-s', T_SP.length), tN = ids('obv-t-n', T_SP.length);
  var tPaint = painter(tS.concat(tN, ['obv-t-ax', 'obv-t-tp', 'obv-t-n', 'obv-t-moral']));
  var T_REVEAL = [[0], [1, 2], [3], [4, 5], [6]];
  var tView = function (a, k) {
    var on = ['obv-t-ax'];
    T_REVEAL.forEach(function (g, r) { if (k >= r) g.forEach(function (i) { on.push('obv-t-s' + i, 'obv-t-n' + i); }); });
    if (k === 5) on.push('obv-t-tp');
    if (k >= 6 && k <= 7) on.push('obv-t-n');
    if (k >= 8) on.push('obv-t-moral');
    tPaint(a, on);
    T_SP.forEach(function (s, i) {
      var t = s[5];
      if (k >= 6 && i === T_SLOW) t = 'red';
      if (k === 7 && i === 4) t = 'amber';
      tone(a, ['obv-t-s' + i, 'obv-t-n' + i], t);
      a.rm('obv-t-s' + i, 'glow');
      if ((k >= 6 && i === T_SLOW) || (k === 7 && i === 4)) a.add('obv-t-s' + i, 'glow');
    });
    if (k === 5 && !a.instant) { a.send('obv-t-s0', 'obv-t-s4', 'traceparent'); }
    if (k === 6) note(a, 'obv-t-n', 'red', '<b>gateway.post</b>: 960 ms of the 1,240 ms request = <b>' + T_SHARE + '%</b>. The slow part is the call to the external payment gateway.');
    if (k === 7) note(a, 'obv-t-n', 'amber', '<b>Self time</b> = a span’s duration minus its children. payment.charge lasts 1,020 ms but does only <b>' + tSelf(4) + ' ms</b> of its own work; the rest is waiting.');
  };
  S.push({
    level: 'core', id: 'obv-traces', title: 'Traces and Spans', pillar: 'Traces', file: 'trace.py',
    tag: 'A <b>trace</b> follows one request through every service. Its <b>spans</b> show what ran, in what order, and where the time went.',
    code: [
      '# GET /checkout · one trace · times in ms',
      'SPANS = [  # name, parent, start, duration',
      '  ("checkout", None, 0, 1240),',
      '  ("auth.verify", "checkout", 10, 40),',
      '  ("cart.load", "checkout", 60, 90),',
      '  ("db.select_cart", "cart.load", 70, 70),',
      '  ("payment.charge", "checkout", 160, 1020),',
      '  ("gateway.post", "payment.charge", 180, 960),',
      '  ("email.queue", "checkout", 1190, 30)]',
      'def self_time(s):  # own work = duration minus children',
      '    kids = sum(c[3] for c in SPANS if c[1] == s[0])',
      '    return s[3] - kids',
      'slow = max(SPANS, key=self_time)',
      'print(slow[0], self_time(slow))  # gateway.post 960',
      'print(round(100 * slow[3] / SPANS[0][3]))  # 77 (%)',
      'print(self_time(SPANS[4]))  # 60: payment mostly waits',
      '# header: traceparent: 00-<trace id>-<span id>-01'
    ].join('\n'),
    html:
      I('obv-t-ax', T_X, 40, [0, 400, 800, 1200].map(function (v) {
        return '<span class="obv-tick" style="left:' + Math.round(v * T_K) + 'px">' + comma(v) + ' ms</span>';
      }).join(''), { w: 560, h: 20, cls: 'obv-axis hidden' }) +
      T_SP.map(function (s, i) {
        return I('obv-t-n' + i, 20 + s[4] * 14, 74 + i * 38, '<b>' + s[0] + '</b> <span class="obv-dur">' + comma(s[3]) + ' ms</span>', { cls: 'obv-sname hidden' }) +
          I('obv-t-s' + i, T_X + Math.round(s[2] * T_K), 70 + i * 38, '', { w: Math.max(6, Math.round(s[3] * T_K)), h: 24, cls: 'obv-span hidden' });
      }).join('') +
      I('obv-t-tp', 20, 340, 'traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01', { cls: 'chip blue hidden' }) +
      noteBox('obv-t-n', 20, 340, 760) +
      moral('obv-t-moral', 'Follow the request, then look for the longest self time'),
    steps: build([
      [[1, 2], 'One customer clicks “buy”. The top span is the whole request, as the web service saw it: <b>1,240 ms</b>.'],
      [[3, 4], 'Each unit of work becomes a <b>span</b> with a start time, a duration and a parent. Auth and cart run first.'],
      [[5], 'Spans nest. The database query is a <b>child</b> of cart.load, drawn under it.'],
      [[6, 7], 'Then the payment service runs, and it calls an <b>external gateway</b>.'],
      [[8], 'Last, an email is put on a queue. The waterfall now shows the whole request.'],
      [[16], 'How do spans from different services join one trace? Each call carries the trace id in a header: the W3C <b>traceparent</b>.'],
      [[9, 10, 11, 12, 13, 14], 'Now find the slow part. One span is most of the request: the gateway call.', 4000],
      [[15], 'Check <b>self time</b> too: a long parent span may only be waiting on a slow child.', 4000],
      [[12, 13], 'A waterfall turns “checkout is slow” into “the gateway call is slow”.']
    ], tView)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'obv-why': {
      facts: [['Monitoring', 'Watching known signals (CPU, errors, uptime) against thresholds you chose in advance'],
        ['Observability', 'How well you can explain any system state from the data it emits, including questions nobody planned'],
        ['Telemetry', 'The data a system sends about itself: logs, metrics, traces (and, more and more, profiles)'],
        ['High-cardinality field', 'A field with many values (user id, app version, order id) that lets you slice data finely']],
      pitfalls: ['Treating “all dashboards green” as proof users are happy; host metrics miss many user-facing problems.',
        'Collecting only averages, which hide the small group of users who suffer.',
        'Adding fields only after an incident — by then the data you needed is gone.'],
      uses: ['Finding that one app version, region or customer tier is slow after a release.',
        'Answering “is it us or the provider?” during an incident in minutes instead of hours.'],
      interview: [{ q: 'What is the difference between monitoring and observability?', a: 'Monitoring checks known failure signs with predefined dashboards and alerts. Observability means the telemetry is rich enough (structured events, traces, many fields) to investigate new, unexpected questions without deploying new code. You need both.' }]
    },
    'obv-logs': {
      facts: [['Structured log', 'A log line with named fields, usually one JSON object per line'],
        ['Log level', 'DEBUG, INFO, WARN, ERROR (some add TRACE and FATAL); sets how important an event is'],
        ['Correlation id', 'A request or trace id written on every line, so you can follow one request'],
        ['Retention', 'How long logs are kept; long retention of high-volume logs is a major cost']],
      pitfalls: ['Logging personal data (names, emails, card numbers, tokens) — mask or drop it at the source.',
        'Using ERROR for things that are not failures, so real errors get lost in noise.',
        'Leaving DEBUG on in production: huge volume and cost for little value.',
        'Different field names in each service (userId, user_id, uid) — agree on one schema.'],
      uses: ['Counting failures by route, customer or version during an incident.',
        'Audit trails: who did what and when, with a fixed set of fields.'],
      interview: [{ q: 'Why prefer structured logs over plain text?', a: 'Named fields can be indexed, filtered and aggregated reliably (level = ERROR, route = /pay) without fragile regex. They also make it easy to add context such as trace ids and to apply consistent masking of sensitive data.' }]
    },
    'obv-metrics': {
      facts: [['Counter', 'Only increases (resets on restart); chart it as a rate'],
        ['Gauge', 'Can go up or down; read the current value, min or max'],
        ['Histogram', 'Counts observations into buckets; used to estimate percentiles and can be merged across servers'],
        ['Time series', 'One metric name plus one set of label values, sampled over time']],
      pitfalls: ['Charting a raw counter, which just climbs forever, instead of its rate.',
        'Using a gauge for something you need to count (you miss what happened between samples).',
        'Choosing histogram buckets far from your latency target, so p95 is only known as “somewhere under 5 s”.'],
      uses: ['Request rate, error rate and latency percentiles per service.',
        'Queue depth, memory in use and connection-pool usage as gauges.'],
      interview: [{ q: 'Why are histograms better than pre-computed percentiles from each server?', a: 'Percentiles cannot be averaged across servers, but histogram bucket counts can be added. You merge the buckets from every server and then compute an accurate overall percentile.' }]
    },
    'obv-traces': {
      facts: [['Trace', 'All spans of one request, sharing one trace id'],
        ['Span', 'One timed operation with a name, start, duration, parent and attributes'],
        ['Context propagation', 'Passing trace id and span id between services, e.g. in the W3C traceparent header'],
        ['Self time', 'A span’s duration minus the time spent in its child spans']],
      pitfalls: ['Missing propagation in one service (a queue or an old library), which splits the trace in two.',
        'Blaming a parent span that is only waiting on a slow child.',
        'Putting large payloads or personal data into span attributes.'],
      uses: ['Finding which downstream call makes an endpoint slow.',
        'Seeing retries, fan-out and N+1 query patterns that logs alone hide.'],
      interview: [{ q: 'How does a trace connect spans across services?', a: 'Each outgoing call carries the trace context (trace id, parent span id, sampling flag) in headers such as W3C traceparent. The receiving service creates its spans as children of that parent, so the backend can assemble one tree.' }]
    }
  });
})();
