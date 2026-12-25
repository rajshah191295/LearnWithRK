/* Analytics Engineering track: Intermediate lessons (level 'mid').
 * Uses window.AEN (the toolkit defined in core.js, which always loads first).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every lesson has one draw(a, k) function that paints the full picture of step k, so jumping lands on the
 * same picture as playback. Every class and id starts with aen- (CSS: intermediate.css).
 * People, companies and figures are fictional examples (Hoshi Tea, an online tea shop in Japan). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire, K = window.AEN;
  var S = [];

  /* ======================= 1. Staging, intermediate, marts ======================= */
  var G_COLX = [15, 220, 425, 630], G_W = 155, G_H = 54;
  var G_LAYER = ['Sources', 'Staging', 'Intermediate', 'Marts'];
  /* id, column, y, name, small text */
  var G_NODE = [
    ['s0', 0, 62, 'shop.orders', 'raw, as delivered'], ['s1', 0, 142, 'pay.payments', 'raw, as delivered'], ['s2', 0, 222, 'crm.customers', 'raw, as delivered'],
    ['t0', 1, 62, 'stg_orders', 'rename · cast'], ['t1', 1, 142, 'stg_payments', 'rename · cast'], ['t2', 1, 222, 'stg_customers', 'rename · cast'],
    ['i0', 2, 102, 'int_orders_paid', 'join · filter'],
    ['m0', 3, 102, 'fct_orders', 'for dashboards'], ['m1', 3, 222, 'dim_customers', 'for dashboards']
  ];
  var G_EDGE = [['s0', 't0'], ['s1', 't1'], ['s2', 't2'], ['t0', 'i0'], ['t1', 'i0'], ['i0', 'm0'], ['t2', 'm1']];
  /* run order of the models (sources are not built): a topological sort over the edges */
  var gOrder = (function () {
    var indeg = {}, out = [], q, n;
    G_NODE.forEach(function (r) { indeg[r[0]] = 0; });
    G_EDGE.forEach(function (e) { indeg[e[1]]++; });
    q = G_NODE.filter(function (r) { return !indeg[r[0]]; }).map(function (r) { return r[0]; });
    while (q.length) {
      n = q.shift(); if (n.charAt(0) !== 's') out.push(n);
      G_EDGE.forEach(function (e) { if (e[0] === n && !--indeg[e[1]]) q.push(e[1]); });
    }
    return out;
  })();
  var gDown = (function () {          /* every model downstream of stg_orders */
    var seen = [], st = ['t0'];
    while (st.length) { var n = st.pop(); G_EDGE.forEach(function (e) { if (e[0] === n && seen.indexOf(e[1]) < 0) { seen.push(e[1]); st.push(e[1]); } }); }
    return seen;
  })();
  if (gOrder.join() !== 't0,t1,t2,i0,m1,m0' || gDown.join() !== 'i0,m0') throw new Error('layers-dag: data');
  var gId = function (n) { return 'aen-g-' + n; };
  var gAt = function (n) { var r = G_NODE.filter(function (x) { return x[0] === n; })[0]; return { x: G_COLX[r[1]], y: r[2] }; };
  var gNodes = G_NODE.map(function (r) { return gId(r[0]); });
  var gLab = K.ids('aen-g-h', 4), gWire = K.ids('aen-g-w', G_EDGE.length);
  var G_ALL = gNodes.concat(gLab, ['aen-g-n', 'aen-g-moral']);
  var gShownAt = function (n, k) {
    var c = n.charAt(0);
    if (c === 's') return true;
    if (c === 't') return k >= (n === 't0' ? 1 : 2);
    if (c === 'i') return k >= 3;
    return k >= 4;
  };
  var gDraw = function (a, k) {
    var shown = ['aen-g-h0'];
    G_NODE.forEach(function (r) { if (gShownAt(r[0], k)) shown.push(gId(r[0])); });
    if (k >= 1) shown.push('aen-g-h1');
    if (k >= 3) shown.push('aen-g-h2');
    if (k >= 4) shown.push('aen-g-h3');
    if (k <= 7) shown.push('aen-g-n'); else shown.push('aen-g-moral');
    K.paint(a, G_ALL, shown);
    G_EDGE.forEach(function (e, i) { K.wire(a, gWire[i], gShownAt(e[1], k)); });
    G_NODE.forEach(function (r) {
      var id = gId(r[0]), c = r[0].charAt(0);
      var t = c === 's' ? 'gray' : c === 't' ? 'blue' : c === 'i' ? 'purple' : 'green';
      if (k === 6) t = r[0] === 't0' ? 'amber' : gDown.indexOf(r[0]) >= 0 ? 'red' : t;
      K.tone(a, id, t);
      K.on(a, id, k === 6 && r[0] !== 't0' && gDown.indexOf(r[0]) < 0, 'aen-dim');
      K.on(a, id, k === 6 && gDown.indexOf(r[0]) >= 0, 'glow');
      a.css(id + 'o', 'display', k === 5 && c !== 's' ? 'inline-block' : 'none');
    });
    if (k === 0) K.say(a, 'aen-g-n', 'gray', 'Raw tables keep the source system’s names and types: <b>user_id</b>, a <b>total</b> stored as text, timestamps in UTC. Nobody should build a dashboard on these directly.');
    if (k === 1) K.say(a, 'aen-g-n', 'blue', '<b>Staging</b>: one model per source table. Rename, cast types, fix obvious mess. <b>No joins</b> and no business rules yet.');
    if (k === 2) K.say(a, 'aen-g-n', 'blue', 'Every source table gets its own staging model, so the rest of the project never touches raw tables again.');
    if (k === 3) K.say(a, 'aen-g-n', 'purple', '<b>Intermediate</b> models join and filter. Here: orders that were really paid, with their refunds. Reusable steps, not shown to users.');
    if (k === 4) K.say(a, 'aen-g-n', 'green', '<b>Marts</b> are the business-facing tables that dashboards read: facts (<b>fct_</b>) and dimensions (<b>dim_</b>).');
    if (k === 5) K.say(a, 'aen-g-n', 'gray', 'Models point at each other with <b>ref()</b>, not table names. The tool reads those calls, draws this graph (a <b>DAG</b>) and builds the ' + gOrder.length + ' models in a safe order.');
    if (k === 6) K.say(a, 'aen-g-n', 'amber', 'Change <b>stg_orders</b> and the graph tells you exactly which models sit downstream: <b>' + gDown.length + '</b> models to rebuild and check, nothing else.');
    if (k === 7) K.say(a, 'aen-g-n', 'gray', '<b>ref()</b> also picks the schema: in development it points at your own sandbox (<b>dev_mika</b>), in production at <b>analytics</b>. Same code, two places.');
    if (k === 6) a.flash(gId('t0'));
  };
  S.push({
    level: 'mid', id: 'layers-dag', title: 'Staging, Intermediate, Marts', pillar: 'Modelling', file: 'models.sql', lang: 'sql',
    tag: 'A dbt-style project splits models into <b>layers</b> with one job each, and <b>ref()</b> links them into a graph the tool can build in order.',
    code: [
      '-- models/staging/stg_orders.sql',
      'SELECT id                 AS order_id,',
      '       user_id            AS customer_id,',
      '       CAST(total AS INT) AS amount_jpy,',
      '       created_at         AS ordered_at',
      "FROM {{ source('shop', 'orders') }}",
      '',
      '-- models/intermediate/int_orders_paid.sql',
      'SELECT o.*, p.refunded_jpy',
      "FROM {{ ref('stg_orders') }} o",
      "JOIN {{ ref('stg_payments') }} p USING (order_id)",
      "WHERE p.status = 'paid'",
      '',
      '-- models/marts/fct_orders.sql',
      'SELECT order_id, customer_id, ordered_at,',
      '       amount_jpy - refunded_jpy AS net_amount_jpy',
      "FROM {{ ref('int_orders_paid') }}",
      '',
      "-- dev:  ref('stg_orders') -> dev_mika.stg_orders",
      "-- prod: ref('stg_orders') -> analytics.stg_orders"
    ].join('\n'),
    html: svg(G_EDGE.map(function (e, i) {
      var f = gAt(e[0]), t = gAt(e[1]);
      return wire(gWire[i], 'M ' + (f.x + G_W) + ' ' + (f.y + G_H / 2) + ' L ' + (t.x - 3) + ' ' + (t.y + G_H / 2));
    }).join('')) +
      gLab.map(function (id, c) { return I(id, G_COLX[c], 26, G_LAYER[c], { w: G_W, cls: 'aen-g-lab hidden' }); }).join('') +
      G_NODE.map(function (r) {
        var p = gAt(r[0]), o = gOrder.indexOf(r[0]);
        return I(gId(r[0]), p.x, p.y, '<span class="aen-badge aen-g-ord" id="' + gId(r[0]) + 'o">' + (o + 1) + '</span>' + r[3] + '<small>' + r[4] + '</small>',
          { w: G_W, h: G_H, cls: 'aen-node gray hidden' });
      }).join('') +
      K.note('aen-g-n', 20, 300, 760) +
      K.moral('aen-g-moral', 398, 'Each layer has one job; ref() turns the models into a graph'),
    steps: K.steps([
      [[5], 'Data lands in the warehouse as <b>raw source tables</b>, exactly as the shop, payments and CRM systems deliver it.'],
      [[0, 1, 2, 3, 4, 5], 'The first layer is <b>staging</b>: a thin, clean copy of one source table with good names and types.'],
      [[0, 1, 2, 3, 4, 5], 'Payments and customers get the same treatment: <b>stg_payments</b> and <b>stg_customers</b>.'],
      [[7, 8, 9, 10, 11], 'The <b>intermediate</b> layer combines staging models. Note <b>ref()</b>: the model names another model, not a table.', 3800],
      [[13, 14, 15, 16], 'The <b>marts</b> layer holds the tables people actually use: <b>fct_orders</b> and <b>dim_customers</b>.'],
      [[9, 10, 16], 'Because every dependency is written as <b>ref()</b>, the build order comes for free: staging first, marts last.', 4000],
      [[1, 2, 3, 4], 'The graph also answers “what breaks if I change this?” before you merge the change.', 3800],
      [[18, 19], 'One project, many environments: everyone builds in a private schema and only reviewed code reaches production.', 3800],
      [[], 'Layers keep each model small and easy to review. The graph makes the whole project buildable and explainable.']
    ], gDraw)
  });

  /* ======================= 2. Facts, dimensions and grain ======================= */
  /* order, line, product_key, qty, net_jpy */
  var F_ROWS = [[101, 1, 1, 2, 2400], [101, 2, 3, 1, 4800], [102, 1, 2, 1, 1500], [103, 1, 1, 1, 1200], [103, 2, 2, 2, 3000], [104, 1, 3, 1, 4800]];
  var F_PROD = [[1, 'Sencha', 'Tea'], [2, 'Hojicha', 'Tea'], [3, 'Teapot', 'Teaware']];
  var F_SHIP = 500;
  var fCat = function (cat) {
    return F_ROWS.filter(function (r) { return F_PROD[r[2] - 1][2] === cat; }).reduce(function (s, r) { return s + r[4]; }, 0);
  };
  var F_TEA = fCat('Tea'), F_WARE = fCat('Teaware');
  var F_ORDERS = F_ROWS.map(function (r) { return r[0]; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).length;
  var F_SHIP_BAD = F_ROWS.length * F_SHIP, F_SHIP_OK = F_ORDERS * F_SHIP;
  if (F_TEA !== 8100 || F_WARE !== 9600 || F_ORDERS !== 4 || F_SHIP_BAD !== 3000 || F_SHIP_OK !== 2000) throw new Error('star-schema: data');
  var fRow = K.ids('aen-s-f-r', F_ROWS.length);
  var F_ALL = ['aen-s-f', 'aen-s-g', 'aen-s-dd', 'aen-s-dp', 'aen-s-dc', 'aen-s-res', 'aen-s-n', 'aen-s-moral'];
  var fDraw = function (a, k) {
    var shown = ['aen-s-f'];
    if (k >= 1) shown.push('aen-s-g');
    if (k >= 3) shown.push('aen-s-dp');
    if (k >= 4) shown.push('aen-s-dd', 'aen-s-dc');
    if (k >= 5) shown.push('aen-s-res');
    if (k >= 2 && k <= 7) shown.push('aen-s-n');
    if (k >= 8) shown.push('aen-s-moral');
    K.paint(a, F_ALL, shown);
    K.wire(a, 'aen-s-w0', k >= 3);
    K.wire(a, 'aen-s-w1 aen-s-w2', k >= 4);
    F_ROWS.forEach(function (r, i) {
      var m = '';
      if (k === 1 && r[0] === 101) m = 'aen-hi';
      if (k === 5 && r[2] === 3) m = 'aen-new';
      if (k === 6 && (r[1] === 2)) m = 'aen-bad';
      K.mark(a, fRow[i], m);
    });
    K.on(a, 'aen-s-g', k === 1, 'glow');
    if (k === 2) K.say(a, 'aen-s-n', 'blue', '<b>Facts</b> are the numbers you add up: <b>quantity</b> and <b>net_jpy</b>. The <b>_key</b> columns point to dimensions that describe the event.');
    if (k === 3) K.say(a, 'aen-s-n', 'purple', '<b>dim_product</b> holds one row per product. Its name and category are written once, not copied onto every order line.');
    if (k === 4) K.say(a, 'aen-s-n', 'purple', 'Add <b>when</b> (dim_date) and <b>who</b> (dim_customer) and you get the <b>star schema</b>: one fact in the middle, dimensions around it.');
    if (k === 5) K.say(a, 'aen-s-n', 'green', 'Questions become a join and a GROUP BY: Tea <b>' + K.yen(F_TEA) + '</b>, Teaware <b>' + K.yen(F_WARE) + '</b>.');
    if (k === 6) K.say(a, 'aen-s-n', 'red', 'Now someone copies the order’s <b>' + K.yen(F_SHIP) + '</b> shipping fee onto every line and sums it: <b>' + K.yen(F_SHIP_BAD) + '</b>. Only ' + F_ORDERS + ' orders paid shipping, so the truth is <b>' + K.yen(F_SHIP_OK) + '</b>.');
    if (k === 7) K.say(a, 'aen-s-n', 'green', 'Keep order-level facts in a table at <b>order grain</b> (fct_orders: ' + F_ORDERS + ' rows, ' + K.yen(F_SHIP_OK) + '). Never mix two grains in one fact table.');
    if (k === 5) a.flash('aen-s-res');
  };
  S.push({
    level: 'mid', id: 'star-schema', title: 'Facts, Dimensions and Grain', pillar: 'Modelling', file: 'star.sql', lang: 'sql',
    tag: 'A <b>star schema</b> puts measurable events in a fact table and descriptions in dimensions. The first decision is the <b>grain</b>: what one row means.',
    code: [
      '-- Grain: one row per order line',
      'CREATE TABLE fct_order_lines (',
      '  order_id     INT,',
      '  line_no      INT,',
      '  product_key  INT,  -- dim_product',
      '  date_key     INT,  -- dim_date',
      '  customer_key INT,  -- dim_customer',
      '  quantity     INT,  -- fact',
      '  net_jpy      INT   -- fact',
      ');',
      'CREATE TABLE dim_product (',
      '  product_key INT, name TEXT, category TEXT);',
      '',
      'SELECT p.category, SUM(f.net_jpy) AS net_jpy',
      'FROM fct_order_lines f',
      'JOIN dim_product p USING (product_key)',
      'GROUP BY p.category;',
      '',
      '-- Order-level facts live at order grain',
      'CREATE TABLE fct_orders (order_id INT, shipping_jpy INT);'
    ].join('\n'),
    html: svg(
      wire('aen-s-w0', 'M 558 90 L 582 90') + wire('aen-s-w1', 'M 222 75 L 242 75') + wire('aen-s-w2', 'M 222 215 L 242 215')) +
      K.tbl('aen-s-f', 245, 30, 310, 'fct_order_lines', [['order', 50], ['line', 40], ['prod', 50, 'r'], ['qty', 40, 'r'], ['net', 70, 'r']],
        F_ROWS.map(function (r) { return [r[0], r[1], r[2], r[3], K.yen(r[4])]; }), { tone: 'blue' }) +
      I('aen-s-g', 245, 246, 'Grain: one row per order line', { w: 310, cls: 'aen-chip amber hidden' }) +
      K.box('aen-s-dd', 20, 30, 200, 'dim_date', '<div class="aen-li">date · month</div><div class="aen-li">weekday · fiscal year</div>', { h: 110, tone: 'purple' }) +
      K.box('aen-s-dc', 20, 170, 200, 'dim_customer', '<div class="aen-li">prefecture</div><div class="aen-li">plan · first order</div>', { h: 110, tone: 'purple' }) +
      K.tbl('aen-s-dp', 585, 30, 200, 'dim_product', [['key', 26, 'r'], ['name', 62], ['category', 62]],
        F_PROD.map(function (p) { return [p[0], p[1], p[2]]; }), { tone: 'purple' }) +
      K.box('aen-s-res', 585, 170, 200, 'Net by category',
        '<div class="aen-f"><i>Tea</i><b>' + K.yen(F_TEA) + '</b></div><div class="aen-f"><i>Teaware</i><b>' + K.yen(F_WARE) + '</b></div>', { h: 110, tone: 'green' }) +
      K.note('aen-s-n', 20, 300, 760) +
      K.moral('aen-s-moral', 398, 'Declare the grain first: facts measure, dimensions describe'),
    steps: K.steps([
      [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 'A <b>fact table</b> records business events. This one holds <b>' + F_ROWS.length + '</b> order lines from <b>' + F_ORDERS + '</b> orders.'],
      [[0], 'Before any column, decide the <b>grain</b>: what one row means. Order 101 has two lines, so it has <b>two rows</b>.', 3800],
      [[4, 5, 6, 7, 8], 'Each column is either a <b>key</b> to a dimension or a <b>measure</b> you can add up.'],
      [[10, 11], 'A <b>dimension</b> describes the things in the event: what was sold.'],
      [[4, 5, 6], 'More dimensions answer when and who. The shape gives the pattern its name.'],
      [[13, 14, 15, 16], 'Ask “net sales by category?” and the answer is a simple join and GROUP BY.', 3800],
      [[0], 'The classic mistake: a fact that belongs to a <b>different grain</b>.', 4200],
      [[18, 19], 'The fix is a second fact table at the right grain.', 4000],
      [[], 'Grain first, then facts and dimensions. Most wrong totals come from a grain nobody wrote down.']
    ], fDraw)
  });

  /* ======================= 3. Data tests ======================= */
  /* order_id, customer_id, status, amount */
  var T_ROWS = [[201, 'c1', 'paid', 3200], [202, 'c2', 'paid', 1800], [203, 'c99', 'paid', 2500], [205, 'c3', 'payed', 4100], [205, 'c3', 'payed', 4100], [null, 'c2', 'paid', 900], [206, 'c1', 'refunded', 1500]];
  var T_CUST = ['c1', 'c2', 'c3'], T_OK = ['paid', 'refunded', 'cancelled'];
  var T_TEST = [
    ['unique', 'order_id', function (r) { return r[0] !== null && T_ROWS.filter(function (x) { return x[0] === r[0]; }).length > 1; }],
    ['not_null', 'order_id', function (r) { return r[0] === null; }],
    ['accepted_values', 'status', function (r) { return T_OK.indexOf(r[2]) < 0; }],
    ['relationships', 'customer_id', function (r) { return T_CUST.indexOf(r[1]) < 0; }]
  ];
  var tBad = T_TEST.map(function (t) { return T_ROWS.map(function (r, i) { return t[2](r) ? i : -1; }).filter(function (i) { return i >= 0; }); });
  if (tBad.map(function (b) { return b.length; }).join() !== '2,1,2,1') throw new Error('data-tests: data');
  var tRow = K.ids('aen-t-tb-r', T_ROWS.length), tCard = K.ids('aen-t-c', 4);
  var T_ALL = ['aen-t-tb', 'aen-t-d0', 'aen-t-d1', 'aen-t-d2', 'aen-t-n', 'aen-t-moral'].concat(tCard);
  var tDraw = function (a, k) {
    var shown = ['aen-t-tb'].concat(tCard);
    if (k >= 6) shown.push('aen-t-d0', 'aen-t-d1', 'aen-t-d2');
    if (k >= 5 && k <= 7) shown.push('aen-t-n');
    if (k >= 8) shown.push('aen-t-moral');
    K.paint(a, T_ALL, shown);
    K.wire(a, 'aen-t-w0 aen-t-w1', k >= 6);
    var ran = Math.min(k, 4);         /* tests 1..ran have run */
    T_TEST.forEach(function (t, i) {
      var run = k >= 5 || i < ran, warn = k >= 7 && i === 2;
      K.tone(a, tCard[i], !run ? 'gray' : warn ? 'amber' : 'red');
      a.text(tCard[i] + 'b', !run ? 'not run' : (warn ? 'warn · ' : 'fail · ') + tBad[i].length + (tBad[i].length > 1 ? ' rows' : ' row'));
      K.on(a, tCard[i], k === i + 1, 'glow');
    });
    T_ROWS.forEach(function (r, j) {
      var focus = k >= 1 && k <= 4 ? tBad[k - 1] : [];
      var any = k >= 5 && tBad.some(function (b) { return b.indexOf(j) >= 0; });
      K.mark(a, tRow[j], focus.indexOf(j) >= 0 || any ? 'aen-bad' : '');
    });
    K.tone(a, 'aen-t-d0', k >= 6 ? 'red' : 'blue');
    a.text('aen-t-d1s', 'skipped');
    a.text('aen-t-d2s', 'yesterday’s data');
    if (k === 5) K.say(a, 'aen-t-n', 'gray', 'A test is just a <b>SELECT that returns the bad rows</b>. Zero rows: pass. Any rows: fail. Here all four tests caught something.');
    if (k === 6) K.say(a, 'aen-t-n', 'red', 'The build stops at the failing model: <b>fct_orders is skipped</b>, so the dashboard keeps yesterday’s correct numbers instead of today’s wrong ones.');
    if (k === 7) K.say(a, 'aen-t-n', 'amber', 'Not every rule should stop the line. A new status value is worth a look, not an outage: set <b>severity: warn</b> and the build continues with a warning.');
  };
  S.push({
    level: 'mid', id: 'data-tests', title: 'Tests That Catch Bad Data', pillar: 'Quality', file: 'schema.yml', lang: 'yaml',
    tag: 'Four small <b>data tests</b> (unique, not null, accepted values, relationships) catch most bad rows <b>before</b> they reach a dashboard.',
    code: [
      'models:',
      '  - name: stg_orders',
      '    columns:',
      '      - name: order_id',
      '        data_tests:',
      '          - unique',
      '          - not_null',
      '      - name: status',
      '        data_tests:',
      '          - accepted_values:',
      "              values: ['paid', 'refunded', 'cancelled']",
      '              config:',
      '                severity: warn',
      '      - name: customer_id',
      '        data_tests:',
      '          - relationships:',
      "              to: ref('stg_customers')",
      '              field: customer_id',
      '',
      '# unique compiles to roughly:',
      '#   SELECT order_id FROM stg_orders',
      '#   GROUP BY order_id HAVING COUNT(*) > 1'
    ].join('\n'),
    html: svg(wire('aen-t-w0', 'M 500 286 L 527 286') + wire('aen-t-w1', 'M 640 286 L 667 286')) +
      K.tbl('aen-t-tb', 20, 20, 350, 'stg_orders · last night', [['order_id', 70, 'r'], ['customer', 70], ['status', 80], ['amount', 70, 'r']],
        T_ROWS.map(function (r) { return [r[0] === null ? '<span class="aen-x">NULL</span>' : r[0], r[1], r[2], K.yen(r[3])]; }), { tone: 'gray' }) +
      tCard.map(function (id, i) {
        return I(id, 390, 20 + i * 58, '<span class="aen-t-nm"><b>' + T_TEST[i][0] + '</b> · ' + T_TEST[i][1] + '</span><span class="aen-badge" id="' + id + 'b">not run</span>',
          { w: 390, h: 46, cls: 'card aen-t-card gray hidden' });
      }).join('') +
      K.node('aen-t-d0', 390, 262, 110, 'stg_orders', 'blue') +
      I('aen-t-d1', 530, 262, 'fct_orders<small id="aen-t-d1s">skipped</small>', { w: 110, cls: 'aen-node gray aen-dim hidden' }) +
      I('aen-t-d2', 670, 262, 'dashboard<small id="aen-t-d2s">yesterday’s data</small>', { w: 110, cls: 'aen-node green hidden' }) +
      K.note('aen-t-n', 20, 322, 760) +
      K.moral('aen-t-moral', 398, 'Write down what “good data” means, and let the build check it'),
    steps: K.steps([
      [[0, 1], 'Last night <b>stg_orders</b> was rebuilt with ' + T_ROWS.length + ' new rows. At a glance, it looks fine.'],
      [[3, 4, 5], '<b>unique</b> on order_id: order <b>205</b> appears twice. Double-loaded rows would double its revenue.'],
      [[3, 4, 6], '<b>not_null</b> on order_id: one row has <b>no id at all</b>, so no other table can join to it.'],
      [[7, 8, 9, 10], '<b>accepted_values</b> on status: <b>“payed”</b> is not a status the business knows. A filter on <b>paid</b> would silently drop it.', 3800],
      [[13, 14, 15, 16, 17], '<b>relationships</b>: customer <b>c99</b> does not exist in stg_customers. A join would lose this order.', 3800],
      [[19, 20, 21], 'Each test compiles to a query that looks for rows that break the rule.', 3800],
      [[], 'With tests running in the build, a failure protects everything downstream.', 4000],
      [[11, 12], 'Tune each test’s <b>severity</b> to what the business can live with.', 4000],
      [[], 'Tests are the contract for your data. Start with these four on every primary and foreign key.']
    ], tDraw)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'layers-dag': {
      facts: [
        ['Staging model', 'One per source table: rename, cast, light cleaning, no joins'],
        ['Intermediate model', 'Reusable joins and business logic, not exposed to users'],
        ['Mart', 'Business-facing facts and dimensions that BI tools read'],
        ['ref()', 'Names another model; the tool uses it to build the dependency graph and pick the schema'],
        ['DAG', 'Directed acyclic graph: models as nodes, ref() calls as edges, no cycles']
      ],
      pitfalls: [
        'Joining raw tables inside marts, so the same cleaning logic is copied into many models.',
        'Hard-coding schema names instead of ref(), which breaks dev environments and the build order.',
        'Letting the intermediate layer grow into hundreds of one-off models nobody reuses.'
      ],
      uses: [
        'Checking the downstream impact of a change before opening a pull request.',
        'Giving each developer a private dev schema while production stays untouched.',
        'Onboarding a new source by adding only a staging model and its tests.'
      ],
      interview: [
        { q: 'Why have a staging layer at all?', a: 'It isolates the rest of the project from the source system. Names, types and quirks are fixed once, so when the source changes you update one staging model instead of every model that used the raw table.' },
        { q: 'What does ref() give you over writing the table name?', a: 'The tool learns the dependency, so it can build models in order, show lineage, select a model with everything downstream, and point the same code at a dev or prod schema.' }
      ]
    },
    'star-schema': {
      facts: [
        ['Grain', 'What one row of a fact table means, e.g. one order line'],
        ['Fact', 'A numeric measure of an event, usually additive (amount, quantity)'],
        ['Dimension', 'Descriptive context: who, what, when, where'],
        ['Surrogate key', 'A warehouse-made key for a dimension row, independent of source ids'],
        ['Star schema', 'One fact table joined directly to its dimension tables']
      ],
      pitfalls: [
        'Putting order-level amounts (shipping, discounts) on line-level rows, then summing them.',
        'Leaving the grain undocumented, so every analyst guesses what a row means.',
        'Copying descriptive text onto every fact row instead of keeping it in a dimension.'
      ],
      uses: [
        'Sales by product category, month and prefecture from one fact table.',
        'A shared dim_date with fiscal years and holidays reused by every fact.',
        'Separate fact tables for order lines, orders and payments, each at its own grain.'
      ],
      interview: [
        { q: 'What is the grain of a fact table and why decide it first?', a: 'It is the meaning of one row, such as one order line. Every column must be true at that grain; measures from a coarser grain get repeated and over-counted when summed.' },
        { q: 'Where does an order-level shipping fee go in a model with an order-line fact?', a: 'In a separate fact at order grain, or allocated across the lines with a clear rule so the line values add up to the real fee. Never copy the full fee onto each line.' }
      ]
    },
    'data-tests': {
      facts: [
        ['unique', 'No value appears twice in the column'],
        ['not_null', 'No row has an empty value in the column'],
        ['accepted_values', 'Every value is in an agreed list'],
        ['relationships', 'Every value exists in the parent table (referential integrity)'],
        ['severity', 'error stops downstream models; warn logs a warning and continues']
      ],
      pitfalls: [
        'Testing only marts, so bad rows travel through every layer before anyone notices.',
        'Setting everything to warn, so warnings pile up and nobody reads them.',
        'Fixing a failing test by deleting it instead of fixing the data or the rule.'
      ],
      uses: [
        'unique and not_null on every primary key, relationships on every foreign key.',
        'Running tests in CI on each pull request against a sample or a dev build.',
        'Custom tests for business rules, such as refunds never larger than the order.'
      ],
      interview: [
        { q: 'How does a data test work under the hood?', a: 'It compiles to a SELECT that returns rows breaking the rule. If the query returns zero rows the test passes; otherwise it fails or warns, depending on its severity.' },
        { q: 'A test fails at 3 a.m. in the nightly build. What should happen?', a: 'Models downstream of the failing one are skipped, so dashboards keep the last good data. The owner is alerted, checks the failing rows, fixes the source or the logic and reruns.' }
      ]
    }
  });
})();
