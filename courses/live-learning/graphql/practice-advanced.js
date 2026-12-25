/* GraphQL track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
(function () {
  var X = { code: {
    loader: [
      "import DataLoader from 'dataloader';",
      '',
      '// one loader per request',
      'const context = ({ req }) => ({',
      '  hotelLoader: new DataLoader(async (ids) => {',
      "    const rows = await db.query('SELECT * FROM hotels WHERE id = ANY($1)', [ids]);",
      '    const byId = new Map(rows.map((r) => [r.id, r]));',
      '    return ids.map((id) => byId.get(id) ?? null);   // key order, null if missing',
      '  }),',
      '});',
      '',
      'const resolvers = { Room: {',
      '  hotel: (room, _, { hotelLoader }) => hotelLoader.load(room.hotelId),',
      '} };',
      '// 30 rooms in 6 hotels: 1 + 30 = 31 queries before, 2 after'
    ].join('\n'),
    cache: [
      'const SET_FAVOURITE = gql`',
      '  mutation SetFavourite($id: ID!, $on: Boolean!) {',
      '    setFavourite(hotelId: $id, on: $on) {',
      '      id              # lets the cache find Hotel:<id>',
      '      isFavourite',
      '    }',
      '  }`;',
      '',
      "await client.mutate({ mutation: SET_FAVOURITE, variables: { id: 'h1', on: true } });",
      '// Hotel:h1.isFavourite is updated in the cache:',
      '// the list, the detail page and the header all re-render.',
      '',
      '// stock must be fresh: skip the cache',
      "client.query({ query: ROOMS_LEFT, fetchPolicy: 'network-only' });"
    ].join('\n'),
    persisted: [
      '// public, same for everyone: cache at the edge',
      '//   query TopHotels   → GET + hash, Cache-Control: public, max-age=300',
      '//   query HotelPage   → GET + hash, Cache-Control: public, max-age=60',
      '',
      '// personal: never on a shared cache',
      '//   query MyBookings  → Cache-Control: private, no-store',
      '',
      '// changes data: never GET, never cached',
      '//   mutation BookRoom → POST',
      '',
      '// first-party app only: trusted documents',
      '//   build step registers every query hash; unknown text is rejected'
    ].join('\n'),
    cost: [
      '// cost = objects the query can return (a list returns up to first items)',
      '// rooms(first: 30) { hotel { name } reviews(first: 10) { stars } }',
      '//   rooms 30 + hotels 30 + reviews 30 × 10 = 300  →  360 points',
      '',
      'const typeDefs = `',
      '  type Query { rooms(first: Int = 20, after: String): RoomConnection! }',
      '  type RoomConnection { edges: [RoomEdge!]!  pageInfo: PageInfo! }',
      '  type RoomEdge { cursor: String!  node: Room! }',
      '  type PageInfo { endCursor: String  hasNextPage: Boolean! }',
      '`;',
      '// limits: first ≤ 50, cost ≤ 1,000 per query, depth ≤ 5',
      '// next page: rooms(first: 30, after: pageInfo.endCursor)'
    ].join('\n')
  } };

  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'n-plus-one': {
      quiz: [
        { q: 'A page shows 10 books and each book\'s author, with no batching. How many SQL queries run?',
          o: ['2', '10', '11', '20'], a: 2,
          why: '1 query for the books plus 1 per book for its author: 1 + 10 = 11. That is the N+1 pattern.' },
        { q: 'The 10 books have only 4 different authors. With DataLoader, what does the batch function receive?',
          o: ['The 4 unique ids, once', '10 ids, one call each', '10 ids in one array, duplicates included', 'Only the first id'], a: 0,
          why: 'DataLoader collects the load() calls from the same tick, removes duplicate keys, and calls the batch function once with the unique keys.' },
        { q: 'The database returns authors in the order 3, 1, 4, 2. What must the batch function do?',
          o: ['Return them as they came', 'Sort them by name', 'Return only the first one', 'Return them in the order of the keys it received'], a: 3,
          why: 'DataLoader matches results to keys by position. Wrong order attaches the wrong author to a book, so map the rows by id.' },
        { q: 'Why is the loader created inside the per-request context and not once at startup?',
          o: ['Startup code cannot use async functions', 'Its cache must live only for one request, or data can leak between users', 'It is faster to create it again each time', 'DataLoader can handle only one key'], a: 1,
          why: 'A shared loader keeps cached values across requests: stale data at best, another user\'s data at worst.' }
      ],
      tryit: {
        task: '<b>What would you fix?</b> A rooms list shows 30 rooms, and <code>Room.hotel</code> runs <code>SELECT * FROM hotels WHERE id = $1</code> for each one. The 30 rooms belong to 6 hotels. Rewrite it with DataLoader and say how many queries run before and after.',
        hint: 'Create the loader in the context. The batch function gets an array of ids and must return hotels in the same order.',
        solution: X.code.loader,
        lang: 'javascript'
      }
    },
    'normalized-cache': {
      quiz: [
        { q: 'What key does a default normalized cache use for the book with id "b1"?',
          o: ['"b1"', '"Book:b1"', '"ROOT_QUERY.b1"', 'The query text'], a: 1,
          why: 'Objects are keyed by __typename and id together, so a Book b1 and an Author b1 never collide.' },
        { q: 'After setPrice, both screens showed ¥1,600 without a refetch. Why?',
          o: ['The payload had __typename and id, so the single Book:b1 entry was updated', 'The client polled the server', 'The server pushed the change over a socket', 'Both screens ran their queries again'], a: 0,
          why: 'Both screens read the same entry. Updating it once re-renders every query that references it.' },
        { q: 'The mutation payload leaves out id. What do the screens show?',
          o: ['¥1,600 on both', '¥1,600 on the detail page only', 'An error', 'The old ¥1,800: the cache cannot tell which object changed'], a: 3,
          why: 'Without an id the cache cannot match the result to Book:b1, so the cached price stays stale.' },
        { q: 'A new book is created. Why does the list not show it automatically?',
          o: ['New objects are never cached', 'Lists are cached for one hour', 'The cache does not know which lists the new object belongs to', 'Mutations cannot return objects'], a: 2,
          why: 'Normalization can update existing objects, but adding to a list is a decision: use cache.modify or refetch the list.' }
      ],
      tryit: {
        task: '<b>What would you write?</b> In the hotel app, a heart button marks a hotel as a favourite. The list, the detail page and a header counter all show it. Write the mutation so every screen updates without a refetch, and say which query should skip the cache.',
        hint: 'Return the changed hotel with its id and the changed field. Data that must be correct right now needs a different fetch policy.',
        solution: X.code.cache,
        lang: 'javascript'
      }
    },
    'persisted-queries': {
      quiz: [
        { q: 'Why can a CDN not cache normal GraphQL reads?',
          o: ['They are sent as POST to one URL', 'JSON cannot be cached', 'GraphQL answers are always personal', 'CDNs do not support HTTPS'], a: 0,
          why: 'HTTP caches key on the method and URL and do not cache POST by default. Persisted queries let reads go as GET with a stable URL.' },
        { q: 'The client sends a hash the server has never seen. What happens next?',
          o: ['The server guesses the query', 'The CDN answers from its cache', 'The request fails forever', 'The server answers PersistedQueryNotFound and the client resends with the full text'], a: 3,
          why: 'With automatic persisted queries, the full text is sent once; the server stores hash → text and later requests need only the hash.' },
        { q: '1,000 requests arrive in one minute and 1 reaches the server. What is the hit rate?',
          o: ['90%', '99%', '99.9%', '100%'], a: 2,
          why: '999 of 1,000 were answered by the CDN: 999 / 1,000 = 99.9%.' },
        { q: 'Which answer must never be stored on a shared CDN?',
          o: ['Top sellers', 'A customer\'s cart', 'Store opening hours', 'A product price list'], a: 1,
          why: 'A cart belongs to one person. Mark it private, no-store, or another user could receive it.' }
      ],
      tryit: {
        task: '<b>What would you decide?</b> The hotel app has four operations: TopHotels (same for all), HotelPage (same for all), MyBookings (personal) and the BookRoom mutation. For each, choose GET or POST and a Cache-Control policy. Add one safety rule for the first-party mobile app.',
        hint: 'Only reads that are the same for everyone belong on a shared cache. Writes never use GET.',
        solution: X.code.persisted,
        lang: 'javascript'
      }
    },
    'query-cost': {
      quiz: [
        { q: 'Nested books(first: 50) → author → books(first: 50) → author → books(first: 50). How many books are at the bottom level?',
          o: ['150', '2,500', '125,000', '130,100'], a: 2,
          why: '50 × 50 × 50 = 125,000. The whole tree, counting authors and all levels, is 130,100 objects.' },
        { q: 'Why is a depth limit alone not enough?',
          o: ['A shallow query like books(first: 5000) can still be huge', 'Depth cannot be measured before execution', 'Depth limits slow down every query', 'Clients can turn depth limits off'], a: 0,
          why: 'books(first: 5000) is only 2 levels deep. Cost analysis and a page-size cap handle wide queries.' },
        { q: 'With a budget of 5,000 points an hour, how many 40-point pages can a client read?',
          o: ['40', '100', '200', '125'], a: 3,
          why: '5,000 / 40 = 125. Rate limiting by points charges big queries more than small ones.' },
        { q: 'Why do connections use cursors instead of offsets?',
          o: ['Cursors are shorter to type', 'A cursor marks a position, so new rows do not cause skipped or repeated items', 'Offsets are not allowed in GraphQL', 'Cursors make each page smaller'], a: 1,
          why: 'With offsets, an insert shifts every later page. A cursor says "after this item", which stays stable.' }
      ],
      tryit: {
        task: '<b>What would you set?</b> The hotel API lets clients ask <code>rooms(first: 30) { hotel { name } reviews(first: 10) { stars } }</code>. Estimate the cost as the number of objects it can return, define a connection type for rooms, and choose limits for page size, cost and depth.',
        hint: 'Rooms cost 30, one hotel per room adds 30, and 10 reviews per room add 30 × 10. Then cap first and the total.',
        solution: X.code.cost,
        lang: 'javascript'
      }
    }
  });
})();
