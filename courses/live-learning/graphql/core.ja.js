/* GraphQL track: Foundations lessons (level 'core') + the small stage kit (window.GQL) every level uses.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * The code panel uses the javascript highlighter: GraphQL schema and queries appear inside JavaScript
 * template strings, the way graphql-js and most Node servers write them.
 * GQL.lesson() folds the step table into one complete state per step (what is shown, every tone, text,
 * bar width and position) and repaints all of it on every step, so a jump or deep link lands on exactly
 * the same picture as playback. Code shown on stage lives under a `code` key, so it stays in English.
 * Every class and id starts with gql. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var WT = 'gql-wa gql-wg gql-wr gql-wb gql-wp';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var ids = function (s) { return s ? String(s).trim().split(/\s+/) : []; };
  var mk = function (id, x, y, html, o, tone) { return { id: id, tone: tone, pos: [x, y], html: I(id, x, y, html, o) }; };
  var G = window.GQL = {
    esc: esc,
    box: function (id, x, y, w, html, tone, h) { return mk(id, x, y, html, { w: w, h: h, cls: 'card ' + (tone || 'gray') + ' hidden' }, tone || 'gray'); },
    pre: function (id, x, y, w, src, tone, h) { return mk(id, x, y, '<div class="gql-pre" id="' + id + 't">' + esc(src || '') + '</div>', { w: w, h: h, cls: 'card ' + (tone || 'gray') + ' hidden' }, tone || 'gray'); },
    chip: function (id, x, y, html, tone) { return mk(id, x, y, html, { cls: 'chip ' + (tone || 'gray') + ' hidden' }, tone || 'gray'); },
    note: function (id, x, y, w, html, tone) { return mk(id, x, y, html, { w: w, cls: 'gql-note ' + (tone || 'amber') + ' hidden' }, tone || 'amber'); },
    label: function (id, x, y, html, w) { return mk(id, x, y, html, { w: w, cls: 'label hidden' }); },
    moral: function (id, text) { return mk(id, 0, 394, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    wire: function (id, d, o) { o = o || {}; return { id: id, wire: true, html: wire(id, d, o) }; },
    /* one line per div, ids p0, p1, ... so single lines can be highlighted */
    lines: function (p, arr) { return '<div class="gql-pre">' + arr.map(function (l, i) { return '<div class="gql-ln" id="' + p + i + '">' + (esc(l) || ' ') + '</div>'; }).join('') + '</div>'; },
    row: function (l, r, rid) { return '<div class="gql-row"><i>' + l + '</i><b' + (rid ? ' id="' + rid + '"' : '') + '>' + r + '</b></div>'; },
    bar: function (id, tone) { return '<div class="gql-bar gql-' + (tone || 'blue') + '"><i id="' + id + '"></i></div>'; },
    lesson: function (d) {
      var items = d.items, known = {};
      items.forEach(function (it) { known[it.id] = 1; });
      var extra = d.parts ? ids(d.parts) : [];
      extra.forEach(function (id) { known[id] = 1; });
      var texts = d.texts || {}, bars = d.bars || {};
      var check = function (list, what) { list.forEach(function (id) { if (!known[id] && !(id in texts) && !(id in bars)) throw new Error(d.id + ': unknown ' + what + ' ' + id); }); };
      var prev = { on: [], tone: {}, text: {}, bar: {}, pos: {} };
      var merge = function (a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in (b || {})) o[k] = b[k]; return o; };
      var eff = d.steps.map(function (r) {
        var st = r[2] || {};
        var on = st.on !== undefined ? ids(st.on) : prev.on.concat(ids(st.add));
        var del = ids(st.del);
        on = on.filter(function (id, i) { return del.indexOf(id) < 0 && on.indexOf(id) === i; });
        var e = { on: on, tone: merge(prev.tone, st.tone), text: merge(prev.text, st.text), bar: merge(prev.bar, st.bar),
          pos: merge(prev.pos, st.pos), hot: ids(st.hot), dim: ids(st.dim) };
        check(on, 'id'); check(Object.keys(st.tone || {}), 'tone'); check(e.hot, 'hot'); check(e.dim, 'dim');
        Object.keys(st.text || {}).forEach(function (k) { if (!(k in texts)) throw new Error(d.id + ': no default text for ' + k); });
        Object.keys(st.bar || {}).forEach(function (k) { if (!(k in bars)) throw new Error(d.id + ': no default bar for ' + k); });
        prev = e;
        return e;
      });
      var hotable = items.map(function (it) { return it.id; }).concat(extra);
      var R = function (a, k) {
        var e = eff[k];
        items.forEach(function (it) {
          var shown = e.on.indexOf(it.id) >= 0;
          if (it.wire) {
            if (shown) a.add(it.id, 'drawn'); else a.rm(it.id, 'drawn');
            a.rm(it.id, WT);
            if (e.tone[it.id]) a.add(it.id, 'gql-w' + e.tone[it.id].charAt(0));
          } else {
            if (shown) a.show(it.id); else a.hide(it.id);
            if (it.tone) { a.rm(it.id, TONES); a.add(it.id, e.tone[it.id] || it.tone); }
            var p = e.pos[it.id] || it.pos;
            a.move(it.id, p[0], p[1]);
          }
        });
        extra.forEach(function (id) {
          if (e.on.indexOf(id) >= 0) a.rm(id, 'gql-dimmed hidden');
          if (e.tone[id]) { a.rm(id, TONES); a.add(id, e.tone[id]); }
        });
        hotable.forEach(function (id) {
          if (e.hot.indexOf(id) >= 0) a.add(id, 'gql-hot'); else a.rm(id, 'gql-hot');
          if (e.dim.indexOf(id) >= 0) a.add(id, 'gql-dimmed'); else a.rm(id, 'gql-dimmed');
        });
        Object.keys(texts).forEach(function (t) { a.text(t, t in e.text ? e.text[t] : texts[t]); });
        Object.keys(bars).forEach(function (b) { a.css(b, 'width', (b in e.bar ? e.bar[b] : bars[b]) + '%'); });
      };
      var wires = items.filter(function (it) { return it.wire; }).map(function (it) { return it.html; }).join('');
      var boxes = items.filter(function (it) { return !it.wire; }).map(function (it) { return it.html; }).join('');
      return {
        level: d.level, id: d.id, title: d.title, pillar: d.pillar, file: d.file, tag: d.tag, code: d.code,
        html: (wires ? svg(wires) : '') + boxes,
        steps: d.steps.map(function (r, k) {
          return { line: r[0], say: r[1], wait: r[3] || 3600, run: function (a) { R(a, k); var st = r[2] || {}; if (st.flash) a.flash(st.flash); if (st.fx) st.fx(a); } };
        })
      };
    }
  };

  var S = [];

  /* ======================= 1. Why GraphQL ======================= */
  var REST1 = [{ kb: 2.4, fields: 18, used: 2 }, { kb: 3.1, fields: 24, used: 1 }, { kb: 1.8, fields: 30, used: 3 }];
  var RTT1 = 120, WAVES1 = 2, GQL_KB1 = 0.5;
  var KB1 = Math.round(REST1.reduce(function (s, r) { return s + r.kb; }, 0) * 10) / 10;
  var USED1 = REST1.reduce(function (s, r) { return s + r.used; }, 0);
  if (KB1 !== 7.3 || USED1 !== 6 || RTT1 * WAVES1 !== 240) throw new Error('why-graphql: data drifted');
  var C1 = { code: {
    paths: ['GET /orders/42', 'GET /customers/7', 'GET /orders/42/items'],
    phone: ['status: SHIPPED', 'date: 2026-12-12', 'customer: Aiko Tanaka', 'Tea set ×1', 'Cups ×2', 'Tray ×1'],
    query: 'POST /graphql\nquery OrderScreen {\n  order(id: "42") {\n    status\n    createdAt\n    customer { name }\n    items { name qty price }\n  }\n}',
    resp: '{ "data": { "order": {\n  "status": "SHIPPED",\n  "createdAt": "2026-12-12",\n  "customer": { "name": "Aiko Tanaka" },\n  "items": [\n    {"name":"Tea set","qty":1,"price":1800},\n    {"name":"Cups","qty":2,"price":600},\n    {"name":"Tray","qty":1,"price":900}\n  ] } } }',
    kb: function (v) { return v + ' KB'; }, ms: function (v) { return v + ' ms'; }
  } };
  var restCard = function (i, y) {
    return G.box('gql1-r' + i, 250, y, 250, '<div class="gql-hd">' + C1.code.paths[i] + '</div>' +
      G.row('フィールド数', REST1[i].fields) + G.row('サイズ', C1.code.kb(REST1[i].kb)) + G.row('画面で使用', REST1[i].used), 'gray');
  };
  S.push(GQL.lesson({
    level: 'core', id: 'why-graphql', title: 'なぜGraphQL？', pillar: '基礎', file: 'orderScreen.js',
    tag: 'RESTでは、各レスポンスの形をサーバーが決めます。GraphQLではクライアントが<b>クエリ</b>を送り、1回のリクエストで<b>求めたフィールドだけ</b>を受け取ります。',
    code: [
      '// PaperKite app · order screen (fictional shop)',
      '// REST: one URL per resource',
      "const order = await get('/orders/42');         // 2.4 KB",
      '// over-fetching: 18 fields, the screen uses 2',
      'const [customer, items] = await Promise.all([',
      '  get(`/customers/${order.customerId}`),        // 3.1 KB',
      "  get('/orders/42/items'),                      // 1.8 KB",
      ']);',
      '// 3 requests, 2 waves, 7.3 KB for 6 fields',
      '',
      '// GraphQL: one URL, the client picks the fields',
      'const query = `',
      '  query OrderScreen {',
      '    order(id: "42") {',
      '      status',
      '      createdAt',
      '      customer { name }',
      '      items { name qty price }',
      '    }',
      '  }`;',
      "const res = await post('/graphql', { query });  // 0.5 KB",
      '// 1 request, exactly the shape the screen needs'
    ].join('\n'),
    items: [
      G.wire('gql1-w0', 'M 202 120 L 248 70'), G.wire('gql1-w1', 'M 202 150 L 248 185'), G.wire('gql1-w2', 'M 202 180 L 248 300'),
      G.wire('gql1-wq', 'M 202 150 L 248 110'),
      G.box('gql1-ph', 20, 40, 180, '<div class="gql-hd">注文画面</div><div class="gql-pre">' + C1.code.phone.map(esc).join('\n') + '</div>', 'blue'),
      restCard(0, 16), restCard(1, 134), restCard(2, 252),
      G.chip('gql1-v1', 510, 58, '第1波', 'gray'), G.chip('gql1-v2', 510, 236, '第2波', 'gray'),
      G.box('gql1-tot', 595, 16, 190, '<div class="gql-hd">RESTの合計</div>' + G.row('リクエスト', 3) + G.row('待ち時間', C1.code.ms(RTT1 * WAVES1)) +
        G.row('ダウンロード', C1.code.kb(KB1)) + G.row('使用フィールド', USED1), 'red'),
      G.pre('gql1-q', 250, 16, 330, C1.code.query, 'purple'),
      G.pre('gql1-rs', 250, 214, 330, C1.code.resp, 'green'),
      G.box('gql1-cmp', 595, 16, 190, '<div class="gql-hd">ダウンロード量</div>' +
        G.row('REST', C1.code.kb(KB1)) + G.bar('gql1-b0', 'red') + G.row('GraphQL', C1.code.kb(GQL_KB1)) + G.bar('gql1-b1', 'green') +
        '<div class="gql-hd" style="margin-top:8px">待ち時間</div>' +
        G.row('REST', C1.code.ms(RTT1 * WAVES1)) + G.bar('gql1-b2', 'red') + G.row('GraphQL', C1.code.ms(RTT1)) + G.bar('gql1-b3', 'green'), 'gray'),
      G.note('gql1-nt', 595, 262, 190, 'タダではありません：すべてのフィールドにサーバー側のコードが必要で、URLベースのHTTPキャッシュはそのままでは効かなくなります。', 'amber'),
      G.moral('gql1-moral', 'クライアントは、必要な形そのものを1回のリクエストで求める')
    ],
    bars: { 'gql1-b0': 0, 'gql1-b1': 0, 'gql1-b2': 0, 'gql1-b3': 0 },
    steps: [
      [[0], 'PaperKiteアプリの注文画面は、注文・顧客・商品の3種類のデータから<b>6つのフィールド</b>を必要とします。', { on: 'gql1-ph' }, 3400],
      [[1, 2, 3], 'REST呼び出し1：<b>GET /orders/42</b>は18フィールドすべて（2.4 KB）を返しますが、画面が使うのは2つだけです。これが<b>オーバーフェッチ</b>です。', { add: 'gql1-r0 gql1-w0 gql1-v1', hot: 'gql1-r0' }, 3800],
      [[4, 5, 6, 7], '注文には顧客名も商品も入っていないので、さらに2回の呼び出しが必要です：<b>アンダーフェッチ</b>。しかも最初の応答が返るまで始められません。', { add: 'gql1-r1 gql1-r2 gql1-w1 gql1-w2 gql1-v2' }, 4000],
      [[8], '合計：2つの波で<b>3リクエスト</b>（120 msのモバイル回線で約240 ms）、6つのフィールドを表示するために<b>7.3 KB</b>をダウンロードしています。', { add: 'gql1-tot', hot: 'gql1-tot' }, 3800],
      [[10, 11, 12, 13, 14, 15, 16, 17, 18, 19], 'GraphQLの<b>エンドポイントは1つ</b>です。クライアントは画面が必要とするフィールドだけを、画面と同じ入れ子で並べた<b>クエリ</b>を送ります。', { on: 'gql1-ph gql1-q gql1-wq', hot: 'gql1-q' }, 4000],
      [[20], 'サーバーは<b>1往復</b>で、クエリと<b>同じ形</b>のJSONを返します：0.5 KBで、余計なものはありません。', { add: 'gql1-rs', hot: 'gql1-rs' }, 3800],
      [[8, 21], '並べると：<b>7.3 KB対0.5 KB</b>、待ち時間も120 msが2回から1回に。混んだ電車の回線では、ユーザーにもはっきり分かる差です。', { add: 'gql1-cmp', bar: { 'gql1-b0': 100, 'gql1-b1': Math.round(GQL_KB1 / KB1 * 100), 'gql1-b2': 100, 'gql1-b3': 50 } }, 4000],
      [[10], 'GraphQLもタダではありません：サーバーはすべてのフィールドを解決する必要があり、<b>URLベースのHTTPキャッシュ</b>も既定では効きません。どちらも後のレッスンで扱います。', { add: 'gql1-nt' }, 4000],
      [[21], 'GraphQLは、フィールドを選ぶ役目をサーバーから<b>クライアント</b>へ移します。考え方はそれに尽きます。', { on: 'gql1-ph gql1-cmp gql1-nt gql1-moral' }, 3600]
    ]
  }));

  /* ======================= 2. Schemas and types ======================= */
  var SC2 = ['Int', 'Float', 'String', 'Boolean', 'ID'], SCX2 = [20, 70, 132, 205, 290];
  var NULL2 = [['[String]', 1, 1], ['[String!]', 1, 0], ['[String]!', 0, 1], ['[String!]!', 0, 0]];
  if (SC2.length !== 5 || NULL2.filter(function (r) { return !r[1] && !r[2]; }).length !== 1) throw new Error('schema-types: data drifted');
  var C2 = { code: {
    book: ['type Book {', '  id: ID!', '  title: String!', '  price: Int!', '  genre: Genre', '  author: Author!', '  tags: [String!]!', '}'],
    author: ['type Author {', '  id: ID!', '  name: String!', '  books: [Book!]!', '}'],
    genre: 'enum Genre {\n  COOKING\n  TRAVEL\n  HISTORY\n}',
    query: 'type Query {\n  book(id: ID!): Book\n  books: [Book!]!\n}',
    yes: '✓', no: '✗'
  } };
  var grid2 = '<div class="gql-grid"><b>型</b><b>リストはnull可？</b><b>要素はnull可？</b>' + NULL2.map(function (r, i) {
    return '<span id="gql2-g' + i + 'a" class="gql-mono">' + esc(r[0]) + '</span><span id="gql2-g' + i + 'b">' + (r[1] ? C2.code.yes : C2.code.no) +
      '</span><span id="gql2-g' + i + 'c">' + (r[2] ? C2.code.yes : C2.code.no) + '</span>';
  }).join('') + '</div>';
  S.push(GQL.lesson({
    level: 'core', id: 'schema-types', title: 'スキーマと型', pillar: 'スキーマ', file: 'schema.js',
    tag: 'GraphQL APIは<b>スキーマ</b>から始まります：型付きのオブジェクト、フィールド、それらのつながり。クライアントとサーバーの両方が頼る<b>契約</b>です。',
    code: [
      '// Bookshop API · schema in SDL (fictional data)',
      'const typeDefs = /* GraphQL */ `',
      '  # built-in scalars: Int Float String Boolean ID',
      '  type Book {',
      '    id: ID!',
      '    title: String!',
      '    price: Int!            # yen',
      '    genre: Genre',
      '    author: Author!',
      '    tags: [String!]!',
      '  }',
      '  type Author {',
      '    id: ID!',
      '    name: String!',
      '    books: [Book!]!',
      '  }',
      '  enum Genre { COOKING TRAVEL HISTORY }',
      '  type Query {',
      '    book(id: ID!): Book    # null when not found',
      '    books: [Book!]!',
      '  }',
      '`;'
    ].join('\n'),
    items: [
      G.wire('gql2-wq', 'M 242 100 L 288 100'),
      G.wire('gql2-wa', 'M 520 168 C 545 168 545 120 568 120'),
      G.wire('gql2-wb', 'M 610 178 C 610 230 570 214 522 214'),
      G.chip('gql2-s0', SCX2[0], 18, SC2[0], 'gray'), G.chip('gql2-s1', SCX2[1], 18, SC2[1], 'gray'), G.chip('gql2-s2', SCX2[2], 18, SC2[2], 'gray'),
      G.chip('gql2-s3', SCX2[3], 18, SC2[3], 'gray'), G.chip('gql2-s4', SCX2[4], 18, SC2[4], 'gray'),
      G.label('gql2-sl', 350, 24, '組み込みスカラー：すべてのクエリの葉'),
      G.box('gql2-q', 20, 70, 222, '<div class="gql-pre">' + esc(C2.code.query) + '</div>', 'purple'),
      G.box('gql2-b', 290, 70, 230, G.lines('gql2-bl', C2.code.book), 'blue'),
      G.box('gql2-a', 570, 70, 210, G.lines('gql2-al', C2.code.author), 'green'),
      G.box('gql2-e', 570, 250, 210, '<div class="gql-pre">' + esc(C2.code.genre) + '</div>', 'amber'),
      G.box('gql2-g', 20, 252, 330, grid2, 'gray'),
      G.note('gql2-nt', 370, 252, 180, '', 'amber'),
      G.moral('gql2-moral', 'スキーマはクライアントとサーバーの契約')
    ],
    parts: 'gql2-bl2 gql2-bl4 gql2-bl5 gql2-bl6 gql2-al3 gql2-g3a gql2-g3b gql2-g3c',
    texts: { 'gql2-nt': '' },
    steps: [
      [[2], 'スキーマは型でできています。葉になるのは5つの<b>組み込みスカラー</b>：Int、Float、String、Boolean、IDです。', { on: 'gql2-s0 gql2-s1 gql2-s2 gql2-s3 gql2-s4 gql2-sl' }, 3600],
      [[3, 4, 5, 6, 7, 8, 9, 10], '<b>オブジェクト型</b>はフィールドを並べ、各フィールドには型があります。<b>Book</b>は、クライアントが本について尋ねられることのすべてです。', { add: 'gql2-b' }, 3600],
      [[5], '<b>!</b>はnon-null（nullにならない）を意味します：サーバーはtitleが決してnullにならないと約束します。genreのように!がなければ、nullも正しい答えです。', { add: 'gql2-nt', hot: 'gql2-bl2', text: { 'gql2-nt': '<b>String!</b>はnullにならない。<br><b>Genre</b>はnullもありうる。' } }, 3800],
      [[8, 11, 12, 13, 14, 15], 'フィールドは他のオブジェクト型を指せます。<b>Book.author</b>はAuthorにつながります：こうしてスキーマは<b>グラフ</b>になります。', { add: 'gql2-a gql2-wa', del: 'gql2-nt', hot: 'gql2-bl5' }, 3800],
      [[14], '<b>Author.books</b>は本へと指し返します。クライアントはスキーマが許す限り、どちらの方向にもリンクをたどれます。', { add: 'gql2-wb', hot: 'gql2-al3' }, 3600],
      [[7, 16], '<b>enum</b>はフィールドを決まった値の集合に限定します。それ以外の値は、クエリでも応答でもサーバーが拒否します。', { add: 'gql2-e', hot: 'gql2-bl4' }, 3600],
      [[17, 18, 19, 20], '<b>Query</b>はルート型で、そのフィールドが入口です。book(id)はnull可能なBookを返し（見つからなければnull）、booksはリストを返します。', { add: 'gql2-q gql2-wq', hot: 'gql2-q' }, 4000],
      [[9], 'リストは!と組み合わせます：<b>[String!]!</b>は、リストが必ずあり、要素もnullにならないという意味です。リストでは通常これを選びます。', { add: 'gql2-g gql2-nt', hot: 'gql2-bl6 gql2-g3a gql2-g3b gql2-g3c', text: { 'gql2-nt': '空のリスト<b>[ ]</b>は問題ありません。リストがない、または要素がnull、はだめです。' } }, 4200],
      [[1, 21], 'クライアント、サーバー、ツールはすべて同じスキーマを読みます。変更は慎重に：それは<b>約束</b>です。', { add: 'gql2-moral', del: 'gql2-nt' }, 3600]
    ]
  }));

  /* ======================= 3. Writing queries ======================= */
  var BOOKS3 = [['b1', 'Tea Basics', 1800, 'Mei Ono'], ['b2', 'Kyoto on Foot', 2400, 'Ken Arai']];
  if (BOOKS3[0][2] + BOOKS3[1][2] !== 4200) throw new Error('queries: data drifted');
  var C3 = { code: {
    q: [
      '{\n  books {\n    title\n  }\n}',
      '{\n  books {\n    title\n    author { name }\n  }\n}',
      '{\n  book(id: "b1") {\n    title\n    price\n  }\n}',
      'query BookPage($id: ID!) {\n  book(id: $id) {\n    title\n    price\n  }\n}',
      'query Compare {\n  a: book(id: "b1") { price }\n  b: book(id: "b2") { price }\n}',
      'query Compare {\n  a: book(id: "b1") { ...Card }\n  b: book(id: "b2") { ...Card }\n}\nfragment Card on Book {\n  title\n  price\n}',
      '{\n  book(id: "b1") {\n    __typename\n    id\n    title\n  }\n}',
      '{\n  book(id: "b1") {\n    title\n    isbn13\n  }\n}'
    ],
    r: [
      '{\n  "data": {\n    "books": [\n      { "title": "Tea Basics" },\n      { "title": "Kyoto on Foot" }\n    ]\n  }\n}',
      '{ "data": { "books": [\n  { "title": "Tea Basics",\n    "author": { "name": "Mei Ono" } },\n  { "title": "Kyoto on Foot",\n    "author": { "name": "Ken Arai" } }\n] } }',
      '{ "data": {\n  "book": {\n    "title": "Tea Basics",\n    "price": 1800\n  }\n} }',
      '{ "data": {\n  "book": {\n    "title": "Tea Basics",\n    "price": 1800\n  }\n} }',
      '{ "data": {\n  "a": { "price": 1800 },\n  "b": { "price": 2400 }\n} }',
      '{ "data": {\n  "a": { "title": "Tea Basics",\n         "price": 1800 },\n  "b": { "title": "Kyoto on Foot",\n         "price": 2400 }\n} }',
      '{ "data": {\n  "book": {\n    "__typename": "Book",\n    "id": "b1",\n    "title": "Tea Basics"\n  }\n} }',
      '{ "errors": [{\n  "message": "Cannot query field\n    \\"isbn13\\" on type \\"Book\\".",\n  "locations": [{ "line": 4,\n                  "column": 5 }]\n}] }'
    ],
    vars: 'variables: { "id": "b1" }',
    typename: '__typename'
  } };
  var F3 = ['フィールド数', '入れ子', '引数', '変数', 'エイリアス', 'フラグメント', C3.code.typename, '検証'];
  var chips3 = F3.map(function (f, i) { return G.chip('gql3-f' + i, 20 + (i % 4) * 190, 300 + Math.floor(i / 4) * 40, f, 'gray'); });
  var fState3 = function (k) {
    var t = {};
    F3.forEach(function (f, i) { t['gql3-f' + i] = i < k ? 'green' : i === k ? (k === 7 ? 'red' : 'amber') : 'gray'; });
    return t;
  };
  var q3 = function (k, extra) {
    var st = { text: { 'gql3-qt': esc(C3.code.q[k]), 'gql3-rt': esc(C3.code.r[k]) }, tone: fState3(k) };
    st.tone['gql3-r'] = k === 7 ? 'red' : 'green';
    for (var x in (extra || {})) st[x] = extra[x];
    return st;
  };
  var ALL3 = 'gql3-q gql3-r gql3-w ' + F3.map(function (f, i) { return 'gql3-f' + i; }).join(' ');
  S.push(GQL.lesson({
    level: 'core', id: 'queries', title: 'クエリを書く', pillar: 'クエリ', file: 'bookClient.js',
    tag: 'クエリは<b>フィールドの選択</b>です。応答は<b>同じ形</b>で返り、引数・変数・エイリアス・フラグメントでクエリを正確に、再利用しやすくできます。',
    code: [
      '// Bookshop client · queries (fictional data)',
      'const BOOKS = `{ books { title author { name } } }`;',
      '',
      'const BOOK_PAGE = `',
      '  query BookPage($id: ID!) {',
      '    book(id: $id) { ...Card }',
      '  }',
      '  fragment Card on Book { __typename id title price }',
      '`;',
      '',
      'const COMPARE = `',
      '  query Compare {',
      '    a: book(id: "b1") { price }',
      '    b: book(id: "b2") { price }',
      '  }`;',
      '',
      "const res = await post('/graphql', {",
      '  query: BOOK_PAGE,',
      "  variables: { id: 'b1' },",
      "  operationName: 'BookPage',",
      '});',
      '// res.data.book → { __typename: "Book", id: "b1", ... }'
    ].join('\n'),
    items: [
      G.wire('gql3-w', 'M 352 100 L 408 100'),
      G.box('gql3-q', 20, 16, 330, '<div class="gql-hd">クエリ</div><div class="gql-pre" id="gql3-qt"></div>', 'purple'),
      G.box('gql3-r', 410, 16, 370, '<div class="gql-hd">レスポンス</div><div class="gql-pre" id="gql3-rt"></div>', 'green'),
      G.chip('gql3-v', 20, 236, esc(C3.code.vars), 'blue')
    ].concat(chips3, [G.moral('gql3-moral', '形を求めれば、その形が返ってくる')]),
    texts: { 'gql3-qt': '', 'gql3-rt': '' },
    steps: [
      [[1], '最小のクエリはただの<b>フィールド</b>の並びです。応答は<b>同じ形</b>で、<b>data</b>キーに包まれて返ります。', q3(0, { on: ALL3 }), 3600],
      [[1], 'オブジェクトのフィールドには、波かっこで独自の選択が必要です：<b>author { name }</b>。入れ子はスキーマのリンクに沿います。', q3(1, { hot: 'gql3-r' }), 3600],
      [[12], 'フィールドは<b>引数</b>を取れます。book(id: "b1")は1冊を選び、priceはただの数値1800として返ります。', q3(2), 3600],
      [[4, 17, 18], '実際のアプリは、値をクエリ本文に貼り付けません。<b>変数</b>（$id: ID!）を宣言し、値は別のJSONで送ります。', q3(3, { add: 'gql3-v', hot: 'gql3-v' }), 4000],
      [[11, 12, 13], '同じフィールドを2回使うには別々のキーが必要です。<b>エイリアス</b>（a:、b:）で結果に名前を付ければ、2冊の本が並んで返ります。', q3(4, { del: 'gql3-v' }), 3800],
      [[5, 7], '<b>フラグメント</b>は再利用できるフィールドの集まりです。...Cardでtitleとpriceを両方の本に展開でき、UIコンポーネントがそれを持つこともできます。', q3(5), 4000],
      [[7, 21], '<b>__typename</b>は、返したのがどの型かをサーバーに尋ねます。クライアントキャッシュはidと組み合わせてこれを使います。', q3(6), 3600],
      [[16, 20], 'クエリは何かが動く前に、スキーマに対して<b>検証</b>されます。存在しないフィールドを求めると、行と列つきですぐに失敗します。', q3(7, { hot: 'gql3-r' }), 4200],
      [[1, 21], 'どのクエリも、返ってくるJSONのように読めます。だからフロントエンドのコードは書くのもレビューするのも簡単です。', q3(1, { add: 'gql3-moral', tone: fState3(8) }), 3600]
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-graphql': {
      facts: [['GraphQL', 'APIのためのクエリ言語と、型付きスキーマに対してクエリに答えるランタイム'],
        ['オーバーフェッチ', 'エンドポイントが決まった形を返すため、使わないフィールドまで受け取ること'],
        ['アンダーフェッチ', '1つのエンドポイントに必要なものが揃わず、クライアントが追加の呼び出しをすること'],
        ['単一エンドポイント', '通常は/graphqlのような1つのURL。何が欲しいかを表すのはURLではなくクエリ']],
      pitfalls: ['GraphQLをデータベースだと思うこと。GraphQLはAPI層で、データベースやサービスを読むのは相変わらずリゾルバーです。',
        '画面が1つの単純なクライアントのために選ぶこと。RESTや素のJSONのほうが作るのもキャッシュするのも安いかもしれません。',
        '1つのエンドポイントへのPOSTリクエストでは、URLによるHTTPキャッシュが効かないことを忘れること。'],
      uses: ['往復回数が少なく応答が小さいことが効く、遅い回線のモバイルアプリ。', 'それぞれ異なるフィールドを必要とするWeb、iOS、Androidの画面に応える1つのAPI。'],
      interview: [{ q: 'RESTと比べて、GraphQLはどんな問題を解決しますか？', a: 'オーバーフェッチとアンダーフェッチです：クライアントは関連するオブジェクトをまたいで、必要なフィールドだけを、型付きスキーマに対して1回のリクエストで求めます。' },
        { q: 'GraphQLを選ばないのはどんなときですか？', a: 'クライアントが1つの単純なCRUD、ファイルのダウンロード、URLによるCDNキャッシュが主な要件のときです。サーバーの複雑さとキャッシュの手間が増えます。' }]
    },
    'schema-types': {
      facts: [['SDL', 'スキーマ定義言語：type Book { title: String! }のような、型を書くテキストの文法'],
        ['スカラー', '葉の値：Int（32ビット）、Float、String、Boolean、ID、またはDateTimeのようなカスタムスカラー'],
        ['Non-null（!）', 'フィールドは決してnullにならない。解決できなければ、nullは親へ移る'],
        ['ルート型', 'Query、Mutation、Subscription：スキーマの入口']],
      pitfalls: ['すべてのフィールドをnon-nullにすること。1つ失敗するとnullが上に伝わり、オブジェクト全体を消してしまうことがあります。',
        '約21億を超える金額（銭や円）にIntを使うこと。Intは32ビットです。大きな値にはカスタムスカラーか文字列を使います。',
        'クライアントに必要なものから設計せず、データベースのテーブルを1対1で写すこと。'],
      uses: ['リゾルバーを書く前に、スキーマファイルをAPIの契約としてレビューする。', 'コード生成ツールがスキーマを読み、型付きのクライアント・サーバーコードを作る。'],
      interview: [{ q: '[String]!と[String!]の違いは何ですか？', a: '[String]!はリストは決してnullにならないが要素はnullもありうる、[String!]はリストはnullもありうるが要素は決してnullにならない、という意味です。' },
        { q: 'ID型とは何ですか？', a: '一意な識別子のためのスカラーです。値が数字に見えても、文字列としてシリアライズされます。' }]
    },
    'queries': {
      facts: [['選択セット', 'オブジェクトに対して求める、波かっこ内のフィールド'], ['変数', '$name: Typeとして宣言し、別のJSONで送る型付きの入力'],
        ['エイリアス', 'フィールドの結果に付ける新しいキー。例：a: book(id: "b1")'], ['フラグメント', '型に対する名前付きの再利用可能な選択。...Nameで使う']],
      pitfalls: ['文字列連結でクエリ文字列を組み立てること。変数を使いましょう：より安全で、クエリ本文も変わりません。',
        'オブジェクトフィールドの選択を忘れること。"author"だけでは無効で、authorのどのフィールドが欲しいかを書く必要があります。',
        'オペレーション名を省くこと。名前付きオペレーションなら、ログ、トレース、永続化クエリがずっと扱いやすくなります。'],
      uses: ['ReactやモバイルのコンポーネントがUIコードの隣で、必要なデータをフラグメントとして宣言する。', 'GraphiQLなどのエクスプローラーはイントロスペクションを使ってクエリを補完する。'],
      interview: [{ q: '値をクエリに直接書かず、変数を使うのはなぜですか？', a: 'クエリ本文が一定なので、検証・キャッシュ・永続化を一度で済ませられます。値は型付きで、クエリの構文を注入できません。' },
        { q: '__typenameは何を返しますか？', a: 'その値のオブジェクト型の名前です。例："Book"。キャッシュやユニオンの扱いがこれに頼っています。' }]
    }
  });
})();
