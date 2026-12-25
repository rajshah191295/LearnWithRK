/* Building with AI APIs track — Advanced lessons (level 'adv'): retries & rate limits, prompt caching,
 * batching offline work, cost / latency / model choice.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * `client` in the code is a generic, provider-neutral stand-in, not a real SDK.
 * All prices, limits and discounts are fictional EXAMPLE terms; real providers differ.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * Every class and id starts with taiapis-a- (CSS: advanced.css).
 * People, companies and figures are fictional examples (PaperKite is a made-up Tokyo SaaS). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var usd = function (v, d) {
    var p = Math.abs(v).toFixed(d || 0).split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (v < 0 ? '−' : '') + '$' + p.join('.');
  };
  var cents = function (v) { return Math.round(v * 100) / 100; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'taiapis-a-note gray hidden' }); };
  var note = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };
  /* paint(a, list): show exactly the listed ids of this lesson, hide the rest */
  var painter = function (all) {
    return function (a, shown) {
      var on = [].concat(shown || []).join(' ').split(/\s+/).filter(Boolean);
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
    };
  };

  var S = [];

  /* ======================= 1. Retries and rate limits ======================= */
  /* attempt: [start second, HTTP status, wait after it (s), why]; jitter is fixed here so the picture is stable */
  var RL_ATT = [[0, 429, 2.0], [2.0, 503, 2.3], [4.3, 503, 4.7], [9.0, 200, 0]];
  var RL_RA = 2.0;                       /* retry-after header on the 429 */
  var RL_JIT = [0, 0.3, 0.7];            /* random() drawn on attempts 1..3 (attempt 1 used retry-after) */
  var RL_RPM = 50, RL_TPM = 40000, RL_PER = 2000, RL_Q = 30;
  var RL_NOW = Math.min(RL_RPM, Math.floor(RL_TPM / RL_PER)), RL_LATER = RL_Q - RL_NOW;
  (function () {
    var ok = RL_ATT[0][2] === RL_RA;
    for (var n = 2; n <= 3; n++) ok = ok && Math.abs(RL_ATT[n - 1][2] - (Math.pow(2, n - 1) + RL_JIT[n - 1])) < 1e-9;
    for (var k = 1; k < RL_ATT.length; k++) ok = ok && Math.abs(RL_ATT[k][0] - (RL_ATT[k - 1][0] + RL_ATT[k - 1][2])) < 1e-9;
    if (!ok || RL_ATT[3][0] !== 9.0 || RL_NOW !== 20 || RL_LATER !== 10) throw new Error('retries-limits: data drifted');
  })();
  var RL_X0 = 60, RL_PX = 70;                        /* timeline: x = 60 + seconds × 70 */
  var rlX = function (t) { return Math.round(RL_X0 + t * RL_PX); };
  var RL_TN = { 429: 'amber', 503: 'red', 200: 'green' };
  var rlMk = ids('taiapis-a-rl-m', 4), rlW = ids('taiapis-a-rl-w', 3), rlWl = ids('taiapis-a-rl-wl', 3), rlR = ids('taiapis-a-rl-r', 4);
  var RL_WHY = ['<b>2.0 s</b><br>retry-after', '<b>2.3 s</b><br>2 + 0.3 jitter', '<b>4.7 s</b><br>4 + 0.7 jitter'];
  var RL_RULE = [
    ['400 · 401 · 404', 'Bad request: fix it, never retry', 'red'],
    ['429', 'Too many: wait for retry-after', 'amber'],
    ['500 · 502 · 503', 'Server busy: back off 2ⁿ⁻¹ s + jitter', 'amber'],
    ['200', 'Done: return the answer', 'green']
  ];
  var RL_ALL = ['taiapis-a-rl-cl', 'taiapis-a-rl-api', 'taiapis-a-rl-lab', 'taiapis-a-rl-tot', 'taiapis-a-rl-lim', 'taiapis-a-rl-n', 'taiapis-a-rl-moral']
    .concat(rlMk, rlW, rlWl, rlR);
  var rlPaint = painter(RL_ALL);
  /* timeline with `m` markers and `w` wait bars; `extra` = more ids to show */
  var rlState = function (a, m, w, extra, apiTxt) {
    var on = ['taiapis-a-rl-cl', 'taiapis-a-rl-api', 'taiapis-a-rl-lab'].concat(rlMk.slice(0, m), rlW.slice(0, w), rlWl.slice(0, w));
    if (m === 4) on.push('taiapis-a-rl-tot');
    rlPaint(a, on.concat(extra || []));
    a.draw('taiapis-a-rl-wire taiapis-a-rl-axis');
    rlW.forEach(function (id, k) { a.css(id, 'width', (k < w ? Math.round(RL_ATT[k][2] * RL_PX) : 0) + 'px'); });
    a.text('taiapis-a-rl-apis', apiTxt);
    a.rm(rlR, 'glow dim');
  };
  var rlHi = function (a, k) { rlR.forEach(function (id, i) { a.add(id, i === k ? 'glow' : 'dim'); }); };
  var rlLimits = function (a, queue) {
    a.css('taiapis-a-rl-b0', 'width', Math.round(100 * RL_NOW / RL_RPM) + '%');
    a.css('taiapis-a-rl-b1', 'width', Math.round(100 * RL_NOW * RL_PER / RL_TPM) + '%');
    range(RL_Q).forEach(function (k) { tone(a, 'taiapis-a-rl-q' + k, queue ? (k < RL_NOW ? 'green' : 'amber') : 'gray'); });
  };

  S.push({
    level: 'adv', id: 'retries-limits', title: 'Retries and Rate Limits', pillar: 'Reliability', file: 'retry.py',
    tag: 'Read the status code first: <b>fix 4xx</b>, <b>wait on 429</b>, <b>back off with jitter on 5xx</b>, and pace yourself under the requests- and tokens-per-minute limits.',
    code: [
      '# client: a generic stand-in, not a real SDK',
      'import random, time',
      'RETRY = {429, 500, 502, 503}       # other 4xx: fix the request',
      'def call(req, max_tries=5):',
      '    for n in range(1, max_tries + 1):',
      '        resp = client.chat(**req)   # resp.status = HTTP code',
      '        if resp.status == 200:',
      '            return resp',
      '        if resp.status not in RETRY:',
      '            raise ValueError(resp.status)',
      '        if "retry-after" in resp.headers:',
      '            wait = float(resp.headers["retry-after"])',
      '        else:',
      '            wait = 2 ** (n - 1) + random.random()',
      '        time.sleep(min(wait, 30))',
      '    raise TimeoutError("gave up after retries")',
      '',
      'RPM, TPM = 50, 40_000                # example limits',
      'per_req = 2_000                      # tokens per request',
      'per_min = min(RPM, TPM // per_req)   # 20',
      'queue = [f"q{i}" for i in range(30)]',
      'now, later = queue[:per_min], queue[per_min:]',
      'print(len(now), len(later))         # 20 10'
    ].join('\n'),
    html: svg(wire('taiapis-a-rl-wire', 'M 196 46 L 580 46', { cls: 'dashed', marker: 'none' }) +
        wire('taiapis-a-rl-axis', 'M 40 160 L 770 160', { cls: 'taiapis-a-axis' })) +
      I('taiapis-a-rl-cl', 20, 16, '<div class="hd">PaperKite app</div><span class="taiapis-a-mono">call(req)</span>', { w: 176, cls: 'card blue hidden' }) +
      I('taiapis-a-rl-api', 580, 16, '<div class="hd">Model API</div><span class="taiapis-a-mono" id="taiapis-a-rl-apis">–</span>', { w: 200, cls: 'card purple hidden' }) +
      I('taiapis-a-rl-lab', 20, 86, 'Attempts over time · seconds', { cls: 'label hidden' }) +
      RL_ATT.map(function (t, k) {
        return I('taiapis-a-rl-m' + k, rlX(t[0]) - 38, 112, '#' + (k + 1) + ' · <b>' + t[1] + '</b>', { w: 76, cls: 'taiapis-a-mk ' + RL_TN[t[1]] + ' hidden' });
      }).join('') +
      RL_ATT.slice(0, 3).map(function (t, k) {
        return I('taiapis-a-rl-w' + k, rlX(t[0]), 155, '', { h: 10, cls: 'taiapis-a-wait ' + (k ? 'amber' : 'blue') + ' hidden', style: 'width:0' }) +
          I('taiapis-a-rl-wl' + k, rlX(t[0]), 172, RL_WHY[k], { w: Math.round(t[2] * RL_PX), cls: 'taiapis-a-wl hidden' });
      }).join('') +
      I('taiapis-a-rl-tot', rlX(9) - 65, 172, '<b>9.0 s</b><br>4 tries, 1 answer', { w: 130, cls: 'taiapis-a-wl taiapis-a-ok hidden' }) +
      RL_RULE.map(function (r, k) {
        return I('taiapis-a-rl-r' + k, 20, 222 + k * 30, '<b class="taiapis-a-code">' + r[0] + '</b><span>' + r[1] + '</span>', { w: 372, h: 26, cls: 'taiapis-a-rule ' + r[2] + ' hidden' });
      }).join('') +
      I('taiapis-a-rl-lim', 408, 216, '<div class="hd">Rate limits · example</div>' +
        '<div class="taiapis-a-lim"><i>Requests / min</i><span class="taiapis-a-track"><i id="taiapis-a-rl-b0"></i></span><b>' + RL_NOW + ' / ' + RL_RPM + '</b></div>' +
        '<div class="taiapis-a-lim"><i>Tokens / min</i><span class="taiapis-a-track"><i id="taiapis-a-rl-b1"></i></span><b>' + comma(RL_NOW * RL_PER) + ' / ' + comma(RL_TPM) + '</b></div>' +
        '<div class="taiapis-a-dots">' + range(RL_Q).map(function (k) { return '<i id="taiapis-a-rl-q' + k + '" class="gray"></i>'; }).join('') + '</div>',
        { w: 372, cls: 'card gray hidden' }) +
      noteBox('taiapis-a-rl-n', 20, 346, 760) +
      moral('taiapis-a-rl-moral', 'Classify, honour retry-after, back off with jitter, and pace below the limits'),
    steps: [
      { line: [3, 4, 5], say: 'PaperKite’s assistant calls the model API and gets <b>429 Too Many Requests</b>. A failed call is normal at scale; what matters is what the code does next.', run: function (a) {
        rlState(a, 1, 0, [], '429 Too Many Requests');
        a.send('taiapis-a-rl-cl', 'taiapis-a-rl-api', 'chat()');
        a.later(800, function () { a.send('taiapis-a-rl-api', 'taiapis-a-rl-cl', '429', 'bad'); });
      }, wait: 3400 },
      { line: [2, 6, 7, 8, 9], say: 'First <b>read the status code</b>. A 400 means the request itself is wrong, so retrying only repeats the error. Only 429 and 5xx are worth another try.', run: function (a) {
        rlState(a, 1, 0, rlR, '429 Too Many Requests');
        note(a, 'taiapis-a-rl-n', 'red', 'Retrying a <b>400</b> (bad JSON, too many tokens, wrong model name) burns quota and still fails. Log it and fix the request.');
        a.show('taiapis-a-rl-n');
      }, wait: 3600 },
      { line: [10, 11, 14], say: 'A 429 often carries a <b>retry-after</b> header: the server says when to come back. Here it says 2 seconds, so wait exactly that.', run: function (a) {
        rlState(a, 1, 1, rlR.concat('taiapis-a-rl-n'), '429 · retry-after: 2');
        rlHi(a, 1);
        note(a, 'taiapis-a-rl-n', 'amber', 'The server knows its own load. <b>Honour retry-after</b> before any formula of your own.');
      }, wait: 3400 },
      { line: [4, 5, 12, 13], say: 'Try 2 gets <b>503</b> and no header. Back off exponentially: 2<sup>1</sup> = 2 s, plus a random <b>jitter</b> of 0.3 s.', run: function (a) {
        rlState(a, 2, 2, rlR.concat('taiapis-a-rl-n'), '503 Service Unavailable');
        rlHi(a, 2);
        note(a, 'taiapis-a-rl-n', 'amber', 'Wait = 2<sup>n−1</sup> + random(): try 2 waits <b>2 + 0.3 = 2.3 s</b>.');
        a.send('taiapis-a-rl-cl', 'taiapis-a-rl-api', 'try 2');
      }, wait: 3400 },
      { line: [12, 13, 14], say: 'Try 3 is another 503, so the wait doubles: 2<sup>2</sup> = 4 s plus 0.7 s jitter. Each wait gives the server more room to recover.', run: function (a) {
        rlState(a, 3, 3, rlR.concat('taiapis-a-rl-n'), '503 Service Unavailable');
        rlHi(a, 2);
        note(a, 'taiapis-a-rl-n', 'amber', 'Try 3 waits <b>4 + 0.7 = 4.7 s</b>. Cap every wait (here 30 s) and the number of tries (here 5).');
        a.send('taiapis-a-rl-cl', 'taiapis-a-rl-api', 'try 3');
      }, wait: 3400 },
      { line: [6, 7, 15], say: 'Try 4 succeeds at <b>9.0 s</b>. If all five tries had failed, the code gives up with a clear error instead of looping forever.', run: function (a) {
        rlState(a, 4, 3, rlR.concat('taiapis-a-rl-n'), '200 OK');
        rlHi(a, 3);
        note(a, 'taiapis-a-rl-n', 'green', '0 s → 2.0 → 4.3 → <b>9.0 s</b>: four tries, one answer. Show the user a “still working” state, not an error.');
        a.send('taiapis-a-rl-api', 'taiapis-a-rl-cl', '200', 'ok');
      }, wait: 3400 },
      { line: [13], say: 'Why the <b>jitter</b>? If a thousand clients all fail at once and all wait exactly 2 s, they all hit the server again together. Randomness spreads them out.', run: function (a) {
        rlState(a, 4, 3, rlR.concat('taiapis-a-rl-n'), '200 OK');
        note(a, 'taiapis-a-rl-n', 'blue', 'No jitter → a <b>thundering herd</b> every 2, 4, 8 s. With jitter the retries arrive spread out, and most succeed.');
      }, wait: 3600 },
      { line: [17, 18, 19], say: 'Prevent 429s in the first place. Limits count <b>requests</b> and <b>tokens</b> per minute. At 2,000 tokens each, 40,000 tokens allow only 20 requests, not 50.', run: function (a) {
        rlState(a, 4, 3, ['taiapis-a-rl-lim', 'taiapis-a-rl-n'], '200 OK');
        a.hide(rlR);
        rlLimits(a, false);
        note(a, 'taiapis-a-rl-n', 'amber', 'The <b>tighter</b> limit wins: min(50, 40,000 ÷ 2,000) = <b>20 requests a minute</b>. Here tokens, not requests, are the limit.');
      }, wait: 3800 },
      { line: [20, 21, 22], say: 'So a <b>client-side limiter</b> sends 20 now and queues 10 for the next minute. Give each job a fixed id, so a retried job never sends the customer two replies.', run: function (a) {
        rlState(a, 4, 3, ['taiapis-a-rl-lim', 'taiapis-a-rl-n'], '200 OK');
        a.hide(rlR);
        rlLimits(a, true);
        note(a, 'taiapis-a-rl-n', 'green', '30 queued → <b>20 now</b>, <b>10 next minute</b>, zero 429s. Make side effects <b>idempotent</b>: the same job id twice still sends one reply.');
      }, wait: 3800 },
      { line: [2, 13, 19], say: 'Classify, wait as told, back off with jitter, cap the tries, and pace below the limits.', run: function (a) {
        rlState(a, 4, 3, ['taiapis-a-rl-lim', 'taiapis-a-rl-moral'], '200 OK');
        a.hide(rlR);
        rlLimits(a, true);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Prompt caching ======================= */
  /* prefix parts and the variable question, in tokens */
  var PC_SEG = [['System', 1200, 96], ['Tools', 800, 80], ['FAQ', 6000, 180]];
  var PC_Q = 200, PC_OUT = 300, PC_IN = 3.00, PC_OUTP = 15.00, PC_WR = 1.25, PC_RD = 0.10, PC_N = 10000, PC_WRITES = 288, PC_TTL = 5;
  var PC_PREFIX = PC_SEG.reduce(function (s, x) { return s + x[1]; }, 0);
  var PC_PLAIN = ((PC_PREFIX + PC_Q) * PC_IN + PC_OUT * PC_OUTP) / 1e6;
  var PC_HIT = (PC_PREFIX * PC_IN * PC_RD + PC_Q * PC_IN + PC_OUT * PC_OUTP) / 1e6;
  var PC_WRITE = (PC_PREFIX * PC_IN * PC_WR + PC_Q * PC_IN + PC_OUT * PC_OUTP) / 1e6;
  var PC_DAY0 = cents(PC_N * PC_PLAIN), PC_DAY1 = cents((PC_N - PC_WRITES) * PC_HIT + PC_WRITES * PC_WRITE);
  /* stacked parts of one request: [label, $, tone] */
  var PC_BARS = [
    [['Input', (PC_PREFIX + PC_Q) * PC_IN / 1e6, 'amber'], ['Output', PC_OUT * PC_OUTP / 1e6, 'purple']],
    [['Cached', PC_PREFIX * PC_IN * PC_RD / 1e6, 'green'], ['Fresh', PC_Q * PC_IN / 1e6, 'blue'], ['Output', PC_OUT * PC_OUTP / 1e6, 'purple']]
  ];
  if (PC_PREFIX !== 8000 || PC_PLAIN.toFixed(4) !== '0.0291' || PC_HIT.toFixed(4) !== '0.0075' || PC_WRITE.toFixed(4) !== '0.0351' ||
    PC_DAY0 !== 291 || PC_DAY1 !== 82.95 || Math.round(100 * (1 - PC_DAY1 / PC_DAY0)) !== 71 || (24 * 60) / PC_TTL !== PC_WRITES) throw new Error('prompt-caching: data drifted');
  var PC_ROWS = [['Q1', 36], ['Q2', 80], ['Q3', 124]];
  var pcSegs = function (r) { return ids('taiapis-a-pc-' + r + 's', 4); };
  var pcRow = function (r, y, lead, q) {
    return I('taiapis-a-pc-' + r, 20, y, '<span class="taiapis-a-rl">' + lead + '</span>' +
      PC_SEG.map(function (s, k) {
        return '<span class="taiapis-a-seg gray" id="taiapis-a-pc-' + r + 's' + k + '" style="width:' + s[2] + 'px"><b>' + s[0] + '</b> ' + comma(s[1]) + '</span>';
      }).join('') +
      '<span class="taiapis-a-seg blue" id="taiapis-a-pc-' + r + 's3" style="width:84px"><b>' + q + '</b> ' + PC_Q + '</span>' +
      '<b class="taiapis-a-tag gray" id="taiapis-a-pc-' + r + 't"></b>', { w: 576, h: 36, cls: 'taiapis-a-reqrow hidden' });
  };
  var PC_ALL = ['taiapis-a-pc-r0', 'taiapis-a-pc-r1', 'taiapis-a-pc-r2', 'taiapis-a-pc-bad', 'taiapis-a-pc-lab', 'taiapis-a-pc-cache',
    'taiapis-a-pc-c0', 'taiapis-a-pc-c1', 'taiapis-a-pc-day', 'taiapis-a-pc-n', 'taiapis-a-pc-moral'];
  var pcPaint = painter(PC_ALL);
  /* row r: prefix tone + tag text (t = 'write' | 'hit' | 'miss' | '') */
  var pcMark = function (a, r, t) {
    var tn = { write: 'amber', hit: 'green', miss: 'red' }[t] || 'gray';
    tone(a, pcSegs(r).slice(0, 3), tn);
    tone(a, 'taiapis-a-pc-' + r + 't', tn);
    a.text('taiapis-a-pc-' + r + 't', t === 'write' ? 'write' : t === 'hit' ? 'hit' : t === 'miss' ? 'miss' : '');
  };
  var pcBars = function (a) {
    PC_BARS.forEach(function (row, r) {
      row.forEach(function (p, k) { a.css('taiapis-a-pc-c' + r + 'p' + k, 'width', (100 * p[1] / PC_PLAIN).toFixed(2) + '%'); });
    });
  };
  var pcState = function (a, rows, extra, cacheTxt) {
    pcPaint(a, ['taiapis-a-pc-lab'].concat(rows.map(function (r) { return 'taiapis-a-pc-' + r; }), extra || []));
    a.text('taiapis-a-pc-cs', cacheTxt || 'empty');
    ['r0', 'r1', 'r2', 'bad'].forEach(function (r) { pcMark(a, r, ''); });
  };

  S.push({
    level: 'adv', id: 'prompt-caching', title: 'Prompt Caching', pillar: 'Cost', file: 'cache.py',
    tag: 'Put the <b>stable prefix</b> first and the changing part last. Repeated prefixes are read from a cache at a fraction of the input price.',
    code: [
      '# client: a generic stand-in, not a real SDK',
      'SYSTEM = open("support_rules.md").read()  # 1,200 tokens',
      'TOOLS = load_tools()                       #   800 tokens',
      'FAQ = open("faq_ja_en.md").read()          # 6,000 tokens',
      'def ask(question):                         #   200 tokens',
      '    return client.chat(',
      '        model="medium",',
      '        system=[SYSTEM, FAQ],     # stable prefix first',
      '        tools=TOOLS,',
      '        messages=[{"role": "user", "content": question}],',
      '        cache_prefix=True)        # example flag',
      '# ✗ breaks the cache: changes on every call',
      '# system = f"Now: {datetime.now()}\\n" + SYSTEM',
      '',
      'P_IN, P_OUT = 3.00, 15.00       # $ per 1M tokens (example)',
      'WRITE, READ = 1.25, 0.10        # × input price (example)',
      'PREFIX, FRESH, OUT = 8_000, 200, 300',
      'plain = ((PREFIX + FRESH) * P_IN + OUT * P_OUT) / 1e6',
      'hit = (PREFIX * P_IN * READ + FRESH * P_IN + OUT * P_OUT) / 1e6',
      'write = (PREFIX * P_IN * WRITE + FRESH * P_IN + OUT * P_OUT) / 1e6',
      'N, WRITES = 10_000, 288         # a day; 1 write per 5 min',
      'print(round(N * plain, 2))                          # 291.0',
      'print(round((N - WRITES) * hit + WRITES * write, 2))  # 82.95'
    ].join('\n'),
    html:
      I('taiapis-a-pc-lab', 20, 10, 'Three support questions within 5 minutes · tokens', { cls: 'label hidden' }) +
      PC_ROWS.map(function (r, k) { return pcRow('r' + k, r[1], r[0], r[0]); }).join('') +
      I('taiapis-a-pc-bad', 20, 168, '<span class="taiapis-a-rl">✗</span><span class="taiapis-a-seg red" style="width:72px"><b>Now</b> 09:01</span>' +
        PC_SEG.map(function (s, k) {
          return '<span class="taiapis-a-seg gray" id="taiapis-a-pc-bads' + k + '" style="width:' + (k === 2 ? 108 : s[2]) + 'px"><b>' + s[0] + '</b> ' + comma(s[1]) + '</span>';
        }).join('') +
        '<span class="taiapis-a-seg blue" id="taiapis-a-pc-bads3" style="width:84px"><b>Q4</b> ' + PC_Q + '</span>' +
        '<b class="taiapis-a-tag gray" id="taiapis-a-pc-badt"></b>', { w: 576, h: 36, cls: 'taiapis-a-reqrow hidden' }) +
      I('taiapis-a-pc-cache', 612, 36, '<div class="hd">Prefix cache</div>' +
        '<div class="field"><i>prefix</i><b>' + comma(PC_PREFIX) + '</b></div>' +
        '<div class="field"><i>TTL</i><b>' + PC_TTL + ' min</b></div>' +
        '<div class="field"><i>state</i><b id="taiapis-a-pc-cs">empty</b></div>', { w: 168, cls: 'card green hidden' }) +
      PC_BARS.map(function (row, r) {
        return I('taiapis-a-pc-c' + r, 20, 216 + r * 36, '<i class="taiapis-a-bl">' + (r ? 'Cache hit' : 'No cache') + '</i><span class="taiapis-a-stack">' +
          row.map(function (p, k) { return '<i id="taiapis-a-pc-c' + r + 'p' + k + '" class="' + p[2] + '"></i>'; }).join('') +
          '</span><b class="taiapis-a-bv">' + usd(r ? PC_HIT : PC_PLAIN, 4) + '</b>', { w: 760, h: 30, cls: 'taiapis-a-barrow hidden' });
      }).join('') +
      I('taiapis-a-pc-day', 20, 290, '<span class="taiapis-a-kv"><i>Per day · ' + comma(PC_N) + ' requests</i></span>' +
        '<span class="taiapis-a-kv"><i>No cache</i><b>' + usd(PC_DAY0, 2) + '</b></span>' +
        '<span class="taiapis-a-kv"><i>With cache</i><b class="taiapis-a-hl">' + usd(PC_DAY1, 2) + '</b></span>', { w: 760, h: 32, cls: 'taiapis-a-sum green hidden' }) +
      noteBox('taiapis-a-pc-n', 20, 330, 760) +
      moral('taiapis-a-pc-moral', 'Stable first, variable last: the cache pays for repeats, not for changes'),
    steps: [
      { line: [1, 2, 3, 4], say: 'Every support request sends the same <b>8,000-token prefix</b> (rules, tool definitions, FAQ) and only a <b>200-token question</b> that changes.', run: function (a) {
        pcState(a, ['r0'], ['taiapis-a-pc-n']);
        note(a, 'taiapis-a-pc-n', 'gray', '97.6% of every request’s input is the same text. Without a cache, you pay full price for it every time.');
      }, wait: 3400 },
      { line: [5, 6, 7, 8, 9, 10], say: 'With caching on, the first call <b>writes</b> the prefix to the cache. In these example terms a write costs 1.25× the input price, a little extra.', run: function (a) {
        pcState(a, ['r0'], ['taiapis-a-pc-cache', 'taiapis-a-pc-n'], 'stored');
        pcMark(a, 'r0', 'write');
        a.send('taiapis-a-pc-r0s2', 'taiapis-a-pc-cache', 'write');
        note(a, 'taiapis-a-pc-n', 'amber', '<b>Example terms</b>: write 1.25× input price, read 0.10×, kept for 5 minutes. Providers differ: check yours.');
      }, wait: 3400 },
      { line: [7, 9], say: 'The second question arrives a minute later. The prefix is <b>identical</b>, so it is read from the cache; only the new question is fresh input.', run: function (a) {
        pcState(a, ['r0', 'r1'], ['taiapis-a-pc-cache', 'taiapis-a-pc-n'], 'stored');
        pcMark(a, 'r0', 'write'); pcMark(a, 'r1', 'hit');
        a.send('taiapis-a-pc-cache', 'taiapis-a-pc-r1s2', 'hit', 'ok');
        note(a, 'taiapis-a-pc-n', 'green', 'Cache <b>hit</b>: 8,000 tokens billed at 0.10× the input price, 200 at full price.');
      }, wait: 3200 },
      { line: [7, 9], say: 'A third, different question also hits. Each hit within the <b>TTL</b> keeps the entry alive; after 5 quiet minutes it expires and the next call writes again.', run: function (a) {
        pcState(a, ['r0', 'r1', 'r2'], ['taiapis-a-pc-cache', 'taiapis-a-pc-n'], 'stored');
        pcMark(a, 'r0', 'write'); pcMark(a, 'r1', 'hit'); pcMark(a, 'r2', 'hit');
        a.send('taiapis-a-pc-cache', 'taiapis-a-pc-r2s2', 'hit', 'ok');
        note(a, 'taiapis-a-pc-n', 'green', 'Busy traffic keeps the cache warm. At steady traffic: about <b>one write per 5 minutes</b>, every other call a hit.');
      }, wait: 3400 },
      { line: [11, 12], say: 'Now someone puts the <b>current time</b> at the top of the system prompt. The very first tokens change on every call, so nothing after them can match.', run: function (a) {
        pcState(a, ['r0', 'r1', 'r2', 'bad'], ['taiapis-a-pc-cache', 'taiapis-a-pc-n'], 'stored');
        pcMark(a, 'r0', 'write'); pcMark(a, 'r1', 'hit'); pcMark(a, 'r2', 'hit');
        tone(a, ids('taiapis-a-pc-bads', 3), 'red'); tone(a, 'taiapis-a-pc-badt', 'red'); a.text('taiapis-a-pc-badt', 'miss');
        note(a, 'taiapis-a-pc-n', 'red', 'A cache matches from the <b>first token</b> forward. One changing token at the top = a <b>miss</b> on all 8,000. Put dates, names and questions at the end.');
      }, wait: 3800 },
      { line: [14, 15, 16, 17, 18], say: 'Per request: <b>$0.0291</b> without a cache, <b>$0.0075</b> on a hit. The output part does not change; only the repeated input gets cheaper.', run: function (a) {
        pcState(a, ['r0', 'r1', 'r2'], ['taiapis-a-pc-cache', 'taiapis-a-pc-c0', 'taiapis-a-pc-c1', 'taiapis-a-pc-n'], 'stored');
        pcMark(a, 'r0', 'write'); pcMark(a, 'r1', 'hit'); pcMark(a, 'r2', 'hit');
        a.later(250, function () { pcBars(a); });
        note(a, 'taiapis-a-pc-n', 'blue', 'Hit: 8,000 × $3 × 0.10 + 200 × $3 + 300 × $15 per million = <b>$0.0075</b>, about a quarter of $0.0291.');
      }, wait: 3600 },
      { line: [19, 20, 21, 22], say: 'Over a day of 10,000 requests with 288 cache writes, the bill falls from <b>$291.00</b> to <b>$82.95</b>, about 71% less.', run: function (a) {
        pcState(a, ['r0', 'r1', 'r2'], ['taiapis-a-pc-cache', 'taiapis-a-pc-c0', 'taiapis-a-pc-c1', 'taiapis-a-pc-day', 'taiapis-a-pc-n'], 'stored');
        pcMark(a, 'r0', 'write'); pcMark(a, 'r1', 'hit'); pcMark(a, 'r2', 'hit');
        pcBars(a);
        note(a, 'taiapis-a-pc-n', 'green', '9,712 hits × $0.0075 + 288 writes × $0.0351 = <b>$82.95</b> a day. Caching also cuts latency: cached tokens are not processed again.');
      }, wait: 3800 },
      { line: [7, 10], say: 'Watch the <b>cached-token count</b> in each response’s usage. A sudden drop to zero means someone changed the prefix.', run: function (a) {
        pcState(a, ['r0', 'r1', 'r2'], ['taiapis-a-pc-cache', 'taiapis-a-pc-c0', 'taiapis-a-pc-c1', 'taiapis-a-pc-day', 'taiapis-a-pc-n'], 'stored');
        pcMark(a, 'r0', 'write'); pcMark(a, 'r1', 'hit'); pcMark(a, 'r2', 'hit');
        pcBars(a);
        note(a, 'taiapis-a-pc-n', 'amber', 'Alert on <b>cache hit rate</b>, not only on cost. Very short prompts may be below the minimum cacheable length and never cache.');
      }, wait: 3600 },
      { line: [7, 12], say: 'Design prompts for the cache: stable parts in a fixed order first, the variable part last.', run: function (a) {
        pcState(a, ['r0', 'r1', 'r2'], ['taiapis-a-pc-cache', 'taiapis-a-pc-c0', 'taiapis-a-pc-c1', 'taiapis-a-pc-day', 'taiapis-a-pc-moral'], 'stored');
        pcMark(a, 'r0', 'write'); pcMark(a, 'r1', 'hit'); pcMark(a, 'r2', 'hit');
        pcBars(a);
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Batching offline work ======================= */
  var BJ_T = [['t-101', 'Refund request', 'billing'], ['t-102', 'Login fails', 'account'], ['t-103', 'Invoice copy', 'billing'],
    ['t-104', 'Plan upgrade', 'sales'], ['t-105', 'App crash', 'bug']];
  var BJ_ORDER = [2, 0, 4, 1, 3];          /* results come back in a different order */
  var BJ_FAIL = 2;                         /* t-105 (index 4) is shown as errored: place in BJ_ORDER */
  var BJ_N = 20000, BJ_OK = 19940, BJ_ERR = 45, BJ_EXP = 15, BJ_IN = 600, BJ_OUTT = 50, BJ_DISC = 0.5, BJ_DAYS = 30;
  var BJ_PER = (BJ_IN * 3.00 + BJ_OUTT * 15.00) / 1e6;
  var BJ_RT = cents(BJ_N * BJ_PER), BJ_B = cents(BJ_RT * BJ_DISC);
  if (BJ_OK + BJ_ERR + BJ_EXP !== BJ_N || BJ_PER.toFixed(5) !== '0.00255' || BJ_RT !== 51 || BJ_B !== 25.5 ||
    BJ_RT * BJ_DAYS !== 1530 || BJ_B * BJ_DAYS !== 765 || BJ_ORDER[BJ_FAIL] !== 4) throw new Error('batch-jobs: data drifted');
  var bjT = ids('taiapis-a-bj-t', 5), bjL = ids('taiapis-a-bj-l', 5);
  var BJ_ALL = ['taiapis-a-bj-lab', 'taiapis-a-bj-file', 'taiapis-a-bj-api', 'taiapis-a-bj-c0', 'taiapis-a-bj-c1', 'taiapis-a-bj-n', 'taiapis-a-bj-moral'].concat(bjT, bjL);
  var bjPaint = painter(BJ_ALL);
  /* mode: 'req' = request lines, 'res' = result lines; tagged: show categories on tickets; fail: show t-105 as failed */
  var bjState = function (a, extra, mode, st, tagged, fail) {
    bjPaint(a, ['taiapis-a-bj-lab'].concat(bjT, extra || [], mode ? bjL : []));
    a.text('taiapis-a-bj-fh', mode === 'res' ? 'results.jsonl' : 'batch.jsonl');
    bjL.forEach(function (id, k) {
      if (mode === 'res') {
        var t = BJ_T[BJ_ORDER[k]], bad = fail && k === BJ_FAIL;
        a.text(id, '{"custom_id": "' + t[0] + '", ' + (bad ? '"error": "server"}' : '"text": "' + t[2] + '"}'));
        tone(a, id, bad ? 'red' : 'green');
      } else {
        a.text(id, '{"custom_id": "' + BJ_T[k][0] + '", "body": {…}}');
        tone(a, id, 'gray');
      }
    });
    BJ_T.forEach(function (t, k) {
      var bad = fail && k === BJ_ORDER[BJ_FAIL];
      a.text('taiapis-a-bj-t' + k + 'c', tagged ? (bad ? 'retry' : t[2]) : '');
      tone(a, 'taiapis-a-bj-t' + k, tagged ? (bad ? 'red' : 'green') : 'gray');
    });
    a.text('taiapis-a-bj-st', st || '–');
    a.text('taiapis-a-bj-ok', fail ? comma(BJ_OK) : '–');
    a.text('taiapis-a-bj-er', fail ? String(BJ_ERR) : '–');
    a.text('taiapis-a-bj-ex', fail ? String(BJ_EXP) : '–');
    a.draw('taiapis-a-bj-w0 taiapis-a-bj-w1');
  };
  var bjBars = function (a) {
    a.css('taiapis-a-bj-c0b', 'width', '100%');
    a.css('taiapis-a-bj-c1b', 'width', Math.round(100 * BJ_B / BJ_RT) + '%');
  };

  S.push({
    level: 'adv', id: 'batch-jobs', title: 'Batching Offline Work', pillar: 'Cost', file: 'batch.py',
    tag: 'Work nobody waits for can go to a <b>batch API</b>: one file of requests, results within hours, at a lower example price. Match results by <b>custom_id</b> and resubmit the failures.',
    code: [
      '# client: a generic stand-in, not a real SDK',
      'import json',
      'tickets = load_tickets(day="2026-12-23")   # 20,000',
      'with open("batch.jsonl", "w") as f:',
      '    for t in tickets:',
      '        f.write(json.dumps({',
      '            "custom_id": t.id,             # e.g. "t-101"',
      '            "body": {"model": "medium", "max_tokens": 50,',
      '                     "messages": [{"role": "user",',
      '                                   "content": TAG_PROMPT + t.text}]}}) + "\\n")',
      'job = client.batches.create(file="batch.jsonl")',
      '# later: poll job.status until it is "ended"',
      'tags, retry = {}, []',
      'for line in client.batches.results(job.id):',
      '    r = json.loads(line)',
      '    if "text" in r:',
      '        tags[r["custom_id"]] = r["text"]',
      '    else:',
      '        retry.append(r["custom_id"])     # errored / expired',
      'print(len(tags), len(retry))            # 19940 60',
      '',
      'PER_REQ = (600 * 3.00 + 50 * 15.00) / 1e6   # $0.00255 (example)',
      'print(20_000 * PER_REQ)                     # 51.0 real-time',
      'print(20_000 * PER_REQ * 0.5)               # 25.5 batch (example)'
    ].join('\n'),
    html: svg(wire('taiapis-a-bj-w0', 'M 220 140 L 238 140', { cls: 'dashed' }) + wire('taiapis-a-bj-w1', 'M 552 100 L 590 100', { cls: 'dashed' })) +
      I('taiapis-a-bj-lab', 20, 12, 'Yesterday’s tickets · 20,000 to tag', { cls: 'label hidden' }) +
      BJ_T.map(function (t, k) {
        return I('taiapis-a-bj-t' + k, 14, 40 + k * 40, '<b class="taiapis-a-code">' + t[0] + '</b><span>' + t[1] + '</span><em id="taiapis-a-bj-t' + k + 'c"></em>',
          { w: 206, h: 32, cls: 'taiapis-a-tk gray hidden' });
      }).join('') +
      I('taiapis-a-bj-file', 238, 36, '<div class="hd" id="taiapis-a-bj-fh">batch.jsonl</div>', { w: 314, h: 206, cls: 'card blue hidden' }) +
      bjL.map(function (id, k) { return I(id, 250, 70 + k * 34, '–', { w: 290, h: 28, cls: 'taiapis-a-line gray hidden' }); }).join('') +
      I('taiapis-a-bj-api', 590, 36, '<div class="hd">Batch API</div>' +
        '<div class="field"><i>status</i><b id="taiapis-a-bj-st">–</b></div>' +
        '<div class="field"><i>requests</i><b>' + comma(BJ_N) + '</b></div>' +
        '<div class="field"><i>succeeded</i><b id="taiapis-a-bj-ok">–</b></div>' +
        '<div class="field"><i>errored</i><b id="taiapis-a-bj-er">–</b></div>' +
        '<div class="field"><i>expired</i><b id="taiapis-a-bj-ex">–</b></div>', { w: 190, cls: 'card purple hidden' }) +
      [[BJ_RT, 'Real-time', 'amber'], [BJ_B, 'Batch', 'green']].map(function (r, k) {
        return I('taiapis-a-bj-c' + k, 20, 258 + k * 36, '<i class="taiapis-a-bl">' + r[1] + '</i><span class="taiapis-a-stack"><i id="taiapis-a-bj-c' + k + 'b" class="' + r[2] + '"></i></span>' +
          '<b class="taiapis-a-bv">' + usd(r[0], 2) + ' / night</b><b class="taiapis-a-bv">' + usd(r[0] * BJ_DAYS) + ' / month</b>', { w: 760, h: 30, cls: 'taiapis-a-barrow hidden' });
      }).join('') +
      noteBox('taiapis-a-bj-n', 20, 334, 760) +
      moral('taiapis-a-bj-moral', 'If nobody is waiting, batch it, then match by id and retry the rest'),
    steps: [
      { line: [2], say: 'Every night PaperKite tags yesterday’s <b>20,000 support tickets</b> by topic for the dashboards. No customer is waiting for these answers.', run: function (a) {
        bjState(a, ['taiapis-a-bj-n']);
        note(a, 'taiapis-a-bj-n', 'gray', 'Real-time calls would need 20,000 requests under the per-minute limits, competing with live chat for the same quota.');
      }, wait: 3400 },
      { line: [3, 4, 5, 6, 7, 8, 9], say: 'Write each request as one line of a <b>JSONL</b> file, with a <b>custom_id</b> you choose: here the ticket id.', run: function (a) {
        bjState(a, ['taiapis-a-bj-file', 'taiapis-a-bj-n'], 'req');
        bjT.forEach(function (id, k) { a.later(k * 160, function () { a.send(id, 'taiapis-a-bj-l' + k, BJ_T[k][0]); }); });
        note(a, 'taiapis-a-bj-n', 'blue', 'Each line is a complete request: model, prompt, max_tokens. The custom_id is how you will find its answer later.');
      }, wait: 3400 },
      { line: [10, 11], say: 'Upload the file as one <b>batch job</b>. The provider runs it when it has spare capacity; in our example terms, results arrive <b>within 24 hours</b>.', run: function (a) {
        bjState(a, ['taiapis-a-bj-file', 'taiapis-a-bj-api', 'taiapis-a-bj-n'], 'req', 'in_progress');
        a.send('taiapis-a-bj-file', 'taiapis-a-bj-api', 'batch.jsonl');
        note(a, 'taiapis-a-bj-n', 'amber', 'Your code does not wait on 20,000 calls: it polls the job status now and then, or gets a callback when it ends.');
      }, wait: 3400 },
      { line: [21, 22, 23], say: 'The reward is price. Each request costs $0.00255 in real time; at an example <b>50% batch discount</b> the night costs <b>$25.50</b> instead of $51.00.', run: function (a) {
        bjState(a, ['taiapis-a-bj-file', 'taiapis-a-bj-api', 'taiapis-a-bj-c0', 'taiapis-a-bj-c1', 'taiapis-a-bj-n'], 'req', 'in_progress');
        a.later(250, function () { bjBars(a); });
        note(a, 'taiapis-a-bj-n', 'green', '600 in × $3 + 50 out × $15 per million = $0.00255 a ticket. Over 30 nights: <b>$1,530 → $765</b>.');
      }, wait: 3600 },
      { line: [13, 14], say: 'The job ends and you download a <b>results file</b>. Look at the order: it is <b>not</b> the order you sent.', run: function (a) {
        bjState(a, ['taiapis-a-bj-file', 'taiapis-a-bj-api', 'taiapis-a-bj-c0', 'taiapis-a-bj-c1', 'taiapis-a-bj-n'], 'res', 'ended');
        bjBars(a);
        a.send('taiapis-a-bj-api', 'taiapis-a-bj-file', 'results');
        note(a, 'taiapis-a-bj-n', 'amber', 'Sent t-101 … t-105; received t-103, t-101, t-105, t-102, t-104. Position means nothing in a batch.');
      }, wait: 3400 },
      { line: [15, 16], say: 'So match every result by its <b>custom_id</b>, never by line number. Each ticket gets its own tag.', run: function (a) {
        bjState(a, ['taiapis-a-bj-file', 'taiapis-a-bj-api', 'taiapis-a-bj-c0', 'taiapis-a-bj-c1', 'taiapis-a-bj-n'], 'res', 'ended', true);
        bjBars(a);
        BJ_ORDER.forEach(function (t, k) { a.later(k * 140, function () { a.send('taiapis-a-bj-l' + k, 'taiapis-a-bj-t' + t, BJ_T[t][0], 'ok'); }); });
        note(a, 'taiapis-a-bj-n', 'green', 'Matching by position would tag the refund ticket as an app crash. <b>custom_id</b> makes the join safe.');
      }, wait: 3400 },
      { line: [17, 18, 19], say: 'A batch can <b>partly fail</b>: 19,940 succeeded, 45 errored, 15 expired. Collect the 60 ids and send them in the next batch.', run: function (a) {
        bjState(a, ['taiapis-a-bj-file', 'taiapis-a-bj-api', 'taiapis-a-bj-c0', 'taiapis-a-bj-c1', 'taiapis-a-bj-n'], 'res', 'ended', true, true);
        bjBars(a);
        a.flash('taiapis-a-bj-t4', 'shake');
        note(a, 'taiapis-a-bj-n', 'red', 'Never treat “the job ended” as “every request worked”. Count the results, and requeue the <b>60</b> that are missing.');
      }, wait: 3600 },
      { line: [10, 11], say: 'Batch is wrong for anything a person waits for. Live chat, autocomplete and agents stay <b>real-time</b>; nightly tagging, evals and backfills go to batch.', run: function (a) {
        bjState(a, ['taiapis-a-bj-file', 'taiapis-a-bj-api', 'taiapis-a-bj-c0', 'taiapis-a-bj-c1', 'taiapis-a-bj-n'], 'res', 'ended', true, true);
        bjBars(a);
        note(a, 'taiapis-a-bj-n', 'blue', 'Ask: <b>can the answer arrive tomorrow morning?</b> Yes → batch. Seconds matter → real-time. Batches often have their own, separate quota.');
      }, wait: 3800 },
      { line: [6, 18, 23], say: 'Batch what can wait, join by custom_id, and resubmit the failures.', run: function (a) {
        bjState(a, ['taiapis-a-bj-file', 'taiapis-a-bj-api', 'taiapis-a-bj-c0', 'taiapis-a-bj-c1', 'taiapis-a-bj-moral'], 'res', 'ended', true, true);
        bjBars(a);
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Cost, latency and model choice ======================= */
  /* name, $ in / 1M, $ out / 1M, time to first token (s), output tokens / s, eval pass rate (example) */
  var MC_M = [['small', 0.25, 1.25, 0.3, 200, 0.78], ['medium', 3.00, 15.00, 0.6, 100, 0.93], ['large', 15.00, 75.00, 1.2, 50, 0.95]];
  var MC_IN = 2500, MC_OUT = 400, MC_VOL = 300000, MC_BAR = 0.90, MC_EASY = 0.70, MC_PASS_E = 0.95, MC_PASS_H = 0.90;
  var MC_COST = MC_M.map(function (m) { return (MC_IN * m[1] + MC_OUT * m[2]) / 1e6; });
  var MC_MON = MC_COST.map(function (c) { return cents(c * MC_VOL); });
  var MC_LAT = MC_M.map(function (m) { return Math.round((m[3] + MC_OUT / m[4]) * 10) / 10; });
  var MC_PICK = range(3).filter(function (k) { return MC_M[k][5] >= MC_BAR; }).sort(function (i, j) { return MC_COST[i] - MC_COST[j]; })[0];
  var MC_MIX = MC_EASY * MC_COST[0] + (1 - MC_EASY) * MC_COST[1];
  var MC_MIXMON = cents(MC_MIX * MC_VOL);
  var MC_MIXLAT = Math.round((MC_EASY * MC_LAT[0] + (1 - MC_EASY) * MC_LAT[1]) * 100) / 100;
  var MC_MIXPASS = Math.round(1000 * (MC_EASY * MC_PASS_E + (1 - MC_EASY) * MC_PASS_H)) / 10;
  if (MC_COST.map(function (c) { return c.toFixed(6); }).join() !== '0.001125,0.013500,0.067500' || MC_MON.join() !== '337.5,4050,20250' ||
    MC_LAT.join() !== '2.3,4.6,9.2' || MC_PICK !== 1 || MC_MIXMON !== 1451.25 || MC_MIXLAT !== 2.99 || MC_MIXPASS !== 93.5 ||
    Math.round(100 * (1 - MC_MIXMON / MC_MON[1])) !== 64) throw new Error('model-choice: data drifted');
  var MC_W = [78, 84, 96, 76, 86];
  var mcCell = function (k, html, id, cls) {
    return '<span class="taiapis-a-c' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + MC_W[k] + 'px">' + html + '</span>';
  };
  var mcR = ids('taiapis-a-mc-r', 3);
  var MC_ALL = ['taiapis-a-mc-hd', 'taiapis-a-mc-mix', 'taiapis-a-mc-f', 'taiapis-a-mc-req', 'taiapis-a-mc-rt', 'taiapis-a-mc-s', 'taiapis-a-mc-m',
    'taiapis-a-mc-n', 'taiapis-a-mc-moral'].concat(mcR);
  var mcPaint = painter(MC_ALL);
  /* fill table columns up to `col` (1 cost, 2 month, 3 latency, 4 eval); `judge` tones rows by the eval bar */
  var mcState = function (a, col, extra, judge, pick) {
    mcPaint(a, ['taiapis-a-mc-hd', 'taiapis-a-mc-f'].concat(mcR, extra || []));
    MC_M.forEach(function (m, k) {
      var p = 'taiapis-a-mc-r' + k;
      a.text(p + 'c', col >= 1 ? usd(MC_COST[k], MC_COST[k] < 0.01 ? 6 : 4) : '–');
      a.text(p + 'm', col >= 2 ? usd(MC_MON[k], MC_MON[k] < 1000 ? 2 : 0) : '–');
      a.text(p + 'l', col >= 3 ? MC_LAT[k].toFixed(1) + ' s' : '–');
      a.text(p + 'e', col >= 4 ? Math.round(100 * m[5]) + '% ' + (m[5] >= MC_BAR ? '✓' : '✗') : '–');
      tone(a, p, judge ? (m[5] < MC_BAR ? 'red' : pick && k === MC_PICK ? 'green' : 'gray') : 'gray');
      a.rm(p, 'glow dim');
      if (pick) a.add(p, k === MC_PICK ? 'glow' : 'dim');
    });
    a.text('taiapis-a-mc-ft', col >= 3 ? 'latency ≈ TTFT + 400 ÷ tokens per second' : 'cost = (2,500 × in + 400 × out) ÷ 1M');
  };

  S.push({
    level: 'adv', id: 'model-choice', title: 'Cost, Latency and Model Choice', pillar: 'Trade-offs', file: 'choose.py',
    tag: 'Price a request from its tokens, estimate latency from time-to-first-token and speed, then pick the <b>smallest model that passes your eval</b>, and route the easy cases even lower.',
    code: [
      '# example prices per 1M tokens and example speeds',
      'MODELS = {  # in $, out $, TTFT s, tok/s, eval pass',
      '    "small":  (0.25,  1.25, 0.3, 200, 0.78),',
      '    "medium": (3.00, 15.00, 0.6, 100, 0.93),',
      '    "large":  (15.0, 75.00, 1.2,  50, 0.95)}',
      'IN_TOK, OUT_TOK, PER_MONTH = 2_500, 400, 300_000',
      'def cost(m):',
      '    p_in, p_out = MODELS[m][:2]',
      '    return (IN_TOK * p_in + OUT_TOK * p_out) / 1e6',
      'def latency(m):',
      '    ttft, tps = MODELS[m][2:4]',
      '    return ttft + OUT_TOK / tps',
      'for m in MODELS:',
      '    print(m, cost(m), cost(m) * PER_MONTH, latency(m))',
      'ok = [m for m in MODELS if MODELS[m][4] >= 0.90]',
      'pick = min(ok, key=cost)                 # "medium"',
      'def route(ticket):                       # cheap check first',
      '    return "small" if ticket.easy else "medium"',
      'EASY = 0.70                              # share of easy tickets',
      'mix = EASY * cost("small") + (1 - EASY) * cost("medium")',
      'print(round(mix * PER_MONTH, 2))         # 1451.25'
    ].join('\n'),
    html: svg(wire('taiapis-a-mc-w0', 'M 676 150 L 626 196') + wire('taiapis-a-mc-w1', 'M 696 150 L 740 196') + wire('taiapis-a-mc-w2', 'M 686 68 L 686 94')) +
      I('taiapis-a-mc-hd', 20, 24, mcCell(0, 'model') + mcCell(1, '$ / request', '', 'r') + mcCell(2, '$ / month', '', 'r') + mcCell(3, 'latency', '', 'r') + mcCell(4, 'eval pass', '', 'r'),
        { w: 540, h: 24, cls: 'taiapis-a-row taiapis-a-head hidden' }) +
      MC_M.map(function (m, k) {
        var p = 'taiapis-a-mc-r' + k;
        return I(p, 20, 52 + k * 42, mcCell(0, '<b class="taiapis-a-code">' + m[0] + '</b>') + mcCell(1, '–', p + 'c', 'r m') + mcCell(2, '–', p + 'm', 'r m') +
          mcCell(3, '–', p + 'l', 'r m') + mcCell(4, '–', p + 'e', 'r m'), { w: 540, h: 36, cls: 'taiapis-a-row gray hidden' });
      }).join('') +
      I('taiapis-a-mc-mix', 20, 182, mcCell(0, '<b class="taiapis-a-code">router</b>') + mcCell(1, usd(MC_MIX, 7), '', 'r m') + mcCell(2, usd(MC_MIXMON, 2), '', 'r m') +
        mcCell(3, MC_MIXLAT.toFixed(2) + ' s', '', 'r m') + mcCell(4, MC_MIXPASS.toFixed(1) + '% ✓', '', 'r m'), { w: 540, h: 36, cls: 'taiapis-a-row green glow hidden' }) +
      I('taiapis-a-mc-f', 20, 236, '<span id="taiapis-a-mc-ft">–</span>', { w: 540, h: 30, cls: 'taiapis-a-formula hidden' }) +
      I('taiapis-a-mc-req', 626, 30, 'ticket', { w: 120, cls: 'chip blue hidden', style: 'justify-content:center' }) +
      I('taiapis-a-mc-rt', 606, 96, '<div class="hd center">Router</div><div class="taiapis-a-small">easy or hard?</div>', { w: 160, cls: 'card purple hidden' }) +
      I('taiapis-a-mc-s', 576, 198, '<div class="hd center">small</div><div class="taiapis-a-small">easy · 70%</div>', { w: 100, cls: 'card green hidden' }) +
      I('taiapis-a-mc-m', 692, 198, '<div class="hd center">medium</div><div class="taiapis-a-small">hard · 30%</div>', { w: 100, cls: 'card blue hidden' }) +
      noteBox('taiapis-a-mc-n', 20, 290, 760) +
      moral('taiapis-a-mc-moral', 'Do the maths, set a quality bar, then buy the cheapest model that clears it'),
    steps: [
      { line: [1, 2, 3, 4, 5], say: 'PaperKite’s support answers average <b>2,500 input</b> and <b>400 output</b> tokens, at <b>300,000 requests a month</b>. Three example models are on the table.', run: function (a) {
        mcState(a, 0, ['taiapis-a-mc-n']);
        note(a, 'taiapis-a-mc-n', 'gray', 'Example prices per million tokens: small $0.25 / $1.25 · medium $3 / $15 · large $15 / $75 (input / output).');
      }, wait: 3600 },
      { line: [6, 7, 8], say: 'Cost of one request = input tokens × input price + output tokens × output price. Output tokens usually cost <b>several times more</b> than input.', run: function (a) {
        mcState(a, 1, ['taiapis-a-mc-n']);
        note(a, 'taiapis-a-mc-n', 'blue', 'medium: (2,500 × $3 + 400 × $15) ÷ 1,000,000 = (7,500 + 6,000) ÷ 1,000,000 = <b>$0.0135</b> a request.');
      }, wait: 3600 },
      { line: [12, 13], say: 'Multiply by volume. Tiny per-request numbers become real money: from <b>$337.50</b> to <b>$20,250</b> a month for the same traffic.', run: function (a) {
        mcState(a, 2, ['taiapis-a-mc-n']);
        note(a, 'taiapis-a-mc-n', 'amber', 'The large model costs <b>60×</b> the small one here. Always do this sum before you ship, not after the first invoice.');
      }, wait: 3600 },
      { line: [9, 10, 11], say: 'Latency ≈ <b>time to first token</b> + output tokens ÷ speed. Long answers make slow models feel much slower.', run: function (a) {
        mcState(a, 3, ['taiapis-a-mc-n']);
        note(a, 'taiapis-a-mc-n', 'blue', 'large: 1.2 s + 400 ÷ 50 = <b>9.2 s</b>. Streaming hides some of it, but the user still waits for the full answer.');
      }, wait: 3600 },
      { line: [1, 14], say: 'Now quality. Run the same <b>eval set</b> on each model; the bar is 90% correct. The small model passes only 78%.', run: function (a) {
        mcState(a, 4, ['taiapis-a-mc-n'], true);
        note(a, 'taiapis-a-mc-n', 'red', 'Price and speed mean nothing if the answers are wrong. The eval set, built from real tickets, decides which models are allowed.');
      }, wait: 3600 },
      { line: [14, 15], say: 'Pick the <b>cheapest model that passes</b>: medium. Large scores two points more for five times the price and twice the wait.', run: function (a) {
        mcState(a, 4, ['taiapis-a-mc-n'], true, true);
        note(a, 'taiapis-a-mc-n', 'green', 'medium: 93% · $4,050 a month · 4.6 s. Re-run the eval when prices, models or your prompts change.');
      }, wait: 3600 },
      { line: [16, 17], say: 'Better still: most tickets are easy. A cheap check <b>routes</b> easy ones to small and hard ones to medium.', run: function (a) {
        mcState(a, 4, ['taiapis-a-mc-req', 'taiapis-a-mc-rt', 'taiapis-a-mc-s', 'taiapis-a-mc-m', 'taiapis-a-mc-n'], true, true);
        a.draw('taiapis-a-mc-w0 taiapis-a-mc-w1 taiapis-a-mc-w2');
        a.send('taiapis-a-mc-req', 'taiapis-a-mc-rt', 'ticket');
        a.later(700, function () { a.send('taiapis-a-mc-rt', 'taiapis-a-mc-s', 'easy', 'ok'); });
        a.later(1300, function () { a.send('taiapis-a-mc-rt', 'taiapis-a-mc-m', 'hard'); });
        note(a, 'taiapis-a-mc-n', 'purple', 'On the eval set, small passes <b>95%</b> of the easy tickets and medium passes <b>90%</b> of the hard ones.');
      }, wait: 3800 },
      { line: [18, 19, 20], say: 'The routed mix costs <b>$1,451.25</b> a month, 64% less than medium alone, answers faster on average, and still passes the bar.', run: function (a) {
        mcState(a, 4, ['taiapis-a-mc-req', 'taiapis-a-mc-rt', 'taiapis-a-mc-s', 'taiapis-a-mc-m', 'taiapis-a-mc-mix', 'taiapis-a-mc-n'], true, false);
        a.draw('taiapis-a-mc-w0 taiapis-a-mc-w1 taiapis-a-mc-w2');
        note(a, 'taiapis-a-mc-n', 'green', '0.70 × $0.001125 + 0.30 × $0.0135 = $0.0048375 a request · 2.99 s on average · 93.5% pass. Watch the router’s own mistakes in your eval.');
      }, wait: 3800 },
      { line: [8, 11, 15, 19], say: 'Work out cost and latency, let the eval set the bar, and route by difficulty.', run: function (a) {
        mcState(a, 4, ['taiapis-a-mc-req', 'taiapis-a-mc-rt', 'taiapis-a-mc-s', 'taiapis-a-mc-m', 'taiapis-a-mc-mix', 'taiapis-a-mc-moral'], true, false);
        a.draw('taiapis-a-mc-w0 taiapis-a-mc-w1 taiapis-a-mc-w2');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'retries-limits': {
      facts: [
        ['429', 'Too many requests: you hit a rate limit; often comes with a retry-after header'],
        ['5xx', 'Server-side trouble (500, 502, 503); usually temporary, so retry with backoff'],
        ['Other 4xx', 'The request is wrong (bad JSON, unknown model, too long); retrying cannot fix it'],
        ['Exponential backoff', 'Wait 1, 2, 4, 8 … seconds between tries, with a cap on each wait and on the tries'],
        ['Jitter', 'A random extra wait, so many clients do not retry at the same moment'],
        ['RPM / TPM', 'Requests per minute and tokens per minute; the tighter one sets your real throughput']
      ],
      pitfalls: [
        'Retrying every error, including 400s, so a bug becomes a flood of failed, quota-eating calls.',
        'Backoff without jitter: all clients retry in lockstep and knock the service over again.',
        'Retrying a whole agent step that already sent an email or wrote to a database, so the action happens twice.',
        'Counting only requests per minute and forgetting that long prompts hit the tokens-per-minute limit first.'
      ],
      uses: [
        'A shared wrapper around every model call with classification, backoff, a deadline and logging.',
        'A queue with a token-aware limiter in front of bulk jobs, so they never starve live chat.',
        'Dashboards of 429 and 5xx rates per model, to decide when to ask for higher limits or spread load.'
      ],
      interview: [
        { q: 'Which errors would you retry when calling an AI API, and how?', a: 'Retry 429 and 5xx. Honour retry-after when it is present; otherwise exponential backoff with jitter, a cap per wait, a maximum number of tries and an overall deadline. Never retry other 4xx: log them and fix the request.' },
        { q: 'Your limits are 50 requests and 40,000 tokens per minute, and each request uses about 2,000 tokens. What is your real throughput?', a: '20 requests a minute: 40,000 ÷ 2,000 = 20 is tighter than 50. Pace the queue to that, or shrink the prompts.' }
      ]
    },
    'prompt-caching': {
      facts: [
        ['Prefix', 'The start of the prompt that is the same on every call: system prompt, tool definitions, long documents'],
        ['Cache write', 'The first call stores the prefix; in many providers’ terms it costs a little more than normal input'],
        ['Cache read', 'Later calls with the same prefix pay a small fraction of the input price for those tokens'],
        ['TTL', 'How long an unused entry stays (minutes in our example); each hit usually refreshes it'],
        ['Hit rate', 'Cached input tokens ÷ all input tokens; read it from the usage block of each response']
      ],
      pitfalls: [
        'Putting a timestamp, user name or request id at the top of the prompt, so every call is a miss.',
        'Reordering tools or documents between calls; the bytes must match exactly, in the same order.',
        'Expecting savings on low traffic: if calls are more than a TTL apart, you pay the write premium every time.',
        'Assuming one provider’s caching rules (minimum length, TTL, price) apply to another.'
      ],
      uses: [
        'Support bots that send the same long FAQ or policy with every question.',
        'Agents that resend a large tool list and system prompt on every turn of the loop.',
        'Chat over one long document (a contract, a manual) where many questions follow each other.'
      ],
      interview: [
        { q: 'How do you structure a prompt to get the most out of prompt caching?', a: 'Everything stable goes first in a fixed order (system prompt, tool definitions, reference documents), and everything that changes (date, user data, the question) goes last. Then check the cached-token count in usage to confirm hits.' },
        { q: 'Cache hit rate dropped from 95% to 0% overnight. What do you check first?', a: 'A recent change to the start of the prompt: a new dynamic value at the top, a reordered tool list, or a template edit. Diff the first tokens of two consecutive requests.' }
      ]
    },
    'batch-jobs': {
      facts: [
        ['Batch API', 'Submit many requests as one job; results come back later instead of in seconds'],
        ['JSONL', 'One JSON object per line; a common format for batch input and output files'],
        ['custom_id', 'Your own id on each request, used to match each result back to its source'],
        ['Discount', 'Batch work is often cheaper because the provider schedules it on spare capacity (50% in our example)'],
        ['Partial failure', 'A finished job can still contain errored or expired requests that need resubmitting']
      ],
      pitfalls: [
        'Joining results to inputs by line number; batch results can come back in any order.',
        'Treating “job ended” as success and silently dropping the errored and expired requests.',
        'Using batch for anything a user waits for, then wondering why answers take hours.',
        'Building one giant job with no idempotent ids, so a resubmit creates duplicate rows downstream.'
      ],
      uses: [
        'Nightly classification or tagging of tickets, reviews or documents.',
        'Running an eval set of thousands of cases against a new model or prompt.',
        'Backfills: summarising or translating an archive once, before a feature launches.'
      ],
      interview: [
        { q: 'When would you choose a batch API over real-time calls?', a: 'When nobody is waiting for the answer and it can arrive hours later: nightly tagging, evals, backfills. You get a lower price and keep real-time quota free for users. Anything interactive stays real-time.' },
        { q: 'How do you make a batch pipeline reliable?', a: 'Give every request a stable custom_id, match results by that id, count succeeded/errored/expired, resubmit the missing ids in a follow-up batch, and write results idempotently so a rerun does not duplicate them.' }
      ]
    },
    'model-choice': {
      facts: [
        ['Cost per request', 'input tokens × input price + output tokens × output price (prices are per million tokens)'],
        ['TTFT', 'Time to first token: how long before the answer starts to stream'],
        ['Throughput', 'Output tokens per second once streaming; long answers on slow models feel slow'],
        ['Eval set', 'A fixed set of real cases with expected answers, scored the same way for every model'],
        ['Routing', 'Send each request to the cheapest model that handles that kind of request well']
      ],
      pitfalls: [
        'Choosing the biggest model “to be safe” and paying many times more for a small quality gain.',
        'Comparing models on a handful of hand-picked prompts instead of an eval set from real traffic.',
        'Forgetting output tokens, which often cost several times more than input tokens.',
        'Adding a router without measuring its own misroutes; a hard case sent to the small model fails quietly.'
      ],
      uses: [
        'A pricing sheet that shows cost per request and per month for each candidate model before launch.',
        'Tiered routing: a small model for FAQs and classification, a larger one for complex cases.',
        'Re-running the eval whenever a provider releases a new model or changes its prices.'
      ],
      interview: [
        { q: 'How would you pick a model for a new feature?', a: 'Estimate tokens per request and volume, compute monthly cost and latency for each candidate, set a quality bar on an eval set built from real cases, and choose the cheapest model that passes. Then consider routing easy cases to an even cheaper model.' },
        { q: 'A request has 2,500 input and 400 output tokens on a model priced at $3 / $15 per million. What does it cost?', a: '2,500 × 3 + 400 × 15 = 13,500 millionths of a dollar = $0.0135. At 300,000 requests a month that is $4,050.' }
      ]
    }
  });
})();
