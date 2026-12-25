/* Next.js track: Intermediate lessons (level 'mid'). Uses the stage kit window.TNX from core.js.
 * Each lesson's R(a, k) paints the full picture of step k. Code on stage lives under a `code` key (kept in English).
 * Every class and id starts with tnextjs-. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TNX, I = K.I, svg = K.svg, esc = K.esc, P = K.P;
  var S = [];

  /* ======================= 4. Fetching data on the server ======================= */
  var MS4 = { user: 120, orders: 300, points: 180 };
  var SEQ4 = MS4.user + MS4.orders + MS4.points;
  var PAR4 = Math.max(MS4.user, MS4.orders, MS4.points);
  var DEP4 = Math.max(MS4.user + MS4.orders, MS4.points);
  if (SEQ4 !== 600 || PAR4 !== 300 || DEP4 !== 420 || (SEQ4 - PAR4) / SEQ4 !== 0.5) throw new Error('nx-data-fetching: data');
  var X4 = function (ms) { return 190 + Math.round(ms * 0.8); };
  var W4 = function (a, b) { return X4(b) - X4(a); };
  var C4 = { code: { u: 'getUser()', o: 'getOrders()', p: 'getPoints()', of: 'getOrdersFor(id)' } };
  var R4 = function (a, k) {
    var $ = K.at(a);
    $.on('q0 q1 q2', true);
    $.on('h1 a0', k >= 1); $.on('a1', k >= 2); $.on('a2 t1', k >= 3);
    $.on('h2 b0 b1 b2 t2', k >= 4);
    $.on('sv', k >= 5);
    $.on('h3 d0 d1 d2 t3', k === 6);
    $.on('memo', k >= 7);
    $.on('ax tk0 tk1 tk2 tk3', k >= 1 && k <= 6);
    $.on('moral', k >= 8);
  };
  S.push({
    level: 'mid', id: 'nx-data-fetching', title: 'Fetching Data on the Server', pillar: 'Data', file: 'app/account/page.tsx',
    tag: 'Server Components can be <b>async</b> and fetch data directly. Start independent requests <b>together</b>, or each await waits for the one before.',
    code: [
      '// app/account/page.tsx · Server Component',
      "import { getUser, getOrders, getPoints } from '@/lib/api';",
      '',
      'export default async function Account() {',
      '  // ✗ one await after another (a waterfall)',
      '  const user = await getUser();       // 120 ms',
      '  const orders = await getOrders();   // 300 ms',
      '  const points = await getPoints();   // 180 ms',
      '  // total ≈ 120 + 300 + 180 = 600 ms',
      '',
      '  // ✓ independent calls: start them together',
      '  const [u, o, p] = await Promise.all([',
      '    getUser(), getOrders(), getPoints(),',
      '  ]);                                 // total ≈ 300 ms',
      '',
      '  // dependent: orders need the user id',
      '  const pointsP = getPoints();        // start now',
      '  const me = await getUser();',
      '  const mine = await getOrdersFor(me.id);',
      '  const pts = await pointsP;          // total ≈ 420 ms',
      '  return <Summary user={u} orders={o} points={p} />;',
      '}',
      '',
      '// lib/api.ts · same call twice in one render = one request',
      "import { cache } from 'react';",
      'export const getUser = cache(async () => {',
      "  const res = await fetch('https://api.kumo.example/me');",
      '  return res.json();',
      '});'
    ].join('\n'),
    html: K.chip('q0', 20, 6, C4.code.u + ' · ' + MS4.user + ' ms', 'blue') +
      K.chip('q1', 230, 6, C4.code.o + ' · ' + MS4.orders + ' ms', 'purple') +
      K.chip('q2', 460, 6, C4.code.p + ' · ' + MS4.points + ' ms', 'green') +
      K.label('h1', 20, 52, '<b>1. One await</b><br>after another') +
      K.seg('a0', X4(0), 48, W4(0, 120), 'user', 'blue') +
      K.seg('a1', X4(120), 78, W4(120, 420), 'orders', 'purple') +
      K.seg('a2', X4(420), 108, W4(420, 600), 'points', 'green') +
      K.chip('t1', X4(SEQ4) + 8, 107, SEQ4 + ' ms', 'red') +
      K.label('h2', 20, 154, '<b>2. Promise.all</b><br>all at once') +
      K.seg('b0', X4(0), 150, W4(0, 120), 'user', 'blue') +
      K.seg('b1', X4(0), 180, W4(0, 300), 'orders', 'purple') +
      K.seg('b2', X4(0), 210, W4(0, 180), 'points', 'green') +
      K.chip('t2', X4(PAR4) + 8, 179, PAR4 + ' ms', 'green') +
      K.chip('sv', 470, 196, (SEQ4 - PAR4) + ' ms saved (50%)', 'green') +
      K.label('h3', 20, 260, '<b>3. Start early,</b><br>await late') +
      K.seg('d0', X4(0), 256, W4(0, 120), 'user', 'blue') +
      K.seg('d1', X4(120), 286, W4(120, 420), C4.code.of, 'purple') +
      K.seg('d2', X4(0), 316, W4(0, 180), 'points', 'green') +
      K.chip('t3', X4(DEP4) + 8, 285, DEP4 + ' ms', 'amber') +
      K.note('memo', 20, 256, 760, '<b>Request memoization:</b> the layout and the page both call getUser(). Wrapped in React <b>cache()</b>, the second call in the same render reuses the first result: <b>one request</b>, not two.', 'blue') +
      K.axis('ax', 190, 352, 560) +
      [0, 200, 400, 600].map(function (ms, i) { return K.tick('tk' + i, X4(ms), 360, ms + ' ms'); }).join('') +
      K.moral('moral', 'Fetch where the data is used, and start independent requests together'),
    steps: K.steps(R4, [
      [[1], 'The account page needs three things: the <b>user</b>, their <b>orders</b> and their <b>points</b>. A Server Component can await them directly.', 3800],
      [[4, 5], 'Written the simple way, the first await <b>blocks</b>: getUser takes 120 ms before anything else starts.', 3400, 'a0'],
      [[6], 'getOrders starts only after the user arrives, and takes another 300 ms.', 3200, 'a1'],
      [[7, 8], 'Then points. This staircase is a <b>waterfall</b>: 120 + 300 + 180 = <b>600 ms</b>.', 3600, 't1'],
      [[10, 11, 12, 13], 'The three calls do not depend on each other, so start them together with <b>Promise.all</b>. The page waits only for the slowest: <b>300 ms</b>.', 4000, 't2'],
      [[13], 'Same data, half the wait. Look for independent awaits in a row: they are the most common slow-page bug.', 3400, 'sv'],
      [[15, 16, 17, 18, 19], 'When one call needs another\'s result, start the independent one <b>first</b> and await it <b>last</b>: max(120 + 300, 180) = <b>420 ms</b>.', 4200, 't3'],
      [[23, 24, 25, 26, 27, 28], 'You do not need to pass data down to avoid duplicate calls: with <b>cache()</b>, the same call in one render runs <b>once</b>.', 4000, 'memo'],
      [[10], 'Fetch close to where you use the data, and never let independent requests wait in line.', 3400]
    ])
  });

  /* ======================= 5. Static, dynamic and revalidation ======================= */
  var REVAL5 = 60, CHANGE5 = 30, REQ5 = [10, 45, 70, 75, 130];
  var sim5 = (function () {
    var gen = 0, ver = 1, data = 'old', out = [], vers = [[0, 'old']];
    REQ5.forEach(function (t) {
      var served = { t: t, ver: ver, data: data, regen: false };
      if (t - gen >= REVAL5) {          /* window passed: serve the stale page, regenerate in the background */
        served.regen = true;
        gen = t; ver += 1; data = t >= CHANGE5 ? 'new' : 'old';
        vers.push([t, data]);
      }
      served.correct = served.data === (t >= CHANGE5 ? 'new' : 'old');
      out.push(served);
    });
    return { out: out, vers: vers };
  })();
  if (sim5.out.map(function (r) { return r.data; }).join() !== 'old,old,old,new,new' ||
      sim5.out.map(function (r) { return r.correct ? 1 : 0; }).join('') !== '10011' ||
      sim5.vers.map(function (v) { return v[0]; }).join() !== '0,70,130') throw new Error('nx-caching: data');
  var X5 = function (t) { return 60 + Math.round(t * 4.6); };
  var PRICE5 = { old: '¥1,200', neu: '¥980' };
  var R5 = function (a, k) {
    var $ = K.at(a);
    $.on('m0 m1 m2', true);
    $.cls('m0', 'glow', k === 1); $.cls('m1', 'glow', k === 2); $.cls('m2', 'glow', k >= 3 && k <= 7);
    $.on('ax tk0 tk1 tk2 tk3 tk4 tk5 v0 win', k >= 3);
    $.on('chg chgc', k >= 4);
    $.on('v1', k >= 6); $.on('v2', k >= 7);
    var vis = [4, 5, 6, 7, 7];
    REQ5.forEach(function (t, i) { $.on('r' + i, k >= vis[i]); });
    $.on('stale', k === 5 || k === 6);
    $.on('od', k >= 8);
    $.on('moral', k >= 8);
  };
  S.push({
    level: 'mid', id: 'nx-caching', title: 'Static, Dynamic and Revalidation', pillar: 'Caching', file: 'app/prices/page.tsx',
    tag: 'A page can be built <b>once</b>, rendered <b>on every request</b>, or built once and <b>refreshed</b> every N seconds. Pick by how fresh the data must be.',
    code: [
      '// 1) Static: nothing request-specific → built once',
      'export default function About() {',
      '  return <h1>About Kumo Books</h1>;',
      '}',
      '',
      '// 2) Dynamic: reads the request → rendered every time',
      "import { cookies } from 'next/headers';",
      'export default async function Cart() {',
      "  const cartId = (await cookies()).get('cart')?.value;",
      '  return <CartView id={cartId} />;',
      '}',
      '',
      '// 3) Revalidate: static, refreshed at most every 60 s',
      'export const revalidate = 60;',
      'export default async function Prices() {',
      "  const res = await fetch('https://api.kumo.example/prices', {",
      '    next: { revalidate: 60 },',
      '  });',
      '  return <PriceTable rows={await res.json()} />;',
      '}',
      '',
      '// Since Next.js 15, fetch is not cached by default.',
      "// Opt in with cache: 'force-cache' or next.revalidate.",
      '',
      '// 4) On demand: refresh right after the data changes',
      "import { revalidatePath } from 'next/cache';",
      "revalidatePath('/prices');"
    ].join('\n'),
    html: K.box('m0', 20, 10, 240, '<div class="tnextjs-hd">Static</div><div class="tnextjs-sub">Built once at next build, served from a CDN</div>', 'blue') +
      K.box('m1', 280, 10, 240, '<div class="tnextjs-hd">Dynamic</div><div class="tnextjs-sub">Rendered on every request (cookies, headers, search)</div>', 'purple') +
      K.box('m2', 540, 10, 240, '<div class="tnextjs-hd">Revalidate 60 s</div><div class="tnextjs-sub">Static, rebuilt in the background when older than 60 s</div>', 'green') +
      K.seg('v0', X5(0), 160, X5(70) - X5(0), 'v1: ' + PRICE5.old, 'gray') +
      K.seg('v1', X5(70), 160, X5(130) - X5(70), 'v2: ' + PRICE5.neu, 'green') +
      K.seg('v2', X5(130), 160, X5(150) - X5(130), 'v3', 'green') +
      K.chip('win', X5(0), 122, '← 60 s window →', 'gray') +
      K.mark('chg', X5(CHANGE5), 150, 70, 'red') + K.chip('chgc', X5(CHANGE5) + 64, 122, 'Price → ' + PRICE5.neu + ' in DB', 'red') +
      K.axis('ax', 60, 220, 700) +
      [0, 30, 60, 90, 120, 150].map(function (t, i) { return K.tick('tk' + i, X5(t), 228, t + ' s'); }).join('') +
      sim5.out.map(function (r, i) {
        var txt = 't=' + r.t + ' → v' + r.ver + ' ' + (r.data === 'old' ? PRICE5.old : PRICE5.neu) + (r.regen ? ' ↻' : '');
        return K.chip('r' + i, X5(r.t) - 20, 252 + (i % 2) * 36, txt, r.correct ? 'green' : 'amber');
      }).join('') +
      K.note('stale', 440, 330, 340, 'Inside the window the cached page is served even though the price changed. At t=70 the visitor still gets v1 once; <b>↻</b> rebuilds it in the background.', 'amber') +
      K.note('od', 440, 330, 340, 'Price changed? Call <b>revalidatePath(\'/prices\')</b> from the code that saves it, and the next visitor gets the new page.', 'blue') +
      K.moral('moral', 'Time-based revalidation for "fresh enough", on-demand for "must be right now"'),
    steps: K.steps(R5, [
      [[0, 5, 12], 'Next.js renders a route in one of three ways. It decides from <b>what the page uses</b> and from your cache settings.', 3600],
      [[0, 1, 2, 3], '<b>Static:</b> nothing depends on the request, so the HTML is built once at <b>next build</b> and served as a file.', 3600, 'm0'],
      [[5, 6, 7, 8, 9, 10], '<b>Dynamic:</b> reading cookies, headers or search params means each request is different, so it renders <b>every time</b>.', 3800, 'm1'],
      [[12, 13, 14, 15, 16, 17, 18, 19], '<b>Revalidate:</b> the page is static, but older than <b>60 s</b> it is rebuilt. Build at t=0 gives v1 with the old price.', 3800, 'v0'],
      [[13], 'A visitor at t=10 gets v1, which is correct. At t=30 the price drops to <b>¥980</b> in the database.', 3600, 'chgc'],
      [[13], 'At t=45 the page is only 45 s old, so the visitor still sees <b>¥1,200</b>. That is the price of caching.', 3600, 'r1'],
      [[16], 'At t=70 the window has passed. This visitor still gets v1 (no waiting), and Next.js <b>rebuilds</b> the page in the background.', 4000, 'v1'],
      [[16], 'From t=75 everyone sees <b>¥980</b>. At t=130 the cycle repeats: v2 is served once more while v3 is built.', 3600, 'r3'],
      [[21, 22, 24, 25, 26], 'When stale data is not acceptable, revalidate <b>on demand</b> right after the change. Note that since Next.js 15, fetch results are not cached unless you opt in.', 4200, 'od']
    ])
  });

  /* ======================= 6. Forms with Server Actions ======================= */
  var TITLE6 = 'Buy rice', MAX6 = 80;
  var TASKS6 = ['Book dentist', 'Send invoice'];
  if (TITLE6.length < 1 || TITLE6.length > MAX6 || TASKS6.length + 1 !== 3) throw new Error('nx-server-actions: data');
  var CHK6 = ['Signed in?', 'Title 1–80 characters?', 'Save to the database', "revalidatePath('/tasks')"];
  var R6 = function (a, k) {
    var $ = K.at(a);
    $.on('br t0 t1', true);
    $.on('t2', k >= 6 && k !== 7 || k === 8);
    $.text('btn', k >= 2 && k <= 5 ? 'Saving…' : 'Add task');
    $.text('inp', k === 7 ? '""' : TITLE6);
    $.on('act', k >= 1);
    $.on('ep', k === 1);
    $.on('w0', k >= 2);
    $.wtone('w0', k === 7 ? 'tnextjs-bad' : 'tnextjs-ok');
    CHK6.forEach(function (c, i) {
      var done = k === 7 ? i <= 1 : k >= 3 + i;
      $.cls('c' + i, 'tnextjs-good', done && !(k === 7 && i === 1));
      $.cls('c' + i, 'tnextjs-bad', k === 7 && i === 1);
      $.cls('c' + i, 'tnextjs-off', k === 7 && i >= 2);
      $.text('c' + i + 'v', k === 7 && i === 1 ? '✗' : done ? '✓' : '');
    });
    $.on('db d0 d1', k >= 1);
    $.on('d2', k >= 5 && k !== 7 || k === 8);
    $.on('w1', k >= 5 && k !== 7);
    $.on('pk', k === 2);
    $.on('atk', k === 7);
    $.on('rej', k === 7);
    $.on('moral', k >= 8);
  };
  S.push({
    level: 'mid', id: 'nx-server-actions', title: 'Forms with Server Actions', pillar: 'Mutations', file: 'app/tasks/actions.ts',
    tag: 'A <b>Server Action</b> is an async function marked <b>\'use server\'</b> that a form can call directly. No API route, but treat it like one: <b>check auth and validate</b>.',
    code: [
      '// app/tasks/actions.ts',
      "'use server';",
      "import { revalidatePath } from 'next/cache';",
      "import { db } from '@/lib/db';",
      "import { getSession } from '@/lib/auth';",
      '',
      'export async function addTask(formData: FormData) {',
      '  const session = await getSession();',
      "  if (!session) throw new Error('Not signed in');",
      '',
      "  const title = String(formData.get('title') ?? '').trim();",
      '  if (title.length < 1 || title.length > 80) return; // reject',
      '',
      '  await db.task.create({',
      '    data: { title, userId: session.userId },',
      '  });',
      "  revalidatePath('/tasks');   // fresh list on next render",
      '}',
      '',
      '// app/tasks/page.tsx · a Server Component',
      "import { addTask } from './actions';",
      '<form action={addTask}>',
      '  <input name="title" required maxLength={80} />',
      '  <SubmitButton />   {/* client: useFormStatus → "Saving…" */}',
      '</form>'
    ].join('\n'),
    html: svg(K.wire('w0', 'M 272 80 L 316 80') + K.wire('w1', 'M 548 150 L 576 150')) +
      I(P + 'br', 20, 20, '<div class="tnextjs-hd">Browser · /tasks</div>' +
        '<div class="field"><i>title</i><b id="' + P + 'inp"></b></div>' +
        '<div class="field"><i>button</i><b id="' + P + 'btn"></b></div>', { w: 250, h: 270, cls: 'card blue hidden' }) +
      TASKS6.concat([TITLE6]).map(function (t, i) { return K.row('t' + i, 32, 150 + i * 34, 226, '☐ ' + esc(t), '', 'blue'); }).join('') +
      K.box('act', 318, 20, 230, '<div class="tnextjs-hd">Server action · addTask</div>' +
        CHK6.map(function (c, i) { return '<div class="tnextjs-row green" id="' + P + 'c' + i + '"><span>' + esc(c) + '</span><i id="' + P + 'c' + i + 'v"></i></div>'; }).join('<div style="height:5px"></div>'), 'green') +
      I(P + 'db', 578, 20, '<div class="tnextjs-hd">tasks table</div>', { w: 202, h: 166, cls: 'card purple hidden' }) +
      TASKS6.concat([TITLE6]).map(function (t, i) { return K.row('d' + i, 590, 60 + i * 38, 178, esc(t), 'id ' + (i + 1), 'purple'); }).join('') +
      K.chip('pk', 286, 112, 'POST · title=' + TITLE6, 'amber') +
      K.note('ep', 318, 236, 462, 'Next.js gives the action a hidden <b>POST endpoint</b>. The form posts to it, and it works even before the JavaScript has loaded.', 'green') +
      K.note('atk', 318, 236, 462, 'Someone skips the form and sends a POST with an <b>empty title</b> straight to the endpoint.', 'red') +
      K.chip('rej', 318, 316, 'Rejected on the server · database unchanged', 'red') +
      K.moral('moral', 'Server Actions are public endpoints: authenticate and validate inside them'),
    steps: K.steps(R6, [
      [[19, 20, 21, 22, 23, 24], 'The tasks page is a Server Component with a plain <b>form</b>. Its <b>action</b> is a function, not a URL.', 3600, 'br'],
      [[0, 1, 6], "<b>'use server'</b> marks addTask as a <b>Server Action</b>: it always runs on the server, even when called from the browser.", 3800, 'ep'],
      [[21, 23], 'Aiko types "Buy rice" and submits. The form posts the <b>FormData</b>, and the button shows <b>Saving…</b> through useFormStatus.', 3800, 'pk'],
      [[7, 8], 'First line of defence: is there a <b>session</b>? An action is reachable by anyone who can send a request.', 3400, 'c0'],
      [[10, 11], 'Then <b>validate</b> on the server. maxLength in the HTML helps users, but it is not security.', 3400, 'c1'],
      [[13, 14, 15], 'The action writes to the database directly. No API route, no fetch code, no JSON parsing.', 3400, 'd2'],
      [[16], '<b>revalidatePath(\'/tasks\')</b> tells Next.js the list is out of date, so the page re-renders with the new task.', 3800, 't2'],
      [[11], 'A direct POST with an empty title fails the check, so nothing is saved. Without that check it would have been stored.', 3800, 'rej'],
      [[6, 7, 8, 9, 10, 11], 'Server Actions remove a lot of plumbing, but each one is a public endpoint. Check who is calling and what they sent.', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'nx-data-fetching': {
      facts: [['Async Server Component', 'A component declared async that awaits data while rendering on the server'], ['Waterfall', 'Requests that run one after another although they could run together'],
        ['Promise.all', 'Starts several promises and waits until all are done'], ['cache() from React', 'Memoizes a function for one server render, so repeated calls share one result']],
      pitfalls: ['Awaiting independent calls one by one. The page waits for the sum instead of the slowest.',
        'Calling your own Route Handler from a Server Component. You can call the data function directly.',
        'Promise.all fails if one call fails. Use Promise.allSettled when partial data is acceptable.'],
      uses: ['Dashboards that combine user, billing and usage data.', 'Product pages that load product, stock and price from different services.'],
      interview: [{ q: 'How do you avoid a data waterfall in a Server Component?', a: 'Start independent requests at the same time (Promise.all or create the promises first and await later), and stream slow parts with Suspense.' },
        { q: 'Why is it fine to call getUser() in both the layout and the page?', a: 'If it is wrapped in React cache (or uses identical fetch calls), repeated calls in one render are deduplicated into one request.' }]
    },
    'nx-caching': {
      facts: [['Static rendering', 'HTML built at build time (or after revalidation) and reused for every visitor'], ['Dynamic rendering', 'HTML rendered for each request, for example when cookies or headers are read'],
        ['revalidate', 'Seconds after which a cached page or fetch is rebuilt in the background'], ['revalidatePath / revalidateTag', 'Mark cached data stale on demand, right after it changes']],
      pitfalls: ['Assuming fetch is cached. Since Next.js 15 it is not, unless you set cache or next.revalidate.',
        'Expecting a revalidated page to update the instant the timer ends. The first visitor after the window still gets the old page.',
        'Caching personal data (cart, account) in a shared static page.'],
      uses: ['Blog and docs pages: static.', 'Price lists or rankings: revalidate every few minutes plus on-demand revalidation on change.', 'Carts and account pages: dynamic.'],
      interview: [{ q: 'What does export const revalidate = 60 do?', a: 'It makes the route static but allows it to be regenerated in the background when a request arrives more than 60 seconds after the last build of that page.' },
        { q: 'Time-based or on-demand revalidation: which one?', a: 'On demand when you know exactly when data changes (CMS publish, admin edit). Time-based as a safety net or when changes come from systems you cannot hook into.' }]
    },
    'nx-server-actions': {
      facts: [["'use server'", 'Marks functions that run only on the server and can be called from forms or Client Components'], ['FormData', 'The browser object with the submitted form fields'],
        ['useFormStatus', 'React hook for a Client Component inside a form; gives pending while it submits'], ['useActionState', 'React hook that keeps the result of an action, for example validation errors']],
      pitfalls: ['Trusting the client: an action can be called with any data. Validate every field on the server.',
        'Skipping the auth check because "the button is only shown to admins".', 'Forgetting revalidatePath or revalidateTag, so the page keeps showing old data after a save.'],
      uses: ['Create, update and delete forms in admin screens.', 'Small mutations such as "like", "add to cart" or "mark as done" from Client Components.'],
      interview: [{ q: 'Is a Server Action secure because it runs on the server?', a: 'No. It is exposed as a POST endpoint. It must authenticate the user, authorise the action and validate input like any API.' },
        { q: 'How do you show validation errors from a Server Action?', a: 'Return an error object from the action and read it with useActionState in a Client Component, or redirect with a message.' }]
    }
  });
})();
