/* GraphQL track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
(function () {
  var X = { code: {
    starter: [
      '// server.js · Bento Board API (fictional) · Node 18+',
      '// npm install graphql graphql-yoga dataloader',
      "import { createServer } from 'node:http';",
      "import { createSchema, createYoga } from 'graphql-yoga';",
      '',
      '// in-memory data: shops and bentos',
      'const shops = [',
      "  { id: 's1', name: 'Kame Deli', area: 'Shibuya' },",
      "  { id: 's2', name: 'Midori Box', area: 'Ueno' },",
      '];',
      'const bentos = [',
      "  { id: 'b1', shopId: 's1', name: 'Salmon bento', price: 780, stock: 12 },",
      "  { id: 'b2', shopId: 's1', name: 'Karaage bento', price: 690, stock: 0 },",
      "  { id: 'b3', shopId: 's2', name: 'Veggie bento', price: 720, stock: 5 },",
      '];',
      '',
      'const typeDefs = `',
      '  type Shop { id: ID!  name: String!  area: String! }',
      '  type Bento { id: ID!  name: String!  price: Int!  stock: Int!  shop: Shop! }',
      '  type Query { bentos: [Bento!]! }',
      '`;',
      '',
      'const resolvers = {',
      '  Query: { bentos: () => bentos },',
      '  Bento: { shop: (b) => shops.find((s) => s.id === b.shopId) },   // TODO: DataLoader',
      '};',
      '',
      'const yoga = createYoga({ schema: createSchema({ typeDefs, resolvers }) });',
      "createServer(yoga).listen(4000, () => console.log('http://localhost:4000/graphql'));"
    ].join('\n')
  } };

  window.LL_TRACK = {
    cheatsheet: [
      {
        h: 'Schema (SDL)',
        rows: [
          ['type Book { … }', 'An object type: named fields, each with a type'],
          ['String! · [Book!]!', '! means never null; list and items each get their own !'],
          ['Int Float String Boolean ID', 'Built-in scalars; Int is 32-bit, ID is sent as a string'],
          ['enum Genre { … }', 'A fixed set of allowed values'],
          ['input CreateOrderInput { … }', 'Argument type for writes: scalars, enums and other inputs only'],
          ['type Query / type Mutation', 'Root types: the entry points for reads and writes'],
          ['@deprecated(reason: "…")', 'Marks a field or enum value as going away; it keeps working']
        ]
      },
      {
        h: 'Queries and operations',
        rows: [
          ['{ books { title } }', 'Selection set: the answer has the same shape, under data'],
          ['book(id: "b1")', 'Argument on a field'],
          ['query P($id: ID!) · variables', 'Typed inputs sent as separate JSON; keep the query text constant'],
          ['a: book(id: "b1")', 'Alias: a new key for a field result'],
          ['fragment Card on Book · ...Card', 'Reusable selection, often owned by a UI component'],
          ['__typename', 'The object type of a value; caches use it with id'],
          ['mutation { … }', 'Writes; top-level mutation fields run one after another']
        ]
      },
      {
        h: 'Server and execution',
        rows: [
          ['(parent, args, context, info)', 'The four resolver arguments'],
          ['Default resolver', 'Returns parent[fieldName] when no resolver is written'],
          ['context', 'Built once per request: user, data sources, loaders'],
          ['Sibling fields', 'May resolve at the same time; total time follows the slowest path'],
          ['errors[] with path', 'Failures listed next to data; a field\'s null shows where'],
          ['Null bubbling', 'A null in a non-null field moves up to the nearest nullable parent'],
          ['userErrors in payload', 'Expected business problems as typed data, not exceptions']
        ]
      },
      {
        h: 'Performance and caching',
        rows: [
          ['N+1', '1 list query + 1 query per item; grows with page size'],
          ['DataLoader', 'Batches load(key) calls of one tick, removes duplicates, caches per request'],
          ['Batch function', 'Returns values in the same order and length as the keys'],
          ['Normalized cache', 'Objects stored once as __typename:id; every screen reads the same copy'],
          ['cache-first · network-only', 'Use the cache if complete · always ask the server'],
          ['Persisted queries', 'Send a SHA-256 hash; reads can go as GET and be cached at the edge'],
          ['Cache-Control', 'public for shared data; private, no-store for personal data']
        ]
      },
      {
        h: 'Safety and operations',
        rows: [
          ['Depth limit', 'Rejects deeply nested queries during validation'],
          ['Cost analysis', 'Estimates objects a query can return; reject above a maximum'],
          ['first ≤ N', 'Always cap page size on list fields'],
          ['Connection', 'edges { cursor node } + pageInfo { endCursor hasNextPage }'],
          ['Trusted documents', 'Allowlist of known queries for first-party apps'],
          ['p95 per resolver', 'Trace every field; alert on the slow ones'],
          ['Add → deprecate → measure → remove', 'How to change a schema without a /v2']
        ]
      }
    ],
    project: {
      title: 'Bento Board: a small GraphQL API, fast and safe',
      intro: 'Build the API behind a lunch-box ordering board for office workers in Tokyo (fictional shops). You start with a working server that has an N+1 problem and no limits, and you finish with mutations, clear errors, batching, pagination and a deprecation.',
      steps: [
        '<b>Run the starter.</b> Install the three packages, start the server and query <code>{ bentos { name price shop { name } } }</code> in the browser explorer at /graphql.',
        '<b>Make N+1 visible.</b> Log each call to <code>Bento.shop</code>, then add 20 more bentos to the array and count the calls for one query.',
        '<b>Add DataLoader.</b> Create a shop loader in the per-request context, return shops in key order, and check that one query now makes a single shop lookup.',
        '<b>Add a mutation.</b> Write <code>orderBento(input: OrderBentoInput!): OrderBentoPayload!</code> that lowers stock and returns the bento plus <code>userErrors</code> when stock is too low.',
        '<b>Paginate.</b> Replace <code>bentos</code> with a connection: <code>bentos(first: Int = 10, after: String)</code> returning edges, cursors and pageInfo; reject first above 50.',
        '<b>Evolve the schema.</b> Add <code>priceInfo { amount taxIncluded }</code> (8% for food) and mark <code>price</code> as @deprecated with a reason.',
        '<b>Write it up.</b> In a short README, list the queries you tested, the call counts before and after DataLoader, and one thing you would add before going live.'
      ],
      starter: X.code.starter,
      done: [
        'One bentos query with shop names makes a single shop lookup, whatever the number of bentos.',
        'Ordering more than the stock returns userErrors with field ["quantity"] and leaves stock unchanged.',
        'Ordering 2 of the Salmon bento lowers its stock from 12 to 10, visible in the same response.',
        'bentos(first: 51) is rejected with a clear message; pages follow endCursor without repeats.',
        'price still works but shows as deprecated in the explorer, and priceInfo.taxIncluded for a 780 yen bento is 842.'
      ],
      stretch: [
        'Add a depth or cost limit and show that a deeply nested query is rejected before any resolver runs.',
        'Turn on persisted queries and send a read as GET with only the hash.',
        'Write a client page that uses a normalized cache, and show that orderBento updates the stock on two screens without a refetch.'
      ]
    }
  };
})();
