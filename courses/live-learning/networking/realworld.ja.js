/* Networking track — real-world lessons (level 'pro'): a slow website, a DNS outage after a
 * server move, an office VPN (full vs split tunnel), and a latency budget for a global API.
 * All four follow the fictional online shop Brightcart.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data next to each scene (with a check that
 * throws if it drifts), and every step sets its end state directly (a.later runs at once while
 * fast-forwarding), so a deep link lands on the same picture as live playback.
 * CSS lives in realworld.css; every class and element id here starts with dnw-p-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'dnw-p-';

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  /* 'a b c' (fixed keys) -> 'dnw-p-a dnw-p-b dnw-p-c' */
  var q = function (keys) { return keys.split(' ').map(function (k) { return P + k; }).join(' '); };
  var moral = function (id, y, text) { return I(P + id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* stage box in the track's look (nw-box from track.css): bold title + status line (<id>-s) */
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(P + id, x, y, '<b>' + title + '</b><small id="' + P + id + '-s">' + sub + '</small>', { w: w, h: h, cls: 'nw-box ' + (cls || 'gray') });
  };
  var status = function (a, id, t, text) { tone(a, P + id, t); a.set(P + id + '-s', text); };
  var field = function (id, label, value, hidden) {
    return '<div class="field' + (hidden ? ' hidden' : '') + '" id="' + P + id + '"><i>' + label + '</i><b id="' + P + id + '-v">' + value + '</b></div>';
  };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  var S = [];

  /* ======================= 1. Debugging a slow website ======================= */
  /* Phases of one page load: dns, tcp (1 RTT), tls (TLS 1.2: 2 RTT), wait (1 RTT + server time),
     download (size / bandwidth). Three measurements: as found, after gzip, after a CDN edge. */
  var SW_DNS = 40, SW_BW = 1.5, SW_BUDGET = 1000;          /* ms, KB per ms (about 12 Mbps), ms */
  var SW_CASE = [
    { rtt: 180, srv: 240, kb: 2400 },   /* as found: origin in us-east, no compression */
    { rtt: 180, srv: 240, kb: 600 },    /* fix 1: gzip on (text shrinks about 4x) */
    { rtt: 20, srv: 20, kb: 600 }       /* fix 2: CDN edge in Tokyo answers from cache */
  ];
  var SW_PH = [['dns', 'gray'], ['tcp', 'blue'], ['tls', 'purple'], ['待ち', 'amber'], ['ダウンロード', 'green']];
  var SW_MS = SW_CASE.map(function (c) { return [SW_DNS, c.rtt, 2 * c.rtt, c.rtt + c.srv, c.kb / SW_BW]; });
  var SW_TOT = SW_MS.map(sum);
  var SW_CUM = SW_MS[0].map(function (v, k) { return sum(SW_MS[0].slice(0, k + 1)); });
  var SW_DIST = 4 * SW_CASE[0].rtt;
  var SW_SAVE = [SW_TOT[0] - SW_TOT[1], SW_TOT[1] - SW_TOT[2]];
  if (SW_TOT.join() !== '2600,1400,540' || SW_CUM.join() !== '40,220,580,1000,2600' || SW_DIST !== 720 ||
      SW_SAVE.join() !== '1200,860' || !(SW_TOT[1] > SW_BUDGET && SW_TOT[2] <= SW_BUDGET)) throw new Error('nw-slow-website: data');
  var sec3 = function (ms) { return (ms / 1000).toFixed(3); };
  var sec2 = function (ms) { return (ms / 1000).toFixed(2) + ' s'; };
  var SW_X = 270, SW_PX = 0.19, SW_Y = function (k) { return 60 + k * 64; };
  var SW_ROWS = ['現状', '修正 1 · gzip', '修正 2 · CDN エッジ'];
  var swSeg = function (r, k) { return P + 'sw-s' + r + '-' + k; };
  var SW_ALLSEG = range(3).map(function (r) { return range(5).map(function (k) { return swSeg(r, k); }).join(' '); }).join(' ');
  var swRow = function (r) {
    var y = SW_Y(r);
    return I(P + 'sw-rl' + r, SW_X, y, '<b>' + SW_ROWS[r] + '</b><span>' + sec2(SW_TOT[r]) + '</span>', { cls: P + 'rl hidden' }) +
      I(P + 'sw-b' + r, SW_X, y + 20, SW_MS[r].map(function (ms, k) {
        var w = ms * SW_PX;
        return '<span class="' + P + 'seg ' + SW_PH[k][1] + '" id="' + swSeg(r, k) + '" style="width:' + w.toFixed(1) + 'px">' +
          (w >= 34 ? Math.round(ms) : '') + '</span>';
      }).join(''), { w: Math.ceil(SW_TOT[r] * SW_PX) + 2, h: 26, cls: P + 'bar hidden' });
  };
  var swHot = function (a, r, ks) {
    a.rm(SW_ALLSEG, P + 'hot');
    if (ks.length) a.add(ks.map(function (k) { return swSeg(r, k); }), P + 'hot');
  };

  S.push({
    level: 'pro', id: 'nw-slow-website', title: '遅い Web サイトのデバッグ', pillar: 'パフォーマンス', file: 'terminal',
    tag: 'Brightcart の商品ページは東京で 2.6 s かかります。読み込みの<b>各フェーズを測り</b>、<b>最も大きなバー</b>から直します。',
    code: [
      '$ SHOP=https://shop.brightcart.example/p/42',
      '$ curl -o /dev/null -s -w \'\\',
      'dns   %{time_namelookup}\\n\\',
      'tcp   %{time_connect}\\n\\',
      'tls   %{time_appconnect}\\n\\',
      'ttfb  %{time_starttransfer}\\n\\',
      'total %{time_total}\\n\' "$SHOP"',
      '# dns   0.040   <- cumulative seconds',
      '# tcp   0.220',
      '# tls   0.580',
      '# ttfb  1.000',
      '# total 2.600',
      '$ ping -c 3 shop.brightcart.example',
      '# rtt avg 180 ms   (origin in us-east)',
      '$ curl -sI "$SHOP" | grep -i length',
      '# content-length: 2457600   (no gzip)',
      '# app log: page rendered in 240 ms',
      '# fix 1: turn on gzip -> 600 KB',
      '$ curl --compressed -w ...  # 1.400',
      '# fix 2: CDN edge in Tokyo, cached',
      '$ curl -w ... "$SHOP"       # 0.540'
    ].join('\n'),
    html:
      I(P + 'sw-chip', 16, 14, '東京のユーザー → shop.brightcart.example', { cls: 'chip blue hidden' }) +
      I(P + 'sw-curl', 16, 46, '<div class="hd">curl -w · 秒</div>' +
        SW_PH.map(function (p, k) { return field('sw-c' + k, ['dns', 'tcp', 'tls', 'ttfb', 'total'][k], '–'); }).join(''),
        { w: 232, cls: 'card blue hidden' }) +
      I(P + 'sw-facts', 16, 260, '<div class="hd">手がかり</div>' +
        field('sw-k0', 'RTT（ping）', SW_CASE[0].rtt + ' ms', true) +
        field('sw-k1', 'ページサイズ', (SW_CASE[0].kb / 1000).toFixed(1) + ' MB', true) +
        field('sw-k2', 'サーバー時間', SW_CASE[0].srv + ' ms', true), { w: 232, cls: 'card amber hidden' }) +
      I(P + 'sw-bud', SW_X + SW_BUDGET * SW_PX, 50, '', { w: 0, h: 200, cls: P + 'bud hidden' }) +
      I(P + 'sw-budl', SW_X + SW_BUDGET * SW_PX + 6, 30, '予算 ' + sec2(SW_BUDGET), { cls: P + 'budl hidden' }) +
      range(3).map(swRow).join('') +
      I(P + 'sw-lg', SW_X, 252, SW_PH.map(function (p) { return '<span class="' + P + 'key ' + p[1] + '">' + p[0] + '</span>'; }).join(''), { w: 514, cls: P + 'lg hidden' }) +
      I(P + 'sw-fix', SW_X, 282, '<div class="hd">修正ログ</div>' +
        field('sw-f0', 'gzip: 2.4 MB → 0.6 MB', '−' + SW_SAVE[0] + ' ms → ' + sec2(SW_TOT[1]), true) +
        field('sw-f1', '東京の CDN エッジ（キャッシュヒット）', '−' + SW_SAVE[1] + ' ms → ' + sec2(SW_TOT[2]) + ' ✓', true), { w: 514, cls: 'card green hidden' }) +
      moral('sw-moral', 398, 'フェーズを測り、最も大きなバーから直す'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6], say: '東京の顧客が、商品ページが遅いと言っています。チームの予算は <b>1 s</b> です。何かを変える前に測ります：<code>curl -w</code> は各フェーズの終わりの時刻を出力します。', run: function (a) {
        a.show(q('sw-chip sw-curl sw-bud sw-budl'));
      }, wait: 3000 },
      { line: [7, 8, 9, 10, 11], say: '時刻は<b>累積</b>です：DNS 完了が 0.040 s、接続が 0.220、TLS が 0.580、最初のバイトが 1.000、最後のバイトが <b>2.600 s</b>。', run: function (a) {
        SW_CUM.forEach(function (ms, k) { a.later(k * 200, function () { a.set(P + 'sw-c' + k + '-v', sec3(ms)); }); });
      }, wait: 2800 },
      { line: [7, 8, 9, 10, 11], say: '各時刻を次の時刻から引くとフェーズになります：tcp <b>180</b>、tls <b>360</b>、wait <b>420</b>、download <b>1600 ms</b>。ウォーターフォールで、時間がどこにかかっているかが分かります。', run: function (a) {
        a.show(q('sw-rl0 sw-b0 sw-lg'));
        swHot(a, 0, []);
      }, wait: 3000 },
      { line: [12, 13], say: '<code>ping</code> の RTT は <b>180 ms</b> です：サーバーは us-east にあります。TCP に 1 往復、TLS 1.2 に 2 往復、リクエストにさらに 1 往復が必要です：4 × 180 = <b>' + SW_DIST + ' ms</b> が純粋に距離によるものです。', run: function (a) {
        a.show(q('sw-facts sw-k0'));
        swHot(a, 0, [1, 2, 3]);
      }, wait: 3200 },
      { line: [14, 15], say: '最も大きなバーは<b>ダウンロード</b>です：<b>圧縮なし</b>の HTML と JSON が 2.4 MB。約 1.5 MB/s では 1.6 s かかります。', run: function (a) {
        a.show(P + 'sw-k1');
        swHot(a, 0, [4]);
      }, wait: 3000 },
      { line: 16, say: 'サーバー自体のページ描画はわずか <b>240 ms</b> です。データベースのチューニングから始めても、節約できる時間は最も少なくなります。', run: function (a) {
        a.show(P + 'sw-k2');
        swHot(a, 0, [3]);
      }, wait: 2800 },
      { line: [17, 18], say: '修正 1：<b>gzip</b> を有効にします。テキストは約 4 分の 1 に縮むので、600 KB を 400 ms でダウンロードできます。合計 <b>' + sec2(SW_TOT[1]) + '</b>：大きく改善しましたが、まだ予算オーバーです。', run: function (a) {
        swHot(a, 1, [4]);
        a.show(q('sw-rl1 sw-b1 sw-fix sw-f0'));
      }, wait: 3200 },
      { line: [19, 20], say: '修正 2：<b>東京の CDN エッジ</b>からページを配信します。RTT は 20 ms に下がり、エッジはキャッシュから応答します。合計 <b>' + sec2(SW_TOT[2]) + '</b>：予算内です。', run: function (a) {
        swHot(a, 2, [1, 2, 3]);
        a.show(q('sw-rl2 sw-b2 sw-f1'));
        tone(a, P + 'sw-rl2', 'green');
      }, wait: 3200 },
      { line: [0, 1], say: 'ウォーターフォールは「サイトが遅い」を数字に変えます。最も大きなバーを直し、もう一度測りましょう。', run: function (a) {
        swHot(a, 0, []);
        a.show(P + 'sw-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. DNS outage after a server move ======================= */
  /* Times are minutes after the change at 10:00. A resolver that fetched the record `ago` minutes
     before the change keeps the old answer until -ago + TTL; if that is before 10:30 it has already
     fetched the new answer at that moment. */
  var DN_OLD = '203.0.113.20', DN_NEW = '198.51.100.40', DN_TTL = 86400, DN_LOW = 300, DN_NOW = 30, DN_T0 = 600;
  var DN_RES = [
    { name: 'ISP A', share: 35, ago: 1430 },
    { name: 'ISP B', share: 25, ago: 300 },
    { name: 'モバイル', share: 20, ago: 60 },
    { name: 'オフィス', share: 20, ago: 1420 }
  ];
  var dnExp = function (r) { return -r.ago + DN_TTL / 60; };
  var dnStale = function (r) { return dnExp(r) > DN_NOW; };
  var dnLeft = function (r) { return DN_TTL - (DN_NOW - (dnStale(r) ? -r.ago : dnExp(r))) * 60; };
  var dnClock = function (m) { var t = ((DN_T0 + m) % 1440 + 1440) % 1440; return ('0' + Math.floor(t / 60)).slice(-2) + ':' + ('0' + t % 60).slice(-2); };
  var DN_STALE = DN_RES.filter(dnStale);
  var DN_SHARE = sum(DN_STALE.map(function (r) { return r.share; }));
  var DN_LAST = Math.max.apply(null, DN_STALE.map(dnExp));
  if (DN_RES.map(dnLeft).join() !== '85200,66600,81000,85800' || DN_SHARE !== 45 || dnClock(DN_LAST) !== '09:00' ||
      dnClock(dnExp(DN_RES[1])) !== '05:00' || DN_LOW / 60 !== 5) throw new Error('nw-dns-outage: data');
  var DN_TX = 150, DN_TW = 610, dnX = function (m) { return DN_TX + m / 1440 * DN_TW; };
  var DN_LANE = [272, 302];       /* stale resolvers' lanes; the TTL-300 plan lane is at 336 */
  var dnRow = function (r, k) {
    return '<div class="' + P + 'tr hidden" id="' + P + 'dn-r' + k + '"><span>' + r.name + '</span><span>' + r.share + '%</span>' +
      '<b>' + (dnStale(r) ? DN_OLD : DN_NEW) + '</b><span>' + fmt(dnLeft(r)) + '</span></div>';
  };

  S.push({
    level: 'pro', id: 'nw-dns-outage', title: 'サーバー移行後の DNS 障害', pillar: 'DNS', file: 'terminal',
    tag: 'Brightcart は API を移し、旧サーバーを停止しました。するとユーザーのほぼ半数で障害が起きました。リゾルバーは <b>TTL</b> が切れるまで<b>旧 IP をキャッシュ</b>するからです。',
    code: [
      '# move the API to a new server',
      '$ N=api.brightcart.example',
      '$ dig +noall +answer $N',
      '# $N  86400  IN A 203.0.113.20   (old)',
      '# 10:00 change the A record',
      '$ dig @ns1.brightcart.example +short $N',
      '# 198.51.100.40         (authoritative)',
      '# 10:30 old server off: 45% errors!',
      '$ for r in $RESOLVERS; do',
      '>   dig @$r +noall +answer $N; done',
      '# ISP A   85200  IN A 198.51.100.40',
      '# ISP B   66600  IN A 203.0.113.20',
      '# mobile  81000  IN A 203.0.113.20',
      '# office  85800  IN A 198.51.100.40',
      '# fix now: old server proxies to new',
      '# better plan, a day before the move:',
      '#   lower the TTL to 300',
      '#   wait 86400 s for old copies to end',
      '# move day: change the A record',
      '# worst case stale: 300 s = 5 min',
      '# keep old server 1 h, then switch off'
    ].join('\n'),
    html:
      box('dn-auth', 16, 44, 186, 62, '権威サーバー', 'A ' + DN_OLD, 'blue hidden') +
      box('dn-err', 16, 128, 186, 62, 'API エラー', '0%', 'gray hidden') +
      I(P + 'dn-tb', 218, 36, '<div class="hd">各リゾルバーのコピー · 10:30</div>' +
        '<div class="' + P + 'tr ' + P + 'th"><span>リゾルバー</span><span>ユーザー</span><span>応答</span><span>残り TTL</span></div>' +
        DN_RES.map(dnRow).join(''), { w: 368, cls: 'card gray hidden' }) +
      box('dn-old', 602, 44, 182, 62, '旧サーバー', DN_OLD, 'green hidden') +
      box('dn-new', 602, 128, 182, 62, '新サーバー', DN_NEW, 'gray hidden') +
      I(P + 'dn-tl', 16, 236, '<div class="hd">旧 IP はいつ消える？</div>', { w: 768, h: 152, cls: 'card gray hidden' }) +
      DN_STALE.map(function (r, k) {
        var w = dnX(dnExp(r)) - DN_TX;
        return I(P + 'dn-ll' + k, 30, DN_LANE[k], r.name, { w: 110, h: 22, cls: P + 'lane hidden' }) +
          I(P + 'dn-lb' + k, DN_TX, DN_LANE[k], '旧 IP の期限 ' + dnClock(dnExp(r)), { w: Math.round(w), h: 22, cls: P + 'span amber hidden' });
      }).join('') +
      I(P + 'dn-pl', 30, 336, 'TTL 300 の計画', { w: 110, h: 22, cls: P + 'lane hidden' }) +
      I(P + 'dn-pb', DN_TX, 336, '', { w: 4, h: 22, cls: P + 'span green hidden' }) +
      I(P + 'dn-pt', DN_TX + 24, 336, '旧 IP は最大 5 分', { h: 22, cls: P + 'lane ' + P + 'ok hidden' }) +
      [0, 6, 12, 18, 24].map(function (h) {
        return I(P + 'dn-x' + h, Math.round(dnX(h * 60)) - 24, 362, dnClock(h * 60), { w: 48, cls: P + 'tick hidden' });
      }).join('') +
      moral('dn-moral', 398, '移行前に TTL を下げ、すべてのコピーが期限切れになるまで旧サーバーを残す'),
    steps: [
      { line: [0, 1, 2, 3], say: 'Brightcart は API を新しいサーバーに移します。A レコードは旧 IP を指し、TTL は <b>86400 s</b>：まる 1 日です。', run: function (a) {
        a.show(q('dn-auth dn-old dn-new dn-err'));
      }, wait: 2800 },
      { line: [4, 5, 6], say: '10:00 にチームがレコードを変更します。<b>権威</b>サーバーはすぐに新しい IP を返し、ノート PC からのテストも成功します。', run: function (a) {
        status(a, 'dn-auth', 'blue', 'A ' + DN_NEW);
        status(a, 'dn-new', 'green', '稼働中');
        a.send(P + 'dn-auth', P + 'dn-new', DN_NEW, 'ok');
      }, wait: 2800 },
      { line: 7, say: '10:30 に旧サーバーを停止します。DNS は変更済みなのに、エラーが API 呼び出しの <b>' + DN_SHARE + '%</b> に跳ね上がります。', run: function (a) {
        status(a, 'dn-old', 'red', '停止');
        status(a, 'dn-err', 'red', DN_SHARE + '% 失敗');
        a.flash(P + 'dn-err', 'shake');
      }, wait: 2800 },
      { line: [8, 9, 10, 11, 12, 13], say: 'ユーザーは権威サーバーには尋ねません。<b>リゾルバー</b>に尋ね、各リゾルバーは自分でキャッシュしたコピーを持っています。2 つはまだ<b>旧 IP</b> を返します。', run: function (a) {
        a.show(P + 'dn-tb');
        DN_RES.forEach(function (r, k) {
          a.later(k * 180, function () { a.show(P + 'dn-r' + k); tone(a, P + 'dn-r' + k, dnStale(r) ? 'red' : 'green'); });
        });
      }, wait: 3200 },
      { line: [11, 12], say: 'ISP B とモバイルキャリアは 10:00 より前にレコードを取得していました。そのユーザーは 25% + 20% = <b>' + DN_SHARE + '%</b>：失敗している割合とぴったり同じです。残り TTL は、各コピーがいつ期限切れになるかを示します。', run: function (a) {
        a.show(P + 'dn-tl');
        DN_STALE.forEach(function (r, k) { a.later(k * 300, function () { a.show(q('dn-ll' + k + ' dn-lb' + k)); }); });
        a.show(q('dn-x0 dn-x6 dn-x12 dn-x18 dn-x24'));
      }, wait: 3200 },
      { line: 14, say: '他人のキャッシュは誰もフラッシュできません。応急処置は、旧サーバーを再び起動し、新サーバーへの<b>プロキシ</b>にすることです。期限は最後のコピーが切れる明日の <b>' + dnClock(DN_LAST) + '</b> までです。', run: function (a) {
        status(a, 'dn-old', 'amber', 'プロキシ → 新サーバー');
        status(a, 'dn-err', 'green', '0% 失敗');
        a.send(P + 'dn-old', P + 'dn-new', 'プロキシ', 'ok');
      }, wait: 3200 },
      { line: [15, 16, 17], say: 'より良い計画は 1 日早く始まります：TTL を <b>300 s</b> に下げ、86400 s 待って、長く残るコピーをすべて消します。', run: function (a) {
        a.show(P + 'dn-pl');
        a.rm(q('dn-lb0 dn-lb1'), P + 'faint'); a.add(q('dn-lb0 dn-lb1'), P + 'faint');
      }, wait: 3000 },
      { line: [18, 19, 20], say: '移行当日、<b>5 分</b>より古いコピーはありません。安全網として旧サーバーを 1 時間動かしておき、その後停止します。', run: function (a) {
        a.show(q('dn-pb dn-pt'));
      }, wait: 3000 },
      { line: [16, 17, 18], say: 'TTL は、コピーがその期間生き続けてよいという約束です。移行はそれを前提に計画しましょう。', run: function (a) {
        a.show(P + 'dn-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Office VPN: full vs split tunnel ======================= */
  var VP_USERS = 40, VP_LINK = 100, VP_IN = 0.4, VP_OUT = 3.6;    /* people, Mbps, Mbps per person */
  var VP_FULL = Math.round(VP_USERS * (VP_IN + VP_OUT) * 10) / 10;
  var VP_SPLIT = Math.round(VP_USERS * VP_IN * 10) / 10;
  var vpPct = function (m) { return Math.round(m / VP_LINK * 100); };
  /* longest-prefix match over Mika's routes */
  var ip4 = function (s) { return s.split('.').reduce(function (n, o) { return n * 256 + (+o); }, 0); };
  var inNet = function (dst, cidr) {
    var p = cidr.split('/'), len = +p[1], m = len ? Math.pow(2, 32) - Math.pow(2, 32 - len) : 0;
    var and = function (x) { return x - (x % Math.pow(2, 32 - len)); };
    return len === 0 || (m && and(ip4(dst)) === and(ip4(p[0])));
  };
  var VP_WIKI = '10.0.5.20';
  var VP_RT = [['10.0.0.0/16', 'wg0'], ['10.0.5.0/24', 'wlan0'], ['10.0.5.20/32', 'wg0']];
  var vpPick = function (routes) {
    return routes.filter(function (r) { return inNet(VP_WIKI, r[0]); })
      .sort(function (x, y) { return +y[0].split('/')[1] - +x[0].split('/')[1]; })[0];
  };
  var VP_BEFORE = vpPick(VP_RT.slice(0, 2)), VP_AFTER = vpPick(VP_RT);
  if (VP_FULL !== 160 || VP_SPLIT !== 16 || vpPct(VP_FULL) !== 160 || vpPct(VP_SPLIT) !== 16 ||
      VP_BEFORE[1] !== 'wlan0' || VP_AFTER[1] !== 'wg0' || inNet('10.1.0.1', '10.0.0.0/16')) throw new Error('nw-office-vpn: data');
  var vpMeter = function (k, label, mbps, t) {
    return '<div class="' + P + 'meter ' + t + ' hidden" id="' + P + 'vp-m' + k + '"><span class="' + P + 'ml">' + label + '</span>' +
      '<span class="' + P + 'track"><i style="width:' + Math.min(100, vpPct(mbps)) + '%"></i></span>' +
      '<b>' + mbps + ' Mbps · ' + vpPct(mbps) + '%</b></div>';
  };
  var vpRoute = function (r, k) {
    var len = r[0].split('/')[1];
    return '<div class="' + P + 'rt' + (k === 2 ? ' hidden' : '') + '" id="' + P + 'vp-r' + k + '"><span>' + r[0] + '</span><span>dev ' + r[1] + '</span><em>/' + len + '</em></div>';
  };

  S.push({
    level: 'pro', id: 'nw-office-vpn', title: 'オフィス VPN：フルトンネルとスプリットトンネル', pillar: 'VPN', file: 'wg0.conf',
    tag: 'Brightcart の VPN は毎週月曜に固まっていました。<b>スプリットトンネル</b>で負荷は解決しましたが、今度はオフィスの範囲と<b>重複</b>する自宅ネットワークが wiki を使えなくしました。',
    code: [
      '# /etc/wireguard/wg0.conf   (laptop)',
      '[Interface]',
      'Address = 10.99.0.12/32',
      'DNS = 10.0.0.53',
      '[Peer]                 # office gateway',
      'Endpoint = vpn.brightcart.example:51820',
      'AllowedIPs = 0.0.0.0/0       # full tunnel',
      '# every packet -> office -> internet',
      '# Mon 09:00: 40 users x 4.0 Mbps',
      '#   = 160 Mbps on a 100 Mbps uplink',
      'AllowedIPs = 10.0.0.0/16     # split',
      '# only office traffic uses the tunnel',
      '#   load: 40 x 0.4 Mbps = 16 Mbps',
      '# direct traffic skips office firewall:',
      '#   keep DNS in tunnel, protect laptops',
      '$ ip route get 10.0.5.20    # the wiki',
      '# 10.0.5.20 dev wlan0   <- home Wi-Fi!',
      '$ ip route',
      '# 10.0.0.0/16 dev wg0',
      '# 10.0.5.0/24 dev wlan0   (longer wins)',
      'AllowedIPs = 10.0.0.0/16, 10.0.5.20/32',
      '# 10.0.5.20 dev wg0         (/32 wins)'
    ].join('\n'),
    html: svg(
      wire(P + 'vp-wl', 'M 174 138 H 262', { marker: 'none' }) +
      wire(P + 'vp-wt', 'M 388 128 L 476 92', { marker: 'none', cls: 'dashed ' + P + 'tun' }) +
      wire(P + 'vp-ww', 'M 622 90 H 634', { marker: 'none' }) +
      wire(P + 'vp-wh', 'M 549 122 V 195 H 600', { cls: P + 'hair' }) +
      wire(P + 'vp-wd', 'M 388 150 L 600 195', { cls: P + 'dir' })) +
      I(P + 'vp-home', 8, 64, '<span class="region-l">自宅 Wi-Fi · 10.0.5.0/24</span>', { w: 196, h: 144, cls: 'region hidden' }) +
      box('vp-lap', 24, 108, 150, 60, 'Mika のノート PC', 'wg0 10.99.0.12', 'blue hidden') +
      box('vp-net', 262, 108, 126, 60, 'インターネット', 'パブリック', 'gray hidden') +
      I(P + 'vp-off', 462, 22, '<span class="region-l">オフィス · 10.0.0.0/16</span>', { w: 322, h: 120, cls: 'region hidden' }) +
      box('vp-gw', 476, 58, 146, 64, 'VPN ゲートウェイ', '上り回線 ' + VP_LINK + ' Mbps', 'purple hidden') +
      box('vp-wiki', 634, 58, 140, 64, 'wiki', VP_WIKI, 'gray hidden') +
      box('vp-saas', 600, 166, 184, 58, 'ビデオ通話', 'インターネット上の SaaS', 'gray hidden') +
      I(P + 'vp-load', 16, 230, '<div class="hd">オフィスの上り回線 · 月曜 09:00</div>' +
        vpMeter(0, 'フルトンネル', VP_FULL, 'red') + vpMeter(1, 'スプリットトンネル', VP_SPLIT, 'green') +
        field('vp-tr', 'trade-off', 'オフィスのファイアウォールを通らない', true), { w: 384, cls: 'card gray hidden' }) +
      I(P + 'vp-rtc', 412, 230, '<div class="hd">Mika · ip route get ' + VP_WIKI + '</div>' +
        VP_RT.map(vpRoute).join('') +
        field('vp-res', '使われる経路', '–'), { w: 372, cls: 'card gray hidden' }) +
      moral('vp-moral', 398, 'オフィスに必要なものだけをトンネルに通し、そのアドレス範囲は他と重ならないようにする'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5], say: 'Brightcart の ' + VP_USERS + ' 人のスタッフは在宅勤務で、<b>WireGuard VPN</b> 経由でオフィスのアプリを使います。オフィスの上り回線は <b>' + VP_LINK + ' Mbps</b> です。', run: function (a) {
        a.show(q('vp-home vp-lap vp-net vp-off vp-gw vp-wiki vp-saas'));
        a.draw(q('vp-wl vp-wt vp-ww'));
      }, wait: 2800 },
      { line: [6, 7], say: '<code>AllowedIPs = 0.0.0.0/0</code> は<b>フルトンネル</b>です。ビデオ通話も含め、すべてのパケットがまずオフィスへ行きます。通話は上り回線から入り、そのまままた出ていきます。', run: function (a) {
        a.draw(P + 'vp-wh');
        status(a, 'vp-saas', 'amber', 'オフィス経由');
        a.send(P + 'vp-lap', P + 'vp-gw', 'ビデオ', '');
        a.later(800, function () { a.send(P + 'vp-gw', P + 'vp-saas', 'ビデオ', ''); });
      }, wait: 3000 },
      { line: [8, 9], say: '月曜 09:00： ' + VP_USERS + ' 人 × 4.0 Mbps = <b>' + VP_FULL + ' Mbps</b>、上り回線は ' + VP_LINK + ' Mbps です。使用率は ' + vpPct(VP_FULL) + '% となり、通話が固まり、wiki も固まります。', run: function (a) {
        a.show(q('vp-load vp-m0'));
        status(a, 'vp-gw', 'red', vpPct(VP_FULL) + '% · 過負荷');
        a.flash(P + 'vp-gw', 'shake');
      }, wait: 3000 },
      { line: [10, 11], say: 'オフィス向けの通信は 1 人あたり 0.4 Mbps だけです。<b>スプリットトンネル</b>は 10.0.0.0/16 だけを wg0 に通し、ビデオは直接インターネットへ向かいます。', run: function (a) {
        a.rm(P + 'vp-wh', 'drawn'); a.draw(P + 'vp-wd');
        status(a, 'vp-saas', 'green', '直接');
        a.send(P + 'vp-net', P + 'vp-saas', 'ビデオ', 'ok');
      }, wait: 3000 },
      { line: 12, say: '上り回線の負荷は ' + VP_USERS + ' × 0.4 = <b>' + VP_SPLIT + ' Mbps</b>、回線の ' + vpPct(VP_SPLIT) + '% に下がります。', run: function (a) {
        a.show(P + 'vp-m1');
        status(a, 'vp-gw', 'green', vpPct(VP_SPLIT) + '% · 問題なし');
      }, wait: 2600 },
      { line: [3, 13, 14], say: 'トレードオフ：直接の通信はもうオフィスのファイアウォールを通りません。フィルタリングのために社内 DNS（10.0.0.53）はトンネル内に残し、各ノート PC 自体を保護します。', run: function (a) {
        a.show(P + 'vp-tr');
      }, wait: 3200 },
      { line: [15, 16], say: 'チケット：Mika が <b>' + VP_WIKI + '</b> の wiki を開けません。<code>ip route get</code> を見ると、パケットはトンネルではなく自宅 Wi-Fi の <b>wlan0</b> から出ています。', run: function (a) {
        a.show(P + 'vp-rtc');
        a.set(P + 'vp-res-v', 'dev ' + VP_BEFORE[1] + ' ✗'); tone(a, P + 'vp-res-v', 'red');
        status(a, 'vp-wiki', 'red', '到達不能');
        a.send(P + 'vp-lap', [100, 196], VP_WIKI, 'bad');
      }, wait: 3000 },
      { line: [17, 18, 19], say: 'Mika の自宅ルーターも <b>10.0.5.0/24</b> を使っています。/24 は VPN の /16 より長いので、自宅のルートが勝ちます：<b>最長プレフィックス一致</b>です。', run: function (a) {
        a.add(P + 'vp-r1', P + 'win'); tone(a, P + 'vp-r1', 'red');
        a.add(P + 'vp-r0', P + 'lose');
      }, wait: 3000 },
      { line: [20, 21], say: '対処：AllowedIPs に <b>10.0.5.20/32</b> を追加します。/32 は /24 に勝つので、wiki は再びトンネルを通ります。長期的には、オフィスのネットワークに珍しいアドレス範囲を割り当てます。', run: function (a) {
        a.rm(P + 'vp-r1', P + 'win'); tone(a, P + 'vp-r1', null); a.add(P + 'vp-r1', P + 'lose');
        a.show(P + 'vp-r2'); a.add(P + 'vp-r2', P + 'win'); tone(a, P + 'vp-r2', 'green');
        a.set(P + 'vp-res-v', 'dev ' + VP_AFTER[1] + ' ✓'); tone(a, P + 'vp-res-v', 'green');
        status(a, 'vp-wiki', 'green', VP_WIKI + ' ✓');
        a.send(P + 'vp-lap', P + 'vp-gw', '/32', 'ok');
        a.later(800, function () { a.send(P + 'vp-gw', P + 'vp-wiki', 'wiki', 'ok'); });
      }, wait: 3200 },
      { line: [10, 20], say: 'オフィス向けの通信だけをトンネルに通し、家庭であまり使われない範囲をオフィスに選びましょう。', run: function (a) {
        a.show(P + 'vp-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. A latency budget for a global API ======================= */
  var LB_KM_MS = 200, LB_DETOUR = 1.5, LB_SRV = 80, LB_BUDGET = 300, LB_NEAR = 10;
  var LB_CITY = [
    { name: 'フランクフルト', km: 6400 },
    { name: '東京', km: 10800 },
    { name: 'サンパウロ', km: 7600 }
  ];
  var lbRtt = function (km) { return 2 * km * LB_DETOUR / LB_KM_MS; };
  /* [setup (TCP + TLS 1.3), request trip, server] for each way of calling the API */
  var LB_MODE = {
    cold: function (r) { return [2 * r, r, LB_SRV]; },
    warm: function (r) { return [0, r, LB_SRV]; },
    edge: function (r) { return [2 * LB_NEAR, LB_NEAR + r, LB_SRV]; }
  };
  var lbTot = function (mode, c) { return sum(LB_MODE[mode](lbRtt(c.km))); };
  var LB_REGION = 3 * LB_NEAR + LB_SRV;
  var LB_OPT = [
    { name: '現状のまま', worst: Math.max.apply(null, LB_CITY.map(function (c) { return lbTot('cold', c); })), cost: 0 },
    { name: 'edge proxy', worst: Math.max.apply(null, LB_CITY.map(function (c) { return lbTot('edge', c); })), cost: 400 },
    { name: '3 リージョン', worst: LB_REGION, cost: 4500 }
  ];
  var LB_PICK = LB_OPT.filter(function (o) { return o.worst <= LB_BUDGET; }).sort(function (x, y) { return x.cost - y.cost; })[0];
  var LB_TOKYO = LB_CITY[1], LB_TR = lbRtt(LB_TOKYO.km), LB_LEFT = LB_BUDGET - lbTot('edge', LB_TOKYO);
  var tots = function (mode) { return LB_CITY.map(function (c) { return lbTot(mode, c); }).join(); };
  if (LB_CITY.map(function (c) { return lbRtt(c.km); }).join() !== '96,162,114' || tots('cold') !== '368,566,422' ||
      tots('warm') !== '176,242,194' || tots('edge') !== '206,272,224' || LB_REGION !== 110 ||
      LB_PICK !== LB_OPT[1] || LB_LEFT !== 28 || LB_LEFT - LB_TR >= 0) throw new Error('nw-latency-budget: data');
  var LB_X = 262, LB_PX = 0.8, lbY = function (k) { return 66 + k * 52; };
  var LB_SEG = [['準備：TCP + TLS', 'amber'], ['リクエストの往復', 'blue'], ['サーバー', 'green']];
  var lbSeg = function (c, j) { return P + 'lb-s' + c + '-' + j; };
  var lbSet = function (a, mode) {
    LB_CITY.forEach(function (c, k) {
      var segs = LB_MODE[mode](lbRtt(c.km)), t = sum(segs), ok = t <= LB_BUDGET;
      segs.forEach(function (ms, j) {
        a.css(lbSeg(k, j), 'width', (ms * LB_PX).toFixed(1) + 'px');
        a.text(lbSeg(k, j), ms * LB_PX >= 34 ? String(ms) : '');
        a.rm(lbSeg(k, j), P + 'zero'); if (!ms) a.add(lbSeg(k, j), P + 'zero');
      });
      a.set(P + 'lb-t' + k, t + ' ms ' + (ok ? '✓' : '✗'));
      tone(a, P + 'lb-t' + k, ok ? 'green' : 'red');
    });
  };
  var lbOptRow = function (o, k) {
    return '<div class="' + P + 'op hidden" id="' + P + 'lb-o' + k + '"><span>' + o.name + '</span><span>' + o.worst + ' ms</span>' +
      '<span>$' + fmt(o.cost) + '</span><b>' + (o.worst <= LB_BUDGET ? '✓' : '✗') + '</b></div>';
  };

  S.push({
    level: 'pro', id: 'nw-latency-budget', title: 'グローバル API のレイテンシ予算', pillar: 'パフォーマンス', file: 'budget.py', lang: 'python',
    tag: '距離は、どんなサーバーチューニングでも超えられない下限を決めます。都市ごとに<b>ラウンドトリップを数え</b>、<b>300 ms</b> の予算に収まる最も安い設計を選びます。',
    code: [
      'KM_PER_MS = 200     # light in fibre',
      'DETOUR = 1.5        # cables detour',
      'SERVER, BUDGET = 80, 300            # ms',
      'def rtt(km):',
      '    return 2 * km * DETOUR / KM_PER_MS',
      'def cold(r):     # TCP + TLS 1.3 + request',
      '    return 3 * r + SERVER',
      'def warm(r):     # connection reused',
      '    return r + SERVER',
      'def edge(r, near=10):  # handshakes nearby',
      '    return 3 * near + r + SERVER',
      'CITIES = {"Frankfurt": 6400,',
      '          "Tokyo": 10800,',
      '          "Sao Paulo": 7600}',
      'for city, km in CITIES.items():',
      '    r = rtt(km)',
      '    print(city, cold(r), warm(r), edge(r))',
      '# Tokyo 566.0 242.0 272.0',
      'OPTIONS = [("as is", 566, 0),',
      '           ("edge proxy", 272, 400),',
      '           ("3 regions", 110, 4500)]',
      'ok = [o for o in OPTIONS if o[1] <= BUDGET]',
      'print(min(ok, key=lambda o: o[2]))',
      '# (\'edge proxy\', 272, 400)',
      '# Tokyo has 300 - 272 = 28 ms left'
    ].join('\n'),
    html:
      I(P + 'lb-org', 16, 14, 'オリジン：us-east · checkout API', { cls: 'chip purple hidden' }) +
      I(P + 'lb-bud', LB_X + LB_BUDGET * LB_PX, 56, '', { w: 0, h: 148, cls: P + 'bud hidden' }) +
      I(P + 'lb-budl', LB_X + LB_BUDGET * LB_PX + 6, 36, '予算 ' + LB_BUDGET + ' ms', { cls: P + 'budl hidden' }) +
      LB_CITY.map(function (c, k) {
        var y = lbY(k);
        return I(P + 'lb-c' + k, 16, y, '<b>' + c.name + '</b><small id="' + P + 'lb-c' + k + '-s">' + fmt(c.km) + ' km</small>', { w: 236, h: 30, cls: P + 'city hidden' }) +
          I(P + 'lb-b' + k, LB_X, y, range(3).map(function (j) {
            return '<span class="' + P + 'seg ' + LB_SEG[j][1] + '" id="' + lbSeg(k, j) + '" style="width:0"></span>';
          }).join(''), { w: 456, h: 30, cls: P + 'bar ' + P + 'grow hidden' }) +
          I(P + 'lb-t' + k, 722, y + 3, '–', { w: 62, h: 24, cls: P + 'pill gray hidden' });
      }).join('') +
      I(P + 'lb-lg', LB_X, 208, LB_SEG.map(function (s) { return '<span class="' + P + 'key ' + s[1] + '">' + s[0] + '</span>'; }).join(''), { w: 456, cls: P + 'lg hidden' }) +
      I(P + 'lb-phy', 16, 234, '<div class="hd">物理</div>' +
        field('lb-p0', 'ファイバー中の光', LB_KM_MS + ' km/ms') + field('lb-p1', 'ケーブルの迂回', '× ' + LB_DETOUR) +
        field('lb-p2', '東京の RTT', LB_TR + ' ms'), { w: 300, cls: 'card blue hidden' }) +
      I(P + 'lb-hr', 16, 234, '<div class="hd">東京の予算</div>' +
        field('lb-h0', '使用済み（エッジプロキシ）', lbTot('edge', LB_TOKYO) + ' ms') + field('lb-h1', '残り', LB_LEFT + ' ms') +
        field('lb-h2', 'us-east への呼び出し +1', '+' + LB_TR + ' ms ✗'), { w: 300, cls: 'card amber hidden' }) +
      I(P + 'lb-opt', 330, 234, '<div class="hd">選択肢 · 最も遅い都市</div>' +
        '<div class="' + P + 'op ' + P + 'th"><span>設計</span><span>コールド</span><span>月額</span><b></b></div>' +
        LB_OPT.map(lbOptRow).join(''), { w: 454, cls: 'card gray hidden' }) +
      moral('lb-moral', 398, 'ラウンドトリップを数え、ハンドシェイクをユーザーの近くに移す'),
    steps: [
      { line: [2, 11, 12, 13], say: 'Brightcart の checkout API は <b>us-east</b> で動いています。目標：フランクフルト、東京、サンパウロの買い物客に <b>' + LB_BUDGET + ' ms</b> 以内に応答すること。', run: function (a) {
        a.show(q('lb-org lb-bud lb-budl'));
        LB_CITY.forEach(function (c, k) { a.later(k * 200, function () { a.show(q('lb-c' + k + ' lb-b' + k + ' lb-t' + k)); }); });
      }, wait: 2800 },
      { line: [0, 1, 3, 4], say: 'まず物理です：ファイバー中の光は <b>1 ms あたり約 200 km</b> 進み、ケーブルは約 1.5 倍遠回りします。東京は 10,800 km 先なので、RTT = 2 × 10,800 × 1.5 / 200 = <b>' + LB_TR + ' ms</b>。', run: function (a) {
        a.show(P + 'lb-phy');
        LB_CITY.forEach(function (c, k) { a.set(P + 'lb-c' + k + '-s', fmt(c.km) + ' km · RTT ' + lbRtt(c.km)); });
      }, wait: 3400 },
      { line: [5, 6, 14, 15, 16], say: '<b>新しい接続</b>では、リクエスト（1 RTT）の前に TCP（1 RTT）と TLS 1.3（1 RTT）がかかり、さらにサーバー時間が 80 ms かかります。コールドな呼び出しは ' + tots('cold').split(',').join(', ') + ' ms で、すべて予算オーバーです。', run: function (a) {
        a.show(P + 'lb-lg');
        lbSet(a, 'cold');
      }, wait: 3400 },
      { line: [7, 8], say: '<b>再利用</b>した接続なら、残るのはリクエストの往復だけです： ' + tots('warm').split(',').join(', ') + ' ms。ただし新しい訪問者や、ネットワークが変わったスマートフォンは、すべてコールドから始まります。', run: function (a) {
        lbSet(a, 'warm');
      }, wait: 3200 },
      { line: [9, 10, 17], say: '案 B：<b>エッジプロキシ</b>をユーザーから ' + LB_NEAR + ' ms の場所に置きます。TCP と TLS を近くで処理し、us-east へのウォームな接続を保ちます。これでコールドな呼び出しは ' + tots('edge').split(',').join(', ') + ' ms。', run: function (a) {
        lbSet(a, 'edge');
      }, wait: 3400 },
      { line: [18, 19, 20], say: '案 C：API を<b>3 つのリージョン</b>で動かします。どの都市も ' + LB_REGION + ' ms になりますが、コストは 10 倍以上で、データベースを海を越えて同期する必要があります。', run: function (a) {
        a.show(P + 'lb-opt');
        LB_OPT.forEach(function (o, k) { a.later(k * 200, function () { a.show(P + 'lb-o' + k); tone(a, P + 'lb-o' + k, o.worst <= LB_BUDGET ? 'gray' : 'red'); }); });
      }, wait: 3200 },
      { line: [21, 22, 23], say: '数字で決めます：予算を満たす設計を残し、その中で最も安いものを選びます。それは<b>エッジプロキシ</b>で、月額 $' + LB_OPT[1].cost + ' です。', run: function (a) {
        a.rm(q('lb-o0 lb-o1 lb-o2'), P + 'win');
        a.add(P + 'lb-o1', P + 'win'); tone(a, P + 'lb-o1', 'green');
      }, wait: 3000 },
      { line: 24, say: '残りの予算も管理します：東京に残っているのは <b>' + LB_LEFT + ' ms</b> だけです。us-east への呼び出しをもう 1 つ直列に加えると ' + LB_TR + ' ms 増えて予算を超えるので、追加の呼び出しは並列にするかキャッシュします。', run: function (a) {
        a.hide(P + 'lb-phy'); a.show(P + 'lb-hr');
      }, wait: 3400 },
      { line: [5, 9], say: '距離は変えられません。変えられるのは、それを越えるラウンドトリップの回数です。', run: function (a) {
        a.show(P + 'lb-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'nw-slow-website': {
      facts: [
        ['curl -w のタイミング', '<code>time_namelookup</code>、<code>time_connect</code>、<code>time_appconnect</code>、<code>time_starttransfer</code>、<code>time_total</code>：すべて開始からの計測なので、差を取るとフェーズになる'],
        ['新しい HTTPS ページあたりのラウンドトリップ', 'TCP 1 + TLS 1.2 で 2（TLS 1.3 は 1）+ リクエスト 1。それぞれ 1 RTT かかる'],
        ['TTFB', '最初のバイトまでの時間 = 1 RTT + サーバー自身の処理'],
        ['圧縮', 'gzip や Brotli は通常 HTML、CSS、JS、JSON を 3–5 分の 1 に縮める。画像はすでに圧縮済み']
      ],
      pitfalls: [
        '時間が実際どこにかかっているかを測る前に、データベースのチューニングから始めること。',
        'サーバーのすぐ隣のオフィスからだけテストすること。そこでは RTT がごく小さくなります。',
        'curl の累積時間を、それぞれ別のフェーズであるかのように読むこと。',
        '1 つのリクエストだけを見ること：80 個のファイルを読み込むページでは、ラウンドトリップがすべて掛け算で効いてきます。'
      ],
      uses: [
        'ブラウザの DevTools のネットワークのウォーターフォールは、すべてのファイルについて同じフェーズを表示します。',
        '合成監視は複数の都市から毎分 <code>curl -w</code> を実行し、最も遅いフェーズでアラートを出します。',
        'リアルユーザーモニタリング（Navigation Timing API）は、実際の訪問者からこれらのタイミングを集めます。'
      ],
      interview: [
        { q: '遠くのユーザーにとってだけページが遅いです。最初にどこを見ますか？', a: 'ラウンドトリップです。DNS、TCP、TLS、TTFB はすべて RTT とともに増えます。ラウンドトリップを減らす（TLS 1.3、keep-alive、HTTP/2 や 3）か距離を縮める（CDN のエッジ）ほうが、速いサーバーより効果があります。' },
        { q: '1 つの HTTPS リクエストの時間をどう分解しますか？', a: '<code>curl -w</code> かブラウザのウォーターフォールを使います：DNS 検索、TCP 接続、TLS ハンドシェイク、最初のバイトの待ち、コンテンツのダウンロード。累積時間の差を取って各フェーズを求めます。' },
        { q: 'キャッシュされていないページでも CDN で速くなるのはなぜですか？', a: 'TCP と TLS のハンドシェイクが近くのエッジとの短い RTT で行われ、エッジはオリジンへのウォームで調整済みの接続を保っているので、長いラウンドトリップを払う回数が減ります。' }
      ]
    },
    'nw-dns-outage': {
      facts: [
        ['TTL', 'リゾルバーが応答を保持してよい秒数。dig はそのリゾルバーのコピーの残り秒数を表示する'],
        ['全体のフラッシュはない', '消せるのは自分が運用するキャッシュだけ。他のリゾルバーは TTL が切れるまでコピーを保持する'],
        ['安全な移行', '変更の少なくとも旧 TTL 1 回分前に TTL を下げ、変更し、旧サーバーをしばらく残し、その後 TTL を元に戻す'],
        ['ネガティブキャッシュ', '「そのような名前はない」という応答もキャッシュされる。期間はゾーンの SOA レコードで設定する']
      ],
      pitfalls: [
        '権威サーバーや自分のノート PC だけでテストすること。そこではすでに新しい応答が見えています。',
        '移行当日に TTL を下げること：古く長いコピーはすでに出回っています。',
        '変更した瞬間に旧サーバーを停止すること。',
        'アプリや古いクライアントの中には TTL より長く DNS をキャッシュするものがあるので、旧 IP への通信を見てから停止します。'
      ],
      uses: [
        'データセンターやクラウドの移行、ドメインの新しいホスティング事業者への移管。',
        'DNS で行うブルーグリーン切り替え。短い TTL なら素早くロールバックできます。',
        'DNS レコードの変更でフェイルオーバーする災害復旧計画。'
      ],
      interview: [
        { q: '1 時間前に A レコードを変更したのに、まだ旧サーバーに届くユーザーがいます。なぜですか？', a: 'そのユーザーのリゾルバーが古い応答をキャッシュしており、TTL が切れるまで保持することがあるからです。それを消すことはできないので、旧 TTL が過ぎるまで旧サーバーに応答（または転送）させ続けます。' },
        { q: 'ダウンタイムをほぼなくす DNS の切り替えをどう計画しますか？', a: '少なくとも旧 TTL 1 回分前に、TTL を数分に下げます。レコードを変更し、両方のサーバーを動かしたまま通信の移動を見守り、旧サーバーを停止し、その後 TTL を元に戻します。' },
        { q: '常に非常に低い TTL にしておくコストは何ですか？', a: 'クエリが増えてユーザーの名前解決のレイテンシが増え、権威サーバーの負荷が増え、DNS プロバイダーが障害を起こしたときの保護が弱まります。' }
      ]
    },
    'nw-office-vpn': {
      facts: [
        ['フルトンネル', 'AllowedIPs 0.0.0.0/0：すべての通信がオフィスを通り、検査できる。その代わり上り回線の容量とレイテンシを使う'],
        ['スプリットトンネル', 'オフィスのプレフィックスだけが VPN を使い、それ以外は直接インターネットへ向かう'],
        ['ルートの選択', 'インターフェースに関係なく、一致する最も長いプレフィックスが勝つ'],
        ['WireGuard AllowedIPs', 'クライアントでは、トンネルのルーティングテーブルであると同時に、ピアから受け入れる送信元アドレスのリストでもある']
      ],
      pitfalls: [
        '192.168.0.0/24、192.168.1.0/24、10.0.0.0/24 のような、家庭でよく使われる範囲にオフィスのネットワークを置くこと。',
        '全員が月曜 09:00 に接続するのに、平均負荷で VPN の規模を決めること。',
        'ノート PC に DNS フィルタリングやエンドポイント保護がないままスプリットトンネルにすること。',
        'ビデオ通話をオフィス経由で折り返させること（ヘアピン）。レイテンシが増え、上り回線の使用量が倍になります。'
      ],
      uses: [
        '社内ツール（wiki、Git、データベース）へのリモートワークのアクセス。',
        '支社を本社やクラウドのネットワークにつなぐサイト間 VPN。',
        'ネットワークのトンネルをアプリごとのチェックに置き換えるゼロトラストのアクセスプロキシ。'
      ],
      interview: [
        { q: 'フルトンネルとスプリットトンネル、どう選びますか？', a: 'すべての通信を検査する必要があるか、固定 IP から出る必要があるならフルトンネル。上り回線の容量とレイテンシがより重要ならスプリットトンネルです。スプリットトンネルでは、DNS とセキュリティツールを端末に残します。' },
        { q: 'リモートのユーザーが、あるオフィスのサブネットにだけ届きません。他は動きます。何を確認しますか？', a: 'そのアドレスで <code>ip route get</code> を実行します。重複していてより具体的な自宅やホテルのネットワークのルートが、通信をトンネルではなくローカルのインターフェースに送っていることがよくあります。' },
        { q: '家庭のネットワークとのアドレス重複をどう避けますか？', a: 'オフィスやクラウドのネットワークを、あまり使われないブロック（例えば 10.0.0.0/8 や 172.16.0.0/12 のうちデフォルトから離れた部分）で採番するか、主要なサービスに個別のホストルートを追加します。' }
      ]
    },
    'nw-latency-budget': {
      facts: [
        ['ファイバー中の速度', '約 200,000 km/s。直線距離 100 km ごとにおよそ 1 ms の RTT'],
        ['コールドな HTTPS 呼び出し', 'TCP 1 RTT + TLS 1.3 1 RTT + リクエスト 1 RTT + サーバー時間（TLS 1.2 ではさらに 1 RTT。QUIC は TCP と TLS をまとめる）'],
        ['エッジでの終端', 'TCP と TLS はユーザーの近くで終わり、エッジはオリジンへのウォームな接続を再利用する'],
        ['予算', '目標（例えば p95 300 ms）を、ネットワーク、サーバー、直列の呼び出しに分配する']
      ],
      pitfalls: [
        '近くのオフィスから測り、すべてのユーザーが同じ RTT だと思い込むこと。',
        '平均で予算を立てること：p95 を決めるのは、遅いコールドなリクエストです。',
        'サービス呼び出しを直列に追加すること：長距離の呼び出しのたびに、RTT がまるごと 1 回分かかります。',
        'より安いエッジプロキシですでに予算を満たせるのに、API 全体を複数のリージョンに複製すること。'
      ],
      uses: [
        'クラウドのリージョン、CDN やエッジの製品、データベースの配置場所の選択。',
        '大陸をまたいで使われる API の SLO 設定。',
        '設計レビュー：コードを書く前に、クリティカルパス上のラウンドトリップを数える。'
      ],
      interview: [
        { q: '東京とバージニアの間の最小の RTT はどれくらいで、それはなぜ重要ですか？', a: '片道約 11,000 km です。ファイバー中は約 200 km/ms なので、まっすぐなケーブルでも RTT は 100 ms を超え、実際の経路はもっと長くなります。サーバーの最適化では超えられず、ラウンドトリップを減らすか距離を縮めるしかありません。' },
        { q: 'データがオリジンから来るのに、エッジプロキシでレイテンシが減るのはなぜですか？', a: 'TCP と TLS のハンドシェイクがユーザーとエッジの間の短いリンクで行われ、エッジはオリジンへのウォームな接続を保ちます。そのため長いラウンドトリップは 3 回ではなく 1 回だけになります。' },
        { q: 'リクエストの予算は残り 28 ms で、海を越えるバックエンド呼び出しがもう 1 つ必要です。どうしますか？', a: '既存の処理と並列に実行する、結果をユーザーの近くにキャッシュする、そのデータを同じリージョンに移す、または非同期にしてクリティカルパスから外します。' }
      ]
    }
  });
})();
