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
    [1, 'blue', '<b>ClientHello</b> TLS 1.3 · SNI · 鍵共有 · ALPN'],
    [0, 'purple', '<b>ServerHello</b> 鍵共有 · AES-128-GCM'],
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
  var T_RT = ['', '1 往復 · 40 ms', '1 往復 · 40 ms', '2 往復 · 80 ms', '2 往復 · 80 ms',
    '2 往復 · 80 ms', '3 往復 · 120 ms', '3 往復 · 120 ms', '3 往復 · 120 ms', '3 往復 · 120 ms'];
  var T_CHAIN = [
    ['shop.example', 'server certificate', '✓ 名前と有効期間 OK'],
    ['Kite Issuing CA', 'intermediate', '✓ サーバー証明書に署名'],
    ['Kite Root CA', 'root', '✓ 信頼ストアにあり']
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
    if (k === 4) tSend(a, 3, '🔒 証明書');
    if (k === 6) { tSend(a, 4, '🔒 GET', 'ok'); a.later(800, function () { tSend(a, 5, '🔒 200', 'ok'); }); }
  };

  S.push({
    level: 'adv', id: 'tls-handshake', title: 'TLS と HTTPS ハンドシェイク', pillar: 'セキュリティ', file: 'tls.sh', lang: 'shell',
    tag: 'HTTPS リクエストの前に、ブラウザとサーバーは<b>鍵</b>に合意し、ブラウザはサーバーの<b>証明書チェーン</b>を確認します。TLS 1.3 はこれを<b>1 往復</b>で行います。',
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
      I(T + 'cl', 20, 20, '<div class="hd">ブラウザ</div><small>クライアント</small>', { w: 150, h: 58, cls: 'card blue thw-a-actor hidden' }) +
      I(T + 'sv', 630, 20, '<div class="hd">shop.example</div><small>サーバー · ポート 443</small>', { w: 150, h: 58, cls: 'card purple thw-a-actor hidden' }) +
      I(T + 'rtt', 260, 36, '–', { w: 280, cls: 'thw-a-chip hidden' }) +
      I(T + 'plain', 180, T_Y(0), '<b>GET /account</b> Cookie: sid=8f2c… <small>平文</small> <i class="thw-a-ar">→</i>', { w: 440, h: 32, cls: 'thw-a-msg red hidden' }) +
      T_MSG.map(function (m, i) { return tMsg(T + 'm' + i, i, m[0], m[1], m[2]); }).join('') +
      I(T + 'spy', 20, 336, '<span>経路上の誰でも（カフェの Wi-Fi、プロキシ、ISP）この Cookie を<b>読み</b>、ページを<b>書き換える</b>ことさえできます。</span>', { w: 760, h: 58, cls: 'thw-a-note red hidden' }) +
      I(T + 'sni', 20, 336, '<span><b>SNI</b> はサイト名を伝えるので、1 つの IP アドレスで多くの証明書を使い分けられます。<b>ALPN</b> は h2 と http/1.1 を提示し、サーバーが選びます。</span>', { w: 760, h: 58, cls: 'thw-a-note blue hidden' }) +
      I(T + 'kx', 20, 336, '<span>双方が送るのは<b>公開</b>の鍵共有だけです。2 つの値から両者が同じ秘密を計算し、秘密そのものはネットワークを通りません。</span>', { w: 760, h: 58, cls: 'thw-a-note purple hidden' }) +
      T_CHAIN.map(function (c, i) {
        return I(T + 'c' + i, 20 + i * 262, 338, '<b>' + c[0] + '</b><small id="' + T + 'c' + i + 's">' + c[1] + '</small>', { w: 240, h: 56, cls: 'card amber thw-a-cert hidden' });
      }).join('') +
      tLine(T + 'tl0', 338, 'TLS 1.3', T13) + tLine(T + 'tl1', 370, 'TLS 1.2', T12) +
      I(T + 'zr', 20, 336, '<span><b>0-RTT:</b> 再訪したブラウザは最初の送信でリクエストを送れます。攻撃者に<b>リプレイ</b>されうるので、GET のような安全なリクエストだけを受け付けます。</span>', { w: 760, h: 58, cls: 'thw-a-note purple hidden' }) +
      I(T + 'hs', 20, 336, '<span><b>HSTS:</b> max-age=31536000 = 365 日。その間ブラウザは、このサイトへの http:// リンクを送信前にすべて https:// に変えます。</span>', { w: 760, h: 58, cls: 'thw-a-note green hidden' }) +
      moral(T + 'moral', 'TLS：鍵は 1 往復で、身元は証明書チェーンで、HSTS で HTTPS に留まる'),
    steps: steps(tRender, [
      [[0, 1, 2], '平文の <b>http://</b> はすべてのバイトを読める形で送ります。経路上の誰でもセッション Cookie を読んだり、ページを書き換えたりできます。<b>TLS</b> は暗号化・改ざん検知・サーバーの身元証明を加えます。'],
      [3, 'HTTPS も最初は HTTP と同じく <b>TCP ハンドシェイク</b>（SYN、SYN-ACK、ACK）で 1 往復かかります。往復時間が 40 ms なら、最初の TLS のバイトまで 40 ms です。'],
      [4, 'ブラウザは <b>ClientHello</b> を送ります。対応する TLS バージョンと暗号方式、<b>SNI</b>（サイト名）、<b>ALPN</b>（希望する HTTP バージョン）、そして自分の<b>鍵共有</b>です。'],
      [5, 'サーバーは <b>ServerHello</b> で、選んだ暗号方式と自分の鍵共有を返します。両者は 2 つの値を混ぜて（Diffie-Hellman）<b>同じ秘密</b>を作ります。ここから先はすべて暗号化されます。'],
      [[6, 7, 8, 9], '同じ送信の中で、サーバーは自分の<b>証明書</b>とそれに署名した中間 CA の証明書を送り、続いて <b>CertificateVerify</b>（秘密鍵で作った署名）と <b>Finished</b> を送ります。'],
      [[7, 8, 13], 'ブラウザはチェーンを確認します。名前が <b>shop.example</b> と一致し、有効期間内で、各証明書が次の証明書に署名され、ルートが<b>信頼ストア</b>にあること。CertificateVerify はサーバーが秘密鍵を持つ証拠です。'],
      [[9, 10, 11, 12], 'ブラウザは <b>Finished</b> と最初のリクエストを一緒に送ります。TLS 1.2 では 2 往復必要でしたが TLS 1.3 は <b>1</b> 往復なので、最初のレスポンスは 160 ms ではなく 120 ms で届きます。'],
      [14, '再訪したブラウザは保存した鍵で再開し、最初の送信で <b>0-RTT アーリーデータ</b>を送れます。このデータは<b>リプレイ</b>されうるため、サーバーはアーリーデータとしては安全で繰り返し可能なリクエスト（GET など）だけを受け付けるべきです。'],
      [[15, 16], 'レスポンスには <b>Strict-Transport-Security</b>（HSTS）が付いています。今後 365 日間、このブラウザは平文の http を試さず直接 https://shop.example に行くので、誰も暗号化を外せません。'],
      [[11, 12, 13], 'HTTPS = TCP + TLS + HTTP。各往復で何が得られるのか、そしてサイトを信頼する前にブラウザが何を確認するのかを押さえましょう。']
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
    if (k === 2) note(a, H + 'n', 'blue', '1 本の TCP 接続に多くの<b>ストリーム</b>。リクエストは奇数のストリーム ID（1、3、5 …）を使い、異なるストリームのフレームが回線を共有します。');
    if (k === 4) note(a, H + 'n', 'red', '失われた TCP パケットは、再送が届くまで後ろの<b>すべての</b>バイトを止めます。8 本のストリームすべてが待ち、150 → 200 ms。');
    if (k === 5) note(a, H + 'n', 'purple', '<b>QUIC</b> は UDP 上で動き、トランスポートと TLS 1.3 のハンドシェイクを同時に行います。<b>1 往復</b>で準備完了です。');
    if (k === 6) note(a, H + 'n', 'green', 'QUIC は<b>ストリームごと</b>に順序を守ります。損失で遅れるのはストリーム 3 だけ（150 ms）。他の 7 ファイルは 100 ms で完了します。');
    if (k === 7) note(a, H + 'n', 'amber', 'ClientHello の ALPN: <b>h2, http/1.1</b> → サーバーが h2 を選択。<br>レスポンスヘッダー <b>alt-svc: h3=":443"; ma=86400</b> → 次回は QUIC を試し、UDP がブロックされていれば TCP に戻ります。');
    if (k === 8) note(a, H + 'n', 'gray', 'HTTP/1.1 時代の工夫はやめましょう。ドメイン分割もスプライトも不要です。QUIC 接続は独自の<b>接続 ID</b> を持つので、Wi-Fi からモバイル回線に切り替わっても続きます。');
    hPaint(a, on);
  };

  S.push({
    level: 'adv', id: 'http2-http3', title: 'HTTP/2 & HTTP/3', pillar: 'プロトコル', file: 'versions.sh', lang: 'shell',
    tag: 'HTTP/2 は多くのリクエストを 1 本の接続上で交互に流れる<b>ストリーム</b>として送ります。HTTP/3 はそれを <b>QUIC</b> に移し、1 つのパケット損失がすべてのストリームを止めないようにします。',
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
      I(H + 'la', 20, H_ROWY.a, 'HTTP/1.1 · 1 接続', { w: 132, h: 26, cls: 'thw-a-lab hidden' }) +
      hBlk(H + 'a-hs', 0, 2, H_ROWY.a, 26, 'hs', 'TCP+TLS') +
      range(H_N).map(function (i) { return hBlk(H + 'a' + i, 2 + i, 1, H_ROWY.a, 26, H_TONE[i], H_FILE[i]); }).join('') +
      I(H + 'ar', hx(H1_END) + 6, H_ROWY.a + 3, H1_END * H_RTT + ' ms', { cls: 'thw-a-ms red hidden' }) +
      I(H + 'lb', 20, H_ROWY.b + 20, 'HTTP/1.1 · 6 接続', { w: 132, h: 26, cls: 'thw-a-lab hidden' }) +
      range(H_CONN).map(function (l) { return hBlk(H + 'b-hs' + l, 0, 2, H_ROWY.b + l * 11, 9, 'hs'); }).join('') +
      H6_SLOT.map(function (s, i) { return hBlk(H + 'b' + i, s[1], 1, H_ROWY.b + s[0] * 11, 9, H_TONE[i]); }).join('') +
      I(H + 'br', hx(H6_END) + 6, H_ROWY.b + 23, H6_END * H_RTT + ' ms', { cls: 'thw-a-ms amber hidden' }) +
      I(H + 'lc', 20, H_ROWY.c, 'HTTP/2 · 1 接続', { w: 132, h: 26, cls: 'thw-a-lab hidden' }) +
      hBlk(H + 'c-hs', 0, 2, H_ROWY.c, 26, 'hs', 'TCP+TLS') +
      hBlk(H + 'c-d', 2, 1, H_ROWY.c, 26, 'thw-a-sliv', hSliv()) +
      hBlk(H + 'c-w', 3, 1, H_ROWY.c, 26, '待ち', '待ち') +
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
      moral(H + 'moral', 'HTTP/2 は接続を 1 本に共有し、HTTP/3 は 1 つのパケット損失で全ストリームが止まるのも防ぐ'),
    steps: steps(hRender, [
      [[0, 1, 2, 4], 'ページには<b>小さなファイルが 8 個</b>必要で、1 往復は 50 ms です。HTTP/1.1 は 1 接続につき 1 リクエストを送り、レスポンス全体を受け取ってから次を送ります。準備 2 往復 + 8 = <b>500 ms</b>。'],
      [5, 'ブラウザはホストごとに<b>最大 6 本の接続</b>を開いてこれを回避します。速くはなります（200 ms）が、接続ごとに TCP と TLS のハンドシェイクとスロースタートがかかり、ファイル G と H はまだ順番待ちです。'],
      [[6, 7, 8], '<b>HTTP/2</b> は 1 本の接続で多くの<b>ストリーム</b>を使います。8 つのリクエストを一度に送り、各メッセージはストリーム ID 付きのバイナリ<b>フレーム</b>（HEADERS、DATA）に分割され、交互に流れます。<b>150 ms</b>。'],
      [9, 'ヘッダーは毎回繰り返されます（cookie、user-agent、accept…）。<b>HPACK</b> は送信済みヘッダーの表を持ち、繰り返しは短い番号になります。この例では 4,160 バイトのヘッダーが 348 バイトに縮みます。'],
      [10, 'ただし TCP は順序付きの 1 本のバイト列です。1 つのパケットが<b>失われる</b>と後続のバイトはすべて再送を待つため、データがすでに届いたストリームも含めて<b>すべて</b>が止まります。先頭ブロッキング（HOL）が TCP の中に移っただけです。200 ms。'],
      [[11, 12, 13], '<b>HTTP/3</b> は UDP 上の <b>QUIC</b> で動きます。QUIC は TLS 1.3 を自分のハンドシェイクに組み込んでいるので、接続と鍵が <b>1 往復</b>でそろいます。8 ファイルすべてで 100 ms。'],
      [14, 'QUIC はバイトの順序を<b>ストリームごと</b>に守ります。同じパケット損失でも遅れるのはストリーム 3 だけ（150 ms）で、他の 7 ファイルは 100 ms で完了します。'],
      [[3, 15, 16, 17, 18], 'ブラウザはどう選ぶのでしょう。TLS の ClientHello の <b>ALPN</b> が h2 と http/1.1 を提示し、サーバーが 1 つを選びます。HTTP/3 は <b>Alt-Svc</b> ヘッダー（または DNS の HTTPS レコード）で告知され、ブラウザは次回 QUIC を試し、UDP がブロックされていれば TCP に戻ります。'],
      [13, 'ドメイン分割や画像スプライトのような HTTP/1.1 時代の工夫は、もう役に立ちません。QUIC 接続は IP とポートではなく<b>接続 ID</b> で識別されるので、Wi-Fi からモバイル回線への切り替えでも続けられます。'],
      [[6, 11], 'メソッド、ヘッダー、ステータスコードの意味はどのバージョンでも同じです。変わるのはバイトの運び方だけです。']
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
  var C_USER = [['東京', 'Yui のスマホ'], ['大阪', 'Ken のノート PC'], ['シドニー', 'Mia のタブレット']];
  var C_POP = [['edge NRT', '東京 PoP'], ['edge KIX', '大阪 PoP'], ['edge SYD', 'シドニー PoP']];
  var C_UY = [60, 150, 240];
  var cItems = [C + 'org', C + 'sh', C + 'L', C + 'R', C + 'moral']
    .concat(range(C_POPS).map(function (i) { return C + 'u' + i; }))
    .concat(range(C_POPS).map(function (i) { return C + 'p' + i; }));
  var cWires = [C + 'direct', C + 'so'].concat(range(C_POPS).map(function (i) { return C + 'up' + i; }))
    .concat(range(C_POPS).map(function (i) { return C + 'po' + i; })).concat(range(C_POPS).map(function (i) { return C + 'ps' + i; }));
  var cPaint = painter(cItems, cWires);
  var cAll = function (p) { return range(C_POPS).map(function (i) { return C + p + i; }); };
  var C_BARS = [
    cBar('CDN なし', C_NO, 'red'),
    cBar('CDN なし', C_NO, 'red') + cBar('edge MISS', C_MISS, 'amber'),
    cBar('CDN なし', C_NO, 'red') + cBar('edge MISS', C_MISS, 'amber') + cBar('edge HIT', C_HIT, 'green')
  ];
  var cRender = function (a, k) {
    var on = [C + 'org', C + 'u0', C + 'L', C + 'R'], w = [];
    var popState = ['空', '空', '空'];
    a.rm(C + 'p0', 'glow');
    tone(a, C + 'org', 'purple');
    a.text(C + 'orgs', 'アプリサーバー');
    if (k === 0) w.push(C + 'direct');
    if (k >= 1) { on = on.concat(cAll('u'), cAll('p')); w = w.concat(cAll('up')); }
    if (k >= 2 && k !== 7 && k !== 9) { w.push(C + 'po0'); popState[0] = 'キャッシュ: /sale'; }
    if (k === 3) a.add(C + 'p0', 'glow');
    if (k === 7 || k === 9) {
      on.push(C + 'sh'); w = w.concat(cAll('ps'), [C + 'so']);
      popState = ['ミス → シールド', 'ミス → シールド', 'ミス → シールド'];
      a.text(C + 'orgs', 'リクエスト: 1');
      tone(a, C + 'org', 'green');
    }
    if (k === 8) popState = ['パージ済み: /index.html', 'パージ済み: /index.html', 'パージ済み: /index.html'];
    popState.forEach(function (s, i) { a.text(C + 'p' + i + 's', s); });
    if (k === 0) { note(a, C + 'L', 'red', '東京 → フランクフルト: 1 往復 <b>240 ms</b> × 3（TCP、TLS、HTTP）+ サーバー 60 ms = <b>780 ms</b>。'); a.text(C + 'Rt', C_BARS[0]); }
    if (k === 1) { note(a, C + 'L', 'blue', 'DNS（またはエニーキャスト）が各訪問者を<b>最寄りの PoP</b> に送ります。TLS はエッジで終端: 3 往復 × 8 ms = 24 ms。'); a.text(C + 'Rt', C_BARS[0]); }
    if (k === 2) { note(a, C + 'L', 'amber', '<code>age: 0</code> · <code>x-cache: MISS</code><br>エッジがオリジンから取得し（230 ms）、コピーを保存します。'); a.text(C + 'Rt', C_BARS[1]); }
    if (k === 3) { note(a, C + 'L', 'green', '<code>age: 37</code> · <code>x-cache: HIT</code><br>次の東京の訪問者は 8 ms 先の保存済みコピーを受け取ります。'); a.text(C + 'Rt', C_BARS[2]); }
    if (k === 4) { note(a, C + 'L', 'blue', '<code>max-age=60</code> → ブラウザは 60 秒保持<br><code>s-maxage=600</code> → 共有キャッシュ（CDN）は 600 秒'); a.text(C + 'Rt', '<span class="thw-a-pad"><code>private</code> または <code>no-store</code> → エッジは保存しません。個人データを含むページに使います。</span>'); }
    if (k === 5) {
      note(a, C + 'L', 'amber', '<code>/sale</code> → HIT<br><code>/sale?utm_source=mail</code> → MISS（新しいキー）<br><code>/sale?utm_source=line</code> → MISS（新しいキー）');
      a.text(C + 'Rt', '<span class="thw-a-pad">キャッシュキー = ホスト + パス + クエリ。トラッキング用パラメーターはキーから外し、<b>Vary</b> は本当にレスポンスを変えるヘッダーだけにします。</span>');
    }
    if (k === 6) {
      note(a, C + 'L', 'green', '<b>ヒット率 95%:</b> 950 ヒット × 26 ms + 50 ミス × 314 ms → 平均 <b>40.4 ms</b>。');
      a.text(C + 'Rt', '<span class="thw-a-pad">オリジンが処理するのは <b>1,000 件中 50 件</b>だけ。ヒット率が 1 ポイント上がるごとにオリジンの負荷が減ります。</span>');
    }
    if (k === 7 || k === 9) {
      note(a, C + 'L', 'amber', 'リリース日: 3 つの PoP が同時にミス。シールドがなければオリジンに 3 リクエスト（PoP が 40 なら 40）。');
      a.text(C + 'Rt', '<span class="thw-a-pad"><b>オリジンシールド</b>があると、PoP はまず 1 つの中間キャッシュに問い合わせます。オリジンへは <b>1</b> リクエストだけです。</span>');
    }
    if (k === 8) {
      note(a, C + 'L', 'purple', 'デプロイ後: <code>/index.html</code> を URL やタグで<b>パージ</b>します。数秒ですべての PoP に届きます。');
      a.text(C + 'Rt', '<span class="thw-a-pad">フィンガープリント付きファイル（<code>app.3f9c1e.js</code>）はパージ不要: <code>max-age=31536000, immutable</code> にして、新しいビルドには新しい名前を付けます。</span>');
    }
    if (k === 9) on.push(C + 'moral');
    cPaint(a, on, w);
    if (k === 0) a.send(C + 'u0', C + 'org', 'GET /sale', 'bad');
    if (k === 2) { a.send(C + 'u0', C + 'p0', 'GET'); a.later(700, function () { a.send(C + 'p0', C + 'org', 'MISS'); }); }
    if (k === 3) a.send(C + 'p0', C + 'u0', 'HIT', 'ok');
    if (k === 7) { range(C_POPS).forEach(function (i) { a.send(C + 'p' + i, C + 'sh', 'MISS'); }); a.later(800, function () { a.send(C + 'sh', C + 'org', '1×', 'ok'); }); }
  };

  S.push({
    level: 'adv', id: 'cdn-edge', title: 'CDN とエッジ', pillar: '配信', file: 'cdn.sh', lang: 'shell',
    tag: 'CDN はレスポンスのコピーをユーザーの近くの<b>エッジ PoP</b> に置きます。<b>ヒット</b>は数 ms 先から返され、<b>ミス</b>だけがオリジンまで行きます。',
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
          I(C + 'p' + i, 250, C_UY[i], '<div class="hd">' + C_POP[i][0] + '</div><small id="' + C + 'p' + i + 's">空</small>', { w: 150, h: 52, cls: 'card green thw-a-actor hidden' });
      }).join('') +
      I(C + 'sh', 450, 150, '<div class="hd">シールド</div><small>中間キャッシュ</small>', { w: 140, h: 52, cls: 'card amber thw-a-actor hidden' }) +
      I(C + 'org', 630, 150, '<div class="hd">オリジン</div><small>フランクフルト</small><small id="' + C + 'orgs">アプリサーバー</small>', { w: 150, h: 66, cls: 'card purple thw-a-actor hidden' }) +
      noteBox(C + 'L', 20, 304, 370, 92) +
      I(C + 'R', 410, 304, '<div id="' + C + 'Rt"></div>', { w: 370, h: 92, cls: 'thw-a-rbox hidden' }) +
      moral(C + 'moral', 'エッジから配信し、キャッシュキーをきれいに保ち、オリジンを守る'),
    steps: steps(cRender, [
      [[0, 1], 'Hanami Games のオリジンはフランクフルトにあります。東京の Yui にとって 1 往復は約 <b>240 ms</b>、新しい HTTPS 接続にはそれが 3 回必要で、ページが届くまで <b>780 ms</b> かかります。'],
      [0, '<b>CDN</b> は多くの都市にエッジサーバー（PoP）を置きます。DNS やエニーキャストが各訪問者を<b>最寄り</b>の PoP に振り分け、TLS 接続はそこで終わります。240 ms ではなく 8 ms 先です。'],
      [[2, 3, 4, 5], '<b>/sale</b> への最初のリクエストは <b>MISS</b> です。エッジは確立済みの接続でオリジンに転送し、レスポンスを返して（314 ms）コピーを保存します。'],
      [[6, 7, 8], '次の東京の訪問者は <b>HIT</b>。コピーがエッジから直接 <b>26 ms</b> で届きます。<b>Age</b> ヘッダーは、そのコピーが何秒キャッシュされているかを示します。'],
      [3, '何を、どれだけの間キャッシュしてよいかは <b>Cache-Control</b> で決まります。<b>s-maxage</b> は CDN のような共有キャッシュだけに効き、<b>private</b> や <b>no-store</b> は個人向けページをエッジに置かせません。'],
      [[9, 10], 'エッジは<b>キャッシュキー</b>でコピーを探します。既定ではホスト、パス、クエリ文字列です。トラッキング用パラメーターが増えるたびに新しいキーとミスが生まれるので、キーから取り除きます。'],
      [11, '<b>ヒット率</b> 95% なら平均応答は <b>40.4 ms</b>、オリジンに届くのは 1,000 件中 50 件だけです。'],
      [12, 'リリース日にはすべての PoP が同時にミスします。<b>オリジンシールド</b>は PoP が最初に問い合わせる中間キャッシュで、オリジンが答えるのは PoP ごとではなくオブジェクトごとに<b>1 回</b>になります。'],
      [[13, 14, 15, 16], '内容が変わったら、URL やタグですべての PoP から<b>パージ</b>します。静的ファイルならさらに良い方法があります。名前にコンテンツハッシュを入れ、<b>immutable</b> で 1 年キャッシュし、ビルドごとに新しい URL を使います。'],
      [[3, 11, 12], 'CDN は世界中に借りるキャッシュです。何を保存させるか、何をもって 2 つのリクエストを同じとみなすか、どう消すかを設計しましょう。']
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
  var R_LAB = [['html', 'index.html'], ['parse', 'パーサー'], ['css', 'style.css'], ['js', 'app.js'], ['hero', 'hero.jpg']];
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
    a.text(R + 'cssomt', k === 1 || k === 2 ? '読み込み中…' : '.hero { … }<br>h1 { … }');
    [R + 'rt', R + 'lay', R + 'pt', R + 'cp'].forEach(function (id) { tone(a, id, k >= 4 ? 'green' : 'gray'); });
    if (k >= 4) a.rm(R + 'ph-t', 'thw-a-off'); else a.add(R + 'ph-t', 'thw-a-off');
    if (k >= 5) a.rm(R + 'ph-h', 'thw-a-off'); else a.add(R + 'ph-h', 'thw-a-off');
    a.text(R + 'fcpl', 'FCP ' + D.fcp);
    a.text(R + 'lcpl', 'LCP ' + comma(D.lcp));
    if (k === 0) note(a, R + 'n', 'gray', 'バイト → トークン → <b>DOM</b> ノード。ファイルの残りはまだダウンロード中です。');
    if (k === 1) note(a, R + 'n', 'amber', '<b>CSS はレンダリングをブロック:</b> CSSOM ができるまで描画しません。');
    if (k === 2) note(a, R + 'n', 'red', '<b>通常のスクリプトはパーサーをブロック:</b> app.js のダウンロードと実行を待ちます（140 → 560 ms）。');
    if (k === 3) note(a, R + 'n', 'red', 'ヒーロー画像は app.js の実行後にしか存在しないので、ダウンロード開始は <b>560 ms</b>。');
    if (k === 4) note(a, R + 'n', 'green', 'DOM + CSSOM → レンダーツリー → レイアウト → ペイント → 合成: 最初の文字が画面に。');
    if (k === 5) note(a, R + 'n', 'blue', '表示領域で最大の要素が <b>1,110 ms</b> に描画されます。');
    if (k === 6) note(a, R + 'n', 'green', '<b>defer:</b> 並行してダウンロードし、解析後に順番どおり実行。パーサーは 320 ms で完了。');
    if (k === 7) note(a, R + 'n', 'green', '<b>preload</b> + fetchpriority="high": ヒーローは 130 ms に開始し、app.js が求める前に準備完了。');
    if (k === 8) note(a, R + 'n', 'purple', '次は: 小さなクリティカル CSS をインライン化し、低速スマホ相当のスロットリングで測定。');
    if (k === 9) note(a, R + 'n', 'purple', 'HTML 2 行で: <b>FCP −140 ms</b>、<b>LCP −430 ms</b>。');
    on.push(R + 'n');
    if (k >= 5) a.text(R + 'met', k <= 7 ? '<b>現在</b> FCP ' + D.fcp + ' ms · LCP ' + comma(D.lcp) + ' ms' :
      '<b>前</b> FCP 620 ms · LCP 1,110 ms<br><b>後</b> FCP 480 ms · LCP 680 ms');
    if (k === 9) on.push(R + 'moral');
    rPaint(a, on);
  };
  if (R_B.fcp - R_A.fcp !== 140 || R_B.lcp - R_A.lcp !== 430) throw new Error('critical-path: deltas');

  S.push({
    level: 'adv', id: 'critical-path', title: 'ブラウザがページを描画するまで', pillar: 'パフォーマンス', file: 'index.html', lang: 'shell',
    tag: '<b>クリティカルレンダリングパス</b>: HTML → DOM、CSS → CSSOM、レンダーツリー → レイアウト → ペイント。最初の描画を<b>ブロック</b>するものと、最大の要素を<b>遅らせる</b>ものを見つけます。',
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
      I(R + 'rt', 640, 148, 'レンダーツリー', { w: 140, cls: 'card gray thw-a-pipe hidden' }) +
      I(R + 'lay', 640, 188, 'レイアウト', { w: 140, cls: 'card gray thw-a-pipe hidden' }) +
      I(R + 'pt', 500, 228, 'ペイント', { w: 130, cls: 'card gray thw-a-pipe hidden' }) +
      I(R + 'cp', 640, 228, '合成', { w: 140, cls: 'card gray thw-a-pipe hidden' }) +
      I(R + 'ph', 500, 268, '<div class="thw-a-ph-t thw-a-off" id="' + R + 'ph-t"><b>冬のセール</b><i></i><i></i></div>' +
        '<div class="thw-a-ph-h thw-a-off" id="' + R + 'ph-h">hero.jpg</div>', { w: 280, h: 122, cls: 'thw-a-phone hidden' }) +
      moral(R + 'moral', '最初の描画のブロックを外し、最大の画像はできるだけ早く読み込み始める'),
    steps: steps(rRender, [
      [[0, 1, 5], 'HTML は少しずつ届き、ブラウザはファイル全体を待ちません。<b>パーサー</b>はバイトが届くそばからタグを <b>DOM</b> ノードに変えていきます。'],
      [2, '120 ms でパーサーはスタイルシートのリンクに出会い、<b>style.css</b> をリクエストします。CSS は<b>レンダリングブロッキング</b>です。CSSOM ができるまで何も描画しないので、スタイルなしの画面がちらつくことはありません。'],
      [3, '140 ms で通常の <b>&lt;script src&gt;</b> に出会います。スクリプトはページを変えうるので、パーサーは app.js のダウンロードと実行が終わるまで<b>止まります</b>。140 から 560 ms までブロック。'],
      [[3, 7, 8], 'app.js がカルーセルを組み立て、そこで初めて <b>hero.jpg</b> を追加します。プリロードスキャナーは HTML を先読みしますが、JavaScript だけが作る画像は見えないため、最大の画像は 560 ms に開始します。'],
      [6, 'DOM と CSSOM がそろうと、ブラウザは<b>レンダーツリー</b>（表示されるノードとそのスタイル）を作り、<b>レイアウト</b>（サイズと位置）を計算し、<b>ペイント</b>して合成します。最初の文字が表示: <b>FCP 620 ms</b>。'],
      [[7, 8], 'ヒーロー画像は 1,060 ms に届き、1,110 ms に描画されます。表示領域で最大の要素なので <b>LCP = 1,110 ms</b>。ページが使えそうに見える瞬間です。'],
      [13, '修正 1: <b>defer</b>。defer 付きスクリプトは並行してダウンロードされ、解析後に順番どおり実行されます（<b>async</b> は届きしだい順不同で実行）。パーサーは 320 ms で終わり、FCP は <b>480 ms</b> に下がります。'],
      [[11, 12], '修正 2: fetchpriority="high" でヒーローを <b>preload</b>。ダウンロードが head から 130 ms に始まるので、app.js が画像を挿入するときにはもう届いています。<b>LCP 680 ms</b>。'],
      [[14, 15], 'HTML 2 行で FCP 620 → 480 ms、LCP 1,110 → 680 ms。次は小さなクリティカル CSS をインライン化し、DevTools（Performance パネル、ネットワークスロットリング）で低速スマホを想定して測定します。'],
      [[10, 11, 12, 13], 'ページの読み込みはすべてクリティカルパスとして読みましょう。何が最初の描画をブロックし、何が最大の要素を遅らせているのか。']
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tls-handshake': {
      facts: [
        ['TLS', 'Transport Layer Security: HTTP の下で暗号化・完全性・サーバー認証を提供（HTTPS = TLS 上の HTTP）'],
        ['SNI', 'Server Name Indication: ClientHello に入るホスト名。1 つの IP アドレスで多くの証明書を使い分けられる'],
        ['鍵共有（key share）', '双方の公開 (EC)DHE 値。両者が同じ秘密を導き、接続ごとの新しい鍵が前方秘匿性を与える'],
        ['証明書チェーン', 'サーバー（リーフ）証明書 → 中間 CA → 信頼ストアのルート CA。サーバーはリーフ + 中間証明書を送る'],
        ['TLS 1.3', 'フルハンドシェイクは 1 往復、AEAD 暗号のみ、RSA 鍵交換は廃止。再開時は 0-RTT'],
        ['HSTS', 'Strict-Transport-Security: max-age=… の秒数の間、そのホストには HTTPS だけを使わせる'],
        ['ECH', 'Encrypted Client Hello: SNI もネットワークから隠す新しい拡張']
      ],
      pitfalls: [
        '中間証明書を送らない: 自分で補うクライアントもあるが、「unable to get local issuer certificate」で失敗するものもある。',
        '証明書の期限切れ。更新を自動化し（例: ACME）、期限の数週間前にアラートを出す。',
        'すべてのサブドメインが HTTPS に対応する前に includeSubDomains 付きで HSTS を有効にする。',
        '冪等でないリクエスト（POST）を 0-RTT アーリーデータとして受け付ける: リプレイされうる。'
      ],
      uses: [
        '<code>openssl s_client -connect host:443 -servername host</code> でプロトコル、暗号方式、サーバーが送るチェーンを確認できる。',
        '<code>curl -v</code> は TLS バージョン、ALPN の結果、証明書の詳細を表示する。',
        'ロードバランサーや CDN はエッジで TLS を終端し、多くのサイトの証明書を保持する。'
      ],
      interview: [
        { q: 'TLS は何をもたらしますか？', a: '機密性（暗号化）、完全性（改ざんの検知）、そして証明書チェーンによるサーバーの認証です。' },
        { q: 'TLS 1.3 はなぜ TLS 1.2 より速いのですか？', a: 'クライアントが ClientHello で鍵共有を送るので、2 往復ではなく 1 往復で鍵が合意されます。再開時は 0-RTT データも送れます。' },
        { q: 'SNI は何のためにありますか？', a: '暗号化が始まる前に、クライアントが求めるホスト名をサーバーに伝えます。これで共有 IP アドレスでも正しい証明書を提示できます。' }
      ]
    },
    'http2-http3': {
      facts: [
        ['HTTP/1.1', 'テキストのプロトコル。1 接続につき一度に 1 リクエスト。ブラウザはホストごとに最大約 6 接続を開く'],
        ['HTTP/2', 'バイナリフレーム、1 本の TCP 接続上で多数のストリームを多重化、HPACK ヘッダー圧縮'],
        ['ストリーム', '接続内の 1 回のリクエスト/レスポンスのやり取り。クライアント開始のストリームは奇数 ID'],
        ['TCP の先頭ブロッキング（HOL）', 'TCP はバイトを順番どおりに届けるため、1 つのパケット損失が HTTP/2 の全ストリームを遅らせる'],
        ['HTTP/3', 'QUIC（UDP）上の HTTP。TLS 1.3 を内蔵、ストリームごとの損失回復、QPACK ヘッダー圧縮'],
        ['ALPN / Alt-Svc', 'ALPN は TLS ハンドシェイク中に h2 か http/1.1 を選ぶ。Alt-Svc（または DNS の HTTPS レコード）が h3 を告知する']
      ],
      pitfalls: [
        'HTTP/1.1 向けの回避策（ドメイン分割、スプライト、巨大バンドル）を残し、キャッシュや優先度付けを悪くする。',
        'HTTP/3 が常に使えると思い込む: UDP をブロックするネットワークもあるので、TCP 上の HTTP/2 をフォールバックとして残す。',
        'HTTP/3 非対応の curl でテストする: <code>--http3</code> が失敗する。<code>curl -V</code> に HTTP3 があるか確認する。',
        '高速なオフィス回線だけで比較し、差が見えなくなる。パケット損失と高遅延の条件でもテストする。'
      ],
      uses: [
        '<code>curl -sI --http2 URL</code> と <code>-w \'%{http_version}\'</code> で使われたバージョンがわかる。',
        'DevTools の Network パネルには Protocol 列がある（http/1.1、h2、h3）。',
        'CDN やロードバランサーは、ブラウザとは HTTP/2・HTTP/3、オリジンとは HTTP/1.1 か HTTP/2 で話すことが多い。'
      ],
      interview: [
        { q: 'HTTP/2 の多重化はどんな問題を解決しますか？', a: 'HTTP/1.1 では 1 本の接続で一度に 1 リクエストしか運べません。HTTP/2 は 1 本の接続上で多くのストリームのフレームを交互に流すので、リクエストが互いの後ろで待たなくなります。' },
        { q: 'HTTP/2 がすでに多重化しているのに、なぜ HTTP/3 が必要だったのですか？', a: 'HTTP/2 はバイトを厳密に順番どおり届ける TCP の上で動くため、1 つのパケット損失で全ストリームが止まります。QUIC はストリームごとに損失を回復し、接続の確立も速くなります。' },
        { q: 'サーバーが HTTP/3 に対応していることを、ブラウザはどう知りますか？', a: 'Alt-Svc レスポンスヘッダーか DNS の HTTPS レコードからです。その後 QUIC を試し、失敗すれば TCP に戻ります。' }
      ]
    },
    'cdn-edge': {
      facts: [
        ['PoP', 'Point of presence: ユーザーの近くにある CDN のデータセンター。TLS を終端し、キャッシュしたコピーを返す'],
        ['ヒット / ミス', 'ヒット: エッジのキャッシュから返す。ミス: オリジンから取得する（通常は保存もする）'],
        ['s-maxage', '共有キャッシュだけに効く有効期間。そこでは max-age より優先される'],
        ['キャッシュキー', '2 つのリクエストを「同じ」とみなす基準。既定ではスキーム、ホスト、パス、クエリと Vary ヘッダー'],
        ['オリジンシールド', 'PoP とオリジンの間の中間キャッシュ。多くの PoP でのミスがオリジンには 1 回だけ届く'],
        ['パージ', '内容の変更後、URL・プレフィックス・タグでオブジェクトを全 PoP から消すこと']
      ],
      pitfalls: [
        '個人向けページをエッジにキャッシュする（<code>private</code> の付け忘れ）: ある利用者のデータが他人に表示される。',
        'マーケティング用パラメーターや <code>Vary: User-Agent</code> でキャッシュが何千ものキーに分かれる。',
        'デプロイのたびにすべてをパージし、オリジンにミスが殺到する。',
        '<code>x-cache</code> ヘッダーをどの CDN でも同じように読む: 名前も値もベンダーごとに違う。'
      ],
      uses: [
        'コンテンツハッシュ付きの名前と <code>max-age=31536000, immutable</code> を持つ静的アセット。',
        'HTML に短い <code>s-maxage</code> を付け、ブラウザが再検証する間もエッジがトラフィックの急増を吸収する。',
        'ヒット率とオリジントラフィックのダッシュボードで、リリース後のキャッシュキーの問題を見つける。'
      ],
      interview: [
        { q: 'キャッシュされていないリクエストまで CDN で速くなるのはなぜですか？', a: 'TCP と TLS が近くの PoP で終わるのでハンドシェイクは数 ms で済み、残る 1 回の長い往復にはエッジがオリジンへの確立済み接続を再利用するからです。' },
        { q: 'max-age と s-maxage の違いは何ですか？', a: 'max-age はブラウザを含むすべてのキャッシュに効き、s-maxage は CDN のような共有キャッシュだけに効いて、そこでは優先されます。' },
        { q: 'パージせずに新しい JavaScript バンドルを出すには？', a: 'ファイル名にコンテンツハッシュを入れ、immutable で 1 年キャッシュします。新しい HTML が新しい名前を指します。' }
      ]
    },
    'critical-path': {
      facts: [
        ['DOM / CSSOM', 'HTML と CSS から作られる木構造。最初の描画の前に両方が必要'],
        ['レンダリングブロッキング', 'head 内のスタイルシート: 読み込みと解析が終わるまでブラウザは描画しない'],
        ['パーサーブロッキング', 'defer/async のない従来の <code>&lt;script src&gt;</code> は、ダウンロードと実行が終わるまで HTML の解析を止める'],
        ['defer / async', 'defer: 解析後にドキュメント順で実行。async: ダウンロードしだい順不同で実行'],
        ['FCP', 'First Contentful Paint: 最初の文字や画像が描画された時点'],
        ['LCP', 'Largest Contentful Paint: 表示領域の最大要素が描画された時点。「良好」は 75 パーセンタイルで 2.5 秒以下（Core Web Vitals）'],
        ['プリロードスキャナー', 'HTML 内の URL を早めに見つける先読みパーサー。JavaScript が作るリソースや CSS に隠れたリソースは見えない']
      ],
      pitfalls: [
        'LCP 画像を遅延読み込みする（<code>loading="lazy"</code>）: 最も重要なダウンロードが遅れる。',
        'ヒーロー画像を JavaScript や CSS 背景から読み込み、プリロードスキャナーが見つけられない。',
        'ファイルをプリロードしすぎる: 帯域を奪い合い、重要なものが遅れて届く。',
        '高速なノート PC だけで測る: 中価格帯のスマホを使う実際の利用者の数値ははるかに大きい。'
      ],
      uses: [
        'DevTools の Performance パネルと Lighthouse で FCP、LCP、レンダリングをブロックするリソースがわかる。',
        'リアルユーザーモニタリングでページ種別ごとの 75 パーセンタイル LCP を報告する。',
        'スクリプトへの <code>defer</code> とヒーロー画像への <code>fetchpriority="high"</code> は、たいてい最も安い改善策。'
      ],
      interview: [
        { q: 'HTML が届いてから何が起きるか説明してください。', a: 'HTML を解析して DOM を作り、CSS を取得・解析して CSSOM を作り、ブロッキングスクリプトを実行し、DOM と CSSOM を合わせてレンダーツリーを作ってから、レイアウト、ペイント、合成を行います。' },
        { q: 'defer ではなく async を使うのはどんなときですか？', a: 'アナリティクスのように DOM や他のスクリプトに依存しない独立したスクリプトのときです。順序や完全な DOM が必要なら defer を使います。' },
        { q: '遅い LCP をどう改善しますか？', a: 'LCP 要素を特定し、HTML から見つけられるようにし、取得優先度を高くし、その前のレンダリングブロッキング処理を取り除き、小さくして CDN から配信します。' }
      ]
    }
  });
})();
