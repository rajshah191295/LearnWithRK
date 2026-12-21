/* Networking track — advanced lessons (NAT, TCP congestion control, HTTP/2 vs HTTP/3).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage comes from the data declared next to each scene, and every step sets
 * its end state directly (a.later runs immediately while fast-forwarding), so deep links land
 * on the same picture as live playback. CSS lives in advanced.css (xnw-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(id, x, y, '<b>' + title + '</b><small id="' + id + '-s">' + sub + '</small>', { w: w, h: h, cls: 'xnw-box ' + (cls || 'gray') });
  };
  var kv = function (id, k, v) { return '<div class="xnw-kv" id="' + id + '"><i>' + k + '</i><b id="' + id + '-v">' + v + '</b></div>'; };

  var S = [];

  /* ======================= A1. NAT & Port Forwarding ======================= */
  var PUB = '203.0.113.5', SRV = '198.51.100.7:443', RELAY = '198.51.100.9:3478', PEER = '192.0.2.50:62000';
  var NAT = [
    { inside: '192.168.1.10:51000', outside: PUB + ':40001' },   /* host A, dynamic */
    { inside: '192.168.1.11:51000', outside: PUB + ':40002' },   /* host B, same source port, dynamic */
    { inside: '192.168.1.20:80', outside: PUB + ':8080' }        /* static port-forward rule */
  ];
  var RELAY_OUT = PUB + ':40003';
  var RT_L = [262, 104], RT_R = [498, 104], UP = [598, 152];
  var natRow = function (k) {
    return '<div class="xnw-tr hidden' + (k === 2 ? ' purple' : '') + '" id="nt-r' + k + '"><span>' + NAT[k].inside + '</span><i>⇄</i><span>' + NAT[k].outside + '</span></div>';
  };
  var pkt = function (a, src, dst, st, t) {
    a.set('nt-src', src); a.set('nt-dst', dst); a.text('nt-st', st); tone(a, 'nt-st', t);
  };
  var hostPath = function (y) { return 'M 194 ' + y + ' H 214 V 104 H 262'; };

  S.push({
    id: 'nat', title: 'NAT & Port Forwarding', pillar: 'Addressing', file: 'nat.sh',
    tag: 'Many private hosts share <b>one public IP</b>: the router rewrites addresses and remembers each mapping.',
    code: [
      '# LAN 192.168.1.0/24 shares 203.0.113.5',
      '# 1) rewrite the source on the way out',
      'iptables -t nat -A POSTROUTING -o eth0 \\',
      '  -j SNAT --to-source 203.0.113.5 --random',
      '# host A (192.168.1.10) connects out',
      'curl -sI https://example.com',
      '# 2) list the live translations',
      'conntrack -L -p tcp',
      '# unsolicited inbound: no entry, drop',
      '# 3) port forward :8080 -> .20:80',
      'iptables -t nat -A PREROUTING -i eth0 \\',
      '  -p tcp --dport 8080 \\',
      '  -j DNAT --to-destination 192.168.1.20:80',
      '# P2P behind NAT: STUN or a TURN relay'
    ].join('\n'),
    html: svg(
      wire('nt-w0', hostPath(112), { marker: 'none' }) +
      wire('nt-w1', hostPath(184), { marker: 'none' }) +
      wire('nt-w2', hostPath(256), { marker: 'none' }) +
      wire('nt-wu', 'M 498 104 H 590', { marker: 'none' }) +
      wire('nt-wr', 'M 688 272 V 236', { marker: 'none', cls: 'xnw-dash' })) +
      I('nt-lan', 16, 50, '<span class="region-l">LAN 192.168.1.0/24</span>', { w: 192, h: 262, cls: 'region hidden' }) +
      box('nt-a', 30, 84, 164, 56, 'host A', '192.168.1.10', 'gray hidden') +
      box('nt-b', 30, 156, 164, 56, 'host B', '192.168.1.11', 'gray hidden') +
      box('nt-c', 30, 228, 164, 56, 'web server', '192.168.1.20:80', 'gray hidden') +
      I('nt-rt', 262, 54, '<div class="hd">NAT router</div>' + kv('nt-ri', 'inside', '192.168.1.1') + kv('nt-ro', 'public', PUB), { w: 236, cls: 'card blue hidden' }) +
      I('nt-tb', 226, 166, '<div class="hd">translation table</div>' +
        '<div class="xnw-tr xnw-th"><span>inside</span><i></i><span>public</span></div>' +
        range(NAT.length).map(natRow).join(''), { w: 330, cls: 'card amber hidden' }) +
      I('nt-net', 590, 50, '<span class="region-l">internet</span>', { w: 194, h: 322, cls: 'region hidden' }) +
      box('nt-srv', 600, 80, 176, 56, 'example.com', SRV, 'blue hidden') +
      box('nt-rly', 600, 176, 176, 56, 'TURN relay', RELAY, 'purple hidden') +
      box('nt-peer', 600, 272, 176, 56, 'remote peer', PEER.split(':')[0], 'gray hidden') +
      I('nt-pk', 16, 326, '<span class="xnw-pl">packet</span>' +
        '<span class="xnw-f">src <b id="nt-src">–</b></span><span class="xnw-f">dst <b id="nt-dst">–</b></span>' +
        '<span class="xnw-st gray" id="nt-st"></span>', { w: 560, cls: 'xnw-pk hidden' }) +
      moral(398, 'NAT shares one public IP; inbound needs a mapping or a forward rule'),
    steps: [
      { line: 0, say: 'Three private hosts in <b>192.168.1.0/24</b> sit behind one router with a single public IP, <b>' + PUB + '</b>.', run: function (a) {
        a.show('nt-lan nt-a nt-b nt-c nt-rt nt-net nt-srv');
        a.draw('nt-w0 nt-w1 nt-w2 nt-wu');
      }, wait: 2400 },
      { line: [4, 5], say: 'Host A opens a connection from <b>' + NAT[0].inside + '</b> to the web server.', run: function (a) {
        a.show('nt-pk'); a.add('nt-a', 'glow'); tone(a, 'nt-a', 'blue');
        pkt(a, NAT[0].inside, SRV, 'outbound', 'blue');
        a.send('nt-a', RT_L, ':51000', 'xnw-pa');
      }, wait: 2300 },
      { line: [1, 2, 3], say: 'Leaving the LAN, the router rewrites the source to <b>' + NAT[0].outside + '</b> and records the mapping.', run: function (a) {
        a.rm('nt-a', 'glow'); a.show('nt-tb'); a.add('nt-rt', 'glow');
        a.later(350, function () {
          a.show('nt-r0'); a.add('nt-r0', 'xnw-hit');
          pkt(a, NAT[0].outside, SRV, 'SNAT ✓', 'amber');
        });
      }, wait: 2600 },
      { line: [6, 7], say: 'The reply comes back to <b>:40001</b>; the table maps it to <b>' + NAT[0].inside + '</b> and hands it to A.', run: function (a) {
        a.rm('nt-rt', 'glow');
        a.send(RT_R, 'nt-srv', ':40001', 'xnw-pa');
        a.later(850, function () {
          a.send('nt-srv', RT_R, 'reply', 'ok');
          pkt(a, SRV, NAT[0].outside, 'reply', 'gray');
          a.later(850, function () {
            pkt(a, SRV, NAT[0].inside, 'mapped back ✓', 'green');
            a.flash('nt-r0', 'pulse');
            a.send(RT_L, 'nt-a', 'reply', 'ok');
          });
        });
      }, wait: 3000 },
      { line: [6, 7], say: 'Host B also uses source port 51000, so NAT gives it a different public port: <b>:40002</b>.', run: function (a) {
        a.rm('nt-r0', 'xnw-hit'); tone(a, 'nt-a', 'gray');
        a.add('nt-b', 'glow'); tone(a, 'nt-b', 'blue');
        pkt(a, NAT[1].inside, SRV, 'outbound', 'blue');
        a.send('nt-b', RT_L, ':51000', 'xnw-pa');
        a.later(850, function () {
          a.show('nt-r1'); a.add('nt-r1', 'xnw-hit');
          pkt(a, NAT[1].outside, SRV, 'SNAT ✓ new port', 'amber');
          a.send(RT_R, 'nt-srv', ':40002', 'xnw-pa');
        });
      }, wait: 2900 },
      { line: 8, say: 'An unsolicited packet to <b>' + PUB + ':8080</b> matches no mapping, so the router drops it.', run: function (a) {
        a.rm('nt-b', 'glow'); tone(a, 'nt-b', 'gray'); a.rm('nt-r1', 'xnw-hit');
        a.show('nt-peer');
        pkt(a, PEER, PUB + ':8080', 'inbound', 'gray');
        a.send('nt-peer', UP, ':8080', 'bad');
        a.later(750, function () {
          a.send(UP, RT_R, ':8080', 'bad');
          a.later(700, function () {
            tone(a, 'nt-rt', 'red'); a.flash('nt-rt', 'shake');
            a.text('nt-st', 'no mapping ✗'); tone(a, 'nt-st', 'red');
          });
        });
      }, wait: 2900 },
      { line: [9, 10, 11, 12], say: 'A <b>port-forward</b> rule maps public :8080 to <b>' + NAT[2].inside + '</b>, so the same packet now gets in.', run: function (a) {
        tone(a, 'nt-rt', 'blue');
        a.show('nt-r2'); a.add('nt-r2', 'xnw-hit');
        pkt(a, PEER, PUB + ':8080', 'inbound', 'gray');
        a.send('nt-peer', UP, ':8080', 'xnw-pa');
        a.later(750, function () {
          a.send(UP, RT_R, ':8080', 'xnw-pa');
          a.later(750, function () {
            pkt(a, PEER, NAT[2].inside, 'DNAT ✓', 'green');
            a.send(RT_L, 'nt-c', ':80', 'ok');
            a.add('nt-c', 'glow'); tone(a, 'nt-c', 'green');
          });
        });
      }, wait: 3100 },
      { line: 13, say: 'If the peer sits behind its own NAT too, neither side accepts a first packet, so P2P apps punch holes (STUN) or use a relay (TURN).', run: function (a) {
        a.rm('nt-c', 'glow'); tone(a, 'nt-c', 'gray'); a.rm('nt-r2', 'xnw-hit');
        a.set('nt-peer-s', 'behind its own NAT'); tone(a, 'nt-peer', 'amber');
        a.show('nt-rly'); a.draw('nt-wr'); a.add('nt-rly', 'glow');
        pkt(a, RELAY_OUT, RELAY, 'relayed ✓', 'purple');
        a.send('nt-b', RT_L, 'B', 'xnw-pa');
        a.send('nt-peer', 'nt-rly', 'peer', 'xnw-pa');
        a.later(750, function () {
          a.send(RT_R, UP, ':40003', 'xnw-pa');
          a.later(700, function () { a.send(UP, 'nt-rly', ':40003', 'xnw-pa'); });
        });
      }, wait: 3400 },
      { say: 'Outbound creates mappings; inbound only works through one — or a rule you add.', run: function (a) {
        a.rm('nt-rly', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A2. TCP Congestion Control ======================= */
  var CG_N = 16, CG_LOSS = [9, 14], CG_SS0 = 16;
  /* run the exact loop shown in the code; every bar, label and caption number comes from here */
  var CG = (function () {
    var cwnd = 1, ss = CG_SS0, out = [];
    for (var r = 1; r <= CG_N; r++) {
      var o = { rtt: r, sent: cwnd, ssIn: ss, slow: cwnd < ss, loss: CG_LOSS.indexOf(r) !== -1 };
      if (o.loss) { ss = Math.floor(cwnd / 2); cwnd = ss; }
      else if (cwnd < ss) cwnd *= 2;
      else cwnd += 1;
      o.ss = ss; o.next = cwnd;
      out.push(o);
    }
    return out;
  })();
  var R = function (r) { return CG[r - 1]; };
  var BASE = 334, PX = 12;
  var bx = function (r) { return 70 + (r - 1) * 28; };
  var vy = function (v) { return BASE - PX * v; };
  var L1 = R(CG_LOSS[0]), L2 = R(CG_LOSS[1]);
  var cgBar = function (o) {
    var t = o.loss ? 'red' : o.slow ? 'blue' : 'green';
    return I('cg-b' + o.rtt, bx(o.rtt), vy(o.sent), '', { w: 20, h: PX * o.sent, cls: 'xnw-bar xnw-flat ' + t }) +
      I('cg-v' + o.rtt, bx(o.rtt) - 4, vy(o.sent) - 17, String(o.sent), { w: 28, cls: 'xnw-bv hidden' });
  };
  var cgState = function (a, o, cw, ss, ph) {
    a.set('cg-k-r-v', String(o.rtt));
    a.set('cg-k-c-v', cw === undefined ? String(o.sent) : cw);
    a.set('cg-k-s-v', ss === undefined ? String(o.ssIn) : ss);
    a.set('cg-k-p-v', ph || (o.slow ? 'slow start' : 'avoidance'));
    a.set('cg-fl-v', String(o.sent));
  };
  var cgShow = function (a, r) {
    a.rm('cg-b' + r, 'xnw-flat'); a.show('cg-v' + r);
  };
  var cgRound = function (a, r, delay) {
    a.later(delay, function () {
      cgShow(a, r); cgState(a, R(r));
      a.send('cg-snd', 'cg-rcv', R(r).sent + ' seg', 'xnw-pa');
    });
  };
  var ssMove = function (a, v) {
    a.move('cg-ss', 60, vy(v) - 1); a.move('cg-ssl', 526, vy(v) - 16);
    a.set('cg-ssv', String(v));
  };
  var sawD = CG.map(function (o, k) { return (k ? 'L ' : 'M ') + (bx(o.rtt) + 10) + ' ' + vy(o.sent); }).join(' ');
  var seq = function (a, b) { return CG.slice(a - 1, b).map(function (o) { return o.sent; }).join(', '); };

  S.push({
    id: 'tcp-congestion', title: 'TCP Congestion Control', pillar: 'Transport', file: 'cwnd_sim.py', lang: 'python',
    tag: 'The sender’s <b>congestion window</b> grows fast, then slowly, and halves on loss — the AIMD sawtooth.',
    code: [
      '# Reno-style congestion control (sim)',
      'cwnd, ssthresh = 1, 16     # in MSS',
      'LOSS = {9, 14}  # RTTs with 3 dup ACKs',
      'for rtt in range(1, 17):',
      '    send(cwnd)  # cwnd segments per RTT',
      '    if rtt in LOSS:',
      '        ssthresh = cwnd // 2  # halve',
      '        cwnd = ssthresh',
      '    elif cwnd < ssthresh:',
      '        cwnd *= 2    # slow start',
      '    else:',
      '        cwnd += 1    # additive increase',
      '',
      '# on Linux, inspect real sockets:',
      '#   ss -ti   (shows cwnd, ssthresh)'
    ].join('\n'),
    html: svg(
      '<path id="cg-ax" class="xnw-ax xnw-off" d="M 60 72 V ' + BASE + ' H 522"/>' +
      wire('cg-saw', sawD, { marker: 'none', cls: 'xnw-saw' })) +
      I('cg-yt', 20, 46, 'cwnd (MSS)', { cls: 'label hidden' }) +
      [0, 4, 8, 12, 16, 20].map(function (v) { return I('cg-y' + v, 26, vy(v) - 8, String(v), { w: 28, cls: 'xnw-tick xnw-r hidden' }); }).join('') +
      CG.map(function (o) { return I('cg-x' + o.rtt, bx(o.rtt) - 4, BASE + 6, String(o.rtt), { w: 28, cls: 'xnw-tick hidden' }); }).join('') +
      I('cg-xt', 526, BASE - 8, 'RTT', { cls: 'xnw-tick hidden' }) +
      I('cg-ss', 60, vy(CG_SS0) - 1, '', { w: 462, h: 0, cls: 'xnw-ss hidden' }) +
      I('cg-ssl', 526, vy(CG_SS0) - 16, 'ssthresh<br><b id="cg-ssv">' + CG_SS0 + '</b>', { w: 64, cls: 'xnw-ssl hidden' }) +
      CG.map(cgBar).join('') +
      CG_LOSS.map(function (r) { return I('cg-l' + r, bx(r) - 14, vy(R(r).sent) - 38, '✗ loss', { w: 48, cls: 'xnw-loss hidden' }); }).join('') +
      I('cg-st', 596, 56, '<div class="hd">TCP sender</div>' + kv('cg-k-r', 'RTT', '–') + kv('cg-k-c', 'cwnd', '–') +
        kv('cg-k-s', 'ssthresh', String(CG_SS0)) + kv('cg-k-p', 'phase', '–'), { w: 188, cls: 'card blue hidden' }) +
      I('cg-ln', 596, 222, '<div class="hd">this round trip</div>', { w: 188, h: 112, cls: 'card gray hidden' }) +
      I('cg-snd', 608, 256, 'send', { w: 64, h: 30, cls: 'xnw-mini hidden' }) +
      I('cg-rcv', 708, 256, 'recv', { w: 64, h: 30, cls: 'xnw-mini hidden' }) +
      I('cg-fl', 608, 298, 'in flight: <b id="cg-fl-v">–</b> seg', { w: 164, cls: 'xnw-fl hidden' }) +
      moral(392, 'Slow start finds the capacity fast; AIMD probes and backs off'),
    steps: [
      { line: [1, 3, 4], say: 'A connection starts with <b>cwnd = 1 MSS</b> and ssthresh = ' + CG_SS0 + ': one segment in the first round trip.', run: function (a) {
        a.rm('cg-ax', 'xnw-off');
        a.show('cg-yt cg-xt cg-ss cg-ssl cg-st cg-ln cg-snd cg-rcv cg-fl');
        a.show([0, 4, 8, 12, 16, 20].map(function (v) { return 'cg-y' + v; }));
        a.show(CG.map(function (o) { return 'cg-x' + o.rtt; }));
        cgRound(a, 1, 300);
      }, wait: 2500 },
      { line: [8, 9], say: '<b>Slow start</b>: each ACK adds one MSS, so cwnd doubles every RTT — ' + seq(1, 4) + '.', run: function (a) {
        cgShow(a, 1);
        [2, 3, 4].forEach(function (r, k) { cgRound(a, r, 200 + k * 650); });
      }, wait: 2900 },
      { line: [8, 10, 11], say: 'At <b>' + R(5).sent + ' = ssthresh</b> slow start ends and congestion avoidance takes over.', run: function (a) {
        [2, 3, 4].forEach(function (r) { cgShow(a, r); });
        cgRound(a, 5, 200);
        a.later(500, function () { a.flash('cg-ss cg-ssl', 'pulse'); });
      }, wait: 2600 },
      { line: [10, 11], say: '<b>Additive increase</b>: just +1 MSS per RTT — ' + seq(6, 8) + ' …', run: function (a) {
        cgShow(a, 5);
        [6, 7, 8].forEach(function (r, k) { cgRound(a, r, 200 + k * 650); });
      }, wait: 2900 },
      { line: [5, 6, 7], say: 'At cwnd ' + L1.sent + ', <b>3 duplicate ACKs</b> signal a loss: ssthresh = ' + L1.sent + ' / 2 = <b>' + L1.ss + '</b>, cwnd = ' + L1.next + '.', run: function (a) {
        [6, 7, 8].forEach(function (r) { cgShow(a, r); });
        cgRound(a, L1.rtt, 200);
        a.later(800, function () {
          a.send('cg-rcv', 'cg-snd', 'dup ACK ×3', 'bad');
          a.show('cg-l' + L1.rtt);
          ssMove(a, L1.ss);
          cgState(a, L1, L1.sent + ' → ' + L1.next, L1.ssIn + ' → ' + L1.ss, 'loss: halve');
        });
      }, wait: 3200 },
      { line: [10, 11], say: 'From ' + L1.next + ' it climbs linearly again — ' + seq(10, 13) + ' — with no new slow start.', run: function (a) {
        [10, 11, 12, 13].forEach(function (r, k) { cgRound(a, r, 200 + k * 550); });
      }, wait: 3000 },
      { line: [5, 6, 7], say: 'Another loss at ' + L2.sent + ' halves it again (ssthresh = <b>' + L2.ss + '</b>), and the climb restarts: ' + seq(15, 16) + '.', run: function (a) {
        [10, 11, 12, 13].forEach(function (r) { cgShow(a, r); });
        cgRound(a, L2.rtt, 200);
        a.later(800, function () {
          a.send('cg-rcv', 'cg-snd', 'dup ACK ×3', 'bad');
          a.show('cg-l' + L2.rtt);
          ssMove(a, L2.ss);
          cgState(a, L2, L2.sent + ' → ' + L2.next, L2.ssIn + ' → ' + L2.ss, 'loss: halve');
        });
        cgRound(a, 15, 1500);
        cgRound(a, 16, 2100);
      }, wait: 3600 },
      { line: [3, 4], say: 'Traced over time, cwnd forms the <b>AIMD sawtooth</b>: +1 per RTT, halve on each loss.', run: function (a) {
        cgShow(a, L2.rtt); cgShow(a, 15); cgShow(a, 16);
        a.draw('cg-saw');
      }, wait: 2800 },
      { line: [13, 14], say: 'Grow until loss, back off by half: every flow sharing the link converges to a fair share.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A3. HTTP/1.1 vs HTTP/2 vs HTTP/3 ======================= */
  var STONE = { A: 'blue', B: 'green', C: 'purple' };
  var CX = function (k) { return 214 + 42 * k; };
  var H1A = ['A1', 'A2', 'A3', 'C1', 'C2', 'C3'], H1B = ['B1', 'B2', 'B3'];
  var MUX = ['A1', 'B1', 'C1', 'A2', 'B2', 'C2', 'A3', 'B3', 'C3'];
  var LOST = 'A2';
  var lostAt = function (arr) { return arr.indexOf(LOST); };
  var ROW = { h1a: 66, h1b: 106, h2: 192, h3: 280 };
  var cells = function (pre, arr, noRetx) {
    return arr.map(function (lab, k) {
      return I(pre + k, CX(k), ROW[pre], lab, { w: 36, h: 28, cls: 'xnw-cell ' + STONE[lab[0]] + ' hidden' });
    }).join('') + (noRetx ? '' : I(pre + 'r', CX(arr.length), ROW[pre], LOST + '↻', { w: 36, h: 28, cls: 'xnw-cell xnw-re ' + STONE.A + ' hidden' }));
  };
  var cid = function (pre, ks) { return ks.map(function (k) { return pre + k; }).join(' '); };
  var after = function (arr) { return range(arr.length).filter(function (k) { return k > lostAt(arr); }); };
  var before = function (arr) { return range(lostAt(arr)); };
  var stagger = function (a, pre, arr, gap) {
    arr.forEach(function (_, k) { a.later(150 + k * gap, function () { a.show(pre + k); }); });
  };
  var hst = function (a, id, txt, t) { a.set(id, txt); tone(a, id, t); a.show(id); };
  /* HTTP/3: after the hole only frames of the lost stream wait */
  var h3wait = after(MUX).filter(function (k) { return MUX[k][0] === LOST[0]; });
  var h3ok = after(MUX).filter(function (k) { return MUX[k][0] !== LOST[0]; });

  S.push({
    id: 'http2-http3', title: 'HTTP/1.1 vs HTTP/2 vs HTTP/3', pillar: 'Application', file: 'compare.sh',
    tag: 'Same three files, three protocols: who gets <b>blocked</b> when one packet is lost?',
    code: [
      '# A=style.css  B=app.js  C=logo.png',
      'U=https://example.com',
      '# HTTP/1.1: one response at a time',
      'curl --http1.1 $U/a.css $U/c.png',
      '# (B rides a 2nd parallel connection)',
      '# HTTP/2: streams share one TCP conn',
      'curl --http2 --parallel \\',
      '  $U/a.css $U/b.js $U/c.png',
      '# HTTP/3: QUIC streams over UDP 443',
      'curl --http3-only --parallel \\',
      '  $U/a.css $U/b.js $U/c.png',
      '# setup: TCP+TLS 1.3 = 2 RTT, QUIC = 1',
      '# lose packets to compare (test box):',
      'tc qdisc add dev eth0 root netem loss 2%',
      '# TCP retransmits show up here:',
      'ss -ti dst 203.0.113.80'
    ].join('\n'),
    html:
      I('h-time', 214, 24, 'packets in send order →', { cls: 'label hidden' }) +
      I('h1-l', 16, 48, '', { w: 768, h: 108, cls: 'xnw-lane hidden' }) +
      I('h2-l', 16, 166, '', { w: 768, h: 78, cls: 'xnw-lane hidden' }) +
      I('h3-l', 16, 254, '', { w: 768, h: 78, cls: 'xnw-lane hidden' }) +
      I('h1-t', 30, 60, 'HTTP/1.1', { cls: 'xnw-lt hidden' }) +
      I('h2-t', 30, 176, 'HTTP/2', { cls: 'xnw-lt hidden' }) +
      I('h3-t', 30, 264, 'HTTP/3', { cls: 'xnw-lt hidden' }) +
      I('h1-su', 30, 96, 'TCP+TLS: 2 RTT', { cls: 'xnw-sc amber hidden' }) +
      I('h2-su', 30, 208, 'TCP+TLS: 2 RTT', { cls: 'xnw-sc amber hidden' }) +
      I('h3-su', 30, 296, 'QUIC: 1 RTT', { cls: 'xnw-sc green hidden' }) +
      I('h1-g1', 152, 70, 'TCP 1', { w: 56, cls: 'xnw-tag hidden' }) +
      I('h1-g2', 152, 110, 'TCP 2', { w: 56, cls: 'xnw-tag hidden' }) +
      I('h2-g', 152, 196, 'TCP', { w: 56, cls: 'xnw-tag hidden' }) +
      I('h3-g', 152, 284, 'QUIC', { w: 56, cls: 'xnw-tag hidden' }) +
      cells('h1a', H1A) + cells('h1b', H1B, true) + cells('h2', MUX) + cells('h3', MUX) +
      I('h1-st', 644, 88, '', { w: 136, cls: 'xnw-st gray hidden' }) +
      I('h2-st', 644, 194, '', { w: 136, cls: 'xnw-st gray hidden' }) +
      I('h3-st', 644, 282, '', { w: 136, cls: 'xnw-st gray hidden' }) +
      I('h-lg', 16, 344, '<span class="xnw-lk blue">A style.css</span><span class="xnw-lk green">B app.js</span>' +
        '<span class="xnw-lk purple">C logo.png</span><span class="xnw-lk xnw-lw">held in buffer</span><span class="xnw-lk xnw-lx">lost</span>', { w: 768, cls: 'xnw-lg hidden' }) +
      moral(392, 'HTTP/2 fixed head-of-line blocking in HTTP; HTTP/3 fixes it in transport'),
    steps: [
      { line: [0, 1], say: 'Fetch the same three files — <b>A</b>, <b>B</b> and <b>C</b> — over HTTP/1.1, HTTP/2 and HTTP/3.', run: function (a) {
        a.show('h-time h1-l h2-l h3-l h1-t h2-t h3-t h-lg');
      }, wait: 2300 },
      { line: [2, 3, 4], say: 'HTTP/1.1 sends one response at a time per connection: C queues behind A, and B needs a second connection.', run: function (a) {
        a.show('h1-g1 h1-g2');
        stagger(a, 'h1a', H1A, 260); stagger(a, 'h1b', H1B, 260);
        a.later(1700, function () { hst(a, 'h1-st', 'C waits for A', 'amber'); });
      }, wait: 3000 },
      { line: [5, 6, 7], say: 'HTTP/2 <b>multiplexes</b> all three as interleaved frames on <b>one</b> TCP connection.', run: function (a) {
        a.show('h2-g');
        stagger(a, 'h2', MUX, 200);
        a.later(1900, function () { hst(a, 'h2-st', 'multiplexed ✓', 'green'); });
      }, wait: 2900 },
      { line: [8, 9, 10], say: 'HTTP/3 multiplexes too, but over <b>QUIC</b> on UDP, which keeps each stream separate.', run: function (a) {
        a.show('h3-g');
        stagger(a, 'h3', MUX, 200);
        a.later(1900, function () { hst(a, 'h3-st', 'independent ✓', 'green'); });
      }, wait: 2900 },
      { line: 11, say: 'Before any data, TCP then TLS 1.3 costs <b>2 RTT</b>; QUIC does both in <b>1 RTT</b> (0-RTT when resuming).', run: function (a) {
        a.show('h1-su h2-su'); a.later(500, function () { a.show('h3-su'); a.flash('h3-su', 'pulse'); });
      }, wait: 2900 },
      { line: [12, 13], say: 'Now lose the same packet — the one carrying <b>' + LOST + '</b> — in every lane.', run: function (a) {
        var ids = 'h1a' + lostAt(H1A) + ' h2' + lostAt(MUX) + ' h3' + lostAt(MUX);
        a.add(ids, 'xnw-lost'); a.flash(ids, 'shake');
      }, wait: 2500 },
      { line: [14, 15], say: 'TCP hands bytes to the app strictly in order, so everything behind the hole waits — HTTP/2 stalls <b>all</b> streams.', run: function (a) {
        a.add(cid('h1a', before(H1A)) + ' ' + cid('h1b', range(H1B.length)) + ' ' + cid('h2', before(MUX)), 'xnw-done');
        a.add(cid('h1a', after(H1A)), 'xnw-wait');
        a.later(500, function () { a.add(cid('h2', after(MUX)), 'xnw-wait'); });
        hst(a, 'h1-st', 'A,C wait · B ok', 'amber');
        a.later(500, function () { hst(a, 'h2-st', 'A,B,C all wait', 'red'); });
      }, wait: 3200 },
      { line: [8, 9, 10], say: 'QUIC orders data <b>per stream</b>: only stream A waits, while B and C are delivered at once.', run: function (a) {
        a.add(cid('h3', before(MUX)) + ' ' + cid('h3', h3ok), 'xnw-done');
        a.add(cid('h3', h3wait), 'xnw-wait');
        hst(a, 'h3-st', 'only A waits', 'green');
      }, wait: 3000 },
      { say: 'The retransmitted ' + LOST + ' unblocks every lane — but only HTTP/3 kept B and C flowing meanwhile.', run: function (a) {
        a.show('h1ar h2r h3r'); a.add('h1ar h2r h3r', 'xnw-done');
        a.later(500, function () {
          var w = cid('h1a', after(H1A)) + ' ' + cid('h2', after(MUX)) + ' ' + cid('h3', h3wait);
          a.rm(w, 'xnw-wait'); a.add(w, 'xnw-done');
          a.set('h1-st', 'B ok · A,C late'); a.set('h2-st', 'A,B,C all late'); a.set('h3-st', 'only A late');
          a.show('moral');
        });
      }, wait: 3600 }
    ]
  });

  window.LL_ADVANCED = S;
})();
