/* Next.js track: Real world lessons (level 'pro'). Uses the stage kit window.TNX from core.js.
 * Each lesson's R(a, k) paints the full picture of step k. Code on stage lives under a `code` key (kept in English).
 * Every class and id starts with tnextjs-. People, companies, incidents and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TNX, I = K.I, svg = K.svg, esc = K.esc, P = K.P;
  var S = [];

  /* ======================= 10. Deploying: platform, Node server or static export ======================= */
  var ROUTES10 = { code: [['○', '/'], ['○', '/about'], ['●', '/blog/[slug]'], ['ƒ', '/booking'], ['ƒ', '/api/pay']] };
  var FEAT10 = ['Dynamic rendering', 'Revalidation (ISR)', 'Server Actions', 'proxy.ts', 'Image optimisation', 'Plain file hosting'];
  var COLS10 = [['Platform', [1, 1, 1, 1, 1, 0]], ['Node server', [1, 1, 1, 1, 1, 0]], ['Static export', [0, 0, 0, 0, 0, 1]]];
  if (COLS10[2][1].reduce(function (s, v) { return s + v; }, 0) !== 1 || FEAT10.length !== 6) throw new Error('nx-deploy: data');
  var CX10 = [424, 544, 664];
  var R10 = function (a, k) {
    var $ = K.at(a);
    $.on('bo', true);
    ROUTES10.code.forEach(function (r, i) {
      $.cls('bo' + i, 'tnextjs-hot', (k === 5 && i <= 2) || (k === 6 && i >= 3));
      $.cls('bo' + i, 'tnextjs-off', k === 5 && i > 2);
    });
    FEAT10.forEach(function (f, i) { $.on('f' + i, k >= 1); });
    COLS10.forEach(function (c, j) {
      $.on('h' + j, k >= 1 + j);
      $.cls('h' + j, 'glow', (k === 5 && j === 2) || (k === 6 && j === 1));
      c[1].forEach(function (v, i) {
        $.on('x' + j + i, k >= 1 + j);
        $.cls('x' + j + i, 'tnextjs-bad', k === 4 && j === 2 && !v);
      });
    });
    $.on('ca', k === 5); $.on('cb', k === 6); $.on('cc', k === 7);
    $.on('moral', k >= 8);
  };
  S.push({
    level: 'pro', id: 'nx-deploy', title: 'Deploying: Server or Static Files', pillar: 'Deploy', file: 'next.config.ts',
    tag: 'The same Next.js code can run on a <b>managed platform</b>, your own <b>Node server</b>, or as <b>static files</b>. What your routes use decides which one fits.',
    code: [
      '// next.config.ts · Kumo Travel marketing site (fictional)',
      "import type { NextConfig } from 'next';",
      'const config: NextConfig = {',
      "  output: 'export',          // writes out/ (HTML, CSS, JS)",
      "  basePath: '/kumo-site',    // served from <user>.github.io/kumo-site",
      '  images: { unoptimized: true },',
      '  trailingSlash: true,',
      '};',
      'export default config;',
      '',
      '// next.config.ts · booking app → Node server in Docker',
      'const bookingConfig: NextConfig = {',
      "  output: 'standalone',      // .next/standalone/server.js",
      '};',
      '',
      '// Dockerfile (last stage)',
      '// COPY .next/standalone ./',
      '// COPY .next/static ./.next/static',
      '// COPY public ./public',
      '// CMD ["node", "server.js"]',
      '',
      '// next build prints a symbol per route:',
      '// ○ static   ● static with generateStaticParams',
      '// ƒ dynamic, rendered on demand on a server'
    ].join('\n'),
    html: K.box('bo', 20, 20, 230, '<div class="tnextjs-hd">next build</div>' +
      ROUTES10.code.map(function (r, i) { return '<div class="tnextjs-row gray" id="' + P + 'bo' + i + '" style="margin-top:5px"><span>' + esc(r[0] + '  ' + r[1]) + '</span></div>'; }).join(''), 'gray') +
      FEAT10.map(function (f, i) { return I(P + 'f' + i, 270, 64 + i * 36, esc(f), { w: 150, cls: 'label hidden', style: 'white-space:normal;line-height:1.2' }); }).join('') +
      COLS10.map(function (c, j) {
        return I(P + 'h' + j, CX10[j] - 6, 22, esc(c[0]), { w: 114, cls: 'chip hidden ' + ['blue', 'green', 'amber'][j], style: 'justify-content:center;font-size:11.5px;padding:6px 4px' }) +
          c[1].map(function (v, i) { return I(P + 'x' + j + i, CX10[j] + 30, 60 + i * 36, v ? '✓' : '✗', { w: 40, cls: 'tnextjs-row hidden ' + (v ? 'green' : 'red'), style: 'justify-content:center' }); }).join('');
      }).join('') +
      K.note('ca', 20, 290, 760, '<b>Kumo Travel site:</b> every route is ○ or ●, so a static export works. The out/ folder goes to GitHub Pages; <b>basePath</b> matches the repository path.', 'amber') +
      K.note('cb', 20, 290, 760, '<b>Booking app:</b> ƒ routes, Server Actions and a login. Build with <b>standalone</b>, run the Docker image in a Tokyo region close to Japanese users.', 'green') +
      K.note('cc', 20, 290, 760, 'Running <b>several Node instances</b>? Each keeps its own cache by default. Configure a shared <b>cacheHandler</b> so revalidation reaches all of them.', 'purple') +
      K.moral('moral', 'Read the build output first: ○ and ● can be files, ƒ needs a server'),
    steps: K.steps(R10, [
      [[21, 22, 23], '<b>next build</b> marks each route: ○ static, ● static from generateStaticParams, ƒ dynamic. That list decides where the app can run.', 4000, 'bo'],
      [[0], 'A <b>managed platform</b> runs everything for you: dynamic pages, revalidation, Server Actions, proxy, image optimisation.', 3600, 'h0'],
      [[10, 11, 12, 13, 15, 16, 17, 18, 19], 'Your own <b>Node server</b> supports the same features. output: \'standalone\' gives a small server.js to put in a Docker image.', 3800, 'h1'],
      [[0, 1, 2, 3, 8], "output: 'export' writes plain <b>HTML, CSS and JS</b> to out/. Any file host can serve it, with no server at all.", 3800, 'h2'],
      [[3, 5], 'The price: no server means no dynamic rendering, no revalidation, no Server Actions, no proxy, and images must be unoptimised or use a custom loader.', 4200, 'h2'],
      [[3, 4, 6], 'Kumo Travel\'s marketing site has only ○ and ● routes. Static export to GitHub Pages: free, fast, nothing to patch.', 3800, 'ca'],
      [[10, 11, 12], 'Its booking app has ƒ routes and actions, so it needs a server: standalone in Docker, in a Tokyo region for low latency.', 3800, 'cb'],
      [[12], 'Scaling out has a catch: with several instances, cached pages live per instance unless you configure a shared cache.', 3800, 'cc'],
      [[21, 22, 23], 'Choose hosting from what the routes need, not the other way round, and re-check the build output when features are added.', 3600]
    ])
  });

  /* ======================= 11. Incident: stale sale prices ======================= */
  var INC11 = { gen: 9 * 60 + 40, sale: 10 * 60, fix: 10 * 60 + 31, reval: 60, perHour: 540, oldYen: 3980, saleYen: 2980 };
  var WRONG11 = INC11.fix - INC11.sale;
  var ORD11 = Math.round(INC11.perHour * WRONG11 / 60);
  var REF11 = ORD11 * (INC11.oldYen - INC11.saleYen);
  var AUTO11 = INC11.gen + INC11.reval;              /* first rebuild the timer would allow */
  if (WRONG11 !== 31 || ORD11 !== 279 || REF11 !== 279000 || AUTO11 !== 640) throw new Error('nx-stale-prices: data');
  var X11 = function (m) { return 60 + Math.round((m - 570) * 7.6); };
  var hm = function (m) { return (m < 600 ? '0' : '') + Math.floor(m / 60) + ':' + (m % 60 < 10 ? '0' : '') + (m % 60); };
  var yen = function (n) { return '¥' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var R11 = function (a, k) {
    var $ = K.at(a);
    $.on('ax tk0 tk1 tk2 tk3 tk4 tk5 tk6 g gm gc', true);
    $.on('sm sc', k >= 1);
    $.on('sns', k === 2);
    $.on('win wc am', k === 3);
    $.on('imp', k >= 4);
    $.on('fm fc', k >= 4);
    $.css('g', 'width', (k >= 4 ? X11(INC11.fix) - X11(INC11.gen) : X11(AUTO11) - X11(INC11.gen)) + 'px');
    $.tone('g', k >= 1 ? 'red' : 'gray');
    $.on('n', k >= 5);
    $.on('pf', k === 6); $.on('pm', k === 7);
    $.on('moral', k >= 8);
  };
  S.push({
    level: 'pro', id: 'nx-stale-prices', title: 'Incident: Stale Sale Prices', pillar: 'Incident', file: 'postmortem.ts',
    tag: 'A time sale starts at 10:00, but the cached page keeps the <b>old price</b>. A real-style incident: timeline, impact, hotfix and the <b>permanent fix</b>.',
    code: [
      '// Hanabi Market (fictional) · postmortem notes as code',
      '// app/sale/page.tsx · BEFORE',
      'export const revalidate = 3600;          // 1 hour',
      '',
      '// timeline (minutes after midnight, JST)',
      'const GEN = 9 * 60 + 40;                // page built 09:40',
      'const SALE = 10 * 60;                   // prices drop 10:00',
      'const FIX = 10 * 60 + 31;               // manual revalidate 10:31',
      'const wrongMin = FIX - SALE;            // 31',
      'const orders = Math.round(540 * wrongMin / 60);  // 279',
      'const refundYen = orders * (3980 - 2980);         // 279,000',
      '',
      '// AFTER · the CMS calls this when prices are published',
      '// app/api/revalidate/route.ts',
      'export async function POST(request: Request) {',
      '  if (!(await isValidSignature(request))) {',
      "    return new Response('unauthorized', { status: 401 });",
      '  }',
      "  revalidatePath('/sale');",
      "  revalidatePath('/products/[id]', 'page');",
      '  return Response.json({ revalidated: true });',
      '}',
      '',
      '// app/sale/page.tsx · AFTER: only a safety net',
      'export const revalidate = 300;'
    ].join('\n'),
    html: K.axis('ax', 60, 150, 690) +
      [570, 585, 600, 615, 630, 645, 660].map(function (m, i) { return K.tick('tk' + i, X11(m), 158, hm(m)); }).join('') +
      I(P + 'g', X11(INC11.gen), 100, 'Cached page: ' + yen(INC11.oldYen), { w: X11(AUTO11) - X11(INC11.gen), cls: 'tnextjs-seg gray hidden' }) +
      K.mark('gm', X11(INC11.gen), 60, 90, 'blue') + K.chip('gc', X11(INC11.gen) - 50, 30, 'Built ' + hm(INC11.gen), 'blue') +
      K.mark('sm', X11(INC11.sale), 60, 90, 'red') + K.chip('sc', X11(INC11.sale) + 10, 60, 'Sale ' + hm(INC11.sale) + ': ' + yen(INC11.saleYen), 'red') +
      K.mark('fm', X11(INC11.fix), 60, 90, 'green') + K.chip('fc', X11(INC11.fix) + 8, 30, 'Hotfix ' + hm(INC11.fix), 'green') +
      I(P + 'n', X11(INC11.fix), 100, 'New page: ' + yen(INC11.saleYen), { w: X11(660) - X11(INC11.fix), cls: 'tnextjs-seg green hidden' }) +
      K.note('sns', 20, 196, 760, 'Social media, 10:05: "The sale page still shows ' + yen(INC11.oldYen) + '!" Customers who buy now <b>pay the old price</b>.', 'red') +
      K.mark('am', X11(AUTO11), 60, 90, 'amber') +
      K.chip('wc', X11(AUTO11) + 8, 60, 'Timer allows a rebuild: ' + hm(AUTO11), 'amber') +
      K.note('win', 20, 196, 760, '<b>Cause:</b> revalidate = 3600. The page built at 09:40 counts as fresh until 10:40, and even then the first visitor gets the old copy.', 'amber') +
      K.box('imp', 20, 196, 250, '<div class="tnextjs-hd">Impact</div><div class="field"><i>Wrong price</i><b>' + WRONG11 + ' min</b></div>' +
        '<div class="field"><i>Orders</i><b>' + ORD11 + '</b></div><div class="field"><i>Refunds</i><b>' + yen(REF11) + '</b></div>', 'red') +
      K.note('pf', 290, 196, 490, '<b>Permanent fix:</b> publishing prices in the CMS calls a signed webhook that runs <b>revalidatePath</b>. New prices are live in seconds. revalidate = 300 stays only as a safety net.', 'green') +
      K.note('pm', 290, 196, 490, '<b>Postmortem actions:</b> a check every 5 min compares the price on the page with the API; a runbook for manual revalidation; a sale rehearsal on staging. Blameless: fix the system, not the person.', 'blue') +
      K.moral('moral', 'If a change must be visible at once, revalidate when it happens'),
    steps: K.steps(R11, [
      [[1, 2, 5], 'Hanabi Market\'s sale page is static with <b>revalidate = 3600</b>. It was last built at <b>09:40</b> with the normal price ¥3,980.', 3800, 'gc'],
      [[6], 'At <b>10:00</b> the time sale starts and the database price drops to <b>¥2,980</b>. The cached page knows nothing about it.', 3600, 'sc'],
      [[6], 'Customers see adverts for ¥2,980 but the page says ¥3,980. Complaints start on social media within minutes.', 3600, 'sns'],
      [[2], 'Cause: a 1-hour window. The timer would not allow a rebuild before <b>10:40</b>, and the first visitor after that still gets the stale page.', 4000, 'wc'],
      [[7, 8, 9, 10], 'The on-call engineer revalidates by hand at <b>10:31</b>. Wrong price for 31 min: 279 orders, <b>¥279,000</b> to refund.', 4000, 'imp'],
      [[7], 'After the hotfix the next visitor triggers a fresh page. The incident is over, but it will happen again at the next sale.', 3600, 'n'],
      [[12, 13, 14, 15, 16, 17, 18, 19, 20, 21], 'Permanent fix: the CMS calls a <b>signed webhook</b> on publish, and the route revalidates the sale and product pages in seconds.', 4000, 'pf'],
      [[23, 24], 'The postmortem adds a price check, a runbook and a rehearsal before big sales. It looks at the system, not at who made the mistake.', 3800, 'pm'],
      [[18, 19], 'Time-based revalidation is a safety net. When you know the moment data changes, revalidate at that moment.', 3400]
    ])
  });

  /* ======================= 12. A bilingual site for the Japan market ======================= */
  var BASE12 = 1800, TAX12 = 0.1;
  var PRICE12 = Math.round(BASE12 * (1 + TAX12));
  var PRICE12S = String(PRICE12).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  /* what Intl.DateTimeFormat gives for 2026-12-25 with dateStyle 'medium' in ja-JP and en-US */
  var DJA12 = '2026/12/25', DEN12 = 'Dec 25, 2026';
  if (PRICE12 !== 1980 || PRICE12S !== '1,980') throw new Error('nx-japan-site: data');
  var C12 = { code: {
    rows: ['app/[lang]/layout.tsx', 'app/[lang]/page.tsx', 'dictionaries/ja.json', 'dictionaries/en.json', 'proxy.ts'],
    req: 'GET /  ·  Accept-Language: ja,en;q=0.8', red: '307 → /ja',
    hja: '新着の本', hen: 'New books', pja: PRICE12S + '円（税込）', pen: '¥' + PRICE12S + ' (tax incl.)',
    lja: '<html lang="ja">', len: '<html lang="en">'
  } };
  var R12 = function (a, k) {
    var $ = K.at(a);
    C12.code.rows.forEach(function (r, i) {
      $.on('r' + i, true);
      $.cls('r' + i, 'tnextjs-hot', (k === 0 && i === 0) || (k === 1 && i === 4) || (k === 2 && (i === 2 || i === 3)));
    });
    $.on('sp', k === 0);
    $.on('vj ve', true);
    $.on('rq', k === 1);
    $.cls('vj', 'glow', k === 1);
    $.text('vjh', k >= 2 ? C12.code.hja : '…'); $.text('veh', k >= 2 ? C12.code.hen : '…');
    $.text('vjl', esc(k >= 3 ? C12.code.lja : '')); $.text('vel', esc(k >= 3 ? C12.code.len : ''));
    $.text('vjp', k >= 4 ? C12.code.pja : ''); $.text('vep', k >= 4 ? esc(C12.code.pen) : '');
    $.text('vjd', k >= 5 ? DJA12 : ''); $.text('ved', k >= 5 ? DEN12 : '');
    $.on('n3', k === 3); $.on('n4', k === 4); $.on('n6', k === 6); $.on('n7', k === 7);
    $.on('moral', k >= 8);
  };
  var view12 = function (id, x, y, tag, tone) {
    return I(P + id, x, y, '<div class="tnextjs-hd">' + tag + ' <span id="' + P + id + 'l" class="tnextjs-sub"></span></div>' +
      '<div style="font:700 17px/1.3 var(--sans)" id="' + P + id + 'h"></div>' +
      '<div class="tnextjs-sub" id="' + P + id + 'p"></div><div class="tnextjs-sub" id="' + P + id + 'd"></div>', { w: 360, h: 120, cls: 'tnextjs-frame ' + tone + ' hidden' });
  };
  S.push({
    level: 'pro', id: 'nx-japan-site', title: 'A Bilingual Site for Japan', pillar: 'Japan market', file: 'app/[lang]/layout.tsx',
    tag: 'A Japanese and English shop: a <b>[lang]</b> segment, dictionaries, the right <b>html lang</b>, tax-included prices and local date formats.',
    code: [
      '// app/[lang]/layout.tsx · Kumo Books, ja + en',
      "const LANGS = ['ja', 'en'] as const;",
      'type Lang = (typeof LANGS)[number];',
      '',
      'export function generateStaticParams() {',
      '  return LANGS.map((lang) => ({ lang }));   // /ja and /en',
      '}',
      '',
      'export default async function Layout({ children, params }: {',
      '  children: React.ReactNode; params: Promise<{ lang: string }>;',
      '}) {',
      '  const { lang } = await params;',
      '  return <html lang={lang}><body>{children}</body></html>;',
      '}',
      '',
      'export const metadata = {',
      "  alternates: { languages: { ja: '/ja', en: '/en' } },",
      '};',
      '',
      '// proxy.ts · "/" → best language from Accept-Language',
      '// "ja,en;q=0.8" → redirect to /ja',
      '',
      '// lib/format.ts · prices shown tax-included in Japan',
      'const TAX = 0.1;',
      'const withTax = (yen: number) => Math.round(yen * (1 + TAX));',
      "new Intl.NumberFormat('ja-JP').format(withTax(1800)) + '円（税込）';",
      '//  → "1,980円（税込）"',
      "new Intl.DateTimeFormat('ja-JP', { dateStyle: 'medium' })",
      '  .format(new Date(2026, 11, 25));          // "2026/12/25"',
      '',
      '// dictionaries/ja.json → { "newBooks": "新着の本" }',
      'const dict = await getDictionary(lang as Lang);',
      '<h1>{dict.newBooks}</h1>'
    ].join('\n'),
    html: C12.code.rows.map(function (r, i) { return K.row('r' + i, 20, 20 + i * 38, 360, esc(r), '', 'blue'); }).join('') +
      view12('vj', 420, 20, '/ja', 'red') + view12('ve', 420, 160, '/en', 'blue') +
      K.note('sp', 20, 220, 360, '<b>generateStaticParams</b> returns ja and en, so both language trees are built as static pages.', 'blue') +
      I(P + 'rq', 20, 220, '<div class="tnextjs-code">' + esc(C12.code.req) + '</div><div class="tnextjs-hd" style="margin-top:6px">' + esc(C12.code.red) + '</div>', { w: 360, cls: 'tnextjs-note amber hidden' }) +
      K.note('n3', 20, 300, 760, 'Set <b>html lang</b> per language: screen readers, fonts and line breaking depend on it. <b>alternates</b> adds hreflang links so search engines show the right version.', 'purple') +
      K.note('n4', 20, 300, 760, 'Consumer prices in Japan are generally shown <b>including consumption tax</b> (standard rate 10%). This is general information: check the official source for your case.', 'red') +
      K.note('n6', 20, 300, 760, 'Japanese fonts are much larger than Latin ones. Load them with <b>next/font</b> (self-hosted, no layout shift) and only the weights you use.', 'amber') +
      K.note('n7', 20, 300, 760, 'Most users are in Japan, so host the server and cache <b>near them</b> (a Tokyo or Osaka region) and measure response times from Japan.', 'green') +
      K.moral('moral', 'Localise the route, the language tag, the numbers and the hosting, not just the words'),
    steps: K.steps(R12, [
      [[0, 1, 2, 3, 4, 5, 6], 'Put the language in the URL with a <b>[lang]</b> segment. generateStaticParams builds <b>/ja</b> and <b>/en</b> ahead of time.', 3800, 'sp'],
      [[19, 20], 'A visitor opens <b>/</b> with a Japanese browser. proxy.ts reads Accept-Language and redirects to <b>/ja</b>.', 3800, 'rq'],
      [[30, 31, 32], 'Text comes from a <b>dictionary</b> per language, loaded on the server, so no translation files are sent to the browser.', 3800, 'vj'],
      [[8, 9, 10, 11, 12, 15, 16, 17], 'Each tree renders its own <b>html lang</b>, and alternates tells search engines which URL is which language.', 3800, 'n3'],
      [[22, 23, 24, 25, 26], 'Prices: ¥1,800 plus 10% tax is shown as <b>1,980円（税込）</b>. Format numbers with Intl, never by hand.', 4000, 'n4'],
      [[27, 28], 'Dates follow the locale too: <b>2026/12/25</b> in Japanese, <b>Dec 25, 2026</b> in English, from the same Date.', 3600, 'vjd'],
      [[12], 'Fonts are a hidden cost of Japanese sites. next/font self-hosts them and avoids text jumping when they load.', 3600, 'n6'],
      [[0], 'Finally, hosting: users in Japan get faster pages from a server and cache in Japan.', 3400, 'n7'],
      [[0, 4, 5], 'A good Japanese site is more than translated strings: URLs, html lang, prices, dates, fonts and hosting all change.', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'nx-deploy': {
      facts: [["output: 'export'", 'Builds static HTML, CSS and JS into out/ for any file host'], ["output: 'standalone'", 'Builds a minimal Node server (server.js) with only the needed dependencies'],
        ['basePath', 'URL prefix when the app is not served from the domain root, for example a GitHub Pages project site'], ['cacheHandler', 'next.config option to store the cache somewhere shared across instances']],
      pitfalls: ['Choosing static export, then adding a Server Action or revalidate: the build fails or the feature is missing.',
        'Forgetting to copy public/ and .next/static into a standalone Docker image.', 'Running several instances with the default per-instance cache and wondering why some users see old pages.'],
      uses: ['Documentation, portfolios and marketing sites as static exports.', 'Apps with logins and payments on a platform or in containers (ECS, Cloud Run, Kubernetes).'],
      interview: [{ q: 'What does a Next.js static export lose?', a: 'Everything that needs a server at request time: dynamic rendering, revalidation, Server Actions, proxy, cookies and headers, and the default image optimiser.' },
        { q: 'Why might you self-host instead of using a platform?', a: 'Data residency or company rules, existing cloud contracts, cost at scale, or a need to run next to other services. You then own scaling, caching and updates.' }]
    },
    'nx-stale-prices': {
      facts: [['On-demand revalidation', 'revalidatePath or revalidateTag called when data changes'], ['Webhook', 'An HTTP call from another system (here the CMS) when something happens'],
        ['Synthetic check', 'A scheduled script that loads a page like a user and checks the result'], ['Blameless postmortem', 'A review that looks for system causes, not someone to blame']],
      pitfalls: ['Using a long revalidate for data with known change times (sales, launches).', 'Webhook endpoints without a signature check.',
        'Fixing by hand and closing the ticket, so the same incident happens at the next sale.'],
      uses: ['Time sales and campaign launches on shopping sites.', 'News and stock or ticket availability pages that must update quickly.'],
      interview: [{ q: 'Prices on a cached page were wrong after a sale started. How would you fix it for good?', a: 'Trigger revalidation from the system that changes the prices (signed webhook to a route that calls revalidatePath or revalidateTag), keep a short time-based revalidate as a safety net, and add a check that compares page and API prices.' },
        { q: 'What goes into an incident postmortem?', a: 'Timeline, impact in numbers, root cause, what went well and badly, and owned action items with dates. No blame on individuals.' }]
    },
    'nx-japan-site': {
      facts: [['[lang] segment', 'Dynamic route segment holding the locale, such as /ja or /en'], ['hreflang', 'Links that tell search engines which URL serves which language'],
        ['Tax-included display', 'In Japan, consumer prices are generally shown including consumption tax; check the official source'], ['Intl', 'Built-in JavaScript API for locale-aware numbers, currencies and dates']],
      pitfalls: ['Translating strings but leaving html lang="en", which hurts accessibility and font selection.', 'Building prices or dates with string concatenation instead of Intl.',
        'Loading every weight of a Japanese font and adding megabytes to each page.'],
      uses: ['Japanese companies that also sell to overseas customers.', 'Foreign companies entering the Japan market with a localised site.'],
      interview: [{ q: 'How would you add Japanese and English to a Next.js App Router site?', a: 'A [lang] segment with generateStaticParams, a dictionary per locale loaded on the server, html lang set in the layout, hreflang alternates, and a proxy that redirects / based on Accept-Language or a saved preference.' },
        { q: 'What is special about prices on a Japanese shop?', a: 'They are normally displayed tax-included in yen with no decimals, for example 1,980円（税込）. Format with Intl and confirm the current rules in official sources.' }]
    }
  });
})();
