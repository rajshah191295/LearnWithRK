/* GraphQL track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
(function () {
  var X = { code: {
    why: [
      'query StoreScreen {',
      '  store(id: "s3") {',
      '    name',
      '    openingHours',
      '    staff { name }',
      '    stock(productId: "p9") { quantity }',
      '  }',
      '}',
      '// one POST /graphql instead of 3 GET requests'
    ].join('\n'),
    schema: [
      'enum RoomType { SINGLE DOUBLE SUITE }',
      '',
      'type Hotel {',
      '  id: ID!',
      '  name: String!',
      '  rooms: [Room!]!      # always a list, no null rooms',
      '}',
      '',
      'type Room {',
      '  id: ID!',
      '  type: RoomType!',
      '  pricePerNight: Int!  # yen',
      '  hotel: Hotel!',
      '  note: String         # may be null',
      '}',
      '',
      'type Query {',
      '  hotel(id: ID!): Hotel   # null when not found',
      '}'
    ].join('\n'),
    queries: [
      'query HotelPair($a: ID!, $b: ID!) {',
      '  first: hotel(id: $a) { ...HotelCard }',
      '  second: hotel(id: $b) { ...HotelCard }',
      '}',
      '',
      'fragment HotelCard on Hotel {',
      '  __typename',
      '  id',
      '  name',
      '  rooms { type pricePerNight }',
      '}',
      '',
      '// variables: { "a": "h1", "b": "h2" }'
    ].join('\n')
  } };

  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'why-graphql': {
      quiz: [
        { q: 'The order screen used 6 fields, but the three REST calls downloaded 7.3 KB with 72 fields. What is this problem called?',
          o: ['Under-fetching', 'Over-fetching', 'N+1 queries', 'Cache miss'], a: 1,
          why: 'Getting fields you do not use is <b>over-fetching</b>. Under-fetching is the other half: one call does not have everything, so you need more calls.' },
        { q: 'Why did the REST version need 2 waves of requests?',
          o: ['HTTP allows only two requests at a time', 'The server was slow', 'The customer and items calls needed the order\'s answer first', 'Mobile phones cannot send parallel requests'], a: 2,
          why: 'The second wave depended on data from the first (the customer id). Dependent calls cannot start until the earlier answer arrives, so each wave adds a round trip.' },
        { q: 'What does a GraphQL server send back for a query?',
          o: ['JSON in the same shape as the query, under a data key', 'Every field of every type in the query', 'A list of URLs to fetch next', 'The rows of the database tables involved'], a: 0,
          why: 'The answer mirrors the query: the same nesting and only the requested fields, wrapped in <b>data</b>.' },
        { q: 'Which is a real cost of moving from REST to GraphQL?',
          o: ['Clients can no longer use JSON', 'Every client must download the whole schema first', 'Queries cannot take arguments', 'HTTP caching by URL no longer works out of the box'], a: 3,
          why: 'Reads usually go as POST to one endpoint, so browser and CDN caches keyed on the URL do not help by default. Later lessons show persisted queries as one answer.' }
      ],
      tryit: {
        task: '<b>What would you write?</b> A shop app\'s store screen shows a store\'s name, opening hours, staff names and the quantity of product p9 in stock. Today it calls <code>/stores/s3</code>, <code>/stores/s3/staff</code> and <code>/stock?store=s3&amp;product=p9</code>. Write one GraphQL query for the screen.',
        hint: 'Start from a root field such as <code>store(id: "s3")</code> and nest the related data inside it. Ask only for the fields the screen shows.',
        solution: X.code.why,
        lang: 'javascript'
      }
    },
    'schema-types': {
      quiz: [
        { q: 'Which list type means "the list is always there and no item is null"?',
          o: ['[String]', '[String!]', '[String]!', '[String!]!'], a: 3,
          why: 'The inner ! makes items non-null; the outer ! makes the list itself non-null. An empty list is still allowed.' },
        { q: 'In the lesson, book(id: ID!) returns Book without a !. Why?',
          o: ['A missing book can be returned as null', 'Books are optional in the schema', 'Arguments cannot be combined with non-null returns', 'ID values are always nullable'], a: 0,
          why: 'If no book has that id, null is the honest answer. A non-null return type would turn "not found" into an error.' },
        { q: 'What does an enum like Genre { COOKING TRAVEL HISTORY } guarantee?',
          o: ['Values are stored as numbers', 'Only those values are accepted and returned', 'The field can never be null', 'Values are sorted alphabetically'], a: 1,
          why: 'An enum limits the field to a fixed set. Nullability is separate: genre: Genre can still be null unless it has a !.' },
        { q: 'How is a value of type ID sent in JSON?',
          o: ['As a number', 'As a base64 object', 'As a string', 'As a UUID object'], a: 2,
          why: 'ID is serialized as a string, even if it looks like a number. Clients should not do maths with ids.' }
      ],
      tryit: {
        task: '<b>What would you design?</b> A hotel booking API (fictional "Yado Plus") needs hotels with a name and rooms, and rooms with a type (single, double or suite), a price per night in yen, their hotel and an optional note. Write the schema in SDL, with sensible <code>!</code> marks and a root field to fetch one hotel.',
        hint: 'Use an enum for the room type. Lists of rooms are usually <code>[Room!]!</code>. Think about which fields can honestly be missing.',
        solution: X.code.schema,
        lang: 'javascript'
      }
    },
    'queries': {
      quiz: [
        { q: 'You need the price of book b1 and of book b2 in one query. What makes this valid?',
          o: ['Fragments', 'Aliases such as a: and b:', 'Variables', 'Directives'], a: 1,
          why: 'Two book fields would clash on the key "book". Aliases give each result its own key in the response.' },
        { q: 'Why should apps send values as variables instead of writing them into the query text?',
          o: ['Variables run faster on the database', 'The query text stays the same, and values are typed and cannot inject syntax', 'Only variables can contain strings', 'The server caches only variables'], a: 1,
          why: 'A constant query text can be validated, persisted and logged once; the typed variables travel as separate JSON.' },
        { q: 'A query asks for isbn13, which is not in the schema. When does it fail?',
          o: ['During validation, before any resolver runs', 'When the resolver for isbn13 throws', 'Only if the database has no such column', 'It does not fail; the field is returned as null'], a: 0,
          why: 'Every query is validated against the schema first. Unknown fields are rejected with a message, line and column.' },
        { q: 'What does __typename return for the book in the lesson?',
          o: ['"Query"', '"b1"', '"Book"', '"Card"'], a: 2,
          why: '__typename gives the name of the object type of that value. Caches combine it with id to identify objects.' }
      ],
      tryit: {
        task: '<b>What would you write?</b> A comparison page shows two hotels side by side, h1 and h2, each with its type name, id, name, and the type and nightly price of every room. Write one query with <b>variables</b>, <b>aliases</b> and a <b>fragment</b> so the fields are not repeated.',
        hint: 'Declare <code>$a: ID!</code> and <code>$b: ID!</code>. Use two aliases for the same root field, and spread one fragment on Hotel in both.',
        solution: X.code.queries,
        lang: 'javascript'
      }
    }
  });
})();
