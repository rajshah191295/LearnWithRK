/* Cloud Computing track — real-world lessons (level 'pro'): a migration plan, an outage postmortem,
 * a multi-account landing zone and cutting a cloud bill. Each one follows a fictional company.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data next to each lesson, with a check that throws
 * if it drifts, and every step sets its end state directly (a.later runs immediately while
 * fast-forwarding, always called in time order), so a deep link lands on the same picture as playback.
 * Every element id and class is prefixed dcl-p-; CSS lives in realworld.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'dcl-p-';
  var TONES = 'gray blue green red amber purple';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  /* 'a b c' → 'dcl-p-a dcl-p-b dcl-p-c' */
  var q = function (s) { return String(s).trim().split(/\s+/).map(function (k) { return P + k; }).join(' '); };
  var keys = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var It = function (k, x, y, html, o) { return I(P + k, x, y, html, o); };
  var hid = function (k) { return ' id="' + P + k + '"'; };
  var W = function (k, d, o) { return wire(P + k, d, o); };
  var moral = function (k, y, text) { return It(k, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var money = function (v) { return '$' + Math.round(v).toLocaleString('en-US'); };
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  /* the player API, but every id is written without the prefix */
  var B = function (a) {
    return {
      show: function (s) { a.show(q(s)); },
      hide: function (s) { a.hide(q(s)); },
      add: function (s, c) { a.add(q(s), c); },
      rm: function (s, c) { a.rm(q(s), c); },
      set: function (s, h) { a.set(q(s), h); },
      text: function (s, h) { a.text(q(s), h); },
      css: function (s, p, v) { a.css(q(s), p, v); },
      draw: function (s) { a.draw(q(s)); },
      undraw: function (s) { a.rm(q(s), 'drawn'); },
      flash: function (s, c) { a.flash(q(s), c); },
      send: function (f, t, l, c) { a.send(P + f, P + t, l, c); },
      later: function (ms, fn) { a.later(ms, fn); },
      tone: function (s, t) { a.rm(q(s), TONES); if (t) a.add(q(s), t); }
    };
  };

  var S = [];

  /* ======================= R1. Migration case: Harbor Tickets ======================= */
  var MG = [
    { k: 'web', u: 900, kind: 'app', calls: 'api' },
    { k: 'api', u: 900, kind: 'app', calls: 'db' },
    { k: 'db', u: 900, kind: 'db', calls: null },
    { k: 'mail', u: 120, kind: 'commodity', calls: null },
    { k: 'reports-v1', u: 0, kind: 'app', calls: null },
    { k: 'payroll', u: 40, kind: 'onprem-only', calls: null }
  ];
  /* rule order = the order strategy() checks them; the first match wins */
  var MG_RULES = ['retire', 'retain', 'repurchase', 'replatform', 'rehost'];
  var MG_RTONE = ['gray', 'amber', 'purple', 'blue', 'green'];
  var MG_RTXT = ['no users in 90 days', 'must stay on-prem', 'commodity → buy SaaS', 'database → managed DB', 'anything else → lift & shift'];
  var mgRule = function (w) { return w.u === 0 ? 0 : w.kind === 'onprem-only' ? 1 : w.kind === 'commodity' ? 2 : w.kind === 'db' ? 3 : 4; };
  var MG_S = MG.map(mgRule);
  var MG_CNT = MG_RULES.map(function (r, i) { return MG_S.filter(function (s) { return s === i; }).length; });
  var MG_Q = 20, MG_WAN = 30, MG_LAN = 1;                 /* queries per page, round trip ms */
  var MG_SPLIT = MG_Q * MG_WAN, MG_TOG = MG_Q * MG_LAN;    /* 600 ms vs 20 ms added per page */
  var MG_WAVE = { 1: ['mail', 'reports-v1'], 2: ['web', 'api', 'db'] };
  var mgWave = function (k) { for (var w in MG_WAVE) if (MG_WAVE[w].indexOf(k) >= 0) return +w; return 0; };
  var MG_GB = 400, MG_GBPS = 1;
  var MG_COPY = Math.round(MG_GB * 8 / MG_GBPS / 60);     /* 53 min for the first full copy */
  var MG_TTL = 60, MG_FREEZE = 5, MG_SYNC = 2;
  var MG_DOWN = MG_FREEZE + MG_SYNC + MG_TTL / 60;         /* 8 min of downtime */
  if (MG_CNT.join() !== '1,1,1,1,2' || MG_SPLIT !== 600 || MG_TOG !== 20 || MG_COPY !== 53 || MG_DOWN !== 8) throw new Error('cl-migration-case: data');
  MG.forEach(function (w, i) {
    if (w.calls && mgWave(w.k) !== mgWave(w.calls)) throw new Error('cl-migration-case: chatty pair split across waves');
    if ((MG_S[i] === 1) !== (mgWave(w.k) === 0)) throw new Error('cl-migration-case: wave plan');
  });

  var mgRow = function (w, k) {
    return It('mg-r' + k, 20, 66 + k * 40,
      '<b class="dcl-p-nm">' + w.k + '</b><span class="dcl-p-num">' + w.u + '</span>' +
      '<i class="dcl-p-kind">' + w.kind + (w.calls ? ' → ' + w.calls : '') + '</i>' +
      '<span class="dcl-p-st"' + hid('mg-r' + k + 's') + '>–</span><span class="dcl-p-wv"' + hid('mg-r' + k + 'w') + '>–</span>',
      { w: 440, h: 34, cls: 'dcl-p-row gray hidden' });
  };
  var mgStrat = function (b, k) {
    var s = MG_S[k];
    b.set('mg-r' + k + 's', MG_RULES[s]);
    b.tone('mg-r' + k + 's mg-r' + k, MG_RTONE[s]);
  };
  var mgRules = function (b, on) {
    b.show('mg-rule');
    MG_RULES.forEach(function (r, i) { if (on.indexOf(i) >= 0) b.add('mg-rl' + i, 'dcl-p-on'); else b.rm('mg-rl' + i, 'dcl-p-on'); });
  };
  var mgLat = function (k, label, v, t) {
    return '<div class="dcl-p-lat ' + t + '"><i>' + label + '</i><span class="dcl-p-trk"><i' + hid('mg-l' + k) + ' style="width:0"></i></span><b>' + v + ' ms</b></div>';
  };
  var mgClock = function (m) { return '00:' + pad2(m); };
  var MG_RUN = [
    ['T − 1 day', 'DNS TTL 3600 → ' + MG_TTL + ' s', ''],
    [mgClock(0), 'freeze writes', MG_FREEZE + ' min'],
    [mgClock(MG_FREEZE), 'final sync + row counts', MG_SYNC + ' min'],
    [mgClock(MG_FREEZE + MG_SYNC), 'switch DNS', '≤ ' + (MG_TTL / 60) + ' min']
  ];

  S.push({
    level: 'pro', id: 'cl-migration-case', title: 'Case: Migrating to the Cloud', pillar: 'Migration', file: 'plan.py', lang: 'python',
    tag: 'Harbor Tickets leaves its data centre: sort every app by the <b>6 Rs</b>, move chatty parts <b>together</b>, and rehearse a short cutover with a way back.',
    code: [
      '# Harbor Tickets: data centre → cloud',
      'APPS = [  # name, users/day, kind, calls',
      '  ("web", 900, "app", "api"),',
      '  ("api", 900, "app", "db"),',
      '  ("db", 900, "db", None),',
      '  ("mail", 120, "commodity", None),',
      '  ("reports-v1", 0, "app", None),',
      '  ("payroll", 40, "onprem-only", None),',
      ']',
      'def strategy(users, kind):',
      '  if users == 0: return "retire"',
      '  if kind == "onprem-only": return "retain"',
      '  if kind == "commodity": return "repurchase"',
      '  if kind == "db": return "replatform"',
      '  return "rehost"         # lift and shift',
      '# api sends db 20 queries per page',
      'Q, WAN_MS, LAN_MS = 20, 30, 1',
      'split = Q * WAN_MS       # 600 ms: db alone',
      'together = Q * LAN_MS    # 20 ms: one region',
      'WAVES = {1: ["mail", "reports-v1"],',
      '         2: ["web", "api", "db"]}',
      'copy_min = 400 * 8 / 60   # 400 GB @ 1 Gbps',
      'TTL_S = 60   # DNS TTL, lowered a day early',
      'down = 5 + 2 + TTL_S / 60   # 8 min',
      '# rollback: replicate back for 7 days'
    ].join('\n'),
    html: svg() +
      It('mg-hdr', 20, 40, '<b class="dcl-p-nm">app</b><span class="dcl-p-num">users</span><i class="dcl-p-kind">kind → calls</i>' +
        '<span class="dcl-p-st">strategy</span><span class="dcl-p-wv">wave</span>', { w: 440, h: 22, cls: 'dcl-p-row dcl-p-head hidden' }) +
      MG.map(mgRow).join('') +
      It('mg-cnt', 20, 318, MG_RULES.map(function (r, i) {
        return '<span class="dcl-p-pill ' + MG_RTONE[i] + '">' + r + ' <b>' + MG_CNT[i] + '</b></span>';
      }).join(''), { w: 440, cls: 'dcl-p-pills hidden' }) +
      It('mg-rule', 480, 40, '<div class="hd">strategy() · first rule that matches</div>' +
        MG_RULES.map(function (r, i) {
          return '<div class="dcl-p-rl ' + MG_RTONE[i] + '"' + hid('mg-rl' + i) + '><b>' + r + '</b><span>' + MG_RTXT[i] + '</span></div>';
        }).join(''), { w: 300, cls: 'card gray hidden' }) +
      It('mg-lat', 480, 40, '<div class="hd">api ↔ db · ' + MG_Q + ' queries per page</div>' +
        mgLat(0, 'db moves alone', MG_SPLIT, 'red') + mgLat(1, 'same region', MG_TOG, 'green') +
        '<div class="dcl-p-note">' + MG_Q + ' × ' + MG_WAN + ' ms over the WAN vs ' + MG_Q + ' × ' + MG_LAN + ' ms inside one region. Move web, api and db as one group.</div>',
        { w: 300, cls: 'card amber hidden' }) +
      It('mg-copy', 480, 40, '<div class="hd">db · copy before the cutover</div>' +
        '<div class="field"><i>data</i><b>' + MG_GB + ' GB</b></div>' +
        '<div class="field"><i>link</i><b>' + MG_GBPS + ' Gbps</b></div>' +
        '<div class="field"><i>first full copy</i><b>≈ ' + MG_COPY + ' min</b></div>' +
        '<div class="dcl-p-note">Then replicate every change continuously: the cloud copy stays seconds behind.</div>',
        { w: 300, cls: 'card blue hidden' }) +
      It('mg-cut', 480, 40, '<div class="hd">cutover runbook</div>' +
        MG_RUN.map(function (r) { return '<div class="dcl-p-rb"><i>' + r[0] + '</i><span>' + r[1] + '</span><b>' + r[2] + '</b></div>'; }).join('') +
        '<div class="dcl-p-rb dcl-p-tot"><i></i><span>users see downtime</span><b>≈ ' + MG_DOWN + ' min</b></div>',
        { w: 300, cls: 'card purple hidden' }) +
      It('mg-back', 480, 256, '<div class="hd">rollback plan · 7 days</div>' +
        '<div class="dcl-p-li">keep the on-prem db, read-only</div>' +
        '<div class="dcl-p-li">replicate cloud → on-prem in reverse</div>' +
        '<div class="dcl-p-li">go / no-go on errors and p95 latency</div>',
        { w: 300, cls: 'card green hidden' }) +
      moral('mg-moral', 398, 'Sort every app by the 6 Rs, move chatty parts together, rehearse the way back'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6, 7, 8], say: 'Harbor Tickets lists every app in its data centre: who uses it, what kind it is, and what it <b>calls</b>.', run: function (a) {
        var b = B(a);
        b.show('mg-hdr');
        MG.forEach(function (w, k) { b.later(k * 140, function () { b.show('mg-r' + k); }); });
      }, wait: 2600 },
      { line: [9, 10, 11], say: 'Rules run in order. <code>reports-v1</code> has no users: <b>retire</b> it. <code>payroll</code> must stay on-prem by contract: <b>retain</b>.', run: function (a) {
        var b = B(a);
        mgRules(b, [0, 1]);
        mgStrat(b, 4); b.later(300, function () { mgStrat(b, 5); });
      }, wait: 2800 },
      { line: [12], say: 'Mail is a commodity. Nobody wins by running a mail server, so <b>repurchase</b>: buy a SaaS product instead.', run: function (a) {
        var b = B(a);
        mgRules(b, [2]);
        mgStrat(b, 3);
      }, wait: 2600 },
      { line: [13, 14], say: 'The database moves to a <b>managed DB</b> (replatform). web and api are <b>rehosted</b> as they are. Refactoring can come later.', run: function (a) {
        var b = B(a);
        mgRules(b, [3, 4]);
        mgStrat(b, 2); b.later(250, function () { mgStrat(b, 0); mgStrat(b, 1); });
        b.later(600, function () { b.show('mg-cnt'); });
      }, wait: 3000 },
      { line: [15, 16, 17, 18], say: 'Can the db move first, alone? Each page sends ' + MG_Q + ' queries. Over the WAN that adds <b>' + MG_SPLIT + ' ms</b>; in one region, <b>' + MG_TOG + ' ms</b>.', run: function (a) {
        var b = B(a);
        b.hide('mg-rule'); b.show('mg-lat');
        b.add('mg-r0 mg-r1 mg-r2', 'glow');
        b.css('mg-l0', 'width', '100%');
        b.css('mg-l1', 'width', (MG_TOG / MG_SPLIT * 100).toFixed(1) + '%');
      }, wait: 3200 },
      { line: [19, 20], say: 'So the plan has <b>waves</b>. Wave 1 is easy wins (mail, retire reports). Wave 2 moves web, api and db <b>together</b>. payroll stays.', run: function (a) {
        var b = B(a);
        b.rm('mg-r0 mg-r1 mg-r2', 'glow');
        MG.forEach(function (w, k) {
          var v = mgWave(w.k);
          b.later(k * 120, function () { b.set('mg-r' + k + 'w', v ? 'W' + v : 'stays'); b.tone('mg-r' + k + 'w', v === 2 ? 'blue' : v === 1 ? 'purple' : 'amber'); });
        });
      }, wait: 3000 },
      { line: [21], say: 'Days before the cutover, copy the db: ' + MG_GB + ' GB over ' + MG_GBPS + ' Gbps takes <b>≈ ' + MG_COPY + ' min</b>. After that, replication sends only the changes.', run: function (a) {
        var b = B(a);
        b.hide('mg-lat'); b.show('mg-copy'); b.add('mg-r2', 'glow');
        b.send('mg-r2', 'mg-copy', 'replicate', 'dcl-p-pk');
      }, wait: 3000 },
      { line: [22, 23], say: 'Cutover night is a rehearsed runbook: TTL already lowered, freeze writes, final sync, switch DNS. Downtime ≈ <b>' + MG_DOWN + ' min</b>.', run: function (a) {
        var b = B(a);
        b.rm('mg-r2', 'glow');
        b.hide('mg-copy'); b.show('mg-cut'); b.add('mg-cut', 'glow');
      }, wait: 3200 },
      { line: [24], say: 'Keep a way back for 7 days: the old db stays read-only and changes flow back to it. Move only on clear go / no-go numbers.', run: function (a) {
        var b = B(a);
        b.rm('mg-cut', 'glow');
        b.show('mg-back');
        b.later(500, function () { b.show('mg-moral'); });
      }, wait: 3600 }
    ]
  });

  /* ======================= R2. Outage postmortem: Pebble Pay ======================= */
  var PM_T = { change: 0, impact: 4, alert: 9, ack: 12, rollback: 31, healthy: 33 };   /* minutes after 14:00 */
  var PM_EV = ['change', 'impact', 'alert', 'ack', 'rollback', 'healthy'];
  var PM_LBL = ['LB change', 'impact', 'alert', 'ack', 'rollback', 'healthy'];
  var PM_TONE = ['amber', 'red', 'amber', 'blue', 'purple', 'green'];
  var PM_RPM = 1500, PM_SLO = 0.999;
  var PM_BUDGET = 30 * 24 * 60 * (1 - PM_SLO);                  /* 43.2 min a month */
  var PM_TTD = PM_T.alert - PM_T.impact;                         /* 5 */
  var PM_IMP = PM_T.healthy - PM_T.impact;                       /* 29 */
  var PM_FAILED = PM_IMP * PM_RPM;                               /* 43,500 */
  var PM_BURN = Math.round(PM_IMP / PM_BUDGET * 100);            /* 67 */
  var PM_LEFT = (PM_BUDGET - PM_IMP).toFixed(1);                 /* 14.2 */
  if (PM_BUDGET.toFixed(1) !== '43.2' || PM_TTD !== 5 || PM_IMP !== 29 || PM_FAILED !== 43500 || PM_BURN !== 67 || PM_LEFT !== '14.2') throw new Error('cl-outage-postmortem: data');
  var pmX = function (m) { return 60 + m * 17; };
  var PM_AY = 300;
  var PM_WHY = [
    'Users got 503 errors: the load balancer had 0 healthy targets.',
    'The health check asked for /healthz; the app only serves /health.',
    'The LB change went straight to prod: no staging, no canary.',
    'No alert on healthy-target count, so finding the cause took long.'
  ];
  var PM_ACT = [
    ['alert when healthy targets &lt; 2', 'SRE', 'Nov 11'],
    ['staging + canary for LB changes', 'Platform', 'Nov 18'],
    ['dashboard + runbook for 503s', 'On-call', 'Nov 18']
  ];
  var pmArch = 'pm-u pm-lb pm-t0 pm-t1 pm-t2 pm-m';
  var pmWires = 'pm-w0 pm-w1 pm-w2 pm-w3';
  var pmEvent = function (b, k) { b.show('pm-p' + k + ' pm-e' + k); b.flash('pm-p' + k, 'pulse'); };
  var pmTarget = function (b, k, ok) { b.tone('pm-t' + k, ok ? 'green' : 'red'); b.set('pm-t' + k + 's', ok ? 'passing' : '404 · failing'); };

  S.push({
    level: 'pro', id: 'cl-outage-postmortem', title: 'Case: Outage & Postmortem', pillar: 'Operations', file: 'postmortem.py', lang: 'python',
    tag: 'One small load-balancer change took Pebble Pay down for 29 minutes. A <b>blameless postmortem</b> turns the timeline into numbers, causes and owned fixes.',
    code: [
      '# Pebble Pay · incident Nov 4 · blameless',
      'T = {             # minutes after 14:00',
      '  "change": 0,    # health check → /healthz',
      '  "impact": 4,    # last healthy target gone',
      '  "alert": 9,     # 5xx > 5% for 5 min',
      '  "ack": 12,      # on-call responds',
      '  "rollback": 31, # change reverted',
      '  "healthy": 33}  # checks pass again',
      'RPM, SLO = 1500, 0.999',
      'budget = 30 * 24 * 60 * (1 - SLO)  # 43.2',
      'ttd = T["alert"] - T["impact"]     # 5',
      'impact = T["healthy"] - T["impact"]  # 29',
      'failed = impact * RPM              # 43,500',
      'burned = impact / budget           # 67%',
      'whys = [',
      '  "503s: LB had 0 healthy targets",',
      '  "check asked /healthz, app has /health",',
      '  "LB change skipped staging + canary",',
      '  "no alert on healthy-target count"]',
      'actions = [  # owners are teams, not people',
      '  ("alert: healthy targets < 2", "SRE"),',
      '  ("staging + canary for LB", "Platform"),',
      '  ("503 dashboard + runbook", "On-call")]'
    ].join('\n'),
    html: svg(
      W('pm-w0', 'M 130 104 L 158 104') +
      range(3).map(function (k) { var y = 63 + k * 46; return W('pm-w' + (k + 1), 'M 390 96 C 410 96, 408 ' + y + ', 428 ' + y); }).join('') +
      '<path id="' + P + 'pm-ax" class="dcl-p-axis dcl-p-off" d="M 50 ' + PM_AY + ' L 750 ' + PM_AY + '"/>') +
      /* --- system --- */
      It('pm-u', 20, 74, '<b>users</b><small>' + PM_RPM.toLocaleString('en-US') + ' req/min</small>', { w: 110, h: 60, cls: 'dcl-p-box gray hidden' }) +
      It('pm-lb', 160, 44, '<div class="hd">load balancer</div>' +
        '<div class="field"><i>health check</i><b' + hid('pm-lbc') + '>/health</b></div>' +
        '<div class="field"><i>healthy targets</i><b' + hid('pm-lbh') + '>3 / 3</b></div>', { w: 230, cls: 'card blue hidden' }) +
      range(3).map(function (k) {
        return It('pm-t' + k, 430, 44 + k * 46, '<b>app-' + (k + 1) + '</b><small' + hid('pm-t' + k + 's') + '>passing</small>', { w: 170, h: 38, cls: 'dcl-p-tg green hidden' });
      }).join('') +
      It('pm-m', 630, 44, '<div class="hd">5xx rate</div><div class="dcl-p-big"' + hid('pm-err') + '>0%</div><small class="dcl-p-sm">of all requests</small>', { w: 150, cls: 'card green hidden' }) +
      /* --- review cards --- */
      It('pm-bud', 520, 40, '<div class="hd">error budget · SLO 99.9%</div>' +
        '<div class="field"><i>budget / month</i><b>' + PM_BUDGET.toFixed(1) + ' min</b></div>' +
        '<div class="field"><i>this outage</i><b>' + PM_IMP + ' min</b></div>' +
        '<div class="dcl-p-gauge"><i' + hid('pm-g') + ' style="width:0"></i></div>' +
        '<div class="dcl-p-gl"><b>' + PM_BURN + '% used</b><span>' + PM_LEFT + ' min left</span></div>', { w: 260, cls: 'card red hidden' }) +
      It('pm-why', 20, 34, '<div class="hd">why? · ask until you reach the system</div>' +
        PM_WHY.map(function (t, k) { return '<div class="dcl-p-why hidden"' + hid('pm-y' + k) + '><b>' + (k + 1) + '</b><span>' + t + '</span></div>'; }).join(''),
        { w: 480, cls: 'card amber hidden' }) +
      It('pm-act', 20, 40, '<div class="hd">action items · owner · due</div>' +
        PM_ACT.map(function (r, k) { return '<div class="dcl-p-act hidden"' + hid('pm-c' + k) + '><span>' + r[0] + '</span><i>' + r[1] + '</i><b>' + r[2] + '</b></div>'; }).join(''),
        { w: 480, cls: 'card green hidden' }) +
      /* --- timeline --- */
      It('pm-tl', 20, 206, '', { w: 760, h: 182, cls: 'dcl-p-panel hidden' }) +
      It('pm-tlt', 36, 214, 'incident timeline · Nov 4', { cls: 'label hidden' }) +
      [0, 10, 20, 30, 40].map(function (m, k) { return It('pm-k' + k, pmX(m) - 24, PM_AY + 10, '14:' + pad2(m), { w: 48, cls: 'dcl-p-tick hidden' }); }).join('') +
      PM_EV.map(function (e, k) {
        var x = pmX(PM_T[e]);
        return It('pm-p' + k, x - 6, PM_AY - 6, '', { w: 12, h: 12, cls: 'dcl-p-pt ' + PM_TONE[k] + ' hidden' }) +
          It('pm-e' + k, x - 40, k % 2 ? 268 : 246, PM_LBL[k], { w: 80, cls: 'dcl-p-ev ' + PM_TONE[k] + ' hidden' });
      }).join('') +
      It('pm-ttd', pmX(PM_T.impact), 332, 'TTD ' + PM_TTD + ' min', { w: pmX(PM_T.alert) - pmX(PM_T.impact), h: 22, cls: 'dcl-p-band amber hidden' }) +
      It('pm-imp', pmX(PM_T.impact), 358, 'impact ' + PM_IMP + ' min · ' + PM_FAILED.toLocaleString('en-US') + ' failed requests',
        { w: pmX(PM_T.healthy) - pmX(PM_T.impact), h: 24, cls: 'dcl-p-band red hidden' }) +
      moral('pm-moral', 398, 'Blameless: fix the system so the same slip cannot reach users again'),
    steps: [
      { line: [8], say: 'A normal afternoon at Pebble Pay: ' + PM_RPM.toLocaleString('en-US') + ' requests a minute, the load balancer sends them to <b>3 healthy</b> app servers.', run: function (a) {
        var b = B(a);
        b.show(pmArch); b.draw(pmWires);
        b.send('pm-u', 'pm-lb', 'GET', 'dcl-p-pk');
        b.later(700, function () { range(3).forEach(function (k) { b.send('pm-lb', 'pm-t' + k, '', 'dcl-p-dot'); }); });
      }, wait: 2600 },
      { line: [0, 1, 2], say: '14:00: an infrastructure change sets the load balancer’s health check path to <code>/healthz</code>. The app only answers <code>/health</code>.', run: function (a) {
        var b = B(a);
        b.show('pm-tl pm-tlt ' + keys('pm-k', 5)); a.rm(q('pm-ax'), 'dcl-p-off');
        pmEvent(b, 0);
        b.set('pm-lbc', '/healthz'); b.tone('pm-lbc', 'amber'); b.add('pm-lb', 'glow');
      }, wait: 2800 },
      { line: [3], say: 'Each server fails its checks and is removed. By 14:04 there are <b>0 healthy targets</b>: every request gets a 503.', run: function (a) {
        var b = B(a);
        b.rm('pm-lb', 'glow');
        range(3).forEach(function (k) { b.later(k * 400, function () { pmTarget(b, k, false); b.set('pm-lbh', (2 - k) + ' / 3'); }); });
        b.later(1200, function () {
          b.tone('pm-lbh', 'red'); b.set('pm-err', '100%'); b.tone('pm-m', 'red');
          pmEvent(b, 1);
          b.send('pm-lb', 'pm-u', '503', 'bad');
        });
      }, wait: 3200 },
      { line: [4, 10], say: 'The alert waits for 5xx above 5% for 5 minutes, so it fires at 14:09. <b>Time to detect: ' + PM_TTD + ' min.</b>', run: function (a) {
        var b = B(a);
        pmEvent(b, 2);
        b.show('pm-ttd'); b.flash('pm-m', 'shake');
      }, wait: 2800 },
      { line: [5, 6, 7, 11, 12], say: 'On-call first suspects the database. At 14:31 they roll back the change; checks pass at 14:33. <b>' + PM_IMP + ' min</b> of impact, ' + PM_FAILED.toLocaleString('en-US') + ' failed requests.', run: function (a) {
        var b = B(a);
        pmEvent(b, 3);
        b.later(500, function () {
          pmEvent(b, 4);
          b.set('pm-lbc', '/health'); b.tone('pm-lbc', 'green');
        });
        b.later(1000, function () {
          range(3).forEach(function (k) { pmTarget(b, k, true); });
          b.set('pm-lbh', '3 / 3'); b.tone('pm-lbh', 'green');
          b.set('pm-err', '0%'); b.tone('pm-m', 'green');
          pmEvent(b, 5); b.show('pm-imp');
        });
      }, wait: 3600 },
      { line: [8, 9, 13], say: 'A 99.9% monthly SLO allows ' + PM_BUDGET.toFixed(1) + ' min of failure. This one outage used <b>' + PM_BURN + '%</b> of it, with ' + PM_LEFT + ' min left for the month.', run: function (a) {
        var b = B(a);
        b.hide(pmArch); b.undraw(pmWires);
        b.show('pm-bud');
        b.css('pm-g', 'width', PM_BURN + '%');
      }, wait: 3200 },
      { line: [14, 15, 16, 17, 18], say: 'Ask <b>why</b> until you reach something the system can change. The root cause is a missing safety net, not the person who made the change.', run: function (a) {
        var b = B(a);
        b.show('pm-why');
        PM_WHY.forEach(function (t, k) { b.later(k * 350, function () { b.show('pm-y' + k); }); });
      }, wait: 3600 },
      { line: [19, 20, 21, 22], say: 'Every cause gets an <b>action item</b> with an owning team and a due date. Each fix makes the slip impossible or caught early; nobody is named as the cause.', run: function (a) {
        var b = B(a);
        b.hide('pm-why'); b.show('pm-act');
        PM_ACT.forEach(function (r, k) { b.later(k * 300, function () { b.show('pm-c' + k); }); });
      }, wait: 3200 },
      { say: 'The numbers (TTD, impact, budget) show how bad it was; the fixes make the next one shorter or impossible.', run: function (a) {
        B(a).show('pm-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= R3. Multi-account landing zone: Lumen Health ======================= */
  var MA_OU = [
    { n: 'security', t: 'green', acc: [['log-archive', 700], ['audit', 150]] },
    { n: 'infrastructure', t: 'purple', acc: [['network', 1600]] },
    { n: 'workloads', t: 'blue', acc: [['app-prod', 9800], ['app-staging', 2100], ['app-dev', 3400]] },
    { n: 'sandbox', t: 'amber', acc: [['sbx-ana', 180], ['sbx-ken', 230]] }
  ];
  var MA_SBX = 200;
  var MA_OUSUM = MA_OU.map(function (o) { return o.acc.reduce(function (s, x) { return s + x[1]; }, 0); });
  var MA_TOTAL = MA_OUSUM.reduce(function (s, v) { return s + v; }, 0);
  var MA_OVER = MA_OU[3].acc.filter(function (x) { return x[1] > MA_SBX; }).length;
  if (MA_OUSUM.join() !== '850,1600,15300,410' || MA_TOTAL !== 18160 || MA_OVER !== 1) throw new Error('cl-multi-account: data');
  var maX = function (c) { return 20 + c * 195; };
  var maAcc = function (c, j) { return 'ma-a' + c + j; };
  var MA_ONE = [
    ['prod database', 'customer data', 'blue'], ['prod app', 'serving', 'blue'], ['audit logs', 'who did what', 'green'],
    ['dev VMs', 'experiments', 'gray'], ['cleanup script', 'drops test tables', 'amber'], ['sandbox', 'anyone, anything', 'gray']
  ];
  var MA_GR = ['stop audit logging · everywhere', 'use regions outside eu-1, eu-2', 'make storage public in app-prod'];
  /* request: who, what, verdict, tone, account [ou, index], guardrail row or -1 */
  var MA_REQ = [
    ['admin @ app-dev', 'stop audit logging', 'DENIED · guardrail wins over any role', 'red', [2, 2], 0],
    ['admin @ app-staging', 'start a VM in us-3', 'DENIED · region not allowed', 'red', [2, 1], 1],
    ['admin @ app-prod', 'make a bucket public', 'DENIED · guardrail on app-prod', 'red', [2, 0], 2],
    ['developer @ app-prod', 'drop the orders table', 'DENIED · developers are read-only in prod', 'red', [2, 0], -1],
    ['developer @ app-dev', 'drop a test table', 'ALLOWED · only app-dev can be hurt', 'green', [2, 2], -1]
  ];
  var maTree = 'ma-root ' + keys('ma-u', 4);
  var maOne = 'ma-one ma-risk ' + keys('ma-o', 6);
  var maReq = function (b, r) {
    var R = MA_REQ[r], acc = maAcc(R[4][0], R[4][1]);
    b.show('ma-q');
    b.set('ma-qw', R[0]); b.set('ma-qa', R[1]);
    b.text('ma-qv', '…'); b.tone('ma-qv', 'gray');
    MA_GR.forEach(function (g, k) { b.rm('ma-g' + k, 'glow'); });
    b.send(acc, R[5] >= 0 ? 'ma-root' : 'ma-q', R[1], 'dcl-p-pk');
    b.later(700, function () {
      b.set('ma-qv', R[2]); b.tone('ma-qv', R[3]);
      if (R[5] >= 0) b.add('ma-g' + R[5], 'glow');
    });
  };

  S.push({
    level: 'pro', id: 'cl-multi-account', title: 'Case: Many Accounts, One Organization', pillar: 'Governance', file: 'org.yaml', lang: 'yaml',
    tag: 'Lumen Health splits one crowded cloud account into an <b>organization</b> of small accounts: guardrails set once at the top, one sign-in, one bill split by team.',
    code: [
      '# Lumen Health · one org, many accounts',
      'units:',
      '  security:          # security team only',
      '    - log-archive    # audit logs, write-once',
      '    - audit          # reads every account',
      '  infrastructure:',
      '    - network        # shared network, DNS',
      '  workloads:',
      '    - app-prod',
      '    - app-staging',
      '    - app-dev',
      '  sandbox:           # $200 budget alert each',
      '    - sbx-ana',
      '    - sbx-ken',
      'guardrails:          # apply to all below',
      '  - deny: stop-audit-logging  # even admins',
      '  - deny: regions-outside [eu-1, eu-2]',
      '  - deny: public-storage',
      '    on: [app-prod]',
      'access:              # one sign-in (SSO)',
      '  developers:',
      '    app-dev: admin',
      '    app-prod: read-only',
      'billing: per-account # one invoice, split'
    ].join('\n'),
    html: svg(
      range(4).map(function (c) { var cx = maX(c) + 87; return W('ma-w' + c, 'M 400 80 C 400 94, ' + cx + ' 88, ' + cx + ' 102'); }).join('')) +
      /* --- before: one account --- */
      It('ma-one', 20, 36, '<span class="region-l">one account · lumen-main · everyone is admin</span>', { w: 760, h: 222, cls: 'region hidden' }) +
      MA_ONE.map(function (o, k) {
        return It('ma-o' + k, 44 + (k % 3) * 248, 76 + Math.floor(k / 3) * 86, '<b>' + o[0] + '</b><small' + hid('ma-o' + k + 's') + '>' + o[1] + '</small>',
          { w: 216, h: 62, cls: 'dcl-p-box ' + o[2] + ' hidden' });
      }).join('') +
      It('ma-risk', 20, 272, '<div class="hd">one account = one blast radius</div><div class="dcl-p-tiles">' +
        '<div class="dcl-p-tile">a dev mistake can hit prod</div><div class="dcl-p-tile">one leaked key opens everything</div>' +
        '<div class="dcl-p-tile">one bill: who spent ' + money(MA_TOTAL) + '?</div></div>', { w: 760, cls: 'card red hidden' }) +
      /* --- after: organization --- */
      It('ma-root', 300, 36, '<b>organization · lumen</b><small>root · guardrails live here</small>', { w: 200, h: 44, cls: 'dcl-p-box gray hidden' }) +
      MA_OU.map(function (o, c) {
        return It('ma-u' + c, maX(c), 104, '<span class="region-l">' + o.n + '</span>', { w: 175, h: 156, cls: 'region dcl-p-ou hidden' }) +
          o.acc.map(function (x, j) {
            return It(maAcc(c, j), maX(c) + 10, 136 + j * 38, '<b>' + x[0] + '</b><span class="dcl-p-cost dcl-p-off"' + hid(maAcc(c, j) + 'c') + '>' + money(x[1]) + '</span>',
              { w: 155, h: 32, cls: 'dcl-p-acc ' + o.t + ' hidden' });
          }).join('');
      }).join('') +
      It('ma-g', 20, 272, '<div class="hd">guardrails · deny, set once at the root</div>' +
        MA_GR.map(function (g, k) { return '<div class="dcl-p-gr hidden"' + hid('ma-g' + k) + '><b>✗</b><span>' + g + '</span></div>'; }).join(''),
        { w: 370, cls: 'card red hidden' }) +
      It('ma-q', 410, 272, '<div class="hd">request</div>' +
        '<div class="field"><i' + hid('ma-qw') + '>–</i><b' + hid('ma-qa') + '>–</b></div>' +
        '<div class="dcl-p-verdict gray"' + hid('ma-qv') + '>…</div>', { w: 370, cls: 'card blue hidden' }) +
      It('ma-bill', 20, 272, '<div class="hd">one invoice · split by account</div><div class="dcl-p-kpis">' +
        MA_OU.map(function (o, c) { return '<div class="dcl-p-kpi ' + o.t + '"><i>' + o.n + '</i><b>' + money(MA_OUSUM[c]) + '</b></div>'; }).join('') +
        '<div class="dcl-p-kpi dcl-p-sum"><i>total</i><b>' + money(MA_TOTAL) + '</b></div></div>' +
        '<div class="dcl-p-note">sbx-ken spent ' + money(MA_OU[3].acc[1][1]) + ', over its ' + money(MA_SBX) + ' budget: an alert goes to its owner.</div>',
        { w: 760, cls: 'card gray hidden' }) +
      moral('ma-moral', 398, 'Separate accounts limit the damage; guardrails at the top cannot be switched off below'),
    steps: [
      { line: [0], say: 'Today Lumen Health runs everything in <b>one account</b>. A cleanup script meant for dev drops the <b>prod</b> orders table: nothing stood in its way.', run: function (a) {
        var b = B(a);
        b.show('ma-one'); MA_ONE.forEach(function (o, k) { b.later(k * 100, function () { b.show('ma-o' + k); }); });
        b.later(700, function () { b.send('ma-o4', 'ma-o0', 'DROP orders', 'bad'); });
        b.later(1400, function () { b.tone('ma-o0', 'red'); b.set('ma-o0s', 'orders table gone'); b.show('ma-risk'); });
      }, wait: 3400 },
      { line: [1], say: 'The fix: an <b>organization</b> holding many small accounts, grouped into units. Each account is its own wall: its own resources, limits and bill.', run: function (a) {
        var b = B(a);
        b.hide(maOne);
        b.show(maTree); b.draw(keys('ma-w', 4));
      }, wait: 2800 },
      { line: [2, 3, 4], say: 'The <b>security</b> unit holds a log archive that nobody else can write to or delete, and an audit account that can read every other account.', run: function (a) {
        var b = B(a);
        b.show(maAcc(0, 0) + ' ' + maAcc(0, 1)); b.add('ma-u0', 'dcl-p-hot');
      }, wait: 2800 },
      { line: [5, 6, 7, 8, 9, 10, 11, 12, 13], say: 'Shared network in one account; prod, staging and dev each in <b>their own</b>; sandboxes for experiments with a budget alert.', run: function (a) {
        var b = B(a);
        b.rm('ma-u0', 'dcl-p-hot');
        [1, 2, 3].forEach(function (c, n) {
          b.later(n * 300, function () { MA_OU[c].acc.forEach(function (x, j) { b.show(maAcc(c, j)); }); });
        });
      }, wait: 3000 },
      { line: [14, 15], say: 'A <b>guardrail</b> at the root applies to every account below. Even an admin in app-dev cannot stop audit logging.', run: function (a) {
        var b = B(a);
        b.show('ma-g ma-g0');
        maReq(b, 0);
      }, wait: 3000 },
      { line: [16], say: 'Only two regions are allowed (data must stay in the EU). A VM in us-3 is refused, whatever the role says.', run: function (a) {
        var b = B(a);
        b.show('ma-g1');
        maReq(b, 1);
      }, wait: 2800 },
      { line: [17, 18], say: 'Guardrails can target one account: in <b>app-prod</b> no storage can ever be made public.', run: function (a) {
        var b = B(a);
        b.show('ma-g2');
        maReq(b, 2);
      }, wait: 2800 },
      { line: [19, 20, 21, 22], say: 'People sign in once and get a <b>role per account</b>. The dev script from step 1 is now harmless in prod, and in dev it can only hurt dev.', run: function (a) {
        var b = B(a);
        maReq(b, 3);
        b.later(1600, function () { maReq(b, 4); });
      }, wait: 4200 },
      { line: [23], say: 'One invoice, split by account: workloads cost ' + money(MA_OUSUM[2]) + ' of ' + money(MA_TOTAL) + ', and the sandbox over its ' + money(MA_SBX) + ' budget raises an alert.', run: function (a) {
        var b = B(a);
        b.hide('ma-g ma-q');
        b.show('ma-bill');
        MA_OU.forEach(function (o, c) { o.acc.forEach(function (x, j) { b.rm(maAcc(c, j) + 'c', 'dcl-p-off'); }); });
        b.tone(maAcc(3, 1), 'red');
      }, wait: 3200 },
      { say: 'Accounts are the strongest wall a cloud gives you: use them to separate prod, teams and experiments.', run: function (a) {
        B(a).show('ma-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= R4. Finding waste in a cloud bill: Kumo Mart ======================= */
  /* name, team tag today (null = untagged), owner found from creation logs (null = nobody), $ / month, requests in 30 days */
  var CO = [
    ['shop-web', 'shop', 'shop', 9800, 4.1e6],
    ['shop-db', 'shop', 'shop', 7200, 4.1e6],
    ['search', null, 'search', 6400, 2.2e6],
    ['analytics', null, 'data', 6000, 9e3],
    ['old-staging', null, 'shop', 3100, 0],
    ['load-test', null, 'search', 2400, 0],
    ['cdn-egress', 'shop', 'shop', 3900, 3.8e6],
    ['disks-x7', null, null, 1200, 0]
  ];
  var CO_TEAMS = ['shop', 'search', 'data'];
  var CO_TTONE = { shop: 'blue', search: 'purple', data: 'green' };
  var coSum = function (f) { return CO.reduce(function (s, r) { return s + (f(r) ? r[3] : 0); }, 0); };
  var CO_BILL = coSum(function () { return true; });
  var CO_TAGGED = coSum(function (r) { return r[1]; });
  var CO_OWNED = coSum(function (r) { return r[2]; });
  var CO_TEAM = CO_TEAMS.map(function (t) { return coSum(function (r) { return r[2] === t; }); });
  var CO_NOBODY = CO_BILL - CO_OWNED;
  var CO_IDLE = coSum(function (r) { return r[4] === 0; });
  var CO_ORDERS = 200000, CO_NEXT = [46000, 260000];           /* next month: bill, orders */
  var coUnit = function (bill, orders) { return bill / orders; };
  var CO_PER_TB = 5, CO_SCAN = 1000, CO_PART = 0.30;             /* serverless query: $ per TB scanned */
  var CO_CLUSTER = CO[3][3];
  var CO_SERVERLESS = CO_PER_TB * CO_SCAN;
  var CO_BREAK = CO_CLUSTER / CO_PER_TB;
  var CO_PARTED = Math.round(CO_PER_TB * CO_SCAN * CO_PART);
  var CO_SAVED = CO_IDLE + CO_CLUSTER - CO_PARTED;
  var CO_NEW = CO_BILL - CO_SAVED;
  var pct = function (v) { return Math.round(v * 100) + '%'; };
  var usd = function (v, d) { return '$' + v.toFixed(d); };
  if (CO_BILL !== 40000 || CO_TAGGED !== 20900 || pct(CO_TAGGED / CO_BILL) !== '52%' || CO_TEAM.join() !== '24000,8800,6000' ||
      CO_NOBODY !== 1200 || pct(CO_OWNED / CO_BILL) !== '97%' || CO_IDLE !== 6700 || usd(coUnit(CO_BILL, CO_ORDERS), 2) !== '$0.20' ||
      usd(coUnit(CO_NEXT[0], CO_NEXT[1]), 3) !== '$0.177' || CO_SERVERLESS !== 5000 || CO_BREAK !== 1200 || CO_PARTED !== 1500 ||
      CO_SAVED !== 11200 || CO_NEW !== 28800 || usd(coUnit(CO_NEW, CO_ORDERS), 3) !== '$0.144') throw new Error('cl-cost-optimisation: data');
  var CO_ROWS = keys('co-r', CO.length);
  var coRow = function (r, k) {
    return It('co-r' + k, 20, 62 + k * 36,
      '<b class="dcl-p-nm">' + r[0] + '</b><span class="dcl-p-st"' + hid('co-r' + k + 't') + '>' + (r[1] || '?') + '</span>' +
      '<span class="dcl-p-num dcl-p-usd">' + money(r[3]) + '</span><span class="dcl-p-st dcl-p-use"' + hid('co-r' + k + 'u') + '>–</span>',
      { w: 470, h: 30, cls: 'dcl-p-row gray hidden' });
  };
  var coTeamRow = function (k, label, v, t) {
    return '<div class="dcl-p-br ' + t + ' hidden"' + hid('co-m' + k) + '><i>' + label + '</i><span class="dcl-p-trk"><i style="width:' +
      (v / CO_TEAM[0] * 100).toFixed(1) + '%"></i></span><b>' + money(v) + '</b></div>';
  };
  var coBar = function (k, label, v, t) {
    return '<div class="dcl-p-lat ' + t + ' hidden"' + hid('co-d' + k) + '><i>' + label + '</i><span class="dcl-p-trk"><i style="width:' +
      (v / CO_CLUSTER * 100).toFixed(1) + '%"></i></span><b>' + money(v) + '</b></div>';
  };
  var coCards = 'co-tag co-idle co-unit co-dec co-sum';
  var coCard = function (b, k) { b.hide(coCards); b.show(k); };

  S.push({
    level: 'pro', id: 'cl-cost-optimisation', title: 'Case: Finding Waste in a Cloud Bill', pillar: 'FinOps', file: 'bill_audit.py', lang: 'python',
    tag: 'Kumo Mart’s bill is ' + money(CO_BILL) + ' a month and nobody knows who spends it. Give every dollar an <b>owner</b>, find what is <b>idle</b>, track <b>cost per order</b>, and decide with a break-even.',
    code: [
      '# Kumo Mart · where does $40,000 go?',
      'RES = [  # name, team tag, $/month, req 30d',
      '  ("shop-web", "shop", 9800, 4.1e6),',
      '  ("shop-db", "shop", 7200, 4.1e6),',
      '  ("search", None, 6400, 2.2e6),',
      '  ("analytics", None, 6000, 9e3),',
      '  ("old-staging", None, 3100, 0),',
      '  ("load-test", None, 2400, 0),',
      '  ("cdn-egress", "shop", 3900, 3.8e6),',
      '  ("disks-x7", None, 1200, 0)]',
      'tagged = sum(c for n, t, c, r in RES if t)',
      'print(tagged / 40000)        # 0.52',
      'idle = sum(c for *_, c, r in RES if r == 0)',
      'print(idle)                  # 6700',
      'ORDERS = 200_000',
      'print(40000 / ORDERS)        # $0.20/order',
      'PER_TB, SCAN_TB = 5, 1000    # pay per scan',
      'cluster = 6000               # always on',
      'serverless = PER_TB * SCAN_TB     # 5000',
      'break_even = cluster / PER_TB     # 1200',
      'parted = PER_TB * SCAN_TB * 0.30  # 1500',
      'saved = idle + cluster - parted   # 11200',
      'print((40000 - saved) / ORDERS)  # $0.144'
    ].join('\n'),
    html: svg() +
      It('co-hdr', 20, 36, '<b class="dcl-p-nm">resource</b><span class="dcl-p-st">team</span><span class="dcl-p-num dcl-p-usd">$ / month</span>' +
        '<span class="dcl-p-st dcl-p-use">use · 30 d</span>', { w: 470, h: 22, cls: 'dcl-p-row dcl-p-head hidden' }) +
      CO.map(coRow).join('') +
      It('co-tot', 20, 356, '<b class="dcl-p-nm">total</b><span class="dcl-p-num dcl-p-usd"' + hid('co-totv') + '>' + money(CO_BILL) + '</span>',
        { w: 470, h: 30, cls: 'dcl-p-row dcl-p-total hidden' }) +
      It('co-tag', 510, 36, '<div class="hd">spend with an owner</div>' +
        '<div class="dcl-p-gauge"><i' + hid('co-tg') + ' style="width:0"></i></div>' +
        '<div class="dcl-p-gl"><b' + hid('co-tgv') + '>–</b><span' + hid('co-tgn') + '>–</span></div>' +
        CO_TEAMS.map(function (t, k) { return coTeamRow(k, t, CO_TEAM[k], CO_TTONE[t]); }).join('') +
        coTeamRow(3, 'nobody', CO_NOBODY, 'red'), { w: 270, cls: 'card amber hidden' }) +
      It('co-idle', 510, 36, '<div class="hd">no traffic for 30 days</div>' +
        CO.filter(function (r) { return r[4] === 0; }).map(function (r) {
          return '<div class="dcl-p-rb"><i>' + r[0] + '</i><span>' + (r[2] || 'no owner') + '</span><b>' + money(r[3]) + '</b></div>';
        }).join('') +
        '<div class="dcl-p-rb dcl-p-tot red"><i></i><span>waste found</span><b>' + money(CO_IDLE) + '</b></div>' +
        '<div class="dcl-p-note">Owners get 14 days to object, then it is deleted.</div>', { w: 270, cls: 'card red hidden' }) +
      It('co-unit', 510, 36, '<div class="hd">unit cost</div><div class="dcl-p-big">' + usd(coUnit(CO_BILL, CO_ORDERS), 2) + '</div>' +
        '<small class="dcl-p-sm">per order · ' + money(CO_BILL) + ' / ' + CO_ORDERS.toLocaleString('en-US') + '</small>' +
        '<div class="dcl-p-li hidden"' + hid('co-u1') + '>next month: bill ' + money(CO_NEXT[0]) + ' (+' + pct(CO_NEXT[0] / CO_BILL - 1) + ')</div>' +
        '<div class="dcl-p-li hidden"' + hid('co-u2') + '>orders ' + CO_NEXT[1].toLocaleString('en-US') + ' (+' + pct(CO_NEXT[1] / CO_ORDERS - 1) + ')</div>' +
        '<div class="dcl-p-rb dcl-p-tot green hidden"' + hid('co-u3') + '><i>per order</i><span>healthy growth</span><b>' + usd(coUnit(CO_NEXT[0], CO_NEXT[1]), 3) + '</b></div>',
        { w: 270, cls: 'card blue hidden' }) +
      It('co-dec', 510, 36, '<div class="hd">analytics · which engine?</div>' +
        coBar(0, 'cluster', CO_CLUSTER, 'gray') + coBar(1, CO_SCAN + ' TB', CO_SERVERLESS, 'amber') + coBar(2, (CO_SCAN * CO_PART) + ' TB', CO_PARTED, 'green') +
        '<div class="dcl-p-note hidden"' + hid('co-be') + '>Break-even: ' + CO_BREAK.toLocaleString('en-US') + ' TB a month. Above it the cluster is cheaper.</div>' +
        '<div class="dcl-p-note hidden"' + hid('co-pt') + '>Partition by date so a query reads ' + pct(CO_PART) + ' of the data. Add a scan limit per query.</div>',
        { w: 270, cls: 'card purple hidden' }) +
      It('co-sum', 510, 36, '<div class="hd">result per month</div>' +
        '<div class="field"><i>idle removed</i><b>−' + money(CO_IDLE) + '</b></div>' +
        '<div class="field"><i>analytics</i><b>−' + money(CO_CLUSTER - CO_PARTED) + '</b></div>' +
        '<div class="field"><i>new bill</i><b>' + money(CO_NEW) + '</b></div>' +
        '<div class="field"><i>per order</i><b>' + usd(coUnit(CO_NEW, CO_ORDERS), 3) + '</b></div>', { w: 270, cls: 'card green hidden' }) +
      moral('co-moral', 400, 'Give every dollar an owner, measure cost per order, decide with a break-even'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], say: 'Kumo Mart pays <b>' + money(CO_BILL) + '</b> a month. Listed by resource, the bill does not say who owns each line or whether it is used.', run: function (a) {
        var b = B(a);
        b.show('co-hdr co-tot');
        CO.forEach(function (r, k) { b.later(k * 110, function () { b.show('co-r' + k); }); });
      }, wait: 2800 },
      { line: [10, 11], say: 'Only <b>' + pct(CO_TAGGED / CO_BILL) + '</b> of the spend carries a team tag. ' + money(CO_BILL - CO_TAGGED) + ' a month has no owner to ask.', run: function (a) {
        var b = B(a);
        coCard(b, 'co-tag');
        b.css('co-tg', 'width', pct(CO_TAGGED / CO_BILL)); b.text('co-tgv', pct(CO_TAGGED / CO_BILL) + ' tagged'); b.text('co-tgn', money(CO_BILL - CO_TAGGED) + ' unknown');
        CO.forEach(function (r, k) { b.tone('co-r' + k + 't', r[1] ? CO_TTONE[r[1]] : 'amber'); });
      }, wait: 2800 },
      { line: [1], say: 'A tag policy blocks new untagged resources, and creation logs name the owners of the old ones. Now ' + pct(CO_OWNED / CO_BILL) + ' has an owner; shop spends ' + money(CO_TEAM[0]) + '.', run: function (a) {
        var b = B(a);
        coCard(b, 'co-tag');
        CO.forEach(function (r, k) {
          if (!r[1]) b.later(k * 80, function () { b.set('co-r' + k + 't', r[2] || 'none'); b.tone('co-r' + k + 't', r[2] ? CO_TTONE[r[2]] : 'red'); });
        });
        b.later(700, function () {
          b.css('co-tg', 'width', pct(CO_OWNED / CO_BILL)); b.text('co-tgv', pct(CO_OWNED / CO_BILL) + ' owned'); b.text('co-tgn', money(CO_NOBODY) + ' nobody');
          b.show(keys('co-m', 4)); b.tone('co-tag', 'green');
        });
      }, wait: 3200 },
      { line: [12, 13], say: 'Join the bill with traffic: three resources had <b>zero requests</b> in 30 days. Old staging, a forgotten load test and 7 loose disks: <b>' + money(CO_IDLE) + '</b>.', run: function (a) {
        var b = B(a);
        coCard(b, 'co-idle');
        CO.forEach(function (r, k) {
          b.text('co-r' + k + 'u', r[4] ? 'in use' : '0 req'); b.tone('co-r' + k + 'u', r[4] ? 'green' : 'red');
          if (!r[4]) b.tone('co-r' + k, 'red');
        });
      }, wait: 3000 },
      { line: [14, 15], say: 'The number to track is <b>cost per order</b>: ' + money(CO_BILL) + ' ÷ ' + CO_ORDERS.toLocaleString('en-US') + ' orders = <b>' + usd(coUnit(CO_BILL, CO_ORDERS), 2) + '</b>.', run: function (a) {
        var b = B(a);
        coCard(b, 'co-unit');
        CO.forEach(function (r, k) { if (!r[4]) b.add('co-r' + k, 'dim'); });
        b.set('co-totv', money(CO_BILL - CO_IDLE) + ' after clean-up');
      }, wait: 2800 },
      { line: [14, 15], say: 'Next month the bill rises ' + pct(CO_NEXT[0] / CO_BILL - 1) + ', but orders rise ' + pct(CO_NEXT[1] / CO_ORDERS - 1) + '. Cost per order <b>falls</b> to ' + usd(coUnit(CO_NEXT[0], CO_NEXT[1]), 3) + ': that is healthy growth, not waste.', run: function (a) {
        var b = B(a);
        coCard(b, 'co-unit');
        b.show('co-u1'); b.later(400, function () { b.show('co-u2'); }); b.later(800, function () { b.show('co-u3'); });
      }, wait: 3200 },
      { line: [16, 17, 18, 19], say: 'The data team’s always-on cluster costs ' + money(CO_CLUSTER) + '. A pay-per-scan query service at $' + CO_PER_TB + '/TB on ' + CO_SCAN + ' TB costs ' + money(CO_SERVERLESS) + '. Break-even: <b>' + CO_BREAK + ' TB</b>.', run: function (a) {
        var b = B(a);
        coCard(b, 'co-dec');
        b.rm(CO_ROWS, 'glow'); b.add('co-r3', 'glow');
        b.show('co-d0'); b.later(350, function () { b.show('co-d1'); }); b.later(700, function () { b.show('co-be'); });
      }, wait: 3400 },
      { line: [20], say: 'Partition the data by date and most queries read ' + pct(CO_PART) + ' of it: <b>' + money(CO_PARTED) + '</b>. The cost of choosing pay-per-scan: slower first queries and a bill that grows with use, so add a scan limit.', run: function (a) {
        var b = B(a);
        coCard(b, 'co-dec');
        b.show('co-d0 co-d1 co-be co-d2 co-pt');
      }, wait: 3600 },
      { line: [21, 22], say: 'Result: <b>' + money(CO_SAVED) + '</b> a month saved. The bill drops to ' + money(CO_NEW) + ', and each order now costs <b>' + usd(coUnit(CO_NEW, CO_ORDERS), 3) + '</b> instead of ' + usd(coUnit(CO_BILL, CO_ORDERS), 2) + '.', run: function (a) {
        var b = B(a);
        b.rm(CO_ROWS, 'glow');
        coCard(b, 'co-sum'); b.add('co-sum', 'glow');
        b.set('co-totv', money(CO_NEW));
      }, wait: 3200 },
      { say: 'Waste hides in lines nobody owns. Tags, traffic and cost per order show you where to look.', run: function (a) {
        var b = B(a);
        b.rm('co-sum', 'glow'); b.show('co-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cl-migration-case': {
      facts: [
        ['The 6 Rs', 'retire, retain, repurchase (SaaS), rehost (lift and shift), replatform (small changes, e.g. a managed DB), refactor (redesign)'],
        ['Discovery', 'Inventory every app, its users, owner, data size and what it talks to, before choosing anything'],
        ['Move groups', 'Apps that call each other many times per request move in the same wave, or latency explodes'],
        ['Cutover', 'Copy data early, replicate changes, lower DNS TTL in advance; downtime ≈ freeze + final sync + DNS switch']
      ],
      pitfalls: [
        'Refactoring everything during the move: two big changes at once, and nobody knows which one broke it.',
        'Moving a database before the apps that call it many times per page: each query now crosses the WAN.',
        'No rollback plan: once writes land only in the cloud, there is no way back unless you replicate in reverse.'
      ],
      uses: [
        'A data-centre lease ends and hundreds of apps must move by a fixed date.',
        'Retiring old apps found during discovery, which often cuts the scope by 10–20%.',
        'Wave planning: easy, low-risk apps first to train the team, critical systems later.'
      ],
      interview: [
        { q: 'When would you rehost instead of refactor?', a: 'When time is short or the app works fine as it is. Rehosting gets you out of the data centre quickly with low risk; you refactor later, one piece at a time, once it runs in the cloud and you can measure it.' },
        { q: 'How do you keep downtime short when moving a large database?', a: 'Copy it well before the cutover, keep it in sync with continuous replication, lower the DNS TTL a day ahead, then freeze writes, let the last changes sync, check counts and switch. Downtime becomes minutes instead of the hours a full copy would take.' },
        { q: 'What goes into a go / no-go decision?', a: 'Clear numbers agreed in advance: error rate, p95 latency, key business metrics such as orders per minute, and data checks such as row counts. If any is outside its limit, you roll back.' }
      ]
    },
    'cl-outage-postmortem': {
      facts: [
        ['Blameless', 'Ask what in the system allowed the mistake, not who made it; people share more when they are not afraid'],
        ['TTD / TTM', 'Time to detect (impact → alert) and time to mitigate (impact → users OK again); track them across incidents'],
        ['Error budget', '(1 − SLO) × period: 99.9% of 30 days = 43.2 min; when it runs low, slow down risky changes'],
        ['Action items', 'Each has an owning team and a due date, and is tracked until done; prefer fixes that make the slip impossible']
      ],
      pitfalls: [
        'Stopping at “human error”: the real question is why one person’s change could reach every user at once.',
        'Action items with no owner or date: the same outage comes back next quarter.',
        'Alerting only on symptoms with a long wait (5 min) and never on simple causes such as healthy-target count.'
      ],
      uses: [
        'After every user-facing incident, and after near-misses that were caught by luck.',
        'Sharing reviews widely so other teams learn from the same failure mode.',
        'Using error-budget burn to decide whether to keep shipping features or focus on reliability.'
      ],
      interview: [
        { q: 'What makes a postmortem “blameless”?', a: 'It assumes people acted reasonably with what they knew, and looks for the gaps in tools, tests, alerts and process that let the mistake through. It names systems and teams, not culprits.' },
        { q: 'How would you shorten time to detect for this outage?', a: 'Alert on the direct cause as well as the symptom: page when healthy targets drop below a minimum, and use a faster error-rate alert (for example, a high burn rate over a short window).' },
        { q: 'How does an error budget change decisions?', a: 'It turns the SLO into minutes you may spend. If an outage burns most of the month’s budget, the team pauses risky releases and works on reliability until the budget recovers.' }
      ]
    },
    'cl-multi-account': {
      facts: [
        ['Account', 'The strongest isolation unit a cloud offers (AWS account, Azure subscription, Google Cloud project): own resources, quotas, bill'],
        ['Organization', 'A tree of accounts grouped into units; policies attached to a unit apply to every account below it'],
        ['Guardrail', 'An organization-level deny (e.g. no region outside the EU) that even an account admin cannot override'],
        ['Landing zone', 'The ready-made baseline: organization, log archive, audit, shared network, SSO roles and guardrails']
      ],
      pitfalls: [
        'Putting prod and dev in one account and relying on naming rules to keep them apart.',
        'Letting each account keep its own audit logs, which an attacker with admin rights can delete.',
        'Creating accounts by hand: without automation they drift away from the baseline.'
      ],
      uses: [
        'One account per environment and per team, so a mistake or leaked key only hits one of them.',
        'Data-residency rules enforced by a region guardrail instead of a wiki page.',
        'Showback: one invoice split by account, so each team sees and owns its costs.'
      ],
      interview: [
        { q: 'Why use many accounts instead of one with strict permissions?', a: 'An account is a hard boundary for resources, quotas, billing and blast radius. Permissions inside one account are easy to get wrong; a separate account means a dev mistake or a leaked dev key simply cannot reach prod.' },
        { q: 'How is a guardrail different from an IAM policy?', a: 'An IAM policy grants or denies what one identity may do inside an account. A guardrail sits above all accounts and sets the outer limit: even an admin’s Allow cannot get past an organization-level Deny.' },
        { q: 'Where should audit logs live?', a: 'In a separate log-archive account that workload admins cannot write to or delete, ideally with write-once storage, so the record survives even if a workload account is compromised.' }
      ]
    },
    'cl-cost-optimisation': {
      facts: [
        ['Cost allocation', 'Tag every resource with an owner (team, product, environment); a policy blocks new untagged ones'],
        ['Idle finder', 'Join the bill with usage: zero requests, 0% CPU or no reads for 30 days marks a candidate for deletion'],
        ['Unit cost', 'Bill ÷ business volume (orders, users, API calls); it shows whether growth is healthy or wasteful'],
        ['Break-even', 'Fixed cost ÷ price per unit of use: below it pay-per-use wins, above it always-on capacity wins']
      ],
      pitfalls: [
        'Judging the total bill alone: a bill that grows while cost per order falls is good news.',
        'Deleting “unused” resources without asking the owner: give notice, snapshot if unsure, then delete.',
        'Moving to pay-per-use without limits: one bad query that scans everything can cost more than the cluster did.'
      ],
      uses: [
        'Showback reports that send each team its own monthly cost and top idle resources.',
        'A dashboard of cost per order (or per active user) next to latency and error rate.',
        'Architecture reviews that compare always-on and pay-per-use options with a break-even number.'
      ],
      interview: [
        { q: 'Half the cloud bill has no owner. What do you do first?', a: 'Enforce tags on new resources, then find owners of existing ones from creation logs or account structure, and report cost per team. Without owners nobody can decide what to switch off.' },
        { q: 'The bill went up 15% this month. Is that bad?', a: 'Not by itself. Compare it with business volume: if orders rose 30%, cost per order fell, and the growth is healthy. Look for waste only where unit cost rises.' },
        { q: 'When is an always-on cluster cheaper than a pay-per-query service?', a: 'When monthly use is above the break-even point, fixed cost ÷ price per unit. Below it, pay-per-use is cheaper, as long as you control how much each query scans.' }
      ]
    }
  });
})();
