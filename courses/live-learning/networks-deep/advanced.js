/* Computer Networks Deep Dive track: Advanced lessons (level 'adv').
 * TCP congestion control, path MTU black holes, load balancers, reading a packet capture.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (shell).
 * Every step paints its full end state (kit().paint shows exactly the listed items).
 * Every class and id starts with tnetworksde- (shared pieces in core.css, extras in advanced.css).
 * Numbers on stage come from the fixed data of each lesson, with checks that throw if they drift.
 * All companies and hosts are fictional; addresses use private and documentation ranges. */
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
  /* ======================= 1. TCP congestion control ======================= */
  (function () {
    var k = kit('tnetworksde-a1-'), P = k.P, B = k.B;
    var RTT_MS = 100, MSS = 1460, LINK_MBPS = 100;
    var CW = [10, 20, 40, 80, 40, 41, 42, 43];
    var LOSS = 3;                                      /* loss detected in round 4 */
    var mbps = function (c) { return c * MSS * 8 / (RTT_MS / 1000) / 1e6; };
    var BDP_BYTES = LINK_MBPS * 1e6 / 8 * RTT_MS / 1000;
    var BDP_SEG = Math.ceil(BDP_BYTES / MSS);
    var USE = Math.round(CW[7] / BDP_SEG * 100);
    if (BDP_BYTES !== 1250000 || BDP_SEG !== 857 || mbps(10).toFixed(1) !== '1.2' || mbps(43).toFixed(1) !== '5.0' ||
        mbps(80).toFixed(1) !== '9.3' || USE !== 5 || CW[4] !== CW[LOSS] / 2) throw new Error('tcp-congestion: data drifted');
    var BASE = 330, SCALE = 3, BX = 70, BW = 44, BG = 12;
    var bars = CW.map(function (c, j) {
      return B('b' + j, BX + j * (BW + BG), BASE - c * SCALE, '<div class="tnetworksde-col" style="height:' + c * SCALE + 'px">' + c + '</div>', { w: BW, cls: (j < 4 ? 'blue' : 'green') + ' hidden' }) +
        B('r' + j, BX + j * (BW + BG), BASE + 4, 'RTT ' + (j + 1), { w: BW, cls: 'tnetworksde-axis hidden' });
    }).join('');
    var html = svg(k.W('base', 'M ' + (BX - 10) + ' ' + BASE + ' L 520 ' + BASE, { marker: 'none' }) +
        k.W('ssth', 'M ' + (BX - 10) + ' ' + (BASE - 40 * SCALE) + ' L 520 ' + (BASE - 40 * SCALE), { marker: 'none', cls: 'dashed' })) +
      B('cmd', 30, 14, 'ss -ti · cwnd <b id="tnetworksde-a1-cw">10</b> · rtt ' + RTT_MS + ' ms', { cls: 'chip big blue hidden' }) +
      bars +
      B('loss', BX + LOSS * (BW + BG) - 6, BASE - CW[LOSS] * SCALE - 34, '✕ loss', { cls: 'badge red hidden' }) +
      B('sl', 70, BASE - 40 * SCALE - 22, 'ssthresh 40', { cls: 'label hidden' }) +
      B('speed', 550, 60, '<div class="hd">Speed = cwnd × MSS / RTT</div>' +
        '<div class="field"><i>cwnd 10</i><b>' + mbps(10).toFixed(1) + ' Mbit/s</b></div>' +
        '<div class="field"><i>cwnd 80</i><b>' + mbps(80).toFixed(1) + ' Mbit/s</b></div>' +
        '<div class="field"><i>cwnd 43</i><b>' + mbps(43).toFixed(1) + ' Mbit/s</b></div>', { w: 230, cls: 'card purple hidden' }) +
      B('bdp', 550, 214, '<div class="hd">The pipe (BDP)</div>' + LINK_MBPS + ' Mbit/s × ' + RTT_MS + ' ms = 1.25 MB = <b>' + BDP_SEG + '</b> segments' +
        '<div class="tnetworksde-meter amber" style="--w:' + USE + '%;margin-top:6px"><i></i></div><span class="tnetworksde-small">cwnd 43 fills ' + USE + '%</span>', { w: 230, cls: 'card amber hidden' }) +
      B('algo', 550, 60, '<div class="hd">Algorithms</div><div class="tnetworksde-small"><b>Reno</b>: halve on loss, +1 per RTT<br><b>CUBIC</b> (Linux default): cut to 70%, grow on a cubic curve<br><b>BBR</b>: measures bandwidth and RTT instead of waiting for loss</div>', { w: 230, cls: 'card gray hidden' }) +
      moral(k, 'Throughput ≤ window ÷ RTT · far away needs a big window and few losses');
    k.reg(html);
    var upto = function (n) { var r = ['base']; for (var j = 0; j <= n; j++) r.push('b' + j, 'r' + j); return r.join(' '); };
    S.push({
      level: 'adv', id: 'tcp-congestion', title: 'TCP Congestion Control', pillar: 'Performance', file: 'cwnd.sh',
      tag: 'TCP does not know how fast the path is. It <b>probes</b>: the congestion window doubles every round trip until a loss, then backs off. Speed is window ÷ RTT.',
      code: [
        'ss -ti dst 203.0.113.80',
        '#  cubic cwnd:10 rtt:100 mss:1460',
        '# slow start: cwnd doubles each RTT',
        '#   10 -> 20 -> 40 -> 80',
        '# loss (Reno): halve to 40, +1 per RTT',
        '# speed = cwnd x MSS / RTT',
        '#   10 x 1460 B / 0.1 s = 1.2 Mbit/s',
        '# BDP = 100 Mbit/s x 0.1 s = 1.25 MB',
        '#   = ' + BDP_SEG + ' segments in flight',
        'sysctl net.ipv4.tcp_congestion_control'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'A new connection starts with a <b>congestion window</b> (cwnd) of 10 segments: it may have only 10 unacknowledged segments in flight.', run: function (a) {
          k.paint(a, 'cmd ' + upto(0)); a.text(P('cw'), '10');
        }, wait: 3800 },
        { line: [2, 3], say: '<b>Slow start</b>: every ACK grows the window, so it <b>doubles</b> each round trip: 10, 20, 40. “Slow” only because it starts small.', run: function (a) {
          k.paint(a, 'cmd ' + upto(2)); a.set(P('cw'), '40');
        }, wait: 3800 },
        { line: 3, say: 'Round 4: 80 segments in flight. Somewhere a router queue fills up.', run: function (a) {
          k.paint(a, 'cmd ' + upto(3)); a.set(P('cw'), '80');
        }, wait: 3200 },
        { line: 4, say: 'A packet is <b>dropped</b>. TCP sees duplicate ACKs and reads the loss as a sign of <b>congestion</b>.', run: function (a) {
          k.paint(a, 'cmd ' + upto(3) + ' loss'); a.text(P('cw'), '80');
        }, wait: 3400 },
        { line: 4, say: 'Classic Reno <b>halves</b> the window to 40 and remembers it as <b>ssthresh</b>, the point where slow start stops.', run: function (a) {
          k.paint(a, 'cmd ' + upto(4) + ' loss ssth sl'); a.set(P('cw'), '40');
        }, wait: 3800 },
        { line: 4, say: 'Now <b>congestion avoidance</b>: only +1 segment per round trip: 41, 42, 43. Careful probing for more room.', run: function (a) {
          k.paint(a, 'cmd ' + upto(7) + ' loss ssth sl'); a.set(P('cw'), '43');
        }, wait: 3800 },
        { line: [5, 6], say: 'Speed is <b>window ÷ RTT</b>. 10 segments every 100 ms is only 1.2 Mbit/s; 43 segments is 5.0 Mbit/s, on a 100 Mbit/s link.', run: function (a) {
          k.paint(a, 'cmd ' + upto(7) + ' loss ssth sl speed'); a.text(P('cw'), '43');
        }, wait: 4200 },
        { line: [7, 8], say: 'To fill the link you need a window as big as the <b>bandwidth-delay product</b>: 1.25 MB, or 857 segments. Our window fills just <b>5%</b> of it.', run: function (a) {
          k.paint(a, 'cmd ' + upto(7) + ' loss ssth sl speed bdp'); a.text(P('cw'), '43');
        }, wait: 4400 },
        { line: 9, say: 'Linux uses <b>CUBIC</b> by default (gentler cut, faster regrowth). <b>BBR</b> models bandwidth and RTT instead of waiting for loss.', run: function (a) {
          k.paint(a, 'cmd ' + upto(7) + ' loss ssth sl bdp algo'); a.text(P('cw'), '43');
        }, wait: 4200 },
        { line: 5, say: 'So the same loss costs far more on a <b>long</b> path: bigger RTT, slower window growth, lower speed.', run: function (a) {
          k.paint(a, 'cmd ' + upto(7) + ' loss ssth sl bdp algo moral'); a.text(P('cw'), '43');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Path MTU black holes ======================= */
  (function () {
    var k = kit('tnetworksde-a2-'), P = k.P, B = k.B;
    var ETH = 1500, TUN = 1400, ICMP_H = 8, IP_H = 20, TCP_H = 20;
    var BIG = ETH - ICMP_H - IP_H, OK = TUN - ICMP_H - IP_H, CLAMP = TUN - IP_H - TCP_H;
    if (BIG !== 1472 || OK !== 1372 || CLAMP !== 1360) throw new Error('pmtu-blackhole: data drifted');
    var html = svg(k.W('t1', 'M 180 120 L 260 120', { marker: 'none', cls: 'tnetworksde-tunnel' }) +
        k.W('t2', 'M 430 120 L 470 120', { marker: 'none' }) + k.W('t3', 'M 610 120 L 640 120', { marker: 'none' })) +
      B('cl', 30, 90, '<div class="hd">Office laptop</div>10.8.0.9', { w: 150, cls: 'card blue hidden' }) +
      B('gw', 260, 90, '<div class="hd">VPN gateway</div>tunnel MTU <b>' + TUN + '</b>', { w: 170, cls: 'card amber hidden' }) +
      B('fw', 470, 90, '<div class="hd">Firewall</div><span id="tnetworksde-a2-fwv">drops all ICMP</span>', { w: 140, cls: 'card red hidden' }) +
      B('sv', 640, 90, '<div class="hd">Server</div>10.8.0.5', { w: 140, cls: 'card purple hidden' }) +
      B('tl', 196, 98, 'tunnel', { cls: 'label hidden' }) +
      B('p0', 30, 190, 'SYN 60 B ✓', { cls: 'chip green hidden' }) +
      B('p1', 170, 190, 'GET 320 B ✓', { cls: 'chip green hidden' }) +
      B('p2', 320, 190, 'reply ' + ETH + ' B, DF ✕', { cls: 'chip red hidden' }) +
      B('p3', 520, 190, 'ICMP “too big, MTU ' + TUN + '” ✕', { cls: 'chip red hidden' }) +
      B('hang', 30, 236, 'The page starts, then <b>hangs</b>: the server keeps resending ' + ETH + '-byte packets', { cls: 'label hidden' }) +
      B('pg1', 30, 270, 'ping -M do -s ' + BIG + ' → ' + ETH + ' B: <b>no reply</b>', { cls: 'chip red hidden' }) +
      B('pg2', 30, 310, 'ping -M do -s ' + OK + ' → ' + TUN + ' B: <b>ok</b>', { cls: 'chip green hidden' }) +
      B('fx1', 420, 260, '<div class="hd">Fix 1</div>Allow ICMP “fragmentation needed” (IPv6: Packet Too Big)', { w: 360, cls: 'card green hidden' }) +
      B('fx2', 420, 260, '<div class="hd">Fix 2: MSS clamping</div>The gateway rewrites MSS in each SYN to <b>' + CLAMP + '</b>, so segments fit the tunnel', { w: 360, cls: 'card green hidden' }) +
      moral(k, 'Small packets work, big ones vanish? Think MTU · never block all ICMP');
    k.reg(html);
    var B0 = 'cl gw fw sv tl t1 t2 t3';
    S.push({
      level: 'adv', id: 'pmtu-blackhole', title: 'Path MTU and Black Holes', pillar: 'Debugging', file: 'mtu.sh',
      tag: 'A tunnel shrinks the MTU. If the “packet too big” message is blocked, <b>small requests work and big responses vanish</b>: a path MTU black hole.',
      code: [
        'ping -M do -s ' + BIG + ' 10.8.0.5   # ' + BIG + '+28=' + ETH,
        '#  no reply (message too long)',
        'ping -M do -s ' + OK + ' 10.8.0.5   # ' + OK + '+28=' + TUN,
        '#  64 bytes from 10.8.0.5 ... ok',
        '# path MTU = ' + TUN + ' (VPN overhead)',
        '# reply ' + ETH + ' B with DF -> too big',
        '# gateway: ICMP "frag needed, ' + TUN + '"',
        '# firewall drops ICMP -> black hole',
        'iptables -t mangle -A FORWARD -p tcp \\',
        '  --tcp-flags SYN,RST SYN \\',
        '  -j TCPMSS --clamp-mss-to-pmtu'
      ].join('\n'),
      html: html,
      steps: [
        { line: 4, say: 'An office laptop reaches a server through a <b>VPN tunnel</b>. The tunnel adds its own headers, so it carries packets of at most <b>1400 bytes</b>, not 1500.', run: function (a) {
          k.paint(a, B0); a.text(P('fwv'), 'drops all ICMP'); k.tone(a, 'fw', 'red');
        }, wait: 4000 },
        { line: 4, say: 'The TCP handshake uses tiny packets, so it <b>works</b>. So does the small GET request.', run: function (a) {
          k.paint(a, B0 + ' p0 p1'); a.text(P('fwv'), 'drops all ICMP'); k.tone(a, 'fw', 'red');
          a.send(P('cl'), P('sv'), 'SYN'); a.later(800, function () { a.send(P('cl'), P('sv'), 'GET'); });
        }, wait: 3800 },
        { line: 5, say: 'The server answers with full <b>1500-byte</b> packets, marked <b>DF</b> (do not fragment). At the gateway they are too big for the tunnel: <b>dropped</b>.', run: function (a) {
          k.paint(a, B0 + ' p0 p1 p2'); a.text(P('fwv'), 'drops all ICMP'); k.tone(a, 'fw', 'red');
          a.send(P('sv'), P('gw'), '1500 B', 'bad');
        }, wait: 4200 },
        { line: 6, say: 'The gateway does the right thing: it sends an ICMP <b>“fragmentation needed, MTU 1400”</b> back to the server. This is how Path MTU Discovery works.', run: function (a) {
          k.paint(a, B0 + ' p0 p1 p2 p3'); a.text(P('fwv'), 'drops all ICMP'); k.tone(a, 'fw', 'red');
          a.send(P('gw'), P('fw'), 'ICMP too big');
        }, wait: 4200 },
        { line: 7, say: 'But someone set the firewall to <b>drop all ICMP</b> “for security”. The server never learns, keeps resending 1500-byte packets, and the page <b>hangs</b>.', run: function (a) {
          k.paint(a, B0 + ' p0 p1 p2 p3 hang'); a.text(P('fwv'), 'drops all ICMP'); k.tone(a, 'fw', 'red'); a.flash(P('fw'));
        }, wait: 4400 },
        { line: [0, 1], say: 'Test it: <code>ping -M do</code> forbids fragmenting. 1472 bytes of data + 8 (ICMP) + 20 (IP) = 1500: <b>no reply</b>.', run: function (a) {
          k.paint(a, B0 + ' p0 p1 p2 p3 hang pg1'); a.text(P('fwv'), 'drops all ICMP'); k.tone(a, 'fw', 'red');
        }, wait: 4200 },
        { line: [2, 3, 4], say: '1372 + 28 = 1400 bytes: <b>ok</b>. The path MTU is 1400. Search between the two numbers to find it exactly.', run: function (a) {
          k.paint(a, B0 + ' p0 p1 p2 p3 hang pg1 pg2'); a.text(P('fwv'), 'drops all ICMP'); k.tone(a, 'fw', 'red');
        }, wait: 4000 },
        { line: 7, say: 'Fix 1: let ICMP <b>“fragmentation needed”</b> through (in IPv6, “Packet Too Big”; IPv6 routers never fragment, so it is essential).', run: function (a) {
          k.paint(a, B0 + ' p0 p1 pg1 pg2 fx1'); a.text(P('fwv'), 'allows ICMP type 3/4'); k.tone(a, 'fw', 'green');
        }, wait: 4200 },
        { line: [8, 9, 10], say: 'Fix 2: <b>MSS clamping</b>. The gateway rewrites the MSS in every SYN to 1400 − 40 = <b>1360</b>, so the server never sends a segment too big for the tunnel.', run: function (a) {
          k.paint(a, B0 + ' p0 p1 pg1 pg2 fx2'); a.text(P('fwv'), 'allows ICMP type 3/4'); k.tone(a, 'fw', 'green');
          a.send(P('gw'), P('sv'), 'MSS ' + CLAMP, 'ok');
        }, wait: 4400 },
        { line: 5, say: 'Remember the symptom: <b>connects, small things work, big transfers stall</b>. That pattern means MTU.', run: function (a) {
          k.paint(a, B0 + ' p0 p1 pg1 pg2 fx2 moral'); a.text(P('fwv'), 'allows ICMP type 3/4'); k.tone(a, 'fw', 'green');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Load balancers ======================= */
  (function () {
    var k = kit('tnetworksde-a3-'), P = k.P, B = k.B;
    var CONN = [12, 9, 15];
    var PICK = CONN.indexOf(Math.min.apply(null, CONN));
    var HC_INT = 10, HC_FAIL = 3, DETECT = HC_INT * HC_FAIL;
    if (PICK !== 1 || DETECT !== 30) throw new Error('load-balancers: data drifted');
    var html = svg(k.W('wc', 'M 170 175 L 290 175') + k.W('w0', 'M 470 165 L 560 80') + k.W('w1', 'M 470 175 L 560 175') +
        k.W('w2', 'M 470 185 L 560 270') + k.W('wcdn', 'M 380 215 L 380 290')) +
      B('cl', 30, 145, '<div class="hd">Client</div>198.51.100.7', { w: 140, cls: 'card blue hidden' }) +
      B('lb', 290, 135, '<div class="hd">Load balancer</div><b id="tnetworksde-a3-mode">L4 · TCP</b><div class="tnetworksde-small" id="tnetworksde-a3-note">sees IPs and ports only</div>', { w: 180, cls: 'card purple hidden' }) +
      CONN.map(function (c, j) {
        return B('b' + j, 560, 50 + j * 95, '<div class="hd">api-' + (j + 1) + '</div><span class="tnetworksde-small">conns <b id="tnetworksde-a3-c' + j + '">' + c + '</b> · <span id="tnetworksde-a3-h' + j + '">healthy</span></span>', { w: 200, cls: 'card green hidden' });
      }).join('') +
      B('cdn', 290, 290, '<div class="hd">/img/* → object storage</div>', { w: 262, cls: 'card amber hidden' }) +
      B('xff', 30, 230, 'X-Forwarded-For: 198.51.100.7', { cls: 'chip amber hidden' }) +
      B('hash', 30, 40, 'hash(src IP, src port, dst IP, dst port) → backend', { cls: 'chip gray hidden' }) +
      B('hc', 30, 40, 'GET /healthz every ' + HC_INT + ' s · ' + HC_FAIL + ' fails → out', { cls: 'chip gray hidden' }) +
      B('drain', 30, 300, '<div class="hd">Draining api-1</div><span class="tnetworksde-small">no new connections; open ones may finish (AWS default delay: 300 s)</span>', { w: 250, cls: 'card gray hidden' }) +
      moral(k, 'L4 moves connections · L7 reads requests · health checks and draining keep deploys quiet');
    k.reg(html);
    var B0 = 'cl lb b0 b1 b2 wc w0 w1 w2';
    /* health keys -> label and tone (labels are translated, keys never are) */
    var HL = { ok: 'healthy', fail: 'failing 3/3', out: 'out of service', drain: 'draining' };
    var HT = { ok: 'green', fail: 'amber', out: 'red', drain: 'amber' };
    var state = function (a, conns, health) {
      for (var j = 0; j < 3; j++) {
        a.text(P('c' + j), '' + conns[j]); a.text(P('h' + j), HL[health[j]]);
        k.tone(a, 'b' + j, HT[health[j]]);
      }
    };
    var mode = function (a, l7) {
      a.text(P('mode'), l7 ? 'L7 · HTTP' : 'L4 · TCP');
      a.text(P('note'), l7 ? 'ends TLS, reads each request' : 'sees IPs and ports only');
    };
    var H = ['ok', 'ok', 'ok'];
    var AFTER = CONN.slice(); AFTER[PICK] += 1;
    S.push({
      level: 'adv', id: 'load-balancers', title: 'Load Balancers: L4, L7 and Health Checks', pillar: 'Scale', file: 'lb.sh',
      tag: 'A load balancer spreads traffic and hides failures. <b>L4</b> moves whole connections; <b>L7</b> reads each HTTP request. Health checks and draining decide who gets traffic.',
      code: [
        '# L4 (TCP): pick a backend per connection',
        '#   hash of the 4-tuple, TLS passes through',
        '# L7 (HTTP): ends TLS, reads the request',
        '#   /api/* -> api pool  /img/* -> storage',
        '#   adds X-Forwarded-For: 198.51.100.7',
        '# least connections: 12 / 9 / 15 -> api-2',
        'curl -s http://10.0.2.13:8080/healthz',
        '# every ' + HC_INT + ' s; ' + HC_FAIL + ' fails -> out (' + DETECT + ' s)',
        '# deploy: drain, then stop the old task'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'An <b>L4</b> load balancer sees only addresses and ports. It picks a backend once per <b>connection</b>, for example by hashing the 4-tuple.', run: function (a) {
          k.paint(a, B0 + ' hash'); mode(a, false); state(a, CONN, H);
          a.send(P('cl'), P('lb'), 'TCP SYN'); a.later(750, function () { a.send(P('lb'), P('b2'), 'whole conn'); });
        }, wait: 4200 },
        { line: 1, say: 'L4 is fast and protocol-agnostic, and TLS can pass straight through. But it cannot see URLs, cookies or headers.', run: function (a) {
          k.paint(a, B0 + ' hash'); mode(a, false); state(a, CONN, H);
        }, wait: 3800 },
        { line: [2, 3], say: 'An <b>L7</b> load balancer ends TLS and reads each <b>request</b>. It can route by path: /api to the API pool, /img to object storage.', run: function (a) {
          k.paint(a, B0 + ' cdn wcdn'); mode(a, true); state(a, CONN, H);
          a.send(P('lb'), P('cdn'), '/img/logo.png');
        }, wait: 4200 },
        { line: 4, say: 'Backends now see the <b>load balancer’s</b> IP as the source. The real client address travels in the <b>X-Forwarded-For</b> header; log that one.', run: function (a) {
          k.paint(a, B0 + ' cdn wcdn xff'); mode(a, true); state(a, CONN, H); a.flash(P('xff'));
        }, wait: 4200 },
        { line: 5, say: '<b>Least connections</b>: the next request goes to the backend with the fewest open connections. api-2 has 9, so it gets it.', run: function (a) {
          k.paint(a, B0 + ' cdn wcdn xff'); mode(a, true); state(a, AFTER, H); a.flash(P('c' + PICK));
          a.send(P('lb'), P('b' + PICK), 'GET /api/orders', 'ok');
        }, wait: 4000 },
        { line: [6, 7], say: 'Every 10 s the load balancer calls <b>/healthz</b> on each backend. api-3 starts failing: 1, 2, 3 failures in a row.', run: function (a) {
          k.paint(a, B0 + ' cdn wcdn hc'); mode(a, true); state(a, AFTER, ['ok', 'ok', 'fail']);
        }, wait: 4200 },
        { line: 7, say: 'After 3 × 10 = <b>30 s</b> api-3 is marked unhealthy and gets <b>no new traffic</b>. Users see errors only in that window, so tune the numbers.', run: function (a) {
          k.paint(a, B0 + ' cdn wcdn hc'); mode(a, true); state(a, [AFTER[0], AFTER[1], 0], ['ok', 'ok', 'out']);
          a.rm(P('w2'), 'drawn');
        }, wait: 4400 },
        { line: 8, say: 'Deploys use <b>draining</b>: api-1 takes no new connections, but open requests may finish before it stops. No cut-off uploads.', run: function (a) {
          k.paint(a, B0 + ' cdn wcdn drain'); mode(a, true); state(a, [3, AFTER[1], 0], ['drain', 'ok', 'out']);
          a.rm(P('w2'), 'drawn');
        }, wait: 4400 },
        { line: 2, say: 'Choose L4 for raw TCP and speed, L7 for HTTP routing; both need <b>health checks</b> that test what users need.', run: function (a) {
          k.paint(a, B0 + ' cdn wcdn drain moral'); mode(a, true); state(a, [3, AFTER[1], 0], ['drain', 'ok', 'out']);
          a.rm(P('w2'), 'drawn');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 4. Reading a packet capture ======================= */
  (function () {
    var k = kit('tnetworksde-a4-'), P = k.P, B = k.B;
    var ROWS = [
      [0.000, 'C>S', 'S', 'seq 0'],
      [0.041, 'S>C', 'S.', 'seq 0 ack 1'],
      [0.041, 'C>S', '.', 'ack 1'],
      [0.042, 'C>S', 'P.', 'seq 1:518'],
      [0.083, 'S>C', '.', 'ack 518'],
      [0.090, 'S>C', '.', 'seq 1:1449'],
      [0.091, 'C>S', '.', 'ack 1449'],
      [0.092, 'S>C', 'P.', 'seq 2897:4345'],
      [0.092, 'C>S', '.', 'ack 1449 sack 2897:4345'],
      [0.302, 'S>C', '.', 'seq 1449:2897'],
      [0.302, 'C>S', '.', 'ack 4345']
    ];
    var ms = function (t) { return Math.round(t * 1000); };
    var RTT = ms(ROWS[1][0] - ROWS[0][0]), REQ = 518 - 1, SEG = 1449 - 1, GAP = ms(ROWS[9][0] - ROWS[7][0]);
    if (RTT !== 41 || REQ !== 517 || SEG !== 1448 || GAP !== 210) throw new Error('packet-capture: data drifted');
    var html = svg() +
      B('cmd', 30, 10, "tcpdump -ni eth0 'tcp port 443'", { cls: 'chip blue hidden' }) +
      ROWS.map(function (r, j) {
        return B('r' + j, 30, 48 + j * 27, '<span class="tnetworksde-t">' + r[0].toFixed(3) + '</span><span class="tnetworksde-d">' + r[1] + '</span><span class="tnetworksde-f">[' + r[2] + ']</span>' + r[3], { w: 440, cls: 'tnetworksde-pkt gray hidden' });
      }).join('') +
      B('note', 490, 48, '<div class="hd" id="tnetworksde-a4-nh">Handshake</div><div class="tnetworksde-small" id="tnetworksde-a4-nb">-</div>', { w: 290, cls: 'card blue hidden' }) +
      B('tags', 490, 230, '<div class="hd">Wireshark would say</div><div class="tnetworksde-small">TCP Previous segment not captured<br>TCP Dup ACK<br>TCP Retransmission</div>', { w: 290, cls: 'card amber hidden' }) +
      moral(k, 'Read a capture by its numbers: RTT, gaps in seq, dup ACKs, retransmissions');
    k.reg(html);
    var NOTES = [
      ['Handshake', 'SYN at 0.000, SYN-ACK at 0.041: the round trip to the server is <b>' + RTT + ' ms</b>.'],
      ['Request', 'seq 1:518 = <b>' + REQ + ' bytes</b> sent; the server’s ack 518 means “all received”.'],
      ['First data', '1:1449 = <b>' + SEG + ' bytes</b>: MSS 1460 minus 12 bytes of TCP timestamp option.'],
      ['A gap', 'Next comes 2897:4345. Bytes <b>1449–2897 are missing</b>: lost on the way.'],
      ['Dup ACK + SACK', 'The client acks 1449 again and adds <b>SACK 2897:4345</b>: “I have the later part”.'],
      ['Retransmission', 'The missing bytes arrive <b>' + GAP + ' ms</b> later, after a timeout: 5× the RTT for one lost packet.'],
      ['Complete', 'ack 4345: everything has arrived. One loss in this capture, and it cost ' + GAP + ' ms.']
    ];
    var note = function (a, n, tone) { a.text(P('nh'), NOTES[n][0]); a.text(P('nb'), NOTES[n][1]); k.tone(a, 'note', tone); };
    var upto = function (n) { var r = []; for (var j = 0; j <= n; j++) r.push('r' + j); return r.join(' '); };
    var mark = function (a, rows, t) {
      for (var j = 0; j < ROWS.length; j++) k.tone(a, 'r' + j, 'gray');
      rows.forEach(function (j) { k.tone(a, 'r' + j, t); });
    };
    S.push({
      level: 'adv', id: 'packet-capture', title: 'Reading a Packet Capture', pillar: 'Debugging', file: 'capture.sh',
      tag: 'When logs disagree, the packets decide. A capture shows the <b>RTT</b>, every <b>gap</b> in the byte stream and every <b>retransmission</b>, if you read the numbers.',
      code: [
        "tcpdump -ni eth0 -w cap.pcap 'tcp port 443'",
        '0.000 C>S [S]  seq 0',
        '0.041 S>C [S.] seq 0 ack 1',
        '0.041 C>S [.]  ack 1',
        '0.042 C>S [P.] seq 1:518',
        '0.083 S>C [.]  ack 518',
        '0.090 S>C [.]  seq 1:1449',
        '0.091 C>S [.]  ack 1449',
        '0.092 S>C [P.] seq 2897:4345',
        '0.092 C>S [.]  ack 1449 sack 2897:4345',
        '0.302 S>C [.]  seq 1449:2897',
        '0.302 C>S [.]  ack 4345'
      ].join('\n'),
      html: html,
      steps: [
        { line: 0, say: 'Capture on the client with <b>tcpdump</b> (or open the file in Wireshark). Flags: <b>S</b> = SYN, <b>.</b> = ACK, <b>P</b> = push, <b>F</b> = FIN, <b>R</b> = reset.', run: function (a) {
          k.paint(a, 'cmd'); mark(a, [], 'gray');
        }, wait: 4200 },
        { line: [1, 2, 3], say: 'The handshake. SYN at 0.000, SYN-ACK at 0.041: the <b>RTT is 41 ms</b>. Keep that number; everything else is measured against it.', run: function (a) {
          k.paint(a, 'cmd note ' + upto(2)); mark(a, [0, 1, 2], 'blue'); note(a, 0, 'blue');
        }, wait: 4200 },
        { line: [4, 5], say: 'The client sends bytes 1 to 517 (tcpdump shows <b>relative</b> sequence numbers). ack 518 means the server has them all.', run: function (a) {
          k.paint(a, 'cmd note ' + upto(4)); mark(a, [3, 4], 'green'); note(a, 1, 'green');
        }, wait: 4000 },
        { line: [6, 7], say: 'The first response segment carries <b>1448 bytes</b>: the 1460 MSS minus a 12-byte timestamp option. The client acks it.', run: function (a) {
          k.paint(a, 'cmd note ' + upto(6)); mark(a, [5, 6], 'green'); note(a, 2, 'green');
        }, wait: 4000 },
        { line: 8, say: 'The next segment starts at <b>2897</b>, not 1449. Bytes 1449–2897 never arrived: a packet was <b>lost</b> between server and client.', run: function (a) {
          k.paint(a, 'cmd note ' + upto(7)); mark(a, [7], 'red'); note(a, 3, 'red');
        }, wait: 4200 },
        { line: 9, say: 'The client repeats <b>ack 1449</b> (a duplicate ACK) and adds <b>SACK</b>: “I have 2897–4345, send me only the hole.”', run: function (a) {
          k.paint(a, 'cmd note ' + upto(8)); mark(a, [7], 'red'); k.tone(a, 'r8', 'amber'); note(a, 4, 'amber');
        }, wait: 4200 },
        { line: 10, say: 'The hole is filled at 0.302, <b>210 ms</b> later, after a retransmission timeout (Linux waits at least 200 ms). One lost packet cost five RTTs.', run: function (a) {
          k.paint(a, 'cmd note ' + upto(9)); mark(a, [7], 'red'); k.tone(a, 'r8', 'amber'); k.tone(a, 'r9', 'purple'); note(a, 5, 'purple');
        }, wait: 4400 },
        { line: 11, say: '<b>ack 4345</b>: the client now has every byte, so it acks all of it at once.', run: function (a) {
          k.paint(a, 'cmd note ' + upto(10)); mark(a, [10], 'green'); k.tone(a, 'r7', 'red'); k.tone(a, 'r8', 'amber'); k.tone(a, 'r9', 'purple'); note(a, 6, 'green');
        }, wait: 3800 },
        { line: [8, 9, 10], say: 'Wireshark marks the same three events for you: previous segment not captured, dup ACK, retransmission. Now you know what they mean.', run: function (a) {
          k.paint(a, 'cmd note tags ' + upto(10)); mark(a, [10], 'green'); k.tone(a, 'r7', 'red'); k.tone(a, 'r8', 'amber'); k.tone(a, 'r9', 'purple'); note(a, 6, 'green');
        }, wait: 4200 },
        { line: 0, say: 'Many retransmissions point to loss on the path; resets point to a closed port or a middlebox; long gaps with no loss point to the <b>app</b>.', run: function (a) {
          k.paint(a, 'cmd note tags moral ' + upto(10)); mark(a, [10], 'green'); k.tone(a, 'r7', 'red'); k.tone(a, 'r8', 'amber'); k.tone(a, 'r9', 'purple'); note(a, 6, 'green');
        }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tcp-congestion': {
      facts: [
        ['Initial window', 'Modern stacks start with cwnd = 10 segments (RFC 6928)'],
        ['Slow start', 'cwnd grows by about one segment per ACK, so it doubles every RTT until ssthresh or a loss'],
        ['Throughput limit', 'At most min(cwnd, receive window) ÷ RTT'],
        ['BDP', 'Bandwidth × RTT: the bytes that must be in flight to fill the link'],
        ['Algorithms', 'Reno (halve on loss), CUBIC (Linux default, β = 0.7), BBR (model-based, from Google)']
      ],
      pitfalls: ['Expecting full link speed on short transfers: they finish while still in slow start.', 'Small socket buffers on long, fast links: the receive window caps throughput below the BDP.', 'Testing speed on a LAN and assuming the same across an ocean.'],
      uses: ['Explaining why a Tokyo office downloads slowly from a US region even on a fast line.', 'Choosing BBR for servers that send over long, lossy paths.', 'Reading <code>ss -ti</code> (cwnd, rtt, retrans) on a busy server.'],
      interview: [
        { q: 'A 1 Gbit/s link has 200 ms RTT. How big must the window be to fill it?', a: 'BDP = 1e9 bit/s × 0.2 s = 200 Mbit = 25 MB in flight. Without window scaling and large buffers you cannot reach full speed.' },
        { q: 'Why does a single loss hurt more on a long path?', a: 'The window is cut and regrows one round trip at a time. With a large RTT each round trip is long, so recovery takes more seconds and the average speed drops.' }
      ]
    },
    'pmtu-blackhole': {
      facts: [
        ['PMTUD', 'Path MTU Discovery: send with DF set; routers reply ICMP “fragmentation needed” (IPv4 type 3 code 4) with the next-hop MTU'],
        ['IPv6', 'Routers never fragment; they send ICMPv6 Packet Too Big, so blocking it breaks IPv6'],
        ['ping test', '<code>ping -M do -s N</code>: N + 28 bytes (8 ICMP + 20 IP) must fit the path MTU'],
        ['MSS clamping', 'A middlebox rewrites the MSS option in SYN packets so segments fit (iptables TCPMSS)'],
        ['Typical overheads', 'Tunnels such as IPsec, WireGuard, GRE and VXLAN all reduce the usable MTU']
      ],
      pitfalls: ['Blocking all ICMP “for security”: it breaks PMTUD and makes problems silent.', 'Testing only with ping defaults (56 bytes), which always fit.', 'Raising the MTU on one side only (jumbo frames) without the whole path supporting it.'],
      uses: ['Debugging VPN users whose web pages half-load.', 'Setting MTU on cloud VPN and container overlay networks.'],
      interview: [
        { q: 'SSH connects but hangs when you run a command with long output. What do you suspect?', a: 'A path MTU black hole: small packets pass, full-size ones are dropped and the ICMP “too big” reply is blocked. Test with ping -M do at different sizes, then allow the ICMP or clamp the MSS.' },
        { q: 'What does MSS clamping change?', a: 'The MSS option in TCP SYN packets, so both ends agree to send segments small enough for the smallest MTU on the path.' }
      ]
    },
    'load-balancers': {
      facts: [
        ['L4', 'Balances TCP/UDP connections by address and port (for example AWS NLB); can pass TLS through'],
        ['L7', 'Terminates HTTP(S), routes by host, path or header (for example AWS ALB, nginx, Envoy)'],
        ['Algorithms', 'Round robin, least connections, consistent hashing (keeps a client on the same backend)'],
        ['Health checks', 'Interval × unhealthy threshold = time to detect a dead backend'],
        ['Draining', 'Stop new traffic, let in-flight requests finish (AWS target groups: deregistration delay, default 300 s)']
      ],
      pitfalls: ['A health check that only returns 200 from the web server while the database is down.', 'Logging the load balancer’s IP instead of X-Forwarded-For.', 'Trusting X-Forwarded-For from anyone: only trust it when set by your own proxy.', 'Sticky sessions that pile users onto one backend.'],
      uses: ['Blue/green and rolling deploys without dropped requests.', 'Routing /api and static files to different services.'],
      interview: [
        { q: 'When would you choose an L4 load balancer over L7?', a: 'For non-HTTP protocols, very high connection rates or low latency, when you need the client IP preserved, or when TLS must end at the backend.' },
        { q: 'A deploy causes a burst of 502s. What do you check?', a: 'That old instances are drained before they stop, that new ones pass health checks before getting traffic, and that keep-alive timeouts on backends are longer than the load balancer’s idle timeout.' }
      ]
    },
    'packet-capture': {
      facts: [
        ['tcpdump flags', '[S] SYN, [S.] SYN-ACK, [.] ACK, [P.] push+ACK, [F.] FIN, [R] reset'],
        ['Relative numbers', 'tcpdump and Wireshark show sequence numbers relative to the first one (use -S for absolute)'],
        ['SACK', 'Selective ACK lets the receiver report blocks it already has, so only holes are resent'],
        ['RTO', 'Retransmission timeout; Linux uses a minimum of 200 ms'],
        ['Capture filters', '<code>tcpdump -ni eth0 host 203.0.113.80 and port 443 -w cap.pcap</code>; open the file in Wireshark']
      ],
      pitfalls: ['Capturing on a busy server without a filter and filling the disk.', 'Capturing only one side: where you capture decides what “lost” looks like.', 'Forgetting that TLS hides the HTTP content: you still see timing, sizes and flags.', 'Sharing captures with customer data in them without permission.'],
      uses: ['Proving whether a delay is in the network or the application.', 'Finding resets sent by a firewall or load balancer.', 'Checking retransmission rates on a link a vendor says is “fine”.'],
      interview: [
        { q: 'How do you get the RTT from a capture taken on the client?', a: 'Time between the client’s SYN and the server’s SYN-ACK (or between a data segment and its ACK).' },
        { q: 'You see many retransmissions to one server only. What next?', a: 'Check the path to that server (mtr for loss per hop), its interface errors and queue drops, and whether a middlebox drops certain packets, such as large ones.' }
      ]
    }
  });
})();
