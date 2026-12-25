/* HTTP & Web Basics track: Intermediate lessons (level 'mid'): cookies & sessions, caching, forms/JSON/redirects, CORS.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (paint() shows exactly the listed items and sets every changing text), so
 * jumping lands on the same picture as playback. Every class and id starts with thw-m- (CSS: intermediate.css).
 * HTTP message lines shown on stage live under a `code` key, so they are never translated.
 * People, companies and figures are fictional examples; all domains use the reserved .example name. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var lines = function (arr) {
    return arr.map(function (l) {
      var k = l.charAt(0) === '>' ? 'q' : l.charAt(0) === '<' ? 'r' : 'c';
      return '<div class="thw-m-ln ' + k + '">' + esc(l) + '</div>';
    }).join('');
  };
  var painter = function (all) {
    return function (a, shown) {
      var on = shown.split(/\s+/).filter(Boolean);
      a.hide(all.filter(function (id) { return on.indexOf(id) < 0; }));
      a.show(on);
    };
  };
  var node = function (id, x, y, w, ico, title, sub, tn) {
    return I(id, x, y, '<span class="thw-m-ico">' + ico + '</span><b class="thw-m-nt">' + title + '</b>' +
      '<small class="thw-m-ns" id="' + id + 's">' + sub + '</small>', { w: w, cls: 'card ' + (tn || 'blue') + ' thw-m-node hidden' });
  };
  var msgBox = function (id, x, y, w) {
    return I(id, x, y, '<div class="thw-m-mh" id="' + id + 'h"></div><div id="' + id + 'b"></div>', { w: w, cls: 'thw-m-msg hidden' });
  };
  var setMsg = function (a, id, head, arr) { a.text(id + 'h', head); a.text(id + 'b', lines(arr)); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'thw-m-note hidden' }); };
  var note = function (a, id, tn, html) { tone(a, id, tn); a.text(id + 't', html); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var arrows = function (p, x1, x2) {
    return svg(wire(p + 'w1', 'M ' + x1 + ' 44 L ' + x2 + ' 44', { cls: 'drawn thw-m-wq' }) +
      wire(p + 'w2', 'M ' + x2 + ' 82 L ' + x1 + ' 82', { cls: 'drawn thw-m-wr' }));
  };
  var S = [];

  /* ======================= 1. Cookies & sessions ======================= */
  var CK_CART = [['Kanji Atlas', 1800], ['Tokyo Sketches', 1400]];
  var CK_TOTAL = CK_CART.reduce(function (s, b) { return s + b[1]; }, 0);
  var CK_MAXAGE = 3600, CK_SID = 'a3f9c2';
  if (CK_TOTAL !== 3200 || CK_CART.length !== 2 || CK_MAXAGE / 3600 !== 1 || CK_SID.length !== 6) throw new Error('cookies-sessions: data');
  var CK_MSG = { code: {
    anon: ['> GET /cart HTTP/1.1', '> Host: sakura-books.example', '', '< HTTP/1.1 200 OK', '< (an empty cart: who is this?)'],
    login: ['> POST /login HTTP/1.1', '> Host: sakura-books.example', '> Content-Type: application/x-www-form-urlencoded', '',
      '> user=mika&pass=********'],
    setc: ['< HTTP/1.1 303 See Other', '< Location: /account', '< Set-Cookie: sid=a3f9c2; Max-Age=3600;', '<   Path=/; HttpOnly; Secure; SameSite=Lax'],
    again: ['> GET /cart HTTP/1.1', '> Host: sakura-books.example', '> Cookie: sid=a3f9c2'],
    found: ['> GET /cart HTTP/1.1', '> Cookie: sid=a3f9c2', '', '< HTTP/1.1 200 OK', '< Content-Type: text/html', '< (Mika’s cart: 2 books, ¥3,200)'],
    out: ['> POST /logout HTTP/1.1', '> Cookie: sid=a3f9c2', '', '< HTTP/1.1 303 See Other', '< Set-Cookie: sid=; Max-Age=0; Path=/']
  } };
  var CK_JAR = '<div class="field"><i>sid</i><b>a3f9c2</b></div><div class="field"><i>有効期限</i><b>1 時間</b></div>' +
    '<div class="thw-m-flags">HttpOnly · Secure · Lax</div>';
  var CK_STORE = '<div class="field"><i>a3f9c2</i><b>mika</b></div><div class="field"><i>カート</i><b>本 2 冊</b></div>';
  var CK_EMPTY = '<div class="thw-m-empty">（空）</div>';
  var ckTile = function (h, t) { return '<div class="thw-m-tile"><b>' + h + '</b><span>' + t + '</span></div>'; };
  var CK_ALL = ['thw-m-ck-br', 'thw-m-ck-sv', 'thw-m-ck-msg', 'thw-m-ck-jar', 'thw-m-ck-st', 'thw-m-ck-at', 'thw-m-ck-n', 'thw-m-ck-moral'];
  var ckP = painter(CK_ALL);
  var ckBase = function (a, shown, jar, store, sv, svTone) {
    ckP(a, 'thw-m-ck-br thw-m-ck-sv ' + shown);
    a.text('thw-m-ck-jarb', jar ? CK_JAR : CK_EMPTY);
    a.text('thw-m-ck-stb', store ? CK_STORE : CK_EMPTY);
    a.text('thw-m-ck-svs', sv);
    tone(a, 'thw-m-ck-sv', svTone || 'blue');
    a.rm('thw-m-ck-jar thw-m-ck-st', 'glow');
  };

  S.push({
    level: 'mid', id: 'cookies-sessions', title: 'Cookie とセッション', pillar: '状態', file: 'login.sh', lang: 'shell',
    tag: 'HTTP はリクエストごとにあなたを忘れます。<b>Cookie</b> がランダムなセッション ID を毎回のリクエストで送り返し、<b>セッション</b>のデータはサーバーに残ります。',
    code: [
      '# HTTP is stateless: each request',
      '# arrives alone, with no memory.',
      '$ curl -i -c jar.txt \\',
      '    -d \'user=mika&pass=...\' \\',
      '    https://sakura-books.example/login',
      '< HTTP/1.1 303 See Other',
      '< Location: /account',
      '< Set-Cookie: sid=a3f9c2; Max-Age=3600;',
      '<  Path=/; HttpOnly; Secure; SameSite=Lax',
      '# (one header, wrapped to fit)',
      '$ curl -b jar.txt \\',
      '    https://sakura-books.example/cart',
      '> GET /cart HTTP/1.1',
      '> Host: sakura-books.example',
      '> Cookie: sid=a3f9c2',
      '< HTTP/1.1 200 OK',
      '# server: sessions["a3f9c2"]',
      '#   -> user mika, cart 2 books',
      '# log out: delete session + cookie',
      '< Set-Cookie: sid=; Max-Age=0; Path=/'
    ].join('\n'),
    html: arrows('thw-m-ck-', 195, 605) +
      node('thw-m-ck-br', 20, 20, 175, '◧', 'ブラウザー', 'Mika のノート PC') +
      node('thw-m-ck-sv', 605, 20, 175, '▤', 'サーバー', 'sakura-books.example') +
      msgBox('thw-m-ck-msg', 210, 104, 380) +
      I('thw-m-ck-jar', 20, 120, '<div class="hd">Cookie の保管庫</div><div id="thw-m-ck-jarb"></div>', { w: 175, cls: 'card amber hidden' }) +
      I('thw-m-ck-st', 605, 120, '<div class="hd">セッションストア</div><div id="thw-m-ck-stb"></div>', { w: 175, cls: 'card purple hidden' }) +
      I('thw-m-ck-at', 210, 104,
        ckTile('HttpOnly', 'ページのスクリプトから読めないので、XSS のバグがあっても盗まれません。') +
        ckTile('Secure', 'HTTPS のときだけ送られ、平文の HTTP では送られません。') +
        ckTile('SameSite=Lax', '他サイトからの POST や埋め込みでは送られず、リンクでこのサイトに来たときは送られます。') +
        ckTile('Max-Age=3600', '1 時間後に消えます。指定がなければ、ブラウザを閉じたときに消えます。'),
        { w: 380, cls: 'thw-m-grid hidden' }) +
      noteBox('thw-m-ck-n', 20, 314, 760) +
      moral('thw-m-ck-moral', 'Cookie が運ぶのは鍵だけ。セッションのデータはサーバーに残ります'),
    steps: [
      { line: [0, 1], say: 'HTTP は<b>ステートレス</b>です。どのリクエストも単独で届きます。<code>/cart</code> への 2 つのリクエストはサーバーから見て同じなので、誰が聞いているのか分かりません。', run: function (a) {
        ckBase(a, 'thw-m-ck-msg thw-m-ck-n', false, false, 'どなたですか？', 'amber');
        setMsg(a, 'thw-m-ck-msg', 'リクエストとレスポンス', CK_MSG.code.anon);
        note(a, 'thw-m-ck-n', 'amber', 'リクエストには送り主を示すものが何もないので、サーバーは見知らぬ人向けのページしか返せません。');
        a.send('thw-m-ck-br', 'thw-m-ck-sv', 'GET /cart');
      }, wait: 3400 },
      { line: [2, 3, 4], say: 'Mika がログインします。フォームが名前とパスワードを <b>POST</b> のボディで送ります。HTTPS なので途中で誰にも読まれません。', run: function (a) {
        ckBase(a, 'thw-m-ck-msg', false, false, 'sakura-books.example');
        setMsg(a, 'thw-m-ck-msg', 'リクエスト', CK_MSG.code.login);
        a.send('thw-m-ck-br', 'thw-m-ck-sv', 'POST /login');
      }, wait: 3200 },
      { line: [16, 17], say: 'サーバーはパスワードを確認し、自分のストアに<b>セッション</b>を作り、ランダムな ID を付けます。本物の ID は長くて推測できないものです。ここでは表示のため短くしています。', run: function (a) {
        ckBase(a, 'thw-m-ck-msg thw-m-ck-st thw-m-ck-n', false, true, 'セッション作成', 'green');
        setMsg(a, 'thw-m-ck-msg', 'リクエスト', CK_MSG.code.login);
        a.add('thw-m-ck-st', 'glow');
        note(a, 'thw-m-ck-n', 'purple', 'ストアは ID をユーザーと保存済みのカートに結び付けます。サーバーのメモリ、データベース、Redis のようなキャッシュなどに置けます。');
      }, wait: 3600 },
      { line: [5, 6, 7, 8, 9], say: 'レスポンスには <b>Set-Cookie</b> が入っています。ブラウザに渡るのは ID だけで、名前やカートなどはすべてサーバーに残ります。', run: function (a) {
        ckBase(a, 'thw-m-ck-msg thw-m-ck-st', false, true, 'セッション作成', 'green');
        setMsg(a, 'thw-m-ck-msg', 'レスポンス', CK_MSG.code.setc);
        a.send('thw-m-ck-sv', 'thw-m-ck-br', 'Set-Cookie', 'ok');
      }, wait: 3400 },
      { line: [7, 8], say: 'ブラウザは Cookie をこのサイト用として<b>Cookie の保管庫</b>にしまい、有効期限も記録します。Max-Age=3600 秒は 1 時間です。', run: function (a) {
        ckBase(a, 'thw-m-ck-msg thw-m-ck-st thw-m-ck-jar', true, true, 'セッション作成', 'green');
        setMsg(a, 'thw-m-ck-msg', 'レスポンス', CK_MSG.code.setc);
        a.add('thw-m-ck-jar', 'glow');
      }, wait: 3200 },
      { line: [10, 11, 12, 13, 14], say: 'このサイトへのその後のリクエストには、ブラウザが自動で <b>Cookie: sid=a3f9c2</b> を付けます。ページのコードは何もしません。', run: function (a) {
        ckBase(a, 'thw-m-ck-msg thw-m-ck-st thw-m-ck-jar', true, true, 'sakura-books.example');
        setMsg(a, 'thw-m-ck-msg', 'リクエスト', CK_MSG.code.again);
        a.send('thw-m-ck-br', 'thw-m-ck-sv', 'Cookie: sid=a3f9c2');
      }, wait: 3200 },
      { line: [15, 16, 17], say: 'サーバーはストアで a3f9c2 を探し、Mika と本 2 冊（¥3,200）のカートを見つけて、<b>200 OK</b> で彼女のページを返します。', run: function (a) {
        ckBase(a, 'thw-m-ck-msg thw-m-ck-st thw-m-ck-jar', true, true, '発見: mika', 'green');
        setMsg(a, 'thw-m-ck-msg', 'リクエストとレスポンス', CK_MSG.code.found);
        a.add('thw-m-ck-st', 'glow');
        a.send('thw-m-ck-sv', 'thw-m-ck-br', '200 OK', 'ok');
      }, wait: 3400 },
      { line: [7, 8], say: '属性は安全のための設定です。セッション Cookie にはすべて付けましょう。', run: function (a) {
        ckBase(a, 'thw-m-ck-at thw-m-ck-st thw-m-ck-jar thw-m-ck-n', true, true, '発見: mika', 'green');
        note(a, 'thw-m-ck-n', 'blue', 'Chrome は SameSite のない Cookie を Lax として扱います。それでも自分で指定すれば、どのブラウザでも同じ動きになります。');
      }, wait: 4200 },
      { line: [18, 19], say: 'ログアウトではサーバーのセッションを削除し、<b>さらに</b> Max-Age=0 を送ってブラウザにも Cookie を捨てさせます。Cookie を消すだけでは不十分で、コピーされた ID がまだ使えてしまいます。', run: function (a) {
        ckBase(a, 'thw-m-ck-msg thw-m-ck-st thw-m-ck-jar', false, false, 'セッション削除', 'red');
        setMsg(a, 'thw-m-ck-msg', 'リクエストとレスポンス', CK_MSG.code.out);
        a.send('thw-m-ck-sv', 'thw-m-ck-br', 'Max-Age=0', 'bad');
      }, wait: 3800 },
      { line: [16, 17], say: 'つまりログインは 3 つの部品です。サーバー上の<b>セッション</b>、Cookie に入ったランダムな <b>ID</b>、そしてそれを毎回送り返すブラウザです。', run: function (a) {
        ckBase(a, 'thw-m-ck-st thw-m-ck-jar thw-m-ck-moral', true, true, 'sakura-books.example');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Caching: Cache-Control & ETag ======================= */
  var HC_MAXAGE = 600, HC_SIZE_KB = 48, HC_SIZE = 49152, HC_T = [0, 120, 660], HC_SPAN = 900, HC_W = 720;
  var HC_YEAR = 365 * 24 * 3600;
  var hcX = function (t) { return Math.round(t * HC_W / HC_SPAN); };
  if (HC_SIZE !== HC_SIZE_KB * 1024 || HC_T[1] >= HC_MAXAGE || HC_T[2] <= HC_MAXAGE || HC_YEAR !== 31536000 ||
    hcX(HC_MAXAGE) !== 480 || hcX(HC_T[2]) !== 528) throw new Error('http-caching: data');
  var HC_MSG = { code: {
    first: ['> GET /app.css HTTP/1.1', '', '< HTTP/1.1 200 OK', '< Cache-Control: max-age=600', '< ETag: "v7"', '< Content-Length: 49152'],
    cond: ['> GET /app.css HTTP/1.1', '> If-None-Match: "v7"'],
    nm: ['> GET /app.css HTTP/1.1', '> If-None-Match: "v7"', '', '< HTTP/1.1 304 Not Modified', '< Cache-Control: max-age=600', '< ETag: "v7"'],
    changed: ['> GET /app.css HTTP/1.1', '> If-None-Match: "v7"', '', '< HTTP/1.1 200 OK', '< ETag: "v8"', '< Content-Length: 50176'],
    hashed: ['> GET /app.3f2a91.css HTTP/1.1', '', '< HTTP/1.1 200 OK', '< Cache-Control: max-age=31536000, immutable']
  } };
  var hcTick = function (t, lbl) { return '<span class="thw-m-tick" style="left:' + hcX(t) + 'px">' + lbl + '</span>'; };
  var HC_ALL = ['thw-m-hc-br', 'thw-m-hc-sv', 'thw-m-hc-msg', 'thw-m-hc-ca', 'thw-m-hc-tl', 'thw-m-hc-fr2', 'thw-m-hc-dir', 'thw-m-hc-hit', 'thw-m-hc-n', 'thw-m-hc-moral'];
  var hcP = painter(HC_ALL);
  var hcBase = function (a, shown, age, etag, state, stTone, now) {
    hcP(a, 'thw-m-hc-br thw-m-hc-sv ' + shown);
    a.text('thw-m-hc-age', age);
    a.text('thw-m-hc-etag', etag);
    a.text('thw-m-hc-state', state);
    tone(a, 'thw-m-hc-state thw-m-hc-ca', stTone);
    a.css('thw-m-hc-now', 'left', hcX(now) + 'px');
  };

  S.push({
    level: 'mid', id: 'http-caching', title: 'キャッシュ：Cache-Control と ETag', pillar: '速度', file: 'cache.sh', lang: 'shell',
    tag: '<b>Cache-Control</b> はコピーが新鮮でいられる時間を示します。<b>ETag</b> があれば、古くなったコピーが「まだ同じ？」と尋ね、ファイル全体の代わりに小さな <b>304</b> を受け取れます。',
    code: [
      '$ SITE=https://sakura-books.example',
      '# t = 0 · first visit, full download',
      '$ curl -i $SITE/app.css',
      '< HTTP/1.1 200 OK',
      '< Cache-Control: max-age=600',
      '< ETag: "v7"',
      '< Content-Length: 49152',
      '# t = 2 min · age 120 < 600: fresh,',
      '#   served from cache, no request',
      '# t = 11 min · age 660 > 600: stale',
      '$ curl -i $SITE/app.css \\',
      '    -H \'If-None-Match: "v7"\'',
      '< HTTP/1.1 304 Not Modified',
      '< ETag: "v7"',
      '# file changed? 200 + ETag: "v8"',
      '# Cache-Control directives:',
      '#   no-store  never keep a copy',
      '#   no-cache  keep, but ask every time',
      '#   private   browser only, not CDNs',
      '#   s-maxage  lifetime in shared caches',
      '# build step: content hash in the name',
      '$ curl -i $SITE/app.3f2a91.css',
      '< Cache-Control: max-age=31536000, immutable'
    ].join('\n'),
    html: arrows('thw-m-hc-', 185, 615) +
      node('thw-m-hc-br', 20, 20, 165, '◧', 'ブラウザー', 'sakura-books.example') +
      node('thw-m-hc-sv', 615, 20, 165, '▤', 'サーバー', 'オリジンサーバー') +
      I('thw-m-hc-ca', 20, 108, '<div class="hd">ブラウザのキャッシュ</div>' +
        '<div class="field"><i>app.css</i><b>48 KB</b></div>' +
        '<div class="field"><i>ETag</i><b id="thw-m-hc-etag">"v7"</b></div>' +
        '<div class="field"><i>age / max-age</i><b id="thw-m-hc-age">0 / 600 s</b></div>' +
        '<div class="thw-m-st"><b class="thw-m-badge green" id="thw-m-hc-state">新鮮</b></div>', { w: 250, cls: 'card green hidden' }) +
      msgBox('thw-m-hc-msg', 285, 104, 495) +
      I('thw-m-hc-hit', 370, 130, '<b>キャッシュから表示</b><span>リクエストなし · ダウンロード 0 バイト</span>', { w: 330, cls: 'thw-m-hit hidden' }) +
      I('thw-m-hc-dir', 290, 104,
        '<div class="thw-m-dr"><code>max-age=600</code><span>どのキャッシュでも 600 秒間新鮮</span></div>' +
        '<div class="thw-m-dr"><code>no-cache</code><span>保存してよいが、使う前に毎回サーバーに確認する</span></div>' +
        '<div class="thw-m-dr"><code>no-store</code><span>コピーを一切保存しない（銀行の明細など）</span></div>' +
        '<div class="thw-m-dr"><code>private</code><span>ブラウザだけが保存でき、共有の CDN は不可</span></div>' +
        '<div class="thw-m-dr"><code>s-maxage=60</code><span>CDN など共有キャッシュでの有効期間</span></div>',
        { w: 490, cls: 'thw-m-dir hidden' }) +
      I('thw-m-hc-tl', 40, 284,
        '<div class="thw-m-bar"><i class="thw-m-fr" style="left:0;width:' + hcX(HC_MAXAGE) + 'px">新鮮: 600 秒</i>' +
        '<i class="thw-m-fr" id="thw-m-hc-fr2" style="left:' + hcX(HC_T[2]) + 'px;width:' + (HC_W - hcX(HC_T[2])) + 'px">再び新鮮</i></div>' +
        '<b class="thw-m-now" id="thw-m-hc-now" style="left:0">現在</b>' +
        hcTick(0, '0') + hcTick(HC_T[1], '2 分') + hcTick(HC_MAXAGE, '10 分') + hcTick(HC_T[2], '11 分'),
        { w: HC_W, h: 46, cls: 'thw-m-tl hidden' }) +
      noteBox('thw-m-hc-n', 20, 344, 760) +
      moral('thw-m-hc-moral', '新鮮なコピーは通信を省き、古いコピーは ETag で尋ねて多くの場合 304 を受け取ります'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6], say: '初回訪問：ブラウザは <b>app.css</b>（48 KB）をダウンロードします。レスポンスには <b>Cache-Control: max-age=600</b> と、この内容そのもののバージョン名である <b>ETag</b> が付いています。', run: function (a) {
        hcBase(a, 'thw-m-hc-msg thw-m-hc-ca', '0 / 600 s', '"v7"', '新鮮', 'green', 0);
        setMsg(a, 'thw-m-hc-msg', 'リクエストとレスポンス', HC_MSG.code.first);
        a.send('thw-m-hc-br', 'thw-m-hc-sv', 'GET /app.css');
        a.later(700, function () { a.send('thw-m-hc-sv', 'thw-m-hc-br', '200 · 48 KB', 'ok'); });
      }, wait: 3800 },
      { line: [4], say: 'max-age=600 は、レスポンスから 600 秒間コピーが<b>新鮮</b>だという意味です。その間、ブラウザは誰にも聞かずに再利用できます。', run: function (a) {
        hcBase(a, 'thw-m-hc-msg thw-m-hc-ca thw-m-hc-tl', '0 / 600 s', '"v7"', '新鮮', 'green', 0);
        setMsg(a, 'thw-m-hc-msg', 'リクエストとレスポンス', HC_MSG.code.first);
      }, wait: 3200 },
      { line: [7, 8], say: '2 分後、Mika は別のページを開きます。コピーは 120 秒経過でまだ新鮮なので、CSS は<b>キャッシュから直接</b>使われます。リクエストは一切ありません。', run: function (a) {
        hcBase(a, 'thw-m-hc-ca thw-m-hc-tl thw-m-hc-hit', '120 / 600 s', '"v7"', '新鮮', 'green', HC_T[1]);
        a.flash('thw-m-hc-hit');
      }, wait: 3400 },
      { line: [9], say: '11 分の時点でコピーは 660 秒経過し、max-age を超えました。<b>古い（stale）</b>状態ですが、無駄ではありません。ブラウザにはまだバイトと ETag があります。', run: function (a) {
        hcBase(a, 'thw-m-hc-ca thw-m-hc-tl', '660 / 600 s', '"v7"', '古い', 'amber', HC_T[2]);
        a.flash('thw-m-hc-state');
      }, wait: 3200 },
      { line: [10, 11], say: 'そこで<b>条件付きリクエスト</b>を送ります。<code>If-None-Match: "v7"</code> は「そちらの版がもう v7 でない場合だけファイルを送って」という意味です。', run: function (a) {
        hcBase(a, 'thw-m-hc-msg thw-m-hc-ca thw-m-hc-tl', '660 / 600 s', '"v7"', '古い', 'amber', HC_T[2]);
        setMsg(a, 'thw-m-hc-msg', 'リクエスト', HC_MSG.code.cond);
        a.send('thw-m-hc-br', 'thw-m-hc-sv', 'If-None-Match: "v7"');
      }, wait: 3400 },
      { line: [12, 13], say: '何も変わっていないので、サーバーはボディなしの <b>304 Not Modified</b> を返します。キャッシュはコピーを使い続け、新たに 600 秒の期間が始まります。', run: function (a) {
        hcBase(a, 'thw-m-hc-msg thw-m-hc-ca thw-m-hc-tl thw-m-hc-fr2 thw-m-hc-n', '0 / 600 s', '"v7"', '新鮮', 'green', HC_T[2]);
        setMsg(a, 'thw-m-hc-msg', 'リクエストとレスポンス', HC_MSG.code.nm);
        note(a, 'thw-m-hc-n', 'green', '304 はヘッダーだけの数百バイトで、48 KB ではありません。遅いスマホ回線では、一瞬で表示されるか目に見えて待つかの差になります。');
        a.send('thw-m-hc-sv', 'thw-m-hc-br', '304 · ボディなし', 'ok');
      }, wait: 3800 },
      { line: [14], say: 'もしファイルが<b>変わっていたら</b>、ETag は一致しません。サーバーは新しいファイルと新しい ETag "v8" を付けて <b>200</b> を返し、キャッシュはコピーを置き換えます。', run: function (a) {
        hcBase(a, 'thw-m-hc-msg thw-m-hc-ca thw-m-hc-tl thw-m-hc-fr2', '0 / 600 s', '"v8"', '新鮮', 'green', HC_T[2]);
        setMsg(a, 'thw-m-hc-msg', 'リクエストとレスポンス', HC_MSG.code.changed);
        a.send('thw-m-hc-sv', 'thw-m-hc-br', '200 · ETag "v8"', 'ok');
      }, wait: 3600 },
      { line: [15, 16, 17, 18, 19], say: 'ほかの <b>Cache-Control</b> ディレクティブは、<b>誰が</b>コピーを保存してよいか、<b>いつ</b>確認し直すべきかを決めます。<b>no-cache</b> は「キャッシュしない」ではありません。それは <b>no-store</b> です。', run: function (a) {
        hcBase(a, 'thw-m-hc-ca thw-m-hc-dir thw-m-hc-n', '0 / 600 s', '"v8"', '新鮮', 'green', HC_T[2]);
        note(a, 'thw-m-hc-n', 'amber', '個人データを含むページには <b>private</b> か <b>no-store</b> を使い、共有キャッシュがあるユーザーのページを別のユーザーに渡さないようにします。');
      }, wait: 4400 },
      { line: [20, 21, 22], say: 'ビルドしたファイルは名前に<b>内容のハッシュ</b>を入れ、1 年間（31,536,000 秒）キャッシュします。デプロイのたびに名前が変わるので、古い CSS を受け取る人はいません。HTML 自体は no-cache のままにします。', run: function (a) {
        hcBase(a, 'thw-m-hc-msg thw-m-hc-ca', '0 / 600 s', '"v8"', '新鮮', 'green', HC_T[2]);
        setMsg(a, 'thw-m-hc-msg', 'リクエストとレスポンス', HC_MSG.code.hashed);
      }, wait: 4200 },
      { line: [4, 11, 12], say: 'レスポンスごとに 2 つの問い：コピーを確認なしで<b>どれだけの間</b>使えるか、古いコピーを<b>どうやって</b>安く確認するか。', run: function (a) {
        hcBase(a, 'thw-m-hc-ca thw-m-hc-tl thw-m-hc-fr2 thw-m-hc-moral', '0 / 600 s', '"v7"', '新鮮', 'green', HC_T[2]);
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Forms, JSON & redirects ======================= */
  var RF_URL = 'title=Kanji+Atlas&qty=2', RF_JSON = '{"title":"Kanji Atlas","qty":2}', RF_ORDER = 1042, RF_MAXREDIR = 20;
  if (RF_URL.length !== 23 || RF_JSON.length !== 31 || JSON.parse(RF_JSON).qty !== 2 ||
    decodeURIComponent(RF_URL.split('&')[0].split('=')[1].replace(/\+/g, ' ')) !== JSON.parse(RF_JSON).title) throw new Error('redirects-forms: data');
  var RF_CODES = [
    ['301', 'Moved Permanently', '恒久的', 'GET に変わることがある'],
    ['302', 'Found', '一時的', 'GET に変わることがある'],
    ['303', 'See Other', '一時的', '常に GET'],
    ['307', 'Temporary Redirect', '一時的', 'そのまま保持'],
    ['308', 'Permanent Redirect', '恒久的', 'そのまま保持']
  ];
  if (RF_CODES.length !== 5 || RF_CODES.filter(function (r) { return r[3] === RF_CODES[3][3]; }).length !== 2) throw new Error('redirects-forms: codes');
  var RF_MSG = { code: {
    dup: ['> POST /orders HTTP/1.1', '> title=Kanji+Atlas&qty=2', '', '< HTTP/1.1 200 OK', '< (thank-you page)', '# reload → POST again → order 1043!'],
    prg: ['> POST /orders HTTP/1.1', '< HTTP/1.1 303 See Other', '< Location: /orders/1042', '> GET /orders/1042 HTTP/1.1', '< HTTP/1.1 200 OK'],
    https: ['> GET / HTTP/1.1', '> Host: sakura-books.example', '', '< HTTP/1.1 301 Moved Permanently', '< Location: https://sakura-books.example/'],
    body1: ['title=Kanji+Atlas&qty=2'],
    body2: ['--XyZ42', 'name="cover"; filename="kanji.png"', '(PNG bytes …)', '--XyZ42--'],
    body3: ['{"title":"Kanji Atlas","qty":2}']
  } };
  var rfCard = function (id, x, title, ct, body, size) {
    return I(id, x, 108, '<div class="hd">' + title + '</div><div class="thw-m-ctl">Content-Type</div>' +
      '<code class="thw-m-ctv" id="' + id + 'c">' + ct + '</code><div class="thw-m-body">' + lines(body) + '</div>' +
      '<small class="thw-m-size">' + size + '</small>', { w: 246, cls: 'card blue thw-m-bc hidden' });
  };
  var RF_ALL = ['thw-m-rf-br', 'thw-m-rf-sv', 'thw-m-rf-b1', 'thw-m-rf-b2', 'thw-m-rf-b3', 'thw-m-rf-msg', 'thw-m-rf-dlg', 'thw-m-rf-tb', 'thw-m-rf-lp', 'thw-m-rf-n', 'thw-m-rf-moral'];
  var rfP = painter(RF_ALL);
  var rfBase = function (a, shown, sv, svTone) {
    rfP(a, 'thw-m-rf-br thw-m-rf-sv ' + shown);
    a.text('thw-m-rf-svs', sv);
    tone(a, 'thw-m-rf-sv', svTone || 'blue');
    a.rm('thw-m-rf-b1 thw-m-rf-b2 thw-m-rf-b3', 'glow');
    tone(a, 'thw-m-rf-b1 thw-m-rf-b2 thw-m-rf-b3', 'blue');
  };

  S.push({
    level: 'mid', id: 'redirects-forms', title: 'フォーム、JSON、リダイレクト', pillar: 'リクエスト', file: 'orders.sh', lang: 'shell',
    tag: 'リクエストのボディには、サーバーが読めるように <b>Content-Type</b> が必要です。フォームの POST の後は、GET のページへ <b>303 リダイレクト</b>すれば二重注文を防げます。',
    code: [
      '$ SITE=https://sakura-books.example',
      '# A · HTML form -> urlencoded body',
      '$ curl -i -d \'title=Kanji+Atlas&qty=2\' \\',
      '    $SITE/orders       # 23 bytes',
      '# B · file upload -> multipart',
      '$ curl -i -F \'cover=@kanji.png\' \\',
      '    $SITE/covers',
      '# C · JSON API body (31 bytes)',
      '$ curl -i $SITE/api/orders --json \\',
      '    \'{"title":"Kanji Atlas","qty":2}\'',
      '# --json sets Content-Type + Accept',
      '# Post/Redirect/Get after the form',
      '< HTTP/1.1 303 See Other',
      '< Location: /orders/1042',
      '> GET /orders/1042 HTTP/1.1',
      '< HTTP/1.1 200 OK',
      '# moved for good: http -> https',
      '$ curl -iL http://sakura-books.example/',
      '< HTTP/1.1 301 Moved Permanently',
      '< Location: https://sakura-books.example/',
      '# loop: /a -> /b -> /a -> ...',
      '$ curl -L --max-redirs 5 $SITE/a'
    ].join('\n'),
    html: arrows('thw-m-rf-', 195, 605) +
      node('thw-m-rf-br', 20, 20, 175, '◧', 'ブラウザー', '注文フォーム') +
      node('thw-m-rf-sv', 605, 20, 175, '▤', 'サーバー', 'sakura-books.example') +
      rfCard('thw-m-rf-b1', 20, 'HTML フォーム', 'application/x-www-form-urlencoded', RF_MSG.code.body1, '23 バイト') +
      rfCard('thw-m-rf-b2', 277, 'ファイルのアップロード', 'multipart/form-data; boundary=XyZ42', RF_MSG.code.body2, '簡略化') +
      rfCard('thw-m-rf-b3', 534, 'JSON API', 'application/json', RF_MSG.code.body3, '31 バイト') +
      msgBox('thw-m-rf-msg', 210, 104, 380) +
      I('thw-m-rf-dlg', 20, 120, '<div class="hd">フォームの再送信の確認</div><span>このページを再読み込みすると注文がもう一度送られます。</span>', { w: 175, cls: 'card red thw-m-dlg hidden' }) +
      I('thw-m-rf-tb', 20, 104, '<div class="thw-m-tr thw-m-th"><span>コード</span><span>名前</span><span>期間</span><span>メソッドとボディ</span></div>' +
        RF_CODES.map(function (r, i) {
          return '<div class="thw-m-tr' + (i === 2 ? ' thw-m-hi' : '') + '"><b>' + r[0] + '</b><span>' + r[1] + '</span><span>' + r[2] + '</span><span>' + r[3] + '</span></div>';
        }).join(''), { w: 760, cls: 'thw-m-tb hidden' }) +
      I('thw-m-rf-lp', 210, 104, '<div class="thw-m-lp"><b class="thw-m-badge amber">/a</b><span class="thw-m-lpa">⇄</span><b class="thw-m-badge amber">/b</b></div>' +
        '<div class="thw-m-lpc">リダイレクト 1, 2, 3 … 20 → <b>停止</b></div><code class="thw-m-err">ERR_TOO_MANY_REDIRECTS</code>', { w: 380, cls: 'card amber thw-m-lpbox hidden' }) +
      noteBox('thw-m-rf-n', 20, 326, 760) +
      moral('thw-m-rf-moral', 'ボディには必ず Content-Type を付け、POST の後は 303 で GET へリダイレクトします'),
    steps: [
      { line: [0, 1, 2, 3], say: '普通の HTML フォームは <b>application/x-www-form-urlencoded</b> を送ります。name=value の組を &amp; でつなぎ、スペースは + で表します。このボディは 23 バイトです。', run: function (a) {
        rfBase(a, 'thw-m-rf-b1', 'sakura-books.example');
        a.send('thw-m-rf-br', 'thw-m-rf-sv', 'POST /orders');
      }, wait: 3400 },
      { line: [4, 5, 6], say: 'ファイルをアップロードするフォームは <b>multipart/form-data</b> を使います。各フィールドが独立したパートになり、ランダムな<b>境界（boundary）</b>行で区切られるので、バイナリファイルも入ります。', run: function (a) {
        rfBase(a, 'thw-m-rf-b1 thw-m-rf-b2', 'sakura-books.example');
      }, wait: 3400 },
      { line: [7, 8, 9, 10], say: 'API は通常、Content-Type: application/json の <b>JSON</b> を受け取ります。同じ注文は 31 バイトで、数量は文字ではなく数値のままです。', run: function (a) {
        rfBase(a, 'thw-m-rf-b1 thw-m-rf-b2 thw-m-rf-b3', 'sakura-books.example');
      }, wait: 3400 },
      { line: [2, 8], say: 'サーバーは <b>Content-Type</b> を見てパーサーを選びます。JSON を別の種類として送るとサーバーは読めず、多くの API は <b>415 Unsupported Media Type</b> か 400 を返します。', run: function (a) {
        rfBase(a, 'thw-m-rf-b1 thw-m-rf-b2 thw-m-rf-b3 thw-m-rf-n', '種類違いで 415', 'amber');
        a.add('thw-m-rf-b1 thw-m-rf-b2 thw-m-rf-b3', 'glow');
        note(a, 'thw-m-rf-n', 'amber', 'Content-Type は送るボディの説明です。<b>Accept</b> は返してほしい形式を伝えます。別々のヘッダーです。');
      }, wait: 3800 },
      { line: [11], say: '落とし穴：注文の POST がお礼ページ付きの <b>200</b> を返すとします。Mika が再読み込みすると、ブラウザは POST の再送を提案し、店には 2 件目の注文が入ります。', run: function (a) {
        rfBase(a, 'thw-m-rf-msg thw-m-rf-dlg', '注文 1042 + 1043！', 'red');
        setMsg(a, 'thw-m-rf-msg', 'リダイレクトなし', RF_MSG.code.dup);
        a.flash('thw-m-rf-dlg', 'shake');
      }, wait: 3800 },
      { line: [11, 12, 13, 14, 15], say: '<b>Post/Redirect/Get</b>：注文を保存したら、Location 付きの <b>303 See Other</b> を返します。ブラウザはそれに従い、注文ページを普通の GET で取得します。', run: function (a) {
        rfBase(a, 'thw-m-rf-msg thw-m-rf-n', '注文 1042 は 1 回だけ保存', 'green');
        setMsg(a, 'thw-m-rf-msg', 'Post/Redirect/Get', RF_MSG.code.prg);
        note(a, 'thw-m-rf-n', 'green', '再読み込みしても繰り返されるのは /orders/1042 の GET だけなので安全です。アドレスバーには注文ページが表示され、ブックマークや共有もできます。');
        a.send('thw-m-rf-br', 'thw-m-rf-sv', 'POST /orders');
        a.later(800, function () { a.send('thw-m-rf-sv', 'thw-m-rf-br', '303 → /orders/1042', 'ok'); });
        a.later(1600, function () { a.send('thw-m-rf-br', 'thw-m-rf-sv', 'GET /orders/1042'); });
        a.later(2400, function () { a.send('thw-m-rf-sv', 'thw-m-rf-br', '200 OK', 'ok'); });
      }, wait: 4400 },
      { line: [12, 18], say: 'リダイレクトのコードは 5 つ。2 つの問いで選びます：移動は<b>恒久的</b>か、<b>メソッドとボディ</b>を保つ必要があるか。303 は常に GET に切り替わり、307 と 308 は POST を POST のまま保ちます。', run: function (a) {
        rfBase(a, 'thw-m-rf-tb', 'sakura-books.example');
      }, wait: 4400 },
      { line: [16, 17, 18, 19], say: 'サイト全体を HTTPS に移したら、平文 HTTP のリクエストには <b>301</b>（または 308）と https の Location を返します。ブラウザと検索エンジンは恒久的な移動を覚えます。', run: function (a) {
        rfBase(a, 'thw-m-rf-msg thw-m-rf-n', 'https へリダイレクト', 'green');
        setMsg(a, 'thw-m-rf-msg', 'リクエストとレスポンス', RF_MSG.code.https);
        note(a, 'thw-m-rf-n', 'blue', 'https のサイトに <b>Strict-Transport-Security</b>（HSTS）を付ければ、次回からブラウザは最初から https に行き、安全でない最初の 1 回を省けます。');
        a.send('thw-m-rf-sv', 'thw-m-rf-br', '301 → https', 'ok');
      }, wait: 4000 },
      { line: [20, 21], say: '設定ミスで /a を /b へ、/b を /a へ送ることがあります。ブラウザは <b>20 回のリダイレクト</b>で諦めて ERR_TOO_MANY_REDIRECTS を出し、curl は --max-redirs の上限で止まります。', run: function (a) {
        rfBase(a, 'thw-m-rf-lp thw-m-rf-n', 'ループ！', 'red');
        note(a, 'thw-m-rf-n', 'red', 'よくある原因：アプリは https へリダイレクトするのに、前段のプロキシがアプリと平文 HTTP で話すため、どのリクエストも再び http に見えてしまう。');
        a.flash('thw-m-rf-lp', 'shake');
      }, wait: 4000 },
      { line: [8, 12], say: '<b>Content-Type</b> でボディの種類を伝え、データを変える POST の後は <b>303</b> で GET のページへブラウザを送りましょう。', run: function (a) {
        rfBase(a, 'thw-m-rf-b1 thw-m-rf-b2 thw-m-rf-b3 thw-m-rf-moral', 'sakura-books.example');
      }, wait: 3400 }
    ]
  });
  if (RF_MAXREDIR !== 20) throw new Error('redirects-forms: max');

  /* ======================= 4. CORS ======================= */
  var CO_BASE = 'https://app.kumo.example';
  var CO_ROWS = [
    ['https://app.kumo.example/cart', true, 'パスが違うだけ'],
    ['https://api.kumo.example/books', false, 'ホストが違う'],
    ['http://app.kumo.example/', false, 'スキームが違う'],
    ['https://app.kumo.example:8443/', false, 'ポートが違う']
  ];
  CO_ROWS.forEach(function (r) {
    if ((new URL(r[0]).origin === new URL(CO_BASE).origin) !== r[1]) throw new Error('cors: origin data');
  });
  var CO_MAXAGE = 600, CO_BOOKS = 12;
  if (CO_MAXAGE / 60 !== 10 || CO_BOOKS !== 12) throw new Error('cors: data');
  var CO_MSG = { code: {
    get: ['> GET /books HTTP/1.1', '> Host: api.kumo.example', '> Origin: https://app.kumo.example'],
    ok: ['> GET /books HTTP/1.1', '> Origin: https://app.kumo.example', '', '< HTTP/1.1 200 OK', '< Access-Control-Allow-Origin: https://app.kumo.example'],
    no: ['> GET /books HTTP/1.1', '> Origin: https://app.kumo.example', '', '< HTTP/1.1 200 OK', '< Content-Type: application/json', '# no Access-Control-Allow-Origin'],
    pre: ['> OPTIONS /books/7 HTTP/1.1', '> Origin: https://app.kumo.example', '> Access-Control-Request-Method: PUT', '> Access-Control-Request-Headers: content-type'],
    preok: ['< HTTP/1.1 204 No Content', '< Access-Control-Allow-Origin: https://app.kumo.example', '< Access-Control-Allow-Methods: GET, PUT',
      '< Access-Control-Allow-Headers: Content-Type', '< Access-Control-Max-Age: 600'],
    put: ['> PUT /books/7 HTTP/1.1', '> Origin: https://app.kumo.example', '> Content-Type: application/json', '',
      '< HTTP/1.1 200 OK', '< Access-Control-Allow-Origin: https://app.kumo.example'],
    cred: ['< Access-Control-Allow-Origin: https://app.kumo.example', '< Access-Control-Allow-Credentials: true', '< Vary: Origin']
  } };
  var CO_ALL = ['thw-m-co-bx', 'thw-m-co-pg', 'thw-m-co-gt', 'thw-m-co-api', 'thw-m-co-ot', 'thw-m-co-msg', 'thw-m-co-js', 'thw-m-co-star', 'thw-m-co-n', 'thw-m-co-moral'];
  var coP = painter(CO_ALL);
  var coBase = function (a, shown, gate, gTone, js, jsTone) {
    coP(a, 'thw-m-co-bx thw-m-co-pg thw-m-co-gt thw-m-co-api ' + shown);
    a.text('thw-m-co-gts', gate);
    tone(a, 'thw-m-co-gt', gTone);
    a.text('thw-m-co-jsb', js);
    tone(a, 'thw-m-co-js', jsTone);
  };
  var CO_JS_WAIT = '<code>fetch(api + "/books")</code><span>応答を待っています…</span>';
  var CO_JS_OK = '<code>fetch(api + "/books")</code><span>✓ 本 12 冊がページに届く</span>';
  var CO_JS_BAD = '<code>TypeError: Failed to fetch</code><span>コンソールに CORS エラーが出て、スクリプトはデータを受け取れません。</span>';
  var CO_JS_PUT = '<code>fetch(api + "/books/7", { method: "PUT" })</code><span>JSON ボディ付きの PUT</span>';
  var CO_JS_PUTOK = '<code>fetch(api + "/books/7", { method: "PUT" })</code><span>✓ 本 7 を更新、スクリプトが応答を読める</span>';

  S.push({
    level: 'mid', id: 'cors', title: 'CORS：誰がレスポンスを読めるか', pillar: 'セキュリティ', file: 'cors.sh', lang: 'shell',
    tag: 'ページが読めるのは自分の<b>オリジン</b>からのレスポンスだけです。相手のサーバーの <b>CORS</b> ヘッダーが、ほかのどのオリジンなら読めるかを示します。<b>プリフライト</b>が先に来ることもあります。',
    code: [
      '# page  https://app.kumo.example',
      '# API   https://api.kumo.example',
      '# origin = scheme + host + port',
      '$ API=https://api.kumo.example',
      '> GET /books HTTP/1.1',
      '> Origin: https://app.kumo.example',
      '< HTTP/1.1 200 OK',
      '< Access-Control-Allow-Origin: https://app.kumo.example',
      '# no ACAO header? the page cannot read it',
      '# PUT + JSON is not "simple": preflight',
      '> OPTIONS /books/7 HTTP/1.1',
      '> Origin: https://app.kumo.example',
      '> Access-Control-Request-Method: PUT',
      '> Access-Control-Request-Headers: content-type',
      '< HTTP/1.1 204 No Content',
      '< Access-Control-Allow-Origin: https://app.kumo.example',
      '< Access-Control-Allow-Methods: GET, PUT',
      '< Access-Control-Allow-Headers: Content-Type',
      '< Access-Control-Max-Age: 600',
      '# with cookies: exact origin, never *',
      '< Access-Control-Allow-Credentials: true',
      '# curl ignores CORS: it is a browser rule',
      '$ curl -X PUT $API/books/7 --json \'{}\''
    ].join('\n'),
    html: svg(wire('thw-m-co-w1', 'M 375 44 L 605 44', { cls: 'drawn thw-m-wq' }) + wire('thw-m-co-w2', 'M 605 82 L 375 82', { cls: 'drawn thw-m-wr' })) +
      I('thw-m-co-bx', 8, 4, '<span class="region-l">ブラウザ</span>', { w: 364, h: 108, cls: 'region hidden' }) +
      node('thw-m-co-pg', 20, 26, 180, '◧', 'ページのスクリプト', 'app.kumo.example') +
      node('thw-m-co-gt', 212, 26, 150, '⛨', 'CORS チェック', '待ち', 'gray') +
      node('thw-m-co-api', 605, 20, 175, '▤', 'API サーバー', 'api.kumo.example') +
      I('thw-m-co-ot', 20, 124, '<div class="thw-m-or thw-m-orh"><span>https://app.kumo.example との比較</span></div>' +
        CO_ROWS.map(function (r) {
          return '<div class="thw-m-or"><code>' + r[0] + '</code><b class="thw-m-badge ' + (r[1] ? 'green' : 'red') + '">' +
            (r[1] ? '同一オリジン' : 'クロスオリジン') + '</b><span>' + r[2] + '</span></div>';
        }).join(''), { w: 760, cls: 'thw-m-ot hidden' }) +
      msgBox('thw-m-co-msg', 360, 124, 420) +
      I('thw-m-co-js', 20, 124, '<div class="hd">ページ内</div><div class="thw-m-js" id="thw-m-co-jsb"></div>', { w: 320, cls: 'card gray hidden' }) +
      I('thw-m-co-star', 20, 124, '<div class="hd">資格情報あり</div><div class="thw-m-xl"><code>Allow-Origin: *</code><b class="thw-m-badge red">拒否</b></div>' +
        '<div class="thw-m-xl"><span>正確なオリジン + Allow-Credentials</span><b class="thw-m-badge green">OK</b></div>', { w: 320, cls: 'card amber hidden' }) +
      noteBox('thw-m-co-n', 20, 300, 760) +
      moral('thw-m-co-moral', 'CORS はページが何を読めるかを決めるもので、ほかのクライアントから API を守るものではありません'),
    steps: [
      { line: [0, 1, 2], say: '<b>オリジン</b>はスキーム + ホスト + ポートです。ショップのページと API は別のホストにあるので、ブラウザにとっては<b>別のオリジン</b>です。パスは関係ありません。', run: function (a) {
        coBase(a, 'thw-m-co-ot', '待ち', 'gray', CO_JS_WAIT, 'gray');
      }, wait: 4000 },
      { line: [3, 4, 5], say: 'ページのスクリプトが API を呼びます。ブラウザはリクエストを送り、スクリプトがどのサイトから来たかを示す <b>Origin</b> ヘッダーを自動で付けます。', run: function (a) {
        coBase(a, 'thw-m-co-msg thw-m-co-js', '確認中…', 'amber', CO_JS_WAIT, 'gray');
        setMsg(a, 'thw-m-co-msg', 'リクエスト', CO_MSG.code.get);
        a.send('thw-m-co-gt', 'thw-m-co-api', 'GET /books');
      }, wait: 3400 },
      { line: [6, 7], say: 'API は、ページのオリジンを指定した <b>Access-Control-Allow-Origin</b> を付けて応答します。ブラウザのチェックは通り、データがスクリプトに渡されます。', run: function (a) {
        coBase(a, 'thw-m-co-msg thw-m-co-js', '許可 ✓', 'green', CO_JS_OK, 'green');
        setMsg(a, 'thw-m-co-msg', 'リクエストとレスポンス', CO_MSG.code.ok);
        a.send('thw-m-co-api', 'thw-m-co-gt', '200 + ACAO', 'ok');
      }, wait: 3600 },
      { line: [8], say: 'このヘッダーがなくても、サーバーは<b>リクエストを実行して</b> 200 OK を返しています。ブラウザがスクリプトに応答を読ませないだけです。', run: function (a) {
        coBase(a, 'thw-m-co-msg thw-m-co-js thw-m-co-n', 'ブロック ✗', 'red', CO_JS_BAD, 'red');
        setMsg(a, 'thw-m-co-msg', 'リクエストとレスポンス', CO_MSG.code.no);
        note(a, 'thw-m-co-n', 'red', 'CORS が止めるのは<b>読むこと</b>で、<b>送ること</b>ではありません。他サイトからの普通のフォーム POST はサーバーに届くので、CSRF 対策は別の仕事です。');
        a.send('thw-m-co-api', 'thw-m-co-gt', '200、ACAO なし', 'bad');
      }, wait: 4200 },
      { line: [9], say: '中には、応答を読む前に害を及ぼしうるリクエストがあります。<b>JSON</b> ボディ付きの <b>PUT</b> などです。これらは「シンプル」ではないので、ブラウザはまず<b>プリフライト</b>で確認します。', run: function (a) {
        coBase(a, 'thw-m-co-js thw-m-co-n', 'まずプリフライト', 'amber', CO_JS_PUT, 'gray');
        note(a, 'thw-m-co-n', 'amber', 'シンプルとは、GET、HEAD、POST で、基本的なヘッダーだけを持ち、フォームのような Content-Type（urlencoded、multipart、text/plain）のものです。それ以外はプリフライトされます。');
      }, wait: 4200 },
      { line: [10, 11, 12, 13], say: 'プリフライトはボディのない <b>OPTIONS</b> リクエストです：「app.kumo.example のページが content-type ヘッダー付きで PUT を送ってもよいですか？」', run: function (a) {
        coBase(a, 'thw-m-co-msg thw-m-co-js', '問い合わせ中…', 'amber', CO_JS_PUT, 'gray');
        setMsg(a, 'thw-m-co-msg', 'プリフライトのリクエスト', CO_MSG.code.pre);
        a.send('thw-m-co-gt', 'thw-m-co-api', 'OPTIONS');
      }, wait: 3600 },
      { line: [14, 15, 16, 17, 18], say: 'API の答えは「はい」：このオリジン、これらのメソッド、このヘッダーなら OK です。<b>Max-Age: 600</b> により、ブラウザは毎回聞かずに 10 分間この答えを再利用できます。', run: function (a) {
        coBase(a, 'thw-m-co-msg thw-m-co-js', '許可 ✓', 'green', CO_JS_PUT, 'gray');
        setMsg(a, 'thw-m-co-msg', 'プリフライトのレスポンス', CO_MSG.code.preok);
        a.send('thw-m-co-api', 'thw-m-co-gt', '204 + 許可', 'ok');
      }, wait: 4000 },
      { line: [4, 7], say: 'ここで初めて本物の PUT が送られます。そのレスポンスに<b>も</b> Access-Control-Allow-Origin が必要で、なければスクリプトはやはり読めません。', run: function (a) {
        coBase(a, 'thw-m-co-msg thw-m-co-js', '許可 ✓', 'green', CO_JS_PUTOK, 'green');
        setMsg(a, 'thw-m-co-msg', 'リクエストとレスポンス', CO_MSG.code.put);
        a.send('thw-m-co-gt', 'thw-m-co-api', 'PUT /books/7');
        a.later(800, function () { a.send('thw-m-co-api', 'thw-m-co-gt', '200 + ACAO', 'ok'); });
      }, wait: 3800 },
      { line: [19, 20], say: 'クロスオリジンで <b>Cookie</b> を送るには、API が正確なオリジンを指定し、<b>Allow-Credentials: true</b> を付ける必要があります。資格情報が絡むとワイルドカード * は拒否されます。', run: function (a) {
        coBase(a, 'thw-m-co-msg thw-m-co-star thw-m-co-n', '許可 ✓', 'green', CO_JS_OK, 'green');
        setMsg(a, 'thw-m-co-msg', 'レスポンス', CO_MSG.code.cred);
        note(a, 'thw-m-co-n', 'blue', 'サーバーが許可リストからオリジンをそのまま返すときは <b>Vary: Origin</b> を付け、あるオリジン向けの応答をキャッシュが別のオリジンに渡さないようにします。');
      }, wait: 4200 },
      { line: [21, 22], say: 'curl、スクリプト、サーバーは CORS をまったく気にしません。CORS が守るのは<b>ユーザーのブラウザ</b>なので、API には本物の認証が必要です。', run: function (a) {
        coBase(a, 'thw-m-co-msg thw-m-co-js thw-m-co-moral', '許可 ✓', 'green', CO_JS_PUTOK, 'green');
        setMsg(a, 'thw-m-co-msg', 'リクエストとレスポンス', CO_MSG.code.put);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cookies-sessions': {
      facts: [
        ['Set-Cookie', '1 つの Cookie を保存させるレスポンスヘッダー。Cookie 1 つにつきヘッダー 1 つ'],
        ['Cookie', '一致するすべての Cookie を name=value の組で運ぶリクエストヘッダー'],
        ['セッション ID', 'サーバー上のデータを指す長いランダムな鍵（128 ビット以上）'],
        ['HttpOnly / Secure', 'ページのスクリプトから読めない / HTTPS のときだけ送られる'],
        ['SameSite', 'Strict、Lax、None（None には Secure が必須）。指定がなければ Chrome は Lax を使う'],
        ['Max-Age / Expires', '秒数での寿命 / 終了日時。どちらもなければセッション Cookie']
      ],
      pitfalls: [
        'ユーザーデータ（ロール、価格、ユーザー ID）を署名なしで Cookie に入れ、サーバーがそれを信じてしまう。',
        'ログイン後に新しいセッション ID を作らず、セッション固定攻撃を許してしまう。',
        'ブラウザの Cookie だけを消してログアウトし、サーバーのセッションは有効なまま残す。',
        'Domain= を必要以上に広く設定し、すべてのサブドメインにセッション Cookie が届いてしまう。'
      ],
      uses: [
        'サーバー側で描画するサイトのログインやショッピングカート。',
        '言語や同意の選択を訪問間で覚えておく。',
        'ユーザーを同じサーバーに振り分ける、ロードバランサーの「スティッキーセッション」。'
      ],
      interview: [
        { q: 'HTTP がステートレスと呼ばれるのはなぜですか。サイトはどうやってログイン中のユーザーを覚えていますか？', a: '各リクエストは独立しており、サーバーは以前のリクエストを覚えていません。サイトはサーバーにセッションを保存し、ランダムな ID を Cookie でブラウザに渡します。ブラウザはそれを毎回のリクエストで送り返します。' },
        { q: 'HttpOnly、Secure、SameSite はそれぞれ何から守りますか？', a: 'HttpOnly はスクリプト（と XSS）が Cookie を読むのを防ぎ、Secure は平文 HTTP で送られるのを防ぎ、SameSite はクロスサイトのリクエストでの送信を制限して CSRF を減らします。' }
      ]
    },
    'http-caching': {
      facts: [
        ['max-age=N', 'レスポンスが N 秒間新鮮でいられる'],
        ['ETag', 'この内容そのものを表す、中身の見えないバージョン名'],
        ['If-None-Match', '「ETag が変わったときだけ送って」と頼むリクエストヘッダー'],
        ['304 Not Modified', 'ボディなしの応答：手元のコピーを使い続けてよい'],
        ['Last-Modified / If-Modified-Since', 'ETag の代わりに日時を使う同じ仕組み'],
        ['immutable', '再読み込みのときでも再確認しないようブラウザに伝える']
      ],
      pitfalls: [
        'no-cache を「キャッシュしない」と読み違える。そのためのディレクティブは no-store。',
        '名前が変わらないファイルに長い max-age を付け、デプロイ後もユーザーが古い CSS や JS を使い続ける。',
        'Cache-Control: private がないため、個人のページが共有の CDN にキャッシュされる。',
        'ロードバランサーの後ろのサーバーごとに、同じファイルから違う ETag が作られる。'
      ],
      uses: [
        'ハッシュ付きの JS/CSS バンドルは 1 年キャッシュし、HTML ページは no-cache にする。',
        'ETag を返す API なら、モバイルアプリは 304 で安くポーリングできる。',
        'CDN は s-maxage で短時間コピーを持ち、ブラウザは別の max-age を使う。'
      ],
      interview: [
        { q: 'no-cache と no-store の違いは何ですか？', a: 'no-cache はコピーの保存を許しますが、使うたびにサーバーへの再確認が必要です。no-store はコピーの保存そのものを禁じます。' },
        { q: '304 はどうやって帯域を節約しますか？', a: 'クライアントが ETag を If-None-Match で送り、内容が変わっていなければサーバーはヘッダーだけの 304 を返します。クライアントは手元のボディを再利用します。' }
      ]
    },
    'redirects-forms': {
      facts: [
        ['application/x-www-form-urlencoded', 'HTML フォームの標準ボディ：a=1&b=2、スペースは +'],
        ['multipart/form-data', '境界で区切られたパートからなるフォームのボディ。ファイルのアップロードに必要'],
        ['application/json', 'API でよく使うボディの種類'],
        ['Location', 'リダイレクト先を入れるヘッダー'],
        ['303 See Other', 'この別の URL を GET してください。POST の後の定番の応答'],
        ['307 / 308', 'メソッドとボディを保つ一時的 / 恒久的なリダイレクト']
      ],
      pitfalls: [
        'フォームの POST にページ付きの 200 を返し、再読み込みで注文が繰り返される。',
        'API の POST を 301 や 302 で転送し、クライアントが GET に切り替えてボディを落とす。',
        'Content-Type: application/json なしで JSON を送り、サーバーが何も解析できない。',
        '誤って 301 を出すと、ブラウザがそれをキャッシュし、サーバーを直した後もリダイレクトし続ける。'
      ],
      uses: [
        'Post/Redirect/Get を使う購入手続きや登録のフォーム。',
        'HTTPS や新しいドメインへの移行で 301/308 を使い、検索順位を保つ。',
        'multipart ボディを使うアップロードフォーム、JSON を POST するモバイルアプリ。'
      ],
      interview: [
        { q: 'Post/Redirect/Get とは何で、なぜ使うのですか？', a: 'データを変える POST の後、サーバーは Location 付きの 303 を返し、ブラウザはそのページを GET します。再読み込みで繰り返されるのは無害な GET だけで、POST ではありません。' },
        { q: '301 ではなく 308 を選ぶのはどんなときですか？', a: '移動が恒久的で、クライアントがメソッドとボディを保つ必要があるときです。たとえば POST を受ける API エンドポイントなどです。' }
      ]
    },
    'cors': {
      facts: [
        ['オリジン', 'リクエストを出したページのスキーム + ホスト + ポート'],
        ['同一オリジンポリシー', 'ページは標準では自分のオリジンからのレスポンスしか読めない'],
        ['Access-Control-Allow-Origin', 'レスポンスを読んでよいオリジン、または *'],
        ['プリフライト', 'シンプルでないリクエストの前にブラウザが送る OPTIONS リクエスト'],
        ['Access-Control-Max-Age', 'ブラウザーがプリフライトの応答を再利用できる時間'],
        ['Allow-Credentials', 'Cookie に必要。このとき Allow-Origin は正確なオリジンでなければならない']
      ],
      pitfalls: [
        'CORS が API を守ると考える。curl、サーバー、攻撃者のスクリプトはブラウザではない。',
        'どんな Origin ヘッダーでもそのまま返し、Allow-Credentials: true も付けて、あらゆるサイトがユーザーのデータを読めるようにしてしまう。',
        'プリフライト（OPTIONS）にもルートが必要で、ログインを要求してはいけないことを忘れる。',
        'CORS エラーをサーバーではなく、ブラウザの拡張機能で「直す」。'
      ],
      uses: [
        'app.example のシングルページアプリが api.example の API を呼ぶ。',
        'Access-Control-Allow-Origin: * で配信する公開 API やフォント。',
        'API ゲートウェイのオリジン許可リストで認めたパートナーサイト。'
      ],
      interview: [
        { q: 'サーバーのログでは 200 なのに、ブラウザは CORS エラーを出します。なぜですか？', a: 'CORS はブラウザがレスポンスに対して適用します。サーバーはリクエストを処理しましたが、レスポンスに一致する Access-Control-Allow-Origin がなかったため、ブラウザがスクリプトから隠しました。' },
        { q: 'ブラウザがプリフライトを送るのはどんなときですか？', a: 'シンプルでないリクエストのときです。GET/HEAD/POST 以外のメソッド、Authorization などのカスタムヘッダー、urlencoded・multipart・text/plain 以外の Content-Type（たとえば JSON）です。' }
      ]
    }
  });
})();
