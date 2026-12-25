/* API Design track: Foundations lessons (level 'core') + the shared lesson builder TAPI used by all four level files.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Lessons are written declaratively: every step lists what changes (show / hide / tone / text / css / at / wires),
 * and TAPI turns the running total into a run() that paints the FULL end state of that step, so a jump lands
 * on the same picture as playback. Every class and id starts with tapidesign- (CSS: core.css).
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple glow dim strike off hl bad';
  var words = function (s) { return s ? String(s).split(/\s+/).filter(Boolean) : []; };

  /* ---------- the builder (shared with intermediate.js, advanced.js, realworld.js) ----------
   * var B = TAPI.lesson('tapidesign-xx-');
   * B.it(name, x, y, html, { w, h, cls, tone, style })  item, starts hidden; html may use id="@name" for inner ids
   * B.sp(name, html, cls)                                 inner span with a default text (target of text:)
   * B.wire(name, 'M x y L x y', { cls, marker })          svg wire (put the result inside LL.svg(...))
   * B.scene({ level, id, title, pillar, file, lang, tag, code: [...], html, steps: [...] })
   * step: { line, say, wait,
   *   only: 'a b' (reset shown set) | show: 'a b' | hide: 'a b'          cumulative
   *   tone: { a: 'green glow' }   text: { a: 'html' }   css: { a: { width: '40%' } }   at: { a: [x, y] }
   *   wires: 'w1 w2'  unwire: 'w1'                                       cumulative
   *   late: ms     paint the previous state first, then this one after ms (e.g. when a packet lands)
   *   send: [[from, to, 'label', 'ok|bad', delayMs]]   flash: 'a b'      one-off decoration }            */
  var lesson = function (px) {
    var items = [], wires = [], defaults = {}, toned = {}, pos = {}, B = {};
    var P = function (s) { return words(s).map(function (x) { return px + x; }).join(' '); };
    var fix = function (h) { return String(h).replace(/id="@/g, 'id="' + px); };
    B.P = P;
    B.sp = function (name, html, cls) {
      defaults[name] = html;
      if (cls) toned[name] = cls;
      return '<span id="' + px + name + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + html + '</span>';
    };
    B.it = function (name, x, y, html, o) {
      o = o || {};
      items.push(name);
      pos[name] = [x, y];
      if (o.tone) toned[name] = o.tone;
      if (!(name in defaults)) defaults[name] = fix(html);
      return I(px + name, x, y, fix(html), { w: o.w, h: o.h, style: o.style, cls: [o.cls, o.tone, 'hidden'].filter(Boolean).join(' ') });
    };
    B.wire = function (name, d, o) { wires.push(name); return LL.wire(px + name, d, o); };
    B.moral = function (name, y, text) { return B.it(name, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); };
    B.scene = function (spec) {
      var toneKeys = Object.assign({}, toned), textKeys = {}, cssKeys = {}, atKeys = {};
      spec.steps.forEach(function (st) {
        Object.keys(st.tone || {}).forEach(function (k) { if (!(k in toneKeys)) toneKeys[k] = ''; });
        Object.keys(st.text || {}).forEach(function (k) { textKeys[k] = 1; });
        Object.keys(st.css || {}).forEach(function (k) { Object.keys(st.css[k]).forEach(function (p) { cssKeys[k + '|' + p] = [k, p]; }); });
        Object.keys(st.at || {}).forEach(function (k) { atKeys[k] = 1; });
      });
      var shown = {}, tone = {}, text = {}, css = {}, at = {}, won = {};
      var states = spec.steps.map(function (st) {
        if (st.only !== undefined) { shown = {}; }
        words(st.only).concat(words(st.show)).forEach(function (k) { shown[k] = 1; });
        words(st.hide).forEach(function (k) { delete shown[k]; });
        Object.assign(tone, st.tone || {});
        Object.assign(text, st.text || {});
        Object.keys(st.css || {}).forEach(function (k) { Object.keys(st.css[k]).forEach(function (p) { css[k + '|' + p] = st.css[k][p]; }); });
        Object.assign(at, st.at || {});
        words(st.wires).forEach(function (k) { won[k] = 1; });
        words(st.unwire).forEach(function (k) { delete won[k]; });
        return { shown: Object.assign({}, shown), tone: Object.assign({}, tone), text: Object.assign({}, text),
          css: Object.assign({}, css), at: Object.assign({}, at), won: Object.assign({}, won) };
      });
      states.forEach(function (s) {
        Object.keys(s.shown).forEach(function (k) { if (items.indexOf(k) < 0) throw new Error(spec.id + ': unknown item ' + k); });
      });
      var paint = function (a, s) {
        items.forEach(function (n) { if (s.shown[n]) a.show(px + n); else a.hide(px + n); });
        wires.forEach(function (n) { if (s.won[n]) a.add(px + n, 'drawn'); else a.rm(px + n, 'drawn'); });
        Object.keys(textKeys).forEach(function (n) {
          var v = n in s.text ? s.text[n] : defaults[n];
          if (v === undefined) return;
          v = fix(v);
          var e = a.el(px + n);
          if (e && e.innerHTML !== v) a.text(px + n, v);
        });
        Object.keys(toneKeys).forEach(function (n) {
          var t = n in s.tone ? s.tone[n] : toneKeys[n];
          a.rm(px + n, TONES);
          if (t) a.add(px + n, t);
        });
        Object.keys(cssKeys).forEach(function (k) { a.css(px + cssKeys[k][0], cssKeys[k][1], k in s.css ? s.css[k] : ''); });
        Object.keys(atKeys).forEach(function (n) { var p = s.at[n] || pos[n]; a.move(px + n, p[0], p[1]); });
      };
      var steps = spec.steps.map(function (st, k) {
        var s = states[k], prev = k ? states[k - 1] : null;
        return {
          line: st.line, say: st.say, wait: st.wait || 3200,
          run: function (a) {
            if (st.late && prev && !a.instant) {
              paint(a, prev);
              a.later(st.late, function () { paint(a, s); if (st.flash) a.flash(P(st.flash)); });
            } else {
              paint(a, s);
              if (st.flash) a.later(st.late || 0, function () { a.flash(P(st.flash)); });
            }
            (st.send || []).forEach(function (m) {
              var go = function () { a.send(px + m[0], px + m[1], m[2], m[3]); };
              if (m[4]) a.later(m[4], go); else go();
            });
          }
        };
      });
      var sc = { level: spec.level, id: spec.id, title: spec.title, pillar: spec.pillar, file: spec.file, tag: spec.tag,
        code: spec.code.join('\n'), html: spec.html, steps: steps };
      if (spec.lang) sc.lang = spec.lang;
      var n = sc.code.split('\n').length;
      spec.steps.forEach(function (st, i) {
        [].concat(st.line === undefined ? [] : st.line).forEach(function (l) { if (l >= n) throw new Error(spec.id + ': step ' + (i + 1) + ' line ' + l); });
      });
      return sc;
    };
    return B;
  };

  /* small markup helpers */
  var ep = function (method, path) { return '<i>' + method + '</i>' + path; };     /* endpoint: METHOD /path */
  var kv = function (k, v) { return '<span class="tapidesign-kv"><i>' + k + '</i><b>' + v + '</b></span>'; };
  window.TAPI = { lesson: lesson, ep: ep, kv: kv, TONES: TONES, words: words };

  var S = [];

  /* ======================= 1. Resources & URLs ======================= */
  (function () {
    var B = lesson('tapidesign-ru-');
    /* verb-style URL -> resource-style URL (same five actions) */
    var MAP = [
      ['POST', '/createOrder', 'POST', '/orders'],
      ['GET', '/getOrder?id=42', 'GET', '/orders/42'],
      ['POST', '/orders/42/delete', 'DELETE', '/orders/42'],
      ['POST', '/updateOrderStatus', 'PATCH', '/orders/42'],
      ['GET', '/getOrderItems?order=42', 'GET', '/orders/42/items']
    ];
    var paths = {};
    MAP.forEach(function (m) { paths[m[3]] = 1; });
    if (MAP.length !== 5 || Object.keys(paths).length !== 3) throw new Error('resources-urls: data');
    var Y = function (k) { return 52 + k * 44; };
    var bad = MAP.map(function (m, k) { return 'b' + k; }).join(' ');
    var good = MAP.map(function (m, k) { return 'g' + k; }).join(' ');

    S.push(B.scene({
      level: 'core', id: 'resources-urls', title: 'リソースと URL', pillar: '基礎', file: 'paths.yaml', lang: 'yaml',
      tag: '動作ではなく<b>もの</b> (名詞) に名前を付けます。何をするかは HTTP メソッドがすでに表しています。',
      code: [
        '# Fern Market API (sketch)',
        'paths:',
        '  /orders:            # collection',
        '    get:    list (?status=paid)',
        '    post:   create an order',
        '  /orders/{orderId}:  # one item',
        '    get:    read it',
        '    patch:  change some fields',
        '    delete: cancel it',
        '  /orders/{orderId}/items:  # owned',
        '    get:    list its lines',
        '  /gift-cards:   # plural, hyphens',
        '    get:    list gift cards'
      ],
      html: LL.svg(B.wire('w1', 'M 400 104 L 400 132') + B.wire('w2', 'M 400 190 L 400 218')) +
        B.it('bl', 20, 22, 'アクション型の URL', { cls: 'label' }) +
        MAP.map(function (m, k) { return B.it('b' + k, 20, Y(k), ep(m[0], m[1]), { w: 236, cls: 'tapidesign-ep', tone: 'gray' }); }).join('') +
        B.it('t0', 290, 52, '<div class="hd">/orders</div><small>コレクション: すべての注文</small>', { w: 220, cls: 'card', tone: 'blue' }) +
        B.it('t1', 290, 136, '<div class="hd">/orders/{orderId}</div><small>アイテム: 1件の注文</small>', { w: 220, cls: 'card', tone: 'purple' }) +
        B.it('t2', 290, 222, '<div class="hd">/orders/{orderId}/items</div><small>サブコレクション: その明細</small>', { w: 220, cls: 'card', tone: 'amber' }) +
        B.it('gl', 544, 22, 'リソース型の URL', { cls: 'label' }) +
        MAP.map(function (m, k) { return B.it('g' + k, 544, Y(k), ep(m[2], m[3]), { w: 236, cls: 'tapidesign-ep', tone: 'green' }); }).join('') +
        B.it('q', 290, 222, ep('GET', '/orders?status=paid'), { w: 220, cls: 'tapidesign-ep', tone: 'blue' }) +
        B.it('note', 20, 290, B.sp('nt', '–'), { w: 760, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, 'パスには名詞、メソッドには動詞'),
      steps: [
        { line: [0, 1], say: 'Fern Market の最初の API は、すべての URL に<b>動作</b>の名前を付けていました: createOrder、getOrder、updateOrderStatus…',
          only: 'bl ' + bad, wait: 3000 },
        { line: [0], say: '新しい動作のたびに新しい URL が必要になり、メソッドとパスが同じことを二重に言っています。クライアントはすべての名前を暗記しなければなりません。',
          show: 'note', tone: { b0: 'red', b1: 'red', b2: 'red', b3: 'red', b4: 'red', note: 'red' },
          text: { nt: '<b>POST /orders/42/delete</b>: 動詞「delete」がパスに隠れているため、キャッシュ、ログ、ツールはこのリクエストが何かを削除することを把握できません。' }, flash: 'b2' },
        { line: [2, 3, 4], say: 'ビジネスで話題になる<b>もの</b>から始めます。すべての注文をまとめたものが<b>コレクション</b>です: <code>/orders</code>。',
          show: 't0', tone: { note: 'blue' }, text: { nt: '<b>コレクション</b>の URL は、中身を一覧し (GET)、その中に新しいものを作成します (POST)。' }, flash: 't0' },
        { line: [5, 6, 7, 8], say: '1件の注文はそのコレクションの<b>アイテム</b>で、id で特定します: <code>/orders/{orderId}</code>。読み取り、変更、削除のすべてを同じ URL で行います。',
          show: 't1', wires: 'w1', tone: { note: 'purple' }, text: { nt: '<b>同じ URL</b> が GET、PATCH、DELETE を受け付けます。メソッドは何をするかを、パスは何に対してかを表します。' }, flash: 't1' },
        { line: [9, 10], say: '注文に属するものはその下に<b>1階層</b>だけネストします: <code>/orders/{orderId}/items</code>。それ以上深くネストすると URL が長く壊れやすくなります。',
          show: 't2', wires: 'w2', tone: { note: 'amber' }, text: { nt: 'ネストは本当の所有関係がある場合だけ、しかも1階層だけにします。クライアントが必要とするなら、明細行に独自のトップレベル URL を持たせることもできます。' }, flash: 't2' },
        { line: [3, 4, 6, 7, 8, 10], say: 'では、古い各 URL をメソッド + リソースに対応付けましょう。5つの名前が<b>3つ</b>のパスにまとまります。',
          show: 'gl ' + good, tone: { b0: 'red dim', b1: 'red dim', b2: 'red dim', b3: 'red dim', b4: 'red dim', note: 'green' },
          text: { nt: '5つのアクション名 → <b>3 パス</b> + 標準メソッド。新しいクライアントはドキュメントを読まなくても次の URL を推測できます。' },
          send: MAP.map(function (m, k) { return ['b' + k, 'g' + k, m[2], 'ok', k * 120]; }), late: 700 },
        { line: [3], say: 'フィルターは新しいリソースではありません。「支払い済みの注文」は、<b>orders</b> コレクションに<b>クエリ文字列</b>を付けたものです。',
          hide: 't2', unwire: 'w2', show: 'q', tone: { note: 'blue' },
          text: { nt: '/paidOrders ではなく <b>/orders?status=paid</b> を使います。クエリパラメータでコレクションの絞り込み、並べ替え、ページ分割を行います。' }, flash: 'q' },
        { line: [11, 12], say: '社内ルールで URL を予測しやすく保ちます: <b>複数形</b>の名詞、<b>小文字</b>、単語間は<b>ハイフン</b>、拡張子なし、動詞なし。',
          tone: { note: 'gray' }, text: { nt: '<b>/gift-cards</b> ✓ · /GiftCard ✕ · /gift_cards.json ✕ · /getGiftCards ✕。1つのスタイルを選び、すべてのパスで使いましょう。' } },
        { line: [1, 2, 5, 9], say: '良い URL はデータの地図のように読めます。動詞はメソッドが担います。',
          hide: 'q', show: 't2 moral', wires: 'w2', wait: 3600 }
      ]
    }));
  })();

  /* ======================= 2. Methods & idempotency ======================= */
  (function () {
    var B = lesson('tapidesign-mi-');
    /* method, safe, idempotent (row order = code lines 1..5) */
    var M = [['GET', '✓', '✓'], ['PUT', '✕', '✓'], ['DELETE', '✕', '✓'], ['POST', '✕', '✕'], ['PATCH', '✕', '?']];
    var ORD0 = 3, QTY0 = 1, PUT_QTY = 2, POSTS = 2, ADD = 1;
    var ORD_AFTER = ORD0 + POSTS, QTY_AFTER = PUT_QTY + 2 * ADD;
    if (ORD_AFTER !== 5 || QTY_AFTER !== 4 || M.length !== 5) throw new Error('methods-idempotency: data');
    var row = function (k, s, i) {
      return '<span style="width:96px"><b>' + M[k][0] + '</b></span>' + B.sp('s' + k, s || '–') + B.sp('i' + k, i || '–');
    };
    var cells = function (upto) {   /* text map: rows < upto filled, rest '–' */
      var t = {};
      M.forEach(function (m, k) { t['s' + k] = upto.indexOf(k) >= 0 ? m[1] : '–'; t['i' + k] = upto.indexOf(k) >= 0 ? m[2] : '–'; });
      return t;
    };
    var st = function (o, q, d) { return { so: '' + o, sq: '' + q, sd: d }; };
    var all = function (t, extra) { return Object.assign({}, t, extra); };

    S.push(B.scene({
      level: 'core', id: 'methods-idempotency', title: 'メソッドと冪等性', pillar: '基礎', file: 'methods.http', lang: 'yaml',
      tag: '<b>安全な</b>メソッドは何も変更しません。<b>冪等な</b>メソッドは何度繰り返しても同じ状態になるので、リトライしても害がありません。',
      code: [
        '# method   safe  idempotent',
        '# GET      yes   yes',
        '# PUT      no    yes',
        '# DELETE   no    yes',
        '# POST     no    no',
        '# PATCH    no    not promised',
        '',
        'GET    /orders/42',
        'PUT    /carts/7/items/tea',
        '       { "qty": 2 }     # set',
        'POST   /orders          # new id',
        'DELETE /orders/42',
        'PATCH  /carts/7/items/tea',
        '       { "add": 1 }     # +1'
      ],
      html: B.it('th', 20, 28, '<span style="width:96px">メソッド</span><span style="width:84px">安全</span><span>冪等</span>', { w: 300, h: 30, cls: 'tapidesign-row head tapidesign-mi-r' }) +
        M.map(function (m, k) { return B.it('m' + k, 20, 62 + k * 40, row(k), { w: 300, h: 34, cls: 'tapidesign-row tapidesign-mi-r', tone: 'gray' }); }).join('') +
        B.it('cl', 350, 28, '<b>クライアント</b><small>モバイルアプリ</small>', { w: 120, cls: 'card tapidesign-actor', tone: 'blue' }) +
        B.it('sv', 650, 28, '<b>サーバー</b><small>Fern Market</small>', { w: 130, cls: 'card tapidesign-actor', tone: 'purple' }) +
        B.it('x', 488, 40, '✕ 応答消失', { cls: 'badge red' }) +
        B.it('rq', 350, 118, B.sp('rqt', 'GET /orders/42'), { w: 280, cls: 'tapidesign-msg', tone: 'blue' }) +
        B.it('st', 650, 118, '<div class="hd">サーバーの状態</div>' +
          '<div class="field"><i>注文数</i><b>' + B.sp('so', '' + ORD0) + '</b></div>' +
          '<div class="field"><i>tea 数量</i><b>' + B.sp('sq', '' + QTY0) + '</b></div>' +
          '<div class="field"><i>#42</i><b>' + B.sp('sd', 'あり') + '</b></div>', { w: 130, cls: 'card', tone: 'purple' }) +
        B.it('note', 20, 272, B.sp('nt', '–'), { w: 760, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, '安全 = 何も変えない · 冪等 = 繰り返しても平気'),
      steps: [
        { line: [0], say: 'HTTP にはいくつかのメソッドがあります。それぞれについて2つの問いを立てましょう。何かを<b>変更</b>するか、そして<b>繰り返して</b>も安全か?',
          only: 'th m0 m1 m2 m3 m4 cl sv st note', text: all(cells([]), st(ORD0, QTY0, 'あり')),
          tone: { note: 'gray' }, wait: 3400,
          flash: 'th' },
        { line: [1, 7], say: '<b>GET</b> は読み取るだけです。<b>安全</b> (変更なし) なので冪等でもあります。100回尋ねても、注文はそのままです。',
          show: 'rq', text: all(cells([0]), { rqt: 'GET /orders/42\n→ 200 OK', nt: '<b>安全</b>: リクエストはサーバーの状態を変えません。キャッシュやブラウザは自由に再送できます。' }),
          tone: { m0: 'green', note: 'green' }, send: [['cl', 'sv', 'GET'], ['sv', 'cl', '200', 'ok', 800]] },
        { line: [8, 9], say: '次は書き込みです。スマートフォンが <b>PUT</b>「tea qty = 2」を送ります。サーバーは処理しますが、電車内の不安定な接続で<b>応答が失われます</b>。',
          show: 'x', text: { rqt: 'PUT /carts/7/items/tea\n{ "qty": 2 }', sq: '' + PUT_QTY, nt: 'うまくいったのでしょうか? クライアントには分かりません。唯一の安全な手は<b>もう一度送る</b>ことですが、それが安全なのは繰り返してもそれ以上何も変わらない場合だけです。' },
          tone: { note: 'amber', st: 'amber' }, send: [['cl', 'sv', 'PUT']], late: 700, flash: 'sq' },
        { line: [2, 8, 9], say: 'クライアントは同じ PUT をリトライします。qty を再び 2 に<b>設定</b>するだけなので、状態は 2 のままです。PUT は<b>冪等</b>です。',
          hide: 'x', text: all(cells([0, 1]), { sq: '' + PUT_QTY, nt: 'PUT はリソースを送った内容で置き換えます。同じものを2回送っても<b>同じ状態</b>になります。' }),
          tone: { m1: 'green', note: 'green', st: 'purple' }, send: [['cl', 'sv', 'PUT'], ['sv', 'cl', '200', 'ok', 800]] },
        { line: [4, 10], say: '同じことを <b>POST /orders</b> で試すと、応答が失われ、クライアントがリトライし、サーバーは<b>2件目</b>の注文を作成します。' + ORD0 + ' → ' + ORD_AFTER + '.',
          text: all(cells([0, 1, 3]), { rqt: 'POST /orders\n{ "items": [...] }', so: '' + ORD_AFTER, nt: 'POST は「ここに新しいものを作る」という意味です。呼び出すたびに新しい id の注文ができるので、むやみにリトライすると<b>重複注文</b>と二重請求になります。' }),
          tone: { m3: 'red', note: 'red', st: 'red' }, send: [['cl', 'sv', 'POST'], ['cl', 'sv', 'POST', '', 450]], late: 1100, flash: 'so' },
        { line: [3, 11], say: '<b>DELETE</b> を2回: 1回目の応答は 204、2回目は 404 ですが、どちらにしても注文は消えています。冪等性は応答ではなく<b>状態</b>についての性質です。',
          text: all(cells([0, 1, 2, 3]), { rqt: 'DELETE /orders/42\n→ 204, then 404', so: '' + ORD_AFTER, sd: '削除済み', nt: '1回でも10回でも最終状態は同じで、注文は削除されています。<b>ステータスコードは異なることがあります</b>が、それで問題ありません。' }),
          tone: { m2: 'green', note: 'green', st: 'purple' }, send: [['cl', 'sv', 'DELETE'], ['sv', 'cl', '204', 'ok', 800], ['cl', 'sv', 'DELETE', '', 1400], ['sv', 'cl', '404', 'bad', 2200]] },
        { line: [5, 12, 13], say: '<b>PATCH</b> は本文次第です。<code>{"add": 1}</code> を2回送ると、' + PUT_QTY + ' が <b>' + QTY_AFTER + '</b> になります。HTTP は PATCH が冪等であることを保証しません。',
          text: all(cells([0, 1, 2, 3, 4]), { rqt: 'PATCH /carts/7/items/tea\n{ "add": 1 }', sq: '' + QTY_AFTER, sd: '削除済み', nt: 'フィールドを<b>設定する</b> PATCH (<code>{"qty": 2}</code>) は繰り返せますが、<b>加算</b>や追記をする PATCH は繰り返せません。自分の PATCH がどちらかをドキュメントに記載しましょう。' }),
          tone: { m4: 'amber', note: 'amber', st: 'amber' }, send: [['cl', 'sv', 'PATCH'], ['cl', 'sv', 'PATCH', '', 450]], late: 1100, flash: 'sq' },
        { line: [0, 1, 2, 3, 4, 5], say: 'そのため、クライアント、プロキシ、SDK はタイムアウト時に GET、PUT、DELETE をリトライしてかまいません。POST については、上級レベルで<b>冪等キー</b>を追加します。',
          hide: 'rq', text: { nt: '安全: <b>GET</b> (HEAD、OPTIONS も)。冪等: <b>GET、PUT、DELETE</b>。それ自体は冪等でない: <b>POST</b>、そして意図して設計しない限り PATCH も。' },
          tone: { m0: 'green glow', m1: 'green glow', m2: 'green glow', note: 'blue', st: 'purple' }, wait: 3600 },
        { line: [0], say: 'サーバーに何をするかでメソッドを選べば、リトライは怖くなくなります。',
          show: 'moral', wait: 3600 }
      ]
    }));
  })();

  /* ======================= 3. Status codes ======================= */
  (function () {
    var B = lesson('tapidesign-sc-');
    /* code, name, bin (2..5), column inside the bin */
    var C = [
      [200, 'OK'], [201, 'Created'], [204, 'No Content'], [304, 'Not Modified'],
      [400, 'Bad Request'], [422, 'Unprocessable'], [401, 'Unauthorized'], [403, 'Forbidden'],
      [404, 'Not Found'], [409, 'Conflict'], [429, 'Too Many'], [500, 'Internal Error'], [503, 'Unavailable']
    ];
    var BIN = { 2: [16, 150], 3: [174, 150], 4: [332, 292], 5: [632, 152] };
    var place = {}, seen = { 2: 0, 3: 0, 4: 0, 5: 0 };
    C.forEach(function (c) {
      var b = Math.floor(c[0] / 100), n = seen[b]++;
      var x = BIN[b][0] + 8 + (b === 4 ? (n % 2) * 142 : 0), y = 94 + (b === 4 ? Math.floor(n / 2) : n) * 36;
      place[c[0]] = [x, y, b === 4 ? 134 : BIN[b][1] - 16];
    });
    if (C.length !== 13 || seen[4] !== 7 || seen[2] !== 3 || place[429][1] !== 202) throw new Error('status-codes: data');
    var chip = function (c) { var p = place[c[0]]; return B.it('c' + c[0], p[0], p[1], '<i>' + c[0] + '</i>' + c[1], { w: p[2], cls: 'tapidesign-ep tapidesign-sc-c', tone: ['', '', 'green', 'blue', 'amber', 'red'][Math.floor(c[0] / 100)] }); };
    var bin = function (b, title, tn) { return B.it('b' + b, BIN[b][0], 30, '<div class="hd">' + b + 'xx</div><small>' + title + '</small>', { w: BIN[b][1], h: 214, cls: 'card tapidesign-sc-bin', tone: tn }); };
    var on = function (codes) { return codes.map(function (c) { return 'c' + c; }).join(' '); };

    S.push(B.scene({
      level: 'core', id: 'status-codes', title: 'ステータスコード', pillar: '基礎', file: 'status.http', lang: 'yaml',
      tag: '<b>先頭の数字</b>は誰が対処すべきかを示します。2xx は成功、3xx は別の場所を見る、4xx はクライアントが直す、5xx はサーバーの失敗です。',
      code: [
        'POST /orders',
        '→ 201 Created',
        '  Location: /orders/43',
        'GET /orders/42',
        '  If-None-Match: "v7"',
        '→ 304 Not Modified',
        'POST /orders  { "qty": "two" }',
        '→ 400 Bad Request   # not valid',
        'POST /orders  { "qty": -1 }',
        '→ 422 Unprocessable # breaks a rule',
        'GET /orders        # no token',
        '→ 401 Unauthorized  # who are you?',
        'GET /admin/stats   # clerk role',
        '→ 403 Forbidden     # not allowed',
        'GET /orders/999  → 404 Not Found',
        'PUT /orders/42 (stale) → 409',
        '→ 429 Too Many Requests',
        '  Retry-After: 30',
        '→ 500 Internal Server Error',
        '→ 503 Service Unavailable'
      ],
      html: bin(2, '成功', 'green') + bin(3, '別の場所へ', 'blue') + bin(4, 'クライアントエラー', 'amber') + bin(5, 'サーバーエラー', 'red') +
        C.map(chip).join('') +
        B.it('rq', 20, 260, B.sp('rqt', '–'), { w: 360, cls: 'tapidesign-msg', tone: 'gray' }) +
        B.it('note', 400, 260, B.sp('nt', '–'), { w: 380, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, '先頭の数字を読む: 4xx = クライアントが直す · 5xx = サーバーが直す'),
      steps: [
        { line: [1], say: 'すべてのレスポンスは3桁の<b>ステータスコード</b>で始まります。クライアントは本文を読む前にそれで分岐するので、正しくなければなりません。',
          only: 'b2 b3 b4 b5 note', text: { nt: 'API で重要なのは4つの分類です。<b>先頭の数字</b>だけで、クライアントは何が起きたのかの種類が分かります。' }, tone: { note: 'gray' } },
        { line: [0, 1, 2], say: '成功: 本文付きなら <b>200</b>、新しく作ったものには <code>Location</code> ヘッダー付きの <b>201 Created</b>、返すものがなければ <b>204</b> です。',
          show: 'c200 c201 c204 rq', text: { rqt: 'POST /orders\n→ 201 Created\n  Location: /orders/43', nt: '201 + <b>Location</b> で、新しい注文の場所をクライアントに伝えます。204 は DELETE に適しています。' },
          tone: { note: 'green', rq: 'green' }, send: [['rq', 'c201', '201', 'ok']], flash: 'c201' },
        { line: [3, 4, 5], say: '<b>304 Not Modified</b>: クライアントが「v7 から変わった?」と尋ね、答えがいいえなので本文は送られません。リダイレクト (301、308) もこの分類です。',
          show: 'c304', text: { rqt: 'GET /orders/42\n  If-None-Match: "v7"\n→ 304 Not Modified', nt: 'ETag を使った<b>条件付き GET</b> は帯域を節約します。クライアントはキャッシュしたコピーをそのまま使い続けます。' },
          tone: { note: 'blue', rq: 'blue' }, send: [['rq', 'c304', '304']], flash: 'c304' },
        { line: [6, 7, 8, 9], say: '<b>400</b>: リクエストの形式が不正です（壊れた JSON、型の誤り）。<b>422</b>: 形式は正しいものの、数量がマイナスなどビジネスルールに違反しています。',
          show: 'c400 c422', text: { rqt: 'POST /orders { "qty": "two" } → 400\nPOST /orders { "qty": -1 }    → 422', nt: '多くの API はどちらにも 400 を使います。どちらを選ぶにせよ、どこでも<b>同じ使い方</b>をし、どのフィールドが不正かを示しましょう。' },
          tone: { note: 'amber', rq: 'amber' }, send: [['rq', 'c400', '400', 'bad'], ['rq', 'c422', '422', 'bad', 300]] },
        { line: [10, 11, 12, 13], say: '<b>401</b> は「あなたが誰かわかりません」（トークンがない、または期限切れ）。<b>403</b> は「あなたが誰かはわかりますが、この操作は許可されていません」です。',
          show: 'c401 c403', text: { rqt: 'GET /orders       (no token)   → 401\nGET /admin/stats  (clerk role) → 403', nt: '401 → ログインするかトークンを更新します。403 → 再ログインしても<b>解決しません</b>。より強い権限が必要です。' },
          tone: { note: 'amber', rq: 'amber' }, send: [['rq', 'c401', '401', 'bad'], ['rq', 'c403', '403', 'bad', 300]] },
        { line: [14, 15], say: '<b>404</b>: そのリソースは存在しません。<b>409 Conflict</b>: リクエストが現在の状態と衝突しています。たとえば古いバージョンに基づく更新です。',
          show: 'c404 c409', text: { rqt: 'GET /orders/999          → 404\nPUT /orders/42 (stale v6) → 409', nt: '409 はクライアントに、リソースを<b>読み直して</b>最新のデータで再試行するよう伝えます。' },
          tone: { note: 'amber', rq: 'amber' }, send: [['rq', 'c404', '404', 'bad'], ['rq', 'c409', '409', 'bad', 300]] },
        { line: [16, 17], say: '<b>429 Too Many Requests</b>: ペースを落としてください。<code>Retry-After</code> ヘッダーが何秒待つべきかを示します。',
          show: 'c429', text: { rqt: '→ 429 Too Many Requests\n  Retry-After: 30', nt: 'クライアントはリクエストの形に<b>誤り</b>があったわけではなく、ペースが速すぎただけです。待ってからリトライするのが正しい対処です。' },
          tone: { note: 'amber', rq: 'amber' }, send: [['rq', 'c429', '429', 'bad']], flash: 'c429' },
        { line: [18, 19], say: '<b>5xx</b> はサーバー側の失敗です。バグなら <b>500</b>、過負荷やメンテナンス中なら <b>503</b>。不正な入力に 500 で応答してはいけません。',
          show: 'c500 c503', text: { rqt: '→ 500 Internal Server Error\n→ 503 Service Unavailable', nt: 'クライアントは 5xx を直せません。<b>後でリトライ</b>することはでき（冪等な呼び出しのみ）、オンコール担当者が呼び出されます。' },
          tone: { note: 'red', rq: 'red' }, send: [['rq', 'c500', '500', 'bad'], ['rq', 'c503', '503', 'bad', 300]] },
        { line: [1, 7, 11, 19], say: '13 個のコードでほぼすべての API をカバーできます。奇抜なコードを集めるより、少数のよく選んだコードのほうが優れています。',
          show: 'moral', hide: 'rq note', wait: 3600 }
      ]
    }));
  })();

  /* ======================= 4. Request & response shapes ======================= */
  (function () {
    var B = lesson('tapidesign-rs-');
    var BAD = ['{', '  "OrderID": 42,', '  "created": "03/04/26 9:15",', '  "total": "1,250円",', '  "cust_name": "Aoi Tanaka",',
      '  "items": "tea x2, cup x1",', '  "status": 2', '}'];
    var GOOD = ['{', '  "id": "ord_42",', '  "createdAt": "2026-03-04T09:15:00+09:00",', '  "total": {', '    "amount": 1250, "currency": "JPY" },',
      '  "customer": {', '    "id": "cus_9", "name": "Aoi Tanaka" },', '  "items": [', '    { "sku": "tea", "qty": 2 },',
      '    { "sku": "cup", "qty": 1 }', '  ],', '  "status": "paid"', '}'];
    var QTY = [2, 1];
    if (QTY.reduce(function (s, q) { return s + q; }, 0) !== 3 || GOOD.length !== 13 || BAD.length !== 8) throw new Error('request-response-shapes: data');
    var lines = function (p, arr) { return arr.map(function (l, k) { return B.sp(p + k, l, p === 'g' ? 'off' : '') ; }).join('\n'); };
    var G = function (list, t) { var o = {}; list.forEach(function (k) { o['g' + k] = t; }); return o; };
    var Bd = function (list, t) { var o = {}; list.forEach(function (k) { o['b' + k] = t; }); return o; };
    var tones = function () { var o = {}; [].slice.call(arguments).forEach(function (x) { Object.assign(o, x); }); return o; };
    var GOOD_ON = function (n) { var r = []; for (var k = 0; k < GOOD.length; k++) r.push(k); return r.filter(function (k) { return n.indexOf(k) >= 0; }); };

    S.push(B.scene({
      level: 'core', id: 'request-response-shapes', title: 'リクエストとレスポンスの形', pillar: '基礎', file: 'order.js', lang: 'javascript',
      tag: '良い JSON ボディは<b>退屈で予測可能</b>です。命名スタイルは 1 つ、ID は文字列、日付は ISO、金額は通貨付き、リストは本物の配列、状態は名前付き。',
      code: [
        '// response: GET /orders/ord_42',
        'const order = {',
        '  id: "ord_42",          // string',
        '  createdAt:',
        '    "2026-03-04T09:15:00+09:00",',
        '  total: {               // money',
        '    amount: 1250,        // minor unit',
        '    currency: "JPY" },',
        '  customer: { id: "cus_9",',
        '    name: "Aoi Tanaka" },',
        '  items: [{ sku: "tea", qty: 2 },',
        '          { sku: "cup", qty: 1 }],',
        '  status: "paid",        // enum',
        '};',
        '// request: POST /orders',
        'const body = {',
        '  customerId: "cus_9",',
        '  items: [{ sku: "tea", qty: 2 }],',
        '};'
      ],
      html: B.it('bad', 20, 30, '<span class="h">最初の案</span>' + lines('b', BAD), { w: 360, cls: 'tapidesign-msg', tone: 'red' }) +
        B.it('req', 20, 30, '<span class="h">リクエストボディ · POST /orders</span>{\n  "customerId": "cus_9",\n  "items": [\n    { "sku": "tea", "qty": 2 } ]\n}', { w: 360, cls: 'tapidesign-msg', tone: 'blue' }) +
        B.it('good', 400, 30, '<span class="h">整理後</span>' + lines('g', GOOD), { w: 380, cls: 'tapidesign-msg tapidesign-rs-good', tone: 'green' }) +
        B.it('note', 20, 236, B.sp('nt', '–'), { w: 360, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, 'どのエンドポイントでも同じ名前と同じ形式'),
      steps: [
        { line: [0], say: 'Fern Market の <b>GET /orders/42</b> の最初の案です。動きはしますが、どのフィールドもそれぞれ違う形でクライアントを驚かせます。',
          only: 'bad note', tone: {}, text: { nt: 'クライアントはあなたの形を自分のコードに写し取ります。ここでの奇妙な選択はすべて、後で<b>彼ら</b>のバグになります。' } },
        { line: [1, 8, 9], say: '<b>命名</b>: 「OrderID」「created」「cust_name」は 3 つのスタイルが混在しています。1 つ（ここでは camelCase）に決め、関連するフィールドはオブジェクトにまとめます。',
          show: 'good', tone: tones(Bd([1, 4], 'bad'), G([0, 5, 6, 12], '')),
          text: { nt: 'どこでも 1 つのスタイル: <b>camelCase</b>（snake_case でも可、ただし混在は不可）。顧客は小さな<b>オブジェクト</b>になります。' } },
        { line: [2], say: '<b>ID</b> は、今はデータベースが数値を使っていても文字列にします。<code>ord_</code> のようなプレフィックスでログが読みやすくなります。',
          tone: tones(Bd([1], 'bad'), G([0, 5, 6, 12], ''), G([1], 'hl')),
          text: { nt: '文字列の ID なら後で保存方式を変えられますし、JavaScript は非常に大きな数を正確に保持できません。クライアントは ID を<b>不透明な値</b>として扱う必要があります。' } },
        { line: [3, 4], say: '<b>日付</b>: 「03/04/26」はある国では 3 月 4 日、別の国では 4 月 3 日です。タイムゾーンのオフセット付きの <b>ISO 8601</b> を使いましょう。',
          tone: tones(Bd([2], 'bad'), G([0, 1, 5, 6, 12], ''), G([2], 'hl')),
          text: { nt: '<b>2026-03-04T09:15:00+09:00</b> は曖昧さがありません。日付、時刻、オフセット（ここでは日本時間）。多くの API は <b>Z</b> 付きの UTC で送ります。' } },
        { line: [5, 6, 7], say: '<b>金額</b>: 整形済みの文字列や浮動小数点数は使いません。通貨の最小単位での整数 <b>amount</b> と、<b>currency</b> コードを送ります。',
          tone: tones(Bd([3], 'bad'), G([0, 1, 2, 5, 6, 12], ''), G([3, 4], 'hl')),
          text: { nt: '円にはそれより小さな単位がないので、1250 は ¥1,250 を意味します。USD なら同じフィールドにセントが入ります。12.5 のような浮動小数点数は精度を失います。' } },
        { line: [10, 11], say: '<b>リスト</b>はカンマ区切りのテキストではなく、オブジェクトの JSON 配列です。これでクライアントはループ、件数、合計ができます: ' + QTY.join(' + ') + ' = <b>3</b> 個。',
          tone: tones(Bd([5], 'bad'), G([0, 1, 2, 3, 4, 5, 6, 12], ''), G([7, 8, 9, 10], 'hl')),
          text: { nt: '各行は同じ小さな形（<b>sku</b>、<b>qty</b>）なので、後で価格を追加しても誰も壊れません。' } },
        { line: [12], say: '<b>状態</b>はマジックナンバーではなく、読める文字列にします。「2」では意味がわかりませんが、<code>"paid"</code> は一目でわかり、拡張も簡単です。',
          tone: tones(Bd([6], 'bad'), G(GOOD_ON([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12]), ''), G([11], 'hl')),
          text: { nt: '許可される値（<b>pending, paid, shipped, cancelled</b>）をドキュメントに列挙し、新しい値が増えうることをクライアントに伝えます。' } },
        { line: [14, 15, 16, 17, 18], say: '<b>リクエスト</b>ボディも同じ名前を使います。クライアントは自分が決めるものだけを送り、id、createdAt、status はサーバーが埋めます。',
          hide: 'bad', show: 'req', tone: G(GOOD_ON([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), ''),
          text: { nt: 'サーバーが所有するフィールドは<b>読み取り専用</b>です。リクエストに含まれていたら拒否するか無視し、どちらかをドキュメントに書きます。' } },
        { line: [1, 13], say: 'これらのルールを一度決めてスタイルガイドに書けば、新しいエンドポイントはどれも見慣れた形になります。',
          show: 'moral', hide: 'note', wait: 3600 }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'methods-idempotency': {
      facts: [
        ['安全なメソッド', 'サーバーの状態を変えない: GET、HEAD、OPTIONS。キャッシュやクローラーが自由に呼び出してよい'],
        ['冪等なメソッド', '繰り返しても 1 回実行したときと同じ状態になる: GET、PUT、DELETE（と安全なメソッド）'],
        ['POST', '新しいものを作成するか、処理を実行する。冪等ではなく、リトライで重複が生じうる'],
        ['PUT と PATCH', 'PUT はボディでリソース全体を置き換え、PATCH はその一部を変更する'],
        ['リトライのルール', 'タイムアウト時は冪等な呼び出しをリトライし、POST は冪等キーでリトライ安全にする']
      ],
      pitfalls: [
        '操作に GET を使う（<code>GET /orders/42/cancel</code>）: リンクプレビューやクローラーが本物の注文をキャンセルしかねません。',
        '冪等とは「同じレスポンス」のことだと考える: 2 回目の DELETE が 404 を返してもかまいません。',
        '相対的な変更（<code>{"add": 1}</code>）を含む PATCH ボディを、クライアントが無条件にリトライする。',
        'クライアントライブラリでデフォルトで POST をリトライし、ネットワークの瞬断が重複注文になる。'
      ],
      uses: [
        'モバイル SDK がタイムアウト後に自動でリトライしてよい呼び出しを決める。',
        'オフラインアプリが安全に再送できるよう、「設定」操作（PUT、絶対値の PATCH）を設計する。',
        '決済の作成に冪等キーが必要な理由をクライアントチームに説明する。'
      ],
      interview: [
        { q: '2 回目の呼び出しが 404 を返す場合、DELETE は冪等ですか？', a: 'はい。冪等性はレスポンスではなく、呼び出し後のサーバーの状態に関するものです。DELETE を 1 回でも 10 回でも、リソースは消えています。' },
        { q: 'PATCH ではなく PUT を選ぶのはどんなときですか？', a: 'クライアントが完全な表現を送り、そのまま保存したいときは PUT、部分更新には PATCH を使います。PUT は定義上冪等ですが、PATCH が冪等なのはボディが値を相対的に変えるのではなく設定する場合だけです。' }
      ]
    },
    'status-codes': {
      facts: [
        ['2xx', '成功: 200 OK、201 Created（+ Location）、202 Accepted（処理をキューに投入）、204 No Content'],
        ['3xx', '別の場所を見る: 301/308 は移動、304 Not Modified は条件付き GET'],
        ['4xx', 'クライアントが何かを変える必要がある: 400、401、403、404、409、422、429'],
        ['5xx', 'サーバーの失敗: 500 はバグ、502/504 は上流の問題、503 は過負荷またはメンテナンス中'],
        ['401 と 403', '401 = 未認証（あなたは誰？）、403 = 認証済みだが許可されていない']
      ],
      pitfalls: [
        '本文に <code>{"error": "..."}</code> を入れて 200 を返す: クライアントも監視もリトライも、成功したと判断します。',
        '不正な入力に 500 で応答する: クライアントのミスでオンコール担当者が呼び出され、本物のバグが埋もれます。',
        'ユーザーが単にログインしていないだけなのに 403 を使う（それは 401）、あるいは 404 と 403 の使い分けが一貫しない。',
        'ありふれたケースに珍しいコード（418、451）を発明する: クライアントは対応しません。'
      ],
      uses: [
        '先頭の桁で分岐するクライアントコード: 4xx ならフォームのエラーを表示し、5xx ならリトライするか「後でお試しください」と表示する。',
        'ダッシュボードとアラート: 5xx 率の急増はインシデント、4xx の急増はクライアントのリリースのバグであることが多い。',
        'ユーザーに存在すら知られてはならないリソースには、403 ではなく 404 を返す。'
      ],
      interview: [
        { q: 'リソースを作成する POST が成功したら、何を返すべきですか？', a: '201 Created、新しい URL を示す Location ヘッダー、そして通常は作成されたリソースをボディに入れます。処理がキューに入っただけなら、進捗を確認する手段を添えて 202 Accepted を返します。' },
        { q: 'クライアントが数量 -1 の、形式としては正しい注文を送りました。どのステータスですか？', a: '422 Unprocessable Content（API がすべてのバリデーションエラーに 400 を使うなら 400）と、フィールド名と違反したルールを示すボディです。' }
      ]
    },
    'request-response-shapes': {
      facts: [
        ['命名', 'すべてのエンドポイントのすべてのフィールドで 1 つのスタイル: camelCase か snake_case'],
        ['ID', '文字列で、クライアントは不透明な値として扱う。型のプレフィックス（<code>ord_</code>）はログで役立つ'],
        ['日付', 'オフセットか Z 付きの ISO 8601 / RFC 3339: <code>2026-03-04T09:15:00+09:00</code>'],
        ['金額', '通貨の補助単位での整数 amount + ISO 4217 通貨コード（JPY には補助単位がない）'],
        ['列挙型', '読める文字列（<code>"paid"</code>）。一覧をドキュメント化し、新しい値が増えうることをクライアントに伝える']
      ],
      pitfalls: [
        '金額に浮動小数点数: 2 進浮動小数点では 0.1 + 0.2 は 0.3 になりません。',
        'タイムゾーンのない日付や、03/04/26 のようなローカル形式。',
        '同じものがエンドポイントごとに違う形になる（一覧の中の注文と、単独ページの注文）。',
        'サーバー所有のフィールド（id、createdAt、status）をクライアントから受け取り、黙って保存する。'
      ],
      uses: [
        '最初のエンドポイントの前に短い API スタイルガイドを書き、多くのチームが同じ形を作れるようにする。',
        'モバイルアプリ: 文字列の ID と ISO 日付で、端末間の数値精度やタイムゾーンのバグを防ぐ。',
        '多通貨のショップ: すべての価格フィールドに amount + currency。'
      ],
      interview: [
        { q: 'データベースでは数値なのに、なぜ ID を文字列で送るのですか？', a: 'クライアントは ID で計算をすべきではなく、JavaScript は 2^53 を超えると精度を失い、文字列なら誰も壊さずに後から ID の方式（UUID、プレフィックス）を変えられるからです。' },
        { q: 'JSON で価格をどう表現しますか？', a: '補助単位での整数 amount と通貨コードを持つオブジェクトにします。たとえば <code>{"amount": 1250, "currency": "JPY"}</code>、USD なら 1999 セントです。浮動小数点数や整形済みの文字列は使いません。' }
      ]
    },
    'resources-urls': {
      facts: [
        ['リソース', 'API が公開するもの（注文、顧客、ギフトカード）で、URL で指定する'],
        ['コレクション', '一覧を返し、新しい項目を受け付ける URL: <code>/orders</code>'],
        ['アイテム', 'コレクションの 1 要素で、ID で特定する: <code>/orders/{orderId}</code>'],
        ['サブリソース', 'アイテムが所有するもの: <code>/orders/{orderId}/items</code>'],
        ['クエリ文字列', 'コレクションに対する絞り込み、並べ替え、ページング: <code>?status=paid&amp;sort=-createdAt</code>']
      ],
      pitfalls: [
        'パスに動詞を入れる（<code>/createOrder</code>、<code>/orders/42/delete</code>）: メソッドが無視され、操作ごとに新しい URL が必要になります。',
        '3〜4 階層の深いネスト（<code>/shops/1/customers/9/orders/42/items/3</code>）: 長く、壊れやすく、キャッシュしにくい。',
        '1 つの API でスタイルを混在させる: <code>/giftCards</code>、<code>/gift_cards</code>、<code>/GiftCards</code> が並存する。',
        'クライアントが実際に扱うものではなく、データベースのテーブルをそのまま 1 対 1 で公開する。'
      ],
      uses: [
        'クライアントが URL を推測できるよう、新しい公開 API やパートナー API を設計する。',
        'バージョン 2 の前に既存 API をレビューし、整理すべき URL を洗い出す。',
        '単純な CRUD ではない実際の操作（キャンセルや返金など）には、<code>POST /orders/42/cancellation</code> のような小さなサブリソースで名詞のスタイルを保てます。'
      ],
      interview: [
        { q: 'REST API で「注文のキャンセル」をどうモデル化しますか？', a: '<code>PATCH /orders/42</code> と <code>{"status": "cancelled"}</code> で状態を変えるか、キャンセル自体に固有のデータやルールがあるなら <code>POST /orders/42/cancellation</code> でキャンセルリソースを作成します。<code>POST /cancelOrder</code> は避けます。' },
        { q: 'リソースを別のリソースの下にネストするのはどんなときですか？', a: '親が所有し、親の中でしか意味を持たないとき（注文の明細行など）です。ネストは 1 階層までにし、独自のライフサイクルを持つものにはトップレベルの URL を与えます。' }
      ]
    }
  });
})();
