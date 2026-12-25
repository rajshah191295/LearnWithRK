/* Node.js & Express APIs track — Advanced (level 'adv'): auth with sessions and JWT, rate limiting,
 * structured logs with request ids, streaming and worker threads.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses NXL.scene from core.js: every step paints its full end state.
 * Numbers on stage come from the fixed data in each lesson; a check throws if they drift.
 * Every class and id starts with nx-c- (CSS: advanced.css + shared nx- pieces in core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var scene = NXL.scene, note = NXL.note, moral = NXL.moral;
  var S = [];
  var term = function (hd, lines) { return '<div class="hd">' + hd + '</div>' + lines.join('\n'); };
  var b64url = function (s) { return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };

  /* ======================= 1. Sessions & JWT ======================= */
  var JW_IAT = 1767225600;                      /* 2026-01-01 00:00:00 UTC */
  var JW_TTL = 15 * 60;
  var JW_PAY = { sub: 7, role: 'staff', iat: JW_IAT, exp: JW_IAT + JW_TTL };
  var JW_HDR = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  var JW_P64 = b64url(JSON.stringify(JW_PAY));
  var JW_BAD = b64url(JSON.stringify({ sub: 7, role: 'admin', iat: JW_IAT, exp: JW_IAT + JW_TTL }));
  if (JW_HDR !== 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9' || JW_PAY.exp - JW_PAY.iat !== 900 || JW_P64 === JW_BAD ||
    JSON.parse(atob(JW_P64.replace(/-/g, '+').replace(/_/g, '/'))).role !== 'staff') throw new Error('jwt-sessions: data');
  var jwShort = function (s) { return s.slice(0, 10) + '…'; };
  var jwDec = function (role, bad) {
    return term('payload · anyone can decode it', ['{ "sub": 7,', '  "role": ' + (bad ? '<em>"' + role + '"</em>' : '"' + role + '"') + ',', '  "iat": ' + JW_PAY.iat + ',', '  "exp": ' + JW_PAY.exp + ' }  <i>iat + ' + JW_TTL / 60 + ' min</i>']);
  };
  var jw = scene('nx-c-jw-', {
    lh: [20, 10, '<b>A · session</b>: the server remembers', { cls: 'label' }],
    rh: [410, 10, '<b>B · JWT</b>: the client carries signed proof', { cls: 'label' }],
    br: [20, 40, 'browser', { w: 120, h: 50, cls: 'nx-box', tone: 'gray' }],
    sv: [230, 40, 'API', { w: 150, h: 50, cls: 'nx-box', tone: 'blue' }],
    st: [230, 120, 'session store<small>e.g. Redis</small>', { w: 150, h: 56, cls: 'nx-box', tone: 'purple' }],
    ck: [20, 120, 'cookie sid=k3Jx…Qw', { w: 190, h: 30, cls: 'nx-row', tone: 'amber' }],
    ckf: [20, 156, 'httpOnly · Secure · SameSite', { w: 190, h: 26, cls: 'nx-row', tone: 'gray' }],
    sr: [230, 190, 'k3Jx… → user 7', { w: 150, h: 30, cls: 'nx-row', tone: 'purple' }],
    t0: [410, 40, jwShort(JW_HDR), { w: 110, h: 32, cls: 'nx-row', tone: 'red' }],
    t1: [526, 40, jwShort(JW_P64), { w: 130, h: 32, cls: 'nx-row', tone: 'purple' }],
    t2: [662, 40, 'Hk2v9…', { w: 118, h: 32, cls: 'nx-row', tone: 'blue' }],
    tl: [410, 78, 'header · payload · signature', { cls: 'label' }],
    dec: [410, 102, jwDec('staff'), { w: 370, h: 114, cls: 'nx-term' }],
    ver: [410, 224, 'verify: signature matches ✓', { w: 370, h: 30, cls: 'nx-row', tone: 'green' }],
    note: note(20, 272, 760),
    moral: moral('Sessions are easy to revoke; JWTs scale without a lookup. Keep either one short-lived')
  }, {}, [
    { l: [0, 10], s: 'After login, the API must recognise the user on every later request. Two common ways: a <b>session</b> or a <b>token</b>.',
      on: 'lh rh br sv note', x: { note: 'HTTP is stateless: each request must prove who sent it. The proof is either a pointer to server data or the data itself, signed.' } },
    { l: [1, 2, 3, 4, 5, 6], s: '<b>Session</b>: on login the API makes a long <b>random id</b>, stores { userId: 7 } under it, and sends the id in a <b>cookie</b>.',
      on: 'lh rh br sv st ck ckf sr note', g: 'ck', p: [['sv', 'br', 'Set-Cookie']], x: { note: '<b>httpOnly</b>: page scripts cannot read it. <b>Secure</b>: HTTPS only. <b>SameSite</b>: not sent on most cross-site requests.' }, t: { note: 'amber' } },
    { l: [4], s: 'On each request the browser sends the cookie by itself. The API looks the id up in the store and finds <b>user 7</b>.',
      on: 'lh rh br sv st ck ckf sr note', g: 'sr', p: [['br', 'sv', 'sid'], ['sv', 'st', 'get']], x: { note: 'The cost: one store lookup per request, and every API instance must reach the same store.' }, t: { note: 'purple' } },
    { l: [8], s: 'Logout, password change or a ban: <b>delete the entry</b>, and the very next request is rejected. Revocation is instant.',
      on: 'lh rh br sv st ck ckf note', g: 'st', t: { ck: 'red', note: 'green' }, x: { ck: 'sid=k3Jx…Qw → 401', note: 'The server stays in control because the real data never left it.' } },
    { l: [11, 12], s: '<b>JWT</b>: the API signs a small JSON payload. The token is <b>header.payload.signature</b>, each part base64url-encoded.',
      on: 'lh rh br sv t0 t1 t2 tl note', g: 't0 t1 t2', x: { note: 'The signature is an HMAC-SHA256 of header and payload with a server secret (HS256), or an RSA/EC signature with a private key.' } },
    { l: [12], s: 'Base64url is <b>encoding, not encryption</b>. Anyone holding the token can read the payload, so it holds ids and roles, never secrets.',
      on: 'lh rh br sv t0 t1 t2 tl dec note', g: 't1', t: { note: 'amber' }, x: { note: '<b>exp</b> is ' + JW_TTL / 60 + ' minutes after <b>iat</b>. Times are seconds since 1970 (Unix time).' } },
    { l: [13, 14, 15], s: '<b>jwt.verify</b> recomputes the signature with the secret and checks <b>exp</b>. No store lookup: any instance can check it.',
      on: 'lh rh br sv t0 t1 t2 tl dec ver note', g: 'ver', t: { note: 'green' }, x: { note: 'This is why JWTs suit many services and mobile clients: whoever holds the key can verify without a shared session store.' } },
    { l: [15, 16], s: 'Someone edits the payload to <b>role: "admin"</b>. The signature no longer matches, so verify throws and the API answers <b>401</b>.',
      on: 'lh rh br sv t0 t1 t2 tl dec ver note', g: 'ver', t: { t1: 'red', ver: 'red', note: 'red' },
      x: { t1: jwShort(JW_BAD), dec: jwDec('admin', true), ver: 'verify: signature mismatch → 401', note: 'Signed means tamper-evident. Also pin the algorithm when verifying, so a token cannot choose a weaker one.' } },
    { l: [11], s: 'The catch: a stolen JWT stays valid until <b>exp</b>. You cannot “delete” it like a session.',
      on: 'lh rh br sv st t0 t1 t2 tl dec ver note', g: 'dec', t: { note: 'amber' }, x: { note: 'So keep access tokens short (here ' + JW_TTL / 60 + ' min), refresh them with a server-side <b>refresh token</b> you can revoke, or keep a deny-list.' } },
    { l: [0, 10], s: 'Browser app on one domain? Sessions are simpler and safer. Many services or non-browser clients? Short-lived JWTs.',
      on: 'lh rh br sv st ck ckf sr t0 t1 t2 tl ver moral', wait: 4200 }
  ]);
  S.push({
    level: 'adv', id: 'jwt-sessions', title: 'Auth: Sessions vs JWT', pillar: 'Security', file: 'auth.js',
    tag: 'A <b>session</b> keeps user data on the server behind a random cookie id. A <b>JWT</b> is signed (not encrypted) data the client carries. Both answer: who sent this request?',
    code: [
      '// A) session: random id in a cookie, data on the server',
      "app.post('/login', async (req, res) => {",
      '  const user = await checkPassword(req.body);',
      "  const sid = crypto.randomBytes(32).toString('base64url');",
      '  await store.set(sid, { userId: user.id }, { ttl: 3600 });',
      "  res.cookie('sid', sid, { httpOnly: true, secure: true, sameSite: 'lax' });",
      '  res.sendStatus(204);',
      '});',
      '// logout or ban: store.del(sid), gone at once',
      '',
      '// B) JWT: signed claims the client carries',
      "const token = jwt.sign({ sub: user.id, role: 'staff' }, SECRET, { expiresIn: '15m' });",
      '// header.payload.signature: base64url, signed, NOT encrypted',
      'function requireAuth(req, res, next) {',
      "  const [, t] = (req.get('authorization') ?? '').split(' ');",
      "  try { req.user = jwt.verify(t, SECRET, { algorithms: ['HS256'] }); next(); }",
      "  catch { res.status(401).json({ error: 'invalid or expired token' }); }",
      '}'
    ].join('\n'),
    html: jw.html,
    steps: jw.steps
  });

  /* ======================= 2. Rate limiting ======================= */
  var RL_CAP = 5, RL_RATE = 1;                                   /* bucket size, tokens per second */
  var RL_T = [0, 0, 0, 0, 0, 0, 0.5, 1, 1.2, 3];                 /* request times in seconds */
  var RL_SIM = (function () {
    var tokens = RL_CAP, last = 0, out = [];
    RL_T.forEach(function (t) {
      tokens = Math.min(RL_CAP, tokens + (t - last) * RL_RATE); last = t;
      var ok = tokens >= 1 - 1e-9;
      if (ok) tokens -= 1;
      out.push([t, ok, Math.round(tokens * 10) / 10]);
    });
    return out;
  })();
  var RL_OK = RL_SIM.filter(function (r) { return r[1]; }).length;
  var RL_INST = 3;
  if (RL_OK !== 7 || RL_SIM.map(function (r) { return r[1] ? 1 : 0; }).join('') !== '1111100101' || RL_SIM[9][2] !== 1 || RL_CAP * RL_INST !== 15) throw new Error('rate-limiting: data');
  var rlLine = function (k) {
    var r = RL_SIM[k];
    return 't=' + r[0].toFixed(1) + 's  GET /search  ' + (r[1] ? '<b>200</b>' : '<em>429</em>') + '  <i>tokens left ' + r[2].toFixed(1) + '</i>';
  };
  var rlLog = function (from, to) { var out = []; for (var k = from; k < to; k++) out.push(rlLine(k)); return term('access log · key = api key ak_77', out); };
  var rlDots = function (n) { var s = ''; for (var k = 0; k < RL_CAP; k++) s += k < n ? '●' : '○'; return '<span style="font-size:22px;letter-spacing:4px">' + s + '</span>'; };
  var rl = scene('nx-c-rl-', {
    ca: [20, 14, 'app · Aiko<small>2 requests / min</small>', { w: 170, h: 56, cls: 'nx-box', tone: 'green' }],
    cb: [20, 84, 'script ak_77<small>50 requests / s</small>', { w: 170, h: 56, cls: 'nx-box', tone: 'red' }],
    lim: [230, 46, 'limiter<small>middleware</small>', { w: 130, h: 60, cls: 'nx-box', tone: 'purple' }],
    api: [400, 46, 'API', { w: 110, h: 60, cls: 'nx-box', tone: 'blue' }],
    bk: [550, 14, '<div class="hd">token bucket</div><small>' + RL_CAP + ' max · +' + RL_RATE + ' per second</small>', { w: 230, h: 126, cls: 'nx-box', tone: 'amber' }],
    tk: [566, 86, rlDots(RL_CAP), { w: 198, h: 40, cls: 'nx-row', tone: 'amber' }],
    w0: [20, 160, 'window 10:00–10:01 · 5 at 10:00:59', { w: 370, h: 32, cls: 'nx-row', tone: 'amber' }],
    w1: [20, 198, 'window 10:01–10:02 · 5 at 10:01:00', { w: 370, h: 32, cls: 'nx-row', tone: 'amber' }],
    w2: [20, 236, '10 requests in 2 seconds, all allowed', { w: 370, h: 32, cls: 'nx-row', tone: 'red' }],
    log: [20, 160, rlLog(0, 0), { w: 470, h: 222, cls: 'nx-term' }],
    i0: [230, 150, 'instance 1 · count 5', { w: 260, h: 30, cls: 'nx-row', tone: 'blue' }],
    i1: [230, 186, 'instance 2 · count 5', { w: 260, h: 30, cls: 'nx-row', tone: 'blue' }],
    i2: [230, 222, 'instance 3 · count 5', { w: 260, h: 30, cls: 'nx-row', tone: 'blue' }],
    rd: [20, 186, 'Redis · one shared counter', { w: 190, h: 30, cls: 'nx-row', tone: 'green' }],
    note: note(510, 160, 270),
    moral: moral('Limit per key with a shared store, answer 429 with Retry-After, and be strict on login')
  }, {}, [
    { l: [0, 1, 2, 3, 4, 5, 6, 7], s: 'One script sends <b>50 requests a second</b> with a single API key. Without a limit, every other user’s requests slow down too.',
      on: 'ca cb lim api note', g: 'cb', t: { note: 'red' }, x: { note: 'A rate limiter is middleware in front of the routes. It counts requests per <b>key</b> (API key, user id or IP).' } },
    { l: [1, 2], s: 'The simplest limiter is a <b>fixed window</b>: count requests per key per minute, refuse after ' + RL_CAP + ', reset when the minute ends.',
      on: 'ca cb lim api w0 w1 note', g: 'w0', x: { note: 'Cheap and easy: one counter per key per window.' } },
    { l: [1, 2], s: 'But a client can send ' + RL_CAP + ' at the end of one window and ' + RL_CAP + ' at the start of the next: <b>' + 2 * RL_CAP + ' requests in 2 seconds</b>.',
      on: 'ca cb lim api w0 w1 w2 note', g: 'w2', t: { note: 'amber' }, x: { note: 'Sliding windows and token buckets smooth this edge out.' } },
    { l: [1, 2], s: 'A <b>token bucket</b> holds up to ' + RL_CAP + ' tokens and adds ' + RL_RATE + ' per second. Each request spends one; no token, no service.',
      on: 'ca cb lim api bk tk log note', g: 'bk', x: { tk: rlDots(RL_CAP), note: 'The size allows short bursts; the refill rate sets the long-run average.' } },
    { l: [5, 6], s: 'At t = 0 the script fires 6 requests. Five spend the five tokens; the sixth gets <b>429 Too Many Requests</b> with <b>Retry-After: 1</b>.',
      on: 'ca cb lim api bk tk log note', g: 'log', t: { tk: 'red', note: 'red' }, p: [['cb', 'lim', '×6']], x: { tk: rlDots(0), log: rlLog(0, 6), note: 'Retry-After tells polite clients how many seconds to wait instead of hammering.' } },
    { l: [1, 2], s: 'Tokens drip back at ' + RL_RATE + ' per second. At 0.5 s there is only half a token (429); at 1.0 s there is one (200); at 1.2 s, none again.',
      on: 'ca cb lim api bk tk log note', g: 'tk', t: { note: 'amber' }, x: { tk: rlDots(0), log: rlLog(0, 9), note: 'The client is held to about one request per second, the bucket’s rate.' } },
    { l: [1, 2], s: 'After a pause, at t = 3 s, two tokens have built up. Result: <b>' + RL_OK + ' allowed, ' + (RL_T.length - RL_OK) + ' limited</b>, and Aiko’s app never noticed.',
      on: 'ca cb lim api bk tk log note', g: 'ca', t: { note: 'green' }, x: { tk: rlDots(1), log: rlLog(0, 10), note: 'Quiet clients always have a full bucket. Only the flood is slowed.' } },
    { l: [3, 4], s: 'With <b>' + RL_INST + ' instances</b> each keeping its own count in memory, the script gets ' + RL_INST + ' × ' + RL_CAP + ' = <b>' + RL_CAP * RL_INST + '</b> requests through. Use a <b>shared store</b>.',
      on: 'ca cb lim api i0 i1 i2 rd note', g: 'rd', t: { note: 'purple' }, x: { note: 'Redis with an atomic increment and expiry is the usual choice. The limit is then the same, whichever instance answers.' } },
    { l: [9, 10, 11, 12, 13], s: 'Choose the <b>key</b> with care and be <b>strict on login</b>: a few tries per 15 minutes per account and per IP slows password guessing.',
      on: 'ca cb lim api note', g: 'lim', t: { note: 'amber' }, x: { note: 'Behind a load balancer, set <code>trust proxy</code> to get the real client IP. One office or mobile network can share an IP, so prefer user or API keys when you have them.' } },
    { l: [0, 9], s: 'A limiter protects everyone else from one noisy client.',
      on: 'ca cb lim api bk tk moral', x: { tk: rlDots(1) }, wait: 4000 }
  ]);
  S.push({
    level: 'adv', id: 'rate-limiting', title: 'Rate Limiting', pillar: 'Protection', file: 'limits.js',
    tag: 'Count requests <b>per key</b> and refuse the excess with <b>429</b>. A <b>token bucket</b> allows short bursts but holds a steady rate, and a <b>shared store</b> keeps the count right across instances.',
    code: [
      "const { rateLimit } = require('express-rate-limit');",
      'const api = rateLimit({',
      '  windowMs: 60_000, limit: 300,          // per key per minute',
      "  keyGenerator: (req) => req.get('x-api-key') ?? req.ip,",
      '  store: new RedisStore({ /* shared by every instance */ }),',
      "  standardHeaders: 'draft-8',            // RateLimit headers",
      '});',
      "app.use('/api', api);                    // 429 + Retry-After when over",
      '',
      'const login = rateLimit({',
      '  windowMs: 15 * 60_000, limit: 5,       // 5 tries per 15 min',
      '  skipSuccessfulRequests: true,',
      '});',
      "app.post('/login', login, loginHandler);"
    ].join('\n'),
    html: rl.html,
    steps: rl.steps
  });

  /* ======================= 3. Logs & request ids ======================= */
  /* request id, level, message — the order lines reach the log while three requests run at once */
  var LG_IDS = ['a1f3', 'b7c0', 'c9e2'];
  var LG = [
    [0, 'info', 'POST /orders received'], [1, 'info', 'POST /orders received'], [0, 'info', 'charging card'],
    [2, 'info', 'GET /menu received'], [1, 'info', 'charging card'], [2, 'info', 'done 200 3ms'],
    [0, 'info', 'done 201 120ms'], [1, 'error', 'payment failed: card declined'], [1, 'warn', 'done 402 840ms']
  ];
  var LG_TONE = ['blue', 'amber', 'green'];
  var LG_B = LG.filter(function (l) { return l[0] === 1; });
  if (LG.length !== 9 || LG_B.length !== 4 || LG.filter(function (l) { return l[1] === 'error'; }).length !== 1 || LG_B[3][2].indexOf('402') < 0) throw new Error('request-logging: data');
  var lgCol = function (k) { return '<span style="color:var(--' + LG_TONE[k] + ')">' + LG_IDS[k] + '…</span>'; };
  var lgLvl = function (v) { return v === 'error' ? '<em>error</em>' : v === 'warn' ? '<u>warn </u>' : '<i>info </i>'; };
  var lgPlain = term('console.log', LG.map(function (l) { return l[2]; }));
  var lgJson = function (withId, only) {
    return term(only === undefined ? 'json lines' : 'filter reqId = ' + LG_IDS[only] + '…', LG.filter(function (l) { return only === undefined || l[0] === only; }).map(function (l) {
      return '{' + lgLvl(l[1]) + (withId ? ' ' + lgCol(l[0]) : '') + ' "' + l[2] + '" }';
    }));
  };
  var lg = scene('nx-c-lg-', {
    log: [20, 14, lgPlain, { w: 500, h: 236, cls: 'nx-term' }],
    hdr: [540, 14, '<div class="hd">response header</div>x-request-id: ' + LG_IDS[1] + '…', { w: 240, h: 62, cls: 'nx-term' }],
    svc: [540, 90, 'orders → payments<small>forwards x-request-id</small>', { w: 240, h: 56, cls: 'nx-box', tone: 'purple' }],
    red: [20, 14, term('redacted', ['{ "req": { "headers": {', '    "authorization": <u>"[Redacted]"</u> } },', '  "body": { "password": <u>"[Redacted]"</u> } }']), { w: 500, h: 110, cls: 'nx-term' }],
    lv: [20, 136, term('levels in production', ['<i>debug</i>  off: too noisy, may hold data', '<i>info </i>  one line per request: status + ms', '<u>warn </u>  odd but handled (4xx spikes, retries)', '<em>error</em>  needs a human: 5xx, failed payments']), { w: 500, h: 114, cls: 'nx-term' }],
    note: note(20, 266, 760),
    moral: moral('One JSON line per event, one request id per request, no secrets in the logs')
  }, {}, [
    { l: [17], s: 'Three requests run at once, and their <b>console.log</b> lines interleave. A payment failed, but <b>for whom?</b>',
      on: 'log note', t: { note: 'red' }, x: { note: 'On a busy server hundreds of requests overlap. Plain text lines cannot be pulled apart.' } },
    { l: [0, 2], s: 'Log <b>JSON lines</b> instead: every line is an object with a level, a time and fields. Machines can search and count them.',
      on: 'log note', x: { log: lgJson(false), note: 'Libraries like pino write one JSON object per line, fast. A log platform indexes the fields.' } },
    { l: [5, 6, 7], s: 'A first middleware gives each request an <b>id</b>: reuse the caller’s <b>X-Request-Id</b> or make one with <b>crypto.randomUUID()</b>, and send it back.',
      on: 'log hdr note', g: 'hdr', x: { log: lgJson(false), note: 'Returning the id lets a user or support person quote it: “my order failed, id b7c0…”.' }, t: { note: 'purple' } },
    { l: [8], s: 'A <b>child logger</b> stamps that id on every line. Now each line says which request it belongs to.',
      on: 'log hdr note', g: 'log', x: { log: lgJson(true), note: 'Same lines as before, now with a reqId field (shown in colour).' }, t: { note: 'green' } },
    { l: [11, 14, 15, 16, 17], s: '<b>chargeCard</b> runs deep in the code with no req object. <b>AsyncLocalStorage</b> carries the logger through every await of that request.',
      on: 'log hdr note', x: { log: lgJson(true), note: '<code>als.run(store, next)</code> starts a context; <code>als.getStore()</code> returns it anywhere later in the same request’s async chain.' }, t: { note: 'purple' } },
    { l: [10], s: 'Filter by <b>reqId = b7c0…</b> and the story of one request appears: received, charging, <b>declined</b>, done 402 after 840 ms.',
      on: 'log hdr note', g: 'log', t: { note: 'green' }, x: { log: lgJson(true, 1), note: 'The finish line carries status and duration, so the same logs also answer “what is slow?”.' } },
    { l: [6, 7], s: 'Pass the id on to every downstream call. Payments logs the same id, so one search follows the request <b>across services</b>.',
      on: 'log hdr svc note', g: 'svc', x: { log: lgJson(true, 1), note: 'This is the idea behind distributed tracing; OpenTelemetry standardises it with trace ids.' }, t: { note: 'purple' } },
    { l: [2], s: 'Logs get copied and kept for months. <b>Redact</b> tokens, passwords and personal data before they are written.',
      on: 'red lv note', g: 'red', t: { note: 'amber' }, x: { note: 'Card numbers, tokens and passwords never belong in logs. Personal data only as much as the purpose needs, under your privacy rules.' } },
    { l: [10], s: 'Use <b>levels</b> on purpose: error means someone should look, warn means watch the trend, info is one line per request.',
      on: 'red lv note', g: 'lv', x: { note: 'Alerts fire on error rates and latency, not on single lines.' } },
    { l: [5, 8, 11], s: 'Structured, tagged, safe logs turn “something failed” into “this request failed here, for this reason”.',
      on: 'log hdr svc moral', x: { log: lgJson(true, 1) }, wait: 4000 }
  ]);
  S.push({
    level: 'adv', id: 'request-logging', title: 'Logs & Request Ids', pillar: 'Observability', file: 'logging.js',
    tag: 'Write <b>structured JSON logs</b>, give every request an <b>id</b>, and carry it through async code with <b>AsyncLocalStorage</b>. Then one search tells one request’s whole story.',
    code: [
      "const pino = require('pino');",
      "const { AsyncLocalStorage } = require('node:async_hooks');",
      "const logger = pino({ redact: ['req.headers.authorization', '*.password'] });",
      'const als = new AsyncLocalStorage();',
      '',
      'app.use((req, res, next) => {',
      "  const id = req.get('x-request-id') ?? crypto.randomUUID();",
      "  res.set('x-request-id', id);",
      '  const log = logger.child({ reqId: id });',
      '  const t0 = performance.now();',
      "  res.on('finish', () => log.info({ status: res.statusCode, ms: Math.round(performance.now() - t0) }, 'done'));",
      '  als.run({ log }, next);',
      '});',
      '',
      '// deep inside any service, no req needed:',
      'const log = () => als.getStore()?.log ?? logger;',
      'async function chargeCard(order) {',
      "  log().info({ orderId: order.id }, 'charging card');",
      '}'
    ].join('\n'),
    html: lg.html,
    steps: lg.steps
  });

  /* ======================= 4. Streams & worker threads ======================= */
  var SW_FILE = 800, SW_LIMIT = 1024, SW_USERS = 3, SW_CHUNK = 64;   /* MB, MB, people, KiB */
  var SW_CPU = 300, SW_LIGHT = 2, SW_ARR = [50, 100, 150];           /* ms */
  var SW_DONE = SW_ARR.map(function (t, k) { return SW_CPU + SW_LIGHT * (k + 1); });
  var SW_LAT = SW_ARR.map(function (t, k) { return SW_DONE[k] - t; });
  if (SW_FILE * SW_USERS !== 2400 || SW_FILE * SW_USERS <= SW_LIMIT || SW_LAT.join() !== '252,204,156' || SW_CHUNK * 1024 !== 65536) throw new Error('streams-workers: data');
  var SW_PX = 1.6;                                                    /* px per ms on the timeline */
  var swSeg = function (from, ms, tone, label) {
    return '<span class="nx-a-seg ' + tone + '" style="left:' + Math.round(from * SW_PX) + 'px;width:' + Math.max(6, Math.round(ms * SW_PX)) + 'px">' + (label || '') + '</span>';
  };
  var swLane = function (segs) { return '<div class="nx-a-tl" style="width:' + Math.round(400 * SW_PX) + 'px">' + segs + '</div>'; };
  var SW_MAIN = swLane(swSeg(0, SW_CPU, 'red', 'resize image · ' + SW_CPU + ' ms') + SW_DONE.map(function (d) { return swSeg(d - SW_LIGHT, SW_LIGHT, 'green'); }).join(''));
  var SW_MAIN_OK = swLane(SW_ARR.map(function (t) { return swSeg(t, SW_LIGHT, 'green'); }).join(''));
  var SW_WORK = swLane(swSeg(0, SW_CPU, 'purple', 'worker: resize · ' + SW_CPU + ' ms'));
  var swMem = function (mb) { return Math.min(100, Math.round(100 * mb / SW_LIMIT)) + '%'; };
  var sw = scene('nx-c-sw-', {
    ml: [20, 14, 'container memory · limit ' + SW_LIMIT + ' MB', { cls: 'label' }],
    mem: [20, 38, '<span class="nx-bar" style="height:18px"><i id="nx-c-sw-mb"></i></span>', { w: 500, tone: 'red' }],
    mv: [540, 32, '', { w: 240, h: 30, cls: 'nx-row', tone: 'gray' }],
    fl: [20, 80, 'orders.csv<small>' + SW_FILE + ' MB</small>', { w: 140, h: 56, cls: 'nx-box', tone: 'gray' }],
    buf: [200, 80, 'whole file in memory', { w: 170, h: 56, cls: 'nx-box', tone: 'red' }],
    ch: [200, 80, SW_CHUNK + ' KiB chunks', { w: 170, h: 56, cls: 'nx-box', tone: 'green' }],
    cl: [410, 80, 'client download', { w: 140, h: 56, cls: 'nx-box', tone: 'gray' }],
    bp: [200, 146, 'paused: client is slow', { w: 350, h: 28, cls: 'nx-row', tone: 'amber' }],
    l0: [20, 190, 'main thread', { cls: 'label' }],
    t0: [120, 184, SW_MAIN, { w: 640 }],
    l1: [20, 232, 'worker thread', { cls: 'label' }],
    t1: [120, 226, SW_WORK, { w: 640 }],
    ar: [120, 266, SW_ARR.map(function (t, k) { return '<span class="nx-tag amber" style="position:absolute;left:' + Math.round(t * SW_PX - 14) + 'px">GET ' + (k + 1) + '</span>'; }).join(''), { w: 640, h: 26 }],
    lat: [540, 80, '', { w: 240, h: 56, cls: 'nx-box', tone: 'gray' }],
    note: note(20, 306, 760),
    moral: moral('Stream big data and move heavy CPU work off the main thread: the loop must stay free')
  }, {}, [
    { l: [4, 5, 6], s: 'An export reads the whole <b>' + SW_FILE + ' MB</b> CSV with readFile, then sends it. Memory jumps by the file size for <b>each</b> request.',
      on: 'ml mem mv fl buf cl note', g: 'buf', w: { mb: swMem(SW_FILE) }, t: { mv: 'amber', note: 'amber' }, x: { mv: '1 export · ' + SW_FILE + ' MB', note: 'readFile builds one giant Buffer before the first byte goes out.' } },
    { l: [6], s: '<b>' + SW_USERS + '</b> people export at once: ' + SW_USERS + ' × ' + SW_FILE + ' = <b>' + SW_FILE * SW_USERS + ' MB</b>, over the ' + SW_LIMIT + ' MB limit. The container is <b>killed</b> (out of memory).',
      on: 'ml mem mv fl buf cl note', g: 'mem', w: { mb: swMem(SW_FILE * SW_USERS) }, t: { mv: 'red', note: 'red' }, x: { mv: SW_USERS + ' exports · ' + SW_FILE * SW_USERS + ' MB', note: 'Every user on that instance loses their request, not just the three exporters.' } },
    { l: [8, 9, 10, 11], s: 'Stream it instead: <b>pipeline</b> moves the file in <b>' + SW_CHUNK + ' KiB</b> chunks from disk to the socket. Memory stays flat, however big the file.',
      on: 'ml mem mv fl ch cl note', g: 'ch', w: { mb: '2%' }, t: { mv: 'green', mem: 'green', note: 'green' }, p: [['fl', 'ch', SW_CHUNK + ' KiB'], ['ch', 'cl', SW_CHUNK + ' KiB']], x: { mv: SW_USERS + ' exports · a few MB', note: 'The first bytes also reach the user sooner: no waiting for the whole file to load.' } },
    { l: [11], s: 'A slow client cannot take data as fast as the disk reads it. <b>Backpressure</b>: the socket says “full”, and pipeline <b>pauses</b> the reader.',
      on: 'ml mem mv fl ch cl bp note', g: 'bp', w: { mb: '2%' }, t: { mv: 'green', mem: 'green', note: 'amber' }, x: { mv: SW_USERS + ' exports · a few MB', note: 'pipeline also destroys every stream if one fails or the client disconnects, so nothing leaks.' } },
    { l: [14, 15], s: 'Different problem: resizing an image takes <b>' + SW_CPU + ' ms of CPU</b>. On the main thread nothing else runs meanwhile.',
      on: 'l0 t0 ar lat note', g: 't0', t: { lat: 'red', note: 'red' }, x: { lat: 'GET latency<small>' + SW_LAT.join(' · ') + ' ms</small>', note: 'Three quick GETs (normally ' + SW_LIGHT + ' ms) arrive at ' + SW_ARR.join(', ') + ' ms and wait for the resize to end.' } },
    { l: [14, 15], s: 'Latency of a ' + SW_LIGHT + ' ms request becomes <b>' + SW_LAT[0] + ' ms</b>. Under load these waits stack up, and health checks start to time out.',
      on: 'l0 t0 ar lat note', g: 'lat', t: { lat: 'red', note: 'amber' }, x: { lat: 'GET latency<small>' + SW_LAT.join(' · ') + ' ms</small>', note: 'Watch event-loop delay (<code>perf_hooks.monitorEventLoopDelay</code>): it shows exactly this kind of blocking.' } },
    { l: [15, 16, 17, 18], s: 'Run the resize in a <b>worker thread</b>. It has its own event loop, so the main thread keeps answering in ' + SW_LIGHT + ' ms.',
      on: 'l0 t0 l1 t1 ar lat note', g: 't1', t: { lat: 'green', note: 'green' }, x: { t0: SW_MAIN_OK, lat: 'GET latency<small>' + SW_LIGHT + ' · ' + SW_LIGHT + ' · ' + SW_LIGHT + ' ms</small>', note: 'Workers exchange messages with the main thread. They suit CPU work, not I/O, which is already non-blocking.' } },
    { l: [16], s: 'Starting a worker costs time and memory, so reuse a <b>pool</b> sized to the CPU cores. Jobs of many seconds go to a <b>queue</b> and a separate worker service.',
      on: 'l0 t0 l1 t1 ar lat note', t: { lat: 'green', note: 'purple' }, x: { t0: SW_MAIN_OK, lat: 'GET latency<small>' + SW_LIGHT + ' · ' + SW_LIGHT + ' · ' + SW_LIGHT + ' ms</small>', note: '<code>os.availableParallelism()</code> gives a sensible pool size. Pool libraries such as piscina handle the queueing.' } },
    { l: [9, 11, 16], s: 'Big data: stream it. Heavy CPU: hand it off. Either way, keep the event loop free.',
      on: 'ml mem mv fl ch cl l0 t0 l1 t1 moral', w: { mb: '2%' }, t: { mv: 'green', mem: 'green' }, x: { mv: SW_USERS + ' exports · a few MB', t0: SW_MAIN_OK }, wait: 4000 }
  ]);
  S.push({
    level: 'adv', id: 'streams-workers', title: 'Streams & Worker Threads', pillar: 'Performance', file: 'heavy.js',
    tag: '<b>Stream</b> large data in small chunks so memory stays flat, and move <b>CPU-heavy</b> work to <b>worker threads</b> so the event loop keeps serving everyone else.',
    code: [
      "const { pipeline } = require('node:stream/promises');",
      "const fs = require('node:fs');",
      "const { Worker } = require('node:worker_threads');",
      '',
      '// ✗ loads the whole 800 MB file into memory',
      "app.get('/export-bad', async (req, res) => {",
      "  res.send(await fs.promises.readFile('orders.csv'));",
      '});',
      '// ✓ 64 KiB at a time, pauses when the client is slow',
      "app.get('/export', async (req, res) => {",
      "  res.type('text/csv');",
      "  await pipeline(fs.createReadStream('orders.csv'), res);",
      '});',
      '',
      '// ✗ 300 ms of CPU on the main thread blocks everyone',
      "app.post('/thumbnail', (req, res, next) => {",
      "  const w = new Worker('./resize.js', { workerData: req.body.imageId });",
      "  w.once('message', (out) => res.json(out));   // ✓ done off-thread",
      "  w.once('error', next);",
      '});'
    ].join('\n'),
    html: sw.html,
    steps: sw.steps
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jwt-sessions': {
      facts: [
        ['Session', 'A random, unguessable id in a cookie; the user data stays in a server-side store'],
        ['JWT', 'JSON Web Token (RFC 7519): base64url header.payload.signature; signed, not encrypted'],
        ['HS256 vs RS256', 'HS256 signs with one shared secret; RS256/ES256 sign with a private key and verify with a public key'],
        ['Claims', '<code>sub</code> (who), <code>exp</code> (expiry), <code>iat</code> (issued at), <code>aud</code> / <code>iss</code> (for whom, by whom)'],
        ['Cookie flags', '<b>httpOnly</b> (no JS access), <b>Secure</b> (HTTPS only), <b>SameSite</b> (limits cross-site sending)']
      ],
      pitfalls: [
        'Putting personal data or secrets in a JWT payload: anyone can decode it.',
        'Long-lived access tokens with no way to revoke them.',
        'Not pinning the algorithm in verify, or accepting unsigned tokens.',
        'Storing tokens in localStorage, where any injected script can read them.'
      ],
      uses: [
        'Server-rendered and single-domain web apps: cookie sessions in Redis.',
        'Mobile apps and service-to-service calls: short-lived JWT access tokens plus refresh tokens.',
        'Single sign-on with OpenID Connect, where the identity provider issues signed ID tokens.'
      ],
      interview: [
        { q: 'Sessions or JWTs: how do you choose?', a: 'Sessions are simple and instantly revocable, but need a shared store. JWTs are verified without a lookup, so they suit many services and non-browser clients, but need short expiry and refresh tokens because they cannot be revoked easily.' },
        { q: 'Is a JWT encrypted?', a: 'Usually not. A signed JWT (JWS) is only base64url-encoded, so anyone can read the payload; the signature only proves it was not changed. Encrypted JWTs (JWE) exist but are less common.' },
        { q: 'How do you log a user out when using JWTs?', a: 'Delete the client’s tokens, revoke the refresh token on the server, and rely on the short access-token lifetime. For instant logout, keep a deny-list of token ids until they expire.' }
      ]
    },
    'rate-limiting': {
      facts: [
        ['429 Too Many Requests', 'The status for a client over its limit; add <code>Retry-After</code> (seconds)'],
        ['Fixed window', 'Count per key per time window; simple, but allows bursts at window edges'],
        ['Sliding window', 'Weights the previous window or keeps timestamps, so the edge burst disappears'],
        ['Token bucket', 'Capacity = allowed burst, refill rate = long-run average'],
        ['RateLimit headers', 'An IETF draft standardises <code>RateLimit</code> / <code>RateLimit-Policy</code> headers so clients can see their budget']
      ],
      pitfalls: [
        'In-memory counters with several instances: the real limit becomes N times larger.',
        'Limiting by IP behind a proxy without <code>trust proxy</code>: every client looks like the load balancer.',
        'One limit for everything, so login gets the same budget as reading the menu.',
        'Returning 500 or dropping connections instead of a clear 429.'
      ],
      uses: [
        'Per-API-key quotas for paying plans (e.g. 300 requests per minute).',
        'Slowing password guessing on login and password-reset routes.',
        'Protecting expensive endpoints (search, exports, AI calls) more tightly than cheap ones.'
      ],
      interview: [
        { q: 'How would you rate limit an API that runs on several instances?', a: 'Keep counters in a shared store such as Redis, with an atomic increment and an expiry per window or a token-bucket script, keyed by API key or user id, so every instance sees the same count.' },
        { q: 'Token bucket or fixed window?', a: 'Fixed window is simplest but lets a client double up at window edges. A token bucket allows a defined burst and then a steady rate, which is smoother for both clients and servers.' },
        { q: 'What should a client do when it gets 429?', a: 'Wait for the Retry-After time, then retry with exponential backoff and jitter, and reduce its request rate.' }
      ]
    },
    'request-logging': {
      facts: [
        ['Structured log', 'One JSON object per line with fields (level, time, msg, reqId…), easy to search and count'],
        ['Request id', 'A unique id per request (<code>crypto.randomUUID()</code>), returned to the client and forwarded downstream'],
        ['AsyncLocalStorage', 'From <code>node:async_hooks</code>; keeps per-request context across awaits and callbacks'],
        ['Child logger', '<code>logger.child({ reqId })</code> adds fields to every line it writes'],
        ['Redaction', 'Replacing sensitive fields (tokens, passwords) before the line is written']
      ],
      pitfalls: [
        'Logging whole request bodies or headers, with tokens and personal data inside.',
        'Plain text logs that cannot be filtered by request or user.',
        'Logging at debug level in production and paying for terabytes of noise.',
        'Creating a new request id in every service instead of passing the caller’s id on.'
      ],
      uses: [
        'Support tickets that quote the x-request-id shown on an error page.',
        'Dashboards of status codes and latency built from the per-request finish line.',
        'Distributed tracing with OpenTelemetry, which carries trace ids across services.'
      ],
      interview: [
        { q: 'Why use structured logs?', a: 'Because tools can filter and aggregate fields: all errors for one request id, the p95 latency per route, the count of 5xx per minute. Free text needs fragile regex searches.' },
        { q: 'How do you get the request id into logs written deep in the code?', a: 'Store a child logger or the id in AsyncLocalStorage in the first middleware. Any code in that request’s async chain can read it without passing req around.' },
        { q: 'What must never be logged?', a: 'Passwords, tokens, API keys, full card numbers and unnecessary personal data. Use redaction in the logger, and review what each log line contains.' }
      ]
    },
    'streams-workers': {
      facts: [
        ['Stream', 'Data processed piece by piece; readable, writable, duplex and transform streams'],
        ['pipeline()', 'From <code>node:stream/promises</code>; connects streams, handles backpressure, and destroys all of them on error'],
        ['Backpressure', 'When the writer is full, <code>write()</code> returns false and the reader pauses until “drain”'],
        ['highWaterMark', 'Buffer size of a stream; 64 KiB by default for file read streams'],
        ['worker_threads', 'Real threads with their own event loop and V8 instance; talk to the main thread by messages']
      ],
      pitfalls: [
        'readFile or res.send of huge files and query results.',
        'Using <code>.pipe()</code> without handling errors, leaving file handles open when clients disconnect.',
        'Starting a new Worker per request instead of a pool.',
        'Using workers for I/O work, which is already non-blocking and only gets slower.'
      ],
      uses: [
        'CSV exports and file downloads streamed straight from storage.',
        'Image resizing, PDF generation and heavy JSON parsing in a worker pool.',
        'Moving multi-second jobs to a queue (e.g. BullMQ with Redis) handled by separate workers.'
      ],
      interview: [
        { q: 'Why stream a large response instead of reading it into memory?', a: 'Memory stays constant per request, the first bytes go out sooner, and backpressure adapts to slow clients. Buffering the whole thing multiplies memory by concurrent requests and can crash the process.' },
        { q: 'When do worker threads help?', a: 'For CPU-bound work such as image processing, compression or crypto, which would otherwise block the event loop. They do not help with I/O-bound work.' },
        { q: 'How do you detect a blocked event loop?', a: 'Measure event-loop delay (perf_hooks.monitorEventLoopDelay or APM tools), watch for latency rising on cheap endpoints, and profile with --cpu-prof or the inspector to find the hot function.' }
      ]
    }
  });
})();
