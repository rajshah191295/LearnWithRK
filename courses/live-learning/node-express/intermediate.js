/* Node.js & Express APIs track — Intermediate (level 'mid'): the middleware chain, request validation,
 * errors in async handlers, environment config.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses NXL.scene from core.js: every step paints its full end state.
 * Numbers on stage come from the fixed data in each lesson; a check throws if they drift.
 * Every class and id starts with nx-b- (CSS: intermediate.css + shared nx- pieces in core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var scene = NXL.scene, note = NXL.note, moral = NXL.moral;
  var S = [];
  var term = function (hd, lines) { return '<div class="hd">' + hd + '</div>' + lines.join('\n'); };

  /* ======================= 1. The middleware chain ======================= */
  /* method, path, status, ms — the access log the timer middleware prints */
  var MC_LOG = [['GET', '/menu', 200, 3], ['GET', '/admin/stats', 401, 1], ['GET', '/admin/stats', 200, 4]];
  var mcLine = function (k) { var r = MC_LOG[k]; return r[0] + ' ' + r[1] + ' ' + (r[2] < 400 ? '<b>' + r[2] + '</b>' : '<em>' + r[2] + '</em>') + ' ' + r[3] + 'ms'; };
  var mcLog = function (n) { var out = []; for (var k = 0; k < n; k++) out.push(mcLine(k)); return term('server log', out); };
  if (MC_LOG.length !== 3 || MC_LOG[1][2] !== 401 || MC_LOG.filter(function (r) { return r[2] === 200; }).length !== 2) throw new Error('middleware-chain: data');
  var MC_TOK = { cli: [30, 70], m0: [162, 70], m1: [302, 70], m2: [442, 70], h0: [592, 46], h1: [592, 132] };
  var mc = scene('nx-b-mc-', {
    cli: [20, 96, 'client', { w: 110, h: 60, cls: 'nx-box', tone: 'gray' }],
    m0: [150, 96, '① timer<small>app.use</small>', { w: 124, h: 60, cls: 'nx-box', tone: 'blue' }],
    m1: [290, 96, '② json<small>app.use</small>', { w: 124, h: 60, cls: 'nx-box', tone: 'blue' }],
    m2: [430, 96, '③ api key<small>/admin only</small>', { w: 124, h: 60, cls: 'nx-box', tone: 'purple' }],
    h0: [580, 72, 'GET /admin/stats', { w: 200, h: 40, cls: 'nx-box', tone: 'green' }],
    h1: [580, 158, 'GET /menu', { w: 200, h: 40, cls: 'nx-box', tone: 'green' }],
    tok: [30, 70, 'req', { cls: 'nx-tag amber' }],
    stop: [430, 170, '401 · stops here', { w: 124, h: 28, cls: 'nx-row', tone: 'red' }],
    hang: [150, 170, 'no next() · no reply', { w: 264, h: 28, cls: 'nx-row', tone: 'red' }],
    log: [20, 222, mcLog(0), { w: 380, h: 140, cls: 'nx-term' }],
    note: note(420, 222, 360),
    moral: moral('Middleware runs in the order you add it; each one must call next() or send a reply')
  }, {}, [
    { l: [0, 2, 7, 8], s: 'Every request walks a <b>chain</b> of functions, in the order you added them with <b>app.use</b>. Routes sit at the end.',
      on: 'cli m0 m1 m2 h0 h1 log note', x: { note: 'Middleware is a function <code>(req, res, next)</code>. It can read or change req and res, then call <b>next()</b> or send a reply.' } },
    { l: [2, 3, 4, 5], s: '<b>GET /menu</b> enters the <b>timer</b>. It notes the start time, asks to be told when the response finishes, and calls <b>next()</b>.',
      on: 'cli m0 m1 m2 h0 h1 tok log note', m: { tok: MC_TOK.m0 }, g: 'm0', p: [['cli', 'm0', 'GET /menu']], x: { note: 'Cross-cutting jobs live in middleware: timing, logging, parsing, auth, CORS.' } },
    { l: [7], s: 'Next is <b>express.json()</b>. A GET has no body, so it simply passes the request on.',
      on: 'cli m0 m1 m2 h0 h1 tok log note', m: { tok: MC_TOK.m1 }, g: 'm1', x: { note: 'Parsers only act when the Content-Type matches; otherwise they call next() straight away.' } },
    { l: [8], s: 'The <b>api key</b> check was mounted on <b>/admin</b>, so /menu skips it and goes straight to its route.',
      on: 'cli m0 m1 m2 h0 h1 tok log note', m: { tok: MC_TOK.h1 }, g: 'h1', t: { m2: 'gray' }, x: { note: '<code>app.use(\'/admin\', fn)</code> runs fn only for paths that start with /admin.' } },
    { l: [4, 15], s: 'The route sends <b>200</b>. When the response finishes, the timer’s listener fires and logs the line with its duration.',
      on: 'cli m0 m1 m2 h0 h1 log note', g: 'm0', t: { h1: 'green', m2: 'gray' }, p: [['h1', 'cli', '200']], x: { log: mcLog(1), note: 'A middleware can do work <b>before</b> (start time) and <b>after</b> (on finish) the rest of the chain.' } },
    { l: [8, 9, 10], s: '<b>GET /admin/stats</b> without a key: the check answers <b>401</b> and does not call next(). The route never runs.',
      on: 'cli m0 m1 m2 h0 h1 tok stop log note', m: { tok: MC_TOK.m2 }, g: 'm2', t: { m2: 'red', note: 'red' }, x: { log: mcLog(2), note: 'Sending a response <b>ends</b> the chain. That is how auth, rate limits and validation reject early.' } },
    { l: [12, 14], s: 'With the right <b>x-api-key</b> header the check calls <b>next()</b>, and the stats route answers <b>200</b>.',
      on: 'cli m0 m1 m2 h0 h1 tok log note', m: { tok: MC_TOK.h0 }, g: 'h0', t: { m2: 'green', note: 'green' }, x: { log: mcLog(3), note: 'Same chain, different outcome: each middleware decides “pass on” or “answer now”.' } },
    { l: [5], s: 'Forget <b>next()</b> and send nothing, and the request just <b>hangs</b> until the client gives up. Nothing is logged as an error.',
      on: 'cli m0 m1 m2 h0 h1 tok hang log note', m: { tok: MC_TOK.m0 }, g: 'm0', t: { m0: 'red', note: 'red' }, x: { log: mcLog(3), note: 'Every path through a middleware must end in <b>next()</b>, <b>next(err)</b> or a response.' } },
    { l: [7, 14, 15], s: 'Order is behaviour. Move <b>express.json()</b> after the routes, and those routes see <b>req.body</b> as undefined.',
      on: 'cli m0 m1 h0 h1 log note', m: { m1: [580, 96], h0: [290, 72], h1: [290, 158] }, t: { m1: 'red', note: 'amber' },
      x: { log: mcLog(3), note: 'Typical order: request id and logging → security headers → body parsers → auth → routes → 404 → error handler.' } },
    { l: [0, 2, 7, 8, 14], s: 'A chain of small functions, each with one job, in a deliberate order.',
      on: 'cli m0 m1 m2 h0 h1 log moral', x: { log: mcLog(3) }, wait: 4000 }
  ]);
  S.push({
    level: 'mid', id: 'middleware-chain', title: 'The Middleware Chain', pillar: 'Middleware', file: 'app.js',
    tag: 'Express is a <b>chain</b> of middleware functions. Each one runs in order and either calls <b>next()</b> or <b>ends</b> the request with a response.',
    code: [
      'const app = express();',
      '',
      'app.use((req, res, next) => {            // ① timer',
      '  const t0 = Date.now();',
      "  res.on('finish', () => log(req.method, req.url, res.statusCode, Date.now() - t0));",
      '  next();',
      '});',
      'app.use(express.json());                 // ② body parser',
      "app.use('/admin', (req, res, next) => {  // ③ only for /admin",
      "  if (req.get('x-api-key') !== process.env.ADMIN_KEY) {",
      "    return res.status(401).json({ error: 'missing or wrong key' });",
      '  }',
      '  next();',
      '});',
      "app.get('/admin/stats', (req, res) => res.json({ users: 42 }));",
      "app.get('/menu', (req, res) => res.json(MENU));"
    ].join('\n'),
    html: mc.html,
    steps: mc.steps
  });

  /* ======================= 2. Request validation ======================= */
  var RV_RULES = [
    ['item', function (v) { return typeof v === 'string' && v.length >= 1 && v.length <= 40; }],
    ['qty', function (v) { var n = Number(v); return v !== '' && v !== null && Number.isInteger(n) && n >= 1 && n <= 20; }],
    ['email', function (v) { return typeof v === 'string' && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v); }]
  ];
  var RV_KEYS = RV_RULES.map(function (r) { return r[0]; });
  var rvCheck = function (body) {
    var bad = RV_RULES.filter(function (r) { return !r[1](body[r[0]]); }).map(function (r) { return r[0]; });
    var extra = Object.keys(body).filter(function (k) { return RV_KEYS.indexOf(k) < 0; });
    return { bad: bad, extra: extra, ok: !bad.length && !extra.length };
  };
  var RV_A = { item: 'matcha', qty: '2', email: 'aiko@example.jp' };
  var RV_B = { item: '', qty: 0, email: 'aiko@' };
  var RV_C = { item: 'sencha', qty: 1, email: 'ken@example.jp', price: 1 };
  var RV_RA = rvCheck(RV_A), RV_RB = rvCheck(RV_B), RV_RC = rvCheck(RV_C);
  if (!RV_RA.ok || Number(RV_A.qty) !== 2 || RV_RB.bad.join() !== 'item,qty,email' || RV_RB.extra.length ||
    RV_RC.bad.length || RV_RC.extra.join() !== 'price') throw new Error('request-validation: data');
  var rvBody = function (b) { return term('req.body · as sent', ['{'].concat(Object.keys(b).map(function (k) { return '  ' + k + ': ' + JSON.stringify(b[k]); }), ['}'])); };
  var rvTones = function (r) { var t = {}; RV_KEYS.forEach(function (k, i) { t['s' + i] = r.bad.indexOf(k) < 0 ? 'green' : 'red'; }); t.s3 = r.extra.length ? 'red' : 'green'; return t; };
  var rvAdd = function (o, k, v) { o[k] = v; return o; };
  var RV_OUT_A = term('response', ['<b>201 Created</b>', 'req.body = { item: "matcha", qty: <b>2</b>, … }']);
  var RV_OUT_B = term('response', ['<em>400 Bad Request</em>', '{ errors: [', '  { field: "item",  msg: "too short" },', '  { field: "qty",   msg: "must be ≥ 1" },', '  { field: "email", msg: "invalid email" } ] }']);
  var RV_OUT_C = term('response', ['<em>400 Bad Request</em>', '{ errors: [', '  { field: "price", msg: "unknown field" } ] }']);
  var RV_ON = 'body s0 s1 s2 s3 note';
  var rv = scene('nx-b-rv-', {
    body: [20, 14, rvBody(RV_A), { w: 330, h: 150, cls: 'nx-term' }],
    sl: [370, 14, 'schema: NewOrder', { cls: 'label' }],
    s0: [370, 40, 'item · text, 1–40 chars', { w: 280, h: 32, cls: 'nx-row', tone: 'gray' }],
    s1: [370, 80, 'qty · whole number 1–20', { w: 280, h: 32, cls: 'nx-row', tone: 'gray' }],
    s2: [370, 120, 'email · valid address', { w: 280, h: 32, cls: 'nx-row', tone: 'gray' }],
    s3: [370, 160, '.strict() · no other fields', { w: 280, h: 32, cls: 'nx-row', tone: 'gray' }],
    v: [665, 60, 'validate', { w: 115, h: 44, cls: 'nx-box', tone: 'purple' }],
    hdl: [665, 120, 'createOrder', { w: 115, h: 44, cls: 'nx-box', tone: 'green' }],
    out: [370, 212, RV_OUT_A, { w: 410, h: 150, cls: 'nx-term' }],
    note: note(20, 182, 330),
    moral: moral('Check every input at the edge; let handlers see only clean, typed data')
  }, {}, [
    { l: [2, 3, 4, 5, 6], s: 'A request body is <b>whatever the client sent</b>. A <b>schema</b> says what a valid order looks like.',
      on: 'body sl s0 s1 s2 s3 note', x: { note: 'Never trust input: browsers, scripts and attackers can all send anything.' } },
    { l: [3, 10], s: 'Order A: <b>item</b> is a non-empty string. Pass.',
      on: RV_ON + ' sl', t: { s0: 'green' }, g: 's0', x: { note: '<code>safeParse</code> checks without throwing and returns either clean data or a list of issues.' } },
    { l: [4], s: '<b>qty</b> came in as the string “2”. <b>coerce</b> turns it into the number 2, then the range check passes.',
      on: RV_ON + ' sl', t: { s0: 'green', s1: 'green', note: 'amber' }, g: 's1', x: { note: 'Form posts and query strings carry only strings, so coerce deliberately, then check the range.' } },
    { l: [5, 6, 14, 15, 18], s: 'Email is valid and there are no extra fields. The middleware swaps in the <b>clean data</b> and calls <b>next()</b>: <b>201</b>.',
      on: RV_ON + ' sl v hdl out', t: rvAdd(rvTones(RV_RA), 'note', 'green'), g: 'hdl', p: [['v', 'hdl', 'next()']], x: { note: 'createOrder can now trust <code>req.body.qty</code> is a whole number from 1 to 20.' } },
    { l: [10, 11, 12], s: 'Order B breaks three rules. The answer is <b>400</b> with <b>every</b> problem listed by field.',
      on: RV_ON + ' sl v out', t: rvAdd(rvTones(RV_RB), 'note', 'red'), g: 'v', x: { body: rvBody(RV_B), out: RV_OUT_B, note: 'One reply with all three errors saves the client three round trips. Name the field and say what is wrong.' } },
    { l: [12], s: 'Error messages help the caller fix the request. They never echo stack traces or database details.',
      on: RV_ON + ' sl v out', t: rvAdd(rvTones(RV_RB), 'note', 'amber'), x: { body: rvBody(RV_B), out: RV_OUT_B, note: '400 = “your request is wrong”. 500 would wrongly say “our server broke”.' } },
    { l: [6], s: 'Order C adds <b>price: 1</b>. Ignoring it is not enough; <b>.strict()</b> rejects unknown fields.',
      on: RV_ON + ' sl v out', t: rvAdd(rvTones(RV_RC), 'note', 'red'), g: 's3', x: { body: rvBody(RV_C), out: RV_OUT_C, note: 'This is how “mass assignment” bugs start: a handler copies the whole body into the database row.' } },
    { l: [8, 9, 18], s: 'Validation is <b>middleware</b> placed before the handler, so every route uses the same rules and the same error format.',
      on: RV_ON + ' sl v hdl', t: rvAdd(rvTones(RV_RA), 'note', 'purple'), g: 'v', x: { note: 'Check <b>params</b> and <b>query</b> the same way: GET /orders/abc should be a 400, not a 500 from the database.' } },
    { l: [2, 10, 14], s: 'Describe the shape once, check at the door, pass on clean values.',
      on: 'body sl s0 s1 s2 s3 v hdl moral', t: rvTones(RV_RA), wait: 4000 }
  ]);
  S.push({
    level: 'mid', id: 'request-validation', title: 'Request Validation', pillar: 'Input', file: 'orders.js',
    tag: 'Check <b>body, params and query</b> against a schema before the handler runs. Reply <b>400</b> with every field error, and pass on only <b>clean, typed</b> data.',
    code: [
      "const { z } = require('zod');",
      '',
      'const NewOrder = z.object({',
      '  item: z.string().min(1).max(40),',
      '  qty: z.coerce.number().int().min(1).max(20),',
      '  email: z.string().email(),',
      '}).strict();                       // unknown fields → error',
      '',
      'function validate(schema) {',
      '  return (req, res, next) => {',
      '    const r = schema.safeParse(req.body);',
      '    if (!r.success) {',
      "      const errors = r.error.issues.map(i => ({ field: i.path.join('.'), msg: i.message }));",
      '      return res.status(400).json({ errors });',
      '    }',
      '    req.body = r.data;              // clean, typed values',
      '    next();',
      '  };',
      '}',
      "app.post('/orders', validate(NewOrder), createOrder);"
    ].join('\n'),
    html: rv.html,
    steps: rv.steps
  });

  /* ======================= 3. Errors in async handlers ======================= */
  /* request, outcome status, what the client sees */
  var AE_CASES = [['GET /users/7', 200], ['GET /users/9', 404], ['GET /users/8', 500]];
  var aeBody = function (st) { return st === 200 ? '{ id: 7, name: "Aiko" }' : st === 404 ? '{ error: "user not found" }' : '{ error: "internal error" }'; };
  if (AE_CASES.map(function (c) { return c[1]; }).join() !== '200,404,500' || aeBody(500).indexOf('ECONN') >= 0) throw new Error('async-errors: data');
  var aeRes = function (k) { var st = AE_CASES[k][1]; return term('client sees', [(st < 400 ? '<b>' + st + '</b>' : '<em>' + st + '</em>') + ' ' + aeBody(st)]); };
  var AE_LOG_500 = term('server log', ['<em>ERROR</em> connect ECONNREFUSED 10.0.3.7:5432', '<i>    at db.findUser (users.js:14)</i>', '<i>    at async /users/:id</i>']);
  var ae = scene('nx-b-ae-', {
    cli: [20, 60, 'client', { w: 100, h: 56, cls: 'nx-box', tone: 'gray' }],
    mw: [150, 60, 'json · auth', { w: 140, h: 56, cls: 'nx-box', tone: 'blue' }],
    h: [320, 60, 'async handler<small>GET /users/:id</small>', { w: 170, h: 56, cls: 'nx-box', tone: 'blue' }],
    db: [520, 60, 'database', { w: 110, h: 56, cls: 'nx-box', tone: 'purple' }],
    nf: [650, 60, '404 route', { w: 130, h: 56, cls: 'nx-box', tone: 'gray' }],
    eh: [320, 150, 'error handler<small>(err, req, res, next) · last</small>', { w: 300, h: 56, cls: 'nx-box', tone: 'red' }],
    hang: [320, 126, 'promise rejected · nobody listens', { w: 300, h: 26, cls: 'nx-row', tone: 'red' }],
    res: [20, 232, aeRes(0), { w: 380, h: 60, cls: 'nx-term' }],
    log: [20, 304, term('server log', ['<i>(quiet)</i>']), { w: 380, h: 90, cls: 'nx-term' }],
    note: note(420, 232, 360),
    moral: moral('Throw or reject, and let one error handler choose the status and hide the details')
  }, {}, [
    { l: [0, 1, 3], s: 'An <b>async</b> handler awaits the database. For user 7 it resolves and the client gets <b>200</b>.',
      on: 'cli mw h db nf res log note', g: 'h', t: { h: 'green' }, p: [['h', 'db', 'findUser(7)']], x: { note: 'The happy path. Now, what happens when something goes wrong inside that <b>await</b>?' } },
    { l: [11, 12, 13, 14, 15, 16], s: 'An <b>error handler</b> has <b>four</b> arguments and is added <b>last</b>. Express jumps to it whenever an error is passed along.',
      on: 'cli mw h db nf eh res log note', g: 'eh', x: { note: 'Express spots error handlers by their arity: <code>(err, req, res, next)</code>. With three arguments it is ordinary middleware.' } },
    { l: [2, 6, 7], s: 'User 9 does not exist. The handler <b>throws NotFound</b>, which carries <b>status 404</b>. The rest of the chain is skipped.',
      on: 'cli mw h db nf eh res log note', g: 'eh', t: { h: 'amber', nf: 'gray', note: 'amber' }, p: [['h', 'eh', 'NotFound']], x: { res: aeRes(1), note: 'A custom error class with a <code>status</code> keeps handlers short: throw, and let one place format the reply.' } },
    { l: [12, 14, 15], s: 'The handler reads <b>err.status</b> and sends <b>404</b> with the error’s message: safe, because we wrote that message.',
      on: 'cli mw h db nf eh res log note', g: 'eh', t: { h: 'amber', note: 'green' }, p: [['eh', 'cli', '404']], x: { res: aeRes(1), note: 'Expected, “operational” errors (not found, invalid input, conflict) get 4xx codes and clear messages.' } },
    { l: [1], s: 'For user 8 the database is down, so the <b>await rejects</b>. <b>Express 5</b> catches the rejected promise and passes it to the error handler.',
      on: 'cli mw h db nf eh res log note', g: 'db', t: { db: 'red', h: 'red', note: 'red' }, p: [['db', 'h', 'ECONNREFUSED']], x: { res: aeRes(1), note: 'No try/catch needed in Express 5: a rejected promise from a handler works like <code>next(err)</code>.' } },
    { l: [12, 13, 14, 15], s: 'No status on the error means <b>500</b>. The full stack goes to the <b>server log</b>; the client only sees “internal error”.',
      on: 'cli mw h db nf eh res log note', g: 'eh log', t: { db: 'red', h: 'red', note: 'green' }, p: [['eh', 'cli', '500']], x: { res: aeRes(2), log: AE_LOG_500, note: 'Stack traces and IP addresses help attackers. Log them for yourself; never send them to clients.' } },
    { l: [0, 19], s: 'In <b>Express 4</b> the same rejection is never caught: the request <b>hangs</b>, and Node reports an <b>unhandled rejection</b>.',
      on: 'cli mw h db hang res log note', g: 'hang', t: { db: 'red', h: 'red', note: 'red' }, x: { res: term('client sees', ['<i>… waiting … timeout</i>']), log: term('server log', ['<em>UnhandledPromiseRejection</em>', '<i>process exits (Node 15+ default)</i>']), note: 'Express 4 fix: wrap async handlers, <code>fn(req, res, next).catch(next)</code>, or upgrade to Express 5.' } },
    { l: [20], s: 'Errors outside the request, like a throw inside a <b>setTimeout</b> callback, reach no handler. <b>Log, exit</b>, and let the process manager restart.',
      on: 'cli mw h db eh res log note', g: 'log', t: { note: 'amber' }, x: { res: aeRes(2), log: term('server log', ['<em>FATAL</em> unhandledRejection', '<i>exit 1 → restarted by the platform</i>']), note: 'After an unknown failure the process may be in a broken state. A clean restart is safer than limping on.' } },
    { l: [2, 11, 12], s: 'Throw expected errors with a status, let unexpected ones become 500s, and handle them all in one place.',
      on: 'cli mw h db nf eh moral', wait: 4000 }
  ]);
  S.push({
    level: 'mid', id: 'async-errors', title: 'Errors & Async Handlers', pillar: 'Errors', file: 'errors.js',
    tag: 'Throw or reject inside a handler, and Express sends the error to <b>one error handler</b> (four arguments, added last). It picks the <b>status</b>, logs the details and keeps them <b>private</b>.',
    code: [
      "app.get('/users/:id', async (req, res) => {",
      '  const user = await db.findUser(req.params.id);  // may reject',
      "  if (!user) throw new NotFound('user');",
      '  res.json(user);',
      '});',
      '',
      'class NotFound extends Error {',
      "  constructor(what) { super(what + ' not found'); this.status = 404; }",
      '}',
      '',
      '// error handler: four arguments, added LAST',
      'app.use((err, req, res, next) => {',
      '  const status = err.status ?? 500;',
      '  if (status >= 500) logger.error(err);   // full stack, server side only',
      '  res.status(status).json({',
      "    error: status >= 500 ? 'internal error' : err.message,",
      '  });',
      '});',
      '',
      '// Express 4 only: (req, res, next) => fn(req, res, next).catch(next)',
      "process.on('unhandledRejection', (e) => { logger.fatal(e); process.exit(1); });"
    ].join('\n'),
    html: ae.html,
    steps: ae.steps
  });

  /* ======================= 4. Environment config ======================= */
  var EC_REQ = ['DATABASE_URL', 'JWT_SECRET'];
  var EC_ENVS = [
    ['Local', { PORT: '3000', DATABASE_URL: 'postgres://localhost/shop', JWT_SECRET: 'dev-only', NODE_ENV: 'development' }],
    ['Staging', { PORT: '8080', DATABASE_URL: 'postgres://stg-db/shop', NODE_ENV: 'production' }],
    ['Production', { PORT: '8080', DATABASE_URL: 'postgres://prod-db/shop', JWT_SECRET: '(from secret store)', NODE_ENV: 'production' }]
  ];
  var ecMissing = function (env) { return EC_REQ.filter(function (k) { return !env[k]; }); };
  var EC_MISS = EC_ENVS.map(function (e) { return ecMissing(e[1]); });
  if (EC_MISS[0].length || EC_MISS[1].join() !== 'JWT_SECRET' || EC_MISS[2].length || typeof EC_ENVS[0][1].PORT !== 'string' ||
    !isNaN(Number('80a')) || Number(EC_ENVS[1][1].PORT) !== 8080) throw new Error('env-config: data');
  var ecCol = function (k) {
    var e = EC_ENVS[k][1];
    return '<div class="hd">' + EC_ENVS[k][0] + '</div>' + ['PORT', 'DATABASE_URL', 'JWT_SECRET', 'NODE_ENV'].map(function (v) {
      return '<i>' + v + '</i>\n ' + (e[v] ? (v === 'JWT_SECRET' ? '••••••' : e[v]) : '<em>(missing)</em>');
    }).join('\n');
  };
  var ec = scene('nx-b-ec-', {
    build: [20, 14, 'one build<small>same code everywhere</small>', { w: 760, h: 50, cls: 'nx-box', tone: 'blue' }],
    e0: [20, 84, ecCol(0), { w: 240, h: 192, cls: 'nx-term' }],
    e1: [280, 84, ecCol(1), { w: 240, h: 192, cls: 'nx-term' }],
    e2: [540, 84, ecCol(2), { w: 240, h: 192, cls: 'nx-term' }],
    r0: [20, 284, 'started ✓', { w: 240, h: 30, cls: 'nx-row', tone: 'green' }],
    r1: [280, 284, 'exit 1: missing JWT_SECRET', { w: 240, h: 30, cls: 'nx-row', tone: 'red' }],
    r2: [540, 284, 'started ✓', { w: 240, h: 30, cls: 'nx-row', tone: 'green' }],
    note: note(20, 326, 760),
    moral: moral('Config lives in the environment; check it all at startup and fail fast')
  }, {}, [
    { l: [6], s: 'Build the app <b>once</b>. What changes between laptop, staging and production is <b>config</b>, and it comes from the <b>environment</b>.',
      on: 'build e0 e1 e2 note', x: { note: 'This is the “config” rule of the twelve-factor app: settings that differ per deploy stay out of the code.' } },
    { l: [13], s: 'Everything in <b>process.env</b> is a <b>string</b>. PORT is “8080”, not 8080, so convert it before use.',
      on: 'build e0 e1 e2 note', g: 'e1', t: { note: 'amber' }, x: { note: 'Booleans too: <code>process.env.DEBUG === \'false\'</code> is still a non-empty, truthy string.' } },
    { l: [0, 1, 2, 3, 5], s: 'Locally the values live in a <b>.env</b> file. Node 20.6+ can load it itself with <b>--env-file=.env</b>.',
      on: 'build e0 e1 e2 note', g: 'e0', x: { note: 'Put <b>.env</b> in .gitignore. Commit a <b>.env.example</b> with the names and dummy values instead.' } },
    { l: [6, 8, 15, 16, 17], s: '<b>loadConfig</b> reads the environment <b>once</b> at startup and returns a frozen object. The rest of the app uses config, never process.env.',
      on: 'build e0 e1 e2 note', g: 'build', t: { note: 'purple' }, x: { note: 'One place to read, convert and check settings. Tests can pass in a fake env object.' } },
    { l: [9, 10, 11], s: 'Staging forgot <b>JWT_SECRET</b>. loadConfig throws, the process <b>exits 1</b>, and the deploy stops right there.',
      on: 'build e0 e1 e2 r1 note', g: 'e1 r1', t: { note: 'red' }, x: { note: 'Failing at startup is good: the old version keeps running and the error names the missing setting.' } },
    { l: [9, 10, 11], s: 'Without the check, the app starts “fine” and fails hours later, at the first login, with a confusing error.',
      on: 'build e0 e1 e2 r0 r1 r2 note', t: { note: 'amber' }, x: { note: 'Check everything you need up front: required keys, number formats, URL formats, allowed values.' } },
    { l: [13, 14], s: 'A typo like <b>PORT=80a</b> becomes NaN. The format check catches it at startup too.',
      on: 'build e0 e1 e2 r0 r1 r2 note', t: { r0: 'red', note: 'red' }, g: 'e0 r0', x: { r0: 'exit 1: PORT must be a number', note: 'Number(“80a”) is NaN, and <code>Number.isInteger(NaN)</code> is false.' } },
    { l: [3, 17], s: 'In production, secrets come from the platform’s <b>secret store</b> as env vars, never from a file baked into the image. <b>NODE_ENV=production</b> turns on production behaviour.',
      on: 'build e0 e1 e2 r0 r2 note', g: 'e2', t: { note: 'green' }, x: { note: 'Mask secrets when you print config at startup: show that JWT_SECRET is <b>set</b>, never its value.' } },
    { l: [6, 9, 15], s: 'Same build, different environment, checked once at the start.',
      on: 'build e0 e1 e2 r0 r1 r2 moral', wait: 4000 }
  ]);
  S.push({
    level: 'mid', id: 'env-config', title: 'Environment Config', pillar: 'Config', file: 'config.js',
    tag: 'Keep settings and secrets in <b>environment variables</b>, not in code. Read and <b>check them all at startup</b>, so a bad deploy fails fast with a clear message.',
    code: [
      '// .env  (local only, never committed)',
      '// PORT=3000',
      '// DATABASE_URL=postgres://localhost/shop',
      '// JWT_SECRET=dev-only',
      '',
      '// run:  node --env-file=.env server.js   (Node 20.6+)',
      'const config = loadConfig(process.env);',
      '',
      'function loadConfig(env) {',
      "  const missing = ['DATABASE_URL', 'JWT_SECRET'].filter(k => !env[k]);",
      '  if (missing.length) {',
      "    throw new Error('missing config: ' + missing.join(', '));",
      '  }',
      '  const port = Number(env.PORT ?? 3000);',
      "  if (!Number.isInteger(port)) throw new Error('PORT must be a number');",
      '  return Object.freeze({',
      '    port, dbUrl: env.DATABASE_URL, jwtSecret: env.JWT_SECRET,',
      "    isProd: env.NODE_ENV === 'production',",
      '  });',
      '}'
    ].join('\n'),
    html: ec.html,
    steps: ec.steps
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'middleware-chain': {
      facts: [
        ['Middleware', 'A function <code>(req, res, next)</code> that runs in order; it calls next(), next(err) or sends a reply'],
        ['app.use(path, fn)', 'Runs fn for every method on paths starting with path (default “/”)'],
        ['Router-level', 'Middleware added to one <code>express.Router()</code> only applies to that router’s routes'],
        ['res.on(\'finish\')', 'Fires after the response is handed to the OS; used to log status and duration'],
        ['Route middleware', 'Extra functions on one route: <code>app.post(\'/orders\', auth, validate, handler)</code>']
      ],
      pitfalls: [
        'A middleware path that neither calls next() nor sends a response: the request hangs.',
        'Calling next() and then also sending a response: “headers already sent”.',
        'Adding body parsers, CORS or auth after the routes that need them.',
        'Doing slow work in a global middleware that every request pays for.'
      ],
      uses: [
        'Request ids, access logs and timing for every request.',
        'Authentication on a router: <code>adminRouter.use(requireAdmin)</code>.',
        'Popular packages: helmet (headers), cors, compression, express-rate-limit.'
      ],
      interview: [
        { q: 'What is middleware in Express?', a: 'A function in the request pipeline with access to req, res and next. It can change the request or response, end the request by replying, or pass control to the next function.' },
        { q: 'Why does middleware order matter?', a: 'Express runs middleware in registration order. A parser or auth check registered after a route never runs for that route, and a catch-all registered early hides everything after it.' },
        { q: 'How would you time every request?', a: 'A first middleware that records a start time, listens for the response’s finish event, logs method, path, status and duration, and calls next() immediately.' }
      ]
    },
    'request-validation': {
      facts: [
        ['Schema', 'A description of valid data (types, ranges, formats); libraries include zod, joi, ajv (JSON Schema)'],
        ['400 Bad Request', 'The client sent invalid data; reply with a list of field errors'],
        ['422', 'Some APIs use 422 Unprocessable Content for well-formed JSON that fails the rules; pick one and be consistent'],
        ['Coercion', 'Turning “2” into 2 on purpose before checking; query strings and forms only carry strings'],
        ['Allow-list', 'Accept only known fields (<code>.strict()</code> or picking fields) instead of copying the whole body']
      ],
      pitfalls: [
        'Validating in the browser only: anyone can call the API directly.',
        'Returning the first error only, so users fix one field per round trip.',
        'Copying <code>req.body</code> straight into a database row (mass assignment).',
        'Forgetting to validate params and query, then letting bad values reach the database as a 500.'
      ],
      uses: [
        'A shared <code>validate(schema)</code> middleware used by every route.',
        'Generating API docs (OpenAPI) and types from the same schemas.',
        'Limiting string lengths and array sizes to block oversized or abusive input.'
      ],
      interview: [
        { q: 'Where should validation happen in an Express API?', a: 'At the edge, as middleware before the handler, for body, params and query. Handlers then work with known-good, typed data. The database still enforces its own constraints as a last line.' },
        { q: 'What is mass assignment?', a: 'When a handler copies all incoming fields into a model, so an attacker can set fields they should not, such as price or role. Prevent it by allowing only known fields.' },
        { q: '400 or 500 for a bad id in the URL?', a: '400 (or 404 if it is well-formed but missing). A 500 means the server failed; invalid input is the client’s problem and should be caught before it reaches the database.' }
      ]
    },
    'async-errors': {
      facts: [
        ['Error handler', 'Middleware with four parameters <code>(err, req, res, next)</code>, registered after all routes'],
        ['next(err)', 'Skips all normal middleware and goes to the error handlers'],
        ['Express 5', 'Rejected promises and throws in async handlers are passed to <code>next(err)</code> automatically'],
        ['Express 4', 'Only sync throws are caught; async errors need try/catch + next(err) or a wrapper'],
        ['unhandledRejection', 'Since Node 15 an unhandled promise rejection crashes the process by default']
      ],
      pitfalls: [
        'Sending <code>err.stack</code> or raw database messages to the client.',
        'An error handler with three parameters: Express treats it as normal middleware.',
        'Catching errors and replying 200 with <code>{ ok: false }</code>, hiding failures from monitoring.',
        'Keeping a process running after an unknown error left it in a broken state.'
      ],
      uses: [
        'Custom error classes (NotFound, Conflict, ValidationError) with a status field.',
        'Sending 5xx errors to an error tracker with the request id.',
        'A consistent JSON error shape across all endpoints, e.g. RFC 9457 “problem details”.'
      ],
      interview: [
        { q: 'How do errors from async route handlers reach the error handler?', a: 'In Express 5 a rejected promise returned by a handler is passed to next(err) automatically. In Express 4 you must catch it yourself and call next(err), often with a small wrapper.' },
        { q: 'What is the difference between operational and programmer errors?', a: 'Operational errors are expected failures (not found, invalid input, a timeout); you handle them and reply with 4xx or 5xx. Programmer errors are bugs (TypeError); log them, reply 500 and fix the code.' },
        { q: 'Should a Node process exit on an uncaught exception?', a: 'Yes. Log it, stop accepting work and exit, and let the process manager or orchestrator restart a clean process. The state after an unknown error cannot be trusted.' }
      ]
    },
    'env-config': {
      facts: [
        ['process.env', 'Object of environment variables; every value is a string or undefined'],
        ['--env-file', '<code>node --env-file=.env app.js</code> loads a .env file (Node 20.6+); earlier, the dotenv package did this'],
        ['Twelve-factor config', 'Store config that varies between deploys in the environment, separate from code'],
        ['NODE_ENV', 'By convention “production” in production; Express and many libraries change behaviour with it'],
        ['Secret store', 'A managed service for secrets (cloud secret managers, Vault) that injects them at runtime']
      ],
      pitfalls: [
        'Committing .env or putting secrets in the Docker image.',
        'Reading <code>process.env.X</code> all over the code, so missing values appear late and far from the cause.',
        'Treating <code>"false"</code> or <code>"0"</code> as false: they are non-empty, truthy strings.',
        'Logging the whole config object, secrets included.'
      ],
      uses: [
        'A config module that validates once and exports a frozen object.',
        'Different database URLs and log levels for local, staging and production with one build.',
        'Feature flags turned on per environment without a code change.'
      ],
      interview: [
        { q: 'Why keep config out of the code?', a: 'So the same tested build runs everywhere, secrets never land in git, and changing a setting does not need a code change or a rebuild.' },
        { q: 'Why fail at startup when config is missing?', a: 'A deploy with a missing setting then stops immediately with a clear message, and the old version keeps running. Otherwise it fails later, on some request, with a confusing error.' },
        { q: 'How do you handle secrets in production?', a: 'Keep them in a secret store, inject them as environment variables or mounted files at runtime, rotate them, limit who can read them, and never log or bake them into images.' }
      ]
    }
  });
})();
