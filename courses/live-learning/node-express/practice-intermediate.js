/* Node.js & Express APIs track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'middleware-chain': {
    quiz: [
      { q: 'The /admin key check answers 401 and returns without calling next(). What happens to GET /admin/stats?', o: ['The route still runs after the 401', 'The route never runs: the chain ended with the response', 'Express retries the check', 'The request hangs'], a: 1,
        why: 'Sending a response ends the request. Later middleware and routes are skipped, which is exactly how auth rejects early.' },
      { q: 'A middleware forgets to call next() and sends nothing. What does the client see?', o: ['A 404', 'A 500', 'Nothing: the request hangs until it times out', 'An empty 200'], a: 2,
        why: 'Express waits for someone to respond. With no next() and no reply, the request just sits there.' },
      { q: 'Where should express.json() go?', o: ['After all routes', 'Before the routes that read req.body', 'Inside every route handler', 'Only in the error handler'], a: 1,
        why: 'Middleware runs in registration order, so the parser must come before any route that needs req.body.' },
      { q: 'app.use(\'/admin\', check) is registered. Which request runs check?', o: ['GET /menu', 'POST /orders', 'GET /admin/stats', 'All requests'], a: 2,
        why: 'A path on app.use limits the middleware to paths that start with it, for every HTTP method.' }
    ],
    tryit: {
      task: '<b>Write two middleware.</b> (1) <code>requestTimer</code> logs <code>METHOD url status ms</code> for every request. (2) <code>requireJson</code> answers <b>415</b> for POST requests whose Content-Type is not JSON. Register them in the right order.',
      hint: 'Use <code>res.on(\'finish\', …)</code> for the timer and call next() right away. <code>req.is(\'application/json\')</code> checks the Content-Type.',
      solution: [
        'function requestTimer(req, res, next) {',
        '  const t0 = performance.now();',
        "  res.on('finish', () => {",
        '    const ms = Math.round(performance.now() - t0);',
        '    console.log(req.method, req.originalUrl, res.statusCode, ms + \'ms\');',
        '  });',
        '  next();',
        '}',
        '',
        'function requireJson(req, res, next) {',
        "  if (req.method === 'POST' && !req.is('application/json')) {",
        "    return res.status(415).json({ error: 'send application/json' });",
        '  }',
        '  next();',
        '}',
        '',
        'app.use(requestTimer);   // first, so it times everything',
        'app.use(requireJson);',
        'app.use(express.json());',
        '// …routes after this'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'request-validation': {
    quiz: [
      { q: 'Order B has an empty item, qty 0 and the email “aiko@”. What should the API reply?', o: ['400 with the first error only', '500 internal error', '400 listing all three field errors', '201, then fix the data later'], a: 2,
        why: 'Invalid input is the client’s problem (4xx). Listing every field error lets the client fix everything in one go.' },
      { q: 'qty arrives as the string "2". What does z.coerce.number() do?', o: ['Rejects it because it is a string', 'Converts it to the number 2, then the checks run', 'Leaves it as "2"', 'Rounds it to 0'], a: 1,
        why: 'Coercion converts on purpose before validation, which is needed for forms and query strings that only carry strings.' },
      { q: 'Order C sends an extra field price: 1. Why reject it?', o: ['Extra fields slow the server', 'JSON does not allow numbers', 'A handler that copies the body could let clients set fields they must not (mass assignment)', 'Express cannot parse it'], a: 2,
        why: 'Allow-listing fields (.strict()) stops clients from setting things like price or role.' },
      { q: 'Where does the validation middleware run?', o: ['Before the handler, on the route', 'After the response is sent', 'Inside the database', 'In the browser only'], a: 0,
        why: 'validate(schema) sits before createOrder, so the handler only ever sees clean data. Browser checks are nice for users but are never enough.' }
    ],
    tryit: {
      task: '<b>No library this time.</b> Write <code>validateBooking(body)</code> for <code>{ name, guests, date }</code>: name 1–50 chars, guests a whole number 1–8 (accept "3"), date in <code>YYYY-MM-DD</code> form. Return <code>{ ok, data, errors }</code> with every error, and reject unknown fields.',
      hint: 'Collect errors in an array instead of returning early. Compare <code>Object.keys(body)</code> with the allowed list for unknown fields.',
      solution: [
        "const ALLOWED = ['name', 'guests', 'date'];",
        'function validateBooking(body) {',
        '  const errors = [];',
        '  for (const k of Object.keys(body)) {',
        "    if (!ALLOWED.includes(k)) errors.push({ field: k, msg: 'unknown field' });",
        '  }',
        '  const name = body.name;',
        "  if (typeof name !== 'string' || name.length < 1 || name.length > 50) errors.push({ field: 'name', msg: '1–50 characters' });",
        '  const guests = Number(body.guests);',
        "  if (!Number.isInteger(guests) || guests < 1 || guests > 8) errors.push({ field: 'guests', msg: 'whole number 1–8' });",
        "  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(body.date ?? '')) errors.push({ field: 'date', msg: 'use YYYY-MM-DD' });",
        '  return errors.length ? { ok: false, errors } : { ok: true, data: { name, guests, date: body.date } };',
        '}',
        "console.log(validateBooking({ name: 'Ken', guests: '3', date: '2026-04-01' }).ok);  // true"
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'async-errors': {
    quiz: [
      { q: 'How does Express recognise an error-handling middleware?', o: ['It is named errorHandler', 'It has four parameters (err, req, res, next)', 'It is registered first', 'It returns a promise'], a: 1,
        why: 'Express checks the function’s arity. Four parameters make it an error handler; register it after all routes.' },
      { q: 'In Express 5, an async handler’s await db.findUser() rejects. What happens?', o: ['The request hangs', 'The process crashes at once', 'The rejection is passed to next(err) and reaches the error handler', 'Express replies 200'], a: 2,
        why: 'Express 5 forwards rejected promises from handlers automatically. In Express 4 you needed a wrapper or try/catch.' },
      { q: 'The database is down. What should the client receive?', o: ['500 with “internal error”', '500 with the full stack trace', '404 user not found', '200 with { ok: false }'], a: 0,
        why: 'Unexpected failures are 500s. The stack and connection details go to the server log only; the client gets a short, safe message.' },
      { q: 'A callback inside setTimeout throws. Which handler catches it?', o: ['The Express error handler', 'The route’s try/catch', 'None of the request handlers: it is outside the request, so it becomes an uncaught exception', 'express.json()'], a: 2,
        why: 'The throw happens later on a different stack, outside Express. Log it via process handlers, exit, and let the platform restart the process.' }
    ],
    tryit: {
      task: '<b>Build an error toolkit.</b> Create <code>HttpError(status, message)</code>, throw <code>new HttpError(409, \'email already used\')</code> from an async route, and write an error handler that sends 4xx messages as they are but hides 5xx details. Add a JSON 404 handler for unknown routes.',
      hint: 'The 404 handler is normal middleware (three parameters) placed after all routes; the error handler (four parameters) goes after it.',
      solution: [
        'class HttpError extends Error {',
        '  constructor(status, message) { super(message); this.status = status; }',
        '}',
        '',
        "app.post('/users', async (req, res) => {",
        '  if (await users.exists(req.body.email)) {',
        "    throw new HttpError(409, 'email already used');",
        '  }',
        '  res.status(201).json(await users.create(req.body));',
        '});',
        '',
        "app.use((req, res) => res.status(404).json({ error: 'no such route' }));",
        '',
        'app.use((err, req, res, next) => {',
        '  const status = err.status ?? 500;',
        '  if (status >= 500) console.error(err);',
        "  res.status(status).json({ error: status >= 500 ? 'internal error' : err.message });",
        '});'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'env-config': {
    quiz: [
      { q: 'process.env.PORT is set to 8080. What is typeof process.env.PORT?', o: ['"number"', '"string"', '"undefined"', '"object"'], a: 1,
        why: 'Environment variables are always strings. Convert with Number() and check the result.' },
      { q: 'Staging is missing JWT_SECRET. With loadConfig, what happens?', o: ['The app starts and fails at the first login', 'The app uses an empty secret', 'loadConfig throws at startup, the process exits 1 and the deploy stops', 'Express generates a secret'], a: 2,
        why: 'Fail fast: the deploy stops with a clear message, and the old version keeps serving traffic.' },
      { q: 'Which file should be committed to git?', o: ['.env with real secrets', '.env.example with names and dummy values', 'Both', 'Neither'], a: 1,
        why: '.env holds real values and stays out of git. .env.example documents which settings exist.' },
      { q: 'process.env.DEBUG is "false". What does if (process.env.DEBUG) do?', o: ['Skips the block', 'Runs the block: "false" is a non-empty, truthy string', 'Throws', 'Depends on NODE_ENV'], a: 1,
        why: 'Any non-empty string is truthy. Parse booleans explicitly, e.g. === "true".' }
    ],
    tryit: {
      task: '<b>Write loadConfig.</b> Read <code>PORT</code> (default 3000), <code>DATABASE_URL</code> (required, must start with <code>postgres://</code>), <code>LOG_LEVEL</code> (one of debug, info, warn, error; default info) and <code>FEATURE_SEARCH</code> ("true" or "false"). Collect every problem, throw once, and return a frozen object.',
      hint: 'Push each problem into an array and throw one Error listing them all. For the boolean, accept only the exact strings.',
      solution: [
        "const LEVELS = ['debug', 'info', 'warn', 'error'];",
        'function loadConfig(env) {',
        '  const errs = [];',
        '  const port = Number(env.PORT ?? 3000);',
        "  if (!Number.isInteger(port)) errs.push('PORT must be a whole number');",
        "  if (!env.DATABASE_URL?.startsWith('postgres://')) errs.push('DATABASE_URL must be a postgres:// URL');",
        "  const logLevel = env.LOG_LEVEL ?? 'info';",
        "  if (!LEVELS.includes(logLevel)) errs.push('LOG_LEVEL must be one of ' + LEVELS.join(', '));",
        "  const flag = env.FEATURE_SEARCH ?? 'false';",
        "  if (flag !== 'true' && flag !== 'false') errs.push('FEATURE_SEARCH must be true or false');",
        "  if (errs.length) throw new Error('bad config:\\n- ' + errs.join('\\n- '));",
        "  return Object.freeze({ port, dbUrl: env.DATABASE_URL, logLevel, search: flag === 'true' });",
        '}',
        'const config = loadConfig(process.env);'
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
