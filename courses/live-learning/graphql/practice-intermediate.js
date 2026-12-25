/* GraphQL track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
(function () {
  var X = { code: {
    mutations: [
      'const typeDefs = `',
      '  input BookRoomInput { roomId: ID!  nights: Int!  guestName: String! }',
      '  type UserError { field: [String!]  message: String! }',
      '  type BookRoomPayload {',
      '    booking: Booking',
      '    room: Room',
      '    userErrors: [UserError!]!',
      '  }',
      '  type Mutation { bookRoom(input: BookRoomInput!): BookRoomPayload! }',
      '`;',
      '',
      'const resolvers = { Mutation: {',
      '  async bookRoom(_, { input }, { db }) {',
      '    const room = await db.rooms.get(input.roomId);',
      '    if (input.nights < 1 || input.nights > 14) {',
      "      return { booking: null, room, userErrors: [{ field: ['nights'], message: 'Book 1 to 14 nights' }] };",
      '    }',
      '    const booking = await db.bookings.create(input);',
      '    return { booking, room, userErrors: [] };',
      '  },',
      '} };'
    ].join('\n'),
    resolvers: [
      '// Hotel has a hotel row; reviews come from another service',
      'const resolvers = {',
      '  Query: {',
      '    hotel: (_, { id }, { db }) => db.hotels.get(id),',
      '  },',
      '  Hotel: {',
      '    // name: default resolver reads parent.name',
      '    rooms: (hotel, _, { db }) => db.rooms.byHotel(hotel.id),',
      '    rating: async (hotel, _, { reviewsApi }) => {',
      '      const r = await reviewsApi.summary(hotel.id);',
      '      return r.average;                // e.g. 4.6',
      '    },',
      '  },',
      '};',
      '// time ≈ hotel + max(rooms, rating)'
    ].join('\n'),
    errors: [
      'type Query { hotel(id: ID!): Hotel }        # nullable: not found = null',
      '',
      'type Hotel {',
      '  id: ID!                                    # from our database',
      '  name: String!                              # from our database',
      '  rooms: [Room!]!                            # from our database',
      '  weather: Weather                           # external API: may fail',
      '  rating: Float                              # reviews service: may fail',
      '}',
      '',
      '// client',
      'const { data, errors } = await res.json();',
      'if (errors) report(errors.map((e) => e.path.join(".")));',
      'render(data?.hotel);'
    ].join('\n')
  } };

  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'mutations': {
      quiz: [
        { q: 'Stock is 5 and the first order takes 2. What does the payload\'s product { stock } return?',
          o: ['5', '2', '3', 'null'], a: 2,
          why: '5 − 2 = 3. Because the payload includes the changed product, the app gets the new stock without a second request.' },
        { q: 'A second order asks for 4 when 3 are left. Where should "Only 3 left" go?',
          o: ['In userErrors, with field ["quantity"]', 'In the top-level errors list', 'In an HTTP 409 status with no body', 'Nowhere: the server should just sell 3'], a: 0,
          why: 'An expected business rule is data for the app to show. The top-level errors list is for unexpected failures such as crashes or timeouts.' },
        { q: 'What can an input type contain?',
          o: ['Any type, including object types like Product', 'Only String fields', 'Only a single field', 'Scalars, enums and other input types'], a: 3,
          why: 'Inputs are for arguments, so they cannot hold output object types. Nest inputs inside inputs when you need structure.' },
        { q: 'One request contains two mutation fields: createOrder then applyCoupon. How do they run?',
          o: ['At the same time, like query fields', 'One after another, in the order written', 'In random order', 'Only the first one runs'], a: 1,
          why: 'The spec runs top-level mutation fields serially, so the second sees the result of the first. Query fields have no such promise.' }
      ],
      tryit: {
        task: '<b>What would you write?</b> The hotel API needs a <code>bookRoom</code> mutation: room id, number of nights and guest name. Bookings must be 1 to 14 nights, and that rule should come back as data the app can show. Write the schema types and the resolver.',
        hint: 'One input type, one payload type with the booking, the room and <code>userErrors</code>. Check the rule in the resolver before creating anything.',
        solution: X.code.mutations,
        lang: 'javascript'
      }
    },
    'resolvers': {
      quiz: [
        { q: 'Book takes 30 ms, then author (40 ms) and reviews (25 ms) run in parallel. How long does the query take?',
          o: ['95 ms', '70 ms', '55 ms', '40 ms'], a: 1,
          why: 'The siblings run at the same time, so the slowest one counts: 30 + max(40, 25) = 70 ms, not the sum of 95 ms.' },
        { q: 'No resolver is written for Book.title. What happens?',
          o: ['The field always returns null', 'Validation fails', 'The default resolver returns parent.title', 'The server calls Query.book again'], a: 2,
          why: 'The default resolver reads the property with the field\'s name from the parent object.' },
        { q: 'What is the first argument a Book.author resolver receives?',
          o: ['The book object returned by the field above', 'The whole query text', 'The signed-in user', 'The author id from the query'], a: 0,
          why: 'parent is the result of the field above, here the book. args, context and info come next.' },
        { q: 'Where should the signed-in user and database handles live?',
          o: ['In global variables on the server', 'In the info argument', 'In every query as arguments', 'In the context object built once per request'], a: 3,
          why: 'Context is created for each request and shared by its resolvers. Globals would leak between users.' }
      ],
      tryit: {
        task: '<b>What would you write?</b> A Hotel type has <code>name</code> (a column), <code>rooms</code> (a database query by hotel id) and <code>rating</code> (the average from a separate reviews service). Write the resolvers, using the default resolver where you can, and say which fields run in parallel.',
        hint: 'Only fields that need work get a resolver. Each child resolver receives the hotel as its parent.',
        solution: X.code.resolvers,
        lang: 'javascript'
      }
    },
    'errors-nulls': {
      quiz: [
        { q: 'reviews is [Review!] (nullable) and its service times out. What does the client get?',
          o: ['data: null and an error', 'reviews: null, the other fields, and an entry in errors', 'HTTP 500 and no data', 'An empty reviews list and no error'], a: 1,
          why: 'A nullable field absorbs its own failure: it becomes null and the error is listed with its path. Name and price still arrive.' },
        { q: 'Now reviews is [Review!]! and product is nullable. The reviews service fails. What happens?',
          o: ['product becomes null', 'reviews becomes an empty list', 'Only reviews becomes null', 'The server retries until it succeeds'], a: 0,
          why: 'A null cannot sit in a non-null field, so it moves up to the nearest nullable parent: product.' },
        { q: 'What does the path ["product", "reviews"] in an error tell you?',
          o: ['The URL that failed', 'The resolver file name', 'The keys from the root to the field that failed', 'The order in which fields were resolved'], a: 2,
          why: 'path points at the exact place in the response, so the client knows which part is missing.' },
        { q: 'The server answered HTTP 200. What should the client still check?',
          o: ['Nothing: 200 means success', 'The Content-Length header', 'Whether data has a __typename', 'The errors list in the body'], a: 3,
          why: 'Most GraphQL servers send 200 even when some fields failed. Partial data comes with an errors list that must be read.' }
      ],
      tryit: {
        task: '<b>What would you design?</b> A hotel page shows id, name and rooms from your database, the weather from an external API, and a rating from a reviews service. Mark the nullability so one failing outside system never hides the hotel, and write the client lines that handle partial data.',
        hint: 'Fields from your own database can be non-null. Fields that depend on outside systems should be nullable. Read both data and errors.',
        solution: X.code.errors,
        lang: 'javascript'
      }
    }
  });
})();
