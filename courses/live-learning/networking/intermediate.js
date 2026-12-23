/* Networking track — intermediate lessons: TCP vs UDP, switching & ARP, firewalls, WebSockets.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data next to each lesson (with a check that throws
 * if it drifts), and every step sets its end state directly (a.later runs immediately while
 * fast-forwarding), so deep links land on the same picture as live playback.
 * Reuses the track's stage classes from track.css (nw-box, nw-tag, nw-mode, nw-x, nw-hl, nw-pipe).
 * CSS: intermediate.css. Every new class and every element id is prefixed dnw-m-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'dnw-m-';
  var TONES = 'gray blue green red amber purple';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  /* short ids → prefixed element ids */
  var q = function (s) { return Array.isArray(s) ? s : String(s).trim().split(/\s+/).map(function (k) { return P + k; }); };
  var t1 = function (x) { return Array.isArray(x) ? x : P + x; };
  var it = function (id, x, y, html, o) { return I(P + id, x, y, html, o); };
  var wr = function (id, d, o) { return wire(P + id, d, o); };
  var sid = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var seg = function (x1, y1, x2, y2) { return 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2; };
  var moral = function (id, text) { return it(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var box = function (id, x, y, w, h, title, sub, cls) {
    return it(id, x, y, '<b>' + title + '</b><small id="' + P + id + '-s">' + sub + '</small>', { w: w, h: h, cls: 'nw-box ' + (cls || 'gray') });
  };
  var fld = function (id, k, v, cls) {
    return '<div class="field' + (cls ? ' ' + cls : '') + '" id="' + P + id + '"><i id="' + P + id + '-k">' + k + '</i><b id="' + P + id + '-v">' + v + '</b></div>';
  };
  var fmt = function (n) { return n.toLocaleString('en-US'); };
  /* the player API with every id prefixed */
  var px = function (a) {
    var b = {
      show: function (s) { a.show(q(s)); }, hide: function (s) { a.hide(q(s)); },
      add: function (s, c) { a.add(q(s), c); }, rm: function (s, c) { a.rm(q(s), c); },
      set: function (s, h) { a.set(q(s), h); }, text: function (s, h) { a.text(q(s), h); },
      draw: function (s) { a.draw(q(s)); }, undraw: function (s) { a.rm(q(s), 'drawn'); },
      flash: function (s, c) { a.flash(q(s), c); }, move: function (s, x, y) { a.move(q(s), x, y); },
      css: function (s, p, v) { a.css(q(s), p, v); },
      send: function (f, t, l, c) { a.send(t1(f), t1(t), l, c); },
      later: a.later
    };
    b.tone = function (s, t) { b.rm(s, TONES); if (t) b.add(s, t); };
    b.status = function (id, t, text) { b.tone(id, t); b.text(id + '-s', text); };
    return b;
  };

  var S = [];

  /* ======================= 1. TCP vs UDP ======================= */
  /* six game updates, one every 50 ms; one-way delay 40 ms; update #3 is lost; TCP resends it after a 200 ms timeout */
  var TU = { n: 6, every: 50, delay: 40, lost: 2, rto: 200, data: 20, ip: 20, tcp: 20, udp: 8 };
  var TU_SEND = range(TU.n).map(function (i) { return i * TU.every; });
  var TU_ARR = TU_SEND.map(function (t, i) { return t + TU.delay + (i === TU.lost ? TU.rto : 0); });
  /* TCP hands bytes to the app in order: an update waits for every earlier one */
  var TU_TCP = []; TU_ARR.forEach(function (t, i) { TU_TCP[i] = Math.max(t, i ? TU_TCP[i - 1] : 0); });
  var TU_UDP = TU_ARR.map(function (t, i) { return i === TU.lost ? null : t; });
  var maxGap = function (d) {
    var got = d.filter(function (x) { return x !== null; }), g = 0;
    for (var k = 1; k < got.length; k++) g = Math.max(g, got[k] - got[k - 1]);
    return g;
  };
  var TU_GT = maxGap(TU_TCP), TU_GU = maxGap(TU_UDP);
  var TU_RATE = 1000 / TU.every;
  var TU_BT = TU.data + TU.ip + TU.tcp, TU_BU = TU.data + TU.ip + TU.udp;
  if (TU_TCP.join() !== '40,90,340,340,340,340' || TU_GT !== 250 || TU_GU !== 100 || TU_BT !== 60 || TU_BU !== 48 ||
    TU_BT * TU_RATE !== 1200 || TU_BU * TU_RATE !== 960) throw new Error('tcp-vs-udp: data');
  var TU_LANES = [{ k: 't', y: 44, name: 'TCP', sub: 'ordered stream', t: 'blue' }, { k: 'u', y: 164, name: 'UDP', sub: 'datagrams', t: 'amber' }];
  var TU_SX = function (i) { return 156 + i * 76; };
  var tuSlots = function (k, from, to) { return range(to - from).map(function (j) { return k + '-s' + (from + j); }).join(' '); };

  S.push({
    level: 'mid', id: 'tcp-vs-udp', title: 'TCP vs UDP: Choosing a Transport', pillar: 'Transport', file: 'game_net.py', lang: 'python',
    tag: 'TCP delivers every byte <b>in order</b>, so one loss stalls everything behind it; UDP lets the app <b>skip</b> stale data.',
    code: [
      'import socket, struct, time',
      'UDP = (socket.AF_INET, socket.SOCK_DGRAM)',
      '# client: a position update every 50 ms',
      'c = socket.socket(*UDP)',
      'for seq in range(1, 7):',
      '    msg = struct.pack("!I", seq) + pos()',
      '    c.sendto(msg, ("203.0.113.10", 7777))',
      '    time.sleep(0.05)',
      '',
      '# server: keep only the newest update',
      's = socket.socket(*UDP)',
      's.bind(("0.0.0.0", 7777))',
      'last = 0',
      'while True:',
      '    data, addr = s.recvfrom(64)',
      '    n = struct.unpack("!I", data[:4])[0]',
      '    if n <= last:',
      '        continue        # old or duplicate',
      '    last = n',
      '    move_player(data[4:])',
      '',
      '# TCP: a lost segment holds back every',
      '# later byte (head-of-line blocking)',
      '# headers: IP 20 B + TCP 20 B or UDP 8 B',
      '# 20 B of data: TCP 60 B, UDP 48 B'
    ].join('\n'),
    html: TU_LANES.map(function (L) {
      return it(L.k + '-reg', 16, L.y, '', { w: 768, h: 108, cls: 'region' }) +
        box(L.k + '-lb', 28, L.y + 29, 112, 50, L.name, L.sub, L.t) +
        range(TU.n).map(function (i) {
          return box(L.k + '-s' + i, TU_SX(i), L.y + 29, 68, 50, '#' + (i + 1), 't=' + TU_SEND[i], 'gray hidden');
        }).join('') +
        it(L.k + '-x', TU_SX(TU.lost) + 54, L.y + 20, '✗', { w: 22, h: 22, cls: 'nw-x hidden' }) +
        box(L.k + '-res', 628, L.y + 29, 144, 50, 'longest gap', '–', 'gray hidden');
    }).join('') +
      it('t-hol', TU_SX(TU.lost + 1), 50, 'head-of-line blocking', { w: 3 * 76 - 8, h: 22, cls: 'nw-tag amber hidden' }) +
      it('u-skip', TU_SX(TU.lost + 1), 170, 'newest update wins', { w: 3 * 76 - 8, h: 22, cls: 'nw-tag green hidden' }) +
      it('ovh', 16, 288, '<div class="hd">bytes per update · ' + TU.data + ' B of game data</div>' +
        fld('ovh-t', 'TCP · ' + TU.data + ' + ' + TU.ip + ' + ' + TU.tcp, TU_BT + ' B · ' + fmt(TU_BT * TU_RATE) + ' B/s') +
        fld('ovh-u', 'UDP · ' + TU.data + ' + ' + TU.ip + ' + ' + TU.udp, TU_BU + ' B · ' + fmt(TU_BU * TU_RATE) + ' B/s'),
        { w: 380, cls: 'card blue hidden' }) +
      it('pick', 404, 288, '<div class="hd">pick by what late data is worth</div>' +
        fld('pick-t', 'TCP', 'web · APIs · files · SSH') + fld('pick-u', 'UDP', 'DNS · voice · games · QUIC'),
        { w: 380, cls: 'card purple hidden' }) +
      moral('tu-moral', 'Need every byte in order → TCP · need the newest data fast → UDP'),
    steps: [
      { line: [2, 3, 4, 5, 6, 7], say: 'A game sends a <b>position update</b> every ' + TU.every + ' ms: six updates, numbered #1–#6. We send them over TCP and over UDP.', run: function (a) {
        var b = px(a);
        b.show(tuSlots('t', 0, TU.n) + ' ' + tuSlots('u', 0, TU.n));
      }, wait: 2600 },
      { line: [5, 6], say: 'Both lanes cross the same network: <b>' + TU.delay + ' ms</b> one way. #1 and #2 reach the app at <b>' + TU_TCP[0] + '</b> and <b>' + TU_TCP[1] + ' ms</b>.', run: function (a) {
        var b = px(a);
        [0, 1].forEach(function (i) {
          b.later(i * 500, function () {
            b.send('t-lb', 't-s' + i, '', 'nw-dot'); b.send('u-lb', 'u-s' + i, '', 'nw-dot');
            b.status('t-s' + i, 'green', TU_TCP[i] + ' ms'); b.status('u-s' + i, 'green', TU_UDP[i] + ' ms');
          });
        });
      }, wait: 2600 },
      { line: 6, say: 'Update <b>#3</b> is <b>lost</b> on the way — in both lanes.', run: function (a) {
        var b = px(a);
        b.show('t-x u-x'); b.flash('t-x u-x', 'shake');
        b.status('t-s' + TU.lost, 'red', 'lost'); b.status('u-s' + TU.lost, 'red', 'lost');
      }, wait: 2400 },
      { line: [21, 22], say: 'TCP must hand over bytes <b>in order</b>. #4–#6 arrive at ' + TU_ARR.slice(3).join(', ') + ' ms, but they <b>wait</b> in the buffer behind the gap.', run: function (a) {
        var b = px(a);
        range(3).forEach(function (j) {
          var i = TU.lost + 1 + j;
          b.later(j * 400, function () { b.send('t-lb', 't-s' + i, '', 'nw-dot'); b.status('t-s' + i, 'amber', 'held'); });
        });
        b.later(1300, function () { b.show('t-hol'); });
      }, wait: 3000 },
      { line: [21, 22], say: 'After a <b>' + TU.rto + ' ms</b> timeout, #3 is resent and lands at <b>' + TU_TCP[TU.lost] + ' ms</b>. Then #3–#6 all reach the app at once: a <b>' + TU_GT + ' ms</b> freeze.', run: function (a) {
        var b = px(a);
        b.hide('t-x'); b.send('t-lb', 't-s' + TU.lost, '#3', '');
        b.later(800, function () {
          range(TU.n - TU.lost).forEach(function (j) { b.status('t-s' + (TU.lost + j), 'green', TU_TCP[TU.lost + j] + ' ms'); });
          b.tone('t-hol', 'red');
          b.show('t-res'); b.status('t-res', 'red', TU_GT + ' ms');
        });
      }, wait: 3200 },
      { line: [13, 14, 15, 16, 17, 18, 19], say: 'Over UDP, #4–#6 reach the app at <b>' + TU_UDP.slice(3).join(', ') + ' ms</b>. #3 is skipped: a newer position already replaced it. Longest gap: <b>' + TU_GU + ' ms</b>.', run: function (a) {
        var b = px(a);
        range(3).forEach(function (j) {
          var i = TU.lost + 1 + j;
          b.later(j * 400, function () { b.send('u-lb', 'u-s' + i, '', 'nw-dot'); b.status('u-s' + i, 'green', TU_UDP[i] + ' ms'); });
        });
        b.later(1300, function () {
          b.status('u-s' + TU.lost, 'gray', 'skipped'); b.hide('u-x'); b.show('u-skip');
          b.show('u-res'); b.status('u-res', 'green', TU_GU + ' ms');
        });
      }, wait: 3200 },
      { line: [23, 24], say: 'Headers cost bytes too. With ' + TU.data + ' B of data, a TCP packet is <b>' + TU_BT + ' B</b> and a UDP one <b>' + TU_BU + ' B</b>. At ' + TU_RATE + ' updates a second: ' +
        fmt(TU_BT * TU_RATE) + ' vs ' + fmt(TU_BU * TU_RATE) + ' B/s.', run: function (a) {
        var b = px(a);
        b.show('ovh');
      }, wait: 3000 },
      { line: [0, 1], say: 'Pick by what <b>late data</b> is worth: files and web pages need every byte (TCP); voice, games and DNS want speed (UDP). <b>QUIC</b> builds its own reliability on UDP.', run: function (a) {
        var b = px(a);
        b.show('pick');
      }, wait: 3200 },
      { say: 'TCP = reliable and in order, at the cost of stalls. UDP = no guarantees, so the app decides.', run: function (a) {
        px(a).show('tu-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Switching & ARP ======================= */
  /* one switch, four ports; host A pings B on the same /24 with an empty ARP cache */
  var SW_H = [
    { k: 'a', name: 'Host A', ip: '192.168.1.10', mac: '02:00:00:00:00:0a', port: 1 },
    { k: 'c', name: 'Host C', ip: '192.168.1.30', mac: '02:00:00:00:00:1e', port: 2 },
    { k: 'b', name: 'Host B', ip: '192.168.1.20', mac: '02:00:00:00:00:14', port: 3 },
    { k: 'g', name: 'Gateway', ip: '192.168.1.1', mac: '02:00:00:00:00:01', port: 4 }
  ];
  var SW_BC = 'ff:ff:ff:ff:ff:ff', SW_FAR = '198.51.100.7', SW_AGE = 300;
  var SW_FLOOD = SW_H.filter(function (h) { return h.k !== 'a'; });
  var last2 = function (ip) { return '.' + ip.split('.')[3]; };
  var shortMac = function (m) { return '…:' + m.slice(-2); };
  var hx = function (k) { return 30 + k * 190; };
  var H = {}; SW_H.forEach(function (h, k) { H[h.k] = h; h.i = k; });
  if (SW_FLOOD.length !== 3 || SW_H.length !== 4 || last2(H.b.ip) !== '.20') throw new Error('switching-arp: data');
  var swFrame = function (b, dst, src, what) { b.set('fr-d-v', dst); b.set('fr-s-v', src); b.set('fr-w-v', what); };

  S.push({
    level: 'mid', id: 'switching-arp', title: 'Switching & ARP', pillar: 'Link', file: 'terminal',
    tag: 'Inside one network, frames go by <b>MAC address</b>: <b>ARP</b> finds the MAC for an IP, and the switch <b>learns</b> which port each MAC is on.',
    code: [
      '$ ip neigh show              # ARP cache',
      '#   (empty)',
      '$ ping -c1 192.168.1.20      # same /24',
      '$ sudo tcpdump -e -n arp',
      '# :0a > ff:ff:ff:ff:ff:ff ARP Request',
      '#   who-has 192.168.1.20 tell 192.168.1.10',
      '# :14 > :0a ARP Reply',
      '#   192.168.1.20 is-at 02:00:00:00:00:14',
      '$ ip neigh show',
      '# 192.168.1.20 lladdr ..:14 REACHABLE',
      '# switch> show mac address-table',
      '#   port 1   02:00:00:00:00:0a',
      '#   port 3   02:00:00:00:00:14',
      '#   (unknown or broadcast dst: flood)',
      '#   (idle 300 s: entry aged out)',
      '$ ping -c1 198.51.100.7      # other net',
      '$ ip neigh show 192.168.1.1  # gateway',
      '# 192.168.1.1 lladdr ..:01 REACHABLE'
    ].join('\n'),
    html: svg(SW_H.map(function (h, k) {
      return wr('w' + h.k, seg(323 + k * 51, 88, hx(k) + 75, 172), { cls: 'nw-path', marker: 'none' });
    }).join('')) +
      box('ping', 16, 28, 250, 52, 'ping ' + H.b.ip, 'same /24 → direct', 'blue') +
      box('sw', 300, 28, 200, 60, 'Switch', SW_H.length + ' ports', 'purple') +
      SW_H.map(function (h, k) {
        return it('pt' + h.k, hx(k) + 45, 148, 'port ' + h.port, { w: 60, cls: 'nw-note ' + P + 'center' }) +
          box(h.k, hx(k), 172, 150, 58, h.name, last2(h.ip) + ' · ' + shortMac(h.mac), h.k === 'a' ? 'blue' : 'gray');
      }).join('') +
      it('age', 530, 28, '<b>Aging</b>: ARP entries go stale in about 30 s idle; switch entries after ' + SW_AGE + ' s.', { w: 254, cls: P + 'note amber hidden' }) +
      it('arp', 16, 246, '<div class="hd">A’s ARP cache</div>' +
        fld('arp-0', '', '(empty)') + fld('arp-1', last2(H.g.ip), H.g.mac, 'hidden'), { w: 250, cls: 'card blue' }) +
      it('mac', 276, 246, '<div class="hd">switch MAC table</div>' +
        fld('mac-a', 'port ' + H.a.port, H.a.mac, 'hidden') + fld('mac-b', 'port ' + H.b.port, H.b.mac, 'hidden') +
        fld('mac-g', 'port ' + H.g.port, H.g.mac, 'hidden'), { w: 250, cls: 'card purple' }) +
      it('fr', 536, 246, '<div class="hd">frame on the wire</div>' +
        fld('fr-d', 'dst MAC', '–') + fld('fr-s', 'src MAC', '–') + fld('fr-w', 'carries', '–'), { w: 248, cls: 'card amber hidden' }) +
      moral('sw-moral', 'ARP maps IP → MAC · the switch learns MAC → port, and floods only when it does not know'),
    steps: [
      { line: [0, 1, 2], say: 'Host A pings <b>' + H.b.ip + '</b>. It is in the same /24, so A sends directly — but an Ethernet frame needs B’s <b>MAC address</b>, and A’s ARP cache is empty.', run: function (a) {
        var b = px(a);
        b.add('a ping', 'glow');
      }, wait: 2800 },
      { line: [3, 4, 5], say: 'A <b>broadcasts</b> an ARP request to ' + SW_BC + ': “who has ' + last2(H.b.ip) + '? Tell ' + last2(H.a.ip) + '.”', run: function (a) {
        var b = px(a);
        b.rm('a ping', 'glow'); b.show('fr'); swFrame(b, SW_BC, shortMac(H.a.mac), 'ARP who-has ' + last2(H.b.ip));
        b.draw('wa'); b.send('a', 'sw', 'ARP?', '');
      }, wait: 2600 },
      { line: [10, 11], say: 'The switch <b>learns</b>: frames from ' + shortMac(H.a.mac) + ' came in on <b>port ' + H.a.port + '</b>. It writes that into its MAC table.', run: function (a) {
        var b = px(a);
        b.show('mac-a'); b.add('sw', 'glow');
      }, wait: 2500 },
      { line: 13, say: 'The destination is broadcast, so the switch <b>floods</b> it out every other port: <b>' + SW_FLOOD.length + ' copies</b>. C and the gateway see it is not their IP and ignore it.', run: function (a) {
        var b = px(a);
        b.rm('sw', 'glow');
        SW_FLOOD.forEach(function (h, j) {
          b.later(j * 250, function () { b.draw('w' + h.k); b.send('sw', h.k, 'ARP?', ''); });
        });
        b.later(1100, function () {
          b.status('c', 'gray', 'not me → ignore'); b.status('g', 'gray', 'not me → ignore'); b.status('b', 'green', 'that’s me!');
        });
      }, wait: 2900 },
      { line: [6, 7, 12], say: 'B replies straight to A (<b>unicast</b>): “' + last2(H.b.ip) + ' is at ' + shortMac(H.b.mac) + '.” The switch learns B on <b>port ' + H.b.port + '</b> and sends the reply out port ' + H.a.port + ' only.', run: function (a) {
        var b = px(a);
        b.status('c', 'gray', last2(H.c.ip) + ' · ' + shortMac(H.c.mac)); b.status('g', 'gray', last2(H.g.ip) + ' · ' + shortMac(H.g.mac));
        swFrame(b, shortMac(H.a.mac), shortMac(H.b.mac), 'ARP ' + last2(H.b.ip) + ' is-at ' + shortMac(H.b.mac));
        b.send('b', 'sw', 'is-at', 'ok');
        b.later(700, function () { b.show('mac-b'); b.send('sw', 'a', 'is-at', 'ok'); });
      }, wait: 2800 },
      { line: [8, 9], say: 'A caches the answer. Now the ping frame goes to <b>B’s MAC</b>, and the switch sends it out <b>port ' + H.b.port + ' only</b> — C sees nothing.', run: function (a) {
        var b = px(a);
        b.text('arp-0-k', last2(H.b.ip)); b.set('arp-0-v', H.b.mac);
        swFrame(b, shortMac(H.b.mac), shortMac(H.a.mac), 'ICMP → ' + last2(H.b.ip));
        b.status('b', 'green', last2(H.b.ip) + ' · ' + shortMac(H.b.mac));
        b.add('c wc pt' + 'c', 'dim'); b.add('g wg ptg', 'dim');
        b.send('a', 'sw', 'ping', '');
        b.later(700, function () { b.send('sw', 'b', 'ping', ''); });
      }, wait: 2800 },
      { line: [15, 16, 17], say: 'To reach <b>' + SW_FAR + '</b> (another network), A ARPs for the <b>gateway</b>, not the far host. The frame goes to the gateway’s MAC; the IP header still says ' + SW_FAR + '.', run: function (a) {
        var b = px(a);
        b.rm('c wc ptc', 'dim'); b.add('b wb ptb c wc ptc', 'dim'); b.rm('g wg ptg', 'dim');
        b.text('ping', '<b>ping ' + SW_FAR + '</b><small id="' + P + 'ping-s">other net → gateway</small>'); b.tone('ping', 'amber');
        b.show('arp-1 mac-g'); b.status('g', 'amber', 'forwards it on');
        swFrame(b, shortMac(H.g.mac), shortMac(H.a.mac), 'IP → ' + SW_FAR);
        b.send('a', 'sw', 'ping', '');
        b.later(700, function () { b.send('sw', 'g', 'ping', ''); });
      }, wait: 3200 },
      { line: 14, say: 'Entries <b>expire</b>. An ARP entry goes stale after about 30 s idle, a switch entry after ' + SW_AGE + ' s, so a device that moves is learned again.', run: function (a) {
        var b = px(a);
        b.rm('b wb ptb', 'dim'); b.show('age');
      }, wait: 3000 },
      { say: 'ARP answers “which MAC has this IP?”; the switch remembers “which port has this MAC?”.', run: function (a) {
        px(a).show('sw-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Firewalls: rules & state ======================= */
  var FW_RULES = [
    { m: 'state ESTABLISHED,RELATED', st: 1, t: 'ACCEPT' },
    { m: 'in on lo (loopback)', lo: 1, t: 'ACCEPT' },
    { m: 'tcp :443', p: 'tcp', d: 443, t: 'ACCEPT' },
    { m: 'tcp :22 from 198.51.100.0/24', p: 'tcp', d: 22, src: '198.51.100.', t: 'ACCEPT' },
    { m: 'tcp :5432', p: 'tcp', d: 5432, t: 'DROP' }
  ];
  var FW_BAD = { m: 'tcp (any port)', p: 'tcp', t: 'DROP' };
  var FW_POLICY = 'DROP';
  var FW_PK = [
    { name: 'HTTPS', src: '192.0.2.50', p: 'tcp', d: 443, st: 'NEW' },
    { name: 'SSH (internet)', src: '192.0.2.50', p: 'tcp', d: 22, st: 'NEW' },
    { name: 'SSH (office)', src: '198.51.100.8', p: 'tcp', d: 22, st: 'NEW' },
    { name: 'Postgres', src: '192.0.2.66', p: 'tcp', d: 5432, st: 'NEW' },
    { name: 'DNS reply', src: '198.51.100.53', p: 'udp', d: 40123, st: 'ESTABLISHED' }
  ];
  var fwMatch = function (r, pk) {
    return (!r.st || pk.st === 'ESTABLISHED') && (!r.lo || pk.lo) && (!r.p || r.p === pk.p) &&
      (!r.d || r.d === pk.d) && (!r.src || pk.src.indexOf(r.src) === 0);
  };
  var fwFirst = function (rules, pk) { for (var k = 0; k < rules.length; k++) if (fwMatch(rules[k], pk)) return k; return -1; };
  var FW_HIT = FW_PK.map(function (pk) { return fwFirst(FW_RULES, pk); });
  var FW_RULES2 = [FW_BAD].concat(FW_RULES);
  var FW_HIT2 = fwFirst(FW_RULES2, FW_PK[0]);
  var FW_SYN = range(7).reduce(function (s, k) { return s + Math.pow(2, k); }, 0); /* 6 SYN retries: 1+2+…+64 s */
  if (FW_HIT.join() !== '2,-1,3,4,0' || FW_HIT2 !== 0 || FW_SYN !== 127) throw new Error('firewalls: data');
  var FW_RY = function (slot) { return 66 + slot * 40; };
  var fwVerdict = function (hit, rules) { return hit < 0 ? FW_POLICY : rules[hit].t; };
  var fwRow = function (id, slot, num, m, t, cls) {
    return it(id, 336, FW_RY(slot), '<i id="' + P + id + '-n">' + num + '</i><span>' + m + '</span><b>' + t + '</b>',
      { w: 448, h: 34, cls: P + 'rule ' + (t === 'ACCEPT' ? 'green' : 'red') + (cls ? ' ' + cls : '') });
  };
  var fwRowIds = sid('r', FW_RULES.length) + ' rp rbad';
  var fwPacket = function (b, k) {
    var pk = FW_PK[k];
    b.set('pk-f-v', pk.src); b.set('pk-d-v', pk.p + ' :' + pk.d); b.set('pk-s-v', pk.st);
    b.text('pk-h', pk.name);
  };
  /* walk packet k down the table: rows before the hit are misses, the hit glows; the end state is set explicitly */
  var fwWalk = function (b, k, order, hit) {
    b.rm(fwRowIds, P + 'miss ' + P + 'hit glow');
    var upto = hit < 0 ? order.length : hit;
    order.slice(0, upto).forEach(function (id, j) { b.later(j * 250, function () { b.add(id, P + 'miss'); }); });
    b.later(upto * 250 + 150, function () { b.add(hit < 0 ? 'rp' : order[hit], P + 'hit glow'); });
  };
  var fwLog = function (b, k, verdict, label) {
    b.show('lg' + k); b.text('lg' + k + '-v', verdict + ' · ' + label); b.tone('lg' + k, verdict === 'ACCEPT' ? 'green' : 'red');
  };
  var FW_ORDER = range(FW_RULES.length).map(function (k) { return 'r' + k; });
  var fwStep = function (k) {
    return function (a) {
      var b = px(a), hit = FW_HIT[k];
      b.rm('lg0 lg1 lg2 lg3 lg4', 'glow');
      fwPacket(b, k); fwWalk(b, k, FW_ORDER, hit);
      b.later(FW_RULES.length * 250 + 300, function () {
        fwLog(b, k, fwVerdict(hit, FW_RULES), hit < 0 ? 'policy' : '#' + (hit + 1)); b.add('lg' + k, 'glow');
      });
    };
  };

  S.push({
    level: 'mid', id: 'firewalls', title: 'Firewalls: Rules & State', pillar: 'Security', file: 'fw.sh',
    tag: 'A firewall reads its rules <b>top to bottom</b>: the <b>first match</b> wins, nothing matched means the <b>default policy</b>, and replies pass by <b>state</b>.',
    code: [
      '# web server 203.0.113.10, INPUT chain',
      'iptables -P INPUT DROP        # policy',
      'iptables -A INPUT -m conntrack \\',
      '  --ctstate ESTABLISHED,RELATED -j ACCEPT',
      'iptables -A INPUT -i lo -j ACCEPT',
      'iptables -A INPUT -p tcp --dport 443 \\',
      '  -j ACCEPT                    # HTTPS',
      'iptables -A INPUT -p tcp --dport 22 \\',
      '  -s 198.51.100.0/24 -j ACCEPT # SSH',
      'iptables -A INPUT -p tcp --dport 5432 \\',
      '  -j DROP                   # Postgres',
      'iptables -L INPUT -n --line-numbers',
      '# mistake: a rule inserted on top',
      'iptables -I INPUT 1 -p tcp -j DROP',
      '# now even :443 is dropped -> fix:',
      'iptables -D INPUT 1',
      '# silent DROP vs fast REJECT',
      'iptables -A INPUT -p tcp --dport 8080 \\',
      '  -j REJECT --reject-with tcp-reset'
    ].join('\n'),
    html: it('pk', 16, 36, '<div class="hd" id="' + P + 'pk-h">incoming packet</div>' +
      fld('pk-f', 'from', '–') + fld('pk-d', 'to', '–') + fld('pk-s', 'state', '–'), { w: 300, cls: 'card blue hidden' }) +
      it('lg', 16, 188, '<div class="hd">decisions</div>' + FW_PK.map(function (pk, k) {
        return '<div class="' + P + 'log hidden" id="' + P + 'lg' + k + '"><span>' + pk.name + '</span><b id="' + P + 'lg' + k + '-v"></b></div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      it('dr', 16, 188, '<div class="hd">DROP vs REJECT · client view</div>' +
        fld('dr-d', 'DROP', 'silence · gives up after ~' + FW_SYN + ' s') +
        fld('dr-r', 'REJECT', 'RST · “refused” in 1 round trip'), { w: 300, cls: 'card amber ' + P + 'stack hidden' }) +
      it('th', 336, 36, '<i>#</i><span>INPUT chain · first match wins</span><b>action</b>', { w: 448, h: 24, cls: P + 'thead' }) +
      FW_RULES.map(function (r, k) { return fwRow('r' + k, k, k + 1, r.m, r.t, 'hidden'); }).join('') +
      fwRow('rp', FW_RULES.length, '·', 'policy (nothing matched)', FW_POLICY, P + 'pol hidden') +
      fwRow('rbad', 0, 1, FW_BAD.m, FW_BAD.t, P + 'bad hidden') +
      moral('fw-moral', 'Top to bottom, first match wins · default deny · let replies in by state'),
    steps: [
      { line: [1, 11], say: 'The server’s <b>INPUT chain</b> is a list of rules read top to bottom. The first rule that matches decides; if none match, the <b>policy ' + FW_POLICY + '</b> applies.', run: function (a) {
        var b = px(a);
        range(FW_RULES.length).forEach(function (k) { b.later(k * 150, function () { b.show('r' + k); }); });
        b.later(FW_RULES.length * 150, function () { b.show('rp'); });
      }, wait: 2800 },
      { line: [5, 6], say: '<b>HTTPS</b> from the internet: rules 1 and 2 do not match, rule <b>' + (FW_HIT[0] + 1) + '</b> (tcp :443) does → <b>ACCEPT</b>. Rules below it are never read.', run: function (a) {
        var b = px(a); b.show('pk lg'); fwStep(0)(a);
      }, wait: 3000 },
      { line: [7, 8], say: '<b>SSH</b> from ' + FW_PK[1].src + ': rule 4 only allows the office range, so nothing matches and the <b>policy DROPs</b> it.', run: fwStep(1), wait: 3000 },
      { line: [7, 8], say: 'The same SSH from the office (<b>' + FW_PK[2].src + '</b>) matches rule <b>' + (FW_HIT[2] + 1) + '</b> → ACCEPT.', run: fwStep(2), wait: 3000 },
      { line: [9, 10], say: '<b>Postgres</b> (:5432) hits rule <b>' + (FW_HIT[3] + 1) + '</b>, an explicit DROP: the database is never reachable from outside.', run: fwStep(3), wait: 3000 },
      { line: [2, 3], say: 'The server asked a DNS resolver a question. <b>conntrack</b> remembers it, so the <b>reply</b> matches rule 1 (ESTABLISHED) — no port rule is needed.', run: fwStep(4), wait: 3200 },
      { line: [12, 13, 14], say: 'Order matters. A rule inserted <b>on top</b> (“drop all tcp”) now matches HTTPS first, and the web site goes down. Fix: delete it.', run: function (a) {
        var b = px(a);
        b.rm('lg0 lg1 lg2 lg3 lg4', 'glow');
        b.show('rbad');
        range(FW_RULES.length).forEach(function (k) { b.move('r' + k, 336, FW_RY(k + 1)); b.text('r' + k + '-n', String(k + 2)); });
        b.move('rp', 336, FW_RY(FW_RULES.length + 1));
        fwPacket(b, 0);
        b.later(600, function () { fwWalk(b, 0, ['rbad'].concat(FW_ORDER), FW_HIT2); });
        b.later(1300, function () { fwLog(b, 0, FW_BAD.t, 'new rule #1'); b.add('lg0', 'glow'); });
      }, wait: 3400 },
      { line: [16, 17, 18], say: '<b>DROP</b> stays silent: the client retries its SYN for about <b>' + FW_SYN + ' s</b>. <b>REJECT</b> answers with a reset, so the client fails at once.', run: function (a) {
        var b = px(a);
        b.rm(fwRowIds, P + 'miss ' + P + 'hit glow'); b.hide('rbad lg');
        range(FW_RULES.length).forEach(function (k) { b.move('r' + k, 336, FW_RY(k)); b.text('r' + k + '-n', String(k + 1)); });
        b.move('rp', 336, FW_RY(FW_RULES.length));
        b.show('dr');
      }, wait: 3200 },
      { say: 'Allow only what you need, in the right order, and let state handle the replies.', run: function (a) {
        px(a).show('fw-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. WebSockets ======================= */
  var WS = { every: 2, window: 60, req: 520, msgs: 3, key: 'dGhlIHNhbXBsZSBub25jZQ==', accept: 's3pPLMBiTxaQ9kYGzzhZRbK+xOo=', ping: 30 };
  var WS_POLLS = WS.window / WS.every;                 /* 30 requests a minute */
  var WS_POLL_B = WS_POLLS * WS.req;                    /* 15,600 B */
  var WS_WAIT = WS.every / 2;                           /* a message waits half an interval on average */
  var WS_CLI = { text: 'hi', hdr: 2, mask: 4 }, WS_SRV = { text: 'hello', hdr: 2, mask: 0 };
  var wsLen = function (f) { return f.hdr + f.mask + f.text.length; };
  var WS_B = WS.req + WS.msgs * wsLen(WS_SRV);          /* one handshake + 3 pushed frames */
  var hex2 = function (n) { return ('0' + n.toString(16)).slice(-2); };
  var WS_B0 = hex2(0x80 | 0x1);                         /* FIN + text opcode */
  if (WS_POLLS !== 30 || WS_POLL_B !== 15600 || WS_WAIT !== 1 || wsLen(WS_CLI) !== 8 || wsLen(WS_SRV) !== 7 || WS_B !== 541 ||
    WS_B0 !== '81' || hex2(0x80 | WS_CLI.text.length) !== '82' || hex2(WS_SRV.text.length) !== '05') throw new Error('websockets: data');
  /* the first 10 s of polling: the message is written at t = 5 s and picked up at the 6 s poll */
  var WS_TICKS = [2, 4, 6, 8, 10], WS_MSG_T = 5, WS_GOT = WS_TICKS.filter(function (t) { return t >= WS_MSG_T; })[0];
  if (WS_GOT !== 6) throw new Error('websockets: ticks');
  var wsCells = function (f, payTone) {
    var h = '<span class="' + P + 'byte blue">' + WS_B0 + '</span><span class="' + P + 'byte blue">' + hex2((f.mask ? 0x80 : 0) | f.text.length) + '</span>';
    for (var k = 0; k < f.mask; k++) h += '<span class="' + P + 'byte purple">mk</span>';
    for (var j = 0; j < f.text.length; j++) h += '<span class="' + P + 'byte ' + payTone + '">' + f.text.charAt(j) + '</span>';
    return h;
  };
  var hl = function (id, text, cls) { return '<div class="nw-hl' + (cls ? ' ' + cls : '') + '" id="' + P + id + '">' + text + '</div>'; };

  S.push({
    level: 'mid', id: 'websockets', title: 'WebSockets: Two-Way Connections', pillar: 'Application', file: 'terminal',
    tag: 'A WebSocket starts as an HTTP request, then <b>upgrades</b> to one open connection where <b>both sides</b> can send small frames at any time.',
    code: [
      '# chat page: poll, or keep a socket open',
      '# polling: ask every 2 s',
      '$ curl -s chat.example.com/new?after=41',
      '# []          (empty most of the time)',
      '# WebSocket: upgrade one connection',
      '# > GET /chat HTTP/1.1',
      '# > Host: chat.example.com',
      '# > Upgrade: websocket',
      '# > Connection: Upgrade',
      '# > Sec-WebSocket-Key:',
      '# >   dGhlIHNhbXBsZSBub25jZQ==',
      '# < HTTP/1.1 101 Switching Protocols',
      '# < Upgrade: websocket',
      '# < Connection: Upgrade',
      '# < Sec-WebSocket-Accept:',
      '# <   s3pPLMBiTxaQ9kYGzzhZRbK+xOo=',
      '# now frames flow both ways:',
      '# <- text "hello"   2 B hdr + 5 B',
      '# -> text "hi"  2 B hdr + 4 B mask + 2 B',
      '# -> ping   <- pong   (every 30 s)',
      '# -> close 1000   <- close 1000',
      '# then TCP FIN; reconnect with backoff'
    ].join('\n'),
    html: svg(wr('pipe', seg(168, 64, 632, 64), { cls: 'nw-pipe', marker: 'none' })) +
      box('br', 16, 36, 150, 56, 'Browser', 'chat page', 'blue') +
      box('sv', 634, 36, 150, 56, 'chat.example.com', ':443', 'gray') +
      it('mode', 290, 50, 'HTTP: ask → answer', { w: 220, h: 28, cls: 'nw-mode gray' }) +
      it('ev', 250, 98, '', { w: 300, h: 24, cls: 'nw-tag purple hidden' }) +
      it('poll', 16, 132, '<div class="hd">polling · GET /new every ' + WS.every + ' s</div><div class="' + P + 'ticks">' +
        WS_TICKS.map(function (t, k) {
          return '<span class="' + P + 'tick hidden" id="' + P + 'tk' + k + '"><b>t = ' + t + ' s</b><small id="' + P + 'tk' + k + '-s">[ ]</small></span>';
        }).join('') + '</div>' +
        '<div class="' + P + 'stat hidden" id="' + P + 'pstat">' + WS.window + ' s → <b>' + WS_POLLS + ' requests</b> × ' + WS.req + ' B = <b>' + fmt(WS_POLL_B) +
        ' B</b> · a new message waits <b>' + WS_WAIT + ' s</b> on average</div>', { w: 768, cls: 'card amber hidden' }) +
      it('req', 16, 132, '<div class="hd">request →</div>' +
        hl('q0', '<b>GET</b> /chat HTTP/1.1') + hl('q1', 'Host: chat.example.com') + hl('q2', 'Upgrade: websocket', 'on') +
        hl('q3', 'Connection: Upgrade') + hl('q4', 'Sec-WebSocket-Key: ' + WS.key), { w: 372, cls: 'card blue hidden' }) +
      it('res', 412, 132, '<div class="hd">← response</div>' +
        hl('s0', 'HTTP/1.1 <b>101 Switching Protocols</b>', 'nw-stl') + hl('s1', 'Upgrade: websocket') + hl('s2', 'Connection: Upgrade') +
        hl('s3', 'Sec-WebSocket-Accept:') + hl('s4', '&nbsp;&nbsp;' + WS.accept, 'purple'), { w: 372, cls: 'card green hidden' }) +
      it('frm', 16, 150, '<div class="hd">frames · a few bytes each</div>' +
        '<div class="' + P + 'frow"><i>→ “' + WS_CLI.text + '”</i>' + wsCells(WS_CLI, 'green') + '<b>= ' + wsLen(WS_CLI) + ' B</b></div>' +
        '<div class="' + P + 'frow"><i>← “' + WS_SRV.text + '”</i>' + wsCells(WS_SRV, 'green') + '<b>= ' + wsLen(WS_SRV) + ' B</b></div>' +
        '<div class="' + P + 'stat">' + WS.window + ' s, ' + WS.msgs + ' messages: polling <b>' + fmt(WS_POLL_B) + ' B</b> · WebSocket ' + WS.req + ' + ' + WS.msgs + ' × ' +
        wsLen(WS_SRV) + ' = <b>' + WS_B + ' B</b></div>', { w: 768, cls: 'card purple hidden' }) +
      moral('ws-moral', 'Upgrade once, then both sides talk over one open connection'),
    steps: [
      { line: 0, say: 'A chat page must show new messages <b>at once</b>. With plain HTTP only the browser can ask — the server cannot speak first.', run: function (a) {
        var b = px(a);
        b.draw('pipe'); b.send('br', 'sv', 'GET', ''); b.later(700, function () { b.send('sv', 'br', '200', 'ok'); });
      }, wait: 2600 },
      { line: [1, 2, 3], say: '<b>Polling</b>: ask every ' + WS.every + ' s. Most answers are empty. A message written at t = ' + WS_MSG_T + ' s is only picked up at <b>t = ' + WS_GOT + ' s</b>.', run: function (a) {
        var b = px(a);
        b.show('poll'); b.text('mode', 'HTTP polling · every ' + WS.every + ' s'); b.tone('mode', 'amber');
        WS_TICKS.forEach(function (t, k) {
          b.later(k * 350, function () {
            b.show('tk' + k);
            if (t === WS_GOT) { b.set('tk' + k + '-s', '1 new'); b.add('tk' + k, 'green'); }
          });
        });
      }, wait: 3000 },
      { line: [1, 2, 3], say: 'Over a minute that is <b>' + WS_POLLS + ' requests</b> of about ' + WS.req + ' B each — <b>' + fmt(WS_POLL_B) + ' B</b>, mostly empty — and every message waits <b>' + WS_WAIT + ' s</b> on average.', run: function (a) {
        px(a).show('pstat');
      }, wait: 3000 },
      { line: [4, 5, 6, 7, 8, 9, 10], say: 'A <b>WebSocket</b> starts as a normal HTTP GET that asks to <b>Upgrade</b> the connection, with a random <b>key</b>.', run: function (a) {
        var b = px(a);
        b.hide('poll'); b.show('req'); b.text('mode', 'HTTP GET + Upgrade'); b.tone('mode', 'blue');
        b.send('br', 'sv', 'Upgrade?', '');
      }, wait: 2800 },
      { line: [11, 12, 13, 14, 15], say: 'The server answers <b>101 Switching Protocols</b>. The <b>Accept</b> value is a hash of the key, which proves the server understood the request.', run: function (a) {
        var b = px(a);
        b.send('sv', 'br', '101', 'ok');
        b.later(600, function () { b.show('res'); b.add('s0', 'on'); });
      }, wait: 2800 },
      { line: [16, 17], say: 'Now the <b>same TCP connection</b> carries frames both ways. The server pushes each message the moment it exists.', run: function (a) {
        var b = px(a);
        b.rm('s0', 'on'); b.add('req res', 'dim');
        b.text('mode', 'WebSocket ⇄ open'); b.tone('mode', 'green'); b.status('sv', 'green', 'can push');
        b.send('sv', 'br', '“' + WS_SRV.text + '”', 'ok');
        b.later(800, function () { b.send('br', 'sv', '“' + WS_CLI.text + '”', ''); });
        b.later(1500, function () { b.send('sv', 'br', 'msg', 'ok'); });
      }, wait: 3000 },
      { line: [17, 18], say: 'Frames are tiny: “' + WS_CLI.text + '” from the browser is <b>' + wsLen(WS_CLI) + ' B</b> (browser frames carry a 4-byte mask). In a minute with ' + WS.msgs + ' messages: <b>' + WS_B + ' B</b> instead of ' + fmt(WS_POLL_B) + ' B.', run: function (a) {
        var b = px(a);
        b.hide('req res'); b.show('frm');
      }, wait: 3200 },
      { line: 19, say: 'Proxies and NAT routers close <b>idle</b> connections, so the peers send <b>ping / pong</b> frames, for example every ' + WS.ping + ' s.', run: function (a) {
        var b = px(a);
        b.show('ev'); b.text('ev', 'ping ⇄ pong · every ' + WS.ping + ' s'); b.tone('ev', 'purple');
        b.send('br', 'sv', 'ping', ''); b.later(700, function () { b.send('sv', 'br', 'pong', 'ok'); });
      }, wait: 2800 },
      { line: [20, 21], say: 'To finish, each side sends a <b>Close</b> frame (code 1000), then TCP closes. If the network drops, the page <b>reconnects</b> with growing waits.', run: function (a) {
        var b = px(a);
        b.text('ev', 'close 1000 ⇄ close 1000 · then TCP FIN'); b.tone('ev', 'gray');
        b.send('br', 'sv', 'close', ''); b.later(700, function () { b.send('sv', 'br', 'close', ''); });
        b.later(1300, function () { b.text('mode', 'closed'); b.tone('mode', 'gray'); b.status('sv', 'gray', ':443'); b.undraw('pipe'); });
      }, wait: 3000 },
      { say: 'One upgrade, then a long-lived two-way channel: ideal for chat, live prices and multiplayer.', run: function (a) {
        px(a).show('ws-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tcp-vs-udp': {
      facts: [
        ['Header size', 'UDP 8 B · TCP 20–60 B (plus IPv4 20 B or IPv6 40 B)'],
        ['TCP gives', 'connection, ordered bytes, retransmission, flow and congestion control'],
        ['UDP gives', 'ports and a checksum; each datagram is separate, may be lost, duplicated or reordered'],
        ['Head-of-line blocking', 'one lost TCP segment holds back all later bytes until it is resent'],
        ['QUIC', 'runs on UDP and adds its own reliability per stream, so one loss stalls only its own stream']
      ],
      pitfalls: [
        'Thinking UDP is always faster: with no loss the delay is about the same; the difference shows when packets are lost.',
        'Sending large UDP datagrams: anything over the path MTU is fragmented, and losing one fragment loses the whole datagram.',
        'Treating TCP as message-based: it is a byte stream, so the receiver must frame messages itself (length prefix or delimiter).',
        'Using UDP without sequence numbers, so old or duplicate packets overwrite newer state.'
      ],
      uses: [
        'TCP: web pages, APIs, file transfer, SSH, database connections, email.',
        'UDP: DNS queries, voice and video calls (RTP), online games, metrics (StatsD), DHCP.',
        'QUIC / HTTP/3: reliable streams built on UDP to avoid head-of-line blocking.'
      ],
      interview: [
        { q: 'When would you choose UDP over TCP?', a: 'When fresh data matters more than complete data, such as voice, video and game state, or for tiny request/response exchanges like DNS where a retry is cheap. The app adds any reliability it needs.' },
        { q: 'What is head-of-line blocking in TCP?', a: 'TCP delivers bytes in order, so if one segment is lost every later segment waits in the receive buffer until the lost one is retransmitted, even though they already arrived.' },
        { q: 'How can an app make UDP more reliable?', a: 'Add sequence numbers to drop old or duplicate packets, ACKs and resends for data that must arrive, and timeouts. QUIC is a full example of this on top of UDP.' }
      ]
    },
    'switching-arp': {
      facts: [
        ['ARP', 'maps an IPv4 address to a MAC address on the local network; IPv6 uses Neighbor Discovery instead'],
        ['Broadcast MAC', 'ff:ff:ff:ff:ff:ff — every host on the network (one broadcast domain) receives it'],
        ['Switch learning', 'records the source MAC and the port it came in on; unknown or broadcast destinations are flooded'],
        ['Aging', 'switch MAC entries usually expire after 300 s idle; Linux ARP entries become STALE after about 30 s'],
        ['Off-subnet traffic', 'the frame goes to the gateway’s MAC; the IP destination stays the far host']
      ],
      pitfalls: [
        'Confusing a switch (forwards by MAC, layer 2) with a router (forwards by IP, layer 3).',
        'Duplicate IP addresses: two hosts answer ARP and traffic flips between them.',
        'Forgetting ARP spoofing: any host can send a false “is-at” reply; managed switches offer dynamic ARP inspection.',
        'Building loops between switches without Spanning Tree, which turns one broadcast into a storm.'
      ],
      uses: [
        '<code>ip neigh</code> / <code>arp -a</code> to see who a host has talked to on the LAN.',
        'Gratuitous ARP when a virtual IP moves to a standby server, so neighbours update their caches.',
        'VLANs split one physical switch into several broadcast domains.'
      ],
      interview: [
        { q: 'What happens when a switch receives a frame for a MAC it does not know?', a: 'It floods the frame out every port except the one it came in on. When the destination replies, the switch learns its port and later frames go only there.' },
        { q: 'Why does a host ARP for the gateway when sending to another network?', a: 'Ethernet frames can only reach devices on the local network. The host sends the frame to the gateway’s MAC, and the router then forwards the IP packet towards the far host.' },
        { q: 'What is a broadcast domain?', a: 'The set of devices that receive each other’s broadcast frames — usually one VLAN or subnet. Routers do not forward broadcasts, so they separate broadcast domains.' }
      ]
    },
    'firewalls': {
      facts: [
        ['Evaluation', 'rules are checked in order; the first match decides; no match → the chain’s default policy'],
        ['Stateful', 'conntrack remembers connections, so one ESTABLISHED,RELATED rule lets every reply in'],
        ['DROP', 'discards silently; the client retries and times out (Linux gives up on a SYN after about 127 s)'],
        ['REJECT', 'answers with a TCP reset or an ICMP error, so the client fails at once'],
        ['Tools', 'iptables / nftables on Linux, ufw as a simpler front end, security groups in the cloud']
      ],
      pitfalls: [
        'Setting the policy to DROP over SSH before allowing SSH, and locking yourself out.',
        'Adding a broad rule above specific ones, so the specific rules are never reached.',
        'Forgetting the ESTABLISHED rule: outgoing requests work, but their replies are dropped.',
        'Allowing a port to 0.0.0.0/0 “for a quick test” and never removing it.'
      ],
      uses: [
        'Host firewalls on every server: allow only the service port and SSH from a known range.',
        'Cloud security groups (stateful) and network ACLs (stateless, ordered by rule number).',
        'Keeping databases reachable only from the app servers, never from the internet.'
      ],
      interview: [
        { q: 'What does “stateful” mean for a firewall?', a: 'It tracks connections. Replies to a connection the inside started are recognised as ESTABLISHED and allowed, without opening the reply ports in advance.' },
        { q: 'DROP or REJECT — which would you use?', a: 'DROP on the internet edge to give scanners nothing; REJECT inside a trusted network so clients fail fast with a clear “connection refused”.' },
        { q: 'Why does rule order matter?', a: 'The first matching rule wins, so a broad rule placed above a specific one hides it. Put specific rules first and the catch-all policy last.' }
      ]
    },
    'websockets': {
      facts: [
        ['Handshake', 'HTTP GET with <code>Upgrade: websocket</code> → <code>101 Switching Protocols</code>'],
        ['Accept value', 'base64(SHA-1(key + fixed GUID 258EAFA5-…)) — proves the server speaks WebSocket'],
        ['Frame header', '2 B for small payloads (+2 or +8 B for longer lengths); browser → server frames add a 4 B mask'],
        ['Opcodes', '0x1 text · 0x2 binary · 0x8 close · 0x9 ping · 0xA pong'],
        ['URLs', '<code>ws://</code> on port 80, <code>wss://</code> over TLS on 443 (use wss in production)']
      ],
      pitfalls: [
        'Load balancers or proxies with short idle timeouts silently closing quiet connections — send pings.',
        'No reconnect logic: networks drop, so reconnect with growing, random delays (backoff with jitter).',
        'Holding thousands of open sockets on servers sized for short HTTP requests.',
        'Not checking the Origin header, which lets other sites open sockets with the user’s cookies.'
      ],
      uses: [
        'Chat, live notifications and collaborative editing.',
        'Live prices, dashboards and sports scores.',
        'Multiplayer games in the browser (or WebRTC / WebTransport for UDP-like data).'
      ],
      interview: [
        { q: 'WebSocket vs long polling vs Server-Sent Events?', a: 'Long polling holds each HTTP request open until there is data, then starts a new one. SSE is a one-way server → browser stream over HTTP. WebSocket is a full two-way channel; use it when the client also sends often.' },
        { q: 'Why are browser-to-server frames masked?', a: 'To stop crafted bytes from looking like HTTP to old proxies in between (cache poisoning). The random mask makes the payload unpredictable on the wire.' },
        { q: 'How do you scale WebSocket servers?', a: 'Keep connections spread across many servers, share messages between them with a pub/sub system, and make sure load balancers support long-lived connections and upgrades.' }
      ]
    }
  });
})();
