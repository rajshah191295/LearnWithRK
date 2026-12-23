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
  var TU_LANES = [{ k: 't', y: 44, name: 'TCP', sub: '順序付きストリーム', t: 'blue' }, { k: 'u', y: 164, name: 'UDP', sub: 'データグラム', t: 'amber' }];
  var TU_SX = function (i) { return 156 + i * 76; };
  var tuSlots = function (k, from, to) { return range(to - from).map(function (j) { return k + '-s' + (from + j); }).join(' '); };

  S.push({
    level: 'mid', id: 'tcp-vs-udp', title: 'TCP と UDP：トランスポートの選び方', pillar: 'トランスポート', file: 'game_net.py', lang: 'python',
    tag: 'TCP はすべてのバイトを<b>順番どおり</b>に届けるため、1 つの損失が後ろのすべてを止めます。UDP ならアプリは古いデータを<b>飛ばせます</b>。',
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
        box(L.k + '-res', 628, L.y + 29, 144, 50, '最大の間隔', '–', 'gray hidden');
    }).join('') +
      it('t-hol', TU_SX(TU.lost + 1), 50, 'HOL ブロッキング', { w: 3 * 76 - 8, h: 22, cls: 'nw-tag amber hidden' }) +
      it('u-skip', TU_SX(TU.lost + 1), 170, '最新の更新が優先', { w: 3 * 76 - 8, h: 22, cls: 'nw-tag green hidden' }) +
      it('ovh', 16, 288, '<div class="hd">更新 1 回あたりのバイト数 · ゲームデータ ' + TU.data + ' B</div>' +
        fld('ovh-t', 'TCP · ' + TU.data + ' + ' + TU.ip + ' + ' + TU.tcp, TU_BT + ' B · ' + fmt(TU_BT * TU_RATE) + ' B/s') +
        fld('ovh-u', 'UDP · ' + TU.data + ' + ' + TU.ip + ' + ' + TU.udp, TU_BU + ' B · ' + fmt(TU_BU * TU_RATE) + ' B/s'),
        { w: 380, cls: 'card blue hidden' }) +
      it('pick', 404, 288, '<div class="hd">遅れたデータの価値で選ぶ</div>' +
        fld('pick-t', 'TCP', 'Web · API · ファイル · SSH') + fld('pick-u', 'UDP', 'DNS · 音声 · ゲーム · QUIC'),
        { w: 380, cls: 'card purple hidden' }) +
      moral('tu-moral', 'すべてのバイトを順番どおりに必要 → TCP · 最新のデータを速く必要 → UDP'),
    steps: [
      { line: [2, 3, 4, 5, 6, 7], say: 'ゲームは<b>位置の更新</b>を ' + TU.every + ' ms ごとに送ります。更新は 6 回で、#1–#6 の番号付きです。これを TCP と UDP の両方で送ります。', run: function (a) {
        var b = px(a);
        b.show(tuSlots('t', 0, TU.n) + ' ' + tuSlots('u', 0, TU.n));
      }, wait: 2600 },
      { line: [5, 6], say: 'どちらのレーンも同じネットワークを通ります：片道 <b>' + TU.delay + ' ms</b>。#1 と #2 がアプリに届くのは <b>' + TU_TCP[0] + '</b> と <b>' + TU_TCP[1] + ' ms</b>。', run: function (a) {
        var b = px(a);
        [0, 1].forEach(function (i) {
          b.later(i * 500, function () {
            b.send('t-lb', 't-s' + i, '', 'nw-dot'); b.send('u-lb', 'u-s' + i, '', 'nw-dot');
            b.status('t-s' + i, 'green', TU_TCP[i] + ' ms'); b.status('u-s' + i, 'green', TU_UDP[i] + ' ms');
          });
        });
      }, wait: 2600 },
      { line: 6, say: '更新 <b>#3</b> が途中で<b>失われます</b>（両方のレーンで）。', run: function (a) {
        var b = px(a);
        b.show('t-x u-x'); b.flash('t-x u-x', 'shake');
        b.status('t-s' + TU.lost, 'red', '消失'); b.status('u-s' + TU.lost, 'red', '消失');
      }, wait: 2400 },
      { line: [21, 22], say: 'TCP はバイトを<b>順番どおり</b>に渡さなければなりません。#4–#6 は ' + TU_ARR.slice(3).join(', ') + ' ms に届きますが、欠けた部分の後ろでバッファ内に<b>待たされます</b>。', run: function (a) {
        var b = px(a);
        range(3).forEach(function (j) {
          var i = TU.lost + 1 + j;
          b.later(j * 400, function () { b.send('t-lb', 't-s' + i, '', 'nw-dot'); b.status('t-s' + i, 'amber', '保留'); });
        });
        b.later(1300, function () { b.show('t-hol'); });
      }, wait: 3000 },
      { line: [21, 22], say: 'タイムアウト <b>' + TU.rto + ' ms</b> の後、#3 が再送され、<b>' + TU_TCP[TU.lost] + ' ms</b> に届きます。その後 #3–#6 がまとめてアプリに届き、<b>' + TU_GT + ' ms</b> のフリーズになります。', run: function (a) {
        var b = px(a);
        b.hide('t-x'); b.send('t-lb', 't-s' + TU.lost, '#3', '');
        b.later(800, function () {
          range(TU.n - TU.lost).forEach(function (j) { b.status('t-s' + (TU.lost + j), 'green', TU_TCP[TU.lost + j] + ' ms'); });
          b.tone('t-hol', 'red');
          b.show('t-res'); b.status('t-res', 'red', TU_GT + ' ms');
        });
      }, wait: 3200 },
      { line: [13, 14, 15, 16, 17, 18, 19], say: 'UDP では、#4–#6 が <b>' + TU_UDP.slice(3).join(', ') + ' ms</b> にアプリへ届きます。#3 は飛ばします。より新しい位置ですでに置き換わっているからです。最長の間隔は <b>' + TU_GU + ' ms</b>。', run: function (a) {
        var b = px(a);
        range(3).forEach(function (j) {
          var i = TU.lost + 1 + j;
          b.later(j * 400, function () { b.send('u-lb', 'u-s' + i, '', 'nw-dot'); b.status('u-s' + i, 'green', TU_UDP[i] + ' ms'); });
        });
        b.later(1300, function () {
          b.status('u-s' + TU.lost, 'gray', 'スキップ'); b.hide('u-x'); b.show('u-skip');
          b.show('u-res'); b.status('u-res', 'green', TU_GU + ' ms');
        });
      }, wait: 3200 },
      { line: [23, 24], say: 'ヘッダーもバイトを使います。データが ' + TU.data + ' B のとき、TCP パケットは <b>' + TU_BT + ' B</b>、UDP パケットは <b>' + TU_BU + ' B</b> です。1 秒に ' + TU_RATE + ' 回の更新では： ' +
        fmt(TU_BT * TU_RATE) + ' 対 ' + fmt(TU_BU * TU_RATE) + ' B/s.', run: function (a) {
        var b = px(a);
        b.show('ovh');
      }, wait: 3000 },
      { line: [0, 1], say: '<b>遅れたデータ</b>の価値で選びます。ファイルや Web ページはすべてのバイトが必要（TCP）、音声・ゲーム・DNS は速さが必要（UDP）です。<b>QUIC</b> は UDP の上に独自の信頼性を作ります。', run: function (a) {
        var b = px(a);
        b.show('pick');
      }, wait: 3200 },
      { say: 'TCP = 信頼でき順番どおりだが、停止が起こる。UDP = 保証がなく、アプリが判断する。', run: function (a) {
        px(a).show('tu-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Switching & ARP ======================= */
  /* one switch, four ports; host A pings B on the same /24 with an empty ARP cache */
  var SW_H = [
    { k: 'a', name: 'ホスト A', ip: '192.168.1.10', mac: '02:00:00:00:00:0a', port: 1 },
    { k: 'c', name: 'ホスト C', ip: '192.168.1.30', mac: '02:00:00:00:00:1e', port: 2 },
    { k: 'b', name: 'ホスト B', ip: '192.168.1.20', mac: '02:00:00:00:00:14', port: 3 },
    { k: 'g', name: 'ゲートウェイ', ip: '192.168.1.1', mac: '02:00:00:00:00:01', port: 4 }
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
    level: 'mid', id: 'switching-arp', title: 'スイッチングと ARP', pillar: 'リンク', file: 'terminal',
    tag: '1 つのネットワーク内では、フレームは <b>MAC アドレス</b>で届きます。<b>ARP</b> が IP に対応する MAC を見つけ、スイッチは各 MAC がどのポートにあるかを<b>学習</b>します。',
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
      box('ping', 16, 28, 250, 52, 'ping ' + H.b.ip, '同じ /24 → 直接', 'blue') +
      box('sw', 300, 28, 200, 60, 'スイッチ', SW_H.length + ' ポート', 'purple') +
      SW_H.map(function (h, k) {
        return it('pt' + h.k, hx(k) + 45, 148, 'ポート ' + h.port, { w: 60, cls: 'nw-note ' + P + 'center' }) +
          box(h.k, hx(k), 172, 150, 58, h.name, last2(h.ip) + ' · ' + shortMac(h.mac), h.k === 'a' ? 'blue' : 'gray');
      }).join('') +
      it('age', 530, 28, '<b>エージング</b>：ARP エントリーはアイドル約 30 秒で古くなり、スイッチのエントリーは ' + SW_AGE + ' s.', { w: 254, cls: P + 'note amber hidden' }) +
      it('arp', 16, 246, '<div class="hd">A の ARP キャッシュ</div>' +
        fld('arp-0', '', '（空）') + fld('arp-1', last2(H.g.ip), H.g.mac, 'hidden'), { w: 250, cls: 'card blue' }) +
      it('mac', 276, 246, '<div class="hd">スイッチの MAC テーブル</div>' +
        fld('mac-a', 'ポート ' + H.a.port, H.a.mac, 'hidden') + fld('mac-b', 'ポート ' + H.b.port, H.b.mac, 'hidden') +
        fld('mac-g', 'ポート ' + H.g.port, H.g.mac, 'hidden'), { w: 250, cls: 'card purple' }) +
      it('fr', 536, 246, '<div class="hd">回線上のフレーム</div>' +
        fld('fr-d', '宛先 MAC', '–') + fld('fr-s', '送信元 MAC', '–') + fld('fr-w', '中身', '–'), { w: 248, cls: 'card amber hidden' }) +
      moral('sw-moral', 'ARP は IP → MAC を対応付け · スイッチは MAC → ポートを学習し、知らないときだけフラッディング'),
    steps: [
      { line: [0, 1, 2], say: 'ホスト A が <b>' + H.b.ip + '</b> に ping します。同じ /24 なので A は直接送ります。ただし Ethernet フレームには B の <b>MAC アドレス</b>が必要で、A の ARP キャッシュは空です。', run: function (a) {
        var b = px(a);
        b.add('a ping', 'glow');
      }, wait: 2800 },
      { line: [3, 4, 5], say: 'A は<b>ブロードキャスト</b>で ARP リクエストを ' + SW_BC + '宛てに送ります：“IP ' + last2(H.b.ip) + 'を持つのは誰？ 返信先は ' + last2(H.a.ip) + '.”', run: function (a) {
        var b = px(a);
        b.rm('a ping', 'glow'); b.show('fr'); swFrame(b, SW_BC, shortMac(H.a.mac), 'ARP who-has ' + last2(H.b.ip));
        b.draw('wa'); b.send('a', 'sw', 'ARP?', '');
      }, wait: 2600 },
      { line: [10, 11], say: 'スイッチが<b>学習</b>します：送信元 ' + shortMac(H.a.mac) + ' からのフレームは<b>ポート ' + H.a.port + '</b> から入ってきました。これを MAC テーブルに書き込みます。', run: function (a) {
        var b = px(a);
        b.show('mac-a'); b.add('sw', 'glow');
      }, wait: 2500 },
      { line: 13, say: '宛先がブロードキャストなので、スイッチは他のすべてのポートへ<b>フラッディング</b>します：<b>' + SW_FLOOD.length + ' 個のコピー</b>。C とゲートウェイは自分の IP ではないと分かり、無視します。', run: function (a) {
        var b = px(a);
        b.rm('sw', 'glow');
        SW_FLOOD.forEach(function (h, j) {
          b.later(j * 250, function () { b.draw('w' + h.k); b.send('sw', h.k, 'ARP?', ''); });
        });
        b.later(1100, function () {
          b.status('c', 'gray', '自分ではない → 無視'); b.status('g', 'gray', '自分ではない → 無視'); b.status('b', 'green', '自分だ！');
        });
      }, wait: 2900 },
      { line: [6, 7, 12], say: 'B は A へ直接（<b>ユニキャスト</b>）返信します：“' + last2(H.b.ip) + ' の MAC は ' + shortMac(H.b.mac) + '。” スイッチは B が<b>ポート ' + H.b.port + '</b> にあると学習し、返信をポート ' + H.a.port + ' からだけ送り出します。', run: function (a) {
        var b = px(a);
        b.status('c', 'gray', last2(H.c.ip) + ' · ' + shortMac(H.c.mac)); b.status('g', 'gray', last2(H.g.ip) + ' · ' + shortMac(H.g.mac));
        swFrame(b, shortMac(H.a.mac), shortMac(H.b.mac), 'ARP ' + last2(H.b.ip) + ' is-at ' + shortMac(H.b.mac));
        b.send('b', 'sw', 'is-at', 'ok');
        b.later(700, function () { b.show('mac-b'); b.send('sw', 'a', 'is-at', 'ok'); });
      }, wait: 2800 },
      { line: [8, 9], say: 'A は答えをキャッシュします。これで ping のフレームは <b>B の MAC</b> 宛てになり、スイッチは<b>ポート ' + H.b.port + ' だけ</b>に送り出します。C には何も届きません。', run: function (a) {
        var b = px(a);
        b.text('arp-0-k', last2(H.b.ip)); b.set('arp-0-v', H.b.mac);
        swFrame(b, shortMac(H.b.mac), shortMac(H.a.mac), 'ICMP → ' + last2(H.b.ip));
        b.status('b', 'green', last2(H.b.ip) + ' · ' + shortMac(H.b.mac));
        b.add('c wc pt' + 'c', 'dim'); b.add('g wg ptg', 'dim');
        b.send('a', 'sw', 'ping', '');
        b.later(700, function () { b.send('sw', 'b', 'ping', ''); });
      }, wait: 2800 },
      { line: [15, 16, 17], say: '<b>' + SW_FAR + '</b>（別のネットワーク）に届けるため、A は遠くのホストではなく<b>ゲートウェイ</b>を ARP で調べます。フレームはゲートウェイの MAC 宛てですが、IP ヘッダーの宛先は引き続き ' + SW_FAR + '.', run: function (a) {
        var b = px(a);
        b.rm('c wc ptc', 'dim'); b.add('b wb ptb c wc ptc', 'dim'); b.rm('g wg ptg', 'dim');
        b.text('ping', '<b>ping ' + SW_FAR + '</b><small id="' + P + 'ping-s">別ネットワーク → ゲートウェイ</small>'); b.tone('ping', 'amber');
        b.show('arp-1 mac-g'); b.status('g', 'amber', '転送する');
        swFrame(b, shortMac(H.g.mac), shortMac(H.a.mac), 'IP → ' + SW_FAR);
        b.send('a', 'sw', 'ping', '');
        b.later(700, function () { b.send('sw', 'g', 'ping', ''); });
      }, wait: 3200 },
      { line: 14, say: 'エントリーは<b>期限切れ</b>になります。ARP エントリーはアイドル約 30 秒で古くなり、スイッチのエントリーは ' + SW_AGE + ' 秒で期限切れになるため、移動した機器は再び学習されます。', run: function (a) {
        var b = px(a);
        b.rm('b wb ptb', 'dim'); b.show('age');
      }, wait: 3000 },
      { say: 'ARP は「この IP を持つ MAC は？」に答え、スイッチは「この MAC はどのポート？」を覚えます。', run: function (a) {
        px(a).show('sw-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Firewalls: rules & state ======================= */
  var FW_RULES = [
    { m: 'state ESTABLISHED,RELATED', st: 1, t: 'ACCEPT' },
    { m: 'lo（ループバック）からの受信', lo: 1, t: 'ACCEPT' },
    { m: 'tcp :443', p: 'tcp', d: 443, t: 'ACCEPT' },
    { m: 'tcp :22（送信元 198.51.100.0/24）', p: 'tcp', d: 22, src: '198.51.100.', t: 'ACCEPT' },
    { m: 'tcp :5432', p: 'tcp', d: 5432, t: 'DROP' }
  ];
  var FW_BAD = { m: 'tcp（全ポート）', p: 'tcp', t: 'DROP' };
  var FW_POLICY = 'DROP';
  var FW_PK = [
    { name: 'HTTPS', src: '192.0.2.50', p: 'tcp', d: 443, st: 'NEW' },
    { name: 'SSH（インターネット）', src: '192.0.2.50', p: 'tcp', d: 22, st: 'NEW' },
    { name: 'SSH（オフィス）', src: '198.51.100.8', p: 'tcp', d: 22, st: 'NEW' },
    { name: 'Postgres', src: '192.0.2.66', p: 'tcp', d: 5432, st: 'NEW' },
    { name: 'DNS 応答', src: '198.51.100.53', p: 'udp', d: 40123, st: 'ESTABLISHED' }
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
        fwLog(b, k, fwVerdict(hit, FW_RULES), hit < 0 ? 'ポリシー' : '#' + (hit + 1)); b.add('lg' + k, 'glow');
      });
    };
  };

  S.push({
    level: 'mid', id: 'firewalls', title: 'ファイアウォール：ルールと状態', pillar: 'セキュリティ', file: 'fw.sh',
    tag: 'ファイアウォールはルールを<b>上から順に</b>読みます。<b>最初に一致</b>したものが勝ち、何も一致しなければ<b>デフォルトポリシー</b>、応答は<b>状態</b>によって通します。',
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
    html: it('pk', 16, 36, '<div class="hd" id="' + P + 'pk-h">受信パケット</div>' +
      fld('pk-f', '送信元', '–') + fld('pk-d', '宛先', '–') + fld('pk-s', '状態', '–'), { w: 300, cls: 'card blue hidden' }) +
      it('lg', 16, 188, '<div class="hd">判定</div>' + FW_PK.map(function (pk, k) {
        return '<div class="' + P + 'log hidden" id="' + P + 'lg' + k + '"><span>' + pk.name + '</span><b id="' + P + 'lg' + k + '-v"></b></div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      it('dr', 16, 188, '<div class="hd">DROP と REJECT · クライアントから見ると</div>' +
        fld('dr-d', 'DROP', '無応答 · 諦めるまで約' + FW_SYN + ' s') +
        fld('dr-r', 'REJECT', 'RST · 1 往復で「拒否」'), { w: 300, cls: 'card amber ' + P + 'stack hidden' }) +
      it('th', 336, 36, '<i>#</i><span>INPUT チェーン · 最初の一致が勝つ</span><b>アクション</b>', { w: 448, h: 24, cls: P + 'thead' }) +
      FW_RULES.map(function (r, k) { return fwRow('r' + k, k, k + 1, r.m, r.t, 'hidden'); }).join('') +
      fwRow('rp', FW_RULES.length, '·', 'ポリシー（一致なし）', FW_POLICY, P + 'pol hidden') +
      fwRow('rbad', 0, 1, FW_BAD.m, FW_BAD.t, P + 'bad hidden') +
      moral('fw-moral', '上から順に、最初の一致が勝つ · デフォルトは拒否 · 応答は状態で通す'),
    steps: [
      { line: [1, 11], say: 'サーバーの <b>INPUT チェーン</b>は、上から順に読まれるルールのリストです。最初に一致したルールが決め、どれも一致しなければ<b>ポリシー ' + FW_POLICY + '</b> が適用されます。', run: function (a) {
        var b = px(a);
        range(FW_RULES.length).forEach(function (k) { b.later(k * 150, function () { b.show('r' + k); }); });
        b.later(FW_RULES.length * 150, function () { b.show('rp'); });
      }, wait: 2800 },
      { line: [5, 6], say: 'インターネットからの <b>HTTPS</b>：ルール 1 と 2 は一致せず、ルール <b>' + (FW_HIT[0] + 1) + '</b>（tcp :443）が一致 → <b>ACCEPT</b>。それより下のルールは読まれません。', run: function (a) {
        var b = px(a); b.show('pk lg'); fwStep(0)(a);
      }, wait: 3000 },
      { line: [7, 8], say: '<b>SSH</b>（送信元 ' + FW_PK[1].src + '）：ルール 4 はオフィスの範囲しか許可しないので何も一致せず、<b>ポリシーが DROP</b> します。', run: fwStep(1), wait: 3000 },
      { line: [7, 8], say: 'オフィスからの同じ SSH（<b>' + FW_PK[2].src + '</b>）はルール <b>' + (FW_HIT[2] + 1) + '</b> に一致 → ACCEPT。', run: fwStep(2), wait: 3000 },
      { line: [9, 10], say: '<b>Postgres</b>（:5432）はルール <b>' + (FW_HIT[3] + 1) + '</b> に当たります。明示的な DROP なので、データベースに外部から届くことはありません。', run: fwStep(3), wait: 3000 },
      { line: [2, 3], say: 'サーバーが DNS リゾルバーに問い合わせました。<b>conntrack</b> がそれを覚えているので、<b>応答</b>はルール 1（ESTABLISHED）に一致します。ポートのルールは不要です。', run: fwStep(4), wait: 3200 },
      { line: [12, 13, 14], say: '順序が重要です。<b>先頭に</b>挿入したルール（「tcp をすべて破棄」）が HTTPS に先に一致し、Web サイトが落ちます。対処：そのルールを削除します。', run: function (a) {
        var b = px(a);
        b.rm('lg0 lg1 lg2 lg3 lg4', 'glow');
        b.show('rbad');
        range(FW_RULES.length).forEach(function (k) { b.move('r' + k, 336, FW_RY(k + 1)); b.text('r' + k + '-n', String(k + 2)); });
        b.move('rp', 336, FW_RY(FW_RULES.length + 1));
        fwPacket(b, 0);
        b.later(600, function () { fwWalk(b, 0, ['rbad'].concat(FW_ORDER), FW_HIT2); });
        b.later(1300, function () { fwLog(b, 0, FW_BAD.t, '新しいルール #1'); b.add('lg0', 'glow'); });
      }, wait: 3400 },
      { line: [16, 17, 18], say: '<b>DROP</b> は何も返しません。クライアントは SYN を約 <b>' + FW_SYN + ' s</b> 再送し続けます。<b>REJECT</b> はリセットで応答するので、クライアントはすぐに失敗します。', run: function (a) {
        var b = px(a);
        b.rm(fwRowIds, P + 'miss ' + P + 'hit glow'); b.hide('rbad lg');
        range(FW_RULES.length).forEach(function (k) { b.move('r' + k, 336, FW_RY(k)); b.text('r' + k + '-n', String(k + 1)); });
        b.move('rp', 336, FW_RY(FW_RULES.length));
        b.show('dr');
      }, wait: 3200 },
      { say: '必要なものだけを正しい順序で許可し、応答は状態に任せましょう。', run: function (a) {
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
    level: 'mid', id: 'websockets', title: 'WebSocket：双方向の接続', pillar: 'アプリケーション', file: 'terminal',
    tag: 'WebSocket は HTTP リクエストとして始まり、1 本の開いた接続に<b>アップグレード</b>します。そこでは<b>双方</b>がいつでも小さなフレームを送れます。',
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
      box('br', 16, 36, 150, 56, 'ブラウザ', 'チャットページ', 'blue') +
      box('sv', 634, 36, 150, 56, 'chat.example.com', ':443', 'gray') +
      it('mode', 290, 50, 'HTTP：尋ねる → 答える', { w: 220, h: 28, cls: 'nw-mode gray' }) +
      it('ev', 250, 98, '', { w: 300, h: 24, cls: 'nw-tag purple hidden' }) +
      it('poll', 16, 132, '<div class="hd">ポーリング · GET /new を ' + WS.every + ' s ごと</div><div class="' + P + 'ticks">' +
        WS_TICKS.map(function (t, k) {
          return '<span class="' + P + 'tick hidden" id="' + P + 'tk' + k + '"><b>t = ' + t + ' s</b><small id="' + P + 'tk' + k + '-s">[ ]</small></span>';
        }).join('') + '</div>' +
        '<div class="' + P + 'stat hidden" id="' + P + 'pstat">' + WS.window + ' s → <b>' + WS_POLLS + ' 回のリクエスト</b> × ' + WS.req + ' B = <b>' + fmt(WS_POLL_B) +
        ' B</b> · 新しいメッセージの平均待ち時間 <b>' + WS_WAIT + ' s</b></div>', { w: 768, cls: 'card amber hidden' }) +
      it('req', 16, 132, '<div class="hd">リクエスト →</div>' +
        hl('q0', '<b>GET</b> /chat HTTP/1.1') + hl('q1', 'Host: chat.example.com') + hl('q2', 'Upgrade: websocket', 'on') +
        hl('q3', 'Connection: Upgrade') + hl('q4', 'Sec-WebSocket-Key: ' + WS.key), { w: 372, cls: 'card blue hidden' }) +
      it('res', 412, 132, '<div class="hd">← レスポンス</div>' +
        hl('s0', 'HTTP/1.1 <b>101 Switching Protocols</b>', 'nw-stl') + hl('s1', 'Upgrade: websocket') + hl('s2', 'Connection: Upgrade') +
        hl('s3', 'Sec-WebSocket-Accept:') + hl('s4', '&nbsp;&nbsp;' + WS.accept, 'purple'), { w: 372, cls: 'card green hidden' }) +
      it('frm', 16, 150, '<div class="hd">フレーム · 各数バイト</div>' +
        '<div class="' + P + 'frow"><i>→ “' + WS_CLI.text + '”</i>' + wsCells(WS_CLI, 'green') + '<b>= ' + wsLen(WS_CLI) + ' B</b></div>' +
        '<div class="' + P + 'frow"><i>← “' + WS_SRV.text + '”</i>' + wsCells(WS_SRV, 'green') + '<b>= ' + wsLen(WS_SRV) + ' B</b></div>' +
        '<div class="' + P + 'stat">' + WS.window + ' s, ' + WS.msgs + ' 件のメッセージ：ポーリング <b>' + fmt(WS_POLL_B) + ' B</b> · WebSocket ' + WS.req + ' + ' + WS.msgs + ' × ' +
        wsLen(WS_SRV) + ' = <b>' + WS_B + ' B</b></div>', { w: 768, cls: 'card purple hidden' }) +
      moral('ws-moral', '一度アップグレードすれば、双方が 1 本の開いた接続で通信'),
    steps: [
      { line: 0, say: 'チャットページでは新しいメッセージを<b>すぐに</b>表示する必要があります。普通の HTTP では尋ねられるのはブラウザだけで、サーバーから先に話すことはできません。', run: function (a) {
        var b = px(a);
        b.draw('pipe'); b.send('br', 'sv', 'GET', ''); b.later(700, function () { b.send('sv', 'br', '200', 'ok'); });
      }, wait: 2600 },
      { line: [1, 2, 3], say: '<b>ポーリング</b>：間隔 ' + WS.every + ' s ごとに尋ねます。ほとんどの応答は空です。t = ' + WS_MSG_T + ' s に書かれたメッセージが取得されるのは <b>t = ' + WS_GOT + ' s</b>.', run: function (a) {
        var b = px(a);
        b.show('poll'); b.text('mode', 'HTTP ポーリング · 間隔 ' + WS.every + ' s'); b.tone('mode', 'amber');
        WS_TICKS.forEach(function (t, k) {
          b.later(k * 350, function () {
            b.show('tk' + k);
            if (t === WS_GOT) { b.set('tk' + k + '-s', '新着 1'); b.add('tk' + k, 'green'); }
          });
        });
      }, wait: 3000 },
      { line: [1, 2, 3], say: '1 分間では <b>' + WS_POLLS + ' 回のリクエスト</b>（各約 ' + WS.req + ' B）で合計 <b>' + fmt(WS_POLL_B) + ' B</b>、ほとんどが空です。そしてどのメッセージも平均 <b>' + WS_WAIT + ' s</b> 待ちます。', run: function (a) {
        px(a).show('pstat');
      }, wait: 3000 },
      { line: [4, 5, 6, 7, 8, 9, 10], say: '<b>WebSocket</b> は通常の HTTP GET として始まり、ランダムな<b>キー</b>とともに接続の<b>アップグレード</b>を求めます。', run: function (a) {
        var b = px(a);
        b.hide('poll'); b.show('req'); b.text('mode', 'HTTP GET + Upgrade'); b.tone('mode', 'blue');
        b.send('br', 'sv', 'Upgrade?', '');
      }, wait: 2800 },
      { line: [11, 12, 13, 14, 15], say: 'サーバーは <b>101 Switching Protocols</b> で応答します。<b>Accept</b> の値はキーのハッシュで、サーバーが要求を理解したことの証明です。', run: function (a) {
        var b = px(a);
        b.send('sv', 'br', '101', 'ok');
        b.later(600, function () { b.show('res'); b.add('s0', 'on'); });
      }, wait: 2800 },
      { line: [16, 17], say: 'これで<b>同じ TCP 接続</b>がフレームを双方向に運びます。サーバーは各メッセージを、生まれた瞬間にプッシュします。', run: function (a) {
        var b = px(a);
        b.rm('s0', 'on'); b.add('req res', 'dim');
        b.text('mode', 'WebSocket ⇄ オープン'); b.tone('mode', 'green'); b.status('sv', 'green', 'push 可能');
        b.send('sv', 'br', '“' + WS_SRV.text + '”', 'ok');
        b.later(800, function () { b.send('br', 'sv', '“' + WS_CLI.text + '”', ''); });
        b.later(1500, function () { b.send('sv', 'br', 'msg', 'ok'); });
      }, wait: 3000 },
      { line: [17, 18], say: 'フレームは小さいです：ブラウザからの “' + WS_CLI.text + '” は <b>' + wsLen(WS_CLI) + ' B</b> です（ブラウザのフレームは 4 バイトのマスクを含みます）。メッセージ ' + WS.msgs + ' 件の 1 分間で <b>' + WS_B + ' B</b> で済みます。ポーリングでは ' + fmt(WS_POLL_B) + ' B.', run: function (a) {
        var b = px(a);
        b.hide('req res'); b.show('frm');
      }, wait: 3200 },
      { line: 19, say: 'プロキシや NAT ルーターは<b>アイドル</b>状態の接続を閉じるため、ピアは <b>ping / pong</b> フレームを送ります。例えば間隔は ' + WS.ping + ' s.', run: function (a) {
        var b = px(a);
        b.show('ev'); b.text('ev', 'ping ⇄ pong · 間隔 ' + WS.ping + ' s'); b.tone('ev', 'purple');
        b.send('br', 'sv', 'ping', ''); b.later(700, function () { b.send('sv', 'br', 'pong', 'ok'); });
      }, wait: 2800 },
      { line: [20, 21], say: '終了するときは、各側が <b>Close</b> フレーム（コード 1000）を送り、その後 TCP が閉じます。ネットワークが切れた場合、ページは待ち時間を延ばしながら<b>再接続</b>します。', run: function (a) {
        var b = px(a);
        b.text('ev', 'close 1000 ⇄ close 1000 · その後 TCP FIN'); b.tone('ev', 'gray');
        b.send('br', 'sv', 'close', ''); b.later(700, function () { b.send('sv', 'br', 'close', ''); });
        b.later(1300, function () { b.text('mode', '切断'); b.tone('mode', 'gray'); b.status('sv', 'gray', ':443'); b.undraw('pipe'); });
      }, wait: 3000 },
      { say: '一度アップグレードすれば、長く続く双方向のチャネルになります。チャット、リアルタイム価格、マルチプレイヤーに最適です。', run: function (a) {
        px(a).show('ws-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tcp-vs-udp': {
      facts: [
        ['ヘッダーサイズ', 'UDP 8 B · TCP 20–60 B（加えて IPv4 20 B または IPv6 40 B）'],
        ['TCP が提供するもの', 'コネクション、順序どおりのバイト、再送、フロー制御と輻輳制御'],
        ['UDP が提供するもの', 'ポートとチェックサム。各データグラムは独立しており、失われたり、重複したり、順序が入れ替わったりする'],
        ['HOL ブロッキング', 'TCP セグメントが 1 つ失われると、再送されるまで後続のバイトがすべて止まる'],
        ['QUIC', 'UDP 上で動き、ストリームごとに独自の信頼性を加えるため、1 つの損失はそのストリームだけを止める']
      ],
      pitfalls: [
        'UDP は常に速いと思い込むこと。損失がなければ遅延はほぼ同じで、差が出るのはパケットが失われたときです。',
        '大きな UDP データグラムを送ること。経路 MTU を超えるものはフラグメント化され、1 つのフラグメントが失われるとデータグラム全体が失われます。',
        'TCP をメッセージ単位だと考えること。TCP はバイトストリームなので、受信側がメッセージの区切りを自分で決める必要があります（長さのプレフィックスや区切り文字）。',
        'シーケンス番号なしで UDP を使い、古いパケットや重複パケットが新しい状態を上書きしてしまうこと。'
      ],
      uses: [
        'TCP：Web ページ、API、ファイル転送、SSH、データベース接続、メール。',
        'UDP：DNS クエリ、音声・ビデオ通話（RTP）、オンラインゲーム、メトリクス（StatsD）、DHCP。',
        'QUIC / HTTP/3：HOL ブロッキングを避けるために UDP 上に作られた、信頼性のあるストリーム。'
      ],
      interview: [
        { q: 'TCP ではなく UDP を選ぶのはどんなときですか？', a: '完全なデータより新しいデータが重要なとき（音声、ビデオ、ゲームの状態など）や、再試行が安い DNS のような小さなリクエスト/レスポンスのやり取りです。必要な信頼性はアプリが追加します。' },
        { q: 'TCP の HOL ブロッキングとは何ですか？', a: 'TCP はバイトを順番どおりに届けるため、1 つのセグメントが失われると、後続のセグメントはすでに届いていても、失われたものが再送されるまで受信バッファで待ちます。' },
        { q: 'アプリが UDP の信頼性を高めるにはどうしますか？', a: 'シーケンス番号を付けて古いパケットや重複を捨て、必ず届くべきデータには ACK と再送を、さらにタイムアウトを加えます。QUIC は UDP の上でこれを完全に実装した例です。' }
      ]
    },
    'switching-arp': {
      facts: [
        ['ARP', 'ローカルネットワーク上で IPv4 アドレスを MAC アドレスに対応付ける。IPv6 では代わりに Neighbor Discovery を使う'],
        ['ブロードキャスト MAC', 'ff:ff:ff:ff:ff:ff — ネットワーク（1 つのブロードキャストドメイン）上のすべてのホストが受信する'],
        ['スイッチの学習', '送信元 MAC と、それが入ってきたポートを記録する。宛先が不明またはブロードキャストならフラッディングする'],
        ['エージング', 'スイッチの MAC エントリーは通常アイドル 300 秒で期限切れ。Linux の ARP エントリーは約 30 秒で STALE になる'],
        ['別サブネットへの通信', 'フレームはゲートウェイの MAC へ送られ、IP の宛先は遠くのホストのまま']
      ],
      pitfalls: [
        'スイッチ（MAC で転送、レイヤー 2）とルーター（IP で転送、レイヤー 3）を混同すること。',
        'IP アドレスの重複：2 台のホストが ARP に応答し、通信が両者の間で入れ替わります。',
        'ARP スプーフィングを忘れること：どのホストでも偽の “is-at” 応答を送れます。マネージドスイッチにはダイナミック ARP インスペクションがあります。',
        'スパニングツリーなしでスイッチ間にループを作り、1 つのブロードキャストがストームになること。'
      ],
      uses: [
        '<code>ip neigh</code> / <code>arp -a</code> で、ホストが LAN 上で誰と通信したかを確認する。',
        '仮想 IP がスタンバイサーバーに移ったときの Gratuitous ARP。近隣のホストがキャッシュを更新します。',
        'VLAN は 1 台の物理スイッチを複数のブロードキャストドメインに分けます。'
      ],
      interview: [
        { q: 'スイッチが知らない MAC 宛てのフレームを受け取ると、どうなりますか？', a: '入ってきたポート以外のすべてのポートにフレームをフラッディングします。宛先が応答するとスイッチはそのポートを学習し、以後のフレームはそこだけに送られます。' },
        { q: '別のネットワークへ送るとき、ホストがゲートウェイを ARP で調べるのはなぜですか？', a: 'Ethernet フレームはローカルネットワーク上の機器にしか届きません。ホストはフレームをゲートウェイの MAC へ送り、ルーターが IP パケットを遠くのホストへ転送します。' },
        { q: 'ブロードキャストドメインとは何ですか？', a: '互いのブロードキャストフレームを受信する機器の集まりで、通常は 1 つの VLAN またはサブネットです。ルーターはブロードキャストを転送しないので、ブロードキャストドメインを分けます。' }
      ]
    },
    'firewalls': {
      facts: [
        ['評価順序', 'ルールは順番に確認され、最初の一致が決める。一致なし → チェーンのデフォルトポリシー'],
        ['ステートフル', 'conntrack が接続を覚えているので、ESTABLISHED,RELATED のルール 1 つですべての応答を通せる'],
        ['DROP', '黙って破棄する。クライアントは再試行してタイムアウトする（Linux は SYN を約 127 秒で諦める）'],
        ['REJECT', 'TCP リセットか ICMP エラーで応答するため、クライアントはすぐに失敗する'],
        ['ツール', 'Linux の iptables / nftables、より簡単なフロントエンドの ufw、クラウドのセキュリティグループ']
      ],
      pitfalls: [
        'SSH を許可する前に SSH 経由でポリシーを DROP にして、自分を締め出すこと。',
        '具体的なルールの上に広いルールを追加し、具体的なルールに到達しなくなること。',
        'ESTABLISHED ルールを忘れること：外向きのリクエストは動くのに、その応答が破棄されます。',
        '「ちょっとテストするだけ」と 0.0.0.0/0 にポートを開け、そのまま消さないこと。'
      ],
      uses: [
        'すべてのサーバーにホストファイアウォール：サービスのポートと、既知の範囲からの SSH だけを許可する。',
        'クラウドのセキュリティグループ（ステートフル）とネットワーク ACL（ステートレス、ルール番号順）。',
        'データベースにはアプリサーバーからだけ届くようにし、インターネットからは決して届かないようにする。'
      ],
      interview: [
        { q: 'ファイアウォールにとって「ステートフル」とは何を意味しますか？', a: '接続を追跡することです。内側から始めた接続への応答は ESTABLISHED と認識されて許可され、応答用のポートを事前に開ける必要はありません。' },
        { q: 'DROP と REJECT、どちらを使いますか？', a: 'インターネットとの境界では DROP にしてスキャナーに何も与えません。信頼できるネットワーク内では REJECT にし、クライアントが明確な「connection refused」ですぐに失敗するようにします。' },
        { q: 'ルールの順序が重要なのはなぜですか？', a: '最初に一致したルールが勝つので、具体的なルールの上に置いた広いルールはそれを隠してしまいます。具体的なルールを先に、すべてを受け止めるポリシーを最後に置きます。' }
      ]
    },
    'websockets': {
      facts: [
        ['ハンドシェイク', '<code>Upgrade: websocket</code> 付きの HTTP GET → <code>101 Switching Protocols</code>'],
        ['Accept の値', 'base64(SHA-1(key + 固定 GUID 258EAFA5-…)) — サーバーが WebSocket を話せることを証明する'],
        ['フレームヘッダー', '小さなペイロードでは 2 B（長い場合は +2 または +8 B）。ブラウザ → サーバーのフレームには 4 B のマスクが加わる'],
        ['オペコード', '0x1 テキスト · 0x2 バイナリ · 0x8 close · 0x9 ping · 0xA pong'],
        ['URL', '<code>ws://</code> はポート 80、<code>wss://</code> は TLS 上で 443（本番では wss を使う）']
      ],
      pitfalls: [
        'アイドルタイムアウトの短いロードバランサーやプロキシが、静かな接続を黙って閉じること。ping を送りましょう。',
        '再接続のロジックがないこと：ネットワークは切れるので、待ち時間をランダムに延ばしながら再接続します（ジッター付きバックオフ）。',
        '短い HTTP リクエスト向けのサイズのサーバーで、何千ものソケットを開いたままにすること。',
        'Origin ヘッダーを確認しないこと。他のサイトがユーザーの Cookie を使ってソケットを開けてしまいます。'
      ],
      uses: [
        'チャット、リアルタイム通知、共同編集。',
        'リアルタイム価格、ダッシュボード、スポーツのスコア。',
        'ブラウザのマルチプレイヤーゲーム（UDP のようなデータには WebRTC / WebTransport）。'
      ],
      interview: [
        { q: 'WebSocket、ロングポーリング、Server-Sent Events の違いは？', a: 'ロングポーリングは各 HTTP リクエストをデータが来るまで開いたままにし、その後新しいリクエストを始めます。SSE は HTTP 上のサーバー → ブラウザの一方向ストリームです。WebSocket は完全な双方向チャネルで、クライアントも頻繁に送るときに使います。' },
        { q: 'ブラウザからサーバーへのフレームがマスクされるのはなぜですか？', a: '細工したバイトが、途中の古いプロキシに HTTP のように見えるのを防ぐためです（キャッシュポイズニング）。ランダムなマスクで、回線上のペイロードが予測できなくなります。' },
        { q: 'WebSocket サーバーをどうスケールさせますか？', a: '接続を多数のサーバーに分散し、pub/sub システムでサーバー間にメッセージを共有し、ロードバランサーが長寿命の接続とアップグレードに対応していることを確認します。' }
      ]
    }
  });
})();
