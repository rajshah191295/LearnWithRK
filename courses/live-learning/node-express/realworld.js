/* Node.js & Express APIs track — Real world (level 'pro'): hardening an API before launch, a memory-leak
 * incident, graceful shutdown during deploys, and deploying a Node API.
 * The client is Komorebi Books, an online bookshop; the team is Sakura Systems in Tokyo.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses NXL.scene from core.js: every step paints its full end state.
 * Numbers on stage come from the fixed data in each lesson; a check throws if they drift.
 * Every class and id starts with nx-d- (CSS: realworld.css + shared nx- pieces in core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var scene = NXL.scene, note = NXL.note, moral = NXL.moral;
  var S = [];
  var term = function (hd, lines) { return '<div class="hd">' + hd + '</div>' + lines.join('\n'); };
  var fill = function (pfx, n, tone) { var t = {}; for (var k = 0; k < n; k++) t[pfx + k] = tone; return t; };
  var merge = function () { var o = {}; [].forEach.call(arguments, function (a) { for (var k in a) o[k] = a[k]; }); return o; };

  /* ======================= 1. Production hardening ======================= */
  var PH_ISSUES = ['x-powered-by: Express', 'no security headers', 'CORS: * (any site)', 'no body size limit', 'req.ip = load balancer', 'keep-alive 5 s < LB 60 s', 'npm audit: 2 high'];
  var PH_FIXES = ['header removed', 'helmet()', 'allow-list: 1 origin', 'limit 20 kB → 413', "trust proxy 1", 'keepAliveTimeout 65 s', 'patched · 0 high'];
  var PH_KA_OLD = 5000, PH_LB = 60000, PH_KA = 65000, PH_LIMIT_KB = 20;
  if (PH_ISSUES.length !== 7 || PH_FIXES.length !== 7 || !(PH_KA_OLD < PH_LB && PH_KA > PH_LB) || PH_LIMIT_KB * 1024 !== 20480) throw new Error('prod-hardening: data');
  var phRows = {};
  PH_ISSUES.forEach(function (s, k) { phRows['c' + k] = [20, 44 + k * 38, '✗ ' + s, { w: 330, h: 32, cls: 'nx-row', tone: 'red' }]; });
  /* rows 0..n-1 fixed (green, fix text) */
  var phDone = function (n) {
    var x = {}, t = {};
    for (var k = 0; k < n; k++) { x['c' + k] = '✓ ' + PH_FIXES[k]; t['c' + k] = 'green'; }
    return { x: x, t: t };
  };
  var phStep = function (n, o) {
    var d = phDone(n);
    return { l: o.l, s: o.s, on: 'hd c0 c1 c2 c3 c4 c5 c6 ' + (o.on || 'probe note'), g: 'c' + (n - 1), t: merge(d.t, o.t || {}), x: merge(d.x, o.x || {}), wait: o.wait };
  };
  var ph = scene('nx-d-ph-', merge({
    hd: [20, 12, 'Komorebi Books API · launch review', { cls: 'label' }]
  }, phRows, {
    probe: [370, 12, '', { w: 410, h: 170, cls: 'nx-term' }],
    note: note(370, 198, 410),
    moral: moral('Harden by checklist before launch: headers, CORS, limits, proxy, timeouts, dependencies')
  }), {}, [
    { l: [3], s: 'Sakura Systems launches the Komorebi Books API next week. A launch review lists <b>' + PH_ISSUES.length + ' issues</b>; none is a bug, all are defaults.',
      on: 'hd c0 c1 c2 c3 c4 c5 c6 probe note', x: { probe: term('curl -i https://api.komorebi.example/books', ['HTTP/1.1 200 OK', '<em>X-Powered-By: Express</em>', '<em>Access-Control-Allow-Origin: *</em>', 'Content-Type: application/json']), note: 'Express defaults favour getting started, not running on the internet. Production needs explicit choices.' } },
    phStep(1, { l: [4], s: '<b>X-Powered-By: Express</b> tells attackers which exploits to try. Remove it.',
      x: { probe: term('response headers', ['HTTP/1.1 200 OK', '<i>(no X-Powered-By)</i>']), note: 'Small, but free. helmet() also removes it.' } }),
    phStep(2, { l: [0, 6], s: '<b>helmet()</b> adds a set of <b>security headers</b> with safe defaults.',
      x: { probe: term('response headers', ['<b>Strict-Transport-Security</b>: max-age=…', '<b>Content-Security-Policy</b>: default-src \'self\'…', '<b>X-Content-Type-Options</b>: nosniff', '<b>X-Frame-Options</b>: SAMEORIGIN', '<b>Referrer-Policy</b>: no-referrer']), note: 'They tell browsers to use HTTPS only, not to guess content types, and not to frame the site.' } }),
    phStep(3, { l: [1, 7, 8, 9, 10], s: '<b>CORS: *</b> lets any website’s scripts call the API from a visitor’s browser. Allow only the shop’s own origin.',
      x: { probe: term('Origin: https://evil.example', ['<em>(no Access-Control-Allow-Origin)</em>', '<i>browser blocks the script from reading the reply</i>', '', 'Origin: https://shop.komorebi.example', '<b>Access-Control-Allow-Origin: https://shop…</b>']), note: 'With credentials (cookies) the spec forbids <code>*</code> anyway. CORS is a browser rule, not authentication.' } }),
    phStep(4, { l: [11], s: 'A <b>body limit</b> stops one client from sending a 50 MB JSON body that the server must parse. Over the limit: <b>413</b>.',
      x: { probe: term('POST /orders · 50 MB body', ['<em>413 Payload Too Large</em>', '<i>rejected before parsing</i>']), note: 'express.json() defaults to 100 kB. Set the smallest size your real payloads need, per route if necessary.' } }),
    phStep(5, { l: [5], s: 'Behind a load balancer every request seems to come from the balancer’s IP. <b>trust proxy</b> reads the real client IP from X-Forwarded-For.',
      x: { probe: term('req.ip', ['before: <em>10.0.0.12</em>  (the load balancer)', 'after:  <b>203.0.113.40</b> (the visitor)']), note: 'Rate limits and logs depend on req.ip. Trust only as many proxy hops as you really have, or clients can fake the header.' } }),
    phStep(6, { l: [13, 14, 15], s: 'Node closes idle keep-alive sockets after <b>' + PH_KA_OLD / 1000 + ' s</b>; the balancer reuses them for <b>' + PH_LB / 1000 + ' s</b>. It sometimes sends on a closed socket: random <b>502s</b>. Make Node wait longer.',
      x: { probe: term('timeouts', ['keepAliveTimeout  ' + PH_KA_OLD / 1000 + ' s → <b>' + PH_KA / 1000 + ' s</b>  (&gt; LB ' + PH_LB / 1000 + ' s)', 'requestTimeout  300 s → <b>30 s</b>', '<i>slow or stuck clients are cut off</i>']), note: 'The server side of a keep-alive connection must outlive the client side, so the balancer always closes first.' } }),
    phStep(7, { l: [16], s: 'Finally the <b>dependencies</b>: npm audit found 2 high-severity advisories. Patch them, and make CI fail on new ones.',
      x: { probe: term('$ npm audit --omit=dev --audit-level=high', ['<b>found 0 vulnerabilities</b>']), note: 'Most of the code you ship is other people’s. A lockfile, automated update PRs and an audit step keep it patched.' } }),
    phStep(7, { l: [3, 6, 7, 11, 13], s: 'Seven small, boring settings. Together they close the most common holes before launch day.',
      on: 'moral' })
  ]);
  S.push({
    level: 'pro', id: 'prod-hardening', title: 'Hardening an API for Launch', pillar: 'Security', file: 'app.js',
    tag: 'Express defaults are built for getting started. Before launch, set <b>security headers</b>, a <b>CORS allow-list</b>, <b>body limits</b>, <b>trust proxy</b>, <b>timeouts</b>, and keep <b>dependencies</b> patched.',
    code: [
      "const helmet = require('helmet');",
      "const cors = require('cors');",
      '',
      'const app = express();',
      "app.disable('x-powered-by');                 // do not advertise the stack",
      "app.set('trust proxy', 1);                   // one load balancer in front",
      'app.use(helmet());                           // security headers',
      'app.use(cors({',
      "  origin: ['https://shop.komorebi.example'], // allow-list, not '*'",
      '  credentials: true,',
      '}));',
      "app.use(express.json({ limit: '20kb' }));    // bigger bodies → 413",
      '',
      'const server = app.listen(config.port);',
      'server.requestTimeout = 30_000;              // whole request within 30 s',
      'server.keepAliveTimeout = 65_000;            // longer than the LB idle timeout (60 s)',
      '// CI: npm ci && npm audit --omit=dev --audit-level=high'
    ].join('\n'),
    html: ph.html,
    steps: ph.steps
  });

  /* ======================= 2. A memory-leak incident ======================= */
  var ML_BASE = 300, ML_DAY = 120, ML_LIMIT = 1024, ML_FIXED = 340;   /* MB */
  var ML_DAYS = []; for (var d = 0; d <= 7; d++) ML_DAYS.push(ML_BASE + ML_DAY * d);
  var ML_OOM = ML_DAYS.filter(function (m) { return m < ML_LIMIT; }).length;        /* first day over the limit */
  var ML_REQ = 10000, ML_NEW = 9240;                                   /* requests per hour, new Map keys per hour */
  if (ML_OOM !== 7 || ML_DAYS[6] !== 1020 || ML_DAYS[7] <= ML_LIMIT || (ML_NEW / ML_REQ).toFixed(3) !== '0.924') throw new Error('memory-leak: data');
  var ML_X = function (k) { return 30 + k * 62; };
  var mlCols = {};
  ML_DAYS.forEach(function (m, k) {
    var h = Math.round(150 * Math.min(m, ML_LIMIT) / ML_LIMIT);
    mlCols['d' + k] = [ML_X(k), 190 - h, '<small>' + Math.min(m, ML_LIMIT) + '</small>', { w: 48, h: h, cls: 'nx-d-col', tone: m >= ML_LIMIT ? 'red' : 'amber' }];
  });
  var mlAll = Object.keys(mlCols).join(' ');
  var ML_FH = Math.round(150 * ML_FIXED / ML_LIMIT);
  ML_DAYS.forEach(function (m, k) { mlCols['a' + k] = [ML_X(k), 190 - ML_FH, '<small>' + ML_FIXED + '</small>', { w: 48, h: ML_FH, cls: 'nx-d-col', tone: 'green' }]; });
  var mlAfter = ML_DAYS.map(function (m, k) { return 'a' + k; }).join(' ');
  var ML_SNAP = term('heap snapshot B vs A · 1 hour apart', ['constructor        Δ count     Δ size', '<em>Map (priceCache)   +' + ML_NEW.toLocaleString('en-US') + '    +41 MB</em>', 'string             +' + ML_NEW.toLocaleString('en-US') + '    +2 MB', '<i>Array              +12         +0.1 MB</i>']);
  var ML_KEYS = term('priceCache keys', ['/books/42/price?utm_source=mail&amp;r=8f1c', '/books/42/price?utm_source=mail&amp;r=a07d', '/books/42/price?utm_source=ad&amp;r=33b9', '/books/42/price?r=c51e', '<u>… ' + ML_NEW.toLocaleString('en-US') + ' new keys per hour</u>']);
  var ml = scene('nx-d-ml-', merge({
    lim: [20, 38, 'container limit ' + ML_LIMIT + ' MB', { w: 520, h: 4, cls: 'nx-d-limit' }],
    ax: [30, 196, 'day 0 → 7 · memory in MB', { cls: 'label' }]
  }, mlCols, {
    oom: [430, 12, 'OOMKilled · restart', { cls: 'nx-tag red' }],
    side: [560, 50, '', { w: 220, h: 140, cls: 'nx-term' }],
    big: [20, 14, ML_SNAP, { w: 520, h: 120, cls: 'nx-term' }],
    keys: [20, 144, ML_KEYS, { w: 520, h: 110, cls: 'nx-term' }],
    note: note(20, 266, 760),
    moral: moral('If memory only goes up, something is kept forever: find it, bound it, alert on the slope')
  }), {}, [
    { l: [1, 2, 3, 4, 5], s: 'Komorebi’s API restarts every week. Memory grows about <b>' + ML_DAY + ' MB a day</b>, and on day <b>' + ML_OOM + '</b> it hits the ' + ML_LIMIT + ' MB limit and is <b>killed</b>.',
      on: 'lim ax oom side note ' + mlAll, x: { side: term('symptoms', ['restarts: weekly', 'exit reason: <em>OOMKilled</em>', 'users: <em>502</em> bursts', 'traffic: steady']), note: 'Traffic is flat, yet memory climbs every day. That is the signature of a <b>leak</b>, not of load.' }, t: { note: 'red' } },
    { l: [9], s: '“Just give it 2 GB” only moves the crash to day 14. First measure: <b>process.memoryUsage()</b> every minute.',
      on: 'lim ax side note ' + mlAll, x: { side: term('memoryUsage() · MB', ['rss        <em>↑ 120/day</em>', 'heapUsed   <em>↑ 115/day</em>', 'external   flat', 'arrayBuffers flat']), note: '<b>heapUsed</b> grows with rss, so JavaScript objects are being kept: the leak is in our code, not in native memory.' }, t: { note: 'amber' } },
    { l: [10], s: 'Take two <b>heap snapshots</b> an hour apart and compare them. One thing grew: <b>Map (priceCache)</b>, by ' + ML_NEW.toLocaleString('en-US') + ' entries.',
      on: 'big note', g: 'big', x: { note: '<code>--heapsnapshot-signal=SIGUSR2</code> lets you take a snapshot of a live process. Open both in Chrome DevTools, “Comparison” view. Snapshots pause the process, so take them on one instance.' }, t: { note: 'purple' } },
    { l: [1, 3, 4], s: 'The cache key is the <b>whole URL</b>, query string included. Tracking parameters make almost every request a <b>new key</b>.',
      on: 'big keys note', g: 'keys', x: { note: ML_NEW.toLocaleString('en-US') + ' new keys from ' + ML_REQ.toLocaleString('en-US') + ' requests an hour: ' + (100 * ML_NEW / ML_REQ).toFixed(1) + '% unique. Nothing is ever deleted.' }, t: { note: 'red' } },
    { l: [1], s: 'A leak in JavaScript is memory that is still <b>reachable</b>. The module-level Map holds every entry, so the garbage collector may not free any of them.',
      on: 'keys note', x: { note: 'Other classic leaks: event listeners added per request, timers never cleared, arrays used as “recent items” that are never trimmed, closures stored in globals.' }, t: { note: 'amber' } },
    { l: [13, 14, 15, 16, 17, 18, 19, 20], s: 'Fix both causes: key by <b>book id</b> only, and use an <b>LRU cache</b> with at most 5,000 entries and a 10-minute <b>TTL</b>.',
      on: 'keys note', x: { keys: term('prices (LRU)', ['key "42"  → ¥1,980  <i>ttl 10 min</i>', 'key "57"  → ¥2,640', '<b>max 5,000 entries</b>: oldest evicted first']), note: 'A cache without a size limit and an expiry is a leak waiting for traffic.' }, t: { note: 'green' } },
    { l: [14], s: 'After the fix, memory rises at start-up, then stays <b>flat around ' + ML_FIXED + ' MB</b>. No more weekly restarts.',
      on: 'lim ax side note ' + mlAfter, t: { note: 'green' }, x: merge({}, { side: term('after deploy', ['rss: <b>flat ~' + ML_FIXED + ' MB</b>', 'restarts: none', '502 bursts: none']), note: 'Watch it for a few days: a slower second leak can hide behind the first.' }) },
    { l: [9], s: 'The blameless <b>postmortem</b>: alert on memory <b>slope</b>, not only on the limit; run a long <b>soak test</b> before releases; review every new cache for a bound.',
      on: 'side note', x: { side: term('actions', ['1 alert: rss +50 MB/day', '2 soak test: 24 h', '3 review: caches bounded', '4 runbook: heap snapshots']), note: 'Each action has an owner and a date. The goal is to catch the next leak in staging, not in production.' }, t: { note: 'purple' } },
    { l: [3, 14], s: 'A flat line is health; a steady climb is a leak.',
      on: 'lim ax side moral ' + mlAfter, x: merge({}, { side: term('after deploy', ['rss: <b>flat ~' + ML_FIXED + ' MB</b>', 'restarts: none', '502 bursts: none']) }), wait: 4000 }
  ]);
  S.push({
    level: 'pro', id: 'memory-leak', title: 'Incident: A Memory Leak', pillar: 'Incident', file: 'prices.js',
    tag: 'Memory that climbs while traffic is flat is a <b>leak</b>. Measure the heap, compare <b>snapshots</b>, find what is kept forever, then <b>bound</b> it and alert on the slope.',
    code: [
      '// before: a "cache" that never forgets',
      'const priceCache = new Map();',
      "app.get('/books/:id/price', async (req, res) => {",
      '  const key = req.originalUrl;              // includes ?utm=… → endless keys',
      '  if (!priceCache.has(key)) priceCache.set(key, await pricing.get(req.params.id));',
      '  res.json(priceCache.get(key));',
      '});',
      '',
      '// investigate',
      'setInterval(() => log.info(process.memoryUsage()), 60_000).unref();',
      '// node --heapsnapshot-signal=SIGUSR2 server.js   then: kill -USR2 <pid>',
      '',
      '// after: bounded, keyed by what matters',
      "const { LRUCache } = require('lru-cache');",
      'const prices = new LRUCache({ max: 5000, ttl: 10 * 60_000 });',
      "app.get('/books/:id/price', async (req, res) => {",
      '  const key = req.params.id;',
      '  let p = prices.get(key);',
      '  if (p === undefined) { p = await pricing.get(key); prices.set(key, p); }',
      '  res.json(p);',
      '});'
    ].join('\n'),
    html: ml.html,
    steps: ml.steps
  });

  /* ======================= 3. Graceful shutdown ======================= */
  var GS_LEFT = [120, 400, 900, 1800, 60];         /* ms each in-flight request still needs at SIGTERM */
  var GS_PODS = 8, GS_DEADLINE = 25000, GS_GRACE = 30000, GS_DB = 50;
  var GS_END = Math.max.apply(null, GS_LEFT);
  if (GS_PODS * GS_LEFT.length !== 40 || GS_END !== 1800 || GS_END + GS_DB !== 1850 || !(GS_END < GS_DEADLINE && GS_DEADLINE < GS_GRACE)) throw new Error('graceful-shutdown: data');
  var GS_PX = 0.3;                                  /* px per ms: 2,000 ms = 600 px */
  var gsRows = {};
  GS_LEFT.forEach(function (ms, k) {
    gsRows['r' + k] = [140, 60 + k * 34, '<span class="nx-a-seg" style="left:0;width:' + Math.round(ms * GS_PX) + 'px"></span>', { w: 620, h: 28, cls: 'nx-d-lane', tone: 'blue' }];
    gsRows['n' + k] = [20, 64 + k * 34, 'request ' + (k + 1) + ' · ' + ms + ' ms', { cls: 'label' }];
  });
  var gsAll = Object.keys(gsRows).join(' ');
  var gsTone = function (tn) { return fill('r', GS_LEFT.length, tn); };
  var gsDone = function (upTo) { var t = {}; GS_LEFT.forEach(function (ms, k) { t['r' + k] = ms <= upTo ? 'green' : 'blue'; }); return t; };
  var gs = scene('nx-d-gs-', merge({
    sig: [136, 34, 'SIGTERM at 0 ms', { cls: 'nx-tag red' }],
    sl: [138, 56, '', { w: 3, h: 170, cls: 'nx-d-vline' }],
    end: [140 + Math.round(GS_END * GS_PX) - 2, 56, '', { w: 3, h: 170, cls: 'nx-d-vline green' }],
    endl: [140 + Math.round(GS_END * GS_PX) - 60, 230, 'exit 0 at ' + (GS_END + GS_DB) + ' ms', { cls: 'nx-tag green' }],
    hd: [20, 12, 'one pod · requests in flight when the platform says “stop”', { cls: 'label' }]
  }, gsRows, {
    st: [20, 262, '', { w: 360, h: 120, cls: 'nx-term' }],
    note: note(400, 262, 380),
    moral: moral('On SIGTERM: stop taking work, finish what you have, close cleanly, and keep a deadline')
  }), {}, [
    { l: [6], s: 'Each deploy at Komorebi shows about <b>' + GS_PODS * GS_LEFT.length + ' failed requests</b>. During a rolling deploy the platform sends <b>SIGTERM</b> to each old pod.',
      on: 'hd sig sl st note ' + gsAll, x: { st: term('per deploy', [GS_PODS + ' pods × ' + GS_LEFT.length + ' in flight', '= <em>' + GS_PODS * GS_LEFT.length + ' failed requests</em>']), note: 'With no SIGTERM handler, Node exits at once. Every request in flight is cut off: the client sees a reset or a 502.' }, t: { note: 'red' } },
    { l: [6], s: 'Without a handler, the process dies at 0 ms. All <b>' + GS_LEFT.length + '</b> requests on this pod fail.',
      on: 'hd sig sl st note ' + gsAll, t: merge(gsTone('red'), { note: 'red' }), x: { st: term('this pod', ['in flight: ' + GS_LEFT.length, 'finished:  0', '<em>failed:    ' + GS_LEFT.length + '</em>']), note: 'Some of these were payments. The user does not know if the order went through.' } },
    { l: [3, 4, 7], s: 'Step 1: mark the pod <b>not ready</b>. The readiness probe now returns <b>503</b>, so the load balancer stops sending it new requests.',
      on: 'hd sig sl st note ' + gsAll, t: { note: 'purple' }, x: { st: term('GET /ready', ['<em>503</em>  shutting down', '<i>new requests → other pods</i>']), note: 'Removing a pod from the balancer takes a moment, so many teams also wait a few seconds (a preStop sleep) before closing.' } },
    { l: [8], s: 'Step 2: <b>server.close()</b> stops accepting new connections, but requests already running carry on.',
      on: 'hd sig sl st note ' + gsAll, t: merge(gsDone(GS_LEFT[0]), { note: 'blue' }), x: { st: term('server.close()', ['listening: no', 'in flight: ' + (GS_LEFT.length - 1), 'finished:  1']), note: 'The callback of close() runs only when the last connection has ended.' } },
    { l: [8], s: 'Requests finish one by one: at 60, 120, 400 and 900 ms. The slowest needs <b>' + GS_END + ' ms</b>.',
      on: 'hd sig sl st note ' + gsAll, t: merge(gsDone(900), { note: 'blue' }), x: { st: term('draining', ['in flight: 1', 'finished:  ' + (GS_LEFT.length - 1)]), note: 'Nothing new arrives, nothing running is cut. This is “draining”.' } },
    { l: [12], s: 'Step 3: idle <b>keep-alive</b> sockets would keep close() waiting, so close them. Node 19+ does this inside server.close() for you.',
      on: 'hd sig sl st note ' + gsAll, t: merge(gsDone(900), { note: 'amber' }), x: { st: term('connections', ['active: 1', 'idle keep-alive: <b>closed</b>']), note: 'On older Node versions, call <code>server.closeIdleConnections()</code> (Node 18.2+) yourself.' } },
    { l: [9, 10], s: 'At ' + GS_END + ' ms the last request ends. Step 4: close the <b>database pool</b> and flush logs, then <b>exit 0</b> at ' + (GS_END + GS_DB) + ' ms.',
      on: 'hd sig sl end endl st note ' + gsAll, t: merge(gsDone(GS_END), { note: 'green' }), x: { st: term('this pod', ['in flight: ' + GS_LEFT.length, '<b>finished:  ' + GS_LEFT.length + '</b>', 'failed:    0']), note: 'Closing the pool lets the database end sessions cleanly instead of waiting for them to time out.' } },
    { l: [13], s: 'Step 5: a <b>deadline</b>. If a request hangs, exit at ' + GS_DEADLINE / 1000 + ' s anyway, before the platform’s <b>' + GS_GRACE / 1000 + ' s</b> grace period ends with SIGKILL.',
      on: 'hd sig sl end endl st note ' + gsAll, t: merge(gsDone(GS_END), { note: 'amber' }), x: { st: term('timeline', ['0 s     SIGTERM', GS_END / 1000 + ' s   drained, exit 0', GS_DEADLINE / 1000 + ' s    hard exit 1 (if stuck)', GS_GRACE / 1000 + ' s    SIGKILL by the platform']), note: '30 s is the Kubernetes default. <code>.unref()</code> keeps the deadline timer from holding the process open.' } },
    { l: [6, 7, 8, 9, 10], s: 'Result: <b>0 failed requests</b> per deploy. One more trap: start Node directly (<b>CMD ["node", …]</b>) so the signal actually reaches it.',
      on: 'hd sig sl end endl st note ' + gsAll, t: merge(gsDone(GS_END), { note: 'green' }), x: { st: term('per deploy', ['before: <em>' + GS_PODS * GS_LEFT.length + ' failed</em>', 'after:  <b>0 failed</b>']), note: 'Wrappers like <code>npm start</code> or a shell script can swallow SIGTERM. Run node as the main process, or use an init such as <code>docker run --init</code>.' } },
    { l: [6, 8, 13], s: 'Not ready, close, drain, clean up, exit, with a deadline.',
      on: 'hd sig sl end endl moral ' + gsAll, t: gsDone(GS_END), wait: 4000 }
  ]);
  S.push({
    level: 'pro', id: 'graceful-shutdown', title: 'Graceful Shutdown', pillar: 'Reliability', file: 'shutdown.js',
    tag: 'When the platform sends <b>SIGTERM</b>, stop taking new work, let <b>in-flight</b> requests finish, close connections and pools, and exit before a <b>hard deadline</b>.',
    code: [
      'const server = app.listen(config.port);',
      'let shuttingDown = false;',
      '',
      "app.get('/ready', (req, res) =>               // readiness probe",
      '  res.status(shuttingDown ? 503 : 200).end());',
      '',
      "process.on('SIGTERM', () => {",
      '  shuttingDown = true;                        // 1. fail readiness: no new traffic',
      '  server.close(async () => {                  // 2. stop accepting, wait for in-flight',
      '    await db.end();                           // 4. close pools, flush logs',
      '    process.exit(0);',
      '  });',
      '  server.closeIdleConnections();              // 3. idle keep-alive (automatic in Node 19+)',
      '  setTimeout(() => process.exit(1), 25_000).unref();  // 5. deadline < 30 s grace',
      '});'
    ].join('\n'),
    html: gs.html,
    steps: gs.steps
  });

  /* ======================= 4. Deploying a Node API ======================= */
  var DP_PODS = 4, DP_FULL = 1100, DP_SLIM = 240, DP_ERR = 4, DP_MAX_ERR = 1;     /* example sizes in MB, error % */
  var DP_OLD = '7f3e9c1', DP_NEW = 'a1b2c3d';
  if (DP_PODS !== 4 || Math.round(100 * (1 - DP_SLIM / DP_FULL)) !== 78 || !(DP_ERR > DP_MAX_ERR) || DP_OLD === DP_NEW) throw new Error('deploying: data');
  var dpFlow = ['commit', 'CI · tests', 'build image', 'staging', 'production'];
  var dpItems = {};
  dpFlow.forEach(function (s, k) { dpItems['f' + k] = [20 + k * 154, 14, s, { w: 140, h: 44, cls: 'nx-box', tone: 'gray' }]; });
  for (var p = 0; p < DP_PODS; p++) dpItems['p' + p] = [20 + p * 130, 236, 'pod ' + (p + 1) + '<small>' + DP_OLD + '</small>', { w: 118, h: 56, cls: 'nx-box', tone: 'blue' }];
  var dpPods = function (nNew, tone) {
    var x = {}, t = {};
    for (var k = 0; k < DP_PODS; k++) {
      var isNew = k < nNew;
      x['p' + k] = 'pod ' + (k + 1) + '<small>' + (isNew ? DP_NEW : DP_OLD) + '</small>';
      t['p' + k] = isNew ? (tone || 'green') : 'blue';
    }
    return { x: x, t: t };
  };
  var dpAll = 'f0 f1 f2 f3 f4';
  var dpPodIds = 'p0 p1 p2 p3';
  var dpStep = function (o, nNew, tone) {
    var d = dpPods(nNew, tone);
    return { l: o.l, s: o.s, on: o.on, g: o.g, t: merge(d.t, o.t || {}), x: merge(d.x, o.x || {}), wait: o.wait, p: o.p };
  };
  var dp = scene('nx-d-dp-', merge(dpItems, {
    img: [20, 80, '', { w: 450, h: 130, cls: 'nx-term' }],
    note: note(490, 80, 290),
    pl: [560, 236, '', { w: 220, h: 56, cls: 'nx-box', tone: 'gray' }],
    moral: moral('Build one small image, configure it by environment, roll it out gradually, and keep the last one ready')
  }), {}, [
    dpStep({ l: [0], s: 'A release at Sakura Systems moves one commit through <b>CI</b>, an <b>image build</b>, <b>staging</b> and <b>production</b>.',
      on: dpAll + ' note ' + dpPodIds, t: { f0: 'blue', f1: 'blue', f2: 'blue', f3: 'blue', f4: 'blue' }, p: [['f0', 'f4', DP_NEW]], x: { note: 'Every step is automatic, and every step can stop the release.' } }, 0),
    dpStep({ l: [0, 1, 2, 3, 4], s: '<b>Build once.</b> The image is tagged with the commit (<b>' + DP_NEW + '</b>). Staging and production run the <b>same image</b>; only the environment differs.',
      on: dpAll + ' img note ' + dpPodIds, g: 'f2', t: { f2: 'green' }, x: { img: term('image', ['registry/komorebi-api:<b>' + DP_NEW + '</b>', '<i>npm ci --omit=dev from package-lock.json</i>', '<i>config: env vars from the platform</i>']), note: 'Rebuilding for production would ship code nobody tested.' } }, 0),
    dpStep({ l: [6, 7, 8, 9, 10, 11, 12], s: 'Keep the image <b>small and safe</b>: a slim base, no dev dependencies, and <b>USER node</b> instead of root.',
      on: dpAll + ' img note ' + dpPodIds, g: 'f2', t: { f2: 'green', note: 'green' }, x: { img: term('image size · example', ['node:24 + all deps     <em>' + DP_FULL.toLocaleString('en-US') + ' MB</em>', 'node:24-slim, prod deps  <b>' + DP_SLIM + ' MB</b>  (−' + Math.round(100 * (1 - DP_SLIM / DP_FULL)) + '%)', '.dockerignore: node_modules .env .git']), note: 'Smaller images pull faster and carry fewer packages with known vulnerabilities. Never copy .env into an image.' } }, 0),
    dpStep({ l: [15], s: 'Start <b>node</b> directly. Then SIGTERM reaches your graceful-shutdown code instead of a wrapper process.',
      on: dpAll + ' img note ' + dpPodIds, t: { note: 'amber' }, x: { img: term('CMD', ['<b>["node", "src/server.js"]</b>  signals reach Node', '<em>npm start</em> / sh -c …       may swallow them']), note: 'NODE_ENV=production is set in the image, so libraries pick their production behaviour.' } }, 0),
    dpStep({ l: [15], s: '<b>One process per container</b>, and scale by adding replicas. The platform restarts crashed pods and spreads the traffic.',
      on: dpAll + ' note pl ' + dpPodIds, g: 'p0 p1 p2 p3', t: { note: 'purple' }, x: { pl: 'load balancer<small>' + DP_PODS + ' replicas · health probes</small>', note: 'The old cluster module did this inside one machine. Containers and orchestrators do it better across machines.' } }, 0),
    dpStep({ l: [14], s: '<b>Rolling deploy</b>: one pod at a time gets ' + DP_NEW + '. It only receives traffic once its <b>readiness</b> probe passes.',
      on: dpAll + ' note pl ' + dpPodIds, g: 'p0 p1', t: { f4: 'amber', note: 'blue' }, x: { pl: 'load balancer<small>2 of ' + DP_PODS + ' on ' + DP_NEW + '</small>', note: 'Old pods shut down gracefully as new ones become ready, so capacity never drops.' } }, 2),
    dpStep({ l: [14], s: 'Watch the numbers during the rollout: the new pods show <b>' + DP_ERR + '% errors</b>, above the ' + DP_MAX_ERR + '% gate. <b>Stop</b>.',
      on: dpAll + ' note pl ' + dpPodIds, g: 'p0 p1', t: { f4: 'red', note: 'red' }, x: { pl: 'error rate<small>' + DP_NEW + ': ' + DP_ERR + '% · ' + DP_OLD + ': 0.2%</small>', note: 'Automated gates on error rate and latency catch what tests missed.' } }, 2, 'red'),
    dpStep({ l: [0, 1], s: '<b>Roll back</b>: redeploy the previous image, ' + DP_OLD + ', which is still in the registry. Minutes, not hours.',
      on: dpAll + ' note pl ' + dpPodIds, t: { f4: 'green', note: 'green' }, x: { pl: 'load balancer<small>' + DP_PODS + ' of ' + DP_PODS + ' on ' + DP_OLD + '</small>', note: 'Rollback only works if database changes are backward compatible: add columns first, remove old ones in a later release.' } }, 0),
    dpStep({ l: [0, 7, 15], s: 'The release checklist: tests and audit green, image built once, migrations compatible, gates on errors and latency, a rollback ready.',
      on: dpAll + ' note pl moral ' + dpPodIds, t: { f0: 'green', f1: 'green', f2: 'green', f3: 'green', f4: 'green' }, x: { pl: 'load balancer<small>' + DP_PODS + ' replicas · health probes</small>' }, wait: 4200 }, 0)
  ]);
  S.push({
    level: 'pro', id: 'deploying', title: 'Deploying a Node API', pillar: 'Delivery', file: 'Dockerfile', lang: 'dockerfile',
    tag: 'Build <b>one small image</b> from the lockfile, run <b>node directly</b> as a non-root user, scale with <b>replicas</b>, roll out gradually behind health checks, and keep the last image for <b>rollback</b>.',
    code: [
      '# build stage: install production deps from the lockfile',
      'FROM node:24-slim AS deps',
      'WORKDIR /app',
      'COPY package.json package-lock.json ./',
      'RUN npm ci --omit=dev',
      '',
      '# runtime stage: small, no build tools, not root',
      'FROM node:24-slim',
      'ENV NODE_ENV=production',
      'WORKDIR /app',
      'COPY --from=deps /app/node_modules ./node_modules',
      'COPY src ./src',
      'USER node',
      'EXPOSE 8080',
      '# probes: GET /live and GET /ready, set in the platform',
      'CMD ["node", "src/server.js"]'
    ].join('\n'),
    html: dp.html,
    steps: dp.steps
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'prod-hardening': {
      facts: [
        ['helmet', 'Middleware that sets security headers (HSTS, CSP, X-Content-Type-Options, X-Frame-Options, Referrer-Policy…)'],
        ['CORS', 'A browser rule: a page from origin A may read responses from origin B only if B allows A'],
        ['trust proxy', 'Tells Express how many proxies sit in front, so req.ip and req.protocol come from X-Forwarded-* headers'],
        ['Server timeouts', 'Node defaults: requestTimeout 300 s, headersTimeout 60 s, keepAliveTimeout 5 s'],
        ['413 Payload Too Large', 'What body parsers answer when a body is over their limit']
      ],
      pitfalls: [
        '<code>cors()</code> with no options in production: every origin is allowed.',
        '<code>trust proxy: true</code> when only one proxy exists, so clients can spoof their IP.',
        'A load balancer idle timeout longer than Node’s keepAliveTimeout: intermittent 502s.',
        'Treating CORS as security for the API itself; curl and servers ignore it.'
      ],
      uses: [
        'A launch checklist reviewed for every new service.',
        'In Japan, many clients commission a third-party vulnerability assessment (脆弱性診断) before launch; a hardened baseline shortens the findings list.',
        'CI steps that fail on high-severity npm advisories.'
      ],
      interview: [
        { q: 'What does helmet do, and is it enough?', a: 'It sets HTTP response headers that make browsers safer (HTTPS only, no MIME sniffing, framing limits, a content security policy). It is one layer; you still need input validation, auth, rate limits and patched dependencies.' },
        { q: 'Why can a short keepAliveTimeout cause 502s behind a load balancer?', a: 'If Node closes an idle connection while the balancer still thinks it is open, the balancer can send a request on it and get a reset, which it reports as 502. Make Node’s keep-alive timeout longer than the balancer’s idle timeout.' },
        { q: 'How should CORS be configured for an API used by one web app?', a: 'Allow exactly that app’s origin (or a short list), only the methods and headers it needs, and credentials only if cookies are used. Never reflect any origin or use * with credentials.' }
      ]
    },
    'memory-leak': {
      facts: [
        ['rss', 'Total memory the process holds (heap, code, stacks, native buffers)'],
        ['heapUsed', 'Memory used by JavaScript objects on the V8 heap'],
        ['Heap snapshot', 'A dump of all objects and who references them; compare two to see what grew'],
        ['--heapsnapshot-signal', 'Writes a snapshot when the process receives the given signal; <code>v8.writeHeapSnapshot()</code> does it from code'],
        ['--max-old-space-size', 'Sets the V8 old-space limit in MB; raising it delays a leak, it does not fix it']
      ],
      pitfalls: [
        'Unbounded Map or object “caches” keyed by user input.',
        'Adding event listeners or intervals per request and never removing them.',
        'Restarting on a schedule to hide a leak instead of finding it.',
        'Taking heap snapshots on a busy production instance: it pauses and needs extra memory.'
      ],
      uses: [
        'Dashboards with rss and heapUsed per instance, plus an alert on growth per day.',
        '24-hour soak tests before major releases.',
        'LRU caches (lru-cache) with max size and TTL for anything kept in memory.'
      ],
      interview: [
        { q: 'How do you find a memory leak in a Node service?', a: 'Confirm memory grows while traffic is steady, check whether heapUsed grows, take two heap snapshots some time apart, compare them, and follow the retainer chain of the objects that grew back to the code that holds them.' },
        { q: 'Can a garbage-collected language leak memory?', a: 'Yes. The collector only frees unreachable objects. Anything still referenced, by a global Map, a listener or a closure, stays forever.' },
        { q: 'What makes a cache safe in memory?', a: 'A maximum size with an eviction policy (such as LRU), an expiry, and a key that does not grow without limit. Otherwise use an external cache such as Redis.' }
      ]
    },
    'graceful-shutdown': {
      facts: [
        ['SIGTERM', 'The polite stop signal platforms send first; SIGKILL follows after the grace period and cannot be caught'],
        ['Grace period', 'Kubernetes default <code>terminationGracePeriodSeconds</code> is 30 s'],
        ['server.close()', 'Stops accepting connections; its callback runs once all connections end. Since Node 19 it also closes idle ones'],
        ['Readiness probe', 'Tells the platform whether to send traffic to this instance; liveness tells it whether to restart it'],
        ['PID 1', 'In a container the main process gets the signals; shells and npm may not forward them']
      ],
      pitfalls: [
        'No SIGTERM handler, so every deploy cuts in-flight requests.',
        'Calling process.exit() right away inside the handler.',
        'No deadline, so a stuck request delays shutdown until SIGKILL.',
        'Starting the app with <code>npm start</code> in the container, so SIGTERM never reaches Node.'
      ],
      uses: [
        'Zero-error rolling deploys and autoscaling scale-downs.',
        'Finishing queue jobs or putting them back before exit.',
        'Libraries such as http-terminator, or the platform’s own preStop hooks.'
      ],
      interview: [
        { q: 'What should a Node HTTP server do on SIGTERM?', a: 'Fail readiness so no new traffic arrives, stop accepting connections with server.close(), let in-flight requests finish, close idle keep-alive connections, close database pools and flush logs, then exit 0, with a hard deadline shorter than the grace period.' },
        { q: 'Why do readiness and liveness probes differ?', a: 'Readiness controls traffic: a draining or warming-up instance is alive but should get no requests. Liveness controls restarts: only a stuck process should be restarted.' },
        { q: 'Why might SIGTERM never reach your app in Docker?', a: 'If a shell or npm is PID 1, it may not forward signals. Use the exec form CMD ["node", "server.js"] or an init process such as tini (docker run --init).' }
      ]
    },
    'deploying': {
      facts: [
        ['Multi-stage build', 'Install or build in one stage, copy only what is needed into a small runtime stage'],
        ['npm ci --omit=dev', 'Exact install from the lockfile, without devDependencies'],
        ['Immutable tag', 'Tag images with the commit SHA; never redeploy different code under the same tag'],
        ['Rolling deploy', 'Replace instances a few at a time, gated by readiness; blue/green switches all traffic at once'],
        ['Node LTS', 'Run an Active or Maintenance LTS line (even-numbered majors) in production']
      ],
      pitfalls: [
        'Rebuilding the image for each environment instead of promoting one build.',
        'Running as root, or copying .env and the .git folder into the image.',
        'Using the cluster module or PM2 inside containers that the orchestrator already scales.',
        'Database migrations that the previous version cannot run with, which makes rollback impossible.'
      ],
      uses: [
        'Container platforms (Kubernetes, Cloud Run, ECS, App Service) with health probes.',
        'Canary releases: send 5% of traffic to the new version and compare error rates.',
        'Feature flags to separate deploying code from releasing a feature.'
      ],
      interview: [
        { q: 'How do you build a production Docker image for a Node API?', a: 'Use a multi-stage build on an official slim Node LTS image, install with npm ci --omit=dev from the lockfile, copy only the app code, set NODE_ENV=production, run as the non-root node user, and start node directly.' },
        { q: 'Why one process per container instead of the cluster module?', a: 'The orchestrator already restarts, scales and load-balances containers. One process per container keeps resource limits, health checks, logs and signals simple.' },
        { q: 'What makes a rollback safe?', a: 'The previous image is still available under its own tag, config is backward compatible, and database changes follow expand-then-contract so the old version still works with the new schema.' }
      ]
    }
  });
})();
