/* GraphQL track: Real-world lessons (level 'pro'). Uses the stage kit window.GQL from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (GQL.lesson folds the step table), so jumping lands on the
 * same picture as playback. Every class and id starts with gql.
 * People, companies and figures are fictional examples (Hanamichi Mart, Sakura Systems). */
(function () {
  'use strict';
  var G = window.GQL, esc = G.esc, I = LL.item;
  var S = [];
  var MS = function (v) { return v.toLocaleString('en-US') + ' ms'; };

  /* ======================= 11. A GraphQL BFF for a retail app ======================= */
  var SVC11 = ['/user/profile', '/points/balance', '/flyers/weekly', '/coupons', '/stores/nearby', '/recommendations', '/notices'];
  var KB11 = [12, 2, 96, 34, 18, 41, 7];
  var SUM11 = KB11.reduce(function (s, v) { return s + v; }, 0), GQLKB11 = 38, P75A11 = 1.9, P75B11 = 1.1;
  if (SVC11.length !== 7 || SUM11 !== 210 || Math.round((P75A11 - P75B11) * 10) !== 8) throw new Error('rest-to-graphql: data drifted');
  var C11 = { code: {
    kb: function (v) { return v + ' KB'; }, s: function (v) { return v.toFixed(1) + ' s'; }, n: function (v) { return String(v); },
    bff: 'POST /graphql\nquery Home'
  } };
  var Y11 = function (i) { return 14 + i * 42; };
  var svc11 = SVC11.map(function (p, i) { return G.chip('gql11-s' + i, 560, Y11(i), '<span class="gql-mono">' + p + '</span>', 'gray'); });
  var wa11 = SVC11.map(function (p, i) { return G.wire('gql11-a' + i, 'M 172 120 L 556 ' + (Y11(i) + 14), { marker: 'none' }); });
  var wb11 = SVC11.map(function (p, i) { return G.wire('gql11-b' + i, 'M 432 170 L 556 ' + (Y11(i) + 14), { marker: 'none' }); });
  var ids11 = function (p) { return SVC11.map(function (s, i) { return p + i; }).join(' '); };
  var SV11 = ids11('gql11-s'), WA11 = ids11('gql11-a'), WB11 = ids11('gql11-b');
  var red11 = {}, gray11 = {};
  SVC11.forEach(function (s, i) { red11['gql11-a' + i] = 'red'; gray11['gql11-a' + i] = 'none'; });
  S.push(G.lesson({
    level: 'pro', id: 'rest-to-graphql', title: 'クライアント事例：小売アプリのGraphQL BFF', pillar: '実務', file: 'homeBff.js',
    tag: 'スーパーのアプリがモバイルで遅い。チームは書き直す代わりに、既存のRESTサービスの前に<b>GraphQL BFF</b>を置き、<b>1画面ずつ</b>移行します。',
    code: [
      '// Hanamichi Mart app · GraphQL BFF over existing REST (fictional)',
      'const typeDefs = `',
      '  type Query { home(storeId: ID!): Home! }',
      '  type Home {',
      '    member: Member!                 # /user/profile + /points/balance',
      '    flyer: Flyer                    # nullable: may fail on its own',
      '    coupons(first: Int = 5): [Coupon!]!',
      '    nearbyStores: [Store!]!',
      '    picks: [Product!]               # /recommendations',
      '  }`;',
      '',
      'const resolvers = { Home: {',
      '  member: (_, __, { rest, user }) => rest.get(`/user/profile/${user.id}`),',
      '  flyer: ({ storeId }, _, { rest }) =>',
      '    rest.get(`/flyers/weekly?store=${storeId}`, { timeoutMs: 400 }),',
      '  picks: (_, __, { loaders, user }) => loaders.picks.load(user.id),',
      '} };',
      '',
      '// rollout: Home (month 1) → Search (month 2) → Cart (month 3)',
      '// keep REST running: older app versions still call it',
      '// Home: 7 requests → 1 · 210 KB → 38 KB · p75 1.9 s → 1.1 s'
    ].join('\n'),
    items: wa11.concat(wb11, [
      G.wire('gql11-wc', 'M 172 150 L 288 170'),
      G.box('gql11-ph', 20, 40, 150, '<div class="gql-hd">ホーム画面</div><div class="gql-sm">ポイント<br>週替わりチラシ<br>クーポン<br>近くの店舗<br>おすすめ<br>お知らせ</div>', 'blue'),
      G.box('gql11-oa', 200, 14, 330, '<div class="gql-hd">A · 全サービスをGraphQLで書き直す</div><div class="gql-sm">何か月もかかり、全チーム参加、高リスク</div>', 'gray'),
      G.box('gql11-ob', 200, 96, 330, '<div class="gql-hd">B · 前段にGraphQL BFFを追加</div><div class="gql-sm">サービスはそのまま、新しい層が1つ</div>', 'gray'),
      G.box('gql11-bff', 290, 130, 140, '<div class="gql-hd">GraphQL BFF</div><div class="gql-pre">' + esc(C11.code.bff) + '</div>', 'purple'),
      G.box('gql11-m', 20, 262, 250, '<div class="gql-hd">ホーム画面（実機計測）</div>' +
        G.row('リクエスト', '<span id="gql11-m0"></span>') + G.row('ダウンロード', '<span id="gql11-m1"></span>') + G.row('p75 load', '<span id="gql11-m2"></span>') + G.bar('gql11-mb', 'blue'), 'gray'),
      G.note('gql11-nt', 200, 14, 330, '', 'amber'),
      G.chip('gql11-t0', 290, 340, '1か月目 · ホーム', 'green'), G.chip('gql11-t1', 425, 340, '2か月目 · 検索', 'gray'), G.chip('gql11-t2', 582, 340, '3か月目 · カート', 'gray'),
      G.moral('gql11-moral', 'GraphQLを前に置き、1画面ずつ移し、測る')
    ], svc11),
    texts: { 'gql11-m0': C11.code.n(SVC11.length), 'gql11-m1': C11.code.kb(SUM11), 'gql11-m2': C11.code.s(P75A11), 'gql11-nt': '' },
    bars: { 'gql11-mb': 100 },
    steps: [
      [[0], 'Hanamichi Martアプリのホーム画面は、スマホから直接<b>7つのRESTエンドポイント</b>を呼んでいます。それぞれ別のチームが作ったものです。', { on: 'gql11-ph ' + SV11 + ' ' + WA11, tone: red11 }, 3800],
      [[20], '実機で計測：<b>7リクエスト</b>、<b>210 KB</b>、p75の読み込み時間は<b>1.9秒</b>。多くのお客様は混んだ電車の中でアプリを開きます。', { add: 'gql11-m', tone: { 'gql11-m': 'red' }, hot: 'gql11-m' }, 4000],
      [[0], '選択肢は2つ。A：全サービスをGraphQLで書き直す。B：前段に<b>BFF</b>（backend for frontend）を置き、サービスには手を付けない。クライアントは<b>B</b>を選びます。', { add: 'gql11-oa gql11-ob', tone: { 'gql11-ob': 'green' }, dim: 'gql11-oa', hot: 'gql11-ob' }, 4200],
      [[1, 2, 3, 4, 5, 6, 7, 8, 9], 'スマホはBFFに<b>1つのクエリ</b>を送るだけになりました。BFFはデータセンター内の数ミリ秒先にある7つのサービスを並列に呼びます。', { del: 'gql11-oa gql11-ob ' + WA11, add: 'gql11-bff gql11-wc ' + WB11, tone: gray11 }, 4200],
      [[20], '切り替え後のホーム画面：<b>1リクエスト</b>、<b>38 KB</b>、p75は<b>1.1秒</b>。スマホは画面に表示するフィールドだけを受け取ります。', { tone: { 'gql11-m': 'green' }, text: { 'gql11-m0': C11.code.n(1), 'gql11-m1': C11.code.kb(GQLKB11), 'gql11-m2': C11.code.s(P75B11) }, bar: { 'gql11-mb': Math.round(P75B11 / P75A11 * 100) }, flash: 'gql11-m' }, 4000],
      [[13, 14, 15], 'リスクが2つサーバー側へ移ります：<b>HTTP越しのN+1</b>（ローダーとバッチエンドポイントで対処）と、1つの遅いサービスです。flyerには400 msの制限があり、null可能です。', { add: 'gql11-nt', text: { 'gql11-nt': 'チラシのサービスが遅くても、ポイントやクーポンを止めてはいけません：<b>タイムアウト + null可能</b>。' } }, 4200],
      [[18], '展開は機能フラグを使って<b>1画面ずつ</b>進めます：まずホーム、次に検索、そしてカート。次に進む前に毎回測ります。', { add: 'gql11-t0 gql11-t1 gql11-t2', text: { 'gql11-nt': '画面ごとの機能フラグ：数値が悪化したら数分でRESTに戻せます。' } }, 4000],
      [[19], 'RESTエンドポイントは残します。古いアプリのバージョンは何か月もそれを呼び続けるので、トラフィックが<b>ほぼゼロ</b>になってから廃止します。', { add: WA11, tone: { 'gql11-t1': 'green', 'gql11-nt': 'amber' }, dim: WA11, text: { 'gql11-nt': '古いアプリのバージョンはまだRESTを呼んでいます。各エンドポイントは、トラフィックがほぼゼロになってから廃止します。' } }, 4200],
      [[20], '一気に書き直さない：新しい層を1つ置き、画面ごとに測り、どの段階でも戻れるようにする。', { add: 'gql11-moral', del: 'gql11-nt ' + WA11 }, 3600]
    ]
  }));

  /* ======================= 12. Evolving a schema without versions ======================= */
  var ITEMS12 = [['煎茶の茶葉', 1000, 8], ['急須', 3000, 10]];
  var INC12 = ITEMS12.map(function (r) { return Math.floor(r[1] * (100 + r[2]) / 100); });
  var VER12 = [['アプリ 3.2', 40], ['アプリ 3.3', 12], ['Web', 0]];
  var MON12 = [52, 18, 6, 0.4], LIMIT12 = 0.5;
  var TOT12 = VER12.reduce(function (s, r) { return s + r[1]; }, 0);
  if (INC12[0] !== 1080 || INC12[1] !== 3300 || TOT12 !== MON12[0] || !(MON12[3] < LIMIT12)) throw new Error('schema-evolution: data drifted');
  var C12 = { code: {
    l: ['type Product {', '  id: ID!', '  name: String!', '  price: Int!', ' ', '}'],
    dep: '  price: Int! @deprecated(\n    reason: "Use priceInfo")',
    pi: '  priceInfo: PriceInfo!',
    yen: function (v) { return '¥' + v.toLocaleString('en-US'); },
    pct: function (v) { return v + '%'; },
    row: function (r, i) { return '¥' + r[1].toLocaleString('en-US') + ' + ' + r[2] + '% → ¥' + INC12[i].toLocaleString('en-US'); },
    ciBad: '✗ Product.price removed\n  still used by 52% of requests',
    ciOk: '✓ Product.price removed\n  0.4% for 30 days, approved'
  } };
  var monRow12 = function (v, i) { return G.row('経過月 ' + i, C12.code.pct(v)) + G.bar('gql12-mb' + i, i === 3 ? 'green' : 'amber'); };
  var MB0 = { 'gql12-mb0': 0, 'gql12-mb1': 0, 'gql12-mb2': 0, 'gql12-mb3': 0 }, MBF = {};
  MON12.forEach(function (v, i) { MBF['gql12-mb' + i] = Math.max(2, Math.round(v / MON12[0] * 100)); });
  S.push(G.lesson({
    level: 'pro', id: 'schema-evolution', title: 'バージョンなしでスキーマを進化させる', pillar: '実務', file: 'priceInfo.js',
    tag: 'GraphQL APIにはふつう/v2がありません。新しいフィールドを<b>追加</b>し、古いものを<b>非推奨</b>にし、誰がまだ使っているか<b>測り</b>、それから初めて<b>削除</b>します。',
    code: [
      '// Hanamichi Mart API · moving from price to priceInfo (fictional)',
      'const typeDefs = `',
      '  type Product {',
      '    id: ID!',
      '    name: String!',
      '    price: Int! @deprecated(reason: "Use priceInfo")',
      '    priceInfo: PriceInfo!',
      '  }',
      '  type PriceInfo {',
      '    amount: Int!        # yen, tax excluded',
      '    taxRate: Int!       # 10, or 8 for food (reduced rate)',
      '    taxIncluded: Int!   # what the shelf label shows',
      '  }`;',
      'const resolvers = { Product: { priceInfo: (p) => {',
      '  const taxRate = p.isFood ? 8 : 10;',
      '  return { amount: p.price, taxRate,',
      '    taxIncluded: Math.floor(p.price * (100 + taxRate) / 100) };',
      '} } };',
      '// safe: add a field, an optional argument or a type',
      '// breaking: remove or rename a field, change its type or meaning,',
      '//           add a required argument'
    ].join('\n'),
    items: [
      G.box('gql12-sc', 20, 14, 270, G.lines('gql12-l', C12.code.l), 'purple'),
      G.box('gql12-cl', 20, 196, 270, '<div class="gql-hd">安全</div><div class="gql-sm">フィールドの追加 · 任意の引数の追加 · 型の追加</div>' +
        '<div class="gql-hd" style="margin-top:8px">破壊的</div><div class="gql-sm">フィールドの削除・名前変更 · 型の変更 · 必須引数の追加 · <b>値の意味の変更</b></div>', 'gray'),
      G.box('gql12-px', 310, 14, 250, '<div class="gql-hd">priceInfo.taxIncluded</div>' + ITEMS12.map(function (r, i) { return '<div class="gql-sm">' + r[0] + '</div><div class="gql-mono">' + esc(C12.code.row(r, i)) + '</div>'; }).join(''), 'green'),
      G.box('gql12-us', 310, 148, 250, '<div class="gql-hd">priceを読むリクエスト</div>' + VER12.map(function (r) { return G.row(r[0], C12.code.pct(r[1])); }).join('') +
        G.row('合計', C12.code.pct(TOT12)), 'amber'),
      G.box('gql12-mo', 580, 14, 200, '<div class="gql-hd">新アプリのリリース後</div>' + MON12.map(monRow12).join(''), 'gray'),
      G.box('gql12-ci', 310, 282, 250, '<div class="gql-hd">CIのスキーマチェック</div><div class="gql-pre" id="gql12-cit"></div>', 'gray'),
      G.note('gql12-nt', 580, 262, 200, '', 'amber'),
      G.moral('gql12-moral', '追加し、非推奨にし、測ってから削除する')
    ],
    parts: 'gql12-l3 gql12-l4',
    texts: { 'gql12-l3': esc(C12.code.l[3]), 'gql12-l4': ' ', 'gql12-cit': esc(C12.code.ciBad), 'gql12-nt': '' },
    bars: MB0,
    steps: [
      [[2, 3, 4, 5], 'Product.priceは円のIntで、<b>税抜</b>です。クライアントは今、食品には<b>8%の軽減税率</b>を適用した、税込の棚札価格を求めています。', { on: 'gql12-sc', hot: 'gql12-l3' }, 4000],
      [[18, 19, 20], 'priceの意味を「税込」に変えるだけだと、型は同じでも気づかないうちに<b>すべてのクライアントが壊れます</b>。意味の変更も破壊的変更です。', { add: 'gql12-cl', hot: 'gql12-cl' }, 4200],
      [[6, 8, 9, 10, 11, 13, 14, 15, 16], '代わりに、priceの隣にpriceInfoを<b>追加</b>します。フィールドの追加は誰も壊しません：古いアプリは無視し、新しい画面が使います。', { add: 'gql12-px', text: { 'gql12-l4': esc(C12.code.pi) }, hot: 'gql12-l4 gql12-px' }, 4200],
      [[5], '古いフィールドに理由つきで<b>@deprecated</b>を付けます。これでエディターやコード生成ツールが、まだpriceを選択している人に警告します。', { text: { 'gql12-l3': esc(C12.code.dep), 'gql12-l4': esc(C12.code.pi) }, hot: 'gql12-l3' }, 3800],
      [[5], '次に<b>測ります</b>。オペレーションログを見ると、priceを読んでいるのはアプリ3.2と3.3で、合わせて商品リクエストの<b>52%</b>。Webアプリは移行済みです。', { add: 'gql12-us', hot: 'gql12-us' }, 4000],
      [[5], 'アプリ3.4はpriceInfoを使って出ますが、スマホの更新はゆっくりです。利用は月ごとに減ります：52%、18%、6%、<b>0.4%</b>。', { add: 'gql12-mo', bar: MBF, hot: 'gql12-mo' }, 4000],
      [[5], '<b>CIのスキーマチェック</b>が各変更を実際のトラフィックと照らし合わせます。リクエストの半分が使っているうちのprice削除はブロックされます。', { add: 'gql12-ci', tone: { 'gql12-ci': 'red' }, flash: 'gql12-ci' }, 4000],
      [[5], '合意したルール：30日間0.5%未満、さらに古いスマホに更新を求める最低アプリバージョン。これで削除が通ります。', { add: 'gql12-nt', tone: { 'gql12-ci': 'green' }, text: { 'gql12-cit': esc(C12.code.ciOk), 'gql12-nt': 'クライアントと書面で合意したルール：<b>30日間 &lt; 0.5%</b>。' }, flash: 'gql12-ci' }, 4200],
      [[18, 19, 20], 'フィールドを慎重に増やし、慎重に引退させる1つのスキーマ。クライアントは自分のペースで更新でき、誰も驚かされません。', { add: 'gql12-moral', del: 'gql12-nt' }, 3600]
    ]
  }));

  /* ======================= 13. Incident: slow pages on sale day ======================= */
  var P13 = [180, 190, 2400, 2350, 520, 510, 210];
  var T13 = ['11:50', '12:00', '12:06', '12:12', '12:18', '13:00', '14:30'];
  var TONE13 = ['green', 'green', 'red', 'red', 'amber', 'amber', 'green'];
  var PV13 = 600, ITEMS13 = 48, CAP13 = 5000;
  var CALLS13 = PV13 * ITEMS13;
  if (CALLS13 !== 28800 || !(PV13 < CAP13) || Math.max.apply(null, P13) !== 2400) throw new Error('latency-incident: data drifted');
  var H13 = 110, X13 = 36;
  var col13 = P13.map(function (v, i) {
    var h = Math.max(4, Math.round(v / 2400 * H13));
    return { id: 'gql13-c' + i, tone: TONE13[i], pos: [X13 + i * 54, 40], html: I('gql13-c' + i, X13 + i * 54, 40,
      '<div class="gql-colv">' + v.toLocaleString('en-US') + '</div><div class="gql-colb" style="height:' + h + 'px"></div><div class="gql-colt">' + T13[i] + '</div>',
      { w: 48, h: 150, cls: 'gql-col ' + TONE13[i] + ' hidden' }) };
  });
  var C13 = { code: {
    n: function (v) { return v.toLocaleString('en-US'); },
    stockA: '×48 · ≈1,900 ms', stockB: '×48 · ≤300 ms', stockC: '1 batch · 120 ms', prod: '40 ms'
  } };
  var chs13 = function (id, x, html, tone) { return { id: id, tone: tone, pos: [x, 224], html: I(id, x, 224, html, { cls: 'chip gql-chs ' + tone + ' hidden' }) }; };
  var COLS13 = function (k) { return P13.slice(0, k).map(function (v, i) { return 'gql13-c' + i; }).join(' '); };
  S.push(G.lesson({
    level: 'pro', id: 'latency-incident', title: '障害対応：セール当日にページが遅い', pillar: '実務', file: 'stockIncident.js',
    tag: 'セール当日の正午、商品ページが<b>2.4秒</b>まで遅くなります。チームはトレースを読み、数分で<b>影響を抑え</b>、原因を<b>修正</b>し、報告書を書きます。',
    code: [
      '// Sakura Systems · incident 2026-11-11 · fashion shop API (fictional)',
      '// 12:00 sale starts · 12:06 alert: p95 2,400 ms (normal 180 ms)',
      '// trace: Query.products 40 ms, then 48 Product.stock spans ≈ 1,900 ms',
      '',
      '// before: one HTTP call per product (N+1 over HTTP)',
      'const before = { Product: {',
      '  stock: (p, _, { http }) => http.get(`/inventory/${p.sku}`),',
      '} };',
      '',
      '// 12:18 mitigation: time limit; stock is nullable',
      'const mitigated = { Product: {',
      '  // throws after 300 ms → stock: null + an errors entry, page still renders',
      '  stock: (p, _, { http }) => http.get(`/inventory/${p.sku}`, { timeoutMs: 300 }),',
      '} };',
      '',
      '// 14:30 fix: batch endpoint + DataLoader (1 call per page)',
      'const stockLoader = () => new DataLoader(async (skus) => {',
      "  const counts = await http.post('/inventory/batch', { skus });",
      '  return skus.map((s) => counts[s] ?? null);',
      '});',
      'const fixed = { Product: { stock: (p, _, { loaders }) => loaders.stock.load(p.sku) } };',
      '// plus: 30 s cache of counts in the BFF; placeOrder checks stock again'
    ].join('\n'),
    items: [G.box('gql13-ch', 20, 14, 400, '<div class="gql-hd">商品ページのp95（ms）</div>', 'gray', 196)].concat(col13, [
      chs13('gql13-t0', 20, '12:00 セール', 'blue'), chs13('gql13-t1', 120, '12:06 アラート', 'red'),
      chs13('gql13-t2', 220, '12:18 時間制限', 'amber'), chs13('gql13-t3', 350, '14:30 修正', 'green'),
      G.box('gql13-tr', 440, 14, 340, '<div class="gql-hd">遅いリクエスト1件のトレース</div>' +
        G.row('Query.products', C13.code.prod) + G.bar('gql13-tb0', 'blue') + G.row('Product.stock', '<span id="gql13-tv"></span>') + G.bar('gql13-tb1', 'red'), 'gray'),
      G.box('gql13-ld', 440, 150, 340, '<div class="gql-hd">在庫サービスへの負荷</div>' +
        G.row('ページビュー / 秒', C13.code.n(PV13)) + G.row('1ページの商品数', ITEMS13) + G.row('在庫呼び出し / 秒', '<span id="gql13-lc"></span>') + G.row('処理能力 / 秒', C13.code.n(CAP13)), 'gray'),
      G.box('gql13-rp', 20, 270, 400, '<div class="gql-hd">障害報告書</div><div class="gql-sm" id="gql13-rpt"></div>', 'purple'),
      G.note('gql13-nt', 440, 286, 340, '', 'amber'),
      G.moral('gql13-moral', 'まず影響を抑え、原因を直し、繰り返しにくくする')
    ]),
    parts: '',
    texts: { 'gql13-tv': esc(C13.code.stockA), 'gql13-lc': C13.code.n(CALLS13), 'gql13-rpt': '', 'gql13-nt': '' },
    bars: { 'gql13-tb0': 0, 'gql13-tb1': 0 },
    steps: [
      [[1], 'ファッション通販のセールが<b>12:00</b>に始まります。12:06には商品ページのp95が180 msから<b>2,400 ms</b>に跳ね上がり、アラートが鳴ります。', { on: 'gql13-ch ' + COLS13(3) + ' gql13-t0 gql13-t1' }, 4000],
      [[2], 'オンコールのエンジニアが<b>トレース</b>を開きます。Query.productsは40 ms。その後、<b>48個のProduct.stock</b>スパンがそれぞれ約1,900 ms待っています。', { add: 'gql13-tr', bar: { 'gql13-tb0': 2, 'gql13-tb1': 79 }, hot: 'gql13-tr' }, 4000],
      [[4, 5, 6, 7], 'ページごとに<b>48回の在庫呼び出し</b>。毎秒600ページなら、5,000回向けのサービスに<b>毎秒28,800回</b>。飽和しています。', { add: 'gql13-ld ' + COLS13(4), tone: { 'gql13-ld': 'red' }, hot: 'gql13-ld' }, 4200],
      [[9, 10, 11, 12], '<b>まず影響を抑えます。</b>12:18に300 msの時間制限をリリース。stockはnull可能なので、ページは表示され「在庫はカートで確認」と出ます。p95は520 msに下がります。', { add: COLS13(6) + ' gql13-t2', text: { 'gql13-tv': esc(C13.code.stockB) }, bar: { 'gql13-tb1': 13 }, hot: 'gql13-c4' }, 4200],
      [[15, 16, 17, 18, 19, 20], '<b>次に原因を直します。</b>バッチエンドポイントとDataLoaderで、在庫呼び出しはページごとに1回、<b>毎秒600回</b>に。p95は210 msに戻ります。', { add: COLS13(7) + ' gql13-t3', tone: { 'gql13-ld': 'green' }, text: { 'gql13-tv': esc(C13.code.stockC), 'gql13-lc': C13.code.n(PV13) }, bar: { 'gql13-tb1': 5 }, hot: 'gql13-c6', flash: 'gql13-lc' }, 4200],
      [[21], '在庫数はBFFで30秒キャッシュします。数が少し古いこともあるので、<b>placeOrder</b>ミューテーションが販売前に在庫を再確認します。', { add: 'gql13-nt', text: { 'gql13-nt': '表示用にキャッシュし、<b>書き込み時に再確認</b>：売り切れた品は売らない。' } }, 4000],
      [[0, 1, 2], 'クライアントは書面の<b>障害報告書</b>を期待します：経緯、影響、原因、対応、再発防止を、個人を責めずに書きます。', { add: 'gql13-rp', text: { 'gql13-rpt': '経緯 · 影響 · 原因：在庫へのN+1呼び出し · 対応：バッチ + DataLoader' } }, 4200],
      [[0], '再発防止：<b>リゾルバーごとのp95</b>のアラート、毎回のセール前に実際のクエリでの負荷試験、新しいリストフィールドのN+1レビュー。', { text: { 'gql13-rpt': '経緯 · 影響 · 原因：在庫へのN+1呼び出し · 対応：バッチ + DataLoader · <b>再発防止</b>：リゾルバーp95アラート、セール前の負荷試験、N+1レビュー', 'gql13-nt': 'アプリの<b>実際のクエリ</b>を使い、セール当日並みのトラフィックで負荷試験をします。' } }, 4200],
      [[20, 21], '被害を食い止め、原因を取り除き、同じバグが次のセールに届かないようプロセスを変える。', { add: 'gql13-moral', del: 'gql13-nt' }, 3600]
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rest-to-graphql': {
      facts: [['BFF', 'Backend for frontend：1つのアプリや画面群に合わせて作るサーバー層'],
        ['ストラングラーパターン', '古いシステムを一度に切り替えず、安定した前面の裏で少しずつ置き換えること'],
        ['機能フラグ', '新しいリリースなしに新機能をオン・オフできるスイッチ'],
        ['p75 / p95', 'リクエストの75% / 95%がその時間内に終わる値。ユーザー体験を見るには平均より適している']],
      pitfalls: ['すべてのバックエンドを一度に書き直すこと。効果が何か月も遅れ、リスクが積み上がります。',
        'バッチ化せずにN+1をスマホからBFFへ移すこと。スマホは速くなっても、サービスが苦しみます。',
        '古いアプリのバージョンがまだ依存しているのにRESTを止めること。'],
      uses: ['多くの既存サービスを1つのホーム画面にまとめる小売、旅行、銀行のアプリ。', 'バックエンドはそれぞれの言語のまま、iOS・Android・Web向けに1つのスキーマが欲しいチーム。'],
      interview: [{ q: '多くのRESTサービスがある会社に、GraphQLをどう導入しますか？', a: '既存サービスの前にGraphQL BFFを置き、フラグで1画面ずつ移し、下流の呼び出しをバッチ化し、各段階を測り、古いクライアントがいなくなるまでRESTを残します。' },
        { q: '平均ではなくp75やp95を測るのはなぜですか？', a: '平均は遅いリクエストを隠します。パーセンタイルは、大多数のユーザーと最も遅いユーザーが実際に体験していることを示します。' }]
    },
    'schema-evolution': {
      facts: [['@deprecated', 'フィールドやenumの値が廃止予定であることを、理由とともに示す組み込みディレクティブ'],
        ['破壊的変更', '既存の正しいクライアントのクエリを失敗させたり、データを誤読させたりしうる変更'],
        ['フィールドの利用状況', 'どのオペレーションやクライアントがまだそのフィールドを選択しているかの集計。オペレーションログから取る'],
        ['スキーマチェック', '新しいスキーマを古いスキーマや実際のトラフィックと比較するCIのステップ']],
      pitfalls: ['名前と型をそのままに、値の意味を変えること。クライアントに警告するツールはありません。',
        '実際の利用が少なくなったときではなく、日付でフィールドを削除すること。',
        'モバイルアプリが更新されないまま長くインストールされ続けることを忘れること。'],
      uses: ['日本の店舗が消費者に示すように、価格を税込の金額へ移行する。', '古いアプリを動かしたまま、業務の変化に合わせてフィールド名を変える。'],
      interview: [{ q: 'GraphQL APIからフィールドを削除するにはどうしますか？', a: '代わりを追加し、古いフィールドに理由つきで@deprecatedを付け、どのクライアントがまだ使っているか追跡し、しきい値を合意し、利用がそれを下回り続けたら削除します。' },
        { q: '新しいenumの値を追加するのは安全ですか？', a: 'スキーマとしては追加ですが、すべての値で分岐するクライアントは壊れるかもしれません。クライアントは未知の値を扱えるようにし、変更は事前に告知すべきです。' }]
    },
    'latency-incident': {
      facts: [['トレース', '1つのリクエストを時間付きのスパンに分けた記録。例：リゾルバーごとに1スパン'],
        ['影響の抑制（ミティゲーション）', '根本原因を直す前に、ユーザーへの影響を抑える素早い変更'],
        ['障害報告書', '日本のIT案件で一般的な書面の障害報告：経緯、影響、原因、対応、再発防止'],
        ['ブレームレスなふりかえり', '原因を個人ではなく、仕組みやプロセスに探すふりかえり']],
      pitfalls: ['ユーザーが困っている最中に根本原因をデバッグすること。まず影響を抑えます。',
        'アプリが実際に送るクエリではなく、作り物のクエリで負荷試験をすること。',
        '在庫や価格をキャッシュし、注文確定時にもキャッシュを信じること。'],
      uses: ['急にトラフィックが増えるセール日、チケット発売、キャンペーン開始。', '障害のあとに明確な書面の報告が通常求められる、日本のクライアント向け報告。'],
      interview: [{ q: 'ページが遅く、トレースに同じ子スパンがたくさん並んでいます。何を疑いますか？', a: 'N+1のパターンです：項目ごとに下流のサービスを呼ぶリストフィールド。ローダーとバッチエンドポイントでまとめます。' },
        { q: '良い障害報告書には何を書きますか？', a: '経緯、ユーザーへの影響、根本原因、対応、そして担当者と期日つきの再発防止策を、個人を責めずに書きます。' }]
    }
  });
})();
