/* Analytics Engineering track: Foundations lessons (level 'core').
 * Also defines window.AEN, a small toolkit shared by intermediate.js, advanced.js and realworld.js
 * (core.js is always loaded first). Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every lesson has one draw(a, k) function that paints the full picture of step k, so jumping lands on the
 * same picture as playback. Every class and id starts with aen- (CSS: core.css and the level files).
 * People, companies and figures are fictional examples (Hoshi Tea, an online tea shop in Japan). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------------- shared toolkit ---------------- */
  var K = window.AEN = {};
  K.TONES = 'gray blue green red amber purple';
  K.MARKS = 'aen-hi aen-bad aen-ok aen-new aen-dim';
  K.tone = function (a, ids, t) { a.rm(ids, K.TONES); if (t) a.add(ids, t); };
  K.mark = function (a, ids, m) { a.rm(ids, K.MARKS); if (m) a.add(ids, m); };
  K.wire = function (a, ids, on) { if (on) a.add(ids, 'drawn'); else a.rm(ids, 'drawn'); };
  K.on = function (a, ids, on, c) { if (on) a.add(ids, c); else a.rm(ids, c); };
  K.range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  K.ids = function (p, n) { return K.range(n).map(function (k) { return p + k; }); };
  K.comma = function (n) { return (n < 0 ? '−' : '') + String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  K.yen = function (n) { return (n < 0 ? '−' : '') + '¥' + K.comma(Math.abs(n)); };
  K.moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  K.note = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'aen-note hidden' }); };
  K.say = function (a, id, t, html) { a.show(id); K.tone(a, id, t); a.text(id + 't', html); };
  /* paint: show exactly `shown` out of `all` (arrays of ids) */
  K.paint = function (a, all, shown) {
    var off = all.filter(function (id) { return shown.indexOf(id) < 0; });
    if (off.length) a.hide(off);
    if (shown.length) a.show(shown);
  };
  K.cell = function (w, html, al, id) {
    return '<span class="aen-c' + (al ? ' ' + al : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + html + '</span>';
  };
  /* a table card: cols = [[label, width, 'r'?]], rows = arrays of cell html; row ids id-r<i>, cell ids id-r<i>-<j> */
  K.tbl = function (id, x, y, w, title, cols, rows, o) {
    o = o || {};
    var head = '<div class="aen-tr aen-th">' + cols.map(function (c) { return K.cell(c[1], c[0], c[2]); }).join('') + '</div>';
    var body = rows.map(function (r, i) {
      return '<div class="aen-tr" id="' + id + '-r' + i + '">' + r.map(function (v, j) {
        return K.cell(cols[j][1], v, cols[j][2], id + '-r' + i + '-' + j);
      }).join('') + '</div>';
    }).join('');
    return I(id, x, y, '<div class="hd">' + title + '</div>' + head + body, { w: w, cls: 'card aen-tbl ' + (o.tone || 'gray') + ' hidden' });
  };
  K.box = function (id, x, y, w, head, body, o) {
    o = o || {};
    return I(id, x, y, (head ? '<div class="hd">' + head + '</div>' : '') + body, { w: w, h: o.h, cls: 'card aen-box ' + (o.tone || 'gray') + ' ' + (o.cls || '') + ' hidden' });
  };
  K.node = function (id, x, y, w, html, tone) { return I(id, x, y, html, { w: w, cls: 'aen-node ' + (tone || 'gray') + ' hidden' }); };
  K.steps = function (list, draw) {
    return list.map(function (s, k) { return { line: s[0], say: s[1], wait: s[2] || 3600, run: function (a) { draw(a, k); } }; });
  };

  var S = [];

  /* ======================= 1. The analytics engineer role ======================= */
  var R_GROSS = 5030000, R_TEST = 200000, R_REFUND = 220000;
  var R_VAL = [R_GROSS - R_TEST, R_GROSS - R_REFUND, R_GROSS];   /* Sales, Finance, Marketing on raw data */
  var R_NET = R_GROSS - R_TEST - R_REFUND;
  if (R_VAL.join() !== '4830000,4810000,5030000' || R_NET !== 4610000) throw new Error('ae-role: data');
  var R_DASH = ['Sales dashboard', 'Finance dashboard', 'Marketing dashboard'];
  var rDash = K.ids('aen-r-d', 3), rW = K.ids('aen-r-w', 8), rLane = K.ids('aen-r-l', 3);
  var R_ALL = ['aen-r-src', 'aen-r-raw', 'aen-r-mdl', 'aen-r-n', 'aen-r-kit', 'aen-r-moral'].concat(rDash, rLane);
  var rDraw = function (a, k) {
    var shown = ['aen-r-src', 'aen-r-raw'];
    if (k >= 1) shown = shown.concat(rDash);
    if (k >= 3) shown.push('aen-r-mdl');
    if (k >= 6) shown = shown.concat(rLane); else if (k >= 2) shown.push('aen-r-n');
    if (k >= 7) shown.push('aen-r-kit');
    if (k >= 8) shown.push('aen-r-moral');
    K.paint(a, R_ALL, shown);
    K.wire(a, 'aen-r-w0', true);
    K.wire(a, 'aen-r-w1 aen-r-w2 aen-r-w3', k >= 1 && k < 5);
    K.wire(a, 'aen-r-w4', k >= 3);
    K.wire(a, 'aen-r-w5 aen-r-w6 aen-r-w7', k >= 5);
    a.css('aen-r-rules', 'display', k >= 4 ? 'block' : 'none');
    a.text('aen-r-mv', k >= 4 ? K.yen(R_NET) : '–');
    rDash.forEach(function (id, i) {
      a.text(id + 'v', k >= 5 ? K.yen(R_NET) : K.yen(R_VAL[i]));
      K.tone(a, id, k >= 5 ? 'green' : 'red');
    });
    K.on(a, rDash, k === 3 || k === 4, 'aen-dim');
    K.on(a, 'aen-r-l1', k === 7, 'glow');
    if (k === 2) K.say(a, 'aen-r-n', 'amber', 'Sales skips <b>' + K.yen(R_TEST) + '</b> of test orders. Finance subtracts <b>' + K.yen(R_REFUND) +
      '</b> of refunds. Marketing does neither. Same table, three rules.');
    if (k === 3 || k === 4) K.say(a, 'aen-r-n', 'blue', 'The model lives in version control, is reviewed like code, and is rebuilt on a schedule.');
    if (k === 5) K.say(a, 'aen-r-n', 'green', 'One definition, one number: <b>' + K.yen(R_NET) + '</b> on all three dashboards.');
    if (k === 4) a.flash('aen-r-mdl');
  };
  S.push({
    level: 'core', id: 'ae-role', title: 'The Analytics Engineer Role', pillar: 'Role', file: 'role.sql', lang: 'sql',
    tag: 'Analysts were getting <b>three different revenue numbers</b> from the same raw table. The analytics engineer fixes that by writing the rules into <b>one tested model</b>.',
    code: [
      '-- Sales dashboard',
      'SELECT SUM(amount) FROM raw.orders',
      'WHERE is_test = FALSE;              -- 4,830,000',
      '-- Finance dashboard',
      'SELECT SUM(amount) - SUM(refund)',
      'FROM raw.orders;                    -- 4,810,000',
      '-- Marketing dashboard',
      'SELECT SUM(amount) FROM raw.orders; -- 5,030,000',
      '',
      '-- The analytics engineer builds ONE model',
      'CREATE TABLE marts.fct_orders AS',
      'SELECT order_id, customer_id, order_date,',
      '       amount - refund AS net_amount',
      'FROM raw.orders',
      'WHERE is_test = FALSE;',
      '',
      '-- Every dashboard reads the same table',
      'SELECT SUM(net_amount)',
      'FROM marts.fct_orders;              -- 4,610,000'
    ].join('\n'),
    html: svg(
      wire('aen-r-w0', 'M 170 115 L 193 115') +
      wire('aen-r-w1', 'M 390 100 L 633 59') + wire('aen-r-w2', 'M 390 115 L 633 129') + wire('aen-r-w3', 'M 390 130 L 633 199') +
      wire('aen-r-w4', 'M 390 115 L 413 115') +
      wire('aen-r-w5', 'M 610 100 L 633 59') + wire('aen-r-w6', 'M 610 115 L 633 129') + wire('aen-r-w7', 'M 610 130 L 633 199')) +
      K.box('aen-r-src', 20, 40, 150, 'Sources', '<div class="aen-li">app database</div><div class="aen-li">payments</div><div class="aen-li">CRM</div>', { h: 150, tone: 'gray' }) +
      K.box('aen-r-raw', 195, 40, 195, 'raw.orders',
        '<div class="aen-f"><i>amount</i><b>' + K.yen(R_GROSS) + '</b></div>' +
        '<div class="aen-f"><i>test orders</i><b>' + K.yen(R_TEST) + '</b></div>' +
        '<div class="aen-f"><i>refunds</i><b>' + K.yen(R_REFUND) + '</b></div>', { h: 150, tone: 'amber' }) +
      K.box('aen-r-mdl', 415, 40, 195, 'fct_orders',
        '<div class="aen-f"><i>net</i><b id="aen-r-mv">–</b></div><div id="aen-r-rules"><div class="aen-li">✓ no test orders</div><div class="aen-li">✓ minus refunds</div></div>', { h: 150, tone: 'green' }) +
      rDash.map(function (id, i) {
        return I(id, 635, 30 + i * 70, '<div class="hd">' + R_DASH[i] + '</div><b id="' + id + 'v">–</b>', { w: 150, h: 58, cls: 'card aen-r-dash red hidden' });
      }).join('') +
      K.note('aen-r-n', 20, 270, 760) +
      K.box('aen-r-l0', 20, 262, 240, 'Data engineer', '<div class="aen-b">Gets data in: ingestion, pipelines, storage, the platform.</div>', { h: 118, tone: 'gray' }) +
      K.box('aen-r-l1', 280, 262, 240, 'Analytics engineer', '<div class="aen-b">Shapes data: models, tests, documentation, metric definitions.</div>' +
        '<div class="aen-r-kit hidden" id="aen-r-kit">SQL · git · code review · tests · docs</div>', { h: 118, tone: 'green' }) +
      K.box('aen-r-l2', 540, 262, 240, 'Analyst', '<div class="aen-b">Uses data: questions, dashboards, insights, decisions.</div>', { h: 118, tone: 'blue' }) +
      K.moral('aen-r-moral', 398, 'Analytics engineering turns raw data into trusted, reusable tables'),
    steps: K.steps([
      [[], 'Data lands from the <b>sources</b> (the app database, payments, the CRM) in <b>raw tables</b> in the warehouse. Getting it there reliably is the data engineer’s job.'],
      [[0, 1, 2, 3, 4, 5, 6, 7], 'Three teams query <b>raw.orders</b> for “revenue” and get <b>three different numbers</b>.'],
      [[2, 4, 7], 'Nobody is wrong on purpose: each query has its <b>own rules</b> about test orders and refunds.', 3800],
      [[9], 'The <b>analytics engineer</b> sits between the raw data and the people who use it, and turns raw tables into <b>clean, modelled tables</b>.'],
      [[10, 11, 12, 13, 14], 'The model writes the rules down <b>once</b>: no test orders, refunds subtracted. Net revenue is <b>' + K.yen(R_NET) + '</b>.'],
      [[16, 17, 18], 'Every dashboard now reads <b>fct_orders</b>, so every dashboard shows the <b>same number</b>.'],
      [[], 'Three roles, one flow: the data engineer <b>gets data in</b>, the analytics engineer <b>shapes it</b>, the analyst <b>uses it</b> to answer questions.', 4000],
      [[10, 11, 12, 13, 14], 'The analytics engineer works like a software engineer, but on <b>SQL models</b>: version control, code review, tests and documentation.'],
      [[], 'The job in one line: turn raw data into tables people can <b>trust and reuse</b>.', 3800]
    ], rDraw)
  });

  /* ======================= 2. Warehouse, lake or lakehouse ======================= */
  var L_HD = ['Warehouse', 'Lake', 'Lakehouse'];
  var L_TONE = ['blue', 'amber', 'purple'];
  var L_PROP = ['Stores', 'Schema', 'Good at', 'Watch out'];
  var L_TXT = [
    ['Tables in a managed database', 'On write: data must fit the table first', 'Fast SQL, BI, governed reporting', 'Compute cost; awkward for raw files and ML'],
    ['Any files in cheap object storage', 'On read: you decide the shape when you query', 'Raw history, logs, images, ML training', 'Turns into a “swamp” without a catalog'],
    ['Files plus an open table format', 'On write, enforced on top of the files', 'SQL and ML on one copy of the data', 'More moving parts to run and tune']
  ];
  var L_WORK = [['Finance month-end dashboard', 0], ['3 years of raw clickstream', 1], ['BI and ML on the same fresh data', 2]];
  if (L_TXT.length !== 3 || L_TXT.some(function (r) { return r.length !== L_PROP.length; })) throw new Error('lake-house: data');
  var lCol = K.ids('aen-l-c', 3), lWk = K.ids('aen-l-w', 3);
  var lProp = [];
  lCol.forEach(function (c) { K.range(4).forEach(function (p) { lProp.push(c + 'p' + p); }); });
  var L_ALL = lCol.concat(lWk, ['aen-l-n', 'aen-l-moral']);
  var lDraw = function (a, k) {
    var shown = lCol.slice();
    if (k >= 6) shown = shown.concat(lWk.slice(0, k >= 7 ? 3 : 2));
    if (k === 3 || k === 4 || k === 5) shown.push('aen-l-n');
    if (k >= 8) shown.push('aen-l-moral');
    K.paint(a, L_ALL, shown);
    var vis = function (c, p) {
      if (k >= 5) return true;
      if (c === 0) return k >= 1 && p < 2;
      if (c === 1) return (k >= 2 && p < 2) || (k >= 3 && p === 3);
      return k >= 4 && p < 2;
    };
    K.range(3).forEach(function (c) {
      K.range(4).forEach(function (p) { a.css('aen-l-c' + c + 'p' + p, 'visibility', vis(c, p) ? 'visible' : 'hidden'); });
      K.on(a, lCol[c], (k === 1 && c === 0) || ((k === 2 || k === 3) && c === 1) || (k === 4 && c === 2), 'glow');
    });
    if (k === 3) K.say(a, 'aen-l-n', 'amber', 'A <b>data swamp</b>: thousands of files, no owner, no agreed format, nobody sure which copy is right.');
    if (k === 4) K.say(a, 'aen-l-n', 'purple', 'Open table formats such as <b>Apache Iceberg</b>, <b>Delta Lake</b> and <b>Apache Hudi</b> add transactions, schema changes and time travel to plain files.');
    if (k === 5) K.say(a, 'aen-l-n', 'gray', 'Schema on write catches bad data early. Schema on read keeps everything, but every reader must handle the mess.');
    lWk.forEach(function (id, i) { if (k === 6 + (i === 2 ? 1 : 0)) a.flash(id); });
  };
  S.push({
    level: 'core', id: 'lake-house', title: 'Warehouse, Lake or Lakehouse?', pillar: 'Storage', file: 'stores.sql', lang: 'sql',
    tag: 'Three homes for analytics data. They differ in <b>what they store</b> and <b>when the schema is applied</b>; the modelling work on top is the same.',
    code: [
      '-- Warehouse: schema on WRITE',
      'CREATE TABLE sales.orders (',
      '  order_id   INT PRIMARY KEY,',
      '  amount_jpy INT,',
      '  ordered_at TIMESTAMP);',
      '-- Lake: files first, schema on READ',
      '-- lake/clicks/2026/12/24/part-0001.json',
      'SELECT event, COUNT(*)',
      "FROM read_json('lake/clicks/2026/*/*/*.json')",
      'GROUP BY event;',
      '-- Lakehouse: a table format on top of the files',
      'CREATE TABLE lake.orders',
      'USING iceberg',
      'AS SELECT * FROM staging_orders;'
    ].join('\n'),
    html:
      lCol.map(function (id, c) {
        return K.box(id, 20 + c * 260, 18, 240, L_HD[c], L_PROP.map(function (p, j) {
          return '<div class="aen-p" id="' + id + 'p' + j + '"><i>' + p + '</i><span>' + L_TXT[c][j] + '</span></div>';
        }).join(''), { h: 262, tone: L_TONE[c] });
      }).join('') +
      lWk.map(function (id, i) {
        var c = L_WORK[i][1];
        return I(id, 40 + c * 260, 292, L_WORK[i][0], { w: 200, cls: 'aen-chip ' + L_TONE[c] + ' hidden' });
      }).join('') +
      K.note('aen-l-n', 20, 330, 760) +
      K.moral('aen-l-moral', 398, 'The store changes; the modelling work stays the same'),
    steps: K.steps([
      [[], 'Three common homes for analytics data: a <b>warehouse</b>, a <b>lake</b> and a <b>lakehouse</b>. They differ in what they store and <b>when the schema is applied</b>.'],
      [[0, 1, 2, 3, 4], 'A <b>warehouse</b> stores tables. The schema is applied <b>on write</b>: a row must fit the table before it is loaded.'],
      [[5, 6, 7, 8, 9], 'A <b>lake</b> stores files of any kind in cheap object storage. The schema is applied <b>on read</b>, when you query.'],
      [[5, 6], 'Freedom has a price: without a catalog, owners and formats, a lake turns into a <b>data swamp</b>.'],
      [[10, 11, 12, 13], 'A <b>lakehouse</b> keeps the lake’s files but adds an <b>open table format</b>, so the files behave like reliable tables.', 4000],
      [[], 'Each one has a sweet spot and a weak spot.'],
      [[], 'Route each workload to its best fit: the finance dashboard to the <b>warehouse</b>, years of raw clickstream to the <b>lake</b>.'],
      [[], 'Data scientists and BI working on the same fresh data, without copying it: a <b>lakehouse</b>.'],
      [[], 'For the analytics engineer the job is the same on all three: <b>model raw data into clean tables with SQL</b>. Many platforms now offer all three in one.', 4000]
    ], lDraw)
  });

  /* ======================= 3. ELT vs ETL ======================= */
  var E_RAW = 1200000, E_DAYS = 365, E_HOURS = E_DAYS * 24;
  if (E_HOURS !== 8760) throw new Error('elt-etl: data');
  var eBox = ['aen-e-x0', 'aen-e-t0', 'aen-e-l0', 'aen-e-x1', 'aen-e-l1', 'aen-e-t1'];
  var E_ALL = eBox.concat(['aen-e-lab0', 'aen-e-lab1', 'aen-e-q', 'aen-e-o0', 'aen-e-o1', 'aen-e-n', 'aen-e-moral']);
  var eDraw = function (a, k) {
    var shown = ['aen-e-lab0', 'aen-e-lab1', 'aen-e-x0', 'aen-e-x1'];
    if (k >= 1) shown.push('aen-e-t0', 'aen-e-l0');
    if (k >= 3) shown.push('aen-e-l1');
    if (k >= 4) shown.push('aen-e-t1');
    if (k >= 5) shown.push('aen-e-q', 'aen-e-o0');
    if (k >= 6) shown.push('aen-e-o1');
    if (k === 2 || k === 7) shown.push('aen-e-n');
    if (k >= 8) shown.push('aen-e-moral');
    K.paint(a, E_ALL, shown);
    K.wire(a, 'aen-e-w0 aen-e-w1', k >= 1);
    K.wire(a, 'aen-e-w3', k >= 3);
    K.wire(a, 'aen-e-w4', k >= 4);
    K.wire(a, 'aen-e-w2', k >= 5);
    K.wire(a, 'aen-e-w5', k >= 6);
    K.on(a, 'aen-e-t0', k === 1, 'glow');
    K.on(a, 'aen-e-l1', k === 3, 'glow');
    K.on(a, 'aen-e-t1', k === 4, 'glow');
    if (k === 2) K.say(a, 'aen-e-n', 'gray', 'ETL made sense when warehouse storage and compute were <b>expensive and fixed</b>: you loaded as little as possible.');
    if (k === 7) K.say(a, 'aen-e-n', 'amber', 'ETL still fits when data must be changed <b>before</b> it lands, for example masking personal data. ELT needs strict access control on the raw tables.');
    if (k === 5) a.flash('aen-e-o0');
    if (k === 6) a.flash('aen-e-o1');
  };
  S.push({
    level: 'core', id: 'elt-etl', title: 'ELT vs ETL', pillar: 'Pipelines', file: 'pipelines.sql', lang: 'sql',
    tag: 'ETL transforms data <b>before</b> loading it; ELT loads raw data first and transforms it <b>inside the warehouse</b>, so the detail is never thrown away.',
    code: [
      '-- ETL: transform BEFORE load, outside the warehouse',
      '-- app_db -> job sums sales per day -> load',
      '-- the warehouse only sees daily_sales (365 rows)',
      '',
      '-- ELT: load raw FIRST, transform INSIDE',
      '-- app_db -> raw.orders (1,200,000 rows)',
      'CREATE VIEW daily_sales AS',
      'SELECT CAST(ordered_at AS DATE) AS day,',
      '       SUM(amount_jpy) AS revenue_jpy',
      'FROM raw.orders',
      'GROUP BY CAST(ordered_at AS DATE);',
      '',
      '-- New question: revenue per hour?',
      '-- ETL: change the job, extract history again',
      '-- ELT: one more model on the raw rows',
      'CREATE VIEW hourly_sales AS',
      "SELECT DATE_TRUNC('hour', ordered_at) AS hour,",
      '       SUM(amount_jpy) AS revenue_jpy',
      'FROM raw.orders',
      "GROUP BY DATE_TRUNC('hour', ordered_at);"
    ].join('\n'),
    html: svg(
      wire('aen-e-w0', 'M 160 85 L 208 85') + wire('aen-e-w1', 'M 380 85 L 428 85') + wire('aen-e-w2', 'M 600 85 L 638 85') +
      wire('aen-e-w3', 'M 160 245 L 208 245') + wire('aen-e-w4', 'M 380 245 L 428 245') + wire('aen-e-w5', 'M 600 245 L 638 245')) +
      I('aen-e-lab0', 20, 16, 'ETL · extract → transform → load', { cls: 'aen-e-lane hidden' }) +
      I('aen-e-lab1', 20, 176, 'ELT · extract → load → transform', { cls: 'aen-e-lane hidden' }) +
      K.box('aen-e-x0', 20, 40, 140, 'Extract', '<div class="aen-b">Read orders from the app database</div>', { h: 90 }) +
      K.box('aen-e-t0', 210, 40, 170, 'Transform', '<div class="aen-b">A separate server sums sales per day</div>', { h: 90, tone: 'amber' }) +
      K.box('aen-e-l0', 430, 40, 170, 'Load', '<div class="aen-f"><i>daily_sales</i><b>' + K.comma(E_DAYS) + '</b></div><div class="aen-b">rows in the warehouse</div>', { h: 90, tone: 'blue' }) +
      K.box('aen-e-x1', 20, 200, 140, 'Extract', '<div class="aen-b">Read orders from the app database</div>', { h: 90 }) +
      K.box('aen-e-l1', 210, 200, 170, 'Load raw', '<div class="aen-f"><i>raw.orders</i><b>' + K.comma(E_RAW) + '</b></div><div class="aen-b">rows, unchanged</div>', { h: 90, tone: 'blue' }) +
      K.box('aen-e-t1', 430, 200, 170, 'Transform', '<div class="aen-b">SQL models inside the warehouse build daily_sales</div>', { h: 90, tone: 'green' }) +
      K.box('aen-e-o0', 640, 40, 140, 'Per hour?', '<div class="aen-b">Detail is gone: change the job, extract again</div>', { h: 90, tone: 'red' }) +
      K.box('aen-e-o1', 640, 200, 140, 'Per hour?', '<div class="aen-b">One new model: <b>' + K.comma(E_HOURS) + '</b> hourly rows</div>', { h: 90, tone: 'green' }) +
      I('aen-e-q', 640, 150, 'New question', { w: 140, cls: 'aen-chip amber hidden' }) +
      K.note('aen-e-n', 20, 312, 760) +
      K.moral('aen-e-moral', 398, 'Load raw, transform in the warehouse, keep the history'),
    steps: K.steps([
      [[0, 4], 'Both move data from a source system into the warehouse. The difference is <b>where the transform happens</b>.'],
      [[0, 1, 2], 'In <b>ETL</b> a separate server transforms the data <b>before</b> loading. The warehouse only gets the finished result: <b>' + E_DAYS + '</b> daily rows.'],
      [[0, 1, 2], 'That design comes from a time when the warehouse was the scarce resource.'],
      [[4, 5], 'In <b>ELT</b> you load the raw data <b>first</b>: all ' + K.comma(E_RAW) + ' order rows land in the warehouse unchanged.'],
      [[6, 7, 8, 9, 10], 'Then you transform <b>inside</b> the warehouse with SQL models. This is the analytics engineer’s home ground.'],
      [[12, 13], 'A new question arrives: <b>revenue per hour</b>. ETL threw the detail away, so the job must change and the history must be <b>extracted again</b>.', 4000],
      [[14, 15, 16, 17, 18, 19], 'ELT kept the raw rows, so it is <b>one more model</b>: ' + K.comma(E_HOURS) + ' hourly rows from data that is already there.'],
      [[], 'ETL is not dead: it still fits some jobs.', 4000],
      [[], 'Cheap cloud storage made ELT the default: load everything raw, and shape it with tested SQL models.']
    ], eDraw)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ae-role': {
      facts: [
        ['Analytics engineer', 'Builds clean, tested, documented data models that analysts and tools can trust'],
        ['Model', 'A SQL query saved as a table or view, rebuilt from its sources on a schedule'],
        ['Mart', 'Business-facing tables (facts and dimensions) that dashboards read'],
        ['Single source of truth', 'One agreed definition per number, used by every report']
      ],
      pitfalls: [
        'Letting every dashboard query raw tables with its own filters: the numbers drift apart.',
        'Treating SQL models as throwaway scripts with no review, tests or version control.',
        'Building models nobody asked for instead of starting from the questions people ask.'
      ],
      uses: [
        'Replacing many copy-pasted dashboard queries with one revenue model.',
        'Owning metric definitions together with finance and product teams.',
        'Reviewing SQL changes in pull requests before they reach dashboards.'
      ],
      interview: [
        { q: 'How is an analytics engineer different from a data engineer and a data analyst?', a: 'The data engineer gets data into the platform reliably; the analyst uses data to answer business questions. The analytics engineer sits between them: they turn raw tables into clean, tested, documented models and shared metric definitions.' },
        { q: 'Two dashboards show different revenue. What do you do first?', a: 'Write down each query’s rules (filters, refunds, test orders, time zone), agree one definition with the business owner, build it once as a model, and point both dashboards at it.' }
      ]
    },
    'lake-house': {
      facts: [
        ['Schema on write', 'Data must match the table’s columns and types before it is stored'],
        ['Schema on read', 'Files are stored as they are; structure is applied when queried'],
        ['Object storage', 'Cheap, durable storage for files of any type and size'],
        ['Open table format', 'Iceberg, Delta Lake, Hudi: metadata that gives files transactions, schema and time travel']
      ],
      pitfalls: [
        'Dumping files in a lake with no catalog, owner or naming rules (the “swamp”).',
        'Choosing a platform by trend instead of by the workloads you actually run.',
        'Copying the same data into three systems and letting the copies drift apart.'
      ],
      uses: [
        'Finance reporting on a warehouse with strict schemas and access control.',
        'Keeping years of raw events in a lake cheaply for replays and ML.',
        'Running BI and data science on one lakehouse table without copies.'
      ],
      interview: [
        { q: 'What does a lakehouse add to a data lake?', a: 'A table format on top of the files: transactions, schema enforcement and evolution, and time travel. The files then behave like reliable tables that SQL engines and ML tools can share.' },
        { q: 'When would you keep raw data in a lake even if you have a warehouse?', a: 'For large, rarely queried or semi-structured data such as raw clickstream, logs or images, where cheap storage and replay matter more than fast SQL.' }
      ]
    },
    'elt-etl': {
      facts: [
        ['ETL', 'Extract, transform, load: shape the data before it reaches the warehouse'],
        ['ELT', 'Extract, load, transform: load raw data, then shape it with SQL in the warehouse'],
        ['Raw layer', 'Source data stored as delivered, so models can be rebuilt at any time'],
        ['Replay', 'Rebuilding models from raw history after a logic change']
      ],
      pitfalls: [
        'Loading personal data raw without masking or access control.',
        'Transforming during load so heavily that the original detail is lost.',
        'Keeping raw data forever with no retention policy or cost check.'
      ],
      uses: [
        'Loading app tables raw with a managed connector, then modelling them in SQL.',
        'Masking card or personal fields in flight (ETL-style) before they land.',
        'Rebuilding a year of history after fixing a bug in a model.'
      ],
      interview: [
        { q: 'Why did ELT become the default for analytics?', a: 'Cloud warehouses separate cheap storage from elastic compute, so loading everything raw costs little. Transforming in SQL inside the warehouse keeps the detail, makes logic reviewable and lets you rebuild any model from history.' },
        { q: 'Give a case where ETL is still the right choice.', a: 'When data must be cleaned or masked before it may land, for example personal or card data under a privacy rule, or when a stream is too large to store raw.' }
      ]
    }
  });
})();
