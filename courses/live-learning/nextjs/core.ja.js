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
  var ADD1 = ['フォルダからのルーティング', 'サーバーレンダリング', 'サーバーでのデータ取得', 'バンドルとコード分割', '画像とフォントの機能', 'デプロイ：サーバーか静的ファイル'];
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
    level: 'core', id: 'nx-what', title: 'Next.js が React に加えるもの', pillar: '基本', file: 'app/page.tsx',
    tag: 'React は UI を作ります。Next.js は <b>React を包むフレームワーク</b>です。ページを<b>サーバーで</b>レンダリングし、フォルダでルーティングし、各ページに必要なものだけを送ります。',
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
    html: K.label('l1a', 20, 52, '<b>素の React</b><br>クライアントレンダリング') +
      K.label('l1b', 20, 172, '<b>Next.js</b><br>サーバーレンダリング') +
      K.seg('c0', X1(0), 56, X1(CSR1[0]) - X1(0), '', 'gray') +
      K.seg('c1', X1(CSR1[0]), 56, X1(CSR1[0] + CSR1[1]) - X1(CSR1[0]), 'JS のダウンロードと実行', 'amber') +
      K.seg('c2', X1(CSR1[0] + CSR1[1]), 56, X1(CSR1_DONE) - X1(CSR1[0] + CSR1[1]), 'データ取得', 'purple') +
      K.mark('m0', X1(CSR1_DONE), 40, 60, 'red') + K.chip('m0c', X1(CSR1_DONE) - 150, 98, '表示 ' + CSR1_DONE + ' ms', 'red') +
      K.seg('s0', X1(0), 176, X1(SSR1_HTML) - X1(0), 'サーバー：取得＋描画', 'blue') +
      K.seg('s1', X1(SSR1_HTML), 176, X1(SSR1_LIVE) - X1(SSR1_HTML), 'JS 読み込み、ハイドレーション', 'amber') +
      K.mark('m1', X1(SSR1_HTML), 160, 60, 'green') + K.chip('m1c', X1(SSR1_HTML) - 100, 218, '表示 ' + SSR1_HTML + ' ms', 'green') +
      K.mark('m2', X1(SSR1_LIVE), 160, 60, 'blue') + K.chip('m2c', X1(SSR1_LIVE) - 60, 218, '操作可能 ' + SSR1_LIVE + ' ms', 'blue') +
      K.axis('ax', 200, 262, 560) +
      [0, 250, 500, 750, 1000].map(function (ms, i) { return K.tick('t' + i, X1(ms), 270, ms + ' ms'); }).join('') +
      K.chip('gap', 20, 256, GAP1 + ' ms 早く表示', 'green') +
      ADD1.map(function (t, i) { return K.chip('add' + i, 20 + (i % 3) * 260, 300 + Math.floor(i / 3) * 44, t, 'blue'); }).join('') +
      K.moral('moral', 'Next.js = React ＋ サーバーレンダリング ＋ ルーティング ＋ ビルドツール'),
    steps: K.steps(R1, [
      [[21, 22, 23, 24, 25], '素の React アプリは、まず<b>ほぼ空の HTML</b> を送ります。ユーザーにはまだ何も見えません。', 3400, 'c0'],
      [[25], '次に、ブラウザが <b>JavaScript バンドル</b>をダウンロードして実行します。この例では 600 ms かかります。', 3400, 'c1'],
      [[22, 23, 24], 'そのあとでやっと<b>データを取得</b>できます。本が表示されるのは <b>950 ms</b> です。', 3600, 'm0c'],
      [[9, 10], 'Next.js では、ページコンポーネントが<b>サーバーで</b>動きます。そこで本のデータを取得し、HTML を作ります。', 3600, 's0'],
      [[11, 12, 13, 14, 15, 16, 17, 18], 'ブラウザが受け取る HTML には<b>すでに本が入っています</b>。表示は <b>380 ms</b> です。', 3600, 'm1c'],
      [[9], 'JavaScript はその後も読み込まれ、ページを<b>ハイドレーション</b>します（クリック処理を付ける）。操作可能になるのは 780 ms です。', 3800, 'm2c'],
      [[0, 1], '同じデータ、同じコンポーネントでも、表示は <b>570 ms 早く</b>なり、検索エンジンは本物の HTML を受け取ります。', 3600, 'gap'],
      [[0], 'サーバーレンダリングは一部にすぎません。Next.js は<b>ルーティング</b>、<b>データ取得</b>、バンドル、画像・フォント機能、デプロイの選択肢も提供します。', 4000],
      [[9, 10], 'こう考えましょう：書くのは今まで通り React コンポーネントで、Next.js が<b>どこで・いつ</b>動かすかを決めます。', 3600]
    ])
  });

  /* ======================= 2. File-based routing ======================= */
  var ROWS2 = [
    ['app/', '', 0], ['layout.tsx', '全体を包む', 1], ['page.tsx', '/', 1], ['about/page.tsx', '/about', 1],
    ['blog/layout.tsx', '/blog/* を包む', 1], ['blog/page.tsx', '/blog', 1], ['blog/[slug]/page.tsx', '/blog/:slug', 1],
    ['(shop)/cart/page.tsx', '/cart', 1], ['_lib/db.ts', 'ルートではない', 1]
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
    var PG = ['', 'ホームページ', 'About ページ', '記事一覧', '記事：hello-next', '記事：hello-next', 'カートページ', '', '記事：hello-next'];
    $.text('pgt', PG[k]);
    $.on('prm', k === 4 || k === 5);
    $.on('keep', k === 5);
    $.on('grp', k === 6);
    $.on('nf', k === 7);
    $.on('moral', k >= 8);
  };
  S.push({
    level: 'core', id: 'nx-routing', title: 'ファイルベースのルーティング', pillar: 'ルーティング', file: 'app/',
    tag: 'App Router では<b>フォルダが URL のセグメント</b>になり、<b>page.tsx</b> ファイルがそのセグメントを公開します。レイアウトはその下のページを包みます。',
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
      I(P + 'lay', 400, 62, '<div class="tnextjs-hd">ルートレイアウト：ヘッダー＋ナビ</div>', { w: 380, h: 236, cls: 'tnextjs-frame blue hidden' }) +
      I(P + 'blay', 414, 96, '<div class="tnextjs-hd">ブログのレイアウト：サイドバー</div>', { w: 352, h: 190, cls: 'tnextjs-frame purple hidden' }) +
      I(P + 'pg', 414, 104, '<div class="tnextjs-hd">page.tsx</div><b id="' + P + 'pgt"></b>', { w: 324, cls: 'tnextjs-frame green hidden' }) +
      K.chip('prm', 400, 312, "params = { slug: 'hello-next' }", 'purple') +
      K.note('keep', 400, 312, 380, '<b>Link</b> を使うと、レイアウトは画面に残り状態も保たれます。変わるのはページの部分だけです。', 'blue') +
      K.note('grp', 400, 312, 380, '（かっこ）付きのフォルダは<b>ルートグループ</b>です。ファイルを整理しますが、URL には含まれません。', 'purple') +
      K.note('nf', 400, 312, 380, '_ で始まるフォルダは<b>プライベート</b>で、page.tsx のないファイルはルートになりません。この URL は <b>404</b> です。', 'red') +
      K.moral('moral', 'フォルダが URL を作り、page.tsx が公開し、レイアウトが包む'),
    steps: K.steps(R2, [
      [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 'すべては <b>app/</b> フォルダから始まります。ルートの <b>layout.tsx</b> は html と body タグを持ち、全ページを包みます。', 3800, 'lay'],
      [[0], 'app/ 直下の <b>page.tsx</b> がホームページ、つまり URL <b>/</b> です。', 3200, 'pg'],
      [[0], 'フォルダは URL のセグメントを追加します。<b>about/page.tsx</b> は <b>/about</b> で応答します。', 3200, 'r3'],
      [[20, 21, 22, 23, 24, 25], 'blog/ の中の <b>layout.tsx</b> は /blog 以下のページだけを包みます。ここではサイドバー付きです。', 3600, 'blay'],
      [[12, 13, 14, 15, 16, 17, 18], '角かっこは<b>動的セグメント</b>を作ります。1 つのファイルがすべての /blog/… の URL に応答し、値を <b>params</b> で受け取ります。', 4000, 'prm'],
      [[27, 28, 29], '<b>Link</b> はクライアント側で遷移し、ページを先読みします。レイアウトはマウントされたままなので、サイドバーのスクロールや状態も保たれます。', 4000, 'keep'],
      [[0], '<b>(shop)</b> はルートグループです。ファイルを整理したり、セクションに専用レイアウトを付けたりできます。URL はただの <b>/cart</b> です。', 3800, 'grp'],
      [[0], '<b>_lib/db.ts</b> のように page.tsx のないファイルは公開されないので、ヘルパーをルートの隣に置けます。', 3800, 'nf'],
      [[0], 'フォルダの木を読めば、アプリのすべての URL がわかります。', 3200]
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
    $.text('jsl', 'ブラウザに送る JavaScript：<b>' + kb + ' KB</b>');
    $.bar('js', kb / ALL3);
    $.tone('js', k === 5 ? 'red' : 'green');
    $.on('err', k === 3);
    $.on('prop', k === 6);
    $.on('env', k === 7);
    $.on('lg0 lg1', k >= 1);
    $.on('moral', k >= 8);
  };
  S.push({
    level: 'core', id: 'nx-server-client', title: 'Server Component と Client Component', pillar: 'コンポーネント', file: 'add-to-cart.tsx',
    tag: 'コンポーネントはデフォルトで <b>Server Component</b> です。サーバーで動き、JavaScript を送りません。<b>\'use client\'</b> は状態やイベントが必要な場所だけに付けます。',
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
      K.chip('md', 330, 196, 'markdown ライブラリ · ' + MD3 + ' KB', 'blue') +
      K.bar('js', 20, 246, 440, '', 'green') +
      K.note('err', 480, 236, 300, '<b>エラー：</b>useState と onClick には Client Component が必要です。ファイルに \'use client\' を付けてください。', 'red') +
      K.note('prop', 480, 236, 300, 'サーバーからクライアントへの props は<b>プレーンなデータ</b>（数値、文字列、プレーンなオブジェクト）に限ります。クラスのインスタンスや普通の関数は渡せません。', 'purple') +
      K.note('env', 480, 236, 300, '秘密情報はサーバーに残ります。<b>NEXT_PUBLIC_…</b> という名前の変数だけがブラウザ用コードに組み込まれます。', 'amber') +
      K.chip('lg0', 20, 318, 'Server Component：サーバーで動き、JS は送らない', 'blue') +
      K.chip('lg1', 20, 354, 'Client Component：ブラウザでも動く', 'green') +
      K.moral('moral', '基本はサーバー、\'use client\' は操作が必要な末端だけ'),
    steps: K.steps(R3, [
      [[0, 1], 'App Router では、指定しない限りすべてのコンポーネントが <b>Server Component</b> です。ここでは 6 つとも青です。', 3600],
      [[5, 6, 7], 'Server Component はサーバーで動くので、<b>データベースを直接</b>読めて、コードはブラウザに<b>一切送られません</b>。JS：0 KB。', 4000, 'js'],
      [[2, 8, 12], 'Reviews は 70 KB の markdown ライブラリを使います。サーバーで動くので、ユーザーは<b>それを 1 バイトも</b>ダウンロードしません。', 3600, 'md'],
      [[22, 23, 24, 25], 'AddToCart には<b>状態</b>と<b>クリック処理</b>が必要です。これらはブラウザでしか動かないので、Server Component では使えません。', 3800, 'err'],
      [[18, 19, 20], "ファイル先頭の 'use client' が <b>Client Component</b> の印です。これで JS を送るのは AddToCart と SearchBox だけ、<b>15 KB</b> です。", 4000, 'js'],
      [[19], "代わりに Page に 'use client' を付けると、<b>Page が import するものすべて</b>がクライアントコードになります。markdown ライブラリも含めて <b>145 KB</b> です。", 4000, 'js'],
      [[13], 'Server Component は <b>props</b> でデータを渡します。props はネットワークを越えるので、シリアライズできるプレーンなデータにします。', 3800, 'prop'],
      [[28, 29, 30], '境界は秘密情報も守ります。DB_PASSWORD はサーバーから出ません。ブラウザに届くのは <b>NEXT_PUBLIC_</b> の変数だけです。', 3800, 'env'],
      [[19, 20], '目安：データと重い処理は Server Component に置き、\'use client\' は小さな操作部分まで下げます。', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'nx-what': {
      facts: [['サーバーサイドレンダリング（SSR）', 'サーバーがコンポーネントを実行し、完成した HTML を送る'], ['ハイドレーション', 'サーバーが送った HTML に、ブラウザの React がイベント処理を付けること'],
        ['App Router', 'React Server Components を土台にした app/ フォルダのルーター。従来の pages/ ルーターも残っている'], ['Turbopack', 'Next.js が開発とビルドに使う Rust 製のバンドラー']],
      pitfalls: ['Next.js が React の代わりだと思うこと。書くのは React コンポーネントで、Next.js はそれを動かして配信します。',
        'サーバーレンダリングならどのページも速いと思い込むこと。遅いデータベースクエリは遅いままで、サーバーで動くだけです。',
        'App Router と Pages Router のチュートリアルを混ぜること。コードを写す前に、記事がどちらを使っているか確認します。'],
      uses: ['最初の表示の速さと検索エンジンでの見つけやすさが大事な、EC サイト、ニュース、ブログ。', '公開ページとログイン後の画面が混在するダッシュボードや SaaS。'],
      interview: [{ q: 'Next.js は React に何を加えますか？', a: 'サーバーレンダリングと静的生成、ファイルシステムによるルーティング、サーバーでのデータ取得、キャッシュ、バンドル、デプロイの選択肢です。React 自体は UI ライブラリにすぎません。' },
        { q: 'ハイドレーションとは？', a: 'ブラウザがサーバーで描画された HTML を受け取り、その後 React が読み込まれてイベント処理を付け、ページが操作可能になることです。' }]
    },
    'nx-routing': {
      facts: [['page.tsx', 'ルートセグメントを公開してアクセス可能にする'], ['layout.tsx', '子セグメントを包む共有 UI。遷移してもマウントされたまま'],
        ['[slug]', '動的セグメント。値は params で届く（最近のバージョンでは Promise）'], ['(group)', 'ルートグループ：ファイルを整理し、URL には含まれない'], ['_folder', 'プライベートフォルダ。ルートにならない']],
      pitfalls: ['page.tsx を忘れる：コンポーネントだけのフォルダは 404 になります。', '内部リンクに普通の &lt;a&gt; タグを使い、ページ全体を再読み込みしてしまう。Link を使います。',
        'params を同期的に読む。Next.js 15 以降、params は await が必要な Promise です。'],
      uses: ['1 つの動的ページファイルで数千記事を扱うブログやドキュメント。', 'ルートグループで、マーケティングとアプリのセクションに別々のレイアウトを付ける。'],
      interview: [{ q: 'サイトの一部のセクションだけに専用レイアウトを付けるには？', a: 'そのフォルダに layout.tsx を置きます。その下のページだけを包み、ユーザーがページ間を移動してもマウントされたままです。' },
        { q: '[slug] と [...slug] の違いは？', a: '[slug] は 1 つのセグメントに一致します。[...slug] はキャッチオールで、1 つ以上のセグメントに一致し、配列を受け取ります。' }]
    },
    'nx-server-client': {
      facts: [['Server Component', 'app/ でのデフォルト。サーバーで描画し、async にでき、コンポーネントの JS を送らない'], ["'use client'", 'ファイル先頭のディレクティブ。そのファイルと import 先がクライアントコードになる'],
        ['シリアライズ可能な props', 'ネットワークを越えられるデータ：文字列、数値、配列、プレーンなオブジェクト'], ['NEXT_PUBLIC_', 'ブラウザ用コードに組み込まれる環境変数の接頭辞']],
      pitfalls: ["「念のため」ページやレイアウトに 'use client' を付ける。その下がすべてクライアントコードになり、バンドルが大きくなります。",
        'サーバー専用のモジュール（データベース、秘密情報）を Client Component で import する。', 'Server Component で useState や useEffect が動くと期待する。'],
      uses: ['商品ページ：データと文章はサーバー、カートボタンと画像ギャラリーだけクライアント。', '重いライブラリ（markdown、日付、シンタックスハイライト）をユーザーの端末に送らない。'],
      interview: [{ q: 'Client Component が必要なのはいつ？', a: 'コンポーネントが状態、エフェクト、イベント処理、localStorage などブラウザ専用の API を使うときです。' },
        { q: 'Client Component は Server Component を表示できますか？', a: 'import はできませんが、Server Component が別の Server Component を children などの props として渡すことはできます。' }]
    }
  });
})();
