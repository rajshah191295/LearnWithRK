/* Analytics Engineering track: Real-world lessons (level 'pro').
 * Uses window.AEN (the toolkit defined in core.js, which always loads first).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every lesson has one draw(a, k) function that paints the full picture of step k, so jumping lands on the
 * same picture as playback. Every class and id starts with aen- (CSS: realworld.css).
 * People, companies and figures are fictional examples (Hoshi Tea, an online tea shop in Japan). */
(function () {
  'use strict';
  var I = LL.item, K = window.AEN;
  var S = [];

  /* ======================= 1. Incident: revenue jumped overnight ======================= */
  var X_ORD = [['O1', 4000], ['O2', 2500], ['O3', 3500], ['O4', 5000]];
  var X_PROMO = [['O1', 'SPRING'], ['O1', 'MEMBER'], ['O2', 'SPRING'], ['O4', 'MEMBER'], ['O4', 'WINTER']];
  /* the broken model: orders LEFT JOIN promos (one row per order x promo) */
  var X_JOIN = [];
  X_ORD.forEach(function (o) {
    var ps = X_PROMO.filter(function (p) { return p[0] === o[0]; });
    if (!ps.length) X_JOIN.push([o[0], null, o[1]]);
    ps.forEach(function (p) { X_JOIN.push([o[0], p[1], o[1]]); });
  });
  var X_TRUE = X_ORD.reduce(function (s, o) { return s + o[1]; }, 0);
  var X_BAD = X_JOIN.reduce(function (s, r) { return s + r[2]; }, 0);
  var X_UP = Math.round((X_BAD - X_TRUE) / X_TRUE * 100);
  if (X_TRUE !== 15000 || X_BAD !== 24000 || X_JOIN.length !== 6 || X_UP !== 60) throw new Error('fanout-incident: data');
  var xDup = X_JOIN.map(function (r, i) { return X_JOIN.filter(function (q) { return q[0] === r[0]; }).length > 1 ? i : -1; }).filter(function (i) { return i >= 0; });
  var xRow = K.ids('aen-x-tb-r', X_JOIN.length);
  var X_ALL = ['aen-x-al', 'aen-x-src', 'aen-x-pr', 'aen-x-tb', 'aen-x-fix', 'aen-x-test', 'aen-x-n', 'aen-x-moral'];
  var xDraw = function (a, k) {
    var shown = ['aen-x-al'];
    if (k >= 1) shown.push('aen-x-src');
    if (k >= 2) shown.push('aen-x-pr');
    if (k >= 3) shown.push('aen-x-tb');
    if (k >= 5) shown.push('aen-x-fix');
    if (k >= 6) shown.push('aen-x-test');
    if (k <= 7) shown.push('aen-x-n'); else shown.push('aen-x-moral');
    K.paint(a, X_ALL, shown);
    var fixed = k >= 5;
    a.text('aen-x-alv', K.yen(fixed ? X_TRUE : X_BAD));
    K.tone(a, 'aen-x-al', fixed ? 'green' : 'red');
    xRow.forEach(function (id, i) { K.mark(a, id, (k === 3 || k === 4) && xDup.indexOf(i) >= 0 ? 'aen-bad' : ''); });
    K.on(a, 'aen-x-tb', k >= 5, 'aen-dim');
    K.on(a, 'aen-x-pr', k === 2, 'glow');
    if (k === 0) K.say(a, 'aen-x-n', 'red', 'Monday 09:10. Finance writes in <b>#data-alerts</b>: yesterday’s revenue shows <b>' + K.yen(X_BAD) + '</b>, a normal day is about <b>' + K.yen(X_TRUE) + '</b> (+' + X_UP + '%). A great day, or a bug?');
    if (k === 1) K.say(a, 'aen-x-n', 'amber', 'The source says ' + X_ORD.length + ' orders and <b>' + K.yen(X_TRUE) + '</b>, so the data is fine and a <b>model</b> is wrong. Post a status now: “Revenue on the exec dashboard is wrong, investigating, next update 10:00.”');
    if (k === 2) K.say(a, 'aen-x-n', 'amber', 'What changed? The lineage graph and git history point to one change upstream of the dashboard: <b>PR #212</b>, merged on Friday.');
    if (k === 3) K.say(a, 'aen-x-n', 'red', 'Reproduce it: ' + X_ORD.length + ' orders go in, <b>' + X_JOIN.length + ' rows</b> come out. The grain of fct_orders is no longer one row per order.');
    if (k === 4) K.say(a, 'aen-x-n', 'red', 'Root cause: one order can have <b>several promo codes</b>. The join repeats the order once per code, and <b>SUM(net_jpy)</b> counts it again each time.');
    if (k === 5) K.say(a, 'aen-x-n', 'green', 'Fix: bring promo codes to <b>order grain</b> first (a count per order), then join. ' + X_ORD.length + ' rows, <b>' + K.yen(X_TRUE) + '</b>. Deploy, rebuild, tell finance.');
    if (k === 6) K.say(a, 'aen-x-n', 'blue', 'Make it impossible to repeat: a <b>unique</b> test on fct_orders.order_id and a check that its total matches stg_orders, both run in CI on every pull request. PR #212 would have failed.');
    if (k === 7) K.say(a, 'aen-x-n', 'gray', 'Write a short, <b>blameless</b> postmortem: timeline, impact (wrong numbers since Friday), root cause, and actions with owners and dates.');
    if (k === 5) a.flash('aen-x-al');
  };
  S.push({
    level: 'pro', id: 'fanout-incident', title: 'Incident: Revenue Jumped Overnight', pillar: 'Incident', file: 'fct_orders.sql', lang: 'sql',
    tag: 'An exec dashboard shows revenue up <b>' + X_UP + '%</b>. Follow the incident from alert to postmortem: triage, lineage, the <b>fan-out join</b>, the fix and the guard.',
    code: [
      '-- PR #212: add promo codes to fct_orders (merged Friday)',
      'SELECT o.order_id, p.promo_code, o.net_jpy',
      'FROM stg_orders o',
      'LEFT JOIN stg_order_promos p USING (order_id)',
      '-- 4 orders in, 6 rows out: SUM(net_jpy) = 24,000',
      '',
      '-- Fix: bring promos to order grain first',
      'WITH promos AS (',
      '  SELECT order_id, COUNT(*) AS promo_count',
      '  FROM stg_order_promos',
      '  GROUP BY order_id)',
      'SELECT o.order_id, o.net_jpy,',
      '       COALESCE(p.promo_count, 0) AS promo_count',
      'FROM stg_orders o',
      'LEFT JOIN promos p USING (order_id)',
      '-- 4 rows: SUM(net_jpy) = 15,000',
      '',
      '-- Guard: fct_orders.order_id must be unique,',
      '-- and SUM(net_jpy) must match stg_orders'
    ].join('\n'),
    html:
      I('aen-x-al', 20, 20, '<i>Exec dashboard · revenue yesterday</i><b id="aen-x-alv">–</b>', { w: 250, h: 90, cls: 'card aen-kpi red hidden' }) +
      K.box('aen-x-src', 290, 20, 235, 'raw.orders · yesterday', '<div class="aen-f"><i>orders</i><b>' + X_ORD.length + '</b></div><div class="aen-f"><i>amount</i><b>' + K.yen(X_TRUE) + '</b></div>', { h: 90, tone: 'green' }) +
      K.box('aen-x-pr', 545, 20, 235, 'PR #212 · merged Friday', '<div class="aen-b">Add promo codes to fct_orders</div><div class="aen-b">1 file changed, no tests added</div>', { h: 90, tone: 'amber' }) +
      K.tbl('aen-x-tb', 20, 124, 300, 'fct_orders after PR #212', [['order', 56], ['promo', 90], ['net', 84, 'r']],
        X_JOIN.map(function (r) { return [r[0], r[1] === null ? '<span class="aen-x">NULL</span>' : r[1], K.yen(r[2])]; }), { tone: 'red' }) +
      K.box('aen-x-fix', 340, 124, 210, 'Fixed fct_orders', '<div class="aen-f"><i>rows</i><b>' + X_ORD.length + '</b></div><div class="aen-f"><i>revenue</i><b>' + K.yen(X_TRUE) + '</b></div>' +
        '<div class="aen-b">Promo codes counted per order before the join</div>', { h: 160, tone: 'green' }) +
      K.box('aen-x-test', 570, 124, 210, 'New guards in CI', '<div class="aen-li">unique: order_id</div><div class="aen-li">total = stg_orders</div>' +
        '<div class="aen-b">Run on every pull request</div>', { h: 160, tone: 'blue' }) +
      K.note('aen-x-n', 20, 324, 760) +
      K.moral('aen-x-moral', 398, 'Triage, find the change, fix the grain, then add the test that would have caught it'),
    steps: K.steps([
      [[], 'An alert from finance on Monday morning. The first job is not to fix anything: it is to find out <b>whether the number is real</b>.', 4200],
      [[], 'Compare the model with its source. Then tell people before they ask.', 4200],
      [[0], 'Most data incidents start with a recent change. Look there first.', 3800],
      [[0, 1, 2, 3, 4], 'Run the changed model and count rows per order.', 4000],
      [[3], 'A one-to-many join changed the grain without anyone noticing.', 4000],
      [[6, 7, 8, 9, 10, 11, 12, 13, 14, 15], 'Aggregate the “many” side before joining, so the result keeps one row per order.', 4200],
      [[17, 18], 'A fix without a guard is a fix you will do again.', 4200],
      [[], 'Close the loop so the whole team learns, without blaming the author.', 4000],
      [[], 'Every incident ends with a better model, a new test and a shared lesson.']
    ], xDraw)
  });

  /* ======================= 2. Cutting the warehouse bill ======================= */
  /* name, cost before, cost after the action, step that applies the action (or -1) */
  var W_ITEM = [
    ['fct_events · hourly full rebuild', 420000, 80000, 3],
    ['Dashboard queries', 180000, 90000, 4],
    ['Dev warehouse', 90000, 30000, 5],
    ['Other models', 110000, 110000, -1]
  ];
  var W_ACT = ['Incremental with lookback', 'Partition by date, cluster', 'Auto-suspend, smaller size'];
  var wCost = function (k) { return W_ITEM.map(function (w) { return w[3] >= 0 && k >= w[3] ? w[2] : w[1]; }); };
  var wSum = function (k) { return wCost(k).reduce(function (s, v) { return s + v; }, 0); };
  var W_BEFORE = wSum(0), W_AFTER = wSum(7), W_CUT = Math.round((W_BEFORE - W_AFTER) / W_BEFORE * 100);
  if (W_BEFORE !== 800000 || W_AFTER !== 310000 || W_CUT !== 61 || wSum(3) !== 460000 || wSum(4) !== 370000) throw new Error('warehouse-cost: data');
  var wRow = K.ids('aen-w-r', 4), wAct = K.ids('aen-w-a', 3);
  var W_ALL = ['aen-w-tot', 'aen-w-bars', 'aen-w-act', 'aen-w-n', 'aen-w-moral'];
  var wDraw = function (a, k) {
    var shown = ['aen-w-tot'];
    if (k >= 1) shown.push('aen-w-bars');
    if (k >= 3) shown.push('aen-w-act');
    if (k <= 7) shown.push('aen-w-n'); else shown.push('aen-w-moral');
    K.paint(a, W_ALL, shown);
    var c = wCost(k);
    W_ITEM.forEach(function (w, i) {
      a.css('aen-w-b' + i, 'width', (c[i] / W_ITEM[0][1] * 100) + '%');
      a.text('aen-w-v' + i, K.yen(c[i]));
      var t = w[3] >= 0 && k >= w[3] ? 'green' : 'blue';
      if (k === 2 && i === 0) t = 'red';
      if (k === 6 && i === 3) t = 'amber';
      K.tone(a, wRow[i], t);
      K.on(a, wRow[i], (k === 2 && i === 0) || (k === 6 && i === 3) || k === w[3], 'aen-w-on');
    });
    wAct.forEach(function (id, i) { a.css(id, 'display', k >= 3 + i ? 'block' : 'none'); });
    a.text('aen-w-totv', K.yen(wSum(k)));
    K.tone(a, 'aen-w-tot', k >= 7 ? 'green' : k >= 3 ? 'amber' : 'red');
    a.text('aen-w-toti', k >= 7 ? 'Warehouse bill / month · −' + W_CUT + '%' : 'Warehouse bill / month');
    if (k === 0) K.say(a, 'aen-w-n', 'red', 'The CFO of Hoshi Tea asks why the warehouse bill has grown every month since spring, to <b>' + K.yen(W_BEFORE) + '</b> a month. “The data keeps growing” is not an answer.');
    if (k === 1) K.say(a, 'aen-w-n', 'blue', 'Measure first. Tag every query with the model or team that runs it, and sum the cost from the warehouse’s <b>query history</b>.');
    if (k === 2) K.say(a, 'aen-w-n', 'red', 'One model is more than half the bill: <b>fct_events</b> rebuilds two years of events from scratch <b>every hour</b>, 24 times a day.');
    if (k === 3) K.say(a, 'aen-w-n', 'green', 'Ask the people who use it. Marketing needs today’s events hourly; old days never change. Make it <b>incremental</b> with a lookback: ' + K.yen(W_ITEM[0][1]) + ' → <b>' + K.yen(W_ITEM[0][2]) + '</b>.');
    if (k === 4) K.say(a, 'aen-w-n', 'green', 'Dashboards read the last 7 days but scanned the whole table. <b>Partition</b> by event date and <b>cluster</b> by shop, so the engine skips the rest: <b>' + K.yen(W_ITEM[1][2]) + '</b>.');
    if (k === 5) K.say(a, 'aen-w-n', 'green', 'The dev warehouse ran all night with nobody on it. <b>Auto-suspend</b> after 60 seconds and one size smaller: <b>' + K.yen(W_ITEM[2][2]) + '</b>.');
    if (k === 6) K.say(a, 'aen-w-n', 'amber', 'Not every cut is worth it. <b>fct_revenue</b> stays a full daily rebuild: it is small, and finance needs it exactly right at month end.');
    if (k === 7) K.say(a, 'aen-w-n', 'green', 'New bill: <b>' + K.yen(W_AFTER) + '</b> a month, <b>−' + W_CUT + '%</b>. Add a budget alert and review cost per model every month, so the next jump is caught early.');
  };
  S.push({
    level: 'pro', id: 'warehouse-cost', title: 'Cutting the Warehouse Bill', pillar: 'Cost', file: 'cost_review.sql', lang: 'sql',
    tag: 'The warehouse bill keeps climbing. <b>Measure cost per model</b>, fix the biggest item first, and trade freshness for money only where nobody needs it.',
    code: [
      '-- 1. Where does the money go? (queries tagged per model)',
      'SELECT model_name, SUM(cost_jpy) AS cost_jpy',
      'FROM warehouse_query_history',
      "WHERE month = '2026-11'",
      'GROUP BY model_name',
      'ORDER BY cost_jpy DESC;',
      '',
      '-- 2. fct_events: hourly full rebuild -> incremental',
      "{{ config(materialized='incremental', unique_key='event_id') }}",
      '',
      '-- 3. Dashboards read 7 days: let the engine skip the rest',
      '-- partition by event_date, cluster by shop_id',
      '',
      '-- 4. Dev warehouse: stop paying for idle time',
      '-- auto-suspend after 60 s, one size smaller',
      '',
      '-- Keep: fct_revenue rebuilt in full daily (small, must be exact)'
    ].join('\n'),
    html:
      I('aen-w-tot', 20, 20, '<i id="aen-w-toti">Warehouse bill / month</i><b id="aen-w-totv">–</b>', { w: 240, h: 84, cls: 'card aen-kpi red hidden' }) +
      K.box('aen-w-act', 20, 122, 240, 'Actions', wAct.map(function (id, i) { return '<div class="aen-li aen-w-act" id="' + id + '">✓ ' + W_ACT[i] + '</div>'; }).join(''), { h: 160, tone: 'green' }) +
      K.box('aen-w-bars', 280, 20, 500, 'Cost per month, by model or team',
        W_ITEM.map(function (w, i) {
          return '<div class="aen-w-row blue" id="aen-w-r' + i + '"><span class="aen-w-lab">' + w[0] + '</span>' +
            '<div class="aen-bar"><i id="aen-w-b' + i + '"></i></div><b id="aen-w-v' + i + '">' + K.yen(w[1]) + '</b></div>';
        }).join(''), { h: 262, tone: 'gray' }) +
      K.note('aen-w-n', 20, 300, 760) +
      K.moral('aen-w-moral', 398, 'Measure cost per model, fix the biggest first, keep what must be exact'),
    steps: K.steps([
      [[], 'A cost question from the CFO. The answer starts with data, not guesses.', 4000],
      [[0, 1, 2, 3, 4, 5], 'Four items make up the bill. Sorted by cost, the first target is obvious.', 3800],
      [[0, 1, 2, 3, 4, 5], 'Look at <b>how</b> the biggest model runs, not just how big it is.', 3800],
      [[7, 8], 'Freshness has a price. Pay it only where someone needs it.', 4200],
      [[10, 11], 'Make queries read less data instead of buying a bigger warehouse.', 4200],
      [[13, 14], 'Idle compute is pure waste.', 3800],
      [[16], 'Cost is one goal among several. Correctness wins for finance data.', 4000],
      [[0, 1, 2, 3, 4, 5], 'The same query that found the problem now watches for the next one.', 4200],
      [[], 'Cost work is ongoing: measure, fix the top item, check nothing important got worse, repeat.']
    ], wDraw)
  });

  /* ======================= 3. Japan client: JST days and fiscal years ======================= */
  /* order, item, UTC time, tax rate, price incl. tax */
  var J_ORD = [['A', 'tea', '2026-03-31T16:30', 0.08, 10800], ['B', 'teaware', '2026-03-31T14:00', 0.10, 5500], ['C', 'tea', '2026-04-01T03:00', 0.08, 3240]];
  var jParse = function (s) { var p = s.split(/[-T:]/).map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2], p[3], p[4])); };
  var jFmt = function (d) { var z = function (n) { return (n < 10 ? '0' : '') + n; }; return z(d.getUTCMonth() + 1) + '-' + z(d.getUTCDate()) + ' ' + z(d.getUTCHours()) + ':' + z(d.getUTCMinutes()); };
  var jFy = function (d) { return d.getUTCMonth() + 1 >= 4 ? d.getUTCFullYear() : d.getUTCFullYear() - 1; };
  var J = J_ORD.map(function (o) {
    var u = jParse(o[2]), t = new Date(u.getTime() + 9 * 3600 * 1000);
    return { id: o[0], item: o[1], utc: jFmt(u), jst: jFmt(t), fyU: jFy(u), fyJ: jFy(t), rate: o[3], incl: o[4], ex: Math.round(o[4] / (1 + o[3])) };
  });
  var jBy = function (key, fy) { return J.filter(function (o) { return o[key] === fy; }).reduce(function (s, o) { return s + o.ex; }, 0); };
  var J_U25 = jBy('fyU', 2025), J_U26 = jBy('fyU', 2026), J_J25 = jBy('fyJ', 2025), J_J26 = jBy('fyJ', 2026);
  if (J.map(function (o) { return o.ex; }).join() !== '10000,5000,3000' || J[0].jst !== '04-01 01:30' ||
      J_U25 !== 15000 || J_U26 !== 3000 || J_J25 !== 5000 || J_J26 !== 13000) throw new Error('japan-client: data');
  var jRow = K.ids('aen-j-tb-r', 3);
  var J_ALL = ['aen-j-req', 'aen-j-tb', 'aen-j-tax', 'aen-j-utc', 'aen-j-jst', 'aen-j-n', 'aen-j-moral'];
  var jDraw = function (a, k) {
    var shown = ['aen-j-req'];
    if (k >= 1) shown.push('aen-j-tb');
    if (k >= 5) shown.push('aen-j-tax');
    if (k >= 6) shown.push('aen-j-utc', 'aen-j-jst');
    if (k >= 2 && k <= 7) shown.push('aen-j-n');
    if (k >= 8) shown.push('aen-j-moral');
    K.paint(a, J_ALL, shown);
    J.forEach(function (o, i) {
      var id = jRow[i];
      a.text(id + '-2', k >= 3 ? o.jst : '–');
      a.text(id + '-3', k >= 4 ? String(o.fyJ) : '–');
      a.text(id + '-4', k >= 5 ? K.yen(o.ex) : K.yen(o.incl));
      K.mark(a, id, i === 0 && (k === 2) ? 'aen-bad' : i === 0 && (k === 3 || k === 4) ? 'aen-ok' : '');
    });
    a.text('aen-j-tb-h4', k >= 5 ? 'ex tax' : 'incl tax');
    K.on(a, 'aen-j-req', k === 0, 'glow');
    if (k === 2) K.say(a, 'aen-j-n', 'red', '<b>CAST(ordered_at AS DATE)</b> takes the UTC date. Order A was placed at 01:30 on 1 April in Japan, but it is counted on <b>31 March</b>, in the previous fiscal year.');
    if (k === 3) K.say(a, 'aen-j-n', 'green', 'Japan Standard Time is <b>UTC+9</b> all year, with no daylight saving. Convert to <b>Asia/Tokyo</b> first, then take the date: order A moves to <b>04-01</b>.');
    if (k === 4) K.say(a, 'aen-j-n', 'blue', 'Many Japanese companies run their fiscal year (<b>年度</b>) from April to March, usually named after the year it starts: 2026年度 = April 2026 to March 2027. Always confirm the client’s own rule.');
    if (k === 5) K.say(a, 'aen-j-n', 'purple', 'Shop prices include consumption tax. Tea leaves are food, at the <b>reduced 8%</b> rate; teaware is at the <b>standard 10%</b>. Sales ex tax = price ÷ (1 + rate).');
    if (k === 6) K.say(a, 'aen-j-n', 'green', 'Same three orders, two answers. By UTC date, FY2026 starts with <b>' + K.yen(J_U26) + '</b>; by JST date, it starts with <b>' + K.yen(J_J26) + '</b>. Only the JST answer matches the client’s books.');
    if (k === 7) K.say(a, 'aen-j-n', 'gray', 'Put <b>jst_date</b>, <b>fiscal_year</b> and <b>fiscal_quarter</b> in dim_date and <b>tax_rate</b> in dim_product, so every model agrees. Keep a bilingual glossary: 年度 fiscal year, 税込 incl. tax, 税抜 excl. tax.');
  };
  S.push({
    level: 'pro', id: 'japan-client', title: 'Japan Client: JST Days and Fiscal Years', pillar: 'Japan', file: 'fct_sales_jp.sql', lang: 'sql',
    tag: 'A Japanese client wants daily sales by <b>JST date</b>, an <b>April-to-March fiscal year</b> and sales <b>excluding tax</b>. Small details, big differences at year end.',
    code: [
      "-- Snowflake syntax; BigQuery: DATETIME(ordered_at, 'Asia/Tokyo')",
      'WITH o AS (',
      '  SELECT order_id, price_incl_tax_jpy, tax_rate,',
      "         CONVERT_TIMEZONE('UTC', 'Asia/Tokyo', ordered_at) AS ordered_jst",
      '  FROM stg_orders)',
      'SELECT',
      '  CAST(ordered_jst AS DATE) AS jst_date,',
      '  CASE WHEN MONTH(ordered_jst) >= 4',
      '       THEN YEAR(ordered_jst)',
      '       ELSE YEAR(ordered_jst) - 1 END AS fiscal_year,',
      '  SUM(price_incl_tax_jpy / (1 + tax_rate)) AS sales_ex_tax_jpy',
      'FROM o',
      'GROUP BY 1, 2;',
      '',
      '-- Wrong: the UTC date',
      '-- SELECT CAST(ordered_at AS DATE) ...',
      '',
      '-- tax_rate: 0.08 tea leaves (reduced), 0.10 teaware (standard)'
    ].join('\n'),
    html:
      K.box('aen-j-req', 20, 20, 240, 'Client requirements', '<div class="aen-b">• Daily sales by JST date</div><div class="aen-b">• Fiscal year (年度): April to March</div><div class="aen-b">• Sales excluding tax, by tax rate</div>', { h: 140, tone: 'blue' }) +
      K.tbl('aen-j-tb', 280, 20, 500, 'Orders around the year end (2026)', [['order', 84], ['UTC', 108], ['JST', 108], ['FY', 50, 'r'], ['<span id="aen-j-tb-h4">incl tax</span>', 72, 'r']],
        J.map(function (o) { return [o.id + ' · ' + o.item, o.utc, '–', '–', K.yen(o.incl)]; }), { tone: 'gray' }) +
      K.box('aen-j-tax', 20, 178, 240, 'Consumption tax', '<div class="aen-f"><i>tea leaves</i><b>8%</b></div><div class="aen-f"><i>teaware</i><b>10%</b></div>', { h: 104, tone: 'purple' }) +
      K.box('aen-j-utc', 280, 170, 240, 'By UTC date (wrong)', '<div class="aen-f"><i>FY2025</i><b>' + K.yen(J_U25) + '</b></div><div class="aen-f"><i>FY2026</i><b>' + K.yen(J_U26) + '</b></div>', { h: 112, tone: 'red' }) +
      K.box('aen-j-jst', 540, 170, 240, 'By JST date', '<div class="aen-f"><i>FY2025</i><b>' + K.yen(J_J25) + '</b></div><div class="aen-f"><i>FY2026</i><b>' + K.yen(J_J26) + '</b></div>', { h: 112, tone: 'green' }) +
      K.note('aen-j-n', 20, 300, 760) +
      K.moral('aen-j-moral', 398, 'Agree time zone, fiscal year and tax rules first, and build them into shared dimensions'),
    steps: K.steps([
      [[], 'Kickoff with Hoshi Tea’s finance team. They list three rules for the new sales mart.'],
      [[2, 3, 4], 'The warehouse stores every timestamp in <b>UTC</b>, as most systems do. Three orders fall around the end of March.'],
      [[14, 15], 'The first draft groups by the UTC date.', 4200],
      [[3, 6], 'Convert the time zone before taking the date.', 4200],
      [[7, 8, 9], 'Now the fiscal year: April or later belongs to this year, January to March to the year before.', 4200],
      [[10, 17], 'Finance reports sales without tax, and Japan has two consumption tax rates.', 4200],
      [[5, 6, 7, 8, 9, 10, 11, 12], 'Put it together and compare with the first draft.', 4200],
      [[], 'Rules like these belong in shared dimensions, not in each query.', 4200],
      [[], 'In client work, the hard part is often the calendar, the clock and the tax rules, not the SQL.']
    ], jDraw)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fanout-incident': {
      facts: [
        ['Fan-out', 'A one-to-many join repeats rows from the “one” side, inflating sums'],
        ['Triage', 'Decide quickly if the number is real, how bad it is and who must know'],
        ['Lineage', 'The graph of which models and sources feed a dashboard'],
        ['Reconciliation test', 'Checks a model’s totals or row counts against its source'],
        ['Blameless postmortem', 'A write-up of what happened and how to prevent it, without blaming people']
      ],
      pitfalls: [
        'Fixing the dashboard query by hand instead of the model, so other users still see wrong numbers.',
        'Staying silent while investigating, so people make decisions on the wrong figure.',
        'Closing the incident without a test, so the same mistake returns with the next join.'
      ],
      uses: [
        'Row-count and total checks between staging and marts on every build.',
        'A status message template for data incidents, with the next update time.',
        'CI that builds and tests changed models before a pull request is merged.'
      ],
      interview: [
        { q: 'A KPI jumps 60% overnight. Walk me through your first hour.', a: 'Check whether it is real by comparing with the source; if not, post a status to the people who use it. Look at recent changes upstream using lineage and git history, reproduce the problem, check the grain, fix or roll back, rebuild, confirm with the business, then plan a test and a postmortem.' },
        { q: 'How do you stop fan-out bugs from reaching production?', a: 'Know and document the grain of each model, aggregate the many side before joining, put a unique test on every model’s primary key and compare totals with the source, all running in CI on pull requests.' }
      ]
    },
    'warehouse-cost': {
      facts: [
        ['Query history', 'The warehouse’s log of queries, with run time, data scanned and often cost'],
        ['Query tags', 'Labels on queries (model, team, job) so cost can be grouped'],
        ['Partition pruning', 'Skipping whole partitions that a filter cannot match'],
        ['Clustering', 'Keeping similar values together so the engine reads fewer blocks'],
        ['Auto-suspend', 'Stopping a compute cluster after a period with no queries']
      ],
      pitfalls: [
        'Cutting costs everywhere by a fixed percent instead of fixing the biggest item.',
        'Making finance-critical tables incremental just to save a little, then fighting drift at month end.',
        'Buying a bigger warehouse to make slow queries fast instead of making them read less.'
      ],
      uses: [
        'A monthly cost review per model and team with the top five items.',
        'Budget alerts in the warehouse or cloud billing at a set monthly amount.',
        'Matching each model’s schedule to how fresh its users really need it.'
      ],
      interview: [
        { q: 'The warehouse bill doubled. How do you approach it?', a: 'Measure before acting: group cost by model, team and query from the query history. Fix the biggest items first, ask users how fresh the data must be, make large tables incremental and pruned, stop idle compute, and set alerts so it is visible next time.' },
        { q: 'When is it worth paying more for a model?', a: 'When correctness or freshness matters more than the money, such as finance month-end tables or an operational dashboard used hourly, and the cost is small compared with the cost of a wrong or late decision.' }
      ]
    },
    'japan-client': {
      facts: [
        ['JST', 'Japan Standard Time, UTC+9, with no daylight saving time'],
        ['年度 (nendo)', 'Fiscal year; for many Japanese organisations April to March'],
        ['Consumption tax', 'Standard rate 10%; reduced rate 8% for food and drinks (not alcohol or eating out)'],
        ['税込 / 税抜', 'Including tax / excluding tax'],
        ['dim_date', 'A calendar table with local dates, fiscal years, quarters and holidays']
      ],
      pitfalls: [
        'Grouping by the UTC date, so early-morning orders in Japan land on the previous day.',
        'Assuming the fiscal year is January to December, or guessing how the client names it.',
        'Mixing prices with and without tax in one column, or using one tax rate for every product.'
      ],
      uses: [
        'Daily and monthly sales reports that match the client’s accounting books.',
        'Year-end and quarter-end reports by 年度 and fiscal quarter.',
        'A bilingual glossary shared by the Japanese and English-speaking team.'
      ],
      interview: [
        { q: 'Why do daily totals from the warehouse differ from the Japanese client’s report?', a: 'Usually because timestamps are stored in UTC and grouped by the UTC date. Orders between midnight and 09:00 in Japan then fall on the previous day. Convert to Asia/Tokyo before taking the date.' },
        { q: 'How would you model fiscal years for a client whose year runs April to March?', a: 'Add fiscal_year and fiscal_quarter columns to a shared date dimension, computed from the local (JST) date with the client’s naming rule agreed in writing, and make every model join to it instead of computing the year itself.' }
      ]
    }
  });
})();
