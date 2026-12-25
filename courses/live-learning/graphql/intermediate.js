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
    level: 'mid', id: 'mutations', title: 'Mutations and Input Types', pillar: 'Mutations', file: 'createOrder.js',
    tag: 'A <b>mutation</b> changes data and returns a <b>payload</b>: the new state, plus <b>userErrors</b> for problems the user can fix.',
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
      G.box('gql4-va', 320, 22, 170, '<div class="gql-hd">Validate</div><div class="gql-sm" id="gql4-vat"></div>', 'gray'),
      G.box('gql4-re', 300, 120, 192, '<div class="gql-hd">Resolver</div><div class="gql-pre">' + esc(C4.code.res) + '</div>', 'gray'),
      G.box('gql4-db', 300, 238, 192, '<div class="gql-hd">products table</div>' + G.row(esc(C4.code.row), '') + G.row('Stock', '<span id="gql4-stk"></span>'), 'gray'),
      G.pre('gql4-py', 530, 16, 250, '', 'green'),
      G.note('gql4-nt', 530, 216, 250, '', 'amber'),
      G.chip('gql4-m1', 530, 318, esc(C4.code.m1), 'blue'), G.chip('gql4-m2', 668, 318, esc(C4.code.m2), 'blue'),
      G.moral('gql4-moral', 'Mutations change data and return what changed')
    ],
    texts: { 'gql4-clt': esc(C4.code.m(Q4[0])), 'gql4-vat': '', 'gql4-stk': C4.code.stock(STOCK4), 'gql4-pyt': '', 'gql4-nt': '' },
    steps: [
      [[9, 10, 11], 'A <b>mutation</b> is the operation that changes data. Its fields live on the <b>Mutation</b> root type, next to Query.', { on: 'gql4-cl gql4-db' }, 3600],
      [[2], 'The arguments of a write are grouped in an <b>input type</b>. Inputs hold only scalars, enums and other inputs, never output types.', { add: 'gql4-in', hot: 'gql4-in' }, 3800],
      [[2], 'The request is checked against the schema first. quantity: "two" is not an Int, so it is <b>rejected before any resolver runs</b>.', { add: 'gql4-va gql4-w0', tone: { 'gql4-va': 'red' }, text: { 'gql4-clt': esc(C4.code.m('"two"')), 'gql4-vat': esc(C4.code.bad) }, flash: 'gql4-va' }, 4000],
      [[14, 15, 20, 21], 'With quantity: 2 it passes. The <b>resolver</b> loads product p7, takes 2 from stock and creates the order: stock goes from <b>5 to 3</b>.', { add: 'gql4-re gql4-w1 gql4-w2', tone: { 'gql4-va': 'green', 'gql4-re': 'blue', 'gql4-db': 'blue' }, text: { 'gql4-clt': esc(C4.code.m(Q4[0])), 'gql4-vat': esc(C4.code.ok(Q4[0])), 'gql4-stk': C4.code.stock(AFTER4) }, flash: 'gql4-stk' }, 4000],
      [[4, 5, 6, 7, 22], 'The mutation returns a <b>payload</b>. Because it asked for product { stock }, the app gets the new stock (3) in the same round trip, with no refetch.', { add: 'gql4-py gql4-w3', text: { 'gql4-pyt': esc(C4.code.r1) }, hot: 'gql4-py' }, 4000],
      [[16, 17, 18], 'A second order asks for <b>4</b>, but only 3 are left. The resolver returns <b>userErrors</b> and order: null; stock stays at 3.', { tone: { 'gql4-py': 'amber', 'gql4-db': 'gray' }, text: { 'gql4-clt': esc(C4.code.m(Q4[1])), 'gql4-vat': esc(C4.code.ok(Q4[1])), 'gql4-pyt': esc(C4.code.r2) }, flash: 'gql4-py' }, 4000],
      [[3, 7], 'Expected business problems go in <b>userErrors</b>: typed data the app can show. The top-level <b>errors</b> list is for things that went wrong.', { del: 'gql4-in', add: 'gql4-nt', text: { 'gql4-nt': '<b>userErrors</b>: "Only 3 left", shown to the user.<br><b>errors</b>: a crash or timeout, logged.' } }, 4200],
      [[9, 10], 'When one request holds several mutation fields, they run <b>one after another</b>, in order. Query fields have no such promise.', { add: 'gql4-m1 gql4-m2', text: { 'gql4-nt': 'Top-level mutation fields run <b>in series</b>: ① finishes before ② starts.' }, hot: 'gql4-m1' }, 3800],
      [[22], 'Design every mutation the same way: one input, one payload, userErrors for the user, and the changed objects for the cache.', { add: 'gql4-moral', del: 'gql4-m1 gql4-m2 gql4-nt' }, 3600]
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
    level: 'mid', id: 'resolvers', title: 'Resolvers and Execution', pillar: 'Server', file: 'resolvers.js',
    tag: 'The server answers a query by calling a <b>resolver</b> for each field, walking the query <b>tree</b>. Each resolver gets its <b>parent\'s</b> result.',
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
      G.moral('gql5-moral', 'Each resolver gets its parent\'s result and returns its own field')
    ],
    texts: { 'gql5-n0t': 'Waiting', 'gql5-n1t': 'Waiting', 'gql5-n2t': 'Waiting', 'gql5-n3t': 'Waiting', 'gql5-n4t': 'Waiting', 'gql5-n5t': 'Waiting' },
    steps: [
      [[1, 2], 'Every field can have a <b>resolver</b>: a function that returns that field\'s value. The query becomes a <b>tree</b> of resolver calls.', { on: ALLN5 }, 3800],
      [[3, 4], 'Execution starts at the root. <b>Query.book</b> receives args { id: "b1" } and loads the book row from the database: <b>30 ms</b>.', { add: 'gql5-l0 gql5-t0', tone: { 'gql5-n0': 'blue' }, text: { 'gql5-n0t': esc(C5.code.args) + ' → ' + C5.code.ms(T5.book) }, flash: 'gql5-n0' }, 4000],
      [[7], 'No resolver was written for Book.title. The <b>default resolver</b> simply reads <b>parent.title</b> from the object above.', { tone: { 'gql5-n0': 'green', 'gql5-n1': 'green' }, text: { 'gql5-n1t': esc(C5.code.title) + ' → ' + esc(C5.code.titleV) }, flash: 'gql5-n1' }, 3800],
      [[8, 9], 'Book.author and Book.reviews both get the book as <b>parent</b>. They do not depend on each other, so they run <b>at the same time</b>.', { tone: { 'gql5-n2': 'amber', 'gql5-n3': 'amber' }, text: { 'gql5-n2t': 'Running…', 'gql5-n3t': 'Running…' } }, 3800],
      [[8, 9], 'reviews comes back from the database after <b>25 ms</b>; author needs a call to the user service and takes <b>40 ms</b>.', { add: 'gql5-l1 gql5-l2 gql5-t1 gql5-t2', tone: { 'gql5-n2': 'green', 'gql5-n3': 'green' }, text: { 'gql5-n2t': C5.code.ms(T5.author), 'gql5-n3t': C5.code.ms(T5.reviews) } }, 3800],
      [[11], 'Author.name and Review.stars use default resolvers again. When every leaf is a scalar, the answer is complete.', { tone: { 'gql5-n4': 'green', 'gql5-n5': 'green' }, text: { 'gql5-n4t': esc(C5.code.name), 'gql5-n5t': esc(C5.code.stars) } }, 3600],
      [[19], 'Time is set by the <b>slowest path</b>: 30 ms for the book, then the slower child, 40 ms. Total <b>70 ms</b>, not 95.', { add: 'gql5-tot', hot: 'gql5-n0 gql5-n2 gql5-t0 gql5-t1' }, 4000],
      [[14, 15, 16, 17, 18], 'The third argument, <b>context</b>, is built once per request: the signed-in user, database handles, loaders. Every resolver shares it.', { add: 'gql5-cx', hot: 'gql5-cx' }, 3800],
      [[1], 'Resolvers are small and local. That keeps the code simple, but it also hides costs, as the next lessons show.', { add: 'gql5-moral', del: 'gql5-tot' }, 3600]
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
    level: 'mid', id: 'errors-nulls', title: 'Errors and Partial Data', pillar: 'Errors', file: 'productErrors.js',
    tag: 'When a field fails, GraphQL returns <b>null</b> there plus an entry in <b>errors</b>. Nullability decides how far that null <b>spreads</b>.',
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
      G.note('gql6-nt', 430, 272, 350, 'Keep fields that depend on <b>other systems</b> nullable. Most servers still answer <b>HTTP 200</b> when errors exist, so clients must read the errors list.', 'amber'),
      G.moral('gql6-moral', 'Nullable fields contain a failure; non-null fields spread it')
    ],
    texts: { 'gql6-st': esc(C6.code.sch[0]), 'gql6-rt': esc(C6.code.r[0]), 'gql6-n0t': '{ … }', 'gql6-n1t': '{ … }', 'gql6-n2t': esc(C6.code.v[0]), 'gql6-n3t': esc(C6.code.v[1]), 'gql6-n4t': esc(C6.code.v[2]) },
    steps: [
      [[2, 3, 4, 5, 6], 'A result is a tree. product has three fields, and <b>reviews</b> comes from a separate reviews service.', { on: ALL6, tone: OK6 }, 3600],
      [[10, 11, 12], 'The reviews service <b>times out</b> and the resolver throws. What happens to the rest of the answer?', { tone: { 'gql6-n4': 'red', 'gql6-r': 'gray' }, text: { 'gql6-n4t': esc(C6.code.v[4]) }, flash: 'gql6-n4' }, 3600],
      [[5], 'reviews is <b>nullable</b>, so it simply becomes null and everything else stays. The app still shows name and price: <b>partial data</b>.', { tone: { 'gql6-n4': 'amber', 'gql6-r': 'amber' }, text: { 'gql6-n4t': esc(C6.code.v[3]), 'gql6-rt': esc(C6.code.r[1]) }, hot: 'gql6-r' }, 4000],
      [[16, 17, 18], 'The failure is listed in <b>errors</b> with a <b>path</b> to the exact field, plus a message and an extensions code the client can switch on.', { add: 'gql6-e', hot: 'gql6-e' }, 4000],
      [[5], 'Now make reviews <b>non-null</b>: [Review!]!. A null is not allowed there, so it <b>bubbles up</b> to the nearest nullable parent.', { del: 'gql6-e', tone: { 'gql6-n4': 'red', 'gql6-n1': 'amber' }, text: { 'gql6-st': esc(C6.code.sch[1]), 'gql6-n4t': esc(C6.code.v[4]) }, hot: 'gql6-s gql6-n1' }, 4000],
      [[7], 'product is nullable, so <b>product</b> becomes null. Name and price were fine, but the screen loses them too.', { tone: { 'gql6-n1': 'red', 'gql6-n2': 'gray', 'gql6-n3': 'gray' }, text: { 'gql6-n1t': esc(C6.code.v[3]), 'gql6-rt': esc(C6.code.r[2]) }, dim: 'gql6-n2 gql6-n3 gql6-n4', hot: 'gql6-r' }, 4000],
      [[7], 'If product were non-null too, the null would reach the top: <b>data: null</b>. One slow service, and the whole response is gone.', { tone: { 'gql6-n0': 'red', 'gql6-r': 'red' }, text: { 'gql6-st': esc(C6.code.sch[2]), 'gql6-n0t': esc(C6.code.v[3]), 'gql6-rt': esc(C6.code.r[3]) }, dim: 'gql6-n1 gql6-n2 gql6-n3 gql6-n4', hot: 'gql6-r gql6-s' }, 4000],
      [[5, 19], 'Back to the safe design. Keep fields that depend on other systems nullable, and always read <b>errors</b>, even on HTTP 200.', { add: 'gql6-nt', tone: { 'gql6-n0': 'green', 'gql6-n1': 'green', 'gql6-n2': 'green', 'gql6-n3': 'green', 'gql6-n4': 'amber', 'gql6-r': 'amber' }, text: { 'gql6-st': esc(C6.code.sch[0]), 'gql6-n0t': '{ … }', 'gql6-n1t': '{ … }', 'gql6-n4t': esc(C6.code.v[3]), 'gql6-rt': esc(C6.code.r[1]) } }, 4200],
      [[17, 18, 19], 'Non-null is a promise to clients. Make it only where the value can never fail on its own.', { add: 'gql6-moral', del: 'gql6-nt' }, 3600]
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mutations': {
      facts: [['Mutation', 'The root type for operations that change data'], ['Input type', 'A type for arguments, declared with input; holds scalars, enums and other inputs'],
        ['Payload', 'The object a mutation returns: the changed data plus any user errors'], ['Serial execution', 'Top-level mutation fields in one request run one after another']],
      pitfalls: ['Reading and then writing stock in two steps without a transaction or atomic update. Two orders at once can oversell.',
        'Throwing an exception for a normal business rule ("out of stock"). Clients then have to parse error messages instead of typed data.',
        'Returning only true or false. Return the changed objects so client caches can update without a refetch.'],
      uses: ['Checkout, sign-up and settings screens.', 'Admin tools that update many records, each with its own validation message.'],
      interview: [{ q: 'Why use an input type instead of many arguments?', a: 'One typed object is easier to evolve, validate and reuse, and clients pass it as one variable.' },
        { q: 'How do you report "out of stock" from a mutation?', a: 'As a userErrors entry in the payload, with a field and message, while the top-level errors list stays for unexpected failures.' }]
    },
    'resolvers': {
      facts: [['Resolver', 'A function that returns the value of one field'], ['parent', 'The first argument: the result of the field above'],
        ['Default resolver', 'Used when none is written: returns the property with the field\'s name on parent'], ['context', 'One object per request shared by all resolvers: user, data sources, loaders']],
      pitfalls: ['Putting a shared, mutable cache or the user in a global variable instead of the per-request context.',
        'Doing all the work in the root resolver and fetching data the query never asked for.',
        'Forgetting that sibling fields may run at the same time, so they must not depend on each other\'s side effects.'],
      uses: ['A BFF (backend for front end) that combines a database, a user service and a search index behind one schema.', 'Tracing tools that time every resolver to find slow fields.'],
      interview: [{ q: 'What are the four resolver arguments?', a: 'parent (the result above), args (the field\'s arguments), context (per-request shared object) and info (the query and schema details).' },
        { q: 'What does the info argument contain?', a: 'Details of the current execution: field name, path, return type, the selection, the schema. Some tools use it to see which subfields were requested.' }]
    },
    'errors-nulls': {
      facts: [['errors', 'A top-level list of problems; each has a message and may have path, locations and extensions'],
        ['path', 'The keys from the root to the failed field, e.g. ["product", "reviews"]'],
        ['Null bubbling', 'A null in a non-null field moves to the nearest nullable parent'],
        ['Partial data', 'A response with both data and errors: usable fields plus a list of what failed']],
      pitfalls: ['Treating HTTP 200 as success. Read the errors list on every response.',
        'Marking everything non-null "to be strict". One failing leaf can then null out a whole page.',
        'Sending stack traces or SQL in error messages to the public. Mask internal errors in production.'],
      uses: ['A product page that still sells when the reviews or recommendations service is down.', 'Dashboards that show the panels that loaded and mark the ones that failed.'],
      interview: [{ q: 'A non-null field throws. What does the client see?', a: 'An entry in errors, and the null moves up to the nearest nullable parent; if every parent is non-null, data itself becomes null.' },
        { q: 'When should a field be non-null?', a: 'When the server can always return it, such as an id or a column that is never empty, and it does not depend on another system that can fail.' }]
    }
  });
})();
