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
    level: 'adv', id: 'n-plus-one', title: 'The N+1 Problem and DataLoader', pillar: 'Performance', file: 'authorLoader.js',
    tag: 'One list plus one query <b>per item</b> is the N+1 problem. <b>DataLoader</b> collects the keys, removes duplicates and loads them in <b>one batch</b>.',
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
      G.box('gql7-bk', 20, 170, 240, '<div class="gql-hd">books · 1 query</div><div>' + sq7 + '</div><div class="gql-sm">Number = authorId of each book</div>', 'blue'),
      G.pre('gql7-log', 280, 14, 320, LOG7, 'gray'),
      G.box('gql7-ct', 620, 14, 160, '<div class="gql-hd">DB queries</div><div class="gql-big" id="gql7-n"></div>' + G.bar('gql7-b', 'red'), 'gray'),
      G.box('gql7-sc', 620, 146, 160, '<div class="gql-hd">Queries per page</div>' + G.row('10 books', '<span id="gql7-s1"></span>') + G.row('100 books', '<span id="gql7-s2"></span>'), 'gray'),
      G.box('gql7-dl', 280, 258, 320, '<div class="gql-hd">DataLoader · one per request</div><div class="gql-pre" id="gql7-keys"></div>', 'purple'),
      G.note('gql7-nt', 620, 258, 160, '', 'amber'),
      G.moral('gql7-moral', 'Batch and cache per request: 11 queries become 2')
    ],
    parts: K7,
    texts: { 'gql7-logt': esc(C7.code.books), 'gql7-n': C7.code.n(1), 'gql7-keys': '', 'gql7-s1': C7.code.n(NAIVE7), 'gql7-s2': C7.code.n(BIG7 + 1), 'gql7-nt': '' },
    bars: { 'gql7-b': 9 },
    steps: [
      [[1], 'The page asks for <b>10 books</b> and each book\'s author. The books come from <b>one query</b>. So far, so good.', { on: 'gql7-q gql7-bk gql7-log gql7-ct' }, 3600],
      [[2, 3, 4, 5], 'Book.author runs <b>once per book</b>, and each call sends its own SQL query. Ten books, ten more queries.', { add: 'gql7-w0', tone: { 'gql7-ct': 'red', 'gql7-log': 'red' }, text: { 'gql7-logt': esc(LOG7), 'gql7-n': C7.code.n(NAIVE7) }, bar: { 'gql7-b': 100 }, flash: 'gql7-n',
        fx: function (a) { if (!a.instant) { a.send('gql7-bk', 'gql7-log', '×10'); } } }, 4000],
      [[6], 'That is the <b>N+1 problem</b>: 1 query for the list, plus N for the items. Author 1 is even fetched <b>three times</b>.', { hot: 'gql7-k0 gql7-k2 gql7-k6' }, 3800],
      [[6], 'It grows with the page: <b>100 books</b> mean <b>101 queries</b> for one request. Each one is fast; together they load the database and fill the connection pool.', { add: 'gql7-sc', hot: 'gql7-sc' }, 4200],
      [[8, 9, 10, 17, 18], 'The fix: <b>DataLoader</b>. The resolver calls <b>load(authorId)</b> instead of querying. The loader only collects the keys for now.', { add: 'gql7-dl gql7-w1', tone: { 'gql7-log': 'gray' }, text: { 'gql7-logt': esc(C7.code.books), 'gql7-n': C7.code.n(1), 'gql7-keys': esc(CALLS7) }, bar: { 'gql7-b': 9 } }, 4000],
      [[10, 11], 'After the current tick, the loader calls its <b>batch function once</b> with the keys. Duplicates are removed: 10 calls, <b>4 unique ids</b>.', { text: { 'gql7-keys': esc(CALLS7 + '\n→ ' + C7.code.uniq) }, hot: 'gql7-dl', flash: 'gql7-dl' }, 4000],
      [[11, 12], 'One SQL query with <b>WHERE id = ANY(...)</b> loads all four authors. The log now holds <b>2 queries</b> instead of 11.', { add: 'gql7-w2', tone: { 'gql7-ct': 'green', 'gql7-log': 'green' }, text: { 'gql7-logt': esc(LOGB7), 'gql7-n': C7.code.n(BATCH7), 'gql7-s1': C7.code.arrow(NAIVE7, BATCH7), 'gql7-s2': C7.code.arrow(BIG7 + 1, BATCH7) }, bar: { 'gql7-b': Math.round(BATCH7 / NAIVE7 * 100) }, flash: 'gql7-n',
        fx: function (a) { if (!a.instant) { a.send('gql7-dl', 'gql7-log', '1'); } } }, 4000],
      [[13, 14], 'The database returns rows in any order. The batch function must return results <b>in the same order as the keys</b>, with null for a missing id.', { add: 'gql7-nt', text: { 'gql7-keys': esc(C7.code.back), 'gql7-nt': 'Wrong order = the wrong author on a book. <b>Map by id</b>.' } }, 4200],
      [[10, 20], 'Create the loader <b>per request</b>, in context. A global loader would cache one user\'s data and show it to another.', { add: 'gql7-moral', del: 'gql7-w1 gql7-w2', text: { 'gql7-nt': 'New loader per request: its cache lives only for that request.' } }, 3800]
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
    level: 'adv', id: 'normalized-cache', title: 'Client Caching and Normalization', pillar: 'Caching', file: 'apolloCache.js',
    tag: 'A GraphQL client cache splits answers into objects keyed by <b>__typename + id</b>. Every screen reads the same copy, so one update reaches them all.',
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
      G.box('gql8-s1', 20, 14, 200, '<div class="gql-hd">List screen</div>' + G.row('Tea Basics', '<span id="gql8-p1"></span>') + G.row('Kyoto on Foot', '<span id="gql8-p2"></span>'), 'blue'),
      G.box('gql8-s2', 20, 262, 200, '<div class="gql-hd">Detail screen · b1</div>' + G.row('Tea Basics', '<span id="gql8-p3"></span>') + G.row('Author', 'Mei Ono'), 'blue'),
      G.pre('gql8-r', 270, 14, 220, C8.code.resp, 'purple'),
      G.box('gql8-c', 520, 14, 260, '<div class="gql-hd">InMemoryCache</div>' + row8(0, C8.code.root) + row8(1, C8.code.b1) + row8(2, C8.code.b2) + row8(3, C8.code.a1), 'gray'),
      G.box('gql8-net', 20, 140, 200, G.row('Network requests', '<span id="gql8-n"></span>'), 'gray'),
      G.note('gql8-nt', 270, 300, 230, '', 'amber'),
      G.moral('gql8-moral', 'One object, one cache entry, every screen up to date')
    ],
    parts: 'gql8-c0 gql8-c1 gql8-c2 gql8-c3',
    texts: { 'gql8-rt': esc(C8.code.resp), 'gql8-c0v': BASE8['gql8-c0v'], 'gql8-c1v': BASE8['gql8-c1v'], 'gql8-c2v': BASE8['gql8-c2v'], 'gql8-c3v': '',
      'gql8-p1': C8.code.yen(PRICE8[0]), 'gql8-p2': C8.code.yen(PRICE8[1]), 'gql8-p3': C8.code.yen(PRICE8[0]), 'gql8-n': C8.code.n(1), 'gql8-nt': '' },
    steps: [
      [[8, 12], 'The list screen runs its query. The answer is a <b>tree</b>: a books array holding two Book objects, each with __typename and id.', { on: 'gql8-r gql8-net', hot: 'gql8-r' }, 3800],
      [[5], 'The cache <b>normalizes</b> it: every object becomes one flat entry keyed by <b>__typename:id</b>. The list itself only holds <b>references</b>.', { add: 'gql8-c gql8-w1', hot: 'gql8-c1 gql8-c2' }, 4000],
      [[12], 'The list screen reads from the cache and renders. One network request so far.', { add: 'gql8-s1', hot: 'gql8-s1', fx: function (a) { if (!a.instant) a.send('gql8-c', 'gql8-s1', 'Book:b1'); } }, 3400],
      [[9, 10, 13], 'Opening book b1 runs the detail query. Its Book:b1 is <b>merged into the same entry</b>, not stored twice, and Author:a1 is added.', { add: 'gql8-s2', text: { 'gql8-rt': esc(C8.code.det), 'gql8-n': C8.code.n(2), 'gql8-c0v': esc(C8.code.rootV.join('\n')), 'gql8-c1v': esc(C8.code.b1V(PRICE8[0], true)), 'gql8-c3v': esc(C8.code.a1V) }, hot: 'gql8-c1 gql8-c3' }, 4200],
      [[14], 'Open b1 again: the default <b>cache-first</b> policy finds every field in the cache, so there is <b>no request</b>. Still 2.', { hot: 'gql8-net', flash: 'gql8-net' }, 3600],
      [[16, 17, 18], 'A sale: setPrice returns the book <b>with its id</b>. The cache updates Book:b1, and <b>both screens</b> show ¥1,600 with no refetch.', { add: 'gql8-w2', tone: { 'gql8-s1': 'green', 'gql8-s2': 'green' }, text: { 'gql8-rt': esc(C8.code.mut), 'gql8-n': C8.code.n(3), 'gql8-c1v': esc(C8.code.b1V(SALE8, true)), 'gql8-p1': C8.code.yen(SALE8), 'gql8-p3': C8.code.yen(SALE8) }, hot: 'gql8-c1', flash: 'gql8-p1 gql8-p3' }, 4200],
      [[17], 'Leave out id in the payload and the cache cannot tell which object changed. The screens keep showing <b>¥1,800</b>: stale data.', { del: 'gql8-w2', tone: { 'gql8-s1': 'red', 'gql8-s2': 'red', 'gql8-r': 'red' }, text: { 'gql8-rt': esc(C8.code.mutNoId), 'gql8-n': C8.code.n(3), 'gql8-c1v': esc(C8.code.b1V(PRICE8[0], true)), 'gql8-p1': C8.code.yen(PRICE8[0]), 'gql8-p3': C8.code.yen(PRICE8[0]) }, hot: 'gql8-r' }, 4000],
      [[8], 'Lists are the other gap: after a <b>create</b>, the cache cannot know which lists the new book belongs to. Update them yourself or refetch.', { add: 'gql8-nt', tone: { 'gql8-s1': 'blue', 'gql8-s2': 'blue', 'gql8-r': 'purple' }, text: { 'gql8-rt': esc(C8.code.mut), 'gql8-c1v': esc(C8.code.b1V(SALE8, true)), 'gql8-p1': C8.code.yen(SALE8), 'gql8-p3': C8.code.yen(SALE8), 'gql8-nt': 'New item? Use <b>cache.modify</b> or refetch the list.' } }, 4000],
      [[5, 18], 'Always select <b>id</b> (and let the client add __typename). Then the cache stays one source of truth for every screen.', { add: 'gql8-moral', del: 'gql8-nt' }, 3600]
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
    level: 'adv', id: 'persisted-queries', title: 'HTTP Caching and Persisted Queries', pillar: 'Caching', file: 'persisted.js',
    tag: 'A CDN cannot cache POST requests. <b>Persisted queries</b> replace the query text with a <b>hash</b>, so reads can travel as <b>GET</b> and be cached at the edge.',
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
      G.box('gql9-cl', 20, 20, 160, '<div class="gql-hd">Browser</div><div class="gql-sm">Top sellers widget</div>', 'blue'),
      G.box('gql9-cdn', 320, 20, 140, '<div class="gql-hd">CDN edge</div><div class="gql-sm" id="gql9-cdnt"></div>', 'gray'),
      G.box('gql9-sv', 600, 20, 180, '<div class="gql-hd">GraphQL server</div><div class="gql-sm">Persisted query store</div><div class="gql-pre" id="gql9-st"></div>', 'gray'),
      G.pre('gql9-rq', 20, 130, 370, C9.code.post, 'purple'),
      G.pre('gql9-rs', 410, 130, 370, '', 'green'),
      G.chip('gql9-h', 20, 244, esc(C9.code.hash), 'amber'),
      G.box('gql9-hit', 410, 236, 370, '<div class="gql-hd">1,000 requests in one minute</div>' + G.row('Answered by CDN', '<span id="gql9-c1"></span>') + G.bar('gql9-b0', 'green') + G.row('Reached the server', C9.code.n(ORIGIN9)) + G.bar('gql9-b1', 'red'), 'gray'),
      G.note('gql9-nt', 20, 290, 370, '', 'amber'),
      G.moral('gql9-moral', 'Hash the query, send reads as GET, let the edge cache them')
    ],
    texts: { 'gql9-cdnt': esc(C9.code.pass), 'gql9-st': '', 'gql9-rqt': esc(C9.code.post), 'gql9-rst': '', 'gql9-c1': C9.code.n(REQ9 - ORIGIN9), 'gql9-nt': '' },
    bars: { 'gql9-b0': 0, 'gql9-b1': 0 },
    steps: [
      [[1], 'A normal GraphQL read is a <b>POST</b> with the query text in the body. Caches and CDNs pass POST requests straight through.', { on: 'gql9-cl gql9-cdn gql9-sv gql9-rq gql9-w0 gql9-w1', tone: { 'gql9-w0': 'red', 'gql9-w1': 'red' },
        fx: function (a) { if (!a.instant) a.send('gql9-cl', 'gql9-sv', 'POST'); } }, 3800],
      [[2], 'The app hashes the query text with <b>SHA-256</b>. The 64-character hash names the query, whatever its length.', { add: 'gql9-h', hot: 'gql9-h' }, 3600],
      [[4, 5, 6, 7], 'Now it sends <b>only the hash</b>, as a GET. The first time, the server has never seen it and answers <b>PersistedQueryNotFound</b>.', { tone: { 'gql9-w0': 'amber', 'gql9-w1': 'amber', 'gql9-rs': 'red' }, add: 'gql9-rs', text: { 'gql9-rqt': esc(C9.code.get), 'gql9-rst': esc(C9.code.nf), 'gql9-cdnt': esc(C9.code.miss) } }, 4000],
      [[9, 10, 11, 12], 'The client retries <b>once</b> with hash and text. The server checks the hash matches, stores it and answers with a <b>Cache-Control</b> header.', { tone: { 'gql9-rs': 'green' }, text: { 'gql9-rqt': esc(C9.code.retry), 'gql9-rst': esc(C9.code.ok), 'gql9-st': esc(C9.code.store) }, hot: 'gql9-sv' }, 4200],
      [[4, 5, 6, 7], 'From now on every visitor sends the same short GET. The CDN stores the answer for <b>60 seconds</b> and serves it from the edge.', { tone: { 'gql9-w0': 'green', 'gql9-w1': 'gray', 'gql9-cdn': 'green' }, text: { 'gql9-rqt': esc(C9.code.get), 'gql9-cdnt': esc(C9.code.hit) },
        fx: function (a) { if (!a.instant) a.send('gql9-cdn', 'gql9-cl', 'HIT'); } }, 4000],
      [[15], 'In one busy minute, <b>1,000 requests</b> arrive and only <b>1</b> reaches the server: a 99.9% hit rate for the top sellers widget.', { add: 'gql9-hit', bar: { 'gql9-b0': 100, 'gql9-b1': 1 }, hot: 'gql9-hit' }, 4000],
      [[16, 17], 'Only cache what is the <b>same for everyone</b>. A cart or account answer needs private, no-store, and mutations always stay POST.', { add: 'gql9-nt', text: { 'gql9-nt': '<b>public</b>: top sellers, prices.<br><b>private, no-store</b>: cart, orders, profile.' } }, 4000],
      [[2], 'Going further, <b>trusted documents</b> register every query at build time, and the server refuses any query it does not know.', { tone: { 'gql9-sv': 'purple' }, text: { 'gql9-nt': 'Allowlist: unknown query text → <b>rejected</b>. Attackers cannot send their own queries.' } }, 4000],
      [[1, 15], 'Hashes make queries short and cacheable. Choose what to cache with care.', { add: 'gql9-moral', del: 'gql9-nt' }, 3600]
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
    level: 'adv', id: 'query-cost', title: 'Limits: Depth, Cost and Pagination', pillar: 'Security', file: 'limits.js',
    tag: 'Clients write the queries, so one request can ask for <b>millions of objects</b>. Depth limits, <b>cost analysis</b> and capped <b>cursor pagination</b> keep the server safe.',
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
      G.box('gql10-tr', 340, 14, 250, '<div class="gql-hd">Objects at each level</div>' + LV10.map(lvRow10).join('') +
        G.row('Total', '<span id="gql10-tot">' + C10.code.n(SUM10) + '</span>'), 'gray'),
      G.box('gql10-gate', 610, 14, 170, '<div class="gql-hd">Validation</div><div class="gql-sm" id="gql10-gt"></div>', 'gray'),
      G.box('gql10-pg', 340, 14, 250, '<div class="gql-hd">Pages of 20</div><div id="gql10-pgs"></div><div class="gql-sm" id="gql10-pgt"></div>', 'blue'),
      G.pre('gql10-nx', 340, 130, 250, C10.code.next, 'green'),
      G.box('gql10-rl', 610, 268, 170, '<div class="gql-hd">Rate limit</div>' + G.row('Per hour', C10.code.n(HOUR10)) + G.row('Per page', SAFE10) + G.row('Pages', HOUR10 / SAFE10), 'amber'),
      G.note('gql10-nt', 20, 300, 300, '', 'amber'),
      G.moral('gql10-moral', 'Never trust query size: limit depth, cost and page size')
    ],
    texts: { 'gql10-qt': esc(C10.code.evil), 'gql10-gt': '', 'gql10-pgs': '', 'gql10-pgt': '', 'gql10-nt': '' },
    bars: BAR0,
    steps: [
      [[1], 'Book.author and Author.books point at each other, so a client can nest them <b>without end</b>. This query is only seven lines long.', { on: 'gql10-q' }, 3800],
      [[1], 'Count the objects level by level: 50 books, 50 authors, then <b>2,500</b>, 2,500 and <b>125,000</b> books at the bottom.', { add: 'gql10-tr gql10-w0', bar: BAR10, tone: { 'gql10-tr': 'red' } }, 4000],
      [[1], 'In total <b>130,100 objects</b> from one small request. Send a few in parallel and the database is busy for everyone: a cheap denial-of-service.', { hot: 'gql10-tr', flash: 'gql10-tot' }, 4000],
      [[2, 3], 'A <b>depth limit</b> rejects it during validation, before any resolver runs: this query is 6 levels deep, the limit is 5.', { add: 'gql10-gate', tone: { 'gql10-gate': 'red' }, text: { 'gql10-gt': esc(C10.code.depth(LV10.length + 1)) }, flash: 'gql10-gate' }, 4000],
      [[3], 'Depth alone is not enough. <b>books(first: 5000)</b> is only 2 levels deep, yet it asks for 5,000 rows at once.', { del: 'gql10-tr gql10-w0', tone: { 'gql10-gate': 'green', 'gql10-q': 'amber' }, text: { 'gql10-qt': esc(C10.code.wide), 'gql10-gt': 'depth 2 ✓' } }, 3800],
      [[4, 5, 6, 18], '<b>Cost analysis</b> estimates how many objects a query can return, from each list\'s page size. 5,000 is over the limit of 1,000, and first is capped at 100 anyway.', { tone: { 'gql10-gate': 'red' }, text: { 'gql10-gt': esc(C10.code.cost(WIDE10)) }, hot: 'gql10-gate' }, 4000],
      [[11, 12, 13, 14, 15, 16], 'Lists are read in pages. The <b>connection</b> pattern returns edges (cursor + node) and <b>pageInfo</b>. Up to 20 books and 20 authors: a cost of 40.', { add: 'gql10-pg', tone: { 'gql10-gate': 'green', 'gql10-q': 'purple' }, text: { 'gql10-qt': esc(C10.code.page), 'gql10-gt': esc(C10.code.okc),
        'gql10-pgs': '<span class="gql-tag" style="--c:var(--green)">1–20</span>', 'gql10-pgt': 'hasNextPage: true' } }, 4200],
      [[12, 16], 'The next page passes <b>endCursor</b> as after. Unlike an offset, a cursor does not skip or repeat rows when new books are added.', { add: 'gql10-nx', text: { 'gql10-pgs': '<span class="gql-tag" style="--c:var(--green)">1–20</span> <span class="gql-tag" style="--c:var(--blue)">21–40</span>' } }, 4000],
      [[19], 'A <b>rate limit in points</b> finishes the job: 5,000 points an hour lets a client read <b>125 pages</b> like this, but not one giant query.', { add: 'gql10-rl gql10-moral', hot: 'gql10-rl' }, 4000]
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n-plus-one': {
      facts: [['N+1', 'One query for a list plus one query per item: grows with the list size'],
        ['DataLoader', 'A small library that batches load(key) calls made in the same tick and caches them per request'],
        ['Batch function', 'Receives an array of keys, returns a promise of values in the same order and length'],
        ['Per-request cache', 'The same key asked twice in one request is loaded once']],
      pitfalls: ['Creating one global DataLoader. Its cache then outlives the request and can leak data between users.',
        'Returning batch results in database order instead of key order: authors get attached to the wrong books.',
        'Fixing N+1 in SQL only. The same pattern happens with REST or gRPC calls to other services.'],
      uses: ['Any list field whose items need a related object: authors of books, products of order lines.', 'A BFF that calls a user service: batch endpoint plus DataLoader turns 50 HTTP calls into 1.'],
      interview: [{ q: 'What is the N+1 problem in GraphQL?', a: 'A list resolver returns N items and a child resolver then runs once per item, making 1 + N data calls. It is fixed by batching, usually with DataLoader.' },
        { q: 'Why must a DataLoader be created per request?', a: 'Its cache is meant to live for one request. Shared across requests it would serve stale data and could expose one user\'s data to another.' }]
    },
    'normalized-cache': {
      facts: [['Normalization', 'Storing each object once, keyed by type and id, with references between them'],
        ['Cache key', 'By default __typename:id, for example Book:b1'],
        ['cache-first', 'Default fetch policy: use the cache if every field is there, else go to the network'],
        ['cache.modify', 'Edits cached fields directly, for example to add a new item to a list']],
      pitfalls: ['Not selecting id. Objects cannot be normalized and updates do not reach other screens.',
        'Expecting lists to update after a create. The cache does not know where a new object belongs.',
        'Using cache-first for data that must be fresh, such as stock or a balance. Use network-only or a short poll there.'],
      uses: ['Single-page apps where a list, a detail page and a header badge show the same object.', 'Optimistic UI: write the expected result into the cache before the server answers.'],
      interview: [{ q: 'How does a normalized cache update two screens after one mutation?', a: 'The mutation payload contains __typename and id, so the cache finds the single entry, updates its fields, and every query that references it re-renders.' },
        { q: 'When would you choose network-only?', a: 'When data changes often or must be correct right now, such as stock, prices at checkout or permissions.' }]
    },
    'persisted-queries': {
      facts: [['APQ', 'Automatic persisted queries: the client sends a SHA-256 hash and the full text only when the server asks'],
        ['PersistedQueryNotFound', 'The error a server returns when it does not know a hash yet'],
        ['GET for reads', 'GraphQL over HTTP allows queries as GET; mutations must not use GET'],
        ['Trusted documents', 'An allowlist of queries registered at build time; anything else is refused']],
      pitfalls: ['Caching responses that depend on the user (cart, account) on a shared CDN.',
        'Forgetting to vary the cache by variables and headers that change the answer, such as language.',
        'Allowing GET for mutations, which lets a link or image tag change data.'],
      uses: ['Product listings, rankings and news feeds that are the same for every visitor.', 'Mobile apps that ship with a fixed set of queries and lock the server to them.'],
      interview: [{ q: 'Why is GraphQL harder to cache at the HTTP layer than REST?', a: 'Reads usually go as POST to one URL, and HTTP caches key on method and URL. Persisted queries over GET give each query a stable, cacheable URL.' },
        { q: 'What is the difference between APQ and trusted documents?', a: 'APQ registers any query the first time it is seen, mainly to save bandwidth. Trusted documents only accept queries registered in advance, which also blocks unknown queries.' }]
    },
    'query-cost': {
      facts: [['Depth limit', 'Maximum nesting of fields; checked during validation'],
        ['Cost analysis', 'An estimate of work per query, for example how many objects it can return'],
        ['Connection', 'Pagination pattern: edges with cursor and node, plus pageInfo'],
        ['Cursor', 'An opaque marker for a position in a list, often base64; clients pass it back as after']],
      pitfalls: ['Allowing lists without a maximum page size. first: 100000 is one request.',
        'Using only a depth limit. Wide, shallow queries can be just as expensive.',
        'Leaving introspection and verbose errors open in production for a private API, which helps attackers map it.'],
      uses: ['Public APIs that charge each client a points budget per hour.', 'Infinite scroll in apps, built on first/after and hasNextPage.'],
      interview: [{ q: 'How do you protect a GraphQL server from expensive queries?', a: 'Validate depth and estimated cost before execution, cap page sizes, add timeouts, rate-limit by cost, and for first-party apps accept only trusted documents.' },
        { q: 'Why use cursor pagination instead of offset?', a: 'A cursor marks a position, so inserts and deletes do not shift pages; offsets can skip or repeat rows and get slow on deep pages.' }]
    }
  });
})();
