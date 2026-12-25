/* HTTP & Web Basics track: Foundations lessons (level 'core'): URL anatomy, DNS lookup, request & response messages
 * (with headers), methods & status codes.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (paint() shows exactly the listed items and sets every changing value), so
 * jumping lands on the same picture as playback. Every class and id starts with thw-c- (CSS: core.css).
 * Text that is code (URL parts, HTTP lines, paths) lives under a `code` key, so it is never translated.
 * People, companies and figures are fictional examples; domains use the reserved .example name and IPs come
 * from the documentation ranges (192.0.2.0/24, 203.0.113.0/24). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var painter = function (all) {
    return function (a, shown) {
      var on = shown.split(/\s+/).filter(Boolean);
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off);
      a.show(on);
    };
  };
  /* wires: a hidden wire must also lose `drawn`, or style.css keeps it visible */
  var wires = function (a, all, on) {
    all.forEach(function (w) { if (on.indexOf(w) >= 0) a.draw(w); else a.rm(w, 'drawn'); });
  };
  var node = function (id, x, y, w, ico, title, sub, tn) {
    return I(id, x, y, '<span class="thw-c-ico">' + ico + '</span><b class="thw-c-nt">' + title + '</b>' +
      '<small class="thw-c-ns" id="' + id + 's">' + sub + '</small>', { w: w, cls: 'card ' + (tn || 'blue') + ' thw-c-node hidden' });
  };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'thw-c-note hidden' }); };
  var note = function (a, id, tn, html) { tone(a, id, tn); a.text(id + 't', html); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];

  /* ======================= 1. Anatomy of a URL ======================= */
  var U = { code: ['https://', 'books.sakura.example', ':8443', '/search', '?q=kanji&page=2', '#reviews'] };
  var U_LBL = ['スキーム', 'ホスト', 'ポート', 'パス', 'クエリ', 'フラグメント'];
  var U_TONE = ['blue', 'green', 'amber', 'purple', 'red', 'gray'];
  var U_FULL = U.code.join('');
  var U_SENT = { code: ['> GET /search?q=kanji&page=2 HTTP/1.1', '> Host: books.sakura.example:8443', '', '# not sent: #reviews'] };
  var U_ORIGIN = U.code.slice(0, 3).join('');
  if (U_FULL !== 'https://books.sakura.example:8443/search?q=kanji&page=2#reviews' || U.code.length !== U_LBL.length ||
    U_ORIGIN !== 'https://books.sakura.example:8443' || encodeURIComponent('日本') !== '%E6%97%A5%E6%9C%AC' ||
    U_SENT.code[0].indexOf(U.code[3] + U.code[4] + ' ') < 0) throw new Error('url-anatomy: data');
  /* detail card per step: [heading, body] */
  var U_DET = [
    ['スキーム', 'サーバーとの話し方です。<b>https</b> は暗号化された TLS 接続の中で HTTP を使い、<b>http</b> は暗号化なしの同じものです。スキームによって既定のポートも決まります。'],
    ['ホスト', 'どのサーバーかを表します。DNS がこの名前を IP アドレスに変換します。右から読みます：<b>example</b> がトップレベルドメイン、<b>sakura</b> が登録された名前、<b>books</b> は持ち主が作ったサブドメインです。'],
    ['ポート', 'そのサーバーのどの入口かを表します。ポートを書かなければ https は <b>443</b>、http は <b>80</b> を使うため、ほとんどの URL では省略されます。:8443 のような明示的なポートはテストサーバーでよく見かけます。'],
    ['パス', 'サーバー上のどのリソースかを表します。フォルダーのパスに見えますが、意味を決めるのはサーバーです。ファイルのこともあれば、データベースの検索や、その場で作るページのこともあります。'],
    ['クエリ', '<b>?</b> の後に続く追加の入力で、<b>key=value</b> の組を <b>&amp;</b> でつなぎます。検索語、絞り込み、ページ番号などはたいていここに入ります。' +
      '<div class="field"><i>q</i><b>kanji</b></div><div class="field"><i>page</i><b>2</b></div>'],
    ['フラグメント', 'ページの中の場所です。ブラウザーは id="reviews" の要素までスクロールします。フラグメントは<b>ブラウザーの外に出ません</b>。サーバーには一切見えません。'],
    ['パーセントエンコーディング', 'URL に使えるのは限られた ASCII 文字だけです。それ以外は UTF-8 のバイトを <b>%XX</b> の形で送ります。日本 は %E6%97%A5%E6%9C%AC になり、空白は %20（フォームデータでは +）になります。'],
    ['オリジン', 'スキーム + ホスト + ポートをまとめて<b>オリジン</b>と呼びます。ブラウザーはこれを Cookie、ストレージ、CORS のセキュリティ境界として使います。3 つのうち 1 つでも違えば、別のオリジンです。']
  ];
  var uSeg = ids('thw-c-u-s', U.code.length);
  var U_ALL = ['thw-c-u-bar', 'thw-c-u-d', 'thw-c-u-msg', 'thw-c-u-org', 'thw-c-u-moral'];
  var uP = painter(U_ALL);
  /* lit: how many parts are coloured; cur: the part with the glow (-1 none); det: detail index (-1 none) */
  var uBase = function (a, shown, lit, cur, det, extra) {
    uP(a, 'thw-c-u-bar ' + shown);
    uSeg.forEach(function (s, i) {
      a.rm(s, 'on glow dim org');
      if (i < lit) a.add(s, 'on');
      if (i === cur) a.add(s, 'glow');
    });
    if (det >= 0) {
      a.text('thw-c-u-dh', U_DET[det][0]);
      a.text('thw-c-u-db', U_DET[det][1]);
      tone(a, 'thw-c-u-d', det < U_TONE.length ? U_TONE[det] : (det === 6 ? 'red' : 'blue'));
    }
    if (extra) extra();
  };
  var msgLines = function (arr) {
    return arr.map(function (l) {
      var k = l.charAt(0) === '>' ? 'q' : l.charAt(0) === '<' ? 'r' : l.charAt(0) === '#' ? 'c' : 'e';
      return '<div class="thw-c-ln ' + k + '">' + esc(l) + '</div>';
    }).join('');
  };

  S.push({
    level: 'core', id: 'url-anatomy', title: 'URL の構造', pillar: 'アドレス', file: 'url.sh', lang: 'shell',
    tag: 'URL は Web 上の 1 つのものを指す完全な住所です。最大 <b>6 つの部分</b>があり、それぞれに役割があります：話し方、どのサーバー、どの入口、どのリソース、追加の入力、ページ内の場所です。',
    code: [
      '# One URL, six parts',
      '# https://              scheme',
      '# books.sakura.example  host',
      '# :8443                 port',
      '# /search               path',
      '# ?q=kanji&page=2       query',
      '# #reviews              fragment',
      '$ H=books.sakura.example:8443',
      '$ curl -v --http1.1 \\',
      '    "https://$H/search?q=kanji&page=2"',
      '> GET /search?q=kanji&page=2 HTTP/1.1',
      '> Host: books.sakura.example:8443',
      '# the #fragment is never sent',
      '# non-ASCII is percent-encoded:',
      '#   q=日本 -> q=%E6%97%A5%E6%9C%AC',
      '# origin = scheme + host + port'
    ].join('\n'),
    html:
      I('thw-c-u-bar', 20, 26, U.code.map(function (p, i) {
        return '<span class="thw-c-seg ' + U_TONE[i] + '" id="thw-c-u-s' + i + '"><b>' + esc(p) + '</b><i>' + U_LBL[i] + '</i></span>';
      }).join(''), { w: 760, cls: 'thw-c-bar hidden' }) +
      I('thw-c-u-org', 20, 104, '<span class="thw-c-badge">' + esc(U_ORIGIN) + '</span><span class="thw-c-orl">オリジン = スキーム + ホスト + ポート</span>',
        { w: 760, cls: 'thw-c-orgrow hidden' }) +
      I('thw-c-u-d', 20, 150, '<div class="hd" id="thw-c-u-dh"></div><div class="thw-c-dt" id="thw-c-u-db"></div>', { w: 420, cls: 'card blue thw-c-det hidden' }) +
      I('thw-c-u-msg', 460, 150, '<div class="thw-c-mh">サーバーに送られるもの</div>' + msgLines(U_SENT.code), { w: 320, cls: 'thw-c-msg hidden' }) +
      moral('thw-c-u-moral', 'URL は左から読む：話し方、サーバー、入口、リソース、追加の入力、ページ内の場所'),
    steps: [
      { line: [0], say: 'URL は Web 上の 1 つのものを指す完全な住所です。左から読むと<b>6 つの部分</b>に分かれ、それぞれに役割があります。', run: function (a) {
        uBase(a, '', 0, -1, -1);
      }, wait: 3200 },
      { line: [1], say: '最初に来る<b>スキーム</b>は、どのプロトコルを使うかを表します。今ではほぼすべてのサイトが <b>https</b> を使います。', run: function (a) {
        uBase(a, 'thw-c-u-d', 1, 0, 0);
      }, wait: 3600 },
      { line: [2], say: '<b>ホスト</b>はサーバーの名前です。何かを送る前に、ブラウザーは DNS にその IP アドレスを問い合わせます（次のレッスン）。', run: function (a) {
        uBase(a, 'thw-c-u-d', 2, 1, 1);
      }, wait: 3800 },
      { line: [3], say: '<b>ポート</b>は、そのマシンの中でどのプログラムが応答するかを選びます。既定値で足りるので、ふだんは見えません。', run: function (a) {
        uBase(a, 'thw-c-u-d', 3, 2, 2);
      }, wait: 3600 },
      { line: [4], say: '<b>パス</b>は、そのサーバーからどのリソースが欲しいかを表します。', run: function (a) {
        uBase(a, 'thw-c-u-d', 4, 3, 3);
      }, wait: 3400 },
      { line: [5], say: '<b>クエリ</b>はリクエストに入力を加えます。ここでは「kanji」を検索して 2 ページ目を表示します。', run: function (a) {
        uBase(a, 'thw-c-u-d', 5, 4, 4);
      }, wait: 3600 },
      { line: [6, 12], say: '# の後の<b>フラグメント</b>はページ内の位置を指します。これはブラウザーだけのものです。', run: function (a) {
        uBase(a, 'thw-c-u-d', 6, 5, 5);
      }, wait: 3600 },
      { line: [7, 8, 9, 10, 11, 12], say: 'リクエストを送るとき、URL は分解されます。パスとクエリは<b>リクエスト行</b>に、ホストとポートは <b>Host</b> ヘッダーに入ります。スキームは TLS を選び、フラグメントは手元に残ります。', run: function (a) {
        uBase(a, 'thw-c-u-d thw-c-u-msg', 6, -1, 5, function () { a.add('thw-c-u-s5', 'dim'); });
      }, wait: 4400 },
      { line: [13, 14], say: 'URL にそのままでは入れられない文字があります。それらは<b>パーセントエンコード</b>されます。ブラウザーは読みやすい形で表示しますが、送るのはエンコードした形です。', run: function (a) {
        uBase(a, 'thw-c-u-d', 6, 4, 6);
      }, wait: 4200 },
      { line: [15], say: '最初の 3 つの部分をまとめたものが<b>オリジン</b>です。Cookie や CORS でまた出てきます。', run: function (a) {
        uBase(a, 'thw-c-u-d thw-c-u-org thw-c-u-moral', 6, -1, 7, function () {
          ['thw-c-u-s0', 'thw-c-u-s1', 'thw-c-u-s2'].forEach(function (s) { a.add(s, 'org'); });
          a.add('thw-c-u-s3 thw-c-u-s4 thw-c-u-s5', 'dim');
        });
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. DNS: from name to address ======================= */
  /* hop, ms (round trip), timeline label */
  var DNS_HOPS = [['resolver', 8], ['root', 20], ['tld', 25], ['auth', 30]];
  var DNS_LBL = ['8 ms', 'ルート 20 ms', 'TLD 25 ms', '権威 30 ms'];
  var DNS_PX = 6, DNS_TTL = 300, DNS_IP = '203.0.113.42';
  var DNS_TOTAL = DNS_HOPS.reduce(function (s, h) { return s + h[1]; }, 0);
  var DNS_CACHED = DNS_HOPS[0][1];
  if (DNS_TOTAL !== 83 || DNS_CACHED !== 8 || DNS_TTL / 60 !== 5 || DNS_TOTAL * DNS_PX > 520 ||
    Math.round(DNS_TOTAL / DNS_CACHED) !== 10) throw new Error('dns-lookup: data');
  var DNS_REC = { code: [['A', '203.0.113.42'], ['AAAA', '2001:db8::42'], ['CNAME', 'www → books.sakura.example'], ['MX', '10 mail.sakura.example'], ['TXT', '"v=spf1 …"'], ['NS', 'ns1.sakura.example']] };
  var DNS_REC_DO = ['IPv4 アドレス', 'IPv6 アドレス', '別名：「代わりにこの名前を引いてください」', 'そのドメインのメールの配送先', '自由なテキスト：ドメイン所有の確認、メールのルール（SPF）', 'そのゾーンについて権威を持つネームサーバー'];
  if (DNS_REC.code.length !== DNS_REC_DO.length || DNS_REC.code[0][1] !== DNS_IP) throw new Error('dns-lookup: records');
  var dW = ['thw-c-d-w0', 'thw-c-d-w1', 'thw-c-d-w2', 'thw-c-d-w3'];
  var D_ALL = ['thw-c-d-br', 'thw-c-d-ca', 'thw-c-d-rs', 'thw-c-d-rt', 'thw-c-d-tld', 'thw-c-d-au', 'thw-c-d-tl', 'thw-c-d-n', 'thw-c-d-rec', 'thw-c-d-moral'];
  var dP = painter(D_ALL);
  /* hops: timeline segments filled on row 1; cached: row 2 shown; cache: [browser, os] text + tone */
  var dBase = function (a, shown, onW, hops, cached, cache, cTone) {
    dP(a, shown);
    wires(a, dW, onW);
    DNS_HOPS.forEach(function (h, i) { a.css('thw-c-d-g' + i, 'width', (i < hops ? h[1] * DNS_PX : 0) + 'px'); });
    a.text('thw-c-d-t1', hops ? (hops === DNS_HOPS.length ? DNS_TOTAL + ' ms' : '…') : '');
    a.css('thw-c-d-g9', 'width', (cached ? DNS_CACHED * DNS_PX : 0) + 'px');
    a.text('thw-c-d-t2', cached ? DNS_CACHED + ' ms' : '');
    if (cached) a.rm('thw-c-d-r2', 'dim'); else a.add('thw-c-d-r2', 'dim');
    a.text('thw-c-d-c0', cache[0]); a.text('thw-c-d-c1', cache[1]);
    tone(a, 'thw-c-d-c0 thw-c-d-c1', cTone);
    a.rm('thw-c-d-rs thw-c-d-rt thw-c-d-tld thw-c-d-au thw-c-d-br', 'glow');
  };
  var dnsSeg = function (i) {
    return '<i class="thw-c-seg2 ' + ['gray', 'blue', 'purple', 'green'][i] + '" id="thw-c-d-g' + i + '"><em>' + DNS_LBL[i] + '</em></i>';
  };

  S.push({
    level: 'core', id: 'dns-lookup', title: 'DNS：名前からアドレスへ', pillar: 'アドレス', file: 'dns.sh', lang: 'shell',
    tag: 'コンピューターは <b>IP アドレス</b>に接続し、人は名前を入力します。<b>DNS</b> はルートから答えを知っているサーバーまで順にたどり、その答えを <b>TTL</b> の間キャッシュします。',
    code: [
      '# Packets need an IP address; DNS',
      '# turns a name into one.',
      '$ dig books.sakura.example',
      '# 1. browser + OS cache: miss',
      '# 2. ask the recursive resolver',
      '# 3. root: "ask the .example servers"',
      '# 4. TLD:  "ask ns1.sakura.example"',
      '# 5. authoritative server answers:',
      ';; ANSWER SECTION:',
      'books.sakura.example. 300 IN A 203.0.113.42',
      ';; Query time: 83 msec',
      '$ dig books.sakura.example  # again',
      ';; Query time: 8 msec   (cached)',
      '# other types: AAAA CNAME MX TXT NS',
      '$ dig +short sakura.example MX',
      '$ dig +trace books.sakura.example'
    ].join('\n'),
    html: svg(
      wire('thw-c-d-w0', 'M 220 80 L 300 172', { marker: 'none', cls: 'thw-c-dw' }) +
      wire('thw-c-d-w1', 'M 520 172 L 580 62', { marker: 'none', cls: 'thw-c-dw' }) +
      wire('thw-c-d-w2', 'M 520 184 L 580 166', { marker: 'none', cls: 'thw-c-dw' }) +
      wire('thw-c-d-w3', 'M 520 196 L 580 270', { marker: 'none', cls: 'thw-c-dw' })) +
      node('thw-c-d-br', 20, 30, 200, '◧', 'ブラウザー', 'books.sakura.example → ?', 'blue') +
      I('thw-c-d-ca', 20, 120, '<div class="hd">キャッシュ</div><div class="field"><i>ブラウザー</i><b id="thw-c-d-c0">–</b></div>' +
        '<div class="field"><i>OS</i><b id="thw-c-d-c1">–</b></div>', { w: 200, cls: 'card gray hidden' }) +
      node('thw-c-d-rs', 300, 140, 220, '⇄', 'フルサービスリゾルバー', '192.0.2.53 · ISP、会社、または公開サービスが運用', 'amber') +
      node('thw-c-d-rt', 580, 20, 200, '◉', 'ルートサーバー', '13 の名前を持つサーバー、複製は世界中に', 'purple') +
      node('thw-c-d-tld', 580, 124, 200, '◎', '.example の TLD サーバー', '.example の下の各名前を誰が管理しているか知っている', 'purple') +
      node('thw-c-d-au', 580, 228, 200, '★', '権威サーバー', 'ns1.sakura.example', 'green') +
      noteBox('thw-c-d-n', 560, 30, 220) +
      I('thw-c-d-tl', 20, 318, '<div class="thw-c-tlr" id="thw-c-d-r1"><span class="thw-c-tll">初回の名前解決</span><span class="thw-c-tlb">' +
        range(DNS_HOPS.length).map(dnsSeg).join('') + '</span><b id="thw-c-d-t1"></b></div>' +
        '<div class="thw-c-tlr" id="thw-c-d-r2"><span class="thw-c-tll">キャッシュあり</span><span class="thw-c-tlb"><i class="thw-c-seg2 gray" id="thw-c-d-g9"><em>' + DNS_LBL[0] + '</em></i></span><b id="thw-c-d-t2"></b></div>',
        { w: 760, cls: 'thw-c-tl hidden' }) +
      I('thw-c-d-rec', 300, 20, '<div class="hd">よく使うレコードの種類</div>' + DNS_REC.code.map(function (r, i) {
        return '<div class="thw-c-rr"><b>' + r[0] + '</b><code>' + esc(r[1]) + '</code><span>' + DNS_REC_DO[i] + '</span></div>';
      }).join(''), { w: 480, cls: 'card green thw-c-recs hidden' }) +
      moral('thw-c-d-moral', 'DNS は紹介をたどって名前をアドレスに変え、その答えを TTL の間キャッシュする'),
    steps: [
      { line: [0, 1, 2], say: '接続を開くには、ブラウザーには 203.0.113.42 のような <b>IP アドレス</b>が必要です。人は名前を覚えるので、<b>ドメインネームシステム</b>がその 2 つを対応づけます。', run: function (a) {
        dBase(a, 'thw-c-d-br thw-c-d-n', [], 0, false, ['–', '–'], 'gray');
        a.text('thw-c-d-brs', 'books.sakura.example → ?');
        note(a, 'thw-c-d-n', 'blue', '名前は人のためのものです。インターネットを流れるパケットには、代わりに IP アドレスが入っています。');
      }, wait: 3600 },
      { line: [3], say: 'まず、すでに知っていることを確かめます。ブラウザー自身の DNS キャッシュ、次に OS のキャッシュです。初めての訪問なので、どちらも<b>ミス</b>です。', run: function (a) {
        dBase(a, 'thw-c-d-br thw-c-d-ca', [], 0, false, ['ミス', 'ミス'], 'red');
        a.text('thw-c-d-brs', 'books.sakura.example → ?');
      }, wait: 3400 },
      { line: [4], say: 'OS は質問を<b>フルサービスリゾルバー</b>に送ります。多くの利用者のために手間のかかる調べ物を引き受け、見つけた答えをすべて覚えておきます。', run: function (a) {
        dBase(a, 'thw-c-d-br thw-c-d-ca thw-c-d-rs thw-c-d-tl', ['thw-c-d-w0'], 1, false, ['ミス', 'ミス'], 'red');
        a.text('thw-c-d-brs', 'books.sakura.example → ?');
        a.add('thw-c-d-rs', 'glow');
        a.send('thw-c-d-br', 'thw-c-d-rs', 'books.sakura.example?');
      }, wait: 3600 },
      { line: [5], say: 'リゾルバーは一番上から始めます。<b>ルートサーバー</b>はアドレスを知りませんが、<b>.example</b> を誰が管理しているかは知っていて、<b>紹介（リファーラル）</b>を返します。', run: function (a) {
        dBase(a, 'thw-c-d-br thw-c-d-ca thw-c-d-rs thw-c-d-rt thw-c-d-tl', ['thw-c-d-w0', 'thw-c-d-w1'], 2, false, ['ミス', 'ミス'], 'red');
        a.text('thw-c-d-brs', 'books.sakura.example → ?');
        a.add('thw-c-d-rt', 'glow');
        a.send('thw-c-d-rs', 'thw-c-d-rt', 'books…?');
        a.later(800, function () { a.send('thw-c-d-rt', 'thw-c-d-rs', '.example に聞いて'); });
      }, wait: 3800 },
      { line: [6], say: '<b>.example の TLD サーバー</b>もアドレスは知りませんが、sakura.example について<b>権威</b>を持つネームサーバーがどれかは知っています。', run: function (a) {
        dBase(a, 'thw-c-d-br thw-c-d-ca thw-c-d-rs thw-c-d-rt thw-c-d-tld thw-c-d-tl', ['thw-c-d-w0', 'thw-c-d-w1', 'thw-c-d-w2'], 3, false, ['ミス', 'ミス'], 'red');
        a.text('thw-c-d-brs', 'books.sakura.example → ?');
        a.add('thw-c-d-tld', 'glow');
        a.send('thw-c-d-rs', 'thw-c-d-tld', 'books…?');
        a.later(800, function () { a.send('thw-c-d-tld', 'thw-c-d-rs', 'ask ns1'); });
      }, wait: 3800 },
      { line: [7, 8, 9], say: '権威サーバーは本物のレコードを持っていて、<b>A 203.0.113.42</b> と答えます。この答えは <b>300 秒</b>（TTL）の間再利用できます。', run: function (a) {
        dBase(a, 'thw-c-d-br thw-c-d-ca thw-c-d-rs thw-c-d-rt thw-c-d-tld thw-c-d-au thw-c-d-tl', dW, 4, false, ['ミス', 'ミス'], 'red');
        a.text('thw-c-d-brs', 'books.sakura.example → ?');
        a.text('thw-c-d-aus', 'ns1.sakura.example · A 203.0.113.42 · TTL 300');
        a.add('thw-c-d-au', 'glow');
        a.send('thw-c-d-rs', 'thw-c-d-au', 'books…?');
        a.later(800, function () { a.send('thw-c-d-au', 'thw-c-d-rs', '203.0.113.42', 'ok'); });
      }, wait: 3800 },
      { line: [10], say: 'リゾルバーがアドレスを返します。ここでは全体で <b>83 ms</b> かかりましたが、ページの 1 バイトもまだリクエストしていません。', run: function (a) {
        dBase(a, 'thw-c-d-br thw-c-d-ca thw-c-d-rs thw-c-d-rt thw-c-d-tld thw-c-d-au thw-c-d-tl', dW, 4, false, ['保存済み', '保存済み'], 'green');
        a.text('thw-c-d-brs', 'books.sakura.example → 203.0.113.42');
        a.text('thw-c-d-aus', 'ns1.sakura.example · A 203.0.113.42 · TTL 300');
        a.add('thw-c-d-br', 'glow');
        a.send('thw-c-d-rs', 'thw-c-d-br', '203.0.113.42', 'ok');
      }, wait: 3600 },
      { line: [11, 12], say: '途中のキャッシュはすべて、TTL が切れるまで答えを保持します。同じリゾルバーを使う別の利用者は <b>8 ms</b>、約 10 倍の速さで答えを得られ、このブラウザーはもう問い合わせもしません。', run: function (a) {
        dBase(a, 'thw-c-d-br thw-c-d-ca thw-c-d-rs thw-c-d-tl thw-c-d-n', ['thw-c-d-w0'], 4, true, ['ヒット', 'ヒット'], 'green');
        a.text('thw-c-d-brs', 'books.sakura.example → 203.0.113.42');
        a.add('thw-c-d-rs', 'glow');
        note(a, 'thw-c-d-n', 'amber', 'TTL はトレードオフです。長い TTL は速く、短い TTL はアドレスの変更を早く広められます。予定した移行の前に下げておきましょう。');
      }, wait: 4200 },
      { line: [13, 14, 15], say: 'アドレスは<b>レコードの種類</b>の 1 つにすぎません。同じ仕組みで IPv6 アドレス、別名、メールサーバー、確認用テキストも扱います。<code>dig +trace</code> を使うと全体のたどり方が見えます。', run: function (a) {
        dBase(a, 'thw-c-d-br thw-c-d-ca thw-c-d-rec', [], 0, false, ['ヒット', 'ヒット'], 'green');
        a.text('thw-c-d-brs', 'books.sakura.example → 203.0.113.42');
      }, wait: 4400 },
      { line: [9, 10, 12], say: 'つまり、サイトへの最初の訪問では DNS の名前解決の時間がかかり、その後の訪問はキャッシュに乗ります。DNS の問題は、サーバーが正常でも「サイトが落ちている」ように見えます。', run: function (a) {
        dBase(a, 'thw-c-d-br thw-c-d-ca thw-c-d-rs thw-c-d-rt thw-c-d-tld thw-c-d-au thw-c-d-tl thw-c-d-moral', dW, 4, true, ['ヒット', 'ヒット'], 'green');
        a.text('thw-c-d-brs', 'books.sakura.example → 203.0.113.42');
        a.text('thw-c-d-aus', 'ns1.sakura.example · A 203.0.113.42 · TTL 300');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Inside a request and a response ======================= */
  var M_BODY = '{"id":42,"title":"Kanji Atlas","price":1800}';
  var M = { code: {
    req: ['GET /api/books/42 HTTP/1.1', 'Host: books.sakura.example', 'User-Agent: curl/8.5.0', 'Accept: application/json', ''],
    res: ['HTTP/1.1 200 OK', 'Content-Type: application/json', 'Content-Length: 44', 'Cache-Control: max-age=60', 'Date: Thu, 24 Dec 2026 09:00:00 GMT', '', M_BODY],
    reqParts: ['GET', '/api/books/42', 'HTTP/1.1'],
    resParts: ['HTTP/1.1', '200', 'OK']
  } };
  if (M_BODY.length !== 44 || M.code.res[2] !== 'Content-Length: ' + M_BODY.length || JSON.parse(M_BODY).id !== 42 ||
    new Date('2026-12-24T09:00:00Z').toUTCString() !== M.code.res[4].slice(6) ||
    M.code.reqParts.join(' ') !== M.code.req[0] || M.code.resParts.join(' ') !== M.code.res[0]) throw new Error('http-messages: data');
  var M_REQ_LBL = ['メソッド', 'ターゲット（パス + クエリ）', 'バージョン'];
  var M_RES_LBL = ['バージョン', 'ステータスコード', '理由句'];
  var mLines = function (p, arr) {
    return arr.map(function (l, i) {
      return '<div class="thw-c-ln ' + (l ? (p === 'q' ? 'q' : 'r') : 'e') + '" id="thw-c-m-' + p + i + '">' + (l ? esc(l) : '') + '</div>';
    }).join('');
  };
  var mQ = ids('thw-c-m-q', M.code.req.length), mR = ids('thw-c-m-r', M.code.res.length);
  var M_ALL = ['thw-c-m-br', 'thw-c-m-sv', 'thw-c-m-req', 'thw-c-m-res', 'thw-c-m-pt', 'thw-c-m-n', 'thw-c-m-kinds', 'thw-c-m-moral'];
  var mP = painter(M_ALL);
  var mBase = function (a, shown, hl, parts) {
    mP(a, 'thw-c-m-br thw-c-m-sv ' + shown);
    a.rm(mQ.concat(mR), 'thw-c-hl');
    if (hl.length) a.add(hl, 'thw-c-hl');
    if (parts) {
      var src = parts === 'req' ? M.code.reqParts : M.code.resParts, lb = parts === 'req' ? M_REQ_LBL : M_RES_LBL;
      range(3).forEach(function (i) { a.text('thw-c-m-pv' + i, esc(src[i])); a.text('thw-c-m-pl' + i, lb[i]); });
    }
  };
  var M_KINDS = [
    ['リクエストヘッダー', 'Host · Accept · User-Agent · Cookie · Authorization', 'blue'],
    ['レスポンスヘッダー', 'Set-Cookie · Location · Cache-Control · Server', 'green'],
    ['ボディ（表現）ヘッダー', 'Content-Type · Content-Length · Content-Encoding', 'purple']
  ];

  S.push({
    level: 'core', id: 'http-messages', title: 'リクエストとレスポンスの中身', pillar: 'メッセージ', file: 'exchange.sh', lang: 'shell',
    tag: 'HTTP のやり取りは、同じ形をした 2 つのテキストメッセージです：<b>開始行</b>、<b>ヘッダー</b>、<b>空行</b>、そして必要なら<b>ボディ</b>です。',
    code: [
      '$ API=https://books.sakura.example',
      '$ curl -v --http1.1 \\',
      "    -H 'Accept: application/json' \\",
      '    $API/api/books/42',
      '> GET /api/books/42 HTTP/1.1',
      '> Host: books.sakura.example',
      '> User-Agent: curl/8.5.0',
      '> Accept: application/json',
      '>',
      '< HTTP/1.1 200 OK',
      '< Content-Type: application/json',
      '< Content-Length: 44',
      '< Cache-Control: max-age=60',
      '< Date: Thu, 24 Dec 2026 09:00:00 GMT',
      '<',
      '{"id":42,"title":"Kanji Atlas","price":1800}',
      '# names are case-insensitive:',
      '#   content-type == Content-Type'
    ].join('\n'),
    html: svg(
      wire('thw-c-m-w1', 'M 190 46 L 610 46', { cls: 'drawn thw-c-wq' }) +
      wire('thw-c-m-w2', 'M 610 74 L 190 74', { cls: 'drawn thw-c-wr' })) +
      node('thw-c-m-br', 20, 20, 170, '◧', 'クライアント', 'Ken のノート PC の curl', 'blue') +
      node('thw-c-m-sv', 610, 20, 170, '▤', 'サーバー', 'books.sakura.example', 'green') +
      I('thw-c-m-req', 20, 110, '<div class="thw-c-mh">リクエスト</div>' + mLines('q', M.code.req), { w: 370, cls: 'thw-c-msg hidden' }) +
      I('thw-c-m-res', 410, 110, '<div class="thw-c-mh">レスポンス</div>' + mLines('r', M.code.res), { w: 370, cls: 'thw-c-msg hidden' }) +
      I('thw-c-m-pt', 20, 300, range(3).map(function (i) {
        return '<span class="thw-c-part"><b id="thw-c-m-pv' + i + '"></b><i id="thw-c-m-pl' + i + '"></i></span>';
      }).join(''), { w: 760, cls: 'thw-c-parts hidden' }) +
      noteBox('thw-c-m-n', 20, 300, 760) +
      I('thw-c-m-kinds', 20, 290, M_KINDS.map(function (k) {
        return '<div class="thw-c-kind ' + k[2] + '"><b>' + k[0] + '</b><span>' + k[1] + '</span></div>';
      }).join(''), { w: 760, cls: 'thw-c-kinds hidden' }) +
      moral('thw-c-m-moral', '開始行、ヘッダー、空行、ボディ：どの HTTP メッセージも同じ 4 つの部分でできている'),
    steps: [
      { line: [0, 1, 2, 3], say: 'HTTP は厳密なルールを持つプレーンテキストです。<code>curl -v</code> は両方のメッセージを表示します。<b>&gt;</b> の行は curl が送ったもの、<b>&lt;</b> の行は返ってきたものです。', run: function (a) {
        mBase(a, 'thw-c-m-req', []);
        a.send('thw-c-m-br', 'thw-c-m-sv', 'リクエスト');
      }, wait: 3600 },
      { line: [4], say: '最初の行は<b>リクエスト行</b>です。メソッド（何をするか）、ターゲット（どのリソースか）、プロトコルのバージョンが並びます。', run: function (a) {
        mBase(a, 'thw-c-m-req thw-c-m-pt', ['thw-c-m-q0'], 'req');
      }, wait: 3600 },
      { line: [5], say: '次に<b>ヘッダー</b>が 1 行に 1 つずつ <b>Name: value</b> の形で続きます。HTTP/1.1 では <b>Host</b> が必須です。1 つの IP アドレスで多くのサイトを動かしていることが多く、どのサイトが欲しいかを Host が伝えます。', run: function (a) {
        mBase(a, 'thw-c-m-req thw-c-m-n', ['thw-c-m-q1']);
        note(a, 'thw-c-m-n', 'blue', 'books.sakura.example と shop.sakura.example は、1 台のサーバーと 1 つの IP アドレスを共有できます。両者を区別するのは Host ヘッダーだけです。');
      }, wait: 4200 },
      { line: [6, 7], say: 'ヘッダーはクライアントと、それが扱えるものを説明します。<b>User-Agent</b> はソフトウェアの名前、<b>Accept</b> は返してほしい形式の一覧です。', run: function (a) {
        mBase(a, 'thw-c-m-req thw-c-m-n', ['thw-c-m-q2', 'thw-c-m-q3']);
        note(a, 'thw-c-m-n', 'purple', 'これが<b>コンテンツネゴシエーション</b>です。1 つの URL が JSON や HTML、英語や日本語（Accept-Language: ja）を返せます。サーバーが 1 つを選び、Content-Type でそれを示します。');
      }, wait: 4200 },
      { line: [8], say: '<b>空行</b>でヘッダーが終わります。GET にはボディがないので、リクエストはこれで完成し、サーバーは応答できます。', run: function (a) {
        mBase(a, 'thw-c-m-req', ['thw-c-m-q4']);
        a.send('thw-c-m-sv', 'thw-c-m-br', 'レスポンス', 'ok');
      }, wait: 3400 },
      { line: [9], say: 'レスポンスは<b>ステータス行</b>で始まります。バージョン、3 桁の<b>ステータスコード</b>、短い理由です。プログラムは数字を読み、言葉は人のためのものです。', run: function (a) {
        mBase(a, 'thw-c-m-req thw-c-m-res thw-c-m-pt', ['thw-c-m-r0'], 'res');
      }, wait: 4000 },
      { line: [10, 11], say: '<b>Content-Type</b> はボディの読み方を表します。ここでは application/json、ページなら text/html、画像なら image/png です。', run: function (a) {
        mBase(a, 'thw-c-m-req thw-c-m-res thw-c-m-n', ['thw-c-m-r1', 'thw-c-m-r2']);
        note(a, 'thw-c-m-n', 'green', '<b>Content-Length: 44</b> はボディのバイト数です。これでクライアントはメッセージがどこで終わるかを正確に知ります。');
      }, wait: 3800 },
      { line: [12, 13], say: 'ほかのレスポンスヘッダーは指示や事実を伝えます。<b>Cache-Control</b> はこのコピーを 60 秒間再利用してよいと伝え、<b>Date</b> は作られた時刻を示します（常に GMT）。', run: function (a) {
        mBase(a, 'thw-c-m-req thw-c-m-res', ['thw-c-m-r3', 'thw-c-m-r4']);
      }, wait: 4000 },
      { line: [14, 15], say: 'もう一度空行があり、その後に<b>ボディ</b>が来ます。ちょうど 44 バイトの JSON です。文字を数えると Content-Length と一致します。', run: function (a) {
        mBase(a, 'thw-c-m-req thw-c-m-res', ['thw-c-m-r5', 'thw-c-m-r6']);
      }, wait: 3600 },
      { line: [16, 17], say: 'ヘッダー名は<b>大文字と小文字を区別しません</b>。HTTP/2 と HTTP/3 では小文字で送られます。役割で分けると、DevTools で目にするものの大半はこの 3 種類です。', run: function (a) {
        mBase(a, 'thw-c-m-req thw-c-m-res thw-c-m-kinds thw-c-m-moral', []);
      }, wait: 4400 }
    ]
  });

  /* ======================= 4. Methods & status codes ======================= */
  var SC = { code: {
    meth: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],
    log: [['GET', '/books', 200], ['POST', '/orders', 201], ['GET', '/books/99', 404], ['PUT', '/cart/7', 200], ['DELETE', '/cart/7', 204],
      ['GET', '/old-list', 301], ['GET', '/orders', 401], ['GET', '/admin', 403], ['POST', '/orders', 503], ['GET', '/books', 304]]
  } };
  var SC_DO = ['リソースを読む', 'GET と同じだがヘッダーだけ', '処理してもらうデータを送る', 'リソース全体を置き換える', 'リソースの一部を変える', 'リソースを削除する'];
  var SC_SAFE = [1, 1, 0, 0, 0, 0], SC_IDEM = [1, 1, 0, 1, 0, 1];
  var SC_CLS = ['1xx', '2xx', '3xx', '4xx', '5xx'];
  var SC_CLS_LBL = ['情報', '成功', 'リダイレクト', 'クライアントエラー', 'サーバーエラー'];
  var SC_CLS_TONE = ['gray', 'green', 'blue', 'amber', 'red'];
  var SC_OF = SC.code.log.map(function (l) { return Math.floor(l[2] / 100) - 1; });
  var SC_N = SC_CLS.map(function (c, k) { return SC_OF.filter(function (x) { return x === k; }).length; });
  if (SC_N.join() !== '0,4,2,3,1' || SC.code.log.length !== 10 || SC_DO.length !== SC.code.meth.length ||
    SC_IDEM.filter(Boolean).length !== 4 || SC_SAFE.filter(Boolean).length !== 2) throw new Error('methods-status: data');
  var scM = ids('thw-c-s-m', SC.code.meth.length), scL = ids('thw-c-s-l', SC.code.log.length), scB = ids('thw-c-s-b', SC_CLS.length);
  var S_ALL = ['thw-c-s-tb', 'thw-c-s-log', 'thw-c-s-bk', 'thw-c-s-n', 'thw-c-s-moral'];
  var sP = painter(S_ALL);
  /* gm: methods to glow; col: 'safe' | 'idem' | ''; sorted: counts shown; gb: bucket classes to glow (others dim if any) */
  var sBase = function (a, shown, gm, col, sorted, gb) {
    sP(a, 'thw-c-s-tb ' + shown);
    a.rm(scM, 'glow dim');
    if (gm.length) scM.forEach(function (m, i) { a.add(m, gm.indexOf(i) >= 0 ? 'glow' : 'dim'); });
    a.rm('thw-c-s-tb', 'csafe cidem');
    if (col) a.add('thw-c-s-tb', 'c' + col);
    SC_CLS.forEach(function (c, k) {
      a.text('thw-c-s-b' + k + 'n', sorted ? String(SC_N[k]) : '0');
      a.rm('thw-c-s-b' + k, 'glow dim');
      if (gb.length) a.add('thw-c-s-b' + k, gb.indexOf(k) >= 0 ? 'glow' : 'dim');
    });
    SC.code.log.forEach(function (l, i) {
      a.rm('thw-c-s-l' + i, 'done dim');
      if (sorted) a.add('thw-c-s-l' + i, 'done');
      if (gb.length && gb.indexOf(SC_OF[i]) < 0) a.add('thw-c-s-l' + i, 'dim');
    });
  };
  var yes = '<span class="thw-c-yes">✓</span>', no = '<span class="thw-c-no">–</span>';

  S.push({
    level: 'core', id: 'methods-status', title: 'メソッドとステータスコード', pillar: 'メッセージ', file: 'api.sh', lang: 'shell',
    tag: '<b>メソッド</b>は何をしてほしいかを、<b>ステータスコード</b>は何が起きたかを表します。最初の桁がクラスを示します：成功、リダイレクト、あなたのミス、サーバーのミスです。',
    code: [
      '$ API=https://books.sakura.example/api',
      '$ curl -i $API/books           # 200',
      '# --json sends a POST with JSON headers',
      "$ curl -i --json '{\"book\":42}' \\",
      '    $API/orders                 # 201',
      '$ curl -i -X PUT --json @cart.json \\',
      '    $API/cart/7                 # 200',
      '$ curl -i -X DELETE $API/cart/7 # 204',
      '$ curl -I $API/books/99        # 404',
      '$ curl -i $API/admin           # 403',
      '# 5xx: 500 bug · 502/504 gateway',
      '#      503 overloaded, Retry-After',
      '# safe:       GET HEAD OPTIONS',
      '# idempotent: safe + PUT DELETE',
      '# 1xx info · 2xx success · 3xx redirect',
      '# 4xx client error · 5xx server error'
    ].join('\n'),
    html:
      I('thw-c-s-tb', 20, 16, '<div class="thw-c-tr thw-c-th"><span>メソッド</span><span>内容</span><span>安全</span><span>冪等</span></div>' +
        SC.code.meth.map(function (m, i) {
          return '<div class="thw-c-tr" id="thw-c-s-m' + i + '"><b>' + m + '</b><span>' + SC_DO[i] + '</span>' +
            '<em class="thw-c-cs">' + (SC_SAFE[i] ? yes : no) + '</em><em class="thw-c-ci">' + (SC_IDEM[i] ? yes : no) + '</em></div>';
        }).join(''), { w: 400, cls: 'thw-c-mtab hidden' }) +
      I('thw-c-s-log', 440, 16, '<div class="thw-c-mh">今日のリクエスト</div>' + SC.code.log.map(function (l, i) {
        return '<div class="thw-c-lg ' + SC_CLS_TONE[SC_OF[i]] + '" id="thw-c-s-l' + i + '"><b>' + l[0] + '</b><code>' + l[1] + '</code><em>' + l[2] + '</em></div>';
      }).join(''), { w: 340, cls: 'thw-c-msg hidden' }) +
      I('thw-c-s-bk', 20, 290, SC_CLS.map(function (c, k) {
        return '<div class="thw-c-bk ' + SC_CLS_TONE[k] + '" id="thw-c-s-b' + k + '"><b>' + c + '</b><span>' + SC_CLS_LBL[k] + '</span><em id="thw-c-s-b' + k + 'n">0</em></div>';
      }).join(''), { w: 400, cls: 'thw-c-bks hidden' }) +
      noteBox('thw-c-s-n', 440, 290, 340) +
      moral('thw-c-s-moral', 'メソッドは望むことを、ステータスコードは起きたことと、誰の問題かを表す'),
    steps: [
      { line: [0, 1], say: 'すべてのリクエストは<b>メソッド</b>から始まります。リソースに対して何をしてほしいかを表す動詞です。<b>GET</b> は「コピーを送って」という意味です。', run: function (a) {
        sBase(a, '', [0], '', false, []);
      }, wait: 3400 },
      { line: [8, 12], say: '<b>GET</b> と <b>HEAD</b> は<b>安全</b>なメソッドです。サーバー上の何も変えてはいけません。HEAD はヘッダーだけを返すので、ファイルのサイズや種類を確かめるのに便利です。', run: function (a) {
        sBase(a, 'thw-c-s-n', [0, 1], 'safe', false, []);
        note(a, 'thw-c-s-n', 'green', '安全なメソッドは読むだけなので、ブラウザー、キャッシュ、クローラーは自由に繰り返したり先読みしたりできます。');
      }, wait: 4000 },
      { line: [2, 3, 4], say: '<b>POST</b> はサーバーに処理してもらうデータを送ります。注文する、コメントを投稿する、などです。<b>冪等ではありません</b>。2 回送ると処理も 2 回行われるかもしれません。', run: function (a) {
        sBase(a, 'thw-c-s-n', [2], '', false, []);
        note(a, 'thw-c-s-n', 'red', 'POST /orders がタイムアウトし、アプリが再試行すると注文が 2 件になります。慎重な API は冪等キーを受け付け、繰り返しを見分けます。');
      }, wait: 4200 },
      { line: [5, 6, 7, 13], say: '<b>PUT</b> はリソースを置き換え、<b>DELETE</b> は削除します。どちらも<b>冪等</b>です。2 回行っても 1 回と同じ最終状態になるので、再試行しても害はありません。', run: function (a) {
        sBase(a, 'thw-c-s-n', [3, 5], 'idem', false, []);
        note(a, 'thw-c-s-n', 'purple', '<b>PATCH</b> はリソースの一部を変えます。一般には冪等ではありません。「数量に 1 を足す」は実行するたびに結果が変わります。');
      }, wait: 4400 },
      { line: [14, 15], say: 'サーバーは 3 桁の<b>ステータスコード</b>で答えます。最初の桁がクラスなので、初めて見るコードでもおおよその意味は読めます。', run: function (a) {
        sBase(a, 'thw-c-s-log thw-c-s-bk', [], '', false, []);
      }, wait: 3600 },
      { line: [14, 15], say: '今日の 10 件のリクエストをクラスごとに分けると、成功 <b>4</b> 件、リダイレクト <b>2</b> 件、クライアントエラー <b>3</b> 件、サーバーエラー <b>1</b> 件です。', run: function (a) {
        sBase(a, 'thw-c-s-log thw-c-s-bk', [], '', true, []);
        if (!a.instant) SC.code.log.forEach(function (l, i) {
          a.later(120 * i, function () { a.send('thw-c-s-l' + i, 'thw-c-s-b' + SC_OF[i], String(l[2]), SC_OF[i] >= 3 ? 'bad' : 'ok'); });
        });
      }, wait: 4000 },
      { line: [1, 4, 7], say: '成功がいつも 200 とは限りません。<b>2xx</b> と <b>3xx</b> のコードは、何が起きたかをより正確に伝えます。', run: function (a) {
        sBase(a, 'thw-c-s-log thw-c-s-bk thw-c-s-n', [], '', true, [1, 2]);
        note(a, 'thw-c-s-n', 'green', '<b>201</b> Created：新しいものができ、Location がその場所を示します。<b>204</b> No Content：完了、返すものはなし。<b>301</b> Moved Permanently。<b>304</b> Not Modified：キャッシュしたコピーはまだ有効です。');
      }, wait: 4600 },
      { line: [8, 9], say: '<b>4xx</b> はリクエスト自体が間違っていたという意味です。そのまま送り直しても、また失敗します。', run: function (a) {
        sBase(a, 'thw-c-s-log thw-c-s-bk thw-c-s-n', [], '', true, [3]);
        note(a, 'thw-c-s-n', 'amber', '<b>401</b>：あなたが誰か分かりません（ログインしてください）。<b>403</b>：あなたが誰かは分かりますが、答えはノーです。<b>404</b>：そのリソースはありません。ほかに 400 入力の誤り、409 競合、429 リクエストが多すぎる、があります。');
      }, wait: 4600 },
      { line: [10, 11], say: '<b>5xx</b> はサーバーが失敗したという意味です。リクエストは正しいかもしれないので、時間をおいた再試行で成功することがあります。', run: function (a) {
        sBase(a, 'thw-c-s-log thw-c-s-bk thw-c-s-n', [], '', true, [4]);
        note(a, 'thw-c-s-n', 'red', '<b>500</b>：バグ。<b>502</b>/<b>504</b>：ゲートウェイがおかしな応答を受け取った、または時間内に応答がなかった。<b>503</b>：過負荷かメンテナンス中。待ち時間を延ばしながら再試行し、対象は冪等なリクエストだけにします。');
      }, wait: 4600 },
      { line: [12, 13, 14, 15], say: 'どのやり取りも組で読みましょう。選んだメソッドと返ってきたコードです。2 つを合わせると、何が起きて誰が動くべきかが分かります。', run: function (a) {
        sBase(a, 'thw-c-s-log thw-c-s-bk thw-c-s-moral', [], '', true, []);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'url-anatomy': {
      facts: [['スキーム', 'https や http（ほかに ftp、mailto、data など）。プロトコルと既定のポートを決める'],
        ['既定のポート', 'http = 80、https = 443。違うときだけ書く'],
        ['クエリ文字列', '? の後の key=value の組を & でつなぐ。順序や重複の扱いはサーバー次第'],
        ['フラグメント', '# の後。ブラウザーだけが扱い、リクエストでは送られない'],
        ['パーセントエンコーディング', '安全でない文字や ASCII 以外のバイトは %XX（UTF-8）で書く。空白は %20、フォームデータでは +'],
        ['オリジン', 'スキーム + ホスト + ポート。ブラウザーのセキュリティ境界']],
      pitfalls: ['文字列をつなぎ合わせて URL を作ること。「a&b=c」のような値がクエリを壊します。URL ビルダーを使うか、値ごとにエンコードしましょう。',
        '秘密（トークンやパスワード）をクエリに入れること。URL はログ、ブラウザーの履歴、Referer ヘッダーに残ります。',
        'http://site と https://site を同じオリジンだと思うこと。スキームやポートが違えば別のオリジンです。',
        'サーバーに #フラグメントが見えると期待すること。フラグメントでルーティングする SPA は、ブラウザー側で処理する必要があります。'],
      uses: ['エラー報告を読むとき：パスとクエリから、どのページのどの絞り込みで失敗したかが分かります。',
        'メールや広告のリンクで、クエリに追跡用パラメーターが付いたものをデバッグするとき。',
        'オリジンを基準にした Cookie や CORS のルールを設定するとき。'],
      interview: [{ q: 'URL のフラグメント部分はどうなりますか？', a: 'ブラウザーが保持します。サーバーには送られず、ブラウザーが要素までのスクロールや、SPA ではクライアント側のルーティングに使います。' },
        { q: 'オリジンとは何で、なぜ重要ですか？', a: 'スキーム、ホスト、ポートの組です。ブラウザーは Cookie、ストレージ、スクリプトのアクセスをオリジンごとに分離し、CORS はあるオリジンが別のオリジンのレスポンスを読めるかどうかを決めます。' }]
    },
    'dns-lookup': {
      facts: [['フルサービスリゾルバー', 'クライアントの代わりに名前解決を行い、答えをキャッシュする（ISP、会社、公開リゾルバー）'],
        ['権威サーバー', 'ゾーンの本物のレコードを持ち、最終的な答えを返す'],
        ['紹介（リファーラル）', '「代わりにこれらのネームサーバーに聞いてください」という答え'],
        ['TTL', '答えをキャッシュしてよい秒数。速さと、変更が広まる早さのトレードオフ'],
        ['A / AAAA', 'IPv4 / IPv6 のアドレスレコード'],
        ['CNAME', '別の名前への別名。ゾーンの頂点（apex）では他のレコードと並べて置けない']],
      pitfalls: ['TTL が 1 日のまま IP を変え、全員が一度に移ると期待すること。移行の数日前に TTL を下げましょう。',
        '古い答えをキャッシュしたマシンで新しいレコードを試すこと。dig @権威サーバー を使うか、TTL が切れるのを待ちましょう。',
        'AAAA を忘れること：IPv6 アドレスを公開しているのに応答していないと、一部の利用者だけが失敗します。',
        'DNS の失敗をサーバーの障害と取り違えること。まず dig で確認しましょう。答えがなければ、サーバーには一度も届いていません。'],
      uses: ['A や CNAME レコードを変えて、サイトを新しいホストや CDN に移すとき。',
        'TXT レコードで、認証局や SaaS ツールにドメインの所有を証明するとき。',
        '異なるリゾルバーの答えを比べて「自分は使えるのに相手は使えない」を診断するとき。'],
      interview: [{ q: 'ブラウザーに新しいドメインを入力したときに起きることを順に説明してください。', a: 'ブラウザーと OS のキャッシュがミスし、スタブがフルサービスリゾルバーに尋ねます。リゾルバーはルートサーバーに尋ねて TLD サーバーへの紹介を受け、次にそのドメインの権威サーバーへの紹介を受け、権威サーバーがレコードを返します。リゾルバーはそれを TTL の間キャッシュして返し、ブラウザーがその IP に接続します。' },
        { q: 'DNS の変更が一部の利用者に届くまで何時間もかかることがあるのはなぜですか？', a: 'リゾルバーやクライアントが、TTL が切れるまで古い答えをキャッシュしているからです。前もって TTL を下げておけば、その時間を短くできます。' }]
    },
    'http-messages': {
      facts: [['開始行', 'リクエスト：メソッド、ターゲット、バージョン。レスポンス：バージョン、ステータスコード、理由'],
        ['ヘッダーフィールド', 'Name: value。名前は大文字と小文字を区別しない。HTTP/1.1 では 1 行に 1 つ'],
        ['ホスト', 'HTTP/1.1 では必須。1 つの IP で多くのサイトを動かせる（HTTP/2 では :authority）'],
        ['Content-Type', 'ボディのメディアタイプ。例：application/json。後ろに charset が付くこともある'],
        ['Content-Length', 'ボディのバイト数（サイズが分からないときはチャンク転送）'],
        ['コンテンツネゴシエーション', 'Accept、Accept-Language、Accept-Encoding で、サーバーが送る版を選ぶ']],
      pitfalls: ['Content-Type: application/json を付けずに JSON を送ること。サーバーはフォームとして読むか、拒否します。',
        '文字数とバイト数を取り違えること。「日本」は 2 文字ですが、UTF-8 では 6 バイトです。',
        'ヘッダー名の大文字・小文字が保たれると思い込むこと。HTTP/2 は小文字にし、多くのライブラリも正規化します。',
        'リクエストヘッダーをすべてログに残すこと。Cookie や Authorization の秘密情報が含まれることがあります。'],
      uses: ['API 呼び出しが失敗したとき、curl -v の出力でクライアントが実際に何を送ったかを確かめる。',
        'ブラウザがファイルを表示せずにダウンロードしてしまうとき、Content-Type を確認する。',
        'Accept-Language を付けて、ページの日本語版をテストする。'],
      interview: [{ q: 'サーバーはリクエストボディの終わりをどうやって知るのですか？', a: 'Content-Length（正確なバイト数）か、HTTP/1.1 ではチャンク形式の Transfer-Encoding で知ります。チャンク形式では各チャンクが自分のサイズを持ちます。HTTP/2 と HTTP/3 は、ストリーム終了フラグ付きのフレームを使います。' },
        { q: 'Host ヘッダーはなぜ必要なのですか？', a: '多くのサイトが 1 つの IP アドレスを共有しているからです（バーチャルホスト）。Host ヘッダーは、リクエストがどのサイト宛てかをサーバーに伝えます。TLS でも SNI によって名前を早い段階で送ります。' }]
    },
    'methods-status': {
      facts: [['安全', 'GET、HEAD、OPTIONS：サーバーの状態を変えてはいけない'],
        ['冪等', '安全なメソッドに PUT と DELETE を加えたもの：繰り返しても最終状態は同じ'],
        ['201 Created', '新しいリソースができた。Location がその場所を指す'],
        ['304 Not Modified', 'キャッシュのコピーはまだ有効。ボディは送らない'],
        ['401 vs 403', '401：認証されていない。403：認証の有無にかかわらず、許可されていない'],
        ['429 / 503', '速度を落として／利用できない。Retry-After でいつ戻ればよいかを示すことがある']],
      pitfalls: ['GET でデータを変えること（例：/delete?id=7）。クローラーや先読みが実行してしまいます。',
        'ボディに {"error": …} を入れて 200 を返すこと。監視もキャッシュもクライアントも、成功したと思い込みます。',
        'タイムアウト後に冪等キーなしで POST を自動リトライし、重複を作ること。',
        'ユーザーが単にログインしていないだけなのに 403 を使うこと（それは 401 です）。クライアントもユーザーも混乱します。'],
      uses: ['各エンドポイントが正しいメソッドとステータスを使う REST API を設計する。',
        '悪いクライアントによる 4xx のノイズではなく、5xx の割合でアラートを出すダッシュボードを作る。',
        'クライアントがどの失敗リクエストなら安全にリトライできるかを決める。'],
      interview: [{ q: '安全と冪等の違いは何ですか？', a: '安全とは、サーバーで何も変わらないことです（GET、HEAD）。冪等とは、何回実行しても 1 回と同じ効果になることです（安全なメソッドに PUT、DELETE を加えたもの）。安全なメソッドはすべて冪等ですが、その逆は成り立ちません。' },
        { q: 'クライアントが 502 を受け取りました。誰の問題で、クライアントはどうすべきですか？', a: 'ゲートウェイやプロキシが上流サーバーから不正な応答を受け取りました。サーバー側の問題です。リクエストが冪等なら、クライアントは間隔を空けて後でリトライできます。運用担当者は上流のサービスを確認すべきです。' }]
    }
  });
})();
