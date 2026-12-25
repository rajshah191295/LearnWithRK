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
    var LAYERS = [['アプリケーション', 'HTTP'], ['トランスポート', 'TCP'], ['ネットワーク', 'IP'], ['リンク', 'Ethernet']];
    var LT = ['purple', 'green', 'blue', 'amber'];
    var ALL_ST = 'st0 st1 st2 st3';
    var hiLayer = function (a, n) {
      for (var j = 0; j < 4; j++) k.tone(a, 'st' + j, j <= n ? LT[j] : 'gray');
      a.rm(P(ALL_ST), 'glow'); a.add(P('st' + n), 'glow');
    };
    var html = svg() +
      B('eth', 30, 40, '<div class="tnetworksde-lbl">Ethernet フレーム · <span id="tnetworksde-c1-ethv">PC の MAC → ルーターの MAC</span> · ' + ETHH + ' B + ' + FCS + ' B FCS</div>', { w: 500, h: 210, cls: 'tnetworksde-box amber hidden' }) +
      B('ip', 50, 78, '<div class="tnetworksde-lbl">IP パケット · 192.168.1.20 → 203.0.113.80 · ' + IPH + ' B</div>', { w: 460, h: 160, cls: 'tnetworksde-box blue hidden' }) +
      B('tcp', 70, 116, '<div class="tnetworksde-lbl">TCP セグメント · ポート 51514 → 80 · ' + TCPH + ' B</div>', { w: 420, h: 110, cls: 'tnetworksde-box green hidden' }) +
      B('pay', 90, 156, '<div class="hd">HTTP データ</div>GET /cart · ' + PAY + ' B', { w: 380, cls: 'card purple hidden' }) +
      LAYERS.map(function (l, j) {
        return B('st' + j, 560, 40 + j * 52, '<b>' + l[0] + '</b> · ' + l[1], { w: 220, cls: 'card gray hidden' });
      }).join('') +
      B('size', 30, 264, '回線上のフレーム: ' + PAY + ' + ' + TCPH + ' + ' + IPH + ' + ' + (ETHH + FCS) + ' = <b>' + FRAME + ' バイト</b>', { cls: 'chip big amber hidden' }) +
      B('rtr', 560, 256, '<div class="hd">ルーター</div>フレームを外し、IP アドレスを読み、新しいフレームを作る', { w: 220, cls: 'card blue hidden' }) +
      B('mtu', 30, 262, '<div class="tnetworksde-bar gray" style="height:34px">MTU ' + MTU + ' バイト (このリンクで運べる最大の IP パケット)</div>', { w: 500, cls: 'hidden' }) +
      B('mtus', 30, 262, '<div class="tnetworksde-row" style="height:34px">' +
        '<span class="tnetworksde-bar blue" style="width:70px">IP ' + IPH + '</span>' +
        '<span class="tnetworksde-bar green" style="width:80px">TCP ' + TCPH + '</span>' +
        '<span class="tnetworksde-bar purple" style="width:350px">MSS ' + MSS + ' B のデータ</span></div>', { w: 500, cls: 'hidden' }) +
      SEGS.map(function (n, j) {
        return B('seg' + j, 30 + j * 170, 316, '<div class="hd">セグメント ' + (j + 1) + '</div>' + n + ' B', { w: 160, cls: 'card green hidden' });
      }).join('') +
      moral(k, '各層がヘッダーを足す · ルーターは IP を読む · TCP を読むのは両端だけ');
    k.reg(html);
    S.push({
      level: 'core', id: 'layers-encapsulation', title: 'レイヤーとカプセル化', pillar: 'モデル', file: 'layers.sh',
      tag: 'メッセージはすべて<b>包まれて</b>運ばれます。HTTP は TCP の中、TCP は IP の中、IP は Ethernet フレームの中。各層がヘッダーを一つ足し、一つの仕事をします。',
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
        { line: 1, say: 'アプリは HTTP の <b>120 バイト</b>を OS に渡します。このデータだけでは、どこにも届きません。', run: function (a) {
          k.paint(a, 'pay ' + ALL_ST); hiLayer(a, 0); a.flash(P('pay'));
        }, wait: 3200 },
        { line: 2, say: 'TCP が <b>20 バイトのヘッダー</b>で包みます: 送信元と宛先の<b>ポート</b>、シーケンス番号、フラグ。これで<b>セグメント</b>になります。', run: function (a) {
          k.paint(a, 'pay tcp ' + ALL_ST); hiLayer(a, 1); a.flash(P('tcp'));
        }, wait: 3400 },
        { line: 3, say: 'IP がさらに 20 バイト足します: 送信元と宛先の<b>アドレス</b>。これでルーターが転送できる<b>パケット</b>になります。', run: function (a) {
          k.paint(a, 'pay tcp ip ' + ALL_ST); hiLayer(a, 2); a.flash(P('ip'));
        }, wait: 3400 },
        { line: 4, say: 'Ethernet は 14 バイトのヘッダーと 4 バイトのチェックサム (FCS) を足します。これは<b>1 ホップ</b>だけのもので、PC の MAC アドレスからルーターの MAC アドレスまでです。', run: function (a) {
          k.paint(a, 'pay tcp ip eth ' + ALL_ST); hiLayer(a, 3); a.text(P('ethv'), 'PC の MAC → ルーターの MAC'); a.flash(P('eth'));
        }, wait: 3600 },
        { line: 5, say: '回線上のフレームは 120 + 20 + 20 + 18 = <b>178 バイト</b>です。小さなメッセージでは、ヘッダーの割合が大きくなります。', run: function (a) {
          k.paint(a, 'pay tcp ip eth size ' + ALL_ST); hiLayer(a, 3); a.flash(P('size'));
        }, wait: 3400 },
        { line: 6, say: 'ルーターは Ethernet フレームを捨て、<b>IP の宛先</b>を読み、次のホップ用に<b>新しいフレーム</b>を作ります。IP と TCP は端から端まで変わりません。', run: function (a) {
          k.paint(a, 'pay tcp ip eth rtr ' + ALL_ST); hiLayer(a, 2);
          a.send(P('eth'), P('rtr'), 'フレーム');
          a.later(800, function () { a.set(P('ethv'), 'ルーターの MAC → 次ホップの MAC'); });
        }, wait: 4000 },
        { line: 7, say: 'どのリンクにも <b>MTU</b> があります。運べる最大の IP パケットです。Ethernet では普通 <b>1500 バイト</b>です。', run: function (a) {
          k.paint(a, 'pay tcp ip eth rtr mtu ' + ALL_ST); hiLayer(a, 3);
        }, wait: 3200 },
        { line: 8, say: 'IP と TCP のヘッダーを引くと、1 セグメントに入るデータは <b>1460 バイト</b>。これが <b>MSS</b> (最大セグメントサイズ) です。', run: function (a) {
          k.paint(a, 'pay tcp ip eth rtr mtus ' + ALL_ST); hiLayer(a, 1);
        }, wait: 3600 },
        { line: 9, say: 'だから 4000 バイトの返事は <b>3 セグメント</b>で出ていきます: 1460 + 1460 + 1080。TCP はバイトに番号を付けるので、受信側は順番どおりに戻せます。', run: function (a) {
          k.paint(a, 'pay tcp ip eth rtr mtus seg0 seg1 seg2 ' + ALL_ST); hiLayer(a, 1);
          [0, 1, 2].forEach(function (j) { a.spawn(P('seg' + j), P('mtus')); });
        }, wait: 3800 },
        { line: 0, say: 'この絵を覚えておきましょう: <b>ヘッダーの中にヘッダー</b>。何かが壊れたら、どの層の問題かを考えます。', run: function (a) {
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
    var DL = ['同じサブネット', '別のサブネット', 'インターネット'];
    var html = svg(k.W('w0', 'M 200 252 Q 390 190 580 228') + k.W('w1', 'M 200 262 L 300 262') + k.W('w2', 'M 470 262 L 580 285') + k.W('w3', 'M 470 262 L 580 340')) +
      B('addr', 30, 22, '10.20.1.37/<b id="tnetworksde-c2-pfx">24</b>', { cls: 'chip big blue hidden' }) +
      B('bits', 30, 76, bitsHtml, { w: 520, cls: 'hidden' }) +
      B('lnet', 30, 150, 'ネットワーク部: <b id="tnetworksde-c2-nb">24</b>', { cls: 'chip blue hidden' }) +
      B('lhost', 220, 150, 'ホスト部: <b id="tnetworksde-c2-hb">8</b>', { cls: 'chip green hidden' }) +
      B('info', 570, 20, '<div class="hd">サブネット</div>' +
        '<div class="field"><i>mask</i><b id="tnetworksde-c2-vm">' + I24.mask + '</b></div>' +
        '<div class="field"><i>network</i><b id="tnetworksde-c2-vn">' + I24.net + '</b></div>' +
        '<div class="field"><i>broadcast</i><b id="tnetworksde-c2-vb">' + I24.bc + '</b></div>' +
        '<div class="field"><i>usable hosts</i><b id="tnetworksde-c2-vh">' + I24.hosts + '</b></div>', { w: 210, cls: 'card blue hidden' }) +
      B('rt', 545, 20, '<div class="hd">ルートテーブル</div>' +
        '<div class="field"><i>10.20.1.0/24</i><b>直接</b></div>' +
        '<div class="field"><i>0.0.0.0/0</i><b>10.20.1.1 経由</b></div>', { w: 240, cls: 'card purple hidden' }) +
      B('me', 30, 240, '<div class="hd">このホスト</div>10.20.1.37', { w: 170, cls: 'card blue hidden' }) +
      B('gw', 300, 240, '<div class="hd">ゲートウェイ</div>10.20.1.1', { w: 170, cls: 'card purple hidden' }) +
      DEST.map(function (d, j) {
        return B('d' + j, 580, 205 + j * 56, '<b>' + d + '</b> <span class="tnetworksde-small">' + DL[j] + '</span>', { w: 205, cls: 'card gray hidden' });
      }).join('') +
      moral(k, 'マスクがネットワークとホストを分ける · 同じサブネットは直接 · それ以外はゲートウェイへ');
    k.reg(html);
    var BOT = 'me gw rt d0 d1 d2 addr bits lnet lhost';
    S.push({
      level: 'core', id: 'ip-subnets', title: 'IP アドレスとサブネット', pillar: 'アドレス', file: 'subnet.sh',
      tag: 'IPv4 アドレスは 32 ビットです。<b>プレフィックス</b>がそれをネットワーク部とホスト部に分け、その分け方で各パケットの行き先が決まります。',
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
        { line: [0, 1], say: 'どのインターフェースにも IPv4 アドレスがあります。<b>32 ビット</b>を 0 から 255 の四つの数で書きます。ここでは 10.20.1.37、プレフィックスは <b>/24</b> です。', run: function (a) {
          k.paint(a, 'addr bits'); grayBits(a); setPrefix(a, 24); grayBits(a);
        }, wait: 3600 },
        { line: 2, say: 'プレフィックスは、先頭の何ビットが<b>ネットワーク</b>を表すかを示します。/24 なら先頭 24 ビットがネットワーク、残りの 8 ビットで<b>ホスト</b>を選びます。', run: function (a) {
          k.paint(a, 'addr bits lnet lhost'); setPrefix(a, 24);
        }, wait: 3800 },
        { line: 3, say: 'ホスト部をすべて 0 にするとネットワークアドレス <b>10.20.1.0</b>、すべて 1 にするとブロードキャストアドレス <b>10.20.1.255</b> になります。', run: function (a) {
          k.paint(a, 'addr bits lnet lhost info'); setPrefix(a, 24); a.flash(P('vn vb'));
        }, wait: 3800 },
        { line: 4, say: 'ホスト部 8 ビットで 2^8 = 256 アドレス。ネットワークアドレスとブロードキャストアドレスを引いて <b>254 個使えます</b>。(クラウドはさらに予約します。AWS はサブネットごとに 5 個。)', run: function (a) {
          k.paint(a, 'addr bits lnet lhost info'); setPrefix(a, 24); a.flash(P('vh'));
        }, wait: 4000 },
        { line: 5, say: '線を <b>/26</b> に動かすと、ホスト部は 6 ビットだけ: 64 アドレスずつのブロックで、<b>使えるのは 62 個</b>。.37 は最初のブロック、10.20.1.0 から 10.20.1.63 に入ります。', run: function (a) {
          k.paint(a, 'addr bits lnet lhost info'); setPrefix(a, 26); a.flash(P('vm vb vh'));
        }, wait: 4200 },
        { line: [6, 7, 8], say: '/24 に戻ります。パケットを送るとき、ホストは<b>ルートテーブル</b>を見ます。ローカルのサブネット用の規則が一つと、ゲートウェイ経由の<b>デフォルト</b>ルートです。', run: function (a) {
          k.paint(a, BOT); setPrefix(a, 24); k.tone(a, 'd0 d1 d2', 'gray');
        }, wait: 3800 },
        { line: 7, say: '10.20.1.90 は 10.20.1.0/24 に一致します: 同じサブネットです。ホストは MAC アドレスを調べ (ARP)、<b>直接</b>送ります。', run: function (a) {
          k.paint(a, BOT + ' w0'); setPrefix(a, 24); k.tone(a, 'd0', 'green'); k.tone(a, 'd1 d2', 'gray');
          a.send(P('me'), P('d0'), '.90 へ', 'ok');
        }, wait: 3600 },
        { line: 9, say: '10.20.2.15 は別のサブネットです。一致するのはデフォルトルートだけなので、パケットは<b>ゲートウェイ</b> 10.20.1.1 に行き、そこで転送されます。', run: function (a) {
          k.paint(a, BOT + ' w0 w1 w2'); setPrefix(a, 24); k.tone(a, 'd0 d1', 'green'); k.tone(a, 'd2', 'gray');
          a.send(P('me'), P('gw'), '10.20.2.15 へ');
          a.later(750, function () { a.send(P('gw'), P('d1'), '10.20.2.15 へ', 'ok'); });
        }, wait: 3800 },
        { line: 8, say: 'インターネット上の 198.51.100.7 も同じ道を通ります。一致するルートのうち<b>最も具体的な</b>ものが勝ち、デフォルトルート (0.0.0.0/0) はすべてに一致します。', run: function (a) {
          k.paint(a, BOT + ' w0 w1 w2 w3'); setPrefix(a, 24); k.tone(a, 'd0 d1 d2', 'green');
          a.send(P('me'), P('gw'), '198.51.100.7 へ');
          a.later(750, function () { a.send(P('gw'), P('d2'), '198.51.100.7 へ', 'ok'); });
        }, wait: 3800 },
        { line: 6, say: 'ホストがアドレスでしていることはこれだけです: <b>マスクして、比べて、ルートを選ぶ</b>。', run: function (a) {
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
      B('lap', 30, 150, '<div class="hd">あなたの PC</div><span class="tnetworksde-small">スタブリゾルバー</span>', { w: 150, cls: 'card blue hidden' }) +
      B('res', 250, 140, '<div class="hd">フルリゾルバー</div><div class="field"><i>キャッシュ</i><b id="tnetworksde-c3-cache">空</b></div>', { w: 230, cls: 'card purple hidden' }) +
      B('root', 590, 30, '<div class="hd">ルートサーバー  .</div><div id="tnetworksde-c3-r0" class="tnetworksde-small hidden">→ com. のサーバーへ</div>', { w: 190, cls: 'card gray hidden' }) +
      B('tld', 590, 150, '<div class="hd">TLD サーバー  com.</div><div id="tnetworksde-c3-r1" class="tnetworksde-small hidden">→ example.com. へ</div>', { w: 190, cls: 'card gray hidden' }) +
      B('auth', 590, 270, '<div class="hd">権威サーバー</div>example.com.<div id="tnetworksde-c3-r2" class="tnetworksde-small hidden">→ A ' + ADDR + '</div>', { w: 190, cls: 'card gray hidden' }) +
      B('ans', 250, 246, 'A ' + ADDR + ' · TTL <b id="tnetworksde-c3-ttl">' + TTL + '</b>', { cls: 'chip green hidden' }) +
      B('u2', 30, 290, '<div class="hd">別のユーザー</div><span class="tnetworksde-small">20 分後</span>', { w: 150, cls: 'card blue hidden' }) +
      B('types', 250, 300, '<div class="hd">ほかのレコード型</div><span class="tnetworksde-small">AAAA: IPv6 · CNAME: 別名 · MX: メール · TXT: テキスト検証 · NS: 委任</span>', { w: 320, cls: 'card gray hidden' }) +
      moral(k, 'リゾルバーはルート → TLD → 権威サーバーとたどる · 答えの寿命は TTL が決める');
    k.reg(html);
    var BASE = 'lap res wl';
    S.push({
      level: 'core', id: 'dns-resolution', title: 'DNS の名前解決のしくみ', pillar: 'DNS', file: 'dns.sh',
      tag: 'PC が尋ねるのは一つだけ。<b>フルリゾルバー</b>がルート、TLD、権威サーバーとたどり、答えを TTL の間<b>キャッシュ</b>します。',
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
        { line: [0, 1], say: '<code>dig</code> が尋ねるのは一つ、www.example.com のアドレスです。PC が知っているのは自分の<b>フルリゾルバー</b>だけで、ネットワークのものか公開のものです。', run: function (a) {
          k.paint(a, BASE); a.text(P('cache'), '空'); k.tone(a, 'res', 'purple'); k.tone(a, 'root tld auth', 'gray');
          a.send(P('lap'), P('res'), 'www.example.com?');
        }, wait: 3800 },
        { line: 2, say: 'リゾルバーはキャッシュを確認します: <b>ミス</b>。最近この名前を尋ねた人はいないので、自分で答えを探します。', run: function (a) {
          k.paint(a, BASE); a.set(P('cache'), 'ミス'); k.tone(a, 'res', 'red'); k.tone(a, 'root tld auth', 'gray');
        }, wait: 3200 },
        { line: [3, 4], say: 'まず<b>ルート</b>から。ルートサーバーはアドレスを知りませんが、<b>com.</b> の担当は知っています。そこを紹介します。', run: function (a) {
          k.paint(a, BASE + ' root wr r0'); a.text(P('cache'), 'ミス'); k.tone(a, 'res', 'purple'); k.tone(a, 'root', 'amber'); k.tone(a, 'tld auth', 'gray');
          a.send(P('res'), P('root'), 'www.example.com?');
          a.later(800, function () { a.send(P('root'), P('res'), 'com. へ'); });
        }, wait: 3800 },
        { line: 5, say: '<b>com.</b> の TLD サーバーも知りません。<b>example.com.</b> のネームサーバーを紹介します。', run: function (a) {
          k.paint(a, BASE + ' root wr r0 tld wt r1'); a.text(P('cache'), 'ミス'); k.tone(a, 'res', 'purple'); k.tone(a, 'root tld', 'amber'); k.tone(a, 'auth', 'gray');
          a.send(P('res'), P('tld'), 'www.example.com?');
          a.later(800, function () { a.send(P('tld'), P('res'), 'example.com. へ'); });
        }, wait: 3800 },
        { line: 6, say: '<b>権威</b>サーバーはこのゾーンの持ち主です。答えます: www.example.com は <b>203.0.113.10</b>、この答えは 3600 秒キャッシュしてよい。', run: function (a) {
          k.paint(a, BASE + ' root wr r0 tld wt r1 auth wa r2'); a.text(P('cache'), 'ミス'); k.tone(a, 'res', 'purple'); k.tone(a, 'root tld', 'amber'); k.tone(a, 'auth', 'green');
          a.send(P('res'), P('auth'), 'www.example.com?');
          a.later(800, function () { a.send(P('auth'), P('res'), ADDR, 'ok'); });
        }, wait: 4000 },
        { line: [7, 8], say: 'リゾルバーは答えを返し、TTL の間<b>キャッシュ</b>します: 3600 秒、1 時間です。', run: function (a) {
          k.paint(a, BASE + ' root wr r0 tld wt r1 auth wa r2 ans'); a.set(P('cache'), ADDR); a.text(P('ttl'), '' + TTL);
          k.tone(a, 'res', 'green'); k.tone(a, 'root tld', 'amber'); k.tone(a, 'auth', 'green');
          a.send(P('res'), P('lap'), ADDR, 'ok');
        }, wait: 3600 },
        { line: 9, say: '20 分後、別のユーザーが尋ねます。<b>キャッシュヒット</b>: たどる必要はなく、ほぼすぐに返事が来ます。TTL は 3600 − 1200 = <b>2400</b>。', run: function (a) {
          k.paint(a, BASE + ' root r0 tld r1 auth r2 ans u2 wu'); a.text(P('cache'), ADDR); a.set(P('ttl'), '' + LEFT);
          k.tone(a, 'res', 'green'); k.tone(a, 'root tld auth', 'gray');
          a.send(P('u2'), P('res'), 'www.example.com?');
          a.later(700, function () { a.send(P('res'), P('u2'), ADDR, 'ok'); });
        }, wait: 4000 },
        { line: 7, say: 'ほかのレコード型も同じしくみです: IPv6 は <b>AAAA</b>、別名は <b>CNAME</b>、メールは <b>MX</b>、検証は <b>TXT</b>、委任は <b>NS</b>。', run: function (a) {
          k.paint(a, BASE + ' root tld auth ans u2 types'); a.text(P('cache'), ADDR); a.text(P('ttl'), '' + LEFT);
          k.tone(a, 'res', 'green'); k.tone(a, 'root tld auth', 'gray');
        }, wait: 3800 },
        { line: 3, say: '名前が解決できないときは <code>dig +trace</code> を実行し、たどる途中の<b>どの段階</b>で失敗するかを見ます。', run: function (a) {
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
      B('ch', 30, 8, '<div class="hd">クライアント</div>192.168.1.20', { w: 200, cls: 'card blue hidden' }) +
      B('sh', 440, 8, '<div class="hd">サーバー</div>203.0.113.80:443', { w: 200, cls: 'card purple hidden' }) +
      B('cs', 236, 26, '<b id="tnetworksde-c4-csv">CLOSED</b>', { cls: 'tnetworksde-tag gray hidden' }) +
      B('ss', 646, 26, '<b id="tnetworksde-c4-ssv">LISTEN</b>', { cls: 'tnetworksde-tag gray hidden' }) +
      tag('tsyn', 92, 'SYN seq=' + ISN_C, 'blue') +
      tag('tsa', 127, 'SYN-ACK seq=' + ISN_S + ' ack=' + (ISN_C + 1), 'purple') +
      tag('tack', 162, 'ACK ack=' + (ISN_S + 1), 'blue') +
      tag('tdat', 202, 'データ 517 B · seq ' + (ISN_C + 1) + '..' + LAST, 'green') +
      tag('tdak', 237, 'ACK ack=' + ACKD, 'purple') +
      tag('tfin', 284, 'FIN / ACK、両方向', 'amber') +
      B('tup', 600, 100, '<div class="hd">ソケット = 4 つ組</div>' +
        '<div class="tnetworksde-mono">送信元 192.168.1.20<br>sport 51514<br>宛先 203.0.113.80<br>dport 443</div>', { w: 190, cls: 'card green hidden' }) +
      B('c2', 600, 284, '<div class="hd">2 本目の接続</div>送信元ポート <b>51515</b>、サーバーは同じ 443: 新しいソケット', { w: 190, cls: 'card amber hidden' }) +
      moral(k, 'SYN、SYN-ACK、ACK で 1 往復 · シーケンス番号が信頼性を作る · 4 つ組が接続の名前');
    k.reg(html);
    var st = function (a, c, s, ct, stn) {
      a.text(P('csv'), c); a.text(P('ssv'), s); k.tone(a, 'cs', ct); k.tone(a, 'ss', stn);
    };
    var B0 = 'ch sh cs ss lc ls';
    var HS = ' syn tsyn sa tsa ack tack';
    var DT = ' dat tdat dak tdak';
    S.push({
      level: 'core', id: 'tcp-handshake', title: 'TCP ハンドシェイク、ポート、ソケット', pillar: 'TCP', file: 'tcp.sh',
      tag: 'データを送る前に、TCP は<b>1 往復</b>かけてシーケンス番号を合わせます。ポートとアドレスを合わせたものが、各接続の名前になります。',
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
        { line: 0, say: 'サーバーはポート 443 に <b>LISTEN</b> 状態のソケットを持っています。クライアントは自分用に空いている<b>エフェメラルポート</b>を選びます: 51514。', run: function (a) {
          k.paint(a, B0); st(a, 'CLOSED', 'LISTEN', 'gray', 'purple');
        }, wait: 3600 },
        { line: [1, 2], say: '手順 1: クライアントは開始シーケンス番号 1000 を付けて <b>SYN</b> を送ります。(実際のスタックはランダムな番号を選びます。)', run: function (a) {
          k.paint(a, B0 + ' syn tsyn'); st(a, 'SYN_SENT', 'LISTEN', 'amber', 'purple');
          a.send(P('ch'), P('sh'), 'SYN');
        }, wait: 3600 },
        { line: 3, say: '手順 2: サーバーは <b>SYN-ACK</b> を返します。自分の番号 5000 と ack=1001。「1000 は受け取った、次は 1001 をください」という意味です。', run: function (a) {
          k.paint(a, B0 + ' syn tsyn sa tsa'); st(a, 'SYN_SENT', 'SYN_RCVD', 'amber', 'amber');
          a.send(P('sh'), P('ch'), 'SYN-ACK');
        }, wait: 4000 },
        { line: 4, say: '手順 3: <b>ACK</b>。両側が ESTABLISHED になります。データが動く前に、ハンドシェイクで<b>1 往復</b>かかりました。', run: function (a) {
          k.paint(a, B0 + HS); st(a, 'ESTABLISHED', 'ESTABLISHED', 'green', 'green');
          a.send(P('ch'), P('sh'), 'ACK');
        }, wait: 3600 },
        { line: 5, say: 'クライアントは 1001 から 1517 番の 517 バイトを送ります。サーバーは次に欲しいバイト <b>1518</b> を ack します。ack されないバイトは再送されます。', run: function (a) {
          k.paint(a, B0 + HS + DT); st(a, 'ESTABLISHED', 'ESTABLISHED', 'green', 'green');
          a.send(P('ch'), P('sh'), '517 B');
          a.later(750, function () { a.send(P('sh'), P('ch'), 'ack=' + ACKD, 'ok'); });
        }, wait: 4200 },
        { line: [6, 7], say: 'OS は接続を <b>4 つ組</b>で見分けます: 送信元 IP、送信元ポート、宛先 IP、宛先ポート (それにプロトコル)。', run: function (a) {
          k.paint(a, B0 + HS + DT + ' tup'); st(a, 'ESTABLISHED', 'ESTABLISHED', 'green', 'green'); a.flash(P('tup'));
        }, wait: 3800 },
        { line: 8, say: '同じ PC からの 2 本目の接続はポート <b>51515</b> を使います。サーバー側は同じ 443 でも、4 つ組が違うので別のソケットです。', run: function (a) {
          k.paint(a, B0 + HS + DT + ' tup c2'); st(a, 'ESTABLISHED', 'ESTABLISHED', 'green', 'green');
        }, wait: 3800 },
        { line: 9, say: '閉じるときは各方向に <b>FIN</b> と ACK を一つずつ送ります。先に閉じた側は <b>TIME_WAIT</b> で待ち、遅れて来たパケットが新しい接続を混乱させないようにします。', run: function (a) {
          k.paint(a, B0 + HS + DT + ' tup c2 f1 f2 f3 f4 tfin'); st(a, 'TIME_WAIT', 'CLOSED', 'amber', 'gray');
        }, wait: 4200 },
        { line: [2, 3, 4], say: 'つまり新しい接続は、まず 1 往復かかります。だから速さには<b>接続の再利用</b>がとても大事です。', run: function (a) {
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
        ['TCP/IP の層', 'アプリケーション (HTTP、DNS) · トランスポート (TCP、UDP、QUIC) · インターネット (IP) · リンク (Ethernet、Wi-Fi)。OSI ではそれぞれ 7、4、3、2 層'],
        ['ヘッダーのサイズ', 'IPv4 と TCP のヘッダーはオプションなしで各 20 バイト、IPv6 は 40 バイト、Ethernet は 14 バイトと 4 バイトの FCS を足す'],
        ['MTU と MSS', 'MTU はリンクで運べる最大の IP パケット (Ethernet では 1500)。MSS = MTU − IP ヘッダー − TCP ヘッダーで、IPv4 では 1460'],
        ['ホップごと', 'MAC アドレスはルーターごとに変わる。IP アドレスは NAT が書き換えない限り端から端まで同じ']
      ],
      pitfalls: ['ルーターが HTTP を読むと思う。ルーターに必要なのは IP ヘッダーだけ (ロードバランサーやプロキシは別)。', 'ヘッダーのオーバーヘッドを忘れる: 小さなメッセージを何千も送ると、中身よりずっと多くのバイトを使う。', 'どのリンクも MTU 1500 だと思い込む: トンネル、VPN、一部のクラウドのリンクは別の値を使う。'],
      uses: ['Wireshark でパケットキャプチャを読む: どのパケットにもこの入れ子の層が見える。', '小さなメッセージをたくさん送らず、セグメントを満たすようにまとめる大きさを決める。'],
      interview: [
        { q: 'パケットがルーターを通るとき、Ethernet と IP のヘッダーはどうなりますか?', a: 'ルーターは Ethernet フレームを外し、IP の宛先を読み、TTL を 1 減らし、次のホップ用に新しい MAC アドレスで新しいフレームを作ります。IP アドレスは同じままです (NAT がなければ)。' },
        { q: 'TCP の MSS がふつう 1460 なのはなぜですか?', a: 'Ethernet の MTU は 1500 バイト。IPv4 ヘッダー 20 バイトと TCP ヘッダー 20 バイトを引くと、データは 1460 バイトになります。' }
      ]
    },
    'ip-subnets': {
      facts: [
        ['CIDR', 'a.b.c.d/n: 先頭 n ビットがネットワーク。/24 = 256 アドレス、/26 = 64、/16 = 65,536'],
        ['使えるホスト数', '古典的なネットワークでは 2^(32 − n) − 2。AWS はどのサブネットでも 5 アドレスを予約する'],
        ['プライベートアドレス', '10.0.0.0/8、172.16.0.0/12、192.168.0.0/16 (RFC 1918): 公開インターネットではルーティングされない'],
        ['最長一致', '一致するルートのうち最も具体的なものが勝つ。0.0.0.0/0 はデフォルトルート'],
        ['IPv6', '128 ビットのアドレス。サブネットは /64 が標準で、ブロードキャストはない (代わりにマルチキャスト)']
      ],
      pitfalls: ['VPC やオフィスの間でプライベートアドレスが重なる: あとから NAT なしでルーティングもピアリングもできない。', 'サブネットを小さくしすぎる: AWS では /28 で使えるのは 11 個だけ。', 'ネットワークアドレスやブロードキャストアドレスをホストとして使う。'],
      uses: ['クラウドのプロジェクトを始める前に VPC とサブネットの範囲を設計する。', 'ファイアウォールやセキュリティグループの規則を CIDR ブロックで書く。', '<code>ip route get</code> でルートテーブルを見て「host unreachable」を調べる。'],
      interview: [
        { q: '/27 で使えるホストはいくつですか?', a: '2^5 = 32 アドレスからネットワークとブロードキャストを引いて 30 (5 個予約する AWS では 27)。' },
        { q: 'ホストがサブネットの外のアドレスへ送ります。何をしますか?', a: 'ルートテーブルを見て最も具体的に一致するもの (多くはデフォルトルート) を選び、そのゲートウェイの MAC アドレスへパケットを送ります。IP の宛先は最終的なホストのままです。' }
      ]
    },
    'dns-resolution': {
      facts: [
        ['スタブとフルリゾルバー', 'PC のスタブは一つのリゾルバーに尋ね、フルリゾルバーがたどってキャッシュする'],
        ['ルートサーバー', '名前の付いたルートサーバーは 13 (a から m)。それぞれ世界中で多数のエニーキャストのインスタンスが動く'],
        ['トランスポート', '既定は UDP ポート 53。大きな答えやゾーン転送は TCP。DoH と DoT は問い合わせを暗号化する'],
        ['TTL', '答えをキャッシュしてよい秒数。否定の答え (NXDOMAIN) も SOA の設定に従ってキャッシュされる'],
        ['レコード型', 'A、AAAA、CNAME、MX、TXT、NS、SOA、そして HTTPS/SVCB (HTTP/3 を知らせられる)']
      ],
      pitfalls: ['DNS の変更がすぐ反映されると思う: キャッシュは TTL が切れるまで古い答えを持ち続ける。', 'ゾーンの頂点 (example.com そのもの) に CNAME を置く: 規格で許されない。各社は代わりに ALIAS 型のレコードを用意している。', '自分の PC だけで試す: そのキャッシュが問題を隠すことがある。'],
      uses: ['サイトを新しいサーバーやロードバランサーへ移す。', 'MX と TXT (SPF、DKIM、DMARC) のレコードでメール配送の問題を調べる。', '<code>dig +trace</code> で壊れた委任を見つける。'],
      interview: [
        { q: 'フルリゾルバーと権威サーバーの違いは何ですか?', a: '権威サーバーはゾーンのレコードを持ち、そのゾーンについてだけ答えます。フルリゾルバーはルート、TLD、権威サーバーに尋ねてクライアントに答え、結果をキャッシュします。' },
        { q: 'DNS を変えて 1 時間たっても、古いサーバーに行くユーザーがいるのはなぜですか?', a: 'リゾルバーが古い答えを TTL の間キャッシュしているからです (もっと長くキャッシュするクライアントもあります)。キャッシュが切れて初めて変更が届きます。' }
      ]
    },
    'tcp-handshake': {
      facts: [
        ['3 ウェイハンドシェイク', 'SYN、SYN-ACK、ACK: データの前に 1 往復 (TCP Fast Open なら SYN にデータを載せられる)'],
        ['シーケンス番号', 'バイトを数え、ランダムな値から始まる。ack = 次に欲しいバイト'],
        ['エフェメラルポート', 'Linux は既定でクライアントのポートを 32768–60999 から選ぶ (net.ipv4.ip_local_port_range)'],
        ['TIME_WAIT', '先に閉じた側は 2 × MSL (Linux では 60 秒) 待ってから、その 4 つ組を再利用できる'],
        ['RST', 'リセットは接続をすぐに終わらせる。閉じたポートは SYN に RST で答える (「connection refused」)']
      ],
      pitfalls: ['リクエストごとに新しい接続を開く: そのたびに 1 往復、さらに TLS の分もかかる。', '一台のクライアントが一台のサーバーに短い接続を何千も開き、エフェメラルポートが尽きる。', 'TIME_WAIT のソケットが多いのをリークと読む: 閉じたあとならふつうのこと。'],
      uses: ['<code>ss -tn</code> でサーバーに誰がつながっているかを見る。', 'レイテンシーのレポートで最初のリクエストが遅い理由を説明する。', 'HTTP クライアントやデータベースの接続プールを調整する。'],
      interview: [
        { q: 'TCP に必要なのはなぜ 2 ウェイではなく 3 ウェイのハンドシェイクなのですか?', a: '両側が自分の開始シーケンス番号を選び、確認してもらう必要があるからです。3 つ目のパケットがサーバーの番号を確認するので両方向がそろい、古い重複した SYN が接続を開くこともありません。' },
        { q: 'TIME_WAIT は何のためにありますか?', a: '閉じたあと 4 つ組をしばらく予約しておき、古い接続の遅れたパケットが新しい接続のものと取り違えられないようにするためです。最後の ACK が失われたときに再送できるようにもします。' }
      ]
    }
  });
})();
