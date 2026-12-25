/* HTTP & Web Basics track: Advanced lessons (level 'adv'): the TLS handshake, HTTP/2 & HTTP/3, CDNs, and how a
 * browser renders a page (the critical path).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one render function that paints the full end state for that step, so a jump or a deep link
 * lands on the same picture as playback. Every number on stage comes from the fixed data at the top of each
 * lesson; a check throws if it drifts. Every class and id starts with thw-a- (CSS: advanced.css).
 * People, companies, domains (*.example) and figures are fictional examples; timings are round example numbers. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* painter: shows exactly the listed items and draws exactly the listed wires */
  var painter = function (items, wires) {
    return function (a, on, won) {
      won = won || [];
      var off = items.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
      var woff = wires.filter(function (id) { return won.indexOf(id) < 0; });
      if (woff.length) a.rm(woff, 'drawn');
      if (won.length) a.draw(won);
    };
  };
  var noteBox = function (id, x, y, w, h) {
    return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, h: h, cls: 'thw-a-note gray hidden' });
  };
  var note = function (a, id, t, html) { tone(a, id, t); a.text(id + 't', html); };
  var steps = function (render, list) {
    return list.map(function (s, k) {
      return { line: s[0], say: s[1], wait: s[2] || 3600, run: function (a) { render(a, k); } };
    });
  };

  var S = [];

  /* ======================= 1. TLS & the HTTPS handshake ======================= */
  var T = 'thw-a-t-';
  var T_RTT = 40;                                            /* example round-trip time, ms */
  var T13 = [['TCP', 1, 'gray'], ['TLS 1.3', 1, 'purple'], ['HTTP', 1, 'green']];
  var T12 = [['TCP', 1, 'gray'], ['TLS 1.2', 2, 'amber'], ['HTTP', 1, 'green']];
  var tMs = function (L) { return L.reduce(function (s, p) { return s + p[1] * T_RTT; }, 0); };
  if (tMs(T13) !== 120 || tMs(T12) !== 160 || 31536000 / 86400 !== 365) throw new Error('tls-handshake: data');
  var T_Y = function (i) { return 92 + i * 40; };
  /* direction (1 = to the server), tone, label */
  var T_MSG = [
    [1, 'gray', '<b>TCP</b> SYN · SYN-ACK · ACK'],
    [1, 'blue', '<b>ClientHello</b> TLS 1.3 · SNI · key share · ALPN'],
    [0, 'purple', '<b>ServerHello</b> key share · AES-128-GCM'],
    [0, 'amber', '🔒 <b>Certificate</b> · CertificateVerify · Finished'],
    [1, 'green', '🔒 <b>Finished</b> + GET /account'],
    [0, 'green', '🔒 <b>200 OK</b> + Strict-Transport-Security']
  ];
  var tMsg = function (id, i, dir, tn, html) {
    var body = dir ? html + ' <i class="thw-a-ar">→</i>' : '<i class="thw-a-ar">←</i> ' + html;
    return I(id, 180, T_Y(i), body, { w: 440, h: 32, cls: 'thw-a-msg ' + (dir ? '' : 'r ') + tn + ' hidden' });
  };
  var T_PX = 2;                                              /* timeline: px per ms */
  var tLine = function (id, y, name, L) {
    return I(id, 20, y, '<span class="thw-a-tlab">' + name + '</span>' + L.map(function (p) {
      return '<span class="thw-a-seg ' + p[2] + '" style="width:' + (p[1] * T_RTT * T_PX) + 'px">' + p[0] + '</span>';
    }).join('') + '<b class="thw-a-tms">' + tMs(L) + ' ms</b>', { w: 760, h: 26, cls: 'thw-a-tl hidden' });
  };
  var T_RT = ['', '1 round trip · 40 ms', '1 round trip · 40 ms', '2 round trips · 80 ms', '2 round trips · 80 ms',
    '2 round trips · 80 ms', '3 round trips · 120 ms', '3 round trips · 120 ms', '3 round trips · 120 ms', '3 round trips · 120 ms'];
  var T_CHAIN = [
    ['shop.example', 'server certificate', '✓ name and dates OK'],
    ['Kite Issuing CA', 'intermediate', '✓ signed the server cert'],
    ['Kite Root CA', 'root', '✓ in the trust store']
  ];
  var tItems = [T + 'cl', T + 'sv', T + 'rtt', T + 'plain', T + 'spy', T + 'sni', T + 'kx', T + 'c0', T + 'c1', T + 'c2',
    T + 'tl0', T + 'tl1', T + 'zr', T + 'hs', T + 'moral'].concat(range(6).map(function (i) { return T + 'm' + i; }));
  var tWires = [T + 'life0', T + 'life1', T + 'cw0', T + 'cw1'];
  var tPaint = painter(tItems, tWires);
  var tMsgs = function (n) { return range(n).map(function (i) { return T + 'm' + i; }); };
  var tChain = function (a, ok) {
    T_CHAIN.forEach(function (c, i) {
      tone(a, T + 'c' + i, ok ? 'green' : 'amber');
      a.text(T + 'c' + i + 's', ok ? c[2] : c[1]);
    });
  };
  var tSend = function (a, i, label, cls) {
    var y = T_Y(i) + 16;
    a.send(T_MSG[i][0] ? [95, y] : [705, y], T_MSG[i][0] ? [705, y] : [95, y], label, cls);
  };
  var tRender = function (a, k) {
    var on = [T + 'cl', T + 'sv'], life = [T + 'life0', T + 'life1'];
    a.rm(T + 'm5', 'glow');
    if (k > 0) { on.push(T + 'rtt'); a.text(T + 'rtt', T_RT[k]); }
    if (k === 0) {
      tPaint(a, on.concat([T + 'plain', T + 'spy']), life);
      a.send([95, T_Y(0) + 16], [705, T_Y(0) + 16], 'GET /account', 'bad');
      return;
    }
    var n = [0, 1, 2, 3, 4, 4, 6, 6, 6, 6][k];
    on = on.concat(tMsgs(n));
    var w = life.slice();
    if (k === 2) on.push(T + 'sni');
    if (k === 3) on.push(T + 'kx');
    if (k === 4 || k === 5) { on.push(T + 'c0', T + 'c1', T + 'c2'); w.push(T + 'cw0', T + 'cw1'); tChain(a, k === 5); }
    if (k === 6 || k === 9) on.push(T + 'tl0', T + 'tl1');
    if (k === 7) on.push(T + 'zr');
    if (k === 8) { on.push(T + 'hs'); a.add(T + 'm5', 'glow'); }
    if (k === 9) on.push(T + 'moral');
    tPaint(a, on, w);
    if (k === 1) tSend(a, 0, 'SYN');
    if (k === 2) tSend(a, 1, 'ClientHello');
    if (k === 3) tSend(a, 2, 'ServerHello');
    if (k === 4) tSend(a, 3, '🔒 cert');
    if (k === 6) { tSend(a, 4, '🔒 GET', 'ok'); a.later(800, function () { tSend(a, 5, '🔒 200', 'ok'); }); }
  };

  S.push({
    level: 'adv', id: 'tls-handshake', title: 'TLS & the HTTPS Handshake', pillar: 'Security', file: 'tls.sh', lang: 'shell',
    tag: 'Before any HTTPS request, browser and server agree on <b>keys</b> and the browser checks the server’s <b>certificate chain</b>. TLS 1.3 does it in <b>one round trip</b>.',
    code: [
      '$ openssl s_client -brief \\',
      '    -connect shop.example:443 \\',
      '    -servername shop.example -alpn h2',
      '# 1. TCP: SYN, SYN-ACK, ACK (1 RTT)',
      '> ClientHello  TLS 1.3, SNI, key_share',
      '< ServerHello  key_share (keys agreed)',
      '< {EncryptedExtensions} ALPN: h2',
      '< {Certificate} CN=shop.example',
      '<   issuer: Kite Issuing CA',
      '< {CertificateVerify} {Finished}',
      '> {Finished} GET /account (encrypted)',
      'Protocol version: TLSv1.3',
      'Ciphersuite: TLS_AES_128_GCM_SHA256',
      'Verification: OK',
      '# resumed: 0-RTT early data (GET only)',
      '< strict-transport-security:',
      '<   max-age=31536000; includeSubDomains'
    ].join('\n'),
    html: svg(
      wire(T + 'life0', 'M 95 80 L 95 336', { cls: 'dashed', marker: 'none' }) +
      wire(T + 'life1', 'M 705 80 L 705 336', { cls: 'dashed', marker: 'none' }) +
      wire(T + 'cw0', 'M 262 366 L 280 366') + wire(T + 'cw1', 'M 524 366 L 542 366')) +
      I(T + 'cl', 20, 20, '<div class="hd">Browser</div><small>client</small>', { w: 150, h: 58, cls: 'card blue thw-a-actor hidden' }) +
      I(T + 'sv', 630, 20, '<div class="hd">shop.example</div><small>server · port 443</small>', { w: 150, h: 58, cls: 'card purple thw-a-actor hidden' }) +
      I(T + 'rtt', 260, 36, '–', { w: 280, cls: 'thw-a-chip hidden' }) +
      I(T + 'plain', 180, T_Y(0), '<b>GET /account</b> Cookie: sid=8f2c… <small>plain text</small> <i class="thw-a-ar">→</i>', { w: 440, h: 32, cls: 'thw-a-msg red hidden' }) +
      T_MSG.map(function (m, i) { return tMsg(T + 'm' + i, i, m[0], m[1], m[2]); }).join('') +
      I(T + 'spy', 20, 336, '<span>Anyone on the path (café Wi-Fi, a proxy, the ISP) can <b>read</b> this cookie and even <b>change</b> the page.</span>', { w: 760, h: 58, cls: 'thw-a-note red hidden' }) +
      I(T + 'sni', 20, 336, '<span><b>SNI</b> names the site, so one IP address can serve many certificates. <b>ALPN</b> offers h2 and http/1.1 for the server to choose.</span>', { w: 760, h: 58, cls: 'thw-a-note blue hidden' }) +
      I(T + 'kx', 20, 336, '<span>Each side sends only its <b>public</b> key share. Both compute the same secret from the two shares; the secret itself never crosses the network.</span>', { w: 760, h: 58, cls: 'thw-a-note purple hidden' }) +
      T_CHAIN.map(function (c, i) {
        return I(T + 'c' + i, 20 + i * 262, 338, '<b>' + c[0] + '</b><small id="' + T + 'c' + i + 's">' + c[1] + '</small>', { w: 240, h: 56, cls: 'card amber thw-a-cert hidden' });
      }).join('') +
      tLine(T + 'tl0', 338, 'TLS 1.3', T13) + tLine(T + 'tl1', 370, 'TLS 1.2', T12) +
      I(T + 'zr', 20, 336, '<span><b>0-RTT:</b> a returning browser may send a request in its first flight. It can be <b>replayed</b> by an attacker, so accept only safe requests such as GET.</span>', { w: 760, h: 58, cls: 'thw-a-note purple hidden' }) +
      I(T + 'hs', 20, 336, '<span><b>HSTS:</b> max-age=31536000 = 365 days. Until then the browser turns every http:// link to this site into https:// before sending.</span>', { w: 760, h: 58, cls: 'thw-a-note green hidden' }) +
      moral(T + 'moral', 'TLS: keys in one round trip, a certificate chain for identity, HSTS to stay on HTTPS'),
    steps: steps(tRender, [
      [[0, 1, 2], 'Plain <b>http://</b> sends every byte as readable text. Anyone on the path can read the session cookie or change the page. <b>TLS</b> adds encryption, integrity and proof of who the server is.'],
      [3, 'HTTPS starts like HTTP: a <b>TCP handshake</b> (SYN, SYN-ACK, ACK) costs one round trip. With a 40 ms round-trip time, that is 40 ms before the first TLS byte.'],
      [4, 'The browser sends <b>ClientHello</b>: the TLS versions and ciphers it supports, <b>SNI</b> (the site name), <b>ALPN</b> (which HTTP version it would like) and its <b>key share</b>.'],
      [5, 'The server answers with <b>ServerHello</b>: the chosen cipher and its own key share. Both sides mix the two shares (Diffie-Hellman) into the <b>same secret</b>. From here on, everything is encrypted.'],
      [[6, 7, 8, 9], 'In the same flight the server sends its <b>certificate</b> and the intermediate CA certificate that signed it, then <b>CertificateVerify</b> (a signature made with its private key) and <b>Finished</b>.'],
      [[7, 8, 13], 'The browser checks the chain: the name matches <b>shop.example</b>, the dates are valid, each certificate is signed by the next one, and the root is in its <b>trust store</b>. CertificateVerify proves the server holds the private key.'],
      [[9, 10, 11, 12], 'The browser sends <b>Finished</b> and its first request together. TLS 1.3 needs <b>one</b> round trip where TLS 1.2 needed two, so the first response arrives after 120 ms instead of 160 ms.'],
      [14, 'A returning browser can resume with a saved key and send <b>0-RTT early data</b> in its first flight. That data can be <b>replayed</b>, so servers should accept only safe, repeatable requests (like GET) as early data.'],
      [[15, 16], 'The response carries <b>Strict-Transport-Security</b> (HSTS). For the next 365 days this browser goes straight to https://shop.example and never tries plain http first, so nobody can strip the encryption.'],
      [[11, 12, 13], 'HTTPS = TCP + TLS + HTTP. Know what each round trip buys you, and what the browser checks before it trusts a site.']
    ])
  });

  /* ======================= 2. HTTP/2 & HTTP/3 ======================= */
  var H = 'thw-a-h-';
  var H_RTT = 50, H_N = 8, H_CONN = 6, H_X0 = 160, H_U = 52;
  var H_TONE = ['blue', 'purple', 'green', 'amber', 'red', 'gray', 'blue', 'purple'];
  var H_FILE = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  /* HTTP/1.1, one connection: 2 RTT setup (TCP + TLS 1.3), then one request per round trip */
  var H1_END = 2 + H_N;
  /* HTTP/1.1, six connections: each pays its own setup; file k goes to the lane that is free first */
  var H6_LANE = range(H_CONN).map(function () { return 2; });
  var H6_SLOT = range(H_N).map(function () {
    var best = 0; H6_LANE.forEach(function (e, i) { if (e < H6_LANE[best]) best = i; });
    var s = [best, H6_LANE[best]]; H6_LANE[best] += 1; return s;
  });
  var H6_END = Math.max.apply(null, H6_LANE);
  var H2_END = 2 + 1, H2_LOSS = H2_END + 1, H3_END = 1 + 1, H3_LOSS = H3_END + 1;
  var H_HDR = 520, H_HP0 = 180, H_HP = 24;                   /* example header sizes, bytes */
  var H_H1B = H_N * H_HDR, H_H2B = H_HP0 + (H_N - 1) * H_HP;
  if (H1_END !== 10 || H6_END !== 4 || H2_END !== 3 || H3_END !== 2 || H1_END * H_RTT !== 500 || H6_END * H_RTT !== 200 ||
    H2_END * H_RTT !== 150 || H2_LOSS * H_RTT !== 200 || H3_END * H_RTT !== 100 || H3_LOSS * H_RTT !== 150 ||
    H_H1B !== 4160 || H_H2B !== 348) throw new Error('http2-http3: data');
  var hx = function (r) { return H_X0 + r * H_U; };
  var hBlk = function (id, r0, len, y, h, cls, html) {
    return I(id, hx(r0), y, html || '', { w: len * H_U - 3, h: h, cls: 'thw-a-blk ' + cls + ' hidden' });
  };
  var hSliv = function () { return H_TONE.map(function (t) { return '<i class="' + t + '"></i>'; }).join(''); };
  var H_ROWY = { a: 64, b: 100, c: 178, d: 214 };
  var hItems = [H + 'ax', H + 'la', H + 'lb', H + 'lc', H + 'ld', H + 'ar', H + 'br', H + 'cr', H + 'dr',
    H + 'a-hs', H + 'c-hs', H + 'c-d', H + 'c-w', H + 'c-x', H + 'd-hs', H + 'd-d', H + 'd-s3', H + 'd-x',
    H + 'fr', H + 'hp0', H + 'hp1', H + 'n', H + 'moral']
    .concat(range(H_N).map(function (i) { return H + 'a' + i; }))
    .concat(range(H_N).map(function (i) { return H + 'b' + i; }))
    .concat(range(H_CONN).map(function (i) { return H + 'b-hs' + i; }));
  var hPaint = painter(hItems, []);
  var hRowA = [H + 'la', H + 'ar', H + 'a-hs'].concat(range(H_N).map(function (i) { return H + 'a' + i; }));
  var hRowB = [H + 'lb', H + 'br'].concat(range(H_N).map(function (i) { return H + 'b' + i; }))
    .concat(range(H_CONN).map(function (i) { return H + 'b-hs' + i; }));
  var hRowC = [H + 'lc', H + 'cr', H + 'c-hs', H + 'c-d'];
  var hRowD = [H + 'ld', H + 'dr', H + 'd-hs', H + 'd-d'];
  var H_FR = [[1, 'HEADERS'], [3, 'HEADERS'], [1, 'DATA'], [5, 'HEADERS'], [3, 'DATA'], [5, 'DATA'], [1, 'DATA'], [7, 'HEADERS']];
  var hRender = function (a, k) {
    var on = [H + 'ax'].concat(hRowA);
    if (k >= 1) on = on.concat(hRowB);
    if (k >= 2) on = on.concat(hRowC);
    if (k >= 5) on = on.concat(hRowD);
    var cLoss = k >= 4, dLoss = k >= 6;
    if (cLoss) on.push(H + 'c-w', H + 'c-x');
    if (dLoss) on.push(H + 'd-s3', H + 'd-x');
    a.move(H + 'cr', hx(cLoss ? H2_LOSS : H2_END) + 6, H_ROWY.c + 3);
    a.text(H + 'cr', (cLoss ? H2_LOSS : H2_END) * H_RTT + ' ms');
    tone(a, H + 'cr', cLoss ? 'red' : 'green');
    a.move(H + 'dr', hx(dLoss ? H3_LOSS : H3_END) + 6, H_ROWY.d + 3);
    a.text(H + 'dr', dLoss ? '100 ms · s3 150 ms' : '100 ms');
    if (k === 2) on.push(H + 'fr', H + 'n');
    if (k === 3) on.push(H + 'hp0', H + 'hp1');
    if (k === 4 || k === 5 || k === 6 || k === 7 || k === 8) on.push(H + 'n');
    if (k === 9) on.push(H + 'moral');
    if (k === 2) note(a, H + 'n', 'blue', 'One TCP connection, many <b>streams</b>. Requests use odd stream ids (1, 3, 5 …); frames of different streams share the wire.');
    if (k === 4) note(a, H + 'n', 'red', 'A lost TCP packet holds back <b>every</b> byte behind it until the resend arrives: all 8 streams wait, 150 → 200 ms.');
    if (k === 5) note(a, H + 'n', 'purple', '<b>QUIC</b> runs over UDP and does the transport and TLS 1.3 handshakes together: ready after <b>1 round trip</b>.');
    if (k === 6) note(a, H + 'n', 'green', 'QUIC keeps order <b>per stream</b>: the loss delays only stream 3 (150 ms). The other 7 files are done at 100 ms.');
    if (k === 7) note(a, H + 'n', 'amber', 'ALPN in ClientHello: <b>h2, http/1.1</b> → server picks h2.<br>Response header <b>alt-svc: h3=":443"; ma=86400</b> → next time try QUIC; fall back to TCP if UDP is blocked.');
    if (k === 8) note(a, H + 'n', 'gray', 'Retire HTTP/1.1 tricks: no domain sharding, no sprites. A QUIC connection has its own <b>connection ID</b>, so it survives a switch from Wi-Fi to mobile data.');
    hPaint(a, on);
  };

  S.push({
    level: 'adv', id: 'http2-http3', title: 'HTTP/2 & HTTP/3', pillar: 'Protocols', file: 'versions.sh', lang: 'shell',
    tag: 'HTTP/2 sends many requests as interleaved <b>streams</b> on one connection; HTTP/3 moves them onto <b>QUIC</b> so one lost packet no longer stalls every stream.',
    code: [
      '# 8 small files on img.example, RTT 50 ms',
      '$ curl -sI --http1.1 https://img.example/',
      'HTTP/1.1 200 OK',
      'alt-svc: h3=":443"; ma=86400',
      '# h1.1: one request at a time per conn',
      '# browsers open up to 6 conns per host',
      '$ curl -sI --http2 https://img.example/',
      'HTTP/2 200',
      '# streams: HEADERS(1) DATA(3) DATA(1) …',
      '# HPACK: repeated headers → table index',
      '# 1 lost TCP packet stalls every stream',
      '$ curl -sI --http3 https://img.example/',
      'HTTP/3 200',
      '# QUIC over UDP, TLS 1.3 built in',
      '# a loss stalls only its own stream',
      '$ curl -so /dev/null --http3 \\',
      '    -w \'%{http_version}\\n\' \\',
      '    https://img.example/',
      '3'
    ].join('\n'),
    html:
      I(H + 'ax', H_X0, 40, range(11).map(function (r) {
        return '<span style="left:' + (r * H_U) + 'px">' + r + '</span>';
      }).join('') + '<span class="u" style="left:' + (10 * H_U + 22) + 'px">RTT</span>', { w: 10 * H_U, h: 16, cls: 'thw-a-axis hidden' }) +
      I(H + 'la', 20, H_ROWY.a, 'HTTP/1.1 · 1 conn', { w: 132, h: 26, cls: 'thw-a-lab hidden' }) +
      hBlk(H + 'a-hs', 0, 2, H_ROWY.a, 26, 'hs', 'TCP+TLS') +
      range(H_N).map(function (i) { return hBlk(H + 'a' + i, 2 + i, 1, H_ROWY.a, 26, H_TONE[i], H_FILE[i]); }).join('') +
      I(H + 'ar', hx(H1_END) + 6, H_ROWY.a + 3, H1_END * H_RTT + ' ms', { cls: 'thw-a-ms red hidden' }) +
      I(H + 'lb', 20, H_ROWY.b + 20, 'HTTP/1.1 · 6 conns', { w: 132, h: 26, cls: 'thw-a-lab hidden' }) +
      range(H_CONN).map(function (l) { return hBlk(H + 'b-hs' + l, 0, 2, H_ROWY.b + l * 11, 9, 'hs'); }).join('') +
      H6_SLOT.map(function (s, i) { return hBlk(H + 'b' + i, s[1], 1, H_ROWY.b + s[0] * 11, 9, H_TONE[i]); }).join('') +
      I(H + 'br', hx(H6_END) + 6, H_ROWY.b + 23, H6_END * H_RTT + ' ms', { cls: 'thw-a-ms amber hidden' }) +
      I(H + 'lc', 20, H_ROWY.c, 'HTTP/2 · 1 conn', { w: 132, h: 26, cls: 'thw-a-lab hidden' }) +
      hBlk(H + 'c-hs', 0, 2, H_ROWY.c, 26, 'hs', 'TCP+TLS') +
      hBlk(H + 'c-d', 2, 1, H_ROWY.c, 26, 'thw-a-sliv', hSliv()) +
      hBlk(H + 'c-w', 3, 1, H_ROWY.c, 26, 'wait', 'wait') +
      I(H + 'c-x', hx(2) + 18, H_ROWY.c - 6, '✕', { cls: 'thw-a-x hidden' }) +
      I(H + 'cr', hx(H2_END) + 6, H_ROWY.c + 3, '–', { cls: 'thw-a-ms green hidden' }) +
      I(H + 'ld', 20, H_ROWY.d, 'HTTP/3 · QUIC', { w: 132, h: 26, cls: 'thw-a-lab hidden' }) +
      hBlk(H + 'd-hs', 0, 1, H_ROWY.d, 26, 'hs', 'QUIC') +
      hBlk(H + 'd-d', 1, 1, H_ROWY.d, 26, 'thw-a-sliv', hSliv()) +
      hBlk(H + 'd-s3', 2, 1, H_ROWY.d + 8, 10, H_TONE[1]) +
      I(H + 'd-x', hx(1) + 18, H_ROWY.d - 6, '✕', { cls: 'thw-a-x hidden' }) +
      I(H + 'dr', hx(H3_END) + 6, H_ROWY.d + 3, '–', { cls: 'thw-a-ms green hidden' }) +
      I(H + 'fr', 20, 258, H_FR.map(function (f) {
        return '<span class="thw-a-fr ' + H_TONE[(f[0] - 1) / 2] + '">' + f[1] + ' <b>s' + f[0] + '</b></span>';
      }).join(''), { w: 760, h: 30, cls: 'thw-a-frames hidden' }) +
      I(H + 'hp0', 20, 262, '<span class="thw-a-bl">HTTP/1.1</span><span class="thw-a-bt"><i class="red" style="width:' + Math.round(H_H1B / 10) + 'px"></i></span><b>' + comma(H_H1B) + ' B</b>', { w: 760, h: 26, cls: 'thw-a-brow hidden' }) +
      I(H + 'hp1', 20, 294, '<span class="thw-a-bl">HTTP/2 HPACK</span><span class="thw-a-bt"><i class="green" style="width:' + Math.round(H_H2B / 10) + 'px"></i></span><b>' + comma(H_H2B) + ' B</b>', { w: 760, h: 26, cls: 'thw-a-brow hidden' }) +
      noteBox(H + 'n', 20, 300, 760, 92) +
      moral(H + 'moral', 'HTTP/2 shares one connection; HTTP/3 also stops one lost packet from stalling every stream'),
    steps: steps(hRender, [
      [[0, 1, 2, 4], 'A page needs <b>8 small files</b>, and each round trip takes 50 ms. HTTP/1.1 sends one request per connection and waits for the whole response before the next: 2 round trips of setup + 8 = <b>500 ms</b>.'],
      [5, 'Browsers work around this with <b>up to 6 connections</b> per host. Faster (200 ms), but each connection pays its own TCP and TLS handshake and its own slow start, and files G and H still queue.'],
      [[6, 7, 8], '<b>HTTP/2</b> uses one connection with many <b>streams</b>. All 8 requests go out at once; every message is cut into binary <b>frames</b> (HEADERS, DATA) tagged with a stream id, and the frames interleave: <b>150 ms</b>.'],
      [9, 'Headers repeat on every request (cookie, user-agent, accept…). <b>HPACK</b> keeps a table of headers already sent, so a repeat becomes a short index. In this example 4,160 bytes of headers shrink to 348.'],
      [10, 'The catch: TCP is one ordered byte stream. When one packet is <b>lost</b>, every later byte waits for the resend, so <b>all</b> streams stall, even those whose data already arrived. Head-of-line blocking has moved into TCP: 200 ms.'],
      [[11, 12, 13], '<b>HTTP/3</b> runs on <b>QUIC</b> over UDP. QUIC builds TLS 1.3 into its own handshake, so the connection and the keys are ready after <b>1 round trip</b>: 100 ms for all 8 files.'],
      [14, 'QUIC keeps byte order <b>per stream</b>. The same lost packet now delays only stream 3 (150 ms); the other 7 files are done at 100 ms.'],
      [[3, 15, 16, 17, 18], 'How does the browser choose? <b>ALPN</b> in the TLS ClientHello offers h2 and http/1.1 and the server picks one. HTTP/3 is announced by an <b>Alt-Svc</b> header (or a DNS HTTPS record); the browser tries QUIC next time and falls back to TCP if UDP is blocked.'],
      [13, 'Old HTTP/1.1 tricks such as domain sharding and image sprites no longer help. A QUIC connection is identified by a <b>connection ID</b>, not by IP and port, so it can survive a switch from Wi-Fi to mobile data.'],
      [[6, 11], 'Methods, headers and status codes mean the same in every version. Only how the bytes travel changes.']
    ])
  });

  /* ======================= 3. CDNs & the edge ======================= */
  var C = 'thw-a-c-';
  var C_RTT_O = 240, C_RTT_E = 8, C_EO = 230, C_SRV = 60, C_EDGE = 2;   /* example ms: Tokyo↔Frankfurt, Tokyo↔edge */
  var C_NO = 3 * C_RTT_O + C_SRV;                           /* new HTTPS connection: TCP + TLS + HTTP round trips */
  var C_HIT = 3 * C_RTT_E + C_EDGE;
  var C_MISS = 3 * C_RTT_E + C_EO + C_SRV;                  /* edge keeps a warm connection to the origin */
  var C_REQ = 1000, C_HITS = 950;
  var C_AVG10 = Math.round((C_HITS * C_HIT + (C_REQ - C_HITS) * C_MISS) / (C_REQ / 10));   /* tenths of a ms */
  var C_POPS = 3, C_POPS_REAL = 40;
  if (C_NO !== 780 || C_HIT !== 26 || C_MISS !== 314 || C_AVG10 !== 404 || C_REQ - C_HITS !== 50) throw new Error('cdn-edge: data');
  var C_PX = 0.24;
  var cBar = function (label, ms, t) {
    return '<div class="thw-a-crow"><span class="thw-a-cl">' + label + '</span><span class="thw-a-bt"><i class="' + t + '" style="width:' +
      Math.max(3, Math.round(ms * C_PX)) + 'px"></i></span><b>' + ms + ' ms</b></div>';
  };
  var C_USER = [['Tokyo', 'Yui’s phone'], ['Osaka', 'Ken’s laptop'], ['Sydney', 'Mia’s tablet']];
  var C_POP = [['edge NRT', 'Tokyo PoP'], ['edge KIX', 'Osaka PoP'], ['edge SYD', 'Sydney PoP']];
  var C_UY = [60, 150, 240];
  var cItems = [C + 'org', C + 'sh', C + 'L', C + 'R', C + 'moral']
    .concat(range(C_POPS).map(function (i) { return C + 'u' + i; }))
    .concat(range(C_POPS).map(function (i) { return C + 'p' + i; }));
  var cWires = [C + 'direct', C + 'so'].concat(range(C_POPS).map(function (i) { return C + 'up' + i; }))
    .concat(range(C_POPS).map(function (i) { return C + 'po' + i; })).concat(range(C_POPS).map(function (i) { return C + 'ps' + i; }));
  var cPaint = painter(cItems, cWires);
  var cAll = function (p) { return range(C_POPS).map(function (i) { return C + p + i; }); };
  var C_BARS = [
    cBar('no CDN', C_NO, 'red'),
    cBar('no CDN', C_NO, 'red') + cBar('edge MISS', C_MISS, 'amber'),
    cBar('no CDN', C_NO, 'red') + cBar('edge MISS', C_MISS, 'amber') + cBar('edge HIT', C_HIT, 'green')
  ];
  var cRender = function (a, k) {
    var on = [C + 'org', C + 'u0', C + 'L', C + 'R'], w = [];
    var popState = ['empty', 'empty', 'empty'];
    a.rm(C + 'p0', 'glow');
    tone(a, C + 'org', 'purple');
    a.text(C + 'orgs', 'app servers');
    if (k === 0) w.push(C + 'direct');
    if (k >= 1) { on = on.concat(cAll('u'), cAll('p')); w = w.concat(cAll('up')); }
    if (k >= 2 && k !== 7 && k !== 9) { w.push(C + 'po0'); popState[0] = 'cached: /sale'; }
    if (k === 3) a.add(C + 'p0', 'glow');
    if (k === 7 || k === 9) {
      on.push(C + 'sh'); w = w.concat(cAll('ps'), [C + 'so']);
      popState = ['miss → shield', 'miss → shield', 'miss → shield'];
      a.text(C + 'orgs', 'requests: 1');
      tone(a, C + 'org', 'green');
    }
    if (k === 8) popState = ['purged: /index.html', 'purged: /index.html', 'purged: /index.html'];
    popState.forEach(function (s, i) { a.text(C + 'p' + i + 's', s); });
    if (k === 0) { note(a, C + 'L', 'red', 'Tokyo → Frankfurt: <b>240 ms</b> per round trip × 3 (TCP, TLS, HTTP) + 60 ms on the server = <b>780 ms</b>.'); a.text(C + 'Rt', C_BARS[0]); }
    if (k === 1) { note(a, C + 'L', 'blue', 'DNS (or anycast) sends each visitor to the <b>nearest PoP</b>. TLS ends at the edge: 3 round trips × 8 ms = 24 ms.'); a.text(C + 'Rt', C_BARS[0]); }
    if (k === 2) { note(a, C + 'L', 'amber', '<code>age: 0</code> · <code>x-cache: MISS</code><br>The edge fetches from the origin (230 ms) and keeps a copy.'); a.text(C + 'Rt', C_BARS[1]); }
    if (k === 3) { note(a, C + 'L', 'green', '<code>age: 37</code> · <code>x-cache: HIT</code><br>The next Tokyo visitor gets the stored copy from 8 ms away.'); a.text(C + 'Rt', C_BARS[2]); }
    if (k === 4) { note(a, C + 'L', 'blue', '<code>max-age=60</code> → browsers keep it 60 s<br><code>s-maxage=600</code> → shared caches (the CDN) 600 s'); a.text(C + 'Rt', '<span class="thw-a-pad"><code>private</code> or <code>no-store</code> → the edge never stores it. Use them for pages with personal data.</span>'); }
    if (k === 5) {
      note(a, C + 'L', 'amber', '<code>/sale</code> → HIT<br><code>/sale?utm_source=mail</code> → MISS (new key)<br><code>/sale?utm_source=line</code> → MISS (new key)');
      a.text(C + 'Rt', '<span class="thw-a-pad">Cache key = host + path + query. Drop tracking parameters from the key, and <b>Vary</b> only on headers that really change the response.</span>');
    }
    if (k === 6) {
      note(a, C + 'L', 'green', '<b>Hit ratio 95%:</b> 950 hits × 26 ms + 50 misses × 314 ms → average <b>40.4 ms</b>.');
      a.text(C + 'Rt', '<span class="thw-a-pad">The origin serves only <b>50 of 1,000</b> requests. Every point of hit ratio takes load off the origin.</span>');
    }
    if (k === 7 || k === 9) {
      note(a, C + 'L', 'amber', 'Release day: all 3 PoPs miss at once. Without a shield the origin gets 3 requests (with 40 PoPs, 40).');
      a.text(C + 'Rt', '<span class="thw-a-pad">With an <b>origin shield</b>, PoPs ask one mid-tier cache first: the origin gets <b>1</b> request.</span>');
    }
    if (k === 8) {
      note(a, C + 'L', 'purple', 'After a deploy: <b>purge</b> <code>/index.html</code> by URL or tag. It reaches every PoP in seconds.');
      a.text(C + 'Rt', '<span class="thw-a-pad">Fingerprinted files (<code>app.3f9c1e.js</code>) never need a purge: <code>max-age=31536000, immutable</code>, and a new build gets a new name.</span>');
    }
    if (k === 9) on.push(C + 'moral');
    cPaint(a, on, w);
    if (k === 0) a.send(C + 'u0', C + 'org', 'GET /sale', 'bad');
    if (k === 2) { a.send(C + 'u0', C + 'p0', 'GET'); a.later(700, function () { a.send(C + 'p0', C + 'org', 'MISS'); }); }
    if (k === 3) a.send(C + 'p0', C + 'u0', 'HIT', 'ok');
    if (k === 7) { range(C_POPS).forEach(function (i) { a.send(C + 'p' + i, C + 'sh', 'MISS'); }); a.later(800, function () { a.send(C + 'sh', C + 'org', '1×', 'ok'); }); }
  };

  S.push({
    level: 'adv', id: 'cdn-edge', title: 'CDNs & the Edge', pillar: 'Delivery', file: 'cdn.sh', lang: 'shell',
    tag: 'A CDN keeps copies of responses in <b>edge PoPs</b> near your users. A <b>hit</b> is served from a few ms away; only <b>misses</b> travel to the origin.',
    code: [
      '# Hanami Games: origin in Frankfurt',
      '$ curl -sI https://www.hanami.example/sale',
      'HTTP/2 200',
      'cache-control: max-age=60, s-maxage=600',
      'age: 0',
      'x-cache: MISS from edge-nrt',
      '# 2nd visitor in Tokyo, 37 s later:',
      'age: 37',
      'x-cache: HIT from edge-nrt',
      '# cache key = host + path + query',
      '#   /sale?utm_source=mail  → new key',
      '# hit ratio 95% → average 40.4 ms',
      '# shield: many PoPs, 1 origin request',
      '$ curl -X POST https://cdn.example/purge \\',
      '    -d \'{"path": "/index.html"}\'',
      '# assets: app.3f9c1e.js',
      'cache-control: max-age=31536000, immutable'
    ].join('\n'),
    html: svg(
      wire(C + 'direct', 'M 95 58 C 180 -4, 620 -4, 705 148', { cls: 'red' }) +
      range(C_POPS).map(function (i) {
        var y = C_UY[i] + 26;
        return wire(C + 'up' + i, 'M 172 ' + y + ' L 246 ' + y) +
          wire(C + 'po' + i, 'M 402 ' + y + ' L 626 176') +
          wire(C + 'ps' + i, 'M 402 ' + y + ' L 448 176');
      }).join('') +
      wire(C + 'so', 'M 592 176 L 626 176')) +
      range(C_POPS).map(function (i) {
        return I(C + 'u' + i, 20, C_UY[i], '<div class="hd">' + C_USER[i][0] + '</div><small>' + C_USER[i][1] + '</small>', { w: 150, h: 52, cls: 'card blue thw-a-actor hidden' }) +
          I(C + 'p' + i, 250, C_UY[i], '<div class="hd">' + C_POP[i][0] + '</div><small id="' + C + 'p' + i + 's">empty</small>', { w: 150, h: 52, cls: 'card green thw-a-actor hidden' });
      }).join('') +
      I(C + 'sh', 450, 150, '<div class="hd">shield</div><small>mid-tier cache</small>', { w: 140, h: 52, cls: 'card amber thw-a-actor hidden' }) +
      I(C + 'org', 630, 150, '<div class="hd">origin</div><small>Frankfurt</small><small id="' + C + 'orgs">app servers</small>', { w: 150, h: 66, cls: 'card purple thw-a-actor hidden' }) +
      noteBox(C + 'L', 20, 304, 370, 92) +
      I(C + 'R', 410, 304, '<div id="' + C + 'Rt"></div>', { w: 370, h: 92, cls: 'thw-a-rbox hidden' }) +
      moral(C + 'moral', 'Serve from the edge, keep the cache key clean, and shield the origin'),
    steps: steps(cRender, [
      [[0, 1], 'Hanami Games runs its origin in Frankfurt. For Yui in Tokyo every round trip is about <b>240 ms</b>, and a new HTTPS connection needs three of them: <b>780 ms</b> before the page arrives.'],
      [0, 'A <b>CDN</b> runs edge servers (PoPs) in many cities. DNS or anycast routes each visitor to the <b>nearest</b> one, and the TLS connection ends there, 8 ms away instead of 240 ms.'],
      [[2, 3, 4, 5], 'The first request for <b>/sale</b> is a <b>MISS</b>: the edge forwards it to the origin over a warm connection, returns the response (314 ms) and keeps a copy.'],
      [[6, 7, 8], 'The next Tokyo visitor gets a <b>HIT</b>: the copy comes straight from the edge in <b>26 ms</b>. The <b>Age</b> header says how many seconds the copy has been cached.'],
      [3, 'What may be cached, and for how long, comes from <b>Cache-Control</b>. <b>s-maxage</b> applies only to shared caches such as the CDN; <b>private</b> or <b>no-store</b> keeps personal pages off the edge.'],
      [[9, 10], 'The edge finds a copy by its <b>cache key</b>: by default host, path and query string. Every new tracking parameter makes a new key and another miss, so strip them from the key.'],
      [11, 'With a 95% <b>hit ratio</b> the average response takes <b>40.4 ms</b>, and the origin sees only 50 of every 1,000 requests.'],
      [12, 'On release day every PoP misses at the same moment. An <b>origin shield</b> is a mid-tier cache that the PoPs ask first, so the origin answers <b>one</b> request per object instead of one per PoP.'],
      [[13, 14, 15, 16], 'When content changes, <b>purge</b> it from every PoP by URL or tag. Better still for static files: put a content hash in the name, cache them for a year as <b>immutable</b>, and let each build use new URLs.'],
      [[3, 11, 12], 'A CDN is a cache you rent all over the world: plan what it may store, what makes two requests the same, and how to clear it.']
    ])
  });

  /* ======================= 4. How a browser renders a page ======================= */
  var R = 'thw-a-r-';
  var R_X0 = 124, R_PX = 0.26;
  /* [start, end] in ms; parse = parser segments [start, end, tone] */
  var R_B = { html: [0, 300], css: [120, 420], js: [140, 500], exec: [500, 560], hero: [560, 1060],
    parse: [[0, 140, 'green'], [140, 560, 'red'], [560, 600, 'green']], fcp: 620, lcp: 1110, js_t: 'red' };
  var R_M = { html: [0, 300], css: [120, 420], js: [140, 500], exec: [500, 560], hero: [560, 1060],
    parse: [[0, 320, 'green']], fcp: 480, lcp: 1110, js_t: 'blue' };
  var R_A = { html: [0, 300], css: [120, 420], js: [140, 500], exec: [500, 560], hero: [130, 630],
    parse: [[0, 320, 'green']], fcp: 480, lcp: 680, js_t: 'blue' };
  var R_PAINT = 60, R_IMG = 50;
  if (R_B.fcp !== Math.max(R_B.css[1], R_B.exec[1]) + R_PAINT || R_B.lcp !== R_B.hero[1] + R_IMG ||
    R_B.hero[0] !== R_B.exec[1] || R_B.parse[2][1] !== R_B.exec[1] + 40 ||
    R_M.fcp !== Math.max(R_M.css[1], R_M.parse[0][1]) + R_PAINT || R_M.lcp !== R_M.hero[1] + R_IMG ||
    R_A.fcp !== R_M.fcp || R_A.lcp !== Math.max(R_A.hero[1], R_A.exec[1]) + R_IMG ||
    R_B.fcp !== 620 || R_B.lcp !== 1110 || R_A.fcp !== 480 || R_A.lcp !== 680) throw new Error('critical-path: data');
  var rx = function (t) { return Math.round(R_X0 + t * R_PX); };
  var rw = function (s) { return Math.max(2, Math.round((s[1] - s[0]) * R_PX)) + 'px'; };
  var R_ROW = { html: 64, parse: 94, css: 124, js: 154, hero: 184 };
  var R_LAB = [['html', 'index.html'], ['parse', 'parser'], ['css', 'style.css'], ['js', 'app.js'], ['hero', 'hero.jpg']];
  var R_DOM = ['html<br>├ head', 'html<br>├ head › link, script', 'html<br>├ head › link, script<br>└ body › h1, div#hero',
    'html<br>├ head › link, script<br>└ body › h1, div#hero<br>&nbsp;&nbsp;└ img (from app.js)'];
  var rItems = [R + 'ax', R + 'n', R + 'met', R + 'dom', R + 'cssom', R + 'rt', R + 'lay', R + 'pt', R + 'cp', R + 'ph',
    R + 'fcp', R + 'lcp', R + 'fcpl', R + 'lcpl', R + 'html', R + 'css', R + 'js', R + 'exec', R + 'hero', R + 'p0', R + 'p1', R + 'p2', R + 'moral']
    .concat(R_LAB.map(function (l) { return R + 'l-' + l[0]; }));
  var rPaint = painter(rItems, []);
  var rBar = function (a, id, s, t) {
    a.css(id, 'left', rx(s[0]) + 'px'); a.css(id, 'width', rw(s)); if (t) tone(a, id, t);
  };
  var rMark = function (a, id, t) { a.css(R + id, 'left', rx(t) + 'px'); a.css(R + id + 'l', 'left', (id === 'fcp' ? rx(t) - 76 : rx(t) + 6) + 'px'); };
  var rRender = function (a, k) {
    var D = k <= 5 ? R_B : k === 6 ? R_M : R_A;
    var on = [R + 'ax', R + 'html', R + 'p0', R + 'dom', R + 'ph', R + 'l-html', R + 'l-parse'];
    rBar(a, R + 'html', D.html, 'gray');
    /* parser segments: before step 2 the parser has only run to 140 ms */
    var segs = k === 0 || k === 1 ? [[0, 140, 'green']] : k === 2 ? D.parse.slice(0, 2) : D.parse;
    segs.forEach(function (sg, i) { on.push(R + 'p' + i); rBar(a, R + 'p' + i, sg, sg[2]); });
    if (k >= 1) { on.push(R + 'css', R + 'cssom', R + 'l-css'); rBar(a, R + 'css', D.css, 'amber'); }
    if (k >= 2) { on.push(R + 'js', R + 'l-js'); rBar(a, R + 'js', D.js, D.js_t); }
    if (k >= 3) { on.push(R + 'exec', R + 'hero', R + 'l-hero'); rBar(a, R + 'exec', D.exec, 'purple'); rBar(a, R + 'hero', D.hero, 'blue'); }
    if (k >= 4) { on.push(R + 'rt', R + 'lay', R + 'pt', R + 'cp', R + 'fcp', R + 'fcpl'); rMark(a, 'fcp', D.fcp); }
    if (k >= 5) { on.push(R + 'lcp', R + 'lcpl', R + 'met'); rMark(a, 'lcp', D.lcp); }
    a.text(R + 'domt', R_DOM[k === 0 ? 0 : k === 1 ? 1 : k === 2 ? 2 : 3]);
    a.text(R + 'cssomt', k === 1 || k === 2 ? 'loading…' : '.hero { … }<br>h1 { … }');
    [R + 'rt', R + 'lay', R + 'pt', R + 'cp'].forEach(function (id) { tone(a, id, k >= 4 ? 'green' : 'gray'); });
    if (k >= 4) a.rm(R + 'ph-t', 'thw-a-off'); else a.add(R + 'ph-t', 'thw-a-off');
    if (k >= 5) a.rm(R + 'ph-h', 'thw-a-off'); else a.add(R + 'ph-h', 'thw-a-off');
    a.text(R + 'fcpl', 'FCP ' + D.fcp);
    a.text(R + 'lcpl', 'LCP ' + comma(D.lcp));
    if (k === 0) note(a, R + 'n', 'gray', 'Bytes → tokens → <b>DOM</b> nodes, while the rest of the file is still downloading.');
    if (k === 1) note(a, R + 'n', 'amber', '<b>CSS blocks rendering:</b> no paint until the CSSOM is ready.');
    if (k === 2) note(a, R + 'n', 'red', '<b>A plain script blocks the parser:</b> it waits for app.js to download and run (140 → 560 ms).');
    if (k === 3) note(a, R + 'n', 'red', 'The hero image only exists after app.js runs, so its download starts at <b>560 ms</b>.');
    if (k === 4) note(a, R + 'n', 'green', 'DOM + CSSOM → render tree → layout → paint → composite: first text on screen.');
    if (k === 5) note(a, R + 'n', 'blue', 'The largest element in view is painted at <b>1,110 ms</b>.');
    if (k === 6) note(a, R + 'n', 'green', '<b>defer:</b> download in parallel, run after parsing, in order. The parser finishes at 320 ms.');
    if (k === 7) note(a, R + 'n', 'green', '<b>preload</b> + fetchpriority="high": the hero starts at 130 ms and is ready before app.js asks for it.');
    if (k === 8) note(a, R + 'n', 'purple', 'Next: inline the small critical CSS; test on a slow phone with throttling.');
    if (k === 9) note(a, R + 'n', 'purple', 'Two lines of HTML: <b>FCP −140 ms</b>, <b>LCP −430 ms</b>.');
    on.push(R + 'n');
    if (k >= 5) a.text(R + 'met', k <= 7 ? '<b>now</b> FCP ' + D.fcp + ' ms · LCP ' + comma(D.lcp) + ' ms' :
      '<b>before</b> FCP 620 ms · LCP 1,110 ms<br><b>after</b> FCP 480 ms · LCP 680 ms');
    if (k === 9) on.push(R + 'moral');
    rPaint(a, on);
  };
  if (R_B.fcp - R_A.fcp !== 140 || R_B.lcp - R_A.lcp !== 430) throw new Error('critical-path: deltas');

  S.push({
    level: 'adv', id: 'critical-path', title: 'How a Browser Renders a Page', pillar: 'Performance', file: 'index.html', lang: 'shell',
    tag: 'The <b>critical rendering path</b>: HTML → DOM, CSS → CSSOM, render tree → layout → paint. Find what <b>blocks</b> the first paint and what <b>delays</b> the largest element.',
    code: [
      '<!-- before: index.html -->',
      '<head>',
      '  <link rel="stylesheet" href="style.css">',
      '  <script src="app.js"></script>',
      '</head>',
      '<body>',
      '  <h1>Winter sale</h1>',
      '  <div id="hero"></div>',
      '  <!-- app.js inserts hero.jpg -->',
      '</body>',
      '<!-- after: the two fixes -->',
      '<link rel="preload" as="image"',
      '    href="hero.jpg" fetchpriority="high">',
      '<script defer src="app.js"></script>',
      '# check: DevTools > Performance panel',
      '# FCP 620 → 480 ms, LCP 1110 → 680 ms'
    ].join('\n'),
    html:
      I(R + 'ax', R_X0, 42, [0, 250, 500, 750, 1000, 1250].map(function (t) {
        return '<span style="left:' + Math.round(t * R_PX) + 'px">' + t + '</span>';
      }).join('') + '<span class="u" style="left:' + Math.round(1250 * R_PX + 24) + 'px">ms</span>', { w: Math.round(1250 * R_PX), h: 16, cls: 'thw-a-axis hidden' }) +
      R_LAB.map(function (l) { return I(R + 'l-' + l[0], 20, R_ROW[l[0]], l[1], { w: 98, h: 24, cls: 'thw-a-lab hidden' }); }).join('') +
      I(R + 'html', R_X0, R_ROW.html, '', { h: 24, cls: 'thw-a-wb gray hidden' }) +
      I(R + 'p0', R_X0, R_ROW.parse, '', { h: 24, cls: 'thw-a-wb green hidden' }) +
      I(R + 'p1', R_X0, R_ROW.parse, '', { h: 24, cls: 'thw-a-wb red hidden' }) +
      I(R + 'p2', R_X0, R_ROW.parse, '', { h: 24, cls: 'thw-a-wb green hidden' }) +
      I(R + 'css', R_X0, R_ROW.css, '', { h: 24, cls: 'thw-a-wb amber hidden' }) +
      I(R + 'js', R_X0, R_ROW.js, '', { h: 24, cls: 'thw-a-wb red hidden' }) +
      I(R + 'exec', R_X0, R_ROW.js, '', { h: 24, cls: 'thw-a-wb purple thw-a-exec hidden' }) +
      I(R + 'hero', R_X0, R_ROW.hero, '', { h: 24, cls: 'thw-a-wb blue hidden' }) +
      I(R + 'fcp', R_X0, 58, '', { w: 2, h: 156, cls: 'thw-a-mk green hidden' }) +
      I(R + 'lcp', R_X0, 58, '', { w: 2, h: 156, cls: 'thw-a-mk blue hidden' }) +
      I(R + 'fcpl', R_X0, 216, 'FCP', { w: 72, cls: 'thw-a-mkl r green hidden' }) +
      I(R + 'lcpl', R_X0, 216, 'LCP', { w: 72, cls: 'thw-a-mkl blue hidden' }) +
      noteBox(R + 'n', 20, 252, 460, 66) +
      I(R + 'met', 20, 328, '–', { w: 460, h: 62, cls: 'thw-a-met hidden' }) +
      I(R + 'dom', 500, 38, '<div class="hd">DOM</div><div class="thw-a-tree" id="' + R + 'domt"></div>', { w: 280, cls: 'card blue hidden' }) +
      I(R + 'cssom', 500, 148, '<div class="hd">CSSOM</div><div class="thw-a-tree" id="' + R + 'cssomt"></div>', { w: 130, cls: 'card amber hidden' }) +
      I(R + 'rt', 640, 148, 'render tree', { w: 140, cls: 'card gray thw-a-pipe hidden' }) +
      I(R + 'lay', 640, 188, 'layout', { w: 140, cls: 'card gray thw-a-pipe hidden' }) +
      I(R + 'pt', 500, 228, 'paint', { w: 130, cls: 'card gray thw-a-pipe hidden' }) +
      I(R + 'cp', 640, 228, 'composite', { w: 140, cls: 'card gray thw-a-pipe hidden' }) +
      I(R + 'ph', 500, 268, '<div class="thw-a-ph-t thw-a-off" id="' + R + 'ph-t"><b>Winter sale</b><i></i><i></i></div>' +
        '<div class="thw-a-ph-h thw-a-off" id="' + R + 'ph-h">hero.jpg</div>', { w: 280, h: 122, cls: 'thw-a-phone hidden' }) +
      moral(R + 'moral', 'Unblock the first paint, then start the largest image as early as possible'),
    steps: steps(rRender, [
      [[0, 1, 5], 'HTML arrives in chunks, and the browser does not wait for the whole file: the <b>parser</b> turns tags into <b>DOM</b> nodes as the bytes come in.'],
      [2, 'At 120 ms the parser meets the stylesheet link and requests <b>style.css</b>. CSS is <b>render-blocking</b>: nothing is painted until the CSSOM is built, so you never see an unstyled flash.'],
      [3, 'At 140 ms it meets a plain <b>&lt;script src&gt;</b>. A script may change the page, so the parser <b>stops</b> until app.js has downloaded and run: blocked from 140 to 560 ms.'],
      [[3, 7, 8], 'app.js builds the carousel and only then adds <b>hero.jpg</b>. The preload scanner reads ahead in the HTML, but it cannot see an image that only JavaScript creates, so the biggest image starts at 560 ms.'],
      [6, 'With DOM and CSSOM ready, the browser builds the <b>render tree</b> (visible nodes and their styles), runs <b>layout</b> (sizes and positions), then <b>paints</b> and composites. First text appears: <b>FCP 620 ms</b>.'],
      [[7, 8], 'The hero arrives at 1,060 ms and is painted at 1,110 ms. It is the largest element in view, so <b>LCP = 1,110 ms</b>: the moment the page looks ready.'],
      [13, 'Fix 1: <b>defer</b>. A deferred script downloads in parallel and runs after parsing, in order (<b>async</b> runs as soon as it arrives, in any order). The parser finishes at 320 ms and FCP drops to <b>480 ms</b>.'],
      [[11, 12], 'Fix 2: <b>preload</b> the hero with fetchpriority="high". Its download starts at 130 ms from the head, so when app.js inserts the image it is already there: <b>LCP 680 ms</b>.'],
      [[14, 15], 'Two lines of HTML: FCP 620 → 480 ms and LCP 1,110 → 680 ms. Next: inline the small critical CSS, and measure on a slow phone in DevTools (Performance panel, network throttling).'],
      [[10, 11, 12, 13], 'Read every page load as a critical path: what blocks the first paint, and what delays the largest element?']
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tls-handshake': {
      facts: [
        ['TLS', 'Transport Layer Security: encryption, integrity and server authentication under HTTP (HTTPS = HTTP over TLS)'],
        ['SNI', 'Server Name Indication: the host name in ClientHello, so one IP address can serve many certificates'],
        ['Key share', 'Each side’s public (EC)DHE value; both derive the same secret, and new keys per connection give forward secrecy'],
        ['Certificate chain', 'Server (leaf) certificate → intermediate CA(s) → a root CA in the trust store; the server sends leaf + intermediates'],
        ['TLS 1.3', 'One round trip for a full handshake, only AEAD ciphers, RSA key exchange removed; 0-RTT on resumption'],
        ['HSTS', 'Strict-Transport-Security: max-age=… makes the browser use HTTPS only for that host, for that many seconds'],
        ['ECH', 'Encrypted Client Hello: a newer extension that also hides SNI from the network']
      ],
      pitfalls: [
        'Not sending the intermediate certificate: some clients fill the gap themselves, others fail with “unable to get local issuer certificate”.',
        'Letting a certificate expire. Automate renewal (for example with ACME) and alert weeks before the end date.',
        'Turning on HSTS with includeSubDomains before every subdomain supports HTTPS.',
        'Accepting non-idempotent requests (POST) as 0-RTT early data: they can be replayed.'
      ],
      uses: [
        '<code>openssl s_client -connect host:443 -servername host</code> shows the protocol, cipher and the chain the server sends.',
        '<code>curl -v</code> prints the TLS version, the ALPN result and certificate details.',
        'Load balancers and CDNs terminate TLS at the edge and hold the certificates for many sites.'
      ],
      interview: [
        { q: 'What does TLS give you?', a: 'Confidentiality (encryption), integrity (tampering is detected) and authentication of the server through its certificate chain.' },
        { q: 'Why is TLS 1.3 faster than TLS 1.2?', a: 'The client sends its key share in ClientHello, so keys are agreed after one round trip instead of two. Resumption can even carry 0-RTT data.' },
        { q: 'What is SNI for?', a: 'It tells the server which host name the client wants before encryption starts, so a shared IP address can present the right certificate.' }
      ]
    },
    'http2-http3': {
      facts: [
        ['HTTP/1.1', 'Text protocol; one request at a time per connection; browsers open up to about 6 connections per host'],
        ['HTTP/2', 'Binary frames, many streams multiplexed on one TCP connection, HPACK header compression'],
        ['Stream', 'One request/response exchange inside a connection; client-started streams have odd ids'],
        ['TCP head-of-line blocking', 'TCP delivers bytes in order, so one lost packet delays every HTTP/2 stream'],
        ['HTTP/3', 'HTTP over QUIC (UDP); TLS 1.3 built in; per-stream loss recovery; QPACK header compression'],
        ['ALPN / Alt-Svc', 'ALPN picks h2 or http/1.1 during the TLS handshake; Alt-Svc (or a DNS HTTPS record) advertises h3']
      ],
      pitfalls: [
        'Keeping HTTP/1.1 workarounds (domain sharding, sprites, huge bundles) that now hurt caching and prioritisation.',
        'Assuming HTTP/3 always works: some networks block UDP, so keep HTTP/2 over TCP as the fallback.',
        'Testing with a curl build without HTTP/3 support: <code>--http3</code> then fails; check <code>curl -V</code> for HTTP3.',
        'Comparing versions only on a fast office network, where the difference hides. Test with packet loss and high latency.'
      ],
      uses: [
        '<code>curl -sI --http2 URL</code> and <code>-w \'%{http_version}\'</code> show which version was used.',
        'The DevTools Network panel has a Protocol column (http/1.1, h2, h3).',
        'CDNs and load balancers usually speak HTTP/2 and HTTP/3 to browsers, and HTTP/1.1 or HTTP/2 to the origin.'
      ],
      interview: [
        { q: 'What problem does HTTP/2 multiplexing solve?', a: 'In HTTP/1.1 a connection carries one request at a time. HTTP/2 interleaves frames of many streams on one connection, so requests no longer queue behind each other.' },
        { q: 'Why was HTTP/3 needed if HTTP/2 already multiplexes?', a: 'HTTP/2 runs on TCP, which delivers bytes strictly in order, so one lost packet stalls all streams. QUIC recovers loss per stream and also sets up faster.' },
        { q: 'How does a browser find out a server supports HTTP/3?', a: 'From an Alt-Svc response header or a DNS HTTPS record; it then tries QUIC and falls back to TCP if that fails.' }
      ]
    },
    'cdn-edge': {
      facts: [
        ['PoP', 'Point of presence: a CDN data centre near users; it terminates TLS and serves cached copies'],
        ['Hit / miss', 'Hit: served from the edge cache. Miss: fetched from the origin (and usually stored)'],
        ['s-maxage', 'Freshness lifetime for shared caches only; overrides max-age there'],
        ['Cache key', 'What makes two requests “the same”: by default scheme, host, path and query, plus any Vary headers'],
        ['Origin shield', 'A mid-tier cache between PoPs and the origin, so a miss in many PoPs reaches the origin once'],
        ['Purge', 'Removing objects from every PoP by URL, prefix or tag after content changes']
      ],
      pitfalls: [
        'Caching a personalised page at the edge (missing <code>private</code>): one user’s data is shown to others.',
        'Marketing parameters or a <code>Vary: User-Agent</code> splitting the cache into thousands of keys.',
        'Purging everything after each deploy, which sends a stampede of misses to the origin.',
        'Reading the <code>x-cache</code> header the same way on every CDN: its name and values are vendor-specific.'
      ],
      uses: [
        'Static assets with content-hashed names and <code>max-age=31536000, immutable</code>.',
        'Short <code>s-maxage</code> on HTML so the edge absorbs traffic spikes while browsers revalidate.',
        'Hit-ratio and origin-traffic dashboards to spot cache-key problems after a release.'
      ],
      interview: [
        { q: 'Why does a CDN make even uncached requests faster?', a: 'TCP and TLS end at a nearby PoP, so the handshakes cost a few ms; the edge reuses warm connections to the origin for the one remaining long round trip.' },
        { q: 'What is the difference between max-age and s-maxage?', a: 'max-age applies to every cache, including the browser; s-maxage applies only to shared caches such as a CDN and takes priority there.' },
        { q: 'How do you ship a new JavaScript bundle without purging?', a: 'Put a content hash in the file name and cache it for a year as immutable; the new HTML points to the new name.' }
      ]
    },
    'critical-path': {
      facts: [
        ['DOM / CSSOM', 'Trees built from HTML and CSS; both are needed before the first paint'],
        ['Render-blocking', 'Stylesheets in the head: the browser does not paint until they are loaded and parsed'],
        ['Parser-blocking', 'A classic <code>&lt;script src&gt;</code> without defer/async stops HTML parsing until it has downloaded and run'],
        ['defer / async', 'defer: run after parsing, in document order. async: run as soon as downloaded, in any order'],
        ['FCP', 'First Contentful Paint: the first text or image drawn'],
        ['LCP', 'Largest Contentful Paint: the largest element in view drawn; “good” is 2.5 s or less at the 75th percentile (Core Web Vitals)'],
        ['Preload scanner', 'A look-ahead parser that finds URLs in the HTML early; it cannot see resources created by JavaScript or hidden in CSS']
      ],
      pitfalls: [
        'Lazy-loading the LCP image (<code>loading="lazy"</code>), which delays the most important download.',
        'Loading the hero image from JavaScript or a CSS background, where the preload scanner cannot find it.',
        'Preloading too many files: they compete for bandwidth and the important ones arrive later.',
        'Measuring only on a fast laptop; real users on mid-range phones see much larger numbers.'
      ],
      uses: [
        'The DevTools Performance panel and Lighthouse show FCP, LCP and the render-blocking resources.',
        'Real-user monitoring reports the 75th-percentile LCP per page type.',
        'Adding <code>defer</code> to scripts and <code>fetchpriority="high"</code> to the hero image are often the cheapest wins.'
      ],
      interview: [
        { q: 'Walk me through what happens after the HTML arrives.', a: 'Parse HTML into the DOM, fetch and parse CSS into the CSSOM, run blocking scripts, combine DOM and CSSOM into the render tree, then layout, paint and composite.' },
        { q: 'When would you use async instead of defer?', a: 'For independent scripts such as analytics that do not depend on the DOM or on other scripts; defer when order or the full DOM matters.' },
        { q: 'How would you improve a slow LCP?', a: 'Find the LCP element, make it discoverable in the HTML, give it high fetch priority, remove render-blocking work before it, and serve it small and from a CDN.' }
      ]
    }
  });
})();
