/* Node.js & Express APIs track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'jwt-sessions': {
    quiz: [
      { q: 'Someone decodes a JWT’s payload without knowing the secret. Is that possible?', o: ['No, the payload is encrypted', 'Yes: it is only base64url-encoded; the signature just proves it was not changed', 'Only with RS256 tokens', 'Only after it expires'], a: 1,
        why: 'Signed JWTs are readable by anyone. Never put secrets or unnecessary personal data in the payload.' },
      { q: 'A user is banned. With which approach does their very next request fail without extra work?', o: ['Server-side sessions: delete the session entry', 'JWT with a 15-minute expiry', 'JWT with a 30-day expiry', 'Both equally'], a: 0,
        why: 'The session data lives on the server, so deleting it takes effect at once. A JWT stays valid until exp unless you add a deny-list.' },
      { q: 'An attacker changes role from "staff" to "admin" in the payload. What happens at jwt.verify?', o: ['The new role is accepted', 'The token is refreshed', 'The signature no longer matches, verify throws, and the API answers 401', 'Only exp is checked'], a: 2,
        why: 'The signature covers header and payload. Any change breaks it, and without the secret the attacker cannot make a new valid one.' },
      { q: 'What does the httpOnly flag on the session cookie do?', o: ['Sends it only over HTTP, not HTTPS', 'Stops page JavaScript from reading the cookie', 'Makes it expire when the tab closes', 'Encrypts the cookie value'], a: 1,
        why: 'httpOnly keeps the id away from injected scripts. Secure limits it to HTTPS; SameSite limits cross-site sending.' }
    ],
    tryit: {
      task: '<b>Decode by hand.</b> Using only Node’s built-ins, write <code>decodeJwt(token)</code> that returns the header and payload objects <b>without</b> verifying, and <code>isExpired(payload, nowSec)</code>. Then explain in one comment why decodeJwt must never be used for auth decisions.',
      hint: 'Split on “.”, then <code>Buffer.from(part, \'base64url\').toString()</code> and JSON.parse. exp is in seconds, Date.now() in milliseconds.',
      solution: [
        'function decodeJwt(token) {',
        "  const [h, p] = token.split('.');",
        "  const read = (s) => JSON.parse(Buffer.from(s, 'base64url').toString('utf8'));",
        '  return { header: read(h), payload: read(p) };',
        '}',
        'function isExpired(payload, nowSec = Math.floor(Date.now() / 1000)) {',
        '  return typeof payload.exp !== \'number\' || payload.exp <= nowSec;',
        '}',
        '// decodeJwt does NOT check the signature: anyone can forge',
        '// a payload. Only jwt.verify (with the key and a pinned',
        '// algorithm) may decide who the user is.'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'rate-limiting': {
    quiz: [
      { q: 'A token bucket holds 5 tokens and refills 1 per second. Six requests arrive at t = 0. How many get 200?', o: ['6', '1', '5', '0'], a: 2,
        why: 'The full bucket pays for 5 requests. The sixth finds it empty and gets 429 with Retry-After.' },
      { q: 'Three API instances each keep an in-memory limit of 5 per window. How many requests can one client get through per window?', o: ['5', '15', '3', 'Unlimited'], a: 1,
        why: 'Each instance counts separately, so the real limit becomes 3 × 5 = 15. A shared store such as Redis fixes this.' },
      { q: 'Which status code and header tell a client it is over its limit?', o: ['403 with Location', '503 with Cache-Control', '429 with Retry-After', '400 with Allow'], a: 2,
        why: '429 Too Many Requests is the standard status; Retry-After says how many seconds to wait.' },
      { q: 'Why can a fixed window of 5 per minute let 10 requests through in 2 seconds?', o: ['Because of clock drift', 'Five can come at the end of one window and five at the start of the next', 'Because 429 counts as a request', 'Because windows overlap by design'], a: 1,
        why: 'The counter resets at the boundary. Sliding windows or token buckets smooth this edge.' }
    ],
    tryit: {
      task: '<b>Build a token bucket.</b> Write <code>makeLimiter({ capacity, perSecond })</code> returning middleware that keeps one bucket per <code>x-api-key</code> (or req.ip), answers <b>429</b> with a <code>Retry-After</code> header when empty, and calls next() otherwise. In-memory is fine for this exercise.',
      hint: 'Store <code>{ tokens, last }</code> per key. On each request add <code>(now − last) × perSecond</code> tokens, capped at capacity. Retry-After = seconds until one token is back, rounded up.',
      solution: [
        'function makeLimiter({ capacity, perSecond }) {',
        '  const buckets = new Map();',
        '  return (req, res, next) => {',
        "    const key = req.get('x-api-key') ?? req.ip;",
        '    const now = Date.now() / 1000;',
        '    const b = buckets.get(key) ?? { tokens: capacity, last: now };',
        '    b.tokens = Math.min(capacity, b.tokens + (now - b.last) * perSecond);',
        '    b.last = now;',
        '    buckets.set(key, b);',
        '    if (b.tokens < 1) {',
        "      res.set('Retry-After', String(Math.ceil((1 - b.tokens) / perSecond)));",
        "      return res.status(429).json({ error: 'too many requests' });",
        '    }',
        '    b.tokens -= 1;',
        '    next();',
        '  };',
        '}',
        "app.use('/api', makeLimiter({ capacity: 5, perSecond: 1 }));",
        '// note: one Map per process; use Redis when you run several instances'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'request-logging': {
    quiz: [
      { q: 'Three requests log at the same time. What lets you pull out the lines of just one of them?', o: ['Longer messages', 'A request id field on every line', 'Logging at debug level', 'Writing to three files'], a: 1,
        why: 'A reqId on every line (via a child logger) lets you filter one request’s story out of the interleaved stream.' },
      { q: 'chargeCard() runs deep inside the code and has no req object. How does it get the request’s logger?', o: ['A global variable set per request', 'AsyncLocalStorage: the store set in the first middleware follows the request through awaits', 'process.env', 'It cannot'], a: 1,
        why: 'A global would be overwritten by concurrent requests. AsyncLocalStorage keeps a separate context per async chain.' },
      { q: 'A caller sends X-Request-Id: b7c0…. What should your API do?', o: ['Reuse it, return it in the response, and forward it to downstream services', 'Ignore it and make a new id', 'Reject the request', 'Log it only on errors'], a: 0,
        why: 'Reusing and forwarding the id lets one search follow the request across services.' },
      { q: 'Which field should be redacted before logging?', o: ['The HTTP status', 'The duration in ms', 'The Authorization header', 'The route path'], a: 2,
        why: 'Tokens and passwords in logs are a security leak, because logs are copied and kept for a long time.' }
    ],
    tryit: {
      task: '<b>Add request ids without a library.</b> Write middleware that sets <code>req.id</code> from <code>x-request-id</code> or <code>crypto.randomUUID()</code>, returns it as a header, keeps it in an <code>AsyncLocalStorage</code>, and a <code>log(level, msg, fields)</code> function that prints one JSON line including the id.',
      hint: '<code>als.run({ id }, next)</code> in the middleware; <code>als.getStore()?.id</code> in log(). Use JSON.stringify for the line.',
      solution: [
        "const { AsyncLocalStorage } = require('node:async_hooks');",
        "const { randomUUID } = require('node:crypto');",
        'const als = new AsyncLocalStorage();',
        '',
        'function requestId(req, res, next) {',
        "  const id = req.get('x-request-id') ?? randomUUID();",
        '  req.id = id;',
        "  res.set('x-request-id', id);",
        '  als.run({ id }, next);',
        '}',
        '',
        'function log(level, msg, fields = {}) {',
        '  const reqId = als.getStore()?.id;',
        '  console.log(JSON.stringify({ time: new Date().toISOString(), level, msg, reqId, ...fields }));',
        '}',
        '',
        'app.use(requestId);',
        "app.get('/menu', (req, res) => { log('info', 'menu read'); res.json([]); });"
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'streams-workers': {
    quiz: [
      { q: 'Three users export an 800 MB file with readFile at once, in a container with a 1,024 MB limit. What happens?', o: ['It works, just slowly', 'About 2,400 MB is needed, so the container runs out of memory and is killed', 'Node streams it automatically', 'Only the third request fails politely'], a: 1,
        why: 'readFile buffers the whole file per request. 3 × 800 MB exceeds the limit and everything on that instance dies.' },
      { q: 'What does pipeline() do that a bare .pipe() does not?', o: ['Compresses data', 'Handles errors and destroys all streams when one fails or the client disconnects', 'Reads faster', 'Turns streams into Buffers'], a: 1,
        why: 'pipeline wires up error handling and cleanup, and its promise version lets you await it.' },
      { q: 'A 300 ms image resize runs on the main thread. A 2 ms GET arrives at 50 ms. Roughly how long does it take?', o: ['2 ms', '50 ms', 'About 250 ms', '300 ms exactly'], a: 2,
        why: 'It waits for the resize to finish at 300 ms and then runs: about 300 + 2 − 50 = 252 ms.' },
      { q: 'Which work belongs in a worker thread?', o: ['A database query', 'Reading a file with fs.promises', 'Calling another HTTP API', 'Resizing images or hashing large data'], a: 3,
        why: 'Workers help with CPU-bound work. I/O is already non-blocking, and moving it to a worker only adds overhead.' }
    ],
    tryit: {
      task: '<b>Stream a CSV export.</b> Write <code>GET /export</code> that streams rows from an async iterator <code>db.rows()</code> as CSV with a header line, using <code>Readable.from</code> and <code>pipeline</code>, so memory stays flat for any number of rows.',
      hint: 'Write an async generator that yields the header and then one CSV line per row, then <code>await pipeline(Readable.from(gen()), res)</code>.',
      solution: [
        "const { Readable } = require('node:stream');",
        "const { pipeline } = require('node:stream/promises');",
        '',
        "const esc = (v) => '\"' + String(v).replaceAll('\"', '\"\"') + '\"';",
        '',
        'async function* csv(rows) {',
        "  yield 'id,item,qty\\n';",
        '  for await (const r of rows) {',
        "    yield [r.id, esc(r.item), r.qty].join(',') + '\\n';",
        '  }',
        '}',
        '',
        "app.get('/export', async (req, res) => {",
        "  res.type('text/csv');",
        "  res.attachment('orders.csv');",
        '  await pipeline(Readable.from(csv(db.rows())), res);',
        '});'
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
