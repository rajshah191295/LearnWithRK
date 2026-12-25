/* API Design track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js).
 * Fern Market and all names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'problem-details': {
    quiz: [
      { q: 'Which media type marks an RFC 9457 error body?', o: ['application/json+error', 'application/problem+json', 'text/problem', 'application/vnd.error'], a: 1,
        why: 'application/problem+json tells clients the body has the standard members type, title, status, detail and instance.' },
      { q: 'A client wants to show a special screen when an item is out of stock. What should its code check?', o: ['The title text “Not enough stock”', 'The detail sentence', 'The type URI', 'The length of the body'], a: 2,
        why: 'type is the stable identifier for the kind of problem. title and detail are for people and may change or be translated.' },
      { q: 'An order form has three invalid fields. What is the most helpful response?', o: ['One problem object with an errors list naming all three fields', 'Three separate responses', 'A 500 with a stack trace', 'Only the first error, then the next on the following try'], a: 0,
        why: 'An extension such as errors with a pointer per field lets the form mark everything at once.' },
      { q: 'What belongs in detail?', o: ['The SQL query that failed', 'The server’s host name', 'The full stack trace', 'A plain explanation of this case and what to do next'], a: 3,
        why: 'detail is shown to users. Internal details go to server logs, linked by the instance or trace id.' }
    ],
    tryit: {
      task: 'A customer tries to redeem a coupon that expired yesterday. Write the full error response (status line, content type and an RFC 9457 body) for Fern Market.',
      hint: 'Choose the status first (is the request well-formed but against a rule?), then fill type, title, status, detail and instance.',
      solution: [
        'HTTP/1.1 422 Unprocessable Content',
        'Content-Type: application/problem+json',
        '',
        '{',
        '  "type": "https://fern.example/probs/coupon-expired",',
        '  "title": "Coupon has expired",',
        '  "status": 422,',
        '  "detail": "SPRING26 ended on 2026-03-31. Remove it to continue.",',
        '  "instance": "/errors/b81d2e",',
        '  "errors": [{ "pointer": "#/couponCode",',
        '               "detail": "expired" }]',
        '}'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'pagination': {
    quiz: [
      { q: 'Page 1 (offset 0, limit 3) returned o10, o9, o8. Then o11 was added on top. What does offset 3 return?', o: ['o7, o6, o5', 'o8, o7, o6', 'o11, o10, o9', 'o9, o8, o7'], a: 1,
        why: 'Every row shifted one place down, so position 3 is now o8, which the user already saw.' },
      { q: 'Why is a cursor faster than a large offset?', o: ['Cursors are cached by the browser', 'Cursors return fewer fields', 'The database seeks straight to the row with an index instead of reading and skipping every earlier row', 'Cursors skip sorting'], a: 2,
        why: 'Offset 100,000 makes the database walk 100,000 rows to throw them away. A keyset query starts right after the last row.' },
      { q: 'What should a cursor-paged API sort by?', o: ['A unique, stable key such as (createdAt, id)', 'Only createdAt', 'A random value', 'Whatever the database returns first'], a: 0,
        why: 'Equal sort values without a tie-breaker can swap between pages and cause repeats or gaps.' },
      { q: 'When is offset paging still a good choice?', o: ['For an infinite-scroll feed', 'For sync jobs over millions of rows', 'For webhooks', 'For a small, stable admin table where users want page numbers and a total'], a: 3,
        why: 'Offset gives “page 7 of 12”, which is friendly when the data is small and rarely changes.' }
    ],
    tryit: {
      task: 'Write the response for the first page of <code>GET /orders?limit=2</code> with cursor paging. Orders newest first: o5, o4, o3. Include the data, a nextCursor and a next link.',
      hint: 'The cursor should mean “after o4”, but clients must treat it as opaque. A next link saves clients from building URLs.',
      solution: [
        '{',
        '  "data": [',
        '    { "id": "o5", "createdAt": "2026-03-04T10:02:00Z" },',
        '    { "id": "o4", "createdAt": "2026-03-04T09:58:00Z" }',
        '  ],',
        '  "nextCursor": "eyJpZCI6Im80In0",',
        '  "links": {',
        '    "next": "/orders?limit=2&cursor=eyJpZCI6Im80In0"',
        '  }',
        '}',
        '// eyJpZCI6Im80In0 = base64 of {"id":"o4"} (opaque to clients)'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'filtering-sorting': {
    quiz: [
      { q: 'What does sort=-total,id mean?', o: ['Total ascending, then id descending', 'Total descending, then id ascending as a tie-breaker', 'Remove total, sort by id', 'Sort by total minus id'], a: 1,
        why: 'The minus marks descending; the second key breaks ties so the order is fully determined.' },
      { q: 'A client sends ?colour=red, but colour is not a supported filter. Best reaction?', o: ['Ignore it and return all orders', 'Return 500', 'Return 400 with a problem body listing the allowed filters', 'Return an empty list'], a: 2,
        why: 'Silently ignoring it makes a typo look like a match. A clear 400 points the developer to the fix.' },
      { q: 'Why allow-list sortable and filterable fields?', o: ['Each one needs an index and tests; arbitrary fields cause slow queries', 'HTTP limits the number of query parameters', 'JSON cannot hold more than ten fields', 'It is required by OpenAPI'], a: 0,
        why: 'Filtering on an unindexed column can scan the whole table. Support what you can serve fast.' },
      { q: 'Which is the clearest way to ask for orders created on or after 1 March 2026 (UTC)?', o: ['?date=1/3', '?after=March', '?created=>2026', '?createdAfter=2026-03-01T00:00:00Z'], a: 3,
        why: 'A named range parameter plus an ISO 8601 timestamp is unambiguous. Document whether the bound is inclusive.' }
    ],
    tryit: {
      task: 'Design the query for: “shipped or delivered orders from Osaka stores, newest first, 20 per page”. Then list which fields your API must allow-list.',
      hint: 'Use field-named filters, a comma list for several values, a sort with a tie-breaker, and a limit.',
      solution: [
        'GET /orders?status=shipped,delivered',
        '    &storeRegion=osaka',
        '    &sort=-createdAt,id',
        '    &limit=20',
        '',
        '# allow-list (indexed):',
        '#   filters: status, storeRegion, createdAfter',
        '#   sorts:   createdAt, total (always + id)'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'openapi-contracts': {
    quiz: [
      { q: 'Where do reusable schemas like Order live in an OpenAPI file?', o: ['info', 'servers', 'components/schemas', 'tags'], a: 2,
        why: 'components holds reusable schemas, responses and parameters; operations point to them with $ref.' },
      { q: 'What does contract-first mean?', o: ['The spec is written and agreed before implementation, and both sides build against it', 'The contract is generated from code after release', 'Legal contracts are signed before design', 'Only the client writes the spec'], a: 0,
        why: 'Agreeing the spec first lets mocks, docs and client work start early, and keeps the design reviewable.' },
      { q: 'Which CI check would have caught a field rename before release?', o: ['A spell checker', 'A breaking-change diff between the new and the released OpenAPI file', 'A load test', 'Code coverage'], a: 1,
        why: 'A spec diff flags removed or renamed fields, new required inputs and type changes as breaking.' },
      { q: 'What is operationId used for?', o: ['The HTTP status', 'The server port', 'The API version', 'A unique name per operation, used for generated function names and links in docs'], a: 3,
        why: 'Generators turn getOrder into client.getOrder(); keep ids unique and readable.' }
    ],
    tryit: {
      task: 'Write an OpenAPI 3.1 fragment for <code>POST /orders</code>: a JSON body with <code>customerId</code> (string, required) and <code>items</code> (array, at least one), and responses 201 (Order) and 422 (problem).',
      hint: 'You need requestBody with a schema, required fields, minItems, and two responses that $ref shared components.',
      solution: [
        'paths:',
        '  /orders:',
        '    post:',
        '      operationId: createOrder',
        '      requestBody:',
        '        required: true',
        '        content:',
        '          application/json:',
        '            schema:',
        '              type: object',
        '              required: [customerId, items]',
        '              properties:',
        '                customerId: { type: string }',
        '                items:',
        '                  type: array',
        '                  minItems: 1',
        '                  items: { $ref: "#/components/schemas/Line" }',
        '      responses:',
        '        "201":',
        '          description: Created',
        '          content:',
        '            application/json:',
        '              schema: { $ref: "#/components/schemas/Order" }',
        '        "422":',
        '          $ref: "#/components/responses/Problem"'
      ].join('\n'),
      lang: 'yaml'
    }
  }
});
