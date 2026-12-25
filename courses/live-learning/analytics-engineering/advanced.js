/* Analytics Engineering track: Advanced lessons (level 'adv').
 * Uses window.AEN (the toolkit defined in core.js, which always loads first).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every lesson has one draw(a, k) function that paints the full picture of step k, so jumping lands on the
 * same picture as playback. Every class and id starts with aen- (CSS: advanced.css).
 * People, companies and figures are fictional examples (Hoshi Tea, an online tea shop in Japan). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire, K = window.AEN;
  var S = [];

  /* ======================= 1. Incremental models ======================= */
  var N_DAY = 1200000, N_HIST = 730, N_LOOK = 3;
  var N_DAYS = ['12/18', '12/19', '12/20', '12/21', '12/22', '12/23', '12/24'];
  var N_FULL = N_DAY * N_HIST, N_INC = N_DAY, N_LB = N_DAY * (N_LOOK + 1), N_DUP = N_DAY * N_LOOK;
  if (N_FULL !== 876000000 || N_LB !== 4800000 || N_DUP !== 3600000 || N_FULL / N_LB !== 182.5) throw new Error('incremental: data');
  var nDay = K.ids('aen-n-d', 7), nK = K.ids('aen-n-k', 3);
  var N_ALL = ['aen-n-old', 'aen-n-late', 'aen-n-n', 'aen-n-moral'].concat(nDay, nK);
  var nDraw = function (a, k) {
    var shown = ['aen-n-old'].concat(nDay);
    if (k >= 1) shown = shown.concat(nK.slice(0, 2));
    if (k >= 4) shown.push('aen-n-k2', 'aen-n-late');
    if (k >= 3 && k <= 7) shown.push('aen-n-n');
    if (k >= 8) shown.push('aen-n-moral');
    K.paint(a, N_ALL, shown);
    var full = k === 1 || k === 7, look = k === 5 || k === 6;
    K.tone(a, 'aen-n-old', full ? 'blue' : 'gray');
    K.on(a, 'aen-n-old', k >= 2 && !full, 'aen-dim');
    nDay.forEach(function (id, i) {
      var on = full || (k >= 2 && i === 6) || (look && i >= 6 - N_LOOK);
      var t = on ? 'blue' : 'gray';
      if (k === 6 && i >= 6 - N_LOOK && i < 6) t = 'purple';
      K.tone(a, id, t);
      K.on(a, id, !on && k >= 2, 'aen-dim');
    });
    a.text('aen-n-k0v', full ? K.comma(N_FULL) : look ? K.comma(N_LB) : K.comma(N_INC));
    a.text('aen-n-k1v', k === 1 ? 'full rebuild' : k === 7 ? '--full-refresh' : k === 6 ? 'merge on event_id' : 'incremental run');
    var caught = k >= 5;
    a.text('aen-n-k2v', caught ? 'caught' : 'missed');
    K.tone(a, 'aen-n-k2', caught ? 'green' : 'red');
    K.tone(a, 'aen-n-late', caught ? 'green' : 'red');
    K.tone(a, 'aen-n-k0', full ? 'red' : 'green');
    if (k === 3) K.say(a, 'aen-n-n', 'gray', 'On the <b>first run</b> the table does not exist yet, so the WHERE is skipped and all history is built. Later runs read only rows newer than what <b>{{ this }}</b> already holds.');
    if (k === 4) K.say(a, 'aen-n-n', 'red', 'A phone was offline: event <b>e-7781</b> happened on 12/22 but reached the warehouse on 12/24. A plain <b>&gt; MAX(event_at)</b> filter skips it, and nothing ever goes back for it.');
    if (k === 5) K.say(a, 'aen-n-n', 'green', 'A <b>' + N_LOOK + '-day lookback</b> re-reads the last ' + N_LOOK + ' days on every run: ' + K.comma(N_LB) + ' rows, still <b>' + (N_FULL / N_LB) + '×</b> less than a full rebuild, and the late event is caught.');
    if (k === 6) K.say(a, 'aen-n-n', 'purple', 'Re-reading ' + N_LOOK + ' days means ' + K.comma(N_DUP) + ' rows the table already has. With <b>unique_key</b>, they are <b>merged</b> (updated in place), not inserted twice.');
    if (k === 7) K.say(a, 'aen-n-n', 'amber', 'When the model’s logic or columns change, old rows are wrong too. Run a <b>full refresh</b> then, and on a regular schedule, to clear any drift.');
    if (k === 4) a.flash('aen-n-late');
  };
  S.push({
    level: 'adv', id: 'incremental', title: 'Incremental Models and Late Data', pillar: 'Performance', file: 'fct_events.sql', lang: 'sql',
    tag: 'An <b>incremental</b> model processes only new rows instead of rebuilding all history. The hard part is <b>late data</b>: look back far enough, and merge on a key.',
    code: [
      "-- before: {{ config(materialized='table') }}",
      '--         rebuilds all 730 days on every run',
      "{{ config(materialized='incremental',",
      "          unique_key='event_id') }}",
      'SELECT event_id, user_id, event_type, event_at',
      "FROM {{ ref('stg_events') }}",
      '{% if is_incremental() %}',
      'WHERE event_at > (',
      "  SELECT MAX(event_at) - INTERVAL '3 days'",
      '  FROM {{ this }})',
      '{% endif %}',
      '',
      '-- dbt run --full-refresh   rebuilds from scratch'
    ].join('\n'),
    html:
      K.box('aen-n-old', 20, 40, 150, 'Earlier days', '<div class="aen-b">' + (N_HIST - 7) + ' days of history</div><div class="aen-b">' + K.comma(N_DAY) + ' rows each</div>', { h: 118, tone: 'gray' }) +
      nDay.map(function (id, i) {
        return I(id, 185 + i * 85, 40, '<b>' + N_DAYS[i] + '</b><small>1.2M rows</small>', { w: 75, h: 118, cls: 'aen-node aen-n-day gray hidden' });
      }).join('') +
      I('aen-n-late', 525, 166, 'e-7781', { w: 75, cls: 'aen-chip red hidden' }) +
      I('aen-n-k0', 20, 210, '<i>Rows scanned this run</i><b id="aen-n-k0v">–</b>', { w: 240, h: 70, cls: 'card aen-kpi green hidden' }) +
      I('aen-n-k1', 280, 210, '<i>Run type</i><b id="aen-n-k1v">–</b>', { w: 240, h: 70, cls: 'card aen-kpi blue hidden' }) +
      I('aen-n-k2', 540, 210, '<i>Late event e-7781</i><b id="aen-n-k2v">–</b>', { w: 240, h: 70, cls: 'card aen-kpi red hidden' }) +
      K.note('aen-n-n', 20, 300, 760) +
      K.moral('aen-n-moral', 398, 'Process only what changed, but look back far enough for late data'),
    steps: K.steps([
      [[4, 5], '<b>fct_events</b> gets about ' + K.comma(N_DAY) + ' new rows a day, and it already holds <b>' + N_HIST + ' days</b> of history.'],
      [[0, 1], 'As a plain <b>table</b>, every run rebuilds everything: <b>' + K.comma(N_FULL) + '</b> rows scanned, every hour, to add one hour of data.', 3800],
      [[2, 3], 'Made <b>incremental</b>, a run reads only the new day and adds it to the table that is already there.'],
      [[6, 7, 8, 9, 10], '<b>is_incremental()</b> is true when the table exists. <b>{{ this }}</b> is the model’s own table.', 4000],
      [[7, 8, 9], 'Now the trap: events that <b>arrive late</b>.', 4000],
      [[8], 'The fix is a <b>lookback window</b>: start a few days before the newest row.', 4000],
      [[3], 'Overlap creates a second problem, and <b>unique_key</b> solves it.', 3800],
      [[12], 'Incremental is an optimisation, so keep a way back to the truth.', 3800],
      [[], 'Incremental models make big tables cheap to keep fresh, if you plan for late data and duplicates.']
    ], nDraw)
  });

  /* ======================= 2. Snapshots (SCD type 2) ======================= */
  /* customer, plan, prefecture, valid_from, valid_to */
  var C_VER = [['C-12', 'Free', 'Osaka', '2026-04-10', '2026-10-01'], ['C-12', 'Premium', 'Osaka', '2026-10-01', '2026-12-01'], ['C-12', 'Premium', 'Tokyo', '2026-12-01', null]];
  var C_ORD = [['O-1', '2026-08-15', 3000], ['O-2', '2026-11-02', 5000], ['O-3', '2026-12-20', 4000]];
  var cVerOf = function (d) {
    for (var v = 0; v < C_VER.length; v++) if (d >= C_VER[v][3] && (C_VER[v][4] === null || d < C_VER[v][4])) return v;
    return -1;
  };
  var cSum = function (col, val) {
    return C_ORD.filter(function (o) { return C_VER[cVerOf(o[1])][col] === val; }).reduce(function (s, o) { return s + o[2]; }, 0);
  };
  var C_TOTAL = C_ORD.reduce(function (s, o) { return s + o[2]; }, 0);
  var C_FREE = cSum(1, 'Free'), C_PREM = cSum(1, 'Premium'), C_OSA = cSum(2, 'Osaka'), C_TOK = cSum(2, 'Tokyo');
  if (C_TOTAL !== 12000 || C_FREE !== 3000 || C_PREM !== 9000 || C_OSA !== 8000 || C_TOK !== 4000 ||
      C_ORD.map(function (o) { return cVerOf(o[1]); }).join() !== '0,1,2') throw new Error('scd-snapshots: data');
  var cSn = K.ids('aen-c-sn-r', 3), cOr = K.ids('aen-c-or-r', 3);
  var C_ALL = ['aen-c-src', 'aen-c-or', 'aen-c-sn', 'aen-c-r0', 'aen-c-r1', 'aen-c-n', 'aen-c-moral'];
  var C_MARK = ['aen-hi', 'aen-new', 'aen-ok'];
  var cDraw = function (a, k) {
    var shown = ['aen-c-src'];
    if (k >= 1) shown.push('aen-c-or', 'aen-c-r0');
    if (k >= 3) shown.push('aen-c-sn');
    if (k >= 7) shown.push('aen-c-r1');
    if (k >= 2 && k <= 7) shown.push('aen-c-n');
    if (k >= 8) shown.push('aen-c-moral');
    K.paint(a, C_ALL, shown);
    var nVer = k >= 5 ? 3 : k >= 4 ? 2 : 1;
    cSn.forEach(function (id, v) {
      a.css(id, 'display', v < nVer ? 'flex' : 'none');
      var to = C_VER[v][4];
      if (v === nVer - 1) to = null;
      a.text(id + '-4', to === null ? '<span class="aen-x">NULL</span>' : to);
      K.mark(a, id, k >= 6 ? C_MARK[v] : (k === 4 || k === 5) && v === nVer - 1 ? 'aen-new' : '');
    });
    cOr.forEach(function (id, i) { K.mark(a, id, k >= 6 ? C_MARK[cVerOf(C_ORD[i][1])] : ''); });
    K.on(a, 'aen-c-r0', k >= 7, 'aen-dim');
    if (k === 2) K.say(a, 'aen-c-n', 'gray', '<b>Type 1</b> overwrites the old value, so history is lost. <b>Type 2</b> keeps a new row for every change, each with the dates it was valid. A <b>snapshot</b> builds type 2 for you.');
    if (k === 3) K.say(a, 'aen-c-n', 'blue', 'The snapshot has run every night since C-12 signed up on <b>' + C_VER[0][3] + '</b>. One version so far, still open: <b>dbt_valid_to</b> is NULL.');
    if (k === 4) K.say(a, 'aen-c-n', 'blue', 'On <b>' + C_VER[1][3] + '</b> the nightly run sees the <b>plan</b> change. It closes the old row and opens a new one.');
    if (k === 5) K.say(a, 'aen-c-n', 'blue', 'On <b>' + C_VER[2][3] + '</b> the <b>prefecture</b> changes: a third version. The CRM still shows one row; the snapshot shows the whole story.');
    if (k === 6) K.say(a, 'aen-c-n', 'purple', 'Join each order to the version that was valid <b>when it was placed</b>: the colours match each order to its version.');
    if (k === 7) K.say(a, 'aen-c-n', 'green', 'By plan: Free <b>' + K.yen(C_FREE) + '</b>, Premium <b>' + K.yen(C_PREM) + '</b>. By prefecture: Osaka <b>' + K.yen(C_OSA) + '</b>, Tokyo <b>' + K.yen(C_TOK) + '</b>.');
  };
  S.push({
    level: 'adv', id: 'scd-snapshots', title: 'History With Snapshots (SCD Type 2)', pillar: 'History', file: 'customers_snapshot.sql', lang: 'sql',
    tag: 'Source systems <b>overwrite</b> customer details. A <b>snapshot</b> keeps every version with valid-from and valid-to dates, so old orders keep their old context.',
    code: [
      '{% snapshot customers_snapshot %}',
      "{{ config(unique_key='customer_id',",
      "          strategy='check',",
      "          check_cols=['plan', 'prefecture']) }}",
      'SELECT customer_id, plan, prefecture',
      "FROM {{ source('crm', 'customers') }}",
      '{% endsnapshot %}',
      '',
      '-- Point-in-time join: the plan when the order was placed',
      'SELECT o.order_id, s.plan, o.amount_jpy',
      'FROM fct_orders o',
      'JOIN customers_snapshot s',
      '  ON o.customer_id = s.customer_id',
      ' AND o.ordered_at >= s.dbt_valid_from',
      ' AND (o.ordered_at < s.dbt_valid_to',
      '      OR s.dbt_valid_to IS NULL)'
    ].join('\n'),
    html:
      K.box('aen-c-src', 20, 20, 250, 'crm.customers · today', '<div class="aen-f"><i>C-12</i><b>Premium · Tokyo</b></div>', { h: 72, tone: 'gray' }) +
      K.tbl('aen-c-or', 20, 110, 250, 'Orders of C-12', [['order', 50], ['date', 90], ['amount', 70, 'r']],
        C_ORD.map(function (o) { return [o[0], o[1], K.yen(o[2])]; }), { tone: 'blue' }) +
      K.tbl('aen-c-sn', 290, 20, 490, 'customers_snapshot', [['customer', 64], ['plan', 70], ['prefecture', 82], ['valid_from', 96], ['valid_to', 96]],
        C_VER.map(function (v) { return [v[0], v[1], v[2], v[3], v[4] || '']; }), { tone: 'purple' }) +
      K.box('aen-c-r0', 290, 175, 235, 'Joined to today’s row',
        '<div class="aen-f"><i>Free</i><b>' + K.yen(0) + '</b></div><div class="aen-f"><i>Premium</i><b>' + K.yen(C_TOTAL) + '</b></div>', { h: 100, tone: 'red' }) +
      K.box('aen-c-r1', 545, 175, 235, 'Point in time',
        '<div class="aen-f"><i>Free</i><b>' + K.yen(C_FREE) + '</b></div><div class="aen-f"><i>Premium</i><b>' + K.yen(C_PREM) + '</b></div>', { h: 100, tone: 'green' }) +
      K.note('aen-c-n', 20, 300, 760) +
      K.moral('aen-c-moral', 398, 'Snapshot what the source overwrites; join on time, not just the key'),
    steps: K.steps([
      [[4, 5], 'The CRM keeps only the <b>current</b> row: today customer C-12 is on <b>Premium</b> and lives in <b>Tokyo</b>.'],
      [[], 'Join a year of orders to today’s row and all <b>' + K.yen(C_TOTAL) + '</b> is credited to Premium. But in August, C-12 was still on the <b>Free</b> plan.', 4000],
      [[], 'This is the <b>slowly changing dimension</b> problem: details change rarely, but they do change.', 4000],
      [[0, 1, 2, 3, 4, 5, 6], 'A snapshot copies the source on a schedule and compares the <b>check_cols</b> with the last copy.', 4000],
      [[2, 3], 'When a checked column changes, the snapshot keeps the old version and adds a new one.', 3800],
      [[2, 3], 'Each change adds a row; nothing is ever overwritten.', 3800],
      [[9, 10, 11, 12, 13, 14, 15], 'Now join on the key <b>and</b> on time: the order date must fall between valid_from and valid_to.', 4000],
      [[9], 'The August order counts as Free again. Reports by plan or region now match what really happened.', 4000],
      [[], 'Keep history for anything the business reports on over time: plans, prices, regions, owners.']
    ], cDraw)
  });

  /* ======================= 3. Metrics and the semantic layer ======================= */
  var M_DAY = [['Mon', 1000, 30], ['Tue', 200, 20], ['Wed', 800, 24]];
  var mRate = function (o, s) { return o / s * 100; };
  var M_SES = M_DAY.reduce(function (s, d) { return s + d[1]; }, 0), M_ORD = M_DAY.reduce(function (s, d) { return s + d[2]; }, 0);
  var M_AVG = M_DAY.reduce(function (s, d) { return s + mRate(d[2], d[1]); }, 0) / M_DAY.length;
  var M_TRUE = mRate(M_ORD, M_SES);
  var pct = function (v) { return v.toFixed(1) + '%'; };
  if (M_SES !== 2000 || M_ORD !== 74 || pct(M_AVG) !== '5.3%' || pct(M_TRUE) !== '3.7%') throw new Error('semantic-metrics: data');
  var mRow = K.ids('aen-m-tb-r', 4), mUse = K.ids('aen-m-u', 4), M_USE = ['BI tool', 'Spreadsheet', 'Notebook', 'AI assistant'];
  var M_ALL = ['aen-m-tb', 'aen-m-a', 'aen-m-b', 'aen-m-why', 'aen-m-sl', 'aen-m-n', 'aen-m-moral'].concat(mUse);
  var mDraw = function (a, k) {
    var shown = ['aen-m-tb'];
    if (k >= 1) shown.push('aen-m-a');
    if (k >= 2) shown.push('aen-m-b');
    if (k >= 3) shown.push('aen-m-why');
    if (k >= 4) shown.push('aen-m-sl');
    if (k >= 6) shown = shown.concat(mUse);
    if (k >= 2 && k <= 7) shown.push('aen-m-n');
    if (k >= 8) shown.push('aen-m-moral');
    K.paint(a, M_ALL, shown);
    a.css('aen-m-tb-r3', 'display', k >= 2 ? 'flex' : 'none');
    K.mark(a, 'aen-m-tb-r1', k === 3 ? 'aen-hi' : '');
    K.mark(a, 'aen-m-tb-r3', k >= 2 ? 'aen-ok' : '');
    var fixed = k >= 5;
    a.text('aen-m-av', fixed ? pct(M_TRUE) : pct(M_AVG));
    K.tone(a, 'aen-m-a', fixed ? 'green' : k >= 2 ? 'red' : 'blue');
    K.tone(a, 'aen-m-b', k >= 5 ? 'green' : 'blue');
    a.text('aen-m-ah', fixed ? 'Dashboard A · from the layer' : 'Dashboard A · average of daily rates');
    K.wire(a, mUse.map(function (u, i) { return 'aen-m-w' + i; }), k >= 6);
    K.on(a, 'aen-m-sl', k === 4 || k === 7, 'glow');
    if (k === 2) K.say(a, 'aen-m-n', 'red', 'Same metric name, two dashboards, two numbers: <b>' + pct(M_AVG) + '</b> and <b>' + pct(M_TRUE) + '</b>. Both analysts wrote correct SQL for different definitions.');
    if (k === 3) K.say(a, 'aen-m-n', 'amber', 'Averaging rates gives a quiet Tuesday (' + M_DAY[1][1] + ' sessions) the same weight as a busy Monday (' + K.comma(M_DAY[0][1]) + '). Weight every session equally: <b>SUM(orders) ÷ SUM(sessions)</b>.');
    if (k === 4) K.say(a, 'aen-m-n', 'purple', 'Define the metric <b>once</b>, in a <b>semantic layer</b>: a ratio of two measures, with an owner and a description.');
    if (k === 5) K.say(a, 'aen-m-n', 'green', 'The layer sums the numerator and the denominator at the grain you ask for, then divides: by day ' + M_DAY.map(function (d) { return pct(mRate(d[2], d[1])); }).join(' · ') + ', for the three days <b>' + pct(M_TRUE) + '</b>.');
    if (k === 6) K.say(a, 'aen-m-n', 'blue', 'Every tool asks the layer for <b>conversion_rate</b> by name instead of writing its own SQL, so they all get the same answer.');
    if (k === 7) K.say(a, 'aen-m-n', 'gray', 'Change the definition once (for example, exclude bot sessions) and every dashboard, sheet and assistant follows. Review that change like code.');
  };
  S.push({
    level: 'adv', id: 'semantic-metrics', title: 'Metrics and the Semantic Layer', pillar: 'Metrics', file: 'metrics.yml', lang: 'yaml',
    tag: 'Ratios break when people <b>average averages</b>. A <b>semantic layer</b> defines each metric once and computes it correctly at any grain, for every tool.',
    code: [
      '# A metric defined once in a semantic layer',
      '# (simplified; each tool has its own syntax)',
      'measures:',
      '  - name: sessions',
      '    agg: sum',
      '    expr: session_count',
      '  - name: orders',
      '    agg: sum',
      '    expr: order_count',
      'metrics:',
      '  - name: conversion_rate',
      '    type: ratio',
      '    numerator: orders',
      '    denominator: sessions',
      '    owner: growth-team',
      '    description: Orders per session',
      '',
      '# Asking for it at any grain:',
      '#   conversion_rate BY day   -> 3.0%, 10.0%, 3.0%',
      '#   conversion_rate          -> 3.7%'
    ].join('\n'),
    html: svg(mUse.map(function (u, i) { return wire('aen-m-w' + i, 'M ' + (417 + i * 105) + ' 232 L ' + (417 + i * 105) + ' 252'); }).join('')) +
      K.tbl('aen-m-tb', 20, 20, 340, 'fct_daily_traffic', [['day', 60], ['sessions', 80, 'r'], ['orders', 70, 'r'], ['rate', 70, 'r']],
        M_DAY.map(function (d) { return [d[0], K.comma(d[1]), d[2], pct(mRate(d[2], d[1]))]; }).concat([['<b>All</b>', '<b>' + K.comma(M_SES) + '</b>', '<b>' + M_ORD + '</b>', '<b>' + pct(M_TRUE) + '</b>']]), { tone: 'gray' }) +
      I('aen-m-a', 375, 20, '<i id="aen-m-ah">Dashboard A · average of daily rates</i><b id="aen-m-av">–</b>', { w: 195, h: 92, cls: 'card aen-kpi blue hidden' }) +
      I('aen-m-b', 585, 20, '<i>Dashboard B · total orders ÷ total sessions</i><b>' + pct(M_TRUE) + '</b>', { w: 195, h: 92, cls: 'card aen-kpi blue hidden' }) +
      K.box('aen-m-why', 20, 170, 340, 'Weight of each day',
        M_DAY.map(function (d) {
          return '<div class="aen-m-wrow"><span>' + d[0] + '</span><div class="aen-bar"><i style="width:' + (d[1] / M_DAY[0][1] * 100) + '%"></i></div><span>' + K.comma(d[1]) + '</span></div>';
        }).join(''), { h: 112, tone: 'amber' }) +
      K.box('aen-m-sl', 375, 130, 405, 'Semantic layer · conversion_rate',
        '<div class="aen-m-grid"><div class="aen-f"><i>type</i><b>ratio</b></div><div class="aen-f"><i>owner</i><b>growth-team</b></div>' +
        '<div class="aen-f"><i>numerator</i><b>orders</b></div><div class="aen-f"><i>denominator</i><b>sessions</b></div></div>', { h: 100, tone: 'purple' }) +
      mUse.map(function (id, i) { return K.node(id, 370 + i * 105, 254, 95, M_USE[i], 'blue'); }).join('') +
      K.note('aen-m-n', 20, 305, 760) +
      K.moral('aen-m-moral', 398, 'Define each metric once; let the layer do the maths at every grain'),
    steps: K.steps([
      [[], 'Three days of shop traffic: sessions, orders and each day’s <b>conversion rate</b> (orders per session).'],
      [[], 'Analyst A builds a weekly card by <b>averaging the three daily rates</b>: ' + pct(M_AVG) + '.'],
      [[], 'Analyst B divides <b>total orders by total sessions</b>: ' + pct(M_TRUE) + '.', 4000],
      [[], 'Only one of them is right, and the chart shows why.', 4200],
      [[9, 10, 11, 12, 13, 14, 15], 'The fix is not a memo telling everyone how to compute it. It is a definition the tools must use.', 3800],
      [[17, 18, 19], 'A ratio metric is stored as its parts, so it stays correct when you slice it.', 4200],
      [[], 'The layer sits between the models and every tool that asks questions.', 3800],
      [[14, 15], 'A metric now has an owner and a history, just like a model.', 3800],
      [[], 'Metrics are code too: one definition, owned, reviewed and reused everywhere.']
    ], mDraw)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'incremental': {
      facts: [
        ['Incremental model', 'Adds or updates only new rows instead of rebuilding the table'],
        ['is_incremental()', 'True when the target table already exists and no full refresh was asked for'],
        ['{{ this }}', 'The model’s own existing table, used to find the newest loaded row'],
        ['Lookback window', 'Re-reading the last few days to catch late-arriving rows'],
        ['unique_key', 'Column used to merge (update or insert) instead of appending duplicates']
      ],
      pitfalls: [
        'Filtering on > MAX(timestamp) with no lookback, so late events are lost for good.',
        'Overlapping windows without a unique_key, so rows are counted twice.',
        'Never running a full refresh, so old rows keep outdated logic forever.'
      ],
      uses: [
        'Event and clickstream tables that grow by millions of rows a day.',
        'Hourly freshness on large facts without rebuilding years of history.',
        'Weekly full refreshes scheduled at quiet hours to remove drift.'
      ],
      interview: [
        { q: 'How do you handle late-arriving data in an incremental model?', a: 'Use a lookback window larger than the usual delay, merge on a unique key so re-read rows update instead of duplicating, monitor how late data really arrives, and full-refresh periodically.' },
        { q: 'When would you not make a model incremental?', a: 'When the table is small enough to rebuild quickly, or the logic depends on all history (such as ranking every customer), where incremental logic adds risk for little saving.' }
      ]
    },
    'scd-snapshots': {
      facts: [
        ['SCD type 1', 'Overwrite the old value; no history kept'],
        ['SCD type 2', 'Add a new row per change with valid-from and valid-to dates'],
        ['check strategy', 'Detects change by comparing chosen columns with the last version'],
        ['timestamp strategy', 'Detects change from an updated_at column in the source'],
        ['Point-in-time join', 'Matches a fact to the dimension version valid at the event time']
      ],
      pitfalls: [
        'Joining only on the key, so every version matches and rows multiply.',
        'Expecting a nightly snapshot to see two changes made on the same day: it only sees the state at each run.',
        'Starting snapshots late: history before the first run cannot be recovered.'
      ],
      uses: [
        'Revenue by the plan or price list that applied at order time.',
        'Sales by the region or account owner at the time of the deal.',
        'Auditing when a customer’s status changed and what it was before.'
      ],
      interview: [
        { q: 'Explain SCD type 2 in one minute.', a: 'Instead of overwriting a changed attribute, you close the current row by setting its valid-to date and insert a new row valid from that moment. Facts then join on the key and on time, so they see the attributes that were true when they happened.' },
        { q: 'What is the main limit of snapshotting a source table?', a: 'It only records the state at each run. Changes made and undone between runs are invisible, and nothing before the first run exists, so start early and choose a schedule that matches how often the data changes.' }
      ]
    },
    'semantic-metrics': {
      facts: [
        ['Semantic layer', 'Central definitions of metrics, dimensions and joins that tools query by name'],
        ['Measure', 'An aggregation of a column, such as the sum of orders'],
        ['Ratio metric', 'Numerator and denominator aggregated separately, divided last'],
        ['Average of averages', 'Treats small and large groups equally; usually wrong for rates'],
        ['Metric owner', 'The team accountable for a definition and its changes']
      ],
      pitfalls: [
        'Pre-computing a daily rate in a table, then averaging it at weekly level.',
        'Letting each dashboard tool keep its own copy of the metric logic.',
        'Changing a definition silently, so last month’s reports no longer match.'
      ],
      uses: [
        'One conversion rate shared by BI dashboards, spreadsheets and notebooks.',
        'Giving an AI assistant governed metric names instead of raw tables.',
        'Certifying a small set of company KPIs with owners and descriptions.'
      ],
      interview: [
        { q: 'Why is averaging daily conversion rates wrong for a weekly rate?', a: 'Each day gets equal weight regardless of traffic, so a quiet day with an unusual rate distorts the result. The weekly rate is total orders divided by total sessions for the week.' },
        { q: 'What problem does a semantic layer solve?', a: 'It stops the same metric being defined differently in many tools. Metrics are defined once with their measures and joins, and every tool asks the layer for them, so numbers match and changes happen in one place.' }
      ]
    }
  });
})();
