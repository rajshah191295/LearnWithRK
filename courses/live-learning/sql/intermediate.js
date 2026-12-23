/* Databases & SQL track — intermediate lessons (level 'mid'): subqueries & CTEs, NULL handling,
 * views, CASE & UNION. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Tables reuse the .dbt grid from track.css (title 28px, header 24px, rows 30px).
 * Every element id and lesson-only class is prefixed dsq-m- (styles in intermediate.css).
 * Numbers on stage are computed from the fixed data below, with checks that throw if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var PX = 'dsq-m-';
  var TONES = 'gray blue green red amber purple';

  /* pre('a-')('o s') -> 'dsq-m-a-o dsq-m-a-s' */
  var pre = function (p) {
    return function (s) {
      return (Array.isArray(s) ? s : String(s).split(' ')).map(function (x) { return PX + p + x; }).join(' ');
    };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };

  /* table grid, same geometry as sql/scenes.js. ids: <id>-h<j>, <id>-r<k>, <id>-r<k>-c<j>.
   * o.rc[k] adds classes to row k; o.cc[k][j] adds classes to cell (k, j). */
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
        var cc = (o.cc && o.cc[k] && o.cc[k][j]) || '';
        return '<span class="td ' + cc + '" id="' + rid + '-c' + j + '" style="width:' + cols[j][1] + 'px">' + v + '</span>';
      }).join('') + '</div>';
    });
    return I(id, x, y, h, { w: w, cls: 'dbt ' + (o.cls || '') });
  };
  var rowY = function (y, k) { return y + 69 + 30 * k; };
  var hid = function (n) { return range(n).map(function () { return 'hidden'; }); };

  var S = [];

  /* ======================= 1. Subqueries & CTEs ======================= */
  var A = pre('a-');
  var SQ = [['1', 'Ana', 40], ['2', 'Ben', 90], ['3', 'Ana', 70], ['4', 'Cai', 20], ['5', 'Ben', 30]];
  var SQ_SUM = SQ.reduce(function (s, r) { return s + r[2]; }, 0);
  var SQ_AVG = SQ_SUM / SQ.length;
  var SQ_HIT = SQ.map(function (r) { return r[2] > SQ_AVG; });
  var SQ_RES = SQ.filter(function (r, k) { return SQ_HIT[k]; });
  var SQ_CUST = [], SQ_TOT = {};
  SQ.forEach(function (r) { if (!(r[1] in SQ_TOT)) { SQ_CUST.push(r[1]); SQ_TOT[r[1]] = 0; } SQ_TOT[r[1]] += r[2]; });
  var SQ_MIN = 100;
  var SQ_BIG = SQ_CUST.filter(function (c) { return SQ_TOT[c] >= SQ_MIN; });
  var SQ_TONE = ['blue', 'green', 'purple'];
  if (SQ_SUM !== 250 || SQ_AVG !== 50 || SQ_RES.length !== 2 || SQ_TOT.Ana !== 110 || SQ_TOT.Ben !== 120 ||
      SQ_TOT.Cai !== 20 || SQ_BIG.join() !== 'Ana,Ben') throw new Error('subqueries-ctes: data');
  var SQ_Y = 70;

  S.push({
    level: 'mid', id: 'subqueries-ctes', title: 'Subqueries & CTEs', pillar: 'Querying', file: 'nested.sql',
    tag: 'Use one query’s answer inside another — nested in brackets, or as a <b>named step</b> with <code>WITH</code>.',
    code: [
      '-- 1. subquery: the inner query runs first',
      'SELECT id, cust, amount',
      'FROM orders',
      'WHERE amount > (',
      '  SELECT AVG(amount) FROM orders',
      ');                 -- inner value: 50',
      '',
      '-- 2. CTE: name a step, then use it',
      '',
      'WITH totals AS (',
      '  SELECT cust, SUM(amount) AS total',
      '  FROM orders',
      '  GROUP BY cust',
      ')',
      'SELECT cust, total',
      'FROM totals',
      'WHERE total >= 100;'
    ].join('\n'),
    html: svg() +
      I(A('w'), 30, 18, 'WHERE amount &gt; ( … )', { cls: 'chip big purple hidden' }) +
      I(A('w2'), 30, 18, 'WHERE total &gt;= ' + SQ_MIN, { cls: 'chip big purple hidden' }) +
      tbl(A('o'), 30, SQ_Y, 'orders', [['id', 40], ['cust', 70], ['amount', 80]],
        SQ.map(function (r) { return [r[0], r[1], '' + r[2]]; }), { cls: 'blue hidden' }) +
      SQ.map(function (r, k) {
        return I(A('v' + k), 228, rowY(SQ_Y, k) - 13, SQ_HIT[k] ? r[2] + ' &gt; ' + SQ_AVG + ' ✓' : '✕',
          { cls: 'badge ' + (SQ_HIT[k] ? 'green' : 'red') + ' hidden' });
      }).join('') +
      I(A('sub'), 318, 96, '<div class="hd">inner query · runs first</div>' +
        '<div class="dsq-m-eq">SELECT AVG(amount)</div>' +
        '<div class="dsq-m-eq dsq-m-ans hidden" id="' + A('sub-v') + '">= ' + SQ_SUM + ' / ' + SQ.length + ' = <b>' + SQ_AVG + '</b></div>',
        { w: 222, cls: 'card amber hidden' }) +
      tbl(A('r'), 572, SQ_Y, 'result', [['id', 40], ['cust', 70], ['amount', 80]],
        SQ_RES.map(function (r) { return [r[0], r[1], '' + r[2]]; }), { cls: 'green hidden', rc: hid(SQ_RES.length) }) +
      tbl(A('t'), 330, SQ_Y + 20, 'totals', [['cust', 70], ['total', 80]],
        SQ_CUST.map(function (c) { return [c, '' + SQ_TOT[c]]; }),
        { cls: 'purple dsq-m-cte hidden', rc: SQ_CUST.map(function (c, k) { return 'hidden tint ' + SQ_TONE[k]; }) }) +
      I(A('tl'), 330, SQ_Y - 6, '<b>WITH totals</b> · a named step', { cls: 'label hidden' }) +
      tbl(A('r2'), 590, SQ_Y + 20, 'result', [['cust', 70], ['total', 80]],
        SQ_BIG.map(function (c) { return [c, '' + SQ_TOT[c]]; }), { cls: 'green hidden', rc: hid(SQ_BIG.length) }) +
      I(A('note'), 30, 300, 'A CTE turns a nested query into a <b>named step</b> you read top to bottom. ' +
        'It exists only while this one query runs.', { w: 740, cls: 'dsq-m-note purple hidden' }) +
      moral(A('moral'), 392, 'Subquery = a query inside a query · CTE = a named step'),
    steps: [
      { line: [1, 2], say: 'Question 1: which orders are bigger than the <b>average</b>? The average is not stored anywhere.', run: function (a) {
        a.show(A('o'));
      }, wait: 2300 },
      { line: [3, 4], say: 'The query in brackets runs <b>first</b>: <code>AVG(amount)</code> = ' + SQ_SUM + ' / ' + SQ.length + ' = <b>' + SQ_AVG + '</b>.', run: function (a) {
        a.show(A('sub w')); a.add(A('o-h2'), 'hl');
        range(SQ.length).forEach(function (k) { a.send(A('o-r' + k + '-c2'), A('sub'), '' + SQ[k][2]); });
        a.later(900, function () { a.show(A('sub-v')); a.flash(A('sub-v')); });
      }, wait: 2800 },
      { line: [3, 5], say: 'Its single value drops into the outer <code>WHERE</code>, which becomes <code>amount &gt; ' + SQ_AVG + '</code>.', run: function (a) {
        a.send(A('sub'), A('w'), '' + SQ_AVG, 'ok');
        a.later(750, function () { a.set(A('w'), 'WHERE amount &gt; ' + SQ_AVG); });
      }, wait: 2400 },
      { line: [1, 2, 3], say: 'Only ' + SQ_RES.map(function (r) { return r[2]; }).join(' and ') + ' beat ' + SQ_AVG +
        ', so ' + SQ_RES.length + ' rows come back. A subquery used like this must return <b>one value</b>.', run: function (a) {
        a.show(A('r'));
        SQ.forEach(function (r, k) { a.add(A('o-r' + k), SQ_HIT[k] ? 'hit' : 'miss'); a.show(A('v' + k)); });
        SQ_RES.forEach(function (r, j) {
          a.send(A('o-r' + SQ.indexOf(r)), A('r-r' + j), r[1] + ' · ' + r[2], 'ok');
        });
        a.later(750, function () { a.show(A(range(SQ_RES.length).map(function (j) { return 'r-r' + j; }))); });
      }, wait: 2800 },
      { line: 9, say: 'Question 2: which customers spent ' + SQ_MIN + ' or more in total? <code>WITH</code> gives a helper query a name: <code>totals</code>.', run: function (a) {
        a.hide(A('sub r w ' + range(SQ.length).map(function (k) { return 'v' + k; }).join(' ')));
        a.rm(A('o-h2'), 'hl');
        SQ.forEach(function (r, k) {
          a.rm(A('o-r' + k), 'hit miss');
          a.add(A('o-r' + k), 'tint ' + SQ_TONE[SQ_CUST.indexOf(r[1])]);
        });
        a.show(A('t tl'));
      }, wait: 2600 },
      { line: [10, 11, 12], say: 'The CTE groups the orders by customer: ' + SQ_CUST.map(function (c) { return c + ' ' + SQ_TOT[c]; }).join(', ') + '.', run: function (a) {
        SQ.forEach(function (r, k) { a.send(A('o-r' + k), A('t-r' + SQ_CUST.indexOf(r[1])), '' + r[2]); });
        a.later(800, function () { a.show(A(range(SQ_CUST.length).map(function (k) { return 't-r' + k; }))); });
      }, wait: 2600 },
      { line: [14, 15, 16], say: 'The main query reads <code>totals</code> like a table and keeps ' + SQ_BIG.join(' and ') + '.', run: function (a) {
        a.show(A('w2 r2'));
        SQ_CUST.forEach(function (c, k) {
          var big = SQ_TOT[c] >= SQ_MIN;
          a.add(A('t-r' + k), big ? 'hit' : 'miss');
          if (big) a.send(A('t-r' + k), A('r2-r' + SQ_BIG.indexOf(c)), c + ' · ' + SQ_TOT[c], 'ok');
        });
        a.later(750, function () { a.show(A(range(SQ_BIG.length).map(function (j) { return 'r2-r' + j; }))); });
      }, wait: 2600 },
      { line: [9, 15], say: 'Same power as a nested subquery, but easier to read: each step has a name, and later steps can use it — even twice.', run: function (a) {
        a.show(A('note'));
      }, wait: 2800 },
      { say: 'Nest a query when you need one value; name a step when the logic grows.', run: function (a) {
        a.show(A('moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. NULL handling ======================= */
  var B = pre('b-');
  var NB = [['Ana', 100], ['Ben', null], ['Cai', 50], ['Dev', null]];
  var NB_KNOWN = NB.filter(function (r) { return r[1] !== null; });
  var NB_SUM = NB_KNOWN.reduce(function (s, r) { return s + r[1]; }, 0);
  var NB_AVG = NB_SUM / NB_KNOWN.length;
  var NB_AVG0 = NB_SUM / NB.length;
  var NB_NULLS = NB.filter(function (r) { return r[1] === null; }).map(function (r) { return r[0]; });
  var NB_ADD = 10;
  var NB_RAW = NB.map(function (r) { return r[1] === null ? null : r[1] + NB_ADD; });
  var NB_SAFE = NB.map(function (r) { return (r[1] === null ? 0 : r[1]) + NB_ADD; });
  if (NB_KNOWN.length !== 2 || NB_SUM !== 150 || NB_AVG !== 75 || NB_AVG0 !== 37.5 || NB_NULLS.join() !== 'Ben,Dev' ||
      NB_SAFE.join() !== '110,10,60,10') throw new Error('null-handling: data');
  var nv = function (v) { return v === null ? 'NULL' : '' + v; };
  var NB_Y = 80;
  var nbCells = function (j) { return range(NB.length).map(function (k) { return B('t-r' + k + '-c' + j); }).join(' '); };
  var CELL = 'dsq-m-unk dsq-m-true dsq-m-false null ok';

  S.push({
    level: 'mid', id: 'null-handling', title: 'NULL Handling', pillar: 'Data quality', file: 'nulls.sql',
    tag: '<b>NULL</b> means “unknown”. It breaks <code>=</code>, spreads through maths and is skipped by aggregates.',
    code: [
      '-- staff: 4 rows, 2 bonuses unknown',
      'SELECT name FROM staff',
      'WHERE bonus = NULL;   -- 0 rows!',
      '',
      'SELECT name FROM staff',
      'WHERE bonus IS NULL;  -- Ben, Dev',
      '',
      'SELECT COUNT(*)     AS all_rows, -- 4',
      '       COUNT(bonus) AS known,    -- 2',
      '       AVG(bonus)   AS avg_known -- 75',
      'FROM staff;',
      '',
      'SELECT name, bonus + 10 AS raw,',
      '  COALESCE(bonus, 0) + 10 AS safe',
      'FROM staff;',
      '',
      '-- AVG(COALESCE(bonus, 0)) -> 37.5'
    ].join('\n'),
    html: svg() +
      tbl(B('t'), 30, NB_Y, 'staff', [['name', 64], ['bonus', 72], ['', 120], ['', 90]],
        NB.map(function (r) { return [r[0], nv(r[1]), '', '']; }),
        { cls: 'blue hidden', cc: NB.map(function (r) { return r[1] === null ? ['', 'null'] : []; }) }) +
      I(B('warn'), 30, 272, '0 rows: <b>NULL = NULL</b> is not TRUE', { cls: 'chip big red hidden' }) +
      I(B('res'), 420, NB_Y, '<span id="' + B('res-t') + '"></span>', { cls: 'chip big green hidden' }) +
      I(B('st'), 420, NB_Y + 66, '<div class="hd">aggregates over staff</div>' +
        '<div class="field hidden" id="' + B('f0') + '"><i>COUNT(*)</i><b>' + NB.length + '</b></div>' +
        '<div class="field hidden" id="' + B('f1') + '"><i>COUNT(bonus)</i><b>' + NB_KNOWN.length + '</b></div>' +
        '<div class="field hidden" id="' + B('f2') + '"><i>AVG(bonus)</i><b>' + NB_SUM + ' / ' + NB_KNOWN.length + ' = ' + NB_AVG + '</b></div>' +
        '<div class="field hidden" id="' + B('f3') + '"><i>AVG(COALESCE(bonus, 0))</i><b>' + NB_SUM + ' / ' + NB.length + ' = ' + NB_AVG0 + '</b></div>',
        { w: 356, cls: 'card purple dsq-m-st hidden' }) +
      moral(B('moral'), 392, 'NULL means unknown: test it with IS NULL, replace it with COALESCE'),
    steps: [
      { line: 0, say: 'Two bonuses are <b>NULL</b>: unknown. Not zero, and not an empty string.', run: function (a) {
        a.show(B('t'));
      }, wait: 2300 },
      { line: [1, 2], say: 'Any comparison with NULL gives <b>UNKNOWN</b> — even for Ben, whose bonus is NULL. <code>WHERE</code> keeps only TRUE, so 0 rows.', run: function (a) {
        a.text(B('t-h2'), '= NULL');
        NB.forEach(function (r, k) { a.text(B('t-r' + k + '-c2'), 'UNKNOWN'); });
        tone(a, B('res'), 'red'); a.text(B('res-t'), '0 rows');
        a.rm(nbCells(2), CELL); a.add(nbCells(2), 'dsq-m-unk');
        a.show(B('res warn')); a.flash(B('warn'), 'shake');
      }, wait: 3000 },
      { line: [4, 5], say: '<code>IS NULL</code> is the right test. It is always TRUE or FALSE, never UNKNOWN: ' + NB_NULLS.join(' and ') + '.', run: function (a) {
        a.hide(B('warn'));
        a.text(B('t-h2'), 'IS NULL');
        a.rm(nbCells(2), CELL);
        NB.forEach(function (r, k) {
          var isN = r[1] === null;
          a.text(B('t-r' + k + '-c2'), isN ? 'TRUE' : 'FALSE');
          a.add(B('t-r' + k + '-c2'), isN ? 'dsq-m-true' : 'dsq-m-false');
          if (isN) a.add(B('t-r' + k), 'hit');
        });
        tone(a, B('res'), 'green'); a.text(B('res-t'), NB_NULLS.join(', ') + ' · ' + NB_NULLS.length + ' rows');
        a.show(B('res'));
      }, wait: 2800 },
      { line: [7, 8], say: '<code>COUNT(*)</code> counts rows: ' + NB.length + '. <code>COUNT(bonus)</code> counts only known values: ' + NB_KNOWN.length + '.', run: function (a) {
        a.hide(B('res'));
        a.rm(B(range(NB.length).map(function (k) { return 't-r' + k; })), 'hit');
        a.text(B('t-h2'), ''); a.rm(nbCells(2), CELL);
        NB.forEach(function (r, k) { a.text(B('t-r' + k + '-c2'), ''); });
        a.show(B('st f0 f1'));
      }, wait: 2700 },
      { line: 9, say: 'Aggregates <b>skip</b> NULLs. <code>AVG(bonus)</code> = ' + NB_SUM + ' / ' + NB_KNOWN.length + ' = <b>' + NB_AVG + '</b>: the average of the known bonuses.', run: function (a) {
        a.show(B('f2')); a.flash(B('f2'));
      }, wait: 2700 },
      { line: 12, say: 'Arithmetic with NULL gives NULL: “unknown + ' + NB_ADD + '” is still unknown.', run: function (a) {
        a.text(B('t-h2'), 'raw'); a.rm(nbCells(2), CELL);
        NB_RAW.forEach(function (v, k) {
          a.set(B('t-r' + k + '-c2'), nv(v));
          if (v === null) a.add(B('t-r' + k + '-c2'), 'null');
        });
      }, wait: 2600 },
      { line: 13, say: '<code>COALESCE(bonus, 0)</code> returns the first value that is not NULL, so a missing bonus counts as 0: 0 + ' + NB_ADD + ' = ' + NB_ADD + '.', run: function (a) {
        a.text(B('t-h3'), 'safe'); a.rm(nbCells(3), CELL);
        NB_SAFE.forEach(function (v, k) {
          a.set(B('t-r' + k + '-c3'), '' + v);
          if (NB[k][1] === null) a.add(B('t-r' + k + '-c3'), 'ok');
        });
      }, wait: 2800 },
      { line: 16, say: 'Treat NULL as 0 and the average drops to <b>' + NB_AVG0 + '</b>. Decide on purpose: is “unknown” really zero?', run: function (a) {
        a.show(B('f3')); a.flash(B('f3'));
      }, wait: 2900 },
      { say: 'Most NULL bugs come from <code>=</code>, maths and averages. Now you know all three.', run: function (a) {
        a.show(B('moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Views ======================= */
  var C = pre('c-');
  var EMP = [['Ana', 'Eng', 90], ['Ben', 'Ops', 60], ['Cai', 'Eng', 80], ['Dev', 'Eng', 70]];
  var EMP_NEW = 3;   /* Dev is inserted later */
  var isEng = function (r) { return r[1] === 'Eng'; };
  var ENG0 = EMP.slice(0, EMP_NEW).filter(isEng), ENG1 = EMP.filter(isEng);
  if (ENG0.length !== 2 || ENG1.length !== 3 || ENG1[2][0] !== 'Dev') throw new Error('views: data');
  /* materialized view state: whole display strings, picked by index */
  var MVS = ['2 rows · fresh', '2 rows · stale', '3 rows · fresh'];
  var CY = 70;
  var empRows = function (n) { return range(n).map(function (k) { return 'e-r' + k; }); };
  var salCells = C(['e-h2'].concat(range(EMP.length).map(function (k) { return 'e-r' + k + '-c2'; })));

  S.push({
    level: 'mid', id: 'views', title: 'Views', pillar: 'Schema design', file: 'views.sql',
    tag: 'A <b>view</b> saves a query under a name. A <b>materialized view</b> saves its result — fast, but it can go stale.',
    code: [
      'CREATE VIEW eng_staff AS',
      'SELECT name, dept',
      'FROM employees',
      "WHERE dept = 'Eng';",
      '',
      'SELECT * FROM eng_staff;  -- Ana, Cai',
      '',
      'CREATE MATERIALIZED VIEW eng_mv AS',
      'SELECT name, dept FROM employees',
      "WHERE dept = 'Eng';       -- copies 2",
      '',
      'INSERT INTO employees',
      "VALUES ('Dev', 'Eng', 70);",
      '',
      'SELECT * FROM eng_staff;  -- 3 rows',
      'SELECT * FROM eng_mv;     -- still 2',
      '',
      'REFRESH MATERIALIZED VIEW eng_mv;'
    ].join('\n'),
    html: svg() +
      tbl(C('e'), 30, CY, 'employees', [['name', 64], ['dept', 60], ['salary', 76]],
        EMP.map(function (r) { return [r[0], r[1], '' + r[2]]; }), { cls: 'blue hidden', rc: ['', '', '', 'hidden'] }) +
      I(C('hide'), 30, 268, 'salary is not in the view', { cls: 'badge green hidden' }) +
      I(C('vw'), 268, CY, '<div class="hd">VIEW eng_staff</div>' +
        '<div class="dsq-m-q">SELECT name, dept<br>FROM employees<br>WHERE dept = \'Eng\'</div>' +
        '<div class="field"><i>stores</i><b>the query only</b></div>', { w: 262, cls: 'card purple hidden' }) +
      I(C('mvs'), 268, 248, '<div class="hd">MATERIALIZED eng_mv</div>' +
        '<div class="field"><i>stores</i><b id="' + C('mvst') + '">' + MVS[0] + '</b></div>', { w: 262, cls: 'card amber hidden' }) +
      tbl(C('r'), 574, CY, 'eng_staff', [['name', 76], ['dept', 70]],
        ENG1.map(function (r) { return [r[0], r[1]]; }), { cls: 'purple hidden', rc: hid(3) }) +
      tbl(C('m'), 574, 238, 'eng_mv', [['name', 76], ['dept', 70]],
        ENG1.map(function (r) { return [r[0], r[1]]; }), { cls: 'amber hidden', rc: hid(3) }) +
      moral(C('moral'), 398, 'View = saved query, always fresh · Materialized view = saved result'),
    steps: [
      { line: [0, 1, 2, 3], say: 'A <b>view</b> is a saved query with a name. Creating it copies <b>no data</b>.', run: function (a) {
        a.show(C('e vw'));
      }, wait: 2400 },
      { line: 5, say: 'Reading the view runs its query on <code>employees</code> right now: ' + ENG0.map(function (r) { return r[0]; }).join(' and ') + '.', run: function (a) {
        a.show(C('r')); a.add(C('vw'), 'glow');
        EMP.slice(0, EMP_NEW).forEach(function (r, k) { a.add(C('e-r' + k), isEng(r) ? 'hit' : 'miss'); });
        ENG0.forEach(function (r, j) { a.send(C('e-r' + EMP.indexOf(r)), C('r-r' + j), r[0] + ' · ' + r[1], 'ok'); });
        a.later(750, function () { a.show(C('r-r0 r-r1')); a.rm(C('vw'), 'glow'); });
      }, wait: 2700 },
      { line: [1, 5], say: 'Only <code>name</code> and <code>dept</code> are in the view. Give people the view, not the table, and salaries stay private.', run: function (a) {
        a.add(salCells, 'dsq-m-off'); a.add(C('e-h0 e-h1'), 'hl'); a.show(C('hide'));
      }, wait: 2700 },
      { line: [7, 8, 9], say: 'A <b>materialized view</b> runs the query once and <b>stores the result</b>: ' + ENG0.length + ' rows are copied.', run: function (a) {
        a.hide(C('hide')); a.rm(salCells, 'dsq-m-off'); a.rm(C('e-h0 e-h1'), 'hl');
        a.rm(C(empRows(EMP_NEW)), 'hit miss');
        a.show(C('mvs m')); a.text(C('mvst'), MVS[0]); tone(a, C('mvs m'), 'amber');
        ENG0.forEach(function (r, j) { a.send(C('e-r' + EMP.indexOf(r)), C('m-r' + j), r[0]); });
        a.later(750, function () { a.show(C('m-r0 m-r1')); });
      }, wait: 2700 },
      { line: [11, 12], say: 'Dev joins Eng. Only the base table changes; nothing else is touched.', run: function (a) {
        a.show(C('e-r3')); a.add(C('e-r3'), 'hit'); a.flash(C('e-r3'));
      }, wait: 2300 },
      { line: 14, say: 'The view runs its query <b>again</b>, so Dev appears at once: ' + ENG1.length + ' rows.', run: function (a) {
        a.rm(C('e-r3'), 'hit');
        a.send(C('e-r3'), C('r-r2'), 'Dev · Eng', 'ok'); a.add(C('r'), 'glow');
        a.later(750, function () { a.show(C('r-r2')); a.rm(C('r'), 'glow'); });
      }, wait: 2500 },
      { line: 15, say: 'The stored copy still has 2 rows. It is quick to read, but <b>stale</b> until someone refreshes it.', run: function (a) {
        a.set(C('mvst'), MVS[1]); tone(a, C('mvs m'), 'red'); a.flash(C('m'), 'shake');
      }, wait: 2600 },
      { line: 17, say: '<code>REFRESH</code> re-runs the query and replaces the copy. Now both show ' + ENG1.length + ' rows.', run: function (a) {
        a.send(C('e-r3'), C('m-r2'), 'Dev');
        a.later(750, function () { a.show(C('m-r2')); a.set(C('mvst'), MVS[2]); tone(a, C('mvs m'), 'green'); });
      }, wait: 2600 },
      { say: 'Use a view for a clean, safe name; a materialized view when the query is slow and slightly old data is fine.', run: function (a) {
        a.show(C('moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. CASE & UNION ======================= */
  var D = pre('d-');
  var SC = [['Ana', 92], ['Ben', 67], ['Cai', 78]];
  var RULES = [[90, 'A'], [75, 'B']], ELSE_G = 'C';
  var gradeOf = function (s) { for (var i = 0; i < RULES.length; i++) if (s >= RULES[i][0]) return i; return RULES.length; };
  var SC_RUNG = SC.map(function (r) { return gradeOf(r[1]); });
  var SC_G = SC_RUNG.map(function (i) { return i < RULES.length ? RULES[i][1] : ELSE_G; });
  var SHOP_A = ['Ana', 'Ben'], SHOP_B = ['Ben', 'Cai'];
  var UALL = SHOP_A.concat(SHOP_B);
  var UNI = UALL.filter(function (n, i) { return UALL.indexOf(n) === i; });
  var DUP = UALL.map(function (n, i) { return UALL.indexOf(n) !== i; });
  if (SC_G.join('') !== 'ACB' || SC_RUNG.join() !== '0,2,1' || UALL.length !== 4 || UNI.length !== 3 || DUP.indexOf(true) !== 2) throw new Error('case-union: data');
  var DY = 90, RX = 420, RY = function (i) { return 70 + i * 66; };
  var rungTxt = function (i) {
    return i < RULES.length ? '<b>WHEN</b> score &gt;= ' + RULES[i][0] + ' <b>THEN</b> \'' + RULES[i][1] + '\'' : '<b>ELSE</b> \'' + ELSE_G + '\'';
  };
  var rungs = range(RULES.length + 1).map(function (i) { return 'rg' + i; });
  /* one CASE row step: mark failed rungs, the winning rung and the grade cell */
  var caseRow = function (a, k) {
    SC.forEach(function (r, j) { a.rm(D('s-r' + j), 'scan'); });
    a.rm(D(rungs), 'dsq-m-no dsq-m-win');
    a.add(D('s-r' + k), 'scan');
    var f = SC_RUNG[k];
    range(f).forEach(function (i) { a.add(D('rg' + i), 'dsq-m-no'); });
    a.add(D('rg' + f), 'dsq-m-win');
    a.show(D('ptr tv'));
    a.move(D('ptr'), RX - 26, RY(f) + 14);
    a.move(D('tv'), RX + 262, RY(f) + 13);
    a.text(D('tv'), f < RULES.length ? SC[k][1] + ' &gt;= ' + RULES[f][0] + ' ✓' : 'ELSE ✓');
    a.later(400, function () { a.set(D('s-r' + k + '-c2'), SC_G[k]); a.add(D('s-r' + k + '-c2'), 'ok'); });
  };

  S.push({
    level: 'mid', id: 'case-union', title: 'CASE & UNION', pillar: 'Querying', file: 'shape.sql',
    tag: '<b>CASE</b> picks a value per row, first match wins. <b>UNION</b> stacks two results into one.',
    code: [
      'SELECT name, score,',
      '  CASE',
      "    WHEN score >= 90 THEN 'A'",
      "    WHEN score >= 75 THEN 'B'",
      "    ELSE 'C'",
      '  END AS grade',
      'FROM scores;',
      '',
      '-- stack results with matching columns',
      'SELECT name FROM shop_a',
      'UNION ALL',
      'SELECT name FROM shop_b;  -- 4 rows',
      '',
      'SELECT name FROM shop_a',
      'UNION',
      'SELECT name FROM shop_b;  -- 3 rows'
    ].join('\n'),
    html: svg() +
      tbl(D('s'), 40, DY, 'scores', [['name', 70], ['score', 70], ['grade', 70]],
        SC.map(function (r) { return [r[0], '' + r[1], '']; }), { cls: 'blue hidden' }) +
      range(RULES.length + 1).map(function (i) {
        return I(D('rg' + i), RX, RY(i), rungTxt(i), { w: 250, h: 50, cls: 'dsq-m-rung purple hidden' });
      }).join('') +
      I(D('ptr'), RX - 26, RY(0) + 14, '▶', { cls: 'scanner hidden' }) +
      I(D('tv'), RX + 262, RY(0) + 13, '', { cls: 'badge green hidden' }) +
      I(D('ord'), 40, 300, 'Order matters: if the 75 test came first, Ana’s 92 would get a B.', { w: 720, cls: 'dsq-m-note amber hidden' }) +
      tbl(D('a'), 40, 80, 'shop_a', [['name', 100]], SHOP_A.map(function (n) { return [n]; }), { cls: 'blue hidden' }) +
      tbl(D('b'), 40, 236, 'shop_b', [['name', 100]], SHOP_B.map(function (n) { return [n]; }), { cls: 'purple hidden' }) +
      tbl(D('ua'), 300, 80, 'UNION ALL', [['name', 120]], UALL.map(function (n) { return [n]; }),
        { cls: 'amber hidden', rc: UALL.map(function (n, i) { return 'hidden tint ' + (i < SHOP_A.length ? 'blue' : 'purple'); }) }) +
      tbl(D('u'), 560, 80, 'UNION', [['name', 120]], UNI.map(function (n) { return [n]; }), { cls: 'green hidden', rc: hid(UNI.length) }) +
      I(D('rule'), 300, 276, 'Both queries must return the same number of columns, in the same order, with compatible types. ' +
        'Column names come from the first query.', { w: 460, cls: 'dsq-m-note purple hidden' }) +
      moral(D('moral'), 392, 'CASE: first true branch wins · UNION ALL stacks · UNION also removes duplicates'),
    steps: [
      { line: [0, 6], say: 'Each score needs a letter grade. <code>CASE</code> adds a computed column to every row.', run: function (a) {
        a.show(D('s')); a.add(D('s-h2'), 'hl');
      }, wait: 2200 },
      { line: [1, 2, 3, 4, 5], say: '<code>CASE</code> tests its <code>WHEN</code> branches <b>top to bottom</b>. The first TRUE one wins; <code>ELSE</code> catches the rest.', run: function (a) {
        a.show(D(rungs));
      }, wait: 2700 },
      { line: 2, say: SC[0][0] + ', ' + SC[0][1] + ': the first test is TRUE, so the grade is <b>' + SC_G[0] + '</b>. The other branches are skipped.', run: function (a) {
        caseRow(a, 0);
      }, wait: 2600 },
      { line: [2, 3, 4], say: SC[1][0] + ', ' + SC[1][1] + ': both tests are FALSE, so <code>ELSE</code> gives <b>' + SC_G[1] + '</b>.', run: function (a) {
        caseRow(a, 1);
      }, wait: 2600 },
      { line: [2, 3], say: SC[2][0] + ', ' + SC[2][1] + ': the first test fails, the second is TRUE → <b>' + SC_G[2] + '</b>. Checking stops there.', run: function (a) {
        caseRow(a, 2); a.show(D('ord'));
      }, wait: 2900 },
      { line: [9, 10, 11], say: '<code>UNION ALL</code> stacks the rows of both queries: ' + SHOP_A.length + ' + ' + SHOP_B.length + ' = ' + UALL.length + ' rows, duplicates and all.', run: function (a) {
        a.hide(D(['s', 'ptr', 'tv', 'ord'].concat(rungs))); a.rm(D(rungs), 'dsq-m-no dsq-m-win');
        a.show(D('a b ua'));
        UALL.forEach(function (n, i) {
          var src = i < SHOP_A.length ? 'a-r' + i : 'b-r' + (i - SHOP_A.length);
          a.send(D(src), D('ua-r' + i), n);
        });
        a.later(750, function () { a.show(D(range(UALL.length).map(function (i) { return 'ua-r' + i; }))); });
      }, wait: 2800 },
      { line: [13, 14, 15], say: '<code>UNION</code> also removes duplicate rows: Ben appears once, so ' + UNI.length + ' rows. Removing them costs a sort or hash.', run: function (a) {
        a.show(D('u'));
        UALL.forEach(function (n, i) {
          if (DUP[i]) a.add(D('ua-r' + i), 'miss');
          else a.send(D('ua-r' + i), D('u-r' + UNI.indexOf(n)), n, 'ok');
        });
        a.later(750, function () { a.show(D(range(UNI.length).map(function (i) { return 'u-r' + i; }))); });
      }, wait: 2900 },
      { line: [8, 9, 11], say: 'The columns must line up. Use <code>UNION ALL</code> when duplicates are impossible or wanted — it skips the extra work.', run: function (a) {
        a.show(D('rule'));
      }, wait: 2900 },
      { say: 'CASE shapes values inside a row; UNION shapes the set of rows.', run: function (a) {
        a.show(D('moral'));
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'subqueries-ctes': {
      facts: [
        ['Scalar subquery', 'Returns one row and one column, so it can stand wherever a single value can'],
        ['IN / EXISTS', '<code>WHERE id IN (SELECT …)</code> tests membership; <code>EXISTS</code> stops at the first match'],
        ['Correlated subquery', 'Refers to the outer row (<code>WHERE o.cust = c.cust</code>), so it runs once per outer row in principle'],
        ['CTE scope', 'A <code>WITH</code> name exists only inside the one statement that defines it']
      ],
      pitfalls: [
        'A scalar subquery that returns two rows is an error at run time, not when you write it.',
        '<code>NOT IN (subquery)</code> returns no rows if the subquery yields a NULL; use <code>NOT EXISTS</code>.',
        'Some databases run a CTE once and store it, others inline it; check the plan before assuming either.',
        'Deeply nested subqueries are hard to review — turn each level into a named CTE.'
      ],
      uses: [
        'Comparing each row with a total or average (“orders above average”).',
        'Breaking a long report query into readable named steps.',
        '<code>WITH RECURSIVE</code> for trees such as org charts and folder paths.'
      ],
      interview: [
        { q: 'Subquery vs CTE — which is faster?', a: 'Usually neither: most planners treat them the same. Pick the one that reads better, then check the plan for the hot queries.' },
        { q: 'What is a correlated subquery?', a: 'A subquery that uses a column of the outer query, so its value depends on the current outer row. It can often be rewritten as a JOIN or a window function.' },
        { q: 'When must you use a CTE rather than a subquery?', a: 'For recursion (<code>WITH RECURSIVE</code>), and when the same derived result is referenced more than once in a statement.' }
      ]
    },
    'null-handling': {
      facts: [
        ['Three-valued logic', 'Conditions are TRUE, FALSE or UNKNOWN; <code>WHERE</code> and <code>ON</code> keep only TRUE'],
        ['Aggregates', '<code>COUNT(col)</code>, <code>SUM</code>, <code>AVG</code>, <code>MIN</code>, <code>MAX</code> ignore NULLs; <code>COUNT(*)</code> counts rows'],
        ['COALESCE', 'Returns its first non-NULL argument; <code>NULLIF(a, b)</code> does the reverse and returns NULL when a = b'],
        ['NULL-safe equality', '<code>IS NOT DISTINCT FROM</code> treats two NULLs as equal']
      ],
      pitfalls: [
        '<code>WHERE x &lt;&gt; 5</code> also drops rows where x is NULL.',
        '<code>SUM</code> over only NULLs returns NULL, not 0 — wrap it in <code>COALESCE(SUM(x), 0)</code>.',
        'A <code>LEFT JOIN</code> followed by <code>WHERE right.col = …</code> removes the NULL rows and turns it into an inner join.',
        'Using 0 or an empty string to mean “unknown” hides the difference between missing and real values.'
      ],
      uses: [
        'Optional fields such as middle name, end date or discount.',
        'Reporting “not provided” separately from zero.',
        'Default values in output with <code>COALESCE</code>.'
      ],
      interview: [
        { q: 'Why does <code>NULL = NULL</code> not return TRUE?', a: 'Two unknown values might or might not be equal, so the result is UNKNOWN. Use <code>IS NULL</code> to test for NULL.' },
        { q: '<code>COUNT(*)</code> vs <code>COUNT(col)</code>?', a: '<code>COUNT(*)</code> counts every row; <code>COUNT(col)</code> counts rows where col is not NULL.' },
        { q: 'How do you sort NULLs last?', a: 'Many databases support <code>ORDER BY col NULLS LAST</code>; otherwise sort by <code>col IS NULL</code> first.' }
      ]
    },
    'views': {
      facts: [
        ['View', 'A stored query; it holds no rows and runs against the base tables each time'],
        ['Materialized view', 'A stored result; fast to read, refreshed on demand or on a schedule'],
        ['Access control', 'Grant on the view only, so users see chosen columns and rows'],
        ['Updatable views', 'Simple single-table views can often accept INSERT/UPDATE; joins and aggregates usually cannot']
      ],
      pitfalls: [
        'Views on views on views hide slow queries; read the final plan.',
        '<code>SELECT *</code> inside a view may freeze the column list when the view is created.',
        'A materialized view can serve old data; show users when it was last refreshed.',
        'Refreshing a big materialized view can lock it unless the database offers a concurrent refresh.'
      ],
      uses: [
        'A stable name for a complex join that many reports use.',
        'Hiding salary or personal columns from analysts.',
        'Materialized daily summaries behind a dashboard.'
      ],
      interview: [
        { q: 'View vs table?', a: 'A table stores rows. A view stores a query; reading it runs that query on the tables underneath.' },
        { q: 'When would you use a materialized view?', a: 'When a query is expensive, read often, and a little staleness is acceptable — for example a nightly sales summary.' },
        { q: 'Does a view make a query faster?', a: 'A plain view does not; it is expanded into the outer query. Only a materialized view (or indexes on the base tables) saves work.' }
      ]
    },
    'case-union': {
      facts: [
        ['Searched CASE', '<code>CASE WHEN cond THEN … END</code>; branches are tested in order'],
        ['No match', 'Without <code>ELSE</code>, an unmatched row gets NULL'],
        ['UNION ALL', 'Concatenates results; keeps every row'],
        ['UNION', 'Concatenates, then removes duplicate rows (like <code>DISTINCT</code>)']
      ],
      pitfalls: [
        'Overlapping <code>WHEN</code> conditions in the wrong order give wrong labels silently.',
        'Forgetting <code>ELSE</code> leaves NULLs that later break sums or joins.',
        'Using <code>UNION</code> by habit adds a sort or hash on large data.',
        '<code>ORDER BY</code> applies to the whole union, so place it once at the end.'
      ],
      uses: [
        'Bucketing values: grades, price bands, age groups.',
        'Conditional counts: <code>SUM(CASE WHEN status = \'late\' THEN 1 ELSE 0 END)</code>.',
        'Combining similar tables, such as this year’s and last year’s archive.'
      ],
      interview: [
        { q: 'UNION vs UNION ALL?', a: 'UNION removes duplicates and so does extra work; UNION ALL keeps all rows and is cheaper.' },
        { q: 'UNION vs JOIN?', a: 'UNION adds rows (stacks results vertically); JOIN adds columns (matches rows side by side).' },
        { q: 'Can CASE be used in ORDER BY or GROUP BY?', a: 'Yes. It is an expression, so it can appear anywhere a value can, for example to sort “urgent” rows first.' }
      ]
    }
  });
})();
