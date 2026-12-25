/* Site Reliability Engineering track: Intermediate lessons (level 'mid'):
 * the four golden signals, alerting on SLO burn rate, toil and automation, healthy on-call.
 * Stage is 800 x 450 px. Notes panel; step `line` values are 0-indexed note lines.
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Companies and people are fictional. Shared styles: core.css; this level: intermediate.css (prefix tsre-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var fmt = function (s) { var args = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="tsre-li">' + h + '</div>'; };
  var side = function (a, id, h, lines) { a.text(id, hd(h) + lines.map(li).join('')); };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral tsre-moral hidden' }); };
  var check = function (ok, name) { if (!ok) throw new Error('sre-data-' + name); };
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var S = [];

  /* ======================= 1. The four golden signals ======================= */
  var LAT = [82, 90, 95, 88, 101, 97, 110, 93, 85, 99, 104, 91, 87, 96, 108, 92, 89, 100, 1450, 2100];
  var LAT_S = LAT.slice().sort(function (x, y) { return x - y; });
  var pct = function (q) { return LAT_S[Math.ceil(q / 100 * LAT_S.length) - 1]; };
  var AVG = sum(LAT) / LAT.length, P50 = pct(50), P95 = pct(95), P99 = pct(99);
  check(LAT.length === 20 && Math.round(AVG) === 263 && P50 === 95 && P95 === 1450 && P99 === 2100, 'golden-lat');
  var TRAF = [600, 640, 700, 820, 1000, 1150, 1200, 1180];
  var ERR_EXP = 90, ERR_IMP = 30, REQ_MIN = 60000;
  check(Math.round(100000 * (ERR_EXP + ERR_IMP) / REQ_MIN) === 200, 'golden-err');
  /* saturation: resource, % used */
  var SAT = [['CPU', 58], ['Memory', 71], ['DB connections', 92], ['Disk', 40]];
  var SAT_MAX = SAT.reduce(function (m, s) { return s[1] > m[1] ? s : m; });
  check(SAT.indexOf(SAT_MAX) === 2, 'golden-sat');
  var GS = [['Latency', 'blue'], ['Traffic', 'green'], ['Errors', 'red'], ['Saturation', 'amber']];
  var E_T = ids('tsre-e-t', 4), E_H = ids('tsre-e-h', 20), E_TR = ids('tsre-e-r', 8), E_SA = ids('tsre-e-s', 4);
  var base = 330, hk = 0.1;
  var E_ALL = E_T.concat(E_H, E_TR, E_SA, ['tsre-e-svc', 'tsre-e-avg', 'tsre-e-pl', 'tsre-e-hc', 'tsre-e-rc', 'tsre-e-err', 'tsre-e-sc', 'tsre-e-sym', 'tsre-e-cau', 'tsre-e-side', 'tsre-e-moral']);
  var E_W = ['tsre-e-w0', 'tsre-e-w1'];
  var tiles = function (a, on, vals) {
    GS.forEach(function (g, k) {
      a.text('tsre-e-t' + k, '<b>' + g[0] + '</b><small>' + (vals[k] || '…') + '</small>');
      if (on.indexOf(k) >= 0) a.add('tsre-e-t' + k, 'tsre-on'); else a.rm('tsre-e-t' + k, 'tsre-on');
    });
  };
  var V_ALL = ['p99 ' + num(P99) + ' ms', num(TRAF[7]) + ' req/s', '0.2% failing', 'DB conn. 92%'];
  S.push({
    level: 'mid', id: 'golden-signals', title: 'The Four Golden Signals', pillar: 'Monitoring', file: 'signals.md',
    tag: 'Watch <b>latency, traffic, errors and saturation</b>; read latency as percentiles, not averages.',
    code: [
      '# The four golden signals',
      'Latency · traffic · errors · saturation',
      '',
      '# Latency: how long requests take',
      'The average hides the slow tail',
      'Use percentiles: p50, p95, p99',
      'Track failed requests’ latency separately',
      '',
      '# Traffic: how much demand',
      'Requests per second, sessions, messages',
      '',
      '# Errors: how many requests fail',
      'Explicit (HTTP 5xx) and implicit (wrong or too slow)',
      '',
      '# Saturation: how full the system is',
      'The most constrained resource matters most',
      'Act before it reaches 100%',
      '',
      '# Symptoms vs causes',
      'Alert on symptoms users feel',
      'Use causes (CPU, disk) on dashboards to debug'
    ].join('\n'),
    html: svg(wire('tsre-e-w0', 'M 40 ' + Math.round(base - AVG * hk) + ' L 480 ' + Math.round(base - AVG * hk), { cls: 'tsre-wamber dashed', marker: 'none' }) +
      wire('tsre-e-w1', 'M 50 ' + (base - 20) + ' ' + TRAF.map(function (v, k) { return 'L ' + (60 + k * 58) + ' ' + Math.round(base - v * 0.15); }).join(' ').slice(1), { cls: 'tsre-wgreen', marker: 'none' })) +
      GS.map(function (g, k) { return I('tsre-e-t' + k, 30 + k * 120, 24, '', { w: 110, h: 54, cls: 'tsre-node ' + g[1] + ' hidden' }); }).join('') +
      I('tsre-e-svc', 150, 160, '<b>Kumo Video API</b><small>fictional streaming service</small>', { w: 220, h: 70, cls: 'tsre-node gray hidden' }) +
      I('tsre-e-hc', 30, 96, '20 requests, sorted · bar height = time', { w: 460, cls: 'tsre-cap hidden' }) +
      LAT_S.map(function (v, k) {
        var h = Math.max(4, Math.round(v * hk));
        return I('tsre-e-h' + k, 40 + k * 22, base - h, k >= 18 ? '<span class="' + (k === 18 ? 'tsre-sl' : 'tsre-sc') + '">' + num(v) + '</span>' : '', { w: 16, h: h, cls: 'tsre-col ' + (k >= 18 ? 'red' : 'blue') + ' tsre-thin hidden' });
      }).join('') +
      I('tsre-e-avg', 40, Math.round(base - AVG * hk) - 24, fmt('average {0} ms: nobody had this', Math.round(AVG)), { w: 250, cls: 'tsre-ax tsre-amb hidden' }) +
      I('tsre-e-pl', 40, 340, fmt('p50 <b>{0} ms</b> · p95 <b>{1} ms</b> · p99 <b>{2} ms</b>', P50, num(P95), num(P99)), { w: 440, cls: 'tsre-tag blue hidden' }) +
      I('tsre-e-rc', 30, 96, 'Requests per second, last 8 hours', { w: 460, cls: 'tsre-cap hidden' }) +
      TRAF.map(function (v, k) { return I('tsre-e-r' + k, 60 + k * 58 - 24, Math.round(base - v * 0.15) - 26, num(v), { w: 48, cls: 'tsre-ax tsre-c hidden' }); }).join('') +
      I('tsre-e-err', 30, 100, hd('Errors in the last minute') +
        '<div class="field"><i>explicit: HTTP 5xx</i><b>' + ERR_EXP + '</b></div>' +
        '<div class="field"><i>implicit: 200 OK but empty video list</i><b>' + ERR_IMP + '</b></div>' +
        '<div class="field"><i>out of</i><b>' + num(REQ_MIN) + ' requests</b></div>' +
        '<div class="field tsre-hl"><i>error rate</i><b>0.2%</b></div>', { w: 460, cls: 'card red hidden' }) +
      I('tsre-e-sc', 30, 100, 'How full is each resource?', { w: 460, cls: 'tsre-cap hidden' }) +
      SAT.map(function (s, k) {
        return I('tsre-e-s' + k, 30, 134 + k * 50, '<i>' + s[0] + '</i><span style="width:' + Math.round(s[1] * 2.6) + 'px"></span><b>' + s[1] + '%</b>', { w: 460, h: 36, cls: 'tsre-gauge ' + (s[1] >= 90 ? 'red' : s[1] >= 70 ? 'amber' : 'green') + ' hidden' });
      }).join('') +
      I('tsre-e-sym', 30, 110, hd('Symptoms → page someone') + li('p99 over 1 s for 10 min') + li('error rate burning the budget'), { w: 220, cls: 'card red hidden' }) +
      I('tsre-e-cau', 270, 110, hd('Causes → dashboards') + li('CPU at 85%') + li('one disk 90% full') + li('GC pauses'), { w: 220, cls: 'card gray hidden' }) +
      I('tsre-e-side', 530, 100, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-e-moral', 10, 396, 510, 'Four signals, read as users feel them'),
    steps: [
      { line: [0, 1], say: 'Four signals describe almost any user-facing service: <b>latency, traffic, errors and saturation</b>.', run: function (a) {
        side(a, 'tsre-e-side', 'Golden signals', ['From Google’s SRE book.', 'If you can watch only four things, watch these.']);
        tiles(a, [], []);
        paint(a, E_ALL, E_T.join(' ') + ' tsre-e-svc tsre-e-side'); wires(a, E_W, '');
      }, wait: 3600 },
      { line: [3, 4], say: fmt('Latency of 20 requests: most take about 90 ms, two take over a second. The average, {0} ms, describes <b>nobody</b>.', Math.round(AVG)), run: function (a) {
        side(a, 'tsre-e-side', 'Averages lie', ['Two slow requests pull the mean far up.', 'And it still hides how bad the slow ones are.']);
        tiles(a, [0], ['avg ' + Math.round(AVG) + ' ms']);
        paint(a, E_ALL, E_T.concat(E_H).join(' ') + ' tsre-e-hc tsre-e-avg tsre-e-side'); wires(a, E_W, 'tsre-e-w0');
      }, wait: 4000 },
      { line: [5, 6], say: fmt('Percentiles tell the truth: half are under {0} ms (p50), but 1 in 20 users waits {1} ms or more (p95).', P50, num(P95)), run: function (a) {
        side(a, 'tsre-e-side', 'Percentiles', ['p99 = 99% of requests are this fast or faster.', 'Busy users hit the tail many times a day.']);
        tiles(a, [0], ['p99 ' + num(P99) + ' ms']);
        paint(a, E_ALL, E_T.concat(E_H).join(' ') + ' tsre-e-hc tsre-e-pl tsre-e-side'); wires(a, E_W, '');
        a.flash('tsre-e-h18 tsre-e-h19');
      }, wait: 4000 },
      { line: [8, 9], say: fmt('<b>Traffic</b> is demand: requests per second rose from {0} to {1} this evening.', TRAF[0], num(TRAF[6])), run: function (a) {
        side(a, 'tsre-e-side', 'Traffic', ['Context for every other signal.', 'A drop to zero can be worse than a spike.']);
        tiles(a, [1], ['p99 ' + num(P99) + ' ms', num(TRAF[7]) + ' req/s']);
        paint(a, E_ALL, E_T.concat(E_TR).join(' ') + ' tsre-e-rc tsre-e-side'); wires(a, E_W, 'tsre-e-w1');
      }, wait: 3600 },
      { line: [11, 12], say: '<b>Errors</b> include implicit ones: a 200 OK with an empty video list is still a failure for the user.', run: function (a) {
        side(a, 'tsre-e-side', 'Errors', ['Explicit: status codes.', 'Implicit: wrong content, or slower than the SLO allows.']);
        tiles(a, [2], V_ALL.slice(0, 3));
        paint(a, E_ALL, E_T.join(' ') + ' tsre-e-err tsre-e-side'); wires(a, E_W, '');
      }, wait: 3800 },
      { line: [14, 15, 16], say: fmt('<b>Saturation</b> is how full the system is. Here the limit is not CPU but <b>{0}</b> at {1}%.', SAT_MAX[0], SAT_MAX[1]), run: function (a) {
        side(a, 'tsre-e-side', 'Saturation', ['Watch the most constrained resource.', 'Latency often rises before it hits 100%.']);
        tiles(a, [3], V_ALL);
        paint(a, E_ALL, E_T.concat(E_SA).join(' ') + ' tsre-e-sc tsre-e-side'); wires(a, E_W, '');
        a.flash('tsre-e-s2');
      }, wait: 3800 },
      { line: [18, 19, 20], say: 'Page people on <b>symptoms</b> users feel; keep causes such as CPU on dashboards for debugging.', run: function (a) {
        side(a, 'tsre-e-side', 'Symptoms vs causes', ['High CPU with happy users is not an emergency.', 'Causes help you find why a symptom happened.']);
        tiles(a, [0, 2], V_ALL);
        paint(a, E_ALL, E_T.join(' ') + ' tsre-e-sym tsre-e-cau tsre-e-side'); wires(a, E_W, '');
      }, wait: 3800 },
      { line: [0, 1], say: 'Put the four signals on one screen per service, and you can answer “is it broken, and how?” in seconds.', run: function (a) {
        side(a, 'tsre-e-side', 'One screen', ['Same layout for every service.', 'Newcomers on call learn one picture.']);
        tiles(a, [0, 1, 2, 3], V_ALL);
        paint(a, E_ALL, E_T.join(' ') + ' tsre-e-svc tsre-e-side tsre-e-moral'); wires(a, E_W, '');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Alerting on burn rate ======================= */
  var F_SLO = 99.9, F_BUD = 100 - F_SLO, F_H = 30 * 24;
  var burn = function (errPct) { return Math.round(10 * errPct / F_BUD) / 10; };
  /* [burn rate, window hours, budget spent %, action] */
  var F_RULE = [[14.4, 1, 0, 'page'], [6, 6, 0, 'page'], [1, 72, 0, 'ticket']];
  F_RULE.forEach(function (r) { r[2] = Math.round(1000 * r[0] * r[1] / F_H) / 10; });
  check(burn(1.44) === 14.4 && F_RULE[0][2] === 2 && F_RULE[1][2] === 5 && F_RULE[2][2] === 10, 'burn');
  var F_PAGES = [35, 3];
  /* chart: x hours 0..72 over 40..480, y budget left 100..0 over 90..330 */
  var fx = function (h) { return Math.round(40 + h * 440 / 72); }, fy = function (p) { return Math.round(330 - p * 2.4); };
  var F_LINES = [14.4, 6, 1].map(function (b) {
    var end = Math.min(72, F_H / b), left = 100 - 100 * b * end / F_H;
    return 'M ' + fx(0) + ' ' + fy(100) + ' L ' + fx(end) + ' ' + fy(left);
  });
  var F_ALL = ['tsre-f-noise', 'tsre-f-th', 'tsre-f-def', 'tsre-f-ax', 'tsre-f-a0', 'tsre-f-a1', 'tsre-f-l0', 'tsre-f-l1', 'tsre-f-l2', 'tsre-f-rules', 'tsre-f-mw', 'tsre-f-res', 'tsre-f-side', 'tsre-f-moral'];
  var F_W = ['tsre-f-w0', 'tsre-f-w1', 'tsre-f-w2'];
  var F_CH = 'tsre-f-ax tsre-f-a0 tsre-f-a1';
  var rules = function (a, on) {
    a.text('tsre-f-rules', hd('Alert rules · 99.9% SLO, 30 days') + F_RULE.map(function (r, k) {
      return '<div class="field' + (on.indexOf(k) >= 0 ? ' tsre-hl' : '') + '"><i>' + fmt('burn {0}× for {1} h', r[0], r[1]) + '</i><b>' + fmt('{0}% of budget → {1}', r[2], r[3]) + '</b></div>';
    }).join(''));
  };
  S.push({
    level: 'mid', id: 'burn-rate-alerts', title: 'Alerting on SLO Burn Rate', pillar: 'Alerting', file: 'alerts.md',
    tag: 'Page a person only when the <b>error budget is burning fast</b>; slow burns become tickets.',
    code: [
      '# Bad alerts',
      'CPU > 80% at 3 a.m., users fine → noise',
      'errors > 0.1% for 1 min → flaps, or misses slow leaks',
      '',
      '# Burn rate',
      'burn rate = error rate ÷ (1 − SLO)',
      '1× spends the budget exactly over the window',
      '1.44% errors on a 99.9% SLO → 14.4×',
      '',
      '# Rules (30-day budget)',
      '14.4× for 1 h = 2% of budget → page',
      '6× for 6 h = 5% of budget → page',
      '1× for 3 days = 10% of budget → ticket',
      '',
      '# Two windows per rule',
      'Long window proves it matters',
      'Short window (e.g. 5 min) proves it is still happening',
      '',
      '# Every page must be',
      'urgent · user-facing · actionable'
    ].join('\n'),
    html: svg(F_LINES.map(function (d, k) { return wire('tsre-f-w' + k, d, { cls: ['tsre-wred', 'tsre-wamber', 'tsre-wblue'][k], marker: 'none' }); }).join('')) +
      I('tsre-f-noise', 30, 40, hd('Pages last week: ' + F_PAGES[0]) + '<div class="row">' + range(F_PAGES[0]).map(function (k) {
        return '<span class="tsre-pg' + (k % 7 === 3 ? ' tsre-real' : '') + '">' + (k % 7 === 3 ? '!' : '·') + '</span>';
      }).join('') + '</div>' + li('only 5 had real user impact'), { w: 460, cls: 'card red hidden' }) +
      I('tsre-f-th', 30, 250, hd('Static threshold: errors &gt; 0.1% for 1 min') + li('a 2-minute blip pages someone; a slow leak at 0.09% never does'), { w: 460, cls: 'card amber hidden' }) +
      I('tsre-f-def', 30, 40, hd('Burn rate') + '<div class="tsre-big">1.44% ÷ (100% − 99.9%) = <b>14.4×</b></div>' + li('14.4× faster than “spend it all in 30 days”'), { w: 460, cls: 'card blue hidden' }) +
      I('tsre-f-ax', 40, 330, '', { w: 440, h: 2, cls: 'tsre-axis hidden' }) +
      I('tsre-f-a0', 44, 74, 'budget left', { w: 120, cls: 'tsre-ax hidden' }) +
      I('tsre-f-a1', 380, 338, '72 hours', { w: 100, cls: 'tsre-ax tsre-r hidden' }) +
      I('tsre-f-l0', fx(50) + 6, fy(0) - 30, '14.4×: gone in 50 h', { w: 160, cls: 'tsre-mark red tsre-l hidden' }) +
      I('tsre-f-l1', fx(60), fy(50) - 40, '6×', { w: 40, cls: 'tsre-mark amber tsre-l hidden' }) +
      I('tsre-f-l2', fx(52), fy(92) - 30, '1×: 10% in 3 days', { w: 150, cls: 'tsre-mark blue tsre-l hidden' }) +
      I('tsre-f-rules', 30, 40, '', { w: 470, cls: 'card gray hidden' }) +
      I('tsre-f-mw', 30, 210, hd('Two windows') + '<div class="field"><i>long: 1 h at 14.4×</i><b>it matters</b></div>' +
        '<div class="field"><i>short: last 5 min at 14.4×</i><b>still happening</b></div>' + li('after the fix, the alert clears within minutes'), { w: 470, cls: 'card blue hidden' }) +
      I('tsre-f-res', 30, 210, hd('Pages per week') + '<div class="row"><span class="chip red">before: ' + F_PAGES[0] + '</span><span class="chip green">after: ' + F_PAGES[1] + '</span></div>' +
        li('every page now means users are hurting'), { w: 470, cls: 'card green hidden' }) +
      I('tsre-f-side', 530, 100, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-f-moral', 10, 396, 510, 'Page on budget burn, not on every blip'),
    steps: [
      { line: [0, 1], say: fmt('Taro’s team got {0} pages last week, mostly CPU alerts at night with no user impact. People start to ignore pages.', F_PAGES[0]), run: function (a) {
        side(a, 'tsre-f-side', 'Alert fatigue', ['Noisy pages train people to ignore them.', 'Then the real one is missed.']);
        paint(a, F_ALL, 'tsre-f-noise tsre-f-side'); wires(a, F_W, '');
      }, wait: 3800 },
      { line: [2], say: 'A static error threshold is no better: short blips wake people up, and a slow leak below the line never alerts.', run: function (a) {
        side(a, 'tsre-f-side', 'Static thresholds', ['Too sensitive and too blind at the same time.', 'They ignore how much budget is really lost.']);
        paint(a, F_ALL, 'tsre-f-noise tsre-f-th tsre-f-side'); wires(a, F_W, '');
      }, wait: 3800 },
      { line: [4, 5, 6, 7], say: 'The <b>burn rate</b> says how fast you spend the error budget. 1.44% errors on a 99.9% SLO burns it 14.4 times too fast.', run: function (a) {
        side(a, 'tsre-f-side', 'Burn rate', ['1× = the budget lasts exactly the window.', '2× = it is gone in half the window.']);
        paint(a, F_ALL, 'tsre-f-def tsre-f-side'); wires(a, F_W, '');
      }, wait: 4000 },
      { line: [6], say: 'On a chart of budget left, the burn rate is the <b>slope</b>. A steep line needs a person now; a gentle one can wait.', run: function (a) {
        side(a, 'tsre-f-side', 'Slope = urgency', ['14.4× empties the budget in about 2 days.', '1× uses only 10% in 3 days.']);
        paint(a, F_ALL, F_CH + ' tsre-f-l0 tsre-f-l1 tsre-f-l2 tsre-f-side'); wires(a, F_W, F_W.join(' '));
      }, wait: 4000 },
      { line: [9, 10], say: 'Rule 1: if the burn rate is 14.4× over an hour, <b>2% of the month’s budget</b> is already gone. Page.', run: function (a) {
        side(a, 'tsre-f-side', 'Fast burn', ['14.4 × 1 h ÷ 720 h = 2%.', 'Something is badly broken right now.']);
        rules(a, [0]);
        paint(a, F_ALL, 'tsre-f-rules tsre-f-side'); wires(a, F_W, '');
      }, wait: 3800 },
      { line: [11], say: 'Rule 2: 6× over six hours spends <b>5%</b>. Still a page, but it catches slower problems.', run: function (a) {
        side(a, 'tsre-f-side', 'Medium burn', ['6 × 6 h ÷ 720 h = 5%.', 'A partial outage, or one region failing.']);
        rules(a, [1]);
        paint(a, F_ALL, 'tsre-f-rules tsre-f-side'); wires(a, F_W, '');
      }, wait: 3600 },
      { line: [12], say: 'Rule 3: 1× for three days spends <b>10%</b>. That is a ticket for working hours, not a 3 a.m. page.', run: function (a) {
        side(a, 'tsre-f-side', 'Slow burn', ['1 × 72 h ÷ 720 h = 10%.', 'A slow leak that static thresholds miss.']);
        rules(a, [2]);
        paint(a, F_ALL, 'tsre-f-rules tsre-f-side'); wires(a, F_W, '');
      }, wait: 3600 },
      { line: [14, 15, 16], say: 'Each rule checks <b>two windows</b>: the long one proves it matters, the short one proves it is still happening.', run: function (a) {
        side(a, 'tsre-f-side', 'Multiwindow', ['Without the short window, an alert keeps firing for an hour after the fix.', 'This pattern is described in Google’s SRE Workbook.']);
        rules(a, [0, 1, 2]);
        paint(a, F_ALL, 'tsre-f-rules tsre-f-mw tsre-f-side'); wires(a, F_W, '');
      }, wait: 4000 },
      { line: [18, 19], say: fmt('Result: {0} pages a week became {1}. Each page is <b>urgent, user-facing and actionable</b>.', F_PAGES[0], F_PAGES[1]), run: function (a) {
        side(a, 'tsre-f-side', 'Test every alert', ['Would I get out of bed for this?', 'If not, make it a ticket or delete it.']);
        rules(a, [0, 1, 2]);
        paint(a, F_ALL, 'tsre-f-rules tsre-f-res tsre-f-side tsre-f-moral'); wires(a, F_W, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Toil ======================= */
  var G_TEAM = 5, G_WEEK = 40, G_CAP = G_TEAM * G_WEEK;
  /* [task, hours per week, hours to automate, fix] */
  var G_T = [['Deploy by hand', 30, 160, 'pipeline'], ['Access requests', 24, 120, 'self-service'], ['Restart stuck jobs', 22, 44, 'fix the bug'],
    ['Disk cleanup', 18, 18, 'scheduled job'], ['Renew certificates', 16, 32, 'auto-renew']];
  var G_TOIL = sum(G_T.map(function (t) { return t[1]; }));
  var G_PCT = Math.round(100 * G_TOIL / G_CAP);
  var G_PAY = G_T.map(function (t) { return Math.round(10 * t[2] / t[1]) / 10; });
  var G_ORDER = range(5).sort(function (x, y) { return G_PAY[x] - G_PAY[y]; });
  var G_AFTER = 40, G_APCT = Math.round(100 * G_AFTER / G_CAP);
  check(G_TOIL === 110 && G_PCT === 55 && G_PAY[1] === 5 && G_ORDER[0] === 3 && G_APCT === 20, 'toil');
  /* cumulative hours, access requests: manual = 24 w ; automated = 120 build then 0 */
  var gx = function (w) { return Math.round(50 + w * 42); }, gy = function (h) { return Math.round(360 - h * 0.8); };
  var G_TRAITS = ['manual', 'repetitive', 'automatable', 'no lasting value', 'grows with the service'];
  var G_B = ids('tsre-g-b', 5), G_L = ids('tsre-g-l', 5), G_P = ids('tsre-g-p', 5);
  var G_ALL = G_B.concat(G_L, G_P, ['tsre-g-def', 'tsre-g-sort', 'tsre-g-wk', 'tsre-g-wt', 'tsre-g-we', 'tsre-g-wl', 'tsre-g-bc', 'tsre-g-pay', 'tsre-g-ax', 'tsre-g-c0', 'tsre-g-c1', 'tsre-g-x', 'tsre-g-pc', 'tsre-g-af', 'tsre-g-side', 'tsre-g-moral']);
  var G_W = ['tsre-g-w0', 'tsre-g-w1'];
  var week = function (a, toil) {
    a.css('tsre-g-wt', 'width', Math.round(440 * toil / G_CAP) + 'px');
    a.css('tsre-g-we', 'width', Math.round(440 * (G_CAP - toil) / G_CAP) + 'px');
    a.css('tsre-g-we', 'left', (40 + Math.round(440 * toil / G_CAP)) + 'px');
    a.text('tsre-g-wt', '<span>' + fmt('toil {0} h ({1}%)', toil, Math.round(100 * toil / G_CAP)) + '</span>');
    a.text('tsre-g-we', '<span>' + fmt('engineering {0} h', G_CAP - toil) + '</span>');
    tone(a, 'tsre-g-wt', toil > G_CAP / 2 ? 'red' : 'amber');
  };
  S.push({
    level: 'mid', id: 'toil', title: 'Toil and Automation', pillar: 'Toil', file: 'toil.md',
    tag: '<b>Toil</b> is manual, repetitive work that grows with the service; measure it and automate what pays back first.',
    code: [
      '# Toil',
      'Manual · repetitive · automatable',
      'No lasting value · grows with the service',
      '',
      '# Not toil',
      'Overhead: meetings, planning, training',
      'Engineering: work that removes future work',
      '',
      '# Measure it',
      'Team of 5 × 40 h = 200 h a week',
      'Toil 110 h = 55%: over the 50% cap',
      '',
      '# Payback = hours to automate ÷ hours saved per week',
      'Access requests: 120 h ÷ 24 h = 5 weeks',
      '',
      '# Order the work',
      'Shortest payback first',
      'Sometimes the fix is a bug fix, not a script',
      '',
      '# After one quarter',
      'Toil 40 h = 20%; time back for engineering'
    ].join('\n'),
    html: svg(wire('tsre-g-w0', 'M ' + gx(0) + ' ' + gy(0) + ' L ' + gx(10) + ' ' + gy(240), { cls: 'tsre-wred', marker: 'none' }) +
      wire('tsre-g-w1', 'M ' + gx(0) + ' ' + gy(0) + ' L ' + gx(0) + ' ' + gy(120) + ' L ' + gx(10) + ' ' + gy(120), { cls: 'tsre-wgreen', marker: 'none' })) +
      I('tsre-g-def', 30, 40, hd('Toil has these traits') + '<div class="row">' + G_TRAITS.map(function (t) { return '<span class="chip amber">' + t + '</span>'; }).join('') + '</div>' +
        li('The more traits a task has, the more it is toil.'), { w: 470, cls: 'card amber hidden' }) +
      I('tsre-g-sort', 30, 200, '<div class="tsre-cols">' +
        '<div><div class="hd">toil</div><span class="chip amber">reset passwords by hand</span><span class="chip amber">copy logs for a report</span></div>' +
        '<div><div class="hd">overhead</div><span class="chip gray">team meeting</span><span class="chip gray">training</span></div>' +
        '<div><div class="hd">engineering</div><span class="chip green">build a deploy pipeline</span><span class="chip green">fix a memory leak</span></div></div>', { w: 470, cls: 'card gray hidden' }) +
      I('tsre-g-wk', 40, 70, fmt('One team week: {0} people × {1} h = {2} h', G_TEAM, G_WEEK, G_CAP), { w: 440, cls: 'tsre-cap hidden' }) +
      I('tsre-g-wt', 40, 100, '', { w: 242, h: 40, cls: 'tsre-seg red hidden' }) +
      I('tsre-g-we', 282, 100, '', { w: 198, h: 40, cls: 'tsre-seg green hidden' }) +
      I('tsre-g-wl', 200, 146, '50% cap', { w: 120, cls: 'tsre-tag amber hidden' }) +
      I('tsre-g-bc', 30, 186, 'Toil hours per week', { w: 300, cls: 'tsre-cap hidden' }) +
      G_T.map(function (t, k) {
        return I('tsre-g-l' + k, 20, 212 + k * 34, t[0], { w: 150, h: 26, cls: 'tsre-blab hidden' }) +
          I('tsre-g-b' + k, 180, 212 + k * 34, '<span>' + t[1] + ' h</span>', { w: t[1] * 6, h: 26, cls: 'tsre-bar amber hidden' }) +
          I('tsre-g-p' + k, 420, 212 + k * 34, fmt('{0} wk', G_PAY[k]), { w: 90, h: 26, cls: 'tsre-blab tsre-pk hidden' });
      }).join('') +
      I('tsre-g-pay', 30, 40, hd('Payback') + '<div class="tsre-big">120 h to build ÷ 24 h saved a week = <b>5 weeks</b></div>', { w: 470, cls: 'card blue hidden' }) +
      I('tsre-g-ax', gx(0), gy(0), '', { w: 430, h: 2, cls: 'tsre-axis hidden' }) +
      I('tsre-g-c0', gx(7) + 8, gy(168) - 6, 'keep doing it by hand', { w: 170, cls: 'tsre-mark red tsre-l hidden' }) +
      I('tsre-g-c1', gx(6), gy(120) + 6, 'automate: 120 h once', { w: 170, cls: 'tsre-mark green tsre-l hidden' }) +
      I('tsre-g-x', gx(5) - 150, gy(120) - 40, 'break-even: week 5', { w: 140, cls: 'tsre-tag blue hidden' }) +
      I('tsre-g-pc', 400, 186, 'payback', { w: 100, cls: 'tsre-cap tsre-r hidden' }) +
      I('tsre-g-af', 30, 186, hd('After one quarter') + li('done in payback order: disk cleanup, stuck jobs, certificates, access, deploys') +
        li('toil fell from 110 h to 40 h a week'), { w: 470, cls: 'card green hidden' }) +
      I('tsre-g-side', 530, 100, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-g-moral', 10, 396, 510, 'Measure toil, then buy your time back'),
    steps: [
      { line: [0, 1, 2], say: '<b>Toil</b> is operational work that is manual, repetitive, automatable, has no lasting value and grows as the service grows.', run: function (a) {
        side(a, 'tsre-g-side', 'What toil is', ['Not “work I dislike”.', 'Toil is work a machine could do, done by a person, again and again.']);
        paint(a, G_ALL, 'tsre-g-def tsre-g-side'); wires(a, G_W, '');
      }, wait: 3800 },
      { line: [4, 5, 6], say: 'Meetings are <b>overhead</b>, not toil. Building a pipeline is <b>engineering</b>: it removes future work.', run: function (a) {
        side(a, 'tsre-g-side', 'Sort the work', ['Overhead is needed, just not operational.', 'Engineering leaves the system better than before.']);
        paint(a, G_ALL, 'tsre-g-def tsre-g-sort tsre-g-side'); wires(a, G_W, '');
      }, wait: 3800 },
      { line: [8, 9, 10], say: fmt('Mirai Bank’s (fictional) platform team logged a month of work: toil takes {0} of {1} hours a week, <b>{2}%</b>.', G_TOIL, G_CAP, G_PCT), run: function (a) {
        side(a, 'tsre-g-side', 'Measure first', ['Tag tickets and pages as toil for a few weeks.', 'Over 50% means no time to improve anything.']);
        week(a, G_TOIL);
        paint(a, G_ALL, 'tsre-g-wk tsre-g-wt tsre-g-we tsre-g-wl tsre-g-side'); wires(a, G_W, '');
      }, wait: 4000 },
      { line: [10], say: fmt('Five tasks make up all {0} hours. Deploying by hand alone costs {1} hours a week.', G_TOIL, G_T[0][1]), run: function (a) {
        side(a, 'tsre-g-side', 'Where it goes', ['Each task has a different fix.', 'Some need code, some need one bug fixed.']);
        week(a, G_TOIL);
        paint(a, G_ALL, G_B.concat(G_L).join(' ') + ' tsre-g-wk tsre-g-wt tsre-g-we tsre-g-wl tsre-g-bc tsre-g-side'); wires(a, G_W, '');
      }, wait: 3800 },
      { line: [12, 13], say: 'The <b>payback</b> of automation = hours to build it ÷ hours it saves each week. Self-service access pays back in 5 weeks.', run: function (a) {
        side(a, 'tsre-g-side', 'Payback', ['A simple way to compare tasks.', 'Add upkeep for the automation itself if it is large.']);
        paint(a, G_ALL, 'tsre-g-pay tsre-g-side'); wires(a, G_W, '');
      }, wait: 3800 },
      { line: [13], say: 'Plot total hours spent: the manual line keeps rising, the automated one is flat after the build. They cross at week 5.', run: function (a) {
        side(a, 'tsre-g-side', 'Break-even', ['Before week 5: automation costs more.', 'After week 5: every week is time won back.']);
        paint(a, G_ALL, 'tsre-g-pay tsre-g-ax tsre-g-c0 tsre-g-c1 tsre-g-x tsre-g-side'); wires(a, G_W, G_W.join(' '));
      }, wait: 4000 },
      { line: [15, 16, 17], say: fmt('Ranked by payback, <b>{0}</b> comes first ({1} week). Restarting stuck jobs is fixed by a bug fix, not a script.', G_T[G_ORDER[0]][0].toLowerCase(), G_PAY[G_ORDER[0]]), run: function (a) {
        side(a, 'tsre-g-side', 'Shortest payback first', ['Quick wins free time for the bigger ones.', 'Ask “why does this happen at all?” before automating it.']);
        week(a, G_TOIL);
        paint(a, G_ALL, G_B.concat(G_L, G_P).join(' ') + ' tsre-g-wk tsre-g-wt tsre-g-we tsre-g-wl tsre-g-bc tsre-g-pc tsre-g-side'); wires(a, G_W, '');
        a.flash('tsre-g-p' + G_ORDER[0]);
      }, wait: 4200 },
      { line: [19, 20], say: fmt('After one quarter, toil is down to {0} hours a week (<b>{1}%</b>). The time goes back into engineering.', G_AFTER, G_APCT), run: function (a) {
        side(a, 'tsre-g-side', 'Keep measuring', ['New toil appears as the service grows.', 'Review the numbers every quarter.']);
        week(a, G_AFTER);
        paint(a, G_ALL, 'tsre-g-wk tsre-g-wt tsre-g-we tsre-g-wl tsre-g-af tsre-g-side tsre-g-moral'); wires(a, G_W, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 4. Healthy on-call ======================= */
  var H_PEOPLE = 6;
  /* escalation: [who, minutes to ack before the next level] */
  var H_ESC = [['Primary', 5], ['Secondary', 10], ['Team lead', 0]];
  var H_ESC_T = H_ESC[0][1] + H_ESC[1][1];
  /* follow-the-sun (winter, UTC): [site, from, to, local offset] */
  var H_SUN = [['Tokyo', 23, 7, 9], ['London', 7, 15, 0], ['New York', 15, 23, -5]];
  var loc = function (h, off) { return ('0' + ((h + off + 24) % 24)).slice(-2) + ':00'; };
  check(loc(23, 9) === '08:00' && loc(7, 9) === '16:00' && loc(15, -5) === '10:00' && loc(23, -5) === '18:00' && H_ESC_T === 15, 'oncall-sun');
  var H_PG = [1, 2, 0, 1, 7, 2, 1, 0];
  var H_MAX = 2, H_OVER = H_PG.filter(function (v) { return v > H_MAX; }).length;
  check(H_OVER === 1 && H_PG.indexOf(7) === 4, 'oncall-load');
  var H_R = ids('tsre-h-r', H_PEOPLE), H_E = ids('tsre-h-e', 3), H_S = ids('tsre-h-s', 3), H_P = ids('tsre-h-p', 8);
  var H_ALL = H_R.concat(H_E, H_S, H_P, ['tsre-h-rc', 'tsre-h-sx', 'tsre-h-pr', 'tsre-h-alert', 'tsre-h-sc', 'tsre-h-pc', 'tsre-h-lim', 'tsre-h-ho', 'tsre-h-rb', 'tsre-h-care', 'tsre-h-jp', 'tsre-h-side', 'tsre-h-moral']);
  var H_W = ['tsre-h-w0', 'tsre-h-w1', 'tsre-h-w2'];
  var NAMES = ['Aiko', 'Ben', 'Chen', 'Daichi', 'Emi', 'Farid'];
  S.push({
    level: 'mid', id: 'on-call', title: 'Healthy On-Call', pillar: 'On-call', file: 'on-call.md',
    tag: 'On-call works when the <b>load is small, paths are clear</b> and people are not woken up for nothing.',
    code: [
      '# Rotation',
      '6 engineers, one-week shifts: on call 1 week in 6',
      'Primary answers; secondary is the backup',
      '',
      '# Escalation',
      'No ack in 5 min → secondary; 10 more → team lead',
      '',
      '# Follow the sun',
      'Three sites, 8 hours each, all in daytime',
      'Tokyo 08–16 JST · London 07–15 · New York 10–18 (winter)',
      '',
      '# Load',
      'Guideline: at most about 2 incidents per shift',
      'More → fix alerts and systems, not people',
      '',
      '# Handoff and runbooks',
      'Hand over open issues, noisy alerts, risky changes',
      'Every alert links to a runbook',
      '',
      '# Care for people',
      'Pay or time off for on-call, no heroes',
      'In Japan: check 就業規則 (work rules) and official labour guidance'
    ].join('\n'),
    html: svg(wire('tsre-h-w0', 'M 200 135 L 200 175', {}) + wire('tsre-h-w1', 'M 200 215 L 200 255', {}) + wire('tsre-h-w2', 'M 200 295 L 200 335', {})) +
      I('tsre-h-rc', 30, 40, 'Rotation · one week each', { w: 470, cls: 'tsre-cap hidden' }) +
      NAMES.map(function (n, k) { return I('tsre-h-r' + k, 30 + k * 78, 70, '<b>' + n + '</b><small>wk ' + (k + 1) + '</small>', { w: 70, h: 50, cls: 'tsre-node gray hidden' }); }).join('') +
      I('tsre-h-pr', 30, 140, '<span class="chip blue">primary: answers pages</span> <span class="chip purple">secondary: backup</span>', { w: 470, cls: 'hidden' }) +
      I('tsre-h-alert', 110, 95, '<b>Alert</b><small>checkout burn 14.4×</small>', { w: 180, h: 40, cls: 'tsre-node red hidden' }) +
      H_ESC.map(function (e, k) {
        return I('tsre-h-e' + k, 110, 175 + k * 80, '<b>' + e[0] + '</b><small>' + (e[1] ? fmt('ack within {0} min', e[1]) : 'final step') + '</small>', { w: 180, h: 40, cls: 'tsre-node ' + ['blue', 'purple', 'amber'][k] + ' hidden' });
      }).join('') +
      I('tsre-h-sc', 30, 40, 'Follow the sun · one day in UTC (winter)', { w: 470, cls: 'tsre-cap hidden' }) +
      H_SUN.map(function (s, k) {
        return I('tsre-h-s' + k, 30 + k * 160, 80 + k * 64, '<b>' + s[0] + '</b><small>' + loc(s[1], s[3]) + '–' + loc(s[2], s[3]) + ' local</small>', { w: 152, h: 52, cls: 'tsre-node ' + ['red', 'blue', 'green'][k] + ' hidden' });
      }).join('') +
      I('tsre-h-sx', 30, 290, '<span>23:00</span><span>07:00</span><span>15:00</span><span>23:00 UTC</span>', { w: 472, cls: 'tsre-ax tsre-ticks hidden' }) +
      I('tsre-h-pc', 30, 40, 'Incidents per shift, last 8 weeks', { w: 470, cls: 'tsre-cap hidden' }) +
      H_PG.map(function (v, k) { return I('tsre-h-p' + k, 50 + k * 54, 300 - Math.max(4, v * 28), '<span>' + v + '</span>', { w: 40, h: Math.max(4, v * 28), cls: 'tsre-col ' + (v > H_MAX ? 'red' : 'green') + ' hidden' }); }).join('') +
      I('tsre-h-lim', 40, 300 - H_MAX * 28 - 26, 'guideline: about 2', { w: 150, cls: 'tsre-mark amber tsre-l hidden' }) +
      I('tsre-h-ho', 30, 40, hd('Handoff note · Monday 10:00') + '<div class="field"><i>open</i><b>slow search in Osaka region</b></div>' +
        '<div class="field"><i>noisy alert</i><b>disk-usage on batch-3</b></div>' + '<div class="field"><i>risky change</i><b>DB upgrade Wed 14:00</b></div>', { w: 470, cls: 'card blue hidden' }) +
      I('tsre-h-rb', 30, 220, hd('Runbook: checkout burn rate') + li('1. Check the deploy log: roll back the last release first') + li('2. Check payment provider status') + li('3. Escalate to the payments team if not fixed in 20 min'), { w: 470, cls: 'card gray hidden' }) +
      I('tsre-h-care', 30, 40, hd('Care for people') + li('on-call pay or time off after a hard night') + li('no hero culture: hand over when tired') + li('noisy alerts get fixed in the next sprint'), { w: 470, cls: 'card green hidden' }) +
      I('tsre-h-jp', 30, 230, hd('Japan') + li('夜間対応 (yakan taiou): night-time response') + li('how stand-by and night work are paid depends on law and contract: check 就業規則 and official guidance'), { w: 470, cls: 'card amber hidden' }) +
      I('tsre-h-side', 530, 100, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-h-moral', 10, 396, 510, 'Few pages, clear paths, rested people'),
    steps: [
      { line: [0, 1], say: fmt('With {0} engineers on one-week shifts, each person is on call <b>one week in {0}</b>.', H_PEOPLE), run: function (a) {
        side(a, 'tsre-h-side', 'Rotation', ['Too few people means too many weeks on call.', 'Six to eight per rotation is a common size.']);
        H_R.forEach(function (r, k) { tone(a, r, k === 0 ? 'blue' : 'gray'); });
        paint(a, H_ALL, H_R.join(' ') + ' tsre-h-rc tsre-h-side'); wires(a, H_W, '');
      }, wait: 3600 },
      { line: [2], say: 'The <b>primary</b> answers pages; the <b>secondary</b> is the backup if the primary cannot answer.', run: function (a) {
        side(a, 'tsre-h-side', 'Two roles', ['The secondary is often next week’s primary.', 'Nobody is ever alone.']);
        H_R.forEach(function (r, k) { tone(a, r, k === 0 ? 'blue' : k === 1 ? 'purple' : 'gray'); });
        paint(a, H_ALL, H_R.join(' ') + ' tsre-h-rc tsre-h-pr tsre-h-side'); wires(a, H_W, '');
      }, wait: 3600 },
      { line: [4, 5], say: fmt('If nobody acknowledges within {0} minutes, the page <b>escalates</b>; after {1} minutes it reaches the team lead.', H_ESC[0][1], H_ESC_T), run: function (a) {
        side(a, 'tsre-h-side', 'Escalation', ['The paging tool does it automatically.', 'A page can never be lost.']);
        paint(a, H_ALL, H_E.join(' ') + ' tsre-h-alert tsre-h-side'); wires(a, H_W, H_W.join(' '));
        a.send('tsre-h-alert', 'tsre-h-e0', 'page'); a.later(700, function () { a.send('tsre-h-e0', 'tsre-h-e1', '5 min', 'bad'); });
        a.later(1400, function () { a.send('tsre-h-e1', 'tsre-h-e2', '15 min', 'bad'); });
      }, wait: 4200 },
      { line: [7, 8, 9], say: 'Teams in three time zones <b>follow the sun</b>: each covers 8 daytime hours, so nobody works at night.', run: function (a) {
        side(a, 'tsre-h-side', 'Follow the sun', ['Japan has no daylight saving time; London and New York shift one hour in summer.', 'Needs good handoffs between sites.']);
        paint(a, H_ALL, H_S.join(' ') + ' tsre-h-sc tsre-h-sx tsre-h-side'); wires(a, H_W, '');
      }, wait: 4000 },
      { line: [11, 12, 13], say: fmt('A common guideline is about {0} incidents per shift. Week 5 had {1}: time to fix alerts and systems.', H_MAX, H_PG[4]), run: function (a) {
        side(a, 'tsre-h-side', 'Load', ['Each incident needs time to fix and follow up.', 'Too many → postmortems never happen.']);
        paint(a, H_ALL, H_P.join(' ') + ' tsre-h-pc tsre-h-lim tsre-h-side'); wires(a, H_W, '');
        a.flash('tsre-h-p4');
      }, wait: 4000 },
      { line: [15, 16], say: 'At each shift change, write a short <b>handoff</b>: open issues, noisy alerts and risky changes coming up.', run: function (a) {
        side(a, 'tsre-h-side', 'Handoff', ['Five minutes saves hours.', 'The next person starts with context, not surprises.']);
        paint(a, H_ALL, 'tsre-h-ho tsre-h-side'); wires(a, H_W, '');
      }, wait: 3600 },
      { line: [17], say: 'Every alert links to a <b>runbook</b>: the first checks and safe actions, so a tired person at 3 a.m. need not guess.', run: function (a) {
        side(a, 'tsre-h-side', 'Runbooks', ['Start with the safest action: roll back.', 'Update the runbook after each incident.']);
        paint(a, H_ALL, 'tsre-h-ho tsre-h-rb tsre-h-side'); wires(a, H_W, '');
      }, wait: 3800 },
      { line: [19, 20], say: 'Healthy on-call means fair pay or time off, no heroes, and noisy alerts fixed quickly.', run: function (a) {
        side(a, 'tsre-h-side', 'Burnout is a risk', ['Tired people make mistakes in incidents.', 'Track how people feel, not only pages.']);
        paint(a, H_ALL, 'tsre-h-care tsre-h-side'); wires(a, H_W, '');
      }, wait: 3600 },
      { line: [21], say: 'In Japan, night response is called 夜間対応. How stand-by time is paid depends on law and contract, so <b>check the official source</b>.', run: function (a) {
        side(a, 'tsre-h-side', 'Education only', ['Read your company’s work rules (就業規則).', 'Ask HR or a labour expert for your case.']);
        paint(a, H_ALL, 'tsre-h-care tsre-h-jp tsre-h-side tsre-h-moral'); wires(a, H_W, '');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'golden-signals': {
      facts: [
        ['Golden signals', 'latency, traffic, errors and saturation, described in Google’s SRE book'],
        ['Percentile', 'p99 = the time 99% of requests are at or under; shows the slow tail an average hides'],
        ['Implicit error', 'a request that “succeeds” but returns wrong content or is too slow'],
        ['Saturation', 'how full the most constrained resource is: connections, memory, queue, CPU'],
        ['RED / USE', 'related methods: Rate-Errors-Duration for services, Utilisation-Saturation-Errors for resources']
      ],
      pitfalls: [
        'Showing average latency only, so the slowest users stay invisible.',
        'Paging on CPU or memory when users are fine.',
        'Averaging percentiles from many servers; compute them from the combined data instead.'
      ],
      uses: [
        'A standard dashboard layout every service team uses.',
        'Picking SLIs for a new service.',
        'Answering “is it us or the network?” in the first minute of an incident.'
      ],
      interview: [
        { q: 'Why use percentiles instead of the average for latency?', a: 'A few slow requests raise the average and still hide how slow they are; p95 and p99 show what the slowest users actually feel.' },
        { q: 'What is the difference between a symptom and a cause in monitoring?', a: 'A symptom is what users feel, like errors or slowness; a cause is why, like a full disk. Page on symptoms, debug with causes.' }
      ]
    },
    'burn-rate-alerts': {
      facts: [
        ['Burn rate', 'error rate ÷ (1 − SLO); 1× spends the budget exactly over the SLO window'],
        ['Budget spent', 'burn rate × hours ÷ window hours; 14.4 × 1 ÷ 720 = 2%'],
        ['Multiwindow', 'each rule needs a long window (it matters) and a short one (it is still happening)'],
        ['Page vs ticket', 'fast burns page someone now; slow burns become tickets for working hours'],
        ['Good page', 'urgent, user-facing and actionable']
      ],
      pitfalls: [
        'Paging on causes such as CPU instead of user-facing symptoms.',
        'Using only a long window, so alerts keep firing long after the fix.',
        'Keeping every alert “just in case” until people ignore them all.'
      ],
      uses: [
        'Replacing dozens of threshold alerts with a few SLO alerts per service.',
        'Measuring alert quality: pages per week and the share with real impact.',
        'Setting up alert rules in a monitoring tool from SLO definitions.'
      ],
      interview: [
        { q: 'What does a burn rate of 14.4 mean for a 30-day SLO?', a: 'The budget is being spent 14.4 times faster than planned; over one hour that uses 2% of the month’s budget, and at that rate it is gone in about 50 hours.' },
        { q: 'Why combine a long and a short window?', a: 'The long window shows the problem is big enough to matter; the short window shows it is still happening, so the alert fires fast and clears soon after the fix.' }
      ]
    },
    'toil': {
      facts: [
        ['Toil', 'manual, repetitive, automatable, tactical work with no lasting value that grows with the service'],
        ['Overhead', 'meetings, planning and training: needed but not toil'],
        ['50% cap', 'a guideline that toil should take at most about half of an SRE team’s time'],
        ['Payback', 'hours to automate ÷ hours saved per week'],
        ['Root fix', 'removing the reason the task exists, such as a bug, beats scripting it']
      ],
      pitfalls: [
        'Automating a task that should not exist at all.',
        'Guessing toil instead of measuring it for a few weeks.',
        'Building automation nobody maintains, which becomes new toil.'
      ],
      uses: [
        'Quarterly toil review with numbers per task.',
        'Choosing the next sprint’s reliability work by payback.',
        'Making the case to managers for engineering time.'
      ],
      interview: [
        { q: 'Is answering on-call pages toil?', a: 'Partly. Following the same manual steps for a repeat alert is toil; new investigation needs judgment. Repeated pages should lead to fixes or automation.' },
        { q: 'How do you decide what to automate first?', a: 'Measure hours per task, estimate the build cost, and start with the shortest payback; also check whether a root-cause fix removes the task completely.' }
      ]
    },
    'on-call': {
      facts: [
        ['Primary / secondary', 'the primary answers pages; the secondary backs them up'],
        ['Escalation policy', 'who is paged next if nobody acknowledges in time'],
        ['Follow the sun', 'teams in different time zones cover their own daytime hours'],
        ['Load guideline', 'Google’s SRE book suggests at most about two incidents per 12-hour shift'],
        ['Runbook', 'step-by-step first checks and safe actions for an alert']
      ],
      pitfalls: [
        'Rotations so small that people are on call every other week.',
        'Alerts with no runbook, so each night starts from zero.',
        'Praising heroes who never sleep instead of fixing the system.'
      ],
      uses: [
        'Designing a rotation for a new team.',
        'Setting up escalation in a paging tool.',
        'Reviewing on-call load each month and fixing the noisiest alerts.'
      ],
      interview: [
        { q: 'On-call is getting 7 incidents per shift. What do you do?', a: 'Treat it as a system problem: remove noisy alerts, fix the top repeat causes, add people from the owning teams if needed, and protect time for follow-up work.' },
        { q: 'What makes a good on-call handoff?', a: 'A short written note with open issues, noisy alerts and risky changes coming up, so the next person starts with context.' }
      ]
    }
  });
})();
