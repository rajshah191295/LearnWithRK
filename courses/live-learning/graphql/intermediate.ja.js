/* GraphQL track: Intermediate lessons (level 'mid'). Uses the stage kit window.GQL from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (GQL.lesson folds the step table), so jumping lands on the
 * same picture as playback. Every class and id starts with gql. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var G = window.GQL, esc = G.esc, I = LL.item;
  var S = [];

  /* ======================= 4. Mutations and input types ======================= */
  var STOCK4 = 5, Q4 = [2, 4];
  var AFTER4 = STOCK4 - Q4[0];
  if (AFTER4 !== 3 || !(Q4[1] > AFTER4)) throw new Error('mutations: data drifted');
  var C4 = { code: {
    m: function (q) { return 'mutation PlaceOrder {\n  createOrder(input: {\n    productId: "p7"\n    quantity: ' + q + '\n  }) {\n    order { id status }\n    product { stock }\n    userErrors { field message }\n  }\n}'; },
    input: 'input CreateOrderInput {\n  productId: ID!\n  quantity: Int!\n}',
    bad: 'Int cannot represent non-integer\nvalue: "two"',
    ok: function (q) { return 'quantity: ' + q + ' is an Int ✓'; },
    res: 'createOrder(_, { input })',
    r1: '{ "data": { "createOrder": {\n  "order": { "id": "o-981",\n             "status": "PLACED" },\n  "product": { "stock": ' + AFTER4 + ' },\n  "userErrors": []\n} } }',
    r2: '{ "data": { "createOrder": {\n  "order": null,\n  "product": { "stock": ' + AFTER4 + ' },\n  "userErrors": [{\n    "field": ["quantity"],\n    "message": "Only ' + AFTER4 + ' left"\n  }]\n} } }',
    row: 'p7 · Tea set', m1: '① createOrder', m2: '② applyCoupon',
    stock: function (n) { return String(n); }
  } };
  S.push(G.lesson({
    level: 'mid', id: 'mutations', title: 'ミューテーションと入力型', pillar: 'ミューテーション', file: 'createOrder.js',
    tag: '<b>ミューテーション</b>はデータを変更し、<b>ペイロード</b>を返します：新しい状態と、ユーザーが直せる問題を表す<b>userErrors</b>です。',
    code: [
      '// Tea shop API · createOrder (fictional data)',
      'const typeDefs = `',
      '  input CreateOrderInput { productId: ID!  quantity: Int! }',
      '  type UserError { field: [String!]  message: String! }',
      '  type CreateOrderPayload {',
      '    order: Order',
      '    product: Product',
      '    userErrors: [UserError!]!',
      '  }',
      '  type Mutation {',
      '    createOrder(input: CreateOrderInput!): CreateOrderPayload!',
      '  }`;',
      '',
      'const resolvers = { Mutation: {',
      '  async createOrder(_, { input }, { db }) {',
      '    const p = await db.products.get(input.productId);',
      '    if (p.stock < input.quantity) {',
      '      return { order: null, product: p,',
      "        userErrors: [{ field: ['quantity'], message: `Only ${p.stock} left` }] };",
      '    }',
      '    p.stock -= input.quantity;                 // 5 → 3',
      '    const order = await db.orders.create(input);',
      '    return { order, product: p, userErrors: [] };',
      '  },',
      '} };'
    ].join('\n'),
    items: [
      G.wire('gql4-w0', 'M 272 70 L 318 52'), G.wire('gql4-w1', 'M 395 76 L 395 118'), G.wire('gql4-w2', 'M 395 182 L 395 236'),
      G.wire('gql4-w3', 'M 492 150 L 528 110'),
      G.pre('gql4-cl', 20, 16, 250, C4.code.m(Q4[0]), 'blue'),
      G.pre('gql4-in', 20, 262, 250, C4.code.input, 'purple'),
      G.box('gql4-va', 320, 22, 170, '<div class="gql-hd">検証</div><div class="gql-sm" id="gql4-vat"></div>', 'gray'),
      G.box('gql4-re', 300, 120, 192, '<div class="gql-hd">リゾルバー</div><div class="gql-pre">' + esc(C4.code.res) + '</div>', 'gray'),
      G.box('gql4-db', 300, 238, 192, '<div class="gql-hd">products table</div>' + G.row(esc(C4.code.row), '') + G.row('在庫', '<span id="gql4-stk"></span>'), 'gray'),
      G.pre('gql4-py', 530, 16, 250, '', 'green'),
      G.note('gql4-nt', 530, 216, 250, '', 'amber'),
      G.chip('gql4-m1', 530, 318, esc(C4.code.m1), 'blue'), G.chip('gql4-m2', 668, 318, esc(C4.code.m2), 'blue'),
      G.moral('gql4-moral', 'ミューテーションはデータを変え、変わったものを返す')
    ],
    texts: { 'gql4-clt': esc(C4.code.m(Q4[0])), 'gql4-vat': '', 'gql4-stk': C4.code.stock(STOCK4), 'gql4-pyt': '', 'gql4-nt': '' },
    steps: [
      [[9, 10, 11], '<b>ミューテーション</b>はデータを変更するオペレーションです。そのフィールドはQueryと並ぶ<b>Mutation</b>ルート型にあります。', { on: 'gql4-cl gql4-db' }, 3600],
      [[2], '書き込みの引数は<b>入力型</b>にまとめます。入力型が持てるのはスカラー、enum、他の入力型だけで、出力型は持てません。', { add: 'gql4-in', hot: 'gql4-in' }, 3800],
      [[2], 'リクエストはまずスキーマに照らして確認されます。quantity: "two"はIntではないので、<b>リゾルバーが動く前に拒否</b>されます。', { add: 'gql4-va gql4-w0', tone: { 'gql4-va': 'red' }, text: { 'gql4-clt': esc(C4.code.m('"two"')), 'gql4-vat': esc(C4.code.bad) }, flash: 'gql4-va' }, 4000],
      [[14, 15, 20, 21], 'quantity: 2なら通ります。<b>リゾルバー</b>は商品p7を読み込み、在庫から2を引いて注文を作ります：在庫は<b>5から3</b>になります。', { add: 'gql4-re gql4-w1 gql4-w2', tone: { 'gql4-va': 'green', 'gql4-re': 'blue', 'gql4-db': 'blue' }, text: { 'gql4-clt': esc(C4.code.m(Q4[0])), 'gql4-vat': esc(C4.code.ok(Q4[0])), 'gql4-stk': C4.code.stock(AFTER4) }, flash: 'gql4-stk' }, 4000],
      [[4, 5, 6, 7, 22], 'ミューテーションは<b>ペイロード</b>を返します。product { stock }を求めているので、アプリは同じ往復で新しい在庫（3）を受け取り、再取得は不要です。', { add: 'gql4-py gql4-w3', text: { 'gql4-pyt': esc(C4.code.r1) }, hot: 'gql4-py' }, 4000],
      [[16, 17, 18], '2件目の注文は<b>4</b>個を求めますが、残りは3個です。リゾルバーは<b>userErrors</b>とorder: nullを返し、在庫は3のままです。', { tone: { 'gql4-py': 'amber', 'gql4-db': 'gray' }, text: { 'gql4-clt': esc(C4.code.m(Q4[1])), 'gql4-vat': esc(C4.code.ok(Q4[1])), 'gql4-pyt': esc(C4.code.r2) }, flash: 'gql4-py' }, 4000],
      [[3, 7], '想定内のビジネス上の問題は<b>userErrors</b>に入れます：アプリが表示できる型付きのデータです。トップレベルの<b>errors</b>は、何かがうまくいかなかったときのものです。', { del: 'gql4-in', add: 'gql4-nt', text: { 'gql4-nt': '<b>userErrors</b>：「残り3個」をユーザーに表示。<br><b>errors</b>：クラッシュやタイムアウトをログに記録。' } }, 4200],
      [[9, 10], '1つのリクエストに複数のミューテーションフィールドがあると、書いた順に<b>1つずつ</b>実行されます。クエリのフィールドにはそのような保証はありません。', { add: 'gql4-m1 gql4-m2', text: { 'gql4-nt': 'トップレベルのミューテーションフィールドは<b>直列</b>に実行：①が終わってから②が始まります。' }, hot: 'gql4-m1' }, 3800],
      [[22], 'ミューテーションはすべて同じ形で設計しましょう：入力は1つ、ペイロードは1つ、ユーザー向けのuserErrors、キャッシュ向けの変更されたオブジェクト。', { add: 'gql4-moral', del: 'gql4-m1 gql4-m2 gql4-nt' }, 3600]
    ]
  }));

  /* ======================= 5. Resolvers and execution ======================= */
  var T5 = { book: 30, author: 40, reviews: 25 };
  var TOTAL5 = T5.book + Math.max(T5.author, T5.reviews);
  if (TOTAL5 !== 70) throw new Error('resolvers: data drifted');
  var PX5 = 8, X05 = 170;
  var C5 = { code: {
    n: ['Query.book', 'Book.title', 'Book.author', 'Book.reviews', 'Author.name', 'Review.stars'],
    args: 'args { id: "b1" }', title: 'parent.title', titleV: '"Tea Basics"', name: '"Mei Ono"', stars: '5, 4, 5',
    ctx: 'context = {\n  user: "u-12",\n  db, users\n}',
    ms: function (v) { return v + ' ms'; }, total: '30 + max(40, 25) = 70 ms'
  } };
  var node5 = function (i, x, y, w) {
    return G.box('gql5-n' + i, x, y, w, '<div class="gql-hd gql-mono">' + C5.code.n[i] + '</div><div class="gql-sm" id="gql5-n' + i + 't"></div>', 'gray');
  };
  var tl5 = function (id, start, dur, y, tone) { return { id: id, tone: tone, pos: [X05 + start * PX5, y], html: I(id, X05 + start * PX5, y, '', { w: Math.max(4, dur * PX5), h: 14, cls: 'gql-tl ' + tone + ' hidden' }) }; };
  var ALLN5 = 'gql5-n0 gql5-n1 gql5-n2 gql5-n3 gql5-n4 gql5-n5 gql5-w0 gql5-w1 gql5-w2 gql5-w3 gql5-w4';
  S.push(G.lesson({
    level: 'mid', id: 'resolvers', title: 'リゾルバーと実行', pillar: 'サーバー', file: 'resolvers.js',
    tag: 'サーバーはクエリの<b>ツリー</b>をたどり、フィールドごとに<b>リゾルバー</b>を呼んで答えます。各リゾルバーは<b>親</b>の結果を受け取ります。',
    code: [
      '// Bookshop API · resolvers (fictional data)',
      '// every resolver: (parent, args, context, info)',
      'const resolvers = {',
      '  Query: {',
      '    book: (_, { id }, { db }) => db.books.get(id),          // 30 ms',
      '  },',
      '  Book: {',
      '    // title: no resolver → the default reads parent.title',
      '    author: (book, _, { users }) => users.get(book.authorId), // 40 ms',
      '    reviews: (book, _, { db }) => db.reviews.byBook(book.id), // 25 ms',
      '  },',
      '  // Author.name, Review.stars: default resolvers',
      '};',
      '',
      '// one context object per request',
      'const context = ({ req }) => ({',
      '  user: req.user,',
      '  db, users,',
      '});',
      '// total ≈ 30 + max(40, 25) = 70 ms'
    ].join('\n'),
    items: [
      G.wire('gql5-w0', 'M 360 72 L 160 108', { marker: 'none' }), G.wire('gql5-w1', 'M 400 72 L 400 108', { marker: 'none' }),
      G.wire('gql5-w2', 'M 440 72 L 640 108', { marker: 'none' }), G.wire('gql5-w3', 'M 400 168 L 400 206', { marker: 'none' }),
      G.wire('gql5-w4', 'M 660 168 L 660 206', { marker: 'none' }),
      node5(0, 300, 14, 200), node5(1, 40, 110, 200), node5(2, 300, 110, 200), node5(3, 560, 110, 200), node5(4, 300, 208, 200), node5(5, 560, 208, 200),
      G.pre('gql5-cx', 40, 208, 200, C5.code.ctx, 'purple'),
      G.label('gql5-l0', 20, 298, C5.code.n[0]), G.label('gql5-l1', 20, 320, C5.code.n[2]), G.label('gql5-l2', 20, 342, C5.code.n[3]),
      tl5('gql5-t0', 0, T5.book, 300, 'blue'), tl5('gql5-t1', T5.book, T5.author, 322, 'amber'), tl5('gql5-t2', T5.book, T5.reviews, 344, 'green'),
      G.chip('gql5-tot', 470, 362, esc(C5.code.total), 'purple'),
      G.moral('gql5-moral', '各リゾルバーは親の結果を受け取り、自分のフィールドを返す')
    ],
    texts: { 'gql5-n0t': '待機中', 'gql5-n1t': '待機中', 'gql5-n2t': '待機中', 'gql5-n3t': '待機中', 'gql5-n4t': '待機中', 'gql5-n5t': '待機中' },
    steps: [
      [[1, 2], 'どのフィールドにも<b>リゾルバー</b>を持たせられます：そのフィールドの値を返す関数です。クエリはリゾルバー呼び出しの<b>ツリー</b>になります。', { on: ALLN5 }, 3800],
      [[3, 4], '実行はルートから始まります。<b>Query.book</b>はargs { id: "b1" }を受け取り、データベースから本の行を読み込みます：<b>30 ms</b>。', { add: 'gql5-l0 gql5-t0', tone: { 'gql5-n0': 'blue' }, text: { 'gql5-n0t': esc(C5.code.args) + ' → ' + C5.code.ms(T5.book) }, flash: 'gql5-n0' }, 4000],
      [[7], 'Book.titleにはリゾルバーを書いていません。<b>デフォルトリゾルバー</b>が上のオブジェクトから<b>parent.title</b>を読むだけです。', { tone: { 'gql5-n0': 'green', 'gql5-n1': 'green' }, text: { 'gql5-n1t': esc(C5.code.title) + ' → ' + esc(C5.code.titleV) }, flash: 'gql5-n1' }, 3800],
      [[8, 9], 'Book.authorとBook.reviewsはどちらも本を<b>parent</b>として受け取ります。互いに依存しないので<b>同時に</b>実行されます。', { tone: { 'gql5-n2': 'amber', 'gql5-n3': 'amber' }, text: { 'gql5-n2t': '実行中…', 'gql5-n3t': '実行中…' } }, 3800],
      [[8, 9], 'reviewsは<b>25 ms</b>でデータベースから返ります。authorはユーザーサービスへの呼び出しが必要で<b>40 ms</b>かかります。', { add: 'gql5-l1 gql5-l2 gql5-t1 gql5-t2', tone: { 'gql5-n2': 'green', 'gql5-n3': 'green' }, text: { 'gql5-n2t': C5.code.ms(T5.author), 'gql5-n3t': C5.code.ms(T5.reviews) } }, 3800],
      [[11], 'Author.nameとReview.starsもデフォルトリゾルバーを使います。すべての葉がスカラーになれば、応答は完成です。', { tone: { 'gql5-n4': 'green', 'gql5-n5': 'green' }, text: { 'gql5-n4t': esc(C5.code.name), 'gql5-n5t': esc(C5.code.stars) } }, 3600],
      [[19], '時間は<b>最も遅い経路</b>で決まります：本に30 ms、その後の遅い方の子に40 ms。合計は95ではなく<b>70 ms</b>です。', { add: 'gql5-tot', hot: 'gql5-n0 gql5-n2 gql5-t0 gql5-t1' }, 4000],
      [[14, 15, 16, 17, 18], '3番目の引数<b>context</b>はリクエストごとに1回作られます：ログイン中のユーザー、データベースのハンドル、ローダー。すべてのリゾルバーが共有します。', { add: 'gql5-cx', hot: 'gql5-cx' }, 3800],
      [[1], 'リゾルバーは小さく局所的です。コードは単純になりますが、次のレッスンで見るようにコストも見えにくくなります。', { add: 'gql5-moral', del: 'gql5-tot' }, 3600]
    ]
  }));

  /* ======================= 6. Errors and partial data ======================= */
  var LINE6 = 5, COL6 = 5;
  if (LINE6 + COL6 !== 10) throw new Error('errors-nulls: data drifted');
  var C6 = { code: {
    sch: [
      'type Query {\n  product(id: ID!): Product\n}\ntype Product {\n  name: String!\n  price: Int!\n  reviews: [Review!]\n}',
      'type Query {\n  product(id: ID!): Product\n}\ntype Product {\n  name: String!\n  price: Int!\n  reviews: [Review!]!\n}',
      'type Query {\n  product(id: ID!): Product!\n}\ntype Product {\n  name: String!\n  price: Int!\n  reviews: [Review!]!\n}'
    ],
    r: [
      '{ "data": { "product": {\n  "name": "Matcha set",\n  "price": 3200,\n  "reviews": [{ "stars": 5 }]\n} } }',
      '{ "data": { "product": {\n  "name": "Matcha set",\n  "price": 3200,\n  "reviews": null\n} },\n  "errors": [ … ] }',
      '{ "data": {\n  "product": null\n},\n  "errors": [ … ] }',
      '{ "data": null,\n  "errors": [ … ] }'
    ],
    err: '{\n  "message": "Reviews service timed out",\n  "path": ["product", "reviews"],\n  "locations": [{ "line": ' + LINE6 + ', "column": ' + COL6 + ' }],\n  "extensions": { "code": "UPSTREAM_TIMEOUT" }\n}',
    n: ['data', 'product', 'name', 'price', 'reviews'],
    v: ['"Matcha set"', '3200', '[{ stars: 5 }]', 'null', 'timeout']
  } };
  var node6 = function (i, x, y) { return G.box('gql6-n' + i, x, y, 130, '<div class="gql-hd gql-mono">' + C6.code.n[i] + '</div><div class="gql-sm gql-mono" id="gql6-n' + i + 't"></div>', 'gray'); };
  var ALL6 = 'gql6-s gql6-r gql6-n0 gql6-n1 gql6-n2 gql6-n3 gql6-n4 gql6-w0 gql6-w1 gql6-w2 gql6-w3';
  var OK6 = { 'gql6-n0': 'green', 'gql6-n1': 'green', 'gql6-n2': 'green', 'gql6-n3': 'green', 'gql6-n4': 'green' };
  S.push(G.lesson({
    level: 'mid', id: 'errors-nulls', title: 'エラーと部分的なデータ', pillar: 'エラー', file: 'productErrors.js',
    tag: 'フィールドが失敗すると、GraphQLはそこに<b>null</b>を入れ、<b>errors</b>に項目を追加します。そのnullがどこまで<b>広がる</b>かはnull許容性で決まります。',
    code: [
      '// Tea shop API · errors and partial data (fictional)',
      'const typeDefs = `',
      '  type Product {',
      '    name: String!',
      '    price: Int!',
      '    reviews: [Review!]       # nullable: may fail alone',
      '  }',
      '  type Query { product(id: ID!): Product }',
      '`;',
      'const resolvers = { Product: {',
      '  reviews: async (p, _, { reviewsApi }) => {',
      '    // throws after 800 ms → this field becomes null',
      '    return reviewsApi.byProduct(p.id, { timeoutMs: 800 });',
      '  },',
      '} };',
      '',
      '// client: data and errors can both be present',
      'const { data, errors } = await res.json();',
      "if (errors) log(errors.map(e => e.path.join('.')));",
      'render(data?.product);          // name and price still show'
    ].join('\n'),
    items: [
      G.wire('gql6-w0', 'M 405 66 L 405 88', { marker: 'none' }), G.wire('gql6-w1', 'M 370 142 L 225 184', { marker: 'none' }),
      G.wire('gql6-w2', 'M 405 142 L 405 184', { marker: 'none' }), G.wire('gql6-w3', 'M 440 142 L 585 184', { marker: 'none' }),
      G.pre('gql6-s', 20, 14, 220, C6.code.sch[0], 'purple'),
      node6(0, 340, 14), node6(1, 340, 90), node6(2, 160, 186), node6(3, 340, 186), node6(4, 520, 186),
      G.pre('gql6-r', 540, 14, 240, C6.code.r[0], 'green'),
      G.pre('gql6-e', 20, 262, 390, C6.code.err, 'red'),
      G.note('gql6-nt', 430, 272, 350, '<b>他のシステム</b>に依存するフィールドはnull可能にしておきます。多くのサーバーはエラーがあっても<b>HTTP 200</b>を返すので、クライアントはerrorsを読む必要があります。', 'amber'),
      G.moral('gql6-moral', 'null可能なフィールドは失敗を食い止め、non-nullなフィールドは失敗を広げる')
    ],
    texts: { 'gql6-st': esc(C6.code.sch[0]), 'gql6-rt': esc(C6.code.r[0]), 'gql6-n0t': '{ … }', 'gql6-n1t': '{ … }', 'gql6-n2t': esc(C6.code.v[0]), 'gql6-n3t': esc(C6.code.v[1]), 'gql6-n4t': esc(C6.code.v[2]) },
    steps: [
      [[2, 3, 4, 5, 6], '結果はツリーです。productには3つのフィールドがあり、<b>reviews</b>は別のレビューサービスから来ます。', { on: ALL6, tone: OK6 }, 3600],
      [[10, 11, 12], 'レビューサービスが<b>タイムアウト</b>し、リゾルバーが例外を投げます。応答の残りはどうなるでしょう？', { tone: { 'gql6-n4': 'red', 'gql6-r': 'gray' }, text: { 'gql6-n4t': esc(C6.code.v[4]) }, flash: 'gql6-n4' }, 3600],
      [[5], 'reviewsは<b>null可能</b>なので、単にnullになり、他はそのまま残ります。アプリは名前と価格を表示できます：<b>部分的なデータ</b>です。', { tone: { 'gql6-n4': 'amber', 'gql6-r': 'amber' }, text: { 'gql6-n4t': esc(C6.code.v[3]), 'gql6-rt': esc(C6.code.r[1]) }, hot: 'gql6-r' }, 4000],
      [[16, 17, 18], '失敗は<b>errors</b>に記録されます。該当フィールドへの<b>path</b>、メッセージ、そしてクライアントが分岐に使えるextensionsのコードが付きます。', { add: 'gql6-e', hot: 'gql6-e' }, 4000],
      [[5], '今度はreviewsを<b>non-null</b>にします：[Review!]!。そこにはnullが許されないので、nullは最も近いnull可能な親へ<b>伝わります</b>。', { del: 'gql6-e', tone: { 'gql6-n4': 'red', 'gql6-n1': 'amber' }, text: { 'gql6-st': esc(C6.code.sch[1]), 'gql6-n4t': esc(C6.code.v[4]) }, hot: 'gql6-s gql6-n1' }, 4000],
      [[7], 'productはnull可能なので、<b>product</b>がnullになります。名前と価格は正常だったのに、画面はそれも失います。', { tone: { 'gql6-n1': 'red', 'gql6-n2': 'gray', 'gql6-n3': 'gray' }, text: { 'gql6-n1t': esc(C6.code.v[3]), 'gql6-rt': esc(C6.code.r[2]) }, dim: 'gql6-n2 gql6-n3 gql6-n4', hot: 'gql6-r' }, 4000],
      [[7], 'productもnon-nullなら、nullは最上位に達します：<b>data: null</b>。サービスが1つ遅いだけで、応答全体が消えます。', { tone: { 'gql6-n0': 'red', 'gql6-r': 'red' }, text: { 'gql6-st': esc(C6.code.sch[2]), 'gql6-n0t': esc(C6.code.v[3]), 'gql6-rt': esc(C6.code.r[3]) }, dim: 'gql6-n1 gql6-n2 gql6-n3 gql6-n4', hot: 'gql6-r gql6-s' }, 4000],
      [[5, 19], '安全な設計に戻します。他のシステムに依存するフィールドはnull可能にし、HTTP 200でも必ず<b>errors</b>を読みます。', { add: 'gql6-nt', tone: { 'gql6-n0': 'green', 'gql6-n1': 'green', 'gql6-n2': 'green', 'gql6-n3': 'green', 'gql6-n4': 'amber', 'gql6-r': 'amber' }, text: { 'gql6-st': esc(C6.code.sch[0]), 'gql6-n0t': '{ … }', 'gql6-n1t': '{ … }', 'gql6-n4t': esc(C6.code.v[3]), 'gql6-rt': esc(C6.code.r[1]) } }, 4200],
      [[17, 18, 19], 'non-nullはクライアントへの約束です。値が単独で失敗しようのないところにだけ付けましょう。', { add: 'gql6-moral', del: 'gql6-nt' }, 3600]
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mutations': {
      facts: [['Mutation', 'データを変更するオペレーションのためのルート型'], ['入力型', '引数のための型。inputで宣言し、スカラー、enum、他の入力型を持つ'],
        ['ペイロード', 'ミューテーションが返すオブジェクト：変更されたデータと、ユーザーエラー'], ['直列実行', '1つのリクエスト内のトップレベルのミューテーションフィールドは順番に実行される']],
      pitfalls: ['トランザクションやアトミックな更新なしに、在庫を読んでから書く2段階で処理すること。同時に2件の注文が来ると売り越します。',
        '通常のビジネスルール（「在庫切れ」）で例外を投げること。クライアントは型付きのデータでなく、エラーメッセージを解析する羽目になります。',
        'trueかfalseだけを返すこと。変更したオブジェクトを返せば、クライアントキャッシュは再取得なしで更新できます。'],
      uses: ['決済、会員登録、設定の画面。', '多数のレコードを更新し、それぞれに検証メッセージがある管理ツール。'],
      interview: [{ q: '多くの引数の代わりに入力型を使うのはなぜですか？', a: '型付きのオブジェクト1つのほうが変更・検証・再利用しやすく、クライアントも1つの変数として渡せるからです。' },
        { q: 'ミューテーションから「在庫切れ」をどう伝えますか？', a: 'ペイロードのuserErrorsにfieldとmessageを付けて入れます。トップレベルのerrorsは想定外の失敗のために残しておきます。' }]
    },
    'resolvers': {
      facts: [['リゾルバー', '1つのフィールドの値を返す関数'], ['parent', '1番目の引数：上のフィールドの結果'],
        ['デフォルトリゾルバー', 'リゾルバーを書かなかったときに使われる：parentにあるフィールド名と同じプロパティを返す'], ['context', 'リクエストごとに1つ作られ、全リゾルバーが共有するオブジェクト：ユーザー、データソース、ローダー']],
      pitfalls: ['共有の可変キャッシュやユーザーを、リクエスト単位のcontextではなくグローバル変数に置くこと。',
        'ルートのリゾルバーですべての処理をし、クエリが求めていないデータまで取得すること。',
        '兄弟フィールドが同時に動くかもしれないこと、だから互いの副作用に依存してはいけないことを忘れること。'],
      uses: ['データベース、ユーザーサービス、検索インデックスを1つのスキーマの背後にまとめるBFF（backend for frontend）。', 'すべてのリゾルバーの時間を計り、遅いフィールドを見つけるトレーシングツール。'],
      interview: [{ q: 'リゾルバーの4つの引数は何ですか？', a: 'parent（上の結果）、args（フィールドの引数）、context（リクエストごとの共有オブジェクト）、info（クエリとスキーマの詳細）です。' },
        { q: 'info引数には何が入っていますか？', a: '現在の実行の詳細です：フィールド名、パス、戻り値の型、選択、スキーマ。どのサブフィールドが求められたかを調べるのに使うツールもあります。' }]
    },
    'errors-nulls': {
      facts: [['errors', '問題を並べたトップレベルのリスト。各項目にはmessageがあり、path、locations、extensionsを持つこともある'],
        ['path', 'ルートから失敗したフィールドまでのキー。例：["product", "reviews"]'],
        ['nullの伝播', 'non-nullフィールドのnullは、最も近いnull可能な親へ移る'],
        ['部分的なデータ', 'dataとerrorsの両方を持つ応答：使えるフィールドと、失敗したものの一覧']],
      pitfalls: ['HTTP 200を成功とみなすこと。どの応答でもerrorsを読みましょう。',
        '「厳密にするため」にすべてをnon-nullにすること。葉が1つ失敗するだけで、ページ全体がnullになりかねません。',
        'スタックトレースやSQLをエラーメッセージで外部に送ること。本番では内部エラーを隠します。'],
      uses: ['レビューやおすすめのサービスが落ちていても販売を続けられる商品ページ。', '読み込めたパネルを表示し、失敗したパネルに印を付けるダッシュボード。'],
      interview: [{ q: 'non-nullフィールドが例外を投げました。クライアントには何が見えますか？', a: 'errorsの項目が1つ。そしてnullは最も近いnull可能な親へ移ります。親がすべてnon-nullなら、data自体がnullになります。' },
        { q: 'フィールドをnon-nullにすべきなのはどんなときですか？', a: 'idや決して空にならない列のように、サーバーが必ず返せて、失敗しうる他のシステムに依存しないときです。' }]
    }
  });
})();
