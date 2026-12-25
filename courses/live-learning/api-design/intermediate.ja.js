/* API Design track: Intermediate lessons (level 'mid'): problem details, pagination, filtering & sorting, OpenAPI.
 * Built with the TAPI builder from core.js (each step lists what changes; the builder paints the full state).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`. Ids and classes start with tapidesign-.
 * All companies, people and figures are fictional examples. */
(function () {
  'use strict';
  var T = window.TAPI, ep = T.ep;
  var S = [];
  /* tone map for spans named p0..pN: on(list) -> { p3: '', p4: '' } ; t = tone */
  var tmap = function (p, list, t) { var o = {}; list.forEach(function (k) { o[p + k] = t; }); return o; };
  var merge = function () { var o = {}; [].slice.call(arguments).forEach(function (x) { Object.assign(o, x); }); return o; };
  var upto = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };

  /* ======================= 1. Problem details ======================= */
  (function () {
    var B = T.lesson('tapidesign-pd-');
    var GOOD = ['HTTP/1.1 422 Unprocessable Content', 'Content-Type: application/problem+json', '', '{',
      '  "type": "https://fern.example/probs/stock",', '  "title": "Not enough stock",', '  "status": 422,',
      '  "detail": "Only 1 tea left; you asked for 2.",', '  "instance": "/errors/7f3a9c",', '  "errors": [',
      '    { "pointer": "#/items/0/qty",', '      "detail": "must be at most 1" }', '  ]', '}'];
    var STOCK = 1, ASKED = 2;
    if (GOOD.length !== 14 || ASKED - STOCK !== 1) throw new Error('problem-details: data');
    var lines = GOOD.map(function (l, k) { return B.sp('g' + k, l || ' ', 'off'); }).join('\n');
    var G = function (list, t) { return tmap('g', list, t); };

    S.push(B.scene({
      level: 'mid', id: 'problem-details', title: 'Problem Details によるエラー', pillar: '契約', file: 'error.http', lang: 'yaml',
      tag: 'すべてのエラーを<b>同じ形</b>にします。ステータスコードに加え、人もプログラムも読める <code>application/problem+json</code> ボディ（RFC 9457）を返します。',
      code: [
        '# one error format for every endpoint',
        'HTTP/1.1 422 Unprocessable Content',
        'Content-Type: application/problem+json',
        '',
        '{',
        '  "type": "https://fern.example/probs/stock",',
        '  "title": "Not enough stock",',
        '  "status": 422,',
        '  "detail": "Only 1 tea left; you asked for 2.",',
        '  "instance": "/errors/7f3a9c",',
        '  "errors": [',
        '    { "pointer": "#/items/0/qty",',
        '      "detail": "must be at most 1" }',
        '  ]',
        '}'
      ],
      html: B.it('b0', 20, 22, '<span class="h">POST /orders → 400</span>{ "error": "bad" }', { w: 300, cls: 'tapidesign-msg', tone: 'gray' }) +
        B.it('b1', 20, 90, '<span class="h">GET /users/9 → 500</span>Invalid input   (プレーンテキスト)', { w: 300, cls: 'tapidesign-msg', tone: 'gray' }) +
        B.it('b2', 20, 158, '<span class="h">PUT /carts/7 → 200 (!)</span>{ "code": 1042, "msg": "fail" }', { w: 300, cls: 'tapidesign-msg', tone: 'gray' }) +
        B.it('cl', 20, 22, '<span class="h">client · one handler for all</span>if (isProblem(res)) {\n  const p = await res.json();\n  toast(p.title, p.detail);\n  p.errors?.forEach(markField);\n}',
          { w: 300, cls: 'tapidesign-msg', tone: 'blue' }) +
        B.it('good', 340, 22, '<span class="h">RFC 9457 problem details</span>' + lines, { w: 440, cls: 'tapidesign-msg', tone: 'green' }) +
        B.it('note', 20, 236, B.sp('nt', '–'), { w: 300, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, 'エラーの形は 1 つ: status + type + title + detail'),
      steps: [
        { line: [0], say: 'Fern Market の 3 つのチームがそれぞれ独自のエラー形式を作りました。3 つすべてを呼ぶクライアントには<b>3 つ</b>のパーサーが必要です。',
          only: 'b0 b1 b2 note', tone: { b0: 'amber', b1: 'amber', b2: 'amber', note: 'amber' },
          text: { nt: 'キーがばらばら（<b>error</b>、<b>msg</b>）、プレーンテキスト、数値コード: クライアントはエンドポイントごとに特別扱いが必要です。' } },
        { line: [0], say: 'さらに悪いことに、あるエンドポイントは中身がエラーなのに <b>200</b> を返します。監視は成功とみなし、リトライも行われません。',
          tone: { b2: 'red glow', b1: 'red', note: 'red' },
          text: { nt: 'ステータスコードは結果と一致させます。そして不正な入力は <b>4xx</b> であり、500 ではありません。' }, flash: 'b2' },
        { line: [1, 2], say: '解決策は共通の標準です: <b>Problem Details</b>（RFC 9457。RFC 7807 を置き換えたもの）。メディアタイプで続く内容をクライアントに伝えます。',
          show: 'good', tone: merge({ b0: 'gray dim', b1: 'gray dim', b2: 'gray dim', note: 'green' }, G([0, 1], 'hl'), G([2], '')),
          text: { nt: '<b>ステータス行</b>は引き続き本当のコードを伝え、ボディが決まった形で詳細を補います。' } },
        { line: [5, 6], say: '<b>type</b> は問題の種類を表す URI です（ドキュメントページへのリンクにもできます）。<b>title</b> はその短い固定の要約です。',
          tone: merge(G([0, 1, 2, 3, 13], ''), G([4, 5], 'hl')),
          text: { nt: 'クライアントは英語の文ではなく <b>type</b> で分岐します。title はこの問題が起きるたびに同じです。' } },
        { line: [7, 8], say: '<b>status</b> は HTTP コードを繰り返します（ボディだけがログに残るときに便利）。<b>detail</b> はこのケースを説明します: 残りは ' + STOCK + ' 個なのに、注文は ' + ASKED + '.',
          tone: merge(G([0, 1, 2, 3, 4, 5, 13], ''), G([6, 7], 'hl')),
          text: { nt: '<b>detail</b> は人間向けです。何が起きたか、次に何をすべきかを平易な言葉で伝えます。' } },
        { line: [9], say: '<b>instance</b> はこの 1 回の発生を識別します。顧客から問い合わせがあったとき、サポートはこれでログを検索できます。',
          tone: merge(G([0, 1, 2, 3, 4, 5, 6, 7, 13], ''), G([8], 'hl')),
          text: { nt: '多くのチームは <b>traceId</b> も追加します。追加のメンバーは許可されており、標準ではこれを拡張と呼びます。' } },
        { line: [10, 11, 12, 13], say: '拡張メンバー <b>errors</b> は不正な各フィールドを JSON Pointer で列挙するので、フォームは該当する入力を正確にマークできます。',
          tone: merge(G(upto(10).concat([13]), ''), G([9, 10, 11, 12], 'hl')),
          text: { nt: '<b>#/items/0/qty</b> は 1 つ目の明細の qty を指します。フィールドのエラーは 1 回に 1 つではなく、まとめて全部返します。' } },
        { line: [0], say: 'これでどのエンドポイントも同じ形で失敗し、クライアントは API 全体で<b>1 つ</b>のエラーハンドラーだけで済みます。',
          hide: 'b0 b1 b2', show: 'cl', tone: merge(G(upto(14), ''), { note: 'blue' }),
          text: { nt: '共通のクライアントコード: title と detail を表示し、フィールドをマークし、在庫切れのような特別なケースは <b>type</b> で分岐します。' }, flash: 'cl' },
        { line: [8], say: '秘密は出さない: <b>detail</b> にスタックトレース、SQL、サーバー名を入れません。それらは instance id とともにサーバー側でログに残します。',
          tone: merge(G(upto(14), ''), G([7, 8], 'hl'), { note: 'red' }),
          text: { nt: 'エラーボディはエンドユーザーにも攻撃者にも届きます。役に立つのは良いことですが、内部を明かすのは<b>厳禁</b>です。' } },
        { line: [1, 4, 5], say: '予測可能なエラーは、予測可能な成功と同じく契約の一部です。',
          show: 'moral', hide: 'note', tone: G(upto(14), ''), wait: 3600 }
      ]
    }));
  })();

  /* ======================= 2. Pagination ======================= */
  (function () {
    var B = T.lesson('tapidesign-pg-');
    var LIMIT = 3;
    var before = ['o10', 'o9', 'o8', 'o7', 'o6', 'o5', 'o4', 'o3', 'o2', 'o1'];
    var after = ['o11'].concat(before);
    var page1 = before.slice(0, LIMIT);
    var offPage2 = after.slice(LIMIT, 2 * LIMIT);
    var curPage2 = after.slice(after.indexOf(page1[LIMIT - 1]) + 1, after.indexOf(page1[LIMIT - 1]) + 1 + LIMIT);
    var dup = offPage2.filter(function (o) { return page1.indexOf(o) >= 0; });
    var DEEP_LIMIT = 50, DEEP_OFFSET = 100000, DEEP_READ = DEEP_OFFSET + DEEP_LIMIT;
    if (page1.join() !== 'o10,o9,o8' || offPage2.join() !== 'o8,o7,o6' || curPage2.join() !== 'o7,o6,o5' || dup.join() !== 'o8' ||
      DEEP_READ !== 100050) throw new Error('pagination: data');
    var Y = function (i) { return 30 + i * 28; };
    var at = function (list) { var o = {}; list.forEach(function (id, i) { o[id] = [20, Y(i)]; }); return o; };
    var rows = after.map(function (id) { return B.it(id, 20, Y(after.indexOf(id)), '<b>' + id + '</b><small>注文</small>', { w: 130, h: 24, cls: 'tapidesign-row tapidesign-pg-r', tone: 'gray' }); }).join('');
    var tone = function (list, t) { var o = {}; list.forEach(function (id) { o[id] = t; }); return o; };
    var ALLG = tone(after, 'gray');
    var pct = function (v) { return Math.max(1, Math.round(100 * v)) + '%'; };
    var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

    S.push(B.scene({
      level: 'mid', id: 'pagination', title: 'ページネーション: オフセットとカーソル', pillar: 'コレクション', file: 'paging.http', lang: 'yaml',
      tag: '<b>オフセット</b>方式のページングは位置を数えるため、新しい行が入るとページがずれます。<b>カーソル</b>は「この行の後から続ける」を意味し、正確で高速なままです。',
      code: [
        '# offset: page by position',
        'GET /orders?limit=3&offset=0',
        'GET /orders?limit=3&offset=3',
        '#   a new order arrived -> o8 again',
        '',
        '# cursor: page by "after this row"',
        'GET /orders?limit=3',
        '# { "data": [o10, o9, o8],',
        '#   "nextCursor": "eyJpZCI6Im84In0" }',
        'GET /orders?limit=3',
        '    &cursor=eyJpZCI6Im84In0',
        '# { "data": [o7, o6, o5] }',
        '',
        '# SQL behind a cursor (index seek)',
        'WHERE (created_at, id) < (:t, :id)',
        'ORDER BY created_at DESC, id DESC',
        'LIMIT 3'
      ],
      html: rows +
        B.it('rl', 20, 8, '新しい順', { cls: 'label' }) +
        B.it('rq', 180, 30, B.sp('rqt', '–'), { w: 360, cls: 'tapidesign-msg', tone: 'blue' }) +
        B.it('cost', 560, 30, '<div class="hd">読み取り行数 · 2,001 ページ目</div>' +
          '<div class="tapidesign-pg-l">オフセット ' + comma(DEEP_OFFSET) + '</div><div class="tapidesign-bar red"><i id="@ob"></i></div>' +
          '<div class="tapidesign-pg-v">' + comma(DEEP_READ) + '</div>' +
          '<div class="tapidesign-pg-l">カーソル</div><div class="tapidesign-bar green"><i id="@cb"></i></div>' +
          '<div class="tapidesign-pg-v">' + DEEP_LIMIT + '</div>', { w: 220, cls: 'card', tone: 'gray' }) +
        B.it('note', 180, 252, B.sp('nt', '–'), { w: 600, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, 'フィードや大きな一覧はカーソルでページング'),
      steps: [
        { line: [0], say: '新しい順に 10 件の注文。全件を 1 つのレスポンスで欲しい人はいないので、API は<b>ページ</b>に分けて返します。1 ページの件数: ' + LIMIT + '.',
          only: 'rl ' + before.join(' '), at: at(['_'].concat(before).slice(1)), tone: ALLG, wait: 3000 },
        { line: [1], say: '<b>オフセット</b>方式: 「0 件飛ばして 3 件取る」。1 ページ目は o10、o9、o8 です。',
          show: 'rq', tone: merge(ALLG, tone(page1, 'blue')), text: { rqt: 'GET /orders?limit=3&offset=0\n→ o10, o9, o8' }, send: [['rq', 'o9', '1 ページ目']] },
        { line: [3], say: 'ユーザーが 1 ページ目を読んでいる間に、顧客が新しい注文をします。<b>o11</b> が先頭に入り、すべての行が 1 つずつ下にずれます。',
          show: 'o11', at: at(after), tone: merge(ALLG, tone(page1, 'blue'), { o11: 'green' }), flash: 'o11' },
        { line: [2, 3], say: '2 ページ目は「3 件飛ばす」を要求します。位置がずれたので、<b>o8 がもう一度</b>返ります。行が削除されると逆に、1 件が<b>飛ばされ</b>ます。',
          show: 'note', tone: merge(ALLG, tone(page1, 'blue'), tone(offPage2, 'amber'), { o8: 'red glow', o11: 'green', note: 'red' }),
          text: { rqt: 'GET /orders?limit=3&offset=3\n→ o8, o7, o6     (o8 が 2 回!)', nt: 'オフセットは<b>位置</b>を数えますが、位置は行が追加・削除されるたびに変わります。ユーザーには重複が見えたり、項目が抜けたりします。' },
          send: [['rq', 'o7', '2 ページ目', 'bad']] },
        { line: [5, 6, 7, 8], say: '<b>カーソル</b>方式: 1 ページ目は <b>nextCursor</b> 付きで返ります。これは「o8 の後」を意味する不透明なトークンです。',
          tone: merge(ALLG, tone(page1, 'blue'), { o11: 'green', note: 'blue' }),
          text: { rqt: 'GET /orders?limit=3\n→ { "data": [o10, o9, o8],\n    "nextCursor": "eyJpZCI6Im84In0" }', nt: 'ここでのトークンは <b>{"id":"o8"}</b> の base64 です。クライアントはこれを読んだり組み立てたりせず、そのまま送り返すだけです。' } },
        { line: [9, 10, 11], say: '2 ページ目はカーソルを送り返し、o7、o6、o5 を受け取ります。間に o11 が届いていても<b>重複はありません</b>。',
          tone: merge(ALLG, tone(page1, 'blue'), tone(curPage2, 'green glow'), { o11: 'green', note: 'green' }),
          text: { rqt: 'GET /orders?limit=3&cursor=eyJpZCI6Im84In0\n→ { "data": [o7, o6, o5] }', nt: 'サーバーは件数ではなく、ある行の<b>後</b>から続けるので、その上に挿入があっても何も変わりません。' },
          send: [['rq', 'o6', '2 ページ目', 'ok']] },
        { line: [13, 14, 15, 16], say: 'しかも高速です。深いオフセットでは、データベースは飛ばす行をすべて読んで捨てる必要があります。カーソルならインデックスで直接そこへ移動します。',
          show: 'cost', css: { ob: { width: '100%' }, cb: { width: pct(DEEP_LIMIT / DEEP_READ) } }, tone: merge(ALLG, tone(curPage2, 'green'), { o11: 'green', note: 'amber' }),
          text: { nt: 'オフセット 100,000 では、50 行を返すために <b>' + comma(DEEP_READ) + '</b> 行を読みます。カーソルのクエリが読むのは約 <b>' + DEEP_LIMIT + '</b> 行で、どのページでも同じです。' } },
        { line: [14, 15], say: 'カーソルには<b>一意で安定した</b>並び順が必要です。作成日時に加えてタイブレーカーとして id を使わないと、同じ時刻の 2 行がページ間で入れ替わる可能性があります。',
          tone: merge(ALLG, { note: 'purple' }), text: { nt: '<b>(createdAt, id)</b> で並べ替えます。「12 ページ中 7 ページ目」や合計件数が欲しい小さな管理画面のテーブルなら、オフセットでも問題ありません。' } },
        { line: [6, 7, 8], say: 'フィード、同期ジョブ、無限スクロールにはカーソルが向いています。小さく安定した一覧ならオフセットでも十分です。',
          show: 'moral', hide: 'note', tone: ALLG, wait: 3600 }
      ]
    }));
  })();

  /* ======================= 3. Filtering & sorting ======================= */
  (function () {
    var B = T.lesson('tapidesign-fs-');
    var R = [['o1', 'paid', 3200], ['o2', 'pending', 1500], ['o3', 'paid', 2400], ['o4', 'paid', 3200], ['o5', 'refunded', 5000], ['o6', 'paid', 900]];
    var MIN = 2000;
    var paid = R.filter(function (r) { return r[1] === 'paid'; });
    var big = paid.filter(function (r) { return r[2] >= MIN; });
    var sorted = big.slice().sort(function (a, b) { return b[2] - a[2] || (a[0] < b[0] ? -1 : 1); });
    var ids = function (l) { return l.map(function (r) { return r[0]; }); };
    if (ids(paid).join() !== 'o1,o3,o4,o6' || ids(big).join() !== 'o1,o3,o4' || ids(sorted).join() !== 'o1,o4,o3') throw new Error('filtering-sorting: data');
    var Y = function (k) { return 112 + k * 36; };
    var cell = function (w, h) { return '<span style="width:' + w + 'px">' + h + '</span>'; };
    var rows = R.map(function (r, k) { return B.it(r[0], 20, Y(k), cell(70, '<b>' + r[0] + '</b>') + cell(120, r[1]) + cell(80, '¥' + r[2].toLocaleString('en-US')), { w: 380, h: 30, cls: 'tapidesign-row', tone: 'gray' }); }).join('');
    var all = ids(R).join(' ');
    var tn = function (list, t) { var o = {}; list.forEach(function (id) { o[id] = t; }); return o; };
    var base = tn(ids(R), 'gray');
    var out = function (list) { return tn(ids(R).filter(function (id) { return list.indexOf(id) < 0; }), 'gray dim'); };
    var place = function (order) { var o = {}, rest = ids(R).filter(function (id) { return order.indexOf(id) < 0; }); order.concat(rest).forEach(function (id, k) { o[id] = [20, Y(k)]; }); return o; };
    var unstable = ['o4', 'o1', 'o3'];

    S.push(B.scene({
      level: 'mid', id: 'filtering-sorting', title: '絞り込みと並べ替え', pillar: 'コレクション', file: 'query.http', lang: 'yaml',
      tag: 'コレクションは、絞り込みと並べ替えのために<b>許可リスト</b>にある少数のクエリパラメーターを受け付け、並び順が揺れないよう<b>タイブレーカー</b>を付けます。',
      code: [
        'GET /orders',
        '    ?status=paid',
        '    &minTotal=2000',
        '    &sort=-total,id',
        '    &limit=2',
        '',
        '# sort: "-" = descending, then id',
        '# allowed filters: status,',
        '#   minTotal, createdAfter',
        '# allowed sorts: total, createdAt',
        '',
        'GET /orders?colour=red',
        '# -> 400 problem: unknown filter',
        '',
        'GET /orders?status=paid,shipped',
        '    &createdAfter=2026-03-01T00:00:00Z'
      ],
      html: B.it('qb', 20, 22, B.sp('qbt', 'GET /orders'), { w: 760, cls: 'tapidesign-msg tapidesign-fs-q', tone: 'blue' }) +
        B.it('th', 20, 80, cell(70, 'id') + cell(120, 'ステータス') + cell(80, '合計'), { w: 380, h: 28, cls: 'tapidesign-row head' }) +
        rows +
        B.it('rs', 420, 80, B.sp('rst', '–'), { w: 360, cls: 'tapidesign-msg', tone: 'gray' }) +
        B.it('note', 420, 236, B.sp('nt', '–'), { w: 360, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, '絞り込みは少なく、許可リストで、並び順は安定に'),
      steps: [
        { line: [0], say: 'Fern Market の経理チームは「¥2,000 以上の支払い済み注文を金額の大きい順に」欲しいと言っています。<b>orders</b> コレクション全体から始めます。',
          only: 'qb th ' + all, text: { qbt: 'GET /orders' }, tone: base, at: place([]) },
        { line: [1], say: '絞り込みはフィールド名を付けたクエリパラメーターです: <code>status=paid</code>。一致しない行は外れます。',
          text: { qbt: 'GET /orders?status=paid' }, tone: merge(base, out(ids(paid))), flash: 'qb' },
        { line: [2], say: '範囲の絞り込みには明確な名前が必要です: <code>minTotal</code>、<code>createdAfter</code>。これで o6（¥900）も外れます。',
          text: { qbt: 'GET /orders?status=paid&minTotal=2000' }, tone: merge(base, out(ids(big))), flash: 'qb' },
        { line: [3], say: '<code>sort=-total</code>: マイナスは降順を意味します。しかし o1 と o4 はどちらも ¥3,200 なので、データベースは<b>どちらの</b>順で返すかわかりません。',
          show: 'note', text: { qbt: 'GET /orders?status=paid&minTotal=2000&sort=-total', nt: '並べ替えの値が等しい行には決まった順序がありません。2 回の呼び出しや 2 つのページで結果が食い違い、ページ間で行が<b>重複したり消えたり</b>します。' },
          tone: merge(base, out(ids(big)), { o1: 'amber glow', o4: 'amber glow', note: 'amber' }), at: place(unstable) },
        { line: [3, 6], say: '一意の<b>タイブレーカー</b>を追加します: <code>sort=-total,id</code>。これで順序は毎回 o1、o4、o3 に固定されます。',
          text: { qbt: 'GET /orders?status=paid&minTotal=2000&sort=-total,id', nt: '並べ替えの最後は必ず<b>一意な</b>フィールド（通常は id）にします。サーバー側で自動的に付け加えてもかまいません。' },
          tone: merge(base, out(ids(big)), tn(ids(sorted), 'green'), { note: 'green' }), at: place(ids(sorted)) },
        { line: [7, 8, 9, 11, 12], say: '絞り込みや並べ替えができるのは、<b>許可リスト</b>にある（インデックスのある）フィールドだけです。未知の名前は黙って無視せず、明確な 400 を返します。',
          show: 'rs', text: { qbt: 'GET /orders?colour=red', rst: '400 Bad Request\n{ "type": ".../probs/unknown-filter",\n  "detail": "colour is not a filter.\n   Allowed: status, minTotal,\n   createdAfter" }', nt: '<b>colour</b> を黙って無視するとすべての注文が返り、クライアントはそれらが条件に一致したと思い込みます。' },
          tone: merge(base, out([]), { rs: 'red', note: 'red' }), at: place([]) },
        { line: [3, 4], say: '絞り込みと並べ替えは<b>カーソル</b>ページングと組み合わせられます。カーソルは最後の行の並べ替え値（total 3200 と id o4）を保持します。',
          text: { qbt: 'GET /orders?status=paid&minTotal=2000&sort=-total,id&limit=2', rst: '200 OK\n{ "data": [o1, o4],\n  "nextCursor": "…(3200, o4)…" }\n\nnext page → { "data": [o3] }', nt: '次のページは<b>同じ</b>並び順で「(3200, o4) の後」から続くので、何も重複しません。' },
          tone: merge(base, out(ids(sorted)), { o1: 'blue', o4: 'blue', o3: 'green', rs: 'blue', note: 'blue' }), at: place(ids(sorted)) },
        { line: [14, 15], say: 'どのコレクションでも 1 つのスタイルを使います: 複数の値はカンマ区切り、範囲は ISO 日付、名前はレスポンスのフィールドと同じ。',
          text: { qbt: 'GET /orders?status=paid,shipped&createdAfter=2026-03-01T00:00:00Z', nt: '予測可能なルールは凝ったクエリ言語に勝ります。クライアントがもっと多くを必要とするなら、検索エンドポイントを検討しましょう。' },
          hide: 'rs', tone: merge(base, out([]), { note: 'purple' }), at: place([]) },
        { line: [0, 1, 2, 3], say: '小さく、ドキュメント化され、許可リストで、安定している。それがクライアントの信頼できるクエリインターフェースです。',
          text: { qbt: 'GET /orders?status=paid&minTotal=2000&sort=-total,id' }, show: 'moral', hide: 'note',
          tone: merge(base, out(ids(sorted)), tn(ids(sorted), 'green')), at: place(ids(sorted)), wait: 3600 }
      ]
    }));
  })();

  /* ======================= 4. OpenAPI contracts ======================= */
  (function () {
    var B = T.lesson('tapidesign-oa-');
    var SEC = ['openapi · info', 'paths', 'parameters', 'responses', 'components'];
    var OUT = [['docs', 'リファレンス文書', 20, 30], ['mock', 'モックサーバー', 20, 196], ['sdk', 'クライアントコード', 580, 30], ['val', 'リクエスト検証', 580, 196]];
    if (SEC.length !== 5 || OUT.length !== 4) throw new Error('openapi-contracts: data');
    var secs = SEC.map(function (s, k) { return B.sp('s' + k, s, 'off'); }).join('\n');
    var S2 = function (list, t) { return tmap('s', list, t); };
    var wire = function (o) {
      var x = o[2] < 300 ? o[2] + 200 : o[2], y = o[3] + 34;
      return B.wire('w' + o[0], 'M ' + (o[2] < 300 ? 300 : 500) + ' 170 L ' + x + ' ' + y, {});
    };

    S.push(B.scene({
      level: 'mid', id: 'openapi-contracts', title: 'OpenAPI による契約', pillar: '契約', file: 'openapi.yaml', lang: 'yaml',
      tag: '<b>OpenAPI</b> ファイルは、すべてのパス、パラメーター、スキーマを 1 か所に記述します。まず書いてレビューし、そこからドキュメント、モック、チェックを生成します。',
      code: [
        'openapi: 3.1.0',
        'info: { title: Fern Market API,',
        '        version: 1.4.0 }',
        'paths:',
        '  /orders/{orderId}:',
        '    get:',
        '      operationId: getOrder',
        '      parameters:',
        '        - name: orderId',
        '          in: path',
        '          required: true',
        '          schema: { type: string }',
        '      responses:',
        '        "200":',
        '          description: One order',
        '          content:',
        '            application/json:',
        '              schema:',
        '                $ref: "#/components/schemas/Order"',
        '        "404": { description: No such order }',
        'components:',
        '  schemas:',
        '    Order:',
        '      type: object',
        '      required: [id, status]',
        '      properties:',
        '        id: { type: string }',
        '        status:',
        '          enum: [pending, paid, shipped]'
      ],
      html: LL.svg(OUT.map(wire).join('') + B.wire('wci', 'M 400 240 L 400 296', {})) +
        B.it('spec', 300, 92, '<div class="hd">openapi.yaml</div><div class="tapidesign-oa-secs">' + secs + '</div>', { w: 200, cls: 'card', tone: 'purple' }) +
        OUT.map(function (o) { return B.it(o[0], o[2], o[3], '<div class="hd">' + o[1] + '</div>' + B.sp(o[0] + 't', '–', ''), { w: 200, cls: 'card tapidesign-oa-out', tone: 'blue' }); }).join('') +
        B.it('ci', 230, 300, '<div class="hd">プルリクエストごとの CI</div>' + B.sp('cit', '–'), { w: 340, cls: 'card tapidesign-oa-out', tone: 'amber' }) +
        B.it('note', 20, 300, B.sp('nt', '–'), { w: 760, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 400, '仕様こそが契約: そこから生成し、それに対してテストする'),
      steps: [
        { line: [0, 1, 2], say: 'Fern Market は API を <b>OpenAPI 3.1</b> で書き下ろします。人もツールも読める YAML ファイルです。最初にバージョンとタイトルを書きます。',
          only: 'spec note', tone: merge(S2([0], 'hl')), text: { nt: '<b>info.version</b> はこのドキュメントのバージョンです。変更のたびに上げて、読み手が何をレビューしているかわかるようにします。' } },
        { line: [3, 4, 5, 6], say: '<b>paths</b> はすべての URL とメソッドを列挙します。各オペレーションには <b>operationId</b> があり、生成コードの関数名になります。',
          tone: merge(S2([0], ''), S2([1], 'hl')), text: { nt: '<b>getOrder</b> は生成された SDK で <b>client.getOrder(id)</b> として現れるので、関数のように名付けます。' } },
        { line: [7, 8, 9, 10, 11], say: '<b>parameters</b> は各入力の場所（path、query、header）、必須かどうか、型を示します。',
          tone: merge(S2([0, 1], ''), S2([2], 'hl')), text: { nt: 'これで、コードが動く前にツールが id のない <b>GET /orders/</b> を拒否できます。' } },
        { line: [12, 13, 14, 15, 16, 17, 18, 19], say: '<b>responses</b> はオペレーションが返しうるすべてのステータスと、それぞれのボディを列挙します。<code>$ref</code> は共有スキーマを指します。',
          tone: merge(S2([0, 1, 2], ''), S2([3], 'hl')), text: { nt: 'エラー（404、422…）もドキュメント化します。理想的にはすべて 1 つの Problem Details スキーマで。' } },
        { line: [20, 21, 22, 23, 24, 25, 26, 27, 28], say: '<b>components</b> は再利用可能なスキーマを保持します。Order は文字列の id と、固定リストから選ぶ status を持ちます。すべてのエンドポイントがこれを再利用します。',
          tone: merge(S2([0, 1, 2, 3], ''), S2([4], 'hl')), text: { nt: '<b>Order</b>、<b>Money</b>、<b>Problem</b> を一度定義し、どこでも $ref で参照します。1 か所の変更で API 全体が更新されます。' } },
        { line: [0], say: 'ファイルが厳密なので、ツールはそこから生成できます。まずは、仕様から決してずれない読みやすい<b>リファレンスドキュメント</b>です。',
          hide: 'note', show: 'docs', wires: 'wdocs', tone: S2([0, 1, 2, 3, 4], ''), text: { docst: '常に最新' }, send: [['spec', 'docs', 'yaml']] },
        { line: [13, 14, 15, 16, 17, 18], say: '<b>モックサーバー</b>がサンプルデータで応答するので、クライアントチームは本物のバックエンドができる前に画面を作れます。',
          show: 'mock', wires: 'wmock', text: { mockt: 'フロントエンドは初日から着手' }, send: [['spec', 'mock', 'yaml']] },
        { line: [6, 26, 27, 28], say: 'ジェネレーターが型付きの<b>クライアントコード</b>を生成し、サーバーは同じスキーマですべてのリクエストを<b>検証</b>できます。',
          show: 'sdk val', wires: 'wsdk wval', text: { sdkt: '型付きの getOrder(id)', valt: '不正な入力 → 早期に 400' }, send: [['spec', 'sdk', 'yaml'], ['spec', 'val', 'yaml', '', 250]] },
        { line: [0], say: 'CI ではすべてのプルリクエストをチェックします: 仕様は<b>リンター</b>を通り、サーバーは<b>コントラクトテスト</b>を通り、差分で<b>破壊的</b>変更を検出します。',
          show: 'ci', wires: 'wci', text: { cit: 'リント · コントラクトテスト · 破壊的変更の差分' }, flash: 'ci' },
        { line: [0, 3, 20], say: 'まず設計し、ファイルで合意し、あとはすべてのツールをそれに従わせます。',
          show: 'moral', wait: 3600 }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'problem-details': {
      facts: [
        ['RFC 9457', 'HTTP API のための Problem Details（2023 年）。RFC 7807 を廃止し、同じ中核メンバーを維持している'],
        ['メディアタイプ', '<code>application/problem+json</code> は、ボディが Problem オブジェクトであることをクライアントに伝える'],
        ['type / title', '問題の種類を表す URI と、その短い固定の要約。クライアントは type で分岐する'],
        ['status / detail', '繰り返された HTTP ステータスと、この発生についての人間向けの説明'],
        ['instance', 'この発生を指す URI 参照。サポートやログ検索に役立つ'],
        ['拡張', '<code>errors</code> や <code>traceId</code> などの追加メンバーが許可されている']
      ],
      pitfalls: [
        '中にエラーオブジェクトを入れて 200 を返す: 監視、キャッシュ、リトライのロジックがすべて誤解します。',
        'detail にスタックトレース、SQL、内部ホスト名を入れる。',
        '安定した type ではなく、英語の title や detail の文をクライアントが解析する。',
        '最初のバリデーションエラーだけを返し、ユーザーが 1 フィールドずつフォームを直す羽目になる。'
      ],
      uses: [
        'すべての例外を Problem オブジェクトに変換する、サーバー共通のエラーミドルウェア。',
        '<code>errors[].pointer</code> をフォームのフィールドに自動で対応付けるフロントエンド。',
        'エラー画面に表示された instance id やトレース id を顧客に尋ねるサポートデスク。'
      ],
      interview: [
        { q: '自作のエラー形式と比べて、RFC 9457 は何をもたらしますか？', a: 'ライブラリやクライアントがすでに理解している既知のメディアタイプとメンバー名（type、title、status、detail、instance）、そして拡張を追加する明確な方法です。どのエンドポイントも同じ形で失敗します。' },
        { q: 'クライアントは title と type のどちらで分岐すべきですか？', a: 'type です。title は人間向けで、翻訳されたり言い回しが変わったりします。type の URI は問題の種類を表す安定した識別子です。' }
      ]
    },
    'pagination': {
      facts: [
        ['オフセット方式', '<code>limit</code> + <code>offset</code>: シンプルで、「N ページへ移動」や合計件数に対応できるが、行が変わるとずれる'],
        ['カーソル方式', '「この行の後」を表す不透明なトークン。挿入があっても安定し、どの深さでも高速'],
        ['キーセット / シーク', 'カーソルの裏側の SQL: <code>WHERE (created_at, id) &lt; (:t, :id)</code> と対応するインデックス'],
        ['安定した並び順', '並べ替えキーは全体で一意である必要があるので、id をタイブレーカーとして追加する'],
        ['ページサイズ', 'デフォルトと上限（たとえば 20 と 100）を設け、どのクライアントも全件を要求できないようにする']
      ],
      pitfalls: [
        '更新の多いフィードでのオフセット方式: 行が追加されると重複が見え、削除されると行を見逃します。',
        'クライアントが読んだり組み立てたりできるカーソル（生の id やタイムスタンプ）: 後から変更できなくなります。',
        '一意でないフィールドだけで並べ替え、値が等しい行がページ間で入れ替わる。',
        '巨大なテーブルで正確な合計件数を返す: カウントのほうがページ自体より高くつくことがあります。'
      ],
      uses: [
        'モバイルアプリの無限スクロールやアクティビティフィード。',
        '「ある時点以降に変更されたものすべて」をバッチでダウンロードする同期ジョブ。',
        '小さなテーブルの管理画面。ここではオフセットとページ番号が今でもいちばん使いやすい選択です。'
      ],
      interview: [
        { q: 'オフセット方式のページネーションで、同じ項目が 2 回表示されることがあるのはなぜですか？', a: 'オフセットは位置を数えるからです。現在のページより前に新しい行が挿入されると、すべての行が 1 つずれるため、次のページは 1 行早く始まり、項目が重複します。' },
        { q: 'カーソルは並び順に何を求めますか？', a: '全順序かつ安定であることです。(createdAt, id) のような一意のキーにより、サーバーは最後に返した行の厳密に後から続けられます。' }
      ]
    },
    'filtering-sorting': {
      facts: [
        ['絞り込みパラメーター', 'フィールド名に合わせる: <code>status=paid</code>。範囲は <code>minTotal</code>、<code>createdAfter</code> のように'],
        ['複数の値', 'カンマ区切りなど、1 つの明確なスタイル: <code>status=paid,shipped</code>'],
        ['並べ替えパラメーター', '<code>sort=-total,id</code>: マイナスで降順、カンマで次のキー'],
        ['タイブレーカー', 'すべての並べ替えの最後に一意なフィールドを置き、順序を決定的にする'],
        ['許可リスト', 'インデックスがありサポートするフィールドだけ。未知のものには許可された一覧付きで 400 を返す']
      ],
      pitfalls: [
        '未知の絞り込みを黙って無視する: タイプミスで全件が返り、一致したように見えます。',
        'クライアントに任意の列での並べ替えや絞り込みを許し、インデックスのない遅いクエリが生まれる。',
        'コレクションごとに規約が違う（こちらは <code>order_by</code>、あちらは <code>sort</code>）。',
        'クエリパラメーターから文字列連結で SQL を組み立てる（SQL インジェクション）。'
      ],
      uses: [
        'バックオフィスの一覧: 「今月の支払い済み注文を金額の大きい順に」。',
        'あるタイムスタンプ以降に変更されたレコードだけを取得するパートナー連携。',
        '絞り込み、並べ替え、カーソルを組み合わせた安定したエクスポート。'
      ],
      interview: [
        { q: 'サーバーが未知の絞り込み名を拒否すべきなのはなぜですか？', a: '無視するとクライアントのバグが隠れるからです。綴りを間違えた絞り込みは絞り込まれていない一覧を返し、クライアントはそれを絞り込み結果として扱ってしまいます。' },
        { q: '絞り込みと並べ替えはカーソルページングとどう関係しますか？', a: 'カーソルは最後の行の並べ替え値（たとえば total と id）を符号化し、サーバーは同じ絞り込みと同じ並び順でその後から続けます。絞り込みや並び順を変えたら、新しいカーソルから始め直します。' }
      ]
    },
    'openapi-contracts': {
      facts: [
        ['OpenAPI', 'HTTP API を記述するベンダー中立の形式（YAML または JSON）。3.1 ではスキーマが JSON Schema に揃えられている'],
        ['paths / オペレーション', '各 URL とメソッド。operationId、パラメーター、リクエストボディ、レスポンスを持つ'],
        ['components', '再利用可能なスキーマ、レスポンス、パラメーター。<code>$ref</code> で参照する'],
        ['コントラクトファースト', 'コードより先に仕様を書いてレビューし、双方がそれに基づいて開発する'],
        ['コントラクトテスト', '稼働中のサーバーが仕様と一致するかを確認する自動チェック。CI で実行する']
      ],
      pitfalls: [
        'コードの後に仕様を書き、その後更新しない: ドキュメントがずれ、生成されたクライアントが壊れます。',
        'エラーレスポンスを省く: クライアントは本番環境で初めてそれを知ることになります。',
        '$ref を使わず、同じスキーマを多くのオペレーションにコピー＆ペーストする。',
        'CI に破壊的変更のチェックがなく、フィールド名の変更がマイナーリリースに紛れ込む。'
      ],
      uses: [
        '開発前に、レビュー可能な契約をクライアントやパートナーのチームと共有する。',
        '1 つのファイルからドキュメント、モックサーバー、型付き SDK を生成する。',
        '仕様が許さない入力を拒否するリクエスト検証ミドルウェア。'
      ],
      interview: [
        { q: 'コントラクトファーストの API 設計とは何ですか？', a: 'まず API の記述（たとえば OpenAPI）を書き、利用者とレビューしてから実装します。モックで利用者は早く着手でき、コントラクトテストで実装が仕様から外れないようにします。' },
        { q: 'CI で API の破壊的変更をどう検出できますか？', a: '新しい OpenAPI ファイルをリリース済みのものと破壊的変更チェッカーで比較し（フィールドの削除、新たな必須入力、型の変更）、変更が意図的でバージョン管理されていない限りビルドを失敗させます。' }
      ]
    }
  });
})();
