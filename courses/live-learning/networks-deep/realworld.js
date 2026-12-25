/* Computer Networks Deep Dive track: Real-world lessons (level 'pro').
 * A DNS cutover to AWS Tokyo, a slow dashboard for Tokyo users, a missing intermediate certificate,
 * random 502s from an idle-timeout race. Stage is 800 x 450 px; step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (kit().paint shows exactly the listed items).
 * Every class and id starts with tnetworksde- (shared pieces in core.css, extras in realworld.css).
 * Numbers on stage come from the fixed data of each lesson, with checks that throw if they drift.
 * Sakura Mart, Hoshi Analytics, Kumo Pay and Minato Ride are fictional; all figures are examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var kit = function (px) {
    var items = [], wires = [];
    var P = function (s) { return String(s).split(' ').filter(Boolean).map(function (x) { return px + x; }).join(' '); };
    return {
      P: P,
      B: function (id, x, y, html, o) { return I(px + id, x, y, html, o); },
      W: function (id, d, o) { return wire(px + id, d, o); },
      reg: function (html) {
        var re = /id="([^"]+)" class="[^"]*\bhidden\b/g, m;
        while ((m = re.exec(html))) items.push(m[1]);
        re = /<path id="([^"]+)" class="wire/g;
        while ((m = re.exec(html))) wires.push(m[1]);
        return html;
      },
      paint: function (a, shown) {
        var on = P(shown).split(' ');
        var off = items.filter(function (id) { return on.indexOf(id) < 0; });
        var vis = items.filter(function (id) { return on.indexOf(id) >= 0; });
        if (off.length) a.hide(off.join(' '));
        if (vis.length) a.show(vis.join(' '));
        wires.forEach(function (id) { if (on.indexOf(id) >= 0) a.add(id, 'drawn'); else a.rm(id, 'drawn'); });
      },
      tone: function (a, ids, t) { a.rm(P(ids), TONES); if (t) a.add(P(ids), t); }
    };
  };
  var moral = function (k, text) { return k.B('moral', 0, 392, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];
  /* ======================= 1. DNS cutover without downtime ======================= */
  (function () {
    var k = kit('tnetworksde-p1-'), P = k.P, B = k.B;
    var OLD_TTL = 86400, LOW_TTL = 300, LOWER_AHEAD_H = 48, FINAL_TTL = 3600;
    var OLD_IP = '192.0.2.10', NEW_IP = '203.0.113.50';
    var TICKS = ['T-48h', 'T-0', '+5 min', '+1 h', '+24 h', '+7 d'];
    var OLD_SHARE = [100, 100, 10, 2, 0, 0];               /* % of requests still at the old server (fictional) */
    if (LOWER_AHEAD_H * 3600 < OLD_TTL || OLD_SHARE[2] !== 10 || OLD_SHARE[3] !== 2) throw new Error('dns-cutover: data drifted');
    var html = svg() +
      TICKS.map(function (t, j) { return B('t' + j, 30 + j * 128, 16, t, { w: 112, cls: 'tnetworksde-tick gray hidden' }); }).join('') +
      B('old', 30, 80, '<div class="hd">Old data center</div>' + OLD_IP + '<div class="tnetworksde-small">share <b id="tnetworksde-p1-os">100%</b></div>', { w: 210, cls: 'card gray hidden' }) +
      B('rec', 280, 80, '<div class="hd">shop.sakura-mart.example</div>' +
        '<div class="field"><i>A</i><b id="tnetworksde-p1-ip">' + OLD_IP + '</b></div><div class="field"><i>TTL</i><b id="tnetworksde-p1-ttl">' + OLD_TTL + '</b></div>', { w: 240, cls: 'card blue hidden' }) +
      B('new', 560, 80, '<div class="hd">AWS Tokyo</div>' + NEW_IP + '<div class="tnetworksde-small">share <b id="tnetworksde-p1-ns">0%</b></div>', { w: 220, cls: 'card gray hidden' }) +
      B('mt', 30, 206, '<div class="tnetworksde-split"><i id="tnetworksde-p1-mo">old 100%</i><b id="tnetworksde-p1-mn">new 0%</b></div>', { w: 750, cls: 'hidden' }) +
      B('wrong', 30, 260, '<div class="hd">Wrong plan</div><span class="tnetworksde-small">Change the record at T-0 with TTL 86400: resolvers keep the old IP for <b>up to 24 h</b>, while the old server is shut down.</span>', { w: 360, cls: 'card red hidden' }) +
      B('right', 410, 260, '<div class="hd">Right plan</div><span class="tnetworksde-small" id="tnetworksde-p1-rt">-</span>', { w: 370, cls: 'card green hidden' }) +
      moral(k, 'Lower the TTL one old TTL ahead · keep the old server until its logs go quiet');
    k.reg(html);
    var at = function (a, n, ip, ttl, rightText) {
      for (var j = 0; j < TICKS.length; j++) k.tone(a, 't' + j, j === n ? 'blue' : (j < n ? 'green' : 'gray'));
      var o = n < 0 ? 100 : OLD_SHARE[n];
      a.text(P('os'), o + '%'); a.text(P('ns'), (100 - o) + '%');
      a.text(P('mo'), 'old ' + o + '%'); a.text(P('mn'), 'new ' + (100 - o) + '%');
      a.css(P('mt'), '--old', o + '%');
      a.text(P('ip'), ip); a.text(P('ttl'), '' + ttl);
      k.tone(a, 'old', o > 0 ? 'amber' : 'gray'); k.tone(a, 'new', o < 100 ? 'green' : 'gray');
      if (rightText) a.text(P('rt'), rightText);
    };
    var TL = 't0 t1 t2 t3 t4 t5';
    var B0 = TL + ' old rec new mt';
    S.push({
      level: 'pro', id: 'dns-cutover', title: 'Moving a Site with a DNS Cutover', pillar: 'Migration', file: 'cutover.sh',
      tag: 'Sakura Mart (fictional) moves its online shop to AWS Tokyo on a Saturday night. The plan lives or dies by one number: the <b>TTL</b>.',
      code: [
        'dig +noall +answer shop.sakura-mart.example',
        '#  ... ' + OLD_TTL + ' IN A ' + OLD_IP + '  (old DC)',
        '# T-48h: TTL ' + OLD_TTL + ' -> ' + LOW_TTL,
        '# T-0 (Sat 02:00 JST): A -> ' + NEW_IP,
        'dig +short shop.sakura-mart.example @1.1.1.1',
        'dig +short shop.sakura-mart.example \\',
        '  @ns1.sakura-mart.example   # the source',
        '# old server log: +5m 10%  +1h 2%  +24h 0%',
        '# rollback = switch A back (TTL ' + LOW_TTL + ')',
        '# T+7d: TTL back to ' + FINAL_TTL
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'The shop moves from an old data center to AWS Tokyo, cutover at <b>02:00 JST on Saturday</b>, the quietest hour. Today the record has TTL <b>86400</b>: one day.', run: function (a) {
          k.paint(a, B0); at(a, -1, OLD_IP, OLD_TTL);
        }, wait: 4200 },
        { line: 1, say: 'The tempting plan: change the IP at T-0. But every resolver that cached the old answer keeps it for <b>up to 24 hours</b>, and those users hit a server that is being turned off.', run: function (a) {
          k.paint(a, B0 + ' wrong'); at(a, -1, OLD_IP, OLD_TTL);
        }, wait: 4600 },
        { line: 2, say: 'The right plan starts two days early: lower the TTL to <b>300 s</b> at T-48h. The old 24-hour answers must expire everywhere before the move, so lower it at least one old TTL ahead.', run: function (a) {
          k.paint(a, B0 + ' wrong right'); at(a, 0, OLD_IP, LOW_TTL, '1. T-48h: TTL 86400 → 300, wait a full day');
        }, wait: 4800 },
        { line: 3, say: 'T-0: switch the A record to <b>203.0.113.50</b>. The old server keeps running, with data synced, because some users will still arrive there.', run: function (a) {
          k.paint(a, B0 + ' right'); at(a, 1, NEW_IP, LOW_TTL, '2. T-0: change A, keep the old server up');
        }, wait: 4200 },
        { line: 7, say: 'After 5 minutes, caches have expired and <b>90%</b> of requests reach Tokyo. The old server’s access log shows who is left.', run: function (a) {
          k.paint(a, B0 + ' right'); at(a, 2, NEW_IP, LOW_TTL, '3. Watch both access logs');
        }, wait: 4000 },
        { line: [4, 5, 6], say: 'Check from outside: ask public resolvers and the <b>authoritative</b> server directly. If they differ, a cache is still holding the old answer.', run: function (a) {
          k.paint(a, B0 + ' right'); at(a, 2, NEW_IP, LOW_TTL, '4. Check public resolvers and the source');
        }, wait: 4200 },
        { line: 7, say: 'After an hour, <b>2%</b> remain: some resolvers and apps keep answers longer than the TTL. That is why you do not switch off the old server yet.', run: function (a) {
          k.paint(a, B0 + ' right'); at(a, 3, NEW_IP, LOW_TTL, '5. Keep the old server until its log is quiet');
        }, wait: 4200 },
        { line: 8, say: 'If Tokyo breaks, <b>rollback</b> is the same move backwards, and with TTL 300 it also takes effect in minutes. Write that down before you start.', run: function (a) {
          k.paint(a, B0 + ' right'); at(a, 4, NEW_IP, LOW_TTL, '6. Rollback: A back to the old IP, fast');
        }, wait: 4200 },
        { line: 9, say: 'After a quiet week, raise the TTL back to <b>3600</b>: fewer queries, and caches can ride out a short DNS outage.', run: function (a) {
          k.paint(a, B0 + ' right'); at(a, 5, NEW_IP, FINAL_TTL, '7. T+7d: TTL back to 3600, retire the old DC');
        }, wait: 4000 },
        { line: 2, say: 'The whole plan fits in one line: <b>lower early, switch, wait, then raise</b>.', run: function (a) {
          k.paint(a, B0 + ' right moral'); at(a, 5, NEW_IP, FINAL_TTL, '7. T+7d: TTL back to 3600, retire the old DC');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Slow from Tokyo ======================= */
  (function () {
    var k = kit('tnetworksde-p2-'), P = k.P, B = k.B;
    var RTT = 150, RTT_JP = 8, SRV = 50, CALLS = 8, BATCH_SRV = 120;
    var OPT = [
      ['New connection per call', CALLS * (3 * RTT + SRV), 'red'],
      ['Keep-alive (reuse)', 2 * RTT + CALLS * (RTT + SRV), 'amber'],
      ['Keep-alive + batch', 2 * RTT + RTT + BATCH_SRV, 'green'],
      ['Tokyo region, keep-alive', 2 * RTT_JP + CALLS * (RTT_JP + SRV), 'blue']
    ];
    if (OPT[0][1] !== 4000 || OPT[1][1] !== 1900 || OPT[2][1] !== 570 || OPT[3][1] !== 480) throw new Error('tokyo-latency: data drifted');
    var SC = 0.075;
    var html = svg(k.W('wp', 'M 190 60 Q 400 18 610 60')) +
      B('jp', 30, 50, '<div class="hd">Tokyo users</div><span class="tnetworksde-small">retail customer</span>', { w: 160, cls: 'card blue hidden' }) +
      B('us', 610, 50, '<div class="hd">API · us-east-1</div><span class="tnetworksde-small">Hoshi Analytics</span>', { w: 170, cls: 'card purple hidden' }) +
      B('rtt', 300, 64, 'RTT <b>' + RTT + ' ms</b>', { cls: 'chip amber hidden' }) +
      OPT.map(function (o, j) {
        return B('n' + j, 30, 140 + j * 48, o[0], { w: 200, cls: 'tnetworksde-lane2 hidden' }) +
          B('b' + j, 240, 136 + j * 48, '<span class="tnetworksde-bar ' + o[2] + '" style="width:' + Math.max(64, Math.round(o[1] * SC)) + 'px;height:30px">' + o[1] + ' ms</span>', { cls: 'hidden' });
      }).join('') +
      B('math', 30, 334, '<span id="tnetworksde-p2-mt">-</span>', { cls: 'chip gray hidden' }) +
      B('effort', 560, 132, '<div class="hd">Effort</div><span class="tnetworksde-small">keep-alive: a config change<br>batch: an API change<br>Tokyo region: new infra, data sync, cost</span>', { w: 220, cls: 'card gray hidden' }) +
      B('data', 560, 132, '<div class="hd">Japan note</div><span class="tnetworksde-small">Enterprise customers often ask where data is stored. That is a contract and legal question (check the official source), not only latency.</span>', { w: 220, cls: 'card gray hidden' }) +
      moral(k, 'Latency = round trips × RTT · cut round trips first, then move closer');
    k.reg(html);
    var upto = function (n) { var r = []; for (var j = 0; j <= n; j++) r.push('n' + j, 'b' + j); return r.join(' '); };
    var M = [
      CALLS + ' × (3 × ' + RTT + ' + ' + SRV + ') = ' + OPT[0][1] + ' ms',
      '2 × ' + RTT + ' + ' + CALLS + ' × (' + RTT + ' + ' + SRV + ') = ' + OPT[1][1] + ' ms',
      '2 × ' + RTT + ' + ' + RTT + ' + ' + BATCH_SRV + ' = ' + OPT[2][1] + ' ms',
      '2 × ' + RTT_JP + ' + ' + CALLS + ' × (' + RTT_JP + ' + ' + SRV + ') = ' + OPT[3][1] + ' ms'
    ];
    var B0 = 'jp us rtt wp';
    S.push({
      level: 'pro', id: 'tokyo-latency', title: 'Slow from Tokyo: Counting Round Trips', pillar: 'Performance', file: 'latency.sh',
      tag: 'A US-hosted dashboard takes 4 seconds for customers in Tokyo. Bandwidth is fine; the problem is <b>how many round trips</b> each page makes.',
      code: [
        'curl -w "@fmt" -so /dev/null \\',
        '  https://api.hoshi.example/v1/kpi',
        '#  connect 0.150  tls 0.300 -> RTT ' + RTT,
        '# 8 calls in a row, new connection each:',
        '#  ' + M[0],
        '# keep-alive: ' + M[1],
        '# batch:  ' + M[2],
        '# Tokyo (RTT ' + RTT_JP + '): ' + M[3],
        '# order: config, then API, then infra'
      ].join('\n'),
      html: html,
      steps: [
        { line: 0, say: 'Hoshi Analytics (fictional) runs its API in <b>us-east-1</b>. A retail customer in Tokyo says the dashboard takes <b>4 seconds</b>; from the US it feels instant.', run: function (a) {
          k.paint(a, 'jp us'); a.text(P('mt'), '-');
        }, wait: 4200 },
        { line: [1, 2], say: 'Measure from Tokyo: TCP connect takes 150 ms, TLS another 150. So the round trip across the Pacific is about <b>150 ms</b> (an example figure; measure your own).', run: function (a) {
          k.paint(a, B0); a.text(P('mt'), '-');
          a.send(P('jp'), P('us'), 'SYN'); a.later(800, function () { a.send(P('us'), P('jp'), 'SYN-ACK'); });
        }, wait: 4400 },
        { line: [3, 4], say: 'The browser waterfall shows <b>8 API calls</b>, one after another, each on a <b>new connection</b>: TCP + TLS + request = 3 round trips, plus 50 ms server time. 8 × 500 = <b>4000 ms</b>.', run: function (a) {
          k.paint(a, B0 + ' math ' + upto(0)); a.text(P('mt'), M[0]); k.tone(a, 'math', 'red');
        }, wait: 4800 },
        { line: 5, say: 'Fix 1: <b>reuse</b> one connection (keep-alive, HTTP/2). Pay the handshake once, then 1 round trip per call: <b>1900 ms</b>. The cause was an HTTP client created per request.', run: function (a) {
          k.paint(a, B0 + ' math ' + upto(1)); a.text(P('mt'), M[1]); k.tone(a, 'math', 'amber');
        }, wait: 4600 },
        { line: 6, say: 'Fix 2: <b>batch</b> the 8 calls into one request (or send them in parallel). The server works a bit longer, 120 ms, but the page is ready in <b>570 ms</b>.', run: function (a) {
          k.paint(a, B0 + ' math ' + upto(2)); a.text(P('mt'), M[2]); k.tone(a, 'math', 'green');
        }, wait: 4600 },
        { line: 7, say: 'Fix 3: run the API in the <b>Tokyo region</b>, RTT 8 ms. Even without batching: <b>480 ms</b>.', run: function (a) {
          k.paint(a, B0 + ' math ' + upto(3)); a.text(P('mt'), M[3]); k.tone(a, 'math', 'blue');
        }, wait: 4200 },
        { line: 8, say: 'But the effort is very different. Keep-alive is a config change, batching is an API change, a new region means new infrastructure, data sync and cost.', run: function (a) {
          k.paint(a, B0 + ' math effort ' + upto(3)); a.text(P('mt'), M[3]); k.tone(a, 'math', 'blue');
        }, wait: 4400 },
        { line: [5, 6], say: 'So ship fixes 1 and 2 this sprint: 4000 → <b>570 ms</b>, almost as good as moving. Plan a Tokyo region only if the Japanese business keeps growing.', run: function (a) {
          k.paint(a, B0 + ' math effort ' + upto(3)); a.text(P('mt'), M[2]); k.tone(a, 'math', 'green'); a.add(P('b2'), 'glow');
        }, wait: 4400 },
        { line: 7, say: 'One more thing customers in Japan ask: <b>where is our data stored?</b> That is a contract and legal question; check the official sources, and do not answer it with latency numbers.', run: function (a) {
          k.paint(a, B0 + ' math data ' + upto(3)); a.text(P('mt'), M[2]); k.tone(a, 'math', 'green'); a.rm(P('b2'), 'glow');
        }, wait: 4600 },
        { line: 3, say: 'When something is slow far away, <b>count round trips</b> before you buy anything.', run: function (a) {
          k.paint(a, B0 + ' math data moral ' + upto(3)); a.text(P('mt'), M[2]); k.tone(a, 'math', 'green'); a.rm(P('b2'), 'glow');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Missing intermediate certificate ======================= */
  (function () {
    var k = kit('tnetworksde-p3-'), P = k.P, B = k.B;
    var ALERTS = [30, 14, 7];
    var MAX_DAYS_2026 = 200, MAX_DAYS_2029 = 47;
    if (ALERTS.join() !== '30,14,7' || MAX_DAYS_2029 >= MAX_DAYS_2026) throw new Error('cert-chain: data drifted');
    var CL = [['Browser', 'br'], ['curl', 'cu'], ['Partner batch (Java)', 'jv']];
    var html = svg(k.W('w0', 'M 220 90 L 320 150') + k.W('w1', 'M 220 165 L 320 165') + k.W('w2', 'M 220 240 L 320 180') +
        k.W('c1', 'M 675 105 L 675 135') + k.W('c2', 'M 675 190 L 675 220')) +
      CL.map(function (c, j) {
        return B(c[1], 30, 60 + j * 75, '<div class="hd">' + c[0] + '</div><span class="tnetworksde-small" id="tnetworksde-p3-' + c[1] + 'v">-</span>', { w: 190, cls: 'card gray hidden' });
      }).join('') +
      B('srv', 320, 120, '<div class="hd">api.kumo-pay.example</div><span class="tnetworksde-small">sends: <b id="tnetworksde-p3-sends">leaf only</b></span>', { w: 200, cls: 'card purple hidden' }) +
      B('leaf', 580, 50, '<div class="hd">Leaf</div>api.kumo-pay.example', { w: 190, cls: 'card blue hidden' }) +
      B('mid', 580, 135, '<div class="hd">Intermediate</div><span id="tnetworksde-p3-midv">not sent</span>', { w: 190, cls: 'card red tnetworksde-dash hidden' }) +
      B('root', 580, 220, '<div class="hd">Root</div>in the trust store', { w: 190, cls: 'card green hidden' }) +
      B('err', 30, 300, 'curl: (60) unable to get local issuer certificate', { cls: 'chip red hidden' }) +
      B('aia', 30, 300, 'Browsers can fetch or cache missing intermediates; most libraries cannot', { cls: 'chip amber hidden' }) +
      B('fix', 30, 300, 'ssl_certificate fullchain.pem; → Verify return code: 0', { cls: 'chip green hidden' }) +
      B('mon', 30, 300, '<div class="hd">Prevent it</div><span class="tnetworksde-small">strict chain check from a script, alerts at ' + ALERTS.join(' / ') + ' days left, automated renewal (ACME)</span>', { w: 470, cls: 'card green hidden' }) +
      B('life', 520, 300, '<div class="hd">Max validity</div><span class="tnetworksde-small">' + MAX_DAYS_2026 + ' days now → ' + MAX_DAYS_2029 + ' days by 2029</span>', { w: 260, cls: 'card amber hidden' }) +
      moral(k, 'A chain is leaf + intermediate · test with a strict client, not a browser');
    k.reg(html);
    var res = function (a, br, cu, jv) {
      [['br', br], ['cu', cu], ['jv', jv]].forEach(function (r) {
        a.text(P(r[0] + 'v'), r[1] ? '✓ works' : '✕ fails');
        k.tone(a, r[0], r[1] ? 'green' : 'red');
      });
    };
    var chain = function (a, ok) {
      a.text(P('sends'), ok ? 'leaf + intermediate' : 'leaf only');
      a.text(P('midv'), ok ? 'sent by the server' : 'not sent');
      k.tone(a, 'mid', ok ? 'green' : 'red');
      if (ok) a.rm(P('mid'), 'tnetworksde-dash'); else a.add(P('mid'), 'tnetworksde-dash');
    };
    var B0 = 'br cu jv srv w0 w1 w2';
    var CH = ' leaf mid root c1 c2';
    S.push({
      level: 'pro', id: 'cert-chain', title: 'Works in the Browser, Fails for the Partner', pillar: 'Incident', file: 'chain.sh',
      tag: 'Monday 09:00 JST: after a weekend certificate renewal, Kumo Pay’s (fictional) partners report TLS errors, yet the site opens fine in every browser.',
      code: [
        'curl -sS https://api.kumo-pay.example/',
        '#  curl: (60) unable to get local issuer',
        'openssl s_client -showcerts \\',
        '  -connect api.kumo-pay.example:443',
        '#  depth 0 only: leaf, no intermediate',
        '#  verify error:num=20',
        '# fix: serve leaf + intermediate',
        '#   ssl_certificate fullchain.pem;',
        '#  Verify return code: 0 (ok)',
        '# monitor: chain + days left 30/14/7'
      ].join('\n'),
      html: html,
      steps: [
        { line: 0, say: 'Monday 09:00 JST. A partner’s nightly Java batch failed, and their curl test fails too. The certificate was <b>renewed on Saturday</b>.', run: function (a) {
          k.paint(a, B0); chain(a, false); res(a, true, false, false); k.tone(a, 'br', 'gray'); a.text(P('brv'), '?');
        }, wait: 4200 },
        { line: 1, say: 'curl says <b>“unable to get local issuer certificate”</b>: it cannot build a path from this certificate to a root it trusts.', run: function (a) {
          k.paint(a, B0 + ' err'); chain(a, false); res(a, true, false, false); k.tone(a, 'br', 'gray'); a.text(P('brv'), '?');
        }, wait: 4000 },
        { line: 0, say: 'Yet the on-call engineer opens the site in Chrome and it <b>works</b>. Confusing, and a common reason such incidents last for hours.', run: function (a) {
          k.paint(a, B0 + ' err'); chain(a, false); res(a, true, false, false);
        }, wait: 4000 },
        { line: [2, 3, 4, 5], say: '<code>openssl s_client -showcerts</code> shows the truth: the server sends <b>only the leaf</b> (depth 0). The intermediate CA certificate is missing.', run: function (a) {
          k.paint(a, B0 + CH); chain(a, false); res(a, true, false, false);
        }, wait: 4400 },
        { line: 4, say: 'Why does the browser cope? Browsers can <b>fetch</b> a missing intermediate from a link in the leaf, or have it <b>cached</b>. Most libraries and Java clients do not.', run: function (a) {
          k.paint(a, B0 + CH + ' aia'); chain(a, false); res(a, true, false, false);
        }, wait: 4400 },
        { line: [6, 7], say: 'The cause: the new certificate was installed as the leaf file, not the <b>full chain</b>. Point the server at fullchain.pem (leaf + intermediate) and reload.', run: function (a) {
          k.paint(a, B0 + CH + ' fix'); chain(a, true); res(a, true, false, false);
        }, wait: 4400 },
        { line: 8, say: 'Now <code>s_client</code> shows depth 1 and <b>Verify return code: 0</b>. The partner reruns the batch: every client works.', run: function (a) {
          k.paint(a, B0 + CH + ' fix'); chain(a, true); res(a, true, true, true);
        }, wait: 4000 },
        { line: 9, say: 'Prevent it: a scheduled script checks the chain with a <b>strict</b> client, alerts at 30, 14 and 7 days before expiry, and renewal is <b>automated</b>.', run: function (a) {
          k.paint(a, B0 + CH + ' mon'); chain(a, true); res(a, true, true, true);
        }, wait: 4400 },
        { line: 9, say: 'Automation is not optional any more: public certificates may now last at most <b>200 days</b>, shrinking to <b>47 days</b> by 2029 (CA/Browser Forum).', run: function (a) {
          k.paint(a, B0 + CH + ' mon life'); chain(a, true); res(a, true, true, true);
        }, wait: 4400 },
        { line: 2, say: 'When TLS fails for some clients only, <b>look at the chain the server sends</b>.', run: function (a) {
          k.paint(a, B0 + CH + ' mon life moral'); chain(a, true); res(a, true, true, true);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 4. Random 502s: idle timeout mismatch ======================= */
  (function () {
    var k = kit('tnetworksde-p4-'), P = k.P, B = k.B;
    var LB_IDLE = 60, NODE_KA = 5, FIX = 65, RATE = 0.3;
    if (!(NODE_KA < LB_IDLE) || !(FIX > LB_IDLE)) throw new Error('idle-502: data drifted');
    var AX0 = 120, AX1 = 680;
    var tx = function (s) { return AX0 + Math.round((AX1 - AX0) * s / FIX); };
    var html = svg(k.W('conn', 'M 210 120 L 570 120', { marker: 'none', cls: 'tnetworksde-conn' }) +
        k.W('ax', 'M ' + AX0 + ' 270 L ' + AX1 + ' 270', { marker: 'none' })) +
      B('lb', 30, 90, '<div class="hd">Load balancer</div>idle timeout <b>' + LB_IDLE + ' s</b>', { w: 180, cls: 'card purple hidden' }) +
      B('be', 570, 90, '<div class="hd">Node.js backend</div>keepAliveTimeout <b id="tnetworksde-p4-ka">' + NODE_KA + ' s</b>', { w: 210, cls: 'card blue hidden' }) +
      B('cs', 300, 132, 'keep-alive connection · <b id="tnetworksde-p4-cst">idle</b>', { cls: 'label hidden' }) +
      B('k0', tx(0) - 10, 278, '0 s', { cls: 'tnetworksde-axis hidden' }) +
      B('k1', tx(NODE_KA) - 10, 278, NODE_KA + ' s', { cls: 'tnetworksde-axis hidden' }) +
      B('k2', tx(LB_IDLE) - 14, 278, LB_IDLE + ' s', { cls: 'tnetworksde-axis hidden' }) +
      B('k3', tx(FIX) - 14, 278, FIX + ' s', { cls: 'tnetworksde-axis hidden' }) +
      B('m1', tx(NODE_KA) - 40, 226, 'backend closes', { cls: 'tnetworksde-tag red hidden' }) +
      B('m2', tx(LB_IDLE) - 90, 226, 'LB closes', { cls: 'tnetworksde-tag purple hidden' }) +
      B('m3', tx(FIX) - 70, 196, 'backend (fixed)', { cls: 'tnetworksde-tag green hidden' }) +
      B('e502', 30, 180, '502 Bad Gateway', { cls: 'badge red hidden' }) +
      B('sym', 30, 14, '<b id="tnetworksde-p4-rate">' + RATE + '%</b> of requests: 502 · app logs show nothing', { cls: 'chip big red hidden' }) +
      B('rule', 30, 320, 'Rule: backend keep-alive timeout <b>&gt;</b> load balancer idle timeout (' + FIX + ' s &gt; ' + LB_IDLE + ' s)', { cls: 'chip green hidden' }) +
      moral(k, 'Let the load balancer close idle connections, never the backend');
    k.reg(html);
    var B0 = 'sym lb be conn cs';
    var AX = ' ax k0 k1 k2';
    var cstate = function (a, t) { a.text(P('cst'), t); };
    S.push({
      level: 'pro', id: 'idle-timeout-502', title: 'Random 502s: the Idle Timeout Race', pillar: 'Incident', file: 'timeouts.sh',
      tag: 'Minato Ride (fictional) sees a few 502 errors a minute, mostly at night, and no errors in the app logs. Two timeouts are racing each other.',
      code: [
        '# LB access log: 502, backend time 0 ms',
        '# app log: no matching request at all',
        '# LB idle timeout:       ' + LB_IDLE + ' s',
        '# Node keepAliveTimeout:  ' + NODE_KA + ' s (default)',
        '# t=5 s  backend: FIN (closes idle conn)',
        '# t=5 s  LB: reuses it -> GET /rides',
        '# backend: RST -> LB: 502 Bad Gateway',
        '# fix (server.js):',
        '#   server.keepAliveTimeout = ' + FIX * 1000,
        '# backend timeout > LB idle timeout'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'About <b>0.3%</b> of requests fail with 502, more at night. The app logs show nothing: the requests <b>never reached the app</b>.', run: function (a) {
          k.paint(a, 'sym'); cstate(a, 'idle'); a.text(P('ka'), NODE_KA + ' s'); a.text(P('rate'), RATE + '%'); k.tone(a, 'sym', 'red');
        }, wait: 4000 },
        { line: 2, say: 'The load balancer keeps <b>keep-alive connections</b> open to each backend and reuses them, to skip the handshake. Between requests they sit idle.', run: function (a) {
          k.paint(a, B0); cstate(a, 'idle'); a.text(P('ka'), NODE_KA + ' s'); a.text(P('rate'), RATE + '%'); k.tone(a, 'sym', 'red');
          a.send(P('lb'), P('be'), 'GET'); a.later(800, function () { a.send(P('be'), P('lb'), '200', 'ok'); });
        }, wait: 4200 },
        { line: [2, 3], say: 'Two timers watch that idle connection. The load balancer closes it after <b>60 s</b> (the AWS ALB default). Node.js closes it after only <b>5 s</b> (its default).', run: function (a) {
          k.paint(a, B0 + AX + ' m1 m2'); cstate(a, 'idle'); a.text(P('ka'), NODE_KA + ' s'); a.text(P('rate'), RATE + '%'); k.tone(a, 'sym', 'red');
        }, wait: 4600 },
        { line: 4, say: 'After 5 idle seconds the backend closes its side and sends <b>FIN</b>. The FIN takes a moment to arrive.', run: function (a) {
          k.paint(a, B0 + AX + ' m1 m2'); cstate(a, 'closing'); a.text(P('ka'), NODE_KA + ' s'); a.text(P('rate'), RATE + '%'); k.tone(a, 'sym', 'red');
          a.send(P('be'), P('lb'), 'FIN', 'bad');
        }, wait: 4000 },
        { line: 5, say: 'In that same moment, the load balancer picks this connection for a new request. It still thinks the connection is open.', run: function (a) {
          k.paint(a, B0 + AX + ' m1 m2'); cstate(a, 'closing'); a.text(P('ka'), NODE_KA + ' s'); a.text(P('rate'), RATE + '%'); k.tone(a, 'sym', 'red');
          a.send(P('lb'), P('be'), 'GET /rides');
        }, wait: 4000 },
        { line: 6, say: 'The backend has closed the socket, so it answers with a <b>reset</b>. The load balancer has no response to forward and returns <b>502</b>. The app never saw the request.', run: function (a) {
          k.paint(a, B0 + AX + ' m1 m2 e502'); cstate(a, 'reset'); a.text(P('ka'), NODE_KA + ' s'); a.text(P('rate'), RATE + '%'); k.tone(a, 'sym', 'red');
          a.send(P('be'), P('lb'), 'RST', 'bad');
        }, wait: 4600 },
        { line: 3, say: 'Why at night? With little traffic, more connections sit idle long enough to hit the 5-second timer. At peak hours they are reused before that.', run: function (a) {
          k.paint(a, B0 + AX + ' m1 m2 e502'); cstate(a, 'reset'); a.text(P('ka'), NODE_KA + ' s'); a.text(P('rate'), RATE + '%'); k.tone(a, 'sym', 'red');
        }, wait: 4200 },
        { line: [7, 8], say: 'The fix is one line: make the backend wait <b>longer</b> than the load balancer, 65 s. Now the load balancer always closes first, and it never reuses a closed connection.', run: function (a) {
          k.paint(a, B0 + AX + ' k3 m2 m3'); cstate(a, 'idle'); a.set(P('ka'), FIX + ' s'); a.text(P('rate'), RATE + '%'); k.tone(a, 'sym', 'red');
        }, wait: 4600 },
        { line: 9, say: 'After the deploy the 502 rate drops to <b>0%</b>. Write the rule into your service template so the next team does not rediscover it.', run: function (a) {
          k.paint(a, B0 + AX + ' k3 m2 m3 rule'); cstate(a, 'idle'); a.text(P('ka'), FIX + ' s'); a.set(P('rate'), '0%'); k.tone(a, 'sym', 'green');
        }, wait: 4400 },
        { line: 9, say: 'Same rule for any proxy chain: each hop must keep idle connections open <b>longer</b> than the hop in front of it.', run: function (a) {
          k.paint(a, B0 + AX + ' k3 m2 m3 rule moral'); cstate(a, 'idle'); a.text(P('ka'), FIX + ' s'); a.text(P('rate'), '0%'); k.tone(a, 'sym', 'green');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dns-cutover': {
      facts: [
        ['Lower early', 'Lower the TTL at least one old TTL before the change, so no cache still holds a long-lived answer'],
        ['Check the source', '<code>dig @ns1.your-zone</code> asks the authoritative server directly, skipping every cache'],
        ['Negative caching', 'A name that did not exist may be cached as NXDOMAIN for the SOA minimum time'],
        ['Stragglers', 'Some resolvers, apps and devices keep answers longer than the TTL; watch the old server’s logs'],
        ['Alternatives', 'Weighted DNS records or a load balancer in front let you shift traffic gradually instead of all at once']
      ],
      pitfalls: ['Lowering the TTL at the moment of the change: it has no effect on answers already cached.', 'Shutting down the old server as soon as DNS changes.', 'Forgetting other records that point at the old IP (MX, SPF TXT, API subdomains).'],
      uses: ['Data center to cloud migrations.', 'Moving to a new CDN or load balancer.', 'Disaster recovery switchovers.'],
      interview: [
        { q: 'You must move a site whose record has a 24-hour TTL. What is your plan?', a: 'Lower the TTL to a few minutes at least 24 hours before, switch the record at a quiet time, keep the old server running and synced, watch both logs, keep a fast rollback, and raise the TTL again after the move is stable.' },
        { q: 'Why not keep the TTL at 60 seconds forever?', a: 'More queries and more load on DNS, slightly slower first requests, and less protection if the DNS provider has an outage, because caches empty quickly.' }
      ]
    },
    'tokyo-latency': {
      facts: [
        ['Round trips', 'Page time ≈ number of sequential round trips × RTT + server time; bandwidth rarely matters for small API calls'],
        ['Speed of light', 'Light in fibre travels about 200 km per millisecond, so distance sets a floor on RTT'],
        ['Connection reuse', 'Keep-alive and HTTP/2 pay the TCP and TLS handshakes once per connection, not per request'],
        ['Edge', 'A CDN ends TCP and TLS near the user and keeps warm connections to the origin'],
        ['Regions in Japan', 'Major clouds run regions in Tokyo and Osaka']
      ],
      pitfalls: ['Creating a new HTTP client for every request, which turns off connection reuse.', 'Chained API calls where each waits for the previous one.', 'Testing only from the office next to the data center.'],
      uses: ['Serving Japanese customers from a US or EU deployment.', 'Reviewing a front end’s network waterfall before a launch in a new market.'],
      interview: [
        { q: 'Users far away say the app is slow but bandwidth tests are fine. What do you check?', a: 'The RTT and how many sequential round trips a page needs: new connections, TLS handshakes, chained API calls. Then reduce round trips (reuse, batching, parallel calls) before moving infrastructure.' },
        { q: 'What does a CDN do for a dynamic API?', a: 'It ends TCP and TLS close to the user, so handshakes are short, and reuses warm, long-lived connections to the origin. It can also cache responses that are safe to cache.' }
      ]
    },
    'cert-chain': {
      facts: [
        ['Full chain', 'The server must send its leaf certificate plus the intermediate(s); the root comes from the client’s trust store'],
        ['AIA fetching', 'Browsers can download a missing intermediate from the URL in the leaf; many libraries and Java clients do not'],
        ['Check', '<code>openssl s_client -showcerts -connect host:443</code> lists what the server really sends'],
        ['Lifetimes', 'CA/Browser Forum rules cut the maximum public certificate validity to 200 days from March 2026, 100 days from 2027 and 47 days from 2029'],
        ['ACME', 'The protocol used by Let’s Encrypt and others to issue and renew certificates automatically']
      ],
      pitfalls: ['Testing a certificate only in a browser.', 'Installing cert.pem instead of fullchain.pem.', 'Renewal scripts that renew the file but never reload the server.', 'Expiry alerts that go to a person who left the company.'],
      uses: ['Partner and B2B API integrations, where clients are strict.', 'Mobile apps, IoT devices and batch jobs with their own trust stores.'],
      interview: [
        { q: 'A site works in Chrome but curl says “unable to get local issuer certificate”. Why?', a: 'The server is probably not sending the intermediate certificate. Chrome can fetch or has cached it; curl cannot build the chain. Serve the full chain.' },
        { q: 'How do you make sure certificates never expire unnoticed?', a: 'Automate issuance and renewal (ACME), reload servers after renewal, and monitor from outside: chain validity and days until expiry, with alerts to a team channel.' }
      ]
    },
    'idle-timeout-502': {
      facts: [
        ['AWS ALB', 'Idle timeout defaults to 60 seconds (configurable)'],
        ['Node.js', 'http.Server keepAliveTimeout defaults to 5 seconds'],
        ['The race', 'The backend closes an idle connection just as the proxy sends a new request on it → reset → 502'],
        ['Rule', 'Each hop’s idle timeout must be longer than the hop in front of it'],
        ['Other servers', 'nginx keepalive_timeout and gunicorn --keep-alive need the same check']
      ],
      pitfalls: ['Retrying 502s blindly for non-idempotent requests (a payment could run twice).', 'Raising the load balancer timeout instead, which makes the race worse.', 'Looking only at app logs: the failed requests never reached the app.'],
      uses: ['Service templates and base images with safe timeout defaults.', 'Reading load balancer metrics split by target to find the cause of 5xx errors.'],
      interview: [
        { q: 'A service behind a load balancer returns occasional 502s with nothing in its logs. What do you suspect?', a: 'An idle timeout mismatch: the backend closes keep-alive connections sooner than the load balancer does, so the load balancer sometimes sends a request on a connection that is being closed. Make the backend timeout longer.' },
        { q: 'Why are these 502s more common at low traffic?', a: 'Connections sit idle longer between requests, so more of them reach the backend’s short idle timeout before being reused.' }
      ]
    }
  });
})();
