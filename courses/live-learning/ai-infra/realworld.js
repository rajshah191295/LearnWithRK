/* AI Infrastructure track: Real-world lessons (level 'pro').
 * An incident caused by long prompts, an API vs self-hosting break-even study, a launch capacity plan.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one draw(a, k) function that paints the whole picture of step k, so jumping lands on the
 * same picture as playback. Numbers come from fixed data; a check throws if they drift.
 * Every class and id starts with taiinfra- (shared pieces in core.css, this level in realworld.css).
 * Companies, people and figures are fictional examples; hardware numbers and prices are example values. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var F = function (s) { var r = [].slice.call(arguments, 1); return s.replace(/\{(\d+)\}/g, function (m, k) { return r[+k]; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var only = function (a, all, on) {
    var off = all.filter(function (x) { return on.indexOf(x) < 0; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var note = function (a, id, t, html) { tone(a, id, t); a.text(id, html); };
  var S = [];

  /* ======================= 1. Incident: the Monday slowdown ======================= */
  var IN_KIB = 128, IN_FREE = 60, IN_GPUS = 4, IN_PEAK = 300;          /* KV KiB per token, GiB free per GPU (from the KV cache lesson) */
  var IN_CTX = [2048, 16384];                                           /* average tokens per chat: before, after the release */
  var IN_MIB = IN_CTX.map(function (c) { return c * IN_KIB / 1024; });
  var IN_USERS = IN_MIB.map(function (m) { return Math.floor(IN_FREE * 1024 / m); });
  var IN_FLEET = IN_USERS.map(function (u) { return u * IN_GPUS; });
  var IN_WAIT = IN_PEAK - IN_FLEET[1];
  if (IN_MIB.join() !== '256,2048' || IN_USERS.join() !== '240,30' || IN_FLEET.join() !== '960,120' || IN_WAIT !== 180 ||
    IN_CTX[1] / IN_CTX[0] !== 8) throw new Error('latency-incident: data drifted');
  var IN_EV = [['09:05', 'Alert: p95 TTFT high'], ['09:12', 'KV cache full'], ['09:20', 'Feature flag off'], ['09:31', 'Back to normal']];
  var IN_ITEMS = ['taiinfra-in-k0', 'taiinfra-in-k1', 'taiinfra-in-k2', 'taiinfra-in-k3', 'taiinfra-in-ch', 'taiinfra-in-us', 'taiinfra-in-fl',
    'taiinfra-in-f0', 'taiinfra-in-f1', 'taiinfra-in-f2', 'taiinfra-in-act', 'taiinfra-in-n', 'taiinfra-in-moral'].concat(ids('taiinfra-in-e', 4));
  var inDraw = function (a, k) {
    var on = ['taiinfra-in-e0', 'taiinfra-in-k0', 'taiinfra-in-n'];
    if (k >= 1) on.push('taiinfra-in-k1');
    if (k >= 2) on.push('taiinfra-in-k2', 'taiinfra-in-k3', 'taiinfra-in-e1');
    if (k >= 3) on.push('taiinfra-in-ch');
    if (k >= 4) on.push('taiinfra-in-us');
    if (k >= 5 && k < 7) on.push('taiinfra-in-fl', 'taiinfra-in-f0', 'taiinfra-in-f1', 'taiinfra-in-f2');
    if (k >= 6) on.push('taiinfra-in-e2', 'taiinfra-in-e3');
    if (k >= 7) on.push('taiinfra-in-act');
    if (k >= 8) on.push('taiinfra-in-moral');
    only(a, IN_ITEMS, on);
    var ok = k >= 6;
    a.text('taiinfra-in-k0v', ok ? '0.7 s' : '9.0 s');
    a.text('taiinfra-in-k1v', ok ? '50%' : '55%');
    a.text('taiinfra-in-k2v', ok ? '62%' : '100%');
    a.text('taiinfra-in-k3v', ok ? '0' : String(IN_WAIT));
    tone(a, 'taiinfra-in-k0 taiinfra-in-k2 taiinfra-in-k3', ok ? 'green' : 'red');
    tone(a, 'taiinfra-in-k1', ok ? 'green' : 'amber');
    a.css('taiinfra-in-cb0', 'width', pct(IN_CTX[0] / IN_CTX[1]));
    a.css('taiinfra-in-cb1', 'width', k >= 3 ? '100%' : '0%');
    a.css('taiinfra-in-f0b', 'width', pct(IN_FLEET[0] / IN_FLEET[0]));
    a.css('taiinfra-in-f1b', 'width', pct(IN_FLEET[1] / IN_FLEET[0]));
    a.css('taiinfra-in-f2b', 'width', pct(IN_PEAK / IN_FLEET[0]));
    a.rm('taiinfra-in-k1 taiinfra-in-k2 taiinfra-in-ch taiinfra-in-us', 'glow');
    if (k === 1) a.add('taiinfra-in-k1', 'glow');
    if (k === 2) a.add('taiinfra-in-k2', 'glow');
    if (k === 3) a.add('taiinfra-in-ch', 'glow');
    if (k === 4) a.add('taiinfra-in-us', 'glow');
    var notes = [
      F('Monday, 09:05 JST. Hanabi Support’s chat assistant pages the on-call engineer: p95 time to first token is <b>9.0 s</b>; it is usually 0.6 s.'),
      F('First check: are the GPUs overloaded? Compute is at <b>55%</b>. That looks fine, which is exactly why compute alone misleads.'),
      F('The serving engine tells the real story: the <b>KV cache is 100% full</b> and {0} requests are waiting for space.', IN_WAIT),
      F('What changed? Friday’s release attached the customer’s <b>full ticket history</b> to every prompt. Average chat length grew from {0} to {1} tokens.', comma(IN_CTX[0]), comma(IN_CTX[1])),
      F('At {0} KiB per token, each chat needs {1} MiB → <b>{2} MiB</b>. One GPU now holds {3} chats instead of {4}.', IN_KIB, IN_MIB[0], comma(IN_MIB[1]), IN_USERS[1], IN_USERS[0]),
      F('{0} GPUs could hold {1} chats; now only <b>{2}</b>. The Monday peak is {3}, so <b>{4}</b> wait in the queue.', IN_GPUS, IN_FLEET[0], IN_FLEET[1], IN_PEAK, IN_WAIT),
      F('<b>Mitigate first, fix later</b>: at 09:20 the team turns the feature flag off. By 09:31 the p95 is back to 0.7 s.'),
      F('The follow-up actions go into a blameless postmortem, each with an owner and a date.'),
      F('Capacity is counted in <b>tokens of context</b>, not in requests.')
    ];
    note(a, 'taiinfra-in-n', k >= 6 ? 'green' : k >= 2 ? 'red' : 'amber', notes[k]);
  };
  S.push({
    level: 'pro', id: 'latency-incident', title: 'Incident: The Monday Morning Slowdown', pillar: 'Operations', file: 'postmortem.md', lang: 'notes',
    tag: 'A feature release made prompts 8× longer. GPU compute looked fine, but the <b>KV cache</b> filled up and users queued. Follow the on-call engineer from alert to <b>mitigation</b> to <b>postmortem</b>.',
    code: [
      '# Postmortem: slow chat answers (Hanabi Support, fictional)',
      '',
      '## Timeline (JST)',
      '- 09:05 alert: p95 TTFT 9.0 s (normal 0.6 s)',
      '- 09:08 GPU compute 55%: not the bottleneck',
      '- 09:12 KV cache 100% full, 180 requests queued',
      '- 09:20 feature flag "full-history" turned off',
      '- 09:31 p95 TTFT back to 0.7 s',
      '',
      '## Cause',
      '- Friday release added full ticket history to prompts',
      '- average context 2,048 -> 16,384 tokens (8x)',
      '- KV cache per chat 256 MiB -> 2 GiB',
      '- chats per GPU 240 -> 30; fleet 960 -> 120; peak 300',
      '',
      '## Actions (owner, date)',
      '- summarise history to at most 1,500 tokens',
      '- cap context per request in the gateway',
      '- load-test long prompts before release',
      '- alert when KV cache use > 85% for 5 minutes'
    ].join('\n'),
    html:
      IN_EV.map(function (e, i) {
        return I('taiinfra-in-e' + i, 20 + i * 188, 10, '<b>' + e[0] + '</b> ' + e[1], { w: 170, cls: 'taiinfra-box ' + ['red', 'red', 'amber', 'green'][i] + ' taiinfra-in-ev hidden' });
      }).join('') +
      I('taiinfra-in-k0', 20, 70, '<i>p95 TTFT</i><b id="taiinfra-in-k0v"></b>', { w: 175, cls: 'taiinfra-kpi red hidden' }) +
      I('taiinfra-in-k1', 215, 70, '<i>GPU compute</i><b id="taiinfra-in-k1v"></b>', { w: 175, cls: 'taiinfra-kpi amber hidden' }) +
      I('taiinfra-in-k2', 410, 70, '<i>KV cache use</i><b id="taiinfra-in-k2v"></b>', { w: 175, cls: 'taiinfra-kpi red hidden' }) +
      I('taiinfra-in-k3', 605, 70, '<i>Requests waiting</i><b id="taiinfra-in-k3v"></b>', { w: 175, cls: 'taiinfra-kpi red hidden' }) +
      I('taiinfra-in-ch', 20, 140, '<div class="hd">Friday release: full ticket history</div>' +
        '<div class="taiinfra-hrow"><span class="taiinfra-hn" style="width:62px">before</span><span class="taiinfra-track blue"><i id="taiinfra-in-cb0"></i></span><span class="taiinfra-hv" style="width:50px">2,048</span></div>' +
        '<div class="taiinfra-hrow" style="margin-top:4px"><span class="taiinfra-hn" style="width:62px">after</span><span class="taiinfra-track red"><i id="taiinfra-in-cb1"></i></span><span class="taiinfra-hv" style="width:50px">16,384</span></div>' +
        '<small>average tokens per chat</small>', { w: 370, cls: 'taiinfra-box amber hidden' }) +
      I('taiinfra-in-us', 410, 140, '<div class="hd">One GPU · 60 GiB of KV cache</div>256 MiB per chat → <b>240 chats</b><br>2 GiB per chat → <b>30 chats</b>', { w: 370, cls: 'taiinfra-box purple hidden' }) +
      I('taiinfra-in-fl', 20, 242, 'Chats the fleet can hold · 4 GPUs', { cls: 'taiinfra-lbl hidden' }) +
      [['before', IN_FLEET[0], 'green'], ['after', IN_FLEET[1], 'red'], ['Monday peak', IN_PEAK, 'amber']].map(function (r, i) {
        return I('taiinfra-in-f' + i, 20, 262 + i * 22, '<span class="taiinfra-hn" style="width:110px">' + r[0] + '</span><span class="taiinfra-track ' + r[2] + '"><i id="taiinfra-in-f' + i + 'b"></i></span>' +
          '<span class="taiinfra-hv" style="width:40px">' + r[1] + '</span>', { w: 760, cls: 'taiinfra-hrow hidden' });
      }).join('') +
      I('taiinfra-in-act', 20, 242, '<div class="hd">Actions</div>Summarise history to ≤ 1,500 tokens · cap context in the gateway<br>Load-test long prompts before release · alert at KV cache use > 85%', { w: 760, cls: 'taiinfra-box green hidden' }) +
      I('taiinfra-in-n', 20, 332, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-in-moral', 400, 'Mitigate first, then fix the cause, and alert on the real limit'),
    steps: [
      { line: [0, 3], say: 'Monday 09:05: the alert fires. First tokens take <b>9 seconds</b> instead of 0.6. Customers are waiting in the support chat.', run: function (a) { inDraw(a, 0); }, wait: 3400 },
      { line: [4], say: 'The on-call engineer checks the GPUs: compute is only <b>55%</b>. Not overloaded, so it is not a simple traffic spike.', run: function (a) { inDraw(a, 1); }, wait: 3400 },
      { line: [5], say: 'The serving engine’s own metrics show it: the <b>KV cache is full</b> and 180 requests are queued, waiting for memory.', run: function (a) { inDraw(a, 2); }, wait: 3600 },
      { line: [9, 10, 11], say: 'What changed? A Friday release attached the <b>whole ticket history</b> to each prompt: chats became 8× longer.', run: function (a) { inDraw(a, 3); }, wait: 3600 },
      { line: [12, 13], say: 'Longer chats hold more cache: <b>2 GiB</b> each instead of 256 MiB. One GPU now fits 30 chats instead of 240.', run: function (a) { inDraw(a, 4); }, wait: 3600 },
      { line: [13], say: 'The fleet held 960 chats and now holds <b>120</b>. The Monday peak needs 300, so 180 users wait in line.', run: function (a) { inDraw(a, 5); }, wait: 3600 },
      { line: [6, 7], say: '<b>Mitigate first</b>: turn the feature flag off. Eleven minutes later the p95 is back to normal. The root-cause fix can wait for daylight.', run: function (a) { inDraw(a, 6); }, wait: 3800 },
      { line: [15, 16, 17, 18, 19], say: 'The postmortem is <b>blameless</b>: summarise long histories, cap context, load-test long prompts, alert on KV cache use.', run: function (a) { inDraw(a, 7); }, wait: 3800 },
      { line: [11, 13, 19], say: 'Plan and alert on <b>context tokens</b> and cache use, not only on request counts and compute.', run: function (a) { inDraw(a, 8); }, wait: 3400 }
    ]
  });

  /* ======================= 2. API or self-hosted ======================= */
  var BV_IN = 2000, BV_OUT = 400, BV_PIN = 2, BV_POUT = 8;              /* tokens per request; example API $ per 1M tokens */
  var BV_REQ = BV_IN * BV_PIN / 1e6 + BV_OUT * BV_POUT / 1e6;
  var BV_NOW = 300000, BV_LATER = 1500000;
  var BV_GPU = 2 * 3 * 730, BV_OPS = 2500, BV_FIX = BV_GPU + BV_OPS;   /* 2 GPUs at $3/h all month + a quarter of an engineer */
  var BV_EVEN = BV_FIX / BV_REQ;
  var BV_CAP = 2 * 480 * 0.5 * 730 * 3600 / BV_OUT;                    /* requests/month: 2 GPUs, 480 tokens/s, half the hours busy */
  if (Math.abs(BV_REQ - 0.0072) > 1e-12 || Math.round(BV_NOW * BV_REQ) !== 2160 || BV_FIX !== 6880 || Math.round(BV_EVEN) !== 955556 ||
    BV_CAP !== 3153600 || Math.round(BV_LATER * BV_REQ) !== 10800 || Math.round(BV_FIX - BV_NOW * BV_REQ) !== 4720 ||
    Math.round(BV_LATER * BV_REQ - BV_FIX) !== 3920) throw new Error('build-vs-buy: data drifted');
  var BX = function (req) { return 60 + req / 2e6 * 400; }, BY = function (usd) { return 250 - usd / 16000 * 200; };
  var BV_ROWS = [['API cost per request', '$0.0072'], ['API at 300k requests', '$2,160 / month'], ['Self-host, fixed', '$6,880 / month'],
    ['Break-even', '≈ 956k requests'], ['2-GPU capacity', '≈ 3.15M requests'], ['At 1.5M: API vs self-host', '$10,800 vs $6,880']];
  var bvRows = ids('taiinfra-bv-r', BV_ROWS.length);
  var BV_ITEMS = ['taiinfra-bv-ax', 'taiinfra-bv-api', 'taiinfra-bv-self', 'taiinfra-bv-now', 'taiinfra-bv-even', 'taiinfra-bv-later',
    'taiinfra-bv-y0', 'taiinfra-bv-y1', 'taiinfra-bv-x0', 'taiinfra-bv-x1', 'taiinfra-bv-x2', 'taiinfra-bv-xl', 'taiinfra-bv-la', 'taiinfra-bv-ls',
    'taiinfra-bv-mn', 'taiinfra-bv-me', 'taiinfra-bv-ml', 'taiinfra-bv-n', 'taiinfra-bv-moral'].concat(bvRows);
  var bvDraw = function (a, k) {
    var on = ['taiinfra-bv-ax', 'taiinfra-bv-y0', 'taiinfra-bv-y1', 'taiinfra-bv-x0', 'taiinfra-bv-x1', 'taiinfra-bv-x2', 'taiinfra-bv-xl', 'taiinfra-bv-n'];
    if (k >= 1) on.push('taiinfra-bv-api', 'taiinfra-bv-la', 'taiinfra-bv-now', 'taiinfra-bv-mn');
    if (k >= 2) on.push('taiinfra-bv-self', 'taiinfra-bv-ls');
    if (k >= 3) on.push('taiinfra-bv-even', 'taiinfra-bv-me');
    if (k >= 6) on.push('taiinfra-bv-later', 'taiinfra-bv-ml');
    if (k >= 8) on.push('taiinfra-bv-moral');
    var shown = k < 1 ? 0 : k === 1 ? 2 : k === 2 ? 3 : k === 3 ? 4 : k < 6 ? 5 : 6;
    bvRows.forEach(function (id, i) { if (i < shown) on.push(id); });
    only(a, BV_ITEMS, on);
    a.draw('taiinfra-bv-ax');
    a.rm('taiinfra-bv-api taiinfra-bv-self taiinfra-bv-now taiinfra-bv-even taiinfra-bv-later', 'drawn');
    if (k >= 1) a.draw('taiinfra-bv-api taiinfra-bv-now');
    if (k >= 2) a.draw('taiinfra-bv-self');
    if (k >= 3) a.draw('taiinfra-bv-even');
    if (k >= 6) a.draw('taiinfra-bv-later');
    a.rm(bvRows, 'glow');
    if (k === 5) a.add('taiinfra-bv-r1', 'glow');
    if (k === 6) a.add('taiinfra-bv-r5', 'glow');
    var notes = [
      F('Sakura Freight wants an internal document assistant. Each request sends about {0} tokens and gets {1} back. Today: {2} requests a month.', comma(BV_IN), BV_OUT, comma(BV_NOW)),
      F('A hosted model API charges per token, here ${0} per million in and ${1} per million out: <b>${2}</b> per request, so cost grows in a straight line.', BV_PIN, BV_POUT, BV_REQ.toFixed(4)),
      F('Self-hosting costs about the same each month whatever the volume: 2 GPUs (${0}) plus a quarter of an engineer’s time (${1}) = <b>${2}</b>.', comma(BV_GPU), comma(BV_OPS), comma(BV_FIX)),
      F('The lines cross at ${0} ÷ ${1} ≈ <b>{2}</b> requests a month: the break-even point.', comma(BV_FIX), BV_REQ.toFixed(4), comma(BV_EVEN)),
      F('Check that the GPUs can carry it: 2 GPUs at 480 tokens/s, busy half the time, make enough output for about <b>{0}</b> requests a month.', comma(BV_CAP)),
      F('Today the API costs ${0} against ${1} for self-hosting: the API is <b>${2} a month cheaper</b>.', comma(BV_NOW * BV_REQ), comma(BV_FIX), comma(BV_FIX - BV_NOW * BV_REQ)),
      F('The plan expects {0} requests a month next year. Then the API costs ${1} and self-hosting saves <b>${2}</b> a month.', comma(BV_LATER), comma(BV_LATER * BV_REQ), comma(BV_LATER * BV_REQ - BV_FIX)),
      F('Cost is not the only input: is the open model good enough on our eval set? Do client contracts require data to stay in Japan? Who is on call for the GPUs?'),
      F('Start on the API, write down the switch point, and review it every quarter.')
    ];
    note(a, 'taiinfra-bv-n', k === 5 ? 'blue' : k === 6 ? 'green' : k === 7 ? 'amber' : 'purple', notes[k]);
  };
  S.push({
    level: 'pro', id: 'build-vs-buy', title: 'API or Self-Hosted? A Break-Even Study', pillar: 'Strategy', file: 'break_even.py',
    tag: 'A model API costs <b>per token</b>; self-hosting costs <b>per month</b> whatever the volume. Draw both lines, find where they <b>cross</b>, check capacity, and weigh the things that are not money.',
    code: [
      '# Sakura Freight (fictional) · example prices',
      'IN_TOK, OUT_TOK = 2000, 400            # per request',
      'API_IN, API_OUT = 2.00, 8.00           # $ per 1M tokens',
      'per_req = IN_TOK * API_IN / 1e6 + OUT_TOK * API_OUT / 1e6',
      'print(per_req)                         # 0.0072',
      '',
      'GPUS = 2 * 3.00 * 730                  # $4,380 / month',
      'OPS = 2500                             # 1/4 engineer',
      'fixed = GPUS + OPS                     # 6,880',
      '',
      'print(round(fixed / per_req))          # 955556 break-even',
      'cap = 2 * 480 * 0.5 * 730 * 3600 / OUT_TOK',
      'print(cap)                             # 3153600 requests',
      '',
      'for n in (300_000, 1_500_000):',
      '    print(n, n * per_req, fixed)       # 2160 vs 6880 · 10800 vs 6880'
    ].join('\n'),
    html:
      svg(wire('taiinfra-bv-ax', 'M 60 40 L 60 250 L 470 250', { marker: 'none', cls: 'taiinfra-bv-axis' }) +
        wire('taiinfra-bv-api', 'M ' + BX(0) + ' ' + BY(0) + ' L ' + BX(2e6) + ' ' + BY(2e6 * BV_REQ), { marker: 'none', cls: 'taiinfra-bv-wa' }) +
        wire('taiinfra-bv-self', 'M ' + BX(0) + ' ' + BY(BV_FIX) + ' L ' + BX(2e6) + ' ' + BY(BV_FIX), { marker: 'none', cls: 'taiinfra-bv-ws' }) +
        wire('taiinfra-bv-now', 'M ' + BX(BV_NOW) + ' 250 L ' + BX(BV_NOW) + ' 60', { marker: 'none', cls: 'taiinfra-bv-wm' }) +
        wire('taiinfra-bv-even', 'M ' + BX(BV_EVEN) + ' 250 L ' + BX(BV_EVEN) + ' 60', { marker: 'none', cls: 'taiinfra-bv-we' }) +
        wire('taiinfra-bv-later', 'M ' + BX(BV_LATER) + ' 250 L ' + BX(BV_LATER) + ' 60', { marker: 'none', cls: 'taiinfra-bv-wm' })) +
      I('taiinfra-bv-y0', 14, 242, '$0', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-bv-y1', 8, 34, '$16k', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-bv-x0', 56, 256, '0', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-bv-x1', 250, 256, '1M', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-bv-x2', 448, 256, '2M', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-bv-xl', 140, 274, 'requests per month', { cls: 'taiinfra-cap hidden' }) +
      I('taiinfra-bv-la', 380, 72, 'API', { cls: 'taiinfra-lbl taiinfra-bv-cb hidden' }) +
      I('taiinfra-bv-ls', 380, BY(BV_FIX) - 20, 'Self-host', { cls: 'taiinfra-lbl taiinfra-bv-cp hidden' }) +
      I('taiinfra-bv-mn', BX(BV_NOW) - 30, 40, 'today', { w: 60, cls: 'taiinfra-cap taiinfra-bv-c hidden' }) +
      I('taiinfra-bv-me', BX(BV_EVEN) - 50, 40, 'break-even', { w: 100, cls: 'taiinfra-cap taiinfra-bv-c hidden' }) +
      I('taiinfra-bv-ml', BX(BV_LATER) - 40, 40, 'next year', { w: 80, cls: 'taiinfra-cap taiinfra-bv-c hidden' }) +
      BV_ROWS.map(function (r, i) {
        return I('taiinfra-bv-r' + i, 486, 48 + i * 38, '<span class="t" style="width:112px">' + r[0] + '</span><span class="r b" style="width:152px">' + r[1] + '</span>',
          { w: 294, h: 34, cls: 'taiinfra-tbl ' + ['blue', 'blue', 'purple', 'amber', 'gray', 'green'][i] + ' hidden' });
      }).join('') +
      I('taiinfra-bv-n', 20, 304, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-bv-moral', 396, 'Know your break-even point, and revisit it as volume grows'),
    steps: [
      { line: [0, 1], say: 'A fictional freight company wants an internal assistant: <b>300,000</b> requests a month, about 2,000 tokens in and 400 out each.', run: function (a) { bvDraw(a, 0); }, wait: 3400 },
      { line: [2, 3, 4], say: 'A hosted API charges per token: <b>$0.0072</b> per request at our example prices. The cost line starts at zero and rises steadily.', run: function (a) { bvDraw(a, 1); }, wait: 3600 },
      { line: [6, 7, 8], say: 'Self-hosting is mostly fixed: two GPUs for redundancy plus engineer time, <b>$6,880 a month</b> at any volume up to capacity.', run: function (a) { bvDraw(a, 2); }, wait: 3600 },
      { line: [10], say: 'The lines cross at about <b>956,000</b> requests a month. Below that the API is cheaper; above it, self-hosting is.', run: function (a) { bvDraw(a, 3); }, wait: 3400 },
      { line: [11, 12], say: 'Always check capacity: the two GPUs can serve about <b>3.15 million</b> requests a month, well above the break-even.', run: function (a) { bvDraw(a, 4); }, wait: 3400 },
      { line: [14, 15], say: 'Today the API wins clearly: <b>$2,160</b> against $6,880, a saving of $4,720 a month.', run: function (a) { bvDraw(a, 5); }, wait: 3200 },
      { line: [14, 15], say: 'At next year’s forecast of 1.5 million requests, the API would cost $10,800 and self-hosting saves <b>$3,920</b> a month.', run: function (a) { bvDraw(a, 6); }, wait: 3600 },
      { line: [0], say: 'Then weigh what is not money: model <b>quality</b> on your own tests, client <b>data rules</b> (some require Japan-only storage), and the <b>skills</b> to run GPUs.', run: function (a) { bvDraw(a, 7); }, wait: 4000 },
      { line: [10, 12], say: 'A clear recommendation: start on the API, record the <b>switch point</b>, and review volume and prices every quarter.', run: function (a) { bvDraw(a, 8); }, wait: 3600 }
    ]
  });

  /* ======================= 3. Capacity plan for a launch ======================= */
  var CP_USERS = 200000, CP_CHATS = 3, CP_PEAK = 0.15, CP_SEC = 8, CP_PER = 16, CP_HEAD = 1.2;   /* daily users, chats each, peak-hour share, s per chat, streams per GPU */
  var CP_DAY = CP_USERS * CP_CHATS;
  var CP_RATE = CP_DAY * CP_PEAK / 3600;
  var CP_FLIGHT = CP_RATE * CP_SEC;
  var CP_GPU = Math.ceil(CP_FLIGHT / CP_PER), CP_ALL = Math.ceil(CP_GPU * CP_HEAD);
  var CP_ZONE = CP_ALL / 2, CP_LEFT = CP_ZONE * CP_PER;
  var CP_PRICE = 3, CP_RES = 1.8, CP_H = 730, CP_AVG = 9, CP_FLOOR = 6;
  var CP_COST = [CP_ALL * CP_PRICE * CP_H, CP_AVG * CP_PRICE * CP_H, CP_FLOOR * CP_RES * CP_H + (CP_AVG - CP_FLOOR) * CP_PRICE * CP_H];
  if (CP_DAY !== 600000 || CP_RATE !== 25 || CP_FLIGHT !== 200 || CP_GPU !== 13 || CP_ALL !== 16 || CP_ZONE !== 8 || CP_LEFT !== 128 ||
    Math.round(100 * CP_LEFT / CP_FLIGHT) !== 64 || CP_COST.map(Math.round).join() !== '35040,19710,14454') throw new Error('capacity-plan: data drifted');
  var CP_K = [['Daily users', '200,000', '× 3 chats'], ['Chats per day', '600,000', '× 15% ÷ 3,600 s'], ['Peak chats / s', '25', '× 8 s each'],
    ['In flight', '200', '÷ 16 per GPU'], ['GPUs needed', '13', '× 1.2 headroom'], ['GPUs planned', '16', '']];
  var cpK = ids('taiinfra-cp-k', CP_K.length), cpC = ids('taiinfra-cp-c', CP_K.length - 1);
  var CP_ITEMS = ['taiinfra-cp-info', 'taiinfra-cp-z0', 'taiinfra-cp-z1', 'taiinfra-cp-zk', 'taiinfra-cp-m0', 'taiinfra-cp-m1', 'taiinfra-cp-m2',
    'taiinfra-cp-n', 'taiinfra-cp-moral'].concat(cpK, cpC);
  var cpDraw = function (a, k) {
    var shown = [2, 3, 4, 5, 6][Math.min(k, 4)];
    var on = ['taiinfra-cp-n'];
    CP_K.forEach(function (x, i) { if (i < shown) on.push(cpK[i]); if (x[2] && i < shown - 1) on.push(cpC[i]); });
    if (k >= 2 && k <= 4) on.push('taiinfra-cp-info');
    if (k >= 5) on.push('taiinfra-cp-z0', 'taiinfra-cp-z1', 'taiinfra-cp-zk');
    if (k >= 6) on.push('taiinfra-cp-m0', 'taiinfra-cp-m1');
    if (k >= 7) on.push('taiinfra-cp-m2');
    if (k >= 8) on.push('taiinfra-cp-moral');
    only(a, CP_ITEMS, on);
    a.rm(cpK, 'glow');
    if (k <= 4) a.add(cpK[shown - 1], 'glow');
    var info = k === 2 ? F('<b>Little’s law</b>: requests in flight = arrival rate × time each one takes. {0} per second × {1} s = <b>{2}</b>.', CP_RATE, CP_SEC, CP_FLIGHT)
      : k === 3 ? F('<b>Load test</b> with real Japanese prompts: one GPU keeps {0} streams within the time-per-token SLO. Token counts depend on the tokenizer, so measure them.', CP_PER)
        : F('<b>Headroom</b> of 20% covers forecast error, deploys and slow requests: {0} × {1} = {2}, rounded up to {3}.', CP_GPU, CP_HEAD, (CP_GPU * CP_HEAD).toFixed(1), CP_ALL);
    a.text('taiinfra-cp-info', info);
    var down = k === 5;
    tone(a, 'taiinfra-cp-z1', down ? 'red' : 'blue');
    a.text('taiinfra-cp-z1s', down ? F('Zone down: 0 GPUs') : F('8 GPUs · 128 streams'));
    a.text('taiinfra-cp-zkv', down ? CP_LEFT + ' / ' + CP_FLIGHT : CP_ALL * CP_PER + ' / ' + CP_FLIGHT);
    tone(a, 'taiinfra-cp-zk', down ? 'amber' : 'green');
    a.rm('taiinfra-cp-m2', 'glow');
    if (k === 7) a.add('taiinfra-cp-m2', 'glow');
    var notes = [
      F('Minato Mobile will launch an AI help assistant in its app in Japan: {0} daily users, about {1} chats each.', comma(CP_USERS), CP_CHATS),
      F('Traffic is not spread evenly. The busiest hour carries about {0}% of the day: {1} chats ÷ 3,600 s = <b>{2} per second</b>.', CP_PEAK * 100, comma(CP_DAY * CP_PEAK), CP_RATE),
      F('Each chat answer takes about {0} s to generate, so at the peak about <b>{1}</b> are being generated at the same moment.', CP_SEC, CP_FLIGHT),
      F('{0} streams ÷ {1} per GPU = {2}, rounded up to <b>{3} GPUs</b>.', CP_FLIGHT, CP_PER, CP_FLIGHT / CP_PER, CP_GPU),
      F('Plan <b>{0} GPUs</b>, not {1}: running at 100% would make the p95 explode, as in the SLO lesson.', CP_ALL, CP_GPU),
      F('Split them over two zones of the Tokyo region. If one zone fails, {0} GPUs hold {1} of {2} streams ({3}%): slower, but up. The business signs off on this.', CP_ZONE, CP_LEFT, CP_FLIGHT, Math.round(100 * CP_LEFT / CP_FLIGHT)),
      F('Always-on, {0} GPUs cost <b>${1}</b> a month. Autoscaled to an average of {2}, <b>${3}</b>.', CP_ALL, comma(CP_COST[0]), CP_AVG, comma(CP_COST[1])),
      F('Commit to {0} GPUs at a reserved ${1}/hour for the always-on floor and autoscale the rest at ${2}: <b>${3}</b> a month.', CP_FLOOR, CP_RES.toFixed(2), CP_PRICE.toFixed(2), comma(CP_COST[2])),
      F('Every number in the chain can be checked, and changed when real traffic arrives.')
    ];
    note(a, 'taiinfra-cp-n', k >= 6 ? 'green' : k === 5 ? 'amber' : 'blue', notes[k]);
  };
  S.push({
    level: 'pro', id: 'capacity-plan', title: 'Capacity Plan for a Japan Launch', pillar: 'Planning', file: 'capacity.py',
    tag: 'Turn a business forecast into GPUs: <b>users → peak requests per second → requests in flight → GPUs</b>, then add headroom, survive a zone failure, and choose how to pay for it.',
    code: [
      '# Minato Mobile launch (fictional) · example numbers',
      'USERS, CHATS = 200_000, 3',
      'PEAK_SHARE = 0.15            # busiest hour of the day',
      'per_day = USERS * CHATS      # 600,000',
      'rate = per_day * PEAK_SHARE / 3600   # 25.0 chats/s',
      '',
      'SECONDS = 8                  # time to answer one chat',
      'in_flight = rate * SECONDS   # 200.0 (Little\'s law)',
      '',
      'import math',
      'PER_GPU = 16                 # from a load test, within SLO',
      'need = math.ceil(in_flight / PER_GPU)   # 13',
      'plan = math.ceil(need * 1.2)            # 16 with headroom',
      'print(plan // 2 * PER_GPU, "streams if a zone fails")  # 128',
      '',
      'H = 730',
      'print(16 * 3.00 * H)                   # 35040 always on',
      'print(9 * 3.00 * H)                    # 19710 autoscaled',
      'print(6 * 1.80 * H + 3 * 3.00 * H)     # 14454 reserved floor'
    ].join('\n'),
    html:
      CP_K.map(function (x, i) {
        return I(cpK[i], 20 + i * 124, 14, '<i>' + x[0] + '</i><b>' + x[1] + '</b>', { w: 116, cls: 'taiinfra-kpi ' + (i === 5 ? 'green' : 'blue') + ' hidden' }) +
          (x[2] ? I(cpC[i], 20 + i * 124 + 58, 74, x[2], { w: 124, cls: 'taiinfra-cap taiinfra-cp-op hidden' }) : '');
      }).join('') +
      I('taiinfra-cp-info', 20, 106, '', { w: 760, cls: 'taiinfra-note purple hidden' }) +
      I('taiinfra-cp-z0', 20, 106, '<div class="hd">Tokyo · zone A</div>' + range(8).map(function () { return '<i class="taiinfra-cp-g"></i>'; }).join('') + '<small>8 GPUs · 128 streams</small>', { w: 270, cls: 'taiinfra-box blue hidden' }) +
      I('taiinfra-cp-z1', 305, 106, '<div class="hd">Tokyo · zone B</div>' + range(8).map(function () { return '<i class="taiinfra-cp-g"></i>'; }).join('') + '<small id="taiinfra-cp-z1s"></small>', { w: 270, cls: 'taiinfra-box blue hidden' }) +
      I('taiinfra-cp-zk', 595, 112, '<i>Streams available / needed at peak</i><b id="taiinfra-cp-zkv"></b>', { w: 185, cls: 'taiinfra-kpi green hidden' }) +
      I('taiinfra-cp-m0', 20, 214, '<i>Always on · 16 GPUs</i><b>$35,040 / month</b>', { w: 245, cls: 'taiinfra-kpi sm gray hidden' }) +
      I('taiinfra-cp-m1', 277, 214, '<i>Autoscaled · average 9</i><b>$19,710 / month</b>', { w: 245, cls: 'taiinfra-kpi sm blue hidden' }) +
      I('taiinfra-cp-m2', 534, 214, '<i>6 reserved + 3 on demand</i><b>$14,454 / month</b>', { w: 246, cls: 'taiinfra-kpi sm green hidden' }) +
      I('taiinfra-cp-n', 20, 296, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-cp-moral', 392, 'Users → requests/s → in flight → GPUs: a plan anyone can check'),
    steps: [
      { line: [0, 1, 3], say: 'The business forecast: <b>200,000</b> daily users, 3 chats each, so 600,000 chats a day. Now turn that into GPUs.', run: function (a) { cpDraw(a, 0); }, wait: 3400 },
      { line: [2, 4], say: 'Size for the <b>busiest hour</b>, not the average: 15% of the day’s chats in one hour is 25 chats per second.', run: function (a) { cpDraw(a, 1); }, wait: 3400 },
      { line: [6, 7], say: '<b>Little’s law</b>: in flight = arrival rate × duration. 25 per second × 8 s means about 200 answers being written at once.', run: function (a) { cpDraw(a, 2); }, wait: 3800 },
      { line: [10, 11], say: 'A load test shows one GPU keeps <b>16 streams</b> within the latency SLO. 200 ÷ 16 → 13 GPUs.', run: function (a) { cpDraw(a, 3); }, wait: 3600 },
      { line: [12], say: 'Add <b>20% headroom</b> so the p95 stays low on busy days and during deploys: 16 GPUs.', run: function (a) { cpDraw(a, 4); }, wait: 3400 },
      { line: [13], say: 'Spread them over two zones. If a zone fails, 128 of 200 streams remain: <b>degraded but running</b>, a trade-off the business must agree to.', run: function (a) { cpDraw(a, 5); }, wait: 4000 },
      { line: [15, 16, 17], say: 'Money: always-on costs <b>$35,040</b> a month; autoscaling down at night brings it to $19,710.', run: function (a) { cpDraw(a, 6); }, wait: 3600 },
      { line: [18], say: 'Reserve the always-on floor at a discount and pay on demand for the rest: <b>$14,454</b> a month.', run: function (a) { cpDraw(a, 7); }, wait: 3400 },
      { line: [3, 7, 12], say: 'Write the chain down so finance, product and engineering can all <b>check and update</b> it after launch.', run: function (a) { cpDraw(a, 8); }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'latency-incident': {
      facts: [['Mitigation', 'The fastest safe action that stops user harm, such as a rollback or turning off a feature flag.'],
        ['Root cause', 'Why it happened; fixed after users are safe.'],
        ['Blameless postmortem', 'A written review of what happened and what to change, focused on systems, not on blaming people.'],
        ['Saturation signal', 'A metric for the resource that runs out first; for LLM serving often KV cache use and queue length.']],
      pitfalls: ['Watching only GPU compute use, which can look healthy while the KV cache is full.',
        'Debugging the root cause for an hour while users wait, instead of rolling back first.',
        'Releasing prompt changes without a load test, as if prompts were not part of capacity.'],
      uses: ['Writing alerts on KV cache use and queue length, not only on errors.',
        'Adding a context-length limit in the API gateway so one feature cannot starve the rest.'],
      interview: [{ q: 'Latency is high but GPU compute is only half used. What do you check?', a: 'Memory-side limits: KV cache use, queue length and preemptions in the serving engine, then recent changes to prompt or answer length. Long contexts can fill memory long before compute is busy.' }]
    },
    'build-vs-buy': {
      facts: [['Variable cost', 'Grows with use, such as API charges per token.'],
        ['Fixed cost', 'Paid each month whatever the use, such as reserved GPUs and on-call staff.'],
        ['Break-even volume', 'Fixed monthly cost ÷ cost per request through the API.'],
        ['Total cost of ownership', 'All costs of running it yourself: hardware, people, monitoring, upgrades.']],
      pitfalls: ['Comparing only GPU rent with the API bill, leaving out engineering and on-call time.',
        'Comparing a premium API model with a smaller open model without testing whether quality is comparable.',
        'Treating the decision as permanent; prices and volumes change every few months.'],
      uses: ['A one-page recommendation for leadership with a clear switch point.',
        'Answering client questions about where data is processed and stored.'],
      interview: [{ q: 'When does self-hosting an LLM make sense?', a: 'When volume is steadily above break-even including people costs, when an open model meets the quality bar on our tests, or when data, latency or customisation needs rule out an API. Below that, an API is usually cheaper and faster to ship.' }]
    },
    'capacity-plan': {
      facts: [['Peak-hour share', 'The part of daily traffic in the busiest hour; plan for it, not the average.'],
        ['Little’s law', 'Average requests in a system = arrival rate × average time in the system.'],
        ['Headroom', 'Spare capacity kept on purpose for forecast error, deploys and slow requests.'],
        ['Zone', 'A separate data-centre location inside a cloud region; spreading over zones survives one failing.']],
      pitfalls: ['Sizing from the daily average, which can be several times below the peak.',
        'Reusing English token counts for Japanese text without measuring with the model’s tokenizer.',
        'Planning N GPUs with no headroom, so the first busy day breaks the latency SLO.'],
      uses: ['Turning a product forecast into a GPU budget before a launch.',
        'Explaining a zone-failure trade-off so the business can accept or pay for it.'],
      interview: [{ q: 'How would you size GPUs for a new chat feature?', a: 'Start from users and chats per day, find the peak-hour rate, use Little’s law with the measured generation time to get requests in flight, divide by streams per GPU from a load test, then add headroom and zone redundancy.' }]
    }
  });
})();
