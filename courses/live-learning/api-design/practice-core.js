/* API Design track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js).
 * Fern Market and all names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'resources-urls': {
    quiz: [
      { q: 'Which URL best fits a resource-oriented API for reading one order?', o: ['GET /getOrder?id=42', 'GET /orders/42', 'POST /orders/read/42', 'GET /order-read/42'], a: 1,
        why: 'The path names the thing (an item of the orders collection) and the method says what to do with it.' },
      { q: 'Fern Market wants a list of only paid orders. What is the best design?', o: ['A new resource /paidOrders', 'POST /orders/search with no body', 'GET /orders?status=paid', 'GET /orders/paid/list'], a: 2,
        why: 'Filters are query parameters on the same collection. A new path per filter multiplies URLs and docs.' },
      { q: 'Which path follows the house rules from the lesson (plural, lowercase, hyphens)?', o: ['/GiftCards', '/gift_card', '/giftCard.json', '/gift-cards'], a: 3,
        why: 'Plural nouns, lowercase and hyphens between words; no file endings. The others each break one rule.' },
      { q: 'Why keep nesting to one level, like /orders/{orderId}/items?', o: ['Deep URLs are long, fragile and tie clients to the whole hierarchy', 'HTTP forbids more than three slashes', 'Search engines cannot read deep URLs', 'Nested URLs cannot be cached at all'], a: 0,
        why: 'Every extra level is one more id the client must know and one more place a rename breaks. Things with their own life get a top-level URL.' }
    ],
    tryit: {
      task: 'Fern Market’s old API has <code>POST /addReview</code>, <code>GET /getReviewsForProduct?p=7</code>, <code>POST /deleteReview?id=3</code> and <code>POST /editReview</code>. <b>Redesign them</b> as resources with the right methods.',
      hint: 'Reviews belong to a product when you list or add them, but each review also has its own id. Which collection and which item URLs do you need?',
      solution: [
        'paths:',
        '  /products/{productId}/reviews:',
        '    get:    list reviews of product 7',
        '    post:   add a review',
        '  /reviews/{reviewId}:',
        '    get:    read one review',
        '    patch:  edit text or stars',
        '    delete: remove it',
        '# old -> new',
        '# POST /addReview        -> POST /products/7/reviews',
        '# GET  /getReviewsFor... -> GET  /products/7/reviews',
        '# POST /deleteReview     -> DELETE /reviews/3',
        '# POST /editReview       -> PATCH  /reviews/3'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'methods-idempotency': {
    quiz: [
      { q: 'A client sends PUT /carts/7/items/tea with {"qty": 2} three times because of timeouts. What is the quantity afterwards?', o: ['6', '2', '3', 'It depends on the order the calls arrive'], a: 1,
        why: 'PUT sets the value, so every repeat ends in the same state: qty 2. That is idempotency.' },
      { q: 'The first DELETE /orders/42 returns 204 and a retry returns 404. Is DELETE still idempotent?', o: ['No, the responses differ', 'Only if the server returns 204 both times', 'Yes, the server state is the same after one or two calls', 'No, DELETE is never idempotent'], a: 2,
        why: 'Idempotency is about the resulting state, not the response code. The order is gone either way.' },
      { q: 'Which method is safe (changes nothing on the server)?', o: ['GET', 'PUT', 'DELETE', 'PATCH'], a: 0,
        why: 'GET (with HEAD and OPTIONS) only reads. Safe methods are always idempotent too, but not the other way round.' },
      { q: 'Why is a blind retry of POST /orders dangerous?', o: ['POST bodies are not allowed twice', 'Each call can create a new order, so a retry may duplicate it', 'The server will return 500', 'Browsers block repeated POSTs'], a: 1,
        why: 'POST means “create a new one”. Without an idempotency key the server cannot tell a retry from a second purchase.' }
    ],
    tryit: {
      task: 'For each call, write <b>safe</b> and <b>idempotent</b> (yes/no): <code>GET /orders</code>, <code>POST /orders</code>, <code>PUT /users/9/address</code>, <code>PATCH /carts/7 {"add": 1}</code>, <code>PATCH /carts/7 {"qty": 3}</code>, <code>DELETE /sessions/abc</code>.',
      hint: 'Ask: does it change state? Then: if it runs twice, is the end state the same as running once?',
      solution: [
        '# call                         safe  idempotent',
        '# GET /orders                  yes   yes',
        '# POST /orders                 no    no',
        '# PUT /users/9/address         no    yes',
        '# PATCH /carts/7 {"add": 1}    no    no   (adds each time)',
        '# PATCH /carts/7 {"qty": 3}    no    yes  (sets a value)',
        '# DELETE /sessions/abc         no    yes'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'status-codes': {
    quiz: [
      { q: 'A request has no access token at all. Which status fits?', o: ['403 Forbidden', '404 Not Found', '400 Bad Request', '401 Unauthorized'], a: 3,
        why: '401 means the server does not know who you are. 403 is for a known user who lacks permission.' },
      { q: 'POST /orders succeeds and creates order 43. What is the best response?', o: ['200 OK with an empty body', '201 Created with Location: /orders/43', '204 No Content', '302 Found to /orders/43'], a: 1,
        why: '201 says something new exists, and the Location header tells the client where.' },
      { q: 'A client sends {"qty": "two"} where a number is expected, and the server crashes with 500. What is wrong?', o: ['Nothing, 500 is correct for bad input', 'The client should have got 503', 'Bad input is a client error: validate it and return 400 (or 422)', 'The server should return 200 and ignore the field'], a: 2,
        why: 'A 5xx tells the client it cannot fix the problem and pages your on-call. Validation errors are 4xx with a clear message.' },
      { q: 'What does 429 Too Many Requests with Retry-After: 30 ask the client to do?', o: ['Wait about 30 seconds, then retry', 'Log in again', 'Fix the request body', 'Never call this endpoint again'], a: 0,
        why: 'The request was fine, only too frequent. Waiting the given number of seconds is the right reaction.' }
    ],
    tryit: {
      task: 'Pick the status code for each case: (1) GET an order that does not exist, (2) update an order using an old version number, (3) a clerk calls an admin-only report, (4) the database is down for planned maintenance, (5) DELETE succeeded.',
      hint: 'First decide the family: did it work (2xx), is it the client’s fault (4xx) or the server’s (5xx)? Then choose the exact code.',
      solution: [
        '# 1  GET /orders/999          -> 404 Not Found',
        '# 2  PUT /orders/42 (old v6)  -> 409 Conflict',
        '# 3  GET /admin/report        -> 403 Forbidden',
        '# 4  any call, maintenance    -> 503 + Retry-After',
        '# 5  DELETE /orders/42        -> 204 No Content'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'request-response-shapes': {
    quiz: [
      { q: 'How should Fern Market send a price of 1,250 yen?', o: ['"price": "1,250円"', '"price": 1250.0', '"price": { "amount": 1250, "currency": "JPY" }', '"price": "1250 JPY"'], a: 2,
        why: 'An integer amount plus a currency code is exact and machine-readable. Formatted strings and floats cause parsing and rounding bugs.' },
      { q: 'Which date value is unambiguous?', o: ['"03/04/26 9:15"', '"2026-03-04T09:15:00+09:00"', '"4 March, morning"', '1772583300 with no unit documented'], a: 1,
        why: 'ISO 8601 with an offset says the date, time and time zone. 03/04 means different days in different countries.' },
      { q: 'Why send "status": "paid" instead of "status": 2?', o: ['Strings are faster to parse', 'JSON cannot hold small numbers', 'It saves bandwidth', 'Readable values explain themselves and new ones can be added safely'], a: 3,
        why: 'Magic numbers need a lookup table in every client. Named values are clear in logs and docs.' },
      { q: 'A client sends "id" and "createdAt" in a POST /orders body. What should the API do?', o: ['Reject or ignore them, as documented; the server owns those fields', 'Store them as given', 'Return 500', 'Use them only if they look valid'], a: 0,
        why: 'Server-owned fields are read-only. Trusting them lets clients forge ids or dates.' }
    ],
    tryit: {
      task: 'Clean up this response: <code>{"UserID": 7, "joined": "1/2/25", "credit": 15.5, "tags": "vip,early", "plan": 3}</code>. The credit is 15.50 US dollars and plan 3 means “pro”.',
      hint: 'One naming style, string id, ISO date with offset, money as minor units + currency, a real array, a named plan.',
      solution: [
        '{',
        '  "id": "usr_7",',
        '  "joinedAt": "2025-01-02T00:00:00Z",',
        '  "credit": { "amount": 1550, "currency": "USD" },',
        '  "tags": ["vip", "early"],',
        '  "plan": "pro"',
        '}',
        '// note: "1/2/25" is ambiguous; confirm the day with the data owner'
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
