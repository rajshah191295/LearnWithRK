/* Databases & SQL track — every concept is a looping, code-synced live animation.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* A table drawn as a grid of cells (see track.css for the geometry).
   * cols: [[header, widthPx], ...]  rows: [[cell, ...], ...]
   * ids: <id>-h<j> header cells, <id>-r<k> rows, <id>-r<k>-c<j> cells.
   * o.head === false drops the header row; o.rc[k] adds classes to row k. */
  var tbl = function (id, x, y, name, cols, rows, o) {
    o = o || {};
    var w = 0;
    cols.forEach(function (c) { w += c[1]; });
    var h = '<div class="tn">' + name + '</div>';
    if (o.head !== false) {
      h += '<div class="tr th">' + cols.map(function (c, j) {
        return '<span class="td" id="' + id + '-h' + j + '" style="width:' + c[1] + 'px">' + c[0] + '</span>';
      }).join('') + '</div>';
    }
    rows.forEach(function (r, k) {
      var rid = id + '-r' + k;
      h += '<div class="tr ' + ((o.rc && o.rc[k]) || '') + '" id="' + rid + '">' + r.map(function (v, j) {
        return '<span class="td" id="' + rid + '-c' + j + '" style="width:' + cols[j][1] + 'px">' + v + '</span>';
      }).join('') + '</div>';
    });
    return I(id, x, y, h, { w: w, cls: 'dbt ' + (o.cls || '') });
  };
  /* vertical centre of data row k of a table placed at y (with header row) */
  var rowY = function (y, k) { return y + 69 + 30 * k; };
  var hid = function (n) { var r = []; for (var k = 0; k < n; k++) r.push('hidden'); return r; };

  var S = [];

  /* ======================= 1. SELECT & WHERE ======================= */
  var people = [['Ana', '34', 'Pune'], ['Ben', '22', 'Delhi'], ['Cai', '41', 'Goa'], ['Dev', '19', 'Pune'], ['Eva', '30', 'Delhi']];
  var UY = 90;
  var whereSay = [
    'Row 1: Ana is 34 → <code>34 &gt;= 30</code> is true, so the row is <b>kept</b>.',
    'Ben is 22 → false. The row is <b>filtered out</b>.',
    'Cai is 41 → true → kept.',
    'Dev is 19 → false → filtered out.',
    'Eva is exactly 30 → <code>&gt;=</code> includes 30 → kept.'
  ];
  var resSlot = 0, slotOf = people.map(function (p) { return +p[1] >= 30 ? resSlot++ : -1; });
  S.push({
    id: 'select-where', title: 'SELECT & WHERE', pillar: 'Querying', file: 'query.sql',
    tag: '<b>WHERE</b> decides which rows survive. <b>SELECT</b> decides which columns come back.',
    code: [
      'SELECT name, city',
      'FROM users',
      'WHERE age >= 30;'
    ].join('\n'),
    html: svg() +
      tbl('u', 90, UY, 'users', [['name', 90], ['age', 60], ['city', 90]], people, { cls: 'blue hidden' }) +
      tbl('res', 540, UY, 'result', [['name', 90], ['city', 90]],
        people.filter(function (p) { return +p[1] >= 30; }).map(function (p) { return [p[0], p[2]]; }), { cls: 'green hidden', rc: hid(3) }) +
      I('cond', 330, 36, 'WHERE age &gt;= 30', { cls: 'chip big purple hidden' }) +
      I('scan', 64, rowY(UY, 0) - 11, '▶', { cls: 'scanner hidden' }) +
      I('verdict', 362, rowY(UY, 0) - 14, '', { cls: 'badge hidden' }) +
      moral(392, 'WHERE filters rows · SELECT picks columns'),
    steps: [
      { line: 1, say: '<code>FROM users</code>: the query starts with every row of the table.', run: function (a) { a.show('u'); a.flash('u'); }, wait: 2000 },
      { line: 0, say: '<code>SELECT name, city</code>: the result will hold only these two columns.', run: function (a) {
        a.show('res'); a.add('u-h0 u-h2 res-h0 res-h1', 'hl');
      }, wait: 2200 },
      { line: 2, say: '<code>WHERE</code> tests the condition on each row, one by one.', run: function (a) { a.show('cond'); a.flash('cond'); }, wait: 1700 }
    ].concat(people.map(function (p, k) {
      var pass = slotOf[k] >= 0;
      return {
        line: 2, say: whereSay[k],
        run: function (a) {
          if (k > 0) a.rm('u-r' + (k - 1), 'scan');
          a.show('scan verdict');
          a.move('scan', 64, rowY(UY, k) - 11);
          a.move('verdict', 362, rowY(UY, k) - 14);
          a.text('verdict', p[1] + (pass ? ' ≥ 30 ✓' : ' &lt; 30 ✕'));
          a.rm('verdict', 'green red'); a.add('verdict', pass ? 'green' : 'red');
          a.add('u-r' + k, pass ? 'hit' : 'miss');
          if (pass) {
            a.send('u-r' + k, 'res-r' + slotOf[k], p[0] + ' · ' + p[2], 'ok');
            a.later(750, function () { a.show('res-r' + slotOf[k]); });
          }
        },
        wait: pass ? 2100 : 1700
      };
    })).concat([
      { say: '3 of 5 rows passed, and only <code>name</code> and <code>city</code> came along.', run: function (a) {
        a.rm('u-r4', 'scan'); a.hide('scan verdict'); a.add('res', 'glow'); a.show('moral');
      }, wait: 3400 }
    ])
  });

  /* ======================= shared: users + orders ======================= */
  var JY = 90;
  var link = function (y1, y2) { return 'M 186 ' + y1 + ' C 243 ' + y1 + ', 243 ' + y2 + ', 297 ' + y2; };
  var joinTables = function () {
    return svg(
      wire('w0', link(rowY(JY, 0), rowY(JY, 0)), { cls: 'link' }) +
      wire('w1', link(rowY(JY, 0), rowY(JY, 1)), { cls: 'link' }) +
      wire('w2', link(rowY(JY, 2), rowY(JY, 2)), { cls: 'link' })) +
      tbl('u', 60, JY, 'users u', [['id', 44], ['name', 76]], [['1', 'Ana'], ['2', 'Ben'], ['3', 'Cai']], { cls: 'blue hidden' }) +
      tbl('o', 300, JY, 'orders o', [['user_id', 84], ['item', 76]], [['1', 'Book'], ['1', 'Lamp'], ['3', 'Pen'], ['4', 'Mug']], { cls: 'purple hidden' });
  };
  var keys = 'u-h0 u-r0-c0 u-r1-c0 u-r2-c0 o-h0 o-r0-c0 o-r1-c0 o-r2-c0 o-r3-c0';
  var matchAna = function (a) {
    a.add('u-r0 o-r0 o-r1', 'hit'); a.draw('w0 w1');
    a.later(500, function () { a.send('o-r0', 'res-r0', 'Ana · Book', 'ok'); a.send('o-r1', 'res-r1', 'Ana · Lamp', 'ok'); });
    a.later(1250, function () { a.show('res-r0 res-r1'); });
  };

  /* ======================= 2. INNER JOIN ======================= */
  S.push({
    id: 'inner-join', title: 'INNER JOIN', pillar: 'Joins', file: 'join.sql',
    tag: 'Combine two tables — keep only the rows that have a <b>match on both sides</b>.',
    code: [
      'SELECT u.name, o.item',
      'FROM users u',
      'INNER JOIN orders o',
      '  ON o.user_id = u.id;'
    ].join('\n'),
    html: joinTables() +
      tbl('res', 560, JY, 'result', [['name', 76], ['item', 76]], [['Ana', 'Book'], ['Ana', 'Lamp'], ['Cai', 'Pen']], { cls: 'green hidden', rc: hid(3) }) +
      I('b-ben', 40, 290, '✕ Ben has no orders', { cls: 'badge red hidden' }) +
      I('b-mug', 300, 290, '✕ no user with id 4', { cls: 'badge red hidden' }) +
      moral(392, 'INNER JOIN keeps only rows that match on both sides'),
    steps: [
      { line: [1, 2], say: 'Two tables. Each order stores the <code>user_id</code> of the user who placed it.', run: function (a) { a.show('u o'); }, wait: 2300 },
      { line: 3, say: '<code>ON o.user_id = u.id</code>: pair up rows whose ids are equal.', run: function (a) { a.add(keys, 'hl'); a.show('res'); }, wait: 2200 },
      { line: 3, say: 'Ana (id 1) matches <b>two</b> orders → two result rows.', run: matchAna, wait: 2600 },
      { line: 3, say: 'Ben (id 2) has no orders → no pair, so Ben is <b>left out</b>.', run: function (a) { a.add('u-r1', 'miss'); a.show('b-ben'); }, wait: 2100 },
      { line: 3, say: 'Cai (id 3) matches the Pen order → one row.', run: function (a) {
        a.add('u-r2 o-r2', 'hit'); a.draw('w2');
        a.later(500, function () { a.send('o-r2', 'res-r2', 'Cai · Pen', 'ok'); });
        a.later(1250, function () { a.show('res-r2'); });
      }, wait: 2400 },
      { line: 3, say: 'The Mug order points to user 4, who doesn’t exist → left out too.', run: function (a) { a.add('o-r3', 'miss'); a.show('b-mug'); }, wait: 2200 },
      { line: 0, say: '<code>SELECT</code> returns <code>name</code> and <code>item</code> from each matched pair.', run: function (a) {
        a.add('res-h0 res-h1', 'hl'); a.add('res', 'glow');
      }, wait: 2200 },
      { say: '3 rows: only users and orders that found each other.', run: function (a) { a.rm('res', 'glow'); a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 3. LEFT JOIN ======================= */
  S.push({
    id: 'left-join', title: 'LEFT JOIN', pillar: 'Joins', file: 'join.sql',
    tag: 'Keep <b>every</b> row of the left table; fill in <b>NULL</b> where there’s no match.',
    code: [
      'SELECT u.name, o.item',
      'FROM users u',
      'LEFT JOIN orders o',
      '  ON o.user_id = u.id;'
    ].join('\n'),
    html: joinTables() +
      I('l-left', 60, 62, '<b>left</b> table · all rows kept', { cls: 'label hidden' }) +
      I('l-right', 300, 62, '<b>right</b> table · matches only', { cls: 'label hidden' }) +
      tbl('res', 560, JY, 'result', [['name', 76], ['item', 76]], [['Ana', 'Book'], ['Ana', 'Lamp'], ['Ben', 'NULL'], ['Cai', 'Pen']], { cls: 'green hidden', rc: hid(4) }) +
      I('b-ben', 40, 290, 'Ben: no match → NULL', { cls: 'badge amber hidden' }) +
      I('b-mug', 300, 290, '✕ no user with id 4', { cls: 'badge red hidden' }) +
      moral(392, 'LEFT JOIN keeps every left row; missing matches become NULL'),
    steps: [
      { line: [1, 2], say: '<code>users</code> is the <b>left</b> table: every one of its rows will appear in the result.', run: function (a) {
        a.show('u o l-left l-right'); a.add('u', 'glow');
      }, wait: 2500 },
      { line: 3, say: 'Rows are paired on <code>o.user_id = u.id</code>, just like an inner join.', run: function (a) {
        a.rm('u', 'glow'); a.add(keys, 'hl'); a.show('res'); a.add('res-r2-c1', 'null');
      }, wait: 2100 },
      { line: 3, say: 'Ana (id 1) matches two orders → two rows.', run: matchAna, wait: 2600 },
      { line: [2, 3], say: 'Ben (id 2) has no orders — but he is <b>kept</b>, with <code>NULL</code> for the order columns.', run: function (a) {
        a.add('u-r1', 'hit'); a.show('b-ben');
        a.later(300, function () { a.send('u-r1', 'res-r2', 'Ben · NULL'); });
        a.later(1050, function () { a.show('res-r2'); a.flash('res-r2-c1', 'changed'); });
      }, wait: 2700 },
      { line: 3, say: 'Cai (id 3) matches the Pen order → one row.', run: function (a) {
        a.add('u-r2 o-r2', 'hit'); a.draw('w2');
        a.later(500, function () { a.send('o-r2', 'res-r3', 'Cai · Pen', 'ok'); });
        a.later(1250, function () { a.show('res-r3'); });
      }, wait: 2400 },
      { line: 3, say: 'The Mug order (user 4) has no user. Unmatched <b>right</b> rows are dropped.', run: function (a) { a.add('o-r3', 'miss'); a.show('b-mug'); }, wait: 2300 },
      { line: 0, say: '4 rows: every user appears at least once. (INNER JOIN gave 3 — no Ben.)', run: function (a) { a.add('res', 'glow'); }, wait: 2500 },
      { say: 'Use LEFT JOIN when you must not lose rows from the main table.', run: function (a) { a.rm('res', 'glow'); a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 4. GROUP BY ======================= */
  var sales = [['Pune', '40'], ['Goa', '25'], ['Pune', '10'], ['Delhi', '30'], ['Goa', '15']];
  var tone = { Pune: 'blue', Goa: 'green', Delhi: 'purple' };
  /* bucket b row k  <-  sales row src */
  var buckets = [
    { id: 'bp', city: 'Pune', y: 60, src: [0, 2], n: 2, sum: 50 },
    { id: 'bg', city: 'Goa', y: 170, src: [1, 4], n: 2, sum: 40 },
    { id: 'bd', city: 'Delhi', y: 280, src: [3], n: 1, sum: 30 }
  ];
  var GY = 80;
  S.push({
    id: 'group-by', title: 'GROUP BY', pillar: 'Aggregation', file: 'report.sql',
    tag: 'Sort rows into buckets by a column, then squash each bucket into <b>one summary row</b>.',
    code: [
      'SELECT city,',
      '       COUNT(*)    AS n,',
      '       SUM(amount) AS total',
      'FROM sales',
      'GROUP BY city;'
    ].join('\n'),
    html: svg() +
      tbl('s', 40, GY, 'sales', [['city', 80], ['amount', 80]], sales, { cls: 'hidden' }) +
      buckets.map(function (b) {
        var rows = b.src.map(function (k) { return sales[k]; }).concat([['n = ' + b.n, 'sum = ' + b.sum]]);
        var rc = b.src.map(function () { return 'hidden'; }).concat(['fold tint ' + tone[b.city]]);
        return tbl(b.id, 290, b.y, 'city = ' + b.city, [['', 90], ['', 90]], rows, { head: false, cls: tone[b.city] + ' hidden', rc: rc });
      }).join('') +
      tbl('res', 540, GY, 'result', [['city', 80], ['n', 48], ['total', 64]],
        buckets.map(function (b) { return [b.city, '' + b.n, '' + b.sum]; }),
        { cls: 'hidden', rc: buckets.map(function (b) { return 'hidden tint ' + tone[b.city]; }) }) +
      moral(392, 'GROUP BY: rows → buckets → one summary row each'),
    steps: [
      { line: 3, say: '<code>FROM sales</code>: five sales, cities all mixed up.', run: function (a) { a.show('s'); }, wait: 2000 },
      { line: 4, say: '<code>GROUP BY city</code>: one bucket per distinct city, and every row gets its colour.', run: function (a) {
        a.show('bp bg bd');
        sales.forEach(function (r, k) { a.add('s-r' + k, 'tint ' + tone[r[0]]); });
      }, wait: 2400 },
      { line: 4, say: 'Each row drops into the bucket for its city.', run: function (a) {
        buckets.forEach(function (b) {
          b.src.forEach(function (src, k) { a.send('s-r' + src, b.id + '-r' + k, sales[src].join(' · ')); });
        });
        a.later(750, function () { a.show('bp-r0 bp-r1 bg-r0 bg-r1 bd-r0'); });
      }, wait: 2300 }
    ].concat(buckets.map(function (b, j) {
      var says = [
        'Pune collapses to one row: <code>COUNT(*)</code> = 2 rows, <code>SUM(amount)</code> = 40 + 10 = 50.',
        'Goa: 2 rows, 25 + 15 = 40.',
        'Delhi has a single row: count 1, total 30.'
      ];
      return {
        line: j === 0 ? [0, 1, 2] : [1, 2], say: says[j],
        run: function (a) {
          if (j === 0) a.show('res');
          var last = b.src.length;
          a.add(b.src.map(function (_, k) { return b.id + '-r' + k; }).join(' '), 'fold');
          a.rm(b.id + '-r' + last, 'fold');
          a.later(650, function () { a.send(b.id + '-r' + last, 'res-r' + j, b.city + ' · ' + b.n + ' · ' + b.sum); });
          a.later(1400, function () { a.show('res-r' + j); a.add(b.id, 'dim'); });
        },
        wait: 2600
      };
    })).concat([
      { say: '5 rows in, 3 rows out — one per city.', run: function (a) { a.show('moral'); }, wait: 3400 }
    ])
  });

  /* ======================= 5. Index ======================= */
  var IY = 64, TX = 540;
  var urows = [['1', 'Dev'], ['2', 'Ana'], ['3', 'Eva'], ['4', 'Ben'], ['5', 'Cai']];
  /* leaf entries: [name, table row index] */
  var leaf1 = [['Ana', 1], ['Ben', 3], ['Cai', 4]], leaf2 = [['Dev', 0], ['Eva', 2]];
  var L1Y = 64, L2Y = 220;
  var leafY = function (ly, k) { return ly + 45 + 30 * k; };
  var ptr = function (id, y1, k) {
    var y2 = rowY(IY, k);
    return wire(id, 'M 392 ' + y1 + ' C 465 ' + y1 + ', 465 ' + y2 + ', 537 ' + y2, { cls: 'ptr' });
  };
  var leafRows = function (list) { return list.map(function (e) { return [e[0], '→ row ' + (e[1] + 1)]; }); };
  S.push({
    id: 'index', title: 'Index', pillar: 'Performance', file: 'index.sql',
    tag: 'Without an index the database reads <b>every</b> row. With one, it <b>jumps</b> straight there.',
    code: [
      '-- no index yet: full table scan',
      'SELECT * FROM users',
      "WHERE name = 'Eva';",
      '',
      'CREATE INDEX idx_name',
      '  ON users(name);',
      '-- the same query now uses the index'
    ].join('\n'),
    html: svg(
      wire('rw0', 'M 170 196 C 212 196, 212 125, 247 125') +
      wire('rw1', 'M 170 214 C 212 214, 212 266, 247 266') +
      leaf1.map(function (e, k) { return ptr('p1-' + k, leafY(L1Y, k), e[1]); }).join('') +
      leaf2.map(function (e, k) { return ptr('p2-' + k, leafY(L2Y, k), e[1]); }).join('')) +
      I('q', 40, 30, "WHERE name = 'Eva'", { cls: 'chip big purple hidden' }) +
      tbl('u', TX, IY, 'users', [['id', 44], ['name', 84]], urows, { cls: 'blue hidden' }) +
      I('scan', TX - 26, rowY(IY, 0) - 11, '▶', { cls: 'scanner hidden' }) +
      tbl('root', 40, 160, 'index root', [['', 62], ['', 62]], [['&lt; Dev', '≥ Dev']], { head: false, cls: 'amber hidden' }) +
      tbl('l1', 250, L1Y, 'leaf', [['', 56], ['', 80]], leafRows(leaf1), { head: false, cls: 'amber hidden' }) +
      tbl('l2', 250, L2Y, 'leaf', [['', 56], ['', 80]], leafRows(leaf2), { head: false, cls: 'amber hidden' }) +
      I('c-scan', 470, 292, 'full scan · rows read: <b id="c-scan-n">0</b>', { cls: 'chip big amber hidden' }) +
      I('c-idx', 470, 338, 'index · rows read: <b id="c-idx-n">0</b>', { cls: 'chip big green hidden' }) +
      moral(392, 'An index is a sorted shortcut: jump to the row, don’t scan'),
    steps: [
      { line: [1, 2], say: 'Find Eva. Rows are stored in no useful order for names.', run: function (a) { a.show('q u'); }, wait: 2100 },
      { line: [1, 2], say: 'With no index: a <b>full table scan</b>. Every row is read — even after Eva, there could be another Eva.', run: function (a) {
        a.show('scan c-scan');
        urows.forEach(function (r, k) {
          a.later(150 + k * 420, function () {
            if (k > 0) { a.rm('u-r' + (k - 1), 'scan'); if (k - 1 !== 2) a.add('u-r' + (k - 1), 'seen'); }
            a.move('scan', TX - 26, rowY(IY, k) - 11);
            a.add('u-r' + k, k === 2 ? 'hit' : 'scan');
            a.text('c-scan-n', '' + (k + 1));
          });
        });
        a.later(150 + 5 * 420, function () { a.rm('u-r4', 'scan'); a.add('u-r4', 'seen'); });
      }, wait: 3400 },
      { line: [4, 5], say: '<code>CREATE INDEX</code> builds a <b>sorted</b> lookup of names; each entry points to its row.', run: function (a) {
        a.hide('scan'); a.rm('u-r0 u-r1 u-r2 u-r3 u-r4', 'seen hit scan');
        a.show('root l1 l2'); a.draw('rw0 rw1');
        a.later(500, function () { a.draw('p1-0 p1-1 p1-2 p2-0 p2-1'); });
      }, wait: 2800 },
      { line: [1, 2, 6], say: 'Same query. The root compares: <code>Eva ≥ Dev</code> → go right.', run: function (a) {
        a.show('c-idx'); a.add('root-r0-c1', 'hl'); a.add('rw1', 'hot'); a.flash('root');
      }, wait: 2300 },
      { line: [1, 2, 6], say: 'The leaf has Eva → its pointer leads straight to row 3. Only <b>one</b> row is read.', run: function (a) {
        a.add('l2-r1', 'hit'); a.add('p2-1', 'hot');
        a.later(700, function () { a.add('u-r2', 'hit'); a.set('c-idx-n', '1'); });
      }, wait: 2600 },
      { line: [1, 2], say: '5 reads vs 1. With a million rows: a million reads vs a handful of hops.', run: function (a) { a.add('c-scan c-idx', 'glow'); }, wait: 2600 },
      { say: 'Indexes make lookups fast (at the cost of extra space and slower writes).', run: function (a) { a.rm('c-scan c-idx', 'glow'); a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 6. Transaction ======================= */
  var AX = 60, AY = 130;
  var txState = function (a, tn, label) {
    a.rm('tx', 'amber green red solid'); a.add('tx', tn + (tn === 'amber' ? '' : ' solid')); a.text('tx-l', label);
  };
  var total = function (a, v) {
    a.set('tot', '' + v); a.rm('tot-c', 'green red'); a.add('tot-c', v === 150 ? 'green' : 'red');
  };
  var takeAna = function (a) {
    a.show('s1');
    a.later(200, function () { a.send('s1', 'acc-r0-c1', '−30', 'bad'); });
    a.later(950, function () { a.set('acc-r0-c1', '70'); a.add('acc-r0-c1', 'pend'); a.show('s1-ok'); total(a, 120); });
  };
  S.push({
    id: 'transaction', title: 'Transaction', pillar: 'Reliability', file: 'transfer.sql',
    tag: 'Group several changes so they succeed <b>together</b> — or are undone together.',
    code: [
      'BEGIN;',
      'UPDATE accounts',
      '  SET balance = balance - 30',
      "  WHERE name = 'Ana';",
      'UPDATE accounts',
      '  SET balance = balance + 30',
      "  WHERE name = 'Ben';",
      'COMMIT;',
      '-- if a statement fails instead:',
      'ROLLBACK;'
    ].join('\n'),
    html: svg() +
      I('run', 40, 40, '<span id="run-t">Run A · everything succeeds</span>', { cls: 'chip big blue hidden' }) +
      tbl('acc', AX, AY, 'accounts', [['name', 90], ['balance', 90]], [['Ana', '100'], ['Ben', '50']], { cls: 'blue hidden' }) +
      I('tot-c', AX, 266, 'total money = <b id="tot">150</b>', { cls: 'chip big green hidden' }) +
      I('tot-w', AX, 316, '30 has vanished!', { cls: 'badge red hidden' }) +
      I('tx', 320, 80, '<div class="hd" id="tx-l">transaction · open</div>', { w: 410, h: 236, cls: 'txbox amber hidden' }) +
      I('s1', 345, 132, 'UPDATE Ana  −30', { cls: 'chip big hidden' }) +
      I('s1-ok', 590, 136, '✓ done', { cls: 'badge green hidden' }) +
      I('s2', 345, 192, 'UPDATE Ben  +30', { cls: 'chip big hidden' }) +
      I('s2-ok', 590, 196, '✓ done', { cls: 'badge green hidden' }) +
      I('s2-bad', 590, 196, '✕ failed', { cls: 'badge red hidden' }) +
      I('end-c', 345, 254, 'COMMIT · saved for good', { cls: 'chip big green hidden' }) +
      I('end-r', 345, 254, 'ROLLBACK · all undone', { cls: 'chip big red hidden' }) +
      moral(392, 'Atomicity: all of a transaction happens, or none of it'),
    steps: [
      { line: 0, say: '<code>BEGIN</code> opens a transaction: its changes stay <b>tentative</b> until it ends.', run: function (a) {
        a.show('run acc tot-c tx');
      }, wait: 2300 },
      { line: [1, 2, 3], say: 'Take 30 from Ana: 100 → 70 (not saved yet). For now, 30 is “in flight”.', run: takeAna, wait: 2500 },
      { line: [4, 5, 6], say: 'Give 30 to Ben: 50 → 80. The total is back to 150.', run: function (a) {
        a.show('s2');
        a.later(200, function () { a.send('s2', 'acc-r1-c1', '+30', 'ok'); });
        a.later(950, function () { a.set('acc-r1-c1', '80'); a.add('acc-r1-c1', 'pend'); a.show('s2-ok'); total(a, 150); });
      }, wait: 2500 },
      { line: 7, say: '<code>COMMIT</code>: both changes are saved <b>together</b>, permanently.', run: function (a) {
        a.rm('acc-r0-c1 acc-r1-c1', 'pend'); a.add('acc-r0-c1 acc-r1-c1', 'ok');
        txState(a, 'green', 'transaction · committed'); a.show('end-c');
      }, wait: 2600 },
      { line: 0, say: 'Run B: the same transfer from the same starting balances.', run: function (a) {
        a.set('run-t', 'Run B · the 2nd update fails'); a.rm('run', 'blue'); a.add('run', 'amber');
        a.text('acc-r0-c1', '100'); a.text('acc-r1-c1', '50'); a.rm('acc-r0-c1 acc-r1-c1', 'ok');
        a.hide('s1 s1-ok s2 s2-ok end-c'); a.rm('s2', 'red'); txState(a, 'amber', 'transaction · open');
      }, wait: 2300 },
      { line: [1, 2, 3], say: 'Ana: 100 → 70, tentative, exactly as before.', run: takeAna, wait: 2400 },
      { line: [4, 5, 6], say: 'The second <code>UPDATE</code> <b>fails</b> (a crash, a broken constraint…). Ben never gets the 30.', run: function (a) {
        a.show('s2'); a.add('s2', 'red');
        a.later(300, function () { a.show('s2-bad tot-w'); a.flash('s2 acc-r1', 'shake'); a.add('acc-r1-c1', 'bad'); });
      }, wait: 2700 },
      { line: 9, say: '<code>ROLLBACK</code> undoes every change in the transaction: Ana is back to 100.', run: function (a) {
        a.show('end-r'); a.add('s1 s1-ok s2 s2-bad', 'dim'); txState(a, 'red', 'transaction · rolled back');
        a.later(300, function () { a.send('end-r', 'acc-r0-c1', '+30', 'ok'); });
        a.later(1050, function () {
          a.set('acc-r0-c1', '100'); a.rm('acc-r0-c1', 'pend'); a.rm('acc-r1-c1', 'bad'); a.hide('tot-w'); total(a, 150);
        });
      }, wait: 2800 },
      { say: 'Never half a transfer: both updates land, or the data looks untouched.', run: function (a) { a.show('moral'); }, wait: 3400 }
    ]
  });

  window.SQL_SCENES = S;
})();
