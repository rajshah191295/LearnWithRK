/* Python & FastAPI track — Advanced (level 'adv'): async vs sync endpoints, background tasks,
 * OAuth2 password flow with JWT, testing with TestClient and pytest.
 * Reuses the helpers from core.js (window.TFASTAPI) and the shared CSS in core.css.
 * Every step paints its full end state; timings come from the fixed data below and a check throws if they drift.
 * Secrets are placeholders read from the environment; no real keys. Every class and id starts with tfastapi-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TFASTAPI;
  var S = [];
  var cell = function (w, t, c, id) {
    return '<span class="tfastapi-c' + (c ? ' ' + c : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + t + '</span>';
  };

  /* ======================= 1. Async vs sync endpoints ======================= */
  var AS_CPU = 10, AS_IO = 300, AS_N = 3, AS_X0 = 130, AS_PX = 0.6;
  /* per scenario, per request: [cpu start, cpu end, wait end] in ms */
  var AS_SETS = {
    a: [0, 1, 2].map(function (k) { var s = k * AS_CPU; return [s, s + AS_CPU, s + AS_CPU + AS_IO]; }),
    t: [0, 1, 2].map(function () { return [0, AS_CPU, AS_CPU + AS_IO]; }),
    x: [0, 1, 2].map(function (k) { var s = k * (AS_CPU + AS_IO); return [s, s + AS_CPU, s + AS_CPU + AS_IO]; })
  };
  if (AS_SETS.a[2][2] !== 330 || AS_SETS.t[2][2] !== 310 || AS_SETS.x[2][2] !== 930 || AS_X0 + 930 * AS_PX > 700) throw new Error('async-sync: data');
  var asCode = [
    'import httpx, requests',
    'from fastapi import FastAPI',
    '',
    'app = FastAPI()',
    'client = httpx.AsyncClient(timeout=5)   # one shared client',
    'URL = "https://supplier.example/price/"',
    '',
    '@app.get("/price/{isbn}")          # A: async def + await',
    'async def price_async(isbn: str):',
    '    r = await client.get(URL + isbn)   # loop is free while waiting',
    '    return r.json()',
    '',
    '@app.get("/price-sync/{isbn}")     # B: plain def',
    'def price_sync(isbn: str):',
    '    r = requests.get(URL + isbn, timeout=5)  # runs in a thread',
    '    return r.json()',
    '',
    '@app.get("/price-bad/{isbn}")      # C: blocking call in async def',
    'async def price_bad(isbn: str):',
    '    r = requests.get(URL + isbn, timeout=5)  # freezes the loop!',
    '    return r.json()',
    '',
    '# plain def endpoints run in a threadpool (AnyIO: 40 threads by default)'
  ].join('\n');
  var asX = function (ms) { return Math.round(AS_X0 + ms * AS_PX); };
  var asItems = [
    ['loop', 20, 14, 300, 62, 'tfastapi-srv blue', '<span id="tfastapi-as-loopt">event loop · 1 thread</span><small id="tfastapi-as-loops">switches tasks only at await</small>'],
    ['scen', 340, 14, 440, 62, 'tfastapi-box gray', '<span id="tfastapi-as-scent">–</span>']
  ];
  ['A', 'B', 'C'].forEach(function (n, k) {
    asItems.push(['l' + k, 20, 90 + k * 44, 100, 30, 'tfastapi-box gray tfastapi-center tfastapi-lbl', 'request ' + n]);
  });
  [0, 300, 600, 900].forEach(function (ms, k) {
    asItems.push(['ax' + k, asX(ms) - 20, 222, 60, 18, 'tfastapi-as-tick', ms + ' ms']);
  });
  Object.keys(AS_SETS).forEach(function (key) {
    AS_SETS[key].forEach(function (r, k) {
      var y = 90 + k * 44, bad = key === 'x';
      asItems.push([key + 'c' + k, asX(r[0]), y, Math.max(6, asX(r[1]) - asX(r[0])), 30, 'tfastapi-bar ' + (bad ? 'red' : 'blue'), '']);
      asItems.push([key + 'w' + k, asX(r[1]), y, asX(r[2]) - asX(r[1]), 30, 'tfastapi-bar ' + (bad ? 'red' : 'wait gray'), bad ? 'blocked 300 ms' : 'waiting for I/O']);
      asItems.push([key + 'd' + k, asX(r[2]) + 6, y + 6, 70, 18, 'tfastapi-as-done', r[2] + ' ms']);
    });
  });
  asItems.push(
    ['note', 20, 252, 760, 128, 'tfastapi-note amber', '<span id="tfastapi-as-nt">–</span>'],
    K.moral('moral', 'async def only with awaitable libraries; blocking libraries belong in plain def')
  );
  var asSet = function (key, rows) {
    var out = [];
    for (var k = 0; k < (rows || AS_N); k++) out.push(key + 'c' + k, key + 'w' + k, key + 'd' + k);
    return out.join(' ');
  };
  var asBase = 'loop scen l0 l1 l2 ax0 ax1 ax2 ax3 ';
  var asLoop = function (a, $, t, s, tn) { a.text('tfastapi-as-loopt', t); a.text('tfastapi-as-loops', s); K.tone(a, $('loop'), tn); };
  var as = K.build('tfastapi-as-', asItems, [], [
    { line: K.lns(asCode, 'from fastapi import FastAPI', 'app = FastAPI()'), show: asBase,
      say: 'Uvicorn runs your app on an <b>event loop</b>: one thread that juggles many requests. It can only switch to another request when the current one reaches an <code>await</code>.',
      fx: function (a, $) { asLoop(a, $, 'event loop · 1 thread', 'switches tasks only at await', 'blue'); a.text('tfastapi-as-scent', 'Three requests arrive at the same moment. Each needs ' + AS_CPU + ' ms of Python work and a ' + AS_IO + ' ms call to a supplier API.'); } },
    { line: K.lns(asCode, 'async def price_async', 'r = await client.get'), show: asBase + asSet('a', 1),
      say: 'Request A runs ' + AS_CPU + ' ms of code, then <code>await</code>s the HTTP call. While it waits ' + AS_IO + ' ms, the loop is <b>free</b> to do other work.',
      fx: function (a, $) { asLoop(a, $, 'event loop · free while A waits', 'A is parked at await', 'green'); a.text('tfastapi-as-scent', '<b>A: async def + await</b> (httpx.AsyncClient)'); } },
    { line: K.lns(asCode, 'r = await client.get', 'client = httpx.AsyncClient'), show: asBase + asSet('a'),
      say: 'So B and C start during A’s wait. All three waits <b>overlap</b>, and the last answer is ready at <b>' + AS_SETS.a[2][2] + ' ms</b>, not 930 ms.',
      fx: function (a, $) { asLoop(a, $, 'event loop · 3 waits overlap', 'one thread, three requests', 'green'); a.text('tfastapi-as-scent', '<b>A: async def + await</b> → all done by ' + AS_SETS.a[2][2] + ' ms'); } },
    { line: K.lns(asCode, 'def price_sync', 'r = requests.get(URL + isbn, timeout=5)  # runs in a thread'), show: asBase + asSet('t'),
      say: 'A <b>plain def</b> endpoint is sent to a <b>threadpool</b>. <code>requests</code> blocks its own thread, not the loop, so the three calls still overlap: done at ' + AS_SETS.t[2][2] + ' ms.',
      fx: function (a, $) { asLoop(a, $, 'event loop · free', 'def endpoints run in worker threads', 'green'); a.text('tfastapi-as-scent', '<b>B: plain def</b> with a blocking library → threads → ' + AS_SETS.t[2][2] + ' ms'); } },
    { line: K.lns(asCode, '# plain def endpoints run in a threadpool'), show: asBase + asSet('t') + ' note',
      say: 'Threads are a limited pool: <b>40</b> by default. Request 41 to a slow <code>def</code> endpoint waits for a free thread. Fine for most apps, worth knowing under load.',
      fx: function (a, $) {
        asLoop(a, $, 'event loop · free', 'def endpoints run in worker threads', 'green'); a.text('tfastapi-as-scent', '<b>B: plain def</b> → limited by the threadpool size');
        a.text('tfastapi-as-nt', 'async def + await: thousands of waiting requests on one thread, very little memory each.<br>plain def: simple and safe with blocking libraries, up to the threadpool size at the same time.');
        K.tone(a, $('note'), 'blue');
      } },
    { line: K.lns(asCode, 'async def price_bad', 'freezes the loop!'), show: asBase + asSet('x'),
      say: 'Now the trap: <code>requests.get</code> inside <b>async def</b>. It never awaits, so it holds the loop for ' + AS_IO + ' ms. B waits for A, C waits for B: <b>' + AS_SETS.x[2][2] + ' ms</b>.',
      fx: function (a, $) { asLoop(a, $, 'event loop · FROZEN', 'nothing else can run', 'red'); a.text('tfastapi-as-scent', '<b>C: blocking call inside async def</b> → one at a time → ' + AS_SETS.x[2][2] + ' ms'); } },
    { line: K.lns(asCode, 'freezes the loop!'), show: asBase + asSet('x') + ' note',
      say: 'Worse, <b>every</b> request on that worker waits, even a 1 ms health check. That is why one blocking call can make a whole service look down.',
      fx: function (a, $) {
        asLoop(a, $, 'event loop · FROZEN', 'nothing else can run', 'red'); a.text('tfastapi-as-scent', '<b>C: blocking call inside async def</b> → one at a time → ' + AS_SETS.x[2][2] + ' ms');
        a.text('tfastapi-as-nt', 'Blocking calls: <code>time.sleep</code>, <code>requests</code>, sync DB drivers (psycopg2, pymysql), big file reads, heavy CPU loops.<br>While one runs inside async def, /health, /docs and every other request on the worker wait.');
        K.tone(a, $('note'), 'red');
      } },
    { line: K.lns(asCode, 'async def price_async', 'def price_sync'), show: 'loop note moral',
      say: 'The rule is simple. Have an <b>awaitable</b> library (httpx, asyncpg, async SQLAlchemy)? Use <code>async def</code>. Only a <b>blocking</b> one? Use plain <code>def</code>. Not sure? <code>def</code> is the safe choice.',
      fx: function (a, $) {
        asLoop(a, $, 'choose per endpoint', 'you can mix both in one app', 'purple');
        a.text('tfastapi-as-nt', '<b>async def</b> → only <code>await</code>-able I/O inside (httpx.AsyncClient, asyncpg, aiofiles)<br><b>def</b> → blocking libraries (requests, psycopg2, boto3)<br><b>Heavy CPU</b> (image resize, ML) → a process pool or a separate worker service, not the event loop');
        K.tone(a, $('note'), 'green');
      } }
  ]);
  S.push({
    level: 'adv', id: 'async-sync', title: 'Async vs Sync Endpoints', pillar: 'Concurrency', file: 'prices.py',
    tag: '<b>async def</b> shares one event loop and overlaps waits at <code>await</code>; <b>def</b> runs in a threadpool. A blocking call inside async def <b>freezes</b> every request.',
    code: asCode, html: as.html, steps: as.steps
  });

  /* ======================= 2. Background tasks ======================= */
  var BG_SAVE = 40, BG_MAIL = 800;
  var BG_INLINE = BG_SAVE + BG_MAIL;
  if (BG_INLINE !== 840 || BG_INLINE / BG_SAVE !== 21) throw new Error('background-tasks: data');
  var BG_X0 = 150, BG_PX = 0.6;
  var bgX = function (ms) { return Math.round(BG_X0 + ms * BG_PX); };
  var bgCode = [
    'import logging',
    'from fastapi import BackgroundTasks, FastAPI',
    '',
    'app = FastAPI()',
    'log = logging.getLogger("paperkite")',
    '',
    'def send_receipt(email: str, order_id: int) -> None:',
    '    try:',
    '        smtp_send(email, f"Thanks for order {order_id}")  # ~800 ms',
    '    except Exception:',
    '        log.exception("receipt failed for order %s", order_id)',
    '',
    '@app.post("/orders", status_code=201)',
    'def create_order(order: OrderIn, tasks: BackgroundTasks):',
    '    order_id = save_order(order)                      # ~40 ms',
    '    tasks.add_task(send_receipt, order.email, order_id)',
    '    return {"order_id": order_id}',
    '',
    '# must not be lost, or heavy? use a queue: Celery, RQ, arq'
  ].join('\n');
  var bgItems = [
    ['h0', 20, 16, 760, 22, 'tfastapi-row tfastapi-head', cell(110, 'version') + cell(600, 'timeline (ms)')],
    ['l0', 20, 46, 120, 30, 'tfastapi-box gray tfastapi-center tfastapi-lbl', 'inline'],
    ['i0', bgX(0), 46, bgX(BG_SAVE) - bgX(0), 30, 'tfastapi-bar blue', ''],
    ['i1', bgX(BG_SAVE), 46, bgX(BG_INLINE) - bgX(BG_SAVE), 30, 'tfastapi-bar amber', 'send email ' + BG_MAIL + ' ms'],
    ['i2', bgX(BG_INLINE) + 6, 52, 80, 18, 'tfastapi-as-done', '→ ' + BG_INLINE + ' ms'],
    ['l1', 20, 90, 120, 30, 'tfastapi-box gray tfastapi-center tfastapi-lbl', 'background'],
    ['b0', bgX(0), 90, bgX(BG_SAVE) - bgX(0), 30, 'tfastapi-bar blue', ''],
    ['b1', bgX(BG_SAVE) + 6, 96, 70, 18, 'tfastapi-as-done', '→ ' + BG_SAVE + ' ms'],
    ['b2', bgX(BG_SAVE), 128, bgX(BG_INLINE) - bgX(BG_SAVE), 26, 'tfastapi-bar wait amber', 'send email, after the response'],
    ['fn', 20, 176, 240, 62, 'tfastapi-srv blue', 'create_order()<small id="tfastapi-bg-fns">save the order: 40 ms</small>'],
    ['q', 280, 176, 240, 62, 'tfastapi-srv amber', 'tasks list<small id="tfastapi-bg-qs">empty</small>'],
    ['cl', 540, 176, 240, 62, 'tfastapi-srv gray', 'client<small id="tfastapi-bg-cls">waiting</small>'],
    ['note', 20, 252, 760, 128, 'tfastapi-note amber', '<span id="tfastapi-bg-nt">–</span>'],
    K.moral('moral', 'Background tasks for small, losable work after the response; a queue for the rest')
  ];
  var bgSet = function (a, $, f, q, c, ct) {
    a.text('tfastapi-bg-fns', f); a.text('tfastapi-bg-qs', q); a.text('tfastapi-bg-cls', c); K.tone(a, $('cl'), ct);
  };
  var bg = K.build('tfastapi-bg-', bgItems, [['w0', 'M260 207 L276 207'], ['w1', 'M520 207 L536 207']], [
    { line: K.lns(bgCode, 'order_id = save_order', 'smtp_send'), show: 'h0 l0 i0 i1 i2',
      say: 'Saving an order takes ' + BG_SAVE + ' ms; sending the receipt email takes ' + BG_MAIL + ' ms. Done inline, the customer stares at a spinner for <b>' + BG_INLINE + ' ms</b>.' },
    { line: K.lns(bgCode, 'def create_order(order: OrderIn, tasks: BackgroundTasks)'), show: 'h0 l0 i0 i1 i2 fn q cl', w: 'w0 w1',
      say: 'Add a parameter typed <code>BackgroundTasks</code>. FastAPI injects a task list that belongs to <b>this response</b>.',
      fx: function (a, $) { bgSet(a, $, 'save the order: 40 ms', 'empty', 'waiting', 'gray'); } },
    { line: K.lns(bgCode, 'tasks.add_task(send_receipt'), show: 'h0 l0 i0 i1 i2 fn q cl', w: 'w0 w1',
      say: '<code>add_task(send_receipt, email, order_id)</code> only <b>records</b> the function and its arguments. Nothing is sent yet.',
      fx: function (a, $) { bgSet(a, $, 'order 1043 saved', 'send_receipt(…, 1043)', 'waiting', 'gray'); a.flash($('q')); } },
    { line: K.lns(bgCode, 'return {"order_id": order_id}'), show: 'h0 l0 i0 i1 i2 l1 b0 b1 fn q cl', w: 'w0 w1',
      say: 'The function returns and the <b>201 response goes out</b> after ' + BG_SAVE + ' ms. The customer sees “Order placed” right away.',
      fx: function (a, $) { bgSet(a, $, 'returned', 'send_receipt(…, 1043)', '201 after 40 ms', 'green'); if (!a.instant) a.send($('fn'), $('cl'), '201', 'ok'); } },
    { line: K.lns(bgCode, 'def send_receipt', 'smtp_send'), show: 'h0 l0 i0 i1 i2 l1 b0 b1 b2 fn q cl', w: 'w0 w1',
      say: '<b>Then</b> the task runs, in the same process: a plain <code>def</code> task goes to the threadpool. The email still takes ' + BG_MAIL + ' ms, but nobody is waiting for it. ' + (BG_INLINE / BG_SAVE) + '× faster for the user.',
      fx: function (a, $) { bgSet(a, $, 'returned', 'running: send_receipt', 'done, browsing on', 'green'); } },
    { line: K.lns(bgCode, 'except Exception:', 'log.exception'), show: 'h0 l0 i0 i1 i2 l1 b0 b1 b2 fn q cl note', w: 'w0 w1',
      say: 'The response is already sent, so a failing task <b>cannot tell the client</b>. Catch and log errors inside the task, or nobody will notice missing receipts.',
      fx: function (a, $) {
        bgSet(a, $, 'returned', 'failed → logged', 'already got 201', 'green');
        a.text('tfastapi-bg-nt', 'A background task is <b>fire and forget</b> from the client’s point of view. Log failures with the order id, and alert on the log rate.');
        K.tone(a, $('note'), 'amber');
      } },
    { line: K.lns(bgCode, 'tasks.add_task(send_receipt'), show: 'fn q cl note', w: 'w0 w1',
      say: 'The task list lives <b>in memory</b> of one worker. A deploy, a crash or an out-of-memory kill during those ' + BG_MAIL + ' ms loses it, with no retry.',
      fx: function (a, $) {
        bgSet(a, $, 'returned', 'LOST: worker restarted', 'never gets the email', 'red');
        a.text('tfastapi-bg-nt', 'Not durable: no storage, no retry, no view of what is pending. Heavy work also steals CPU and threads from the API on the same worker.');
        K.tone(a, $('note'), 'red');
      } },
    { line: K.lns(bgCode, '# must not be lost'), show: 'note moral',
      say: 'So choose by the cost of losing the work. Small and losable: <b>BackgroundTasks</b>. Must happen, slow, or needs retries: a <b>task queue</b> with separate workers.',
      fx: function (a, $) {
        a.text('tfastapi-bg-nt', '<b>BackgroundTasks</b>: a log line, a cache refresh, a “thanks” email you can live without.<br><b>Queue</b> (Celery, RQ or arq with Redis or RabbitMQ): payments follow-up, invoices, PDF or video processing, anything with retries.<br>Rule: if losing it means a support ticket, it goes in a queue.');
        K.tone(a, $('note'), 'green');
      } }
  ]);
  S.push({
    level: 'adv', id: 'background-tasks', title: 'Background Tasks', pillar: 'Concurrency', file: 'orders.py',
    tag: '<b>BackgroundTasks</b> run small jobs <b>after</b> the response is sent, so users do not wait. They live in memory, so work that must not be lost goes to a real <b>queue</b>.',
    code: bgCode, html: bg.html, steps: bg.steps
  });

  /* ======================= 3. OAuth2 password flow and JWT ======================= */
  var JW_IAT = 1798761600, JW_MIN = 30;
  var JW_EXP = JW_IAT + JW_MIN * 60;
  var JW_H = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9';
  var JW_P = 'eyJzdWIiOiJhb2kiLCJpYXQiOjE3OTg3NjE2MDAsImV4cCI6MTc5ODc2MzQwMH0';
  var JW_P2 = 'eyJzdWIiOiJhZG1pbiIsImlhdCI6MTc5ODc2MTYwMCwiZXhwIjoxNzk4NzYzNDAwfQ';
  if (JW_EXP !== 1798763400 || JW_H.length !== 36) throw new Error('oauth2-jwt: data');
  var jwCode = [
    'import os',
    'from datetime import datetime, timedelta, timezone',
    'from typing import Annotated',
    'import jwt                                  # PyJWT',
    'from fastapi import Depends, FastAPI, HTTPException, status',
    'from fastapi.security import (OAuth2PasswordBearer,',
    '                              OAuth2PasswordRequestForm)',
    'from pwdlib import PasswordHash',
    '',
    'SECRET_KEY = os.environ["JWT_SECRET"]       # never in the code',
    'ALGORITHM = "HS256"',
    'hasher = PasswordHash.recommended()         # Argon2',
    'oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")',
    'app = FastAPI()',
    'UNAUTH = dict(status_code=status.HTTP_401_UNAUTHORIZED,',
    '              headers={"WWW-Authenticate": "Bearer"})',
    '',
    '@app.post("/token")',
    'def login(form: Annotated[OAuth2PasswordRequestForm, Depends()]):',
    '    user = USERS.get(form.username)',
    '    if not user or not hasher.verify(form.password, user.hashed):',
    '        raise HTTPException(detail="Wrong username or password", **UNAUTH)',
    '    now = datetime.now(timezone.utc)',
    '    claims = {"sub": user.name, "iat": now,',
    '              "exp": now + timedelta(minutes=30)}',
    '    token = jwt.encode(claims, SECRET_KEY, algorithm=ALGORITHM)',
    '    return {"access_token": token, "token_type": "bearer"}',
    '',
    'def current_user(token: Annotated[str, Depends(oauth2_scheme)]):',
    '    try:',
    '        claims = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])',
    '    except jwt.InvalidTokenError:   # bad signature, expired, malformed',
    '        raise HTTPException(detail="Invalid token", **UNAUTH)',
    '    return USERS[claims["sub"]]',
    '',
    '@app.get("/me")',
    'def me(user: Annotated[User, Depends(current_user)]):',
    '    return {"name": user.name}'
  ].join('\n');
  var jw = K.build('tfastapi-jw-', [
    ['cl', 20, 16, 150, 60, 'tfastapi-srv gray', 'client app<small>PaperKite web</small>'],
    ['tok', 330, 16, 150, 60, 'tfastapi-srv purple', 'POST /token<small>login</small>'],
    ['me', 630, 16, 150, 60, 'tfastapi-srv blue', 'GET /me<small id="tfastapi-jw-mes">protected</small>'],
    ['form', 20, 96, 300, 88, 'tfastapi-json gray', '<span class="d">form data (not JSON)</span>\nusername=aoi\npassword=••••••••'],
    ['chk', 340, 96, 440, 100, 'tfastapi-box purple', '<span class="tfastapi-h">verify</span><code>hasher.verify(password, user.hashed)</code><small>The database keeps only an Argon2 hash. The password itself is never stored or logged.</small>'],
    ['parts', 20, 96, 760, 110, 'tfastapi-box amber', '<span class="tfastapi-h">access_token = header . payload . signature</span><span class="tfastapi-jw-t"><i class="h">' + JW_H + '</i>.<i class="p" id="tfastapi-jw-pl">' + JW_P + '</i>.<i class="s">k3QfZ…signed-with-JWT_SECRET</i></span>'],
    ['dec', 20, 218, 370, 112, 'tfastapi-json amber', '<span class="d">base64url-decoded: anyone can read this</span>\n{<span class="k">"alg"</span>: <span class="s">"HS256"</span>, <span class="k">"typ"</span>: <span class="s">"JWT"</span>}\n{<span class="k">"sub"</span>: <span class="s" id="tfastapi-jw-sub">"aoi"</span>, <span class="k">"iat"</span>: <span class="n">' + JW_IAT + '</span>,\n <span class="k">"exp"</span>: <span class="n">' + JW_EXP + '</span>}'],
    ['hdr', 410, 218, 370, 46, 'tfastapi-req blue', '<span class="m">GET</span>/me · Authorization: Bearer eyJhbGci…'],
    ['res', 410, 270, 370, 60, 'tfastapi-box green', '<span id="tfastapi-jw-rest">–</span>'],
    ['note', 20, 340, 760, 50, 'tfastapi-note amber', '<span id="tfastapi-jw-nt">–</span>'],
    K.moral('moral', 'Hash passwords, sign short-lived tokens, verify every request, and never trust the payload alone')
  ], [
    ['w0', 'M170 46 L326 46'],
    ['w1', 'M480 46 L626 46']
  ], [
    { line: K.lns(jwCode, '@app.post("/token")', 'def login(form'), show: 'cl tok form', w: 'w0',
      say: 'Aoi logs in. In the OAuth2 <b>password flow</b> the client posts <code>username</code> and <code>password</code> as <b>form data</b> to <code>/token</code>; <code>OAuth2PasswordRequestForm</code> reads them.',
      fx: function (a, $) { if (!a.instant) a.send($('cl'), $('tok'), 'username + password'); } },
    { line: K.lns(jwCode, 'hasher = PasswordHash', 'if not user or not hasher.verify', 'Wrong username or password'), show: 'cl tok form chk', w: 'w0',
      say: 'The server compares the password with a stored <b>hash</b> (Argon2 via pwdlib). A wrong user or password gets the same <b>401</b>, so attackers cannot tell which one was wrong.' },
    { line: K.lns(jwCode, 'claims = {"sub"', '"exp": now + timedelta', 'token = jwt.encode', 'SECRET_KEY = os.environ'), show: 'cl tok me parts', w: 'w0',
      say: 'Login succeeds: the server builds <b>claims</b> (who: <code>sub</code>, issued: <code>iat</code>, expires: <code>exp</code> in ' + JW_MIN + ' minutes) and <b>signs</b> them with a secret key from the environment.',
      fx: function (a) { a.text('tfastapi-jw-pl', JW_P); } },
    { line: K.lns(jwCode, 'token = jwt.encode', 'ALGORITHM = "HS256"'), show: 'cl tok me parts dec', w: 'w0',
      say: 'A JWT is three base64url parts. Decode the middle one and you see the claims: it is <b>signed, not encrypted</b>. Never put secrets or personal data in it.',
      fx: function (a) { a.text('tfastapi-jw-pl', JW_P); a.text('tfastapi-jw-sub', '"aoi"'); } },
    { line: K.lns(jwCode, 'oauth2_scheme = OAuth2PasswordBearer', 'def current_user'), show: 'cl tok me parts hdr', w: 'w0 w1',
      say: 'On every later request the client sends <code>Authorization: Bearer &lt;token&gt;</code>. <code>OAuth2PasswordBearer</code> pulls the token out, and answers 401 if the header is missing.',
      fx: function (a, $) { a.text('tfastapi-jw-mes', 'protected'); K.tone(a, $('me'), 'blue'); if (!a.instant) a.send($('cl'), $('me'), 'Bearer …'); } },
    { line: K.lns(jwCode, 'claims = jwt.decode', 'return USERS[claims["sub"]]', 'def me(user'), show: 'cl tok me parts hdr res', w: 'w0 w1',
      say: '<code>current_user</code> checks the <b>signature</b> and the <b>expiry</b>, then loads the user named in <code>sub</code>. <code>/me</code> answers <b>200</b> with Aoi’s name.',
      fx: function (a, $) { a.text('tfastapi-jw-mes', '200 · {"name": "aoi"}'); K.tone(a, $('me res'), 'green'); a.text('tfastapi-jw-rest', '<b>200</b> · <code>{"name": "aoi"}</code>'); } },
    { line: K.lns(jwCode, 'except jwt.InvalidTokenError', 'raise HTTPException(detail="Invalid token"'), show: 'cl tok me parts dec hdr res', w: 'w0 w1',
      say: 'An attacker edits the payload to <code>"sub": "admin"</code>. They cannot re-sign it without the secret, so the signature check fails: <b>401 Invalid token</b>.',
      fx: function (a, $) {
        a.text('tfastapi-jw-pl', JW_P2); a.text('tfastapi-jw-sub', '"admin"');
        a.text('tfastapi-jw-mes', '401 · Invalid token'); K.tone(a, $('me res'), 'red');
        a.text('tfastapi-jw-rest', '<b>401</b> · bad signature · <code>WWW-Authenticate: Bearer</code>');
      } },
    { line: K.lns(jwCode, '"exp": now + timedelta(minutes=30)', 'except jwt.InvalidTokenError'), show: 'cl tok me parts hdr res note', w: 'w0 w1',
      say: 'After ' + JW_MIN + ' minutes <code>exp</code> has passed and the same token is refused too. Short lifetimes limit the damage of a stolen token.',
      fx: function (a, $) {
        a.text('tfastapi-jw-pl', JW_P); a.text('tfastapi-jw-mes', '401 · expired'); K.tone(a, $('me res'), 'amber');
        a.text('tfastapi-jw-rest', '<b>401</b> · token expired at ' + JW_EXP + ' (iat + ' + JW_MIN * 60 + ' s)');
        a.text('tfastapi-jw-nt', 'A JWT cannot be “logged out” on the server by itself. Keep access tokens short, and use refresh tokens or a deny-list when you need revocation.');
        K.tone(a, $('note'), 'amber');
      } },
    { line: K.lns(jwCode, 'SECRET_KEY = os.environ'), show: 'cl tok me note moral', w: 'w0 w1',
      say: 'Checklist: HTTPS only, the secret from a secret store (never in Git), hashes never plain passwords, short <code>exp</code>, the same 401 message for every login failure.',
      fx: function (a, $) {
        a.text('tfastapi-jw-mes', 'protected'); K.tone(a, $('me'), 'blue');
        a.text('tfastapi-jw-nt', 'Rotate <code>JWT_SECRET</code> if it ever leaks: every token signed with it becomes forgeable. For many services, consider an identity provider (OIDC) instead of your own login.');
        K.tone(a, $('note'), 'green');
      } }
  ]);
  S.push({
    level: 'adv', id: 'oauth2-jwt', title: 'Auth: OAuth2 Password Flow and JWT', pillar: 'Security', file: 'auth.py',
    tag: 'Log in once at <b>/token</b>, get a <b>signed JWT</b>, send it as a <b>Bearer</b> header; a dependency verifies the signature and expiry on every request.',
    code: jwCode, html: jw.html, steps: jw.steps
  });

  /* ======================= 4. Testing with TestClient and pytest ======================= */
  /* test name, expected status, ms */
  var TS = [['test_read_book', 200, 41], ['test_bad_id_is_422', 422, 28], ['test_missing_book_is_404', 404, 25], ['test_me_needs_token', 401, 22], ['test_me_with_user', 200, 34]];
  var TS_MS = TS.reduce(function (s, t) { return s + t[2]; }, 0);
  if (TS.length !== 5 || TS_MS !== 150) throw new Error('testing: data');
  var tsCode = [
    '# tests/test_api.py',
    'import pytest',
    'from fastapi.testclient import TestClient',
    'from app.main import app, get_db, current_user, User',
    '',
    'def fake_db():',
    '    yield FakeSession(books={7: "Tea at Midnight"})',
    '',
    '@pytest.fixture',
    'def client():',
    '    app.dependency_overrides[get_db] = fake_db',
    '    yield TestClient(app)',
    '    app.dependency_overrides.clear()',
    '',
    'def test_read_book(client):',
    '    r = client.get("/books/7")',
    '    assert r.status_code == 200',
    '    assert r.json()["title"] == "Tea at Midnight"',
    '',
    'def test_bad_id_is_422(client):',
    '    r = client.get("/books/abc")',
    '    assert r.status_code == 422',
    '    assert r.json()["detail"][0]["loc"] == ["path", "book_id"]',
    '',
    'def test_missing_book_is_404(client):',
    '    assert client.get("/books/99").status_code == 404',
    '',
    'def test_me_needs_token(client):',
    '    assert client.get("/me").status_code == 401',
    '',
    'def test_me_with_user(client):',
    '    app.dependency_overrides[current_user] = lambda: User(name="aoi")',
    '    assert client.get("/me").json() == {"name": "aoi"}',
    '',
    '# $ pytest -q'
  ].join('\n');
  var tsItems = [
    ['tc', 20, 16, 200, 62, 'tfastapi-srv purple', 'TestClient(app)<small>calls the app in-process</small>'],
    ['app', 300, 16, 200, 62, 'tfastapi-srv blue', 'app<small>real routes and validation</small>'],
    ['db', 580, 16, 200, 62, 'tfastapi-srv amber', '<span id="tfastapi-ts-dbt">get_db</span><small id="tfastapi-ts-dbs">real database</small>'],
    ['th', 20, 96, 760, 22, 'tfastapi-row tfastapi-head', cell(300, 'test') + cell(120, 'expects') + cell(120, 'result') + cell(120, 'time', 'r')]
  ];
  TS.forEach(function (t, k) {
    tsItems.push(['t' + k, 20, 122 + k * 36, 760, 32, 'tfastapi-row gray', cell(300, t[0], 'm') + cell(120, String(t[1]), 'm') +
      cell(120, '–', 'm', 'tfastapi-ts-r' + k) + cell(120, t[2] + ' ms', 'r m')]);
  });
  tsItems.push(
    ['sum', 20, 310, 400, 54, 'tfastapi-json green', '<span id="tfastapi-ts-sumt">–</span>'],
    ['note', 440, 310, 340, 76, 'tfastapi-note amber', '<span id="tfastapi-ts-nt">–</span>'],
    K.moral('moral', 'Test the contract: happy path, 422, 404 and 401, with fakes plugged in by overrides')
  );
  var tsRun = function (a, n, fail) {
    TS.forEach(function (t, k) {
      var r = k < n ? (fail === k ? 'FAILED' : 'passed') : '–';
      a.text('tfastapi-ts-r' + k, r);
      K.tone(a, 'tfastapi-ts-t' + k, k < n ? (fail === k ? 'red' : 'green') : 'gray');
    });
  };
  var tsAll = 'tc app db th t0 t1 t2 t3 t4';
  var ts = K.build('tfastapi-ts-', tsItems, [['w0', 'M220 47 L296 47'], ['w1', 'M500 47 L576 47']], [
    { line: K.lns(tsCode, 'from fastapi.testclient import TestClient'), show: 'tc app', w: 'w0',
      say: '<code>TestClient</code> calls your app <b>in-process</b>: no server, no port, no network. Requests still pass through the real routing, validation and dependencies.',
      fx: function (a) { tsRun(a, 0); } },
    { line: K.lns(tsCode, 'def fake_db', '@pytest.fixture', 'app.dependency_overrides[get_db] = fake_db', 'app.dependency_overrides.clear()'), show: 'tc app db', w: 'w0 w1',
      say: 'A pytest <b>fixture</b> plugs in a fake database with <code>dependency_overrides</code> and removes it after each test, so tests are fast and do not leak into each other.',
      fx: function (a, $) { tsRun(a, 0); a.text('tfastapi-ts-dbt', 'fake_db'); a.text('tfastapi-ts-dbs', 'in memory: book 7'); K.tone(a, $('db'), 'green'); } },
    { line: K.lns(tsCode, 'def test_read_book', 'r = client.get("/books/7")', 'assert r.status_code == 200', 'assert r.json()["title"]'), show: tsAll, w: 'w0 w1',
      say: 'The happy path: GET <code>/books/7</code>, then <b>assert</b> both the status code and the JSON. Checking only the status would miss a wrong body.',
      fx: function (a, $) { tsRun(a, 1); a.text('tfastapi-ts-dbt', 'fake_db'); a.text('tfastapi-ts-dbs', 'in memory: book 7'); K.tone(a, $('db'), 'green'); if (!a.instant) a.send($('tc'), $('app'), 'GET /books/7'); } },
    { line: K.lns(tsCode, 'def test_bad_id_is_422', 'assert r.json()["detail"][0]["loc"]', 'def test_missing_book_is_404'), show: tsAll, w: 'w0 w1',
      say: 'Test the <b>unhappy paths</b> too: <code>abc</code> must be a 422 pointing at <code>book_id</code>, and 99 must be a 404. Clients rely on these as much as on 200.',
      fx: function (a) { tsRun(a, 3); } },
    { line: K.lns(tsCode, 'def test_me_needs_token', 'status_code == 401'), show: tsAll, w: 'w0 w1',
      say: 'A protected endpoint without a token must say <b>401</b>. This one test protects you from someone removing the auth dependency by accident.',
      fx: function (a) { tsRun(a, 4); } },
    { line: K.lns(tsCode, 'def test_me_with_user', 'app.dependency_overrides[current_user]', 'assert client.get("/me").json()'), show: tsAll, w: 'w0 w1',
      say: 'To test what a logged-in user sees, <b>override</b> <code>current_user</code> with a fixed user. No real JWT is needed; the JWT code has its own tests.',
      fx: function (a) { tsRun(a, 5); } },
    { line: K.lns(tsCode, '# $ pytest -q'), show: tsAll + ' sum', w: 'w0 w1',
      say: '<code>pytest -q</code> runs them all: <b>' + TS.length + ' passed</b> in about ' + TS_MS + ' ms. Fast enough to run on every save and in CI on every push.',
      fx: function (a, $) { tsRun(a, 5); a.text('tfastapi-ts-sumt', '$ pytest -q\n.....  <span class="s">' + TS.length + ' passed</span> in 0.' + TS_MS + 's'); K.tone(a, $('sum'), 'green'); } },
    { line: K.lns(tsCode, 'def test_missing_book_is_404', 'status_code == 404'), show: tsAll + ' sum note', w: 'w0 w1',
      say: 'A colleague removes the 404 check. The KeyError now becomes a 500, and <code>test_missing_book_is_404</code> <b>fails in CI</b> before the change reaches customers.',
      fx: function (a, $) {
        tsRun(a, 5, 2); a.text('tfastapi-ts-r2', 'FAILED: 500'); a.text('tfastapi-ts-sumt', '$ pytest -q\n..F..  <span class="e">1 failed</span>, <span class="s">4 passed</span>');
        K.tone(a, $('sum'), 'red'); a.text('tfastapi-ts-nt', '<code>assert 500 == 404</code> · the test names the broken promise.'); K.tone(a, $('note'), 'red');
      } },
    { line: K.lns(tsCode, '@pytest.fixture', 'def client():'), show: tsAll + ' note moral', w: 'w0 w1',
      say: 'Shape: many fast TestClient tests with fakes, a few tests against a <b>real database</b> in a container, and <code>httpx.AsyncClient</code> with <code>ASGITransport</code> when the test itself must be async.',
      fx: function (a, $) {
        tsRun(a, 5); a.text('tfastapi-ts-nt', 'Many: TestClient + overrides · Some: real DB in Docker · Few: end-to-end against a deployed stage');
        K.tone(a, $('note'), 'green');
      } }
  ]);
  S.push({
    level: 'adv', id: 'testing', title: 'Testing with TestClient and pytest', pillar: 'Quality', file: 'test_api.py',
    tag: '<b>TestClient</b> calls the app in-process; <b>dependency_overrides</b> swap in fakes; tests assert the whole contract: 200, 422, 404 and 401.',
    code: tsCode, html: ts.html, steps: ts.steps
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'async-sync': {
      facts: [
        ['Event loop', 'One thread that runs async tasks and switches between them at await'],
        ['async def endpoint', 'Runs on the loop; must only await non-blocking I/O'],
        ['def endpoint', 'Runs in a threadpool (AnyIO; 40 threads by default)'],
        ['run_in_threadpool / asyncio.to_thread', 'Push one blocking call off the loop from async code']
      ],
      pitfalls: [
        'Calling <code>requests</code>, <code>time.sleep</code> or a sync DB driver inside async def.',
        'Making everything async “because it is faster”, then using blocking libraries inside.',
        'Running CPU-heavy work (image resizing, ML inference) on the loop or the small threadpool.'
      ],
      uses: [
        'Gateways and aggregators that call many other APIs at once.',
        'WebSockets and streaming responses with many idle connections.',
        'Simple CRUD with a sync ORM, written as plain def endpoints.'
      ],
      interview: [
        { q: 'When should a FastAPI endpoint be async def?', a: 'When everything slow inside it can be awaited (async HTTP client, async DB driver). If it uses blocking libraries, make it a plain def so FastAPI runs it in a thread.' },
        { q: 'Why can one blocking call slow down all requests?', a: 'Inside async def it holds the single event-loop thread, so no other task on that worker can run until it returns.' }
      ]
    },
    'background-tasks': {
      facts: [
        ['BackgroundTasks', 'Injected per request; tasks run after the response is sent'],
        ['add_task(fn, *args)', 'Records the call; sync functions run in the threadpool, async ones on the loop'],
        ['Durability', 'None: in memory of one worker, no retry'],
        ['Task queue', 'Celery, RQ, arq: a broker plus separate workers, with retries']
      ],
      pitfalls: [
        'Putting must-not-lose work (payments, invoices) in BackgroundTasks.',
        'Heavy CPU tasks that slow the API on the same worker.',
        'Silent failures: no logging inside the task.'
      ],
      uses: [
        'Sending a confirmation email or a webhook notification.',
        'Writing an audit or analytics event.',
        'Warming a cache after an update.'
      ],
      interview: [
        { q: 'When would you use BackgroundTasks versus Celery?', a: 'BackgroundTasks for small, fast, losable work tied to a request. A queue like Celery when the work is slow, must survive restarts, needs retries or should scale separately.' },
        { q: 'Can a background task change the HTTP response?', a: 'No. It runs after the response has been sent, so errors must be logged or handled inside the task.' }
      ]
    },
    'oauth2-jwt': {
      facts: [
        ['OAuth2PasswordBearer', 'Reads the Bearer token from the Authorization header; tokenUrl is for the docs'],
        ['OAuth2PasswordRequestForm', 'Reads username and password from form data'],
        ['JWT', 'header.payload.signature, base64url; signed, not encrypted'],
        ['sub / iat / exp', 'Subject (who), issued at, expiry (seconds since 1970)']
      ],
      pitfalls: [
        'Hard-coding the signing secret in the repository.',
        'Long-lived tokens with no way to revoke them.',
        'Different error messages for “unknown user” and “wrong password”, which help attackers.',
        'Storing sensitive data in the payload, which anyone can decode.'
      ],
      uses: [
        'Mobile and single-page apps talking to their own API.',
        'Service-to-service calls with short-lived signed tokens.',
        'Swagger UI’s Authorize button, which uses tokenUrl to log in.'
      ],
      interview: [
        { q: 'Is a JWT encrypted?', a: 'Usually not. A JWS is signed: anyone can read the payload, but nobody can change it without the key. Use JWE or keep sensitive data out of it.' },
        { q: 'How does FastAPI protect an endpoint with JWT?', a: 'An OAuth2PasswordBearer dependency extracts the token; a current_user dependency decodes and verifies it (signature, exp) and loads the user, raising 401 otherwise.' }
      ]
    },
    'testing': {
      facts: [
        ['TestClient', 'Starlette’s test client built on httpx; calls the ASGI app in-process'],
        ['dependency_overrides', 'Replace dependencies such as get_db or current_user in tests'],
        ['pytest fixture', 'Setup and teardown shared by tests (yield-style)'],
        ['httpx.AsyncClient + ASGITransport', 'For async tests that also await other things']
      ],
      pitfalls: [
        'Forgetting to clear overrides, so one test’s fake leaks into the next.',
        'Asserting only the status code, not the body.',
        'Testing only happy paths; 401, 404 and 422 are part of the contract too.'
      ],
      uses: [
        'CI checks on every pull request.',
        'Regression tests for each bug fixed.',
        'Contract tests that keep the API stable for a mobile app.'
      ],
      interview: [
        { q: 'How do you test an endpoint without a real database?', a: 'Override the session dependency with a fake or an in-memory database via app.dependency_overrides, and call the endpoint with TestClient.' },
        { q: 'What would you test for a protected endpoint?', a: 'No token → 401, invalid or expired token → 401, a valid user → 200 with the right data, and a user without permission → 403 if roles exist.' }
      ]
    }
  });
})();
