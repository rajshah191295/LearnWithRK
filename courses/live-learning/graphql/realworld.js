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
    level: 'pro', id: 'rest-to-graphql', title: 'Client Case: A GraphQL BFF for a Retail App', pillar: 'Real world', file: 'homeBff.js',
    tag: 'A supermarket app is slow on mobile. Instead of a rewrite, the team puts a <b>GraphQL BFF</b> in front of the existing REST services and moves <b>one screen at a time</b>.',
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
      G.box('gql11-ph', 20, 40, 150, '<div class="gql-hd">Home screen</div><div class="gql-sm">Points<br>Weekly flyer<br>Coupons<br>Nearby stores<br>Picks for you<br>Notices</div>', 'blue'),
      G.box('gql11-oa', 200, 14, 330, '<div class="gql-hd">A · Rewrite every service in GraphQL</div><div class="gql-sm">Many months, every team, high risk</div>', 'gray'),
      G.box('gql11-ob', 200, 96, 330, '<div class="gql-hd">B · Add a GraphQL BFF in front</div><div class="gql-sm">Services stay as they are; one new layer</div>', 'gray'),
      G.box('gql11-bff', 290, 130, 140, '<div class="gql-hd">GraphQL BFF</div><div class="gql-pre">' + esc(C11.code.bff) + '</div>', 'purple'),
      G.box('gql11-m', 20, 262, 250, '<div class="gql-hd">Home screen, real phones</div>' +
        G.row('Requests', '<span id="gql11-m0"></span>') + G.row('Downloaded', '<span id="gql11-m1"></span>') + G.row('p75 load', '<span id="gql11-m2"></span>') + G.bar('gql11-mb', 'blue'), 'gray'),
      G.note('gql11-nt', 200, 14, 330, '', 'amber'),
      G.chip('gql11-t0', 290, 340, 'Month 1 · Home', 'green'), G.chip('gql11-t1', 425, 340, 'Month 2 · Search', 'gray'), G.chip('gql11-t2', 582, 340, 'Month 3 · Cart', 'gray'),
      G.moral('gql11-moral', 'Put GraphQL in front, move one screen at a time, measure')
    ], svc11),
    texts: { 'gql11-m0': C11.code.n(SVC11.length), 'gql11-m1': C11.code.kb(SUM11), 'gql11-m2': C11.code.s(P75A11), 'gql11-nt': '' },
    bars: { 'gql11-mb': 100 },
    steps: [
      [[0], 'The Hanamichi Mart app\'s home screen calls <b>7 REST endpoints</b> straight from the phone, each built by a different team.', { on: 'gql11-ph ' + SV11 + ' ' + WA11, tone: red11 }, 3800],
      [[20], 'Measured on real phones: <b>7 requests</b>, <b>210 KB</b> and a p75 load time of <b>1.9 s</b>. Many customers open the app on a crowded train.', { add: 'gql11-m', tone: { 'gql11-m': 'red' }, hot: 'gql11-m' }, 4000],
      [[0], 'Two options. A: rewrite every service in GraphQL. B: add a <b>BFF</b> (backend for frontend) in front and leave the services alone. The client picks <b>B</b>.', { add: 'gql11-oa gql11-ob', tone: { 'gql11-ob': 'green' }, dim: 'gql11-oa', hot: 'gql11-ob' }, 4200],
      [[1, 2, 3, 4, 5, 6, 7, 8, 9], 'Now the phone sends <b>one query</b> to the BFF. The BFF calls the seven services inside the data centre, in parallel, a few milliseconds away.', { del: 'gql11-oa gql11-ob ' + WA11, add: 'gql11-bff gql11-wc ' + WB11, tone: gray11 }, 4200],
      [[20], 'Home screen after the switch: <b>1 request</b>, <b>38 KB</b> and a p75 of <b>1.1 s</b>. The phone only gets the fields the screen shows.', { tone: { 'gql11-m': 'green' }, text: { 'gql11-m0': C11.code.n(1), 'gql11-m1': C11.code.kb(GQLKB11), 'gql11-m2': C11.code.s(P75B11) }, bar: { 'gql11-mb': Math.round(P75B11 / P75A11 * 100) }, flash: 'gql11-m' }, 4000],
      [[13, 14, 15], 'Two risks move to the server: <b>N+1 over HTTP</b> (fix with loaders and batch endpoints) and one slow service. flyer has a 400 ms limit and is nullable.', { add: 'gql11-nt', text: { 'gql11-nt': 'A slow flyer service must not block points and coupons: <b>timeout + nullable</b>.' } }, 4200],
      [[18], 'Rollout goes <b>screen by screen</b> behind a feature flag: Home first, then Search, then Cart, each measured before the next.', { add: 'gql11-t0 gql11-t1 gql11-t2', text: { 'gql11-nt': 'Feature flag per screen: switch back to REST in minutes if numbers get worse.' } }, 4000],
      [[19], 'The REST endpoints stay. Older app versions keep calling them for months; they are retired only when their traffic is <b>close to zero</b>.', { add: WA11, tone: { 'gql11-t1': 'green', 'gql11-nt': 'amber' }, dim: WA11, text: { 'gql11-nt': 'Old app versions still call REST. Retire each endpoint only when its traffic is near zero.' } }, 4200],
      [[20], 'No big-bang rewrite: one new layer, measured screen by screen, with a way back at every step.', { add: 'gql11-moral', del: 'gql11-nt ' + WA11 }, 3600]
    ]
  }));

  /* ======================= 12. Evolving a schema without versions ======================= */
  var ITEMS12 = [['Sencha leaves', 1000, 8], ['Teapot', 3000, 10]];
  var INC12 = ITEMS12.map(function (r) { return Math.floor(r[1] * (100 + r[2]) / 100); });
  var VER12 = [['App 3.2', 40], ['App 3.3', 12], ['Web', 0]];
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
  var monRow12 = function (v, i) { return G.row('Month ' + i, C12.code.pct(v)) + G.bar('gql12-mb' + i, i === 3 ? 'green' : 'amber'); };
  var MB0 = { 'gql12-mb0': 0, 'gql12-mb1': 0, 'gql12-mb2': 0, 'gql12-mb3': 0 }, MBF = {};
  MON12.forEach(function (v, i) { MBF['gql12-mb' + i] = Math.max(2, Math.round(v / MON12[0] * 100)); });
  S.push(G.lesson({
    level: 'pro', id: 'schema-evolution', title: 'Evolving a Schema Without Versions', pillar: 'Real world', file: 'priceInfo.js',
    tag: 'GraphQL APIs usually have no /v2. You <b>add</b> the new field, <b>deprecate</b> the old one, <b>measure</b> who still uses it, and only then <b>remove</b> it.',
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
      G.box('gql12-cl', 20, 196, 270, '<div class="gql-hd">Safe</div><div class="gql-sm">Add a field · add an optional argument · add a type</div>' +
        '<div class="gql-hd" style="margin-top:8px">Breaking</div><div class="gql-sm">Remove or rename a field · change its type · add a required argument · <b>change what a value means</b></div>', 'gray'),
      G.box('gql12-px', 310, 14, 250, '<div class="gql-hd">priceInfo.taxIncluded</div>' + ITEMS12.map(function (r, i) { return '<div class="gql-sm">' + r[0] + '</div><div class="gql-mono">' + esc(C12.code.row(r, i)) + '</div>'; }).join(''), 'green'),
      G.box('gql12-us', 310, 148, 250, '<div class="gql-hd">Requests that read price</div>' + VER12.map(function (r) { return G.row(r[0], C12.code.pct(r[1])); }).join('') +
        G.row('Total', C12.code.pct(TOT12)), 'amber'),
      G.box('gql12-mo', 580, 14, 200, '<div class="gql-hd">After the new app ships</div>' + MON12.map(monRow12).join(''), 'gray'),
      G.box('gql12-ci', 310, 282, 250, '<div class="gql-hd">CI schema check</div><div class="gql-pre" id="gql12-cit"></div>', 'gray'),
      G.note('gql12-nt', 580, 262, 200, '', 'amber'),
      G.moral('gql12-moral', 'Add, deprecate, measure, then remove')
    ],
    parts: 'gql12-l3 gql12-l4',
    texts: { 'gql12-l3': esc(C12.code.l[3]), 'gql12-l4': ' ', 'gql12-cit': esc(C12.code.ciBad), 'gql12-nt': '' },
    bars: MB0,
    steps: [
      [[2, 3, 4, 5], 'Product.price is an Int in yen, <b>tax excluded</b>. The client now wants the tax-included shelf price, with the <b>8% reduced rate</b> for food.', { on: 'gql12-sc', hot: 'gql12-l3' }, 4000],
      [[18, 19, 20], 'Just changing price to mean "tax included" would keep the type but <b>break every client</b> silently. Changing meaning is a breaking change too.', { add: 'gql12-cl', hot: 'gql12-cl' }, 4200],
      [[6, 8, 9, 10, 11, 13, 14, 15, 16], 'Instead, <b>add</b> priceInfo next to price. Adding a field breaks nobody: old apps ignore it, new screens use it.', { add: 'gql12-px', text: { 'gql12-l4': esc(C12.code.pi) }, hot: 'gql12-l4 gql12-px' }, 4200],
      [[5], 'Mark the old field <b>@deprecated</b> with a reason. Editors and code generators now warn anyone who still selects price.', { text: { 'gql12-l3': esc(C12.code.dep), 'gql12-l4': esc(C12.code.pi) }, hot: 'gql12-l3' }, 3800],
      [[5], 'Then <b>measure</b>. Operation logs show who still reads price: app 3.2 and 3.3, together <b>52%</b> of product requests. The web app has moved.', { add: 'gql12-us', hot: 'gql12-us' }, 4000],
      [[5], 'App 3.4 ships with priceInfo, but phones update slowly. Usage falls month by month: 52%, 18%, 6%, <b>0.4%</b>.', { add: 'gql12-mo', bar: MBF, hot: 'gql12-mo' }, 4000],
      [[5], 'A <b>schema check in CI</b> compares each change with real traffic. Removing price while half the requests use it is blocked.', { add: 'gql12-ci', tone: { 'gql12-ci': 'red' }, flash: 'gql12-ci' }, 4000],
      [[5], 'The agreed rule: below 0.5% for 30 days, plus a minimum app version that asks old phones to update. Now the removal passes.', { add: 'gql12-nt', tone: { 'gql12-ci': 'green' }, text: { 'gql12-cit': esc(C12.code.ciOk), 'gql12-nt': 'Rule agreed with the client in writing: <b>&lt; 0.5% for 30 days</b>.' }, flash: 'gql12-ci' }, 4200],
      [[18, 19, 20], 'One schema that grows and retires fields carefully. Clients upgrade at their own pace, and nobody gets surprised.', { add: 'gql12-moral', del: 'gql12-nt' }, 3600]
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
    level: 'pro', id: 'latency-incident', title: 'Incident: Slow Pages on Sale Day', pillar: 'Real world', file: 'stockIncident.js',
    tag: 'At noon on a sale day, product pages slow to <b>2.4 seconds</b>. The team reads the traces, <b>mitigates</b> in minutes, <b>fixes</b> the cause and writes the report.',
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
    items: [G.box('gql13-ch', 20, 14, 400, '<div class="gql-hd">Product page p95 (ms)</div>', 'gray', 196)].concat(col13, [
      chs13('gql13-t0', 20, '12:00 Sale', 'blue'), chs13('gql13-t1', 120, '12:06 Alert', 'red'),
      chs13('gql13-t2', 220, '12:18 Time limit', 'amber'), chs13('gql13-t3', 350, '14:30 Fix', 'green'),
      G.box('gql13-tr', 440, 14, 340, '<div class="gql-hd">Trace of one slow request</div>' +
        G.row('Query.products', C13.code.prod) + G.bar('gql13-tb0', 'blue') + G.row('Product.stock', '<span id="gql13-tv"></span>') + G.bar('gql13-tb1', 'red'), 'gray'),
      G.box('gql13-ld', 440, 150, 340, '<div class="gql-hd">Load on the inventory service</div>' +
        G.row('Page views / s', C13.code.n(PV13)) + G.row('Products per page', ITEMS13) + G.row('Inventory calls / s', '<span id="gql13-lc"></span>') + G.row('Capacity / s', C13.code.n(CAP13)), 'gray'),
      G.box('gql13-rp', 20, 270, 400, '<div class="gql-hd">障害報告書 · incident report</div><div class="gql-sm" id="gql13-rpt"></div>', 'purple'),
      G.note('gql13-nt', 440, 286, 340, '', 'amber'),
      G.moral('gql13-moral', 'Mitigate first, fix the cause, then make it hard to repeat')
    ]),
    parts: '',
    texts: { 'gql13-tv': esc(C13.code.stockA), 'gql13-lc': C13.code.n(CALLS13), 'gql13-rpt': '', 'gql13-nt': '' },
    bars: { 'gql13-tb0': 0, 'gql13-tb1': 0 },
    steps: [
      [[1], 'A fashion shop\'s sale starts at <b>12:00</b>. By 12:06 the product page p95 has jumped from 180 ms to <b>2,400 ms</b>, and the alert fires.', { on: 'gql13-ch ' + COLS13(3) + ' gql13-t0 gql13-t1' }, 4000],
      [[2], 'The on-call engineer opens a <b>trace</b>. Query.products takes 40 ms; then <b>48 Product.stock</b> spans each wait about 1,900 ms.', { add: 'gql13-tr', bar: { 'gql13-tb0': 2, 'gql13-tb1': 79 }, hot: 'gql13-tr' }, 4000],
      [[4, 5, 6, 7], 'Each page makes <b>48 inventory calls</b>. 600 pages a second means <b>28,800 calls a second</b> to a service built for 5,000. It is saturated.', { add: 'gql13-ld ' + COLS13(4), tone: { 'gql13-ld': 'red' }, hot: 'gql13-ld' }, 4200],
      [[9, 10, 11, 12], '<b>Mitigate first.</b> At 12:18 a 300 ms time limit ships. stock is nullable, so pages render and show "check stock in cart". p95 drops to 520 ms.', { add: COLS13(6) + ' gql13-t2', text: { 'gql13-tv': esc(C13.code.stockB) }, bar: { 'gql13-tb1': 13 }, hot: 'gql13-c4' }, 4200],
      [[15, 16, 17, 18, 19, 20], '<b>Then fix the cause.</b> A batch endpoint plus DataLoader: one inventory call per page, <b>600 calls a second</b>. p95 is back to 210 ms.', { add: COLS13(7) + ' gql13-t3', tone: { 'gql13-ld': 'green' }, text: { 'gql13-tv': esc(C13.code.stockC), 'gql13-lc': C13.code.n(PV13) }, bar: { 'gql13-tb1': 5 }, hot: 'gql13-c6', flash: 'gql13-lc' }, 4200],
      [[21], 'Stock counts are cached for 30 s in the BFF. A count can be slightly old, so the <b>placeOrder</b> mutation checks stock again before it sells.', { add: 'gql13-nt', text: { 'gql13-nt': 'Cache for display, <b>check again on write</b>: no sale of items that are gone.' } }, 4000],
      [[0, 1, 2], 'The client expects a written <b>障害報告書</b> (incident report): timeline, impact, cause, fix and prevention, without blaming people.', { add: 'gql13-rp', text: { 'gql13-rpt': 'Timeline · Impact · Cause: N+1 calls to inventory · Fix: batch + DataLoader' } }, 4200],
      [[0], 'Prevention: an alert on <b>p95 per resolver</b>, a load test with real queries before every sale, and a review of new list fields for N+1.', { text: { 'gql13-rpt': 'Timeline · Impact · Cause: N+1 calls to inventory · Fix: batch + DataLoader · <b>Prevention</b>: resolver p95 alert, load test before sales, N+1 review', 'gql13-nt': 'Load test with the <b>real queries</b> of the app, at sale-day traffic.' } }, 4200],
      [[20, 21], 'Contain the damage, remove the cause, and change the process so the same bug cannot reach the next sale.', { add: 'gql13-moral', del: 'gql13-nt' }, 3600]
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rest-to-graphql': {
      facts: [['BFF', 'Backend for frontend: a server layer shaped for one app or screen set'],
        ['Strangler pattern', 'Replace an old system piece by piece behind a stable front, not in one big switch'],
        ['Feature flag', 'A switch that turns new behaviour on or off without a new release'],
        ['p75 / p95', 'The time under which 75% / 95% of requests finish: better than an average for user experience']],
      pitfalls: ['Rewriting every backend at once. It delays any benefit for months and stacks the risk.',
        'Moving N+1 from the phone to the BFF without batching. The phone is faster, the services suffer.',
        'Turning off REST while old app versions still depend on it.'],
      uses: ['Retail, travel and banking apps that combine many existing services on one home screen.', 'Teams that want one schema for iOS, Android and web while backends stay in their own languages.'],
      interview: [{ q: 'How would you introduce GraphQL into a company with many REST services?', a: 'Add a GraphQL BFF in front of the existing services, move one screen at a time behind a flag, batch the downstream calls, measure each step, and keep REST until old clients are gone.' },
        { q: 'Why measure p75 or p95 instead of the average?', a: 'Averages hide slow requests. Percentiles show what most users, and the slowest users, actually experience.' }]
    },
    'schema-evolution': {
      facts: [['@deprecated', 'A built-in directive that marks a field or enum value as going away, with a reason'],
        ['Breaking change', 'Any change that can make an existing, valid client query fail or misread data'],
        ['Field usage', 'Counts of which operations and clients still select a field, taken from operation logs'],
        ['Schema check', 'A CI step that diffs the new schema with the old one and with real traffic']],
      pitfalls: ['Changing what a value means while keeping the same name and type. No tool will warn the clients.',
        'Removing a field on a date instead of when real usage is low.',
        'Forgetting that mobile apps stay installed for a long time without updating.'],
      uses: ['Moving prices to tax-included amounts, as Japanese shops show to consumers.', 'Renaming fields after a domain change while old apps keep working.'],
      interview: [{ q: 'How do you remove a field from a GraphQL API?', a: 'Add the replacement, mark the old field @deprecated with a reason, track which clients still use it, agree a threshold, and remove it when usage stays below it.' },
        { q: 'Is adding a new enum value safe?', a: 'It is additive for the schema, but clients that switch on every value may break, so they should handle unknown values and the change should be announced.' }]
    },
    'latency-incident': {
      facts: [['Trace', 'A record of one request split into timed spans, for example one span per resolver'],
        ['Mitigation', 'A quick change that limits user impact, before the root cause is fixed'],
        ['障害報告書', 'A written incident report common in Japanese IT projects: timeline, impact, cause, fix and prevention'],
        ['Blameless review', 'A review that looks for causes in systems and process, not in a person']],
      pitfalls: ['Debugging the root cause while users still suffer. Mitigate first.',
        'Load testing with made-up queries instead of the real ones the app sends.',
        'Caching stock or prices and trusting the cache when the order is placed.'],
      uses: ['Sale days, ticket releases and campaign launches with sudden traffic.', 'Client reporting in Japan, where a clear written report after an incident is usually expected.'],
      interview: [{ q: 'Pages are slow and the trace shows many identical child spans. What do you suspect?', a: 'An N+1 pattern: a list field whose items each call a downstream service. Batch with a loader and a batch endpoint.' },
        { q: 'What goes into a good incident report?', a: 'A timeline, the impact on users, the root cause, the fix, and prevention actions with owners and dates, written without blame.' }]
    }
  });
})();
