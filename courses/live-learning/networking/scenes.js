/* Networking track — core lessons: layers, addressing, DNS, TCP, HTTP and routing.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage (bits, seq/ack, TTLs) comes from the fixed data declared next to each scene,
 * and every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on exactly the same picture as live playback. CSS lives in track.css (nw-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var seg = function (x1, y1, x2, y2) { return 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2; };
  /* plain (always visible) SVG path */
  var path = function (id, d, cls) { return '<path id="' + id + '" class="' + cls + '" d="' + d + '"/>'; };
  /* a box with a bold title and a status line underneath (status text has id <id>-s) */
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(id, x, y, '<b>' + title + '</b><small id="' + id + '-s">' + sub + '</small>', { w: w, h: h, cls: 'nw-box ' + (cls || 'gray') });
  };
  var status = function (a, id, t, text) { tone(a, id, t); a.set(id + '-s', text); };

  var S = [];

  /* ======================= 1. OSI & TCP/IP layers ======================= */
  /* sender stack on the left, receiver on the right, the PDU being built in the middle */
  var LY = [
    { k: 'a', name: 'Application', unit: 'data', t: 'purple', y: 68, h: 48 },
    { k: 't', name: 'Transport', unit: 'segment', t: 'blue', y: 122, h: 48 },
    { k: 'n', name: 'Internet', unit: 'packet', t: 'green', y: 176, h: 48 },
    { k: 'l', name: 'Link', unit: 'frame · bits', t: 'amber', y: 230, h: 110 }
  ];
  /* PDU columns: Ethernet header | IP header | TCP header | data | FCS (centred between the stacks) */
  var COL = {
    eth: { x: 169, w: 100, t: 'amber', html: '<b>Eth</b><small>→02:…:00:02</small>' },
    ip: { x: 272, w: 116, t: 'green', html: '<b>IP</b><small>→203.0.113.10</small>' },
    tcp: { x: 391, w: 96, t: 'blue', html: '<b>TCP</b><small>51514→80</small>' },
    data: { x: 490, w: 92, t: 'purple', html: '<b>data</b><small>GET /</small>' },
    fcs: { x: 585, w: 46, t: 'amber', html: '<b>FCS</b>' }
  };
  var ROWS = { a: ['data'], t: ['tcp', 'data'], n: ['ip', 'tcp', 'data'], l: ['eth', 'ip', 'tcp', 'data', 'fcs'] };
  var chip = function (row, c) {
    var L = LY.filter(function (x) { return x.k === row; })[0], C = COL[c];
    return I('p' + row + '-' + c, C.x, L.y + 4, C.html, { w: C.w, h: 40, cls: 'nw-seg ' + C.t + ' hidden' });
  };
  var allChips = Object.keys(ROWS).map(function (r) { return ROWS[r].map(function (c) { return 'p' + r + '-' + c; }).join(' '); }).join(' ');
  var sIds = 'sa st sn sl', rIds = 'ra rt rn rl';
  var lay = function (a, id, t) { a.rm(sIds + ' ' + rIds, 'glow'); tone(a, id, t); a.add(id, 'glow'); };
  /* OSI 7 layers (top to bottom) and the TCP/IP layer each one maps to */
  var OSI = [['7', 'Application', 'HTTP', 'purple'], ['6', 'Presentation', 'TLS', 'purple'], ['5', 'Session', 'sessions', 'purple'],
    ['4', 'Transport', 'TCP, UDP', 'blue'], ['3', 'Network', 'IP', 'green'], ['2', 'Data link', 'Ethernet', 'amber'], ['1', 'Physical', 'bits', 'amber']];
  var oy = function (k) { return 64 + k * 36; };
  var MAP = [['Application', 0, 2, 'purple'], ['Transport', 3, 3, 'blue'], ['Internet', 4, 4, 'green'], ['Link', 5, 6, 'amber']];
  var osiIds = range(7).map(function (k) { return 'os' + k; }).join(' ') + ' ' + range(4).map(function (k) { return 'om' + k; }).join(' ') + ' os-h om-h';

  S.push({
    id: 'osi-layers', title: 'OSI & TCP/IP Layers', pillar: 'Foundations', file: 'terminal',
    tag: 'Going down the stack each layer <b>wraps</b> the data in its own header; going up, each layer <b>unwraps</b> one.',
    code: [
      '$ curl http://example.com/',
      '# down the sender\'s stack:',
      '#  app   GET / HTTP/1.1       data',
      '#  TCP  +ports 51514 > 80     segment',
      '#  IP   +192.0.2.10 > 203.0.113.10',
      '#  Eth  +MACs ..:01 > ..:02, +FCS',
      '#  wire 00000010 00000000 ... bits',
      '$ sudo tcpdump -e -n -c 1 port 80',
      '# 02:00:00:00:00:01 > 02:00:00:00:00:02,',
      '#  IPv4, 192.0.2.10.51514 >',
      '#  203.0.113.10.80: Flags [P.],',
      '#  length 74: HTTP: GET / HTTP/1.1',
      '# up the receiver\'s stack:',
      '#  Eth > IP > TCP :80 > web server'
    ].join('\n'),
    html: svg(
      wire('o-wire', seg(140, 311, 660, 311), { cls: 'nw-phys', marker: 'none' }) +
      MAP.map(function (m, k) {
        var cy = (oy(m[1]) + oy(m[2]) + 30) / 2;
        return wire('ow' + k, seg(394, cy, 416, cy), { cls: 'nw-mapw' });
      }).join('')) +
      I('o-ls', 16, 44, 'sender', { w: 124, cls: 'nw-cap' }) +
      I('o-lr', 660, 44, 'receiver', { w: 124, cls: 'nw-cap' }) +
      LY.map(function (L) {
        return box('s' + L.k, 16, L.y, 124, L.h, L.name, L.unit) + box('r' + L.k, 660, L.y, 124, L.h, L.name, L.unit);
      }).join('') +
      Object.keys(ROWS).map(function (r) { return ROWS[r].map(function (c) { return chip(r, c); }).join(''); }).join('') +
      I('pbits', 169, 294, '00000010 00000000 00000000 00000000 …', { w: 462, h: 34, cls: 'nw-wirebits hidden' }) +
      I('os-h', 196, 40, 'OSI · 7 layers', { w: 196, cls: 'nw-cap hidden' }) +
      I('om-h', 420, 40, 'TCP/IP · 4 layers', { w: 180, cls: 'nw-cap hidden' }) +
      OSI.map(function (o, k) {
        return I('os' + k, 196, oy(k), '<i>' + o[0] + '</i><b>' + o[1] + '</b><small>' + o[2] + '</small>', { w: 196, h: 30, cls: 'nw-osi ' + o[3] + ' hidden' });
      }).join('') +
      MAP.map(function (m, k) {
        return I('om' + k, 420, oy(m[1]), '<b>' + m[0] + '</b>', { w: 180, h: oy(m[2]) + 30 - oy(m[1]), cls: 'nw-box ' + m[3] + ' hidden' });
      }).join('') +
      moral(398, 'Each layer adds its header on the way down and removes it on the way up'),
    steps: [
      { line: [0, 2], say: '<code>curl</code> hands the <b>Application</b> layer its data: the HTTP request <code>GET /</code>.', run: function (a) {
        lay(a, 'sa', 'purple'); a.spawn('pa-data', 'sa');
      }, wait: 2300 },
      { line: 3, say: '<b>Transport</b> wraps it in a TCP <b>segment</b>, adding source and destination <b>ports</b>.', run: function (a) {
        lay(a, 'st', 'blue'); a.spawn('pt-data', 'pa-data');
        a.later(450, function () { a.spawn('pt-tcp', 'st'); });
      }, wait: 2400 },
      { line: 4, say: '<b>Internet</b> adds an IP header with source and destination <b>addresses</b>: now it is a <b>packet</b>.', run: function (a) {
        lay(a, 'sn', 'green'); a.spawn('pn-data', 'pt-data'); a.spawn('pn-tcp', 'pt-tcp');
        a.later(450, function () { a.spawn('pn-ip', 'sn'); });
      }, wait: 2500 },
      { line: 5, say: '<b>Link</b> adds an Ethernet header (<b>MAC</b> addresses) and an FCS checksum: a <b>frame</b>.', run: function (a) {
        lay(a, 'sl', 'amber'); a.spawn('pl-data', 'pn-data'); a.spawn('pl-tcp', 'pn-tcp'); a.spawn('pl-ip', 'pn-ip');
        a.later(450, function () { a.spawn('pl-eth', 'sl'); a.spawn('pl-fcs', 'sl'); });
      }, wait: 2600 },
      { line: [6, 7, 8, 9, 10, 11], say: 'The frame leaves as <b>bits</b> on the wire; a sniffer like <code>tcpdump</code> decodes every header.', run: function (a) {
        a.draw('o-wire'); a.spawn('pbits', 'sl');
        a.later(300, function () { a.send('sl', 'rl', '0010…', 'nw-bitpk'); });
        a.later(1100, function () { lay(a, 'rl', 'amber'); });
      }, wait: 2700 },
      { line: [12, 13], say: 'The receiver <b>unwraps</b> in reverse: MAC ✓, IP ✓, then port 80 hands <code>GET /</code> to the web server.', run: function (a) {
        lay(a, 'rl', 'amber'); a.set('rl-s', 'MAC ✓ FCS ✓'); a.add('pl-eth pl-fcs', 'nw-strip');
        a.later(800, function () { lay(a, 'rn', 'green'); a.set('rn-s', 'IP is mine ✓'); a.add('pn-ip', 'nw-strip'); });
        a.later(1600, function () { lay(a, 'rt', 'blue'); a.set('rt-s', 'port 80 ✓'); a.add('pt-tcp', 'nw-strip'); });
        a.later(2400, function () { lay(a, 'ra', 'purple'); a.set('ra-s', 'GET / ✓'); a.add('pa-data', 'glow'); });
      }, wait: 3600 },
      { line: [1, 2, 3, 4, 5, 6], say: 'The <b>OSI</b> model names 7 layers for the same job; TCP/IP groups them into <b>4</b>.', run: function (a) {
        a.rm(sIds + ' ' + rIds + ' pa-data', 'glow'); a.hide(allChips + ' pbits'); a.rm('o-wire', 'drawn');
        a.show('os-h om-h');
        range(7).forEach(function (k) { a.later(k * 140, function () { a.show('os' + k); }); });
        a.later(1100, function () { a.show(range(4).map(function (k) { return 'om' + k; }).join(' ')); a.draw('ow0 ow1 ow2 ow3'); });
      }, wait: 3200 },
      { say: 'Wrap on the way down, unwrap on the way up: each layer only reads <b>its own</b> header.', run: function (a) {
        a.show(osiIds); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. IP addressing & subnetting ======================= */
  var IPQ = [192, 168, 1, 130], MQ = [255, 255, 255, 192], PFX = 26;
  var NQ = IPQ.map(function (v, k) { return v & MQ[k]; });                 /* 192.168.1.128 */
  var BQ = IPQ.map(function (v, k) { return (v & MQ[k]) | (255 - MQ[k]); }); /* 192.168.1.191 */
  var HOSTS = Math.pow(2, 32 - PFX) - 2;                                    /* 62 */
  var PEER = 150, FAR = 200;                                                /* last octets of two destinations */
  var bin8 = function (n) { return ('00000000' + n.toString(2)).slice(-8); };
  var SB = { x: 140, cw: 14, gap: 10 };
  var bitX = function (k) { return SB.x + k * SB.cw + Math.floor(k / 8) * SB.gap; };
  var bitRow = function (id, y, label, q) {
    var s = q.map(bin8).join(''), h = '';
    for (var k = 0; k < 32; k++) {
      h += '<i class="nw-b ' + (k < PFX ? 'n' : 'h') + '">' + s.charAt(k) + '</i>';
      if (k % 8 === 7 && k < 31) h += '<em>.</em>';
    }
    return I(id + '-l', 16, y, label, { w: 116, h: 28, cls: 'nw-rl hidden' }) +
      I(id, SB.x, y, h, { w: 32 * SB.cw + 3 * SB.gap, h: 28, cls: 'nw-bits hidden' }) +
      I(id + '-d', 630, y, q.join('.'), { w: 154, h: 28, cls: 'nw-dec hidden' });
  };
  var rowIds = function (id) { return id + ' ' + id + '-l ' + id + '-d'; };
  var divX = bitX(PFX);
  var dot = function (q) { return q.join('.'); };

  S.push({
    id: 'ip-subnetting', title: 'IP Addressing & Subnetting', pillar: 'Addressing', file: 'terminal',
    tag: 'A <b>/26</b> prefix splits 32 bits into <b>network</b> and <b>host</b> parts — that split decides who you can reach directly.',
    code: [
      '$ ip -4 addr show eth0',
      '#  inet 192.168.1.130/26 brd 192.168.1.191',
      '$ ipcalc 192.168.1.130/26',
      '# Address:   192.168.1.130',
      '# Netmask:   255.255.255.192 = 26',
      '# Network:   192.168.1.128/26',
      '# Broadcast: 192.168.1.191',
      '# HostMin:   192.168.1.129',
      '# HostMax:   192.168.1.190',
      '# Hosts/Net: 62',
      '$ ip route',
      '# default via 192.168.1.129 dev eth0',
      '# 192.168.1.128/26 dev eth0 scope link',
      '$ ip route get 192.168.1.150',
      '# 192.168.1.150 dev eth0      (direct)',
      '$ ip route get 192.168.1.200',
      '# 192.168.1.200 via 192.168.1.129 dev eth0',
      '# private: 10/8 172.16/12 192.168/16'
    ].join('\n'),
    html: svg(
      wire('sn-div', seg(divX, 54, divX, 216), { cls: 'nw-div', marker: 'none' }) +
      wire('sn-w1', seg(480, 304, 480, 324), { cls: 'nw-path green' }) +
      wire('sn-w2', 'M 526 270 L 602 270 L 602 290', { cls: 'nw-path amber' }) +
      wire('sn-w3', seg(648, 314, 688, 314), { cls: 'nw-path amber' })) +
      I('sn-nl', SB.x, 34, 'network · ' + PFX + ' bits', { w: divX - SB.x - 4, cls: 'nw-span blue hidden' }) +
      I('sn-hl', divX + 2, 34, 'host · ' + (32 - PFX), { w: bitX(31) + SB.cw - divX - 2, cls: 'nw-span amber hidden' }) +
      bitRow('sn-ip', 62, 'IP', IPQ) +
      bitRow('sn-mask', 98, 'mask /' + PFX, MQ) +
      bitRow('sn-net', 146, 'IP AND mask', NQ) +
      bitRow('sn-bc', 182, 'host bits = 1', BQ) +
      I('sn-rng', 16, 228, '<div class="hd">hosts in ' + dot(NQ) + '/' + PFX + '</div>' +
        '<div class="nw-rng"><span class="nw-rs">.' + NQ[3] + '<small>network</small></span>' +
        '<span class="nw-ru">.' + (NQ[3] + 1) + ' … .' + (BQ[3] - 1) + '<small>usable</small></span>' +
        '<span class="nw-rs">.' + BQ[3] + '<small>broadcast</small></span></div>' +
        '<div class="nw-calc">2⁶ = ' + (HOSTS + 2) + ' addresses − 2 = <b>' + HOSTS + ' hosts</b></div>', { w: 388, cls: 'card green hidden' }) +
      I('sn-dec', 16, 348, '', { w: 388, h: 30, cls: 'nw-calc nw-pill hidden' }) +
      I('sn-prv', 16, 348, '<span class="chip blue">10.0.0.0/8</span><span class="chip blue">172.16.0.0/12</span><span class="chip green">192.168.0.0/16 ✓</span>', { w: 388, cls: 'nw-chips hidden' }) +
      I('sn-lan', 420, 226, '', { w: 214, h: 156, cls: 'region hidden' }) +
      I('sn-lanl', 430, 232, dot(NQ) + '/' + PFX, { cls: 'nw-note hidden' }) +
      box('sn-me', 434, 258, 92, 46, '.130', 'me', 'blue hidden') +
      box('sn-peer', 434, 326, 92, 46, '.' + PEER, 'same net', 'gray hidden') +
      box('sn-gw', 556, 292, 92, 46, '.129', 'gateway', 'gray hidden') +
      box('sn-far', 690, 292, 90, 46, '.' + FAR, 'other net', 'gray hidden') +
      moral(398, 'Mask the destination: same network → deliver directly, else → the gateway'),
    steps: [
      { line: [0, 1, 2, 3], say: 'An IPv4 address is <b>32 bits</b> in four octets — the last one, 130, is <code>10000010</code>.', run: function (a) {
        a.show(rowIds('sn-ip')); a.add('sn-ip', 'glow');
      }, wait: 2600 },
      { line: 4, say: '<b>/26</b> = the first 26 bits are <b>network</b>; mask <b>255.255.255.192</b> leaves <b>6 host bits</b>.', run: function (a) {
        a.rm('sn-ip', 'glow'); a.show(rowIds('sn-mask')); a.draw('sn-div'); a.show('sn-nl sn-hl');
        a.later(500, function () { a.add('sn-ip sn-mask', 'nw-split'); });
      }, wait: 2800 },
      { line: 5, say: 'Address <b>AND</b> mask zeroes the host bits: the <b>network address</b> is <b>192.168.1.128</b>.', run: function (a) {
        a.show(rowIds('sn-net')); a.add('sn-net', 'nw-split nw-hhot'); a.add('sn-net-d', 'nw-hot');
      }, wait: 2600 },
      { line: 6, say: 'Set every host bit to 1 and you get the <b>broadcast</b> address: <b>192.168.1.191</b>.', run: function (a) {
        a.rm('sn-net', 'nw-hhot'); a.rm('sn-net-d', 'nw-hot');
        a.show(rowIds('sn-bc')); a.add('sn-bc', 'nw-split nw-hhot'); a.add('sn-bc-d', 'nw-hot');
      }, wait: 2600 },
      { line: [7, 8, 9], say: 'Usable hosts are <b>.129 – .190</b>: 2⁶ = 64 addresses minus network and broadcast = <b>62</b>.', run: function (a) {
        a.rm('sn-bc', 'nw-hhot'); a.rm('sn-bc-d', 'nw-hot'); a.show('sn-rng');
      }, wait: 2700 },
      { line: [12, 13, 14], say: 'To reach <b>.150</b>: 150 AND 192 = <b>128</b> — same network, so send it <b>directly</b>.', run: function (a) {
        a.show('sn-lan sn-lanl sn-me sn-peer sn-gw'); a.draw('sn-w1');
        a.text('sn-dec', '.150 AND .192 = .128 → same /26 ✓'); tone(a, 'sn-dec', 'green'); a.show('sn-dec');
        a.later(400, function () { a.send('sn-me', 'sn-peer', '', 'nw-dot'); });
        a.later(1000, function () { status(a, 'sn-peer', 'green', 'direct ✓'); });
      }, wait: 2800 },
      { line: [10, 11, 15, 16], say: 'To reach <b>.200</b>: 200 AND 192 = <b>192</b> ≠ 128 — another network, so it goes <b>via the gateway</b>.', run: function (a) {
        a.show('sn-far'); a.draw('sn-w2 sn-w3');
        a.text('sn-dec', '.200 AND .192 = .192 ≠ .128 → gateway'); tone(a, 'sn-dec', 'amber');
        a.later(400, function () { a.send('sn-me', 'sn-gw', '', 'nw-dot'); });
        a.later(1100, function () { status(a, 'sn-gw', 'amber', 'forwards'); a.send('sn-gw', 'sn-far', '', 'nw-dot'); });
        a.later(1800, function () { status(a, 'sn-far', 'green', 'reached ✓'); });
      }, wait: 3000 },
      { line: 17, say: '<b>Private</b> ranges (10/8, 172.16/12, 192.168/16) are reused in every LAN and never routed on the internet.', run: function (a) {
        a.hide('sn-dec'); a.show('sn-prv');
      }, wait: 2800 },
      { say: 'Prefix length decides the split; one AND decides <b>direct</b> or <b>gateway</b>.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. DNS resolution ======================= */
  var DNS = { name: 'example.com', ip: '203.0.113.10', ttl: 3600, later: 58, ms: 48, resolver: '198.51.100.53' };
  var dIds = 'd-br d-os d-rs d-root d-tld d-auth';

  S.push({
    id: 'dns', title: 'DNS Resolution', pillar: 'Application', file: 'terminal',
    tag: 'A name becomes an IP by asking a <b>resolver</b>, which walks <b>root → TLD → authoritative</b> once and then <b>caches</b>.',
    code: [
      '$ dig +trace example.com',
      '# .            IN NS a.root-servers.net.',
      '# com.         IN NS a.gtld-servers.net.',
      '# example.com. IN NS ns1.example.com.',
      '# example.com. 3600 IN A 203.0.113.10',
      '$ dig example.com      # 1st lookup',
      '# example.com. 3600 IN A 203.0.113.10',
      '# ;; Query time: 48 msec',
      '$ dig example.com      # 58 s later',
      '# example.com. 3542 IN A 203.0.113.10',
      '# ;; Query time: 0 msec',
      '$ dig example.com AAAA +short',
      '# 2001:db8::10',
      '$ dig www.example.com CNAME +short',
      '# example.com.',
      '$ dig example.com MX +short',
      '# 10 mail.example.com.'
    ].join('\n'),
    html: svg(
      wire('dw-bo', seg(105, 116, 105, 158), { cls: 'nw-link', marker: 'none' }) +
      wire('dw-or', seg(190, 188, 262, 188), { cls: 'nw-link', marker: 'none' }) +
      wire('dw-r0', seg(466, 170, 558, 86), { cls: 'nw-link', marker: 'none' }) +
      wire('dw-r1', seg(466, 188, 558, 174), { cls: 'nw-link', marker: 'none' }) +
      wire('dw-r2', seg(466, 206, 558, 262), { cls: 'nw-link', marker: 'none' })) +
      box('d-br', 20, 58, 170, 58, 'Browser', 'cache: ?') +
      box('d-os', 20, 160, 170, 58, 'OS stub resolver', 'hosts · cache: ?') +
      I('d-rs', 264, 152, '<b>Recursive resolver</b><small>' + DNS.resolver + '</small><small id="d-rs-s">cache: empty</small>', { w: 200, h: 72, cls: 'nw-box gray' }) +
      box('d-root', 560, 58, 220, 56, 'Root server  .', 'a.root-servers.net') +
      box('d-tld', 560, 146, 220, 56, 'TLD server  .com', 'a.gtld-servers.net') +
      box('d-auth', 560, 234, 220, 56, 'Authoritative', 'ns1.example.com') +
      I('d-rr', 20, 236, '<div class="hd">record types</div>' +
        '<div class="nw-rr"><b class="blue">A</b><span>example.com → 203.0.113.10</span><i>IPv4</i></div>' +
        '<div class="nw-rr"><b class="purple">AAAA</b><span>example.com → 2001:db8::10</span><i>IPv6</i></div>' +
        '<div class="nw-rr"><b class="amber">CNAME</b><span>www.example.com → example.com</span><i>alias</i></div>' +
        '<div class="nw-rr"><b class="green">MX</b><span>example.com → 10 mail.example.com</span><i>mail</i></div>',
        { w: 520, cls: 'card blue hidden' }) +
      moral(398, 'Resolver walks root → TLD → authoritative once, then answers from cache until the TTL runs out'),
    steps: [
      { line: 5, say: 'The browser needs the IP of <b>example.com</b>; first it checks its own DNS cache — <b>miss</b>.', run: function (a) {
        status(a, 'd-br', 'amber', 'cache: miss'); a.add('d-br', 'glow');
      }, wait: 2400 },
      { line: 5, say: 'The OS checks <code>/etc/hosts</code> and its cache — miss — and asks the <b>recursive resolver</b>.', run: function (a) {
        a.rm('d-br', 'glow'); a.draw('dw-bo'); a.send('d-br', 'd-os', 'example.com?', '');
        a.later(600, function () { status(a, 'd-os', 'amber', 'hosts ✗ · cache ✗'); a.draw('dw-or'); a.send('d-os', 'd-rs', 'A?', ''); });
        a.later(1300, function () { status(a, 'd-rs', 'amber', 'cache: miss'); });
      }, wait: 2700 },
      { line: [0, 1], say: 'The resolver asks a <b>root</b> server, which only knows who runs <b>.com</b> — a referral.', run: function (a) {
        a.draw('dw-r0'); a.send('d-rs', 'd-root', 'example.com?', '');
        a.later(700, function () { status(a, 'd-root', 'blue', 'refer → .com servers'); a.send('d-root', 'd-rs', 'NS .com', 'nw-ref'); });
      }, wait: 2500 },
      { line: 2, say: 'The <b>.com TLD</b> server refers it on to example.com’s own name server.', run: function (a) {
        a.draw('dw-r1'); a.send('d-rs', 'd-tld', 'example.com?', '');
        a.later(700, function () { status(a, 'd-tld', 'blue', 'refer → ns1.example.com'); a.send('d-tld', 'd-rs', 'NS ns1', 'nw-ref'); });
      }, wait: 2500 },
      { line: [3, 4], say: 'The <b>authoritative</b> server holds the record: <b>A 203.0.113.10</b>, valid for <b>TTL 3600 s</b>.', run: function (a) {
        a.draw('dw-r2'); a.send('d-rs', 'd-auth', 'example.com?', '');
        a.later(700, function () { status(a, 'd-auth', 'green', 'A 203.0.113.10 · TTL 3600'); a.send('d-auth', 'd-rs', '203.0.113.10', 'ok'); });
      }, wait: 2600 },
      { line: [5, 6, 7], say: 'The resolver <b>caches</b> the answer for 3600 s and passes it back — 48 ms in total.', run: function (a) {
        status(a, 'd-rs', 'green', 'cached · TTL 3600');
        a.send('d-rs', 'd-os', '203.0.113.10', 'ok');
        a.later(650, function () { status(a, 'd-os', 'green', 'cached'); a.send('d-os', 'd-br', '203.0.113.10', 'ok'); });
        a.later(1300, function () { status(a, 'd-br', 'green', '203.0.113.10 · 48 ms'); });
      }, wait: 2800 },
      { line: [8, 9, 10], say: '58 s later the resolver answers from <b>cache</b>: TTL now <b>3542</b>, 0 ms — root, TLD and authoritative are not asked.', run: function (a) {
        a.add('d-root d-tld d-auth dw-r0 dw-r1 dw-r2', 'dim');
        a.send('d-os', 'd-rs', 'A?', '');
        a.later(600, function () { status(a, 'd-rs', 'green', 'hit ✓ · TTL 3542'); a.add('d-rs', 'glow'); a.send('d-rs', 'd-os', '203.0.113.10', 'ok'); });
        a.later(1200, function () { a.set('d-os-s', 'dig: 0 ms (cached)'); });
      }, wait: 3000 },
      { line: [11, 12, 13, 14, 15, 16], say: 'Other <b>record types</b>: AAAA for IPv6, CNAME for an alias, MX for the mail server.', run: function (a) {
        a.rm('d-rs', 'glow'); a.show('d-rr');
      }, wait: 2800 },
      { say: 'DNS is a <b>cached, delegated</b> lookup: names → records, each with a TTL.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. TCP: handshake & reliability ======================= */
  /* client ISN 1000, server ISN 5000; three 100-byte segments A, B, C at seq 1001, 1101, 1201 */
  var TC = { cx: 110, sx: 540, r0: 114, gap: 40, drop: 24 };
  var ty = function (r) { return TC.r0 + r * TC.gap; };
  var TM = [
    ['syn', 0, 'cs', 'SYN seq=1000', 'blue'],
    ['sa', 1, 'sc', 'SYN-ACK seq=5000 ack=1001', 'blue'],
    ['ack', 2, 'cs', 'ACK seq=1001 ack=5001', 'blue'],
    ['a', 0, 'cs', 'A: seq=1001, 100 B', 'green'],
    ['a1', 1, 'sc', 'ACK ack=1101', 'gray'],
    ['b', 2, 'cs', 'B: seq=1101', 'red', 1],
    ['c', 3, 'cs', 'C: seq=1201, 100 B', 'green'],
    ['dup', 4, 'sc', 'ACK ack=1101 (dup)', 'amber'],
    ['b2', 5, 'cs', 'B: seq=1101 (resend)', 'green'],
    ['ack3', 6, 'sc', 'ACK ack=1301', 'gray'],
    ['f1', 0, 'cs', 'FIN seq=1301', 'purple'],
    ['f2', 1, 'sc', 'ACK ack=1302', 'purple'],
    ['f3', 2, 'sc', 'FIN seq=5001', 'purple'],
    ['f4', 3, 'cs', 'ACK ack=5002', 'purple'],
    ['u1', 0, 'cs', 'datagram 1', 'amber'],
    ['u2', 1, 'cs', 'datagram 2', 'red', 1],
    ['u3', 2, 'cs', 'datagram 3', 'amber']
  ];
  var TG = {};
  TM.forEach(function (m) {
    var y1 = ty(m[1]), x1 = m[2] === 'cs' ? TC.cx + 2 : TC.sx - 2, x2 = m[2] === 'cs' ? TC.sx - 4 : TC.cx + 4, y2 = y1 + TC.drop;
    if (m[5]) { var f = 0.6; x2 = Math.round(x1 + (x2 - x1) * f); y2 = Math.round(y1 + TC.drop * f); }
    TG[m[0]] = { x1: x1, y1: y1, x2: x2, y2: y2, m: m };
  });
  var tMsgSvg = function () {
    return TM.map(function (m) {
      var g = TG[m[0]];
      return wire('m-' + m[0], seg(g.x1, g.y1, g.x2, g.y2), { cls: 'nw-msg ' + m[4] + (m[5] ? ' dashed' : ''), marker: m[5] ? 'none' : undefined });
    }).join('');
  };
  var tMsgTags = function () {
    return TM.map(function (m) {
      var g = TG[m[0]], w = Math.round(m[3].length * 7.4) + 18;
      var cx = m[5] ? (g.x1 + g.x2) / 2 - 20 : (TC.cx + TC.sx) / 2, cy = (g.y1 + g.y2) / 2;
      return I('l-' + m[0], Math.round(cx - w / 2), Math.round(cy - 11), m[3], { w: w, h: 22, cls: 'nw-tag ' + m[4] + ' hidden' });
    }).join('');
  };
  var msg = function (a, id) {
    var g = TG[id];
    a.draw('m-' + id); a.show('l-' + id);
    a.send([g.x1, g.y1], [g.x2, g.y2], '', 'nw-dot');
  };
  var phase = function (ids) {
    return ids.split(' ').map(function (k) { return 'm-' + k + ' l-' + k; }).join(' ');
  };
  var clear = function (a, ids) {
    ids.split(' ').forEach(function (k) { a.rm('m-' + k, 'drawn'); a.hide('l-' + k); });
  };
  var lostX = function (id, xid) { var g = TG[id]; return I(xid, g.x2 - 11, g.y2 - 11, '✗', { w: 22, h: 22, cls: 'nw-x hidden' }); };
  var slotOn = function (a, k, t) { a.add('tb-' + k, 'nw-on'); tone(a, 'tb-' + k, t); };

  S.push({
    id: 'tcp-handshake', title: 'TCP: Handshake & Reliability', pillar: 'Transport', file: 'client.py', lang: 'python',
    tag: 'TCP numbers every byte: a <b>3-way handshake</b> syncs the numbers, <b>ACKs</b> confirm them, and anything lost is <b>re-sent</b>.',
    code: [
      'import socket',
      's = socket.socket(socket.AF_INET,  # TCP',
      '                  socket.SOCK_STREAM)',
      's.connect(("203.0.113.10", 80))',
      '#  -> SYN      seq=1000',
      '#  <- SYN-ACK  seq=5000 ack=1001',
      '#  -> ACK      seq=1001 ack=5001',
      's.sendall(b"A" * 100)  # seq 1001-1100',
      's.sendall(b"B" * 100)  # seq 1101-1200',
      's.sendall(b"C" * 100)  # seq 1201-1300',
      '# B lost -> RTO fires -> kernel resends B',
      '# server reads 1001..1300 in order',
      's.close()  # FIN seq=1301',
      '#  <- ACK 1302, FIN seq=5001  -> ACK 5002',
      '',
      'u = socket.socket(socket.AF_INET,  # UDP',
      '                  socket.SOCK_DGRAM)',
      'u.sendto(b"hi", ("203.0.113.10", 53))',
      '# no handshake, no ACK, no resend'
    ].join('\n'),
    html: svg(
      path('tc-lc', seg(TC.cx, 98, TC.cx, 384), 'nw-life') +
      path('tc-ls', seg(TC.sx, 98, TC.sx, 384), 'nw-life') +
      wire('tc-rto', seg(TC.cx - 14, ty(2) + 4, TC.cx - 14, ty(5)), { cls: 'nw-rto', marker: 'none' }) +
      tMsgSvg()) +
      box('tc-c', TC.cx - 70, 46, 140, 50, 'Client', 'CLOSED') +
      box('tc-s', TC.sx - 70, 46, 140, 50, 'Server :80', 'LISTEN') +
      I('tc-mode', (TC.cx + TC.sx) / 2 - 40, 60, 'TCP', { w: 80, cls: 'nw-mode blue' }) +
      tMsgTags() +
      lostX('b', 'tc-x') + lostX('u2', 'tc-ux') +
      I('tc-rtol', 8, Math.round((ty(2) + ty(5)) / 2) - 12, 'RTO ⏱', { w: 82, h: 24, cls: 'nw-tag amber hidden' }) +
      I('tc-unote', (TC.cx + TC.sx) / 2 - 110, ty(3) + 6, 'no ACK · no resend · no order', { w: 220, h: 24, cls: 'nw-tag red hidden' }) +
      I('tc-buf', 584, 150, '<div class="hd">server receive buffer</div>' +
        '<div class="nw-slots"><span class="nw-slot" id="tb-a"><b>A</b><small>1001</small></span>' +
        '<span class="nw-slot" id="tb-b"><b>B</b><small>1101</small></span>' +
        '<span class="nw-slot" id="tb-c"><b>C</b><small>1201</small></span></div>' +
        '<div class="field"><i>app</i><b id="tb-r">–</b></div>', { w: 196, cls: 'card blue hidden' }) +
      moral(398, 'Sequence numbers + ACKs + retransmission = reliable, in-order bytes'),
    steps: [
      { line: [3, 4], say: '<code>connect()</code> starts the handshake: the client sends <b>SYN</b> with its initial sequence number <b>1000</b>.', run: function (a) {
        msg(a, 'syn'); status(a, 'tc-c', 'amber', 'SYN-SENT');
      }, wait: 2500 },
      { line: 5, say: 'The server answers <b>SYN-ACK</b>: its own seq <b>5000</b>, and <b>ack=1001</b> — the next byte it expects.', run: function (a) {
        msg(a, 'sa'); status(a, 'tc-s', 'amber', 'SYN-RCVD');
      }, wait: 2600 },
      { line: 6, say: 'The client’s <b>ACK 5001</b> completes the 3-way handshake: both sides are <b>ESTABLISHED</b>.', run: function (a) {
        msg(a, 'ack');
        a.later(500, function () { status(a, 'tc-c', 'green', 'ESTABLISHED'); status(a, 'tc-s', 'green', 'ESTABLISHED'); });
      }, wait: 2500 },
      { line: 7, say: 'Segment A carries bytes <b>1001–1100</b>; the server acks <b>1101</b>, the next byte it wants.', run: function (a) {
        clear(a, 'syn sa ack'); a.show('tc-buf'); msg(a, 'a');
        a.later(700, function () { slotOn(a, 'a', 'green'); msg(a, 'a1'); });
      }, wait: 2600 },
      { line: [8, 9], say: 'B is <b>lost</b>. C arrives out of order and is buffered; the server repeats <b>ack=1101</b>.', run: function (a) {
        msg(a, 'b'); a.draw('tc-rto'); a.show('tc-rtol');
        a.later(500, function () { a.show('tc-x'); });
        a.later(900, function () { msg(a, 'c'); });
        a.later(1500, function () { slotOn(a, 'c', 'amber'); msg(a, 'dup'); });
      }, wait: 3000 },
      { line: [10, 11], say: 'The retransmission timer fires: B is <b>re-sent</b>, the gap fills, and one <b>ack=1301</b> covers B and C.', run: function (a) {
        a.text('tc-rtol', 'RTO fired'); tone(a, 'tc-rtol', 'red'); msg(a, 'b2');
        a.later(700, function () { slotOn(a, 'b', 'green'); slotOn(a, 'c', 'green'); msg(a, 'ack3'); });
        a.later(1400, function () { a.set('tb-r', '1001–1300 ✓'); a.add('tc-buf', 'glow'); });
      }, wait: 3200 },
      { line: [12, 13], say: '<code>close()</code> sends <b>FIN</b>; each side’s FIN is ACKed (1302, then 5002) and the connection closes.', run: function (a) {
        clear(a, 'a a1 b c dup b2 ack3'); a.hide('tc-x tc-rtol'); a.rm('tc-rto', 'drawn'); a.rm('tc-buf', 'glow');
        msg(a, 'f1'); status(a, 'tc-c', 'purple', 'FIN-WAIT-1');
        a.later(700, function () { msg(a, 'f2'); status(a, 'tc-s', 'purple', 'CLOSE-WAIT'); status(a, 'tc-c', 'purple', 'FIN-WAIT-2'); });
        a.later(1400, function () { msg(a, 'f3'); status(a, 'tc-s', 'purple', 'LAST-ACK'); });
        a.later(2100, function () { msg(a, 'f4'); status(a, 'tc-c', 'gray', 'TIME-WAIT'); status(a, 'tc-s', 'gray', 'CLOSED'); });
      }, wait: 3300 },
      { line: [15, 16, 17, 18], say: '<b>UDP</b> just sends datagrams: no handshake, no ACKs — a lost one is simply gone.', run: function (a) {
        clear(a, 'f1 f2 f3 f4'); a.hide('tc-buf');
        a.text('tc-mode', 'UDP'); tone(a, 'tc-mode', 'amber');
        status(a, 'tc-c', 'gray', 'no state'); status(a, 'tc-s', 'gray', 'UDP :53');
        msg(a, 'u1');
        a.later(500, function () { msg(a, 'u2'); });
        a.later(1000, function () { a.show('tc-ux'); msg(a, 'u3'); });
        a.later(1600, function () { a.show('tc-unote'); });
      }, wait: 3000 },
      { say: 'TCP trades a little latency for <b>reliable, ordered</b> delivery; UDP trades reliability for speed.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. HTTP request & response ======================= */
  var hl = function (id, text, cls) { return '<div class="nw-hl' + (cls ? ' ' + cls : '') + '" id="' + id + '">' + text + '</div>'; };
  var FAM = [['2xx', 'success', '200 OK', 'green'], ['3xx', 'redirect', '301 Moved', 'blue'], ['4xx', 'client error', '404 Not Found', 'amber'], ['5xx', 'server error', '503 Unavailable', 'red']];

  S.push({
    id: 'http', title: 'HTTP Request & Response', pillar: 'Application', file: 'terminal',
    tag: 'HTTP is plain text over a TCP connection: a <b>request</b> (line + headers) and a <b>response</b> (status + headers + body).',
    code: [
      '$ curl -v -b \'\' http://example.com/ \\',
      '       http://example.com/a.css',
      '# *   Trying 203.0.113.10:80...',
      '# * Connected to example.com port 80',
      '#   (https: TLS handshake here, :443)',
      '# > GET / HTTP/1.1',
      '# > Host: example.com',
      '# > User-Agent: curl/8.5.0',
      '# > Accept: */*',
      '# >',
      '# < HTTP/1.1 200 OK',
      '# < Content-Type: text/html',
      '# < Content-Length: 1256',
      '# < Set-Cookie: sid=a1b2',
      '# <',
      '# <!doctype html><html>...',
      '# * Re-using existing connection',
      '# > GET /a.css HTTP/1.1',
      '# > Cookie: sid=a1b2',
      '# < HTTP/1.1 404 Not Found',
      '# 2xx success     3xx redirect',
      '# 4xx client err  5xx server err'
    ].join('\n'),
    html: svg(wire('h-pipe', seg(172, 84, 628, 84), { cls: 'nw-pipe', marker: 'none' })) +
      box('h-cl', 20, 56, 150, 56, 'curl', '192.0.2.10') +
      box('h-sv', 630, 56, 150, 56, 'example.com', '203.0.113.10:80') +
      I('h-conn', 305, 70, 'TCP :51514 ⇄ :80', { w: 190, h: 28, cls: 'nw-mode gray hidden' }) +
      I('h-tls', 300, 104, 'https → TLS on :443', { w: 200, h: 26, cls: 'nw-tag purple nw-dash hidden' }) +
      I('h-req', 20, 140, '<div class="hd">request →</div>' +
        hl('hr0', '<b>GET</b> / HTTP/1.1', 'nw-reql') + hl('hr1', 'Host: example.com', 'hidden') + hl('hr2', 'Accept: */*', 'hidden') +
        hl('hr3', 'Cookie: sid=a1b2', 'nw-none green') + hl('hr4', '⏎ blank line = end of headers', 'nw-mut hidden'), { w: 372, cls: 'card blue hidden' }) +
      I('h-res', 408, 140, '<div class="hd">← response</div>' +
        hl('hs0', 'HTTP/1.1 <b>200 OK</b>', 'nw-stl green') + hl('hs1', 'Content-Type: text/html') + hl('hs2', 'Content-Length: 1256') +
        hl('hs3', 'Set-Cookie: sid=a1b2', 'purple') + hl('hs4', '&lt;!doctype html&gt;… (1256 B)', 'nw-body hidden'), { w: 372, cls: 'card green hidden' }) +
      FAM.map(function (f, k) {
        return I('h-f' + k, 24 + k * 190, 320, '<b>' + f[0] + ' · ' + f[1] + '</b><small>' + f[2] + '</small>', { w: 182, h: 52, cls: 'nw-box ' + f[3] + ' hidden' });
      }).join('') +
      moral(398, 'Request line + headers → status line + headers + body, over one reusable TCP connection'),
    steps: [
      { line: [0, 1, 2, 3], say: 'curl first opens a <b>TCP connection</b> to 203.0.113.10 port <b>80</b> (the 3-way handshake).', run: function (a) {
        a.draw('h-pipe'); a.send('h-cl', 'h-sv', 'SYN', '');
        a.later(650, function () { a.send('h-sv', 'h-cl', 'SYN-ACK', ''); });
        a.later(1300, function () { a.send('h-cl', 'h-sv', 'ACK', ''); a.show('h-conn'); tone(a, 'h-conn', 'green'); a.set('h-conn', 'TCP :51514 ⇄ :80 ✓'); });
      }, wait: 2700 },
      { line: 4, say: 'With <code>https://</code>, a <b>TLS</b> handshake would run here (port 443) and encrypt everything after it.', run: function (a) {
        a.show('h-tls');
      }, wait: 2400 },
      { line: 5, say: 'The <b>request line</b>: method <code>GET</code>, path <code>/</code>, protocol version HTTP/1.1.', run: function (a) {
        a.show('h-req'); a.add('hr0', 'on');
      }, wait: 2400 },
      { line: [6, 7, 8, 9], say: '<b>Headers</b> add metadata; an empty line ends them, and the request is sent.', run: function (a) {
        a.rm('hr0', 'on'); a.show('hr1 hr2 hr4');
        a.later(700, function () { a.send('h-cl', 'h-sv', 'GET /', ''); });
      }, wait: 2500 },
      { line: [10, 11, 12, 13], say: 'The server replies with a <b>status line</b> <code>200 OK</code> and headers — one sets a <b>cookie</b>.', run: function (a) {
        a.send('h-sv', 'h-cl', '200 OK', 'ok');
        a.later(600, function () { a.show('h-res'); a.add('hs0', 'on'); });
      }, wait: 2600 },
      { line: [14, 15], say: 'After a blank line comes the <b>body</b>: exactly <b>1256</b> bytes of HTML, as Content-Length said.', run: function (a) {
        a.rm('hs0', 'on'); a.show('hs4'); a.add('hs4', 'on');
      }, wait: 2400 },
      { line: [16, 17, 18, 19], say: '<b>Keep-alive</b>: the next request reuses the same connection and sends the <b>cookie</b> back — this one is a 404.', run: function (a) {
        a.rm('hs4', 'on'); a.set('h-conn', 'reused · keep-alive ✓');
        a.set('hr0', '<b>GET</b> /a.css HTTP/1.1'); a.rm('hr3', 'nw-none'); a.add('hr3', 'on');
        a.later(600, function () { a.send('h-cl', 'h-sv', 'GET /a.css', ''); });
        a.later(1300, function () {
          a.send('h-sv', 'h-cl', '404', 'bad');
          a.set('hs0', 'HTTP/1.1 <b>404 Not Found</b>'); tone(a, 'hs0', 'amber');
          a.set('hs2', 'Content-Length: 153'); a.add('hs3', 'nw-none');
          a.set('hs4', '&lt;h1&gt;Not Found&lt;/h1&gt; (153 B)');
        });
      }, wait: 3200 },
      { line: [20, 21], say: 'The first digit of the status tells the story: <b>2xx</b> ok, <b>3xx</b> go elsewhere, <b>4xx</b> your fault, <b>5xx</b> server’s fault.', run: function (a) {
        a.rm('hr3', 'on');
        range(4).forEach(function (k) { a.later(k * 200, function () { a.show('h-f' + k); }); });
        a.later(900, function () { a.add('h-f0 h-f2', 'glow'); });
      }, wait: 3000 },
      { say: 'HTTP is a text conversation: <b>request</b> in, <b>status + headers + body</b> out.', run: function (a) {
        a.rm('h-f0 h-f2', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. Routing ======================= */
  var NC = { h: [71, 143], r1: [214, 143], r2: [364, 77], r4: [364, 209], r3: [514, 143], d: [701, 143] };
  var PATH1 = ['h', 'r1', 'r2', 'r3', 'd'], PATH2 = ['h', 'r1', 'r4', 'r3', 'd'];
  var TTL0 = 64;
  var pkAt = function (a, n, label) { a.move('r-pk', NC[n][0] - 36, NC[n][1] - 25 - 27); a.text('r-pk', label); };
  /* a packet with TTL 64 hops along `p`; every router decrements TTL by one */
  var trip = function (a, p, gap) {
    a.show('r-pk'); tone(a, 'r-pk', 'blue'); pkAt(a, p[0], 'TTL ' + TTL0);
    p.slice(1).forEach(function (n, k) {
      a.later((k + 1) * gap, function () {
        var ttl = TTL0 - Math.min(k + 1, p.length - 2);
        pkAt(a, n, 'TTL ' + ttl + (n === 'd' ? ' ✓' : ''));
        if (n === 'd') tone(a, 'r-pk', 'green');
      });
    });
  };
  var LINKS = { h1: ['h', 'r1'], 12: ['r1', 'r2'], 23: ['r2', 'r3'], 14: ['r1', 'r4'], 43: ['r4', 'r3'], '3d': ['r3', 'd'] };
  var EDGE = {
    h1: seg(126, 143, 166, 143), 12: seg(262, 130, 316, 90), 23: seg(412, 90, 466, 130),
    14: seg(262, 156, 316, 196), 43: seg(412, 196, 466, 156), '3d': seg(562, 143, 624, 143)
  };
  var hot = function (a, keys) { a.rm('rl-h1 rl-12 rl-23 rl-14 rl-43 rl-3d', 'nw-hot'); a.add(keys.map(function (k) { return 'rl-' + k; }), 'nw-hot'); };
  var RT = [['0.0.0.0/0', '198.51.100.1 (ISP)', '/0 ✓'], ['10.1.0.0/16', '172.16.2.2 (R4)', '/16 ✓'], ['10.1.2.0/24', '172.16.0.2 (R2)', '/24 ✓ longest']];
  var HOP1 = [['10.0.0.1', '0.8 ms', 'R1'], ['172.16.0.2', '2.1 ms', 'R2'], ['172.16.1.2', '3.4 ms', 'R3'], ['10.1.2.7', '4.0 ms', '']];
  var HOP2 = [['10.0.0.1', '0.8 ms', 'R1'], ['172.16.2.2', '2.6 ms', 'R4'], ['172.16.3.2', '3.9 ms', 'R3'], ['10.1.2.7', '4.5 ms', '']];
  var hopSet = function (a, k, h) { a.set('tr' + k + '-ip', h[0]); a.set('tr' + k + '-t', h[1]); a.text('tr' + k + '-n', h[2]); };
  /* traceroute probe with TTL k+1: dies at the (k+1)-th hop, which answers with ICMP */
  var probe = function (a, k, t0) {
    var n = PATH1[k + 1];
    a.later(t0, function () { a.send('r-h', 'r-' + n, 'TTL ' + (k + 1), ''); });
    a.later(t0 + 700, function () {
      a.send('r-' + n, 'r-h', n === 'd' ? 'reply' : 'ICMP', n === 'd' ? 'ok' : 'bad');
      a.show('tr' + k);
    });
  };

  S.push({
    id: 'routing', title: 'Routing', pillar: 'Network', file: 'terminal',
    tag: 'Each router looks up the destination in its table, picks the <b>longest matching prefix</b>, and passes the packet one hop on.',
    code: [
      '$ traceroute -n 10.1.2.7',
      '#  1  10.0.0.1     0.8 ms    R1',
      '#  2  172.16.0.2   2.1 ms    R2',
      '#  3  172.16.1.2   3.4 ms    R3',
      '#  4  10.1.2.7     4.0 ms',
      '$ ip route               # on R1',
      '# default via 198.51.100.1 dev eth0',
      '# 10.1.0.0/16 via 172.16.2.2 dev eth2',
      '# 10.1.2.0/24 via 172.16.0.2 dev eth1',
      '# 10.1.2.7 fits all 3: /24 is longest',
      '$ ip route get 10.1.2.7  # on R1',
      '# 10.1.2.7 via 172.16.0.2 dev eth1',
      '# !! link R1-R2 down: /24 withdrawn',
      '$ ip route get 10.1.2.7  # on R1',
      '# 10.1.2.7 via 172.16.2.2 dev eth2',
      '$ traceroute -n 10.1.2.7',
      '#  1  10.0.0.1     0.8 ms    R1',
      '#  2  172.16.2.2   2.6 ms    R4',
      '#  3  172.16.3.2   3.9 ms    R3',
      '#  4  10.1.2.7     4.5 ms'
    ].join('\n'),
    html: svg(Object.keys(EDGE).map(function (k) { return path('rl-' + k, EDGE[k], 'nw-edge'); }).join('')) +
      box('r-h', 16, 118, 110, 50, 'laptop', '10.0.0.5', 'blue') +
      box('r-r1', 166, 118, 96, 50, 'R1', '10.0.0.1') +
      box('r-r2', 316, 52, 96, 50, 'R2', '172.16.0.2') +
      box('r-r4', 316, 184, 96, 50, 'R4', '172.16.2.2') +
      box('r-r3', 466, 118, 96, 50, 'R3', '10.1.2.0/24') +
      box('r-d', 626, 118, 154, 50, 'server', '10.1.2.7', 'green') +
      I('r-x', 277, 98, '✗', { w: 24, h: 24, cls: 'nw-x hidden' }) +
      I('r-pk', NC.h[0] - 36, NC.h[1] - 52, 'TTL 64', { w: 72, h: 24, cls: 'nw-pk blue hidden' }) +
      I('r-rt', 16, 242, '<div class="hd">R1 table · dst 10.1.2.7</div>' + RT.map(function (r, k) {
        return '<div class="nw-rt" id="rt' + k + '"><span>' + r[0] + '</span><span>via ' + r[1] + '</span><em id="rtm' + k + '"></em></div>';
      }).join(''), { w: 440, cls: 'card gray hidden' }) +
      I('r-tr', 472, 242, '<div class="hd">traceroute -n 10.1.2.7</div>' + HOP1.map(function (h, k) {
        return '<div class="nw-hop hidden" id="tr' + k + '"><b>' + (k + 1) + '</b><span id="tr' + k + '-ip">' + h[0] + '</span><em id="tr' + k + '-t">' + h[1] + '</em><i id="tr' + k + '-n">' + h[2] + '</i></div>';
      }).join(''), { w: 308, cls: 'card purple' }) +
      moral(398, 'Longest prefix wins · TTL − 1 per hop · when a link fails, the next-best route takes over'),
    steps: [
      { line: [0, 1], say: '<code>traceroute</code> sends a probe with <b>TTL 1</b>: R1 decrements it to 0, drops it and replies <b>ICMP time exceeded</b>.', run: function (a) {
        a.show('r-pk'); tone(a, 'r-pk', 'blue'); pkAt(a, 'h', 'TTL 1');
        a.later(600, function () { pkAt(a, 'r1', 'TTL 0'); tone(a, 'r-pk', 'red'); a.flash('r-r1', 'shake'); });
        a.later(1300, function () { a.hide('r-pk'); a.send('r-r1', 'r-h', 'ICMP', 'bad'); a.show('tr0'); });
      }, wait: 2900 },
      { line: [2, 3, 4], say: 'TTL 2, 3, 4 each get one hop further — revealing <b>R2</b>, <b>R3</b>, then the server itself.', run: function (a) {
        a.hide('r-pk'); probe(a, 1, 0); probe(a, 2, 1400); probe(a, 3, 2800);
      }, wait: 4400 },
      { line: [5, 6, 7, 8], say: 'R1’s <b>routing table</b> has three routes that could carry a packet for 10.1.2.7.', run: function (a) {
        a.show('r-rt'); a.add('r-r1', 'glow'); tone(a, 'r-r1', 'blue');
      }, wait: 2500 },
      { line: 9, say: 'All three match, but <b>/24</b> is the longest (most specific) prefix — so the next hop is <b>R2</b>.', run: function (a) {
        RT.forEach(function (r, k) { a.later(k * 350, function () { a.set('rtm' + k, r[2]); }); });
        a.later(1100, function () { a.add('rt2', 'nw-best'); });
      }, wait: 2700 },
      { line: [10, 11], say: 'A packet leaves with <b>TTL 64</b>; every router subtracts 1, so it arrives with <b>TTL 61</b>.', run: function (a) {
        a.rm('r-r1', 'glow'); hot(a, ['h1', '12', '23', '3d']); trip(a, PATH1, 600);
      }, wait: 3200 },
      { line: 12, say: 'The <b>R1–R2 link fails</b>: the routing protocol withdraws the /24 route.', run: function (a) {
        a.hide('r-pk'); hot(a, []); a.add('rl-12', 'nw-down'); a.show('r-x'); a.flash('r-x', 'shake');
        a.rm('rt2', 'nw-best'); a.add('rt2', 'nw-gone'); a.set('rtm2', 'withdrawn');
      }, wait: 2700 },
      { line: [13, 14], say: 'Now the longest match is <b>/16 → R4</b>: the next packet reroutes and still arrives with TTL 61.', run: function (a) {
        a.add('rt1', 'nw-best'); a.set('rtm1', '/16 ✓ longest now');
        a.later(500, function () { hot(a, ['h1', '14', '43', '3d']); trip(a, PATH2, 600); });
      }, wait: 3400 },
      { line: [15, 16, 17, 18, 19], say: '<code>traceroute</code> confirms the new path: hop 2 is now <b>R4</b>.', run: function (a) {
        HOP2.forEach(function (h, k) { a.later(k * 250, function () { hopSet(a, k, h); }); });
        a.add('tr1', 'nw-best');
      }, wait: 2800 },
      { say: 'Routing is per hop: <b>longest prefix → next hop</b>, TTL − 1, repeat.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.NET_SCENES = S;
})();
