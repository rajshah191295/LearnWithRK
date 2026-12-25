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
      B('loss', BX + LOSS * (BW + BG) - 6, BASE - CW[LOSS] * SCALE - 34, '✕ 損失', { cls: 'badge red hidden' }) +
      B('sl', 70, BASE - 40 * SCALE - 22, 'ssthresh 40', { cls: 'label hidden' }) +
      B('speed', 550, 60, '<div class="hd">速度 = cwnd × MSS / RTT</div>' +
        '<div class="field"><i>cwnd 10</i><b>' + mbps(10).toFixed(1) + ' Mbit/s</b></div>' +
        '<div class="field"><i>cwnd 80</i><b>' + mbps(80).toFixed(1) + ' Mbit/s</b></div>' +
        '<div class="field"><i>cwnd 43</i><b>' + mbps(43).toFixed(1) + ' Mbit/s</b></div>', { w: 230, cls: 'card purple hidden' }) +
      B('bdp', 550, 214, '<div class="hd">パイプ (BDP)</div>' + LINK_MBPS + ' Mbit/s × ' + RTT_MS + ' ms = 1.25 MB = <b>' + BDP_SEG + '</b> セグメント' +
        '<div class="tnetworksde-meter amber" style="--w:' + USE + '%;margin-top:6px"><i></i></div><span class="tnetworksde-small">cwnd 43 で埋まるのは ' + USE + '%</span>', { w: 230, cls: 'card amber hidden' }) +
      B('algo', 550, 60, '<div class="hd">アルゴリズム</div><div class="tnetworksde-small"><b>Reno</b>: 損失で半分、RTT ごとに +1<br><b>CUBIC</b> (Linux の既定): 70% に下げ、3 次曲線で増やす<br><b>BBR</b>: 損失を待たず帯域と RTT を測る</div>', { w: 230, cls: 'card gray hidden' }) +
      moral(k, 'スループット ≤ ウィンドウ ÷ RTT · 遠い相手には大きなウィンドウと少ない損失が必要');
    k.reg(html);
    var upto = function (n) { var r = ['base']; for (var j = 0; j <= n; j++) r.push('b' + j, 'r' + j); return r.join(' '); };
    S.push({
      level: 'adv', id: 'tcp-congestion', title: 'TCP の輻輳制御', pillar: '性能', file: 'cwnd.sh',
      tag: 'TCP は経路の速さを知りません。<b>探り</b>ます。輻輳ウィンドウは損失が起きるまで往復ごとに倍になり、そのあと下がります。速度はウィンドウ ÷ RTT です。',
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
        { line: [0, 1], say: '新しい接続は 10 セグメントの<b>輻輳ウィンドウ</b> (cwnd) で始まります。確認応答のないセグメントを同時に 10 個までしか送れません。', run: function (a) {
          k.paint(a, 'cmd ' + upto(0)); a.text(P('cw'), '10');
        }, wait: 3800 },
        { line: [2, 3], say: '<b>スロースタート</b>: ACK が届くたびにウィンドウが増え、往復ごとに<b>倍</b>になります: 10、20、40。「スロー」なのは小さく始まるからにすぎません。', run: function (a) {
          k.paint(a, 'cmd ' + upto(2)); a.set(P('cw'), '40');
        }, wait: 3800 },
        { line: 3, say: '4 回目: 80 セグメントが送信中です。どこかでルーターのキューがいっぱいになります。', run: function (a) {
          k.paint(a, 'cmd ' + upto(3)); a.set(P('cw'), '80');
        }, wait: 3200 },
        { line: 4, say: 'パケットが<b>捨てられ</b>ます。TCP は重複 ACK を見て、その損失を<b>輻輳</b>のサインと受け取ります。', run: function (a) {
          k.paint(a, 'cmd ' + upto(3) + ' loss'); a.text(P('cw'), '80');
        }, wait: 3400 },
        { line: 4, say: '古典的な Reno はウィンドウを 40 に<b>半減</b>し、それを <b>ssthresh</b> (スロースタートを止める点) として覚えます。', run: function (a) {
          k.paint(a, 'cmd ' + upto(4) + ' loss ssth sl'); a.set(P('cw'), '40');
        }, wait: 3800 },
        { line: 4, say: 'ここからは<b>輻輳回避</b>です。往復ごとに +1 セグメントだけ: 41、42、43。余裕があるか慎重に探ります。', run: function (a) {
          k.paint(a, 'cmd ' + upto(7) + ' loss ssth sl'); a.set(P('cw'), '43');
        }, wait: 3800 },
        { line: [5, 6], say: '速度は<b>ウィンドウ ÷ RTT</b> です。100 ms ごとに 10 セグメントではたった 1.2 Mbit/s、43 セグメントで 5.0 Mbit/s。回線は 100 Mbit/s なのにです。', run: function (a) {
          k.paint(a, 'cmd ' + upto(7) + ' loss ssth sl speed'); a.text(P('cw'), '43');
        }, wait: 4200 },
        { line: [7, 8], say: '回線を埋めるには<b>帯域幅遅延積</b>と同じ大きさのウィンドウが必要です: 1.25 MB、つまり 857 セグメント。今のウィンドウはその <b>5%</b> しか埋めていません。', run: function (a) {
          k.paint(a, 'cmd ' + upto(7) + ' loss ssth sl speed bdp'); a.text(P('cw'), '43');
        }, wait: 4400 },
        { line: 9, say: 'Linux の既定は <b>CUBIC</b> です (下げ幅が小さく、回復が速い)。<b>BBR</b> は損失を待たずに帯域と RTT をモデル化します。', run: function (a) {
          k.paint(a, 'cmd ' + upto(7) + ' loss ssth sl bdp algo'); a.text(P('cw'), '43');
        }, wait: 4200 },
        { line: 5, say: 'だから同じ損失でも、<b>遠い</b>経路ほど高くつきます: RTT が大きく、ウィンドウの回復が遅く、速度が落ちます。', run: function (a) {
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
      B('cl', 30, 90, '<div class="hd">オフィスの PC</div>10.8.0.9', { w: 150, cls: 'card blue hidden' }) +
      B('gw', 260, 90, '<div class="hd">VPN ゲートウェイ</div>トンネル MTU <b>' + TUN + '</b>', { w: 170, cls: 'card amber hidden' }) +
      B('fw', 470, 90, '<div class="hd">ファイアウォール</div><span id="tnetworksde-a2-fwv">ICMP をすべて破棄</span>', { w: 140, cls: 'card red hidden' }) +
      B('sv', 640, 90, '<div class="hd">サーバー</div>10.8.0.5', { w: 140, cls: 'card purple hidden' }) +
      B('tl', 196, 98, 'トンネル', { cls: 'label hidden' }) +
      B('p0', 30, 190, 'SYN 60 B ✓', { cls: 'chip green hidden' }) +
      B('p1', 170, 190, 'GET 320 B ✓', { cls: 'chip green hidden' }) +
      B('p2', 320, 190, '返事 ' + ETH + ' B, DF ✕', { cls: 'chip red hidden' }) +
      B('p3', 520, 190, 'ICMP “大きすぎ、MTU ' + TUN + '” ✕', { cls: 'chip red hidden' }) +
      B('hang', 30, 236, 'ページは表示が始まり、そのあと<b>止まります</b>。サーバーは ' + ETH + 'バイトのパケットを再送し続けます', { cls: 'label hidden' }) +
      B('pg1', 30, 270, 'ping -M do -s ' + BIG + ' → ' + ETH + ' B: <b>応答なし</b>', { cls: 'chip red hidden' }) +
      B('pg2', 30, 310, 'ping -M do -s ' + OK + ' → ' + TUN + ' B: <b>OK</b>', { cls: 'chip green hidden' }) +
      B('fx1', 420, 260, '<div class="hd">対策 1</div>ICMP “fragmentation needed” を通す (IPv6 では Packet Too Big)', { w: 360, cls: 'card green hidden' }) +
      B('fx2', 420, 260, '<div class="hd">対策 2: MSS クランプ</div>ゲートウェイが各 SYN の MSS を <b>' + CLAMP + '</b> に書き換え、セグメントがトンネルに収まる', { w: 360, cls: 'card green hidden' }) +
      moral(k, '小さなパケットは通り、大きいものが消える? MTU を疑う · ICMP をすべて止めない');
    k.reg(html);
    var B0 = 'cl gw fw sv tl t1 t2 t3';
    S.push({
      level: 'adv', id: 'pmtu-blackhole', title: 'パス MTU とブラックホール', pillar: 'デバッグ', file: 'mtu.sh',
      tag: 'トンネルは MTU を小さくします。「パケットが大きすぎる」というメッセージが止められると、<b>小さなリクエストは通り、大きなレスポンスが消えます</b>。これがパス MTU ブラックホールです。',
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
        { line: 4, say: 'オフィスの PC が <b>VPN トンネル</b>経由でサーバーにつながっています。トンネルは自分のヘッダーを足すので、運べるパケットは 1500 ではなく最大 <b>1400 バイト</b>です。', run: function (a) {
          k.paint(a, B0); a.text(P('fwv'), 'ICMP をすべて破棄'); k.tone(a, 'fw', 'red');
        }, wait: 4000 },
        { line: 4, say: 'TCP ハンドシェイクは小さなパケットを使うので<b>成功</b>します。小さな GET リクエストも通ります。', run: function (a) {
          k.paint(a, B0 + ' p0 p1'); a.text(P('fwv'), 'ICMP をすべて破棄'); k.tone(a, 'fw', 'red');
          a.send(P('cl'), P('sv'), 'SYN'); a.later(800, function () { a.send(P('cl'), P('sv'), 'GET'); });
        }, wait: 3800 },
        { line: 5, say: 'サーバーは <b>DF</b> (分割禁止) 付きの <b>1500 バイト</b>のパケットで返します。ゲートウェイではトンネルに大きすぎるので<b>破棄</b>されます。', run: function (a) {
          k.paint(a, B0 + ' p0 p1 p2'); a.text(P('fwv'), 'ICMP をすべて破棄'); k.tone(a, 'fw', 'red');
          a.send(P('sv'), P('gw'), '1500 B', 'bad');
        }, wait: 4200 },
        { line: 6, say: 'ゲートウェイは正しく動きます。ICMP <b>“fragmentation needed, MTU 1400”</b> をサーバーに送り返します。これがパス MTU 探索の仕組みです。', run: function (a) {
          k.paint(a, B0 + ' p0 p1 p2 p3'); a.text(P('fwv'), 'ICMP をすべて破棄'); k.tone(a, 'fw', 'red');
          a.send(P('gw'), P('fw'), 'ICMP 大きすぎ');
        }, wait: 4200 },
        { line: 7, say: 'ところが誰かが「セキュリティのため」にファイアウォールで <b>ICMP をすべて破棄</b>していました。サーバーは気づかず 1500 バイトのパケットを再送し続け、ページは<b>止まります</b>。', run: function (a) {
          k.paint(a, B0 + ' p0 p1 p2 p3 hang'); a.text(P('fwv'), 'ICMP をすべて破棄'); k.tone(a, 'fw', 'red'); a.flash(P('fw'));
        }, wait: 4400 },
        { line: [0, 1], say: '試してみます: <code>ping -M do</code> は分割を禁止します。データ 1472 バイト + 8 (ICMP) + 20 (IP) = 1500: <b>応答なし</b>。', run: function (a) {
          k.paint(a, B0 + ' p0 p1 p2 p3 hang pg1'); a.text(P('fwv'), 'ICMP をすべて破棄'); k.tone(a, 'fw', 'red');
        }, wait: 4200 },
        { line: [2, 3, 4], say: '1372 + 28 = 1400 バイト: <b>OK</b>。パス MTU は 1400 です。二つの数の間を探れば正確な値がわかります。', run: function (a) {
          k.paint(a, B0 + ' p0 p1 p2 p3 hang pg1 pg2'); a.text(P('fwv'), 'ICMP をすべて破棄'); k.tone(a, 'fw', 'red');
        }, wait: 4000 },
        { line: 7, say: '対策 1: ICMP <b>“fragmentation needed”</b> を通します (IPv6 では “Packet Too Big”。IPv6 のルーターは分割しないので必須です)。', run: function (a) {
          k.paint(a, B0 + ' p0 p1 pg1 pg2 fx1'); a.text(P('fwv'), 'ICMP タイプ 3/4 を許可'); k.tone(a, 'fw', 'green');
        }, wait: 4200 },
        { line: [8, 9, 10], say: '対策 2: <b>MSS クランプ</b>。ゲートウェイがすべての SYN の MSS を 1400 − 40 = <b>1360</b> に書き換えるので、サーバーはトンネルに大きすぎるセグメントを送りません。', run: function (a) {
          k.paint(a, B0 + ' p0 p1 pg1 pg2 fx2'); a.text(P('fwv'), 'ICMP タイプ 3/4 を許可'); k.tone(a, 'fw', 'green');
          a.send(P('gw'), P('sv'), 'MSS ' + CLAMP, 'ok');
        }, wait: 4400 },
        { line: 5, say: '症状を覚えましょう: <b>つながる、小さいものは動く、大きな転送が止まる</b>。このパターンは MTU です。', run: function (a) {
          k.paint(a, B0 + ' p0 p1 pg1 pg2 fx2 moral'); a.text(P('fwv'), 'ICMP タイプ 3/4 を許可'); k.tone(a, 'fw', 'green');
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
      B('cl', 30, 145, '<div class="hd">クライアント</div>198.51.100.7', { w: 140, cls: 'card blue hidden' }) +
      B('lb', 290, 135, '<div class="hd">ロードバランサー</div><b id="tnetworksde-a3-mode">L4 · TCP</b><div class="tnetworksde-small" id="tnetworksde-a3-note">IP とポートだけを見る</div>', { w: 180, cls: 'card purple hidden' }) +
      CONN.map(function (c, j) {
        return B('b' + j, 560, 50 + j * 95, '<div class="hd">api-' + (j + 1) + '</div><span class="tnetworksde-small">接続 <b id="tnetworksde-a3-c' + j + '">' + c + '</b> · <span id="tnetworksde-a3-h' + j + '">正常</span></span>', { w: 200, cls: 'card green hidden' });
      }).join('') +
      B('cdn', 290, 290, '<div class="hd">/img/* → オブジェクトストレージ</div>', { w: 262, cls: 'card amber hidden' }) +
      B('xff', 30, 230, 'X-Forwarded-For: 198.51.100.7', { cls: 'chip amber hidden' }) +
      B('hash', 30, 40, 'hash(送信元 IP, 送信元ポート, 宛先 IP, 宛先ポート) → バックエンド', { cls: 'chip gray hidden' }) +
      B('hc', 30, 40, 'GET /healthz を ' + HC_INT + ' s · ' + HC_FAIL + ' 回失敗 → 外す', { cls: 'chip gray hidden' }) +
      B('drain', 30, 300, '<div class="hd">api-1 をドレイン中</div><span class="tnetworksde-small">新しい接続は受けない。開いている接続は終われる (AWS の既定の待ち時間: 300 秒)</span>', { w: 250, cls: 'card gray hidden' }) +
      moral(k, 'L4 は接続を運ぶ · L7 はリクエストを読む · ヘルスチェックとドレインでデプロイを静かに');
    k.reg(html);
    var B0 = 'cl lb b0 b1 b2 wc w0 w1 w2';
    /* health keys -> label and tone (labels are translated, keys never are) */
    var HL = { ok: '正常', fail: '失敗 3/3', out: '切り離し済み', drain: 'ドレイン中' };
    var HT = { ok: 'green', fail: 'amber', out: 'red', drain: 'amber' };
    var state = function (a, conns, health) {
      for (var j = 0; j < 3; j++) {
        a.text(P('c' + j), '' + conns[j]); a.text(P('h' + j), HL[health[j]]);
        k.tone(a, 'b' + j, HT[health[j]]);
      }
    };
    var mode = function (a, l7) {
      a.text(P('mode'), l7 ? 'L7 · HTTP' : 'L4 · TCP');
      a.text(P('note'), l7 ? 'TLS を終端し、各リクエストを読む' : 'IP とポートだけを見る');
    };
    var H = ['ok', 'ok', 'ok'];
    var AFTER = CONN.slice(); AFTER[PICK] += 1;
    S.push({
      level: 'adv', id: 'load-balancers', title: 'ロードバランサー: L4、L7 とヘルスチェック', pillar: 'スケール', file: 'lb.sh',
      tag: 'ロードバランサーはトラフィックを分散し、障害を隠します。<b>L4</b> は接続を丸ごと運び、<b>L7</b> は HTTP リクエストを一つずつ読みます。どこにトラフィックを送るかはヘルスチェックとドレインが決めます。',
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
        { line: [0, 1], say: '<b>L4</b> ロードバランサーが見るのはアドレスとポートだけです。<b>接続</b>ごとに一度バックエンドを選びます。たとえば 4 つ組のハッシュで決めます。', run: function (a) {
          k.paint(a, B0 + ' hash'); mode(a, false); state(a, CONN, H);
          a.send(P('cl'), P('lb'), 'TCP SYN'); a.later(750, function () { a.send(P('lb'), P('b2'), '接続ごと'); });
        }, wait: 4200 },
        { line: 1, say: 'L4 は速く、プロトコルを問いません。TLS もそのまま通せます。ただし URL、Cookie、ヘッダーは見えません。', run: function (a) {
          k.paint(a, B0 + ' hash'); mode(a, false); state(a, CONN, H);
        }, wait: 3800 },
        { line: [2, 3], say: '<b>L7</b> ロードバランサーは TLS を終端し、<b>リクエスト</b>を一つずつ読みます。パスで振り分けられます: /api は API プールへ、/img はオブジェクトストレージへ。', run: function (a) {
          k.paint(a, B0 + ' cdn wcdn'); mode(a, true); state(a, CONN, H);
          a.send(P('lb'), P('cdn'), '/img/logo.png');
        }, wait: 4200 },
        { line: 4, say: 'バックエンドから見ると、送信元は<b>ロードバランサー</b>の IP になります。本当のクライアントのアドレスは <b>X-Forwarded-For</b> ヘッダーに入ります。ログにはそちらを残します。', run: function (a) {
          k.paint(a, B0 + ' cdn wcdn xff'); mode(a, true); state(a, CONN, H); a.flash(P('xff'));
        }, wait: 4200 },
        { line: 5, say: '<b>最小接続数</b>: 次のリクエストは、開いている接続が最も少ないバックエンドへ行きます。api-2 は 9 なので api-2 が受けます。', run: function (a) {
          k.paint(a, B0 + ' cdn wcdn xff'); mode(a, true); state(a, AFTER, H); a.flash(P('c' + PICK));
          a.send(P('lb'), P('b' + PICK), 'GET /api/orders', 'ok');
        }, wait: 4000 },
        { line: [6, 7], say: 'ロードバランサーは 10 秒ごとに各バックエンドの <b>/healthz</b> を呼びます。api-3 が失敗し始めます: 1 回、2 回、3 回連続。', run: function (a) {
          k.paint(a, B0 + ' cdn wcdn hc'); mode(a, true); state(a, AFTER, ['ok', 'ok', 'fail']);
        }, wait: 4200 },
        { line: 7, say: '3 × 10 = <b>30 秒</b>後、api-3 は異常と判定され、<b>新しいトラフィックを受けなくなります</b>。ユーザーがエラーを見るのはこの間だけなので、数値を調整します。', run: function (a) {
          k.paint(a, B0 + ' cdn wcdn hc'); mode(a, true); state(a, [AFTER[0], AFTER[1], 0], ['ok', 'ok', 'out']);
          a.rm(P('w2'), 'drawn');
        }, wait: 4400 },
        { line: 8, say: 'デプロイでは<b>ドレイン</b>を使います。api-1 は新しい接続を受けませんが、開いているリクエストは止まる前に終われます。アップロードが途中で切れません。', run: function (a) {
          k.paint(a, B0 + ' cdn wcdn drain'); mode(a, true); state(a, [3, AFTER[1], 0], ['drain', 'ok', 'out']);
          a.rm(P('w2'), 'drawn');
        }, wait: 4400 },
        { line: 2, say: '生の TCP と速さなら L4、HTTP の振り分けなら L7。どちらにも、ユーザーに必要なものを確かめる<b>ヘルスチェック</b>が必要です。', run: function (a) {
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
      B('note', 490, 48, '<div class="hd" id="tnetworksde-a4-nh">ハンドシェイク</div><div class="tnetworksde-small" id="tnetworksde-a4-nb">-</div>', { w: 290, cls: 'card blue hidden' }) +
      B('tags', 490, 230, '<div class="hd">Wireshark の表示</div><div class="tnetworksde-small">TCP Previous segment not captured<br>TCP Dup ACK<br>TCP Retransmission</div>', { w: 290, cls: 'card amber hidden' }) +
      moral(k, 'キャプチャは数字で読む: RTT、seq の抜け、重複 ACK、再送');
    k.reg(html);
    var NOTES = [
      ['ハンドシェイク', 'SYN が 0.000、SYN-ACK が 0.041: サーバーまでの往復は <b>' + RTT + ' ms</b>.'],
      ['リクエスト', 'seq 1:518 = <b>' + REQ + ' バイト</b>を送信。サーバーの ack 518 は「全部受け取った」という意味です。'],
      ['最初のデータ', '1:1449 = <b>' + SEG + ' バイト</b>: MSS 1460 から TCP タイムスタンプオプションの 12 バイトを引いた値です。'],
      ['抜け', '次に来るのは 2897:4345。<b>1449–2897 のバイトが欠けています</b>: 途中で失われました。'],
      ['重複 ACK + SACK', 'クライアントは再び 1449 を ack し、<b>SACK 2897:4345</b> を付けます:「後ろの部分は持っています」。'],
      ['再送', '欠けたバイトは <b>' + GAP + ' ms</b> 後、タイムアウトのあとに届きます。1 個の損失で RTT の 5 倍です。'],
      ['完了', 'ack 4345: すべて届きました。このキャプチャでの損失は 1 回、かかったのは ' + GAP + ' ms.']
    ];
    var note = function (a, n, tone) { a.text(P('nh'), NOTES[n][0]); a.text(P('nb'), NOTES[n][1]); k.tone(a, 'note', tone); };
    var upto = function (n) { var r = []; for (var j = 0; j <= n; j++) r.push('r' + j); return r.join(' '); };
    var mark = function (a, rows, t) {
      for (var j = 0; j < ROWS.length; j++) k.tone(a, 'r' + j, 'gray');
      rows.forEach(function (j) { k.tone(a, 'r' + j, t); });
    };
    S.push({
      level: 'adv', id: 'packet-capture', title: 'パケットキャプチャを読む', pillar: 'デバッグ', file: 'capture.sh',
      tag: 'ログの言い分が食い違うとき、決め手はパケットです。数字を読めば、キャプチャから <b>RTT</b>、バイト列のすべての<b>抜け</b>、すべての<b>再送</b>がわかります。',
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
        { line: 0, say: 'クライアントで <b>tcpdump</b> を使ってキャプチャします (ファイルを Wireshark で開いても同じです)。フラグ: <b>S</b> = SYN、<b>.</b> = ACK、<b>P</b> = push、<b>F</b> = FIN、<b>R</b> = reset。', run: function (a) {
          k.paint(a, 'cmd'); mark(a, [], 'gray');
        }, wait: 4200 },
        { line: [1, 2, 3], say: 'ハンドシェイクです。SYN が 0.000、SYN-ACK が 0.041: <b>RTT は 41 ms</b>。この数字を覚えておきます。ほかのすべてをこれと比べます。', run: function (a) {
          k.paint(a, 'cmd note ' + upto(2)); mark(a, [0, 1, 2], 'blue'); note(a, 0, 'blue');
        }, wait: 4200 },
        { line: [4, 5], say: 'クライアントは 1 から 517 バイトを送ります (tcpdump は<b>相対</b>シーケンス番号を表示します)。ack 518 はサーバーが全部受け取ったという意味です。', run: function (a) {
          k.paint(a, 'cmd note ' + upto(4)); mark(a, [3, 4], 'green'); note(a, 1, 'green');
        }, wait: 4000 },
        { line: [6, 7], say: '最初のレスポンスセグメントは <b>1448 バイト</b>です。MSS 1460 から 12 バイトのタイムスタンプオプションを引いた値です。クライアントは ack を返します。', run: function (a) {
          k.paint(a, 'cmd note ' + upto(6)); mark(a, [5, 6], 'green'); note(a, 2, 'green');
        }, wait: 4000 },
        { line: 8, say: '次のセグメントは 1449 ではなく <b>2897</b> から始まります。1449–2897 のバイトは届いていません。サーバーとクライアントの間でパケットが<b>失われました</b>。', run: function (a) {
          k.paint(a, 'cmd note ' + upto(7)); mark(a, [7], 'red'); note(a, 3, 'red');
        }, wait: 4200 },
        { line: 9, say: 'クライアントは <b>ack 1449</b> を繰り返し (重複 ACK)、<b>SACK</b> を付けます:「2897–4345 は持っています。穴の部分だけ送ってください。」', run: function (a) {
          k.paint(a, 'cmd note ' + upto(8)); mark(a, [7], 'red'); k.tone(a, 'r8', 'amber'); note(a, 4, 'amber');
        }, wait: 4200 },
        { line: 10, say: '穴が埋まるのは 0.302、<b>210 ms</b> 後です。再送タイムアウトのあとです (Linux は最低 200 ms 待ちます)。1 個の損失で RTT 5 回分かかりました。', run: function (a) {
          k.paint(a, 'cmd note ' + upto(9)); mark(a, [7], 'red'); k.tone(a, 'r8', 'amber'); k.tone(a, 'r9', 'purple'); note(a, 5, 'purple');
        }, wait: 4400 },
        { line: 11, say: '<b>ack 4345</b>: クライアントはすべてのバイトを持ったので、まとめて ack します。', run: function (a) {
          k.paint(a, 'cmd note ' + upto(10)); mark(a, [10], 'green'); k.tone(a, 'r7', 'red'); k.tone(a, 'r8', 'amber'); k.tone(a, 'r9', 'purple'); note(a, 6, 'green');
        }, wait: 3800 },
        { line: [8, 9, 10], say: 'Wireshark も同じ三つの出来事に印を付けてくれます: previous segment not captured、dup ACK、retransmission。もう意味がわかりますね。', run: function (a) {
          k.paint(a, 'cmd note tags ' + upto(10)); mark(a, [10], 'green'); k.tone(a, 'r7', 'red'); k.tone(a, 'r8', 'amber'); k.tone(a, 'r9', 'purple'); note(a, 6, 'green');
        }, wait: 4200 },
        { line: 0, say: '再送が多いなら経路上の損失、リセットなら閉じたポートか中間装置、損失のない長い空白なら<b>アプリ</b>を疑います。', run: function (a) {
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
        ['初期ウィンドウ', '今のスタックは cwnd = 10 セグメントで始まる (RFC 6928)'],
        ['スロースタート', 'ACK ごとに約 1 セグメント増えるので、ssthresh か損失まで RTT ごとに倍になる'],
        ['スループットの上限', '最大で min(cwnd, 受信ウィンドウ) ÷ RTT'],
        ['BDP', '帯域 × RTT: 回線を埋めるために送信中にしておくべきバイト数'],
        ['アルゴリズム', 'Reno (損失で半分)、CUBIC (Linux の既定、β = 0.7)、BBR (モデルベース、Google 発)']
      ],
      pitfalls: ['短い転送で回線の最高速度を期待する: スロースタート中に終わってしまう。', '遠くて速い回線でソケットバッファが小さい: 受信ウィンドウがスループットを BDP より下に抑える。', 'LAN で速度を測り、海の向こうでも同じだと思い込む。'],
      uses: ['速い回線なのに、東京のオフィスが米国リージョンから遅くしかダウンロードできない理由を説明する。', '遠くて損失の多い経路で送るサーバーに BBR を選ぶ。', '忙しいサーバーで <code>ss -ti</code> (cwnd、rtt、retrans) を読む。'],
      interview: [
        { q: '1 Gbit/s の回線で RTT が 200 ms。回線を埋めるにはウィンドウはどれだけ必要?', a: 'BDP = 1e9 bit/s × 0.2 s = 200 Mbit = 25 MB を送信中にする必要があります。ウィンドウスケーリングと大きなバッファがなければ最高速度は出ません。' },
        { q: '遠い経路では、なぜ 1 回の損失がより痛いのですか?', a: 'ウィンドウが下がり、1 往復ずつ回復します。RTT が大きいと 1 往復が長いので、回復にかかる秒数が増え、平均速度が落ちます。' }
      ]
    },
    'pmtu-blackhole': {
      facts: [
        ['PMTUD', 'パス MTU 探索: DF を付けて送る。ルーターは次ホップの MTU を添えて ICMP “fragmentation needed” (IPv4 タイプ 3 コード 4) を返す'],
        ['IPv6', 'ルーターは分割せず ICMPv6 Packet Too Big を送る。これを止めると IPv6 が壊れる'],
        ['ping テスト', '<code>ping -M do -s N</code>: N + 28 バイト (ICMP 8 + IP 20) がパス MTU に収まる必要がある'],
        ['MSS クランプ', '中間装置が SYN パケットの MSS オプションを書き換え、セグメントを収める (iptables TCPMSS)'],
        ['よくあるオーバーヘッド', 'IPsec、WireGuard、GRE、VXLAN などのトンネルはどれも使える MTU を減らす']
      ],
      pitfalls: ['「セキュリティのため」に ICMP をすべて止める: PMTUD が壊れ、問題が表に出なくなる。', 'ping の既定サイズ (56 バイト) だけで試す。これは必ず通る。', '経路全体が対応していないのに、片側だけ MTU を上げる (ジャンボフレーム)。'],
      uses: ['Web ページが半分しか表示されない VPN ユーザーの調査。', 'クラウド VPN やコンテナのオーバーレイネットワークでの MTU 設定。'],
      interview: [
        { q: 'SSH はつながるが、出力の長いコマンドを実行すると止まる。何を疑いますか?', a: 'パス MTU ブラックホールです。小さなパケットは通り、最大サイズのものは捨てられ、ICMP の「大きすぎ」の返事が止められています。ping -M do でサイズを変えて試し、ICMP を許可するか MSS をクランプします。' },
        { q: 'MSS クランプは何を変えますか?', a: 'TCP SYN パケットの MSS オプションです。両端が、経路上で最も小さい MTU に収まるセグメントを送るように合意します。' }
      ]
    },
    'load-balancers': {
      facts: [
        ['L4', 'アドレスとポートで TCP/UDP 接続を分散 (例: AWS NLB)。TLS をそのまま通せる'],
        ['L7', 'HTTP(S) を終端し、ホスト、パス、ヘッダーで振り分ける (例: AWS ALB、nginx、Envoy)'],
        ['アルゴリズム', 'ラウンドロビン、最小接続数、コンシステントハッシュ (同じクライアントを同じバックエンドへ)'],
        ['ヘルスチェック', '間隔 × 異常判定の回数 = 落ちたバックエンドを見つけるまでの時間'],
        ['ドレイン', '新しいトラフィックを止め、処理中のリクエストは終わらせる (AWS ターゲットグループ: 登録解除の遅延、既定 300 秒)']
      ],
      pitfalls: ['データベースが落ちていても Web サーバーが 200 を返すだけのヘルスチェック。', 'X-Forwarded-For ではなくロードバランサーの IP をログに残す。', '誰が付けた X-Forwarded-For でも信じる: 自分のプロキシが付けたときだけ信じる。', 'ユーザーを一台のバックエンドに集めてしまうスティッキーセッション。'],
      uses: ['リクエストを落とさないブルーグリーンデプロイとローリングデプロイ。', '/api と静的ファイルを別のサービスへ振り分ける。'],
      interview: [
        { q: 'L7 より L4 のロードバランサーを選ぶのはどんなときですか?', a: 'HTTP 以外のプロトコル、非常に多い接続数や低いレイテンシーが必要なとき、クライアント IP をそのまま残したいとき、TLS をバックエンドで終端する必要があるときです。' },
        { q: 'デプロイで 502 がまとめて出ます。何を確認しますか?', a: '古いインスタンスが止まる前にドレインされているか、新しいインスタンスがトラフィックを受ける前にヘルスチェックに通っているか、バックエンドのキープアライブのタイムアウトがロードバランサーのアイドルタイムアウトより長いかです。' }
      ]
    },
    'packet-capture': {
      facts: [
        ['tcpdump のフラグ', '[S] SYN, [S.] SYN-ACK, [.] ACK, [P.] push+ACK, [F.] FIN, [R] reset'],
        ['相対番号', 'tcpdump と Wireshark はシーケンス番号を最初の番号からの相対値で表示する (絶対値は -S)'],
        ['SACK', '選択的 ACK。受信側がすでに持っているブロックを知らせるので、穴の部分だけが再送される'],
        ['RTO', '再送タイムアウト。Linux の最小値は 200 ms'],
        ['キャプチャフィルター', '<code>tcpdump -ni eth0 host 203.0.113.80 and port 443 -w cap.pcap</code>。ファイルは Wireshark で開く']
      ],
      pitfalls: ['忙しいサーバーでフィルターなしでキャプチャし、ディスクを埋める。', '片側だけでキャプチャする: どこで取るかで「損失」の見え方が変わる。', 'TLS で HTTP の中身が隠れることを忘れる: それでもタイミング、サイズ、フラグは見える。', '顧客データを含むキャプチャを許可なく共有する。'],
      uses: ['遅延がネットワークにあるのかアプリにあるのかを証明する。', 'ファイアウォールやロードバランサーが送ったリセットを見つける。', 'ベンダーが「問題ない」と言う回線の再送率を確かめる。'],
      interview: [
        { q: 'クライアントで取ったキャプチャから RTT を求めるには?', a: 'クライアントの SYN とサーバーの SYN-ACK の間の時間です (またはデータセグメントとその ACK の間)。' },
        { q: '特定の一台のサーバーへの再送だけが多いです。次は?', a: 'そのサーバーまでの経路 (mtr でホップごとの損失)、インターフェースのエラーやキューでの破棄、そして中間装置が大きなパケットなど特定のパケットを捨てていないかを確認します。' }
      ]
    }
  });
})();
