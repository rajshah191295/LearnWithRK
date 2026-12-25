/* MongoDB track: Advanced lessons (level 'adv'): aggregation pipeline, transactions, schema design patterns,
 * replica sets & sharding. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (kit.paint shows exactly the listed items).
 * Every class and id starts with tmongodb- (shared pieces in core.css, level pieces in advanced.css).
 * Numbers on stage come from the fixed data in each lesson; a check throws if they drift.
 * People, companies, timings and figures are fictional examples (Kumo Books is an invented bookshop). */
(function () {
  'use strict';
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* kit: registers the stage items of one lesson, so paint() shows exactly the listed ones */
  var kit = function () {
    var items = [], wires = [];
    return {
      I: function (id, x, y, html, o) { items.push(id); return LL.item(id, x, y, html, o); },
      W: function (id, d, o) { wires.push(id); return LL.wire(id, d, o); },
      moral: function (id, text, y) { items.push(id); return LL.item(id, 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
      paint: function (a, shown) {
        var on = [].concat(shown || []).join(' ').split(/\s+/).filter(Boolean);
        var pick = function (list, inside) { return list.filter(function (id) { return (on.indexOf(id) >= 0) === inside; }); };
        if (pick(items, false).length) a.hide(pick(items, false));
        if (pick(items, true).length) a.show(pick(items, true));
        if (pick(wires, false).length) a.rm(pick(wires, false), 'drawn');
        if (pick(wires, true).length) a.add(pick(wires, true), 'drawn');
      }
    };
  };
  /* JSON-like line helpers for document cards */
  var K = function (s) { return '<i class="tmongodb-k">' + s + '</i>'; };
  var Q = function (s) { return '<b class="tmongodb-s">\'' + s + '\'</b>'; };
  var N = function (n) { return '<b class="tmongodb-n">' + n + '</b>'; };
  var L = function (html, ind, id) {
    return '<div class="tmongodb-l' + (ind ? ' tmongodb-i' + ind : '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + html + '</div>';
  };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var i = 0; i < n; i++) r.push(i); return r; };
  var ids = function (p, n) { return range(n).map(function (i) { return p + i; }); };
  var tbl = function (head, rows, keyCol) {
    return '<table class="tmongodb-t"><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' +
      rows.map(function (r) {
        return '<tr>' + r.map(function (c, i) { return '<td' + (i === keyCol ? ' class="tmongodb-key"' : '') + '>' + c + '</td>'; }).join('') + '</tr>';
      }).join('') + '</table>';
  };

  var S = [];

  /* ======================= 1. Aggregation pipeline ======================= */
  (function () {
    /* status, items [genre, qty, price] */
    var O = [
      ['paid', [['manga', 2, 700], ['sf', 1, 2400]]],
      ['paid', [['essay', 1, 1200]]],
      ['cancelled', [['sf', 1, 1900]]],
      ['paid', [['manga', 3, 800], ['poetry', 1, 900]]],
      ['paid', [['sf', 1, 1900]]],
      ['pending', [['manga', 1, 700]]],
      ['paid', [['essay', 2, 1200], ['manga', 1, 800]]],
      ['paid', [['poetry', 2, 900]]]
    ];
    var PAID = O.filter(function (o) { return o[0] === 'paid'; });
    var ITEMS = [];
    PAID.forEach(function (o) { o[1].forEach(function (it) { ITEMS.push(it); }); });
    var GEN = [];
    ITEMS.forEach(function (it) { if (GEN.indexOf(it[0]) < 0) GEN.push(it[0]); });
    var REV = GEN.map(function (g) { return sum(ITEMS.filter(function (it) { return it[0] === g; }).map(function (it) { return it[1] * it[2]; })); });
    var UNITS = GEN.map(function (g) { return sum(ITEMS.filter(function (it) { return it[0] === g; }).map(function (it) { return it[1]; })); });
    var ORD = range(GEN.length).sort(function (i, j) { return REV[j] - REV[i]; });
    var LIMIT = 3;
    var COUNTS = [O.length, PAID.length, ITEMS.length, GEN.length, GEN.length, LIMIT];
    if (COUNTS.join() !== '8,6,9,4,4,3' || GEN.join() !== 'manga,sf,essay,poetry' || REV.join() !== '4600,4300,3600,2700' ||
      UNITS.join() !== '6,2,3,3' || ORD.join() !== '0,1,2,3') throw new Error('mongodb aggregation: data drifted');
    var k = kit(), P = 'tmongodb-ag-';
    var ST = ['$match', '$unwind', '$group', '$sort', '$limit'];
    var SX = function (i) { return 16 + i * 156; };
    var stTone = function (a, upto) {
      ST.forEach(function (s, i) {
        tone(a, P + 's' + i, i < upto ? 'green' : 'gray');
        a.text(P + 's' + i + 'n', i < upto ? '→ ' + COUNTS[i + 1] : '');
      });
    };
    var STC = { paid: 'green', cancelled: 'red', pending: 'amber' };
    var OC = ids(P + 'o', O.length), IC = ids(P + 'i', ITEMS.length), GC = ids(P + 'g', GEN.length);
    var orders = function (a, matched) {
      O.forEach(function (o, i) { a[matched && o[0] !== 'paid' ? 'add' : 'rm'](P + 'o' + i, 'tmongodb-miss'); });
    };
    var groups = function (a, sorted, lim) {
      GEN.forEach(function (g, i) {
        var slot = sorted ? ORD.indexOf(i) : i;
        a.move(P + 'g' + i, 16 + slot * 194, 120);
        a[lim && slot >= LIMIT ? 'add' : 'rm'](P + 'g' + i, 'tmongodb-miss');
      });
    };
    var pipeRow = ids(P + 's', ST.length).join(' ');
    S.push({
      level: 'adv', id: 'aggregation', title: 'The Aggregation Pipeline', pillar: 'Analytics', file: 'revenue.js', lang: 'javascript',
      tag: 'An <b>aggregation pipeline</b> passes documents through stages: filter, unwind arrays, group, sort and cut. Each stage’s output is the next stage’s input.',
      code: [
        '// Kumo Books · revenue by genre',
        'db.orders.aggregate([',
        '  { $match: { status: \'paid\' } },',
        '  { $unwind: \'$items\' },',
        '  { $group: {',
        '      _id: \'$items.genre\',',
        '      revenue: { $sum: { $multiply:',
        '        [\'$items.qty\', \'$items.price\'] } },',
        '      units: { $sum: \'$items.qty\' } } },',
        '  { $sort: { revenue: -1 } },',
        '  { $limit: 3 }',
        '])',
        '// → manga 4600 · sf 4300 · essay 3600',
        '// $match first: it can use an index',
        '// each stage: 100 MB RAM, then disk'
      ].join('\n'),
      html:
        ST.map(function (s, i) {
          return k.I(P + 's' + i, SX(i), 12, '<b>' + s + '</b><span id="' + P + 's' + i + 'n"></span>', { w: 144, h: 56, cls: 'tmongodb-ad-stage gray hidden' });
        }).join('') +
        O.map(function (o, i) {
          return k.I(P + 'o' + i, 16 + (i % 4) * 194, 96 + Math.floor(i / 4) * 92, '<div class="tmongodb-ad-st ' + STC[o[0]] + '">' + o[0] + '</div>' +
            o[1].map(function (it) { return '<div class="tmongodb-l">' + it[0] + ' · ' + it[1] + ' × ' + it[2] + '</div>'; }).join(''), { w: 182, h: 80, cls: 'tmongodb-doc ' + STC[o[0]] + ' hidden' });
        }).join('') +
        ITEMS.map(function (it, i) {
          return k.I(P + 'i' + i, 16 + (i % 3) * 258, 96 + Math.floor(i / 3) * 56, '<b>' + it[0] + '</b> · ' + it[1] + ' × ' + it[2] + ' = ' + N(comma(it[1] * it[2])), { w: 248, cls: 'tmongodb-cmd blue hidden' });
        }).join('') +
        GEN.map(function (g, i) {
          return k.I(P + 'g' + i, 16 + i * 194, 120, '<div class="tmongodb-tn">_id: \'' + g + '\'</div><div class="tmongodb-ad-rev">' + comma(REV[i]) + '</div>' +
            '<div class="tmongodb-m">revenue · ' + UNITS[i] + ' units</div>', { w: 182, cls: 'tmongodb-doc purple hidden' });
        }).join('') +
        k.I(P + 'nt', 16, 300, '–', { w: 768, cls: 'tmongodb-note lg blue hidden' }) +
        k.moral(P + 'moral', 'Filter early, then reshape: each stage feeds the next'),
      steps: [
        { line: [0, 1], say: 'Eight orders enter the pipeline. We want <b>revenue per genre</b> from paid orders only, as the top 3.', run: function (a) {
          k.paint(a, pipeRow + ' ' + OC.join(' ')); stTone(a, 0); orders(a, false);
        }, wait: 3400 },
        { line: [2], say: '<b>$match</b> works like find(): the cancelled and pending orders drop out. <b>6</b> documents move on.', run: function (a) {
          k.paint(a, pipeRow + ' ' + OC.join(' ')); stTone(a, 1); orders(a, true);
        }, wait: 3400 },
        { line: [3], say: '<b>$unwind</b> turns each array element into its own document: 6 orders with 9 items become <b>9</b> documents.', run: function (a) {
          k.paint(a, pipeRow + ' ' + IC.join(' ')); stTone(a, 2);
        }, wait: 3600 },
        { line: [4, 5, 6, 7, 8], say: '<b>$group</b> collects documents by _id (the genre) and runs accumulators: $sum of qty × price gives the revenue, $sum of qty the units.', run: function (a) {
          k.paint(a, pipeRow + ' ' + GC.join(' ')); stTone(a, 3); groups(a, false, false);
        }, wait: 4000 },
        { line: [9], say: '<b>$sort</b> orders the 4 groups by revenue, high to low.', run: function (a) {
          k.paint(a, pipeRow + ' ' + GC.join(' ')); stTone(a, 4); groups(a, true, false);
        }, wait: 3200 },
        { line: [10, 11, 12], say: '<b>$limit: 3</b> keeps the top three: manga 4,600, sf 4,300 and essay 3,600.', run: function (a) {
          k.paint(a, pipeRow + ' ' + GC.join(' ')); stTone(a, 5); groups(a, true, true);
        }, wait: 3400 },
        { line: [13], say: 'Order matters. <b>$match</b> (and $sort) at the start can use an <b>index</b>; later, they only see what earlier stages made.', run: function (a) {
          k.paint(a, pipeRow + ' ' + GC.join(' ') + ' ' + P + 'nt'); stTone(a, 5); groups(a, true, true);
          a.text(P + 'nt', 'Fast: <b>$match → $unwind → $group</b> · Slow: <b>$unwind → $group → $match</b> (every order is unwound first)');
        }, wait: 3800 },
        { line: [14], say: 'Each stage may use <b>100 MB</b> of RAM; bigger $group or $sort stages spill to disk (allowed by default since MongoDB 6.0). Other stages: $project, $lookup, $facet, $merge.', run: function (a) {
          k.paint(a, pipeRow + ' ' + GC.join(' ') + ' ' + P + 'nt'); stTone(a, 5); groups(a, true, true);
          a.text(P + 'nt', '<b>$project</b> reshape · <b>$lookup</b> join · <b>$facet</b> several results at once · <b>$merge</b> save to a collection');
        }, wait: 4000 },
        { line: [1, 2], say: 'The takeaway: a pipeline is a conveyor belt. <b>Filter early</b>, then unwind, group and shape.', run: function (a) {
          k.paint(a, pipeRow + ' ' + GC.join(' ') + ' ' + P + 'moral'); stTone(a, 5); groups(a, true, true);
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 2. Transactions ======================= */
  (function () {
    var STOCK0 = 3, Q1 = 2, Q2 = 2;
    var STOCK1 = STOCK0 - Q1;
    var OK2 = STOCK1 >= Q2;
    if (STOCK1 !== 1 || OK2) throw new Error('mongodb transactions: data drifted');
    var k = kit(), P = 'tmongodb-tx-';
    /* st: stock shown, orders committed, txn rows [[text, state]], txn label, txn tone */
    var paintTx = function (a, st) {
      a.text(P + 'stk', String(st.stock));
      a.text(P + 'ol', st.orders.length ? st.orders.map(function (o) { return L('{ ' + K('bookId') + ': ' + Q('b1') + ', ' + K('qty') + ': ' + N(o) + ' }'); }).join('') : '<span class="tmongodb-m">(empty)</span>');
      a.text(P + 'tr', st.rows.map(function (r) { return '<div class="tmongodb-ad-op ' + r[1] + '">' + r[0] + '</div>'; }).join(''));
      a.text(P + 'tl', st.label);
      tone(a, P + 'tx', st.tone);
    };
    var base = P + 'bk ' + P + 'or';
    S.push({
      level: 'adv', id: 'transactions', title: 'Multi-Document Transactions', pillar: 'Consistency', file: 'place_order.js', lang: 'javascript',
      tag: 'A <b>transaction</b> makes writes to several documents <b>all or nothing</b>. A single-document update is already atomic, so model to need them rarely.',
      code: [
        '// Kumo Books · order + stock, all or nothing',
        'const session = client.startSession()',
        'await session.withTransaction(async () => {',
        '  await orders.insertOne(',
        '    { bookId: \'b1\', qty: 2 }, { session })',
        '  const r = await books.updateOne(',
        '    { _id: \'b1\', stock: { $gte: 2 } },',
        '    { $inc: { stock: -2 } }, { session })',
        '  if (r.modifiedCount === 0)',
        '    throw new Error(\'out of stock\')',
        '}, { writeConcern: { w: \'majority\' } })',
        'await session.endSession()',
        '// one document? already atomic:',
        '// updateOne needs no transaction',
        '// needs a replica set or sharded cluster'
      ].join('\n'),
      html: LL.svg(k.W(P + 'w1', 'M 330 104 L 300 104', {}) + k.W(P + 'w2', 'M 330 214 L 300 214', {})) +
        k.I(P + 'bk', 16, 40, '<div class="tmongodb-tn">books</div>' + L('{ ' + K('_id') + ': ' + Q('b1') + ', ' + K('title') + ': ' + Q('Kite Song') + ',') +
          L(K('stock') + ': <b class="tmongodb-n tmongodb-ad-num" id="' + P + 'stk">3</b> }', 1), { w: 284, cls: 'tmongodb-doc lg blue hidden' }) +
        k.I(P + 'or', 16, 168, '<div class="tmongodb-tn">orders</div><div id="' + P + 'ol"></div>', { w: 284, cls: 'tmongodb-doc lg blue hidden' }) +
        k.I(P + 'tx', 340, 40, '<div class="tmongodb-tn" id="' + P + 'tl">transaction</div><div id="' + P + 'tr"></div>', { w: 444, h: 200, cls: 'tmongodb-doc gray hidden' }) +
        k.I(P + 'crash', 340, 40, '<div class="tmongodb-tn">no transaction · server crash</div>' +
          '<div class="tmongodb-ad-op done">1 · insert order { qty: 2 } ✓</div><div class="tmongodb-ad-op bad">⚡ crash before the stock update</div>' +
          '<div class="tmongodb-ad-op wait">2 · stock 3 → 1 never happens</div>', { w: 444, h: 200, cls: 'tmongodb-doc red hidden' }) +
        k.I(P + 'nt', 16, 300, '–', { w: 768, cls: 'tmongodb-note lg blue hidden' }) +
        k.moral(P + 'moral', 'Model for one-document writes; use transactions when you must'),
      steps: [
        { line: [0], say: 'Placing an order touches <b>two collections</b>: insert the order, take the copies from stock. If the server fails between them, the data disagrees.', run: function (a) {
          k.paint(a, base + ' ' + P + 'crash'); paintTx(a, { stock: STOCK0, orders: [Q1], rows: [], label: '', tone: 'gray' });
        }, wait: 3800 },
        { line: [1, 2], say: 'A <b>session</b> with <b>withTransaction()</b> groups the writes. Inside, they see one consistent <b>snapshot</b>; outside, nobody sees them yet.', run: function (a) {
          k.paint(a, base + ' ' + P + 'tx'); paintTx(a, { stock: STOCK0, orders: [], rows: [], label: 'transaction · open', tone: 'amber' });
        }, wait: 3600 },
        { line: [3, 4], say: 'The order insert is written <b>inside</b> the transaction: pending, not visible to other readers.', run: function (a) {
          k.paint(a, base + ' ' + P + 'tx ' + P + 'w2'); paintTx(a, { stock: STOCK0, orders: [], rows: [['insert order { qty: 2 } · pending', 'wait']], label: 'transaction · open', tone: 'amber' });
        }, wait: 3400 },
        { line: [5, 6, 7], say: 'The stock update uses a guard, <b>stock ≥ 2</b>, so it only matches when there are enough copies: 3 → 1, still pending.', run: function (a) {
          k.paint(a, base + ' ' + P + 'tx ' + P + 'w1 ' + P + 'w2'); paintTx(a, { stock: STOCK0, orders: [], rows: [['insert order { qty: 2 } · pending', 'wait'], ['stock 3 → 1 · pending', 'wait']], label: 'transaction · open', tone: 'amber' });
        }, wait: 3600 },
        { line: [10, 11], say: '<b>Commit</b>: both writes become visible at the same moment. With w: \'majority\', they are on most replica set members before we say yes.', run: function (a) {
          k.paint(a, base + ' ' + P + 'tx'); paintTx(a, { stock: STOCK1, orders: [Q1], rows: [['insert order { qty: 2 } ✓', 'done'], ['stock 3 → 1 ✓', 'done']], label: 'transaction · committed', tone: 'green' });
          a.flash(P + 'stk', 'changed');
        }, wait: 3600 },
        { line: [3, 4, 5, 6, 7, 8, 9], say: 'A second customer also wants 2 copies. The order insert succeeds, but only 1 copy is left: the guarded update matches <b>0</b> documents, so the code throws.', run: function (a) {
          k.paint(a, base + ' ' + P + 'tx ' + P + 'w1 ' + P + 'w2'); paintTx(a, { stock: STOCK1, orders: [Q1], rows: [['insert order { qty: 2 } · pending', 'wait'], ['stock ≥ 2? no · modifiedCount 0', 'bad']], label: 'transaction · open', tone: 'amber' });
        }, wait: 4000 },
        { line: [9, 10], say: '<b>Abort</b>: every write in the transaction is rolled back. No orphan order, and the stock stays at 1.', run: function (a) {
          k.paint(a, base + ' ' + P + 'tx'); paintTx(a, { stock: STOCK1, orders: [Q1], rows: [['insert order { qty: 2 } · rolled back', 'bad'], ['stock unchanged', 'bad']], label: 'transaction · aborted', tone: 'red' });
        }, wait: 3600 },
        { line: [12, 13, 14], say: 'Transactions cost more and need a <b>replica set</b> or sharded cluster. If the data lives in <b>one document</b>, a plain updateOne is already atomic. Keep transactions short (default limit 60 s).', run: function (a) {
          k.paint(a, base + ' ' + P + 'tx ' + P + 'nt'); paintTx(a, { stock: STOCK1, orders: [Q1], rows: [['insert order { qty: 2 } · rolled back', 'bad'], ['stock unchanged', 'bad']], label: 'transaction · aborted', tone: 'red' });
          a.text(P + 'nt', 'One document: <b>updateOne({ _id, stock: { $gte: 2 } }, { $inc: { stock: -2 }, $push: { holds: … } })</b> → atomic, no session');
        }, wait: 4200 },
        { line: [2], say: 'The takeaway: design documents so most writes touch <b>one document</b>; use a transaction when several must change together.', run: function (a) {
          k.paint(a, base + ' ' + P + 'tx ' + P + 'nt ' + P + 'moral'); paintTx(a, { stock: STOCK1, orders: [Q1], rows: [['insert order { qty: 2 } · rolled back', 'bad'], ['stock unchanged', 'bad']], label: 'transaction · aborted', tone: 'red' });
          a.text(P + 'nt', 'One document: <b>updateOne({ _id, stock: { $gte: 2 } }, { $inc: { stock: -2 }, $push: { holds: … } })</b> → atomic, no session');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. Schema design patterns ======================= */
  (function () {
    var PER_DAY = 24 * 60, PER_BUCKET = 60, BUCKETS = PER_DAY / PER_BUCKET;
    var BOOKS = 5000, OUTLIERS = 2, CAP = 50, TYPICAL = 20, BIG = 3000;
    var VIEWS = 8000, REVIEWS = 12000, NEW_REV = 300, RSUM = 52440;
    var READS = VIEWS * REVIEWS, AVG = (RSUM / REVIEWS).toFixed(2);
    if (BUCKETS !== 24 || READS !== 96000000 || AVG !== '4.37' || BIG <= CAP || TYPICAL > CAP) throw new Error('mongodb schema-patterns: data drifted');
    var k = kit(), P = 'tmongodb-sp-';
    var dots = range(96).map(function () { return '<i></i>'; }).join('');
    var bars = range(BUCKETS).map(function () { return '<i></i>'; }).join('');
    var PAT = [['bucket', 'many tiny docs → a few bucket docs', 'blue'], ['outlier', 'a rare huge case → kept aside', 'amber'], ['computed', 'repeated maths → stored result', 'green']];
    var chips = function (a, on) { PAT.forEach(function (p, i) { a[i === on ? 'add' : 'rm'](P + 'p' + i, 'glow'); a[on >= 0 && i !== on ? 'add' : 'rm'](P + 'p' + i, 'dim'); }); };
    var pats = ids(P + 'p', 3).join(' ');
    S.push({
      level: 'adv', id: 'schema-patterns', title: 'Schema Design Patterns', pillar: 'Modelling', file: 'patterns.js', lang: 'javascript',
      tag: 'Three named patterns fix common shapes: <b>bucket</b> many tiny documents, keep rare <b>outliers</b> aside, and store <b>computed</b> values instead of recalculating them.',
      code: [
        '// 1) bucket: one doc per sensor-hour',
        'db.temps.updateOne(',
        '  { sensor: \'wh-1\', hour: h,',
        '    n: { $lt: 60 } },',
        '  { $push: { r: { m: 7, c: 18.5 } },',
        '    $inc: { n: 1 } },',
        '  { upsert: true })',
        '// 1,440 docs/day → 24',
        '// 2) outlier: cap the array, flag it',
        'const book = { _id: \'b1\',',
        '  alsoBought: [ /* first 50 ids */ ],',
        '  hasExtras: true }',
        'db.alsoBought.find({ bookId: \'b1\' })',
        '// 3) computed: keep the sums current',
        'db.books.updateOne({ _id: \'b1\' },',
        '  { $inc: { ratingSum: 5,',
        '            ratingCount: 1 } })',
        '// avg = ratingSum / ratingCount'
      ].join('\n'),
      html:
        PAT.map(function (p, i) {
          return k.I(P + 'p' + i, 16 + i * 260, 12, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 248, cls: 'tmongodb-stat ' + p[2] + ' hidden' });
        }).join('') +
        k.I(P + 'b1', 16, 96, '<div class="tmongodb-tn">before · 1 document per minute</div><div class="tmongodb-ad-dots">' + dots + '</div><div class="tmongodb-m">… 1,440 per sensor per day</div>', { w: 372, cls: 'tmongodb-doc red hidden' }) +
        k.I(P + 'b2', 412, 96, '<div class="tmongodb-tn">after · 1 bucket per hour</div><div class="tmongodb-ad-bars">' + bars + '</div>' +
          L('{ ' + K('sensor') + ': ' + Q('wh-1') + ', ' + K('hour') + ': ' + N(7) + ', ' + K('n') + ': ' + N(60) + ',') + L(K('r') + ': [ { m: 0, c: 18.4 }, … 60 ] }', 1), { w: 372, cls: 'tmongodb-doc green hidden' }) +
        k.I(P + 'bs', 16, 262, '<b>1,440 → 24</b><small>documents and index entries per sensor per day</small>', { w: 768, cls: 'tmongodb-stat green hidden' }) +
        k.I(P + 'o1', 16, 96, '<div class="tmongodb-tn">alsoBought array length</div>' +
          '<div class="tmongodb-ad-hrow"><span>typical book</span><b class="tmongodb-ad-hbar" style="width:' + (TYPICAL / 10) + 'px"></b><em>20</em></div>' +
          '<div class="tmongodb-ad-hrow"><span>bestseller</span><b class="tmongodb-ad-hbar red" style="width:300px"></b><em>3,000</em></div>' +
          '<div class="tmongodb-m">2 of 5,000 books are like this</div>', { w: 372, cls: 'tmongodb-doc amber hidden' }) +
        k.I(P + 'o2', 412, 96, '<div class="tmongodb-tn">outlier pattern</div>' +
          L('{ ' + K('_id') + ': ' + Q('b1') + ',') + L(K('alsoBought') + ': [ <span class="tmongodb-m">first 50</span> ],', 1) + L(K('hasExtras') + ': ' + N('true') + ' }', 1) +
          L('<span class="tmongodb-m">extras → alsoBought collection</span>'), { w: 372, cls: 'tmongodb-doc green hidden' }) +
        k.I(P + 'os', 16, 262, '<b>4,998 books: 1 read · 2 books: 2 reads</b><small>the common case stays simple and fast</small>', { w: 768, cls: 'tmongodb-stat green hidden' }) +
        k.I(P + 'c1', 16, 96, '<div class="tmongodb-tn">compute on every page view</div>' +
          '<div class="tmongodb-ad-calc">8,000 views × 12,000 reviews</div><div class="tmongodb-ad-calc red">= 96,000,000 reads / day</div>', { w: 372, cls: 'tmongodb-doc red hidden' }) +
        k.I(P + 'c2', 412, 96, '<div class="tmongodb-tn">computed pattern</div>' +
          L('{ ' + K('_id') + ': ' + Q('b1') + ',') + L(K('ratingSum') + ': ' + N('52,440') + ',', 1) + L(K('ratingCount') + ': ' + N('12,000') + ' }', 1) +
          '<div class="tmongodb-ad-calc green">avg = 4.37 · 300 small writes / day</div>', { w: 372, cls: 'tmongodb-doc green hidden' }) +
        k.I(P + 'nt', 16, 330, '–', { w: 768, cls: 'tmongodb-note lg blue hidden' }) +
        k.moral(P + 'moral', 'Shape documents for the workload, not for the diagram'),
      steps: [
        { line: [0], say: '<b>Schema patterns</b> are named, reusable answers to common shapes of data and load. Here are three you will meet often.', run: function (a) {
          k.paint(a, pats); chips(a, -1);
        }, wait: 3400 },
        { line: [0, 7], say: 'A warehouse sensor sends a reading <b>every minute</b>. One document each means 1,440 tiny documents and index entries per day.', run: function (a) {
          k.paint(a, pats + ' ' + P + 'b1'); chips(a, 0);
        }, wait: 3600 },
        { line: [1, 2, 3, 4, 5, 6], say: '<b>Bucket</b>: one document per sensor per hour. Each reading is $pushed in; when n reaches 60, the upsert starts a new bucket.', run: function (a) {
          k.paint(a, pats + ' ' + P + 'b1 ' + P + 'b2'); chips(a, 0);
        }, wait: 3800 },
        { line: [7], say: '1,440 documents become <b>24</b>, with 60× fewer index entries, and an hour of data is one read. (Time-series collections do this for you.)', run: function (a) {
          k.paint(a, pats + ' ' + P + 'b1 ' + P + 'b2 ' + P + 'bs'); chips(a, 0);
        }, wait: 3800 },
        { line: [8], say: 'Most books have about 20 "also bought" ids, but a bestseller has <b>3,000</b>. Designing every book for the worst case wastes effort.', run: function (a) {
          k.paint(a, pats + ' ' + P + 'o1'); chips(a, 1);
        }, wait: 3600 },
        { line: [9, 10, 11, 12], say: '<b>Outlier</b>: keep the first 50 in the book and set <b>hasExtras: true</b>. Only the 2 outliers need a second query for the rest.', run: function (a) {
          k.paint(a, pats + ' ' + P + 'o1 ' + P + 'o2 ' + P + 'os'); chips(a, 1);
        }, wait: 3800 },
        { line: [13], say: 'The book page shows the average rating. Computing it on every view reads 12,000 reviews 8,000 times a day: <b>96 million</b> reads.', run: function (a) {
          k.paint(a, pats + ' ' + P + 'c1'); chips(a, 2);
        }, wait: 3800 },
        { line: [14, 15, 16, 17], say: '<b>Computed</b>: keep ratingSum and ratingCount in the book and $inc them with each new review. 300 tiny writes a day, and the average is one division.', run: function (a) {
          k.paint(a, pats + ' ' + P + 'c1 ' + P + 'c2'); chips(a, 2);
        }, wait: 4000 },
        { line: [0], say: 'The takeaway: model for how the data is <b>written and read</b>. Bucket the many, isolate the rare, precompute the repeated.', run: function (a) {
          k.paint(a, pats + ' ' + P + 'c1 ' + P + 'c2 ' + P + 'moral'); chips(a, -1);
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 4. Replica sets & sharding ======================= */
  (function () {
    var NODES = 3, MAJ = Math.floor(NODES / 2) + 1, SHARDS = 3, DATA_GB = 300, LAG_MS = 120;
    if (MAJ !== 2 || DATA_GB / SHARDS !== 100) throw new Error('mongodb replication-sharding: data drifted');
    var k = kit(), P = 'tmongodb-rs-';
    var NX = [320, 90, 550], NY = [40, 196, 196];
    var node = function (a, i, role, tn) { a.text(P + 'n' + i + 'r', role); tone(a, P + 'n' + i, tn); };
    var roles = function (a, down) {
      if (!down) { node(a, 0, 'PRIMARY', 'green'); node(a, 1, 'SECONDARY', 'blue'); node(a, 2, 'SECONDARY', 'blue'); return; }
      node(a, 0, 'DOWN', 'red'); node(a, 1, 'PRIMARY', 'green'); node(a, 2, 'SECONDARY', 'blue');
    };
    var CH = [['a', 'c'], ['b', 'e'], ['d', 'f']];
    var shard = function (a, hot) {
      range(SHARDS).forEach(function (i) {
        a.rm(P + 'h' + i, 'tmongodb-hit tmongodb-ad-hot');
        if (hot === 'all' || hot === i) a.add(P + 'h' + i, 'tmongodb-hit');
        if (hot === 'heat' && i === 2) a.add(P + 'h' + i, 'tmongodb-ad-hot');
      });
    };
    var REP = P + 'app ' + ids(P + 'n', 3).join(' ');
    var SHD = P + 'app2 ' + P + 'ms ' + P + 'cfg ' + ids(P + 'h', 3).join(' ');
    S.push({
      level: 'adv', id: 'replication-sharding', title: 'Replica Sets & Sharding', pillar: 'Scale', file: 'cluster.js', lang: 'javascript',
      tag: 'A <b>replica set</b> keeps copies of the data on several servers for high availability; <b>sharding</b> splits a collection across shards by a <b>shard key</b> to grow beyond one server.',
      code: [
        '// replica set: 1 primary + 2 secondaries',
        'rs.status()        // who is PRIMARY?',
        'db.orders.insertOne(doc,',
        '  { writeConcern: { w: \'majority\' } })',
        '// primary down → election, new primary',
        '// drivers retry writes automatically',
        'db.orders.find().readPref(',
        '  \'secondaryPreferred\')  // may be stale',
        '',
        '// sharding: split one big collection',
        'sh.shardCollection(\'kumo.orders\',',
        '  { customerId: \'hashed\' })',
        'db.orders.find({ customerId: 42 })',
        '// → 1 shard (targeted)',
        'db.orders.find({ status: \'paid\' })',
        '// → all shards (scatter-gather)',
        '// bad key: { createdAt: 1 } → hot shard'
      ].join('\n'),
      html: LL.svg(
        k.W(P + 'wa', 'M 186 70 L 314 70', {}) +
        k.W(P + 'w1', 'M 360 108 L 220 190', {}) + k.W(P + 'w2', 'M 440 108 L 580 190', {}) +
        k.W(P + 'wn', 'M 280 230 L 544 230', {}) +
        k.W(P + 'ws0', 'M 400 92 L 140 196', {}) + k.W(P + 'ws1', 'M 400 92 L 400 196', {}) + k.W(P + 'ws2', 'M 400 92 L 660 196', {})) +
        k.I(P + 'app', 16, 44, '<b>app</b><small>driver</small>', { w: 170, cls: 'tmongodb-stat gray hidden' }) +
        range(NODES).map(function (i) {
          return k.I(P + 'n' + i, NX[i], NY[i], '<div class="tmongodb-ad-nd">node ' + (i + 1) + '</div><b id="' + P + 'n' + i + 'r">–</b><small>oplog · full copy</small>', { w: 180, cls: 'tmongodb-stat blue hidden' });
        }).join('') +
        k.I(P + 'ack', 560, 44, '<b>2 of 3</b><small>acks for w: \'majority\'</small>', { w: 224, cls: 'tmongodb-stat green hidden' }) +
        k.I(P + 'app2', 16, 30, '<b>app</b><small>driver</small>', { w: 150, cls: 'tmongodb-stat gray hidden' }) +
        k.I(P + 'ms', 300, 30, '<b>mongos</b><small>router</small>', { w: 200, cls: 'tmongodb-stat purple hidden' }) +
        k.I(P + 'cfg', 600, 30, '<b>config servers</b><small>which chunk lives where</small>', { w: 184, cls: 'tmongodb-stat gray hidden' }) +
        range(SHARDS).map(function (i) {
          return k.I(P + 'h' + i, 40 + i * 260, 196, '<div class="tmongodb-tn">shard ' + (i + 1) + ' · replica set</div><div class="tmongodb-ad-chunks">' +
            CH[i].map(function (c) { return '<span>chunk ' + c + '</span>'; }).join('') + '</div><div class="tmongodb-m">~100 GB</div>', { w: 200, cls: 'tmongodb-doc blue hidden' });
        }).join('') +
        k.I(P + 'nt', 16, 320, '–', { w: 768, cls: 'tmongodb-note lg blue hidden' }) +
        k.moral(P + 'moral', 'Replicas keep you up; shards let you grow'),
      steps: [
        { line: [0, 1], say: 'A <b>replica set</b> is usually 3 servers with the same data. One <b>primary</b> takes all writes; two <b>secondaries</b> copy it.', run: function (a) {
          k.paint(a, REP + ' ' + P + 'wa'); roles(a, false);
        }, wait: 3600 },
        { line: [2, 3], say: 'Each write lands in the primary’s <b>oplog</b>, and secondaries replay it. With <b>w: \'majority\'</b>, the app hears "ok" once 2 of 3 nodes have the write.', run: function (a) {
          k.paint(a, REP + ' ' + P + 'wa ' + P + 'w1 ' + P + 'w2 ' + P + 'ack'); roles(a, false);
          a.send(P + 'n0', P + 'n1', 'oplog'); a.send(P + 'n0', P + 'n2', 'oplog');
        }, wait: 3800 },
        { line: [4, 5], say: 'The primary crashes. The others hold an <b>election</b> within seconds and node 2 becomes primary. Drivers find it and <b>retry</b> the write.', run: function (a) {
          k.paint(a, REP + ' ' + P + 'wn'); roles(a, true); a.flash(P + 'n0', 'shake');
        }, wait: 3800 },
        { line: [6, 7], say: 'Reads go to the primary by default. <b>secondaryPreferred</b> spreads reads, but a secondary can be a little behind, for example 120 ms.', run: function (a) {
          k.paint(a, REP + ' ' + P + 'wn ' + P + 'nt'); roles(a, true);
          a.text(P + 'nt', 'Replication is for <b>availability</b> and safe copies, not for more write capacity: every node stores every write.');
        }, wait: 3800 },
        { line: [9, 10, 11], say: 'When one server is not enough (here 300 GB of orders), <b>shard</b>: each shard is its own replica set, a <b>mongos</b> router sends queries, config servers know the map.', run: function (a) {
          k.paint(a, SHD); shard(a, null);
        }, wait: 4000 },
        { line: [12, 13], say: 'The <b>shard key</b> decides where a document lives. A query with the key, customerId 42, goes to <b>one shard</b>: a targeted query.', run: function (a) {
          k.paint(a, SHD + ' ' + P + 'ws1'); shard(a, 1); a.send(P + 'ms', P + 'h1', 'customerId: 42');
        }, wait: 3800 },
        { line: [14, 15], say: 'A query without the key must ask <b>every shard</b> and merge the answers: scatter-gather. Fine sometimes, costly when it is your main query.', run: function (a) {
          k.paint(a, SHD + ' ' + P + 'ws0 ' + P + 'ws1 ' + P + 'ws2'); shard(a, 'all');
        }, wait: 3800 },
        { line: [16], say: 'A key that always grows, like <b>createdAt</b>, sends every new insert to the last chunk: one <b>hot shard</b> while the others sit idle. A hashed key spreads them.', run: function (a) {
          k.paint(a, SHD + ' ' + P + 'ws2 ' + P + 'nt'); shard(a, 'heat');
          a.text(P + 'nt', 'Good shard key: <b>high cardinality</b>, <b>even spread</b>, and present in your <b>most common queries</b>.');
        }, wait: 4000 },
        { line: [0, 9], say: 'The takeaway: replica sets keep you <b>online</b>; sharding lets you <b>grow</b>. Choose the shard key from your query patterns.', run: function (a) {
          k.paint(a, SHD + ' ' + P + 'nt ' + P + 'moral'); shard(a, null);
          a.text(P + 'nt', 'Good shard key: <b>high cardinality</b>, <b>even spread</b>, and present in your <b>most common queries</b>.');
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'aggregation': {
      facts: [['$match', 'Filter documents; first in the pipeline it can use an index'], ['$unwind', 'One output document per array element'], ['$group', 'Group by _id and compute accumulators ($sum, $avg, $max, $push)'],
        ['Memory', '100 MB per stage; larger stages spill to disk (allowDiskUse)'], ['$merge / $out', 'Write the result to a collection']],
      pitfalls: ['$unwind before $match, so every array is exploded before filtering.', '$group on a whole huge collection for a live page, instead of a precomputed summary.', 'Forgetting that $lookup in a loop of documents can be slow without an index on the foreign field.'],
      uses: ['Sales dashboards and monthly reports.', 'Turning event data into daily summaries with $merge.', 'Search pages with $facet: results plus counts per filter.'],
      interview: [{ q: 'Why should $match usually come first in a pipeline?', a: 'It reduces the number of documents every later stage must process, and only at the start can it use an index. The optimizer moves some stages, but you should write the pipeline in a good order yourself.' }]
    },
    'transactions': {
      facts: [['Single-document atomicity', 'Every write to one document is all or nothing, even with nested fields'], ['withTransaction', 'Runs the callback, commits, and retries on transient errors'],
        ['Requirement', 'Replica set or sharded cluster (not a standalone server)'], ['Time limit', 'transactionLifetimeLimitSeconds, 60 s by default']],
      pitfalls: ['Wrapping everything in transactions instead of modelling for one-document writes.', 'Long transactions that hold locks and cache, then get aborted.', 'Forgetting to pass { session } to one of the operations, so it runs outside the transaction.'],
      uses: ['Money moves between two accounts.', 'Order + stock + payment records that must agree.', 'Renaming a key used in several collections at once.'],
      interview: [{ q: 'Do you need a transaction to update two fields of the same document?', a: 'No. A single update on one document is atomic, including several operators and nested fields. Transactions are for changes across several documents or collections.' }]
    },
    'schema-patterns': {
      facts: [['Bucket', 'Group many small related items (per time or per count) in one document'], ['Outlier', 'Design for the common case and flag the rare oversized ones'],
        ['Computed', 'Store a derived value and update it on write'], ['Time-series collection', 'Built-in bucketing for measurements (MongoDB 5.0+)']],
      pitfalls: ['Buckets with no limit, which turn into unbounded arrays.', 'Computed values updated in one place but not another, so they drift.', 'Building the whole schema around a rare outlier.'],
      uses: ['IoT readings and metrics.', 'Social features where a few accounts have millions of followers.', 'Counters, totals and averages shown on busy pages.'],
      interview: [{ q: 'What is the computed pattern and what is its risk?', a: 'You store a result, such as a sum or count, and update it when the inputs change, so reads stay cheap. The risk is drift: every write path must update it, ideally in the same atomic update, and a repair job helps.' }]
    },
    'replication-sharding': {
      facts: [['Replica set', 'Primary + secondaries with the same data; automatic failover'], ['Oplog', 'Ordered log of writes that secondaries replay'], ['Write concern majority', 'Acknowledge after most voting members have the write'],
        ['Shard key', 'Field(s) that decide which shard holds a document'], ['mongos', 'Router that sends each query to the right shards']],
      pitfalls: ['Reading from secondaries and expecting your own latest write.', 'A monotonically increasing shard key that makes one hot shard.', 'Sharding too early, when an index or a bigger server would do.'],
      uses: ['Three-node replica sets for every production database.', 'Sharding very large or very write-heavy collections.', 'Zone sharding to keep some data in a chosen region.'],
      interview: [{ q: 'What makes a good shard key?', a: 'High cardinality, an even spread of writes, and presence in the most common queries so they can be targeted to one shard. Avoid keys that only grow, such as timestamps, unless hashed or combined with another field.' }]
    }
  });
})();
