/* Computer Networks Deep Dive track: Intermediate lessons (level 'mid').
 * TLS 1.3, HTTP/1.1 vs HTTP/2 vs HTTP/3, timing a request with curl, NAT and stateful firewalls.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (shell).
 * Every step paints its full end state (kit().paint shows exactly the listed items).
 * Every class and id starts with tnetworksde- (shared pieces in core.css, extras in intermediate.css).
 * Numbers on stage come from the fixed data of each lesson, with checks that throw if they drift.
 * All companies and hosts are fictional; addresses use documentation ranges and .example names. */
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

  /* ======================= 1. TLS 1.3 handshake ======================= */
  (function () {
    var k = kit('tnetworksde-m1-'), P = k.P, B = k.B;
    var RTT = 40;
    var T13 = RTT + RTT, T12 = RTT + 2 * RTT;
    if (T13 !== 80 || T12 !== 120) throw new Error('tls13-handshake: data drifted');
    var CX = 120, SX = 680;
    var arr = function (id, from, y0, y1) {
      var a0 = from === 'c' ? CX : SX, a1 = from === 'c' ? SX : CX;
      return k.W(id, 'M ' + a0 + ' ' + y0 + ' L ' + a1 + ' ' + y1);
    };
    var tag = function (id, y, text, tone) { return B(id, 190, y, text, { cls: 'tnetworksde-tag ' + tone + ' hidden' }); };
    var html = svg(
        k.W('lc', 'M ' + CX + ' 70 L ' + CX + ' 285', { marker: 'none', cls: 'dashed' }) +
        k.W('ls', 'M ' + SX + ' 70 L ' + SX + ' 285', { marker: 'none', cls: 'dashed' }) +
        arr('tcp1', 'c', 82, 94) + arr('tcp2', 's', 98, 110) +
        arr('ch', 'c', 132, 150) + arr('sh', 's', 172, 190) + arr('fin', 'c', 212, 230) + arr('rsp', 's', 252, 270) +
        k.W('c01', 'M 250 322 L 300 322') + k.W('c12', 'M 500 322 L 550 322')) +
      B('cl', 30, 8, '<div class="hd">Browser</div><span class="tnetworksde-small">key: <b id="tnetworksde-m1-ck">none</b></span>', { w: 180, cls: 'card blue hidden' }) +
      B('sv', 590, 8, '<div class="hd">shop.example.com</div><span class="tnetworksde-small">key: <b id="tnetworksde-m1-sk">none</b></span>', { w: 190, cls: 'card purple hidden' }) +
      B('clock', 330, 14, 'time: <b id="tnetworksde-m1-t">0</b> ms', { cls: 'chip big amber hidden' }) +
      tag('ttcp', 80, 'TCP handshake · 1 RTT', 'gray') +
      tag('tch', 128, 'ClientHello · SNI · key share · cipher list', 'blue') +
      tag('tsh', 168, 'ServerHello · key share + {Certificate, Verify, Finished}', 'purple') +
      tag('tfin', 208, '{Finished} + {GET /}', 'green') +
      tag('trsp', 248, '{200 OK + page}', 'green') +
      B('lk', 30, 286, '<div class="hd">Leaf</div>shop.example.com', { w: 220, cls: 'card gray hidden' }) +
      B('li', 300, 286, '<div class="hd">Intermediate CA</div>Example Issuing CA', { w: 200, cls: 'card gray hidden' }) +
      B('lr', 550, 286, '<div class="hd">Root CA</div>in the trust store', { w: 220, cls: 'card gray hidden' }) +
      B('ok', 30, 354, 'name ✓ · dates ✓ · signatures ✓ · Verify return code: 0', { cls: 'chip green hidden' }) +
      B('cmp', 30, 296, '<div class="hd">Time before the first request byte (RTT ' + RTT + ' ms)</div>' +
        '<div class="tnetworksde-row" style="margin-top:4px"><span class="tnetworksde-lane">TLS 1.3</span><span class="tnetworksde-bar green" style="width:' + T13 * 3 + 'px">' + T13 + ' ms</span></div>' +
        '<div class="tnetworksde-row" style="margin-top:4px"><span class="tnetworksde-lane">TLS 1.2</span><span class="tnetworksde-bar amber" style="width:' + T12 * 3 + 'px">' + T12 + ' ms</span></div>', { w: 520, cls: 'card gray hidden' }) +
      moral(k, 'TLS 1.3: one round trip agrees keys, proves identity and encrypts the rest');
    k.reg(html);
    var B0 = 'cl sv clock lc ls tcp1 tcp2 ttcp';
    var keys = function (a, on) {
      a.text(P('ck'), on ? 'shared secret' : 'none'); a.text(P('sk'), on ? 'shared secret' : 'none');
      k.tone(a, 'ck sk', ''); if (on) a.add(P('ck sk'), 'tnetworksde-good');
      if (!on) a.rm(P('ck sk'), 'tnetworksde-good');
    };
    var chain = function (a, t) { k.tone(a, 'lk li lr', t); };
    S.push({
      level: 'mid', id: 'tls13-handshake', title: 'The TLS 1.3 Handshake', pillar: 'TLS', file: 'tls.sh',
      tag: 'In <b>one round trip</b> TLS 1.3 agrees on keys, proves the server is who it says, and encrypts everything after.',
      code: [
        'openssl s_client -tls1_3 \\',
        '  -connect shop.example.com:443',
        '# -> ClientHello: SNI, key_share, ciphers',
        '# <- ServerHello: key_share (keys agreed)',
        '# <- {Certificate, CertVerify, Finished}',
        '# -> {Finished} + GET /     (after 1 RTT)',
        '# chain: leaf -> intermediate -> root',
        '# Verify return code: 0 (ok)',
        '# RTT ' + RTT + ': TCP ' + RTT + ' + TLS ' + RTT + ' = ' + T13 + ' ms',
        '# TLS 1.2: TCP ' + RTT + ' + TLS ' + (2 * RTT) + ' = ' + T12 + ' ms'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'First the TCP handshake: one round trip, <b>40 ms</b> on this link. Nothing is secret yet.', run: function (a) {
          k.paint(a, B0); keys(a, false); a.text(P('t'), '' + RTT);
        }, wait: 3200 },
        { line: 2, say: 'The browser sends <b>ClientHello</b>: the name it wants (<b>SNI</b>), the cipher suites it supports, and a <b>key share</b>, its half of a Diffie-Hellman exchange.', run: function (a) {
          k.paint(a, B0 + ' ch tch'); keys(a, false); a.text(P('t'), '' + RTT);
          a.send(P('cl'), P('sv'), 'ClientHello');
        }, wait: 4200 },
        { line: 3, say: 'The server picks a cipher and sends its own key share in <b>ServerHello</b>. Now both sides can compute the <b>same secret</b> without ever sending it.', run: function (a) {
          k.paint(a, B0 + ' ch tch sh tsh'); keys(a, true); a.text(P('t'), '' + (RTT + RTT / 2));
          a.send(P('sv'), P('cl'), 'ServerHello');
        }, wait: 4200 },
        { line: 4, say: 'Everything after ServerHello is <b>encrypted</b> (shown in braces): the certificate, a signature that proves the server holds the private key, and Finished.', run: function (a) {
          k.paint(a, B0 + ' ch tch sh tsh'); keys(a, true); a.text(P('t'), '' + (RTT + RTT / 2)); a.flash(P('tsh'));
        }, wait: 4000 },
        { line: 6, say: 'The browser checks the <b>chain</b>: the leaf certificate is signed by an intermediate CA, which is signed by a root CA that the browser already trusts.', run: function (a) {
          k.paint(a, B0 + ' ch tch sh tsh lk li lr c01 c12'); keys(a, true); a.text(P('t'), '' + (RTT + RTT / 2)); chain(a, 'blue');
        }, wait: 4200 },
        { line: 7, say: 'It also checks that the <b>name</b> matches shop.example.com and that today is inside the <b>validity dates</b>. All good: verify code 0.', run: function (a) {
          k.paint(a, B0 + ' ch tch sh tsh lk li lr c01 c12 ok'); keys(a, true); a.text(P('t'), '' + (RTT + RTT / 2)); chain(a, 'green');
        }, wait: 4000 },
        { line: 5, say: 'The browser sends its Finished and the <b>HTTP request in the same flight</b>. The first request byte leaves after <b>80 ms</b>: one RTT for TCP, one for TLS.', run: function (a) {
          k.paint(a, B0 + ' ch tch sh tsh fin tfin rsp trsp lk li lr c01 c12 ok'); keys(a, true); chain(a, 'green');
          a.set(P('t'), '' + T13);
          a.send(P('cl'), P('sv'), 'GET /', 'ok');
        }, wait: 4200 },
        { line: [8, 9], say: 'TLS 1.2 needed <b>two</b> round trips for its handshake, so 120 ms here. On a 150 ms link to another continent, that difference is 150 ms on every new connection.', run: function (a) {
          k.paint(a, B0 + ' ch tch sh tsh fin tfin rsp trsp cmp'); keys(a, true); a.text(P('t'), '' + T13);
        }, wait: 4400 },
        { line: 2, say: 'One thing stays visible: the <b>SNI</b> name in ClientHello, so the network can see which site you visit. Encrypted Client Hello (ECH) is the fix being rolled out.', run: function (a) {
          k.paint(a, B0 + ' ch tch sh tsh fin tfin rsp trsp cmp'); keys(a, true); a.text(P('t'), '' + T13); a.flash(P('tch'));
        }, wait: 4200 },
        { line: 0, say: 'TLS 1.3 in one picture: <b>key shares, certificate check, then everything encrypted</b>.', run: function (a) {
          k.paint(a, B0 + ' ch tch sh tsh fin tfin rsp trsp cmp moral'); keys(a, true); a.text(P('t'), '' + T13);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. HTTP/1.1 vs HTTP/2 vs HTTP/3 ======================= */
  (function () {
    var k = kit('tnetworksde-m2-'), P = k.P, B = k.B;
    var FILES = 6, ROUNDS = 3, LOST = 8;           /* frame index 8 = round 2, stream 3 */
    var RTT = 50, SETUP_TCP = 2 * RTT, SETUP_QUIC = RTT;
    var LOST_STREAM = LOST % FILES;
    var N = FILES * ROUNDS;
    if (N !== 18 || LOST_STREAM !== 2 || SETUP_TCP !== 100 || SETUP_QUIC !== 50) throw new Error('http-versions: data drifted');
    var ST = ['blue', 'green', 'purple', 'amber', 'red', 'gray'];
    var FX = 190, FW = 30, FG = 3;
    var frames = function (lane, y) {
      var h = '';
      for (var j = 0; j < N; j++) {
        var s = j % FILES;
        h += B(lane + 'f' + j, FX + j * (FW + FG), y, '' + (s + 1), { w: FW, cls: 'tnetworksde-frame ' + ST[s] + ' hidden' });
      }
      return h;
    };
    var ids = function (lane, test) {
      var r = [];
      for (var j = 0; j < N; j++) if (!test || test(j)) r.push(lane + 'f' + j);
      return r.join(' ');
    };
    var H1 = '';
    for (var j = 0; j < FILES; j++) H1 += B('h1b' + j, FX + j * 98, 72, 'file ' + (j + 1), { w: 92, cls: 'tnetworksde-frame ' + ST[j] + ' hidden' });
    var html = svg() +
      B('files', 30, 14, 'The page needs <b>' + FILES + ' files</b> from one server', { cls: 'chip big blue hidden' }) +
      B('l1', 30, 64, '<div class="hd">HTTP/1.1</div><span class="tnetworksde-small">1 request at a time</span>', { w: 150, cls: 'card gray hidden' }) +
      H1 +
      B('h1n', FX, 104, 'browsers open up to <b>6 connections</b> per server · each pays its own handshake', { cls: 'label hidden' }) +
      B('l2', 30, 160, '<div class="hd">HTTP/2</div><span class="tnetworksde-small">1 TCP connection</span>', { w: 150, cls: 'card gray hidden' }) +
      frames('h2', 170) +
      B('h2n', FX, 202, '<span id="tnetworksde-m2-h2t">streams interleaved as frames</span>', { cls: 'label hidden' }) +
      B('l3', 30, 256, '<div class="hd">HTTP/3</div><span class="tnetworksde-small">QUIC over UDP</span>', { w: 150, cls: 'card gray hidden' }) +
      frames('h3', 266) +
      B('h3n', FX, 298, '<span id="tnetworksde-m2-h3t">same streams, but each one independent</span>', { cls: 'label hidden' }) +
      B('x2', FX + LOST * (FW + FG) + 3, 140, '✕ lost', { cls: 'badge red hidden' }) +
      B('x3', FX + LOST * (FW + FG) + 3, 236, '✕ lost', { cls: 'badge red hidden' }) +
      B('su', 30, 330, 'setup: TCP+TLS <b>' + SETUP_TCP + ' ms</b> · QUIC <b>' + SETUP_QUIC + ' ms</b>', { cls: 'chip green hidden' }) +
      B('disc', 450, 14, 'alt-svc: h3 · or DNS HTTPS record', { cls: 'chip purple hidden' }) +
      B('mig', 330, 330, 'Wi-Fi → mobile: same connection ID', { cls: 'chip amber hidden' }) +
      moral(k, 'HTTP/2: many streams, one TCP pipe · HTTP/3: loss hurts only its own stream');
    k.reg(html);
    var ALLH1 = 'h1b0 h1b1 h1b2 h1b3 h1b4 h1b5';
    var after = function (j) { return j > LOST; };
    var reset = function (a) { a.rm(P(ids('h2') + ' ' + ids('h3')), 'tnetworksde-off'); a.text(P('h2t'), 'streams interleaved as frames'); a.text(P('h3t'), 'same streams, but each one independent'); };
    var lossH2 = function (a) {
      a.add(P(ids('h2', function (j) { return j === LOST; })), 'tnetworksde-off');
      a.add(P(ids('h2', after)), 'tnetworksde-off');
      a.text(P('h2t'), 'TCP delivers in order: <b>every stream waits</b> for the resend');
    };
    var lossH3 = function (a) {
      a.add(P(ids('h3', function (j) { return j >= LOST && j % FILES === LOST_STREAM; })), 'tnetworksde-off');
      a.text(P('h3t'), 'only <b>stream ' + (LOST_STREAM + 1) + '</b> waits · the others keep going');
    };
    var L1 = 'files l1 ' + ALLH1 + ' h1n';
    var L2 = ' l2 h2n ' + ids('h2');
    var L3 = ' l3 h3n ' + ids('h3');
    S.push({
      level: 'mid', id: 'http-versions', title: 'HTTP/1.1, HTTP/2 and HTTP/3', pillar: 'HTTP', file: 'http.sh',
      tag: 'Same requests, three transports. HTTP/2 <b>multiplexes</b> streams on one TCP connection; HTTP/3 moves them onto <b>QUIC</b> so one lost packet stalls only one stream.',
      code: [
        'curl -sI --http1.1 https://shop.example.com/',
        '#   one request at a time per connection',
        '#   browsers open up to 6 connections',
        'curl -sI --http2 https://shop.example.com/',
        '#   many streams on 1 TCP connection',
        '#   lost packet -> every stream waits',
        'curl -sI --http3 https://shop.example.com/',
        '#   QUIC over UDP 443, TLS 1.3 built in',
        '#   loss stalls only its own stream',
        '# alt-svc: h3=":443"; ma=86400',
        '# setup (RTT ' + RTT + '): TCP+TLS ' + SETUP_TCP + ', QUIC ' + SETUP_QUIC + ' ms'
      ].join('\n'),
      html: html,
      steps: [
        { line: 0, say: 'A page needs <b>6 files</b> from the same server. Watch how each HTTP version moves them.', run: function (a) {
          k.paint(a, 'files l1'); reset(a);
        }, wait: 3000 },
        { line: [0, 1], say: '<b>HTTP/1.1</b>: on one connection, a request must finish before the next one starts. The files go one after another.', run: function (a) {
          k.paint(a, 'files l1 ' + ALLH1); reset(a);
          if (!a.instant) for (var j = 0; j < FILES; j++) a.spawn(P('h1b' + j), P('l1'));
        }, wait: 3800 },
        { line: 2, say: 'So browsers open <b>up to 6 connections</b> per server to load files in parallel. Each one pays its own TCP and TLS handshake.', run: function (a) {
          k.paint(a, L1); reset(a); a.flash(P('h1n'));
        }, wait: 3800 },
        { line: [3, 4], say: '<b>HTTP/2</b> uses <b>one</b> connection. Each file is a numbered <b>stream</b>, cut into frames that take turns on the wire. No waiting for the previous file.', run: function (a) {
          k.paint(a, L1 + L2); reset(a);
        }, wait: 4200 },
        { line: 5, say: 'But it is still TCP. When one packet is <b>lost</b>, TCP holds back everything after it until the resend arrives, so <b>all 6 streams</b> stall. This is TCP head-of-line blocking.', run: function (a) {
          k.paint(a, L1 + L2 + ' x2'); reset(a); lossH2(a);
        }, wait: 4600 },
        { line: [6, 7], say: '<b>HTTP/3</b> runs on <b>QUIC</b>, over UDP port 443. QUIC does its own reliability per stream, and has TLS 1.3 built in.', run: function (a) {
          k.paint(a, L1 + L2 + ' x2' + L3); reset(a); lossH2(a);
        }, wait: 4000 },
        { line: 8, say: 'The same loss on HTTP/3: only <b>stream 3</b> waits for its resend. The other five streams keep arriving.', run: function (a) {
          k.paint(a, L1 + L2 + ' x2' + L3 + ' x3'); reset(a); lossH2(a); lossH3(a);
        }, wait: 4200 },
        { line: 10, say: 'Setup is faster too: TCP + TLS takes <b>2 round trips</b> (100 ms here), QUIC combines them into <b>1</b> (50 ms).', run: function (a) {
          k.paint(a, L1 + L2 + ' x2' + L3 + ' x3 su'); reset(a); lossH2(a); lossH3(a);
        }, wait: 4000 },
        { line: 9, say: 'How does a browser know HTTP/3 is there? The server says so in an <b>alt-svc</b> header (or a DNS HTTPS record). If UDP is blocked, the browser simply stays on HTTP/2.', run: function (a) {
          k.paint(a, L1 + L2 + ' x2' + L3 + ' x3 su disc'); reset(a); lossH2(a); lossH3(a);
        }, wait: 4400 },
        { line: 7, say: 'QUIC names a connection by an ID, not by the 4-tuple, so a phone moving from Wi-Fi to mobile data can <b>keep</b> its connection.', run: function (a) {
          k.paint(a, L1 + L2 + ' x2' + L3 + ' x3 su disc mig moral'); reset(a); lossH2(a); lossH3(a);
        }, wait: 4200 }
      ]
    });
  })();

  /* ======================= 3. Timing a request with curl ======================= */
  (function () {
    var k = kit('tnetworksde-m3-'), P = k.P, B = k.B;
    /* cumulative times from curl -w, in milliseconds */
    var T = { dns: 12, connect: 52, tls: 94, ttfb: 310, total: 342 };
    var PH = [
      ['DNS', T.dns, 'blue'], ['TCP', T.connect - T.dns, 'green'], ['TLS', T.tls - T.connect, 'purple'],
      ['Server', T.ttfb - T.tls, 'red'], ['Download', T.total - T.ttfb, 'amber']
    ];
    var SUM = PH.reduce(function (s, p) { return s + p[1]; }, 0);
    var SC = 1;
    if (SUM !== T.total || PH[1][1] !== 40 || PH[2][1] !== 42 || PH[3][1] !== 216 || PH[4][1] !== 32) throw new Error('curl-timing: data drifted');
    var x = 120, bars = '';
    PH.forEach(function (p, j) {
      bars += B('p' + j, x, 70 + j * 44, '<span class="tnetworksde-bar ' + p[2] + '" style="width:' + Math.max(36, Math.round(p[1] * SC)) + 'px;height:30px">' + p[1] + '</span>', { cls: 'hidden' });
      bars += B('n' + j, 30, 76 + j * 44, '<b>' + p[0] + '</b>', { w: 84, cls: 'tnetworksde-lane hidden' });
      x += Math.round(p[1] * SC);
    });
    var TOOLS = [
      ['dig', 'DNS answers and timing'], ['ping', 'round-trip time and loss (ICMP)'], ['mtr', 'loss and delay per hop'],
      ['curl -v / -w', 'TLS, HTTP and phase timings'], ['ss', 'sockets, states, cwnd, rtt'], ['tcpdump', 'the packets themselves']
    ];
    var html = svg() +
      B('cmd', 30, 14, 'curl -w · total <b id="tnetworksde-m3-tot">0</b> ms', { cls: 'chip big blue hidden' }) +
      bars +
      B('rtt', 450, 14, 'TCP ≈ TLS ≈ 40 ms → about <b>1 RTT</b> each', { cls: 'chip green hidden' }) +
      B('verdict', 480, 300, '<div class="hd">Verdict</div>The network takes 94 ms; the server thinks for <b>216 ms</b>. Look at the app first.', { w: 300, cls: 'card red hidden' }) +
      B('tools', 480, 60, '<div class="hd">Toolkit</div>' + TOOLS.map(function (t) {
        return '<div class="tnetworksde-small"><b>' + t[0] + '</b> · ' + t[1] + '</div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      moral(k, 'Split the time into phases before you guess · the biggest bar is your problem');
    k.reg(html);
    var upto = function (n) { var r = []; for (var j = 0; j <= n; j++) r.push('p' + j + ' n' + j); return r.join(' '); };
    var cum = [T.dns, T.connect, T.tls, T.ttfb, T.total];
    var hl = function (a, n) { for (var j = 0; j < PH.length; j++) a.rm(P('p' + j), 'glow'); if (n >= 0) a.add(P('p' + n), 'glow'); };
    S.push({
      level: 'mid', id: 'curl-timing', title: 'Timing a Request with curl', pillar: 'Debugging', file: 'timing.sh',
      tag: '“The site is slow” is not a diagnosis. <code>curl -w</code> splits one request into <b>DNS, TCP, TLS, server and download</b> time, so you know which layer to blame.',
      code: [
        'curl -so /dev/null -w "@fmt" \\',
        '  https://api.example.com/orders',
        '# time_namelookup     0.' + ('00' + T.dns).slice(-3) + '   DNS',
        '# time_connect        0.' + ('00' + T.connect).slice(-3) + '   +TCP',
        '# time_appconnect     0.' + ('00' + T.tls).slice(-3) + '   +TLS',
        '# time_starttransfer  0.' + T.ttfb + '   +server',
        '# time_total          0.' + T.total + '   +download',
        '# server: ' + T.ttfb + ' - ' + T.tls + ' = ' + PH[3][1] + ' ms (biggest)',
        'dig api.example.com    # DNS',
        'mtr -rwc 20 api.example.com  # path'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'Users say the orders API is slow. Ask curl to print its <b>timers</b>. Each one is a time since the start, so subtract to get each phase.', run: function (a) {
          k.paint(a, 'cmd'); a.text(P('tot'), '0'); hl(a, -1);
        }, wait: 3600 },
        { line: 2, say: '<b>DNS</b>: 12 ms to turn the name into an address. Fast, probably from a cache.', run: function (a) {
          k.paint(a, 'cmd ' + upto(0)); a.set(P('tot'), '' + cum[0]); hl(a, 0);
        }, wait: 3200 },
        { line: 3, say: '<b>TCP</b>: 52 − 12 = 40 ms. The handshake costs one round trip, so the RTT to the server is about 40 ms.', run: function (a) {
          k.paint(a, 'cmd ' + upto(1)); a.set(P('tot'), '' + cum[1]); hl(a, 1);
        }, wait: 3600 },
        { line: 4, say: '<b>TLS</b>: 94 − 52 = 42 ms, about one more round trip. That matches TLS 1.3.', run: function (a) {
          k.paint(a, 'cmd ' + upto(2) + ' rtt'); a.set(P('tot'), '' + cum[2]); hl(a, 2);
        }, wait: 3600 },
        { line: 5, say: '<b>Server</b>: from “request sent” to “first byte back” is 310 − 94 = <b>216 ms</b>. That is the app and its database, not the network.', run: function (a) {
          k.paint(a, 'cmd ' + upto(3) + ' rtt'); a.set(P('tot'), '' + cum[3]); hl(a, 3);
        }, wait: 4000 },
        { line: 6, say: '<b>Download</b>: 342 − 310 = 32 ms to receive the body. Total: <b>342 ms</b>.', run: function (a) {
          k.paint(a, 'cmd ' + upto(4) + ' rtt'); a.set(P('tot'), '' + cum[4]); hl(a, 4);
        }, wait: 3400 },
        { line: 7, say: 'The verdict is clear: the network takes 94 ms, the server <b>216 ms</b>. Send this to the app team with the numbers, not “the network is slow”.', run: function (a) {
          k.paint(a, 'cmd ' + upto(4) + ' rtt verdict'); a.text(P('tot'), '' + cum[4]); hl(a, 3);
        }, wait: 4200 },
        { line: [8, 9], say: 'If the TCP bar had been big instead, you would check the path: <b>ping</b> for RTT, <b>mtr</b> for loss per hop, <b>dig</b> if DNS was slow.', run: function (a) {
          k.paint(a, 'cmd ' + upto(4) + ' verdict tools'); a.text(P('tot'), '' + cum[4]); hl(a, 1);
        }, wait: 4200 },
        { line: 0, say: 'Each tool looks at one layer. Pick the tool that matches the <b>biggest bar</b>.', run: function (a) {
          k.paint(a, 'cmd ' + upto(4) + ' verdict tools moral'); a.text(P('tot'), '' + cum[4]); hl(a, 3);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 4. NAT and stateful firewalls ======================= */
  (function () {
    var k = kit('tnetworksde-m4-'), P = k.P, B = k.B;
    var PUB = '198.51.100.20';
    var HOSTS = [['A', '10.0.1.15', 50001, 40001], ['B', '10.0.1.16', 50001, 40002]];
    if (HOSTS[0][2] !== HOSTS[1][2] || HOSTS[0][3] === HOSTS[1][3]) throw new Error('nat-firewall: data drifted');
    var html = svg(k.W('wa', 'M 200 95 L 300 165') + k.W('wb', 'M 200 235 L 300 185') + k.W('wo', 'M 560 175 L 600 175') + k.W('wx', 'M 600 300 L 560 230')) +
      HOSTS.map(function (h, j) {
        return B('h' + j, 30, 60 + j * 140, '<div class="hd">Laptop ' + h[0] + '</div>' + h[1] + ':' + h[2], { w: 170, cls: 'card blue hidden' });
      }).join('') +
      B('nat', 300, 120, '<div class="hd">Router · NAT</div>public IP ' + PUB +
        '<div class="field"><i>A</i><b id="tnetworksde-m4-ra">-</b></div><div class="field"><i>B</i><b id="tnetworksde-m4-rb">-</b></div>', { w: 260, cls: 'card purple tnetworksde-nat hidden' }) +
      B('srv', 600, 140, '<div class="hd">Server</div>203.0.113.80:443<div class="tnetworksde-small">sees only ' + PUB + '</div>', { w: 180, cls: 'card gray hidden' }) +
      B('att', 600, 280, '<div class="hd">Unknown host</div>→ ' + PUB + ':22', { w: 180, cls: 'card red hidden' }) +
      B('drop', 330, 262, '✕ no table entry: dropped', { cls: 'badge red hidden' }) +
      B('sg', 30, 298, '<div class="hd">Cloud security group (stateful)</div><span class="tnetworksde-small">in: 443 from 0.0.0.0/0 · 22 from 192.0.2.0/24 · replies to allowed traffic: automatic</span>', { w: 540, cls: 'card green hidden' }) +
      B('idle', 30, 14, 'idle entry expires → keepalive', { cls: 'chip amber hidden' }) +
      moral(k, 'NAT rewrites addresses and remembers · stateful rules let replies back in, nothing else');
    k.reg(html);
    var rows = function (a, na, nb) {
      a.text(P('ra'), na ? HOSTS[0][1] + ':' + HOSTS[0][2] + ' ↔ :' + HOSTS[0][3] : '-');
      a.text(P('rb'), nb ? HOSTS[1][1] + ':' + HOSTS[1][2] + ' ↔ :' + HOSTS[1][3] : '-');
    };
    var B0 = 'h0 h1 nat srv wa wb wo';
    S.push({
      level: 'mid', id: 'nat-firewall', title: 'NAT and Stateful Firewalls', pillar: 'Security', file: 'nat.sh',
      tag: 'Many private hosts share one public address. The router <b>rewrites</b> each connection and keeps a table, and that same table decides which packets may come back in.',
      code: [
        '# A 10.0.1.15:50001 -> 203.0.113.80:443',
        '# B 10.0.1.16:50001 -> 203.0.113.80:443',
        'sudo conntrack -L -p tcp --dport 443',
        '# NAT rewrites the source:',
        '#  10.0.1.15:50001 -> ' + PUB + ':40001',
        '#  10.0.1.16:50001 -> ' + PUB + ':40002',
        '# reply to :40002 -> back to 10.0.1.16',
        '# new inbound to :22 -> no entry, drop',
        '# stateful: allow out, replies come in',
        '# idle entries expire -> use keepalive'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'Two laptops on an office network use <b>private</b> addresses (10.x). Both even picked the same source port, 50001. Neither address works on the internet.', run: function (a) {
          k.paint(a, 'h0 h1 nat srv'); rows(a, false, false);
        }, wait: 4000 },
        { line: [3, 4], say: 'Laptop A connects. The router swaps the source for its <b>public IP</b> and a free port, 40001, and writes the mapping in its table.', run: function (a) {
          k.paint(a, B0); rows(a, true, false);
          a.send(P('h0'), P('nat'), '10.0.1.15:50001');
          a.later(750, function () { a.send(P('nat'), P('srv'), PUB + ':40001'); });
        }, wait: 4000 },
        { line: 5, say: 'Laptop B gets port <b>40002</b>. The ports keep the two connections apart, so one public address can serve thousands of hosts.', run: function (a) {
          k.paint(a, B0); rows(a, true, true);
          a.send(P('h1'), P('nat'), '10.0.1.16:50001');
          a.later(750, function () { a.send(P('nat'), P('srv'), PUB + ':40002'); });
        }, wait: 4000 },
        { line: 6, say: 'The server only ever sees ' + PUB + '. Its reply to port 40002 comes back, the router looks it up and sends it to <b>10.0.1.16:50001</b>.', run: function (a) {
          k.paint(a, B0); rows(a, true, true); a.flash(P('rb'));
          a.send(P('srv'), P('nat'), 'to :40002', 'ok');
          a.later(750, function () { a.send(P('nat'), P('h1'), 'to 10.0.1.16', 'ok'); });
        }, wait: 4200 },
        { line: 7, say: 'A stranger sends a new packet to port 22. There is <b>no table entry</b>, so the router has nowhere to send it: dropped.', run: function (a) {
          k.paint(a, B0 + ' att wx drop'); rows(a, true, true);
          a.send(P('att'), P('nat'), 'SYN :22', 'bad');
        }, wait: 4000 },
        { line: 8, say: 'A <b>stateful firewall</b> uses the same idea: allow connections that start inside, and let their <b>replies</b> back in automatically. Cloud security groups work this way.', run: function (a) {
          k.paint(a, B0 + ' att drop sg'); rows(a, true, true);
        }, wait: 4400 },
        { line: 8, say: 'Inbound rules open only what must be reachable: HTTPS from anywhere, SSH only from the office range. Return traffic needs <b>no rule</b>.', run: function (a) {
          k.paint(a, B0 + ' att drop sg'); rows(a, true, true); a.flash(P('sg'));
        }, wait: 4000 },
        { line: 9, say: 'Table entries <b>expire</b> when a connection is idle too long. A quiet database connection can die silently; TCP <b>keepalives</b> keep the entry fresh.', run: function (a) {
          k.paint(a, B0 + ' sg idle'); rows(a, true, false); a.flash(P('rb'));
        }, wait: 4200 },
        { line: 2, say: 'On Linux, <code>conntrack -L</code> shows this table. When “it connects but then hangs”, check the <b>state</b> between the two ends.', run: function (a) {
          k.paint(a, B0 + ' sg idle moral'); rows(a, true, false);
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tls13-handshake': {
      facts: [
        ['Key exchange', 'TLS 1.3 uses ephemeral (EC)DHE only, so every session has forward secrecy; RSA key exchange was removed'],
        ['Round trips', 'TLS 1.3: 1 RTT for a full handshake, 0-RTT on resumption (early data can be replayed, so only for safe requests)'],
        ['Certificate checks', 'Chain to a trusted root, hostname in the Subject Alternative Name, validity dates, revocation status'],
        ['SNI', 'The hostname in ClientHello, sent in clear so one IP can host many sites; ECH encrypts it'],
        ['Cipher suites', 'TLS 1.3 keeps five AEAD suites, such as TLS_AES_128_GCM_SHA256 and TLS_CHACHA20_POLY1305_SHA256']
      ],
      pitfalls: ['Serving only the leaf certificate without the intermediate: some clients fail even when browsers work.', 'Turning off certificate checks in code (<code>verify=False</code>, <code>-k</code>) “just for now” and shipping it.', 'Allowing 0-RTT for requests that change data: an attacker can replay them.'],
      uses: ['Reading <code>openssl s_client</code> output when a partner says “TLS fails”.', 'Choosing TLS policies on load balancers (minimum TLS 1.2, prefer 1.3).'],
      interview: [
        { q: 'Why is TLS 1.3 faster than TLS 1.2?', a: 'The client sends its key share in the first message, so keys are agreed after one round trip instead of two. Resumed sessions can even send data in the first flight (0-RTT).' },
        { q: 'What does the CertificateVerify message prove?', a: 'It is a signature over the handshake made with the private key of the certificate, so it proves the server holds that key and is not just replaying a public certificate.' }
      ]
    },
    'http-versions': {
      facts: [
        ['HTTP/1.1', 'Text protocol, one outstanding request per connection in practice; browsers open about 6 connections per origin'],
        ['HTTP/2', 'Binary frames, many streams on one TCP connection, HPACK header compression (RFC 9113)'],
        ['HTTP/3', 'HTTP over QUIC (RFC 9114); QUIC (RFC 9000) runs on UDP with TLS 1.3 inside, QPACK header compression'],
        ['Discovery', 'alt-svc response header or the DNS HTTPS record advertises h3; clients fall back to HTTP/2 if UDP is blocked'],
        ['Connection IDs', 'QUIC connections survive address changes (connection migration)']
      ],
      pitfalls: ['Keeping HTTP/1.1 tricks (domain sharding, sprite sheets) with HTTP/2: extra connections undo multiplexing.', 'Firewalls that block UDP 443: HTTP/3 silently falls back, which looks fine but hides the problem.', 'Thinking HTTP/2 removes head-of-line blocking entirely: it removes it at HTTP level, not at TCP level.'],
      uses: ['Turning on HTTP/2 and HTTP/3 on a CDN or load balancer.', 'Explaining why a mobile app on lossy networks feels faster on HTTP/3.'],
      interview: [
        { q: 'What is head-of-line blocking, and which versions suffer from it?', a: 'One delayed item holds back the items behind it. HTTP/1.1 has it per connection (requests wait for responses), HTTP/2 at the TCP layer (a lost packet stalls all streams), HTTP/3 avoids the TCP part because QUIC streams are independent.' },
        { q: 'Why does HTTP/3 use UDP?', a: 'TCP is built into operating systems and middleboxes and is hard to change. Building QUIC on UDP lets it add per-stream reliability, built-in TLS and faster setup in user space.' }
      ]
    },
    'curl-timing': {
      facts: [
        ['time_namelookup', 'Start → name resolved'],
        ['time_connect', 'Start → TCP connected (minus namelookup ≈ 1 RTT)'],
        ['time_appconnect', 'Start → TLS done (minus connect ≈ TLS handshake)'],
        ['time_starttransfer', 'Start → first response byte (TTFB); minus appconnect ≈ server time + 1 RTT'],
        ['Format file', '<code>-w "@fmt"</code> reads the output format from a file named fmt; <code>-w "%{time_total}\\n"</code> inline works too']
      ],
      pitfalls: ['Measuring once: run several times and look at the spread.', 'Forgetting that the “server” phase also includes one round trip for the request and the first byte.', 'Blaming the network from a browser feeling, without numbers per phase.'],
      uses: ['Attaching phase timings to an incident ticket.', 'Comparing timings from two regions to tell a network issue from an app issue.', 'A cron job that records TTFB to a dashboard.'],
      interview: [
        { q: 'TTFB is 900 ms but connect time is 30 ms. Where do you look?', a: 'At the server side: the app, its database or downstream calls. The network round trip is small, so most of the 900 ms is processing.' },
        { q: 'How do you estimate RTT from curl timings?', a: 'time_connect minus time_namelookup is the TCP handshake, which takes about one round trip.' }
      ]
    },
    'nat-firewall': {
      facts: [
        ['SNAT / PAT', 'Many private hosts share one public IP; the router tells connections apart by port'],
        ['conntrack', 'Linux connection tracking table used by NAT and stateful filtering (<code>conntrack -L</code>)'],
        ['Security group', 'Stateful (replies allowed automatically). AWS network ACLs are stateless: you must allow return ports too'],
        ['Idle timeout', 'NAT entries expire when idle; an AWS NAT gateway drops idle TCP connections after 350 seconds'],
        ['CGNAT', 'Carrier-grade NAT: mobile and some home ISPs put many customers behind shared addresses (100.64.0.0/10)']
      ],
      pitfalls: ['Opening SSH to 0.0.0.0/0 “for a moment”.', 'Long-lived idle connections (databases, websockets) dying behind NAT without keepalives.', 'Forgetting return ports in a stateless ACL, so replies are blocked.'],
      uses: ['Giving private subnets internet access through a NAT gateway.', 'Writing least-privilege security group rules.', 'Debugging “connection hangs after a few minutes idle”.'],
      interview: [
        { q: 'How can thousands of devices share one public IP?', a: 'Port address translation: the NAT device rewrites each connection’s source to the public IP and a unique port, and keeps a table to translate replies back.' },
        { q: 'What is the difference between a stateful and a stateless firewall?', a: 'A stateful firewall tracks connections and allows return traffic automatically. A stateless one checks each packet alone, so rules must allow both directions explicitly.' }
      ]
    }
  });
})();
