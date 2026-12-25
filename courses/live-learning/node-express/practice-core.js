/* Node.js & Express APIs track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'event-loop': {
    quiz: [
      { q: 'A script logs A, starts fs.readFile, sets a 50 ms timer, queues a resolved promise’s .then (B2), then logs B. What prints first after B?', o: ['The file callback (C)', 'The timer (D)', 'The promise callback (B2)', 'Nothing until the file is read'], a: 2,
        why: 'When the synchronous code ends, the microtask queue runs before any timer or I/O callback, so B2 comes right after B.' },
      { q: 'What does fs.readFile do while the file is being read?', o: ['It blocks the thread until the disk answers', 'It hands the job to libuv and returns at once', 'It starts a new Node process', 'It runs the callback immediately with empty data'], a: 1,
        why: 'File work goes to libuv’s thread pool. The JavaScript thread continues, and the callback is queued when the data is ready.' },
      { q: 'A timer is due at 50 ms, but a while loop keeps the thread busy for 200 ms. When does the timer callback run?', o: ['At 50 ms, interrupting the loop', 'At 200 ms, when the loop ends', 'Never: it is cancelled', 'At 250 ms'], a: 1,
        why: 'JavaScript is never interrupted. The timer is only a minimum delay; its callback waits until the stack is empty, here at 200 ms.' },
      { q: 'Which of these blocks the event loop in a request handler?', o: ['await db.query(…)', 'fs.promises.readFile(…)', 'crypto.pbkdf2Sync(…) with many iterations', 'setTimeout(fn, 1000)'], a: 2,
        why: 'Sync crypto runs on the main thread until it finishes. The other three start work elsewhere and return immediately.' }
    ],
    tryit: {
      task: '<b>Predict, then run.</b> Write a script that logs <code>1</code>, schedules <code>2</code> with <code>setTimeout(…, 0)</code>, logs <code>3</code> from <code>Promise.resolve().then</code>, logs <code>4</code> from <code>queueMicrotask</code>, and finally logs <code>5</code>. Write down the order before you run it.',
      hint: 'Synchronous lines first. Then every microtask, in the order they were queued. Timers come last, even with a 0 ms delay.',
      solution: [
        "console.log('1');",
        "setTimeout(() => console.log('2'), 0);",
        "Promise.resolve().then(() => console.log('3'));",
        "queueMicrotask(() => console.log('4'));",
        "console.log('5');",
        '// prints: 1 5 3 4 2'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'modules-npm': {
    quiz: [
      { q: 'package.json lists "express": "^5.1.0". Which version may a fresh install pick?', o: ['5.0.1', '5.2.0', '6.0.0', 'Only exactly 5.1.0'], a: 1,
        why: 'The caret allows anything from 5.1.0 up to, but not including, 6.0.0. 5.2.0 fits; 5.0.1 is too old and 6.0.0 is a new major.' },
      { q: 'Which files should you commit?', o: ['package.json and package-lock.json', 'package.json and node_modules', 'Only node_modules', 'Only package-lock.json'], a: 0,
        why: 'The manifest and the lockfile describe the install exactly. node_modules is rebuilt from them with npm ci.' },
      { q: 'server.js requires ./prices twice. How many times does prices.js run?', o: ['Twice', 'Once: the second require returns the cached exports', 'Zero times until withTax is called', 'Once per request'], a: 1,
        why: 'Node caches modules by resolved path. Both requires get the same exports object.' },
      { q: 'Which command should a CI pipeline use to install dependencies?', o: ['npm install', 'npm update', 'npm ci', 'npm audit fix'], a: 2,
        why: 'npm ci installs exactly what the lockfile says and fails if it is out of sync, so builds are reproducible.' }
    ],
    tryit: {
      task: '<b>Make a module.</b> Create <code>prices.js</code> that exports <code>withTax(yen, rate = 0.1)</code> and <code>formatYen(n)</code> (e.g. “¥1,320”). Require both in <code>server.js</code> and print <code>formatYen(withTax(1200))</code>.',
      hint: 'Use <code>module.exports = { withTax, formatYen }</code>. <code>n.toLocaleString(\'ja-JP\')</code> adds the commas.',
      solution: [
        '// prices.js',
        'function withTax(yen, rate = 0.1) {',
        '  return Math.round(yen * (1 + rate));',
        '}',
        'function formatYen(n) {',
        "  return '¥' + n.toLocaleString('ja-JP');",
        '}',
        'module.exports = { withTax, formatYen };',
        '',
        '// server.js',
        "const { withTax, formatYen } = require('./prices');",
        'console.log(formatYen(withTax(1200)));  // ¥1,320'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'first-server': {
    quiz: [
      { q: 'POST /notes arrives with a JSON body, but req.body is undefined. What is the most likely cause?', o: ['The route should be app.get', 'express.json() is missing or registered after the route', 'The port is wrong', 'JSON bodies are not allowed on POST'], a: 1,
        why: 'Only the JSON parser fills req.body, and only for routes added after it.' },
      { q: 'Which status code fits a successful create?', o: ['200 OK', '204 No Content', '201 Created', '302 Found'], a: 2,
        why: '201 tells the client a new resource was created; the body usually returns it with its new id.' },
      { q: 'What does res.json({ ok: true }) do?', o: ['Only sets a header', 'Sets Content-Type to application/json, serialises the object and ends the response', 'Logs the object to the terminal', 'Parses the request body'], a: 1,
        why: 'res.json sends a complete response: header, JSON text and end. Do not send anything after it.' },
      { q: 'A client requests GET /nope and no route matches. What does Express do by default?', o: ['Crashes the process', 'Leaves the request hanging', 'Returns 404 “Cannot GET /nope”', 'Returns 500'], a: 2,
        why: 'Unmatched requests reach Express’s final handler, which answers 404. Add your own JSON 404 handler after the routes for a nicer API.' }
    ],
    tryit: {
      task: '<b>Build it.</b> Make an Express server on <code>process.env.PORT</code> (default 3000) with <code>GET /health</code> → <code>{ ok: true }</code> and <code>POST /echo</code> that returns the JSON body it received with status 201. Test both with <code>curl</code>.',
      hint: 'Register <code>express.json()</code> first. Use <code>res.status(201).json(req.body)</code>. For curl, send <code>-H "Content-Type: application/json" -d \'{"a":1}\'</code>.',
      solution: [
        "const express = require('express');",
        'const app = express();',
        'app.use(express.json());',
        '',
        "app.get('/health', (req, res) => res.json({ ok: true }));",
        "app.post('/echo', (req, res) => res.status(201).json(req.body));",
        '',
        'const port = Number(process.env.PORT ?? 3000);',
        'app.listen(port, () => console.log(`on :${port}`));',
        '// curl -X POST localhost:3000/echo -H "Content-Type: application/json" -d \'{"a":1}\''
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'routing': {
    quiz: [
      { q: 'GET /api/books/2 hits books.get(\'/:id\'). What is req.params.id?', o: ['The number 2', 'The string "2"', 'undefined', '{ id: 2 }'], a: 1,
        why: 'Path parameters are always strings. Convert with Number() before comparing to numeric ids.' },
      { q: 'Routes are added as /:id first, then /new. What does GET /api/books/new do?', o: ['Runs the /new handler', 'Runs the /:id handler with id "new"', 'Returns 405', 'Throws at startup'], a: 1,
        why: 'Express takes the first match in the order routes were added. Put fixed paths before patterns.' },
      { q: 'GET /api/books?limit=2 returns how many of the 3 books in the lesson?', o: ['3', '1', '0', '2'], a: 3,
        why: 'The handler converts the query value "2" to a number and slices the first 2 books.' },
      { q: 'Only GET and DELETE routes exist for /api/books/:id. What does PUT /api/books/3 get by default?', o: ['405 Method Not Allowed', '404 Not Found', '204 No Content', '500'], a: 1,
        why: 'Express does not add 405 for you. With no matching method + path, the request falls through to the 404 handler.' }
    ],
    tryit: {
      task: '<b>Add a filter.</b> Extend the books router so <code>GET /api/books?year=2023</code> returns only books from that year, and <code>GET /api/books/:id</code> answers <b>400</b> when the id is not a whole number.',
      hint: 'Filter only when <code>req.query.year</code> is present, and convert it with Number(). <code>Number.isInteger(Number(id))</code> tells you if the id is usable.',
      solution: [
        "books.get('/', (req, res) => {",
        '  let list = BOOKS;',
        '  if (req.query.year !== undefined) {',
        '    const year = Number(req.query.year);',
        '    list = list.filter(b => b.year === year);',
        '  }',
        '  res.json(list);',
        '});',
        '',
        "books.get('/:id', (req, res) => {",
        '  const id = Number(req.params.id);',
        "  if (!Number.isInteger(id)) return res.status(400).json({ error: 'id must be a whole number' });",
        '  const book = BOOKS.find(b => b.id === id);',
        "  if (!book) return res.status(404).json({ error: 'not found' });",
        '  res.json(book);',
        '});'
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
