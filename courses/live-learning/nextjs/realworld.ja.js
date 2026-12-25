/* Next.js track: Real world lessons (level 'pro'). Uses the stage kit window.TNX from core.js.
 * Each lesson's R(a, k) paints the full picture of step k. Code on stage lives under a `code` key (kept in English).
 * Every class and id starts with tnextjs-. People, companies, incidents and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TNX, I = K.I, svg = K.svg, esc = K.esc, P = K.P;
  var S = [];

  /* ======================= 10. Deploying: platform, Node server or static export ======================= */
  var ROUTES10 = { code: [['○', '/'], ['○', '/about'], ['●', '/blog/[slug]'], ['ƒ', '/booking'], ['ƒ', '/api/pay']] };
  var FEAT10 = ['動的レンダリング', '再検証（ISR）', 'Server Actions', 'proxy.ts', '画像の最適化', 'ファイルだけのホスティング'];
  var COLS10 = [['プラットフォーム', [1, 1, 1, 1, 1, 0]], ['Node サーバー', [1, 1, 1, 1, 1, 0]], ['静的エクスポート', [0, 0, 0, 0, 0, 1]]];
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
    level: 'pro', id: 'nx-deploy', title: 'デプロイ：サーバーか静的ファイルか', pillar: 'デプロイ', file: 'next.config.ts',
    tag: '同じ Next.js のコードを、<b>マネージドプラットフォーム</b>、自前の <b>Node サーバー</b>、<b>静的ファイル</b>のどれでも動かせます。どれが合うかは、ルートが何を使うかで決まります。',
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
      K.note('ca', 20, 290, 760, '<b>Kumo Travel のサイト：</b>全ルートが ○ か ● なので静的エクスポートが使えます。out/ フォルダを GitHub Pages に置き、<b>basePath</b> をリポジトリのパスに合わせます。', 'amber') +
      K.note('cb', 20, 290, 760, '<b>予約アプリ：</b>ƒ のルート、Server Action、ログインがあります。<b>standalone</b> でビルドし、日本のユーザーに近い東京リージョンで Docker イメージを動かします。', 'green') +
      K.note('cc', 20, 290, 760, '<b>複数の Node インスタンス</b>で動かす？デフォルトでは各インスタンスが自分のキャッシュを持ちます。共有の <b>cacheHandler</b> を設定し、再検証が全インスタンスに届くようにします。', 'purple') +
      K.moral('moral', 'まずビルド出力を読む：○ と ● はファイルにでき、ƒ にはサーバーが必要'),
    steps: K.steps(R10, [
      [[21, 22, 23], '<b>next build</b> は各ルートに印を付けます：○ 静的、● generateStaticParams による静的、ƒ 動的。この一覧で、アプリをどこで動かせるかが決まります。', 4000, 'bo'],
      [[0], '<b>マネージドプラットフォーム</b>はすべてを動かしてくれます：動的ページ、再検証、Server Action、proxy、画像の最適化。', 3600, 'h0'],
      [[10, 11, 12, 13, 15, 16, 17, 18, 19], '自前の <b>Node サーバー</b>でも同じ機能が使えます。output: \'standalone\' で、Docker イメージに入れる小さな server.js ができます。', 3800, 'h1'],
      [[0, 1, 2, 3, 8], "output: 'export' は素の <b>HTML、CSS、JS</b> を out/ に書き出します。サーバーなしで、どのファイルホストでも配信できます。", 3800, 'h2'],
      [[3, 5], '代償：サーバーがないので、動的レンダリング、再検証、Server Action、proxy は使えず、画像は最適化なしかカスタムローダーが必要です。', 4200, 'h2'],
      [[3, 4, 6], 'Kumo Travel のマーケティングサイトは ○ と ● のルートだけです。GitHub Pages への静的エクスポートで、無料・高速・パッチ当て不要です。', 3800, 'ca'],
      [[10, 11, 12], '予約アプリには ƒ のルートと Action があるのでサーバーが必要です。Docker で standalone を動かし、低遅延のために東京リージョンに置きます。', 3800, 'cb'],
      [[12], 'スケールアウトには落とし穴があります。複数インスタンスでは、共有キャッシュを設定しない限りキャッシュ済みページはインスタンスごとです。', 3800, 'cc'],
      [[21, 22, 23], 'ホスティングはルートが必要とするものから選び、その逆にはしないこと。機能を追加したらビルド出力を見直します。', 3600]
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
    level: 'pro', id: 'nx-stale-prices', title: '障害事例：セール価格が古いまま', pillar: '障害', file: 'postmortem.ts',
    tag: 'タイムセールは 10:00 に始まるのに、キャッシュ済みのページは<b>旧価格</b>のまま。実務さながらの障害を、タイムライン、影響、応急対応、<b>恒久対策</b>の順に見ます。',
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
      I(P + 'g', X11(INC11.gen), 100, 'キャッシュ済みページ： ' + yen(INC11.oldYen), { w: X11(AUTO11) - X11(INC11.gen), cls: 'tnextjs-seg gray hidden' }) +
      K.mark('gm', X11(INC11.gen), 60, 90, 'blue') + K.chip('gc', X11(INC11.gen) - 50, 30, '作成 ' + hm(INC11.gen), 'blue') +
      K.mark('sm', X11(INC11.sale), 60, 90, 'red') + K.chip('sc', X11(INC11.sale) + 10, 60, 'セール ' + hm(INC11.sale) + ': ' + yen(INC11.saleYen), 'red') +
      K.mark('fm', X11(INC11.fix), 60, 90, 'green') + K.chip('fc', X11(INC11.fix) + 8, 30, '応急対応 ' + hm(INC11.fix), 'green') +
      I(P + 'n', X11(INC11.fix), 100, '新しいページ： ' + yen(INC11.saleYen), { w: X11(660) - X11(INC11.fix), cls: 'tnextjs-seg green hidden' }) +
      K.note('sns', 20, 196, 760, 'SNS、10:05：「セールページがまだ ' + yen(INC11.oldYen) + 'のまま！」今買うお客様は<b>旧価格を支払って</b>います。', 'red') +
      K.mark('am', X11(AUTO11), 60, 90, 'amber') +
      K.chip('wc', X11(AUTO11) + 8, 60, '作り直し可能： ' + hm(AUTO11), 'amber') +
      K.note('win', 20, 196, 760, '<b>原因：</b>revalidate = 3600。09:40 に作られたページは 10:40 まで新しい扱いで、その後も最初の訪問者は古いコピーを受け取ります。', 'amber') +
      K.box('imp', 20, 196, 250, '<div class="tnextjs-hd">影響</div><div class="field"><i>誤った価格</i><b>' + WRONG11 + ' min</b></div>' +
        '<div class="field"><i>注文</i><b>' + ORD11 + '</b></div><div class="field"><i>返金</i><b>' + yen(REF11) + '</b></div>', 'red') +
      K.note('pf', 290, 196, 490, '<b>恒久対策：</b>CMS で価格を公開すると署名付き Webhook が呼ばれ、<b>revalidatePath</b> を実行します。新しい価格は数秒で反映されます。revalidate = 300 は保険として残すだけです。', 'green') +
      K.note('pm', 290, 196, 490, '<b>ポストモーテムのアクション：</b>5 分ごとにページと API の価格を比べるチェック、手動再検証の Runbook、ステージングでのセール予行演習。非難しない：直すのは人ではなくシステム。', 'blue') +
      K.moral('moral', '変更をすぐ見せる必要があるなら、変更が起きたときに再検証する'),
    steps: K.steps(R11, [
      [[1, 2, 5], 'Hanabi Market のセールページは <b>revalidate = 3600</b> の静的ページです。最後のビルドは <b>09:40</b>、通常価格 ¥3,980 のときでした。', 3800, 'gc'],
      [[6], '<b>10:00</b> にタイムセールが始まり、データベースの価格は <b>¥2,980</b> に下がります。キャッシュ済みのページはそれを知りません。', 3600, 'sc'],
      [[6], 'お客様は ¥2,980 の広告を見たのに、ページは ¥3,980 のまま。数分で SNS に苦情が出始めます。', 3600, 'sns'],
      [[2], '原因：1 時間の期間。タイマーは <b>10:40</b> より前の作り直しを許さず、その後も最初の訪問者は古いページを受け取ります。', 4000, 'wc'],
      [[7, 8, 9, 10], '当番のエンジニアが <b>10:31</b> に手動で再検証します。誤った価格は 31 分間：注文 279 件、返金 <b>¥279,000</b>。', 4000, 'imp'],
      [[7], '応急対応のあと、次の訪問者で新しいページが作られます。障害は終わりましたが、次のセールでまた起きます。', 3600, 'n'],
      [[12, 13, 14, 15, 16, 17, 18, 19, 20, 21], '恒久対策：CMS が公開時に<b>署名付き Webhook</b> を呼び、ルートがセールページと商品ページを数秒で再検証します。', 4000, 'pf'],
      [[23, 24], 'ポストモーテムで、価格チェック、Runbook、大型セール前の予行演習を追加します。見るのはシステムで、誰がミスしたかではありません。', 3800, 'pm'],
      [[18, 19], '時間ベースの再検証は保険です。データが変わる瞬間がわかるなら、その瞬間に再検証します。', 3400]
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
    level: 'pro', id: 'nx-japan-site', title: '日本向けのバイリンガルサイト', pillar: '日本市場', file: 'app/[lang]/layout.tsx',
    tag: '日本語と英語のショップ：<b>[lang]</b> セグメント、辞書、正しい <b>html lang</b>、税込価格、地域に合った日付形式。',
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
      K.note('sp', 20, 220, 360, '<b>generateStaticParams</b> が ja と en を返すので、両方の言語のツリーが静的ページとしてビルドされます。', 'blue') +
      I(P + 'rq', 20, 220, '<div class="tnextjs-code">' + esc(C12.code.req) + '</div><div class="tnextjs-hd" style="margin-top:6px">' + esc(C12.code.red) + '</div>', { w: 360, cls: 'tnextjs-note amber hidden' }) +
      K.note('n3', 20, 300, 760, '言語ごとに <b>html lang</b> を設定します。スクリーンリーダー、フォント、改行がこれに依存します。<b>alternates</b> は hreflang リンクを追加し、検索エンジンが正しい版を表示できるようにします。', 'purple') +
      K.note('n4', 20, 300, 760, '日本では消費者向けの価格は一般に<b>消費税込み</b>（標準税率 10%）で表示します。これは一般的な情報です。個別のケースは公式の情報源で確認してください。', 'red') +
      K.note('n6', 20, 300, 760, '日本語フォントは欧文フォントよりずっと大きいです。<b>next/font</b> で読み込み（セルフホスト、レイアウトずれなし）、使うウェイトだけにします。', 'amber') +
      K.note('n7', 20, 300, 760, 'ユーザーの大半は日本にいるので、サーバーとキャッシュを<b>近く</b>（東京や大阪のリージョン）に置き、日本から応答時間を測ります。', 'green') +
      K.moral('moral', 'ルート、言語タグ、数値、ホスティングまでローカライズする。言葉だけではない'),
    steps: K.steps(R12, [
      [[0, 1, 2, 3, 4, 5, 6], '言語を <b>[lang]</b> セグメントで URL に入れます。generateStaticParams が <b>/ja</b> と <b>/en</b> を事前にビルドします。', 3800, 'sp'],
      [[19, 20], '日本語のブラウザで訪問者が <b>/</b> を開きます。proxy.ts が Accept-Language を読み、<b>/ja</b> にリダイレクトします。', 3800, 'rq'],
      [[30, 31, 32], '文章は言語ごとの<b>辞書</b>からサーバーで読み込むので、翻訳ファイルはブラウザに送られません。', 3800, 'vj'],
      [[8, 9, 10, 11, 12, 15, 16, 17], '各ツリーは自分の <b>html lang</b> を描画し、alternates がどの URL がどの言語かを検索エンジンに伝えます。', 3800, 'n3'],
      [[22, 23, 24, 25, 26], '価格：¥1,800 に 10% の税を足して <b>1,980円（税込）</b>と表示します。数値は手作業ではなく Intl で整えます。', 4000, 'n4'],
      [[27, 28], '日付もロケールに従います。同じ Date から、日本語では <b>2026/12/25</b>、英語では <b>Dec 25, 2026</b> です。', 3600, 'vjd'],
      [[12], 'フォントは日本語サイトの隠れたコストです。next/font はフォントをセルフホストし、読み込み時に文字がずれるのを防ぎます。', 3600, 'n6'],
      [[0], '最後にホスティング：日本のユーザーには、日本にあるサーバーとキャッシュのほうが速くページを届けられます。', 3400, 'n7'],
      [[0, 4, 5], '良い日本語サイトは、翻訳した文字列だけではありません。URL、html lang、価格、日付、フォント、ホスティングまで変わります。', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'nx-deploy': {
      facts: [["output: 'export'", '静的な HTML、CSS、JS を out/ に作り、どのファイルホストでも使える'], ["output: 'standalone'", '必要な依存関係だけを含む最小の Node サーバー（server.js）を作る'],
        ['basePath', 'アプリがドメインのルートで配信されないときの URL 接頭辞。例：GitHub Pages のプロジェクトサイト'], ['cacheHandler', 'インスタンス間で共有する場所にキャッシュを保存する next.config のオプション']],
      pitfalls: ['静的エクスポートを選んだあとで Server Action や revalidate を追加する。ビルドが失敗するか、機能が欠けます。',
        'standalone の Docker イメージに public/ と .next/static をコピーし忘れる。', 'デフォルトのインスタンスごとのキャッシュで複数インスタンスを動かし、一部のユーザーに古いページが見える理由がわからない。'],
      uses: ['ドキュメント、ポートフォリオ、マーケティングサイトを静的エクスポートで。', 'ログインや決済のあるアプリを、プラットフォームやコンテナ（ECS、Cloud Run、Kubernetes）で。'],
      interview: [{ q: 'Next.js の静的エクスポートで失われるものは？', a: 'リクエスト時にサーバーが必要なものすべて：動的レンダリング、再検証、Server Action、proxy、Cookie とヘッダー、デフォルトの画像最適化。' },
        { q: 'プラットフォームではなくセルフホストを選ぶ理由は？', a: 'データの保管場所や社内ルール、既存のクラウド契約、規模が大きいときのコスト、ほかのサービスの隣で動かす必要など。その代わり、スケーリング、キャッシュ、更新は自分で担います。' }]
    },
    'nx-stale-prices': {
      facts: [['オンデマンド再検証', 'データが変わったときに呼ぶ revalidatePath や revalidateTag'], ['Webhook', '何かが起きたときに、別のシステム（ここでは CMS）から来る HTTP 呼び出し'],
        ['合成監視', 'ユーザーのようにページを読み込み、結果を確認する定期実行のスクリプト'], ['非難しないポストモーテム', '責める人ではなく、システムの原因を探す振り返り']],
      pitfalls: ['変わる時刻がわかっているデータ（セール、発売）に長い revalidate を使う。', '署名チェックのない Webhook エンドポイント。',
        '手作業で直してチケットを閉じ、次のセールで同じ障害を起こす。'],
      uses: ['EC サイトのタイムセールやキャンペーン開始。', 'ニュース、在庫やチケットの残数など、すぐ更新が必要なページ。'],
      interview: [{ q: 'セール開始後、キャッシュされたページの価格が間違っていました。恒久的に直すには？', a: '価格を変えるシステムから再検証を起こし（revalidatePath か revalidateTag を呼ぶルートへの署名付き Webhook）、保険として短めの時間ベース revalidate を残し、ページと API の価格を比べるチェックを追加します。' },
        { q: '障害のポストモーテムに入れるものは？', a: 'タイムライン、数値での影響、根本原因、うまくいったこと・いかなかったこと、担当者と期日付きのアクション。個人を責めないこと。' }]
    },
    'nx-japan-site': {
      facts: [['[lang] セグメント', '/ja や /en のようにロケールを持つ動的ルートセグメント'], ['hreflang', 'どの URL がどの言語を提供しているかを検索エンジンに伝えるリンク'],
        ['税込表示', '日本では消費者向け価格は一般に消費税込みで表示する。公式の情報源で確認すること'], ['Intl', 'ロケールに応じた数値、通貨、日付を扱う JavaScript の組み込み API']],
      pitfalls: ['文字列は翻訳したのに html lang="en" のまま。アクセシビリティとフォント選択に悪影響があります。', '価格や日付を Intl ではなく文字列の連結で作る。',
        '日本語フォントの全ウェイトを読み込み、ページごとに数 MB を足してしまう。'],
      uses: ['海外の顧客にも販売する日本企業。', 'ローカライズしたサイトで日本市場に参入する海外企業。'],
      interview: [{ q: 'Next.js App Router のサイトに日本語と英語を追加するには？', a: 'generateStaticParams 付きの [lang] セグメント、サーバーで読み込むロケールごとの辞書、レイアウトで設定する html lang、hreflang の alternates、そして Accept-Language や保存した設定で / をリダイレクトする proxy です。' },
        { q: '日本のショップの価格で特別なことは？', a: '通常は小数なしの円で税込表示します（例：1,980円（税込））。Intl で整え、現行のルールは公式の情報源で確認します。' }]
    }
  });
})();
