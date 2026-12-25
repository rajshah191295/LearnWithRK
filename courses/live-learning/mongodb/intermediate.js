/* MongoDB track: Intermediate lessons (level 'mid'): embed vs reference, indexes & explain(), Mongoose schemas.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (mongosh / Node.js).
 * Every step paints its full end state (kit.paint shows exactly the listed items).
 * Every class and id starts with tmongodb- (shared pieces in core.css, level pieces in intermediate.css).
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

  /* ======================= 1. Embed or reference ======================= */
  (function () {
    var ITEMS = [['Kite Song', 2, 900], ['Tea at Dawn', 1, 1200]];
    var TOTAL = sum(ITEMS.map(function (it) { return it[1] * it[2]; }));
    var REVIEWS = 12000, REV_BYTES = 400, LIMIT_MB = 16, AUTHOR_BOOKS = 40;
    var REV_MB = REVIEWS * REV_BYTES / 1e6;
    if (TOTAL !== 3000 || REV_MB !== 4.8 || ITEMS.length !== 2) throw new Error('mongodb embed-vs-reference: data drifted');
    var k = kit(), P = 'tmongodb-er-';
    var QN = ['read together?', 'how many?', 'shared or owned?', 'grows forever?'];
    var order = L('{') + L(K('customer') + ': ' + Q('Aiko Mori') + ',', 1) + L(K('items') + ': [', 1) +
      ITEMS.map(function (it, i) {
        return L('{ ' + K('title') + ': ' + Q(it[0]) + ', ' + K('qty') + ': ' + N(it[1]) + ',', 2) +
          L(K('price') + ': ' + N(it[2]) + ' }' + (i < ITEMS.length - 1 ? ',' : ''), 3, P + 'p' + i);
      }).join('') + L(']', 1) + L('}');
    var VD = [['embed', 'order items', 'green'], ['reference', 'reviews', 'blue'], ['reference', 'author', 'blue']];
    var base = P + 'qs ' + P + 'ord';
    var verdict = function (n) { return ids(P + 'v', n).join(' '); };
    S.push({
      level: 'mid', id: 'embed-vs-reference', title: 'Embed or Reference?', pillar: 'Modelling', file: 'model.js', lang: 'javascript',
      tag: '<b>Embed</b> data that is read together and stays small; <b>reference</b> data that grows without limit or is shared by many documents.',
      code: [
        '// Kumo Books · embed or reference?',
        '// 1) order items: few, read together',
        'db.orders.insertOne({',
        '  customer: \'Aiko Mori\',',
        '  items: [',
        '    { title: \'Kite Song\', qty: 2,',
        '      price: 900 },     // price then',
        '    { title: \'Tea at Dawn\', qty: 1,',
        '      price: 1200 } ]',
        '})',
        '// 2) reviews: thousands, growing',
        'db.reviews.insertOne({ bookId: \'b1\',',
        '  stars: 5, text: \'Loved it\' })',
        'db.reviews.createIndex({ bookId: 1 })',
        'db.reviews.find({ bookId: \'b1\' })',
        '  .sort({ at: -1 }).limit(10)',
        '// 3) author: shared by 40 books',
        'db.books.aggregate([',
        '  { $match: { _id: \'b1\' } },',
        '  { $lookup: { from: \'authors\',',
        '      localField: \'authorId\',',
        '      foreignField: \'_id\',',
        '      as: \'author\' } }',
        '])',
        '// copy only what lists need:',
        '// { authorId: \'a7\', authorName: \'Mei Sato\' }'
      ].join('\n'),
      html: LL.svg(k.W(P + 'w', 'M 590 150 L 590 196', {})) +
        k.I(P + 'qs', 0, 10, '<div class="tmongodb-chips">' + QN.map(function (q, i) {
          return '<span class="tmongodb-chip big purple">' + (i + 1) + ' · ' + q + '</span>';
        }).join('') + '</div>', { w: 800, cls: 'hidden' }) +
        k.I(P + 'ord', 16, 60, '<div class="tmongodb-tn">orders · one document</div>' + order, { w: 360, cls: 'tmongodb-doc lg green hidden' }) +
        k.I(P + 'r1', 400, 60, '<div class="tmongodb-tn">reviews of Rust &amp; Rain</div>' +
          '<div class="tmongodb-mi-big" id="' + P + 'rc">3</div>' +
          '<div class="tmongodb-mi-bar"><i id="' + P + 'rb"></i></div>' +
          '<div class="tmongodb-mi-sub" id="' + P + 'rs">–</div>', { w: 384, cls: 'tmongodb-doc lg amber hidden' }) +
        k.I(P + 'bk', 400, 60, '<div class="tmongodb-tn">books</div>' + L('{ ' + K('_id') + ': ' + Q('b1') + ', ' + K('title') + ': ' + Q('Rust &amp; Rain') + ',') +
          L(K('authorId') + ': ' + Q('a7') + ' }', 1), { w: 384, cls: 'tmongodb-doc blue hidden' }) +
        k.I(P + 'rv', 400, 196, '<div class="tmongodb-tn">reviews · 12,000 small documents</div>' +
          L('{ ' + K('bookId') + ': ' + Q('b1') + ', ' + K('stars') + ': ' + N(5) + ', … }') +
          L('{ ' + K('bookId') + ': ' + Q('b1') + ', ' + K('stars') + ': ' + N(4) + ', … }') +
          L('<span class="tmongodb-m">index { bookId: 1 } → newest 10 in one step</span>'), { w: 384, cls: 'tmongodb-doc amber hidden' }) +
        k.I(P + 'au', 400, 196, '<div class="tmongodb-tn">authors</div>' + L('{ ' + K('_id') + ': ' + Q('a7') + ', ' + K('name') + ': ' + Q('Mei Sato') + ',') +
          L(K('bio') + ': ' + Q('…') + ' }', 1) + L('<span class="tmongodb-m">used by 40 books: update the bio once</span>'), { w: 384, cls: 'tmongodb-doc purple hidden' }) +
        k.I(P + 'lk', 400, 196, '<div class="tmongodb-tn">$lookup result</div>' + L('{ ' + K('_id') + ': ' + Q('b1') + ', ' + K('title') + ': ' + Q('Rust &amp; Rain') + ',') +
          L(K('author') + ': [ { ' + K('name') + ': ' + Q('Mei Sato') + ', … } ] }', 1), { w: 384, cls: 'tmongodb-doc purple hidden' }) +
        k.I(P + 'xr', 400, 196, '<div class="tmongodb-tn">extended reference</div>' + L('{ ' + K('title') + ': ' + Q('Rust &amp; Rain') + ',') +
          L(K('authorId') + ': ' + Q('a7') + ',', 1) + L(K('authorName') + ': ' + Q('Mei Sato') + ' }', 1) +
          L('<span class="tmongodb-m">list pages need no join; the bio stays in authors</span>'), { w: 384, cls: 'tmongodb-doc purple hidden' }) +
        k.I(P + 'rd', 16, 290, '<b>1 read</b><small>order + items, no join</small>', { w: 360, cls: 'tmongodb-stat green hidden' }) +
        VD.map(function (v, i) {
          return k.I(P + 'v' + i, 16 + i * 260, 348, '<b>' + v[0] + '</b> <i>·</i> ' + v[1], { w: 248, cls: 'tmongodb-chip big ' + v[2] + ' hidden', style: 'justify-content:center' });
        }).join('') +
        k.moral(P + 'moral', 'Embed what you read together; reference what grows or is shared'),
      steps: [
        { line: [0], say: 'Every relationship asks the same questions: is it <b>read together</b>, <b>how many</b> are there, is it <b>shared</b>, and does it <b>grow forever</b>?', run: function (a) {
          k.paint(a, P + 'qs');
        }, wait: 3600 },
        { line: [1, 2, 3, 4, 5, 6, 7, 8, 9], say: 'Order items are few, always shown with their order and belong to it. <b>Embed</b> them: the order page is <b>one read</b>.', run: function (a) {
          k.paint(a, base + ' ' + P + 'rd ' + verdict(1)); a.rm([P + 'p0', P + 'p1'], 'tmongodb-hl');
        }, wait: 3600 },
        { line: [5, 6], say: 'Embedding also keeps <b>history</b>: the order stores the price paid then (900), even if the book costs more next month.', run: function (a) {
          k.paint(a, base + ' ' + P + 'rd ' + verdict(1)); a.add([P + 'p0', P + 'p1'], 'tmongodb-hl');
        }, wait: 3600 },
        { line: [10], say: 'Reviews are different: a bestseller collects <b>12,000</b> of them. Embedded, that is 4.8 MB in one book document and climbing toward the <b>16 MB</b> limit.', run: function (a) {
          k.paint(a, base + ' ' + P + 'rd ' + P + 'r1 ' + verdict(1)); a.rm([P + 'p0', P + 'p1'], 'tmongodb-hl');
          a.text(P + 'rc', comma(REVIEWS) + ' <small>reviews</small>');
          a.css(P + 'rb', 'width', (100 * REV_MB / LIMIT_MB).toFixed(0) + '%');
          a.text(P + 'rs', REV_MB + ' MB of the 16 MB document limit');
        }, wait: 3800 },
        { line: [11, 12, 13, 14, 15], say: 'So <b>reference</b>: each review is its own small document with a <b>bookId</b>. An index on bookId fetches the newest 10 fast.', run: function (a) {
          k.paint(a, base + ' ' + P + 'rd ' + P + 'bk ' + P + 'rv ' + verdict(2)); a.rm([P + 'p0', P + 'p1'], 'tmongodb-hl');
        }, wait: 3800 },
        { line: [16], say: 'An author is <b>shared</b> by 40 books. Copying the bio into each one means 40 updates when it changes, so store <b>authorId</b> and keep authors apart.', run: function (a) {
          k.paint(a, base + ' ' + P + 'rd ' + P + 'bk ' + P + 'au ' + P + 'w ' + verdict(3)); a.rm([P + 'p0', P + 'p1'], 'tmongodb-hl');
        }, wait: 3800 },
        { line: [17, 18, 19, 20, 21, 22, 23], say: 'When a screen needs both, <b>$lookup</b> joins at read time inside an aggregation. It works, but it costs more than reading one document.', run: function (a) {
          k.paint(a, base + ' ' + P + 'rd ' + P + 'bk ' + P + 'lk ' + P + 'w ' + verdict(3)); a.rm([P + 'p0', P + 'p1'], 'tmongodb-hl');
        }, wait: 3800 },
        { line: [24, 25], say: 'A middle way, the <b>extended reference</b>: copy only the few fields lists need (authorName) and keep the full author behind the id.', run: function (a) {
          k.paint(a, base + ' ' + P + 'rd ' + P + 'bk ' + P + 'xr ' + P + 'w ' + verdict(3)); a.rm([P + 'p0', P + 'p1'], 'tmongodb-hl');
        }, wait: 3800 },
        { line: [0], say: 'The takeaway: <b>embed</b> what you read together and what stays small; <b>reference</b> what grows without limit or is shared.', run: function (a) {
          k.paint(a, base + ' ' + P + 'rd ' + P + 'bk ' + P + 'xr ' + P + 'w ' + verdict(3) + ' ' + P + 'moral'); a.rm([P + 'p0', P + 'p1'], 'tmongodb-hl');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 2. Indexes & explain() ======================= */
  (function () {
    var DOCS = 50000, BLOCK = 1000, BLOCKS = DOCS / BLOCK;
    var HITB = [3, 7, 12, 18, 22, 29, 35, 41, 47], HITN = [3, 2, 4, 3, 2, 3, 3, 2, 3];
    var RET = sum(HITN), MS_SCAN = 180, MS_IX = 2;        /* example timings */
    if (BLOCKS !== 50 || RET !== 25 || HITB.length !== HITN.length || DOCS / RET !== 2000) throw new Error('mongodb indexes-explain: data drifted');
    var k = kit(), P = 'tmongodb-ix-';
    var COLS = 10, BW = 40, BH = 30, GX = 336, GY = 40;
    var cells = range(BLOCKS).map(function (i) {
      return '<i id="' + P + 'c' + i + '" style="left:' + ((i % COLS) * (BW + 4)) + 'px;top:' + (Math.floor(i / COLS) * (BH + 4)) + 'px"></i>';
    }).join('');
    var CELLS = ids(P + 'c', BLOCKS);
    var HITC = HITB.map(function (b) { return P + 'c' + b; });
    var grid = function (a, mode) {                      /* mode: idle | scan | ix */
      a.rm(CELLS, 'tmongodb-mi-seen tmongodb-mi-hit');
      a.rm(P + 'grid', 'tmongodb-mi-scanning');
      if (mode === 'scan') { a.add(CELLS, 'tmongodb-mi-seen'); a.add(HITC, 'tmongodb-mi-hit'); if (!a.instant) a.add(P + 'grid', 'tmongodb-mi-scanning'); }
      if (mode === 'ix') a.add(HITC, 'tmongodb-mi-hit');
    };
    var KEYS = [[40, 4], [41, 1], [42, RET], [43, 6], [44, 2], [45, 3]];
    var EX = {
      scan: [['stage', 'COLLSCAN'], ['keysExamined', '0'], ['totalDocsExamined', comma(DOCS)], ['nReturned', String(RET)], ['time', '~' + MS_SCAN + ' ms']],
      ix: [['stage', 'IXSCAN → FETCH'], ['keysExamined', String(RET)], ['totalDocsExamined', String(RET)], ['nReturned', String(RET)], ['time', '~' + MS_IX + ' ms']],
      esr: [['stage', 'IXSCAN → FETCH'], ['index', 'customerId_1_createdAt_-1_total_1'], ['SORT stage', 'none'], ['nReturned', '9'], ['time', '~' + MS_IX + ' ms']]
    };
    var exRows = function (a, key, tn) {
      a.text(P + 'ext', EX[key].map(function (r) { return '<div class="field"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>'; }).join(''));
      tone(a, P + 'ex', tn);
    };
    S.push({
      level: 'mid', id: 'indexes-explain', title: 'Indexes & explain()', pillar: 'Performance', file: 'orders_index.js', lang: 'javascript',
      tag: 'Without an index MongoDB reads <b>every document</b> (COLLSCAN). An index is a sorted list of keys that jumps straight to the matches (IXSCAN). <b>explain()</b> shows which one ran.',
      code: [
        '// Kumo Books · 50,000 orders',
        'const q = { customerId: 42 }',
        'db.orders.find(q)            // 25 orders',
        'db.orders.find(q)',
        '  .explain(\'executionStats\')',
        '// COLLSCAN · examined 50,000 · ret 25',
        'db.orders.createIndex({ customerId: 1 })',
        'db.orders.find(q).explain(\'executionStats\')',
        '// IXSCAN · keys 25 · docs 25 · ret 25',
        '',
        '// Equality, Sort, Range → key order',
        'db.orders.createIndex({ customerId: 1,',
        '  createdAt: -1, total: 1 })',
        'db.orders.find({ customerId: 42,',
        '    total: { $gt: 5000 } })',
        '  .sort({ createdAt: -1 })',
        '// the compound index also serves',
        '// customerId alone (prefix): drop old',
        'db.orders.dropIndex({ customerId: 1 })'
      ].join('\n'),
      html:
        k.I(P + 'gl', GX, 12, 'orders · each square = 1,000 documents', { cls: 'tmongodb-cap hidden' }) +
        k.I(P + 'grid', GX, GY, cells + '<b class="tmongodb-mi-scan"></b>', { w: COLS * (BW + 4), h: 5 * (BH + 4), cls: 'tmongodb-mi-grid hidden' }) +
        k.I(P + 'idx', 16, 12, '<div class="tmongodb-tn">index { customerId: 1 } · sorted</div>' + KEYS.map(function (kk, i) {
          return '<div class="tmongodb-mi-key' + (kk[0] === 42 ? ' on' : '') + '" id="' + P + 'k' + i + '"><b>' + kk[0] + '</b><span>→ ' + kk[1] + ' docs</span></div>';
        }).join(''), { w: 300, cls: 'tmongodb-doc blue hidden' }) +
        k.I(P + 'esr', 16, 12, '<div class="tmongodb-tn">compound index · ESR order</div>' +
          '<div class="tmongodb-mi-esr"><b>E</b><span>customerId: 1</span><small>equality first</small></div>' +
          '<div class="tmongodb-mi-esr"><b>S</b><span>createdAt: -1</span><small>then the sort</small></div>' +
          '<div class="tmongodb-mi-esr"><b>R</b><span>total: 1</span><small>range last</small></div>', { w: 300, cls: 'tmongodb-doc purple hidden' }) +
        k.I(P + 'ex', 16, 214, '<div class="tmongodb-tn">explain(\'executionStats\')</div><div id="' + P + 'ext"></div>', { w: 300, cls: 'card gray hidden' }) +
        k.I(P + 'ratio', 336, 222, '<b id="' + P + 'rn">2,000 : 1</b><small>documents examined per document returned</small>', { w: 440, cls: 'tmongodb-stat red hidden' }) +
        k.I(P + 'nt', 336, 300, '–', { w: 440, cls: 'tmongodb-note blue hidden' }) +
        k.moral(P + 'moral', 'Docs examined should be close to docs returned'),
      steps: [
        { line: [0, 1, 2], say: 'Kumo Books has <b>50,000 orders</b>. The account page asks for customer 42’s orders: just 25 of them.', run: function (a) {
          k.paint(a, P + 'gl ' + P + 'grid'); grid(a, 'idle');
        }, wait: 3400 },
        { line: [3, 4, 5], say: 'explain() tells the truth: a <b>COLLSCAN</b>. With no index, the server reads all 50,000 documents to find 25.', run: function (a) {
          k.paint(a, P + 'gl ' + P + 'grid ' + P + 'ex'); grid(a, 'scan'); exRows(a, 'scan', 'red');
        }, wait: 3800 },
        { line: [5], say: 'The warning sign is the <b>ratio</b>: 2,000 documents examined for each one returned. It grows with the collection, so the page gets slower every month.', run: function (a) {
          k.paint(a, P + 'gl ' + P + 'grid ' + P + 'ex ' + P + 'ratio'); grid(a, 'scan'); exRows(a, 'scan', 'red');
        }, wait: 3800 },
        { line: [6], say: '<b>createIndex({ customerId: 1 })</b> builds a sorted list of customerId values, each pointing at its documents (a B-tree).', run: function (a) {
          k.paint(a, P + 'gl ' + P + 'grid ' + P + 'idx'); grid(a, 'idle');
        }, wait: 3600 },
        { line: [7, 8], say: 'Now the plan is <b>IXSCAN → FETCH</b>: jump to key 42, follow 25 pointers, read 25 documents. About 2 ms instead of 180.', run: function (a) {
          k.paint(a, P + 'gl ' + P + 'grid ' + P + 'idx ' + P + 'ex'); grid(a, 'ix'); exRows(a, 'ix', 'green');
        }, wait: 3800 },
        { line: [10, 11, 12, 13, 14, 15], say: 'For a filter plus a sort, order the compound index by <b>ESR</b>: <b>E</b>quality fields, then the <b>S</b>ort field, then <b>R</b>ange fields.', run: function (a) {
          k.paint(a, P + 'gl ' + P + 'grid ' + P + 'esr ' + P + 'ex'); grid(a, 'ix'); exRows(a, 'esr', 'green');
        }, wait: 3800 },
        { line: [13, 14, 15], say: 'The index already holds the rows in createdAt order, so the plan has <b>no SORT stage</b>: no sorting in memory, even for big results.', run: function (a) {
          k.paint(a, P + 'gl ' + P + 'grid ' + P + 'esr ' + P + 'ex ' + P + 'nt'); grid(a, 'ix'); exRows(a, 'esr', 'green');
          a.text(P + 'nt', 'Wrong order { customerId: 1, total: 1, createdAt: -1 } → the range breaks the order, and a <b>SORT</b> stage comes back.');
        }, wait: 3800 },
        { line: [16, 17, 18], say: 'Indexes are not free: every insert and update must change <b>each index</b>, and they use RAM. The compound index covers customerId alone, so drop the old one.', run: function (a) {
          k.paint(a, P + 'gl ' + P + 'grid ' + P + 'esr ' + P + 'ex ' + P + 'nt'); grid(a, 'ix'); exRows(a, 'esr', 'green');
          a.text(P + 'nt', 'Indexes now: <b>_id</b> + <b>{ customerId, createdAt, total }</b>. Find unused ones with <b>$indexStats</b>.');
        }, wait: 4000 },
        { line: [3, 4], say: 'The takeaway: run <b>explain()</b> on every important query and compare documents examined with documents returned.', run: function (a) {
          k.paint(a, P + 'gl ' + P + 'grid ' + P + 'idx ' + P + 'ex ' + P + 'moral'); grid(a, 'ix'); exRows(a, 'ix', 'green');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. Mongoose schemas & validation ======================= */
  (function () {
    /* field, rule shown on the schema card */
    var RULES = [['title', 'String · required · trim'], ['price', 'Number · min 0'], ['genre', 'String · enum sf | manga | essay'], ['stock', 'Number · default 0'], ['tags', '[String]']];
    var BAD = [['price', '-5', 'n'], ['genre', 'cookbook', 's']];
    var ERRS = [['title', 'Path `title` is required.'], ['price', 'Path `price` (-5) is less than minimum allowed value (0).'], ['genre', '`cookbook` is not a valid enum value for path `genre`.']];
    var SAVED = [['_id', 'ObjectId(\'66c0…9a\')', ''], ['title', 'Kite Song', 's'], ['price', '900', 'n'], ['stock', '0', 'n'], ['tags', '[]', ''], ['createdAt', 'ISODate(\'2026-06-01T09:00Z\')', ''], ['updatedAt', 'ISODate(\'2026-06-01T09:00Z\')', ''], ['__v', '0', 'n']];
    if (ERRS.length !== 3 || RULES.length !== 5 || SAVED.length !== 8) throw new Error('mongodb mongoose-schemas: data drifted');
    var k = kit(), P = 'tmongodb-mg-';
    var RL = ids(P + 'r', RULES.length);
    var val = function (v, t) { return t === 's' ? Q(v) : t === 'n' ? N(v) : v; };
    var rules = function (a, red, green) {
      a.rm(RL, 'tmongodb-mi-bad tmongodb-mi-ok');
      red.forEach(function (i) { a.add(P + 'r' + i, 'tmongodb-mi-bad'); });
      green.forEach(function (i) { a.add(P + 'r' + i, 'tmongodb-mi-ok'); });
    };
    var savedLines = function (a, n) { SAVED.forEach(function (s, i) { a[i < n ? 'rm' : 'add'](P + 's' + i, 'tmongodb-x'); }); };
    var SV = 5;                                           /* lines before timestamps */
    S.push({
      level: 'mid', id: 'mongoose-schemas', title: 'Mongoose Schemas & Validation', pillar: 'Node.js', file: 'book.model.js', lang: 'javascript',
      tag: 'A <b>Mongoose schema</b> gives each field a type and rules; documents are <b>cast</b> and <b>validated</b> in your app before they reach MongoDB.',
      code: [
        '// Kumo Books · Node.js + Mongoose 8',
        'const { Schema, model } =',
        '  require(\'mongoose\')',
        'const bookSchema = new Schema({',
        '  title: { type: String,',
        '    required: true, trim: true },',
        '  price: { type: Number, min: 0 },',
        '  genre: { type: String,',
        '    enum: [\'sf\', \'manga\', \'essay\'] },',
        '  stock: { type: Number, default: 0 },',
        '  tags: [String]',
        '}, { timestamps: true })',
        'const Book = model(\'Book\', bookSchema)',
        '// → collection \'books\'',
        'try {',
        '  await Book.create({ price: -5,',
        '    genre: \'cookbook\' })',
        '} catch (err) {',
        '  console.log(Object.keys(err.errors))',
        '  // [ \'title\', \'price\', \'genre\' ]',
        '}',
        'await Book.create({',
        '  title: \'  Kite Song \', price: \'900\' })',
        '// saved: trimmed, cast, default stock'
      ].join('\n'),
      html: LL.svg(k.W(P + 'w', 'M 584 72 L 584 104', {})) +
        k.I(P + 'sc', 16, 12, '<div class="tmongodb-tn">bookSchema</div>' + RULES.map(function (r, i) {
          return '<div class="tmongodb-mi-rule" id="' + P + 'r' + i + '"><b>' + r[0] + '</b><span>' + r[1] + '</span></div>';
        }).join('') + '<div class="tmongodb-mi-rule"><b>{ timestamps }</b><span>createdAt · updatedAt</span></div>', { w: 340, cls: 'tmongodb-doc lg blue hidden' }) +
        k.I(P + 'md', 16, 262, '<span class="tmongodb-m">model(</span>\'Book\'<span class="tmongodb-m">)</span> → collection <b>books</b>', { w: 340, cls: 'tmongodb-cmd purple hidden' }) +
        k.I(P + 'in1', 384, 12, '<div class="tmongodb-tn">Book.create(…)</div>' + L('{ ' + BAD.map(function (b) { return K(b[0]) + ': ' + val(b[1], b[2]); }).join(', ') + ' }'), { w: 400, cls: 'tmongodb-doc lg amber hidden' }) +
        k.I(P + 'in2', 384, 12, '<div class="tmongodb-tn">Book.create(…)</div>' + L('{ ' + K('title') + ': ' + Q('&nbsp;&nbsp;Kite Song&nbsp;') + ', ' + K('price') + ': ' + Q('900') + ' }'), { w: 400, cls: 'tmongodb-doc lg amber hidden' }) +
        k.I(P + 'err', 384, 110, '<div class="tmongodb-tn">ValidationError · nothing sent to MongoDB</div>' + ERRS.map(function (e) {
          return '<div class="tmongodb-mi-err"><b>' + e[0] + '</b><span>' + e[1] + '</span></div>';
        }).join(''), { w: 400, cls: 'tmongodb-doc red hidden' }) +
        k.I(P + 'ok', 384, 110, '<div class="tmongodb-tn">saved document</div>' + L('{') + SAVED.map(function (s, i) {
          return L(K(s[0]) + ': ' + val(s[1], s[2]) + (i < SAVED.length - 1 ? ',' : ''), 1, P + 's' + i);
        }).join('') + L('}'), { w: 400, cls: 'tmongodb-doc sm green hidden' }) +
        k.I(P + 'nt', 16, 332, '–', { w: 768, cls: 'tmongodb-note lg blue hidden' }) +
        k.moral(P + 'moral', 'Validate in the app, and guard the database too'),
      steps: [
        { line: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], say: 'A <b>schema</b> lists each field with a <b>type</b> and rules: required, min, enum, default. MongoDB itself does not need it; your app does.', run: function (a) {
          k.paint(a, P + 'sc'); rules(a, [], []);
        }, wait: 3800 },
        { line: [12, 13], say: '<b>model(\'Book\')</b> compiles the schema into a class. Its collection name is the lowercase plural: <b>books</b>.', run: function (a) {
          k.paint(a, P + 'sc ' + P + 'md'); rules(a, [], []);
        }, wait: 3400 },
        { line: [14, 15, 16], say: 'A form sends a bad book: no title, a negative price and a genre that is not in the list.', run: function (a) {
          k.paint(a, P + 'sc ' + P + 'md ' + P + 'in1'); rules(a, [], []);
        }, wait: 3400 },
        { line: [17, 18, 19, 20], say: 'create() runs the validators first and throws a <b>ValidationError</b> with <b>3</b> errors, one per field. Nothing reaches the database.', run: function (a) {
          k.paint(a, P + 'sc ' + P + 'md ' + P + 'in1 ' + P + 'err ' + P + 'w'); rules(a, [0, 1, 2], []);
        }, wait: 4000 },
        { line: [21, 22], say: 'Now a sloppy but fixable input: spaces around the title, and the price as the <b>string</b> \'900\'.', run: function (a) {
          k.paint(a, P + 'sc ' + P + 'md ' + P + 'in2'); rules(a, [], []);
        }, wait: 3400 },
        { line: [22, 23], say: 'Mongoose <b>casts</b> \'900\' to the number 900, <b>trims</b> the title and fills <b>stock: 0</b> from the default.', run: function (a) {
          k.paint(a, P + 'sc ' + P + 'md ' + P + 'in2 ' + P + 'ok ' + P + 'w'); rules(a, [], [0, 1, 3]); savedLines(a, SV);
        }, wait: 3800 },
        { line: [11], say: '<b>timestamps: true</b> adds createdAt and updatedAt, and Mongoose keeps a version key <b>__v</b>.', run: function (a) {
          k.paint(a, P + 'sc ' + P + 'md ' + P + 'in2 ' + P + 'ok ' + P + 'w'); rules(a, [], [0, 1, 3]); savedLines(a, SAVED.length);
        }, wait: 3600 },
        { line: [14, 15, 16], say: 'Two gaps: updates skip validators unless you pass <b>runValidators: true</b>, and other clients bypass Mongoose. A <b>$jsonSchema</b> validator on the collection guards the database itself.', run: function (a) {
          k.paint(a, P + 'sc ' + P + 'md ' + P + 'in2 ' + P + 'ok ' + P + 'w ' + P + 'nt'); rules(a, [], [0, 1, 3]); savedLines(a, SAVED.length);
          a.text(P + 'nt', '<b>Book.updateOne(f, u, { runValidators: true })</b> · <b>db.createCollection(\'books\', { validator: { $jsonSchema: … } })</b>');
        }, wait: 4200 },
        { line: [3, 4, 5], say: 'The takeaway: validate in the app for friendly errors, and keep a database validator as the last guard.', run: function (a) {
          k.paint(a, P + 'sc ' + P + 'md ' + P + 'in2 ' + P + 'ok ' + P + 'w ' + P + 'nt ' + P + 'moral'); rules(a, [], [0, 1, 3]); savedLines(a, SAVED.length);
          a.text(P + 'nt', '<b>Book.updateOne(f, u, { runValidators: true })</b> · <b>db.createCollection(\'books\', { validator: { $jsonSchema: … } })</b>');
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'embed-vs-reference': {
      facts: [['Embed', 'Child data inside the parent document: one read, atomic updates'], ['Reference', 'Store the other document’s _id and read it separately or with $lookup'],
        ['16 MB', 'Maximum size of one BSON document'], ['Extended reference', 'Keep an id plus a few copied fields that lists need']],
      pitfalls: ['Embedding arrays that grow without limit (reviews, logs, followers).', 'Copying SQL normal form, so every screen needs several $lookup stages.', 'Copying shared data everywhere and forgetting to update the copies.'],
      uses: ['Orders with their line items and shipping address.', 'Blog posts with a separate comments collection.', 'Products that keep a brandId plus the brand name for listings.'],
      interview: [{ q: 'How do you decide between embedding and referencing?', a: 'Look at how the data is read and how it grows. Embed one-to-few data that is read with the parent and owned by it. Reference when the child side is large or unbounded, is shared by many parents, or is often read on its own.' }]
    },
    'indexes-explain': {
      facts: [['COLLSCAN', 'Reads every document in the collection'], ['IXSCAN', 'Walks a range of an index (a B-tree of keys)'], ['executionStats', 'keysExamined, totalDocsExamined, nReturned, executionTimeMillis'],
        ['ESR rule', 'Compound index order: Equality, then Sort, then Range'], ['Prefix', 'An index on (a, b, c) also serves queries on a and on (a, b)']],
      pitfalls: ['Adding an index for every field: each one slows writes and uses RAM.', 'Range field before the sort field, which brings back an in-memory SORT stage.', 'Testing on a tiny dev database where a COLLSCAN still looks fast.'],
      uses: ['Account pages filtered by customer and sorted by date.', 'Unique indexes for e-mail addresses or SKUs.', 'TTL indexes that delete sessions after a time.'],
      interview: [{ q: 'How do you find out why a MongoDB query is slow?', a: 'Run it with explain("executionStats"). Check the winning plan (COLLSCAN or IXSCAN), the ratio of totalDocsExamined to nReturned, and whether there is a SORT stage. Then add or reorder an index (ESR) and check again.' }]
    },
    'mongoose-schemas': {
      facts: [['Schema', 'Field types, validators, defaults and options for a model'], ['Casting', 'Mongoose converts values to the schema type, e.g. \'900\' → 900'],
        ['ValidationError', 'Thrown by save/create with one entry per failed path in err.errors'], ['runValidators', 'Option needed to validate update queries'], ['$jsonSchema', 'Server-side collection validator in MongoDB']],
      pitfalls: ['Expecting validators to run on updateOne without runValidators: true.', 'Relying only on Mongoose while scripts and other services write directly.', 'Using unique: true as a validator: it only builds a unique index.'],
      uses: ['REST APIs in Express or Nest that read and write MongoDB.', 'Default values and timestamps for audit fields.', 'Friendly form errors from err.errors in the API response.'],
      interview: [{ q: 'Is unique: true in a Mongoose schema a validator?', a: 'No. It asks Mongoose to build a unique index. Duplicates are rejected by MongoDB with a duplicate key error (code 11000), which you handle separately.' }]
    }
  });
})();
