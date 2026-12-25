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
  var SEC7 = [['hdr', 'ヘッダーとナビ', 'shell', 34], ['pro', '商品：ひのき茶器セット · ¥4,800', 'product', 70], ['rec', 'こちらもおすすめ…', 'recs', 60], ['rev', 'レビュー（128件）', 'reviews', 70]];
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
      $.text('s' + s[0] + 't', err ? 'おすすめを読み込めませんでした · 再試行' : t >= due ? s[1] : '読み込み中…');
    });
    $.on('bwait', t < BLOCK7);
    $.on('berr', k === 6);
    $.on('fc0', k >= 1); $.text('fc0t', '最初の表示： ' + (t >= BLOCK7 ? BLOCK7 + ' ms' : '…'));
    $.on('fc1', k >= 1);
    $.on('n5', k === 5); $.on('n6', k === 6); $.on('n7', k === 7);
    $.on('moral', k >= 8);
  };
  S.push({
    level: 'adv', id: 'nx-streaming', title: 'Suspense によるストリーミング', pillar: 'ストリーミング', file: 'product/[id]/page.tsx',
    tag: '<b>Suspense</b> の境界を使うと、Next.js はページを分けて送ります。まず外枠を送り、遅い部分は<b>データがそろい次第</b>送ります。',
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
      I(P + 'fb', 20, 40, '<div class="tnextjs-hd">ブロッキング：全部そろうまで待つ</div>', { w: 370, h: 302, cls: 'tnextjs-frame gray hidden' }) +
      I(P + 'fs', 410, 40, '<div class="tnextjs-hd">ストリーミング：少しずつ送る</div>', { w: 370, h: 302, cls: 'tnextjs-frame blue hidden' }) +
      SEC7.map(function (s, i) {
        return I(P + 'b' + s[0], 34, Y7[i], esc(s[1]), { w: 342, h: s[3], cls: 'tnextjs-frame green hidden' }) +
          I(P + 's' + s[0], 424, Y7[i], '<span id="' + P + 's' + s[0] + 't"></span>', { w: 342, h: s[3], cls: 'tnextjs-frame gray hidden' });
      }).join('') +
      K.chip('bwait', 110, 160, '白いページ…', 'gray') +
      I(P + 'berr', 34, 76, '<b>error.tsx</b>：エラーが発生しました。1 か所の失敗でページ全体が置き換わりました。', { w: 342, h: 120, cls: 'tnextjs-frame red hidden' }) +
      I(P + 'fc0', 20, 350, '<span id="' + P + 'fc0t"></span>', { cls: 'chip red hidden' }) +
      K.chip('fc1', 410, 350, '最初の表示： ' + T7.shell + ' ms', 'green') +
      K.note('n5', 20, 390, 760, '<b>Suspense</b> の境界ごとに、Next.js は HTML を早めに送れます。<b>loading.tsx</b> はページ全体を囲む自動の境界です。', 'blue') +
      K.note('n6', 20, 390, 760, '危ない部分には専用の<b>エラー境界</b>を付けます。おすすめが失敗しても、商品とレビューは表示されます。', 'red') +
      K.note('n7', 20, 390, 760, 'ステータスコード（200）は最初のチャンクと一緒に送られます。<b>404 やリダイレクト</b>はストリーミング部分が始まる前に決めます。', 'amber') +
      K.moral('moral', '遅い部分はストリーミングし、いちばん遅いクエリをページ全体に待たせない'),
    steps: K.steps(R7, [
      [[0, 3], '同じ商品ページを 2 通りで作ります。各部分は<b>そろう時間が違います</b>：商品 150 ms、おすすめ 600 ms、レビュー 900 ms。', 4000],
      [[19, 20, 21, 22], '<b>50 ms</b> の時点で、ストリーミング側はもうヘッダーとスケルトン（loading.tsx）を表示しています。ブロッキング側はまだ真っ白です。', 3800, 'fc1'],
      [[4, 5, 8], '<b>150 ms</b> で商品データが届き、その HTML が同じレスポンスの中で所定の場所に流し込まれます。', 3600, 'spro'],
      [[9, 10, 11], '<b>600 ms</b> でおすすめが Suspense の枠を埋めます。ユーザーはもう読んで購入できます。', 3600, 'srec'],
      [[12, 13, 14], '<b>900 ms</b> でレビューが届きます。ブロッキング側はここで初めて何かを表示します。', 3600, 'fc0'],
      [[9, 12], '合計時間は同じですが、最初の表示は 900 ms ではなく <b>50 ms</b> です。ユーザーが体感するのはここです。', 3800, 'n5'],
      [[24, 25, 26, 27, 28], 'エラーも境界に従います。境界がないと、おすすめサービスの障害で<b>ページ全体</b>が落ちます。', 3800, 'n6'],
      [[5], '注意点：ストリーミングは HTTP 200 で始まります。「見つからない」やリダイレクトの判定は、ストリーミングが始まる<b>前</b>の部分で行います。', 3800, 'n7'],
      [[9, 10, 11, 12, 13, 14], '遅い部分や必須でない部分は Suspense で囲み、ユーザーが最初に必要なものは外に置きます。', 3400]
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
    level: 'adv', id: 'nx-route-handlers', title: 'Route Handler と Proxy', pillar: 'サーバー', file: 'route.ts',
    tag: '<b>route.ts</b> ファイルは URL を HTTP エンドポイントにします。<b>proxy.ts</b> は一致したリクエストの前に動き、リダイレクトなどの簡単なチェックをします。',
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
      I(P + 'cl', 20, 110, '<div class="tnextjs-hd">クライアント</div><div class="tnextjs-sub">ブラウザ、アプリ、CMS</div>', { w: 150, h: 90, cls: 'card gray hidden' }) +
      K.box('st', 480, 24, 300, '<div class="tnextjs-hd">app/api/stock/route.ts</div><div class="tnextjs-sub">GET を export</div>', 'blue') +
      K.box('wh', 480, 134, 300, '<div class="tnextjs-hd">app/api/webhook/route.ts</div><div class="tnextjs-sub">POST を export · 署名を確認</div>', 'purple') +
      K.box('px', 210, 258, 222, '<div class="tnextjs-hd">proxy.ts</div><div class="tnextjs-sub">/dashboard/* のみ</div>', 'amber') +
      K.box('db', 480, 258, 300, '<div class="tnextjs-hd">app/dashboard/page.tsx</div><div class="tnextjs-sub">セッション Cookie があるときだけ到達</div>', 'green') +
      I(P + 'rq', 186, 64, '', { cls: 'chip amber hidden' }) +
      I(P + 'rs', 20, 216, '', { cls: 'chip green hidden' }) +
      K.chip('rv', 480, 222, "revalidatePath('/products') · 新しいページ", 'green') +
      K.moral('moral', 'API と Webhook には route.ts、ルート前の素早いチェックには proxy'),
    steps: K.steps(R8, [
      [[0, 1], 'すべてがページではありません。<b>route.ts</b> は HTTP メソッド名（GET、POST…）の関数を export し、標準の <b>Response</b> を返します。', 3800],
      [[1, 2, 6], 'モバイルアプリが TEA-01 の在庫を問い合わせます。リクエストはそのまま GET ハンドラーへ届きます。', 3400, 'st'],
      [[7], 'Response.json が <b>{"sku":"TEA-01","stock":12}</b> をステータス 200 で返します。Route Handler はデフォルトでキャッシュされません。', 3600, 'rs'],
      [[3, 4, 5], 'sku がなければハンドラーは <b>400</b> を返します。どの API でも同じように入力を検証します。', 3400, 'rs'],
      [[21, 22, 23, 29], '<b>proxy.ts</b>（Next.js 16 より前は middleware.ts）は、<b>matcher</b> に含まれるパスでルートより<b>前</b>に動きます。', 3800, 'px'],
      [[24, 25, 26], 'セッション Cookie がないので <b>307</b> で /login にリダイレクトし、ダッシュボードのコードは動きません。proxy の処理は短く速く保ちます。', 3800, 'rs'],
      [[11, 12, 13, 14, 15, 16], 'CMS からの Webhook は本物であることを証明する必要があります。<b>署名</b>が違えば <b>401</b> となり、何も変わりません。', 3800, 'rs'],
      [[17, 18], '正しい呼び出しは <b>revalidatePath</b> を実行し、次のアクセスで商品ページが新しい内容で作り直されます。', 3600, 'rv'],
      [[21], '他のシステムが呼ぶ API には Route Handler、素早い判断には proxy を使います。自分のページが自分の API を呼ぶ必要はありません。', 3800]
    ])
  });

  /* ======================= 9. Choosing a rendering strategy ======================= */
  var PAGES9 = [['ホーム（マーケティング）', '静的', 'blue'], ['ブログ記事', '静的、全スラッグをビルド時に', 'blue'], ['商品ページ', '600 秒ごとに再検証', 'green'],
    ['検索結果', '動的', 'purple'], ['マイアカウント', '動的、個人用', 'purple'], ['カートのバッジ', 'Client Component', 'amber']];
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
    level: 'adv', id: 'nx-rendering-choice', title: 'レンダリング方法の選び方', pillar: 'トレードオフ', file: 'strategy.ts',
    tag: 'ルートごとにレンダリング方法を変えられます。<b>全員に同じ</b>か、どれだけ<b>古く</b>てよいか、<b>リクエスト</b>を読むか。そのうえでコストを確かめます。',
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
      K.box('qs', 490, 20, 290, '<div class="tnextjs-hd">3 つの質問</div><div class="tnextjs-sub">1. 全訪問者に同じ HTML か？</div>' +
        '<div class="tnextjs-sub">2. データはどれだけ古くてよいか？</div><div class="tnextjs-sub">3. Cookie、ヘッダー、検索条件を読むか？</div>', 'gray') +
      K.bar('c0', 490, 170, 290, '商品ページ、動的：1 日あたりレンダリング ' + fmt9(DYN9) + ' 秒', 'red') +
      K.bar('c1', 490, 236, 290, '600 秒ごとに再検証：1 日最大 ' + fmt9(ISR9) + ' 秒', 'green') +
      K.chip('sv', 490, 300, 'サーバー処理を約 ' + SAVE9 + '% 削減', 'green') +
      K.moral('moral', 'ルートごとに選ぶ：データが許す限り静的に、必要な分だけ動的に'),
    steps: K.steps(R9, [
      [[0, 1, 2, 3, 4, 5], 'ショップには性質の違うページがあります。3 つの質問で、それぞれのレンダリング方法が決まります。', 3400, 'qs'],
      [[9], 'マーケティング用のホームは全員に同じで、めったに変わりません。<b>静的</b>にして、CDN からファイルとして配信します。', 3600, 'p0'],
      [[13, 14, 15, 16, 17], 'ブログ記事も静的です。<b>generateStaticParams</b> が全スラッグを列挙するので、全記事を事前にビルドできます。', 3800, 'p1'],
      [[10], '商品ページは全員に同じですが、価格が変わります。<b>600 秒ごとに再検証</b>し、編集者が保存したときにはオンデマンドで再検証します。', 4000, 'p2'],
      [[8], '検索結果はクエリ文字列で変わるので<b>動的</b>、つまりリクエストごとにレンダリングします。', 3400, 'p3'],
      [[8], 'アカウントページは個人データを表示するので動的にし、共有キャッシュには絶対に入れません。カートのバッジは静的ページの中の小さな <b>Client Component</b> にできます。', 4200, 'p5'],
      [[19, 20, 21], '次はコストです。商品ページ 30 万ビューをそれぞれ 80 ms でレンダリングすると、1 日 <b>24,000 秒</b>のサーバー時間になります。', 3800, 'c0'],
      [[22, 23, 24], '600 秒ごとの再検証なら、200 ページはそれぞれ 1 日最大 144 回の再ビルドです。<b>≤ 2,304 秒</b>で、約 90% 少なくなります。', 4000, 'sv'],
      [[7, 8, 9, 10, 11], 'アプリ全体に正しい 1 つのモードはありません。ルートごとに決めて、理由を書き残しましょう。', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'nx-streaming': {
      facts: [['ストリーミング', 'パーツがそろった順に、1 つのレスポンスで HTML を少しずつ送ること'], ['Suspense', '子要素の準備ができるまでフォールバックを表示する React の境界'],
        ['loading.tsx', 'ルートセグメントを Suspense 境界で囲むファイル規約'], ['error.tsx', 'ルートセグメントを囲むエラー境界のファイル規約。Client Component である必要がある']],
      pitfalls: ['ページの先頭で遅いデータを await して、その下を全部止めてしまう。await を Suspense 内の子コンポーネントに移す。',
        'ページ全体を 1 つの巨大な Suspense で囲む。役に立つものは何もストリーミングされない。', 'スケルトンの大きさが実際の内容と違い、届いたときにレイアウトがずれる。'],
      uses: ['レビューやおすすめのサービスが遅い商品ページ。', 'ウィジェットごとに別のバックエンドからデータが来るダッシュボード。'],
      interview: [{ q: 'ストリーミングで良くなること、良くならないことは？', a: '最初の表示までの時間が短くなり、ユーザーは早く読み始められます。いちばん遅いクエリが速くなるわけではなく、合計時間は同じです。' },
        { q: '1 つのウィジェットの障害でページが壊れないようにするには？', a: 'そのウィジェットを専用のエラー境界（と Suspense 境界）で囲み、その部分だけにフォールバックを表示します。' }]
    },
    'nx-route-handlers': {
      facts: [['route.ts', 'URL に対する GET、POST、PUT、PATCH、DELETE… のハンドラーを export するファイル'], ['Response.json()', 'JSON レスポンスを返す Web 標準のヘルパー'],
        ['proxy.ts', '一致したパスでルートより前に動く。Next.js 16 より前の名前は middleware.ts'], ['matcher', 'proxy を動かすパスを限定する設定']],
      pitfalls: ['同じフォルダに route.ts と page.tsx を置く。衝突します。', 'proxy で重い処理（データベースクエリ、大きなライブラリ）をする。proxy は多くのリクエストで動きます。',
        '署名チェックのない Webhook。誰でも再検証や書き込みを起こせてしまいます。'],
      uses: ['モバイルアプリ向け API、決済や CMS からの Webhook、ファイルのダウンロード。', '認証リダイレクト、言語別リダイレクト、セキュリティヘッダーの追加を proxy で行う。'],
      interview: [{ q: 'Server Action ではなく Route Handler を使うのはいつ？', a: '自分の UI 以外が呼ぶとき：モバイルアプリ、Webhook、外部サービス。または HTTP メソッドとレスポンスを完全に制御したいとき。' },
        { q: 'proxy を小さく保つ理由は？', a: '一致したすべてのリクエストの前に動くので、そこでの遅い処理は全ページを遅くします。簡単なチェックだけにし、本当の認可はルートやデータ層でも行います。' }]
    },
    'nx-rendering-choice': {
      facts: [['generateStaticParams', '動的ルートのうち、ビルド時に作る params を返す'], ['デフォルトで静的', 'リクエストのデータやキャッシュしない fetch を使わない限り、Next.js はルートを事前レンダリングする'],
        ['Partial Prerendering', '静的な外枠に動的な穴をストリーミングで埋める方式。使っているバージョンでの状況はドキュメントで確認'], ['CDN', 'ユーザーの近くで静的ファイルやキャッシュ済みページを配信するサーバー群']],
      pitfalls: ['ルートレイアウトを動的にしてしまう（例：そこで Cookie を読む）。すべてのページが動的になります。',
        '静的ページや再検証ページに個人データを入れる。', '「念のため」動的にして、キャッシュで済むレンダリングにお金を払う。'],
      uses: ['新しいサイトの計画：ルート、必要な鮮度、想定トラフィックの表を作る。', 'アクセスの多いページを動的から再検証に移し、サーバーコストを下げる。'],
      interview: [{ q: '全員に同じページだが、価格が 1 日に数回変わる。どうレンダリングする？', a: '再検証付きの静的（例：600 秒）にし、価格保存時にオンデマンド再検証します。速く、安く、変更直後も正確です。' },
        { q: 'うっかりルートを動的にしてしまうものは？', a: 'Cookie、ヘッダー、検索パラメータの読み取り、キャッシュしない fetch、またはそれらをページより上のレイアウトで行うこと。' }]
    }
  });
})();
