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
      G.row('Fields', REST1[i].fields) + G.row('Size', C1.code.kb(REST1[i].kb)) + G.row('Used on screen', REST1[i].used), 'gray');
  };
  S.push(GQL.lesson({
    level: 'core', id: 'why-graphql', title: 'Why GraphQL?', pillar: 'Basics', file: 'orderScreen.js',
    tag: 'With REST the server decides the shape of each answer. With GraphQL the client sends a <b>query</b> and gets <b>exactly the fields it asked for</b>, in one request.',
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
      G.box('gql1-ph', 20, 40, 180, '<div class="gql-hd">Order screen</div><div class="gql-pre">' + C1.code.phone.map(esc).join('\n') + '</div>', 'blue'),
      restCard(0, 16), restCard(1, 134), restCard(2, 252),
      G.chip('gql1-v1', 510, 58, 'Wave 1', 'gray'), G.chip('gql1-v2', 510, 236, 'Wave 2', 'gray'),
      G.box('gql1-tot', 595, 16, 190, '<div class="gql-hd">REST total</div>' + G.row('Requests', 3) + G.row('Wait', C1.code.ms(RTT1 * WAVES1)) +
        G.row('Downloaded', C1.code.kb(KB1)) + G.row('Fields used', USED1), 'red'),
      G.pre('gql1-q', 250, 16, 330, C1.code.query, 'purple'),
      G.pre('gql1-rs', 250, 214, 330, C1.code.resp, 'green'),
      G.box('gql1-cmp', 595, 16, 190, '<div class="gql-hd">Downloaded</div>' +
        G.row('REST', C1.code.kb(KB1)) + G.bar('gql1-b0', 'red') + G.row('GraphQL', C1.code.kb(GQL_KB1)) + G.bar('gql1-b1', 'green') +
        '<div class="gql-hd" style="margin-top:8px">Waiting</div>' +
        G.row('REST', C1.code.ms(RTT1 * WAVES1)) + G.bar('gql1-b2', 'red') + G.row('GraphQL', C1.code.ms(RTT1)) + G.bar('gql1-b3', 'green'), 'gray'),
      G.note('gql1-nt', 595, 262, 190, 'Not free: every field needs server code, and URL-based HTTP caching stops working out of the box.', 'amber'),
      G.moral('gql1-moral', 'The client asks for exactly the shape it needs, in one request')
    ],
    bars: { 'gql1-b0': 0, 'gql1-b1': 0, 'gql1-b2': 0, 'gql1-b3': 0 },
    steps: [
      [[0], 'The PaperKite app\'s order screen needs <b>6 fields</b> from three kinds of data: the order, the customer and the items.', { on: 'gql1-ph' }, 3400],
      [[1, 2, 3], 'REST call 1: <b>GET /orders/42</b> returns all 18 fields (2.4 KB), but the screen uses only 2. That is <b>over-fetching</b>.', { add: 'gql1-r0 gql1-w0 gql1-v1', hot: 'gql1-r0' }, 3800],
      [[4, 5, 6, 7], 'The order holds no customer name and no items, so two more calls are needed: <b>under-fetching</b>. They can only start once the first answer is back.', { add: 'gql1-r1 gql1-r2 gql1-w1 gql1-w2 gql1-v2' }, 4000],
      [[8], 'Total: <b>3 requests</b> in 2 waves (about 240 ms on a 120 ms mobile link) and <b>7.3 KB</b> downloaded to show 6 fields.', { add: 'gql1-tot', hot: 'gql1-tot' }, 3800],
      [[10, 11, 12, 13, 14, 15, 16, 17, 18, 19], 'GraphQL has <b>one endpoint</b>. The client sends a <b>query</b> that lists exactly the fields the screen needs, nested like the screen.', { on: 'gql1-ph gql1-q gql1-wq', hot: 'gql1-q' }, 4000],
      [[20], 'The server answers in <b>one round trip</b> with JSON in the <b>same shape</b> as the query: 0.5 KB and nothing extra.', { add: 'gql1-rs', hot: 'gql1-rs' }, 3800],
      [[8, 21], 'Side by side: <b>7.3 KB vs 0.5 KB</b>, and one 120 ms wait instead of two. On a crowded train connection, users feel that.', { add: 'gql1-cmp', bar: { 'gql1-b0': 100, 'gql1-b1': Math.round(GQL_KB1 / KB1 * 100), 'gql1-b2': 100, 'gql1-b3': 50 } }, 4000],
      [[10], 'GraphQL is not free: the server must resolve every field, and <b>URL-based HTTP caching</b> no longer works by default. Later lessons deal with both.', { add: 'gql1-nt' }, 4000],
      [[21], 'GraphQL moves the choice of fields from the server to the <b>client</b>. That is the whole idea.', { on: 'gql1-ph gql1-cmp gql1-nt gql1-moral' }, 3600]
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
  var grid2 = '<div class="gql-grid"><b>Type</b><b>List null?</b><b>Item null?</b>' + NULL2.map(function (r, i) {
    return '<span id="gql2-g' + i + 'a" class="gql-mono">' + esc(r[0]) + '</span><span id="gql2-g' + i + 'b">' + (r[1] ? C2.code.yes : C2.code.no) +
      '</span><span id="gql2-g' + i + 'c">' + (r[2] ? C2.code.yes : C2.code.no) + '</span>';
  }).join('') + '</div>';
  S.push(GQL.lesson({
    level: 'core', id: 'schema-types', title: 'Schemas and Types', pillar: 'Schema', file: 'schema.js',
    tag: 'A GraphQL API starts with a <b>schema</b>: typed objects, fields and links between them. It is the <b>contract</b> both client and server rely on.',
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
      G.label('gql2-sl', 350, 24, 'Built-in scalars: the leaves of every query'),
      G.box('gql2-q', 20, 70, 222, '<div class="gql-pre">' + esc(C2.code.query) + '</div>', 'purple'),
      G.box('gql2-b', 290, 70, 230, G.lines('gql2-bl', C2.code.book), 'blue'),
      G.box('gql2-a', 570, 70, 210, G.lines('gql2-al', C2.code.author), 'green'),
      G.box('gql2-e', 570, 250, 210, '<div class="gql-pre">' + esc(C2.code.genre) + '</div>', 'amber'),
      G.box('gql2-g', 20, 252, 330, grid2, 'gray'),
      G.note('gql2-nt', 370, 252, 180, '', 'amber'),
      G.moral('gql2-moral', 'The schema is the contract between client and server')
    ],
    parts: 'gql2-bl2 gql2-bl4 gql2-bl5 gql2-bl6 gql2-al3 gql2-g3a gql2-g3b gql2-g3c',
    texts: { 'gql2-nt': '' },
    steps: [
      [[2], 'A schema is built from types. The leaves are the five <b>built-in scalars</b>: Int, Float, String, Boolean and ID.', { on: 'gql2-s0 gql2-s1 gql2-s2 gql2-s3 gql2-s4 gql2-sl' }, 3600],
      [[3, 4, 5, 6, 7, 8, 9, 10], 'An <b>object type</b> lists fields, and every field has a type. <b>Book</b> is everything a client can ask about a book.', { add: 'gql2-b' }, 3600],
      [[5], 'The <b>!</b> means non-null: the server promises a title is never null. Without it, as on genre, null is a legal answer.', { add: 'gql2-nt', hot: 'gql2-bl2', text: { 'gql2-nt': '<b>String!</b> never null.<br><b>Genre</b> may be null.' } }, 3800],
      [[8, 11, 12, 13, 14, 15], 'Fields can point at other object types. <b>Book.author</b> leads to an Author: this is how the schema becomes a <b>graph</b>.', { add: 'gql2-a gql2-wa', del: 'gql2-nt', hot: 'gql2-bl5' }, 3800],
      [[14], '<b>Author.books</b> points back to books. Clients can follow these links in either direction, as deep as the schema allows.', { add: 'gql2-wb', hot: 'gql2-al3' }, 3600],
      [[7, 16], 'An <b>enum</b> limits a field to a fixed set of values. The server rejects anything else, in queries and in answers.', { add: 'gql2-e', hot: 'gql2-bl4' }, 3600],
      [[17, 18, 19, 20], '<b>Query</b> is the root type: its fields are the entry points. book(id) returns a nullable Book (not found is null); books returns a list.', { add: 'gql2-q gql2-wq', hot: 'gql2-q' }, 4000],
      [[9], 'Lists combine with !: <b>[String!]!</b> means the list is always there and no item is null. It is the usual choice for lists.', { add: 'gql2-g gql2-nt', hot: 'gql2-bl6 gql2-g3a gql2-g3b gql2-g3c', text: { 'gql2-nt': 'An empty list is fine: <b>[ ]</b>. A missing list or a null item is not.' } }, 4200],
      [[1, 21], 'Clients, servers and tools all read the same schema. Change it with care: it is a <b>promise</b>.', { add: 'gql2-moral', del: 'gql2-nt' }, 3600]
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
  var F3 = ['Fields', 'Nesting', 'Arguments', 'Variables', 'Aliases', 'Fragments', C3.code.typename, 'Validation'];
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
    level: 'core', id: 'queries', title: 'Writing Queries', pillar: 'Queries', file: 'bookClient.js',
    tag: 'A query is a <b>selection of fields</b>. The answer comes back in <b>the same shape</b>, and arguments, variables, aliases and fragments make queries precise and reusable.',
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
      G.box('gql3-q', 20, 16, 330, '<div class="gql-hd">Query</div><div class="gql-pre" id="gql3-qt"></div>', 'purple'),
      G.box('gql3-r', 410, 16, 370, '<div class="gql-hd">Response</div><div class="gql-pre" id="gql3-rt"></div>', 'green'),
      G.chip('gql3-v', 20, 236, esc(C3.code.vars), 'blue')
    ].concat(chips3, [G.moral('gql3-moral', 'Ask for a shape, get back that shape')]),
    texts: { 'gql3-qt': '', 'gql3-rt': '' },
    steps: [
      [[1], 'The smallest query is a list of <b>fields</b>. The response has the <b>same shape</b>, wrapped in a <b>data</b> key.', q3(0, { on: ALL3 }), 3600],
      [[1], 'Object fields need their own selection in braces: <b>author { name }</b>. Nesting follows the links in the schema.', q3(1, { hot: 'gql3-r' }), 3600],
      [[12], 'Fields can take <b>arguments</b>. book(id: "b1") picks one book, and price comes back as a plain number: 1800.', q3(2), 3600],
      [[4, 17, 18], 'Real apps never paste values into the query text. They declare <b>variables</b> ($id: ID!) and send the values as separate JSON.', q3(3, { add: 'gql3-v', hot: 'gql3-v' }), 4000],
      [[11, 12, 13], 'The same field twice needs different keys. <b>Aliases</b> (a:, b:) name each result, so two books come back side by side.', q3(4, { del: 'gql3-v' }), 3800],
      [[5, 7], 'A <b>fragment</b> is a reusable set of fields. ...Card spreads title and price into both books, and a UI component can own it.', q3(5), 4000],
      [[7, 21], '<b>__typename</b> asks the server which type it returned. Client caches rely on it, together with id.', q3(6), 3600],
      [[16, 20], 'Queries are <b>validated</b> against the schema before anything runs. Asking for a field that does not exist fails at once, with its line and column.', q3(7, { hot: 'gql3-r' }), 4200],
      [[1, 21], 'Every query reads like the JSON it will return. That makes front-end code simple to write and review.', q3(1, { add: 'gql3-moral', tone: fState3(8) }), 3600]
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-graphql': {
      facts: [['GraphQL', 'A query language for APIs plus a runtime that answers queries against a typed schema'],
        ['Over-fetching', 'Getting fields you do not use, because the endpoint returns a fixed shape'],
        ['Under-fetching', 'One endpoint does not have everything, so the client makes extra calls'],
        ['Single endpoint', 'Usually one URL such as /graphql; the query, not the URL, says what you want']],
      pitfalls: ['Thinking GraphQL is a database. It is an API layer: resolvers still read databases and services.',
        'Choosing it for one simple client with one screen. REST or plain JSON may be cheaper to build and cache.',
        'Forgetting that HTTP caching by URL does not work for POST requests to one endpoint.'],
      uses: ['Mobile apps on slow networks, where fewer round trips and smaller answers matter.', 'One API serving web, iOS and Android screens that each need different fields.'],
      interview: [{ q: 'What problems does GraphQL solve compared with REST?', a: 'Over-fetching and under-fetching: the client asks for exactly the fields it needs, across related objects, in one request, against a typed schema.' },
        { q: 'When would you not choose GraphQL?', a: 'Simple CRUD with one client, file downloads, or when CDN caching by URL is the main need. It adds server complexity and caching work.' }]
    },
    'schema-types': {
      facts: [['SDL', 'Schema Definition Language: the text syntax for types, such as type Book { title: String! }'],
        ['Scalar', 'A leaf value: Int (32-bit), Float, String, Boolean, ID, or a custom scalar such as DateTime'],
        ['Non-null (!)', 'The field is never null; if it cannot be resolved, the null moves up to the parent'],
        ['Root types', 'Query, Mutation and Subscription: the entry points of the schema']],
      pitfalls: ['Making every field non-null. When one fails, the null bubbles up and can wipe out a whole object.',
        'Using Int for money in cents or yen beyond about 2.1 billion. Int is 32-bit; use a custom scalar or a string for large values.',
        'Mirroring database tables one to one instead of designing for what clients need.'],
      uses: ['A schema file is reviewed like an API contract before any resolver is written.', 'Code generators read the schema to create typed client and server code.'],
      interview: [{ q: 'What is the difference between [String]! and [String!]?', a: '[String]! means the list is never null but items may be. [String!] means the list may be null but items never are.' },
        { q: 'What is the ID type?', a: 'A scalar for unique identifiers. It is serialized as a string, even if the value looks like a number.' }]
    },
    'queries': {
      facts: [['Selection set', 'The fields in braces that you ask for on an object'], ['Variables', 'Typed inputs declared as $name: Type and sent as separate JSON'],
        ['Alias', 'A new key for a field result, such as a: book(id: "b1")'], ['Fragment', 'A named, reusable selection on a type, used with ...Name']],
      pitfalls: ['Building query strings with string concatenation. Use variables: safer, and the query text stays the same.',
        'Forgetting a selection on an object field. "author" alone is invalid; you must say which author fields you want.',
        'Leaving out operation names. Named operations make logs, traces and persisted queries much easier.'],
      uses: ['React and mobile components declare their data needs as fragments next to the UI code.', 'GraphiQL and similar explorers use introspection to autocomplete queries.'],
      interview: [{ q: 'Why use variables instead of putting values into the query?', a: 'The query text stays constant, so it can be validated, cached and persisted once; values are typed and cannot inject query syntax.' },
        { q: 'What does __typename return?', a: 'The name of the object type of that value, for example "Book". Caches and union handling depend on it.' }]
    }
  });
})();
