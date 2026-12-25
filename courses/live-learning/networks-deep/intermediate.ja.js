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
        k.W('lc', 'M ' + CX + ' 70 L ' + CX + ' 285', { marker: 'なし', cls: 'dashed' }) +
        k.W('ls', 'M ' + SX + ' 70 L ' + SX + ' 285', { marker: 'なし', cls: 'dashed' }) +
        arr('tcp1', 'c', 82, 94) + arr('tcp2', 's', 98, 110) +
        arr('ch', 'c', 132, 150) + arr('sh', 's', 172, 190) + arr('fin', 'c', 212, 230) + arr('rsp', 's', 252, 270) +
        k.W('c01', 'M 250 322 L 300 322') + k.W('c12', 'M 500 322 L 550 322')) +
      B('cl', 30, 8, '<div class="hd">ブラウザー</div><span class="tnetworksde-small">鍵: <b id="tnetworksde-m1-ck">なし</b></span>', { w: 180, cls: 'card blue hidden' }) +
      B('sv', 590, 8, '<div class="hd">shop.example.com</div><span class="tnetworksde-small">鍵: <b id="tnetworksde-m1-sk">なし</b></span>', { w: 190, cls: 'card purple hidden' }) +
      B('clock', 330, 14, '時間: <b id="tnetworksde-m1-t">0</b> ms', { cls: 'chip big amber hidden' }) +
      tag('ttcp', 80, 'TCP ハンドシェイク · 1 RTT', 'gray') +
      tag('tch', 128, 'ClientHello · SNI · 鍵共有 · 暗号スイート一覧', 'blue') +
      tag('tsh', 168, 'ServerHello · key share + {Certificate, Verify, Finished}', 'purple') +
      tag('tfin', 208, '{Finished} + {GET /}', 'green') +
      tag('trsp', 248, '{200 OK + ページ}', 'green') +
      B('lk', 30, 286, '<div class="hd">リーフ</div>shop.example.com', { w: 220, cls: 'card gray hidden' }) +
      B('li', 300, 286, '<div class="hd">中間 CA</div>Example Issuing CA', { w: 200, cls: 'card gray hidden' }) +
      B('lr', 550, 286, '<div class="hd">ルート CA</div>信頼ストアにある', { w: 220, cls: 'card gray hidden' }) +
      B('ok', 30, 354, '名前 ✓ · 期間 ✓ · 署名 ✓ · Verify return code: 0', { cls: 'chip green hidden' }) +
      B('cmp', 30, 296, '<div class="hd">最初のリクエストのバイトまでの時間 (RTT ' + RTT + ' ms)</div>' +
        '<div class="tnetworksde-row" style="margin-top:4px"><span class="tnetworksde-lane">TLS 1.3</span><span class="tnetworksde-bar green" style="width:' + T13 * 3 + 'px">' + T13 + ' ms</span></div>' +
        '<div class="tnetworksde-row" style="margin-top:4px"><span class="tnetworksde-lane">TLS 1.2</span><span class="tnetworksde-bar amber" style="width:' + T12 * 3 + 'px">' + T12 + ' ms</span></div>', { w: 520, cls: 'card gray hidden' }) +
      moral(k, 'TLS 1.3: 1 往復で鍵を決め、身元を証明し、残りを暗号化する');
    k.reg(html);
    var B0 = 'cl sv clock lc ls tcp1 tcp2 ttcp';
    var keys = function (a, on) {
      a.text(P('ck'), on ? '共有の秘密' : 'なし'); a.text(P('sk'), on ? '共有の秘密' : 'なし');
      k.tone(a, 'ck sk', ''); if (on) a.add(P('ck sk'), 'tnetworksde-good');
      if (!on) a.rm(P('ck sk'), 'tnetworksde-good');
    };
    var chain = function (a, t) { k.tone(a, 'lk li lr', t); };
    S.push({
      level: 'mid', id: 'tls13-handshake', title: 'TLS 1.3 のハンドシェイク', pillar: 'TLS', file: 'tls.sh',
      tag: 'TLS 1.3 は<b>1 往復</b>で鍵を決め、サーバーが名乗るとおりの相手だと証明し、そのあとをすべて暗号化します。',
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
        { line: [0, 1], say: 'まず TCP ハンドシェイク: 1 往復、この回線では <b>40 ms</b>。まだ何も秘密ではありません。', run: function (a) {
          k.paint(a, B0); keys(a, false); a.text(P('t'), '' + RTT);
        }, wait: 3200 },
        { line: 2, say: 'ブラウザーは <b>ClientHello</b> を送ります: 接続したい名前 (<b>SNI</b>)、使える暗号スイート、そして Diffie-Hellman 交換の自分の半分である<b>鍵共有</b>です。', run: function (a) {
          k.paint(a, B0 + ' ch tch'); keys(a, false); a.text(P('t'), '' + RTT);
          a.send(P('cl'), P('sv'), 'ClientHello');
        }, wait: 4200 },
        { line: 3, say: 'サーバーは暗号を選び、自分の鍵共有を <b>ServerHello</b> で送ります。これで両側は、送り合うことなく<b>同じ秘密</b>を計算できます。', run: function (a) {
          k.paint(a, B0 + ' ch tch sh tsh'); keys(a, true); a.text(P('t'), '' + (RTT + RTT / 2));
          a.send(P('sv'), P('cl'), 'ServerHello');
        }, wait: 4200 },
        { line: 4, say: 'ServerHello のあとはすべて<b>暗号化</b>されます (かっこで表示): 証明書、サーバーが秘密鍵を持つことを示す署名、そして Finished。', run: function (a) {
          k.paint(a, B0 + ' ch tch sh tsh'); keys(a, true); a.text(P('t'), '' + (RTT + RTT / 2)); a.flash(P('tsh'));
        }, wait: 4000 },
        { line: 6, say: 'ブラウザーは<b>チェーン</b>を確認します: リーフ証明書は中間 CA が署名し、中間 CA はブラウザーがすでに信頼するルート CA が署名しています。', run: function (a) {
          k.paint(a, B0 + ' ch tch sh tsh lk li lr c01 c12'); keys(a, true); a.text(P('t'), '' + (RTT + RTT / 2)); chain(a, 'blue');
        }, wait: 4200 },
        { line: 7, say: '<b>名前</b>が shop.example.com と一致すること、今日が<b>有効期間</b>内であることも確認します。すべて問題なし: verify code 0。', run: function (a) {
          k.paint(a, B0 + ' ch tch sh tsh lk li lr c01 c12 ok'); keys(a, true); a.text(P('t'), '' + (RTT + RTT / 2)); chain(a, 'green');
        }, wait: 4000 },
        { line: 5, say: 'ブラウザーは Finished と <b>HTTP リクエストを同じ便で</b>送ります。最初のリクエストのバイトが出るのは <b>80 ms</b> 後: TCP で 1 RTT、TLS で 1 RTT。', run: function (a) {
          k.paint(a, B0 + ' ch tch sh tsh fin tfin rsp trsp lk li lr c01 c12 ok'); keys(a, true); chain(a, 'green');
          a.set(P('t'), '' + T13);
          a.send(P('cl'), P('sv'), 'GET /', 'ok');
        }, wait: 4200 },
        { line: [8, 9], say: 'TLS 1.2 のハンドシェイクは<b>2</b> 往復必要だったので、ここでは 120 ms です。別の大陸まで 150 ms の回線なら、新しい接続のたびに 150 ms の差になります。', run: function (a) {
          k.paint(a, B0 + ' ch tch sh tsh fin tfin rsp trsp cmp'); keys(a, true); a.text(P('t'), '' + T13);
        }, wait: 4400 },
        { line: 2, say: '一つだけ見えるものが残ります: ClientHello の <b>SNI</b> の名前です。どのサイトを見ているかがネットワークにわかります。対策の Encrypted Client Hello (ECH) が広がりつつあります。', run: function (a) {
          k.paint(a, B0 + ' ch tch sh tsh fin tfin rsp trsp cmp'); keys(a, true); a.text(P('t'), '' + T13); a.flash(P('tch'));
        }, wait: 4200 },
        { line: 0, say: 'TLS 1.3 をひとことで: <b>鍵共有、証明書の確認、あとはすべて暗号化</b>。', run: function (a) {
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
    for (var j = 0; j < FILES; j++) H1 += B('h1b' + j, FX + j * 98, 72, 'ファイル ' + (j + 1), { w: 92, cls: 'tnetworksde-frame ' + ST[j] + ' hidden' });
    var html = svg() +
      B('files', 30, 14, 'ページに必要なのは <b>' + FILES + ' 個のファイル</b>', { cls: 'chip big blue hidden' }) +
      B('l1', 30, 64, '<div class="hd">HTTP/1.1</div><span class="tnetworksde-small">一度に 1 リクエスト</span>', { w: 150, cls: 'card gray hidden' }) +
      H1 +
      B('h1n', FX, 104, 'ブラウザーはサーバーごとに最大 <b>6 本の接続</b>を開く · それぞれがハンドシェイクを払う', { cls: 'label hidden' }) +
      B('l2', 30, 160, '<div class="hd">HTTP/2</div><span class="tnetworksde-small">TCP 接続 1 本</span>', { w: 150, cls: 'card gray hidden' }) +
      frames('h2', 170) +
      B('h2n', FX, 202, '<span id="tnetworksde-m2-h2t">ストリームがフレームに分かれて交代で流れる</span>', { cls: 'label hidden' }) +
      B('l3', 30, 256, '<div class="hd">HTTP/3</div><span class="tnetworksde-small">UDP 上の QUIC</span>', { w: 150, cls: 'card gray hidden' }) +
      frames('h3', 266) +
      B('h3n', FX, 298, '<span id="tnetworksde-m2-h3t">同じストリーム、ただしそれぞれ独立</span>', { cls: 'label hidden' }) +
      B('x2', FX + LOST * (FW + FG) + 3, 140, '✕ 損失', { cls: 'badge red hidden' }) +
      B('x3', FX + LOST * (FW + FG) + 3, 236, '✕ 損失', { cls: 'badge red hidden' }) +
      B('su', 30, 330, '準備: TCP+TLS <b>' + SETUP_TCP + ' ms</b> · QUIC <b>' + SETUP_QUIC + ' ms</b>', { cls: 'chip green hidden' }) +
      B('disc', 450, 14, 'alt-svc: h3 · DNS HTTPS レコード', { cls: 'chip purple hidden' }) +
      B('mig', 330, 330, 'Wi-Fi → モバイル: 同じコネクション ID', { cls: 'chip amber hidden' }) +
      moral(k, 'HTTP/2: 多くのストリームを 1 本の TCP で · HTTP/3: 損失はそのストリームだけに響く');
    k.reg(html);
    var ALLH1 = 'h1b0 h1b1 h1b2 h1b3 h1b4 h1b5';
    var after = function (j) { return j > LOST; };
    var reset = function (a) { a.rm(P(ids('h2') + ' ' + ids('h3')), 'tnetworksde-off'); a.text(P('h2t'), 'ストリームがフレームに分かれて交代で流れる'); a.text(P('h3t'), '同じストリーム、ただしそれぞれ独立'); };
    var lossH2 = function (a) {
      a.add(P(ids('h2', function (j) { return j === LOST; })), 'tnetworksde-off');
      a.add(P(ids('h2', after)), 'tnetworksde-off');
      a.text(P('h2t'), 'TCP は順番どおりに渡す: 再送まで<b>すべてのストリームが待つ</b>');
    };
    var lossH3 = function (a) {
      a.add(P(ids('h3', function (j) { return j >= LOST && j % FILES === LOST_STREAM; })), 'tnetworksde-off');
      a.text(P('h3t'), '<b>ストリーム ' + (LOST_STREAM + 1) + '</b>だけが待つ · ほかは進み続ける');
    };
    var L1 = 'files l1 ' + ALLH1 + ' h1n';
    var L2 = ' l2 h2n ' + ids('h2');
    var L3 = ' l3 h3n ' + ids('h3');
    S.push({
      level: 'mid', id: 'http-versions', title: 'HTTP/1.1、HTTP/2、HTTP/3', pillar: 'HTTP', file: 'http.sh',
      tag: '同じリクエストに三つの運び方。HTTP/2 は 1 本の TCP 接続でストリームを<b>多重化</b>し、HTTP/3 はそれを <b>QUIC</b> に載せるので、1 個の損失で止まるのは 1 本のストリームだけです。',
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
        { line: 0, say: 'ページは同じサーバーから <b>6 個のファイル</b>が必要です。HTTP のバージョンごとの運び方を見ていきます。', run: function (a) {
          k.paint(a, 'files l1'); reset(a);
        }, wait: 3000 },
        { line: [0, 1], say: '<b>HTTP/1.1</b>: 1 本の接続では、リクエストが終わるまで次を始められません。ファイルは一つずつ順番に届きます。', run: function (a) {
          k.paint(a, 'files l1 ' + ALLH1); reset(a);
          if (!a.instant) for (var j = 0; j < FILES; j++) a.spawn(P('h1b' + j), P('l1'));
        }, wait: 3800 },
        { line: 2, say: 'だからブラウザーはサーバーごとに<b>最大 6 本の接続</b>を開いて並行に読み込みます。それぞれが TCP と TLS のハンドシェイクを払います。', run: function (a) {
          k.paint(a, L1); reset(a); a.flash(P('h1n'));
        }, wait: 3800 },
        { line: [3, 4], say: '<b>HTTP/2</b> は接続を<b>1 本</b>しか使いません。ファイルはそれぞれ番号付きの<b>ストリーム</b>になり、フレームに分けられて交代で回線を流れます。前のファイルを待つ必要はありません。', run: function (a) {
          k.paint(a, L1 + L2); reset(a);
        }, wait: 4200 },
        { line: 5, say: 'ただし中身は TCP のままです。パケットが 1 個<b>失われる</b>と、TCP は再送が届くまでその後ろをすべて止めるので、<b>6 本のストリームすべて</b>が止まります。これが TCP の head-of-line blocking です。', run: function (a) {
          k.paint(a, L1 + L2 + ' x2'); reset(a); lossH2(a);
        }, wait: 4600 },
        { line: [6, 7], say: '<b>HTTP/3</b> は UDP ポート 443 の上の <b>QUIC</b> で動きます。QUIC はストリームごとに自分で信頼性を確保し、TLS 1.3 も組み込んでいます。', run: function (a) {
          k.paint(a, L1 + L2 + ' x2' + L3); reset(a); lossH2(a);
        }, wait: 4000 },
        { line: 8, say: '同じ損失でも HTTP/3 なら、再送を待つのは<b>ストリーム 3</b> だけです。残りの 5 本は届き続けます。', run: function (a) {
          k.paint(a, L1 + L2 + ' x2' + L3 + ' x3'); reset(a); lossH2(a); lossH3(a);
        }, wait: 4200 },
        { line: 10, say: '準備も速くなります: TCP + TLS は<b>2 往復</b> (ここでは 100 ms)、QUIC はそれを<b>1</b> 往復 (50 ms) にまとめます。', run: function (a) {
          k.paint(a, L1 + L2 + ' x2' + L3 + ' x3 su'); reset(a); lossH2(a); lossH3(a);
        }, wait: 4000 },
        { line: 9, say: 'ブラウザーはどうやって HTTP/3 があると知るのでしょう? サーバーが <b>alt-svc</b> ヘッダー (または DNS の HTTPS レコード) で知らせます。UDP が止められていれば、ブラウザーは HTTP/2 のままです。', run: function (a) {
          k.paint(a, L1 + L2 + ' x2' + L3 + ' x3 su disc'); reset(a); lossH2(a); lossH3(a);
        }, wait: 4400 },
        { line: 7, say: 'QUIC は接続を 4 つ組ではなく ID で識別するので、スマホが Wi-Fi からモバイル通信に切り替わっても接続を<b>保てます</b>。', run: function (a) {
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
      ['サーバー', T.ttfb - T.tls, 'red'], ['ダウンロード', T.total - T.ttfb, 'amber']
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
      ['dig', 'DNS の答えと時間'], ['ping', '往復時間と損失 (ICMP)'], ['mtr', 'ホップごとの損失と遅延'],
      ['curl -v / -w', 'TLS、HTTP、各段階の時間'], ['ss', 'ソケット、状態、cwnd、rtt'], ['tcpdump', 'パケットそのもの']
    ];
    var html = svg() +
      B('cmd', 30, 14, 'curl -w · 合計 <b id="tnetworksde-m3-tot">0</b> ms', { cls: 'chip big blue hidden' }) +
      bars +
      B('rtt', 450, 14, 'TCP ≈ TLS ≈ 40 ms → それぞれ約 <b>1 RTT</b>', { cls: 'chip green hidden' }) +
      B('verdict', 480, 300, '<div class="hd">結論</div>ネットワークは 94 ms、サーバーの処理は <b>216 ms</b>。まずアプリを見る。', { w: 300, cls: 'card red hidden' }) +
      B('tools', 480, 60, '<div class="hd">道具箱</div>' + TOOLS.map(function (t) {
        return '<div class="tnetworksde-small"><b>' + t[0] + '</b> · ' + t[1] + '</div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      moral(k, '推測する前に時間を段階に分ける · いちばん長いバーが問題');
    k.reg(html);
    var upto = function (n) { var r = []; for (var j = 0; j <= n; j++) r.push('p' + j + ' n' + j); return r.join(' '); };
    var cum = [T.dns, T.connect, T.tls, T.ttfb, T.total];
    var hl = function (a, n) { for (var j = 0; j < PH.length; j++) a.rm(P('p' + j), 'glow'); if (n >= 0) a.add(P('p' + n), 'glow'); };
    S.push({
      level: 'mid', id: 'curl-timing', title: 'curl でリクエストの時間を測る', pillar: 'デバッグ', file: 'timing.sh',
      tag: '「サイトが遅い」は診断ではありません。<code>curl -w</code> は 1 回のリクエストを <b>DNS、TCP、TLS、サーバー、ダウンロード</b>の時間に分けるので、どの層を疑えばよいかがわかります。',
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
        { line: [0, 1], say: '注文 API が遅いという声があります。curl に<b>タイマー</b>を出させます。どれも開始からの時間なので、引き算すると各段階の時間になります。', run: function (a) {
          k.paint(a, 'cmd'); a.text(P('tot'), '0'); hl(a, -1);
        }, wait: 3600 },
        { line: 2, say: '<b>DNS</b>: 名前をアドレスに変えるのに 12 ms。速いので、おそらくキャッシュからです。', run: function (a) {
          k.paint(a, 'cmd ' + upto(0)); a.set(P('tot'), '' + cum[0]); hl(a, 0);
        }, wait: 3200 },
        { line: 3, say: '<b>TCP</b>: 52 − 12 = 40 ms。ハンドシェイクは 1 往復なので、サーバーまでの RTT は約 40 ms です。', run: function (a) {
          k.paint(a, 'cmd ' + upto(1)); a.set(P('tot'), '' + cum[1]); hl(a, 1);
        }, wait: 3600 },
        { line: 4, say: '<b>TLS</b>: 94 − 52 = 42 ms、ほぼもう 1 往復。TLS 1.3 と合っています。', run: function (a) {
          k.paint(a, 'cmd ' + upto(2) + ' rtt'); a.set(P('tot'), '' + cum[2]); hl(a, 2);
        }, wait: 3600 },
        { line: 5, say: '<b>サーバー</b>:「リクエスト送信」から「最初のバイトが戻る」までが 310 − 94 = <b>216 ms</b>。これはアプリとそのデータベースで、ネットワークではありません。', run: function (a) {
          k.paint(a, 'cmd ' + upto(3) + ' rtt'); a.set(P('tot'), '' + cum[3]); hl(a, 3);
        }, wait: 4000 },
        { line: 6, say: '<b>ダウンロード</b>: 本文を受け取るのに 342 − 310 = 32 ms。合計: <b>342 ms</b>。', run: function (a) {
          k.paint(a, 'cmd ' + upto(4) + ' rtt'); a.set(P('tot'), '' + cum[4]); hl(a, 4);
        }, wait: 3400 },
        { line: 7, say: '結論ははっきりしています: ネットワークは 94 ms、サーバーは <b>216 ms</b>。「ネットワークが遅い」ではなく、この数字をアプリチームに送ります。', run: function (a) {
          k.paint(a, 'cmd ' + upto(4) + ' rtt verdict'); a.text(P('tot'), '' + cum[4]); hl(a, 3);
        }, wait: 4200 },
        { line: [8, 9], say: 'もし TCP のバーが大きかったら、経路を調べます: RTT は <b>ping</b>、ホップごとの損失は <b>mtr</b>、DNS が遅ければ <b>dig</b>。', run: function (a) {
          k.paint(a, 'cmd ' + upto(4) + ' verdict tools'); a.text(P('tot'), '' + cum[4]); hl(a, 1);
        }, wait: 4200 },
        { line: 0, say: '道具はそれぞれ一つの層を見ます。<b>いちばん長いバー</b>に合う道具を選びます。', run: function (a) {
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
        return B('h' + j, 30, 60 + j * 140, '<div class="hd">PC ' + h[0] + '</div>' + h[1] + ':' + h[2], { w: 170, cls: 'card blue hidden' });
      }).join('') +
      B('nat', 300, 120, '<div class="hd">ルーター · NAT</div>パブリック IP ' + PUB +
        '<div class="field"><i>A</i><b id="tnetworksde-m4-ra">-</b></div><div class="field"><i>B</i><b id="tnetworksde-m4-rb">-</b></div>', { w: 260, cls: 'card purple tnetworksde-nat hidden' }) +
      B('srv', 600, 140, '<div class="hd">サーバー</div>203.0.113.80:443<div class="tnetworksde-small">見えるのは ' + PUB + '</div>', { w: 180, cls: 'card gray hidden' }) +
      B('att', 600, 280, '<div class="hd">不明なホスト</div>→ ' + PUB + ':22', { w: 180, cls: 'card red hidden' }) +
      B('drop', 330, 262, '✕ テーブルに該当なし: 破棄', { cls: 'badge red hidden' }) +
      B('sg', 30, 298, '<div class="hd">クラウドのセキュリティグループ (ステートフル)</div><span class="tnetworksde-small">受信: 443 は 0.0.0.0/0 から · 22 は 192.0.2.0/24 から · 許可した通信への返事: 自動</span>', { w: 540, cls: 'card green hidden' }) +
      B('idle', 30, 14, 'アイドルのエントリは消える → キープアライブ', { cls: 'chip amber hidden' }) +
      moral(k, 'NAT はアドレスを書き換えて覚える · ステートフルな規則は返事だけを中に通す');
    k.reg(html);
    var rows = function (a, na, nb) {
      a.text(P('ra'), na ? HOSTS[0][1] + ':' + HOSTS[0][2] + ' ↔ :' + HOSTS[0][3] : '-');
      a.text(P('rb'), nb ? HOSTS[1][1] + ':' + HOSTS[1][2] + ' ↔ :' + HOSTS[1][3] : '-');
    };
    var B0 = 'h0 h1 nat srv wa wb wo';
    S.push({
      level: 'mid', id: 'nat-firewall', title: 'NAT とステートフルファイアウォール', pillar: 'セキュリティ', file: 'nat.sh',
      tag: '多くのプライベートなホストが一つのパブリックアドレスを共有します。ルーターは各接続を<b>書き換え</b>てテーブルに記録し、そのテーブルがどのパケットを中に戻してよいかも決めます。',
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
        { line: [0, 1], say: 'オフィスの 2 台の PC は<b>プライベート</b>アドレス (10.x) を使います。送信元ポートまで同じ 50001 です。どちらのアドレスもインターネットでは使えません。', run: function (a) {
          k.paint(a, 'h0 h1 nat srv'); rows(a, false, false);
        }, wait: 4000 },
        { line: [3, 4], say: 'PC A が接続します。ルーターは送信元を自分の<b>パブリック IP</b> と空きポート 40001 に差し替え、その対応をテーブルに書きます。', run: function (a) {
          k.paint(a, B0); rows(a, true, false);
          a.send(P('h0'), P('nat'), '10.0.1.15:50001');
          a.later(750, function () { a.send(P('nat'), P('srv'), PUB + ':40001'); });
        }, wait: 4000 },
        { line: 5, say: 'PC B はポート <b>40002</b> になります。ポートで二つの接続を区別するので、一つのパブリックアドレスで何千台ものホストに対応できます。', run: function (a) {
          k.paint(a, B0); rows(a, true, true);
          a.send(P('h1'), P('nat'), '10.0.1.16:50001');
          a.later(750, function () { a.send(P('nat'), P('srv'), PUB + ':40002'); });
        }, wait: 4000 },
        { line: 6, say: 'サーバーに見えるのは常に ' + PUB + 'だけです。ポート 40002 への返事が戻ると、ルーターはテーブルを引いて <b>10.0.1.16:50001</b> へ送ります。', run: function (a) {
          k.paint(a, B0); rows(a, true, true); a.flash(P('rb'));
          a.send(P('srv'), P('nat'), ':40002 へ', 'ok');
          a.later(750, function () { a.send(P('nat'), P('h1'), '10.0.1.16 へ', 'ok'); });
        }, wait: 4200 },
        { line: 7, say: '見知らぬ相手がポート 22 に新しいパケットを送ります。<b>テーブルに該当がない</b>ので、ルーターには送り先がありません: 破棄されます。', run: function (a) {
          k.paint(a, B0 + ' att wx drop'); rows(a, true, true);
          a.send(P('att'), P('nat'), 'SYN :22', 'bad');
        }, wait: 4000 },
        { line: 8, say: '<b>ステートフルファイアウォール</b>も同じ考え方です。内側から始まった接続を許可し、その<b>返事</b>は自動で中に通します。クラウドのセキュリティグループはこのしくみです。', run: function (a) {
          k.paint(a, B0 + ' att drop sg'); rows(a, true, true);
        }, wait: 4400 },
        { line: 8, say: '受信の規則は、届く必要があるものだけを開けます: HTTPS はどこからでも、SSH はオフィスの範囲からだけ。戻りの通信に<b>規則はいりません</b>。', run: function (a) {
          k.paint(a, B0 + ' att drop sg'); rows(a, true, true); a.flash(P('sg'));
        }, wait: 4000 },
        { line: 9, say: '接続のアイドルが長すぎると、テーブルのエントリは<b>消えます</b>。静かなデータベース接続が黙って切れることがあります。TCP の<b>キープアライブ</b>がエントリを新しく保ちます。', run: function (a) {
          k.paint(a, B0 + ' sg idle'); rows(a, true, false); a.flash(P('rb'));
        }, wait: 4200 },
        { line: 2, say: 'Linux では <code>conntrack -L</code> でこのテーブルが見えます。「つながるけれど、そのあと止まる」ときは、両端の間の<b>状態</b>を確かめます。', run: function (a) {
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
        ['鍵交換', 'TLS 1.3 は一時的な (EC)DHE だけを使うので、どのセッションにも前方秘匿性がある。RSA 鍵交換は廃止された'],
        ['往復回数', 'TLS 1.3: 通常のハンドシェイクは 1 RTT、再開時は 0-RTT (早期データは再送攻撃に使われうるので、安全なリクエストだけに)'],
        ['証明書の確認', '信頼するルートまでのチェーン、Subject Alternative Name のホスト名、有効期間、失効状態'],
        ['SNI', 'ClientHello に入るホスト名。平文で送られるので一つの IP で多くのサイトを運用できる。ECH はこれを暗号化する'],
        ['暗号スイート', 'TLS 1.3 に残る AEAD スイートは五つ。例: TLS_AES_128_GCM_SHA256、TLS_CHACHA20_POLY1305_SHA256']
      ],
      pitfalls: ['中間証明書なしでリーフ証明書だけを送る: ブラウザーは動いても、失敗するクライアントがある。', 'コードで証明書の確認を切り (<code>verify=False</code>、<code>-k</code>)「とりあえず」のまま出荷する。', 'データを変えるリクエストに 0-RTT を許す: 攻撃者に再送されうる。'],
      uses: ['取引先に「TLS が失敗する」と言われたときに <code>openssl s_client</code> の出力を読む。', 'ロードバランサーの TLS ポリシーを選ぶ (最低 TLS 1.2、1.3 を優先)。'],
      interview: [
        { q: 'TLS 1.3 が TLS 1.2 より速いのはなぜですか?', a: 'クライアントが最初のメッセージで鍵共有を送るので、2 往復ではなく 1 往復で鍵が決まります。再開したセッションなら最初の便でデータも送れます (0-RTT)。' },
        { q: 'CertificateVerify メッセージは何を証明しますか?', a: '証明書の秘密鍵でハンドシェイク全体に付けた署名です。サーバーがその鍵を持っており、公開された証明書を使い回しているだけではないことを証明します。' }
      ]
    },
    'http-versions': {
      facts: [
        ['HTTP/1.1', 'テキストのプロトコル。実際には接続ごとに処理中のリクエストは一つ。ブラウザーはオリジンごとに約 6 本の接続を開く'],
        ['HTTP/2', 'バイナリのフレーム、1 本の TCP 接続に多くのストリーム、HPACK によるヘッダー圧縮 (RFC 9113)'],
        ['HTTP/3', 'QUIC 上の HTTP (RFC 9114)。QUIC (RFC 9000) は UDP 上で動き、TLS 1.3 を内蔵、ヘッダー圧縮は QPACK'],
        ['見つけ方', 'alt-svc レスポンスヘッダーか DNS の HTTPS レコードが h3 を知らせる。UDP が止められていればクライアントは HTTP/2 に戻る'],
        ['コネクション ID', 'QUIC の接続はアドレスが変わっても続く (コネクションマイグレーション)']
      ],
      pitfalls: ['HTTP/2 で HTTP/1.1 時代の工夫 (ドメインシャーディング、スプライト画像) を続ける: 余分な接続が多重化を台無しにする。', 'UDP 443 を止めるファイアウォール: HTTP/3 は黙って戻るので問題なく見えるが、問題を隠す。', 'HTTP/2 で head-of-line blocking が完全になくなると思う: なくなるのは HTTP のレベルで、TCP のレベルでは残る。'],
      uses: ['CDN やロードバランサーで HTTP/2 と HTTP/3 を有効にする。', '損失の多いネットワークのモバイルアプリが HTTP/3 で速く感じる理由を説明する。'],
      interview: [
        { q: 'head-of-line blocking とは何で、どのバージョンで起きますか?', a: '一つの遅れがその後ろのものを止めることです。HTTP/1.1 では接続ごと (リクエストがレスポンスを待つ)、HTTP/2 では TCP の層 (1 個の損失ですべてのストリームが止まる) で起きます。HTTP/3 は QUIC のストリームが独立しているので TCP の部分を避けられます。' },
        { q: 'HTTP/3 はなぜ UDP を使うのですか?', a: 'TCP は OS や中間装置に組み込まれていて変えにくいからです。QUIC を UDP の上に作れば、ストリームごとの信頼性、組み込みの TLS、速い接続準備をユーザー空間で実現できます。' }
      ]
    },
    'curl-timing': {
      facts: [
        ['time_namelookup', '開始 → 名前の解決まで'],
        ['time_connect', '開始 → TCP 接続まで (namelookup を引くと ≈ 1 RTT)'],
        ['time_appconnect', '開始 → TLS 完了まで (connect を引くと ≈ TLS ハンドシェイク)'],
        ['time_starttransfer', '開始 → 最初のレスポンスのバイトまで (TTFB)。appconnect を引くと ≈ サーバーの時間 + 1 RTT'],
        ['フォーマットファイル', '<code>-w "@fmt"</code> は fmt という名前のファイルから出力形式を読む。<code>-w "%{time_total}\\n"</code> のように直接書いてもよい']
      ],
      pitfalls: ['1 回だけ測る: 何回か実行してばらつきを見る。', '「サーバー」の段階にもリクエストと最初のバイトの 1 往復が含まれることを忘れる。', '段階ごとの数字なしに、ブラウザーの体感でネットワークのせいにする。'],
      uses: ['障害チケットに段階ごとの時間を添える。', '二つのリージョンからの時間を比べ、ネットワークの問題かアプリの問題かを見分ける。', 'TTFB をダッシュボードに記録する cron ジョブ。'],
      interview: [
        { q: 'TTFB は 900 ms なのに接続時間は 30 ms です。どこを見ますか?', a: 'サーバー側です: アプリ、データベース、その先の呼び出し。ネットワークの往復は小さいので、900 ms のほとんどは処理時間です。' },
        { q: 'curl の時間から RTT を見積もるには?', a: 'time_connect から time_namelookup を引くと TCP ハンドシェイクの時間で、ほぼ 1 往復です。' }
      ]
    },
    'nat-firewall': {
      facts: [
        ['SNAT / PAT', '多くのプライベートなホストが一つのパブリック IP を共有する。ルーターはポートで接続を見分ける'],
        ['conntrack', 'NAT とステートフルなフィルタリングが使う Linux のコネクション追跡テーブル (<code>conntrack -L</code>)'],
        ['セキュリティグループ', 'ステートフル (返事は自動で許可)。AWS のネットワーク ACL はステートレスなので、戻りのポートも許可が必要'],
        ['アイドルタイムアウト', 'NAT のエントリはアイドルで消える。AWS の NAT ゲートウェイは 350 秒アイドルの TCP 接続を切る'],
        ['CGNAT', 'キャリアグレード NAT: モバイルや一部の家庭向け ISP は多くの顧客を共有アドレスの後ろに置く (100.64.0.0/10)']
      ],
      pitfalls: ['「ちょっとだけ」SSH を 0.0.0.0/0 に開ける。', '長くアイドルな接続 (データベース、WebSocket) が、キープアライブなしで NAT の後ろで切れる。', 'ステートレスな ACL で戻りのポートを忘れ、返事が止められる。'],
      uses: ['NAT ゲートウェイでプライベートサブネットにインターネットへの出口を与える。', '最小権限のセキュリティグループの規則を書く。', '「数分アイドルのあと接続が止まる」を調べる。'],
      interview: [
        { q: '何千台もの機器が一つのパブリック IP を共有できるのはなぜですか?', a: 'ポートアドレス変換です。NAT 装置は各接続の送信元をパブリック IP と一意のポートに書き換え、返事を戻すためのテーブルを持ちます。' },
        { q: 'ステートフルとステートレスのファイアウォールの違いは何ですか?', a: 'ステートフルなファイアウォールは接続を追跡し、戻りの通信を自動で許可します。ステートレスなものはパケットを一つずつ単独で調べるので、規則で両方向を明示的に許可する必要があります。' }
      ]
    }
  });
})();
