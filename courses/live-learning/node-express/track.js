/* Node.js & Express APIs track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Runtime',
      rows: [
        ['Event loop', 'One thread runs JS; I/O is handed to libuv/the OS, callbacks run when results are ready'],
        ['Order', 'Sync code → microtasks (promises) → timers / I/O callbacks'],
        ['Never block', 'No *Sync calls, huge JSON or long loops in handlers; stream or use worker threads'],
        ['Modules', '<code>require</code>/<code>module.exports</code> or <code>import</code>/<code>export</code>; modules run once and are cached'],
        ['npm', 'package.json = what you need; package-lock.json = exactly what you got; <code>npm ci</code> in CI']
      ]
    },
    {
      h: 'Express basics',
      rows: [
        ['App', '<code>const app = express(); app.listen(port)</code>'],
        ['Routes', '<code>app.get(\'/books/:id\', fn)</code>: method + path, first match wins'],
        ['Input', '<code>req.params</code>, <code>req.query</code> (strings), <code>req.body</code> (needs express.json())'],
        ['Output', '<code>res.status(201).json(x)</code>, <code>res.sendStatus(204)</code>; exactly one response'],
        ['Router', '<code>express.Router()</code> mounted with <code>app.use(\'/api/books\', router)</code>']
      ]
    },
    {
      h: 'Middleware & errors',
      rows: [
        ['Middleware', '<code>(req, res, next)</code>: call next(), next(err) or reply; order is behaviour'],
        ['Validation', 'Schema check of body, params, query at the edge; 400 with every field error'],
        ['Error handler', '<code>(err, req, res, next)</code>, added last; 4xx message as is, 5xx hidden and logged'],
        ['Async', 'Express 5 forwards rejected promises; Express 4 needs <code>.catch(next)</code>'],
        ['Config', 'Env vars (strings!), <code>node --env-file=.env</code>, validate at startup, fail fast']
      ]
    },
    {
      h: 'Status codes',
      rows: [
        ['200 · 201 · 204', 'OK · Created · No Content'],
        ['400 · 401 · 403', 'Invalid input · not authenticated · not allowed'],
        ['404 · 409 · 413', 'Not found · conflict · body too large'],
        ['429', 'Too Many Requests, with Retry-After'],
        ['500 · 502 · 503', 'Server bug · bad upstream · not ready / overloaded']
      ]
    },
    {
      h: 'Security & scale',
      rows: [
        ['Sessions vs JWT', 'Session: random cookie id + server store, instant revoke. JWT: signed, readable, short-lived'],
        ['Cookies', 'httpOnly · Secure · SameSite'],
        ['Rate limits', 'Per key, shared store (Redis), token bucket; strict on login'],
        ['Hardening', 'helmet, CORS allow-list, body limit, trust proxy, keepAliveTimeout &gt; LB idle, npm audit'],
        ['Logs', 'JSON lines, request id (AsyncLocalStorage), redact secrets, levels on purpose']
      ]
    },
    {
      h: 'Running in production',
      rows: [
        ['Memory', 'Watch rss/heapUsed slope; compare heap snapshots; bound every cache (LRU + TTL)'],
        ['Shutdown', 'SIGTERM → not ready → server.close() → drain → close pools → exit 0, deadline &lt; grace'],
        ['Image', 'Multi-stage, node LTS slim, <code>npm ci --omit=dev</code>, USER node, <code>CMD ["node", …]</code>'],
        ['Scale', 'One process per container, more replicas, readiness + liveness probes'],
        ['Release', 'Build once, tag with commit SHA, rolling deploy with gates, previous tag ready for rollback']
      ]
    }
  ],
  project: {
    title: 'Komorebi Reading List API',
    intro: 'Build a small but production-shaped REST API for a reading list: books you want to read, are reading, and have finished. You will use every level of the track: routes, middleware, validation, errors, config, auth, rate limits, logs and a graceful shutdown.',
    steps: [
      '<b>Start.</b> <code>npm init -y</code>, <code>npm install express</code>, a <code>dev</code> script with <code>node --watch</code>, and <code>GET /health</code>.',
      '<b>Config.</b> A <code>loadConfig(process.env)</code> that requires <code>API_KEY</code>, reads <code>PORT</code> (default 3000), and throws one error listing every problem.',
      '<b>Routes.</b> A router at <code>/api/books</code>: list (with <code>?status=</code> filter and <code>?limit=</code>), get one, create, update status, delete. Keep data in a Map for now.',
      '<b>Validation.</b> A <code>validate(schema)</code> middleware: title 1–120 chars, status one of <code>want</code>, <code>reading</code>, <code>done</code>, no unknown fields; 400 with all field errors.',
      '<b>Errors.</b> An <code>HttpError</code> class, a JSON 404 for unknown routes, and one error handler that hides 5xx details.',
      '<b>Auth and limits.</b> Require an <code>x-api-key</code> header on write routes (401 otherwise) and add a token-bucket limiter: 5 burst, 1 per second per key, 429 with Retry-After.',
      '<b>Logs.</b> A request-id middleware (reuse or create, return it as a header) and one JSON log line per request with method, path, status and ms.',
      '<b>Shutdown.</b> On SIGTERM: <code>/ready</code> returns 503, <code>server.close()</code>, exit 0 when drained, exit 1 after 10 s.'
    ],
    starter: [
      "const express = require('express');",
      "const { randomUUID } = require('node:crypto');",
      '',
      'function loadConfig(env) {',
      '  // TODO: require API_KEY, parse PORT, throw one error listing all problems',
      '  return Object.freeze({ port: Number(env.PORT ?? 3000), apiKey: env.API_KEY });',
      '}',
      '',
      'const config = loadConfig(process.env);',
      'const app = express();',
      'app.use(express.json({ limit: \'10kb\' }));',
      '',
      'const books = new Map();   // id -> { id, title, status }',
      'let nextId = 1;',
      '',
      "app.get('/health', (req, res) => res.json({ ok: true }));",
      '',
      'const router = express.Router();',
      "router.get('/', (req, res) => {",
      '  // TODO: ?status= filter and ?limit=',
      '  res.json([...books.values()]);',
      '});',
      '// TODO: get one, create (201), update status, delete (204)',
      "app.use('/api/books', router);",
      '',
      '// TODO: 404 handler, then error handler (err, req, res, next)',
      '',
      'const server = app.listen(config.port, () => console.log(`on :${config.port}`));',
      '// TODO: graceful shutdown on SIGTERM'
    ].join('\n'),
    lang: 'javascript',
    done: [
      'Starting without API_KEY exits with a clear message listing the missing setting.',
      '<code>POST /api/books</code> with <code>{ "title": "", "status": "maybe" }</code> returns 400 with two field errors.',
      '<code>GET /api/books/abc</code> returns 400 or 404 as JSON, never a 500 or an HTML page.',
      'Write routes without the right x-api-key return 401; the 6th fast request returns 429 with Retry-After.',
      'Every response has an x-request-id header, and the log has one JSON line per request with status and ms.',
      'Sending SIGTERM during a slow request lets it finish before the process exits 0.'
    ],
    stretch: [
      'Swap the Map for SQLite or Postgres, and close the pool on shutdown.',
      'Write tests with <code>node --test</code> that start the app on a random port and call it with fetch.',
      'Add a multi-stage Dockerfile that runs as USER node with <code>CMD ["node", "server.js"]</code>.',
      'Stream <code>GET /api/books/export.csv</code> with <code>pipeline</code>.'
    ]
  }
};
