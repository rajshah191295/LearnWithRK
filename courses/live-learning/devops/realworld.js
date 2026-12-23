/* DevOps track — real-world lessons (level 'pro'). Each one follows the fictional shop Kumo Mart:
 * an incident from page to postmortem, speeding up a slow pipeline, SLOs with an error budget,
 * and a VM-to-Kubernetes migration plan with its numbers.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data next to each lesson, with a check that throws
 * if it drifts, and every step sets its end state directly (a.later runs immediately while
 * fast-forwarding, always called in time order), so a deep link lands on the same picture as playback.
 * Every element id and class is prefixed ddo-p-; CSS lives in realworld.css. */
(function () {
  'use strict';
  var I = LL.item;
  var P = 'ddo-p-';
  var TONES = 'gray blue green red amber purple';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  /* 'a b c' -> 'ddo-p-a ddo-p-b ddo-p-c' */
  var q = function (s) { return String(s).trim().split(/\s+/).map(function (k) { return P + k; }).join(' '); };
  var keys = function (pre, n, from) { return range(n).map(function (k) { return pre + (k + (from || 0)); }).join(' '); };
  var It = function (k, x, y, html, o) { return I(P + k, x, y, html, o); };
  var hid = function (k) { return ' id="' + P + k + '"'; };
  var moral = function (k, y, text) { return It(k, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var kv = function (k, label, val, cls) {
    return '<div class="ddo-p-kv ' + (cls || '') + '"' + hid(k) + '><i>' + label + '</i><b' + hid(k + '-v') + '>' + val + '</b></div>';
  };
  var money = function (v) { return '$' + Math.round(v).toLocaleString('en-US'); };
  var num = function (v) { return Math.round(v).toLocaleString('en-US'); };
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var near = function (x, y) { return Math.abs(x - y) < 1e-9; };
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
      on: function (s) { a.rm(q(s), 'ddo-p-off'); },
      flash: function (s, c) { a.flash(q(s), c); },
      send: function (f, t, l, c) { a.send(P + f, P + t, l, c); },
      later: function (ms, fn) { a.later(ms, fn); },
      tone: function (s, t) { a.rm(q(s), TONES); if (t) a.add(q(s), t); }
    };
  };
  /* svg pieces (inside a card's own <svg>) */
  var path = function (k, d, cls) { return '<path' + hid(k) + ' class="' + cls + '" d="' + d + '" pathLength="1"/>'; };
  var txt = function (k, x, y, s, cls, anchor) {
    return '<text' + (k ? hid(k) : '') + ' class="ddo-p-t ' + (cls || '') + '" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>';
  };

  var S = [];

  /* ======================= R1. Incident response ======================= */
  /* checkout 5xx error rate (%), one value per minute from 09:00 to 09:40 */
  var IR_RATE = [0.3, 0.3, 0.3, 0.3, 0.3, 0.3,
    0.9, 1.9, 3.4, 4.8, 5.6, 6.1, 5.9, 6.3, 6.0, 5.8, 6.2, 6.0, 6.1, 5.9, 6.0, 6.2, 5.8, 6.0, 6.1,
    4.0, 1.8, 0.7, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3];
  var IR_RPM = 300, IR_THR = 2, IR_FOR = 5, IR_OK = 0.5;          /* checkout requests per minute; alert rule */
  var IR_DEPLOY = 5, IR_ACK = 16, IR_UNDO = 24, IR_RESOLVE = 52;  /* minutes after 09:00 */
  var IR_ALERT = (function () {
    for (var m = IR_FOR - 1; m < IR_RATE.length; m++) {
      if (range(IR_FOR).every(function (j) { return IR_RATE[m - j] > IR_THR; })) return m;
    }
    return -1;
  })();
  var IR_MIT = (function () { for (var m = IR_UNDO + 1; m < IR_RATE.length; m++) if (IR_RATE[m] <= IR_OK) return m; return -1; })();
  var IR_FAILED = Math.round(range(IR_MIT - IR_DEPLOY).reduce(function (s, j) { return s + IR_RATE[IR_DEPLOY + j] * IR_RPM / 100; }, 0));
  var IR_MTTA = IR_ACK - IR_ALERT, IR_TTM = IR_MIT - IR_ALERT, IR_MTTR = IR_RESOLVE - IR_ALERT;
  var IR_LEAD = IR_ALERT - IR_DEPLOY, IR_WATCH = IR_RESOLVE - IR_MIT;
  if (IR_RATE.length !== 41 || IR_ALERT !== 12 || IR_MIT !== 28 || IR_MTTA !== 4 || IR_TTM !== 16 || IR_MTTR !== 40 ||
      IR_LEAD !== 7 || IR_WATCH !== 24 || IR_FAILED !== 323) throw new Error('do-incident-response: data');
  var clock = function (m) { return '09:' + pad2(m); };
  var igx = function (m) { return 40 + m * 10; };
  var igy = function (r) { return 156 - r * 20; };
  var iseg = function (m0, m1) {
    return range(m1 - m0 + 1).map(function (j) { return (j ? 'L ' : 'M ') + igx(m0 + j) + ' ' + igy(IR_RATE[m0 + j]).toFixed(1); }).join(' ');
  };
  var imark = function (k, m, label, cls) {
    return path(k, 'M ' + igx(m) + ' 18 L ' + igx(m) + ' 156', 'ddo-p-mk ddo-p-off ' + cls) +
      txt(k + 't', igx(m), 12, label, 'ddo-p-off ' + cls);
  };
  var IR_TL = [
    [IR_DEPLOY, 'deploy v2.8', 'gray'],
    [IR_ALERT, 'alert fires, page sent', 'red'],
    [IR_ACK, 'acked, SEV2 opened', 'amber'],
    [IR_UNDO, 'rollback to v2.7', 'blue'],
    [IR_MIT, 'errors normal: mitigated', 'green'],
    [IR_RESOLVE, 'incident resolved', 'green']
  ];
  var IR_CODE = [
    '#!/bin/sh',
    '# runbook: checkout 5xx alert (INC-311)',
    '# alert: 5xx_rate > 2% for 5m -> page',
    '',
    '# 1) acknowledge, open the incident',
    'incident ack INC-311',
    'incident open --sev 2 --title "checkout 5xx"',
    '# 2) roles: one leads, one fixes, one talks',
    'incident role ic=Mina ops=Theo comms=Ravi',
    'incident status "investigating"',
    '',
    '# 3) what changed? recent deploys first',
    'kubectl rollout history deploy/checkout',
    '',
    '# 4) mitigate first: roll back, debug later',
    'kubectl rollout undo deploy/checkout',
    'kubectl rollout status deploy/checkout',
    '',
    '# 5) verify with the signal that paged you',
    'curl -s metrics.internal/checkout/5xx_rate',
    'incident status "Mitigated, monitoring"',
    '',
    '# 6) resolve, then a blameless postmortem',
    'incident resolve INC-311',
    'incident postmortem INC-311 --due 5d'
  ];
  var irTerm = function (b, l0, l1, l2, t2) {
    b.text('ir-t0', l0); b.text('ir-t1', l1); b.text('ir-t2', l2);
    b.tone('ir-t2', t2 || null);
  };

  S.push({
    level: 'pro', id: 'do-incident-response', title: 'Incident Response', pillar: 'Operations', file: 'runbook-checkout.sh', lang: 'shell',
    tag: 'When production breaks: <b>acknowledge</b>, give everyone one <b>role</b>, <b>mitigate</b> before you debug, then learn in a <b>blameless postmortem</b>.',
    code: IR_CODE.join('\n'),
    html:
      It('ir-ch', 20, 36, '<div class="hd">Kumo Mart · checkout 5xx error rate</div>' +
        '<svg class="ddo-p-svg" width="446" height="180" viewBox="0 0 446 180" aria-hidden="true">' +
          path('ir-ax', 'M 40 18 L 40 156 L 444 156', 'ddo-p-axis') +
          path('ir-th', 'M 40 ' + igy(IR_THR) + ' L 444 ' + igy(IR_THR), 'ddo-p-thr') +
          txt('', 32, igy(0) + 4, '0%', '', 'end') + txt('', 32, igy(IR_THR) + 4, IR_THR + '%', 'ddo-p-red', 'end') +
          txt('', 32, igy(4) + 4, '4%', '', 'end') + txt('', 32, igy(6) + 4, '6%', '', 'end') +
          [0, 10, 20, 30, 40].map(function (m) { return txt('', igx(m) + (m === 40 ? 4 : 0), 174, clock(m), '', m === 40 ? 'end' : 'middle'); }).join('') +
          imark('ir-m0', IR_DEPLOY, 'deploy v2.8', 'ddo-p-gray') +
          imark('ir-m1', IR_ALERT, 'alert', 'ddo-p-red') +
          imark('ir-m2', IR_UNDO, 'rollback', 'ddo-p-blue') +
          path('ir-l0', iseg(0, IR_DEPLOY), 'wire ddo-p-line blue') +
          path('ir-l1', iseg(IR_DEPLOY, IR_ALERT), 'wire ddo-p-line red') +
          path('ir-l2', iseg(IR_ALERT, IR_UNDO), 'wire ddo-p-line red') +
          path('ir-l3', iseg(IR_UNDO, 40), 'wire ddo-p-line green') +
        '</svg>', { w: 470, cls: 'card blue' }) +
      It('ir-tl', 510, 36, '<div class="hd">timeline · INC-311</div>' +
        IR_TL.map(function (r, k) {
          return '<div class="ddo-p-tr hidden ' + r[2] + '"' + hid('ir-r' + k) + '><b>' + clock(r[0]) + '</b><span>' + r[1] + '</span></div>';
        }).join('') +
        kv('ir-imp', 'failed checkouts', num(IR_FAILED), 'red hidden'), { w: 270, cls: 'card gray' }) +
      It('ir-ro', 20, 272, '<div class="hd">roles</div>' +
        kv('ir-o0', 'incident lead', 'Mina', 'purple') + kv('ir-o1', 'ops (the fix)', 'Theo', 'blue') + kv('ir-o2', 'comms', 'Ravi', 'amber'),
        { w: 220, cls: 'card purple hidden' }) +
      It('ir-tm', 254, 272, '<div class="hd">on-call shell</div>' +
        '<div class="ddo-p-tl"' + hid('ir-t0') + '></div><div class="ddo-p-tl"' + hid('ir-t1') + '></div><div class="ddo-p-tl"' + hid('ir-t2') + '></div>',
        { w: 300, h: 107, cls: 'ddo-p-term hidden' }) +
      It('ir-mx', 568, 272, '<div class="hd">response times</div>' +
        kv('ir-x0', 'MTTA (to ack)', '–') + kv('ir-x1', 'to mitigate', '–') + kv('ir-x2', 'MTTR (to resolve)', '–'),
        { w: 212, cls: 'card amber hidden' }) +
      It('ir-pm', 20, 272, '<div class="hd">postmortem · blameless · actions</div>' +
        '<div class="ddo-p-act"><b>1</b><span>Canary every release to 5% of traffic first</span><i>Theo</i></div>' +
        '<div class="ddo-p-act"><b>2</b><span>CI test for the payment client timeout</span><i>Mina</i></div>' +
        '<div class="ddo-p-act"><b>3</b><span>Page after 2 min when errors pass 5%</span><i>Ravi</i></div>',
        { w: 534, h: 107, cls: 'card green hidden' }) +
      moral('ir-moral', 398, 'Stop the bleeding first, then learn without blame'),
    steps: [
      { line: [1], say: 'Kumo Mart, 09:00. Checkout fails for 0.3% of requests, its normal level. At 09:05 release <b>v2.8</b> goes out.', run: function (a) {
        var b = B(a);
        b.draw('ir-l0'); b.on('ir-m0 ir-m0t');
        b.show('ir-r0');
      }, wait: 2800 },
      { line: [2], say: 'Errors climb to about 6%. The rule “above 2% for 5 minutes” fires at <b>' + clock(IR_ALERT) + '</b> and pages the on-call engineer.', run: function (a) {
        var b = B(a);
        b.draw('ir-l1'); b.on('ir-m1 ir-m1t');
        b.later(500, function () { b.show('ir-r1'); b.flash('ir-r1', 'shake'); });
      }, wait: 3000 },
      { line: [4, 5, 6], say: 'Theo acknowledges at ' + clock(IR_ACK) + ' (<b>MTTA ' + IR_MTTA + ' min</b>) and opens a <b>SEV2</b> incident: checkout is broken for some customers.', run: function (a) {
        var b = B(a);
        b.show('ir-tm ir-mx ir-r2');
        irTerm(b, '$ incident open --sev 2', 'INC-311 · SEV2 · channel opened', 'acked by Theo at ' + clock(IR_ACK), 'amber');
        b.set('ir-x0-v', IR_MTTA + ' min');
      }, wait: 3000 },
      { line: [7, 8, 9], say: 'One role per person: <b>Mina</b> leads and decides, <b>Theo</b> works on the fix, <b>Ravi</b> keeps the status page and support up to date.', run: function (a) {
        var b = B(a);
        b.show('ir-ro');
        irTerm(b, '$ incident role ic=Mina ...', 'lead Mina · ops Theo · comms Ravi', 'status page: investigating', 'amber');
      }, wait: 3000 },
      { line: [11, 12], say: 'First question: <b>what changed?</b> The rollout history shows v2.8 went out at ' + clock(IR_DEPLOY) + ', ' + IR_LEAD + ' minutes before the alert.', run: function (a) {
        var b = B(a);
        irTerm(b, '$ kubectl rollout history', 'v2.7  yesterday 16:40', 'v2.8  09:05  new payment client', 'red');
        b.tone('ir-r0', 'red'); b.add('ir-r0', 'glow');
      }, wait: 3000 },
      { line: [14, 15, 16], say: 'Mitigate first, debug later. At ' + clock(IR_UNDO) + ' Mina calls a <b>rollback</b> to v2.7. Nobody waits for the root cause.', run: function (a) {
        var b = B(a);
        b.rm('ir-r0', 'glow');
        b.draw('ir-l2'); b.on('ir-m2 ir-m2t'); b.show('ir-r3');
        irTerm(b, '$ kubectl rollout undo', 'deploy/checkout rolled back', 'v2.7: 6 of 6 pods ready', 'blue');
      }, wait: 3000 },
      { line: [18, 19, 20], say: 'Check the same signal that paged: by ' + clock(IR_MIT) + ' errors are back to 0.3%. Mitigated <b>' + IR_TTM + ' min</b> after the alert; ' + IR_FAILED + ' checkouts failed.', run: function (a) {
        var b = B(a);
        b.rm('ir-r0', 'glow');
        b.draw('ir-l3');
        irTerm(b, '$ curl -s .../5xx_rate', '0.3%  (alert at 2%)', 'status page: mitigated', 'green');
        b.later(700, function () { b.show('ir-r4 ir-imp'); b.set('ir-x1-v', IR_TTM + ' min'); });
      }, wait: 3200 },
      { line: [22, 23], say: 'They watch for ' + IR_WATCH + ' more minutes, then resolve at ' + clock(IR_RESOLVE) + ': <b>MTTR ' + IR_MTTR + ' min</b> from alert to resolved.', run: function (a) {
        var b = B(a);
        b.show('ir-r5 ir-imp'); b.set('ir-x1-v', IR_TTM + ' min');
        irTerm(b, '$ incident resolve INC-311', 'resolved at ' + clock(IR_RESOLVE), 'status page: resolved', 'green');
        b.set('ir-x2-v', IR_MTTR + ' min');
      }, wait: 3000 },
      { line: [24], say: 'Within 5 days: a <b>blameless postmortem</b>. It asks what failed, not who. v2.8 had a short payment timeout, and nothing caught it before customers did.', run: function (a) {
        var b = B(a);
        b.hide('ir-ro ir-tm');
        b.show('ir-pm');
      }, wait: 3400 },
      { say: 'Practise the runbook before you need it: the first 15 minutes decide how long customers suffer.', run: function (a) {
        B(a).show('ir-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= R2. A faster pipeline ======================= */
  /* minutes per step of the old single job */
  var FP_OLD = [['checkout', 1], ['install', 9], ['lint', 3], ['test', 16], ['build', 5]];
  var FP_TOTAL = FP_OLD.reduce(function (s, x) { return s + x[1]; }, 0);
  var FP_CACHED = 1, FP_SETUP = FP_OLD[0][1] + FP_CACHED;          /* checkout + install from cache */
  var FP_MISS = FP_OLD[0][1] + FP_OLD[1][1];                       /* checkout + full install */
  var FP_SHARDS = 4, FP_PUSHES = 40;
  var fpLint = FP_OLD[2][1], fpTest = FP_OLD[3][1], fpBuild = FP_OLD[4][1];
  var FP_SERIAL_CACHED = FP_TOTAL - FP_OLD[1][1] + FP_CACHED;      /* 26 */
  var fpWall = function (setup, shards) { return Math.max(setup + fpLint, setup + fpTest / shards) + FP_SETUP + fpBuild; };
  var FP_SPLIT = fpWall(FP_SETUP, 1);                              /* 25 */
  var FP_WALL = fpWall(FP_SETUP, FP_SHARDS);                       /* 13 */
  var FP_MISS_WALL = fpWall(FP_MISS, FP_SHARDS);                   /* 21 */
  var FP_RUNNER = (FP_SETUP + fpLint) + FP_SHARDS * (FP_SETUP + fpTest / FP_SHARDS) + (FP_SETUP + fpBuild);
  var FP_SAVED = (FP_TOTAL - FP_WALL) * FP_PUSHES, FP_EXTRA = (FP_RUNNER - FP_TOTAL) * FP_PUSHES;
  var fpPct = function (k) { return Math.round(FP_OLD[k][1] / FP_TOTAL * 100); };
  if (FP_TOTAL !== 34 || FP_SERIAL_CACHED !== 26 || FP_SPLIT !== 25 || FP_WALL !== 13 || FP_MISS_WALL !== 21 ||
      FP_RUNNER !== 36 || FP_SAVED !== 840 || FP_EXTRA !== 80 || fpPct(3) !== 47 || fpPct(1) !== 26) throw new Error('do-faster-pipeline: data');
  var FX0 = 150, FSC = 18;
  var fx = function (m) { return FX0 + m * FSC; };
  var FP_RY = [148, 176, 204, 232, 260, 288];                      /* lint, shard 1-4, build */
  var fseg = function (k, x, y, w, name, mins, t, cls) {
    return It(k, x, y, '<b>' + name + '</b><i' + hid(k + '-v') + '>' + mins + '</i>', { w: w, h: 24, cls: 'ddo-p-seg ' + t + ' ' + (w < 50 ? 'ddo-p-nb ' : '') + (cls || '') });
  };
  /* segments too narrow for their name show only the minutes */
  var fnb = function (b, k, m) { if (m * FSC < 50) b.add(k, 'ddo-p-nb'); else b.rm(k, 'ddo-p-nb'); };
  var FP_CODE = [
    'on: [push]          # was one 34-min job',
    'jobs:',
    '  lint:                    # 2 + 3 min',
    '    runs-on: ubuntu-latest',
    '    steps:',
    '      - uses: actions/checkout@v4',
    '      - uses: actions/cache@v4',
    '        with:  # new key when deps change',
    '          path: ~/.npm',
    "          key: ${{ hashFiles('*-lock.json') }}",
    '      - run: npm ci --prefer-offline',
    '      - run: npm run lint',
    '  test:                    # 2 + 16/4 min',
    '    runs-on: ubuntu-latest',
    '    strategy:',
    '      matrix: { shard: [1, 2, 3, 4] }',
    '    steps:  # same 3 setup steps, then',
    '      - run: npm test -- --shard=$SHARD/4',
    '        env: { SHARD: ${{ matrix.shard }} }',
    '  build:                   # 2 + 5 min',
    '    needs: [lint, test]',
    '    runs-on: ubuntu-latest',
    '    steps:  # same 3 setup steps, then',
    '      - run: npm run build'
  ];
  /* lay out the old single job, with `inst` minutes for install */
  var fpOld = function (b, inst) {
    var x = 0;
    FP_OLD.forEach(function (s, k) {
      var m = k === 1 ? inst : s[1];
      b.css('fp-b' + k, 'left', fx(x) + 'px'); b.css('fp-b' + k, 'width', (m * FSC - 2) + 'px');
      b.text('fp-b' + k + '-v', String(m)); fnb(b, 'fp-b' + k, m);
      x += m;
    });
  };
  /* lay out the new jobs: setup minutes for lint/test, number of shards shown */
  var fpNew = function (b, setup, shards) {
    var rows = [[setup, fpLint]].concat(range(4).map(function () { return [setup, fpTest / shards]; }));
    rows.forEach(function (r, k) {
      b.css('fp-r' + k + 's', 'width', (r[0] * FSC - 2) + 'px'); b.text('fp-r' + k + 's-v', String(r[0])); fnb(b, 'fp-r' + k + 's', r[0]);
      b.css('fp-r' + k + 'w', 'left', fx(r[0]) + 'px'); b.css('fp-r' + k + 'w', 'width', (r[1] * FSC - 2) + 'px'); b.text('fp-r' + k + 'w-v', String(r[1])); fnb(b, 'fp-r' + k + 'w', r[1]);
    });
    var start = Math.max(setup + fpLint, setup + fpTest / shards);
    b.css('fp-r5s', 'left', fx(start) + 'px'); b.css('fp-r5w', 'left', fx(start + FP_SETUP) + 'px');
    b.css('fp-wall', 'left', (fx(start + FP_SETUP + fpBuild) - 1) + 'px');
    b.text('fp-wall-v', String(start + FP_SETUP + fpBuild));
    b.tone('fp-r0s fp-r1s fp-r2s fp-r3s fp-r4s', setup > FP_SETUP ? 'amber' : 'gray');
  };
  var fpStat = function (b, k, v) { b.set('fp-s' + k + '-v', v); };

  S.push({
    level: 'pro', id: 'do-faster-pipeline', title: 'Speeding Up a Slow Pipeline', pillar: 'Delivery', file: '.github/workflows/ci.yml', lang: 'yaml',
    tag: 'Measure where the minutes go, <b>cache</b> what does not change, run independent work <b>in parallel</b>, and shorten the <b>critical path</b>.',
    code: FP_CODE.join('\n'),
    html:
      It('fp-bl', 20, 62, '<b>before</b><small>one job</small>', { w: 120, h: 30, cls: 'ddo-p-rl' }) +
      FP_OLD.map(function (s, k) {
        var x = FP_OLD.slice(0, k).reduce(function (t, y) { return t + y[1]; }, 0);
        return fseg('fp-b' + k, fx(x), 64, s[1] * FSC - 2, s[0], s[1], k === 3 ? 'purple' : k === 1 ? 'amber' : 'blue');
      }).join('') +
      It('fp-p3', fx(FP_OLD[0][1] + FP_OLD[1][1] + FP_OLD[2][1]), 38, fpPct(3) + '% of the time', { w: fpTest * FSC - 2, cls: 'ddo-p-badge purple hidden' }) +
      It('fp-p1', fx(FP_OLD[0][1]), 38, fpPct(1) + '%', { w: FP_OLD[1][1] * FSC - 2, cls: 'ddo-p-badge amber hidden' }) +
      [0, 10, 20, 30].map(function (m) { return It('fp-ta' + m, fx(m) - 20, 96, String(m), { w: 40, cls: 'ddo-p-tick' }); }).join('') +
      It('fp-tu', fx(34) - 30, 96, 'min', { w: 60, cls: 'ddo-p-tick' }) +
      It('fp-ah', 20, 124, 'after · jobs in parallel · gray = setup', { w: 360, cls: 'ddo-p-cap hidden' }) +
      ['lint', 'test 1/4', 'test 2/4', 'test 3/4', 'test 4/4', 'build'].map(function (n, k) {
        return It('fp-rl' + k, 20, FP_RY[k], n, { w: 120, h: 24, cls: 'ddo-p-rl ddo-p-one hidden' }) +
          fseg('fp-r' + k + 's', fx(0), FP_RY[k], FP_SETUP * FSC - 2, 'setup', FP_SETUP, 'gray', 'hidden') +
          fseg('fp-r' + k + 'w', fx(FP_SETUP), FP_RY[k], (k === 0 ? fpLint : k === 5 ? fpBuild : fpTest) * FSC - 2,
            k === 0 ? 'lint' : k === 5 ? 'build' : 'test', k === 0 ? fpLint : k === 5 ? fpBuild : fpTest, k === 0 ? 'blue' : k === 5 ? 'blue' : 'purple', 'hidden');
      }).join('') +
      It('fp-wall', fx(FP_SPLIT) - 1, 140, '<span><b' + hid('fp-wall-v') + '>' + FP_SPLIT + '</b> min</span>', { w: 2, h: 176, cls: 'ddo-p-wall hidden' }) +
      It('fp-st', 20, 330, '<div class="ddo-p-cells">' +
        '<div><i>before</i><b' + hid('fp-s0-v') + '>' + FP_TOTAL + ' min</b></div>' +
        '<div><i>now, per push</i><b' + hid('fp-s1-v') + '>' + FP_TOTAL + ' min</b></div>' +
        '<div><i>runner minutes per push</i><b' + hid('fp-s2-v') + '>' + FP_TOTAL + '</b></div>' +
        '<div><i>per day · ' + FP_PUSHES + ' pushes</i><b' + hid('fp-s3-v') + '>–</b></div></div>', { w: 760, cls: 'card gray' }) +
      moral('fp-moral', 398, 'Measure first, then cut the longest path'),
    steps: [
      { line: [0], say: 'Kumo Mart’s pipeline is one job with five steps in a row: <b>' + FP_TOTAL + ' minutes</b> per push. Developers start batching changes to avoid the wait.', run: function (a) {
        var b = B(a);
        b.add(keys('fp-b', 5), 'ddo-p-in');
      }, wait: 2800 },
      { line: [0], say: 'Measure before you change anything: tests take <b>' + fpPct(3) + '%</b> of the time and installing packages <b>' + fpPct(1) + '%</b>. Fix those two first.', run: function (a) {
        var b = B(a);
        b.show('fp-p3 fp-p1'); b.add('fp-b1 fp-b3', 'glow');
      }, wait: 3000 },
      { line: [6, 7, 8, 9, 10], say: '<b>Cache</b> the npm folder, keyed on a hash of the lockfile. On a cache hit, install drops from ' + FP_OLD[1][1] + ' min to ' + FP_CACHED + ': ' + FP_SERIAL_CACHED + ' min per push.', run: function (a) {
        var b = B(a);
        b.hide('fp-p3 fp-p1'); b.rm('fp-b1 fp-b3', 'glow');
        fpOld(b, FP_CACHED);
        fpStat(b, 1, FP_SERIAL_CACHED + ' min');
      }, wait: 3000 },
      { line: [2, 12, 19, 20], say: 'Lint does not need the tests, so split the work into <b>jobs</b> that run side by side. Each job pays its own ' + FP_SETUP + ' min setup. Wall time: ' + FP_SPLIT + ' min.', run: function (a) {
        var b = B(a);
        b.add(keys('fp-b', 5), 'dim');
        b.show('fp-ah fp-rl0 fp-rl1 fp-rl5 fp-r0s fp-r0w fp-r1s fp-r1w fp-r5s fp-r5w fp-wall');
        fpNew(b, FP_SETUP, 1);
        fpStat(b, 1, FP_SPLIT + ' min');
      }, wait: 3200 },
      { line: [14, 15, 17, 18], say: 'Tests are the longest job, so <b>shard</b> them across ' + FP_SHARDS + ' runners: ' + fpTest + ' / ' + FP_SHARDS + ' = ' + (fpTest / FP_SHARDS) + ' min each. Wall time: <b>' + FP_WALL + ' min</b>.', run: function (a) {
        var b = B(a);
        b.show('fp-rl2 fp-rl3 fp-rl4 fp-r2s fp-r2w fp-r3s fp-r3w fp-r4s fp-r4w');
        fpNew(b, FP_SETUP, FP_SHARDS);
        fpStat(b, 1, FP_WALL + ' min');
      }, wait: 3200 },
      { line: [19, 20], say: 'Build <code>needs</code> both jobs, so the <b>critical path</b> is the slowest one plus build: max(' + (FP_SETUP + fpLint) + ', ' + (FP_SETUP + fpTest / FP_SHARDS) + ') + ' + (FP_SETUP + fpBuild) + ' = ' + FP_WALL + ' min.', run: function (a) {
        var b = B(a);
        b.add('fp-r1s fp-r1w fp-r5s fp-r5w', 'glow');
      }, wait: 3000 },
      { line: [12, 15], say: 'The trade-off: six jobs each pay for setup, so runner minutes rise from ' + FP_TOTAL + ' to <b>' + FP_RUNNER + '</b> per push. Faster for people, slightly more compute.', run: function (a) {
        var b = B(a);
        b.rm('fp-r1s fp-r1w fp-r5s fp-r5w', 'glow');
        b.add('fp-r0s fp-r1s fp-r2s fp-r3s fp-r4s fp-r5s', 'glow');
        fpStat(b, 2, FP_RUNNER + ' (+' + (FP_RUNNER - FP_TOTAL) + ')');
      }, wait: 3000 },
      { line: [0], say: 'The decision in numbers: ' + FP_PUSHES + ' pushes a day save <b>' + FP_SAVED + ' min (' + (FP_SAVED / 60) + ' h)</b> of waiting, for ' + FP_EXTRA + ' extra runner minutes. Easy yes.', run: function (a) {
        var b = B(a);
        b.rm('fp-r0s fp-r1s fp-r2s fp-r3s fp-r4s fp-r5s', 'glow');
        fpStat(b, 3, FP_SAVED / 60 + ' h saved');
        b.tone('fp-st', 'green');
      }, wait: 3200 },
      { line: [9], say: 'When the lockfile changes, the key changes: a <b>cache miss</b>. Setup takes ' + FP_MISS + ' min once, so that push takes ' + FP_MISS_WALL + ' min. Still faster than ' + FP_TOTAL + '.', run: function (a) {
        var b = B(a);
        fpNew(b, FP_MISS, FP_SHARDS);
        fpStat(b, 1, FP_MISS_WALL + ' min (miss)');
      }, wait: 3200 },
      { say: 'A fast pipeline keeps changes small. Measure every few months: pipelines get slow one step at a time.', run: function (a) {
        var b = B(a);
        fpNew(b, FP_SETUP, FP_SHARDS);
        fpStat(b, 1, FP_WALL + ' min');
        b.show('fp-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= R3. SLOs and error budgets ======================= */
  var SLO = 0.999, SLO_DAYS = 30, SLO_VALID = 12000000, SLO_BASE = 100, SLO_TODAY = 20, SLO_FREEZE = 0.20;
  var SLO_INC = [{ k: 'INC-311', d: 6, n: 2850 }, { k: 'INC-318', d: 13, n: 3900 }, { k: 'INC-322', d: 18, n: 1450 }];
  var WINDOW_H = SLO_DAYS * 24;
  var SLO_ALLOWED = Math.round((1 - SLO) * SLO_VALID);
  var SLO_OUTAGE = (1 - SLO) * WINDOW_H * 60;                      /* minutes of total outage */
  var sloUsed = function (d) {
    return SLO_BASE * d + SLO_INC.filter(function (x) { return x.d <= d; }).reduce(function (s, x) { return s + x.n; }, 0);
  };
  var sloLeft = function (d) { return 1 - sloUsed(d) / SLO_ALLOWED; };
  var burn = function (err) { return err / (1 - SLO); };
  var usedBy = function (rate, hours) { return rate * hours / WINDOW_H; };
  var SLO_RULES = [['1h', 14.4, 1, 'page'], ['6h', 6, 6, 'page'], ['3d', 1, 72, 'ticket']];
  var SLO_NOW = 0.0144, SLO_NOW_BURN = burn(SLO_NOW), SLO_EMPTY_H = WINDOW_H / SLO_NOW_BURN;
  var SLO_REST = SLO_ALLOWED - sloUsed(SLO_TODAY), SLO_REST_BASE = SLO_BASE * (SLO_DAYS - SLO_TODAY);
  var SLO_AVG_INC = Math.round(SLO_INC.reduce(function (s, x) { return s + x.n; }, 0) / SLO_INC.length);
  var pc = function (v) { return Math.round(v * 100) + '%'; };
  if (SLO_ALLOWED !== 12000 || Math.round(SLO_OUTAGE) !== 43 || sloUsed(SLO_TODAY) !== 10200 || pc(sloLeft(SLO_TODAY)) !== '15%' ||
      !near(SLO_NOW_BURN, 14.4) || Math.round(SLO_EMPTY_H) !== 50 || SLO_REST !== 1800 || SLO_REST_BASE !== 1000 || SLO_AVG_INC !== 2733 ||
      pc(usedBy(14.4, 1)) !== '2%' || pc(usedBy(6, 6)) !== '5%' || pc(usedBy(1, 72)) !== '10%' ||
      !(sloLeft(SLO_TODAY) < SLO_FREEZE) || !(SLO_REST_BASE < SLO_REST) || !(SLO_REST_BASE + SLO_AVG_INC > SLO_REST)) throw new Error('do-slo-error-budget: data');
  var sgx = function (d) { return 44 + d * 13.5; };
  var sgy = function (p) { return 166 - p * 150; };
  var sseg = function (d0, d1) {
    return range(d1 - d0 + 1).map(function (j) { return (j ? 'L ' : 'M ') + sgx(d0 + j) + ' ' + sgy(sloLeft(d0 + j)).toFixed(1); }).join(' ');
  };
  var SLO_CODE = [
    'SLO = 0.999          # checkout, 30 days',
    'WINDOW_H = 30 * 24   # 720 hours',
    '',
    'def sli(good, valid):',
    '    return good / valid       # good share',
    '',
    'def budget(valid):',
    '    return (1 - SLO) * valid  # may fail',
    '',
    'def burn_rate(err):',
    '    return err / (1 - SLO)    # 1 = on pace',
    '',
    'ALERTS = [  # window, burn, action',
    '    ("1h", 14.4, "page"),    # 2% of budget',
    '    ("6h", 6.0, "page"),     # 5% of budget',
    '    ("3d", 1.0, "ticket"),   # 10% of budget',
    ']',
    '',
    'allowed = budget(12_000_000)  # 12,000',
    'spent = 100*20 + sum(INCIDENTS)  # day 20',
    'left = 1 - spent / allowed    # 0.15',
    'if left < 0.20:',
    '    freeze_risky_releases()  # agreed rule'
  ];

  S.push({
    level: 'pro', id: 'do-slo-error-budget', title: 'SLOs & Error Budgets', pillar: 'Reliability', file: 'slo.py', lang: 'python',
    tag: 'An <b>SLO</b> says how reliable is reliable enough. The gap to 100% is an <b>error budget</b> you can spend on change, and a rule for when it runs out.',
    code: SLO_CODE.join('\n'),
    html:
      It('slo-c', 20, 36, '<div class="hd">SLO · checkout</div>' +
        kv('slo-k0', 'SLI', 'good ÷ valid requests') + kv('slo-k1', 'target', '99.9% · ' + SLO_DAYS + ' days') +
        kv('slo-k2', 'valid requests', num(SLO_VALID), 'hidden') + kv('slo-k3', 'error budget', num(SLO_ALLOWED) + ' failures', 'amber hidden') +
        kv('slo-k4', 'as a full outage', '≈ ' + Math.round(SLO_OUTAGE) + ' min', 'hidden'), { w: 262, cls: 'card blue' }) +
      It('slo-g', 300, 36, '<div class="hd">error budget left · 30-day window</div>' +
        '<svg class="ddo-p-svg" width="456" height="186" viewBox="0 0 456 186" aria-hidden="true">' +
          path('slo-ax', 'M 44 12 L 44 166 L 452 166', 'ddo-p-axis') +
          path('slo-fz', 'M 44 ' + sgy(SLO_FREEZE) + ' L 452 ' + sgy(SLO_FREEZE), 'ddo-p-thr ddo-p-off') +
          txt('slo-fzt', 50, sgy(SLO_FREEZE) - 6, 'freeze below 20%', 'ddo-p-red ddo-p-off', 'start') +
          txt('', 36, sgy(1) + 4, '100%', '', 'end') + txt('', 36, sgy(0.5) + 4, '50%', '', 'end') + txt('', 36, sgy(0) + 4, '0%', '', 'end') +
          [0, 10, 20, 30].map(function (d) { return txt('', sgx(d), 182, 'day ' + d); }).join('') +
          path('slo-l0', sseg(0, 5), 'wire ddo-p-line blue') +
          path('slo-l1', sseg(5, 12), 'wire ddo-p-line blue') +
          path('slo-l2', sseg(12, 17), 'wire ddo-p-line amber') +
          path('slo-l3', sseg(17, SLO_TODAY), 'wire ddo-p-line red') +
          SLO_INC.map(function (x, k) {
            return '<g' + hid('slo-i' + k) + ' class="ddo-p-off">' +
              '<circle class="ddo-p-inc" cx="' + sgx(x.d) + '" cy="' + sgy(sloLeft(x.d)).toFixed(1) + '" r="9"/>' +
              txt('', sgx(x.d), (sgy(sloLeft(x.d)) + 4).toFixed(1), String(k + 1), 'ddo-p-incn') +
              '<circle class="ddo-p-inc" cx="340" cy="' + (26 + k * 20) + '" r="8"/>' +
              txt('', 340, 30 + k * 20, String(k + 1), 'ddo-p-incn') +
              txt('', 354, 30 + k * 20, 'day ' + x.d + ' · −' + pc(x.n / SLO_ALLOWED), 'ddo-p-red', 'start') + '</g>';
          }).join('') +
          '<circle' + hid('slo-now') + ' class="ddo-p-dot ddo-p-off" cx="' + sgx(SLO_TODAY) + '" cy="' + sgy(sloLeft(SLO_TODAY)).toFixed(1) + '" r="5"/>' +
        '</svg>', { w: 480, cls: 'card purple hidden' }) +
      It('slo-b', 20, 216, '<div class="hd">burn-rate alerts</div>' +
        SLO_RULES.map(function (r, k) {
          return '<div class="ddo-p-rule"' + hid('slo-r' + k) + '><i>' + r[0] + '</i><b>' + r[1] + '×</b><span>' + pc(usedBy(r[1], r[2])) + ' of budget</span><em>' + r[3] + '</em></div>';
        }).join('') +
        kv('slo-nw', 'now · last 1h', '1.44% → ' + SLO_NOW_BURN.toFixed(1) + '×', 'red hidden'), { w: 262, cls: 'card amber hidden' }) +
      It('slo-p', 300, 284, '<div class="ddo-p-two"><div>' +
        kv('slo-p0', 'used by day ' + SLO_TODAY, num(sloUsed(SLO_TODAY)) + ' · ' + pc(1 - sloLeft(SLO_TODAY))) +
        kv('slo-p1', 'left', num(SLO_REST) + ' · ' + pc(sloLeft(SLO_TODAY)), 'red') +
        kv('slo-p2', 'next ' + (SLO_DAYS - SLO_TODAY) + ' days, no incident', '−' + num(SLO_REST_BASE), 'hidden') +
        '</div><div class="ddo-p-verdict red"' + hid('slo-vd') + '><b>release freeze</b><span>reliability work only</span></div></div>',
        { w: 480, cls: 'card red hidden' }) +
      moral('slo-moral', 398, 'Agree the budget first, then let the number decide'),
    steps: [
      { line: [0, 3, 4], say: 'Kumo Mart picks one <b>SLI</b> for checkout: the share of valid requests that succeed. The <b>SLO</b> says 99.9% of them must succeed over 30 days.', run: function (a) {
        B(a).add('slo-k0 slo-k1', 'glow');
      }, wait: 3000 },
      { line: [6, 7, 18], say: 'The gap to 100% is the <b>error budget</b>: 0.1% of ' + num(SLO_VALID) + ' requests = <b>' + num(SLO_ALLOWED) + '</b> failures, about ' + Math.round(SLO_OUTAGE) + ' minutes of full outage.', run: function (a) {
        var b = B(a);
        b.rm('slo-k0 slo-k1', 'glow');
        b.show('slo-k2 slo-k3 slo-k4'); b.add('slo-k3', 'glow');
      }, wait: 3000 },
      { line: [19], say: 'Days 1 to 5 are quiet: about ' + SLO_BASE + ' failures a day. The budget falls slowly, to ' + pc(sloLeft(5)) + ' left.', run: function (a) {
        var b = B(a);
        b.rm('slo-k3', 'glow');
        b.show('slo-g'); b.draw('slo-l0');
      }, wait: 2800 },
      { line: [19], say: 'Day ' + SLO_INC[0].d + ': a bad release fails ' + num(SLO_INC[0].n) + ' checkouts. One morning spends <b>' + pc(SLO_INC[0].n / SLO_ALLOWED) + '</b> of the month’s budget.', run: function (a) {
        var b = B(a);
        b.draw('slo-l1'); b.on('slo-i0');
      }, wait: 3000 },
      { line: [19], say: 'Day ' + SLO_INC[1].d + ': a database failover takes ' + num(SLO_INC[1].n) + ' more. The line is now well below a steady pace.', run: function (a) {
        var b = B(a);
        b.draw('slo-l2'); b.on('slo-i1');
      }, wait: 3000 },
      { line: [19, 20], say: 'Day ' + SLO_INC[2].d + ': an expired certificate, ' + num(SLO_INC[2].n) + ' failures. By day ' + SLO_TODAY + ', <b>' + pc(1 - sloLeft(SLO_TODAY)) + '</b> of the budget is gone.', run: function (a) {
        var b = B(a);
        b.draw('slo-l3'); b.on('slo-i2 slo-now slo-fz slo-fzt');
      }, wait: 3000 },
      { line: [9, 10, 12, 13, 14, 15], say: '<b>Burn rate</b> = error rate ÷ 0.1%. Right now the last hour had 1.44% errors: burn ' + SLO_NOW_BURN.toFixed(1) + '×, the whole budget would last only ' + Math.round(SLO_EMPTY_H) + ' h. That pages.', run: function (a) {
        var b = B(a);
        b.show('slo-b');
        b.later(600, function () { b.show('slo-nw'); b.tone('slo-r0', 'red'); b.add('slo-r0', 'glow'); });
      }, wait: 3400 },
      { line: [20, 21, 22], say: 'Only <b>' + pc(sloLeft(SLO_TODAY)) + '</b> is left, below the 20% line. The policy, agreed with product months ago, says: <b>freeze risky releases</b>.', run: function (a) {
        var b = B(a);
        b.rm('slo-r0', 'glow');
        b.show('slo-p'); b.flash('slo-vd', 'shake');
      }, wait: 3200 },
      { line: [21, 22], say: 'Check the numbers: ' + num(SLO_REST) + ' failures left. Ten quiet days use ' + num(SLO_REST_BASE) + ', but one average incident (' + num(SLO_AVG_INC) + ') would break the SLO. So the team fixes failover first.', run: function (a) {
        var b = B(a);
        b.show('slo-p2');
      }, wait: 3400 },
      { say: 'With a budget left, ship fast. With it spent, slow down and fix. No arguing about feelings.', run: function (a) {
        B(a).show('slo-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= R4. Migrating to Kubernetes ======================= */
  /* name, VMs, CPU cores used (average), stateful, risk (1 low .. 3 high) */
  var KM = [['web', 3, 0.9, false, 1], ['api', 3, 1.4, false, 2], ['search', 2, 1.1, false, 2],
    ['worker', 2, 0.8, false, 1], ['payments', 1, 0.4, false, 3], ['postgres', 1, 1.6, true, 3]];
  var KM_VM = 140, KM_NODE = 190, KM_CP = 75, KM_VM_CORES = 2, KM_NODE_CORES = 4, KM_FILL = 0.7, KM_PEAK = 1.3, KM_MIG = 9000;
  var KM_MOVE = KM.map(function (s, k) { return k; }).filter(function (k) { return !KM[k][3]; })
    .sort(function (x, y) { return KM[x][4] - KM[y][4] || x - y; });
  var KM_KEEP = KM.map(function (s, k) { return k; }).filter(function (k) { return KM[k][3]; });
  var KM_VMS = KM.reduce(function (s, x) { return s + x[1]; }, 0);
  var KM_USED = KM.reduce(function (s, x) { return s + x[2]; }, 0);
  var KM_UTIL = KM_USED / (KM_VMS * KM_VM_CORES);
  var KM_CORES = KM_MOVE.reduce(function (s, k) { return s + KM[k][2]; }, 0) * KM_PEAK;
  var KM_NODES = Math.max(3, Math.ceil(KM_CORES / (KM_NODE_CORES * KM_FILL)));
  var KM_BEFORE = KM_VMS * KM_VM;
  var KM_AFTER = KM_NODES * KM_NODE + KM_CP + KM_KEEP.reduce(function (s, k) { return s + KM[k][1]; }, 0) * KM_VM;
  var KM_SAVE = KM_BEFORE - KM_AFTER, KM_PAYBACK = KM_MIG / KM_SAVE;
  var KM_MEM = { peak: 310, limit: 256, fixed: 512 };
  if (KM_MOVE.join() !== '0,3,1,2,4' || KM_KEEP.join() !== '5' || KM_VMS !== 12 || Math.round(KM_UTIL * 100) !== 26 ||
      Math.abs(KM_CORES - 5.98) > 1e-9 || KM_NODES !== 3 || KM_BEFORE !== 1680 || KM_AFTER !== 785 || KM_SAVE !== 895 ||
      Math.round(KM_PAYBACK) !== 10 || !(KM_MEM.peak > KM_MEM.limit && KM_MEM.peak < KM_MEM.fixed)) throw new Error('do-k8s-migration: data');
  var KM_SLOT = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1]];          /* by move order: [node, slot] */
  var kmRy = function (k) { return 62 + k * 30; };
  var knx = function (n) { return 424 + n * 119; };
  var KM_CODE = [
    'import math',
    'SERVICES = [  # name VMs cores stateful risk',
    '    ("web",      3, 0.9, False, 1),',
    '    ("api",      3, 1.4, False, 2),',
    '    ("search",   2, 1.1, False, 2),',
    '    ("worker",   2, 0.8, False, 1),',
    '    ("payments", 1, 0.4, False, 3),',
    '    ("postgres", 1, 1.6, True,  3)]',
    'VM, NODE, CONTROL = 140, 190, 75  # $/month',
    'NODE_CORES, FILL, PEAK = 4, 0.7, 1.3',
    'move = [s for s in SERVICES if not s[3]]',
    'move.sort(key=lambda s: s[4])  # low risk',
    'keep = [s for s in SERVICES if s[3]]',
    'cores = sum(s[2] for s in move) * PEAK',
    'nodes = max(3, math.ceil(',
    '    cores / (NODE_CORES * FILL)))',
    'before = sum(s[1] for s in SERVICES) * VM',
    'after = (nodes * NODE + CONTROL',
    '         + sum(s[1] for s in keep) * VM)',
    'payback = 9000 / (before - after)  # months',
    'for svc in move:           # one at a time',
    '    for pct in (10, 50, 100):  # % on k8s',
    '        shift(svc, pct)',
    '        if errors(svc) > 0.01:  # roll back',
    '            shift(svc, 0); break'
  ];
  var kmShift = function (b, k, pct, t) {
    b.text('km-shn', KM[k][0]);
    b.css('km-bar-k', 'width', pct + '%');
    b.text('km-pct-v', String(pct));
    b.tone('km-sh', t);
  };
  /* service k now runs on Kubernetes: chip on its node, VMs off */
  var kmMoved = function (b, k, t) {
    var o = KM_MOVE.indexOf(k);
    b.show('km-pd' + o); b.tone('km-pd' + o, t || 'blue');
    b.add(keys('km-v' + k + '-', KM[k][1]), 'ddo-p-gone');
    b.set('km-o' + k, '✓ moved'); b.tone('km-o' + k, 'green');
  };

  S.push({
    level: 'pro', id: 'do-k8s-migration', title: 'Planning a Move to Kubernetes', pillar: 'Platform', file: 'plan.py', lang: 'python',
    tag: 'A migration is a plan with numbers: what moves and what stays, in which <b>order</b>, how big the <b>cluster</b> is, and when it <b>pays back</b>.',
    code: KM_CODE.join('\n'),
    html:
      It('km-vz', 20, 36, '<span class="region-l">today · virtual machines</span>', { w: 372, h: 236, cls: 'region' }) +
      KM.map(function (s, k) {
        return It('km-n' + k, 32, kmRy(k), s[0], { w: 78, h: 24, cls: 'ddo-p-svc' }) +
          range(s[1]).map(function (v) { return It('km-v' + k + '-' + v, 112 + v * 34, kmRy(k), '', { w: 28, h: 24, cls: 'ddo-p-vm ' + (s[3] ? 'amber' : 'blue') }); }).join('') +
          It('km-c' + k, 218, kmRy(k), s[2] + ' cores', { w: 74, h: 24, cls: 'ddo-p-cpu' }) +
          It('km-o' + k, 298, kmRy(k), '–', { w: 84, h: 24, cls: 'ddo-p-ord gray hidden' });
      }).join('') +
      It('km-ut', 32, 246, 'CPU used: ' + KM_USED.toFixed(1) + ' of ' + (KM_VMS * KM_VM_CORES) + ' cores (' + Math.round(KM_UTIL * 100) + '%)', { w: 348, cls: 'ddo-p-note' }) +
      It('km-cz', 408, 36, '<span class="region-l">Kubernetes · ' + KM_NODES + ' nodes</span>', { w: 372, h: 236, cls: 'region hidden' }) +
      range(KM_NODES).map(function (n) {
        return It('km-nd' + n, knx(n), 62, '<div class="hd">node-' + (n + 1) + '</div><small>' + KM_NODE_CORES + ' cores</small>', { w: 108, h: 128, cls: 'card gray ddo-p-node hidden' });
      }).join('') +
      KM_MOVE.map(function (k, o) {
        return It('km-pd' + o, knx(KM_SLOT[o][0]) + 8, 112 + KM_SLOT[o][1] * 34, KM[k][0], { w: 92, h: 26, cls: 'ddo-p-pod blue hidden' });
      }).join('') +
      It('km-eq', 420, 200, '<div>need ' + KM_CORES.toFixed(2) + ' cores (peak ×' + KM_PEAK + ')</div><div>' + (KM_NODE_CORES * KM_FILL).toFixed(1) + ' per node at ' + Math.round(KM_FILL * 100) + '% → <b>' +
        KM_NODES + ' nodes</b> (one per zone)</div>', { w: 350, cls: 'ddo-p-note ddo-p-eq hidden' }) +
      It('km-cost', 20, 286, kv('km-k0', 'today · ' + KM_VMS + ' VMs', money(KM_BEFORE) + ' / mo') +
        kv('km-k1', 'after · k8s + 1 VM', '–') + kv('km-k2', 'payback', '–'),
        { w: 300, cls: 'card gray' }) +
      It('km-sh', 336, 286, '<div class="hd">traffic shift · <span' + hid('km-shn') + '>–</span></div>' +
        '<div class="ddo-p-split"><i' + hid('km-bar-k') + '></i></div>' +
        '<div class="ddo-p-legend"><span>VMs</span><b><span' + hid('km-pct-v') + '>0</span>% on Kubernetes</b></div>' +
        kv('km-hs', 'health', '–'), { w: 444, cls: 'card blue hidden' }) +
      moral('km-moral', 398, 'Move the easy, low-risk parts first, and always keep a way back'),
    steps: [
      { line: [1, 2, 3, 4, 5, 6, 7], say: 'Kumo Mart runs 6 services on <b>' + KM_VMS + ' VMs</b> for ' + money(KM_BEFORE) + ' a month, yet uses only ' + Math.round(KM_UTIL * 100) + '% of their CPU. Deploys take 40 minutes of scripts.', run: function (a) {
        B(a).add('km-ut', 'glow');
      }, wait: 3000 },
      { line: [10, 12], say: 'Not everything should move. <b>postgres</b> keeps data, backups and failover on its own VM. The 5 stateless services can move.', run: function (a) {
        var b = B(a);
        b.rm('km-ut', 'glow');
        b.show(keys('km-o', 6));
        KM.forEach(function (s, k) { b.text('km-o' + k, s[3] ? 'stays' : 'move'); b.tone('km-o' + k, s[3] ? 'amber' : 'blue'); });
      }, wait: 3000 },
      { line: [10, 11], say: 'Order by risk, lowest first: ' + KM_MOVE.map(function (k) { return KM[k][0]; }).join(', ') + '. <b>payments</b> goes last, when the team has practice.', run: function (a) {
        var b = B(a);
        KM_MOVE.forEach(function (k, o) { b.text('km-o' + k, '#' + (o + 1) + ' move'); });
      }, wait: 3000 },
      { line: [9, 13, 14, 15], say: 'Size the cluster: ' + KM_CORES.toFixed(2) + ' cores with peak margin. At 70% of 4 cores per node that is ' + (KM_CORES / (KM_NODE_CORES * KM_FILL)).toFixed(2) + ' nodes, so <b>' + KM_NODES + '</b>, one per zone.', run: function (a) {
        var b = B(a);
        b.show('km-cz ' + keys('km-nd', KM_NODES) + ' km-eq');
      }, wait: 3200 },
      { line: [20, 21, 22], say: '<b>' + KM[KM_MOVE[0]][0] + '</b> moves first. It runs in both places while traffic shifts 10% → 50% → 100%. Errors stay normal, so its VMs are switched off.', run: function (a) {
        var b = B(a), k = KM_MOVE[0];
        b.show('km-sh');
        kmShift(b, k, 10, 'blue'); b.set('km-hs-v', 'errors 0.2% ✓');
        b.later(700, function () { kmShift(b, k, 50, 'blue'); });
        b.later(1400, function () { kmShift(b, k, 100, 'green'); kmMoved(b, k); });
      }, wait: 3200 },
      { line: [20, 21, 22], say: 'The same steps for ' + KM_MOVE.slice(1, 4).map(function (k) { return KM[k][0]; }).join(', ') + '. Each one is small, and each can be undone in a minute.', run: function (a) {
        var b = B(a);
        KM_MOVE.slice(1, 4).forEach(function (k, j) {
          b.later(j * 600, function () { kmShift(b, k, 100, 'green'); kmMoved(b, k); });
        });
      }, wait: 3200 },
      { line: [23, 24], say: '<b>payments</b> at 10%: pods restart again and again. <code>OOMKilled</code>: it needs ' + KM_MEM.peak + ' Mi at peak, but the limit is ' + KM_MEM.limit + ' Mi. Shift back to 0%; the VM still runs.', run: function (a) {
        var b = B(a), k = KM_MOVE[4], o = 4;
        kmShift(b, k, 10, 'red'); b.set('km-hs-v', 'OOMKilled · ' + KM_MEM.peak + ' Mi > ' + KM_MEM.limit + ' Mi');
        b.show('km-pd' + o); b.tone('km-pd' + o, 'red'); b.flash('km-pd' + o, 'shake');
        b.later(1000, function () { kmShift(b, k, 0, 'red'); b.hide('km-pd' + o); });
      }, wait: 3400 },
      { line: [20, 21, 22], say: 'Fix: raise the memory limit to ' + KM_MEM.fixed + ' Mi and try again. This time 10% → 50% → 100% stays healthy.', run: function (a) {
        var b = B(a), k = KM_MOVE[4];
        kmShift(b, k, 10, 'blue'); b.set('km-hs-v', 'limit ' + KM_MEM.fixed + ' Mi ✓');
        b.later(700, function () { kmShift(b, k, 50, 'blue'); });
        b.later(1400, function () { kmShift(b, k, 100, 'green'); kmMoved(b, k); });
      }, wait: 3200 },
      { line: [16, 17, 18, 19], say: 'After: ' + KM_NODES + ' nodes × ' + money(KM_NODE) + ' + ' + money(KM_CP) + ' control plane + postgres ' + money(KM_VM) + ' = <b>' + money(KM_AFTER) + '</b>. That saves ' + money(KM_SAVE) + ' a month, so the ' + money(KM_MIG) + ' of work (6 engineer-weeks) pays back in about <b>' + Math.round(KM_PAYBACK) + ' months</b>.', run: function (a) {
        var b = B(a);
        b.set('km-k1-v', money(KM_AFTER) + ' / mo'); b.set('km-k2-v', '≈ ' + Math.round(KM_PAYBACK) + ' months');
        b.tone('km-cost', 'green'); b.tone('km-k1 km-k2', 'green');
      }, wait: 3600 },
      { say: 'Money is not the only reason: deploys now take minutes. But if the plan had not paid back, staying on VMs would be a fine answer too.', run: function (a) {
        B(a).show('km-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'do-incident-response': {
      facts: [
        ['MTTA', 'mean time to acknowledge: from alert to a human owning it'],
        ['MTTR', 'mean time to resolve (or restore); measure from the alert, or better, from when impact started'],
        ['Severity', 'set by customer impact, not by how hard the bug is: SEV1 = core feature down for many users'],
        ['Incident lead', 'coordinates and decides; usually does <b>not</b> type the fix'],
        ['Blameless', 'a postmortem asks which system or process let the mistake through, not who made it']
      ],
      pitfalls: [
        'Hunting for the root cause while customers still see errors: roll back or turn the feature off first.',
        'Everyone debugging in the same channel with no lead, so two people change production at once.',
        'No status updates: support and customers guess, and the on-call is interrupted all the time.',
        'Postmortem action items with no owner or due date, so the same incident happens again.'
      ],
      uses: [
        'On-call rotations with a written runbook for each alert.',
        'A chat channel and a timeline opened per incident, plus a public status page.',
        'Rollback, feature-flag kill switches and traffic shifts as the first mitigations.'
      ],
      interview: [
        { q: 'Why mitigate before finding the root cause?', a: 'Every minute of impact costs customers and money. A rollback or kill switch usually restores service in minutes; the root cause can be found afterwards, calmly, with the logs and traces still there.' },
        { q: 'What makes a postmortem blameless, and why does it matter?', a: 'It describes what happened and which conditions allowed it, without naming someone as the cause. People then report honestly and early, so the team finds the real gaps (missing tests, alerts, canaries) instead of hiding mistakes.' }
      ]
    },
    'do-faster-pipeline': {
      facts: [
        ['Critical path', 'the longest chain of dependent jobs; it sets the wall-clock time'],
        ['Dependency cache', 'reuse downloaded packages; key it on a hash of the lockfile so it refreshes when deps change'],
        ['Test sharding', 'split one test suite across N runners; each runs about 1/N of the tests'],
        ['Wall time vs runner minutes', 'parallel jobs cut waiting but each job pays setup, so compute use can rise'],
        ['Fail fast', 'run quick checks (lint, type check) early so most failures show in a minute or two']
      ],
      pitfalls: [
        'Optimising a step that is not on the critical path, so the total does not change.',
        'A cache key that never changes, so builds use stale dependencies.',
        'Shards of very different length because tests were split by file count, not by time.',
        'Flaky tests: more runners means more chances for a random failure; fix or quarantine them.'
      ],
      uses: [
        'Caching package folders and Docker layers between runs.',
        'Matrix jobs to shard tests or to test several versions at once.',
        'Running only the tests affected by a change in large monorepos.'
      ],
      interview: [
        { q: 'Your pipeline takes 40 minutes. Where do you start?', a: 'Measure each step first. Then cut the biggest items on the critical path: cache dependency installs, run independent jobs in parallel, shard the longest test suite, and move fast checks to the front so failures show early.' },
        { q: 'Can making a pipeline faster make it more expensive?', a: 'Yes. Parallel jobs each pay for checkout and setup, so total runner minutes can go up while wall time goes down. Usually it is worth it because developer waiting time costs far more than runner time.' }
      ]
    },
    'do-slo-error-budget': {
      facts: [
        ['SLI', 'a measured ratio of good events, e.g. successful requests ÷ valid requests'],
        ['SLO', 'the target for an SLI over a window, e.g. 99.9% over 30 days'],
        ['Error budget', '1 − SLO of the window’s events: the failures you may “spend”'],
        ['Burn rate', 'error rate ÷ (1 − SLO); 1× empties the budget exactly at the end of the window'],
        ['Multi-window alerts', 'page on fast burn (14.4× over 1 h), ticket on slow burn (1× over 3 days)']
      ],
      pitfalls: [
        'Choosing 100% as the target: no change is ever safe, and the team stops shipping.',
        'Measuring server CPU instead of what users feel (success, latency).',
        'Alerting on every error spike instead of on budget burn, so on-call drowns in noise.',
        'A budget policy nobody agreed to in advance, so it is ignored the first time it bites.'
      ],
      uses: [
        'Deciding when to slow releases and invest in reliability work.',
        'SLO dashboards shared by engineering and product.',
        'Alerting rules based on burn rate over two windows.'
      ],
      interview: [
        { q: 'What is the difference between an SLO and an SLA?', a: 'An SLO is an internal target the team works to. An SLA is a contract with customers, with penalties if it is missed. The SLO is normally stricter, so the team reacts before the SLA is at risk.' },
        { q: 'Why alert on burn rate instead of a fixed error rate?', a: 'Burn rate ties the alert to the budget: a short, sharp spike and a long, gentle leak both page only when they threaten the SLO. It cuts noise and still catches slow problems.' }
      ]
    },
    'do-k8s-migration': {
      facts: [
        ['Stateless first', 'services that keep no data on disk are the easiest and safest to move'],
        ['Bin packing', 'many small workloads share fewer, larger nodes, which raises utilisation'],
        ['Requests and limits', 'requests reserve CPU and memory for scheduling; going over a memory limit gets the pod OOMKilled'],
        ['Traffic shift', 'run old and new side by side and move a share of traffic at a time'],
        ['Payback', 'one-off migration cost ÷ monthly saving = months until it pays for itself']
      ],
      pitfalls: [
        'Moving the database first because it is the “most important” service.',
        'Copying VM sizes into pod limits without measuring real peak usage.',
        'A big-bang cut-over with no way back to the old VMs.',
        'Forgetting the people cost: someone must run and upgrade the cluster.'
      ],
      uses: [
        'Strangler-style migrations, one service at a time.',
        'Weighted DNS or load-balancer rules for gradual traffic shifts.',
        'Keeping state in managed databases while apps move to containers.'
      ],
      interview: [
        { q: 'In which order would you migrate services to Kubernetes?', a: 'Stateless, low-risk, well-tested services first, so the team learns on something safe. Critical paths like payments later, and stateful systems last or never: managed databases are often the better home.' },
        { q: 'A pod keeps restarting with OOMKilled. What does it mean and what do you do?', a: 'The container used more memory than its limit, so the kernel killed it. Shift traffic back if needed, measure real peak memory, set the limit (and request) above it, and check for leaks.' }
      ]
    }
  });
})();
