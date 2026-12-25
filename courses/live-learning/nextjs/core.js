/* Next.js track: Foundations lessons (level 'core') + the small stage kit (window.TNX) that every level uses.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k (what is shown,
 * every text, every tone), so a jump or deep link lands on exactly the same picture as playback.
 * Code shown on stage lives under a `code` key, so it stays in English in Japanese.
 * Every class and id starts with tnextjs- (CSS: core.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var TONES = 'gray blue green red amber purple';
  var P = 'tnextjs-';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var px = function (s) { return String(s).split(' ').filter(Boolean).map(function (x) { return P + x; }).join(' '); };
  var K = window.TNX = {
    I: I, svg: svg, esc: esc, px: px, P: P,
    box: function (id, x, y, w, html, tone) { return I(P + id, x, y, html, { w: w, cls: 'card ' + (tone || 'gray') + ' hidden' }); },
    chip: function (id, x, y, html, tone) { return I(P + id, x, y, html, { cls: 'chip ' + (tone || 'gray') + ' hidden' }); },
    note: function (id, x, y, w, html, tone) { return I(P + id, x, y, html, { w: w, cls: 'tnextjs-note ' + (tone || 'amber') + ' hidden' }); },
    label: function (id, x, y, html) { return I(P + id, x, y, html, { cls: 'label hidden' }); },
    moral: function (id, text) { return I(P + id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    code: function (s, dim) { return '<div class="tnextjs-code' + (dim ? ' tnextjs-dim' : '') + '">' + esc(s) + '</div>'; },
    row: function (id, x, y, w, l, r, tone, style) {
      return I(P + id, x, y, '<span>' + l + '</span><i id="' + P + id + 'v">' + (r || '') + '</i>', { w: w, cls: 'tnextjs-row ' + (tone || 'gray') + ' hidden', style: style || '' });
    },
    seg: function (id, x, y, w, html, tone) { return I(P + id, x, y, html, { w: w, cls: 'tnextjs-seg ' + (tone || 'gray') + ' hidden' }); },
    bar: function (id, x, y, w, label, tone) {
      return I(P + id, x, y, '<div class="tnextjs-bl" id="' + P + id + 'l">' + label + '</div><div class="tnextjs-bar"><i id="' + P + id + 'i"></i></div>', { w: w, cls: 'tnextjs-barw ' + (tone || 'gray') + ' hidden' });
    },
    axis: function (id, x, y, w) { return I(P + id, x, y, '', { w: w, cls: 'tnextjs-axis hidden' }); },
    tick: function (id, x, y, html) { return I(P + id, x, y, html, { cls: 'tnextjs-tick hidden' }); },
    mark: function (id, x, y, h, tone) { return I(P + id, x, y, '', { h: h, cls: 'tnextjs-mark ' + (tone || 'amber') + ' hidden' }); },
    wire: function (id, d, o) { return LL.wire(P + id, d, o); },
    /* step helpers bound to one player call; ids are given without the tnextjs- prefix */
    at: function (a) {
      return {
        on: function (ids, cond) {
          px(ids).split(' ').forEach(function (id) {
            if (!id) return;
            var e = a.el(id);
            if (e && e.tagName.toLowerCase() === 'path') { if (cond) a.add(id, 'drawn'); else a.rm(id, 'drawn'); }
            else if (cond) a.show(id); else a.hide(id);
          });
        },
        tone: function (ids, t) { a.rm(px(ids), TONES); if (t) a.add(px(ids), t); },
        cls: function (ids, c, cond) { if (cond) a.add(px(ids), c); else a.rm(px(ids), c); },
        text: function (id, html) { a.text(P + id, html); },
        css: function (id, prop, val) { a.css(P + id, prop, val); },
        move: function (id, x, y) { a.move(P + id, x, y); },
        bar: function (id, frac) { a.css(P + id + 'i', 'width', (Math.round(Math.max(0, Math.min(1, frac)) * 1000) / 10) + '%'); },
        wtone: function (ids, t) { a.rm(px(ids), 'tnextjs-ok tnextjs-bad tnextjs-blue'); if (t) a.add(px(ids), t); }
      };
    },
    steps: function (R, rows) {
      return rows.map(function (r, k) {
        return { line: r[0], say: r[1], run: function (a) { R(a, k); if (r[3]) a.flash(P + r[3]); }, wait: r[2] || 3600 };
      });
    }
  };

  var S = [];

  /* ======================= 1. What Next.js adds to React ======================= */
  var CSR1 = [50, 600, 300];          /* empty HTML, download + run JS, fetch data (ms, example) */
  var SSR1 = { fetch: 300, render: 80, hydrate: 400 };
  var CSR1_DONE = CSR1[0] + CSR1[1] + CSR1[2];
  var SSR1_HTML = SSR1.fetch + SSR1.render, SSR1_LIVE = SSR1_HTML + SSR1.hydrate;
  var GAP1 = CSR1_DONE - SSR1_HTML;
  if (CSR1_DONE !== 950 || SSR1_HTML !== 380 || SSR1_LIVE !== 780 || GAP1 !== 570) throw new Error('nx-what: data');
  var X1 = function (ms) { return 200 + Math.round(ms * 0.56); };
  var ADD1 = ['Routing from folders', 'Server rendering', 'Data fetching on the server', 'Bundling and code splitting', 'Image and font tools', 'Deploy: server or static files'];
  var R1 = function (a, k) {
    var $ = K.at(a);
    $.on('l1a l1b ax t0 t1 t2 t3 t4', true);
    $.on('c0', k >= 0); $.on('c1', k >= 1); $.on('c2 m0 m0c', k >= 2);
    $.on('s0', k >= 3); $.on('m1 m1c', k >= 4); $.on('s1 m2 m2c', k >= 5);
    $.on('gap', k >= 6);
    ADD1.forEach(function (t, i) { $.on('add' + i, k >= 7); });
    $.cls('add1 add2', 'glow', k === 7);
    $.on('moral', k >= 8);
  };
  S.push({
    level: 'core', id: 'nx-what', title: 'What Next.js Adds to React', pillar: 'Basics', file: 'app/page.tsx',
    tag: 'React builds the UI. Next.js is a <b>framework around React</b>: it renders pages <b>on the server</b>, routes by folders and ships only what each page needs.',
    code: [
      '// app/page.tsx · Kumo Books (fictional shop)',
      '// A page is a React component in a file.',
      'type Book = { id: number; title: string };',
      '',
      'async function getBooks(): Promise<Book[]> {',
      "  const res = await fetch('https://api.kumo.example/books');",
      '  return res.json();',
      '}',
      '',
      'export default async function HomePage() {',
      '  const books = await getBooks();   // on the server',
      '  return (',
      '    <main>',
      '      <h1>New this week</h1>',
      '      <ul>',
      '        {books.map((b) => <li key={b.id}>{b.title}</li>)}',
      '      </ul>',
      '    </main>',
      '  );',
      '}',
      '',
      '// Plain React, client only, would do:',
      '// useEffect(() => {',
      '//   fetch(url).then((r) => r.json()).then(setBooks);',
      '// }, []);',
      '// → empty HTML first, data after the JS runs.'
    ].join('\n'),
    html: K.label('l1a', 20, 52, '<b>Plain React</b><br>client rendering') +
      K.label('l1b', 20, 172, '<b>Next.js</b><br>server rendering') +
      K.seg('c0', X1(0), 56, X1(CSR1[0]) - X1(0), '', 'gray') +
      K.seg('c1', X1(CSR1[0]), 56, X1(CSR1[0] + CSR1[1]) - X1(CSR1[0]), 'Download and run JS', 'amber') +
      K.seg('c2', X1(CSR1[0] + CSR1[1]), 56, X1(CSR1_DONE) - X1(CSR1[0] + CSR1[1]), 'Fetch data', 'purple') +
      K.mark('m0', X1(CSR1_DONE), 40, 60, 'red') + K.chip('m0c', X1(CSR1_DONE) - 150, 98, 'Content at ' + CSR1_DONE + ' ms', 'red') +
      K.seg('s0', X1(0), 176, X1(SSR1_HTML) - X1(0), 'Server: fetch + render', 'blue') +
      K.seg('s1', X1(SSR1_HTML), 176, X1(SSR1_LIVE) - X1(SSR1_HTML), 'JS loads, hydrate', 'amber') +
      K.mark('m1', X1(SSR1_HTML), 160, 60, 'green') + K.chip('m1c', X1(SSR1_HTML) - 100, 218, 'Content at ' + SSR1_HTML + ' ms', 'green') +
      K.mark('m2', X1(SSR1_LIVE), 160, 60, 'blue') + K.chip('m2c', X1(SSR1_LIVE) - 60, 218, 'Interactive at ' + SSR1_LIVE + ' ms', 'blue') +
      K.axis('ax', 200, 262, 560) +
      [0, 250, 500, 750, 1000].map(function (ms, i) { return K.tick('t' + i, X1(ms), 270, ms + ' ms'); }).join('') +
      K.chip('gap', 20, 256, GAP1 + ' ms sooner', 'green') +
      ADD1.map(function (t, i) { return K.chip('add' + i, 20 + (i % 3) * 260, 300 + Math.floor(i / 3) * 44, t, 'blue'); }).join('') +
      K.moral('moral', 'Next.js = React + server rendering + routing + build tools'),
    steps: K.steps(R1, [
      [[21, 22, 23, 24, 25], 'A plain React app sends an <b>almost empty HTML</b> page first. The user sees nothing useful yet.', 3400, 'c0'],
      [[25], 'Next, the browser downloads and runs the <b>JavaScript bundle</b>. In this example that takes 600 ms.', 3400, 'c1'],
      [[22, 23, 24], 'Only then can the page <b>fetch its data</b>. The books appear at <b>950 ms</b>.', 3600, 'm0c'],
      [[9, 10], 'In Next.js the page component runs <b>on the server</b>. It fetches the books there and renders HTML.', 3600, 's0'],
      [[11, 12, 13, 14, 15, 16, 17, 18], 'The browser receives HTML that <b>already contains the books</b>: content at <b>380 ms</b>.', 3600, 'm1c'],
      [[9], 'The JavaScript still loads and <b>hydrates</b> the page (attaches click handlers). It is interactive at 780 ms.', 3800, 'm2c'],
      [[0, 1], 'Same data, same components, but the user sees content <b>570 ms sooner</b>, and search engines get real HTML.', 3600, 'gap'],
      [[0], 'Server rendering is one part. Next.js also gives you <b>routing</b>, <b>data fetching</b>, bundling, image and font tools and deployment options.', 4000],
      [[9, 10], 'Think of it this way: you still write React components; Next.js decides <b>where and when</b> they run.', 3600]
    ])
  });

  /* ======================= 2. File-based routing ======================= */
  var ROWS2 = [
    ['app/', '', 0], ['layout.tsx', 'wraps all', 1], ['page.tsx', '/', 1], ['about/page.tsx', '/about', 1],
    ['blog/layout.tsx', 'wraps /blog/*', 1], ['blog/page.tsx', '/blog', 1], ['blog/[slug]/page.tsx', '/blog/:slug', 1],
    ['(shop)/cart/page.tsx', '/cart', 1], ['_lib/db.ts', 'not a route', 1]
  ];
  var SHOW2 = [0, 0, 1, 2, 3, 3, 4, 6, 7];
  var HOT2 = [[1], [2], [3], [4, 5], [6], [1, 4], [7], [8], []];
  var URL2 = ['', '/', '/about', '/blog', '/blog/hello-next', '/blog/hello-next', '/cart', '/_lib/db', '/blog/hello-next'];
  var C2 = { code: { host: 'kumo.example' } };
  if (SHOW2.length !== ROWS2.length || HOT2.length !== 9 || URL2.length !== 9) throw new Error('nx-routing: data');
  var R2 = function (a, k) {
    var $ = K.at(a);
    ROWS2.forEach(function (r, i) {
      $.on('r' + i, k >= SHOW2[i]);
      $.cls('r' + i, 'tnextjs-hot', HOT2[k].indexOf(i) >= 0 && i !== 8);
      $.cls('r' + i, 'tnextjs-bad', k === 7 && i === 8);
    });
    $.on('url lay', true);
    $.text('urlp', esc(URL2[k]));
    var blog = k >= 3 && k <= 5 || k === 8;
    $.on('blay', blog);
    $.on('pg', k >= 1 && k !== 7);
    $.move('pg', blog ? 428 : 414, blog ? 134 : 104);
    var PG = ['', 'Home page', 'About page', 'Post list', 'Post: hello-next', 'Post: hello-next', 'Cart page', '', 'Post: hello-next'];
    $.text('pgt', PG[k]);
    $.on('prm', k === 4 || k === 5);
    $.on('keep', k === 5);
    $.on('grp', k === 6);
    $.on('nf', k === 7);
    $.on('moral', k >= 8);
  };
  S.push({
    level: 'core', id: 'nx-routing', title: 'File-Based Routing', pillar: 'Routing', file: 'app/',
    tag: 'In the App Router, <b>folders are URL segments</b> and a <b>page.tsx</b> file makes a segment public. Layouts wrap the pages below them.',
    code: [
      '// app/ folder = the router (App Router)',
      '// app/layout.tsx · wraps every page',
      'export default function RootLayout({',
      '  children,',
      '}: { children: React.ReactNode }) {',
      '  return (',
      '    <html lang="en">',
      '      <body><Header />{children}</body>',
      '    </html>',
      '  );',
      '}',
      '',
      '// app/blog/[slug]/page.tsx · one file, many URLs',
      'type Props = { params: Promise<{ slug: string }> };',
      '',
      'export default async function Post({ params }: Props) {',
      '  const { slug } = await params;   // "hello-next"',
      '  return <article>Post: {slug}</article>;',
      '}',
      '',
      '// app/blog/layout.tsx · only for /blog/*',
      'export default function BlogLayout({',
      '  children,',
      '}: { children: React.ReactNode }) {',
      '  return <div><Sidebar />{children}</div>;',
      '}',
      '',
      '// anywhere: navigate without a full reload',
      "import Link from 'next/link';",
      '<Link href="/blog/hello-next">Read the post</Link>'
    ].join('\n'),
    html: ROWS2.map(function (r, i) {
      return K.row('r' + i, 20, 16 + i * 36, 340, esc(r[0]), r[1], i === 8 ? 'gray' : 'blue', r[2] ? 'padding-left:26px' : '');
    }).join('') +
      I(P + 'url', 400, 16, '<span>' + C2.code.host + '</span><b id="' + P + 'urlp"></b>', { w: 380, cls: 'tnextjs-url hidden' }) +
      I(P + 'lay', 400, 62, '<div class="tnextjs-hd">Root layout: header + nav</div>', { w: 380, h: 236, cls: 'tnextjs-frame blue hidden' }) +
      I(P + 'blay', 414, 96, '<div class="tnextjs-hd">Blog layout: sidebar</div>', { w: 352, h: 190, cls: 'tnextjs-frame purple hidden' }) +
      I(P + 'pg', 414, 104, '<div class="tnextjs-hd">page.tsx</div><b id="' + P + 'pgt"></b>', { w: 324, cls: 'tnextjs-frame green hidden' }) +
      K.chip('prm', 400, 312, "params = { slug: 'hello-next' }", 'purple') +
      K.note('keep', 400, 312, 380, 'With <b>Link</b>, the layouts stay on screen and keep their state. Only the page part changes.', 'blue') +
      K.note('grp', 400, 312, 380, 'A folder in (brackets) is a <b>route group</b>: it organises files but is not part of the URL.', 'purple') +
      K.note('nf', 400, 312, 380, 'A folder starting with _ is <b>private</b>, and a file without page.tsx is never a route: this URL is a <b>404</b>.', 'red') +
      K.moral('moral', 'Folders make the URL; page.tsx makes it public; layouts wrap it'),
    steps: K.steps(R2, [
      [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 'Everything starts in the <b>app/</b> folder. The root <b>layout.tsx</b> holds the html and body tags and wraps every page.', 3800, 'lay'],
      [[0], 'A <b>page.tsx</b> directly in app/ is the home page: the URL <b>/</b>.', 3200, 'pg'],
      [[0], 'A folder adds a URL segment: <b>about/page.tsx</b> answers at <b>/about</b>.', 3200, 'r3'],
      [[20, 21, 22, 23, 24, 25], 'A <b>layout.tsx</b> inside blog/ wraps only the pages under /blog, here with a sidebar.', 3600, 'blay'],
      [[12, 13, 14, 15, 16, 17, 18], 'Square brackets make a <b>dynamic segment</b>. One file answers every /blog/… URL and gets the value in <b>params</b>.', 4000, 'prm'],
      [[27, 28, 29], '<b>Link</b> navigates on the client and prefetches pages. Layouts stay mounted, so a sidebar keeps its scroll and state.', 4000, 'keep'],
      [[0], '<b>(shop)</b> is a route group: a way to organise files or give a section its own layout. The URL is just <b>/cart</b>.', 3800, 'grp'],
      [[0], 'Files without page.tsx, like <b>_lib/db.ts</b>, are never public, so you can keep helpers next to the routes.', 3800, 'nf'],
      [[0], 'Read the folder tree and you know every URL of the app.', 3200]
    ])
  });

  /* ======================= 3. Server and Client Components ======================= */
  var KIDS3 = [['Header', 8], ['ProductInfo', 22], ['Reviews', 30], ['AddToCart', 6], ['SearchBox', 9]];
  var MD3 = 70;                                   /* markdown library used by Reviews (KB, example) */
  var CLIENT3 = [3, 4];                           /* AddToCart, SearchBox */
  var ALL3 = KIDS3.reduce(function (s, c) { return s + c[1]; }, 0) + MD3;
  var LEAF3 = CLIENT3.reduce(function (s, i) { return s + KIDS3[i][1]; }, 0);
  if (ALL3 !== 145 || LEAF3 !== 15) throw new Error('nx-server-client: data');
  var X3 = [20, 175, 330, 485, 640];
  var R3 = function (a, k) {
    var $ = K.at(a);
    $.on('pg', true);
    $.tone('pg', k === 5 ? 'green' : 'blue');
    KIDS3.forEach(function (c, i) {
      $.on('k' + i + ' w' + i, true);
      var client = k === 5 || (k >= 4 && CLIENT3.indexOf(i) >= 0);
      $.tone('k' + i, k === 3 && i === 3 ? 'red' : client ? 'green' : 'blue');
      $.wtone('w' + i, client ? 'tnextjs-ok' : 'tnextjs-blue');
    });
    $.on('md', k >= 2);
    $.tone('md', k === 5 ? 'red' : 'blue');
    var kb = k === 5 ? ALL3 : k >= 4 ? LEAF3 : 0;
    $.on('js', k >= 1);
    $.text('jsl', 'JavaScript sent to the browser: <b>' + kb + ' KB</b>');
    $.bar('js', kb / ALL3);
    $.tone('js', k === 5 ? 'red' : 'green');
    $.on('err', k === 3);
    $.on('prop', k === 6);
    $.on('env', k === 7);
    $.on('lg0 lg1', k >= 1);
    $.on('moral', k >= 8);
  };
  S.push({
    level: 'core', id: 'nx-server-client', title: 'Server and Client Components', pillar: 'Components', file: 'add-to-cart.tsx',
    tag: 'Components are <b>Server Components</b> by default: they run on the server and send no JavaScript. Add <b>\'use client\'</b> only where you need state or events.',
    code: [
      '// Server Component (the default): no directive',
      '// app/product/[id]/page.tsx',
      "import { marked } from 'marked';   // 70 KB, stays on server",
      "import AddToCart from './add-to-cart';",
      '',
      'export default async function Page({ params }: Props) {',
      '  const { id } = await params;',
      '  const p = await db.product.find(id);  // direct DB access',
      '  const reviewsHtml = marked(p.reviewsMd);',
      '  return (',
      '    <>',
      '      <Header /><ProductInfo product={p} />',
      '      <Reviews html={reviewsHtml} />',
      '      <AddToCart productId={p.id} />  {/* plain data */}',
      '    </>',
      '  );',
      '}',
      '',
      '// app/product/[id]/add-to-cart.tsx',
      "'use client';                      // the boundary",
      "import { useState } from 'react';",
      '',
      'export default function AddToCart(',
      '  { productId }: { productId: number }) {',
      '  const [qty, setQty] = useState(1);',
      '  return <button onClick={() => setQty(qty + 1)}>Add {qty}</button>;',
      '}',
      '',
      '// only NEXT_PUBLIC_* variables reach the browser',
      'process.env.DB_PASSWORD            // server only',
      'process.env.NEXT_PUBLIC_SHOP_NAME  // fine in client code'
    ].join('\n'),
    html: svg(KIDS3.map(function (c, i) { return K.wire('w' + i, 'M 400 70 L ' + (X3[i] + 70) + ' 120', { marker: 'none' }); }).join('')) +
      K.box('pg', 300, 16, 200, '<div class="tnextjs-hd">Page</div><div class="tnextjs-sub">product/[id]/page.tsx</div>', 'blue') +
      KIDS3.map(function (c, i) {
        return K.box('k' + i, X3[i], 120, 140, '<div class="tnextjs-hd">' + c[0] + '</div><div class="tnextjs-sub">' + c[1] + ' KB</div>', 'blue');
      }).join('') +
      K.chip('md', 330, 196, 'markdown library · ' + MD3 + ' KB', 'blue') +
      K.bar('js', 20, 246, 440, '', 'green') +
      K.note('err', 480, 236, 300, '<b>Error:</b> useState and onClick need a Client Component. Mark the file with \'use client\'.', 'red') +
      K.note('prop', 480, 236, 300, 'Props from server to client must be <b>plain data</b>: numbers, strings, plain objects. Not class instances or ordinary functions.', 'purple') +
      K.note('env', 480, 236, 300, 'Secrets stay on the server. Only variables named <b>NEXT_PUBLIC_…</b> are built into browser code.', 'amber') +
      K.chip('lg0', 20, 318, 'Server Component: runs on the server, no JS sent', 'blue') +
      K.chip('lg1', 20, 354, 'Client Component: runs in the browser too', 'green') +
      K.moral('moral', 'Server by default; \'use client\' only at the interactive leaves'),
    steps: K.steps(R3, [
      [[0, 1], 'In the App Router every component is a <b>Server Component</b> unless you say otherwise. Here all six are blue.', 3600],
      [[5, 6, 7], 'Server Components run on the server: they can read the <b>database directly</b>, and their code is <b>never sent</b> to the browser. JS: 0 KB.', 4000, 'js'],
      [[2, 8, 12], 'Reviews uses a 70 KB markdown library. It runs on the server, so the user downloads <b>none of it</b>.', 3600, 'md'],
      [[22, 23, 24, 25], 'AddToCart needs <b>state</b> and a <b>click handler</b>. Those only work in the browser, so a Server Component cannot use them.', 3800, 'err'],
      [[18, 19, 20], "'use client' at the top of a file marks a <b>Client Component</b>. Now only AddToCart and SearchBox ship JS: <b>15 KB</b>.", 4000, 'js'],
      [[19], "Put 'use client' on the Page instead, and <b>everything it imports</b> becomes client code: <b>145 KB</b>, markdown library included.", 4000, 'js'],
      [[13], 'Server Components pass data down as <b>props</b>. The props cross the network, so keep them to plain, serialisable data.', 3800, 'prop'],
      [[28, 29, 30], 'The boundary also protects secrets: DB_PASSWORD never leaves the server. Only <b>NEXT_PUBLIC_</b> variables reach the browser.', 3800, 'env'],
      [[19, 20], 'Rule of thumb: keep data and heavy work in Server Components, and push \'use client\' down to the small interactive parts.', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'nx-what': {
      facts: [['Server-side rendering (SSR)', 'The server runs the components and sends ready HTML'], ['Hydration', 'React in the browser attaches event handlers to HTML the server already sent'],
        ['App Router', 'The app/ folder router built on React Server Components; the older pages/ router still exists'], ['Turbopack', 'The Rust-based bundler that Next.js uses for development and builds']],
      pitfalls: ['Thinking Next.js replaces React. You still write React components; Next.js runs and ships them.',
        'Assuming server rendering makes every page fast. A slow database query is still slow; it just runs on the server.',
        'Mixing App Router and Pages Router tutorials. Check which one an article uses before copying code.'],
      uses: ['Online shops, news and blog sites, where fast first content and search engine visibility matter.', 'Dashboards and SaaS apps that mix public pages with logged-in areas.'],
      interview: [{ q: 'What does Next.js add on top of React?', a: 'Server rendering and static generation, file-system routing, data fetching on the server, caching, bundling and deployment options. React itself is only the UI library.' },
        { q: 'What is hydration?', a: 'The browser receives HTML that the server rendered, then React loads and attaches its event handlers so the page becomes interactive.' }]
    },
    'nx-routing': {
      facts: [['page.tsx', 'Makes a route segment publicly reachable'], ['layout.tsx', 'Shared UI that wraps child segments and stays mounted on navigation'],
        ['[slug]', 'Dynamic segment; the value arrives in params (a Promise in recent versions)'], ['(group)', 'Route group: organises files, not part of the URL'], ['_folder', 'Private folder, never routed']],
      pitfalls: ['Forgetting page.tsx: a folder with only components gives a 404.', 'Using a plain &lt;a&gt; tag for internal links, which reloads the whole page. Use Link.',
        'Reading params synchronously. In Next.js 15 and later, params is a Promise you must await.'],
      uses: ['Blogs and docs with one dynamic page file for thousands of articles.', 'Separate marketing and app sections with different layouts using route groups.'],
      interview: [{ q: 'How do you give one section of a site its own layout?', a: 'Put a layout.tsx in that folder. It wraps only the pages below it and stays mounted while users move between them.' },
        { q: 'What is the difference between [slug] and [...slug]?', a: '[slug] matches one segment. [...slug] is a catch-all that matches one or more segments and gives an array.' }]
    },
    'nx-server-client': {
      facts: [['Server Component', 'Default in app/; renders on the server, can be async, sends no component JS'], ["'use client'", 'Directive at the top of a file; that file and its imports become client code'],
        ['Serializable props', 'Data that can cross the network: strings, numbers, arrays, plain objects'], ['NEXT_PUBLIC_', 'Prefix for environment variables that are built into browser code']],
      pitfalls: ["Adding 'use client' to a page or layout \"just in case\". Everything below becomes client code and the bundle grows.",
        'Importing a server-only module (database, secrets) into a Client Component.', 'Expecting useState or useEffect to work in a Server Component.'],
      uses: ['Product pages: server for data and text, client only for the cart button and image gallery.', 'Keeping heavy libraries (markdown, date, syntax highlighting) off the user\'s device.'],
      interview: [{ q: 'When do you need a Client Component?', a: 'When the component uses state, effects, event handlers or browser-only APIs such as localStorage.' },
        { q: 'Can a Client Component render a Server Component?', a: 'It cannot import one, but a Server Component can pass another Server Component to it as children or another prop.' }]
    }
  });
})();
