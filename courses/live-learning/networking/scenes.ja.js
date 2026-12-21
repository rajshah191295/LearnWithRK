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
    { k: 'a', name: 'アプリケーション', unit: 'data', t: 'purple', y: 68, h: 48 },
    { k: 't', name: 'トランスポート', unit: 'segment', t: 'blue', y: 122, h: 48 },
    { k: 'n', name: 'インターネット', unit: 'packet', t: 'green', y: 176, h: 48 },
    { k: 'l', name: 'リンク', unit: 'フレーム · ビット', t: 'amber', y: 230, h: 110 }
  ];
  /* PDU columns: Ethernet header | IP header | TCP header | data | FCS (centred between the stacks) */
  var COL = {
    eth: { x: 169, w: 100, t: 'amber', html: '<b>Eth</b><small>→02:…:00:02</small>' },
    ip: { x: 272, w: 116, t: 'green', html: '<b>IP</b><small>→203.0.113.10</small>' },
    tcp: { x: 391, w: 96, t: 'blue', html: '<b>TCP</b><small>51514→80</small>' },
    data: { x: 490, w: 92, t: 'purple', html: '<b>データ</b><small>GET /</small>' },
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
  var OSI = [['7', 'アプリケーション', 'HTTP', 'purple'], ['6', 'プレゼンテーション', 'TLS', 'purple'], ['5', 'セッション', 'sessions', 'purple'],
    ['4', 'トランスポート', 'TCP, UDP', 'blue'], ['3', 'ネットワーク', 'IP', 'green'], ['2', 'データリンク', 'Ethernet', 'amber'], ['1', '物理', 'bits', 'amber']];
  var oy = function (k) { return 64 + k * 36; };
  var MAP = [['アプリケーション', 0, 2, 'purple'], ['トランスポート', 3, 3, 'blue'], ['インターネット', 4, 4, 'green'], ['リンク', 5, 6, 'amber']];
  var osiIds = range(7).map(function (k) { return 'os' + k; }).join(' ') + ' ' + range(4).map(function (k) { return 'om' + k; }).join(' ') + ' os-h om-h';

  S.push({
    id: 'osi-layers', title: 'OSI と TCP/IP の階層', pillar: '基礎', file: 'terminal',
    tag: 'スタックを下るとき、各層はデータを自分のヘッダーで<b>包み</b>、上るときは 1 つずつ<b>取り外し</b>ます。',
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
      I('os-h', 196, 40, 'OSI · 7 層', { w: 196, cls: 'nw-cap hidden' }) +
      I('om-h', 420, 40, 'TCP/IP · 4 層', { w: 180, cls: 'nw-cap hidden' }) +
      OSI.map(function (o, k) {
        return I('os' + k, 196, oy(k), '<i>' + o[0] + '</i><b>' + o[1] + '</b><small>' + o[2] + '</small>', { w: 196, h: 30, cls: 'nw-osi ' + o[3] + ' hidden' });
      }).join('') +
      MAP.map(function (m, k) {
        return I('om' + k, 420, oy(m[1]), '<b>' + m[0] + '</b>', { w: 180, h: oy(m[2]) + 30 - oy(m[1]), cls: 'nw-box ' + m[3] + ' hidden' });
      }).join('') +
      moral(398, '各層は下るときにヘッダーを付け、上るときに取り外す'),
    steps: [
      { line: [0, 2], say: '<code>curl</code> が<b>アプリケーション</b>層にデータを渡します：HTTP リクエスト <code>GET /</code> です。', run: function (a) {
        lay(a, 'sa', 'purple'); a.spawn('pa-data', 'sa');
      }, wait: 2300 },
      { line: 3, say: '<b>トランスポート</b>層が TCP <b>セグメント</b>で包み、送信元と宛先の<b>ポート</b>を付けます。', run: function (a) {
        lay(a, 'st', 'blue'); a.spawn('pt-data', 'pa-data');
        a.later(450, function () { a.spawn('pt-tcp', 'st'); });
      }, wait: 2400 },
      { line: 4, say: '<b>インターネット</b>層が送信元と宛先の<b>アドレス</b>を含む IP ヘッダーを付けます：これで<b>パケット</b>になります。', run: function (a) {
        lay(a, 'sn', 'green'); a.spawn('pn-data', 'pt-data'); a.spawn('pn-tcp', 'pt-tcp');
        a.later(450, function () { a.spawn('pn-ip', 'sn'); });
      }, wait: 2500 },
      { line: 5, say: '<b>リンク</b>層が Ethernet ヘッダー（<b>MAC</b> アドレス）と FCS チェックサムを付けます：<b>フレーム</b>です。', run: function (a) {
        lay(a, 'sl', 'amber'); a.spawn('pl-data', 'pn-data'); a.spawn('pl-tcp', 'pn-tcp'); a.spawn('pl-ip', 'pn-ip');
        a.later(450, function () { a.spawn('pl-eth', 'sl'); a.spawn('pl-fcs', 'sl'); });
      }, wait: 2600 },
      { line: [6, 7, 8, 9, 10, 11], say: 'フレームは<b>ビット</b>として回線に出ていきます。<code>tcpdump</code> のようなスニファーはすべてのヘッダーをデコードします。', run: function (a) {
        a.draw('o-wire'); a.spawn('pbits', 'sl');
        a.later(300, function () { a.send('sl', 'rl', '0010…', 'nw-bitpk'); });
        a.later(1100, function () { lay(a, 'rl', 'amber'); });
      }, wait: 2700 },
      { line: [12, 13], say: '受信側は逆の順序で<b>取り外し</b>ます：MAC ✓、IP ✓、そしてポート 80 が <code>GET /</code> を Web サーバーに渡します。', run: function (a) {
        lay(a, 'rl', 'amber'); a.set('rl-s', 'MAC ✓ FCS ✓'); a.add('pl-eth pl-fcs', 'nw-strip');
        a.later(800, function () { lay(a, 'rn', 'green'); a.set('rn-s', 'IP は自分宛て ✓'); a.add('pn-ip', 'nw-strip'); });
        a.later(1600, function () { lay(a, 'rt', 'blue'); a.set('rt-s', 'ポート 80 ✓'); a.add('pt-tcp', 'nw-strip'); });
        a.later(2400, function () { lay(a, 'ra', 'purple'); a.set('ra-s', 'GET / ✓'); a.add('pa-data', 'glow'); });
      }, wait: 3600 },
      { line: [1, 2, 3, 4, 5, 6], say: '<b>OSI</b> モデルは同じ仕事を 7 つの層で名付けています。TCP/IP はそれを <b>4</b> つにまとめています。', run: function (a) {
        a.rm(sIds + ' ' + rIds + ' pa-data', 'glow'); a.hide(allChips + ' pbits'); a.rm('o-wire', 'drawn');
        a.show('os-h om-h');
        range(7).forEach(function (k) { a.later(k * 140, function () { a.show('os' + k); }); });
        a.later(1100, function () { a.show(range(4).map(function (k) { return 'om' + k; }).join(' ')); a.draw('ow0 ow1 ow2 ow3'); });
      }, wait: 3200 },
      { say: '下るときに包み、上るときに取り外す。各層が読むのは<b>自分の</b>ヘッダーだけです。', run: function (a) {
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
    id: 'ip-subnetting', title: 'IP アドレスとサブネット化', pillar: 'アドレッシング', file: 'terminal',
    tag: '<b>/26</b> プレフィックスは 32 ビットを<b>ネットワーク</b>部と<b>ホスト</b>部に分けます。この分け方で、直接通信できる相手が決まります。',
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
      I('sn-nl', SB.x, 34, 'ネットワーク · ' + PFX + ' bits', { w: divX - SB.x - 4, cls: 'nw-span blue hidden' }) +
      I('sn-hl', divX + 2, 34, 'ホスト · ' + (32 - PFX), { w: bitX(31) + SB.cw - divX - 2, cls: 'nw-span amber hidden' }) +
      bitRow('sn-ip', 62, 'IP', IPQ) +
      bitRow('sn-mask', 98, 'マスク /' + PFX, MQ) +
      bitRow('sn-net', 146, 'IP AND マスク', NQ) +
      bitRow('sn-bc', 182, 'ホストビット = 1', BQ) +
      I('sn-rng', 16, 228, '<div class="hd">ホスト · ' + dot(NQ) + '/' + PFX + '</div>' +
        '<div class="nw-rng"><span class="nw-rs">.' + NQ[3] + '<small>network</small></span>' +
        '<span class="nw-ru">.' + (NQ[3] + 1) + ' … .' + (BQ[3] - 1) + '<small>usable</small></span>' +
        '<span class="nw-rs">.' + BQ[3] + '<small>broadcast</small></span></div>' +
        '<div class="nw-calc">2⁶ = ' + (HOSTS + 2) + ' アドレス − 2 = <b>' + HOSTS + ' hosts</b></div>', { w: 388, cls: 'card green hidden' }) +
      I('sn-dec', 16, 348, '', { w: 388, h: 30, cls: 'nw-calc nw-pill hidden' }) +
      I('sn-prv', 16, 348, '<span class="chip blue">10.0.0.0/8</span><span class="chip blue">172.16.0.0/12</span><span class="chip green">192.168.0.0/16 ✓</span>', { w: 388, cls: 'nw-chips hidden' }) +
      I('sn-lan', 420, 226, '', { w: 214, h: 156, cls: 'region hidden' }) +
      I('sn-lanl', 430, 232, dot(NQ) + '/' + PFX, { cls: 'nw-note hidden' }) +
      box('sn-me', 434, 258, 92, 46, '.130', 'me', 'blue hidden') +
      box('sn-peer', 434, 326, 92, 46, '.' + PEER, 'same net', 'gray hidden') +
      box('sn-gw', 556, 292, 92, 46, '.129', 'gateway', 'gray hidden') +
      box('sn-far', 690, 292, 90, 46, '.' + FAR, 'other net', 'gray hidden') +
      moral(398, '宛先にマスクをかける：同じネットワーク → 直接配送、違えば → ゲートウェイ'),
    steps: [
      { line: [0, 1, 2, 3], say: 'IPv4 アドレスは 4 つのオクテットからなる <b>32 ビット</b>です。最後のオクテット 130 は <code>10000010</code> です。', run: function (a) {
        a.show(rowIds('sn-ip')); a.add('sn-ip', 'glow');
      }, wait: 2600 },
      { line: 4, say: '<b>/26</b> = 先頭 26 ビットが<b>ネットワーク</b>部です。マスク <b>255.255.255.192</b> により<b>ホストビットは 6 ビット</b>残ります。', run: function (a) {
        a.rm('sn-ip', 'glow'); a.show(rowIds('sn-mask')); a.draw('sn-div'); a.show('sn-nl sn-hl');
        a.later(500, function () { a.add('sn-ip sn-mask', 'nw-split'); });
      }, wait: 2800 },
      { line: 5, say: 'アドレスとマスクの <b>AND</b> でホストビットが 0 になります：<b>ネットワークアドレス</b>は <b>192.168.1.128</b> です。', run: function (a) {
        a.show(rowIds('sn-net')); a.add('sn-net', 'nw-split nw-hhot'); a.add('sn-net-d', 'nw-hot');
      }, wait: 2600 },
      { line: 6, say: 'ホストビットをすべて 1 にすると<b>ブロードキャスト</b>アドレスになります：<b>192.168.1.191</b>。', run: function (a) {
        a.rm('sn-net', 'nw-hhot'); a.rm('sn-net-d', 'nw-hot');
        a.show(rowIds('sn-bc')); a.add('sn-bc', 'nw-split nw-hhot'); a.add('sn-bc-d', 'nw-hot');
      }, wait: 2600 },
      { line: [7, 8, 9], say: '使用可能なホストは <b>.129 – .190</b> です：2⁶ = 64 アドレスからネットワークとブロードキャストを引いて <b>62</b>。', run: function (a) {
        a.rm('sn-bc', 'nw-hhot'); a.rm('sn-bc-d', 'nw-hot'); a.show('sn-rng');
      }, wait: 2700 },
      { line: [12, 13, 14], say: '<b>.150</b> に送るには：150 AND 192 = <b>128</b>。同じネットワークなので<b>直接</b>送ります。', run: function (a) {
        a.show('sn-lan sn-lanl sn-me sn-peer sn-gw'); a.draw('sn-w1');
        a.text('sn-dec', '.150 AND .192 = .128 → 同じ /26 ✓'); tone(a, 'sn-dec', 'green'); a.show('sn-dec');
        a.later(400, function () { a.send('sn-me', 'sn-peer', '', 'nw-dot'); });
        a.later(1000, function () { status(a, 'sn-peer', 'green', '直接 ✓'); });
      }, wait: 2800 },
      { line: [10, 11, 15, 16], say: '<b>.200</b> に送るには：200 AND 192 = <b>192</b> ≠ 128。別のネットワークなので<b>ゲートウェイ経由</b>になります。', run: function (a) {
        a.show('sn-far'); a.draw('sn-w2 sn-w3');
        a.text('sn-dec', '.200 AND .192 = .192 ≠ .128 → ゲートウェイ'); tone(a, 'sn-dec', 'amber');
        a.later(400, function () { a.send('sn-me', 'sn-gw', '', 'nw-dot'); });
        a.later(1100, function () { status(a, 'sn-gw', 'amber', 'forwards'); a.send('sn-gw', 'sn-far', '', 'nw-dot'); });
        a.later(1800, function () { status(a, 'sn-far', 'green', '到達 ✓'); });
      }, wait: 3000 },
      { line: 17, say: '<b>プライベート</b>アドレス範囲（10/8、172.16/12、192.168/16）はどの LAN でも再利用され、インターネット上でルーティングされることはありません。', run: function (a) {
        a.hide('sn-dec'); a.show('sn-prv');
      }, wait: 2800 },
      { say: 'プレフィックス長で分け方が決まり、1 回の AND で<b>直接</b>か<b>ゲートウェイ</b>かが決まる。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. DNS resolution ======================= */
  var DNS = { name: 'example.com', ip: '203.0.113.10', ttl: 3600, later: 58, ms: 48, resolver: '198.51.100.53' };
  var dIds = 'd-br d-os d-rs d-root d-tld d-auth';

  S.push({
    id: 'dns', title: 'DNS の名前解決', pillar: 'アプリケーション', file: 'terminal',
    tag: '名前を IP に変えるには<b>リゾルバー</b>に問い合わせます。リゾルバーは<b>ルート → TLD → 権威サーバー</b>を一度たどり、その後は<b>キャッシュ</b>します。',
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
      box('d-br', 20, 58, 170, 58, 'ブラウザ', 'キャッシュ: ?') +
      box('d-os', 20, 160, 170, 58, 'OS のスタブリゾルバー', 'hosts · キャッシュ: ?') +
      I('d-rs', 264, 152, '<b>再帰リゾルバー</b><small>' + DNS.resolver + '</small><small id="d-rs-s">キャッシュ: 空</small>', { w: 200, h: 72, cls: 'nw-box gray' }) +
      box('d-root', 560, 58, 220, 56, 'ルートサーバー  .', 'a.root-servers.net') +
      box('d-tld', 560, 146, 220, 56, 'TLD サーバー  .com', 'a.gtld-servers.net') +
      box('d-auth', 560, 234, 220, 56, '権威サーバー', 'ns1.example.com') +
      I('d-rr', 20, 236, '<div class="hd">record types</div>' +
        '<div class="nw-rr"><b class="blue">A</b><span>example.com → 203.0.113.10</span><i>IPv4</i></div>' +
        '<div class="nw-rr"><b class="purple">AAAA</b><span>example.com → 2001:db8::10</span><i>IPv6</i></div>' +
        '<div class="nw-rr"><b class="amber">CNAME</b><span>www.example.com → example.com</span><i>別名</i></div>' +
        '<div class="nw-rr"><b class="green">MX</b><span>example.com → 10 mail.example.com</span><i>メール</i></div>',
        { w: 520, cls: 'card blue hidden' }) +
      moral(398, 'リゾルバーはルート → TLD → 権威サーバーを一度たどり、その後は TTL が切れるまでキャッシュから応答する'),
    steps: [
      { line: 5, say: 'ブラウザは <b>example.com</b> の IP を必要としています。まず自分の DNS キャッシュを確認しますが、<b>ミス</b>です。', run: function (a) {
        status(a, 'd-br', 'amber', 'キャッシュ: ミス'); a.add('d-br', 'glow');
      }, wait: 2400 },
      { line: 5, say: 'OS は <code>/etc/hosts</code> と自身のキャッシュを確認しますが、ミスなので<b>再帰リゾルバー</b>に問い合わせます。', run: function (a) {
        a.rm('d-br', 'glow'); a.draw('dw-bo'); a.send('d-br', 'd-os', 'example.com?', '');
        a.later(600, function () { status(a, 'd-os', 'amber', 'hosts ✗ · キャッシュ ✗'); a.draw('dw-or'); a.send('d-os', 'd-rs', 'A?', ''); });
        a.later(1300, function () { status(a, 'd-rs', 'amber', 'キャッシュ: ミス'); });
      }, wait: 2700 },
      { line: [0, 1], say: 'リゾルバーは<b>ルート</b>サーバーに問い合わせます。ルートが知っているのは <b>.com</b> の担当者だけなので、紹介を返します。', run: function (a) {
        a.draw('dw-r0'); a.send('d-rs', 'd-root', 'example.com?', '');
        a.later(700, function () { status(a, 'd-root', 'blue', '紹介 → .com サーバー'); a.send('d-root', 'd-rs', 'NS .com', 'nw-ref'); });
      }, wait: 2500 },
      { line: 2, say: '<b>.com の TLD</b> サーバーは、example.com 自身のネームサーバーを紹介します。', run: function (a) {
        a.draw('dw-r1'); a.send('d-rs', 'd-tld', 'example.com?', '');
        a.later(700, function () { status(a, 'd-tld', 'blue', '紹介 → ns1.example.com'); a.send('d-tld', 'd-rs', 'NS ns1', 'nw-ref'); });
      }, wait: 2500 },
      { line: [3, 4], say: '<b>権威</b>サーバーがレコードを持っています：<b>A 203.0.113.10</b>、有効期間は <b>TTL 3600 秒</b>です。', run: function (a) {
        a.draw('dw-r2'); a.send('d-rs', 'd-auth', 'example.com?', '');
        a.later(700, function () { status(a, 'd-auth', 'green', 'A 203.0.113.10 · TTL 3600'); a.send('d-auth', 'd-rs', '203.0.113.10', 'ok'); });
      }, wait: 2600 },
      { line: [5, 6, 7], say: 'リゾルバーは応答を 3600 秒<b>キャッシュ</b>して返します。合計 48 ms です。', run: function (a) {
        status(a, 'd-rs', 'green', 'キャッシュ済み · TTL 3600');
        a.send('d-rs', 'd-os', '203.0.113.10', 'ok');
        a.later(650, function () { status(a, 'd-os', 'green', 'cached'); a.send('d-os', 'd-br', '203.0.113.10', 'ok'); });
        a.later(1300, function () { status(a, 'd-br', 'green', '203.0.113.10 · 48 ms'); });
      }, wait: 2800 },
      { line: [8, 9, 10], say: '58 秒後、リゾルバーは<b>キャッシュ</b>から応答します：TTL は <b>3542</b>、0 ms。ルート、TLD、権威サーバーには問い合わせません。', run: function (a) {
        a.add('d-root d-tld d-auth dw-r0 dw-r1 dw-r2', 'dim');
        a.send('d-os', 'd-rs', 'A?', '');
        a.later(600, function () { status(a, 'd-rs', 'green', 'ヒット ✓ · TTL 3542'); a.add('d-rs', 'glow'); a.send('d-rs', 'd-os', '203.0.113.10', 'ok'); });
        a.later(1200, function () { a.set('d-os-s', 'dig: 0 ms（キャッシュ）'); });
      }, wait: 3000 },
      { line: [11, 12, 13, 14, 15, 16], say: 'その他の<b>レコードタイプ</b>：IPv6 用の AAAA、別名用の CNAME、メールサーバー用の MX。', run: function (a) {
        a.rm('d-rs', 'glow'); a.show('d-rr');
      }, wait: 2800 },
      { say: 'DNS は<b>キャッシュされ、委任された</b>検索です：名前 → レコード。それぞれに TTL があります。', run: function (a) {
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
    ['dup', 4, 'sc', 'ACK ack=1101（重複）', 'amber'],
    ['b2', 5, 'cs', 'B: seq=1101（再送）', 'green'],
    ['ack3', 6, 'sc', 'ACK ack=1301', 'gray'],
    ['f1', 0, 'cs', 'FIN seq=1301', 'purple'],
    ['f2', 1, 'sc', 'ACK ack=1302', 'purple'],
    ['f3', 2, 'sc', 'FIN seq=5001', 'purple'],
    ['f4', 3, 'cs', 'ACK ack=5002', 'purple'],
    ['u1', 0, 'cs', 'データグラム 1', 'amber'],
    ['u2', 1, 'cs', 'データグラム 2', 'red', 1],
    ['u3', 2, 'cs', 'データグラム 3', 'amber']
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
    id: 'tcp-handshake', title: 'TCP：ハンドシェイクと信頼性', pillar: 'トランスポート', file: 'client.py', lang: 'python',
    tag: 'TCP はすべてのバイトに番号を付けます：<b>3 ウェイハンドシェイク</b>で番号を同期し、<b>ACK</b> で確認し、失われたものは<b>再送</b>します。',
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
      box('tc-c', TC.cx - 70, 46, 140, 50, 'クライアント', 'CLOSED') +
      box('tc-s', TC.sx - 70, 46, 140, 50, 'サーバー :80', 'LISTEN') +
      I('tc-mode', (TC.cx + TC.sx) / 2 - 40, 60, 'TCP', { w: 80, cls: 'nw-mode blue' }) +
      tMsgTags() +
      lostX('b', 'tc-x') + lostX('u2', 'tc-ux') +
      I('tc-rtol', 8, Math.round((ty(2) + ty(5)) / 2) - 12, 'RTO ⏱', { w: 82, h: 24, cls: 'nw-tag amber hidden' }) +
      I('tc-unote', (TC.cx + TC.sx) / 2 - 110, ty(3) + 6, 'ACK なし · 再送なし · 順序保証なし', { w: 220, h: 24, cls: 'nw-tag red hidden' }) +
      I('tc-buf', 584, 150, '<div class="hd">server receive buffer</div>' +
        '<div class="nw-slots"><span class="nw-slot" id="tb-a"><b>A</b><small>1001</small></span>' +
        '<span class="nw-slot" id="tb-b"><b>B</b><small>1101</small></span>' +
        '<span class="nw-slot" id="tb-c"><b>C</b><small>1201</small></span></div>' +
        '<div class="field"><i>アプリ</i><b id="tb-r">–</b></div>', { w: 196, cls: 'card blue hidden' }) +
      moral(398, 'シーケンス番号 + ACK + 再送 = 信頼性があり順序どおりのバイト列'),
    steps: [
      { line: [3, 4], say: '<code>connect()</code> がハンドシェイクを開始します：クライアントは初期シーケンス番号 <b>1000</b> の <b>SYN</b> を送ります。', run: function (a) {
        msg(a, 'syn'); status(a, 'tc-c', 'amber', 'SYN-SENT');
      }, wait: 2500 },
      { line: 5, say: 'サーバーは <b>SYN-ACK</b> で応答します：自分の seq は <b>5000</b>、<b>ack=1001</b> は次に期待するバイトです。', run: function (a) {
        msg(a, 'sa'); status(a, 'tc-s', 'amber', 'SYN-RCVD');
      }, wait: 2600 },
      { line: 6, say: 'クライアントの <b>ACK 5001</b> で 3 ウェイハンドシェイクが完了し、双方が <b>ESTABLISHED</b> になります。', run: function (a) {
        msg(a, 'ack');
        a.later(500, function () { status(a, 'tc-c', 'green', 'ESTABLISHED'); status(a, 'tc-s', 'green', 'ESTABLISHED'); });
      }, wait: 2500 },
      { line: 7, say: 'セグメント A はバイト <b>1001–1100</b> を運びます。サーバーは次に欲しいバイト <b>1101</b> を ACK します。', run: function (a) {
        clear(a, 'syn sa ack'); a.show('tc-buf'); msg(a, 'a');
        a.later(700, function () { slotOn(a, 'a', 'green'); msg(a, 'a1'); });
      }, wait: 2600 },
      { line: [8, 9], say: 'B が<b>失われます</b>。C は順序が乱れて届き、バッファに保存されます。サーバーは <b>ack=1101</b> を繰り返します。', run: function (a) {
        msg(a, 'b'); a.draw('tc-rto'); a.show('tc-rtol');
        a.later(500, function () { a.show('tc-x'); });
        a.later(900, function () { msg(a, 'c'); });
        a.later(1500, function () { slotOn(a, 'c', 'amber'); msg(a, 'dup'); });
      }, wait: 3000 },
      { line: [10, 11], say: '再送タイマーが発火します：B が<b>再送</b>されて欠けが埋まり、1 つの <b>ack=1301</b> で B と C の両方を確認します。', run: function (a) {
        a.text('tc-rtol', 'RTO 発火'); tone(a, 'tc-rtol', 'red'); msg(a, 'b2');
        a.later(700, function () { slotOn(a, 'b', 'green'); slotOn(a, 'c', 'green'); msg(a, 'ack3'); });
        a.later(1400, function () { a.set('tb-r', '1001–1300 ✓'); a.add('tc-buf', 'glow'); });
      }, wait: 3200 },
      { line: [12, 13], say: '<code>close()</code> が <b>FIN</b> を送ります。双方の FIN が ACK され（1302、次に 5002）、接続が閉じます。', run: function (a) {
        clear(a, 'a a1 b c dup b2 ack3'); a.hide('tc-x tc-rtol'); a.rm('tc-rto', 'drawn'); a.rm('tc-buf', 'glow');
        msg(a, 'f1'); status(a, 'tc-c', 'purple', 'FIN-WAIT-1');
        a.later(700, function () { msg(a, 'f2'); status(a, 'tc-s', 'purple', 'CLOSE-WAIT'); status(a, 'tc-c', 'purple', 'FIN-WAIT-2'); });
        a.later(1400, function () { msg(a, 'f3'); status(a, 'tc-s', 'purple', 'LAST-ACK'); });
        a.later(2100, function () { msg(a, 'f4'); status(a, 'tc-c', 'gray', 'TIME-WAIT'); status(a, 'tc-s', 'gray', 'CLOSED'); });
      }, wait: 3300 },
      { line: [15, 16, 17, 18], say: '<b>UDP</b> はデータグラムを送るだけです：ハンドシェイクも ACK もなく、失われたものはそのまま消えます。', run: function (a) {
        clear(a, 'f1 f2 f3 f4'); a.hide('tc-buf');
        a.text('tc-mode', 'UDP'); tone(a, 'tc-mode', 'amber');
        status(a, 'tc-c', 'gray', '状態なし'); status(a, 'tc-s', 'gray', 'UDP :53');
        msg(a, 'u1');
        a.later(500, function () { msg(a, 'u2'); });
        a.later(1000, function () { a.show('tc-ux'); msg(a, 'u3'); });
        a.later(1600, function () { a.show('tc-unote'); });
      }, wait: 3000 },
      { say: 'TCP はわずかなレイテンシと引き換えに<b>信頼性があり順序どおりの</b>配送を実現し、UDP は信頼性と引き換えに速度を得ます。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. HTTP request & response ======================= */
  var hl = function (id, text, cls) { return '<div class="nw-hl' + (cls ? ' ' + cls : '') + '" id="' + id + '">' + text + '</div>'; };
  var FAM = [['2xx', 'success', '200 OK', 'green'], ['3xx', 'redirect', '301 Moved', 'blue'], ['4xx', 'client error', '404 Not Found', 'amber'], ['5xx', 'server error', '503 Unavailable', 'red']];

  S.push({
    id: 'http', title: 'HTTP のリクエストとレスポンス', pillar: 'アプリケーション', file: 'terminal',
    tag: 'HTTP は TCP 接続上のプレーンテキストです：<b>リクエスト</b>（リクエスト行 + ヘッダー）と<b>レスポンス</b>（ステータス + ヘッダー + ボディ）。',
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
      I('h-tls', 300, 104, 'https → :443 で TLS', { w: 200, h: 26, cls: 'nw-tag purple nw-dash hidden' }) +
      I('h-req', 20, 140, '<div class="hd">リクエスト →</div>' +
        hl('hr0', '<b>GET</b> / HTTP/1.1', 'nw-reql') + hl('hr1', 'Host: example.com', 'hidden') + hl('hr2', 'Accept: */*', 'hidden') +
        hl('hr3', 'Cookie: sid=a1b2', 'nw-none green') + hl('hr4', '⏎ 空行 = ヘッダーの終わり', 'nw-mut hidden'), { w: 372, cls: 'card blue hidden' }) +
      I('h-res', 408, 140, '<div class="hd">← レスポンス</div>' +
        hl('hs0', 'HTTP/1.1 <b>200 OK</b>', 'nw-stl green') + hl('hs1', 'Content-Type: text/html') + hl('hs2', 'Content-Length: 1256') +
        hl('hs3', 'Set-Cookie: sid=a1b2', 'purple') + hl('hs4', '&lt;!doctype html&gt;… (1256 B)', 'nw-body hidden'), { w: 372, cls: 'card green hidden' }) +
      FAM.map(function (f, k) {
        return I('h-f' + k, 24 + k * 190, 320, '<b>' + f[0] + ' · ' + f[1] + '</b><small>' + f[2] + '</small>', { w: 182, h: 52, cls: 'nw-box ' + f[3] + ' hidden' });
      }).join('') +
      moral(398, 'リクエスト行 + ヘッダー → ステータス行 + ヘッダー + ボディ。再利用可能な 1 本の TCP 接続上で'),
    steps: [
      { line: [0, 1, 2, 3], say: 'curl はまず 203.0.113.10 のポート <b>80</b> への <b>TCP 接続</b>を開きます（3 ウェイハンドシェイク）。', run: function (a) {
        a.draw('h-pipe'); a.send('h-cl', 'h-sv', 'SYN', '');
        a.later(650, function () { a.send('h-sv', 'h-cl', 'SYN-ACK', ''); });
        a.later(1300, function () { a.send('h-cl', 'h-sv', 'ACK', ''); a.show('h-conn'); tone(a, 'h-conn', 'green'); a.set('h-conn', 'TCP :51514 ⇄ :80 ✓'); });
      }, wait: 2700 },
      { line: 4, say: '<code>https://</code> の場合は、ここで <b>TLS</b> ハンドシェイク（ポート 443）が行われ、以降はすべて暗号化されます。', run: function (a) {
        a.show('h-tls');
      }, wait: 2400 },
      { line: 5, say: '<b>リクエスト行</b>：メソッド <code>GET</code>、パス <code>/</code>、プロトコルバージョン HTTP/1.1。', run: function (a) {
        a.show('h-req'); a.add('hr0', 'on');
      }, wait: 2400 },
      { line: [6, 7, 8, 9], say: '<b>ヘッダー</b>がメタデータを追加します。空行でヘッダーが終わり、リクエストが送信されます。', run: function (a) {
        a.rm('hr0', 'on'); a.show('hr1 hr2 hr4');
        a.later(700, function () { a.send('h-cl', 'h-sv', 'GET /', ''); });
      }, wait: 2500 },
      { line: [10, 11, 12, 13], say: 'サーバーは<b>ステータス行</b> <code>200 OK</code> とヘッダーで応答します。そのうちの 1 つが<b>クッキー</b>を設定します。', run: function (a) {
        a.send('h-sv', 'h-cl', '200 OK', 'ok');
        a.later(600, function () { a.show('h-res'); a.add('hs0', 'on'); });
      }, wait: 2600 },
      { line: [14, 15], say: '空行の後に<b>ボディ</b>が続きます：Content-Length のとおり、ちょうど <b>1256</b> バイトの HTML です。', run: function (a) {
        a.rm('hs0', 'on'); a.show('hs4'); a.add('hs4', 'on');
      }, wait: 2400 },
      { line: [16, 17, 18, 19], say: '<b>Keep-alive</b>：次のリクエストは同じ接続を再利用し、<b>クッキー</b>を送り返します。今回は 404 です。', run: function (a) {
        a.rm('hs4', 'on'); a.set('h-conn', '再利用 · keep-alive ✓');
        a.set('hr0', '<b>GET</b> /a.css HTTP/1.1'); a.rm('hr3', 'nw-none'); a.add('hr3', 'on');
        a.later(600, function () { a.send('h-cl', 'h-sv', 'GET /a.css', ''); });
        a.later(1300, function () {
          a.send('h-sv', 'h-cl', '404', 'bad');
          a.set('hs0', 'HTTP/1.1 <b>404 Not Found</b>'); tone(a, 'hs0', 'amber');
          a.set('hs2', 'Content-Length: 153'); a.add('hs3', 'nw-none');
          a.set('hs4', '&lt;h1&gt;Not Found&lt;/h1&gt; (153 B)');
        });
      }, wait: 3200 },
      { line: [20, 21], say: 'ステータスの最初の数字が結果を物語ります：<b>2xx</b> は成功、<b>3xx</b> は別の場所へ、<b>4xx</b> はクライアントの誤り、<b>5xx</b> はサーバーの誤り。', run: function (a) {
        a.rm('hr3', 'on');
        range(4).forEach(function (k) { a.later(k * 200, function () { a.show('h-f' + k); }); });
        a.later(900, function () { a.add('h-f0 h-f2', 'glow'); });
      }, wait: 3000 },
      { say: 'HTTP はテキストの対話です：<b>リクエスト</b>を送り、<b>ステータス + ヘッダー + ボディ</b>を受け取ります。', run: function (a) {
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
  var RT = [['0.0.0.0/0', '198.51.100.1 (ISP)', '/0 ✓'], ['10.1.0.0/16', '172.16.2.2 (R4)', '/16 ✓'], ['10.1.2.0/24', '172.16.0.2 (R2)', '/24 ✓ 最長']];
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
    id: 'routing', title: 'ルーティング', pillar: 'ネットワーク', file: 'terminal',
    tag: '各ルーターはテーブルで宛先を調べ、<b>最長一致のプレフィックス</b>を選び、パケットを 1 ホップ先へ渡します。',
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
      I('r-rt', 16, 242, '<div class="hd">R1 のテーブル · 宛先 10.1.2.7</div>' + RT.map(function (r, k) {
        return '<div class="nw-rt" id="rt' + k + '"><span>' + r[0] + '</span><span>via ' + r[1] + '</span><em id="rtm' + k + '"></em></div>';
      }).join(''), { w: 440, cls: 'card gray hidden' }) +
      I('r-tr', 472, 242, '<div class="hd">traceroute -n 10.1.2.7</div>' + HOP1.map(function (h, k) {
        return '<div class="nw-hop hidden" id="tr' + k + '"><b>' + (k + 1) + '</b><span id="tr' + k + '-ip">' + h[0] + '</span><em id="tr' + k + '-t">' + h[1] + '</em><i id="tr' + k + '-n">' + h[2] + '</i></div>';
      }).join(''), { w: 308, cls: 'card purple' }) +
      moral(398, '最長プレフィックスが優先 · ホップごとに TTL − 1 · リンクに障害が起きたら次善のルートが引き継ぐ'),
    steps: [
      { line: [0, 1], say: '<code>traceroute</code> は <b>TTL 1</b> のプローブを送ります：R1 が TTL を 0 に減らして破棄し、<b>ICMP time exceeded</b> を返します。', run: function (a) {
        a.show('r-pk'); tone(a, 'r-pk', 'blue'); pkAt(a, 'h', 'TTL 1');
        a.later(600, function () { pkAt(a, 'r1', 'TTL 0'); tone(a, 'r-pk', 'red'); a.flash('r-r1', 'shake'); });
        a.later(1300, function () { a.hide('r-pk'); a.send('r-r1', 'r-h', 'ICMP', 'bad'); a.show('tr0'); });
      }, wait: 2900 },
      { line: [2, 3, 4], say: 'TTL 2、3、4 はそれぞれ 1 ホップずつ先に進み、<b>R2</b>、<b>R3</b>、そしてサーバー自体を明らかにします。', run: function (a) {
        a.hide('r-pk'); probe(a, 1, 0); probe(a, 2, 1400); probe(a, 3, 2800);
      }, wait: 4400 },
      { line: [5, 6, 7, 8], say: 'R1 の<b>ルーティングテーブル</b>には、10.1.2.7 宛てのパケットを運べるルートが 3 つあります。', run: function (a) {
        a.show('r-rt'); a.add('r-r1', 'glow'); tone(a, 'r-r1', 'blue');
      }, wait: 2500 },
      { line: 9, say: '3 つとも一致しますが、<b>/24</b> が最長（最も具体的）のプレフィックスなので、次のホップは <b>R2</b> です。', run: function (a) {
        RT.forEach(function (r, k) { a.later(k * 350, function () { a.set('rtm' + k, r[2]); }); });
        a.later(1100, function () { a.add('rt2', 'nw-best'); });
      }, wait: 2700 },
      { line: [10, 11], say: 'パケットは <b>TTL 64</b> で出発します。ルーターごとに 1 減るので、<b>TTL 61</b> で到着します。', run: function (a) {
        a.rm('r-r1', 'glow'); hot(a, ['h1', '12', '23', '3d']); trip(a, PATH1, 600);
      }, wait: 3200 },
      { line: 12, say: '<b>R1–R2 間のリンクに障害</b>が起きます：ルーティングプロトコルが /24 のルートを取り消します。', run: function (a) {
        a.hide('r-pk'); hot(a, []); a.add('rl-12', 'nw-down'); a.show('r-x'); a.flash('r-x', 'shake');
        a.rm('rt2', 'nw-best'); a.add('rt2', 'nw-gone'); a.set('rtm2', 'withdrawn');
      }, wait: 2700 },
      { line: [13, 14], say: '今度の最長一致は <b>/16 → R4</b> です：次のパケットは迂回し、やはり TTL 61 で到着します。', run: function (a) {
        a.add('rt1', 'nw-best'); a.set('rtm1', '/16 ✓ 現在の最長');
        a.later(500, function () { hot(a, ['h1', '14', '43', '3d']); trip(a, PATH2, 600); });
      }, wait: 3400 },
      { line: [15, 16, 17, 18, 19], say: '<code>traceroute</code> で新しい経路を確認します：2 ホップ目は <b>R4</b> になりました。', run: function (a) {
        HOP2.forEach(function (h, k) { a.later(k * 250, function () { hopSet(a, k, h); }); });
        a.add('tr1', 'nw-best');
      }, wait: 2800 },
      { say: 'ルーティングはホップごと：<b>最長プレフィックス → 次ホップ</b>、TTL − 1、これを繰り返す。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.NET_SCENES = S;
})();
