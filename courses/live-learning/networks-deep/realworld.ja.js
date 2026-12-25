/* Computer Networks Deep Dive track: Real-world lessons (level 'pro').
 * A DNS cutover to AWS Tokyo, a slow dashboard for Tokyo users, a missing intermediate certificate,
 * random 502s from an idle-timeout race. Stage is 800 x 450 px; step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (kit().paint shows exactly the listed items).
 * Every class and id starts with tnetworksde- (shared pieces in core.css, extras in realworld.css).
 * Numbers on stage come from the fixed data of each lesson, with checks that throw if they drift.
 * Sakura Mart, Hoshi Analytics, Kumo Pay and Minato Ride are fictional; all figures are examples. */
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
  /* ======================= 1. DNS cutover without downtime ======================= */
  (function () {
    var k = kit('tnetworksde-p1-'), P = k.P, B = k.B;
    var OLD_TTL = 86400, LOW_TTL = 300, LOWER_AHEAD_H = 48, FINAL_TTL = 3600;
    var OLD_IP = '192.0.2.10', NEW_IP = '203.0.113.50';
    var TICKS = ['T-48h', 'T-0', '+5 分', '+1 h', '+24 h', '+7 d'];
    var OLD_SHARE = [100, 100, 10, 2, 0, 0];               /* % of requests still at the old server (fictional) */
    if (LOWER_AHEAD_H * 3600 < OLD_TTL || OLD_SHARE[2] !== 10 || OLD_SHARE[3] !== 2) throw new Error('dns-cutover: data drifted');
    var html = svg() +
      TICKS.map(function (t, j) { return B('t' + j, 30 + j * 128, 16, t, { w: 112, cls: 'tnetworksde-tick gray hidden' }); }).join('') +
      B('old', 30, 80, '<div class="hd">古いデータセンター</div>' + OLD_IP + '<div class="tnetworksde-small">割合 <b id="tnetworksde-p1-os">100%</b></div>', { w: 210, cls: 'card gray hidden' }) +
      B('rec', 280, 80, '<div class="hd">shop.sakura-mart.example</div>' +
        '<div class="field"><i>A</i><b id="tnetworksde-p1-ip">' + OLD_IP + '</b></div><div class="field"><i>TTL</i><b id="tnetworksde-p1-ttl">' + OLD_TTL + '</b></div>', { w: 240, cls: 'card blue hidden' }) +
      B('new', 560, 80, '<div class="hd">AWS 東京</div>' + NEW_IP + '<div class="tnetworksde-small">割合 <b id="tnetworksde-p1-ns">0%</b></div>', { w: 220, cls: 'card gray hidden' }) +
      B('mt', 30, 206, '<div class="tnetworksde-split"><i id="tnetworksde-p1-mo">旧 100%</i><b id="tnetworksde-p1-mn">新 0%</b></div>', { w: 750, cls: 'hidden' }) +
      B('wrong', 30, 260, '<div class="hd">まずい計画</div><span class="tnetworksde-small">TTL 86400 のまま T-0 でレコードを変える: 古いサーバーを止めているのに、リゾルバーは古い IP を<b>最大 24 時間</b>持ち続ける。</span>', { w: 360, cls: 'card red hidden' }) +
      B('right', 410, 260, '<div class="hd">正しい計画</div><span class="tnetworksde-small" id="tnetworksde-p1-rt">-</span>', { w: 370, cls: 'card green hidden' }) +
      moral(k, '古い TTL 一つ分前に TTL を下げる · ログが静かになるまで古いサーバーを残す');
    k.reg(html);
    var at = function (a, n, ip, ttl, rightText) {
      for (var j = 0; j < TICKS.length; j++) k.tone(a, 't' + j, j === n ? 'blue' : (j < n ? 'green' : 'gray'));
      var o = n < 0 ? 100 : OLD_SHARE[n];
      a.text(P('os'), o + '%'); a.text(P('ns'), (100 - o) + '%');
      a.text(P('mo'), '旧 ' + o + '%'); a.text(P('mn'), '新 ' + (100 - o) + '%');
      a.css(P('mt'), '--old', o + '%');
      a.text(P('ip'), ip); a.text(P('ttl'), '' + ttl);
      k.tone(a, 'old', o > 0 ? 'amber' : 'gray'); k.tone(a, 'new', o < 100 ? 'green' : 'gray');
      if (rightText) a.text(P('rt'), rightText);
    };
    var TL = 't0 t1 t2 t3 t4 t5';
    var B0 = TL + ' old rec new mt';
    S.push({
      level: 'pro', id: 'dns-cutover', title: 'DNS の切り替えでサイトを移す', pillar: '移行', file: 'cutover.sh',
      tag: 'Sakura Mart (架空) は土曜の夜にネットショップを AWS 東京へ移します。計画の成否は一つの数字で決まります: <b>TTL</b> です。',
      code: [
        'dig +noall +answer shop.sakura-mart.example',
        '#  ... ' + OLD_TTL + ' IN A ' + OLD_IP + '  (old DC)',
        '# T-48h: TTL ' + OLD_TTL + ' -> ' + LOW_TTL,
        '# T-0 (Sat 02:00 JST): A -> ' + NEW_IP,
        'dig +short shop.sakura-mart.example @1.1.1.1',
        'dig +short shop.sakura-mart.example \\',
        '  @ns1.sakura-mart.example   # the source',
        '# old server log: +5m 10%  +1h 2%  +24h 0%',
        '# rollback = switch A back (TTL ' + LOW_TTL + ')',
        '# T+7d: TTL back to ' + FINAL_TTL
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'ショップは古いデータセンターから AWS 東京へ移ります。切り替えは最も静かな<b>土曜 02:00 JST</b>。今のレコードの TTL は <b>86400</b>、つまり 1 日です。', run: function (a) {
          k.paint(a, B0); at(a, -1, OLD_IP, OLD_TTL);
        }, wait: 4200 },
        { line: 1, say: 'つい考えがちな計画: T-0 で IP を変える。でも古い答えをキャッシュしたリゾルバーはどれも<b>最大 24 時間</b>それを持ち続け、そのユーザーは止めようとしているサーバーに行きます。', run: function (a) {
          k.paint(a, B0 + ' wrong'); at(a, -1, OLD_IP, OLD_TTL);
        }, wait: 4600 },
        { line: 2, say: '正しい計画は 2 日前に始まります: T-48h に TTL を <b>300 秒</b>に下げます。移行の前に古い 24 時間の答えがどこでも切れている必要があるので、少なくとも古い TTL 一つ分前に下げます。', run: function (a) {
          k.paint(a, B0 + ' wrong right'); at(a, 0, OLD_IP, LOW_TTL, '1. T-48h: TTL 86400 → 300、まる 1 日待つ');
        }, wait: 4800 },
        { line: 3, say: 'T-0: A レコードを <b>203.0.113.50</b> に切り替えます。まだ古いサーバーに来るユーザーがいるので、古いサーバーはデータを同期したまま動かし続けます。', run: function (a) {
          k.paint(a, B0 + ' right'); at(a, 1, NEW_IP, LOW_TTL, '2. T-0: A を変え、古いサーバーは動かしたまま');
        }, wait: 4200 },
        { line: 7, say: '5 分後、キャッシュが切れてリクエストの <b>90%</b> が東京に届きます。誰が残っているかは古いサーバーのアクセスログでわかります。', run: function (a) {
          k.paint(a, B0 + ' right'); at(a, 2, NEW_IP, LOW_TTL, '3. 両方のアクセスログを見る');
        }, wait: 4000 },
        { line: [4, 5, 6], say: '外から確かめます: 公開リゾルバーと<b>権威</b>サーバーに直接尋ねます。答えが違えば、まだ古い答えを持つキャッシュがあります。', run: function (a) {
          k.paint(a, B0 + ' right'); at(a, 2, NEW_IP, LOW_TTL, '4. 公開リゾルバーと元の答えを確認');
        }, wait: 4200 },
        { line: 7, say: '1 時間後も <b>2%</b> が残ります: TTL より長く答えを持つリゾルバーやアプリがあるからです。だからまだ古いサーバーは止めません。', run: function (a) {
          k.paint(a, B0 + ' right'); at(a, 3, NEW_IP, LOW_TTL, '5. ログが静かになるまで古いサーバーを残す');
        }, wait: 4200 },
        { line: 8, say: '東京が壊れたら、<b>切り戻し</b>は同じ操作を逆にするだけです。TTL 300 なら数分で効きます。始める前に書いておきます。', run: function (a) {
          k.paint(a, B0 + ' right'); at(a, 4, NEW_IP, LOW_TTL, '6. 切り戻し: A を古い IP に戻す、すぐ効く');
        }, wait: 4200 },
        { line: 9, say: '静かな 1 週間のあと、TTL を <b>3600</b> に戻します: 問い合わせが減り、短い DNS 障害もキャッシュで乗り切れます。', run: function (a) {
          k.paint(a, B0 + ' right'); at(a, 5, NEW_IP, FINAL_TTL, '7. T+7d: TTL を 3600 に戻し、古い DC を廃止');
        }, wait: 4000 },
        { line: 2, say: '計画全体は一行に収まります: <b>早めに下げ、切り替え、待ち、それから上げる</b>。', run: function (a) {
          k.paint(a, B0 + ' right moral'); at(a, 5, NEW_IP, FINAL_TTL, '7. T+7d: TTL を 3600 に戻し、古い DC を廃止');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Slow from Tokyo ======================= */
  (function () {
    var k = kit('tnetworksde-p2-'), P = k.P, B = k.B;
    var RTT = 150, RTT_JP = 8, SRV = 50, CALLS = 8, BATCH_SRV = 120;
    var OPT = [
      ['呼び出しごとに新しい接続', CALLS * (3 * RTT + SRV), 'red'],
      ['キープアライブ (再利用)', 2 * RTT + CALLS * (RTT + SRV), 'amber'],
      ['キープアライブ + まとめ', 2 * RTT + RTT + BATCH_SRV, 'green'],
      ['東京リージョン、キープアライブ', 2 * RTT_JP + CALLS * (RTT_JP + SRV), 'blue']
    ];
    if (OPT[0][1] !== 4000 || OPT[1][1] !== 1900 || OPT[2][1] !== 570 || OPT[3][1] !== 480) throw new Error('tokyo-latency: data drifted');
    var SC = 0.075;
    var html = svg(k.W('wp', 'M 190 60 Q 400 18 610 60')) +
      B('jp', 30, 50, '<div class="hd">東京のユーザー</div><span class="tnetworksde-small">小売の顧客</span>', { w: 160, cls: 'card blue hidden' }) +
      B('us', 610, 50, '<div class="hd">API · us-east-1</div><span class="tnetworksde-small">Hoshi Analytics</span>', { w: 170, cls: 'card purple hidden' }) +
      B('rtt', 300, 64, 'RTT <b>' + RTT + ' ms</b>', { cls: 'chip amber hidden' }) +
      OPT.map(function (o, j) {
        return B('n' + j, 30, 140 + j * 48, o[0], { w: 200, cls: 'tnetworksde-lane2 hidden' }) +
          B('b' + j, 240, 136 + j * 48, '<span class="tnetworksde-bar ' + o[2] + '" style="width:' + Math.max(64, Math.round(o[1] * SC)) + 'px;height:30px">' + o[1] + ' ms</span>', { cls: 'hidden' });
      }).join('') +
      B('math', 30, 334, '<span id="tnetworksde-p2-mt">-</span>', { cls: 'chip gray hidden' }) +
      B('effort', 560, 132, '<div class="hd">手間</div><span class="tnetworksde-small">キープアライブ: 設定の変更<br>まとめ: API の変更<br>東京リージョン: 新しいインフラ、データ同期、費用</span>', { w: 220, cls: 'card gray hidden' }) +
      B('data', 560, 132, '<div class="hd">日本でのメモ</div><span class="tnetworksde-small">企業の顧客はデータの保存場所をよく尋ねます。それはレイテンシーだけでなく、契約と法律の問題です (公式の情報源を確認)。</span>', { w: 220, cls: 'card gray hidden' }) +
      moral(k, 'レイテンシー = 往復の回数 × RTT · まず往復を減らし、それから近づける');
    k.reg(html);
    var upto = function (n) { var r = []; for (var j = 0; j <= n; j++) r.push('n' + j, 'b' + j); return r.join(' '); };
    var M = [
      CALLS + ' × (3 × ' + RTT + ' + ' + SRV + ') = ' + OPT[0][1] + ' ms',
      '2 × ' + RTT + ' + ' + CALLS + ' × (' + RTT + ' + ' + SRV + ') = ' + OPT[1][1] + ' ms',
      '2 × ' + RTT + ' + ' + RTT + ' + ' + BATCH_SRV + ' = ' + OPT[2][1] + ' ms',
      '2 × ' + RTT_JP + ' + ' + CALLS + ' × (' + RTT_JP + ' + ' + SRV + ') = ' + OPT[3][1] + ' ms'
    ];
    var B0 = 'jp us rtt wp';
    S.push({
      level: 'pro', id: 'tokyo-latency', title: '東京から遅い: 往復を数える', pillar: '性能', file: 'latency.sh',
      tag: '米国で動くダッシュボードが、東京の顧客には 4 秒かかります。帯域は問題ありません。問題は各ページが<b>何回往復するか</b>です。',
      code: [
        'curl -w "@fmt" -so /dev/null \\',
        '  https://api.hoshi.example/v1/kpi',
        '#  connect 0.150  tls 0.300 -> RTT ' + RTT,
        '# 8 calls in a row, new connection each:',
        '#  ' + M[0],
        '# keep-alive: ' + M[1],
        '# batch:  ' + M[2],
        '# Tokyo (RTT ' + RTT_JP + '): ' + M[3],
        '# order: config, then API, then infra'
      ].join('\n'),
      html: html,
      steps: [
        { line: 0, say: 'Hoshi Analytics (架空) は API を <b>us-east-1</b> で動かしています。東京の小売の顧客はダッシュボードに <b>4 秒</b>かかると言います。米国からはすぐに表示されます。', run: function (a) {
          k.paint(a, 'jp us'); a.text(P('mt'), '-');
        }, wait: 4200 },
        { line: [1, 2], say: '東京から測ります: TCP の接続に 150 ms、TLS にさらに 150 ms。太平洋を渡る往復は約 <b>150 ms</b> です (例の数字です。自分の環境で測ってください)。', run: function (a) {
          k.paint(a, B0); a.text(P('mt'), '-');
          a.send(P('jp'), P('us'), 'SYN'); a.later(800, function () { a.send(P('us'), P('jp'), 'SYN-ACK'); });
        }, wait: 4400 },
        { line: [3, 4], say: 'ブラウザーのウォーターフォールを見ると、<b>8 回の API 呼び出し</b>が順番に、それぞれ<b>新しい接続</b>で行われています: TCP + TLS + リクエストで 3 往復、それにサーバーの 50 ms。8 × 500 = <b>4000 ms</b>。', run: function (a) {
          k.paint(a, B0 + ' math ' + upto(0)); a.text(P('mt'), M[0]); k.tone(a, 'math', 'red');
        }, wait: 4800 },
        { line: 5, say: '対策 1: 接続を 1 本<b>再利用</b>します (キープアライブ、HTTP/2)。ハンドシェイクは一度だけ、あとは呼び出しごとに 1 往復: <b>1900 ms</b>。原因はリクエストごとに作られる HTTP クライアントでした。', run: function (a) {
          k.paint(a, B0 + ' math ' + upto(1)); a.text(P('mt'), M[1]); k.tone(a, 'math', 'amber');
        }, wait: 4600 },
        { line: 6, say: '対策 2: 8 回の呼び出しを 1 回のリクエストに<b>まとめ</b>ます (または並列に送ります)。サーバーの処理は少し長く 120 ms になりますが、ページは <b>570 ms</b> で表示されます。', run: function (a) {
          k.paint(a, B0 + ' math ' + upto(2)); a.text(P('mt'), M[2]); k.tone(a, 'math', 'green');
        }, wait: 4600 },
        { line: 7, say: '対策 3: API を<b>東京リージョン</b>で動かします。RTT は 8 ms。まとめなくても <b>480 ms</b> です。', run: function (a) {
          k.paint(a, B0 + ' math ' + upto(3)); a.text(P('mt'), M[3]); k.tone(a, 'math', 'blue');
        }, wait: 4200 },
        { line: 8, say: 'ただし手間は大きく違います。キープアライブは設定の変更、まとめは API の変更、新しいリージョンは新しいインフラ、データ同期、費用を意味します。', run: function (a) {
          k.paint(a, B0 + ' math effort ' + upto(3)); a.text(P('mt'), M[3]); k.tone(a, 'math', 'blue');
        }, wait: 4400 },
        { line: [5, 6], say: 'だから今のスプリントで対策 1 と 2 を出します: 4000 → <b>570 ms</b>、移すのとほぼ同じ効果です。東京リージョンは日本の事業が伸び続けるなら計画します。', run: function (a) {
          k.paint(a, B0 + ' math effort ' + upto(3)); a.text(P('mt'), M[2]); k.tone(a, 'math', 'green'); a.add(P('b2'), 'glow');
        }, wait: 4400 },
        { line: 7, say: '日本の顧客がもう一つ尋ねること: <b>データはどこに保存されているのか?</b> これは契約と法律の問題です。公式の情報源を確認し、レイテンシーの数字で答えないようにします。', run: function (a) {
          k.paint(a, B0 + ' math data ' + upto(3)); a.text(P('mt'), M[2]); k.tone(a, 'math', 'green'); a.rm(P('b2'), 'glow');
        }, wait: 4600 },
        { line: 3, say: '遠くで何かが遅いときは、何かを買う前に<b>往復を数え</b>ましょう。', run: function (a) {
          k.paint(a, B0 + ' math data moral ' + upto(3)); a.text(P('mt'), M[2]); k.tone(a, 'math', 'green'); a.rm(P('b2'), 'glow');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Missing intermediate certificate ======================= */
  (function () {
    var k = kit('tnetworksde-p3-'), P = k.P, B = k.B;
    var ALERTS = [30, 14, 7];
    var MAX_DAYS_2026 = 200, MAX_DAYS_2029 = 47;
    if (ALERTS.join() !== '30,14,7' || MAX_DAYS_2029 >= MAX_DAYS_2026) throw new Error('cert-chain: data drifted');
    var CL = [['ブラウザー', 'br'], ['curl', 'cu'], ['取引先のバッチ (Java)', 'jv']];
    var html = svg(k.W('w0', 'M 220 90 L 320 150') + k.W('w1', 'M 220 165 L 320 165') + k.W('w2', 'M 220 240 L 320 180') +
        k.W('c1', 'M 675 105 L 675 135') + k.W('c2', 'M 675 190 L 675 220')) +
      CL.map(function (c, j) {
        return B(c[1], 30, 60 + j * 75, '<div class="hd">' + c[0] + '</div><span class="tnetworksde-small" id="tnetworksde-p3-' + c[1] + 'v">-</span>', { w: 190, cls: 'card gray hidden' });
      }).join('') +
      B('srv', 320, 120, '<div class="hd">api.kumo-pay.example</div><span class="tnetworksde-small">送るもの: <b id="tnetworksde-p3-sends">リーフだけ</b></span>', { w: 200, cls: 'card purple hidden' }) +
      B('leaf', 580, 50, '<div class="hd">リーフ</div>api.kumo-pay.example', { w: 190, cls: 'card blue hidden' }) +
      B('mid', 580, 135, '<div class="hd">中間</div><span id="tnetworksde-p3-midv">送られていない</span>', { w: 190, cls: 'card red tnetworksde-dash hidden' }) +
      B('root', 580, 220, '<div class="hd">ルート</div>信頼ストアにある', { w: 190, cls: 'card green hidden' }) +
      B('err', 30, 300, 'curl: (60) unable to get local issuer certificate', { cls: 'chip red hidden' }) +
      B('aia', 30, 300, 'ブラウザーは欠けた中間証明書を取得・キャッシュできるが、多くのライブラリはできない', { cls: 'chip amber hidden' }) +
      B('fix', 30, 300, 'ssl_certificate fullchain.pem; → Verify return code: 0', { cls: 'chip green hidden' }) +
      B('mon', 30, 300, '<div class="hd">防ぐ</div><span class="tnetworksde-small">スクリプトで厳しくチェーンを確認、残り ' + ALERTS.join(' / ') + ' 日でアラート、更新を自動化 (ACME)</span>', { w: 470, cls: 'card green hidden' }) +
      B('life', 520, 300, '<div class="hd">最大有効期間</div><span class="tnetworksde-small">' + MAX_DAYS_2026 + ' 日 (今) → ' + MAX_DAYS_2029 + ' 日 (2029 年まで)</span>', { w: 260, cls: 'card amber hidden' }) +
      moral(k, 'チェーンはリーフ + 中間 · ブラウザーではなく厳しいクライアントで試す');
    k.reg(html);
    var res = function (a, br, cu, jv) {
      [['br', br], ['cu', cu], ['jv', jv]].forEach(function (r) {
        a.text(P(r[0] + 'v'), r[1] ? '✓ 動く' : '✕ 失敗');
        k.tone(a, r[0], r[1] ? 'green' : 'red');
      });
    };
    var chain = function (a, ok) {
      a.text(P('sends'), ok ? 'リーフ + 中間' : 'リーフだけ');
      a.text(P('midv'), ok ? 'サーバーが送る' : '送られていない');
      k.tone(a, 'mid', ok ? 'green' : 'red');
      if (ok) a.rm(P('mid'), 'tnetworksde-dash'); else a.add(P('mid'), 'tnetworksde-dash');
    };
    var B0 = 'br cu jv srv w0 w1 w2';
    var CH = ' leaf mid root c1 c2';
    S.push({
      level: 'pro', id: 'cert-chain', title: 'ブラウザーでは動くのに、取引先では失敗する', pillar: '障害', file: 'chain.sh',
      tag: '月曜 09:00 JST: 週末に証明書を更新したあと、Kumo Pay (架空) の取引先から TLS エラーの報告が来ます。ところがサイトはどのブラウザーでも問題なく開きます。',
      code: [
        'curl -sS https://api.kumo-pay.example/',
        '#  curl: (60) unable to get local issuer',
        'openssl s_client -showcerts \\',
        '  -connect api.kumo-pay.example:443',
        '#  depth 0 only: leaf, no intermediate',
        '#  verify error:num=20',
        '# fix: serve leaf + intermediate',
        '#   ssl_certificate fullchain.pem;',
        '#  Verify return code: 0 (ok)',
        '# monitor: chain + days left 30/14/7'
      ].join('\n'),
      html: html,
      steps: [
        { line: 0, say: '月曜 09:00 JST。取引先の夜間の Java バッチが失敗し、curl のテストも失敗します。証明書は<b>土曜に更新</b>されました。', run: function (a) {
          k.paint(a, B0); chain(a, false); res(a, true, false, false); k.tone(a, 'br', 'gray'); a.text(P('brv'), '?');
        }, wait: 4200 },
        { line: 1, say: 'curl は<b>「unable to get local issuer certificate」</b>と言います: この証明書から信頼するルートまでの道を組めないのです。', run: function (a) {
          k.paint(a, B0 + ' err'); chain(a, false); res(a, true, false, false); k.tone(a, 'br', 'gray'); a.text(P('brv'), '?');
        }, wait: 4000 },
        { line: 0, say: 'それなのに当番のエンジニアが Chrome でサイトを開くと<b>動きます</b>。紛らわしく、この手の障害が何時間も続くよくある理由です。', run: function (a) {
          k.paint(a, B0 + ' err'); chain(a, false); res(a, true, false, false);
        }, wait: 4000 },
        { line: [2, 3, 4, 5], say: '<code>openssl s_client -showcerts</code> が真実を見せます: サーバーは<b>リーフだけ</b> (depth 0) を送っています。中間 CA の証明書がありません。', run: function (a) {
          k.paint(a, B0 + CH); chain(a, false); res(a, true, false, false);
        }, wait: 4400 },
        { line: 4, say: 'なぜブラウザーは平気なのでしょう? ブラウザーはリーフにあるリンクから欠けた中間証明書を<b>取りに行く</b>か、<b>キャッシュ</b>しています。多くのライブラリや Java のクライアントはそうしません。', run: function (a) {
          k.paint(a, B0 + CH + ' aia'); chain(a, false); res(a, true, false, false);
        }, wait: 4400 },
        { line: [6, 7], say: '原因: 新しい証明書が<b>フルチェーン</b>ではなくリーフのファイルとして入れられていました。サーバーに fullchain.pem (リーフ + 中間) を指定して再読み込みします。', run: function (a) {
          k.paint(a, B0 + CH + ' fix'); chain(a, true); res(a, true, false, false);
        }, wait: 4400 },
        { line: 8, say: 'これで <code>s_client</code> に depth 1 と <b>Verify return code: 0</b> が出ます。取引先がバッチを再実行: すべてのクライアントが動きます。', run: function (a) {
          k.paint(a, B0 + CH + ' fix'); chain(a, true); res(a, true, true, true);
        }, wait: 4000 },
        { line: 9, say: '防ぐには: 定期実行のスクリプトが<b>厳しい</b>クライアントでチェーンを確認し、期限の 30、14、7 日前にアラートを出し、更新は<b>自動化</b>します。', run: function (a) {
          k.paint(a, B0 + CH + ' mon'); chain(a, true); res(a, true, true, true);
        }, wait: 4400 },
        { line: 9, say: '自動化はもう選択肢ではありません: 公開証明書の有効期間は今や最大 <b>200 日</b>で、2029 年までに <b>47 日</b>に縮みます (CA/Browser Forum)。', run: function (a) {
          k.paint(a, B0 + CH + ' mon life'); chain(a, true); res(a, true, true, true);
        }, wait: 4400 },
        { line: 2, say: '一部のクライアントだけ TLS が失敗するときは、<b>サーバーが送るチェーンを見ましょう</b>。', run: function (a) {
          k.paint(a, B0 + CH + ' mon life moral'); chain(a, true); res(a, true, true, true);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 4. Random 502s: idle timeout mismatch ======================= */
  (function () {
    var k = kit('tnetworksde-p4-'), P = k.P, B = k.B;
    var LB_IDLE = 60, NODE_KA = 5, FIX = 65, RATE = 0.3;
    if (!(NODE_KA < LB_IDLE) || !(FIX > LB_IDLE)) throw new Error('idle-502: data drifted');
    var AX0 = 120, AX1 = 680;
    var tx = function (s) { return AX0 + Math.round((AX1 - AX0) * s / FIX); };
    var html = svg(k.W('conn', 'M 210 120 L 570 120', { marker: 'none', cls: 'tnetworksde-conn' }) +
        k.W('ax', 'M ' + AX0 + ' 270 L ' + AX1 + ' 270', { marker: 'none' })) +
      B('lb', 30, 90, '<div class="hd">ロードバランサー</div>アイドルタイムアウト <b>' + LB_IDLE + ' s</b>', { w: 180, cls: 'card purple hidden' }) +
      B('be', 570, 90, '<div class="hd">Node.js バックエンド</div>keepAliveTimeout <b id="tnetworksde-p4-ka">' + NODE_KA + ' s</b>', { w: 210, cls: 'card blue hidden' }) +
      B('cs', 300, 132, 'キープアライブ接続 · <b id="tnetworksde-p4-cst">アイドル</b>', { cls: 'label hidden' }) +
      B('k0', tx(0) - 10, 278, '0 s', { cls: 'tnetworksde-axis hidden' }) +
      B('k1', tx(NODE_KA) - 10, 278, NODE_KA + ' s', { cls: 'tnetworksde-axis hidden' }) +
      B('k2', tx(LB_IDLE) - 14, 278, LB_IDLE + ' s', { cls: 'tnetworksde-axis hidden' }) +
      B('k3', tx(FIX) - 14, 278, FIX + ' s', { cls: 'tnetworksde-axis hidden' }) +
      B('m1', tx(NODE_KA) - 40, 226, 'バックエンドが閉じる', { cls: 'tnetworksde-tag red hidden' }) +
      B('m2', tx(LB_IDLE) - 90, 226, 'LB が閉じる', { cls: 'tnetworksde-tag purple hidden' }) +
      B('m3', tx(FIX) - 70, 196, 'バックエンド (修正後)', { cls: 'tnetworksde-tag green hidden' }) +
      B('e502', 30, 180, '502 Bad Gateway', { cls: 'badge red hidden' }) +
      B('sym', 30, 14, '<b id="tnetworksde-p4-rate">' + RATE + '%</b> のリクエストが 502 · アプリのログには何もない', { cls: 'chip big red hidden' }) +
      B('rule', 30, 320, '規則: バックエンドのキープアライブのタイムアウト <b>&gt;</b> ロードバランサーのアイドルタイムアウト (' + FIX + ' s &gt; ' + LB_IDLE + ' s)', { cls: 'chip green hidden' }) +
      moral(k, 'アイドルの接続を閉じるのはロードバランサー、バックエンドではない');
    k.reg(html);
    var B0 = 'sym lb be conn cs';
    var AX = ' ax k0 k1 k2';
    var cstate = function (a, t) { a.text(P('cst'), t); };
    S.push({
      level: 'pro', id: 'idle-timeout-502', title: 'ランダムな 502: アイドルタイムアウトの競合', pillar: '障害', file: 'timeouts.sh',
      tag: 'Minato Ride (架空) では 1 分に数回 502 エラーが出ます。多くは夜で、アプリのログにエラーはありません。二つのタイムアウトが競っています。',
      code: [
        '# LB access log: 502, backend time 0 ms',
        '# app log: no matching request at all',
        '# LB idle timeout:       ' + LB_IDLE + ' s',
        '# Node keepAliveTimeout:  ' + NODE_KA + ' s (default)',
        '# t=5 s  backend: FIN (closes idle conn)',
        '# t=5 s  LB: reuses it -> GET /rides',
        '# backend: RST -> LB: 502 Bad Gateway',
        '# fix (server.js):',
        '#   server.keepAliveTimeout = ' + FIX * 1000,
        '# backend timeout > LB idle timeout'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'リクエストの約 <b>0.3%</b> が 502 で失敗し、夜に多くなります。アプリのログには何もありません: リクエストは<b>アプリに届いていない</b>のです。', run: function (a) {
          k.paint(a, 'sym'); cstate(a, 'アイドル'); a.text(P('ka'), NODE_KA + ' s'); a.text(P('rate'), RATE + '%'); k.tone(a, 'sym', 'red');
        }, wait: 4000 },
        { line: 2, say: 'ロードバランサーは各バックエンドへの<b>キープアライブ接続</b>を開いたままにして再利用し、ハンドシェイクを省きます。リクエストの合間はアイドルです。', run: function (a) {
          k.paint(a, B0); cstate(a, 'アイドル'); a.text(P('ka'), NODE_KA + ' s'); a.text(P('rate'), RATE + '%'); k.tone(a, 'sym', 'red');
          a.send(P('lb'), P('be'), 'GET'); a.later(800, function () { a.send(P('be'), P('lb'), '200', 'ok'); });
        }, wait: 4200 },
        { line: [2, 3], say: 'そのアイドルの接続を二つのタイマーが見ています。ロードバランサーは <b>60 秒</b>後に閉じます (AWS ALB の既定)。Node.js はたった <b>5 秒</b>で閉じます (Node の既定)。', run: function (a) {
          k.paint(a, B0 + AX + ' m1 m2'); cstate(a, 'アイドル'); a.text(P('ka'), NODE_KA + ' s'); a.text(P('rate'), RATE + '%'); k.tone(a, 'sym', 'red');
        }, wait: 4600 },
        { line: 4, say: 'アイドルが 5 秒続くと、バックエンドは自分の側を閉じて <b>FIN</b> を送ります。FIN が届くまで少し時間がかかります。', run: function (a) {
          k.paint(a, B0 + AX + ' m1 m2'); cstate(a, '切断中'); a.text(P('ka'), NODE_KA + ' s'); a.text(P('rate'), RATE + '%'); k.tone(a, 'sym', 'red');
          a.send(P('be'), P('lb'), 'FIN', 'bad');
        }, wait: 4000 },
        { line: 5, say: 'ちょうどその瞬間、ロードバランサーはこの接続を新しいリクエストに選びます。まだ接続が開いていると思っているのです。', run: function (a) {
          k.paint(a, B0 + AX + ' m1 m2'); cstate(a, '切断中'); a.text(P('ka'), NODE_KA + ' s'); a.text(P('rate'), RATE + '%'); k.tone(a, 'sym', 'red');
          a.send(P('lb'), P('be'), 'GET /rides');
        }, wait: 4000 },
        { line: 6, say: 'バックエンドはソケットを閉じたので、<b>リセット</b>で答えます。ロードバランサーには渡すレスポンスがなく、<b>502</b> を返します。アプリはリクエストを見ていません。', run: function (a) {
          k.paint(a, B0 + AX + ' m1 m2 e502'); cstate(a, 'リセット'); a.text(P('ka'), NODE_KA + ' s'); a.text(P('rate'), RATE + '%'); k.tone(a, 'sym', 'red');
          a.send(P('be'), P('lb'), 'RST', 'bad');
        }, wait: 4600 },
        { line: 3, say: 'なぜ夜に? トラフィックが少ないと、5 秒のタイマーに届くまでアイドルでいる接続が増えます。ピーク時はその前に再利用されます。', run: function (a) {
          k.paint(a, B0 + AX + ' m1 m2 e502'); cstate(a, 'リセット'); a.text(P('ka'), NODE_KA + ' s'); a.text(P('rate'), RATE + '%'); k.tone(a, 'sym', 'red');
        }, wait: 4200 },
        { line: [7, 8], say: '直すのは一行です: バックエンドにロードバランサーより<b>長く</b>、65 秒待たせます。これで閉じるのは常にロードバランサーが先になり、閉じた接続を再利用することはありません。', run: function (a) {
          k.paint(a, B0 + AX + ' k3 m2 m3'); cstate(a, 'アイドル'); a.set(P('ka'), FIX + ' s'); a.text(P('rate'), RATE + '%'); k.tone(a, 'sym', 'red');
        }, wait: 4600 },
        { line: 9, say: 'デプロイ後、502 の率は <b>0%</b> に下がります。次のチームが同じことを再発見しないよう、この規則をサービスのテンプレートに書き込みます。', run: function (a) {
          k.paint(a, B0 + AX + ' k3 m2 m3 rule'); cstate(a, 'アイドル'); a.text(P('ka'), FIX + ' s'); a.set(P('rate'), '0%'); k.tone(a, 'sym', 'green');
        }, wait: 4400 },
        { line: 9, say: 'どんなプロキシの連鎖でも同じ規則です: 各ホップは、手前のホップより<b>長く</b>アイドルの接続を開けておく必要があります。', run: function (a) {
          k.paint(a, B0 + AX + ' k3 m2 m3 rule moral'); cstate(a, 'アイドル'); a.text(P('ka'), FIX + ' s'); a.text(P('rate'), '0%'); k.tone(a, 'sym', 'green');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dns-cutover': {
      facts: [
        ['早めに下げる', '変更の少なくとも古い TTL 一つ分前に TTL を下げ、長寿命の答えを持つキャッシュがないようにする'],
        ['元を確かめる', '<code>dig @ns1.your-zone</code> はキャッシュをすべて飛ばして権威サーバーに直接尋ねる'],
        ['否定のキャッシュ', '存在しなかった名前は、SOA の最小時間の間 NXDOMAIN としてキャッシュされることがある'],
        ['取り残し', 'TTL より長く答えを持つリゾルバー、アプリ、機器がある。古いサーバーのログを見る'],
        ['ほかの方法', '重み付きの DNS レコードや手前のロードバランサーを使えば、一度にではなく少しずつトラフィックを移せる']
      ],
      pitfalls: ['変更の瞬間に TTL を下げる: すでにキャッシュされた答えには効かない。', 'DNS を変えたらすぐ古いサーバーを止める。', '古い IP を指すほかのレコード (MX、SPF の TXT、API のサブドメイン) を忘れる。'],
      uses: ['データセンターからクラウドへの移行。', '新しい CDN やロードバランサーへの移行。', '災害復旧の切り替え。'],
      interview: [
        { q: 'TTL が 24 時間のレコードのサイトを移す必要があります。計画は?', a: '少なくとも 24 時間前に TTL を数分に下げ、静かな時間にレコードを切り替え、古いサーバーは動かして同期したままにし、両方のログを見て、すぐ切り戻せるようにしておき、移行が落ち着いたら TTL を上げ直します。' },
        { q: 'TTL をずっと 60 秒にしておけばよいのでは?', a: '問い合わせと DNS の負荷が増え、最初のリクエストが少し遅くなり、キャッシュがすぐ空になるので DNS プロバイダーの障害に弱くなります。' }
      ]
    },
    'tokyo-latency': {
      facts: [
        ['往復回数', 'ページの時間 ≈ 順番に行う往復の回数 × RTT + サーバーの時間。小さな API 呼び出しでは帯域はほとんど関係ない'],
        ['光の速さ', '光ファイバーの中の光は 1 ミリ秒に約 200 km 進むので、距離が RTT の下限を決める'],
        ['接続の再利用', 'キープアライブと HTTP/2 は、TCP と TLS のハンドシェイクをリクエストごとではなく接続ごとに一度だけ払う'],
        ['エッジ', 'CDN はユーザーの近くで TCP と TLS を終端し、オリジンへの温まった接続を保つ'],
        ['日本のリージョン', '主要なクラウドは東京と大阪にリージョンを持つ']
      ],
      pitfalls: ['リクエストごとに新しい HTTP クライアントを作り、接続の再利用を切ってしまう。', 'それぞれが前の呼び出しを待つ、連鎖した API 呼び出し。', 'データセンターの隣のオフィスからだけ試す。'],
      uses: ['米国や EU のデプロイから日本の顧客にサービスする。', '新しい市場で公開する前に、フロントエンドのネットワークのウォーターフォールを見直す。'],
      interview: [
        { q: '遠くのユーザーはアプリが遅いと言うのに、帯域のテストは問題ありません。何を確認しますか?', a: 'RTT と、ページに必要な順番の往復の数です: 新しい接続、TLS ハンドシェイク、連鎖した API 呼び出し。インフラを動かす前に、往復を減らします (再利用、まとめ、並列の呼び出し)。' },
        { q: '動的な API に対して CDN は何をしますか?', a: 'ユーザーの近くで TCP と TLS を終端するのでハンドシェイクが短くなり、オリジンへは温まった長寿命の接続を再利用します。キャッシュしてよいレスポンスはキャッシュもできます。' }
      ]
    },
    'cert-chain': {
      facts: [
        ['フルチェーン', 'サーバーはリーフ証明書と中間証明書を送る必要がある。ルートはクライアントの信頼ストアから来る'],
        ['AIA による取得', 'ブラウザーはリーフにある URL から欠けた中間証明書をダウンロードできる。多くのライブラリや Java クライアントはしない'],
        ['確認', '<code>openssl s_client -showcerts -connect host:443</code> はサーバーが実際に送るものを一覧にする'],
        ['有効期間', 'CA/Browser Forum の規則で、公開証明書の最大有効期間は 2026 年 3 月から 200 日、2027 年から 100 日、2029 年から 47 日に短くなる'],
        ['ACME', 'Let’s Encrypt などが証明書の発行と更新を自動で行うのに使うプロトコル']
      ],
      pitfalls: ['証明書をブラウザーだけで試す。', 'fullchain.pem ではなく cert.pem を入れる。', 'ファイルは更新するが、サーバーを再読み込みしない更新スクリプト。', '退職した人に届く期限切れアラート。'],
      uses: ['クライアントが厳しい、取引先や B2B の API 連携。', '独自の信頼ストアを持つモバイルアプリ、IoT 機器、バッチジョブ。'],
      interview: [
        { q: 'Chrome ではサイトが動くのに、curl は「unable to get local issuer certificate」と言います。なぜですか?', a: 'おそらくサーバーが中間証明書を送っていません。Chrome は取りに行けるかキャッシュしていますが、curl はチェーンを組めません。フルチェーンを送ります。' },
        { q: '証明書が気づかないうちに切れることがないようにするには?', a: '発行と更新を自動化し (ACME)、更新後にサーバーを再読み込みし、外から監視します: チェーンの正しさと期限までの日数を、チームのチャンネルへのアラート付きで。' }
      ]
    },
    'idle-timeout-502': {
      facts: [
        ['AWS ALB', 'アイドルタイムアウトの既定は 60 秒 (変更できる)'],
        ['Node.js', 'http.Server の keepAliveTimeout の既定は 5 秒'],
        ['競合', 'プロキシがアイドルの接続に新しいリクエストを送るちょうどそのとき、バックエンドがその接続を閉じる → リセット → 502'],
        ['規則', '各ホップのアイドルタイムアウトは、手前のホップより長くなければならない'],
        ['ほかのサーバー', 'nginx の keepalive_timeout や gunicorn の --keep-alive も同じ確認が必要']
      ],
      pitfalls: ['冪等でないリクエストの 502 をやみくもに再試行する (支払いが 2 回実行されうる)。', '代わりにロードバランサーのタイムアウトを上げる: 競合がかえってひどくなる。', 'アプリのログだけを見る: 失敗したリクエストはアプリに届いていない。'],
      uses: ['安全なタイムアウトの既定値を入れたサービスのテンプレートやベースイメージ。', '5xx エラーの原因を探すため、ロードバランサーのメトリクスをターゲットごとに分けて読む。'],
      interview: [
        { q: 'ロードバランサーの後ろのサービスが、ログに何も残さずときどき 502 を返します。何を疑いますか?', a: 'アイドルタイムアウトの食い違いです。バックエンドがロードバランサーより先にキープアライブの接続を閉じるので、ロードバランサーがときどき閉じかけの接続でリクエストを送ります。バックエンドのタイムアウトを長くします。' },
        { q: 'この 502 がトラフィックの少ないときに多いのはなぜですか?', a: 'リクエストの間に接続がアイドルでいる時間が長いので、再利用される前にバックエンドの短いアイドルタイムアウトに届くものが増えるからです。' }
      ]
    }
  });
})();
