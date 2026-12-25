/* GraphQL track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
(function () {
  var X = { code: {
    bff: [
      '// Yado Plus booking app · GraphQL BFF plan (fictional)',
      '// today: hotel page calls 5 REST endpoints from the phone',
      '//   /hotels/:id  /rooms?hotel=  /reviews/summary  /photos  /nearby',
      '',
      'const typeDefs = `',
      '  type Query { hotelPage(id: ID!): HotelPage! }',
      '  type HotelPage {',
      '    hotel: Hotel!                # /hotels/:id',
      '    rooms(first: Int = 10): [Room!]!',
      '    rating: Float                # reviews service: nullable, 300 ms limit',
      '    photos(first: Int = 6): [Photo!]',
      '    nearby: [Place!]             # nullable: nice to have',
      '  }`;',
      '',
      '// 1. measure first: requests, KB and p75 on real phones',
      '// 2. BFF calls REST server-side; loaders + batch endpoints against N+1',
      '// 3. feature flag: Hotel page first, then Search, then Checkout',
      '// 4. keep REST until old app versions stop calling it',
      '// 5. success = fewer requests, smaller payload, lower p75, no new errors'
    ].join('\n'),
    evolve: [
      'type Booking {',
      '  id: ID!',
      '  guestName: String! @deprecated(reason: "Use guest { familyName givenName }")',
      '  guest: Guest!',
      '}',
      'type Guest {',
      '  familyName: String!',
      '  givenName: String!',
      '  familyNameKana: String     # for Japanese front desks',
      '}',
      '',
      '// plan',
      '// week 0   add guest, deprecate guestName, ship web + app 5.1',
      '// weekly   report guestName usage per client version',
      '// rule     remove when < 0.5% of requests for 30 days (agreed in writing)',
      '// CI       schema check blocks removal until the rule is met'
    ].join('\n'),
    incident: [
      '// Incident: search page p95 1,900 ms after 18:00 release (fictional)',
      '// trace: Query.search 60 ms, then 40 × Hotel.price spans ≈ 1,700 ms',
      '// load: 400 searches/s × 40 hotels = 16,000 price calls/s (capacity 3,000)',
      '',
      '// 1. mitigate now: roll back the release, or add a time limit and keep',
      '//    price nullable so results still show ("see price on hotel page")',
      '// 2. fix: batch endpoint + DataLoader → 1 price call per search (400/s)',
      'const priceLoader = () => new DataLoader(async (ids) => {',
      "  const prices = await http.post('/prices/batch', { ids });",
      '  return ids.map((id) => prices[id] ?? null);',
      '});',
      '// 3. report: timeline, impact, cause, fix, prevention (no blame)',
      '// 4. prevent: resolver p95 alert, load test with real queries, N+1 review'
    ].join('\n')
  } };

  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'rest-to-graphql': {
      quiz: [
        { q: 'Why did the team choose a BFF instead of rewriting the services in GraphQL?',
          o: ['GraphQL cannot call REST services', 'A BFF delivers value soon with low risk, and the services stay unchanged', 'Rewrites are always slower at runtime', 'The phone cannot talk to GraphQL directly'], a: 1,
          why: 'A thin GraphQL layer in front reuses everything that works. A full rewrite delays any benefit and stacks risk.' },
        { q: 'The home screen went from 210 KB to 38 KB. Why did it shrink?',
          o: ['The BFF compresses images', 'REST answers were cached', 'The phone now gets only the fields the screen shows', 'Fewer products were shown'], a: 2,
          why: 'The REST answers carried every field. The BFF still receives them inside the data centre, but sends the phone only what the query asked for.' },
        { q: 'Where does the N+1 risk go after the switch?',
          o: ['To the BFF, which may call a REST service once per item', 'It disappears with GraphQL', 'To the phone', 'To the CDN'], a: 0,
          why: 'A resolver that calls a REST endpoint per item creates N+1 HTTP calls on the server. Loaders and batch endpoints fix it.' },
        { q: 'When can the old REST endpoints for the home screen be turned off?',
          o: ['On the day the BFF goes live', 'After one month, by rule', 'When the web team agrees', 'When traffic from old app versions is close to zero'], a: 3,
          why: 'Installed apps keep calling REST until users update. Retire endpoints by measured traffic, not by date.' }
      ],
      tryit: {
        task: '<b>What would you plan?</b> A hotel booking app (fictional "Yado Plus") calls 5 REST endpoints from the phone to draw a hotel page, and it is slow on mobile. Write a short plan: the BFF schema for the page, which fields are nullable, how you roll it out, and how you measure success.',
        hint: 'Measure before you change anything. Fields from outside services should be nullable with time limits. Roll out one screen at a time behind a flag.',
        solution: X.code.bff,
        lang: 'javascript'
      }
    },
    'schema-evolution': {
      quiz: [
        { q: 'Sencha leaves cost ¥1,000 before tax, at the 8% food rate. What does taxIncluded return?',
          o: ['¥1,080', '¥1,100', '¥1,008', '¥1,000'], a: 0,
          why: '1,000 × 108 / 100 = 1,080. A teapot at the 10% standard rate would be 3,000 → 3,300.' },
        { q: 'Which change is breaking even though the schema text stays the same?',
          o: ['Adding priceInfo', 'Adding an optional argument', 'Making price mean "tax included" instead of "tax excluded"', 'Adding a new type'], a: 2,
          why: 'Same name and type, different meaning: every existing client now shows wrong prices, and no tool can warn them.' },
        { q: 'What does @deprecated(reason: "Use priceInfo") do?',
          o: ['Removes the field at once', 'Hides the field from all queries', 'Makes the field return null', 'Marks the field as going away, so tools warn its users'], a: 3,
          why: 'Deprecated fields keep working. Introspection reports them as deprecated, so editors and code generators can warn.' },
        { q: 'Usage of price fell to 0.4%. Why was it removed only then?',
          o: ['0.4% is below the agreed rule of 0.5% for 30 days', 'Removal is allowed after any 3 months', 'The CI check was turned off', 'The web app asked for it'], a: 0,
          why: 'The team agreed a measurable rule with the client. Real usage, not a calendar date, decides when removal is safe.' }
      ],
      tryit: {
        task: '<b>What would you do?</b> The hotel API has <code>Booking.guestName: String!</code>, but front desks in Japan need family and given names separately, and sometimes the kana reading. Plan the change without a /v2: new types, deprecation, and the rule for removal.',
        hint: 'Add first, deprecate with a reason that names the replacement, measure per client version, and agree a removal rule.',
        solution: X.code.evolve,
        lang: 'javascript'
      }
    },
    'latency-incident': {
      quiz: [
        { q: '600 product pages a second, each making 48 inventory calls. How many calls a second reach the inventory service?',
          o: ['648', '5,000', '28,800', '2,400'], a: 2,
          why: '600 × 48 = 28,800 calls a second, almost six times the 5,000 the service was built for.' },
        { q: 'What did the team do first, at 12:18?',
          o: ['Rewrote the inventory service', 'Added a 300 ms time limit on the nullable stock field', 'Wrote the incident report', 'Disabled the product page'], a: 1,
          why: 'Mitigate first: limit the damage quickly. Because stock is nullable, pages still render while the root cause is fixed.' },
        { q: 'Stock counts are cached for 30 seconds. How is overselling prevented?',
          o: ['The cache is cleared every second', 'Customers are told to refresh', 'Only 30 items can be sold per minute', 'The placeOrder mutation checks stock again before it sells'], a: 3,
          why: 'Use the cache for display, but check the real value on the write path.' },
        { q: 'What belongs in the 障害報告書 (incident report) for the client?',
          o: ['Timeline, impact, cause, fix and prevention, without blame', 'Only the name of the engineer who made the bug', 'Only the fix', 'The full server logs'], a: 0,
          why: 'Clients expect a clear, factual account with prevention actions. Blaming a person hides the system causes.' }
      ],
      tryit: {
        task: '<b>What would you do?</b> After an 18:00 release, the hotel search page p95 rises from 250 ms to 1,900 ms. A trace shows 40 Hotel.price spans per search, and 400 searches a second hit a price service built for 3,000 calls a second. Write the mitigation, the fix and the prevention actions.',
        hint: 'Count the calls first. Mitigate in minutes (roll back or time limit), then batch, then change the process.',
        solution: X.code.incident,
        lang: 'javascript'
      }
    }
  });
})();
