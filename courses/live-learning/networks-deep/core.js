/* Computer Networks Deep Dive track: Foundations lessons (level 'core').
 * Layers and encapsulation, IP subnets, DNS resolution, the TCP handshake.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (shell).
 * Every step paints its full end state (paint() shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with tnetworksde- (CSS: core.css holds the shared pieces).
 * Numbers on stage come from the fixed data of each lesson, with checks that throw if they drift.
 * All companies and hosts are fictional; addresses use the documentation ranges (RFC 5737) and .example names. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  /* kit(prefix): B() places an item, W() a wire, reg() records every item that starts hidden and every wire,
   * paint(a, 'x y') shows exactly those (and draws those wires), tone(a, ids, t) swaps the colour. */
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

  /* ======================= 1. Layers and encapsulation ======================= */
  (function () {
    var k = kit('tnetworksde-c1-'), P = k.P, B = k.B;
    var PAY = 120, TCPH = 20, IPH = 20, ETHH = 14, FCS = 4;
    var FRAME = PAY + TCPH + IPH + ETHH + FCS;
    var MTU = 1500, MSS = MTU - IPH - TCPH, REPLY = 4000;
    var SEGS = [];
    for (var left = REPLY; left > 0; left -= MSS) SEGS.push(Math.min(MSS, left));
    if (FRAME !== 178 || MSS !== 1460 || SEGS.join() !== '1460,1460,1080') throw new Error('layers-encapsulation: data drifted');
    var LAYERS = [['Application', 'HTTP'], ['Transport', 'TCP'], ['Network', 'IP'], ['Link', 'Ethernet']];
    var LT = ['purple', 'green', 'blue', 'amber'];
    var ALL_ST = 'st0 st1 st2 st3';
    var hiLayer = function (a, n) {
      for (var j = 0; j < 4; j++) k.tone(a, 'st' + j, j <= n ? LT[j] : 'gray');
      a.rm(P(ALL_ST), 'glow'); a.add(P('st' + n), 'glow');
    };
    var html = svg() +
      B('eth', 30, 40, '<div class="tnetworksde-lbl">Ethernet frame · <span id="tnetworksde-c1-ethv">laptop MAC → router MAC</span> · ' + ETHH + ' B + ' + FCS + ' B FCS</div>', { w: 500, h: 210, cls: 'tnetworksde-box amber hidden' }) +
      B('ip', 50, 78, '<div class="tnetworksde-lbl">IP packet · 192.168.1.20 → 203.0.113.80 · ' + IPH + ' B</div>', { w: 460, h: 160, cls: 'tnetworksde-box blue hidden' }) +
      B('tcp', 70, 116, '<div class="tnetworksde-lbl">TCP segment · port 51514 → 80 · ' + TCPH + ' B</div>', { w: 420, h: 110, cls: 'tnetworksde-box green hidden' }) +
      B('pay', 90, 156, '<div class="hd">HTTP data</div>GET /cart · ' + PAY + ' B', { w: 380, cls: 'card purple hidden' }) +
      LAYERS.map(function (l, j) {
        return B('st' + j, 560, 40 + j * 52, '<b>' + l[0] + '</b> · ' + l[1], { w: 220, cls: 'card gray hidden' });
      }).join('') +
      B('size', 30, 264, 'Frame on the wire: ' + PAY + ' + ' + TCPH + ' + ' + IPH + ' + ' + (ETHH + FCS) + ' = <b>' + FRAME + ' bytes</b>', { cls: 'chip big amber hidden' }) +
      B('rtr', 560, 256, '<div class="hd">Router</div>Removes the frame, reads the IP address, builds a new frame', { w: 220, cls: 'card blue hidden' }) +
      B('mtu', 30, 262, '<div class="tnetworksde-bar gray" style="height:34px">MTU ' + MTU + ' bytes (largest IP packet on this link)</div>', { w: 500, cls: 'hidden' }) +
      B('mtus', 30, 262, '<div class="tnetworksde-row" style="height:34px">' +
        '<span class="tnetworksde-bar blue" style="width:70px">IP ' + IPH + '</span>' +
        '<span class="tnetworksde-bar green" style="width:80px">TCP ' + TCPH + '</span>' +
        '<span class="tnetworksde-bar purple" style="width:350px">MSS ' + MSS + ' B of data</span></div>', { w: 500, cls: 'hidden' }) +
      SEGS.map(function (n, j) {
        return B('seg' + j, 30 + j * 170, 316, '<div class="hd">Segment ' + (j + 1) + '</div>' + n + ' B', { w: 160, cls: 'card green hidden' });
      }).join('') +
      moral(k, 'Each layer adds a header · routers read IP · only the two ends read TCP');
    k.reg(html);
    S.push({
      level: 'core', id: 'layers-encapsulation', title: 'Layers and Encapsulation', pillar: 'Model', file: 'layers.sh',
      tag: 'Every message travels <b>wrapped</b>: HTTP inside TCP inside IP inside an Ethernet frame. Each layer adds a header and does one job.',
      code: [
        '# One HTTP request, layer by layer',
        'curl -s http://shop.example.com/cart',
        '# TCP:  +' + TCPH + ' B header      -> segment',
        '# IP:   +' + IPH + ' B header      -> packet',
        '# Eth:  +' + ETHH + ' B header +' + FCS + ' FCS -> frame',
        '# wire: ' + PAY + '+' + TCPH + '+' + IPH + '+' + (ETHH + FCS) + ' = ' + FRAME + ' bytes',
        '# router: new frame, same IP packet',
        'ip link show eth0     # mtu ' + MTU,
        '# MSS = ' + MTU + ' - ' + IPH + ' - ' + TCPH + ' = ' + MSS,
        '# ' + REPLY + ' B reply = ' + SEGS.join('+') + ' (' + SEGS.length + ' segs)'
      ].join('\n'),
      html: html,
      steps: [
        { line: 1, say: 'Your app hands <b>120 bytes</b> of HTTP to the operating system. On its own, that data cannot travel anywhere.', run: function (a) {
          k.paint(a, 'pay ' + ALL_ST); hiLayer(a, 0); a.flash(P('pay'));
        }, wait: 3200 },
        { line: 2, say: 'TCP wraps it in a <b>20-byte header</b>: source and destination <b>ports</b>, sequence numbers, flags. Now it is a <b>segment</b>.', run: function (a) {
          k.paint(a, 'pay tcp ' + ALL_ST); hiLayer(a, 1); a.flash(P('tcp'));
        }, wait: 3400 },
        { line: 3, say: 'IP adds another 20 bytes: source and destination <b>addresses</b>. Now it is a <b>packet</b> that routers can forward.', run: function (a) {
          k.paint(a, 'pay tcp ip ' + ALL_ST); hiLayer(a, 2); a.flash(P('ip'));
        }, wait: 3400 },
        { line: 4, say: 'Ethernet adds a 14-byte header and a 4-byte checksum (FCS) for <b>one hop</b> only: from the laptop’s MAC address to the router’s.', run: function (a) {
          k.paint(a, 'pay tcp ip eth ' + ALL_ST); hiLayer(a, 3); a.text(P('ethv'), 'laptop MAC → router MAC'); a.flash(P('eth'));
        }, wait: 3600 },
        { line: 5, say: 'On the wire the frame is 120 + 20 + 20 + 18 = <b>178 bytes</b>. For small messages, headers are a big share.', run: function (a) {
          k.paint(a, 'pay tcp ip eth size ' + ALL_ST); hiLayer(a, 3); a.flash(P('size'));
        }, wait: 3400 },
        { line: 6, say: 'A router throws the Ethernet frame away, reads the <b>IP destination</b>, and builds a <b>new frame</b> for the next hop. IP and TCP stay the same end to end.', run: function (a) {
          k.paint(a, 'pay tcp ip eth rtr ' + ALL_ST); hiLayer(a, 2);
          a.send(P('eth'), P('rtr'), 'frame');
          a.later(800, function () { a.set(P('ethv'), 'router MAC → next hop MAC'); });
        }, wait: 4000 },
        { line: 7, say: 'Each link has an <b>MTU</b>: the biggest IP packet it can carry. On Ethernet it is usually <b>1500 bytes</b>.', run: function (a) {
          k.paint(a, 'pay tcp ip eth rtr mtu ' + ALL_ST); hiLayer(a, 3);
        }, wait: 3200 },
        { line: 8, say: 'Take away the IP and TCP headers and <b>1460 bytes</b> of data fit in one segment. That is the <b>MSS</b>, the maximum segment size.', run: function (a) {
          k.paint(a, 'pay tcp ip eth rtr mtus ' + ALL_ST); hiLayer(a, 1);
        }, wait: 3600 },
        { line: 9, say: 'So a 4000-byte reply leaves as <b>3 segments</b>: 1460 + 1460 + 1080. TCP numbers the bytes so the receiver can put them back in order.', run: function (a) {
          k.paint(a, 'pay tcp ip eth rtr mtus seg0 seg1 seg2 ' + ALL_ST); hiLayer(a, 1);
          [0, 1, 2].forEach(function (j) { a.spawn(P('seg' + j), P('mtus')); });
        }, wait: 3800 },
        { line: 0, say: 'Remember the picture: <b>headers inside headers</b>. When something breaks, ask which layer it is.', run: function (a) {
          k.paint(a, 'pay tcp ip eth rtr mtus seg0 seg1 seg2 moral ' + ALL_ST); hiLayer(a, 3);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. IP addresses and subnets ======================= */
  (function () {
    var k = kit('tnetworksde-c2-'), P = k.P, B = k.B;
    var IP = [10, 20, 1, 37];
    var toInt = function (o) { return ((o[0] << 24) >>> 0) + (o[1] << 16) + (o[2] << 8) + o[3]; };
    var toStr = function (n) { return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.'); };
    var info = function (pfx) {
      var ip = toInt(IP), mask = pfx === 0 ? 0 : (0xFFFFFFFF << (32 - pfx)) >>> 0;
      var net = (ip & mask) >>> 0, bc = (net | (~mask >>> 0)) >>> 0;
      return { mask: toStr(mask), net: toStr(net), bc: toStr(bc), hosts: Math.pow(2, 32 - pfx) - 2, net0: net, mask0: mask };
    };
    var I24 = info(24), I26 = info(26);
    var same = function (d) { var n = d.split('.').map(Number); return ((toInt(n) & I24.mask0) >>> 0) === I24.net0; };
    var DEST = ['10.20.1.90', '10.20.2.15', '198.51.100.7'];
    if (I24.net !== '10.20.1.0' || I24.bc !== '10.20.1.255' || I24.hosts !== 254 || I26.bc !== '10.20.1.63' ||
        I26.hosts !== 62 || I26.mask !== '255.255.255.192' || !same(DEST[0]) || same(DEST[1]) || same(DEST[2])) throw new Error('ip-subnets: data drifted');
    var BITS = IP.map(function (o) { return ('00000000' + o.toString(2)).slice(-8); }).join('');
    var bitsHtml = '<div class="tnetworksde-row" style="gap:12px">' + IP.map(function (o, g) {
      var cells = '';
      for (var j = 0; j < 8; j++) cells += '<span class="tnetworksde-cell gray" id="tnetworksde-c2-b' + (g * 8 + j) + '">' + BITS[g * 8 + j] + '</span>';
      return '<div><div class="tnetworksde-row" style="gap:0">' + cells + '</div><div class="tnetworksde-dec">' + o + '</div></div>';
    }).join('') + '</div>';
    var setPrefix = function (a, pfx) {
      for (var j = 0; j < 32; j++) k.tone(a, 'b' + j, j < pfx ? 'blue' : 'green');
      var inf = pfx === 24 ? I24 : I26;
      a.text(P('pfx'), '' + pfx); a.text(P('nb'), '' + pfx); a.text(P('hb'), '' + (32 - pfx));
      a.text(P('vm'), inf.mask); a.text(P('vn'), inf.net); a.text(P('vb'), inf.bc); a.text(P('vh'), '' + inf.hosts);
    };
    var grayBits = function (a) { for (var j = 0; j < 32; j++) k.tone(a, 'b' + j, 'gray'); };
    var DL = ['same subnet', 'another subnet', 'the internet'];
    var html = svg(k.W('w0', 'M 200 252 Q 390 190 580 228') + k.W('w1', 'M 200 262 L 300 262') + k.W('w2', 'M 470 262 L 580 285') + k.W('w3', 'M 470 262 L 580 340')) +
      B('addr', 30, 22, '10.20.1.37/<b id="tnetworksde-c2-pfx">24</b>', { cls: 'chip big blue hidden' }) +
      B('bits', 30, 76, bitsHtml, { w: 520, cls: 'hidden' }) +
      B('lnet', 30, 150, 'network bits: <b id="tnetworksde-c2-nb">24</b>', { cls: 'chip blue hidden' }) +
      B('lhost', 220, 150, 'host bits: <b id="tnetworksde-c2-hb">8</b>', { cls: 'chip green hidden' }) +
      B('info', 570, 20, '<div class="hd">Subnet</div>' +
        '<div class="field"><i>mask</i><b id="tnetworksde-c2-vm">' + I24.mask + '</b></div>' +
        '<div class="field"><i>network</i><b id="tnetworksde-c2-vn">' + I24.net + '</b></div>' +
        '<div class="field"><i>broadcast</i><b id="tnetworksde-c2-vb">' + I24.bc + '</b></div>' +
        '<div class="field"><i>usable hosts</i><b id="tnetworksde-c2-vh">' + I24.hosts + '</b></div>', { w: 210, cls: 'card blue hidden' }) +
      B('rt', 545, 20, '<div class="hd">Route table</div>' +
        '<div class="field"><i>10.20.1.0/24</i><b>direct</b></div>' +
        '<div class="field"><i>0.0.0.0/0</i><b>via 10.20.1.1</b></div>', { w: 240, cls: 'card purple hidden' }) +
      B('me', 30, 240, '<div class="hd">This host</div>10.20.1.37', { w: 170, cls: 'card blue hidden' }) +
      B('gw', 300, 240, '<div class="hd">Gateway</div>10.20.1.1', { w: 170, cls: 'card purple hidden' }) +
      DEST.map(function (d, j) {
        return B('d' + j, 580, 205 + j * 56, '<b>' + d + '</b> <span class="tnetworksde-small">' + DL[j] + '</span>', { w: 205, cls: 'card gray hidden' });
      }).join('') +
      moral(k, 'The mask splits network from host · same subnet: direct · anything else: the gateway');
    k.reg(html);
    var BOT = 'me gw rt d0 d1 d2 addr bits lnet lhost';
    S.push({
      level: 'core', id: 'ip-subnets', title: 'IP Addresses and Subnets', pillar: 'Addressing', file: 'subnet.sh',
      tag: 'An IPv4 address is 32 bits. The <b>prefix</b> splits it into a network part and a host part, and that split decides where each packet goes.',
      code: [
        'ip -4 addr show eth0',
        '#   inet 10.20.1.37/24',
        '# /24: 24 network bits, 8 host bits',
        '# net ' + I24.net + '  bcast ' + I24.bc,
        '# usable: 2^8 - 2 = ' + I24.hosts,
        '# /26: 2^6 - 2 = ' + I26.hosts + ', blocks of 64',
        'ip route',
        '#  10.20.1.0/24 dev eth0     (direct)',
        '#  default via 10.20.1.1     (the rest)',
        'ip route get 10.20.2.15  # via 10.20.1.1'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'Every interface has an IPv4 address: <b>32 bits</b>, written as four numbers from 0 to 255. Here: 10.20.1.37 with the prefix <b>/24</b>.', run: function (a) {
          k.paint(a, 'addr bits'); grayBits(a); setPrefix(a, 24); grayBits(a);
        }, wait: 3600 },
        { line: 2, say: 'The prefix says how many leading bits name the <b>network</b>. With /24, the first 24 bits are the network and the last 8 bits pick the <b>host</b>.', run: function (a) {
          k.paint(a, 'addr bits lnet lhost'); setPrefix(a, 24);
        }, wait: 3800 },
        { line: 3, say: 'Set all host bits to 0 and you get the network address, <b>10.20.1.0</b>. Set them all to 1 and you get the broadcast address, <b>10.20.1.255</b>.', run: function (a) {
          k.paint(a, 'addr bits lnet lhost info'); setPrefix(a, 24); a.flash(P('vn vb'));
        }, wait: 3800 },
        { line: 4, say: '8 host bits give 2^8 = 256 addresses. Take away the network and broadcast addresses: <b>254 usable</b>. (Clouds reserve a few more; AWS keeps 5 per subnet.)', run: function (a) {
          k.paint(a, 'addr bits lnet lhost info'); setPrefix(a, 24); a.flash(P('vh'));
        }, wait: 4000 },
        { line: 5, say: 'Move the line to <b>/26</b> and only 6 host bits are left: blocks of 64 addresses, <b>62 usable</b>. .37 sits in the first block, 10.20.1.0 to 10.20.1.63.', run: function (a) {
          k.paint(a, 'addr bits lnet lhost info'); setPrefix(a, 26); a.flash(P('vm vb vh'));
        }, wait: 4200 },
        { line: [6, 7, 8], say: 'Back to /24. To send a packet, the host checks its <b>route table</b>: one rule for the local subnet, and a <b>default</b> route via the gateway.', run: function (a) {
          k.paint(a, BOT); setPrefix(a, 24); k.tone(a, 'd0 d1 d2', 'gray');
        }, wait: 3800 },
        { line: 7, say: '10.20.1.90 matches 10.20.1.0/24: same subnet. The host looks up its MAC address (ARP) and sends it <b>directly</b>.', run: function (a) {
          k.paint(a, BOT + ' w0'); setPrefix(a, 24); k.tone(a, 'd0', 'green'); k.tone(a, 'd1 d2', 'gray');
          a.send(P('me'), P('d0'), 'to .90', 'ok');
        }, wait: 3600 },
        { line: 9, say: '10.20.2.15 is in another subnet. Only the default route matches, so the packet goes to the <b>gateway</b>, 10.20.1.1, which forwards it.', run: function (a) {
          k.paint(a, BOT + ' w0 w1 w2'); setPrefix(a, 24); k.tone(a, 'd0 d1', 'green'); k.tone(a, 'd2', 'gray');
          a.send(P('me'), P('gw'), 'to 10.20.2.15');
          a.later(750, function () { a.send(P('gw'), P('d1'), 'to 10.20.2.15', 'ok'); });
        }, wait: 3800 },
        { line: 8, say: '198.51.100.7 on the internet takes the same path. The <b>most specific</b> matching route wins, and the default route (0.0.0.0/0) matches everything.', run: function (a) {
          k.paint(a, BOT + ' w0 w1 w2 w3'); setPrefix(a, 24); k.tone(a, 'd0 d1 d2', 'green');
          a.send(P('me'), P('gw'), 'to 198.51.100.7');
          a.later(750, function () { a.send(P('gw'), P('d2'), 'to 198.51.100.7', 'ok'); });
        }, wait: 3800 },
        { line: 6, say: 'That is all a host does with an address: <b>mask, compare, pick a route</b>.', run: function (a) {
          k.paint(a, BOT + ' w0 w1 w2 w3 moral'); setPrefix(a, 24); k.tone(a, 'd0 d1 d2', 'green');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. DNS resolution ======================= */
  (function () {
    var k = kit('tnetworksde-c3-'), P = k.P, B = k.B;
    var TTL = 3600, LATER = 1200, LEFT = TTL - LATER, ADDR = '203.0.113.10';
    if (LEFT !== 2400) throw new Error('dns-resolution: data drifted');
    var html = svg(k.W('wl', 'M 180 175 L 250 175') + k.W('wr', 'M 480 160 L 590 60') + k.W('wt', 'M 480 175 L 590 180') +
        k.W('wa', 'M 480 190 L 590 300') + k.W('wu', 'M 180 315 L 250 210')) +
      B('lap', 30, 150, '<div class="hd">Your laptop</div><span class="tnetworksde-small">stub resolver</span>', { w: 150, cls: 'card blue hidden' }) +
      B('res', 250, 140, '<div class="hd">Recursive resolver</div><div class="field"><i>cache</i><b id="tnetworksde-c3-cache">empty</b></div>', { w: 230, cls: 'card purple hidden' }) +
      B('root', 590, 30, '<div class="hd">Root servers  .</div><div id="tnetworksde-c3-r0" class="tnetworksde-small hidden">→ ask the com. servers</div>', { w: 190, cls: 'card gray hidden' }) +
      B('tld', 590, 150, '<div class="hd">TLD servers  com.</div><div id="tnetworksde-c3-r1" class="tnetworksde-small hidden">→ ask example.com.</div>', { w: 190, cls: 'card gray hidden' }) +
      B('auth', 590, 270, '<div class="hd">Authoritative</div>example.com.<div id="tnetworksde-c3-r2" class="tnetworksde-small hidden">→ A ' + ADDR + '</div>', { w: 190, cls: 'card gray hidden' }) +
      B('ans', 250, 246, 'A ' + ADDR + ' · TTL <b id="tnetworksde-c3-ttl">' + TTL + '</b>', { cls: 'chip green hidden' }) +
      B('u2', 30, 290, '<div class="hd">Another user</div><span class="tnetworksde-small">20 min later</span>', { w: 150, cls: 'card blue hidden' }) +
      B('types', 250, 300, '<div class="hd">Other record types</div><span class="tnetworksde-small">AAAA: IPv6 · CNAME: alias · MX: mail · TXT: text checks · NS: delegation</span>', { w: 320, cls: 'card gray hidden' }) +
      moral(k, 'The resolver walks root → TLD → authoritative · the TTL decides how long answers live');
    k.reg(html);
    var BASE = 'lap res wl';
    S.push({
      level: 'core', id: 'dns-resolution', title: 'How DNS Resolution Works', pillar: 'DNS', file: 'dns.sh',
      tag: 'Your laptop asks one question; a <b>recursive resolver</b> walks root, TLD and authoritative servers, then <b>caches</b> the answer for its TTL.',
      code: [
        'dig www.example.com',
        '# stub -> recursive resolver (UDP 53)',
        '# resolver cache: miss -> walk the tree',
        'dig +trace www.example.com',
        '#  .            root   -> "ask com."',
        '#  com.         TLD    -> "ask example.com."',
        '#  example.com. auth   -> the answer',
        '# www.example.com. ' + TTL + ' IN A ' + ADDR,
        '# cached for TTL = ' + TTL + ' s',
        '# +20 min: cache hit, TTL ' + LEFT
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: '<code>dig</code> asks one question: the address of www.example.com. Your laptop only knows its <b>recursive resolver</b>, from your network or a public one.', run: function (a) {
          k.paint(a, BASE); a.text(P('cache'), 'empty'); k.tone(a, 'res', 'purple'); k.tone(a, 'root tld auth', 'gray');
          a.send(P('lap'), P('res'), 'www.example.com?');
        }, wait: 3800 },
        { line: 2, say: 'The resolver checks its cache: <b>miss</b>. Nobody asked for this name recently, so it must find the answer itself.', run: function (a) {
          k.paint(a, BASE); a.set(P('cache'), 'miss'); k.tone(a, 'res', 'red'); k.tone(a, 'root tld auth', 'gray');
        }, wait: 3200 },
        { line: [3, 4], say: 'It starts at the <b>root</b>. The root servers do not know the address, but they know who runs <b>com.</b>: they send a referral.', run: function (a) {
          k.paint(a, BASE + ' root wr r0'); a.text(P('cache'), 'miss'); k.tone(a, 'res', 'purple'); k.tone(a, 'root', 'amber'); k.tone(a, 'tld auth', 'gray');
          a.send(P('res'), P('root'), 'www.example.com?');
          a.later(800, function () { a.send(P('root'), P('res'), 'ask com.'); });
        }, wait: 3800 },
        { line: 5, say: 'The <b>com.</b> TLD servers do not know it either. They refer the resolver to the name servers of <b>example.com.</b>', run: function (a) {
          k.paint(a, BASE + ' root wr r0 tld wt r1'); a.text(P('cache'), 'miss'); k.tone(a, 'res', 'purple'); k.tone(a, 'root tld', 'amber'); k.tone(a, 'auth', 'gray');
          a.send(P('res'), P('tld'), 'www.example.com?');
          a.later(800, function () { a.send(P('tld'), P('res'), 'ask example.com.'); });
        }, wait: 3800 },
        { line: 6, say: 'The <b>authoritative</b> servers own the zone. They answer: www.example.com is <b>203.0.113.10</b>, and the answer may be cached for 3600 seconds.', run: function (a) {
          k.paint(a, BASE + ' root wr r0 tld wt r1 auth wa r2'); a.text(P('cache'), 'miss'); k.tone(a, 'res', 'purple'); k.tone(a, 'root tld', 'amber'); k.tone(a, 'auth', 'green');
          a.send(P('res'), P('auth'), 'www.example.com?');
          a.later(800, function () { a.send(P('auth'), P('res'), ADDR, 'ok'); });
        }, wait: 4000 },
        { line: [7, 8], say: 'The resolver hands the answer back and <b>caches</b> it for the TTL: 3600 s, one hour.', run: function (a) {
          k.paint(a, BASE + ' root wr r0 tld wt r1 auth wa r2 ans'); a.set(P('cache'), ADDR); a.text(P('ttl'), '' + TTL);
          k.tone(a, 'res', 'green'); k.tone(a, 'root tld', 'amber'); k.tone(a, 'auth', 'green');
          a.send(P('res'), P('lap'), ADDR, 'ok');
        }, wait: 3600 },
        { line: 9, say: '20 minutes later another user asks. <b>Cache hit</b>: no walk at all, the reply comes almost at once, with TTL 3600 − 1200 = <b>2400</b>.', run: function (a) {
          k.paint(a, BASE + ' root r0 tld r1 auth r2 ans u2 wu'); a.text(P('cache'), ADDR); a.set(P('ttl'), '' + LEFT);
          k.tone(a, 'res', 'green'); k.tone(a, 'root tld auth', 'gray');
          a.send(P('u2'), P('res'), 'www.example.com?');
          a.later(700, function () { a.send(P('res'), P('u2'), ADDR, 'ok'); });
        }, wait: 4000 },
        { line: 7, say: 'Other record types work the same way: <b>AAAA</b> for IPv6, <b>CNAME</b> for an alias, <b>MX</b> for mail, <b>TXT</b> for checks, <b>NS</b> for delegation.', run: function (a) {
          k.paint(a, BASE + ' root tld auth ans u2 types'); a.text(P('cache'), ADDR); a.text(P('ttl'), '' + LEFT);
          k.tone(a, 'res', 'green'); k.tone(a, 'root tld auth', 'gray');
        }, wait: 3800 },
        { line: 3, say: 'When a name does not resolve, run <code>dig +trace</code> and see <b>which step</b> of the walk fails.', run: function (a) {
          k.paint(a, BASE + ' root wr tld wt auth wa ans u2 wu types moral'); a.text(P('cache'), ADDR); a.text(P('ttl'), '' + LEFT);
          k.tone(a, 'res', 'green'); k.tone(a, 'root tld auth', 'gray');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 4. TCP handshake, ports and sockets ======================= */
  (function () {
    var k = kit('tnetworksde-c4-'), P = k.P, B = k.B;
    var ISN_C = 1000, ISN_S = 5000, DATA = 517;
    var LAST = ISN_C + DATA, ACKD = ISN_C + 1 + DATA;
    if (LAST !== 1517 || ACKD !== 1518) throw new Error('tcp-handshake: data drifted');
    var CX = 130, SX = 540;
    var arrow = function (id, from, y0, y1) {
      var a0 = from === 'c' ? CX : SX, a1 = from === 'c' ? SX : CX;
      return k.W(id, 'M ' + a0 + ' ' + y0 + ' L ' + a1 + ' ' + y1);
    };
    var tag = function (id, y, text, tone) { return B(id, 250, y, text, { cls: 'tnetworksde-tag ' + tone + ' hidden' }); };
    var html = svg(
        k.W('lc', 'M ' + CX + ' 92 L ' + CX + ' 385', { marker: 'none', cls: 'dashed' }) +
        k.W('ls', 'M ' + SX + ' 92 L ' + SX + ' 385', { marker: 'none', cls: 'dashed' }) +
        arrow('syn', 'c', 104, 129) + arrow('sa', 's', 139, 164) + arrow('ack', 'c', 174, 199) +
        arrow('dat', 'c', 214, 239) + arrow('dak', 's', 249, 274) +
        arrow('f1', 'c', 296, 309) + arrow('f2', 's', 316, 329) + arrow('f3', 's', 336, 349) + arrow('f4', 'c', 356, 369)) +
      B('ch', 30, 8, '<div class="hd">Client</div>192.168.1.20', { w: 200, cls: 'card blue hidden' }) +
      B('sh', 440, 8, '<div class="hd">Server</div>203.0.113.80:443', { w: 200, cls: 'card purple hidden' }) +
      B('cs', 236, 26, '<b id="tnetworksde-c4-csv">CLOSED</b>', { cls: 'tnetworksde-tag gray hidden' }) +
      B('ss', 646, 26, '<b id="tnetworksde-c4-ssv">LISTEN</b>', { cls: 'tnetworksde-tag gray hidden' }) +
      tag('tsyn', 92, 'SYN seq=' + ISN_C, 'blue') +
      tag('tsa', 127, 'SYN-ACK seq=' + ISN_S + ' ack=' + (ISN_C + 1), 'purple') +
      tag('tack', 162, 'ACK ack=' + (ISN_S + 1), 'blue') +
      tag('tdat', 202, 'data 517 B · seq ' + (ISN_C + 1) + '..' + LAST, 'green') +
      tag('tdak', 237, 'ACK ack=' + ACKD, 'purple') +
      tag('tfin', 284, 'FIN / ACK, both ways', 'amber') +
      B('tup', 600, 100, '<div class="hd">Socket = 4-tuple</div>' +
        '<div class="tnetworksde-mono">src 192.168.1.20<br>sport 51514<br>dst 203.0.113.80<br>dport 443</div>', { w: 190, cls: 'card green hidden' }) +
      B('c2', 600, 284, '<div class="hd">2nd connection</div>src port <b>51515</b>, same server port 443: a new socket', { w: 190, cls: 'card amber hidden' }) +
      moral(k, 'SYN, SYN-ACK, ACK: one round trip · sequence numbers make it reliable · the 4-tuple names the connection');
    k.reg(html);
    var st = function (a, c, s, ct, stn) {
      a.text(P('csv'), c); a.text(P('ssv'), s); k.tone(a, 'cs', ct); k.tone(a, 'ss', stn);
    };
    var B0 = 'ch sh cs ss lc ls';
    var HS = ' syn tsyn sa tsa ack tack';
    var DT = ' dat tdat dak tdak';
    S.push({
      level: 'core', id: 'tcp-handshake', title: 'The TCP Handshake, Ports and Sockets', pillar: 'TCP', file: 'tcp.sh',
      tag: 'Before any data, TCP spends <b>one round trip</b> agreeing on sequence numbers. Ports and addresses together name each connection.',
      code: [
        'ss -ltn          # LISTEN 0.0.0.0:443',
        'curl -so /dev/null https://203.0.113.80/',
        '# 1 SYN      seq=' + ISN_C,
        '# 2 SYN-ACK  seq=' + ISN_S + ' ack=' + (ISN_C + 1),
        '# 3 ACK      ack=' + (ISN_S + 1) + '  (1 RTT)',
        '# data seq ' + (ISN_C + 1) + '..' + LAST + ' -> ack=' + ACKD,
        'ss -tn state established',
        '#  192.168.1.20:51514  203.0.113.80:443',
        '#  192.168.1.20:51515  203.0.113.80:443',
        '# FIN/ACK x2 -> client in TIME_WAIT'
      ].join('\n'),
      html: html,
      steps: [
        { line: 0, say: 'The server has a socket in <b>LISTEN</b> state on port 443. The client picks a free <b>ephemeral port</b> for itself: 51514.', run: function (a) {
          k.paint(a, B0); st(a, 'CLOSED', 'LISTEN', 'gray', 'purple');
        }, wait: 3600 },
        { line: [1, 2], say: 'Step 1: the client sends <b>SYN</b> with its starting sequence number, 1000. (Real stacks pick a random number.)', run: function (a) {
          k.paint(a, B0 + ' syn tsyn'); st(a, 'SYN_SENT', 'LISTEN', 'amber', 'purple');
          a.send(P('ch'), P('sh'), 'SYN');
        }, wait: 3600 },
        { line: 3, say: 'Step 2: the server answers <b>SYN-ACK</b>: its own number, 5000, and ack=1001, which means “I got 1000, send 1001 next”.', run: function (a) {
          k.paint(a, B0 + ' syn tsyn sa tsa'); st(a, 'SYN_SENT', 'SYN_RCVD', 'amber', 'amber');
          a.send(P('sh'), P('ch'), 'SYN-ACK');
        }, wait: 4000 },
        { line: 4, say: 'Step 3: <b>ACK</b>. Both sides are ESTABLISHED. The handshake cost <b>one round trip</b> before any data moved.', run: function (a) {
          k.paint(a, B0 + HS); st(a, 'ESTABLISHED', 'ESTABLISHED', 'green', 'green');
          a.send(P('ch'), P('sh'), 'ACK');
        }, wait: 3600 },
        { line: 5, say: 'The client sends 517 bytes, numbered 1001 to 1517. The server acks <b>1518</b>, the next byte it expects. Bytes that are never acked get sent again.', run: function (a) {
          k.paint(a, B0 + HS + DT); st(a, 'ESTABLISHED', 'ESTABLISHED', 'green', 'green');
          a.send(P('ch'), P('sh'), '517 B');
          a.later(750, function () { a.send(P('sh'), P('ch'), 'ack=' + ACKD, 'ok'); });
        }, wait: 4200 },
        { line: [6, 7], say: 'The operating system tells connections apart by the <b>4-tuple</b>: source IP, source port, destination IP, destination port (plus the protocol).', run: function (a) {
          k.paint(a, B0 + HS + DT + ' tup'); st(a, 'ESTABLISHED', 'ESTABLISHED', 'green', 'green'); a.flash(P('tup'));
        }, wait: 3800 },
        { line: 8, say: 'A second connection from the same laptop gets port <b>51515</b>. Same server port 443, but a different tuple, so a different socket.', run: function (a) {
          k.paint(a, B0 + HS + DT + ' tup c2'); st(a, 'ESTABLISHED', 'ESTABLISHED', 'green', 'green');
        }, wait: 3800 },
        { line: 9, say: 'Closing takes a <b>FIN</b> and an ACK in each direction. The side that closes first waits in <b>TIME_WAIT</b>, so late packets cannot confuse a new connection.', run: function (a) {
          k.paint(a, B0 + HS + DT + ' tup c2 f1 f2 f3 f4 tfin'); st(a, 'TIME_WAIT', 'CLOSED', 'amber', 'gray');
        }, wait: 4200 },
        { line: [2, 3, 4], say: 'So every new connection costs a round trip first. That is why <b>reusing connections</b> matters so much for speed.', run: function (a) {
          k.paint(a, B0 + HS + DT + ' tup c2 f1 f2 f3 f4 tfin moral'); st(a, 'TIME_WAIT', 'CLOSED', 'amber', 'gray');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'layers-encapsulation': {
      facts: [
        ['TCP/IP layers', 'Application (HTTP, DNS) · Transport (TCP, UDP, QUIC) · Internet (IP) · Link (Ethernet, Wi-Fi). OSI numbers them 7, 4, 3 and 2'],
        ['Header sizes', 'IPv4 and TCP headers are 20 bytes each without options; IPv6 is 40 bytes; Ethernet adds 14 bytes plus a 4-byte FCS'],
        ['MTU and MSS', 'MTU is the largest IP packet on a link (1500 on Ethernet). MSS = MTU − IP header − TCP header, so 1460 for IPv4'],
        ['Hop by hop', 'MAC addresses change at every router; IP addresses stay the same end to end unless NAT rewrites them']
      ],
      pitfalls: ['Thinking a router reads your HTTP. It only needs the IP header (load balancers and proxies are different).', 'Forgetting header overhead: thousands of tiny messages cost far more bytes than their payload.', 'Assuming every link has MTU 1500: tunnels, VPNs and some cloud links use other values.'],
      uses: ['Reading a packet capture in Wireshark: every packet shows these nested layers.', 'Sizing message batches so they fill whole segments instead of many small ones.'],
      interview: [
        { q: 'What happens to the Ethernet and IP headers when a packet crosses a router?', a: 'The router removes the Ethernet frame, reads the IP destination, decrements the TTL, and builds a new frame with new MAC addresses for the next hop. The IP addresses stay the same (unless NAT is involved).' },
        { q: 'Why is the TCP MSS usually 1460?', a: 'Ethernet MTU is 1500 bytes; minus 20 bytes of IPv4 header and 20 bytes of TCP header leaves 1460 bytes of payload.' }
      ]
    },
    'ip-subnets': {
      facts: [
        ['CIDR', 'a.b.c.d/n: the first n bits are the network. /24 = 256 addresses, /26 = 64, /16 = 65,536'],
        ['Usable hosts', '2^(32 − n) − 2 on classic networks; AWS reserves 5 addresses in every subnet'],
        ['Private ranges', '10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 (RFC 1918): not routed on the public internet'],
        ['Longest prefix match', 'The most specific matching route wins; 0.0.0.0/0 is the default route'],
        ['IPv6', '128-bit addresses; a /64 per subnet is the norm, and no broadcast (multicast instead)']
      ],
      pitfalls: ['Overlapping private ranges between VPCs or offices: you cannot route or peer them later without NAT.', 'Making subnets too small: a /28 gives only 11 usable addresses on AWS.', 'Treating the network or broadcast address as a usable host.'],
      uses: ['Planning VPC and subnet ranges before a cloud project starts.', 'Writing firewall and security group rules with CIDR blocks.', 'Debugging “host unreachable” by checking the route table with <code>ip route get</code>.'],
      interview: [
        { q: 'How many usable hosts does a /27 have?', a: '2^5 = 32 addresses minus network and broadcast = 30 (27 on AWS, which reserves 5).' },
        { q: 'A host sends to an address outside its subnet. What does it do?', a: 'It looks up the route table, finds the most specific match (often the default route), and sends the packet to that gateway’s MAC address. The IP destination stays the final host.' }
      ]
    },
    'dns-resolution': {
      facts: [
        ['Stub vs recursive', 'The stub on your machine asks one resolver; the recursive resolver does the walk and caches'],
        ['Root servers', '13 named root server identities (a to m), each run as many anycast instances worldwide'],
        ['Transport', 'UDP port 53 by default; TCP for large answers and zone transfers; DoH and DoT encrypt queries'],
        ['TTL', 'Seconds an answer may be cached. Negative answers (NXDOMAIN) are cached too, using the SOA settings'],
        ['Record types', 'A, AAAA, CNAME, MX, TXT, NS, SOA, and HTTPS/SVCB (which can advertise HTTP/3)']
      ],
      pitfalls: ['Expecting a DNS change to be instant: caches keep the old answer until the TTL runs out.', 'Putting a CNAME at the zone apex (example.com itself): the standard does not allow it; providers offer ALIAS-style records instead.', 'Testing only from your own machine, whose cache may hide the problem.'],
      uses: ['Moving a site to a new server or load balancer.', 'Checking mail delivery problems with MX and TXT (SPF, DKIM, DMARC) records.', 'Using <code>dig +trace</code> to find a broken delegation.'],
      interview: [
        { q: 'What is the difference between a recursive resolver and an authoritative server?', a: 'An authoritative server holds the records of a zone and answers only for it. A recursive resolver answers clients by asking root, TLD and authoritative servers, and caches the results.' },
        { q: 'Why might users still reach the old server an hour after a DNS change?', a: 'Resolvers cached the old answer for its TTL (and some clients cache longer). The change reaches them only when their cached copy expires.' }
      ]
    },
    'tcp-handshake': {
      facts: [
        ['Three-way handshake', 'SYN, SYN-ACK, ACK: one round trip before data (TCP Fast Open can send data in the SYN)'],
        ['Sequence numbers', 'Count bytes, start at a random value; ack = the next byte expected'],
        ['Ephemeral ports', 'Linux picks client ports from 32768–60999 by default (net.ipv4.ip_local_port_range)'],
        ['TIME_WAIT', 'The side that closes first waits 2 × MSL (60 s on Linux) before the tuple can be reused'],
        ['RST', 'A reset ends a connection at once; a closed port answers SYN with RST (“connection refused”)']
      ],
      pitfalls: ['Opening a new connection per request: each costs a round trip, plus TLS on top.', 'Running out of ephemeral ports when one client opens thousands of short connections to one server.', 'Reading many sockets in TIME_WAIT as a leak: it is normal after closes.'],
      uses: ['Reading <code>ss -tn</code> to see who is connected to a server.', 'Explaining slow first requests in latency reports.', 'Tuning connection pools in HTTP clients and databases.'],
      interview: [
        { q: 'Why does TCP need a three-way handshake and not two?', a: 'Both sides must choose and confirm their own starting sequence numbers. The third packet confirms the server’s number, so both directions are synchronized and old duplicate SYNs cannot open a connection.' },
        { q: 'What is TIME_WAIT for?', a: 'It keeps the 4-tuple reserved for a while after closing, so delayed packets from the old connection are not taken as part of a new one, and so the last ACK can be resent if it was lost.' }
      ]
    }
  });
})();
