/* Next.js track: Advanced lessons (level 'adv'). Uses the stage kit window.TNX from core.js.
 * Each lesson's R(a, k) paints the full picture of step k. Code on stage lives under a `code` key (kept in English).
 * Every class and id starts with tnextjs-. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TNX, I = K.I, svg = K.svg, esc = K.esc, P = K.P;
  var S = [];

  /* ======================= 7. Streaming with Suspense ======================= */
  var T7 = { shell: 50, product: 150, recs: 600, reviews: 900 };
  var BLOCK7 = Math.max(T7.product, T7.recs, T7.reviews);
  var CLOCK7 = [0, 50, 150, 600, 900, 900, 900, 900, 900];
  if (BLOCK7 !== 900 || CLOCK7.length !== 9 || T7.shell >= T7.product) throw new Error('nx-streaming: data');
  var SEC7 = [['hdr', 'Header and nav', 'shell', 34], ['pro', 'Product: Hinoki tea set · ¥4,800', 'product', 70], ['rec', 'You may also like…', 'recs', 60], ['rev', 'Reviews (128)', 'reviews', 70]];
  var Y7 = [76, 118, 196, 264];
  var R7 = function (a, k) {
    var $ = K.at(a), t = CLOCK7[k];
    $.on('fb fs clk', true);
    $.text('clkt', 't = ' + t + ' ms');
    SEC7.forEach(function (s, i) {
      var due = T7[s[2]];
      /* blocking: nothing until everything is ready */
      $.on('b' + s[0], t >= BLOCK7 && k !== 6);
      /* streaming: shell first, each Suspense slot fills when its data arrives */
      var err = k === 6 && s[0] === 'rec';
      $.on('s' + s[0], t >= T7.shell);
      $.cls('s' + s[0], 'tnextjs-skel', t < due && !err);
      $.tone('s' + s[0], err ? 'red' : t >= due ? 'green' : 'gray');
      $.text('s' + s[0] + 't', err ? 'Could not load recommendations · Try again' : t >= due ? s[1] : 'Loading…');
    });
    $.on('bwait', t < BLOCK7);
    $.on('berr', k === 6);
    $.on('fc0', k >= 1); $.text('fc0t', 'First content: ' + (t >= BLOCK7 ? BLOCK7 + ' ms' : '…'));
    $.on('fc1', k >= 1);
    $.on('n5', k === 5); $.on('n6', k === 6); $.on('n7', k === 7);
    $.on('moral', k >= 8);
  };
  S.push({
    level: 'adv', id: 'nx-streaming', title: 'Streaming with Suspense', pillar: 'Streaming', file: 'product/[id]/page.tsx',
    tag: 'With <b>Suspense</b> boundaries, Next.js sends the page in pieces: the shell first, then each slow part <b>as soon as its data is ready</b>.',
    code: [
      '// app/product/[id]/page.tsx',
      "import { Suspense } from 'react';",
      '',
      'export default async function Product({ params }: Props) {',
      '  const { id } = await params;',
      '  const product = await getProduct(id);  // 150 ms, needed first',
      '  return (',
      '    <>',
      '      <ProductInfo product={product} />',
      '      <Suspense fallback={<RecsSkeleton />}>',
      '        <Recommendations id={id} />      {/* 600 ms */}',
      '      </Suspense>',
      '      <Suspense fallback={<ReviewsSkeleton />}>',
      '        <Reviews id={id} />              {/* 900 ms */}',
      '      </Suspense>',
      '    </>',
      '  );',
      '}',
      '',
      '// app/product/[id]/loading.tsx · shown at once',
      'export default function Loading() {',
      '  return <PageSkeleton />;',
      '}',
      '',
      '// app/product/[id]/error.tsx · a Client Component',
      "'use client';",
      'export default function Error({ reset }: { reset: () => void }) {',
      '  return <button onClick={() => reset()}>Try again</button>;',
      '}'
    ].join('\n'),
    html: I(P + 'clk', 330, 2, '<b id="' + P + 'clkt"></b>', { w: 140, cls: 'tnextjs-url hidden', style: 'text-align:center' }) +
      I(P + 'fb', 20, 40, '<div class="tnextjs-hd">Blocking: wait for everything</div>', { w: 370, h: 302, cls: 'tnextjs-frame gray hidden' }) +
      I(P + 'fs', 410, 40, '<div class="tnextjs-hd">Streaming: send pieces</div>', { w: 370, h: 302, cls: 'tnextjs-frame blue hidden' }) +
      SEC7.map(function (s, i) {
        return I(P + 'b' + s[0], 34, Y7[i], esc(s[1]), { w: 342, h: s[3], cls: 'tnextjs-frame green hidden' }) +
          I(P + 's' + s[0], 424, Y7[i], '<span id="' + P + 's' + s[0] + 't"></span>', { w: 342, h: s[3], cls: 'tnextjs-frame gray hidden' });
      }).join('') +
      K.chip('bwait', 110, 160, 'Blank page…', 'gray') +
      I(P + 'berr', 34, 76, '<b>error.tsx</b>: Something went wrong. One failed part replaced the whole page.', { w: 342, h: 120, cls: 'tnextjs-frame red hidden' }) +
      I(P + 'fc0', 20, 350, '<span id="' + P + 'fc0t"></span>', { cls: 'chip red hidden' }) +
      K.chip('fc1', 410, 350, 'First content: ' + T7.shell + ' ms', 'green') +
      K.note('n5', 20, 390, 760, 'Each <b>Suspense</b> boundary is a point where Next.js can send HTML early. <b>loading.tsx</b> is an automatic boundary around the whole page.', 'blue') +
      K.note('n6', 20, 390, 760, 'Give risky sections their own <b>error boundary</b>: recommendations fail, the product and reviews still show.', 'red') +
      K.note('n7', 20, 390, 760, 'The status code (200) goes out with the first chunk. Decide <b>404s and redirects</b> before the streamed parts start.', 'amber') +
      K.moral('moral', 'Stream the slow parts; never make the whole page wait for its slowest query'),
    steps: K.steps(R7, [
      [[0, 3], 'The same product page, built two ways. Its parts are ready at <b>different times</b>: product 150 ms, recommendations 600 ms, reviews 900 ms.', 4000],
      [[19, 20, 21, 22], 'At <b>50 ms</b> the streaming page already shows the header and skeletons (from loading.tsx). The blocking page is still blank.', 3800, 'fc1'],
      [[4, 5, 8], 'At <b>150 ms</b> the product data arrives, and its HTML is streamed into place over the same response.', 3600, 'spro'],
      [[9, 10, 11], 'At <b>600 ms</b> recommendations fill their Suspense slot. The user can already read and buy.', 3600, 'srec'],
      [[12, 13, 14], 'At <b>900 ms</b> the reviews arrive. Only now does the blocking page show anything at all.', 3600, 'fc0'],
      [[9, 12], 'Total time is the same, but the first content came at <b>50 ms</b> instead of 900 ms. That is what users feel.', 3800, 'n5'],
      [[24, 25, 26, 27, 28], 'Errors follow boundaries too. Without one, a failing recommendation service takes down the <b>whole page</b>.', 3800, 'n6'],
      [[5], 'One catch: streaming starts with HTTP 200. Check "not found" and redirects in the part that runs <b>before</b> streaming.', 3800, 'n7'],
      [[9, 10, 11, 12, 13, 14], 'Put Suspense around anything slow or optional, and keep what users need first outside it.', 3400]
    ])
  });

  /* ======================= 8. Route Handlers and Proxy ======================= */
  var STOCK8 = { sku: 'TEA-01', stock: 12 };
  var C8 = { code: {
    q0: 'GET /api/stock?sku=' + STOCK8.sku, r0: '{"sku":"' + STOCK8.sku + '","stock":' + STOCK8.stock + '} · 200',
    q1: 'GET /api/stock', r1: '{"error":"sku required"} · 400',
    q2: 'GET /dashboard (no cookie)', r2: '307 → /login',
    q3: 'POST /api/webhook · bad sig', r3: 'bad signature · 401',
    q4: 'POST /api/webhook · valid sig', r4: '{"ok":true} · 200'
  } };
  if (C8.code.r0 !== '{"sku":"TEA-01","stock":12} · 200') throw new Error('nx-route-handlers: data');
  /* per step: [request text key, request y, target box, response key, tone] */
  var FLOW8 = [null, ['q0', 64, 'st', null], ['q0', 64, 'st', 'r0', 'green'], ['q1', 64, 'st', 'r1', 'red'],
    ['q2', 214, 'px', null], ['q2', 214, 'px', 'r2', 'amber'], ['q3', 150, 'wh', 'r3', 'red'], ['q4', 150, 'wh', 'r4', 'green'], null];
  var R8 = function (a, k) {
    var $ = K.at(a), f = FLOW8[k];
    $.on('cl st wh px db w0 w1 w2 w3', true);
    ['st', 'wh', 'px', 'db'].forEach(function (b) { $.cls(b, 'glow', !!f && f[2] === b); });
    $.wtone('w0', f && f[2] === 'st' ? 'tnextjs-blue' : '');
    $.wtone('w1', f && f[2] === 'wh' ? 'tnextjs-blue' : '');
    $.wtone('w2', f && f[2] === 'px' ? 'tnextjs-blue' : '');
    $.wtone('w3', k === 5 ? 'tnextjs-bad' : '');
    $.on('rq', !!f);
    if (f) { $.text('rq', esc(C8.code[f[0]])); $.move('rq', 186, f[1]); }
    $.on('rs', !!(f && f[3]));
    if (f && f[3]) { $.text('rs', esc(C8.code[f[3]])); $.tone('rs', f[4]); }
    $.on('rv', k === 7);
    $.on('moral', k >= 8);
  };
  S.push({
    level: 'adv', id: 'nx-route-handlers', title: 'Route Handlers and Proxy', pillar: 'Server', file: 'route.ts',
    tag: 'A <b>route.ts</b> file turns a URL into an HTTP endpoint. <b>proxy.ts</b> runs before matching requests for quick checks such as redirects.',
    code: [
      '// app/api/stock/route.ts · an HTTP endpoint',
      'export async function GET(request: Request) {',
      "  const sku = new URL(request.url).searchParams.get('sku');",
      '  if (!sku) {',
      "    return Response.json({ error: 'sku required' }, { status: 400 });",
      '  }',
      '  const stock = await getStock(sku);         // 12',
      '  return Response.json({ sku, stock });',
      '}',
      '',
      '// app/api/webhook/route.ts · called by the CMS',
      'export async function POST(request: Request) {',
      '  const body = await request.text();',
      "  const sig = request.headers.get('x-signature') ?? '';",
      '  if (!verifySignature(body, sig, process.env.WEBHOOK_SECRET!)) {',
      "    return new Response('bad signature', { status: 401 });",
      '  }',
      "  revalidatePath('/products');",
      '  return Response.json({ ok: true });',
      '}',
      '',
      '// proxy.ts · was middleware.ts before Next.js 16',
      "import { NextResponse, type NextRequest } from 'next/server';",
      'export function proxy(request: NextRequest) {',
      "  if (!request.cookies.has('session')) {",
      "    return NextResponse.redirect(new URL('/login', request.url));",
      '  }',
      '  return NextResponse.next();',
      '}',
      "export const config = { matcher: ['/dashboard/:path*'] };"
    ].join('\n'),
    html: svg(K.wire('w0', 'M 170 130 L 478 56') + K.wire('w1', 'M 170 160 L 478 166') + K.wire('w2', 'M 150 200 L 210 270') + K.wire('w3', 'M 432 296 L 478 296')) +
      I(P + 'cl', 20, 110, '<div class="tnextjs-hd">Client</div><div class="tnextjs-sub">browser, app or CMS</div>', { w: 150, h: 90, cls: 'card gray hidden' }) +
      K.box('st', 480, 24, 300, '<div class="tnextjs-hd">app/api/stock/route.ts</div><div class="tnextjs-sub">export GET</div>', 'blue') +
      K.box('wh', 480, 134, 300, '<div class="tnextjs-hd">app/api/webhook/route.ts</div><div class="tnextjs-sub">export POST · checks the signature</div>', 'purple') +
      K.box('px', 210, 258, 222, '<div class="tnextjs-hd">proxy.ts</div><div class="tnextjs-sub">only for /dashboard/*</div>', 'amber') +
      K.box('db', 480, 258, 300, '<div class="tnextjs-hd">app/dashboard/page.tsx</div><div class="tnextjs-sub">reached only with a session cookie</div>', 'green') +
      I(P + 'rq', 186, 64, '', { cls: 'chip amber hidden' }) +
      I(P + 'rs', 20, 216, '', { cls: 'chip green hidden' }) +
      K.chip('rv', 480, 222, "revalidatePath('/products') · fresh pages", 'green') +
      K.moral('moral', 'route.ts for APIs and webhooks; proxy for fast checks before the route'),
    steps: K.steps(R8, [
      [[0, 1], 'Not everything is a page. A <b>route.ts</b> file exports functions named after HTTP methods (GET, POST…) and returns a standard <b>Response</b>.', 3800],
      [[1, 2, 6], 'A mobile app asks for stock of TEA-01. The request goes straight to the GET handler.', 3400, 'st'],
      [[7], 'Response.json sends <b>{"sku":"TEA-01","stock":12}</b> with status 200. Route handlers are not cached by default.', 3600, 'rs'],
      [[3, 4, 5], 'Without a sku the handler answers <b>400</b>. Validate input as you would in any API.', 3400, 'rs'],
      [[21, 22, 23, 29], '<b>proxy.ts</b> (called middleware.ts before Next.js 16) runs <b>before</b> the route, for paths in its <b>matcher</b>.', 3800, 'px'],
      [[24, 25, 26], 'No session cookie: it redirects to /login with <b>307</b>, and the dashboard code never runs. Keep proxy logic short and fast.', 3800, 'rs'],
      [[11, 12, 13, 14, 15, 16], 'A webhook from the CMS must prove it is real. A wrong <b>signature</b> gets <b>401</b> and nothing changes.', 3800, 'rs'],
      [[17, 18], 'A valid call runs <b>revalidatePath</b>: the product pages are rebuilt with the new content on the next visit.', 3600, 'rv'],
      [[21], 'Use route handlers for APIs other systems call, and proxy for quick decisions. Your own pages do not need to call your own API.', 3800]
    ])
  });

  /* ======================= 9. Choosing a rendering strategy ======================= */
  var PAGES9 = [['Home (marketing)', 'Static', 'blue'], ['Blog post', 'Static, all slugs at build', 'blue'], ['Product page', 'Revalidate 600 s', 'green'],
    ['Search results', 'Dynamic', 'purple'], ['My account', 'Dynamic, private', 'purple'], ['Cart badge', 'Client Component', 'amber']];
  var VIEWS9 = 300000, MS9 = 80, PCOUNT9 = 200, WINDOW9 = 600;
  var DYN9 = VIEWS9 * MS9 / 1000;
  var REB9 = PCOUNT9 * (86400 / WINDOW9);
  var ISR9 = REB9 * MS9 / 1000;
  var SAVE9 = Math.round((1 - ISR9 / DYN9) * 100);
  if (DYN9 !== 24000 || REB9 !== 28800 || ISR9 !== 2304 || SAVE9 !== 90) throw new Error('nx-rendering-choice: data');
  var fmt9 = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var SHOW9 = [99, 1, 2, 3, 4, 5, 5];
  var R9 = function (a, k) {
    var $ = K.at(a);
    $.on('qs', true);
    PAGES9.forEach(function (p, i) {
      $.on('p' + i, true);
      var set = k >= SHOW9[i + 1];
      $.text('p' + i + 'v', set ? esc(p[1]) : '?');
      $.tone('p' + i, set ? p[2] : 'gray');
      $.cls('p' + i, 'tnextjs-hot', (k === i + 1 && i < 4) || (k === 5 && i >= 4) || (k >= 6 && k <= 7 && i === 2));
    });
    $.on('c0', k >= 6); $.bar('c0', k >= 6 ? 1 : 0);
    $.on('c1', k >= 7); $.bar('c1', k >= 7 ? ISR9 / DYN9 : 0);
    $.on('sv', k >= 7);
    $.on('moral', k >= 8);
  };
  S.push({
    level: 'adv', id: 'nx-rendering-choice', title: 'Choosing a Rendering Strategy', pillar: 'Trade-offs', file: 'strategy.ts',
    tag: 'Each route can render differently. Ask: is it the <b>same for everyone</b>, how <b>old</b> may it be, does it read the <b>request</b>? Then check the cost.',
    code: [
      '// Which rendering fits a page? Ask three questions.',
      'type PageNeeds = {',
      '  sameForEveryone: boolean;   // no cookies, no user data',
      '  maxAgeSec: number | null;   // null = never changes',
      '  readsRequest: boolean;      // search params, headers',
      '};',
      '',
      'function choose(p: PageNeeds): string {',
      "  if (p.readsRequest || !p.sameForEveryone) return 'dynamic';",
      "  if (p.maxAgeSec === null) return 'static';",
      '  return `revalidate ${p.maxAgeSec}`;',
      '}',
      '',
      '// app/blog/[slug]/page.tsx · build every post at build time',
      'export async function generateStaticParams() {',
      '  const posts = await getAllPosts();',
      '  return posts.map((p) => ({ slug: p.slug }));',
      '}',
      '',
      '// cost check for the product page (80 ms per render)',
      'const VIEWS = 300_000, MS = 80;',
      'const dynamicSec = (VIEWS * MS) / 1000;          // 24,000',
      'const PAGES = 200, WINDOW = 600;',
      'const maxRebuilds = PAGES * (86_400 / WINDOW);   // 28,800',
      'const isrSec = (maxRebuilds * MS) / 1000;        // ≤ 2,304'
    ].join('\n'),
    html: PAGES9.map(function (p, i) { return K.row('p' + i, 20, 20 + i * 44, 440, '<b>' + esc(p[0]) + '</b>', '?', 'gray', 'height:36px'); }).join('') +
      K.box('qs', 490, 20, 290, '<div class="tnextjs-hd">Three questions</div><div class="tnextjs-sub">1. Same HTML for every visitor?</div>' +
        '<div class="tnextjs-sub">2. How old may the data be?</div><div class="tnextjs-sub">3. Does it read cookies, headers or search?</div>', 'gray') +
      K.bar('c0', 490, 170, 290, 'Product page, dynamic: ' + fmt9(DYN9) + ' s of rendering a day', 'red') +
      K.bar('c1', 490, 236, 290, 'Revalidate 600 s: at most ' + fmt9(ISR9) + ' s a day', 'green') +
      K.chip('sv', 490, 300, 'About ' + SAVE9 + '% less server work', 'green') +
      K.moral('moral', 'Choose per route: as static as the data allows, as dynamic as it needs'),
    steps: K.steps(R9, [
      [[0, 1, 2, 3, 4, 5], 'A shop has very different pages. Three questions decide how each one should render.', 3400, 'qs'],
      [[9], 'The marketing home page is the same for everyone and rarely changes: <b>static</b>. It is served as a file from a CDN.', 3600, 'p0'],
      [[13, 14, 15, 16, 17], 'Blog posts are static too. <b>generateStaticParams</b> lists every slug so all posts are built ahead of time.', 3800, 'p1'],
      [[10], 'Product pages are the same for everyone, but prices change. <b>Revalidate every 600 s</b>, plus on-demand revalidation when an editor saves.', 4000, 'p2'],
      [[8], 'Search results depend on the query string, so they are <b>dynamic</b>: rendered per request.', 3400, 'p3'],
      [[8], 'Account pages show personal data: dynamic, and never stored in a shared cache. A cart badge can be a small <b>Client Component</b> inside a static page.', 4200, 'p5'],
      [[19, 20, 21], 'Now the cost. Rendering each of 300,000 product views for 80 ms is <b>24,000 s</b> of server time a day.', 3800, 'c0'],
      [[22, 23, 24], 'With revalidate 600 s, 200 pages can be rebuilt at most 144 times a day each: <b>≤ 2,304 s</b>, about 90% less.', 4000, 'sv'],
      [[7, 8, 9, 10, 11], 'There is no single right mode for a whole app. Decide route by route, and write the reason down.', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'nx-streaming': {
      facts: [['Streaming', 'Sending HTML in chunks over one response as parts become ready'], ['Suspense', 'React boundary with a fallback shown until its children are ready'],
        ['loading.tsx', 'File convention that wraps a route segment in a Suspense boundary'], ['error.tsx', 'File convention for an error boundary around a route segment; must be a Client Component']],
      pitfalls: ['Awaiting slow data at the top of the page, which blocks everything below. Move the await into a child inside Suspense.',
        'One giant Suspense boundary around the whole page: it streams nothing useful.', 'Skeletons that differ in size from the real content, so the layout jumps when it arrives.'],
      uses: ['Product pages with slow reviews or recommendation services.', 'Dashboards where each widget comes from a different backend.'],
      interview: [{ q: 'What does streaming improve and what does it not?', a: 'It improves time to first content and lets users start reading earlier. It does not make the slowest query faster; total time stays the same.' },
        { q: 'How do you stop one failing widget from breaking the page?', a: 'Wrap it in its own error boundary (with its Suspense boundary), so only that section shows a fallback.' }]
    },
    'nx-route-handlers': {
      facts: [['route.ts', 'File that exports GET, POST, PUT, PATCH, DELETE… handlers for a URL'], ['Response.json()', 'Web standard helper that returns a JSON response'],
        ['proxy.ts', 'Runs before routes for matched paths; named middleware.ts before Next.js 16'], ['matcher', 'Config that limits which paths the proxy runs for']],
      pitfalls: ['A route.ts and a page.tsx in the same folder: they conflict.', 'Heavy work (database queries, big libraries) in the proxy, which runs on many requests.',
        'Webhooks without signature checks: anyone could trigger revalidation or writes.'],
      uses: ['APIs for a mobile app, webhooks from payment or CMS services, file downloads.', 'Proxy for auth redirects, locale redirects and adding security headers.'],
      interview: [{ q: 'When do you use a Route Handler instead of a Server Action?', a: 'When something other than your own UI calls it: mobile apps, webhooks, third parties, or when you need full control of the HTTP method and response.' },
        { q: 'Why keep the proxy small?', a: 'It runs before every matched request, so slow work there delays every page. Do quick checks only and leave real authorisation to the route or data layer too.' }]
    },
    'nx-rendering-choice': {
      facts: [['generateStaticParams', 'Returns the params of a dynamic route to build at build time'], ['Static by default', 'Next.js prerenders a route unless it uses request data or uncached fetches'],
        ['Partial Prerendering', 'A static shell with dynamic holes streamed in; check the docs for its status in your version'], ['CDN', 'Servers near users that serve static files and cached pages']],
      pitfalls: ['Making the root layout dynamic (for example reading cookies there), which makes every page dynamic.',
        'Putting personal data in a static or revalidated page.', 'Choosing dynamic "to be safe" and paying for rendering that a cache could serve.'],
      uses: ['Planning a new site: write a table of routes, freshness needs and expected traffic.', 'Cutting server cost by moving high-traffic pages from dynamic to revalidated.'],
      interview: [{ q: 'A page is the same for everyone but prices change a few times a day. How would you render it?', a: 'Statically with revalidation (for example 600 s) and on-demand revalidation when prices are saved, so it is fast, cheap and correct right after changes.' },
        { q: 'What accidentally makes a route dynamic?', a: 'Reading cookies, headers or search params, uncached fetches, or doing so in a layout above the page.' }]
    }
  });
})();
