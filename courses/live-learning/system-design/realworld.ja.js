/* System Design track — real-world cases (level 'pro'), builder B: a URL shortener (LinkLeaf),
 * a chat service (TalkTide) and a news feed (PicNest). All companies are fictional.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below and checked (throws if it drifts);
 * every step sets its end state, so fast-forward lands on the same picture as playback.
 * CSS: realworld.css (lesson styles) + shared sds-b- pieces in advanced.css. Every id/class is prefixed sds-b-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'sds-b-';
  var q = function (s) { return String(s).trim().split(/\s+/).map(function (x) { return P + x; }).join(' '); };
  var must = function (ok, what) { if (!ok) throw new Error('system-design realworld: ' + what); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, y, text) { return I(P + id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var field = function (label, id, v) { return '<div class="field"><i>' + label + '</i><b id="' + P + id + '">' + (v === undefined ? '–' : v) + '</b></div>'; };
  var box = function (id, x, y, w, h, html, cls) { return I(P + id, x, y, html, { w: w, h: h, cls: 'sds-b-box ' + (cls || 'gray') + ' hidden' }); };
  var ln = function (id, x1, y1, x2, y2, cls) { return wire(P + id, 'M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2, { cls: 'sds-b-link ' + (cls || '') }); };
  /* set several capacity fields: [[id, text], ...] */
  var fill = function (a, pairs) { pairs.forEach(function (p) { a.set(P + p[0], p[1]); }); };

  var S = [];

  /* ======================= 1. URL shortener (LinkLeaf) ======================= */
  var US_NEW = 100e6, US_MONTH = 30 * 86400, US_RW = 100, US_YEARS = 5, US_BYTES = 500, US_HIT = 0.9;
  var US_WPS = US_NEW / US_MONTH, US_RPS = US_WPS * US_RW;
  var US_LINKS = US_NEW * 12 * US_YEARS, US_TB = US_LINKS * US_BYTES / 1e12;
  var US_C6 = Math.pow(62, 6), US_C7 = Math.pow(62, 7);
  var US_DBR = US_RPS * (1 - US_HIT);
  var ABC = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var usEncode = function (n) {
    var s = '', rs = [];
    while (n) { var r = n % 62; rs.push(r); n = (n - r) / 62; s = ABC[r] + s; }
    return { code: s || '0', rs: rs };
  };
  var US_ID = 1000000, US_E = usEncode(US_ID), US_E2 = usEncode(2 * US_ID);
  must(Math.round(US_WPS) === 39 && Math.round(US_RPS) === 3858 && US_LINKS === 6e9 && US_TB.toFixed(1) === '3.0' &&
    US_C6 === 56800235584 && US_C7 === 3521614606208 && US_C6 > US_LINKS && Math.round(US_DBR) === 386 &&
    US_E.code === '4c92' && US_E.rs.join() === '2,9,12,4' && US_E2.code === '8oi4' && ABC.length === 62, 'shortener data');
  var usB = function (v) { return (v / 1e9).toFixed(1) + ' B'; };
  var usNote = function (a, html, t) { a.show(P + 'us-res'); a.set(P + 'us-resv', html); tone(a, P + 'us-res', t); };

  S.push({
    level: 'pro', id: 'sd-url-shortener', title: 'ケース：URL 短縮サービス', pillar: 'ケーススタディ', file: 'shortener.py',
    tag: 'LinkLeaf は長いリンクを短いコードに変換します。まず規模を見積もり、それから<b>base-62 のコード</b>、<b>ID ブロック</b>、リダイレクト用の<b>キャッシュ</b>、非同期のクリックログを選びます。',
    code: [
      'import string',
      'ABC = string.digits + string.ascii_letters',
      'WPS = 100e6 / 2_592_000  # ~39 writes/s',
      '',
      'def encode(n):            # base 62',
      '    s = ""',
      '    while n:',
      '        n, r = divmod(n, 62)',
      '        s = ABC[r] + s',
      '    return s or "0"',
      '',
      'class Shortener:',
      '    def __init__(self, block_start):',
      '        self.next = block_start  # own IDs',
      '        self.db, self.cache = {}, {}',
      '    def shorten(self, url):',
      '        code = encode(self.next)  # 4c92',
      '        self.next += 1',
      '        self.db[code] = url',
      '        return code',
      '    def resolve(self, code):',
      '        if code not in self.cache:  # miss',
      '            self.cache[code] = self.db[code]',
      '        emit_click(code)      # async queue',
      '        return self.cache[code]  # 302'
    ].join('\n'),
    html: svg(
      ln('us-w0', 392, 175, 436, 175) + ln('us-w1', 500, 148, 500, 100) + ln('us-w2', 562, 162, 626, 110) +
      ln('us-w3', 562, 188, 626, 222) + ln('us-w4', 500, 202, 500, 252) + ln('us-w5', 562, 278, 626, 290)
    ) +
      I(P + 'us-cap', 16, 14, '<div class="hd">LinkLeaf · キャパシティ</div>' +
        field('リンク数 / 月', 'us-c0') + field('書き込み / 秒', 'us-c1') + field('読み取り / 秒', 'us-c2') +
        field('リンク数（5 年）', 'us-c3') + field('ストレージ', 'us-c4') + field('6 文字のコード', 'us-c5') +
        field('7 文字のコード', 'us-c6'), { w: 252, cls: 'card sds-b-tight blue hidden' }) +
      I(P + 'us-enc', 16, 270, '<div class="hd">encode(1,000,000)</div>' +
        field('余り', 'us-e0') + field('記号に変換', 'us-e1') + field('逆順に読む', 'us-e2'),
        { w: 252, cls: 'card sds-b-tight purple hidden' }) +
      box('us-cl', 296, 150, 96, 50, 'クライアント', 'blue') +
      box('us-api', 438, 150, 124, 52, 'API サーバー<small>ステートレス</small>', 'purple') +
      box('us-id', 438, 40, 124, 58, 'ID ブロック<small>1M–2M · 2M–3M …</small>', 'amber') +
      box('us-ca', 628, 82, 150, 50, 'キャッシュ<small>人気リンク</small>', 'green') +
      box('us-db', 628, 198, 150, 50, 'データベース<small>コード → 長い URL</small>', 'gray') +
      box('us-qu', 438, 254, 124, 50, 'クリックキュー<small>非同期</small>', 'amber') +
      box('us-an', 628, 266, 150, 50, '分析<small>後で集計</small>', 'gray') +
      I(P + 'us-res', 296, 330, '<span id="' + P + 'us-resv">–</span>', { w: 482, cls: 'sds-b-note gray hidden' }) +
      moral('us-moral', 398, 'まず見積もり、数値に設計を決めさせる'),
    steps: [
      { line: [2], say: 'LinkLeaf は<b>月に 1 億件の新規リンク</b>と、書き込み 1 件あたり 100 件の読み取りを見込んでいます。書き込みはわずか約' + Math.round(US_WPS) + ' 件/秒ですが、読み取りは約 <b>' +
        fmt(Math.round(US_RPS)) + ' 件/秒</b>です。', run: function (a) {
        a.show(P + 'us-cap');
        fill(a, [['us-c0', '100 M'], ['us-c1', '≈ ' + Math.round(US_WPS)], ['us-c2', '≈ ' + fmt(Math.round(US_RPS))]]);
      }, wait: 3000 },
      { line: [1, 2], say: 'リンクを 5 年間保持すると：<b>' + usB(US_LINKS) + '</b> 件のリンク、約 <b>' + US_TB.toFixed(1) + ' TB</b>。base-62 の 6 文字で ' +
        usB(US_C6) + ' 個のコードが作れます。これで十分で、7 文字なら余裕はたっぷりあります。', run: function (a) {
        a.show(P + 'us-cap');
        fill(a, [['us-c3', usB(US_LINKS)], ['us-c4', US_TB.toFixed(1) + ' TB'], ['us-c5', usB(US_C6) + ' ✓'], ['us-c6', (US_C7 / 1e12).toFixed(2) + ' T']]);
      }, wait: 3200 },
      { line: [4, 5, 6, 7, 8, 9], say: 'コードは<b>62 進数</b>（0–9、a–z、A–Z）で書いた数値にすぎません。ID 1,000,000 → 余り ' +
        US_E.rs.join(', ') + ' → <b>' + US_E.code + '</b>.', run: function (a) {
        a.show(P + 'us-enc');
        fill(a, [['us-e0', US_E.rs.join(', ')], ['us-e1', US_E.rs.map(function (r) { return ABC[r]; }).join(' ')], ['us-e2', US_E.code]]);
      }, wait: 3200 },
      { line: [11, 12, 13], say: 'ID はどこから来るのでしょうか？各 API サーバーはカウンターから 100 万個の ID の<b>ブロック</b>を予約し、ローカルで払い出します。衝突もなく、リクエストごとのロックも不要です。', run: function (a) {
        a.show(q('us-api us-id'));
        a.draw(P + 'us-w1');
        usNote(a, 'サーバー 1 は 1,000,000…（<b>' + US_E.code + '</b>）、サーバー 2 は 2,000,000…（<b>' + US_E2.code + '</b>）を使います。URL のハッシュを使うと衝突チェックが必要になります。', 'amber');
      }, wait: 3400 },
      { line: [15, 16, 17, 18, 19], say: '<b>書き込みパス</b>：長い URL を POST し、次の ID を取り、エンコードして、コード → URL を保存します。応答は短縮リンクです。', run: function (a) {
        a.show(q('us-cl us-db'));
        a.draw(q('us-w0 us-w3'));
        a.send(P + 'us-cl', P + 'us-api', 'POST'); a.later(500, function () { a.send(P + 'us-api', P + 'us-db', US_E.code); });
        usNote(a, 'POST https://… → <b>' + US_E.code + '</b> として保存 → 応答 <b>lnk.example/' + US_E.code + '</b>', 'blue');
      }, wait: 3000 },
      { line: [20, 21, 22, 24], say: '<b>読み取りパス</b>：GET /' + US_E.code + '。初回はキャッシュがミスしてデータベースが応答し、キャッシュが次回のために保持します。応答：<b>302</b> リダイレクト。', run: function (a) {
        a.show(P + 'us-ca');
        a.draw(P + 'us-w2');
        a.send(P + 'us-cl', P + 'us-api', 'GET'); a.later(400, function () { a.send(P + 'us-api', P + 'us-ca', 'ミス', 'bad'); });
        a.later(800, function () { a.send(P + 'us-db', P + 'us-api', 'URL', 'ok'); });
        usNote(a, 'GET /' + US_E.code + ' → キャッシュミス → データベース → キャッシュを埋める → 長い URL へ <b>302</b>', 'green');
      }, wait: 3200 },
      { line: [21, 22], say: '人気のリンクは何度も読まれます。キャッシュヒット率が <b>' + Math.round(US_HIT * 100) + '%</b> なら、データベースが受ける読み取りは約 <b>' +
        Math.round(US_DBR) + ' 件/秒</b>だけです。キャッシュなしでは ' + fmt(Math.round(US_RPS)) + '.', run: function (a) {
        a.add(P + 'us-ca', 'glow');
        usNote(a, fmt(Math.round(US_RPS)) + ' 読み取り/秒 × ' + Math.round((1 - US_HIT) * 100) + '% ミス = <b>≈ ' + Math.round(US_DBR) + ' データベース読み取り/秒</b>', 'green');
      }, wait: 3000 },
      { line: [23], say: 'クリックの集計でリダイレクトを遅らせてはいけないので、API はイベントを<b>キュー</b>に入れ、分析は後から追いつきます。301 ではなく 302 にすると、クリックが毎回戻ってくるので数えられます。', run: function (a) {
        a.rm(P + 'us-ca', 'glow');
        a.show(q('us-qu us-an'));
        a.draw(q('us-w4 us-w5'));
        a.send(P + 'us-api', P + 'us-qu', 'クリック');
        usNote(a, '<b>302</b> = 一時的：ブラウザーは毎回 LinkLeaf に問い合わせます（計測可能）。<b>301</b> = 恒久的：ブラウザーがキャッシュし、LinkLeaf を飛ばすことがあります。', 'amber');
      }, wait: 3400 },
      { line: [2, 21], say: '数値が設計を決めました。読み取りが大半を占めるので、書き込みパスよりキャッシュのほうが重要です。', run: function (a) {
        a.show(P + 'us-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Chat service (TalkTide) ======================= */
  var CT_DAU = 10e6, CT_PER = 40, CT_PEAK = 3, CT_CONC = 0.3, CT_GW = 50000, CT_BYTES = 200;
  var CT_DAY = CT_DAU * CT_PER, CT_AVG = CT_DAY / 86400, CT_PK = CT_AVG * CT_PEAK;
  var CT_CON = CT_DAU * CT_CONC, CT_NGW = CT_CON / CT_GW, CT_GB = CT_DAY * CT_BYTES / 1e9;
  var CT_U = ['ana', 'ben', 'cai'];
  /* simulate the code: send, push, sync */
  var ct = (function () {
    var online = { 0: 'gw1', 1: 'gw2' }, seq = 0, log = [], pushes = [];
    var send = function (frm, to, text) {
      seq += 1; var m = [seq, frm, text]; log.push(m);
      to.forEach(function (u) { if (online[u]) pushes.push([online[u], u, seq]); });
    };
    send(0, [1, 2], 'hi'); send(1, [0, 2], 'yo');
    online[2] = 'gw2';
    var synced = log.filter(function (m) { return m[0] > 0; });
    return { log: log, pushes: pushes, synced: synced };
  })();
  must(CT_DAY === 4e8 && Math.round(CT_AVG) === 4630 && Math.round(CT_PK) === 13889 && CT_CON === 3e6 && CT_NGW === 60 && CT_GB === 80 &&
    ct.pushes.map(function (p) { return p.join(':'); }).join() === 'gw2:1:1,gw1:0:2' && ct.synced.length === 2, 'chat data');
  var ctPres = function (a, caiOn) {
    a.text(P + 'ct-pv', 'ana:gw1 · ben:gw2 · cai:' + (caiOn ? '<b>gw2</b>' : '<s>オフ</s>'));
  };
  var ctNote = function (a, html, t) { a.show(P + 'ct-res'); a.set(P + 'ct-resv', html); tone(a, P + 'ct-res', t); };

  S.push({
    level: 'pro', id: 'sd-chat', title: 'ケース：チャットサービス', pillar: 'ケーススタディ', file: 'chat.py',
    tag: 'TalkTide はメッセージをリアルタイムで届けます。ゲートウェイで<b>接続を開いたまま</b>にし、<b>すべてのメッセージをまず保存</b>し、チャットごとに番号を付け、オフラインのユーザーには<b>同期</b>させます。',
    code: [
      'from collections import defaultdict',
      '# 10M users x 40 msgs/day ~ 4,630/s',
      'online = {"ana": "gw1", "ben": "gw2"}',
      'seq = defaultdict(int)     # per chat',
      'log = defaultdict(list)    # chat -> msgs',
      '',
      'def send(chat, frm, to, text):',
      '    seq[chat] += 1',
      '    msg = (seq[chat], frm, text)',
      '    log[chat].append(msg)  # store first',
      '    for u in to:',
      '        gw = online.get(u)',
      '        if gw:                 # online',
      '            push(gw, u, msg)',
      '        # offline: fetched on sync',
      '    return msg[0]',
      '',
      'def sync(chat, last_seen):',
      '    return [m for m in log[chat]',
      '            if m[0] > last_seen]',
      '',
      'send("team", "ana", ["ben", "cai"], "hi")',
      'send("team", "ben", ["ana", "cai"], "yo")',
      'online["cai"] = "gw2"   # reconnects',
      'sync("team", last_seen=0)  # both msgs'
    ].join('\n'),
    html: svg(
      ln('ct-w0', 378, 62, 408, 62) + ln('ct-w1', 378, 172, 408, 172) + ln('ct-w2', 378, 290, 440, 198) +
      ln('ct-w3', 508, 62, 558, 108) + ln('ct-w4', 508, 172, 558, 128) + ln('ct-w5', 664, 142, 664, 166)
    ) +
      I(P + 'ct-cap', 16, 14, '<div class="hd">TalkTide · キャパシティ</div>' +
        field('1 日のユーザー数', 'ct-c0') + field('メッセージ数 / 日', 'ct-c1') + field('平均メッセージ数 / 秒', 'ct-c2') +
        field('ピーク（× 3）', 'ct-c3') + field('同時接続数', 'ct-c4') + field('ゲートウェイ（各 5 万接続）', 'ct-c5'),
        { w: 246, cls: 'card sds-b-tight blue hidden' }) +
      I(P + 'ct-ord', 16, 236, '<b>時計ではなくシーケンス番号で並べる。</b>スマートフォンの時計はずれます。チャットサービスは各メッセージに、そのチャットの次の番号を付けます。',
        { w: 246, cls: 'sds-b-note purple hidden' }) +
      I(P + 'ct-scale', 16, 236, '<b>スケール：</b>500 人のグループでは 1 メッセージあたり 500 回のプッシュになるので、グループの人数に上限を設けるか、大きなチャンネルは読み取り時取得に切り替えます。ログはチャット ID で分割します。',
        { w: 246, cls: 'sds-b-note amber hidden' }) +
      CT_U.map(function (u, i) { return box('ct-u' + i, 286, [40, 150, 268][i], 92, 44, u, ['blue', 'green', 'gray'][i]); }).join('') +
      box('ct-g0', 410, 40, 98, 44, 'gw1<small>WebSocket</small>', 'purple') +
      box('ct-g1', 410, 150, 98, 44, 'gw2<small>WebSocket</small>', 'purple') +
      I(P + 'ct-pr', 560, 14, '<div class="hd">プレゼンス</div><div class="sds-b-pv" id="' + P + 'ct-pv">–</div>', { w: 218, cls: 'card gray hidden' }) +
      box('ct-svc', 560, 98, 218, 44, 'チャットサービス<small>番号付けと保存、その後プッシュ</small>', 'blue') +
      I(P + 'ct-log', 560, 168, '<div class="hd">ログ · チャット「team」</div>' +
        ct.log.map(function (m, k) {
          return '<div class="sds-b-msg" id="' + P + 'ct-m' + k + '"><b>#' + m[0] + '</b> ' + CT_U[m[1]] + ': ' + m[2] + '</div>';
        }).join(''), { w: 218, cls: 'card green hidden' }) +
      I(P + 'ct-res', 410, 326, '<span id="' + P + 'ct-resv">–</span>', { w: 368, cls: 'sds-b-note gray hidden' }) +
      moral('ct-moral', 398, 'まず保存し、それからプッシュ。オフラインのユーザーはシーケンス番号で追いつく'),
    steps: [
      { line: [1], say: 'TalkTide：<b>1 日 1,000 万人のユーザー</b>がそれぞれ 40 件のメッセージを送ります。平均で約' + fmt(Math.round(CT_AVG)) + ' 件/秒、ピーク時は約 <b>' +
        fmt(Math.round(CT_PK)) + '</b> 件/秒です。', run: function (a) {
        a.show(P + 'ct-cap');
        fill(a, [['ct-c0', '10 M'], ['ct-c1', '400 M'], ['ct-c2', '≈ ' + fmt(Math.round(CT_AVG))], ['ct-c3', '≈ ' + fmt(Math.round(CT_PK))]]);
      }, wait: 3000 },
      { line: [2], say: 'スマートフォンはゲートウェイへの <b>WebSocket</b> を開いたままにします。ピーク時に 30% がオンライン = 300 万接続 ÷ ゲートウェイあたり 50,000 = <b>' + CT_NGW + ' 台のゲートウェイ</b>。', run: function (a) {
        a.show(q('ct-cap ct-u0 ct-u1 ct-u2 ct-g0 ct-g1 ct-pr'));
        a.draw(q('ct-w0 ct-w1'));
        a.add(P + 'ct-u2', 'dim');
        ctPres(a, false);
        fill(a, [['ct-c4', '3 M'], ['ct-c5', String(CT_NGW)]]);
      }, wait: 3200 },
      { line: [6, 7, 8, 9, 21], say: 'ana が team チャットに「hi」を送ります。サービスはそれに <b>#1</b> を付け、<b>まず保存</b>します。ログに入れば、失われることはありません。', run: function (a) {
        a.show(q('ct-svc ct-log'));
        a.draw(q('ct-w3 ct-w4 ct-w5'));
        a.send(P + 'ct-u0', P + 'ct-g0', 'hi'); a.later(450, function () { a.send(P + 'ct-g0', P + 'ct-svc', 'hi'); });
        a.later(900, function () { a.show(P + 'ct-m0'); });
        a.hide(P + 'ct-m1');
      }, wait: 3000 },
      { line: [10, 11, 12, 13, 14], say: 'ファンアウト：プレゼンスによると ben は gw2 にいるので、そこへプッシュします。cai は<b>オフライン</b>なのでプッシュはなく、メッセージはログで待つだけです。', run: function (a) {
        a.show(P + 'ct-m0');
        a.send(P + 'ct-svc', P + 'ct-g1', '#1'); a.later(450, function () { a.send(P + 'ct-g1', P + 'ct-u1', '#1', 'ok'); });
        ctNote(a, '<b>#1</b> をプッシュ → gw2 経由で ben へ · cai はオフライン：プッシュなし', 'green');
      }, wait: 3000 },
      { line: [22], say: 'ben が「yo」と返信します。これは <b>#2</b> になり、保存されてから gw1 経由で ana にプッシュされます。', run: function (a) {
        a.show(q('ct-m0 ct-m1'));
        a.send(P + 'ct-u1', P + 'ct-g1', 'yo'); a.later(450, function () { a.send(P + 'ct-svc', P + 'ct-g0', '#2'); });
        a.later(900, function () { a.send(P + 'ct-g0', P + 'ct-u0', '#2', 'ok'); });
        ctNote(a, '<b>#2</b> を保存 · gw1 経由で ana へプッシュ · cai はまだオフライン', 'green');
      }, wait: 3000 },
      { line: [17, 18, 19, 23, 24], say: 'cai がオンラインに戻り、「#0 より後に何かある？」と尋ねます。ログは <b>#1 と #2</b> を順番どおりに返します。何も失われていません。', run: function (a) {
        a.rm(P + 'ct-u2', 'dim'); tone(a, P + 'ct-u2', 'green');
        a.draw(P + 'ct-w2');
        ctPres(a, true);
        a.send(P + 'ct-log', P + 'ct-u2', '#1 #2', 'ok');
        ctNote(a, 'cai: sync(last_seen = 0) → <b>' + ct.synced.map(function (m) { return '#' + m[0] + ' ' + m[2]; }).join(', ') + '</b>', 'blue');
      }, wait: 3200 },
      { line: [7, 8], say: 'なぜ番号なのでしょうか？2 台のスマートフォンの時計は数秒ずれることがあります。<b>チャットごとのシーケンス</b>なら、全員が同じ順序で見られます。', run: function (a) {
        a.show(P + 'ct-ord');
      }, wait: 3000 },
      { line: [10, 11, 12, 13], say: 'グループチャットは処理を増やします。500 人のメンバーへの 1 メッセージは 500 回のプッシュです。大きなチャンネルは読み取り時取得に切り替えます。', run: function (a) {
        a.hide(P + 'ct-ord');
        a.show(P + 'ct-scale');
        ctNote(a, '補足：配信確認（✓ 送信済み、✓✓ 配信済み）も、同じ経路を逆にたどる小さなメッセージにすぎません', 'gray');
      }, wait: 3200 },
      { line: [9, 17, 18, 19], say: 'まず永続的なログ、次にリアルタイムのプッシュ、そして番号による同期で抜けを埋める。', run: function (a) {
        a.show(P + 'ct-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. News feed (PicNest) ======================= */
  var NF_DAU = 50e6, NF_READS = 10, NF_POSTS = 5e6, NF_AVGF = 200, NF_BIG = 2e6, NF_WRATE = 50000, NF_K = 3;
  var NF_RPS = NF_DAU * NF_READS / 86400, NF_PPS = NF_POSTS / 86400, NF_WPS = NF_POSTS * NF_AVGF / 86400, NF_SEC = NF_BIG / NF_WRATE;
  var NF_U = ['ana', 'ben', 'cai', 'dev'];
  var NF_FOL = { 0: [1, 2, 3], 1: [0, 2] };                       /* author -> follower indexes */
  var NF_PO = { a1: [0, 5], b1: [1, 7], k1: [-1, 3], k2: [-1, 9] }; /* post -> [author, time]; -1 = kiko */
  var nf = (function () {
    var feeds = { 0: [], 1: [], 2: [], 3: [] }, writes = [];
    ['a1', 'b1'].forEach(function (p) {
      var au = NF_PO[p][0];
      NF_FOL[au].forEach(function (f) { feeds[f].push(p); });
      writes.push(NF_FOL[au].length);
    });
    var cand = feeds[2].concat(['k1', 'k2']);
    var top = cand.slice().sort(function (x, y) { return NF_PO[y][1] - NF_PO[x][1]; }).slice(0, NF_K);
    return { feeds: feeds, writes: writes, top: top };
  })();
  must(Math.round(NF_RPS) === 5787 && Math.round(NF_PPS) === 58 && Math.round(NF_WPS) === 11574 && NF_SEC === 40 &&
    nf.writes.join() === '3,2' && nf.feeds[2].join() === 'a1,b1' && nf.top.join() === 'k2,b1,a1', 'news feed data');
  /* feed cards: [x, y, slots] for ana, ben, cai, dev */
  var NF_CARD = [[460, 14, 1], [630, 14, 1], [460, 96, 3], [630, 96, 1]];
  var nfSlot = function (u, k) { return [NF_CARD[u][0] + 10, NF_CARD[u][1] + 32 + k * 28]; };
  var nfLabel = function (p) { return p + ' · t' + NF_PO[p][1]; };
  /* items that can appear: [user, post] */
  var NF_IT = [[1, 'a1'], [2, 'a1'], [3, 'a1'], [0, 'b1'], [2, 'b1'], [2, 'k2']];
  var nfId = function (u, p) { return P + 'nf-i' + u + p; };
  /* place cai's items newest first among the visible ones */
  var nfCai = function (a, list) {
    ['a1', 'b1', 'k2'].forEach(function (p) {
      var k = list.indexOf(p);
      if (k < 0) { a.hide(nfId(2, p)); return; }
      a.show(nfId(2, p));
      var s = nfSlot(2, k); a.move(nfId(2, p), s[0], s[1]);
    });
  };
  var nfNote = function (a, html, t) { a.show(P + 'nf-res'); a.set(P + 'nf-resv', html); tone(a, P + 'nf-res', t); };

  S.push({
    level: 'pro', id: 'sd-news-feed', title: 'ケース：ニュースフィード', pillar: 'ケーススタディ', file: 'feed.py',
    tag: 'PicNest は各ユーザーのホームフィードを作ります。新しい投稿はフォロワーのフィードに<b>プッシュ</b>し、巨大なアカウントの投稿は読み取り時に<b>プル</b>します。ハイブリッド方式です。',
    code: [
      'import heapq',
      'from collections import defaultdict',
      'followers = {"ana": ["ben", "cai", "dev"],',
      '             "ben": ["ana", "cai"]}',
      'BIG = {"kiko": 2_000_000}     # followers',
      'posts = {"kiko": [(3, "k1"), (9, "k2")]}',
      'feeds = defaultdict(list)  # user -> posts',
      '# 50M users x 10 reads ~ 5,787 reads/s',
      'def publish(author, t, pid):',
      '    if author in BIG:          # pull later',
      '        posts[author].append((t, pid))',
      '        return 0                # 0 writes',
      '    for f in followers[author]:  # push',
      '        feeds[f].append((t, pid))',
      '    return len(followers[author])',
      '',
      'def read_feed(user, big_follows, k=3):',
      '    pulled = [p for a in big_follows',
      '              for p in posts[a]]',
      '    cands = feeds[user] + pulled',
      '    return heapq.nlargest(k, cands)',
      '',
      'publish("ana", 5, "a1")      # 3 writes',
      'publish("ben", 7, "b1")      # 2 writes',
      'read_feed("cai", ["kiko"])   # k2 b1 a1'
    ].join('\n'),
    html: svg() +
      I(P + 'nf-cap', 16, 14, '<div class="hd">PicNest · キャパシティ</div>' +
        field('1 日のユーザー数', 'nf-c0') + field('フィード読み取り / 秒', 'nf-c1') + field('新規投稿 / 秒', 'nf-c2') +
        field('平均フォロワー数', 'nf-c3') + field('プッシュ書き込み / 秒', 'nf-c4'), { w: 250, cls: 'card sds-b-tight blue hidden' }) +
      I(P + 'nf-cmp', 16, 210, '<div class="hd">フィードを作る 3 つの方法</div>' +
        '<div class="sds-b-opt blue"><b>プッシュ</b> すべてのフォロワーに書き込む。読み取りは即座</div>' +
        '<div class="sds-b-opt amber"><b>プル</b> 1 回だけ保存し、読み取り時に集める（読み取りが遅い）</div>' +
        '<div class="sds-b-opt green"><b>ハイブリッド</b> 大半はプッシュ、巨大なアカウントはプル</div>',
      { w: 250, cls: 'card gray hidden' }) +
      box('nf-a0', 290, 30, 140, 46, 'ana<small>フォロワー 3 人</small>', 'blue') +
      box('nf-a1', 290, 100, 140, 46, 'ben<small>フォロワー 2 人</small>', 'green') +
      box('nf-k', 290, 196, 140, 50, 'kiko<small>フォロワー 2,000,000 人</small>', 'amber') +
      I(P + 'nf-kp', 290, 262, '<div class="hd">kiko の投稿</div><div class="sds-b-msg">k1 · t3</div><div class="sds-b-msg">k2 · t9</div>',
        { w: 140, cls: 'card amber hidden' }) +
      NF_CARD.map(function (c, u) {
        return I(P + 'nf-f' + u, c[0], c[1], '<div class="sds-b-fh">フィード · ' + NF_U[u] + '</div>', { w: 150, h: 40 + c[2] * 28, cls: 'sds-b-feed hidden' });
      }).join('') +
      NF_IT.map(function (it) {
        var s = nfSlot(it[0], 0);
        var src = NF_PO[it[1]][0];
        return I(nfId(it[0], it[1]), s[0], s[1], nfLabel(it[1]), { w: 130, h: 24, cls: 'sds-b-post ' + (src < 0 ? 'amber' : ['blue', 'green'][src]) + ' hidden' });
      }).join('') +
      I(P + 'nf-warn', 460, 238, '<b>kiko の投稿をプッシュする？</b> 2,000,000 書き込み ÷ 50,000 書き込み/秒 = 1 つの投稿で <b>' + NF_SEC + ' 秒</b>のファンアウト。しかも他の処理を妨げます。',
        { w: 320, cls: 'sds-b-note red hidden' }) +
      I(P + 'nf-prod', 460, 238, '<b>本番環境では：</b>投稿 ID だけを保存し、フィードごとに約 500 件をメモリに保持し、時刻以外の要素でもランク付けし、カーソルでページングします。',
        { w: 320, cls: 'sds-b-note purple hidden' }) +
      I(P + 'nf-res', 460, 316, '<span id="' + P + 'nf-resv">–</span>', { w: 320, cls: 'sds-b-note gray hidden' }) +
      moral('nf-moral', 398, '大半のアカウントはプッシュ、少数の巨大なアカウントはプル'),
    steps: [
      { line: [7], say: 'PicNest：1 日 5,000 万人のユーザーが 1 日 10 回フィードを開きます。約 <b>' + fmt(Math.round(NF_RPS)) + ' フィード読み取り/秒</b>です。読み取りは速くなければなりません。', run: function (a) {
        a.show(P + 'nf-cap');
        fill(a, [['nf-c0', '50 M'], ['nf-c1', '≈ ' + fmt(Math.round(NF_RPS))], ['nf-c2', '≈ ' + Math.round(NF_PPS)], ['nf-c3', String(NF_AVGF)],
          ['nf-c4', '≈ ' + fmt(Math.round(NF_WPS))]]);
      }, wait: 3200 },
      { line: [8, 12, 13, 14, 22], say: '<b>書き込み時ファンアウト</b>（プッシュ）：ana が a1 を投稿したら、3 人のフォロワーのフィードにコピーします。<b>' + nf.writes[0] + ' 件の書き込み</b>です。', run: function (a) {
        a.show(q('nf-a0 nf-a1 nf-f0 nf-f1 nf-f2 nf-f3'));
        [1, 2, 3].forEach(function (u) { a.send(P + 'nf-a0', P + 'nf-f' + u, 'a1'); });
        a.show([nfId(1, 'a1'), nfId(3, 'a1')]);
        nfCai(a, ['a1']);
      }, wait: 3000 },
      { line: [23], say: 'ben が t7 に b1 を投稿：ana と cai のフィードに <b>' + nf.writes[1] + ' 件の書き込み</b>。cai のフィードは新しい順に b1、a1 です。', run: function (a) {
        [0, 2].forEach(function (u) { a.send(P + 'nf-a1', P + 'nf-f' + u, 'b1'); });
        a.show(nfId(0, 'b1'));
        nfCai(a, ['b1', 'a1']);
      }, wait: 3000 },
      { line: [4], say: '次に、<b>フォロワー 200 万人</b>の kiko が投稿します。プッシュすると 200 万件の書き込み。50k 書き込み/秒で、1 つの投稿に約 <b>' + NF_SEC + ' 秒</b>かかります。', run: function (a) {
        a.show(q('nf-k nf-warn'));
        a.add(P + 'nf-k', 'glow');
      }, wait: 3200 },
      { line: [5, 9, 10, 11], say: '<b>ハイブリッド</b>：BIG に含まれるアカウントはプッシュしません。kiko の投稿は kiko 自身のリストに<b>1 回だけ</b>保存されます。ファンアウトの書き込みは 0 件です。', run: function (a) {
        a.rm(P + 'nf-k', 'glow');
        a.hide(P + 'nf-warn');
        a.show(P + 'nf-kp');
        nfNote(a, 'publish("kiko", …) → <b>書き込み 0 件</b>。フォロワーは読むときに取得します', 'amber');
      }, wait: 3000 },
      { line: [16, 17, 18, 19, 20, 24], say: 'cai がアプリを開きます：自分のフィード（b1、a1）+ 取得した kiko の投稿（k1、k2）→ 新しい 3 件 = <b>' + nf.top.join(', ') + '</b>。k1 は古すぎて入りません。', run: function (a) {
        a.send(P + 'nf-kp', P + 'nf-f2', 'k1 k2');
        nfCai(a, nf.top);
        a.add(nfId(2, 'k2'), 'glow');
        nfNote(a, 'read_feed(cai) = [b1 t7, a1 t5] + [k1 t3, k2 t9] の上位 3 件 → <b>' + nf.top.join(', ') + '</b>', 'green');
      }, wait: 3400 },
      { line: [8, 16], say: '3 つの戦略、1 つのトレードオフ：処理を<b>書き込み</b>時に行う（プッシュ）か、<b>読み取り</b>時に行う（プル）かです。フィードは書き込みよりはるかに多く読まれます。', run: function (a) {
        a.rm(nfId(2, 'k2'), 'glow');
        a.show(P + 'nf-cmp');
      }, wait: 3200 },
      { line: [6], say: '実際のフィードは投稿 ID だけを、ユーザーごとに数百件メモリに保持し、時刻以外の要素でもランク付けします。', run: function (a) {
        a.show(P + 'nf-prod');
      }, wait: 3000 },
      { line: [9, 12], say: 'アカウントごとに判断します。大半は安くプッシュできますが、少数は大きすぎます。', run: function (a) {
        a.show(P + 'nf-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sd-url-shortener': {
      facts: [
        ['62 進数（Base 62）', '<code>62<sup>6</sup></code> ≈ 568 億個のコード、<code>62<sup>7</sup></code> ≈ 3.5 兆個'],
        ['読み取り中心', 'リダイレクトは新規リンクの約 100 倍。人気のコードをキャッシュする'],
        ['ID ブロック', '各サーバーが中央のカウンターから範囲（例：100 万 ID）を借りる。リクエストごとのロックなしで一意になる'],
        ['302 と 301', '302 は一時的（クリックが毎回戻るので計測できる）。301 はブラウザーにリダイレクトのキャッシュを許す'],
        ['ストレージ', '60 億リンク × 500 B ≈ 3 TB。シャーディングしたキーバリューストアに余裕で収まる']
      ],
      pitfalls: [
        '連番のコードは推測できるため、すべてのリンクを順にたどられてしまいます。それが問題なら、ID をシャッフルする（例：可逆なビット混合）か、ランダムな文字を加えます。',
        'URL をハッシュして 7 文字だけ残すと衝突が起きます。チェックしてリトライしなければなりません。',
        'リダイレクトのパスでクリック数を書き込むと、すべてのリダイレクトが遅くなります。キューに送りましょう。'
      ],
      uses: [
        '1 文字が重要なマーケティング用リンク、QR コード、SMS。',
        '同じ ID ブロックの考え方で、注文番号、請求書番号、チケット ID も作れる。',
        '読み取り中心のあらゆるキー検索：前段にキャッシュ、後段にシンプルなキーバリューストア。'
      ],
      interview: [
        { q: '多数のサーバーで一意な短縮コードを生成するにはどうしますか？', a: '各サーバーに中央のカウンターから ID のブロックを渡し、base-62 でエンコードします。あるいは Snowflake 方式の ID（時刻 + マシン + シーケンス）を使います。どちらもコードごとにデータベースへの往復が不要で、衝突しません。' },
        { q: 'キャッシュが落ちたらどうなりますか？', a: '読み取りはデータベースまで落ちてきます。約 386 ではなく 3,858 読み取り/秒に耐えなければならないので、キャッシュがない期間を想定してデータベース（またはリードレプリカ）の規模を決め、キャッシュを再びウォームアップします。' },
        { q: 'カスタムエイリアスはどう扱いますか？', a: '同じコード → URL のテーブルに保存し、一意制約でエイリアスが空いているかを確認します。エイリアスの文字種を生成コードと分ける（またはプレフィックスを予約する）ことで、衝突しないようにします。' }
      ]
    },

    'sd-chat': {
      facts: [
        ['結合', 'ゲートウェイサーバー上の長時間の WebSocket。1 台で数万のアイドル接続を処理する'],
        ['プレゼンス', 'ユーザー → ゲートウェイの高速なマップ。接続、切断、ハートビートで更新する'],
        ['順序', '会話ごとのシーケンス番号。端末の時計ではなくサーバーが割り当てる'],
        ['配信', 'まず保存し、それからプッシュ。クライアントは ack を返し、再接続時に再送または同期する'],
        ['ストレージ', 'メッセージは会話 ID でまとめる。「チャット X の最新 N 件」にはワイドカラムストアが合う']
      ],
      pitfalls: [
        '保存の前にプッシュすること。その間にクラッシュすると、メッセージが失われます。',
        '送信者のタイムスタンプで並べること。時計のずれで会話の順序が入れ替わります。',
        'ID なしで送信をリトライすること。同じメッセージが 2 回表示されます。各メッセージにクライアント生成の ID を付けて重複を除きます。'
      ],
      uses: [
        'チームチャットやメッセージングアプリ。',
        'ライブコメント、マルチプレイヤーゲームのロビー、カスタマーサポートのチャット。',
        '注文状況の更新のような、「今すぐユーザーに通知し、後で追いつく」機能全般。'
      ],
      interview: [
        { q: 'メッセージは別のサーバーにいるユーザーにどう届きますか？', a: 'チャットサービスがプレゼンスストアで受信者のゲートウェイを調べ、そこへメッセージを転送します（直接、または pub/sub 経由）。そのゲートウェイが、開いている WebSocket でプッシュします。' },
        { q: 'スマートフォンがオフラインのとき、何も失われないことをどう保証しますか？', a: 'すべてのメッセージは、プッシュの前にチャットごとのシーケンス番号付きで永続ストレージに書き込まれます。再接続時、クライアントは最後に見た番号を送り、それより後のものをすべて取得します。' },
        { q: 'メンバー 10 万人のグループはどう扱いますか？', a: '全員にはプッシュしません。1 回だけ保存して、メンバーには開いたときに取得してもらい（フィードのように）、チャンネルでアクティブな人にだけプッシュし、通知はまとめて送ります。' }
      ]
    },

    'sd-news-feed': {
      facts: [
        ['書き込み時ファンアウト', '投稿の公開時に、すべてのフォロワーのフィードにコピーする。読み取りは安く、書き込みは高い'],
        ['読み取り時ファンアウト', 'アプリを開いたときに、フォロー中の全員から投稿を集める。書き込みは安く、読み取りは遅い'],
        ['ハイブリッド', '通常のアカウントはプッシュ、フォロワー数がしきい値を超えるアカウントはプルし、読み取り時にマージする'],
        ['フィードストア', 'ユーザーごとに上限付きの投稿 ID リスト（数百件）をメモリに置く。投稿本文は ID で取得する'],
        ['マージ', '複数のソート済みリストから最新（または最上位）の k 件を取る。ヒープなら効率よくできる']
      ],
      pitfalls: [
        '巨大なアカウントの投稿をプッシュすること。1 投稿あたり数百万件の書き込みと、他の全員を遅らせるバックログが生じます。',
        'すべてのフィードに投稿本文を丸ごと保存すること。編集や削除で数百万のコピーに触れなければなりません。',
        '変化するフィードでのオフセット方式のページング。項目がずれて重複が表示されます。カーソル（最後に見た ID や時刻）を使いましょう。'
      ],
      uses: [
        'ソーシャルのタイムライン、アクティビティストリーム、通知リスト。',
        'チームの「新着情報」ダッシュボードや、フォロワー型の製品アップデート。',
        '読み手が書き手よりはるかに多い、一対多の配信システム全般。'
      ],
      interview: [
        { q: 'ニュースフィードはプッシュとプル、どちらにしますか？', a: '主にプッシュです。フィードは書き込みよりはるかに多く読まれ、読み取りは速くなければならないからです。フォロワー数が膨大なアカウントはプルに切り替え、読み取り時に両方をマージします。' },
        { q: '非アクティブなユーザーのための無駄な処理をどう避けますか？', a: '直近 N 日にアクティブだったユーザーのフィードにだけプッシュします。非アクティブなユーザーが戻ってきたら、プルでフィードを再構築します。' },
        { q: '書き込み時ファンアウトでは、削除はどう機能しますか？', a: 'フィードは投稿 ID を保存しているので、投稿を削除する（または非表示にする）だけで十分です。読み手は解決できなくなった ID を飛ばし、バックグラウンドジョブがリストを掃除できます。' }
      ]
    }
  });
})();
