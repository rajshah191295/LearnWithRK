/* Networking track — real-world lessons (level 'pro'): a slow website, a DNS outage after a
 * server move, an office VPN (full vs split tunnel), and a latency budget for a global API.
 * All four follow the fictional online shop Brightcart.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data next to each scene (with a check that
 * throws if it drifts), and every step sets its end state directly (a.later runs at once while
 * fast-forwarding), so a deep link lands on the same picture as live playback.
 * CSS lives in realworld.css; every class and element id here starts with dnw-p-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'dnw-p-';

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  /* 'a b c' (fixed keys) -> 'dnw-p-a dnw-p-b dnw-p-c' */
  var q = function (keys) { return keys.split(' ').map(function (k) { return P + k; }).join(' '); };
  var moral = function (id, y, text) { return I(P + id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* stage box in the track's look (nw-box from track.css): bold title + status line (<id>-s) */
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(P + id, x, y, '<b>' + title + '</b><small id="' + P + id + '-s">' + sub + '</small>', { w: w, h: h, cls: 'nw-box ' + (cls || 'gray') });
  };
  var status = function (a, id, t, text) { tone(a, P + id, t); a.set(P + id + '-s', text); };
  var field = function (id, label, value, hidden) {
    return '<div class="field' + (hidden ? ' hidden' : '') + '" id="' + P + id + '"><i>' + label + '</i><b id="' + P + id + '-v">' + value + '</b></div>';
  };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  var S = [];

  /* ======================= 1. Debugging a slow website ======================= */
  /* Phases of one page load: dns, tcp (1 RTT), tls (TLS 1.2: 2 RTT), wait (1 RTT + server time),
     download (size / bandwidth). Three measurements: as found, after gzip, after a CDN edge. */
  var SW_DNS = 40, SW_BW = 1.5, SW_BUDGET = 1000;          /* ms, KB per ms (about 12 Mbps), ms */
  var SW_CASE = [
    { rtt: 180, srv: 240, kb: 2400 },   /* as found: origin in us-east, no compression */
    { rtt: 180, srv: 240, kb: 600 },    /* fix 1: gzip on (text shrinks about 4x) */
    { rtt: 20, srv: 20, kb: 600 }       /* fix 2: CDN edge in Tokyo answers from cache */
  ];
  var SW_PH = [['dns', 'gray'], ['tcp', 'blue'], ['tls', 'purple'], ['wait', 'amber'], ['download', 'green']];
  var SW_MS = SW_CASE.map(function (c) { return [SW_DNS, c.rtt, 2 * c.rtt, c.rtt + c.srv, c.kb / SW_BW]; });
  var SW_TOT = SW_MS.map(sum);
  var SW_CUM = SW_MS[0].map(function (v, k) { return sum(SW_MS[0].slice(0, k + 1)); });
  var SW_DIST = 4 * SW_CASE[0].rtt;
  var SW_SAVE = [SW_TOT[0] - SW_TOT[1], SW_TOT[1] - SW_TOT[2]];
  if (SW_TOT.join() !== '2600,1400,540' || SW_CUM.join() !== '40,220,580,1000,2600' || SW_DIST !== 720 ||
      SW_SAVE.join() !== '1200,860' || !(SW_TOT[1] > SW_BUDGET && SW_TOT[2] <= SW_BUDGET)) throw new Error('nw-slow-website: data');
  var sec3 = function (ms) { return (ms / 1000).toFixed(3); };
  var sec2 = function (ms) { return (ms / 1000).toFixed(2) + ' s'; };
  var SW_X = 270, SW_PX = 0.19, SW_Y = function (k) { return 60 + k * 64; };
  var SW_ROWS = ['as found', 'fix 1 · gzip', 'fix 2 · CDN edge'];
  var swSeg = function (r, k) { return P + 'sw-s' + r + '-' + k; };
  var SW_ALLSEG = range(3).map(function (r) { return range(5).map(function (k) { return swSeg(r, k); }).join(' '); }).join(' ');
  var swRow = function (r) {
    var y = SW_Y(r);
    return I(P + 'sw-rl' + r, SW_X, y, '<b>' + SW_ROWS[r] + '</b><span>' + sec2(SW_TOT[r]) + '</span>', { cls: P + 'rl hidden' }) +
      I(P + 'sw-b' + r, SW_X, y + 20, SW_MS[r].map(function (ms, k) {
        var w = ms * SW_PX;
        return '<span class="' + P + 'seg ' + SW_PH[k][1] + '" id="' + swSeg(r, k) + '" style="width:' + w.toFixed(1) + 'px">' +
          (w >= 34 ? Math.round(ms) : '') + '</span>';
      }).join(''), { w: Math.ceil(SW_TOT[r] * SW_PX) + 2, h: 26, cls: P + 'bar hidden' });
  };
  var swHot = function (a, r, ks) {
    a.rm(SW_ALLSEG, P + 'hot');
    if (ks.length) a.add(ks.map(function (k) { return swSeg(r, k); }), P + 'hot');
  };

  S.push({
    level: 'pro', id: 'nw-slow-website', title: 'Debugging a Slow Website', pillar: 'Performance', file: 'terminal',
    tag: 'Brightcart’s product page takes 2.6 s in Tokyo. <b>Measure each phase</b> of the load, then fix the <b>biggest bar</b> first.',
    code: [
      '$ SHOP=https://shop.brightcart.example/p/42',
      '$ curl -o /dev/null -s -w \'\\',
      'dns   %{time_namelookup}\\n\\',
      'tcp   %{time_connect}\\n\\',
      'tls   %{time_appconnect}\\n\\',
      'ttfb  %{time_starttransfer}\\n\\',
      'total %{time_total}\\n\' "$SHOP"',
      '# dns   0.040   <- cumulative seconds',
      '# tcp   0.220',
      '# tls   0.580',
      '# ttfb  1.000',
      '# total 2.600',
      '$ ping -c 3 shop.brightcart.example',
      '# rtt avg 180 ms   (origin in us-east)',
      '$ curl -sI "$SHOP" | grep -i length',
      '# content-length: 2457600   (no gzip)',
      '# app log: page rendered in 240 ms',
      '# fix 1: turn on gzip -> 600 KB',
      '$ curl --compressed -w ...  # 1.400',
      '# fix 2: CDN edge in Tokyo, cached',
      '$ curl -w ... "$SHOP"       # 0.540'
    ].join('\n'),
    html:
      I(P + 'sw-chip', 16, 14, 'Tokyo user → shop.brightcart.example', { cls: 'chip blue hidden' }) +
      I(P + 'sw-curl', 16, 46, '<div class="hd">curl -w · seconds</div>' +
        SW_PH.map(function (p, k) { return field('sw-c' + k, ['dns', 'tcp', 'tls', 'ttfb', 'total'][k], '–'); }).join(''),
        { w: 232, cls: 'card blue hidden' }) +
      I(P + 'sw-facts', 16, 260, '<div class="hd">clues</div>' +
        field('sw-k0', 'RTT (ping)', SW_CASE[0].rtt + ' ms', true) +
        field('sw-k1', 'page size', (SW_CASE[0].kb / 1000).toFixed(1) + ' MB', true) +
        field('sw-k2', 'server time', SW_CASE[0].srv + ' ms', true), { w: 232, cls: 'card amber hidden' }) +
      I(P + 'sw-bud', SW_X + SW_BUDGET * SW_PX, 50, '', { w: 0, h: 200, cls: P + 'bud hidden' }) +
      I(P + 'sw-budl', SW_X + SW_BUDGET * SW_PX + 6, 30, 'budget ' + sec2(SW_BUDGET), { cls: P + 'budl hidden' }) +
      range(3).map(swRow).join('') +
      I(P + 'sw-lg', SW_X, 252, SW_PH.map(function (p) { return '<span class="' + P + 'key ' + p[1] + '">' + p[0] + '</span>'; }).join(''), { w: 514, cls: P + 'lg hidden' }) +
      I(P + 'sw-fix', SW_X, 282, '<div class="hd">fix log</div>' +
        field('sw-f0', 'gzip: 2.4 MB → 0.6 MB', '−' + SW_SAVE[0] + ' ms → ' + sec2(SW_TOT[1]), true) +
        field('sw-f1', 'CDN edge in Tokyo (cache hit)', '−' + SW_SAVE[1] + ' ms → ' + sec2(SW_TOT[2]) + ' ✓', true), { w: 514, cls: 'card green hidden' }) +
      moral('sw-moral', 398, 'Measure the phases, then fix the biggest bar first'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6], say: 'Customers in Tokyo say the product page is slow. The team’s budget is <b>1 s</b>. Before changing anything, measure: <code>curl -w</code> prints a time at the end of each phase.', run: function (a) {
        a.show(q('sw-chip sw-curl sw-bud sw-budl'));
      }, wait: 3000 },
      { line: [7, 8, 9, 10, 11], say: 'The times are <b>cumulative</b>: DNS done at 0.040 s, connected at 0.220, TLS at 0.580, first byte at 1.000, last byte at <b>2.600 s</b>.', run: function (a) {
        SW_CUM.forEach(function (ms, k) { a.later(k * 200, function () { a.set(P + 'sw-c' + k + '-v', sec3(ms)); }); });
      }, wait: 2800 },
      { line: [7, 8, 9, 10, 11], say: 'Subtract each time from the next to get the phases: tcp <b>180</b>, tls <b>360</b>, wait <b>420</b> and download <b>1600 ms</b>. The waterfall shows where the time goes.', run: function (a) {
        a.show(q('sw-rl0 sw-b0 sw-lg'));
        swHot(a, 0, []);
      }, wait: 3000 },
      { line: [12, 13], say: '<code>ping</code> shows an RTT of <b>180 ms</b>: the server is in us-east. TCP needs 1 round trip, TLS 1.2 needs 2, and the request 1 more: 4 × 180 = <b>' + SW_DIST + ' ms</b> of pure distance.', run: function (a) {
        a.show(q('sw-facts sw-k0'));
        swHot(a, 0, [1, 2, 3]);
      }, wait: 3200 },
      { line: [14, 15], say: 'The biggest bar is the <b>download</b>: 2.4 MB of HTML and JSON with <b>no compression</b>. At about 1.5 MB/s that takes 1.6 s.', run: function (a) {
        a.show(P + 'sw-k1');
        swHot(a, 0, [4]);
      }, wait: 3000 },
      { line: 16, say: 'The server itself renders the page in only <b>240 ms</b>. Tuning the database first would save the least time.', run: function (a) {
        a.show(P + 'sw-k2');
        swHot(a, 0, [3]);
      }, wait: 2800 },
      { line: [17, 18], say: 'Fix 1: turn on <b>gzip</b>. Text shrinks about 4×, so 600 KB downloads in 400 ms. Total <b>' + sec2(SW_TOT[1]) + '</b>: much better, but still over budget.', run: function (a) {
        swHot(a, 1, [4]);
        a.show(q('sw-rl1 sw-b1 sw-fix sw-f0'));
      }, wait: 3200 },
      { line: [19, 20], say: 'Fix 2: serve the page from a <b>CDN edge in Tokyo</b>. The RTT drops to 20 ms and the edge answers from cache. Total <b>' + sec2(SW_TOT[2]) + '</b>: under budget.', run: function (a) {
        swHot(a, 2, [1, 2, 3]);
        a.show(q('sw-rl2 sw-b2 sw-f1'));
        tone(a, P + 'sw-rl2', 'green');
      }, wait: 3200 },
      { line: [0, 1], say: 'A waterfall turns “the site is slow” into numbers. Fix the biggest bar, then measure again.', run: function (a) {
        swHot(a, 0, []);
        a.show(P + 'sw-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. DNS outage after a server move ======================= */
  /* Times are minutes after the change at 10:00. A resolver that fetched the record `ago` minutes
     before the change keeps the old answer until -ago + TTL; if that is before 10:30 it has already
     fetched the new answer at that moment. */
  var DN_OLD = '203.0.113.20', DN_NEW = '198.51.100.40', DN_TTL = 86400, DN_LOW = 300, DN_NOW = 30, DN_T0 = 600;
  var DN_RES = [
    { name: 'ISP A', share: 35, ago: 1430 },
    { name: 'ISP B', share: 25, ago: 300 },
    { name: 'mobile', share: 20, ago: 60 },
    { name: 'office', share: 20, ago: 1420 }
  ];
  var dnExp = function (r) { return -r.ago + DN_TTL / 60; };
  var dnStale = function (r) { return dnExp(r) > DN_NOW; };
  var dnLeft = function (r) { return DN_TTL - (DN_NOW - (dnStale(r) ? -r.ago : dnExp(r))) * 60; };
  var dnClock = function (m) { var t = ((DN_T0 + m) % 1440 + 1440) % 1440; return ('0' + Math.floor(t / 60)).slice(-2) + ':' + ('0' + t % 60).slice(-2); };
  var DN_STALE = DN_RES.filter(dnStale);
  var DN_SHARE = sum(DN_STALE.map(function (r) { return r.share; }));
  var DN_LAST = Math.max.apply(null, DN_STALE.map(dnExp));
  if (DN_RES.map(dnLeft).join() !== '85200,66600,81000,85800' || DN_SHARE !== 45 || dnClock(DN_LAST) !== '09:00' ||
      dnClock(dnExp(DN_RES[1])) !== '05:00' || DN_LOW / 60 !== 5) throw new Error('nw-dns-outage: data');
  var DN_TX = 150, DN_TW = 610, dnX = function (m) { return DN_TX + m / 1440 * DN_TW; };
  var DN_LANE = [272, 302];       /* stale resolvers' lanes; the TTL-300 plan lane is at 336 */
  var dnRow = function (r, k) {
    return '<div class="' + P + 'tr hidden" id="' + P + 'dn-r' + k + '"><span>' + r.name + '</span><span>' + r.share + '%</span>' +
      '<b>' + (dnStale(r) ? DN_OLD : DN_NEW) + '</b><span>' + fmt(dnLeft(r)) + '</span></div>';
  };

  S.push({
    level: 'pro', id: 'nw-dns-outage', title: 'DNS Outage After a Server Move', pillar: 'DNS', file: 'terminal',
    tag: 'Brightcart moved its API and switched the old server off. Almost half the users broke, because resolvers <b>cache the old IP</b> until the <b>TTL</b> runs out.',
    code: [
      '# move the API to a new server',
      '$ N=api.brightcart.example',
      '$ dig +noall +answer $N',
      '# $N  86400  IN A 203.0.113.20   (old)',
      '# 10:00 change the A record',
      '$ dig @ns1.brightcart.example +short $N',
      '# 198.51.100.40         (authoritative)',
      '# 10:30 old server off: 45% errors!',
      '$ for r in $RESOLVERS; do',
      '>   dig @$r +noall +answer $N; done',
      '# ISP A   85200  IN A 198.51.100.40',
      '# ISP B   66600  IN A 203.0.113.20',
      '# mobile  81000  IN A 203.0.113.20',
      '# office  85800  IN A 198.51.100.40',
      '# fix now: old server proxies to new',
      '# better plan, a day before the move:',
      '#   lower the TTL to 300',
      '#   wait 86400 s for old copies to end',
      '# move day: change the A record',
      '# worst case stale: 300 s = 5 min',
      '# keep old server 1 h, then switch off'
    ].join('\n'),
    html:
      box('dn-auth', 16, 44, 186, 62, 'authoritative', 'A ' + DN_OLD, 'blue hidden') +
      box('dn-err', 16, 128, 186, 62, 'API errors', '0%', 'gray hidden') +
      I(P + 'dn-tb', 218, 36, '<div class="hd">each resolver’s copy · 10:30</div>' +
        '<div class="' + P + 'tr ' + P + 'th"><span>resolver</span><span>users</span><span>answer</span><span>TTL left</span></div>' +
        DN_RES.map(dnRow).join(''), { w: 368, cls: 'card gray hidden' }) +
      box('dn-old', 602, 44, 182, 62, 'old server', DN_OLD, 'green hidden') +
      box('dn-new', 602, 128, 182, 62, 'new server', DN_NEW, 'gray hidden') +
      I(P + 'dn-tl', 16, 236, '<div class="hd">when does the old IP go away?</div>', { w: 768, h: 152, cls: 'card gray hidden' }) +
      DN_STALE.map(function (r, k) {
        var w = dnX(dnExp(r)) - DN_TX;
        return I(P + 'dn-ll' + k, 30, DN_LANE[k], r.name, { w: 110, h: 22, cls: P + 'lane hidden' }) +
          I(P + 'dn-lb' + k, DN_TX, DN_LANE[k], 'old IP until ' + dnClock(dnExp(r)), { w: Math.round(w), h: 22, cls: P + 'span amber hidden' });
      }).join('') +
      I(P + 'dn-pl', 30, 336, 'TTL 300 plan', { w: 110, h: 22, cls: P + 'lane hidden' }) +
      I(P + 'dn-pb', DN_TX, 336, '', { w: 4, h: 22, cls: P + 'span green hidden' }) +
      I(P + 'dn-pt', DN_TX + 24, 336, 'old IP for 5 min at most', { h: 22, cls: P + 'lane ' + P + 'ok hidden' }) +
      [0, 6, 12, 18, 24].map(function (h) {
        return I(P + 'dn-x' + h, Math.round(dnX(h * 60)) - 24, 362, dnClock(h * 60), { w: 48, cls: P + 'tick hidden' });
      }).join('') +
      moral('dn-moral', 398, 'Lower the TTL before a move, and keep the old server until every copy can expire'),
    steps: [
      { line: [0, 1, 2, 3], say: 'Brightcart is moving its API to a new server. The A record points to the old IP with a TTL of <b>86400 s</b>: a full day.', run: function (a) {
        a.show(q('dn-auth dn-old dn-new dn-err'));
      }, wait: 2800 },
      { line: [4, 5, 6], say: 'At 10:00 the team changes the record. The <b>authoritative</b> server answers with the new IP at once, and a test from a laptop works.', run: function (a) {
        status(a, 'dn-auth', 'blue', 'A ' + DN_NEW);
        status(a, 'dn-new', 'green', 'serving');
        a.send(P + 'dn-auth', P + 'dn-new', DN_NEW, 'ok');
      }, wait: 2800 },
      { line: 7, say: 'At 10:30 they switch the old server off. Errors jump to <b>' + DN_SHARE + '%</b> of API calls, even though DNS was changed.', run: function (a) {
        status(a, 'dn-old', 'red', 'switched off');
        status(a, 'dn-err', 'red', DN_SHARE + '% fail');
        a.flash(P + 'dn-err', 'shake');
      }, wait: 2800 },
      { line: [8, 9, 10, 11, 12, 13], say: 'Users do not ask the authoritative server. They ask a <b>resolver</b>, and each one keeps its own cached copy. Two still return the <b>old IP</b>.', run: function (a) {
        a.show(P + 'dn-tb');
        DN_RES.forEach(function (r, k) {
          a.later(k * 180, function () { a.show(P + 'dn-r' + k); tone(a, P + 'dn-r' + k, dnStale(r) ? 'red' : 'green'); });
        });
      }, wait: 3200 },
      { line: [11, 12], say: 'ISP B and the mobile carrier fetched the record before 10:00. Their users are 25% + 20% = <b>' + DN_SHARE + '%</b>: exactly the share that fails. The TTL left says when each copy expires.', run: function (a) {
        a.show(P + 'dn-tl');
        DN_STALE.forEach(function (r, k) { a.later(k * 300, function () { a.show(q('dn-ll' + k + ' dn-lb' + k)); }); });
        a.show(q('dn-x0 dn-x6 dn-x12 dn-x18 dn-x24'));
      }, wait: 3200 },
      { line: 14, say: 'Nobody can flush other people’s caches. The quick fix: turn the old server back on as a <b>proxy</b> to the new one until the last copy expires, at <b>' + dnClock(DN_LAST) + '</b> tomorrow.', run: function (a) {
        status(a, 'dn-old', 'amber', 'proxy → new');
        status(a, 'dn-err', 'green', '0% fail');
        a.send(P + 'dn-old', P + 'dn-new', 'proxy', 'ok');
      }, wait: 3200 },
      { line: [15, 16, 17], say: 'The better plan starts a day earlier: lower the TTL to <b>300 s</b>, then wait 86400 s so every long-lived copy is gone.', run: function (a) {
        a.show(P + 'dn-pl');
        a.rm(q('dn-lb0 dn-lb1'), P + 'faint'); a.add(q('dn-lb0 dn-lb1'), P + 'faint');
      }, wait: 3000 },
      { line: [18, 19, 20], say: 'On move day, no copy is older than <b>5 minutes</b>. Keep the old server up for an hour as a safety net, then switch it off.', run: function (a) {
        a.show(q('dn-pb dn-pt'));
      }, wait: 3000 },
      { line: [16, 17, 18], say: 'A TTL is a promise that a copy may live that long. Plan moves around it.', run: function (a) {
        a.show(P + 'dn-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Office VPN: full vs split tunnel ======================= */
  var VP_USERS = 40, VP_LINK = 100, VP_IN = 0.4, VP_OUT = 3.6;    /* people, Mbps, Mbps per person */
  var VP_FULL = Math.round(VP_USERS * (VP_IN + VP_OUT) * 10) / 10;
  var VP_SPLIT = Math.round(VP_USERS * VP_IN * 10) / 10;
  var vpPct = function (m) { return Math.round(m / VP_LINK * 100); };
  /* longest-prefix match over Mika's routes */
  var ip4 = function (s) { return s.split('.').reduce(function (n, o) { return n * 256 + (+o); }, 0); };
  var inNet = function (dst, cidr) {
    var p = cidr.split('/'), len = +p[1], m = len ? Math.pow(2, 32) - Math.pow(2, 32 - len) : 0;
    var and = function (x) { return x - (x % Math.pow(2, 32 - len)); };
    return len === 0 || (m && and(ip4(dst)) === and(ip4(p[0])));
  };
  var VP_WIKI = '10.0.5.20';
  var VP_RT = [['10.0.0.0/16', 'wg0'], ['10.0.5.0/24', 'wlan0'], ['10.0.5.20/32', 'wg0']];
  var vpPick = function (routes) {
    return routes.filter(function (r) { return inNet(VP_WIKI, r[0]); })
      .sort(function (x, y) { return +y[0].split('/')[1] - +x[0].split('/')[1]; })[0];
  };
  var VP_BEFORE = vpPick(VP_RT.slice(0, 2)), VP_AFTER = vpPick(VP_RT);
  if (VP_FULL !== 160 || VP_SPLIT !== 16 || vpPct(VP_FULL) !== 160 || vpPct(VP_SPLIT) !== 16 ||
      VP_BEFORE[1] !== 'wlan0' || VP_AFTER[1] !== 'wg0' || inNet('10.1.0.1', '10.0.0.0/16')) throw new Error('nw-office-vpn: data');
  var vpMeter = function (k, label, mbps, t) {
    return '<div class="' + P + 'meter ' + t + ' hidden" id="' + P + 'vp-m' + k + '"><span class="' + P + 'ml">' + label + '</span>' +
      '<span class="' + P + 'track"><i style="width:' + Math.min(100, vpPct(mbps)) + '%"></i></span>' +
      '<b>' + mbps + ' Mbps · ' + vpPct(mbps) + '%</b></div>';
  };
  var vpRoute = function (r, k) {
    var len = r[0].split('/')[1];
    return '<div class="' + P + 'rt' + (k === 2 ? ' hidden' : '') + '" id="' + P + 'vp-r' + k + '"><span>' + r[0] + '</span><span>dev ' + r[1] + '</span><em>/' + len + '</em></div>';
  };

  S.push({
    level: 'pro', id: 'nw-office-vpn', title: 'Office VPN: Full vs Split Tunnel', pillar: 'VPN', file: 'wg0.conf',
    tag: 'Brightcart’s VPN froze every Monday. A <b>split tunnel</b> fixed the load, then a home network that <b>overlapped</b> the office range broke the wiki.',
    code: [
      '# /etc/wireguard/wg0.conf   (laptop)',
      '[Interface]',
      'Address = 10.99.0.12/32',
      'DNS = 10.0.0.53',
      '[Peer]                 # office gateway',
      'Endpoint = vpn.brightcart.example:51820',
      'AllowedIPs = 0.0.0.0/0       # full tunnel',
      '# every packet -> office -> internet',
      '# Mon 09:00: 40 users x 4.0 Mbps',
      '#   = 160 Mbps on a 100 Mbps uplink',
      'AllowedIPs = 10.0.0.0/16     # split',
      '# only office traffic uses the tunnel',
      '#   load: 40 x 0.4 Mbps = 16 Mbps',
      '# direct traffic skips office firewall:',
      '#   keep DNS in tunnel, protect laptops',
      '$ ip route get 10.0.5.20    # the wiki',
      '# 10.0.5.20 dev wlan0   <- home Wi-Fi!',
      '$ ip route',
      '# 10.0.0.0/16 dev wg0',
      '# 10.0.5.0/24 dev wlan0   (longer wins)',
      'AllowedIPs = 10.0.0.0/16, 10.0.5.20/32',
      '# 10.0.5.20 dev wg0         (/32 wins)'
    ].join('\n'),
    html: svg(
      wire(P + 'vp-wl', 'M 174 138 H 262', { marker: 'none' }) +
      wire(P + 'vp-wt', 'M 388 128 L 476 92', { marker: 'none', cls: 'dashed ' + P + 'tun' }) +
      wire(P + 'vp-ww', 'M 622 90 H 634', { marker: 'none' }) +
      wire(P + 'vp-wh', 'M 549 122 V 195 H 600', { cls: P + 'hair' }) +
      wire(P + 'vp-wd', 'M 388 150 L 600 195', { cls: P + 'dir' })) +
      I(P + 'vp-home', 8, 64, '<span class="region-l">home Wi-Fi · 10.0.5.0/24</span>', { w: 196, h: 144, cls: 'region hidden' }) +
      box('vp-lap', 24, 108, 150, 60, 'Mika’s laptop', 'wg0 10.99.0.12', 'blue hidden') +
      box('vp-net', 262, 108, 126, 60, 'internet', 'public', 'gray hidden') +
      I(P + 'vp-off', 462, 22, '<span class="region-l">office · 10.0.0.0/16</span>', { w: 322, h: 120, cls: 'region hidden' }) +
      box('vp-gw', 476, 58, 146, 64, 'VPN gateway', 'uplink ' + VP_LINK + ' Mbps', 'purple hidden') +
      box('vp-wiki', 634, 58, 140, 64, 'wiki', VP_WIKI, 'gray hidden') +
      box('vp-saas', 600, 166, 184, 58, 'video calls', 'SaaS on the internet', 'gray hidden') +
      I(P + 'vp-load', 16, 230, '<div class="hd">office uplink · Mon 09:00</div>' +
        vpMeter(0, 'full tunnel', VP_FULL, 'red') + vpMeter(1, 'split tunnel', VP_SPLIT, 'green') +
        field('vp-tr', 'trade-off', 'skips the office firewall', true), { w: 384, cls: 'card gray hidden' }) +
      I(P + 'vp-rtc', 412, 230, '<div class="hd">Mika · ip route get ' + VP_WIKI + '</div>' +
        VP_RT.map(vpRoute).join('') +
        field('vp-res', 'chosen', '–'), { w: 372, cls: 'card gray hidden' }) +
      moral('vp-moral', 398, 'Tunnel only what must go to the office, and keep its address range unique'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5], say: 'Brightcart’s ' + VP_USERS + ' staff work from home and reach office apps through a <b>WireGuard VPN</b>. The office uplink is <b>' + VP_LINK + ' Mbps</b>.', run: function (a) {
        a.show(q('vp-home vp-lap vp-net vp-off vp-gw vp-wiki vp-saas'));
        a.draw(q('vp-wl vp-wt vp-ww'));
      }, wait: 2800 },
      { line: [6, 7], say: '<code>AllowedIPs = 0.0.0.0/0</code> is a <b>full tunnel</b>: every packet goes to the office first, even a video call. The call goes in through the uplink and straight out again.', run: function (a) {
        a.draw(P + 'vp-wh');
        status(a, 'vp-saas', 'amber', 'via the office');
        a.send(P + 'vp-lap', P + 'vp-gw', 'video', '');
        a.later(800, function () { a.send(P + 'vp-gw', P + 'vp-saas', 'video', ''); });
      }, wait: 3000 },
      { line: [8, 9], say: 'Monday 09:00: ' + VP_USERS + ' people × 4.0 Mbps = <b>' + VP_FULL + ' Mbps</b> on a ' + VP_LINK + ' Mbps uplink. It runs at ' + vpPct(VP_FULL) + '%, so calls freeze, and so does the wiki.', run: function (a) {
        a.show(q('vp-load vp-m0'));
        status(a, 'vp-gw', 'red', vpPct(VP_FULL) + '% · overloaded');
        a.flash(P + 'vp-gw', 'shake');
      }, wait: 3000 },
      { line: [10, 11], say: 'Only 0.4 Mbps per person is office traffic. A <b>split tunnel</b> sends only 10.0.0.0/16 through wg0; video goes straight to the internet.', run: function (a) {
        a.rm(P + 'vp-wh', 'drawn'); a.draw(P + 'vp-wd');
        status(a, 'vp-saas', 'green', 'direct');
        a.send(P + 'vp-net', P + 'vp-saas', 'video', 'ok');
      }, wait: 3000 },
      { line: 12, say: 'The uplink load drops to ' + VP_USERS + ' × 0.4 = <b>' + VP_SPLIT + ' Mbps</b>, ' + vpPct(VP_SPLIT) + '% of the link.', run: function (a) {
        a.show(P + 'vp-m1');
        status(a, 'vp-gw', 'green', vpPct(VP_SPLIT) + '% · fine');
      }, wait: 2600 },
      { line: [3, 13, 14], say: 'The trade-off: direct traffic no longer passes the office firewall. Keep company DNS (10.0.0.53) inside the tunnel for filtering, and protect each laptop itself.', run: function (a) {
        a.show(P + 'vp-tr');
      }, wait: 3200 },
      { line: [15, 16], say: 'A ticket: Mika cannot open the wiki at <b>' + VP_WIKI + '</b>. <code>ip route get</code> shows the packet leaving on <b>wlan0</b>, the home Wi-Fi, not the tunnel.', run: function (a) {
        a.show(P + 'vp-rtc');
        a.set(P + 'vp-res-v', 'dev ' + VP_BEFORE[1] + ' ✗'); tone(a, P + 'vp-res-v', 'red');
        status(a, 'vp-wiki', 'red', 'unreachable');
        a.send(P + 'vp-lap', [100, 196], VP_WIKI, 'bad');
      }, wait: 3000 },
      { line: [17, 18, 19], say: 'Mika’s home router also uses <b>10.0.5.0/24</b>. A /24 is longer than the VPN’s /16, so the home route wins: <b>longest prefix match</b>.', run: function (a) {
        a.add(P + 'vp-r1', P + 'win'); tone(a, P + 'vp-r1', 'red');
        a.add(P + 'vp-r0', P + 'lose');
      }, wait: 3000 },
      { line: [20, 21], say: 'Fix: add <b>10.0.5.20/32</b> to AllowedIPs. A /32 beats the /24, so the wiki goes back into the tunnel. Long term, give office networks a rare range.', run: function (a) {
        a.rm(P + 'vp-r1', P + 'win'); tone(a, P + 'vp-r1', null); a.add(P + 'vp-r1', P + 'lose');
        a.show(P + 'vp-r2'); a.add(P + 'vp-r2', P + 'win'); tone(a, P + 'vp-r2', 'green');
        a.set(P + 'vp-res-v', 'dev ' + VP_AFTER[1] + ' ✓'); tone(a, P + 'vp-res-v', 'green');
        status(a, 'vp-wiki', 'green', VP_WIKI + ' ✓');
        a.send(P + 'vp-lap', P + 'vp-gw', '/32', 'ok');
        a.later(800, function () { a.send(P + 'vp-gw', P + 'vp-wiki', 'wiki', 'ok'); });
      }, wait: 3200 },
      { line: [10, 20], say: 'Send only office traffic through the tunnel, and pick office ranges that homes rarely use.', run: function (a) {
        a.show(P + 'vp-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. A latency budget for a global API ======================= */
  var LB_KM_MS = 200, LB_DETOUR = 1.5, LB_SRV = 80, LB_BUDGET = 300, LB_NEAR = 10;
  var LB_CITY = [
    { name: 'Frankfurt', km: 6400 },
    { name: 'Tokyo', km: 10800 },
    { name: 'São Paulo', km: 7600 }
  ];
  var lbRtt = function (km) { return 2 * km * LB_DETOUR / LB_KM_MS; };
  /* [setup (TCP + TLS 1.3), request trip, server] for each way of calling the API */
  var LB_MODE = {
    cold: function (r) { return [2 * r, r, LB_SRV]; },
    warm: function (r) { return [0, r, LB_SRV]; },
    edge: function (r) { return [2 * LB_NEAR, LB_NEAR + r, LB_SRV]; }
  };
  var lbTot = function (mode, c) { return sum(LB_MODE[mode](lbRtt(c.km))); };
  var LB_REGION = 3 * LB_NEAR + LB_SRV;
  var LB_OPT = [
    { name: 'as is', worst: Math.max.apply(null, LB_CITY.map(function (c) { return lbTot('cold', c); })), cost: 0 },
    { name: 'edge proxy', worst: Math.max.apply(null, LB_CITY.map(function (c) { return lbTot('edge', c); })), cost: 400 },
    { name: '3 regions', worst: LB_REGION, cost: 4500 }
  ];
  var LB_PICK = LB_OPT.filter(function (o) { return o.worst <= LB_BUDGET; }).sort(function (x, y) { return x.cost - y.cost; })[0];
  var LB_TOKYO = LB_CITY[1], LB_TR = lbRtt(LB_TOKYO.km), LB_LEFT = LB_BUDGET - lbTot('edge', LB_TOKYO);
  var tots = function (mode) { return LB_CITY.map(function (c) { return lbTot(mode, c); }).join(); };
  if (LB_CITY.map(function (c) { return lbRtt(c.km); }).join() !== '96,162,114' || tots('cold') !== '368,566,422' ||
      tots('warm') !== '176,242,194' || tots('edge') !== '206,272,224' || LB_REGION !== 110 ||
      LB_PICK !== LB_OPT[1] || LB_LEFT !== 28 || LB_LEFT - LB_TR >= 0) throw new Error('nw-latency-budget: data');
  var LB_X = 262, LB_PX = 0.8, lbY = function (k) { return 66 + k * 52; };
  var LB_SEG = [['setup: TCP + TLS', 'amber'], ['request trip', 'blue'], ['server', 'green']];
  var lbSeg = function (c, j) { return P + 'lb-s' + c + '-' + j; };
  var lbSet = function (a, mode) {
    LB_CITY.forEach(function (c, k) {
      var segs = LB_MODE[mode](lbRtt(c.km)), t = sum(segs), ok = t <= LB_BUDGET;
      segs.forEach(function (ms, j) {
        a.css(lbSeg(k, j), 'width', (ms * LB_PX).toFixed(1) + 'px');
        a.text(lbSeg(k, j), ms * LB_PX >= 34 ? String(ms) : '');
        a.rm(lbSeg(k, j), P + 'zero'); if (!ms) a.add(lbSeg(k, j), P + 'zero');
      });
      a.set(P + 'lb-t' + k, t + ' ms ' + (ok ? '✓' : '✗'));
      tone(a, P + 'lb-t' + k, ok ? 'green' : 'red');
    });
  };
  var lbOptRow = function (o, k) {
    return '<div class="' + P + 'op hidden" id="' + P + 'lb-o' + k + '"><span>' + o.name + '</span><span>' + o.worst + ' ms</span>' +
      '<span>$' + fmt(o.cost) + '</span><b>' + (o.worst <= LB_BUDGET ? '✓' : '✗') + '</b></div>';
  };

  S.push({
    level: 'pro', id: 'nw-latency-budget', title: 'A Latency Budget for a Global API', pillar: 'Performance', file: 'budget.py', lang: 'python',
    tag: 'Distance sets a floor no server tuning can beat. <b>Count round trips</b> per city, then choose the cheapest design that fits a <b>300 ms</b> budget.',
    code: [
      'KM_PER_MS = 200     # light in fibre',
      'DETOUR = 1.5        # cables detour',
      'SERVER, BUDGET = 80, 300            # ms',
      'def rtt(km):',
      '    return 2 * km * DETOUR / KM_PER_MS',
      'def cold(r):     # TCP + TLS 1.3 + request',
      '    return 3 * r + SERVER',
      'def warm(r):     # connection reused',
      '    return r + SERVER',
      'def edge(r, near=10):  # handshakes nearby',
      '    return 3 * near + r + SERVER',
      'CITIES = {"Frankfurt": 6400,',
      '          "Tokyo": 10800,',
      '          "Sao Paulo": 7600}',
      'for city, km in CITIES.items():',
      '    r = rtt(km)',
      '    print(city, cold(r), warm(r), edge(r))',
      '# Tokyo 566.0 242.0 272.0',
      'OPTIONS = [("as is", 566, 0),',
      '           ("edge proxy", 272, 400),',
      '           ("3 regions", 110, 4500)]',
      'ok = [o for o in OPTIONS if o[1] <= BUDGET]',
      'print(min(ok, key=lambda o: o[2]))',
      '# (\'edge proxy\', 272, 400)',
      '# Tokyo has 300 - 272 = 28 ms left'
    ].join('\n'),
    html:
      I(P + 'lb-org', 16, 14, 'origin: us-east · checkout API', { cls: 'chip purple hidden' }) +
      I(P + 'lb-bud', LB_X + LB_BUDGET * LB_PX, 56, '', { w: 0, h: 148, cls: P + 'bud hidden' }) +
      I(P + 'lb-budl', LB_X + LB_BUDGET * LB_PX + 6, 36, 'budget ' + LB_BUDGET + ' ms', { cls: P + 'budl hidden' }) +
      LB_CITY.map(function (c, k) {
        var y = lbY(k);
        return I(P + 'lb-c' + k, 16, y, '<b>' + c.name + '</b><small id="' + P + 'lb-c' + k + '-s">' + fmt(c.km) + ' km</small>', { w: 236, h: 30, cls: P + 'city hidden' }) +
          I(P + 'lb-b' + k, LB_X, y, range(3).map(function (j) {
            return '<span class="' + P + 'seg ' + LB_SEG[j][1] + '" id="' + lbSeg(k, j) + '" style="width:0"></span>';
          }).join(''), { w: 456, h: 30, cls: P + 'bar ' + P + 'grow hidden' }) +
          I(P + 'lb-t' + k, 722, y + 3, '–', { w: 62, h: 24, cls: P + 'pill gray hidden' });
      }).join('') +
      I(P + 'lb-lg', LB_X, 208, LB_SEG.map(function (s) { return '<span class="' + P + 'key ' + s[1] + '">' + s[0] + '</span>'; }).join(''), { w: 456, cls: P + 'lg hidden' }) +
      I(P + 'lb-phy', 16, 234, '<div class="hd">physics</div>' +
        field('lb-p0', 'light in fibre', LB_KM_MS + ' km/ms') + field('lb-p1', 'cable detour', '× ' + LB_DETOUR) +
        field('lb-p2', 'Tokyo RTT', LB_TR + ' ms'), { w: 300, cls: 'card blue hidden' }) +
      I(P + 'lb-hr', 16, 234, '<div class="hd">Tokyo budget</div>' +
        field('lb-h0', 'used (edge proxy)', lbTot('edge', LB_TOKYO) + ' ms') + field('lb-h1', 'left', LB_LEFT + ' ms') +
        field('lb-h2', '+1 call to us-east', '+' + LB_TR + ' ms ✗'), { w: 300, cls: 'card amber hidden' }) +
      I(P + 'lb-opt', 330, 234, '<div class="hd">options · worst city</div>' +
        '<div class="' + P + 'op ' + P + 'th"><span>design</span><span>cold</span><span>per month</span><b></b></div>' +
        LB_OPT.map(lbOptRow).join(''), { w: 454, cls: 'card gray hidden' }) +
      moral('lb-moral', 398, 'Count the round trips, then move the handshakes close to the user'),
    steps: [
      { line: [2, 11, 12, 13], say: 'Brightcart’s checkout API runs in <b>us-east</b>. The goal: answer within <b>' + LB_BUDGET + ' ms</b> for shoppers in Frankfurt, Tokyo and São Paulo.', run: function (a) {
        a.show(q('lb-org lb-bud lb-budl'));
        LB_CITY.forEach(function (c, k) { a.later(k * 200, function () { a.show(q('lb-c' + k + ' lb-b' + k + ' lb-t' + k)); }); });
      }, wait: 2800 },
      { line: [0, 1, 3, 4], say: 'Physics first: light in fibre covers about <b>200 km per ms</b>, and cables detour about 1.5×. Tokyo is 10,800 km away: RTT = 2 × 10,800 × 1.5 / 200 = <b>' + LB_TR + ' ms</b>.', run: function (a) {
        a.show(P + 'lb-phy');
        LB_CITY.forEach(function (c, k) { a.set(P + 'lb-c' + k + '-s', fmt(c.km) + ' km · RTT ' + lbRtt(c.km)); });
      }, wait: 3400 },
      { line: [5, 6, 14, 15, 16], say: 'A <b>new connection</b> pays TCP (1 RTT) and TLS 1.3 (1 RTT) before the request (1 RTT), plus 80 ms of server time. Cold calls take ' + tots('cold').split(',').join(', ') + ' ms: all over budget.', run: function (a) {
        a.show(P + 'lb-lg');
        lbSet(a, 'cold');
      }, wait: 3400 },
      { line: [7, 8], say: 'On a <b>reused</b> connection only the request trip is left: ' + tots('warm').split(',').join(', ') + ' ms. But every new visitor, and every phone that changes network, starts cold.', run: function (a) {
        lbSet(a, 'warm');
      }, wait: 3200 },
      { line: [9, 10, 17], say: 'Option B: an <b>edge proxy</b> ' + LB_NEAR + ' ms from the user does TCP and TLS nearby and keeps a warm connection to us-east. Cold calls now take ' + tots('edge').split(',').join(', ') + ' ms.', run: function (a) {
        lbSet(a, 'edge');
      }, wait: 3400 },
      { line: [18, 19, 20], say: 'Option C: run the API in <b>three regions</b>. Every city gets ' + LB_REGION + ' ms, but it costs over ten times more and the database must sync across oceans.', run: function (a) {
        a.show(P + 'lb-opt');
        LB_OPT.forEach(function (o, k) { a.later(k * 200, function () { a.show(P + 'lb-o' + k); tone(a, P + 'lb-o' + k, o.worst <= LB_BUDGET ? 'gray' : 'red'); }); });
      }, wait: 3200 },
      { line: [21, 22, 23], say: 'Decide with numbers: keep the designs that meet the budget, then take the cheapest. That is the <b>edge proxy</b>, at $' + LB_OPT[1].cost + ' a month.', run: function (a) {
        a.rm(q('lb-o0 lb-o1 lb-o2'), P + 'win');
        a.add(P + 'lb-o1', P + 'win'); tone(a, P + 'lb-o1', 'green');
      }, wait: 3000 },
      { line: 24, say: 'Budget the rest too: Tokyo has only <b>' + LB_LEFT + ' ms</b> left. One more call to us-east in a row adds ' + LB_TR + ' ms and breaks it, so run extra calls in parallel or cache them.', run: function (a) {
        a.hide(P + 'lb-phy'); a.show(P + 'lb-hr');
      }, wait: 3400 },
      { line: [5, 9], say: 'Distance is fixed. What you control is how many round trips cross it.', run: function (a) {
        a.show(P + 'lb-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'nw-slow-website': {
      facts: [
        ['curl -w timings', '<code>time_namelookup</code>, <code>time_connect</code>, <code>time_appconnect</code>, <code>time_starttransfer</code>, <code>time_total</code>: all measured from the start, so subtract to get phases'],
        ['Round trips per new HTTPS page', 'TCP 1 + TLS 1.2 2 (TLS 1.3: 1) + request 1; each costs one RTT'],
        ['TTFB', 'Time to first byte = one RTT plus the server’s own work'],
        ['Compression', 'gzip or Brotli usually shrinks HTML, CSS, JS and JSON 3–5×; images are already compressed']
      ],
      pitfalls: [
        'Tuning the database first, before measuring where the time actually goes.',
        'Testing only from the office next to the server, where the RTT is tiny.',
        'Reading cumulative curl times as if each one were a separate phase.',
        'Looking at one request: a page that loads 80 files multiplies every round trip.'
      ],
      uses: [
        'The browser DevTools network waterfall shows the same phases for every file.',
        'Synthetic checks run <code>curl -w</code> from several cities every minute and alert on the slowest phase.',
        'Real-user monitoring (the Navigation Timing API) collects these timings from actual visitors.'
      ],
      interview: [
        { q: 'A page is slow only for users far away. Where do you look first?', a: 'At round trips: DNS, TCP, TLS and TTFB all grow with RTT. Fewer round trips (TLS 1.3, keep-alive, HTTP/2 or 3) or a shorter distance (a CDN edge) help more than a faster server.' },
        { q: 'How would you break down the time of one HTTPS request?', a: 'Use <code>curl -w</code> or the browser waterfall: DNS lookup, TCP connect, TLS handshake, waiting for the first byte, and content download. Subtract the cumulative times to get each phase.' },
        { q: 'Why does a CDN make even uncached pages faster?', a: 'The TCP and TLS handshakes happen with a nearby edge over a short RTT, and the edge keeps warm, tuned connections to the origin, so fewer long round trips are paid.' }
      ]
    },
    'nw-dns-outage': {
      facts: [
        ['TTL', 'How many seconds a resolver may keep an answer. dig shows the seconds left in that resolver’s copy'],
        ['No global flush', 'You can only clear caches you run; other resolvers keep their copy until the TTL ends'],
        ['Safe move', 'Lower the TTL at least one old TTL before the change, change, keep the old server for a while, then raise the TTL again'],
        ['Negative caching', 'A “no such name” answer is cached too, for the time set in the zone’s SOA record']
      ],
      pitfalls: [
        'Testing only against the authoritative server or your own laptop, which already sees the new answer.',
        'Lowering the TTL on move day: the old, long copies are already out there.',
        'Switching the old server off at the moment of the change.',
        'Some apps and old clients cache DNS longer than the TTL, so watch traffic to the old IP before you switch it off.'
      ],
      uses: [
        'Data-centre and cloud migrations, and moving a domain to a new hosting provider.',
        'Blue-green switches done in DNS, where a short TTL lets you roll back fast.',
        'Disaster recovery plans that fail over by changing DNS records.'
      ],
      interview: [
        { q: 'You changed an A record an hour ago and some users still reach the old server. Why?', a: 'Their resolvers cached the old answer and may keep it until its TTL runs out. You cannot flush them; keep the old server answering (or forwarding) until the old TTL has passed.' },
        { q: 'How do you plan a DNS cut-over with almost no downtime?', a: 'At least one old TTL in advance, lower the TTL to a few minutes. Change the record, keep both servers working, watch traffic move, switch off the old one, then raise the TTL again.' },
        { q: 'What is the cost of a very low TTL all the time?', a: 'More queries and more lookup latency for users, more load on the authoritative servers, and less protection if the DNS provider has an outage.' }
      ]
    },
    'nw-office-vpn': {
      facts: [
        ['Full tunnel', 'AllowedIPs 0.0.0.0/0: all traffic goes through the office, where it can be inspected, at the cost of uplink capacity and latency'],
        ['Split tunnel', 'Only the office prefixes use the VPN; everything else goes straight to the internet'],
        ['Route choice', 'The longest matching prefix wins, whatever the interface'],
        ['WireGuard AllowedIPs', 'On a client it is both the routing table for the tunnel and the list of source addresses accepted from the peer']
      ],
      pitfalls: [
        'Office networks in common home ranges such as 192.168.0.0/24, 192.168.1.0/24 or 10.0.0.0/24.',
        'Sizing the VPN for average load when everyone connects at 09:00 on Monday.',
        'Split tunnelling without DNS filtering or endpoint protection on the laptops.',
        'Hairpinning video calls through the office, which adds latency and doubles the uplink use.'
      ],
      uses: [
        'Remote work access to internal tools (wiki, Git, databases).',
        'Site-to-site VPNs that join branch offices to a head office or cloud network.',
        'Zero-trust access proxies, which replace the network tunnel with per-app checks.'
      ],
      interview: [
        { q: 'Full tunnel or split tunnel: how do you choose?', a: 'Full tunnel when all traffic must be inspected or must leave from a fixed IP; split tunnel when uplink capacity and latency matter more. With split tunnel, keep DNS and security tools on the device.' },
        { q: 'A remote user cannot reach one office subnet, but others work. What do you check?', a: 'Run <code>ip route get</code> for that address. An overlapping, more specific home or hotel network route often sends the traffic to the local interface instead of the tunnel.' },
        { q: 'How do you avoid address overlap with home networks?', a: 'Number office and cloud networks in rarely used blocks (for example parts of 10.0.0.0/8 or 172.16.0.0/12 away from the defaults), or add specific host routes for key services.' }
      ]
    },
    'nw-latency-budget': {
      facts: [
        ['Speed in fibre', 'About 200,000 km/s, so roughly 1 ms of RTT for every 100 km of straight distance'],
        ['Cold HTTPS call', 'TCP 1 RTT + TLS 1.3 1 RTT + request 1 RTT + server time (TLS 1.2 adds one more RTT; QUIC merges TCP and TLS)'],
        ['Edge termination', 'TCP and TLS end near the user; the edge reuses a warm connection to the origin'],
        ['Budget', 'Split the target (for example p95 300 ms) across network, server and any calls in series']
      ],
      pitfalls: [
        'Measuring from a nearby office and assuming every user sees the same RTT.',
        'Budgeting on averages: the slow, cold requests are the ones that set the p95.',
        'Adding service calls in series: each long-distance call spends another full RTT.',
        'Copying the whole API to more regions when a cheaper edge proxy already meets the budget.'
      ],
      uses: [
        'Choosing cloud regions, CDN or edge products, and where to place databases.',
        'Setting SLOs for APIs used across continents.',
        'Design reviews: counting round trips on the critical path before writing code.'
      ],
      interview: [
        { q: 'What is the lowest possible RTT between Tokyo and Virginia, and why does it matter?', a: 'About 11,000 km each way: at about 200 km/ms in fibre that is over 100 ms RTT even on a straight cable, and real paths are longer. No server optimisation can beat it; only fewer round trips or less distance can.' },
        { q: 'How does an edge proxy cut latency if the data still comes from the origin?', a: 'The TCP and TLS handshakes happen over the short user-to-edge link, and the edge keeps a warm connection to the origin. So only one long round trip remains instead of three.' },
        { q: 'Your request has 28 ms of budget left and needs one more backend call across the ocean. What can you do?', a: 'Run it in parallel with existing work, cache its result near the user, move that data to the same region, or make it asynchronous so it is not on the critical path.' }
      ]
    }
  });
})();
