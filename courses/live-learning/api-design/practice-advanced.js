/* API Design track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons (advanced.js).
 * Fern Market, Kumo Pay, Hoshi Logistics and all names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'versioning-deprecation': {
    quiz: [
      { q: 'Which change is breaking for existing clients?', o: ['Adding an optional response field', 'Adding a new endpoint', 'Making a previously optional request field required', 'Adding an optional query parameter'], a: 2,
        why: 'Old clients do not send the field, so their requests start failing. The others are additive.' },
      { q: 'What does the Sunset header tell clients?', o: ['The date after which the resource may stop responding', 'The time zone of the server', 'When the resource was created', 'How long to cache the response'], a: 0,
        why: 'Sunset (RFC 8594) carries an HTTP date. Deprecation (RFC 9745) says since when the resource is deprecated.' },
      { q: 'v1 calls fell to 2%. What should happen before v1 is switched off?', o: ['Nothing, 2% is noise', 'Switch it off without notice', 'Make v1 slower so clients notice', 'Identify the remaining clients by API key and contact them before the announced date'], a: 3,
        why: 'Per-key usage data turns “2%” into named partners who can be helped to migrate.' },
      { q: 'Is adding the value "on_hold" to a status enum safe?', o: ['Always safe', 'Only if the contract told clients to expect new values', 'Never allowed', 'Only in a PATCH request'], a: 1,
        why: 'Clients with a strict switch statement may crash on an unknown value. Say in the contract that values can be added.' }
    ],
    tryit: {
      task: 'Fern Market must rename <code>customer_name</code> to <code>customerName</code> in <code>GET /orders</code>. Plan it without breaking anyone: what ships when, and which headers do old responses carry?',
      hint: 'Think expand, migrate, contract, and the two deprecation-related headers plus a link to a guide.',
      solution: [
        '# 1 expand (v1, additive): send both fields',
        '#   "customer_name": "Aoi", "customerName": "Aoi"',
        '# 2 announce: docs + changelog + email',
        '#   responses carry:',
        'Deprecation: @1772323200',
        'Sunset: Tue, 30 Jun 2026 23:59:59 GMT',
        'Link: <https://fern.example/guide>; rel="deprecation"',
        '# 3 migrate: track reads per API key',
        '# 4 contract: remove customer_name only after',
        '#   the sunset date and usage near zero',
        '#   (or keep it and remove it in v2)'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'idempotency-keys': {
    quiz: [
      { q: 'When should the client create a new Idempotency-Key?', o: ['For every HTTP attempt, including retries', 'Once per logical operation, reused for its retries', 'Once per app install', 'Once per day'], a: 1,
        why: 'Retries must carry the same key, or the server cannot recognise them as retries.' },
      { q: 'A retry arrives with a known key and the same body. What does the server do?', o: ['Charge again', 'Return 409', 'Replay the saved response without repeating the side effect', 'Return 500'], a: 2,
        why: 'The saved response is returned as is, so the client gets a certain answer and the customer pays once.' },
      { q: 'The same key arrives with a different amount. What is the right reaction?', o: ['Reject it as a client error (the IETF draft uses 422)', 'Charge the new amount', 'Replay the old response silently', 'Delete the key'], a: 0,
        why: 'Reusing a key for a different request is a bug. Failing loudly prevents wrong charges.' },
      { q: 'What happens if the server charges first and saves the key afterwards, with no lock?', o: ['Nothing, the order does not matter', 'The key expires too early', 'The client cannot read the response', 'Two parallel retries can both charge before either saves the key'], a: 3,
        why: 'Save-or-lock the key and do the work as one unit, or answer 409 while the first call is in progress.' }
    ],
    tryit: {
      task: 'Write server pseudocode for <code>POST /payments</code> that supports Idempotency-Key: new key, replay, body mismatch, and in-progress cases.',
      hint: 'Store per key: a fingerprint of the body, a status (running or done) and the saved response.',
      solution: [
        'async function createPayment(req) {',
        '  const key = req.header("Idempotency-Key");',
        '  const fp = sha256(req.rawBody);',
        '  const rec = await keys.insertIfAbsent(key, { fp, state: "running" });',
        '  if (rec.existed) {',
        '    if (rec.fp !== fp) return problem(422, "key reused with another body");',
        '    if (rec.state === "running") return problem(409, "still processing");',
        '    return rec.response;                 // replay',
        '  }',
        '  const res = await charge(req.body);   // the side effect, once',
        '  await keys.update(key, { state: "done", response: res, ttlHours: 24 });',
        '  return res;',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'rate-limits': {
    quiz: [
      { q: 'A bucket holds 10 tokens and refills 2 per second. A full bucket gets 12 requests at once. How many pass?', o: ['12', '2', '10', '0'], a: 2,
        why: 'Each request spends one token; the capacity of 10 allows a burst of 10. The other two get 429.' },
      { q: 'In the long run, how many requests per second does that client get?', o: ['2', '10', '12', 'Unlimited'], a: 0,
        why: 'After the burst the refill rate is the ceiling: 2 per second.' },
      { q: 'Which response tells a client it is over its limit?', o: ['503 Service Unavailable', '401 Unauthorized', '400 Bad Request', '429 Too Many Requests with Retry-After'], a: 3,
        why: '429 says the request was fine but too frequent, and Retry-After says when to come back.' },
      { q: 'Why add random jitter to exponential backoff?', o: ['To make requests smaller', 'So many clients that failed together do not retry in the same instant', 'To pass a security check', 'Because HTTP requires it'], a: 1,
        why: 'Without jitter, thousands of clients retry at 1 s, 2 s, 4 s together and overload the server again.' }
    ],
    tryit: {
      task: 'Write a client helper <code>callWithRetry(fn)</code> that retries on 429 and 503: honour Retry-After when present, otherwise back off 1, 2, 4, 8 s with jitter, then give up.',
      hint: 'Loop over attempts, read the Retry-After header (seconds), and add a random 0–50% to the wait.',
      solution: [
        'async function callWithRetry(fn, max = 4) {',
        '  for (let attempt = 0; ; attempt++) {',
        '    const res = await fn();',
        '    if (res.status !== 429 && res.status !== 503) return res;',
        '    if (attempt === max) return res;          // give up',
        '    const ra = Number(res.headers.get("Retry-After"));',
        '    const base = ra > 0 ? ra : 2 ** attempt;    // 1, 2, 4, 8',
        '    const wait = base * (1 + Math.random() * 0.5);',
        '    await new Promise(r => setTimeout(r, wait * 1000));',
        '  }',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'webhooks': {
    quiz: [
      { q: 'What does the receiver sign-check?', o: ['The JSON after parsing and re-formatting', 'Only the event id', 'An HMAC of the timestamp and the raw body with the shared secret', 'The sender’s IP address only'], a: 2,
        why: 'The MAC must be computed over the exact bytes received; re-serialised JSON can differ.' },
      { q: 'The same event id arrives twice. Why, and what should the receiver do?', o: ['Retries give at-least-once delivery; skip it and answer 2xx', 'The sender is broken; answer 500', 'It is an attack; block the sender', 'Process it twice to be safe'], a: 0,
        why: 'If the first reply was lost, the sender retries. Deduplicate by event id.' },
      { q: 'Why should the receiver reply quickly and work later?', o: ['HTTP forbids long responses', 'To save memory', 'Slow replies time out, and timeouts trigger retries and duplicates', 'So the sender can batch events'], a: 2,
        why: 'Queue the event, answer 2xx, and let a worker do the slow part.' },
      { q: 'order.shipped arrives before order.paid. What is a robust reaction?', o: ['Reject order.shipped', 'Assume events are always in order', 'Delete the order', 'Use timestamps or fetch the current order state from the API'], a: 3,
        why: 'Webhook order is not guaranteed. Reading the current state avoids acting on stale events.' }
    ],
    tryit: {
      task: 'Write the signature check for a webhook with header <code>Fern-Signature: t=&lt;unix&gt;,v1=&lt;hex&gt;</code>: HMAC-SHA256 over <code>t + "." + rawBody</code>, constant-time compare, 5-minute tolerance.',
      hint: 'Node’s crypto module has createHmac and timingSafeEqual. Compare buffers of equal length.',
      solution: [
        'const crypto = require("crypto");',
        'function verify(header, rawBody, secret, nowSec) {',
        '  const parts = Object.fromEntries(header.split(",").map(p => p.split("=")));',
        '  const t = Number(parts.t);',
        '  if (!t || Math.abs(nowSec - t) > 300) return false;   // too old',
        '  const mac = crypto.createHmac("sha256", secret)',
        '    .update(t + "." + rawBody).digest("hex");',
        '  const a = Buffer.from(mac), b = Buffer.from(parts.v1 || "");',
        '  return a.length === b.length && crypto.timingSafeEqual(a, b);',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'rest-graphql-grpc': {
    quiz: [
      { q: 'A mobile screen needs pieces of three resources. Which style needs only one round trip by design?', o: ['REST with three endpoints', 'GraphQL', 'Webhooks', 'Polling'], a: 1,
        why: 'A GraphQL query can ask for the order, its customer and product names in one request.' },
      { q: 'What is a common GraphQL server problem when resolving lists?', o: ['The N+1 problem: one query per item', 'It cannot return JSON', 'It needs one URL per field', 'It forbids authentication'], a: 0,
        why: 'Naive resolvers load each related item separately. Batching (DataLoader-style) fixes it.' },
      { q: 'Why is gRPC popular between internal services?', o: ['Browsers support it natively', 'It is human-readable', 'It uses XML', 'Compact binary protobuf over HTTP/2, typed contracts and streaming'], a: 3,
        why: 'Internal calls value speed and types. Browsers need gRPC-Web or a gateway.' },
      { q: 'Which style gets the most from standard HTTP caching and CDNs?', o: ['gRPC', 'GraphQL over POST', 'REST with GET on resource URLs', 'All are equal'], a: 2,
        why: 'Cacheable GETs on stable URLs work with every cache and CDN out of the box.' }
    ],
    tryit: {
      task: 'Fern Market has: a public partner API, its own mobile app with many changing screens, and an order service that calls a stock service 3,000 times a second. Pick a style for each and give one reason.',
      hint: 'Think about who the caller is, whether caching matters, and how often the data needs change.',
      solution: [
        '# partner API      -> REST: simple, cacheable, every tool',
        '#                     and language can call it',
        '# mobile app       -> GraphQL (or a BFF): screens pick',
        '#                     fields, fewer round trips',
        '# order -> stock   -> gRPC: fast binary calls, typed',
        '#                     .proto contract, deadlines'
      ].join('\n'),
      lang: 'yaml'
    }
  }
});
