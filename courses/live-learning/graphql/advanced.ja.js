/* GraphQL track: Advanced lessons (level 'adv'). Uses the stage kit window.GQL from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (GQL.lesson folds the step table), so jumping lands on the
 * same picture as playback. Every class and id starts with gql. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var G = window.GQL, esc = G.esc;
  var S = [];
  var TINT = ['var(--blue)', 'var(--green)', 'var(--amber)', 'var(--purple)'];

  /* ======================= 7. N+1 and DataLoader ======================= */
  var AUTH7 = [1, 2, 1, 3, 2, 4, 1, 3, 2, 4];          // authorId of each of the 10 books
  var UNIQ7 = AUTH7.filter(function (v, i) { return AUTH7.indexOf(v) === i; }).sort();
  var NAIVE7 = 1 + AUTH7.length, BATCH7 = 2, BIG7 = 100;
  if (NAIVE7 !== 11 || UNIQ7.length !== 4 || BIG7 + 1 !== 101) throw new Error('n-plus-one: data drifted');
  var C7 = { code: {
    q: '{\n  books(first: 10) {\n    title\n    author { name }\n  }\n}',
    books: 'SELECT * FROM books LIMIT 10',
    one: function (id) { return 'SELECT * FROM authors WHERE id = ' + id; },
    batch: 'SELECT * FROM authors\n  WHERE id = ANY([' + UNIQ7.join(', ') + '])',
    calls: AUTH7.map(function (id) { return 'load(' + id + ')'; }),
    uniq: 'batchFn([' + UNIQ7.join(', ') + '])',
    back: 'rows: 3, 1, 4, 2\nids.map(id => byId.get(id))\n→ 1, 2, 3, 4',
    n: function (v) { return String(v); },
    arrow: function (a, b) { return a + ' → ' + b; }
  } };
  var LOG7 = [C7.code.books].concat(AUTH7.map(C7.code.one)).join('\n');
  var LOGB7 = C7.code.books + '\n' + C7.code.batch;
  var CALLS7 = C7.code.calls.slice(0, 5).join(' ') + '\n' + C7.code.calls.slice(5).join(' ');
  var sq7 = AUTH7.map(function (id, i) {
    return '<span class="gql-sq" id="gql7-k' + i + '" style="background:' + TINT[id - 1] + '">' + id + '</span>';
  }).join('');
  var K7 = AUTH7.map(function (v, i) { return 'gql7-k' + i; }).join(' ');
  S.push(G.lesson({
    level: 'adv', id: 'n-plus-one', title: 'N+1問題とDataLoader', pillar: 'パフォーマンス', file: 'authorLoader.js',
    tag: '一覧に1回、さらに<b>項目ごと</b>に1回クエリを送るのがN+1問題です。<b>DataLoader</b>はキーを集め、重複を除き、<b>1回のバッチ</b>でまとめて読み込みます。',
    code: [
      '// Bookshop API · N+1 and DataLoader (fictional data)',
      '// query { books(first: 10) { title author { name } } }',
      'const naive = { Book: {',
      '  author: (book, _, { db }) =>',
      "    db.query('SELECT * FROM authors WHERE id = $1', [book.authorId]),",
      '} };',
      '// 1 query for the books + 10 for the authors = 11',
      '',
      "import DataLoader from 'dataloader';",
      'const context = () => ({',
      '  authorLoader: new DataLoader(async (ids) => {   // one per request',
      '    const rows = await db.query(',
      "      'SELECT * FROM authors WHERE id = ANY($1)', [ids]);",
      '    const byId = new Map(rows.map((r) => [r.id, r]));',
      '    return ids.map((id) => byId.get(id) ?? null); // same order as ids',
      '  }),',
      '});',
      'const resolvers = { Book: {',
      '  author: (book, _, { authorLoader }) => authorLoader.load(book.authorId),',
      '} };',
      '// 10 load() calls → 4 unique ids → 1 query: 2 in total'
    ].join('\n'),
    items: [
      G.wire('gql7-w0', 'M 262 230 L 278 120'), G.wire('gql7-w1', 'M 262 250 L 278 300'), G.wire('gql7-w2', 'M 440 250 L 440 236'),
      G.pre('gql7-q', 20, 14, 240, C7.code.q, 'purple'),
      G.box('gql7-bk', 20, 170, 240, '<div class="gql-hd">books · 1クエリ</div><div>' + sq7 + '</div><div class="gql-sm">数字 = 各本のauthorId</div>', 'blue'),
      G.pre('gql7-log', 280, 14, 320, LOG7, 'gray'),
      G.box('gql7-ct', 620, 14, 160, '<div class="gql-hd">DBクエリ数</div><div class="gql-big" id="gql7-n"></div>' + G.bar('gql7-b', 'red'), 'gray'),
      G.box('gql7-sc', 620, 146, 160, '<div class="gql-hd">1ページあたりのクエリ</div>' + G.row('本10冊', '<span id="gql7-s1"></span>') + G.row('本100冊', '<span id="gql7-s2"></span>'), 'gray'),
      G.box('gql7-dl', 280, 258, 320, '<div class="gql-hd">DataLoader · リクエストごとに1つ</div><div class="gql-pre" id="gql7-keys"></div>', 'purple'),
      G.note('gql7-nt', 620, 258, 160, '', 'amber'),
      G.moral('gql7-moral', 'リクエスト単位でバッチとキャッシュ：11クエリが2つに')
    ],
    parts: K7,
    texts: { 'gql7-logt': esc(C7.code.books), 'gql7-n': C7.code.n(1), 'gql7-keys': '', 'gql7-s1': C7.code.n(NAIVE7), 'gql7-s2': C7.code.n(BIG7 + 1), 'gql7-nt': '' },
    bars: { 'gql7-b': 9 },
    steps: [
      [[1], 'このページは<b>本10冊</b>と、それぞれの著者を求めます。本そのものは<b>1回のクエリ</b>で取れます。ここまでは問題ありません。', { on: 'gql7-q gql7-bk gql7-log gql7-ct' }, 3600],
      [[2, 3, 4, 5], 'Book.authorは<b>本1冊ごとに</b>実行され、そのたびにSQLクエリを送ります。本が10冊なら、クエリも10回増えます。', { add: 'gql7-w0', tone: { 'gql7-ct': 'red', 'gql7-log': 'red' }, text: { 'gql7-logt': esc(LOG7), 'gql7-n': C7.code.n(NAIVE7) }, bar: { 'gql7-b': 100 }, flash: 'gql7-n',
        fx: function (a) { if (!a.instant) { a.send('gql7-bk', 'gql7-log', '×10'); } } }, 4000],
      [[6], 'これが<b>N+1問題</b>です：一覧に1回、項目にN回。著者1に至っては<b>3回</b>も取得しています。', { hot: 'gql7-k0 gql7-k2 gql7-k6' }, 3800],
      [[6], 'ページが大きくなるほど増えます：<b>本100冊</b>なら1リクエストで<b>101クエリ</b>。1つ1つは速くても、合わせるとデータベースに負荷がかかり、接続プールが埋まります。', { add: 'gql7-sc', hot: 'gql7-sc' }, 4200],
      [[8, 9, 10, 17, 18], '解決策は<b>DataLoader</b>です。リゾルバーはクエリを送る代わりに<b>load(authorId)</b>を呼びます。ローダーはこの時点ではキーを集めるだけです。', { add: 'gql7-dl gql7-w1', tone: { 'gql7-log': 'gray' }, text: { 'gql7-logt': esc(C7.code.books), 'gql7-n': C7.code.n(1), 'gql7-keys': esc(CALLS7) }, bar: { 'gql7-b': 9 } }, 4000],
      [[10, 11], '現在のティックが終わると、ローダーはキーをまとめて<b>バッチ関数を1回</b>呼びます。重複は除かれます：10回の呼び出しが<b>4つの一意なID</b>に。', { text: { 'gql7-keys': esc(CALLS7 + '\n→ ' + C7.code.uniq) }, hot: 'gql7-dl', flash: 'gql7-dl' }, 4000],
      [[11, 12], '<b>WHERE id = ANY(...)</b>を使った1つのSQLで4人の著者をすべて読み込みます。ログは11ではなく<b>2クエリ</b>になりました。', { add: 'gql7-w2', tone: { 'gql7-ct': 'green', 'gql7-log': 'green' }, text: { 'gql7-logt': esc(LOGB7), 'gql7-n': C7.code.n(BATCH7), 'gql7-s1': C7.code.arrow(NAIVE7, BATCH7), 'gql7-s2': C7.code.arrow(BIG7 + 1, BATCH7) }, bar: { 'gql7-b': Math.round(BATCH7 / NAIVE7 * 100) }, flash: 'gql7-n',
        fx: function (a) { if (!a.instant) { a.send('gql7-dl', 'gql7-log', '1'); } } }, 4000],
      [[13, 14], 'データベースは行を任意の順序で返します。バッチ関数は結果を<b>キーと同じ順序</b>で返し、見つからないIDにはnullを入れる必要があります。', { add: 'gql7-nt', text: { 'gql7-keys': esc(C7.code.back), 'gql7-nt': '順序を間違えると、本に別の著者が付きます。<b>IDで対応付け</b>ましょう。' } }, 4200],
      [[10, 20], 'ローダーは<b>リクエストごとに</b>コンテキストで作ります。グローバルなローダーだと、あるユーザーのデータをキャッシュして別のユーザーに見せてしまいます。', { add: 'gql7-moral', del: 'gql7-w1 gql7-w2', text: { 'gql7-nt': 'ローダーはリクエストごとに新しく作成：キャッシュはそのリクエストの間だけ有効です。' } }, 3800]
    ]
  }));

  /* ======================= 8. Client cache and normalization ======================= */
  var PRICE8 = [1800, 2400], SALE8 = 1600;
  if (PRICE8[0] - SALE8 !== 200) throw new Error('normalized-cache: data drifted');
  var C8 = { code: {
    resp: '{ "books": [\n  { "__typename": "Book",\n    "id": "b1",\n    "title": "Tea Basics",\n    "price": 1800 },\n  { "__typename": "Book",\n    "id": "b2",\n    "title": "Kyoto on Foot",\n    "price": 2400 }\n] }',
    det: '{ "book": {\n  "__typename": "Book",\n  "id": "b1", "price": 1800,\n  "author": {\n    "__typename": "Author",\n    "id": "a1", "name": "Mei Ono" }\n} }',
    mut: '{ "setPrice": {\n  "__typename": "Book",\n  "id": "b1",\n  "price": 1600\n} }',
    mutNoId: '{ "setPrice": {\n  "price": 1600\n} }',
    root: 'ROOT_QUERY', b1: 'Book:b1', b2: 'Book:b2', a1: 'Author:a1',
    rootV: ['books → [ref Book:b1, ref Book:b2]', 'book({"id":"b1"}) → ref Book:b1'],
    b1V: function (p, au) { return 'title: "Tea Basics" · price: ' + p + (au ? '\nauthor → ref Author:a1' : ''); },
    b2V: 'title: "Kyoto on Foot" · price: 2400',
    a1V: 'name: "Mei Ono"',
    yen: function (v) { return '¥' + v.toLocaleString('en-US'); },
    n: function (v) { return String(v); }
  } };
  var row8 = function (k, key) { return '<div class="gql-ce" id="gql8-c' + k + '"><b class="gql-mono">' + key + '</b><div class="gql-pre" id="gql8-c' + k + 'v"></div></div>'; };
  var BASE8 = { 'gql8-c0v': esc(C8.code.rootV[0]), 'gql8-c1v': esc(C8.code.b1V(PRICE8[0])), 'gql8-c2v': esc(C8.code.b2V), 'gql8-c3v': esc(C8.code.a1V) };
  S.push(G.lesson({
    level: 'adv', id: 'normalized-cache', title: 'クライアントキャッシュと正規化', pillar: 'キャッシュ', file: 'apolloCache.js',
    tag: 'GraphQLのクライアントキャッシュは、レスポンスを<b>__typename + id</b>をキーにしたオブジェクトに分けて保存します。すべての画面が同じコピーを読むので、1回の更新が全画面に届きます。',
    code: [
      '// Bookshop web app · normalized cache (fictional data)',
      "import { ApolloClient, InMemoryCache, gql } from '@apollo/client';",
      '',
      'const client = new ApolloClient({',
      "  uri: '/graphql',",
      '  cache: new InMemoryCache(),        // key = __typename:id, e.g. Book:b1',
      '});',
      '',
      'const LIST = gql`{ books { id title price } }`;',
      'const DETAIL = gql`query Detail($id: ID!) {',
      '  book(id: $id) { id price author { id name } } }`;',
      '',
      'await client.query({ query: LIST });                              // network',
      "await client.query({ query: DETAIL, variables: { id: 'b1' } });  // network, merges into Book:b1",
      "await client.query({ query: DETAIL, variables: { id: 'b1' } });  // cache-first: no request",
      '',
      'await client.mutate({ mutation: gql`mutation {',
      '  setPrice(id: "b1", price: 1600) { id price } }` });',
      '// payload has __typename + id → Book:b1 updated, both screens re-render'
    ].join('\n'),
    items: [
      G.wire('gql8-w1', 'M 492 40 L 518 40'),
      G.wire('gql8-w2', 'M 518 230 C 470 300 300 330 222 320'),
      G.box('gql8-s1', 20, 14, 200, '<div class="gql-hd">一覧画面</div>' + G.row('Tea Basics', '<span id="gql8-p1"></span>') + G.row('Kyoto on Foot', '<span id="gql8-p2"></span>'), 'blue'),
      G.box('gql8-s2', 20, 262, 200, '<div class="gql-hd">詳細画面 · b1</div>' + G.row('Tea Basics', '<span id="gql8-p3"></span>') + G.row('著者', 'Mei Ono'), 'blue'),
      G.pre('gql8-r', 270, 14, 220, C8.code.resp, 'purple'),
      G.box('gql8-c', 520, 14, 260, '<div class="gql-hd">InMemoryCache</div>' + row8(0, C8.code.root) + row8(1, C8.code.b1) + row8(2, C8.code.b2) + row8(3, C8.code.a1), 'gray'),
      G.box('gql8-net', 20, 140, 200, G.row('ネットワークリクエスト', '<span id="gql8-n"></span>'), 'gray'),
      G.note('gql8-nt', 270, 300, 230, '', 'amber'),
      G.moral('gql8-moral', '1オブジェクトに1エントリ、すべての画面が最新に')
    ],
    parts: 'gql8-c0 gql8-c1 gql8-c2 gql8-c3',
    texts: { 'gql8-rt': esc(C8.code.resp), 'gql8-c0v': BASE8['gql8-c0v'], 'gql8-c1v': BASE8['gql8-c1v'], 'gql8-c2v': BASE8['gql8-c2v'], 'gql8-c3v': '',
      'gql8-p1': C8.code.yen(PRICE8[0]), 'gql8-p2': C8.code.yen(PRICE8[1]), 'gql8-p3': C8.code.yen(PRICE8[0]), 'gql8-n': C8.code.n(1), 'gql8-nt': '' },
    steps: [
      [[8, 12], '一覧画面がクエリを実行します。レスポンスは<b>ツリー</b>です：books配列に2つのBookオブジェクトがあり、それぞれ__typenameとidを持ちます。', { on: 'gql8-r gql8-net', hot: 'gql8-r' }, 3800],
      [[5], 'キャッシュはこれを<b>正規化</b>します：各オブジェクトは<b>__typename:id</b>をキーにした平らなエントリになります。一覧自体は<b>参照</b>だけを持ちます。', { add: 'gql8-c gql8-w1', hot: 'gql8-c1 gql8-c2' }, 4000],
      [[12], '一覧画面はキャッシュから読んで表示します。ここまでのネットワークリクエストは1回です。', { add: 'gql8-s1', hot: 'gql8-s1', fx: function (a) { if (!a.instant) a.send('gql8-c', 'gql8-s1', 'Book:b1'); } }, 3400],
      [[9, 10, 13], '本b1を開くと詳細クエリが実行されます。そのBook:b1は二重に保存されず<b>同じエントリにマージ</b>され、Author:a1が追加されます。', { add: 'gql8-s2', text: { 'gql8-rt': esc(C8.code.det), 'gql8-n': C8.code.n(2), 'gql8-c0v': esc(C8.code.rootV.join('\n')), 'gql8-c1v': esc(C8.code.b1V(PRICE8[0], true)), 'gql8-c3v': esc(C8.code.a1V) }, hot: 'gql8-c1 gql8-c3' }, 4200],
      [[14], 'もう一度b1を開くと、既定の<b>cache-first</b>ポリシーがすべてのフィールドをキャッシュ内に見つけるので、<b>リクエストはありません</b>。2回のままです。', { hot: 'gql8-net', flash: 'gql8-net' }, 3600],
      [[16, 17, 18], 'セールです：setPriceは<b>idを含めて</b>本を返します。キャッシュがBook:b1を更新し、再取得なしで<b>両方の画面</b>が¥1,600を表示します。', { add: 'gql8-w2', tone: { 'gql8-s1': 'green', 'gql8-s2': 'green' }, text: { 'gql8-rt': esc(C8.code.mut), 'gql8-n': C8.code.n(3), 'gql8-c1v': esc(C8.code.b1V(SALE8, true)), 'gql8-p1': C8.code.yen(SALE8), 'gql8-p3': C8.code.yen(SALE8) }, hot: 'gql8-c1', flash: 'gql8-p1 gql8-p3' }, 4200],
      [[17], 'ペイロードからidを外すと、キャッシュはどのオブジェクトが変わったのか判断できません。画面は<b>¥1,800</b>のまま：古いデータです。', { del: 'gql8-w2', tone: { 'gql8-s1': 'red', 'gql8-s2': 'red', 'gql8-r': 'red' }, text: { 'gql8-rt': esc(C8.code.mutNoId), 'gql8-n': C8.code.n(3), 'gql8-c1v': esc(C8.code.b1V(PRICE8[0], true)), 'gql8-p1': C8.code.yen(PRICE8[0]), 'gql8-p3': C8.code.yen(PRICE8[0]) }, hot: 'gql8-r' }, 4000],
      [[8], 'もう1つの穴は一覧です：<b>作成</b>のあと、新しい本がどの一覧に入るべきかキャッシュには分かりません。自分で更新するか、再取得します。', { add: 'gql8-nt', tone: { 'gql8-s1': 'blue', 'gql8-s2': 'blue', 'gql8-r': 'purple' }, text: { 'gql8-rt': esc(C8.code.mut), 'gql8-c1v': esc(C8.code.b1V(SALE8, true)), 'gql8-p1': C8.code.yen(SALE8), 'gql8-p3': C8.code.yen(SALE8), 'gql8-nt': '新しい項目？ <b>cache.modify</b>を使うか、一覧を再取得します。' } }, 4000],
      [[5, 18], '必ず<b>id</b>を選択しましょう（__typenameはクライアントが追加します）。そうすればキャッシュはすべての画面の唯一の正しい情報源になります。', { add: 'gql8-moral', del: 'gql8-nt' }, 3600]
    ]
  }));

  /* ======================= 9. HTTP caching and persisted queries ======================= */
  var REQ9 = 1000, ORIGIN9 = 1, MAXAGE9 = 60;
  var HIT9 = Math.round((REQ9 - ORIGIN9) / REQ9 * 1000) / 10;
  if (HIT9 !== 99.9 || MAXAGE9 !== 60) throw new Error('persisted-queries: data drifted');
  var C9 = { code: {
    post: 'POST /graphql\n{ "query": "query TopSellers {\n  topSellers(first: 5) {\n    id name price } }" }',
    hash: 'sha256(query) = 9f2c41…e07a',
    get: 'GET /graphql?extensions=\n{"persistedQuery":{"version":1,\n "sha256Hash":"9f2c41…e07a"}}',
    nf: '{ "errors": [{\n  "message":\n    "PersistedQueryNotFound" }] }',
    retry: 'GET …&query=query TopSellers…\n(hash + text, sent once)',
    ok: '{ "data": { "topSellers": … } }\nCache-Control: public, max-age=' + MAXAGE9,
    store: '9f2c41…e07a\n→ TopSellers',
    miss: 'MISS → origin', hit: 'HIT · served from edge', pass: 'POST → pass through',
    pct: function (v) { return v + '%'; }, n: function (v) { return v.toLocaleString('en-US'); }
  } };
  S.push(G.lesson({
    level: 'adv', id: 'persisted-queries', title: 'HTTPキャッシュと永続化クエリ', pillar: 'キャッシュ', file: 'persisted.js',
    tag: 'CDNはPOSTリクエストをキャッシュできません。<b>永続化クエリ</b>はクエリ本文を<b>ハッシュ</b>に置き換えるので、読み取りを<b>GET</b>で送り、エッジでキャッシュできます。',
    code: [
      '// Tea shop web · persisted queries over GET (fictional)',
      'const TOP = `query TopSellers { topSellers(first: 5) { id name price } }`;',
      'const hash = await sha256Hex(TOP);                // 64 hex characters',
      '',
      '// 1) send only the hash, as a GET request (cacheable)',
      "let url = '/graphql?extensions=' + encodeURIComponent(JSON.stringify({",
      '  persistedQuery: { version: 1, sha256Hash: hash } }));',
      'let body = await (await fetch(url)).json();',
      '',
      '// 2) first time only: the server does not know the hash yet',
      "if (body.errors?.[0]?.message === 'PersistedQueryNotFound') {",
      "  url += '&query=' + encodeURIComponent(TOP);",
      '  body = await (await fetch(url)).json();       // server stores hash → text',
      '}',
      '',
      '// server header for public data:  Cache-Control: public, max-age=60',
      '// personal data (cart, account):  Cache-Control: private, no-store',
      '// mutations: always POST, never cached'
    ].join('\n'),
    items: [
      G.wire('gql9-w0', 'M 182 60 L 318 60'), G.wire('gql9-w1', 'M 462 60 L 598 60'),
      G.box('gql9-cl', 20, 20, 160, '<div class="gql-hd">ブラウザ</div><div class="gql-sm">売れ筋ウィジェット</div>', 'blue'),
      G.box('gql9-cdn', 320, 20, 140, '<div class="gql-hd">CDNエッジ</div><div class="gql-sm" id="gql9-cdnt"></div>', 'gray'),
      G.box('gql9-sv', 600, 20, 180, '<div class="gql-hd">GraphQLサーバー</div><div class="gql-sm">永続化クエリの保存先</div><div class="gql-pre" id="gql9-st"></div>', 'gray'),
      G.pre('gql9-rq', 20, 130, 370, C9.code.post, 'purple'),
      G.pre('gql9-rs', 410, 130, 370, '', 'green'),
      G.chip('gql9-h', 20, 244, esc(C9.code.hash), 'amber'),
      G.box('gql9-hit', 410, 236, 370, '<div class="gql-hd">1分間に1,000リクエスト</div>' + G.row('CDNが応答', '<span id="gql9-c1"></span>') + G.bar('gql9-b0', 'green') + G.row('サーバーに到達', C9.code.n(ORIGIN9)) + G.bar('gql9-b1', 'red'), 'gray'),
      G.note('gql9-nt', 20, 290, 370, '', 'amber'),
      G.moral('gql9-moral', 'クエリをハッシュ化し、読み取りはGETで送り、エッジにキャッシュさせる')
    ],
    texts: { 'gql9-cdnt': esc(C9.code.pass), 'gql9-st': '', 'gql9-rqt': esc(C9.code.post), 'gql9-rst': '', 'gql9-c1': C9.code.n(REQ9 - ORIGIN9), 'gql9-nt': '' },
    bars: { 'gql9-b0': 0, 'gql9-b1': 0 },
    steps: [
      [[1], '通常のGraphQLの読み取りは、本文にクエリを入れた<b>POST</b>です。キャッシュやCDNはPOSTリクエストをそのまま通します。', { on: 'gql9-cl gql9-cdn gql9-sv gql9-rq gql9-w0 gql9-w1', tone: { 'gql9-w0': 'red', 'gql9-w1': 'red' },
        fx: function (a) { if (!a.instant) a.send('gql9-cl', 'gql9-sv', 'POST'); } }, 3800],
      [[2], 'アプリはクエリ本文を<b>SHA-256</b>でハッシュ化します。64文字のハッシュが、長さに関係なくクエリを表す名前になります。', { add: 'gql9-h', hot: 'gql9-h' }, 3600],
      [[4, 5, 6, 7], '今度は<b>ハッシュだけ</b>をGETで送ります。初回はサーバーがそれを知らないので、<b>PersistedQueryNotFound</b>を返します。', { tone: { 'gql9-w0': 'amber', 'gql9-w1': 'amber', 'gql9-rs': 'red' }, add: 'gql9-rs', text: { 'gql9-rqt': esc(C9.code.get), 'gql9-rst': esc(C9.code.nf), 'gql9-cdnt': esc(C9.code.miss) } }, 4000],
      [[9, 10, 11, 12], 'クライアントはハッシュと本文をつけて<b>1回だけ</b>再送します。サーバーはハッシュが一致するか確認して保存し、<b>Cache-Control</b>ヘッダー付きで応答します。', { tone: { 'gql9-rs': 'green' }, text: { 'gql9-rqt': esc(C9.code.retry), 'gql9-rst': esc(C9.code.ok), 'gql9-st': esc(C9.code.store) }, hot: 'gql9-sv' }, 4200],
      [[4, 5, 6, 7], '以後、訪問者は全員同じ短いGETを送ります。CDNは応答を<b>60秒</b>保存し、エッジから返します。', { tone: { 'gql9-w0': 'green', 'gql9-w1': 'gray', 'gql9-cdn': 'green' }, text: { 'gql9-rqt': esc(C9.code.get), 'gql9-cdnt': esc(C9.code.hit) },
        fx: function (a) { if (!a.instant) a.send('gql9-cdn', 'gql9-cl', 'HIT'); } }, 4000],
      [[15], '混雑した1分間に<b>1,000リクエスト</b>が届き、サーバーに届くのは<b>1</b>件だけ：売れ筋ウィジェットのヒット率は99.9%です。', { add: 'gql9-hit', bar: { 'gql9-b0': 100, 'gql9-b1': 1 }, hot: 'gql9-hit' }, 4000],
      [[16, 17], 'キャッシュするのは<b>全員に同じもの</b>だけです。カートやアカウントの応答にはprivate, no-storeが必要で、ミューテーションは常にPOSTのままです。', { add: 'gql9-nt', text: { 'gql9-nt': '<b>public</b>：売れ筋、価格。<br><b>private, no-store</b>：カート、注文、プロフィール。' } }, 4000],
      [[2], 'さらに進めると、<b>trusted documents</b>はビルド時にすべてのクエリを登録し、サーバーは知らないクエリを拒否します。', { tone: { 'gql9-sv': 'purple' }, text: { 'gql9-nt': '許可リスト：未知のクエリ本文 → <b>拒否</b>。攻撃者は独自のクエリを送れません。' } }, 4000],
      [[1, 15], 'ハッシュでクエリは短くなり、キャッシュできます。何をキャッシュするかは慎重に選びましょう。', { add: 'gql9-moral', del: 'gql9-nt' }, 3600]
    ]
  }));

  /* ======================= 10. Depth, cost and pagination ======================= */
  var FIRST10 = 50;
  var LV10 = [['books', FIRST10], ['author', FIRST10], ['books', FIRST10 * FIRST10], ['author', FIRST10 * FIRST10], ['books', FIRST10 * FIRST10 * FIRST10]];
  var SUM10 = LV10.reduce(function (s, r) { return s + r[1]; }, 0);
  var MAXD10 = 5, MAXC10 = 1000, MAXF10 = 100, WIDE10 = 5000, PAGE10 = 20, SAFE10 = PAGE10 * 2, HOUR10 = 5000;
  if (SUM10 !== 130100 || LV10.length + 1 !== 6 || SAFE10 !== 40 || HOUR10 / SAFE10 !== 125) throw new Error('query-cost: data drifted');
  var C10 = { code: {
    evil: '{ books(first: 50) {\n    author {\n      books(first: 50) {\n        author {\n          books(first: 50) {\n            title\n} } } } } }',
    wide: '{ books(first: 5000) {\n    title\n} }',
    page: 'query Shelf($after: String) {\n  books(first: 20, after: $after) {\n    edges {\n      cursor\n      node { title author { name } }\n    }\n    pageInfo { endCursor hasNextPage }\n  }\n}',
    next: 'variables: {\n  "after": "Y3Vyc29yOjIw"\n}\n→ books 21–40',
    n: function (v) { return v.toLocaleString('en-US'); },
    depth: function (d) { return 'depth ' + d + ' > max ' + MAXD10; },
    cost: function (c) { return 'cost ' + c.toLocaleString('en-US') + ' > max ' + MAXC10.toLocaleString('en-US'); },
    okc: 'cost 20 + 20 = 40 ✓'
  } };
  var lvRow10 = function (r, i) {
    return '<div class="gql-row"><i class="gql-mono">' + (i + 1) + ' · ' + r[0] + '</i><b id="gql10-v' + i + '">' + C10.code.n(r[1]) + '</b></div>' +
      G.bar('gql10-b' + i, i === 4 ? 'red' : 'amber');
  };
  var BAR10 = {}, BAR0 = {};
  LV10.forEach(function (r, i) { BAR10['gql10-b' + i] = Math.max(2, Math.round(r[1] / LV10[4][1] * 100)); BAR0['gql10-b' + i] = 0; });
  S.push(G.lesson({
    level: 'adv', id: 'query-cost', title: '制限：深さ、コスト、ページネーション', pillar: 'セキュリティ', file: 'limits.js',
    tag: 'クエリを書くのはクライアントなので、1つのリクエストで<b>何百万ものオブジェクト</b>を求めることもできます。深さ制限、<b>コスト分析</b>、上限付きの<b>カーソルページネーション</b>がサーバーを守ります。',
    code: [
      '// Bookshop API · query limits (fictional numbers)',
      '// schema: Book.author → Author, Author.books → [Book] (a cycle)',
      'const rules = [',
      '  depthLimit(5),                     // deeper queries fail validation',
      '  costLimit({',
      '    max: 1000,                       // points per query',
      '    estimate: (args) => args.first,  // a list returns up to first objects',
      '  }),',
      '];',
      '',
      'const typeDefs = `',
      '  type Query {',
      '    books(first: Int = 20, after: String): BookConnection!',
      '  }',
      '  type BookConnection { edges: [BookEdge!]!  pageInfo: PageInfo! }',
      '  type BookEdge { cursor: String!  node: Book! }',
      '  type PageInfo { endCursor: String  hasNextPage: Boolean! }',
      '`;',
      '// resolver: if (args.first > 100) throw new Error("first must be ≤ 100")',
      '// rate limit: 5,000 points per client per hour'
    ].join('\n'),
    items: [
      G.wire('gql10-w0', 'M 326 120 L 338 120'),
      G.pre('gql10-q', 20, 14, 304, C10.code.evil, 'purple'),
      G.box('gql10-tr', 340, 14, 250, '<div class="gql-hd">各階層のオブジェクト数</div>' + LV10.map(lvRow10).join('') +
        G.row('合計', '<span id="gql10-tot">' + C10.code.n(SUM10) + '</span>'), 'gray'),
      G.box('gql10-gate', 610, 14, 170, '<div class="gql-hd">検証</div><div class="gql-sm" id="gql10-gt"></div>', 'gray'),
      G.box('gql10-pg', 340, 14, 250, '<div class="gql-hd">20件ずつのページ</div><div id="gql10-pgs"></div><div class="gql-sm" id="gql10-pgt"></div>', 'blue'),
      G.pre('gql10-nx', 340, 130, 250, C10.code.next, 'green'),
      G.box('gql10-rl', 610, 268, 170, '<div class="gql-hd">レート制限</div>' + G.row('1時間あたり', C10.code.n(HOUR10)) + G.row('1ページあたり', SAFE10) + G.row('ページ数', HOUR10 / SAFE10), 'amber'),
      G.note('gql10-nt', 20, 300, 300, '', 'amber'),
      G.moral('gql10-moral', 'クエリの大きさは信用しない：深さ、コスト、ページサイズを制限する')
    ],
    texts: { 'gql10-qt': esc(C10.code.evil), 'gql10-gt': '', 'gql10-pgs': '', 'gql10-pgt': '', 'gql10-nt': '' },
    bars: BAR0,
    steps: [
      [[1], 'Book.authorとAuthor.booksは互いを指しているので、クライアントは<b>際限なく</b>入れ子にできます。このクエリはたった7行です。', { on: 'gql10-q' }, 3800],
      [[1], '階層ごとにオブジェクトを数えます：本50冊、著者50人、次に<b>2,500</b>、2,500、そして最下層で本<b>125,000</b>冊。', { add: 'gql10-tr gql10-w0', bar: BAR10, tone: { 'gql10-tr': 'red' } }, 4000],
      [[1], '小さな1リクエストから合計<b>130,100オブジェクト</b>。いくつか並列に送れば、データベースは全員にとって手一杯になります：安上がりなサービス妨害です。', { hot: 'gql10-tr', flash: 'gql10-tot' }, 4000],
      [[2, 3], '<b>深さ制限</b>は、リゾルバーが動く前の検証の段階でこれを拒否します：このクエリは深さ6で、上限は5です。', { add: 'gql10-gate', tone: { 'gql10-gate': 'red' }, text: { 'gql10-gt': esc(C10.code.depth(LV10.length + 1)) }, flash: 'gql10-gate' }, 4000],
      [[3], '深さだけでは足りません。<b>books(first: 5000)</b>は深さ2しかないのに、一度に5,000行を求めます。', { del: 'gql10-tr gql10-w0', tone: { 'gql10-gate': 'green', 'gql10-q': 'amber' }, text: { 'gql10-qt': esc(C10.code.wide), 'gql10-gt': '深さ 2 ✓' } }, 3800],
      [[4, 5, 6, 18], '<b>コスト分析</b>は、各リストのページサイズから、クエリが返しうるオブジェクト数を見積もります。5,000は上限の1,000を超えており、そもそもfirstは100までに制限されています。', { tone: { 'gql10-gate': 'red' }, text: { 'gql10-gt': esc(C10.code.cost(WIDE10)) }, hot: 'gql10-gate' }, 4000],
      [[11, 12, 13, 14, 15, 16], 'リストはページ単位で読みます。<b>コネクション</b>パターンはedges（cursor + node）と<b>pageInfo</b>を返します。本20冊と著者20人まで：コストは40です。', { add: 'gql10-pg', tone: { 'gql10-gate': 'green', 'gql10-q': 'purple' }, text: { 'gql10-qt': esc(C10.code.page), 'gql10-gt': esc(C10.code.okc),
        'gql10-pgs': '<span class="gql-tag" style="--c:var(--green)">1–20</span>', 'gql10-pgt': 'hasNextPage: true' } }, 4200],
      [[12, 16], '次のページは<b>endCursor</b>をafterとして渡します。オフセットと違い、カーソルは新しい本が追加されても行を飛ばしたり重複させたりしません。', { add: 'gql10-nx', text: { 'gql10-pgs': '<span class="gql-tag" style="--c:var(--green)">1–20</span> <span class="gql-tag" style="--c:var(--blue)">21–40</span>' } }, 4000],
      [[19], '<b>ポイント制のレート制限</b>で仕上げます：1時間5,000ポイントなら、このようなページは<b>125ページ</b>読めますが、巨大なクエリ1つは送れません。', { add: 'gql10-rl gql10-moral', hot: 'gql10-rl' }, 4000]
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n-plus-one': {
      facts: [['N+1', '一覧に1回、項目ごとに1回のクエリ：一覧が大きいほど増える'],
        ['DataLoader', '同じティック内のload(key)呼び出しをバッチにまとめ、リクエスト単位でキャッシュする小さなライブラリ'],
        ['バッチ関数', 'キーの配列を受け取り、同じ順序・同じ長さの値のPromiseを返す'],
        ['リクエスト単位のキャッシュ', '1つのリクエストで同じキーを2回求めても、読み込みは1回']],
      pitfalls: ['グローバルなDataLoaderを1つだけ作ること。キャッシュがリクエストより長く残り、ユーザー間でデータが漏れることがあります。',
        'バッチの結果をキーの順ではなくデータベースの順で返すこと：本に別の著者が付いてしまいます。',
        'N+1をSQLだけで直そうとすること。他のサービスへのRESTやgRPC呼び出しでも同じパターンが起きます。'],
      uses: ['項目ごとに関連オブジェクトが必要なリストフィールド全般：本の著者、注文明細の商品など。', 'ユーザーサービスを呼ぶBFF：バッチエンドポイントとDataLoaderで、50回のHTTP呼び出しが1回になります。'],
      interview: [{ q: 'GraphQLのN+1問題とは何ですか？', a: 'リストのリゾルバーがN件を返し、子のリゾルバーが項目ごとに1回ずつ動いて、1 + N回のデータ呼び出しになることです。バッチ化、多くはDataLoaderで解決します。' },
        { q: 'DataLoaderをリクエストごとに作るべきなのはなぜですか？', a: 'そのキャッシュは1つのリクエストの間だけ使う前提だからです。リクエスト間で共有すると古いデータを返し、あるユーザーのデータを別のユーザーに見せるおそれがあります。' }]
    },
    'normalized-cache': {
      facts: [['正規化', '各オブジェクトを型とidをキーにして1回だけ保存し、オブジェクト同士は参照でつなぐこと'],
        ['キャッシュキー', '既定では__typename:id。例：Book:b1'],
        ['cache-first', '既定のフェッチポリシー：すべてのフィールドがあればキャッシュを使い、なければネットワークへ'],
        ['cache.modify', 'キャッシュ済みのフィールドを直接編集する。例：一覧に新しい項目を追加する']],
      pitfalls: ['idを選択しないこと。オブジェクトを正規化できず、更新が他の画面に届きません。',
        '作成のあと一覧が自動で更新されると期待すること。キャッシュは新しいオブジェクトがどこに入るか知りません。',
        '在庫や残高のように新しさが必要なデータにcache-firstを使うこと。そこではnetwork-onlyか短い間隔のポーリングを使います。'],
      uses: ['一覧、詳細ページ、ヘッダーのバッジが同じオブジェクトを表示するシングルページアプリ。', '楽観的UI：サーバーが応答する前に、予想される結果をキャッシュに書き込む。'],
      interview: [{ q: '正規化キャッシュは、1回のミューテーションで2つの画面をどう更新しますか？', a: 'ミューテーションのペイロードに__typenameとidが含まれるので、キャッシュは1つのエントリを見つけてフィールドを更新し、それを参照するすべてのクエリが再描画されます。' },
        { q: 'network-onlyを選ぶのはどんなときですか？', a: 'データが頻繁に変わるときや、今この瞬間に正しくなければならないとき。在庫、決済時の価格、権限などです。' }]
    },
    'persisted-queries': {
      facts: [['APQ', '自動永続化クエリ：クライアントはSHA-256ハッシュを送り、サーバーに求められたときだけ全文を送る'],
        ['PersistedQueryNotFound', 'サーバーがまだそのハッシュを知らないときに返すエラー'],
        ['読み取りはGET', 'GraphQL over HTTPではクエリをGETで送れる。ミューテーションにGETを使ってはならない'],
        ['Trusted documents（信頼済みドキュメント）', 'ビルド時に登録したクエリの許可リスト。それ以外は拒否される']],
      pitfalls: ['ユーザーごとに異なる応答（カート、アカウント）を共有CDNにキャッシュすること。',
        '言語など、応答を変える変数やヘッダーでキャッシュを分け忘れること。',
        'ミューテーションにGETを許すこと。リンクや画像タグでデータが変更されてしまいます。'],
      uses: ['商品一覧、ランキング、ニュースフィードなど、どの訪問者にも同じ内容。', '決まったクエリのセットを同梱して出荷し、サーバーをそれだけに限定するモバイルアプリ。'],
      interview: [{ q: 'GraphQLがRESTよりHTTP層でキャッシュしにくいのはなぜですか？', a: '読み取りは通常1つのURLへのPOSTで送られ、HTTPキャッシュはメソッドとURLをキーにするからです。GETで送る永続化クエリなら、各クエリに安定したキャッシュ可能なURLが付きます。' },
        { q: 'APQとtrusted documentsの違いは何ですか？', a: 'APQは、初めて見たクエリを何でも登録します。主な目的は通信量の節約です。trusted documentsは事前に登録されたクエリだけを受け付けるので、未知のクエリも防げます。' }]
    },
    'query-cost': {
      facts: [['深さ制限', 'フィールドの入れ子の最大数。検証の段階でチェックされる'],
        ['コスト分析', 'クエリごとの作業量の見積もり。例：返しうるオブジェクト数'],
        ['コネクション', 'ページネーションのパターン：cursorとnodeを持つedges、そしてpageInfo'],
        ['カーソル', '一覧の中の位置を示す不透明な目印。base64が多い。クライアントはafterとして返す']],
      pitfalls: ['ページサイズの上限なしでリストを許すこと。first: 100000も1リクエストです。',
        '深さ制限だけを使うこと。浅くて幅の広いクエリも同じくらい高くつきます。',
        '非公開APIなのに本番でイントロスペクションや詳細なエラーを公開したままにすること。攻撃者に構造を知る手がかりを与えます。'],
      uses: ['クライアントごとに1時間あたりのポイント予算を課す公開API。', 'first/afterとhasNextPageで作るアプリの無限スクロール。'],
      interview: [{ q: '高コストなクエリからGraphQLサーバーをどう守りますか？', a: '実行前に深さと見積もりコストを検証し、ページサイズに上限を設け、タイムアウトを付け、コストでレート制限し、自社アプリにはtrusted documentsだけを受け付けます。' },
        { q: 'オフセットではなくカーソルページネーションを使うのはなぜですか？', a: 'カーソルは位置を示すので、挿入や削除でページがずれません。オフセットは行を飛ばしたり重複させたりし、深いページでは遅くなります。' }]
    }
  });
})();
