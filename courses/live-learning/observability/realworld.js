/* Observability track: Real world lessons (level 'pro'): a sale-night incident, an observability rollout for a client
 * in Japan, and cutting the observability bill. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls view(a, k), which paints the full end state of step k, so a jump lands on the same picture
 * as playback. Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with obv- (CSS: core.css + realworld.css).
 * People, companies and figures are fictional examples; prices are example prices, not a real price list. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var usd = function (v) { return '$' + comma(v); };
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
      return { line: s[0], say: s[1], wait: s[2] || 3800, run: function (a) { view(a, k); } };
    });
  };
  var field = function (k, v, id) { return '<div class="obv-f"><i>' + k + '</i><b' + (id ? ' id="' + id + '"' : '') + '>' + v + '</b></div>'; };
  var S = [];

  /* ======================= 12. Sale-night incident ======================= */
  var N_TL = [0, 3, 5, 8, 11, 14, 18, 22];
  var N_ORD = [300, 310, 295, 1200, 1260, 1230, 1290, 1250];
  var N_ORDT = ['20:57', '20:58', '20:59', '21:00', '21:01', '21:02', '21:03', '21:04'];
  var N_WITH = 0.18, N_WITHOUT = 0.004, N_SHARE = 0.5, N_BUDGET = 0.001;
  var N_ERR = N_SHARE * N_WITH + (1 - N_SHARE) * N_WITHOUT;
  var N_BURN = Math.round(N_ERR / N_BUDGET);
  var N_DETECT = N_TL[1] - N_TL[0], N_RECOVER = N_TL[N_TL.length - 1] - N_TL[0];
  if (N_ERR.toFixed(3) !== '0.092' || N_BURN !== 92 || Math.round(N_WITH / N_WITHOUT) !== 45 || N_DETECT !== 3 || N_RECOVER !== 22 ||
    N_ORD[3] / N_ORD[0] !== 4) throw new Error('obv-incident: data');
  var nX = function (m) { return Math.round(40 + 720 * m / 22); };
  var nClock = function (m) { return '21:' + (m < 10 ? '0' : '') + m; };
  var N_SCR = 9;
  var nScr = ids('obv-n-s', N_SCR), nDot = ids('obv-n-d', N_TL.length), nLab = ids('obv-n-t', N_TL.length);
  var N_STATUS = ['sale live', 'alert firing', 'investigating', 'investigating', 'investigating', 'cause found', 'mitigating', 'recovered', 'postmortem'];
  var nPaint = painter(['obv-n-line'].concat(nDot, nLab, nScr, ['obv-n-side', 'obv-n-moral']));
  var nView = function (a, k) {
    var step = Math.min(k, N_TL.length - 1);
    var on = ['obv-n-line', 'obv-n-side'];
    N_TL.forEach(function (m, i) { if (i <= step) on.push('obv-n-d' + i, 'obv-n-t' + i); });
    if (k < N_SCR) on.push('obv-n-s' + k);
    if (k >= 9) on.push('obv-n-moral');
    nPaint(a, on);
    a.css('obv-n-lineb', 'width', (100 * N_TL[step] / 22).toFixed(1) + '%');
    nDot.forEach(function (id, i) { tone(a, id, i === step && k < 8 ? 'amber' : i >= 7 ? 'green' : i >= 1 ? 'red' : 'blue'); });
    a.text('obv-n-clock', nClock(N_TL[step]) + ' JST');
    a.text('obv-n-el', N_TL[step] + ' min');
    a.text('obv-n-burn', k >= 1 && k < 7 ? String(N_BURN) : k >= 7 ? '&lt; 1' : '–');
    a.text('obv-n-st', N_STATUS[Math.min(k, 8)]);
    a.text('obv-n-det', k >= 1 ? N_DETECT + ' min' : '–');
    a.text('obv-n-rec', k >= 7 ? N_RECOVER + ' min' : '–');
    tone(a, 'obv-n-side', k >= 7 ? 'green' : k >= 1 ? 'red' : 'blue');
  };
  var nBars = N_ORD.map(function (v, i) {
    return '<span class="obv-nb"><i style="height:' + Math.round(100 * v / 1290) + '%" class="' + (i >= 3 ? 'hot' : '') + '"></i><small>' + N_ORDT[i] + '</small></span>';
  }).join('');
  var N_SCREENS = [
    ['blue', '<div class="hd">orders per minute · Hanamichi Online</div><div class="obv-nbars">' + nBars + '</div><div class="obv-s">The flash sale starts at 21:00: from about ' + N_ORD[0] + ' to ' + comma(N_ORD[3]) + ' orders a minute (×4).</div>'],
    ['red', '<div class="hd">PAGE · checkout SLO fast burn</div>' + field('error rate (1 h and 5 min)', (N_ERR * 100).toFixed(1) + '%') + field('burn rate', N_BURN + ' ≥ 14.4') + field('paged', 'on-call: Sato') + '<div class="obv-s">The alert is on what users feel (failed checkouts), not on CPU.</div>'],
    ['amber', '<div class="hd">incident opened · #inc-checkout</div>' + field('incident commander', 'Sato') + field('communications', 'Mori · status page every 30 min') + field('operations', 'Chen · dashboards and changes') + '<div class="obv-s">Clear roles first: one person decides, one person talks, others dig.</div>'],
    ['red', '<div class="hd">checkout · RED, split by coupon_used</div>' + field('errors', (N_ERR * 100).toFixed(1) + '%') + field('p95 latency', '3.2 s') +
      '<div class="obv-split"><span>coupon_used = true</span><span class="obv-track"><i style="width:100%" class="obv-tr-r"></i></span><b>' + (N_WITH * 100) + '%</b></div>' +
      '<div class="obv-split"><span>coupon_used = false</span><span class="obv-track"><i style="width:' + (100 * N_WITHOUT / N_WITH).toFixed(1) + '%" class="obv-tr-g"></i></span><b>' + (N_WITHOUT * 100).toFixed(1) + '%</b></div>'],
    ['purple', '<div class="hd">exemplar trace · 3,240 ms</div>' +
      '<div class="obv-nsp"><span>checkout</span><i style="width:100%"></i></div><div class="obv-nsp d1"><span>payment.charge</span><i style="width:97%"></i></div>' +
      '<div class="obv-nsp d2 bad"><span>coupon.validate · timeout</span><i style="width:93%"></i></div><div class="obv-s">The coupon check waits the full 3 s and gives up.</div>'],
    ['red', '<div class="hd">coupon service · logs for this trace</div><div class="obv-mono obv-logline">{"level": "ERROR", "service": "coupon",<br>&nbsp;"msg": "db pool exhausted",<br>&nbsp;"pool_in_use": 20, "pool_max": 20,<br>&nbsp;"wait_ms": 3000}</div><div class="obv-s">Every connection to the coupon database is busy; new requests wait, then time out.</div>'],
    ['amber', '<div class="hd">mitigate first · feature flag</div>' + field('coupon_stacking', 'ON → OFF') + field('DB queries per checkout', '6 → 1') + '<div class="obv-s">Turning off coupon stacking cuts the load on the pool at once. Root cause can wait until users are safe.</div>'],
    ['green', '<div class="hd">recovered · 21:22</div>' + field('errors', (N_ERR * 100).toFixed(1) + '% → 0.08%') + field('p95 latency', '3.2 s → 0.4 s') + field('pages sent', '1, to the right person') + '<div class="obv-s">Status page updated in Japanese and English; the sale goes on without stacking.</div>'],
    ['blue', '<div class="hd">blameless postmortem · next day</div><ul class="obv-list"><li>Load test with coupons before every sale</li><li>Saturation alert on the coupon DB pool (USE)</li><li>Coupon checks get their own SLI and timeout budget</li><li>Size the pool from the test, not by guess</li></ul>']];
  if (N_SCREENS.length !== N_SCR) throw new Error('obv-incident: screens');
  S.push({
    level: 'pro', id: 'obv-incident', title: 'Debugging a Sale-Night Incident', pillar: 'Incident', file: 'incident.py',
    tag: 'A flash sale in Tokyo goes wrong. Follow the on-call from <b>alert</b> to <b>dashboard</b>, <b>trace</b>, <b>log</b> and <b>fix</b> in 22 minutes.',
    code: [
      '# Hanamichi Online (fictional) · minutes after 21:00 JST',
      'TIMELINE = [(0, "sale starts, traffic x4"),',
      '            (3, "fast-burn alert pages on-call"),',
      '            (5, "on-call acks, opens #inc-checkout"),',
      '            (8, "RED: errors 9.2%, p95 3.2 s"),',
      '            (11, "trace: coupon.validate times out"),',
      '            (14, "log: coupon-db pool 20/20 in use"),',
      '            (18, "flag coupon_stacking off: 6 -> 1 queries"),',
      '            (22, "errors back to 0.08%")]',
      'BUDGET = 0.001                    # SLO 99.9%',
      'WITH, WITHOUT, SHARE = 0.18, 0.004, 0.5  # by coupon_used',
      'errors = SHARE * WITH + (1 - SHARE) * WITHOUT',
      'print(round(errors, 3), round(errors / BUDGET))  # 0.092 92',
      'print(round(WITH / WITHOUT))      # 45x worse with a coupon',
      'detect = TIMELINE[1][0] - TIMELINE[0][0]',
      'recover = TIMELINE[-1][0] - TIMELINE[0][0]',
      'print(detect, recover)            # 3 22 (minutes)'
    ].join('\n'),
    html:
      I('obv-n-line', 40, 60, '<i id="obv-n-lineb"></i>', { w: 720, h: 6, cls: 'obv-track obv-tl hidden' }) +
      N_TL.map(function (m, i) {
        return I('obv-n-d' + i, nX(m) - 7, 56, '', { w: 14, h: 14, cls: 'obv-ball hidden' }) +
          I('obv-n-t' + i, nX(m) - 20, 76, nClock(m), { w: 40, cls: 'obv-cap obv-ctr hidden' });
      }).join('') +
      N_SCREENS.map(function (s, i) { return I('obv-n-s' + i, 20, 106, s[1], { w: 520, h: 272, cls: 'card obv-tile ' + s[0] + ' hidden' }); }).join('') +
      I('obv-n-side', 560, 106, '<div class="hd">incident clock</div>' + field('time', '–', 'obv-n-clock') + field('since start', '–', 'obv-n-el') +
        field('burn rate', '–', 'obv-n-burn') + field('status', '–', 'obv-n-st') + field('time to detect', '–', 'obv-n-det') + field('time to recover', '–', 'obv-n-rec'), { w: 220, cls: 'card obv-tile hidden' }) +
      moral('obv-n-moral', 'Symptom alert → RED → trace → log → mitigate, then learn'),
    steps: build([
      [[0, 1], 'Hanamichi Online, a fictional Tokyo retailer, starts a <b>21:00 flash sale</b>. Orders jump to four times normal within a minute.'],
      [[2, 9, 10, 11, 12], 'At 21:03 the <b>fast-burn</b> alert pages the on-call engineer: 9.2% of checkouts fail, burn rate ' + N_BURN + '.'],
      [[3], 'Sato acknowledges and opens an incident channel. Roles are set: a commander, a communicator, an operator.'],
      [[4, 13], 'The RED dashboard confirms it. Splitting by <b>coupon_used</b> shows the problem: 18% of coupon checkouts fail, only 0.4% of the others.', 4400],
      [[5], 'An exemplar trace from the spike shows <b>coupon.validate</b> waiting 3 seconds and timing out.'],
      [[6], 'The logs for that trace name the cause: the coupon database <b>connection pool is exhausted</b>.'],
      [[7], 'Mitigate before you fix: a feature flag turns off coupon stacking, which cuts database queries per checkout from 6 to 1.', 4200],
      [[8, 14, 15, 16], 'By 21:22 errors are back to 0.08%. Time to detect: 3 minutes. Time to recover: 22 minutes.'],
      [[0], 'The next day, a <b>blameless postmortem</b> turns the incident into actions, each with an owner and a date.', 4200],
      [[14, 15, 16], 'Good telemetry turned a stressful sale night into a 22-minute incident.']
    ], nView)
  });

  /* ======================= 13. Rolling out observability for a client ======================= */
  var Q_PH = [['assess', 0, 2], ['instrument 3 journeys', 2, 8], ['SLOs + burn alerts', 8, 12], ['runbooks + on-call', 12, 16]];
  var Q_J = [['order entry', 'web + API + orders-db'], ['shipment tracking', 'partner API + events'], ['invoice batch', 'nightly job, 02:00 JST']];
  var Q_BEFORE = 300, Q_AFTER = 18;
  var Q_LESS = Math.round(100 * (1 - Q_AFTER / Q_BEFORE));
  var qMask = function (p) { return new Array(p.length - 4 + 1).join('*') + p.slice(-4); };
  var Q_PHONE = qMask('09012345678');
  if (Q_PH[Q_PH.length - 1][2] !== 16 || Q_LESS !== 94 || Q_PHONE !== '*******5678' ||
    Q_PH.some(function (p, i) { return i > 0 && p[1] !== Q_PH[i - 1][2]; })) throw new Error('obv-rollout: data');
  var Q_WK = 35;
  var qSrv = ids('obv-q-v', 6), qJ = ids('obv-q-j', 3), qG = ids('obv-q-g', 4), qGL = ids('obv-q-gl', 4);
  var Q_PHASE_AT = [-1, -1, -1, -1, 1, 1, 2, 3, -1];
  var qPaint = painter(qSrv.concat(['obv-q-ssh', 'obv-q-al', 'obv-q-pipe', 'obv-q-jp', 'obv-q-diet', 'obv-q-ppl'], qJ, qG, qGL, ['obv-q-ax', 'obv-q-moral']));
  var qView = function (a, k) {
    var on = [];
    if (k <= 3) on = on.concat(qSrv, ['obv-q-ssh']);
    if (k >= 1 && k <= 3) on.push('obv-q-al');
    if (k >= 2) on = on.concat(qJ);
    if (k >= 3) on = on.concat(qG, qGL, ['obv-q-ax']);
    if (k === 4) on.push('obv-q-pipe');
    if (k === 5) on.push('obv-q-jp');
    if (k === 6) on.push('obv-q-diet');
    if (k === 7) on.push('obv-q-ppl');
    if (k >= 8) on.push('obv-q-moral');
    qPaint(a, on);
    qG.forEach(function (id, i) { tone(a, id, Q_PHASE_AT[k] === i ? 'green' : k >= 3 && Q_PHASE_AT[k] < 0 ? 'blue' : 'gray'); a.rm(id, 'glow'); if (Q_PHASE_AT[k] === i) a.add(id, 'glow'); });
    qSrv.forEach(function (id) { tone(a, id, k >= 1 ? 'red' : 'gray'); });
    a.css('obv-q-db0', 'width', '100%');
    a.css('obv-q-db1', 'width', (100 * Q_AFTER / Q_BEFORE).toFixed(1) + '%');
    if (k === 1 && !a.instant) a.flash('obv-q-al', 'shake');
  };
  S.push({
    level: 'pro', id: 'obv-rollout', title: 'Rolling Out Observability for a Client', pillar: 'Client project', file: 'rollout.py',
    tag: 'A logistics client in Osaka has logs on 12 servers and 300 alert emails a day. Plan a <b>16-week rollout</b> that starts from user journeys, not tools.',
    code: [
      '# Midori Logistics (fictional client) · observability rollout',
      'from datetime import datetime, timezone, timedelta',
      'PHASES = [("assess", 0, 2), ("instrument 3 journeys", 2, 8),',
      '          ("SLOs + burn alerts", 8, 12), ("runbooks + on-call", 12, 16)]',
      'JOURNEYS = ["order entry", "shipment tracking", "invoice batch"]',
      'print(PHASES[-1][2])                   # 16 weeks',
      'ALERTS_BEFORE, ALERTS_AFTER = 300, 18  # per day',
      'print(round(100 * (1 - ALERTS_AFTER / ALERTS_BEFORE)))  # 94',
      'JST = timezone(timedelta(hours=9))     # no daylight saving',
      't = datetime(2026, 3, 2, 12, 0, 5, tzinfo=timezone.utc)',
      'print(t.astimezone(JST).strftime("%H:%M:%S JST"))  # 21:00:05 JST',
      'def mask(phone):                       # keep the last 4 digits',
      '    return "*" * (len(phone) - 4) + phone[-4:]',
      'print(mask("09012345678"))             # *******5678'
    ].join('\n'),
    html:
      qSrv.map(function (id, i) {
        return I(id, 20 + (i % 3) * 144, 50 + Math.floor(i / 3) * 58, '<b class="obv-mono">srv-0' + (i + 1) + '</b><div class="obv-s">app.log · local disk</div>', { w: 132, h: 48, cls: 'card obv-tight hidden' });
      }).join('') +
      I('obv-q-ssh', 20, 172, 'ops: ssh srv-0N, tail app.log', { cls: 'chip gray hidden' }) +
      I('obv-q-al', 250, 172, '<b>' + Q_BEFORE + '</b> alert emails a day', { cls: 'chip red hidden' }) +
      I('obv-q-pipe', 20, 50, '<div class="hd">target pipeline</div><div class="obv-flow"><span class="chip blue">40 services + OTel SDK</span><span>→</span><span class="chip purple">Collector</span><span>→</span><span class="chip green">one backend</span></div>' +
        '<div class="obv-s">Structured JSON logs with trace_id, RED metrics per service, traces on the 3 journeys first. Auto-instrumentation where it exists.</div>', { w: 430, h: 172, cls: 'card obv-tile blue hidden' }) +
      I('obv-q-jp', 20, 50, '<div class="hd">Japan checklist</div>' + field('timestamps', 'store UTC, show JST') + field('12:00:05Z', '21:00:05 JST') +
        field('phone in logs', Q_PHONE) + field('data location', 'Tokyo region if required') + '<div class="obv-s">Personal data: follow APPI and the client’s policy; check the official guidance.</div>', { w: 430, h: 172, cls: 'card obv-tile amber hidden' }) +
      I('obv-q-diet', 20, 50, '<div class="hd">alert diet</div><div class="obv-split"><span>before</span><span class="obv-track"><i id="obv-q-db0" class="obv-tr-r"></i></span><b>' + Q_BEFORE + '/day</b></div>' +
        '<div class="obv-split"><span>after</span><span class="obv-track"><i id="obv-q-db1" class="obv-tr-g"></i></span><b>' + Q_AFTER + '/day</b></div><div class="obv-s"><b>' + Q_LESS + '% less noise</b>: host alerts become dashboards; pages come from SLO burn rates and a few saturation alerts.</div>', { w: 430, h: 172, cls: 'card obv-tile green hidden' }) +
      I('obv-q-ppl', 20, 50, '<div class="hd">people and process</div><ul class="obv-list"><li>Runbooks in Japanese and English for every page</li><li>On-call shared with the SIer partner, one escalation path</li><li>Monthly SLO review with business owners</li><li>Hands-on training on the dashboards</li></ul>', { w: 430, h: 172, cls: 'card obv-tile purple hidden' }) +
      Q_J.map(function (j, i) {
        return I('obv-q-j' + i, 470, 50 + i * 59, '<div class="hd">journey ' + (i + 1) + ' · ' + j[0] + '</div><div class="obv-s">' + j[1] + '</div>', { w: 310, h: 54, cls: 'card obv-tight blue hidden' });
      }).join('') +
      Q_PH.map(function (p, i) {
        return I('obv-q-gl' + i, 20, 236 + i * 32, p[0], { w: 176, cls: 'obv-cap hidden' }) +
          I('obv-q-g' + i, 200 + p[1] * Q_WK, 232 + i * 32, 'wk ' + p[1] + '–' + p[2], { w: (p[2] - p[1]) * Q_WK, h: 24, cls: 'obv-gbar hidden' });
      }).join('') +
      I('obv-q-ax', 200, 362, '<span>week 0</span><span>week 8</span><span>week 16</span>', { w: 16 * Q_WK, cls: 'obv-gax hidden' }) +
      moral('obv-q-moral', 'Start from user journeys, standardise on OTel, measure the noise you remove'),
    steps: build([
      [[0], 'Midori Logistics, a fictional client in Osaka, runs 40 services on 12 servers. Logs sit on each server; engineers SSH in to read them.'],
      [[6], 'Alerts are <b>' + Q_BEFORE + ' emails a day</b>, mostly CPU and disk thresholds. People have learned to ignore them.'],
      [[4], 'Do not start with tools. Start with the <b>three journeys</b> that matter most to the business.'],
      [[2, 3, 5], 'A 16-week plan: assess, instrument the journeys, add SLOs and burn alerts, then hand over with runbooks and on-call.', 4200],
      [[2, 3], 'Weeks 2–8: one pipeline on OpenTelemetry. Structured logs with trace ids, RED metrics, traces on the journeys.'],
      [[8, 9, 10, 11, 12, 13], 'Japan details matter: store UTC and show JST, mask personal data in logs, keep data in Japan if the contract says so.', 4400],
      [[6, 7], 'Weeks 8–12: replace threshold emails with SLO burn-rate alerts. From ' + Q_BEFORE + ' a day to about ' + Q_AFTER + ' that need action.'],
      [[3], 'Weeks 12–16: people. Bilingual runbooks, one on-call path with the SIer partner, and training.'],
      [[0, 5, 7], 'Measure success the client can see: alerts per day, time to detect, time to recover.']
    ], qView)
  });

  /* ======================= 14. Cutting the observability bill ======================= */
  var V_LOG_GB = 12000, V_LOG_P = 0.50, V_SER = 400000, V_SER_P = 3.00, V_SPAN_GB = 3000, V_SPAN_P = 0.30, V_ARCH_P = 0.03;
  var vBill = function (logGb, archGb, series, spanGb) {
    return [logGb * V_LOG_P + archGb * V_ARCH_P, series * V_SER_P / 1000, spanGb * V_SPAN_P];
  };
  var V_ARCH = 3000;
  /* bill after each action: 0 before, 1 drop DEBUG, 2 archive access logs, 3 pod label, 4 tail sampling */
  var V_ST = [vBill(V_LOG_GB, 0, V_SER, V_SPAN_GB), vBill(V_LOG_GB * 0.6, 0, V_SER, V_SPAN_GB), vBill(V_LOG_GB * 0.6 - V_ARCH, V_ARCH, V_SER, V_SPAN_GB),
    vBill(V_LOG_GB * 0.6 - V_ARCH, V_ARCH, 150000, V_SPAN_GB), vBill(V_LOG_GB * 0.6 - V_ARCH, V_ARCH, 150000, V_SPAN_GB * 0.1)];
  var vSum = function (b) { return Math.round(b[0] + b[1] + b[2]); };
  var V_TOT = V_ST.map(vSum);
  var V_SAVE = V_TOT.slice(1).map(function (t, i) { return V_TOT[i] - t; });
  var V_LESS = Math.round(100 * (1 - V_TOT[4] / V_TOT[0]));
  if (V_TOT.join() !== '8100,5700,4290,3540,2730' || V_SAVE.join() !== '2400,1410,750,810' || V_LESS !== 66 || Math.round(100 * V_ST[0][0] / V_TOT[0]) !== 74) throw new Error('obv-cost: data');
  var V_NAMES = ['logs', 'metrics', 'traces'], V_TN = ['blue', 'green', 'purple'];
  var V_ACT = ['drop DEBUG logs', 'archive access logs', 'remove pod label', 'tail-sample traces'];
  var V_AT = [0, 0, 1, 2, 3, 4, 4, 4, 4];   /* bill state shown at each step */
  var vR = ids('obv-v-r', 3), vA = ids('obv-v-a', 4);
  var vPaint = painter(vR.concat(['obv-v-tot', 'obv-v-acts', 'obv-v-n', 'obv-v-moral']));
  var vView = function (a, k) {
    var st = V_AT[k], b = V_ST[st];
    var on = vR.concat(['obv-v-tot']);
    if (k >= 2) on.push('obv-v-acts');
    if (k >= 1 && k <= 7) on.push('obv-v-n');
    if (k >= 8) on.push('obv-v-moral');
    vPaint(a, on);
    V_NAMES.forEach(function (n, i) {
      a.css('obv-v-r' + i + 'b', 'width', (100 * b[i] / V_ST[0][0]).toFixed(1) + '%');
      a.text('obv-v-r' + i + 'v', usd(b[i]));
      var d = Math.round(b[i] - V_ST[0][i]);
      a.text('obv-v-r' + i + 'd', d ? '−' + usd(-d) : '');
      a.rm('obv-v-r' + i, 'glow');
    });
    if (k === 1) a.add('obv-v-r0', 'glow');
    a.text('obv-v-tott', 'total per month: <b>' + usd(V_TOT[st]) + '</b>' + (st ? ' <span class="obv-was">was ' + usd(V_TOT[0]) + '</span>' : ''));
    tone(a, 'obv-v-tot', st >= 4 && k >= 6 ? 'green' : 'gray');
    vA.forEach(function (id, i) { if (i < st) a.show(id); else a.hide(id); });
    if (k === 1) note(a, 'obv-v-n', 'blue', 'Logs are <b>' + Math.round(100 * V_ST[0][0] / V_TOT[0]) + '%</b> of the bill: 12,000 GB a month at an example $0.50 per GB. Start there.');
    if (k === 2) note(a, 'obv-v-n', 'blue', 'DEBUG lines are 40% of log volume and nobody reads them in production. Turn them off: 12,000 → 7,200 GB, <b>−' + usd(V_SAVE[0]) + '</b>.');
    if (k === 3) note(a, 'obv-v-n', 'blue', 'Access logs (3,000 GB) are needed for audits, not for live search. Send them to cheap archive storage at $0.03 per GB: <b>−' + usd(V_SAVE[1]) + '</b>.');
    if (k === 4) note(a, 'obv-v-n', 'green', 'The <b>pod</b> label multiplied metric series. Remove it: 400,000 → 150,000 series, <b>−' + usd(V_SAVE[2]) + '</b>.');
    if (k === 5) note(a, 'obv-v-n', 'purple', 'Tail sampling keeps all error and slow traces and 10% of span volume overall: <b>−' + usd(V_SAVE[3]) + '</b>.');
    if (k === 6) note(a, 'obv-v-n', 'green', usd(V_TOT[0]) + ' → <b>' + usd(V_TOT[4]) + '</b> a month: <b>' + V_LESS + '% less</b>, and nothing you need in an incident was lost.');
    if (k === 7) note(a, 'obv-v-n', 'amber', 'Guardrails: keep ERROR logs and error traces at 100%, give each team a budget and a monthly cost report, and check new labels in code review.');
  };
  S.push({
    level: 'pro', id: 'obv-cost', title: 'Cutting the Observability Bill', pillar: 'Cost', file: 'obs_bill.py',
    tag: 'Telemetry can cost as much as the system it watches. Cut <b>volume you never read</b>, not the data you need during an incident.',
    code: [
      '# Ginza Cart (fictional) · monthly bill · example prices',
      'LOG_GB, LOG_PRICE = 12_000, 0.50       # $ per GB ingested',
      'SERIES, SERIES_PRICE = 400_000, 3.00   # $ per 1,000 series',
      'SPAN_GB, SPAN_PRICE = 3_000, 0.30      # $ per GB of spans',
      'ARCHIVE_PRICE = 0.03                   # $ per GB archived',
      'def bill(log_gb, archive_gb, series, span_gb):',
      '    return {"logs": log_gb * LOG_PRICE + archive_gb * ARCHIVE_PRICE,',
      '            "metrics": series * SERIES_PRICE / 1000,',
      '            "traces": span_gb * SPAN_PRICE}',
      'before = bill(LOG_GB, 0, SERIES, SPAN_GB)',
      'print(round(sum(before.values())))    # 8100',
      'log_gb = LOG_GB * 0.60                # drop DEBUG: 40% of volume',
      'archive = 3_000                       # access logs to archive',
      'after = bill(log_gb - archive, archive, 150_000, SPAN_GB * 0.10)',
      'print(round(sum(after.values())))     # 2730',
      'print(round(100 * (1 - sum(after.values()) / sum(before.values()))))  # 66'
    ].join('\n'),
    html:
      V_NAMES.map(function (n, i) {
        return I('obv-v-r' + i, 20, 56 + i * 50, '<b class="obv-vn">' + n + '</b><span class="obv-track obv-vt"><i id="obv-v-r' + i + 'b"></i></span><b class="obv-vv" id="obv-v-r' + i + 'v"></b><b class="obv-vd" id="obv-v-r' + i + 'd"></b>', { w: 760, h: 40, cls: 'obv-row ' + V_TN[i] + ' hidden' });
      }).join('') +
      I('obv-v-tot', 20, 212, '<span id="obv-v-tott"></span>', { w: 760, cls: 'obv-note obv-big hidden' }) +
      I('obv-v-acts', 20, 266, V_ACT.map(function (t, i) { return '<span id="obv-v-a' + i + '" class="chip green hidden">✓ ' + t + ' −' + usd(V_SAVE[i]) + '</span>'; }).join(''), { w: 760, cls: 'obv-acts hidden' }) +
      noteBox('obv-v-n', 20, 334, 760) +
      moral('obv-v-moral', 'Cut what nobody reads; keep everything an incident needs'),
    steps: build([
      [[0, 1, 2, 3, 9, 10], 'Ginza Cart, a fictional online shop, pays <b>' + usd(V_TOT[0]) + ' a month</b> for observability at example prices: logs, metrics and traces.'],
      [[1, 10], 'Look at the biggest line first. Logs are about three quarters of the bill.'],
      [[11], 'Action 1: stop shipping DEBUG logs from production.'],
      [[12, 13], 'Action 2: keep access logs, but in cheap archive storage instead of the searchable store.'],
      [[13], 'Action 3: remove a high-cardinality label from metrics.'],
      [[13], 'Action 4: tail-sample traces, keeping every error and slow trace.'],
      [[14, 15], 'Together the four actions cut the bill by two thirds.'],
      [[0], 'Cost work never ends. Set guardrails so the bill does not creep back.', 4200],
      [[14, 15], 'Spend on signals you use; archive or drop the rest.']
    ], vView)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'obv-incident': {
      facts: [['MTTD', 'Mean time to detect: from the start of impact to the first alert or report'],
        ['MTTR', 'Mean time to recover (or restore): from the start of impact to users being fine again'],
        ['Incident commander', 'The one person who coordinates and decides; does not debug'],
        ['Blameless postmortem', 'A written review of what happened and why, focused on systems, not on people']],
      pitfalls: ['Everyone debugging and nobody coordinating or updating customers.',
        'Hunting for the root cause while users still suffer, instead of mitigating first.',
        'Postmortem actions with no owner or due date, so the same incident returns next sale.'],
      uses: ['Sale events, campaigns and TV mentions that bring sudden traffic peaks in Japan’s e-commerce market.',
        'Practising with game days: replay an old incident and time detection and recovery.'],
      interview: [{ q: 'You are paged at night for a checkout SLO burn. What are your first steps?', a: 'Acknowledge, open an incident channel and set roles. Check RED for checkout and split by key fields to scope who is affected. Follow an exemplar trace to the slow or failing dependency, read its logs, and mitigate quickly (roll back, flag off, scale). Update the status page, then plan a blameless postmortem.' }]
    },
    'obv-rollout': {
      facts: [['User journey', 'An end-to-end business flow (order entry, invoice batch) that you instrument and set SLOs for'],
        ['Auto-instrumentation', 'OTel agents or libraries that create spans for common frameworks without code changes'],
        ['JST', 'Japan Standard Time, UTC+9, with no daylight saving time'],
        ['APPI', 'Japan’s Act on the Protection of Personal Information; check the official guidance for current rules']],
      pitfalls: ['Buying a tool first and instrumenting everything at once, with no journey or SLO in mind.',
        'Mixing local server time and UTC in logs, so timelines across systems do not line up.',
        'Leaving the operations partner out of the design, so alerts go to people who cannot act on them.'],
      uses: ['Modernising monitoring for enterprises whose operations are run with an SIer partner.',
        'Moving from email threshold alerts to SLO-based paging with runbooks.'],
      interview: [{ q: 'A client has 300 alert emails a day. How do you reduce them?', a: 'Inventory alerts and who acts on each. Define SLOs for the key journeys and page only on burn rates plus a few saturation alerts. Turn the rest into dashboards or tickets, remove duplicates, and attach a runbook to every page. Track alerts per day and actionable ratio as success measures.' }]
    },
    'obv-cost': {
      facts: [['Ingest cost', 'Paying per GB sent to a log or trace backend; often the largest line'],
        ['Retention tiers', 'Hot searchable storage for days or weeks, cheap archive for months or years'],
        ['Active series', 'What most metric backends price by; driven by label cardinality'],
        ['Sampling', 'Keeping a subset of traces; tail sampling keeps the interesting ones']],
      pitfalls: ['Cutting error logs or error traces to save money, then going blind in the next incident.',
        'Saving once and never checking again; volume creeps back with every new service.',
        'Comparing vendors on list price only, without your own volumes and retention needs.'],
      uses: ['Quarterly telemetry cost reviews per team, with a budget and a top-10 of noisy sources.',
        'Dropping health-check logs and traces at the Collector.'],
      interview: [{ q: 'Your observability bill doubled in six months. What do you do?', a: 'Break it down by signal and by team or service. Find the top sources: debug logs, high-cardinality metrics, unsampled traces, long hot retention. Fix those with log levels, archive tiers, label limits and tail sampling, protect error data at 100%, then add per-team budgets and alerts on volume.' }]
    }
  });
})();
